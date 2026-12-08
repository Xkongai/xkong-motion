#!/usr/bin/env node
'use strict';

/* xkong-motion Procedural Stereo Score & Foley Synthesizer (Pure Node.js, 48kHz PCM WAV).
 * Procedural sound worlds for all 30 xkong-motion visual styles:
 *   - glass   (01): Modern luminous future-synth & crystal chimes
 *   - ink     (02): Pentatonic Guzheng Karplus-Strong plucks, Xiao bamboo flute & temple bell
 *   - chrome  (03): Dark cinematic D-Dorian sub, bullet-time water/metal droplets & analog brass
 *   - collage (04): 120 BPM indie boom-bap groove, Rhodes chords & tactile paper/tape foley
 */

const fs = require('fs');
const path = require('path');

const SR = 48000;
const TWO_PI = Math.PI * 2;

const NOTE_MAP = {
  C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5,
  'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11,
};

function noteMidi(name) {
  const m = /^([A-G][#b]?)(-?\d)$/.exec(name.trim());
  if (!m) throw new Error(`Invalid note: ${name}`);
  return 12 * (parseInt(m[2], 10) + 1) + NOTE_MAP[m[1]];
}

function midiHz(m) {
  return 440 * Math.pow(2, (m - 69) / 12);
}

function noteHz(name) {
  return midiHz(noteMidi(name));
}

function makeRng(seed = 2026) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp(x, a, b) {
  return x < a ? a : x > b ? b : x;
}

function svfProcess(input, cutoffHz, q = 0.75, mode = 'lp') {
  const n = input.length;
  const out = new Float64Array(n);
  let lo = 0;
  let bp = 0;
  const isArr = typeof cutoffHz !== 'number';
  for (let i = 0; i < n; i++) {
    const fc = isArr ? cutoffHz[i] : cutoffHz;
    const f = 2 * Math.sin(Math.PI * Math.min(fc, SR * 0.22) / SR);
    const hp = input[i] - lo - q * bp;
    bp += f * hp;
    lo += f * bp;
    out[i] = mode === 'lp' ? lo : mode === 'bp' ? bp : hp;
  }
  return out;
}

function adsrEnv(n, a = 0.01, d = 0.12, s = 0.65, r = 0.15) {
  const env = new Float64Array(n);
  const totalSec = n / SR;
  const holdEnd = Math.max(a + d, totalSec - r);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    if (t < a) env[i] = t / Math.max(a, 1e-5);
    else if (t < a + d) env[i] = 1 - ((1 - s) * (t - a)) / Math.max(d, 1e-5);
    else if (t <= holdEnd) env[i] = s;
    else env[i] = s * Math.exp((-(t - holdEnd) / Math.max(r, 1e-5)) * 4.2);
  }
  return env;
}

function polyblep(ph, dt) {
  if (ph < dt) { const t = ph / dt; return t + t - t * t - 1; }
  if (ph > 1 - dt) { const t = (ph - 1) / dt; return t * t + t + t + 1; }
  return 0;
}

function oscSaw(freq, n, detuneRatio = 1) {
  const out = new Float64Array(n);
  let ph = 0;
  const dt = (freq * detuneRatio) / SR;
  for (let i = 0; i < n; i++) {
    ph += dt;
    if (ph >= 1) ph -= 1;
    out[i] = 2 * ph - 1 - polyblep(ph, dt);
  }
  return out;
}

function oscSine(freq, n, phase = 0) {
  const out = new Float64Array(n);
  const w = (TWO_PI * freq) / SR;
  for (let i = 0; i < n; i++) out[i] = Math.sin(w * i + phase);
  return out;
}

// ---------- Instruments ----------
function fmBell(freq, dur, { modRatio = 2.0, modIndex = 2.2, decay = 0.72 } = {}) {
  const n = Math.max(1, Math.round(dur * SR));
  const out = new Float64Array(n);
  const wc = (TWO_PI * freq) / SR;
  const wm = (TWO_PI * freq * modRatio) / SR;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const amp = Math.min(1, t / 0.004) * Math.exp(-t / decay);
    const mod = Math.sin(wm * i) * modIndex * Math.exp(-t / (decay * 0.45));
    out[i] = (Math.sin(wc * i + mod) + 0.22 * Math.sin(wc * 2 * i)) * amp * 0.65;
  }
  return out;
}

function subBass(freq, dur, { glideFrom = null, drive = 1.25 } = {}) {
  const n = Math.max(1, Math.round(dur * SR));
  const out = new Float64Array(n);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const f = glideFrom ? glideFrom + (freq - glideFrom) * Math.min(1, t / 0.06) : freq;
    ph += (TWO_PI * f) / SR;
    const env = Math.min(1, t / 0.012) * Math.exp(-t / Math.max(0.18, dur * 0.55));
    const s = Math.sin(ph) + 0.18 * Math.sin(ph * 2);
    out[i] = (Math.tanh(s * drive) / Math.tanh(drive)) * env * 0.85;
  }
  return out;
}

function warmPad(freqs, dur, { cutoffStart = 280, cutoffPeak = 1350, attack = 0.55, release = 0.85 } = {}) {
  const n = Math.max(1, Math.round(dur * SR));
  const sum = new Float64Array(n);
  for (let k = 0; k < freqs.length; k++) {
    const f = freqs[k];
    const s1 = oscSaw(f, n, 0.9965);
    const s2 = oscSaw(f, n, 1.0035);
    const sub = oscSine(f, n, k * 0.9);
    for (let i = 0; i < n; i++) sum[i] += (s1[i] * 0.28 + s2[i] * 0.28 + sub[i] * 0.44) / freqs.length;
  }
  const fc = new Float64Array(n);
  for (let i = 0; i < n; i++) fc[i] = cutoffStart + (cutoffPeak - cutoffStart) * Math.sin((Math.PI * i) / n);
  const filtered = svfProcess(sum, fc, 0.85, 'lp');
  const env = adsrEnv(n, attack, 0.25, 0.78, release);
  for (let i = 0; i < n; i++) filtered[i] *= env[i];
  return filtered;
}

function karplusPluck(freq, dur, { brightness = 0.72, damping = 0.9965, seed = 11 } = {}) {
  const n = Math.max(1, Math.round(dur * SR));
  const out = new Float64Array(n);
  const period = Math.max(8, Math.round(SR / freq));
  const delay = new Float64Array(period);
  const rand = makeRng(seed);
  let prev = 0;
  for (let i = 0; i < period; i++) {
    prev = brightness * (rand() * 2 - 1) + (1 - brightness) * prev;
    delay[i] = prev;
  }
  let idx = 0;
  let lpPrev = 0;
  for (let i = 0; i < n; i++) {
    const cur = delay[idx];
    const next = delay[(idx + 1) % period];
    lpPrev = 0.65 * 0.5 * (cur + next) + 0.35 * lpPrev;
    delay[idx] = lpPrev * damping;
    out[i] = cur * Math.min(1, i / (SR * 0.003)) * (i > n - SR * 0.04 ? (n - i) / (SR * 0.04) : 1);
    idx = (idx + 1) % period;
  }
  return out;
}

// Breathy Chinese Xiao Bamboo Flute note
function xiaoFlute(freq, dur, seed = 77) {
  const n = Math.max(1, Math.round(dur * SR));
  const out = new Float64Array(n);
  const rand = makeRng(seed);
  const breath = new Float64Array(n);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const vib = 1 + 0.006 * Math.sin(TWO_PI * 5.2 * t) * Math.min(1, t / 0.4);
    const slide = t < 0.08 ? 0.96 + 0.04 * (t / 0.08) : 1.0;
    ph += (TWO_PI * freq * vib * slide) / SR;
    const tone = Math.sin(ph) + 0.16 * Math.sin(ph * 2) + 0.05 * Math.sin(ph * 3);
    out[i] = tone;
    breath[i] = (rand() * 2 - 1);
  }
  const air = svfProcess(breath, freq * 2.1, 1.1, 'bp');
  const env = adsrEnv(n, 0.16, 0.2, 0.78, 0.35);
  for (let i = 0; i < n; i++) out[i] = (out[i] * 0.68 + air[i] * 0.18) * env[i];
  return out;
}

function analogBrass(freqs, dur, { cutoffLo = 180, cutoffHi = 2100 } = {}) {
  const n = Math.max(1, Math.round(dur * SR));
  const raw = new Float64Array(n);
  for (let k = 0; k < freqs.length; k++) {
    const f = freqs[k];
    const a = oscSaw(f, n, 0.994);
    const b = oscSaw(f, n, 1.006);
    const c = oscSaw(f * 0.5, n, 1.0);
    for (let i = 0; i < n; i++) raw[i] += (a[i] + b[i] + c[i] * 0.55) / (freqs.length * 2.5);
  }
  const fc = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const swell = Math.pow(Math.sin(Math.PI * Math.min(1, (i / n) * 1.1)), 1.4);
    fc[i] = cutoffLo + (cutoffHi - cutoffLo) * swell;
  }
  const f = svfProcess(raw, fc, 0.72, 'lp');
  const env = adsrEnv(n, 0.28, 0.2, 0.85, 0.45);
  for (let i = 0; i < n; i++) f[i] *= env[i];
  return f;
}

function softKick(dur = 0.38, f0 = 135, f1 = 46) {
  const n = Math.round(dur * SR);
  const out = new Float64Array(n);
  const rand = makeRng(99);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const f = f1 + (f0 - f1) * Math.exp(-t / 0.032);
    ph += (TWO_PI * f) / SR;
    out[i] = Math.tanh((Math.sin(ph) * Math.exp(-t / 0.16) + (rand() * 2 - 1) * Math.exp(-t / 0.004) * 0.22) * 1.35) * 0.85;
  }
  return out;
}

function brushSnare(dur = 0.18, seed = 313) {
  const n = Math.round(dur * SR);
  const rand = makeRng(seed);
  const raw = new Float64Array(n);
  for (let i = 0; i < n; i++) raw[i] = (rand() * 2 - 1) * Math.exp(-(i / SR) / 0.045);
  const noise = svfProcess(raw, 2400, 0.55, 'bp');
  const body = oscSine(185, n);
  for (let i = 0; i < n; i++) noise[i] = noise[i] * 0.75 + body[i] * Math.exp(-(i / SR) / 0.035) * 0.45;
  return noise;
}

function crispHat(dur = 0.065, seed = 404) {
  const n = Math.round(dur * SR);
  const rand = makeRng(seed);
  const noise = new Float64Array(n);
  for (let i = 0; i < n; i++) noise[i] = (rand() * 2 - 1) * Math.exp(-(i / SR) / 0.018);
  return svfProcess(noise, 7200, 0.9, 'hp');
}

function marimba(freq, dur = 0.55) {
  const n = Math.max(1, Math.round(dur * SR));
  const out = new Float64Array(n);
  const w1 = (TWO_PI * freq) / SR;
  const w4 = w1 * 4;
  const w10 = w1 * 9.9;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const atk = 1 - Math.exp(-t / 0.0015);
    const y = Math.sin(w1 * i) * Math.exp(-t / 0.36) + 0.34 * Math.sin(w4 * i) * Math.exp(-t / 0.048) + 0.12 * Math.sin(w10 * i) * Math.exp(-t / 0.014);
    out[i] = y * atk * 0.65;
  }
  return out;
}

function uprightBass(freq, dur = 0.7) {
  const n = Math.max(1, Math.round(dur * SR));
  const saw = svfProcess(oscSaw(freq, n, 1.0), 860, 0.7, 'lp');
  const env = adsrEnv(n, 0.006, 0.18, 0.52, 0.08);
  const out = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    out[i] = (Math.sin((TWO_PI * freq) / SR * i) * 0.85 + 0.28 * Math.sin((TWO_PI * freq * 2) / SR * i) * Math.exp(-t / 0.12) + saw[i] * 0.16) * env[i] * 0.72;
  }
  return out;
}

function pluckSaw(freq, dur = 0.24, cutoffPeak = 2400, q = 0.55) {
  const n = Math.max(1, Math.round(dur * SR));
  const s1 = oscSaw(freq, n, 0.997);
  const s2 = oscSaw(freq, n, 1.005);
  const raw = new Float64Array(n);
  const fc = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    raw[i] = s1[i] * 0.55 + s2[i] * 0.45;
    fc[i] = 280 + cutoffPeak * Math.exp(-(i / SR) / 0.065);
  }
  const f = svfProcess(raw, fc, q, 'lp');
  const env = adsrEnv(n, 0.002, 0.08, 0.52, 0.05);
  for (let i = 0; i < n; i++) f[i] *= env[i];
  return f;
}

function rimshot(seed = 601) {
  const n = Math.round(0.06 * SR);
  const rand = makeRng(seed);
  const raw = new Float64Array(n);
  for (let i = 0; i < n; i++) raw[i] = (rand() * 2 - 1) * Math.exp(-(i / SR) / 0.006);
  const click = svfProcess(raw, 2500, 0.85, 'hp');
  const out = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    out[i] = click[i] * 0.55 + Math.sin(TWO_PI * 1700 * t) * Math.exp(-t / 0.012) * 0.45;
  }
  return out;
}

function gatedSnare(seed = 602) {
  const n = Math.round(0.32 * SR);
  const rand = makeRng(seed);
  const raw = new Float64Array(n);
  for (let i = 0; i < n; i++) raw[i] = (rand() * 2 - 1);
  const bodyNoise = svfProcess(raw, 1800, 0.55, 'bp');
  const out = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const gate = t < 0.22 ? 1.0 : Math.exp(-(t - 0.22) / 0.012);
    out[i] = (bodyNoise[i] * 0.82 + Math.sin(TWO_PI * 190 * t) * Math.exp(-t / 0.04) * 0.6) * gate * 0.78;
  }
  return out;
}

// ---------- Foley SFX Library ----------
const SFX = {
  // 01 Liquid Glass
  pill_drop() {
    const n = Math.round(0.28 * SR);
    const out = new Float64Array(n);
    let ph = 0;
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      const f = 320 + 680 * (1 - Math.exp(-t / 0.024));
      ph += (TWO_PI * f) / SR;
      out[i] = Math.sin(ph) * Math.min(1, t / 0.003) * Math.exp(-t / 0.065) * 0.68;
    }
    return out;
  },
  liquid_split() {
    const n = Math.round(0.42 * SR);
    const out = new Float64Array(n);
    let ph = 0;
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      const f = 540 + 460 * Math.sin(t * 24) * Math.exp(-t / 0.14);
      ph += (TWO_PI * f) / SR;
      out[i] = Math.sin(ph) * Math.exp(-t / 0.11) * 0.55;
    }
    return out;
  },
  orb_magnify() {
    const n = Math.round(1.15 * SR);
    const rand = makeRng(105);
    const raw = new Float64Array(n);
    const fc = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      raw[i] = (rand() * 2 - 1) * Math.sin((Math.PI * t) / 1.15);
      fc[i] = 420 + 2800 * Math.exp(-Math.pow((t - 0.45) / 0.28, 2));
    }
    const swoosh = svfProcess(raw, fc, 0.45, 'bp');
    const bell = fmBell(noteHz('A5'), 1.0, { modRatio: 2.0, modIndex: 1.4, decay: 0.45 });
    for (let i = 0; i < n; i++) swoosh[i] = swoosh[i] * 0.55 + (bell[i] || 0) * 0.42;
    return swoosh;
  },
  glass_merge() {
    return fmBell(noteHz('E5'), 0.65, { modRatio: 2.0, modIndex: 1.6, decay: 0.25 });
  },
  prism_resolve() {
    const n = Math.round(1.9 * SR);
    const notes = ['C4', 'G4', 'D5', 'E5', 'B5'];
    const out = new Float64Array(n);
    for (let k = 0; k < notes.length; k++) {
      const b = fmBell(noteHz(notes[k]), 1.85, { modRatio: 2.0, modIndex: 1.8, decay: 0.9 });
      const off = Math.round(k * 0.03 * SR);
      for (let i = 0; i < b.length && i + off < n; i++) out[i + off] += b[i] * 0.34;
    }
    const sub = subBass(noteHz('C2'), 1.5);
    for (let i = 0; i < sub.length && i < n; i++) out[i] += sub[i] * 0.55;
    return out;
  },

  // 02 Ink Scroll
  ink_splash() {
    const n = Math.round(0.65 * SR);
    const rand = makeRng(210);
    const raw = new Float64Array(n);
    const fc = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      raw[i] = (rand() * 2 - 1) * Math.exp(-t / 0.14);
      fc[i] = 1400 * Math.exp(-t / 0.09) + 280;
    }
    const splash = svfProcess(raw, fc, 0.5, 'bp');
    const drop = subBass(120, 0.35, { glideFrom: 340, drive: 1.1 });
    for (let i = 0; i < n; i++) splash[i] = splash[i] * 0.65 + (drop[i] || 0) * 0.45;
    return splash;
  },
  ink_bloom() {
    const n = Math.round(1.4 * SR);
    const rand = makeRng(211);
    const raw = new Float64Array(n);
    const fc = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      raw[i] = (rand() * 2 - 1) * Math.sin((Math.PI * t) / 1.4);
      fc[i] = 280 + 820 * Math.sin((Math.PI * t) / 1.4);
    }
    return svfProcess(raw, fc, 0.45, 'bp');
  },
  brush_stroke() {
    const n = Math.round(0.55 * SR);
    const rand = makeRng(212);
    const raw = new Float64Array(n);
    const fc = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      raw[i] = (rand() * 2 - 1) * Math.sin((Math.PI * t) / 0.55);
      fc[i] = 950 + 1800 * (t / 0.55);
    }
    return svfProcess(raw, fc, 0.7, 'bp');
  },
  chop_stamp() {
    const n = Math.round(0.36 * SR);
    const rand = makeRng(213);
    const out = new Float64Array(n);
    let ph = 0;
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      ph += (TWO_PI * (64 + 145 * Math.exp(-t / 0.018))) / SR;
      out[i] = (Math.sin(ph) * Math.exp(-t / 0.075) * 0.8 + (rand() * 2 - 1) * Math.exp(-t / 0.015) * 0.42) * 0.92;
    }
    return out;
  },

  // 03 Liquid Chrome
  impact_crown() {
    const n = Math.round(1.6 * SR);
    const rand = makeRng(301);
    const out = new Float64Array(n);
    let ph = 0;
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      ph += (TWO_PI * (42 + 160 * Math.exp(-t / 0.045))) / SR;
      const body = Math.sin(ph) * Math.exp(-t / 0.48);
      const spray = (rand() * 2 - 1) * Math.exp(-t / 0.25) * 0.28;
      out[i] = Math.tanh((body + spray) * 1.4) * 0.9;
    }
    const shimmer = fmBell(noteHz('D5'), 1.3, { modRatio: 2.0, modIndex: 1.8, decay: 0.7 });
    for (let i = 0; i < n; i++) out[i] += (shimmer[i] || 0) * 0.28;
    return out;
  },
  molten_flow() {
    const n = Math.round(1.5 * SR);
    const rand = makeRng(302);
    const raw = new Float64Array(n);
    const fc = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      raw[i] = (rand() * 2 - 1) * Math.sin((Math.PI * t) / 1.5);
      fc[i] = 240 + 1100 * Math.sin((Math.PI * t) / 1.5);
    }
    return svfProcess(raw, fc, 0.38, 'bp');
  },
  gyro_lock() {
    const m = fmBell(noteHz('A4'), 0.45, { modRatio: 2.756, modIndex: 3.1, decay: 0.16 });
    const k = softKick(0.18, 220, 75);
    for (let i = 0; i < m.length; i++) m[i] = m[i] * 0.55 + (k[i] || 0) * 0.55;
    return m;
  },
  liquid_coalesce() {
    const ping = fmBell(noteHz('D5'), 1.25, { modRatio: 2.0, modIndex: 2.2, decay: 0.55 });
    const sub = subBass(noteHz('D2'), 0.9, { glideFrom: noteHz('D3'), drive: 1.2 });
    for (let i = 0; i < ping.length; i++) ping[i] = ping[i] * 0.65 + (sub[i] || 0) * 0.5;
    return ping;
  },
  monolith_hit() {
    const n = Math.round(2.1 * SR);
    const rand = makeRng(309);
    const out = new Float64Array(n);
    let ph = 0;
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      ph += (TWO_PI * (44 + 130 * Math.exp(-t / 0.04))) / SR;
      out[i] = Math.tanh((Math.sin(ph) * Math.exp(-t / 0.58) + (rand() * 2 - 1) * Math.exp(-t / 0.012) * 0.35) * 1.5) * 0.92;
    }
    const sh = fmBell(noteHz('D5'), 1.9, { modRatio: 2.0, modIndex: 1.5, decay: 1.0 });
    for (let i = 0; i < n; i++) out[i] += (sh[i] || 0) * 0.25;
    return out;
  },

  // 04 Collage Desk
  paper_tear() {
    const n = Math.round(0.45 * SR);
    const rand = makeRng(401);
    const raw = new Float64Array(n);
    const fc = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      raw[i] = (rand() * 2 - 1) * Math.sin((Math.PI * t) / 0.45);
      fc[i] = 1600 + 2400 * (t / 0.45);
    }
    return svfProcess(raw, fc, 0.72, 'bp');
  },
  card_slap() {
    const n = Math.round(0.16 * SR);
    const rand = makeRng(402);
    const raw = new Float64Array(n);
    for (let i = 0; i < n; i++) raw[i] = (rand() * 2 - 1) * Math.exp(-(i / SR) / 0.018);
    const snap = svfProcess(raw, 1900, 0.65, 'bp');
    const thud = softKick(0.12, 160, 75);
    for (let i = 0; i < n; i++) snap[i] = snap[i] * 0.65 + (thud[i] || 0) * 0.5;
    return snap;
  },
  polaroid_land() {
    return SFX.card_slap();
  },
  tape_stick() {
    const n = Math.round(0.24 * SR);
    const rand = makeRng(403);
    const raw = new Float64Array(n);
    const fc = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      raw[i] = (rand() * 2 - 1) * Math.sin((Math.PI * t) / 0.24);
      fc[i] = 2800 + 2200 * (t / 0.24);
    }
    return svfProcess(raw, fc, 0.85, 'bp');
  },
  marker_draw() {
    const n = Math.round(0.38 * SR);
    const rand = makeRng(405);
    const raw = new Float64Array(n);
    for (let i = 0; i < n; i++) raw[i] = (rand() * 2 - 1) * Math.sin((Math.PI * i) / n);
    return svfProcess(raw, 2200, 1.1, 'bp');
  },
  stamp_slam() {
    return SFX.chop_stamp();
  },
  ui_tick() {
    return fmBell(1950, 0.09, { modRatio: 2.5, modIndex: 1.2, decay: 0.025 });
  },

  // Reference-Grade Showcase Intro, Transition & Kinetic SFX
  riser_short(dur = 1.72) {
    const n = Math.round(dur * SR);
    const rand = makeRng(511);
    const raw = new Float64Array(n);
    const fc = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      const u = i / n;
      raw[i] = (rand() * 2 - 1) * u * u * 0.65;
      fc[i] = 200 * Math.pow(40, u);
    }
    const y = svfProcess(raw, fc, 0.42, 'bp');
    let ph = 0;
    for (let i = 0; i < n; i++) {
      const u = i / n;
      const f = 180 * Math.pow(8, u);
      ph += (TWO_PI * f) / SR;
      y[i] += Math.sin(ph) * Math.pow(u, 3) * 0.22;
    }
    return y;
  },
  intro_ticks() {
    const out = new Float64Array(Math.round(1.62 * SR));
    const rand = makeRng(512);
    for (let i = 0; i < 12; i++) {
      const freq = 2300 + i * 110;
      const len = Math.round(0.032 * SR);
      const airRaw = new Float64Array(len);
      for (let j = 0; j < len; j++) {
        airRaw[j] = (rand() * 2 - 1) * Math.exp(-(j / SR) / 0.005);
      }
      const air = svfProcess(airRaw, 3800, 0.8, 'hp');
      const off = Math.round(i * 0.125 * SR);
      const amp = 0.32 + 0.24 * (i / 11);
      for (let j = 0; j < len && off + j < out.length; j++) {
        const t = j / SR;
        const click = Math.sin(TWO_PI * freq * t) * Math.exp(-t / 0.006);
        out[off + j] += (click * 0.65 + air[j] * 0.35) * amp;
      }
    }
    return out;
  },
  intro_ticks_15() {
    const out = new Float64Array(Math.round(1.62 * SR));
    const rand = makeRng(519);
    for (let i = 0; i < 15; i++) {
      const freq = 2180 + i * 110;
      const len = Math.round(0.028 * SR);
      const airRaw = new Float64Array(len);
      for (let j = 0; j < len; j++) airRaw[j] = (rand() * 2 - 1) * Math.exp(-(j / SR) / 0.0045);
      const air = svfProcess(airRaw, 4000, 0.8, 'hp');
      const off = Math.round(i * 0.10 * SR);
      const amp = 0.32 + 0.28 * (i / 14);
      for (let j = 0; j < len && off + j < out.length; j++) {
        const t = j / SR;
        const click = Math.sin(TWO_PI * freq * t) * Math.exp(-t / 0.0055);
        out[off + j] += (click * 0.65 + air[j] * 0.35) * amp;
      }
    }
    return out;
  },
  impact_boom() {
    const n = Math.round(1.15 * SR);
    const rand = makeRng(513);
    const hitRaw = new Float64Array(n);
    const airRaw = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      hitRaw[i] = (rand() * 2 - 1) * Math.exp(-t / 0.055);
      airRaw[i] = (rand() * 2 - 1) * Math.exp(-t / 0.32);
    }
    const punch = svfProcess(hitRaw, 2800, 0.7, 'lp');
    const air = svfProcess(airRaw, 4200, 0.85, 'hp');
    const out = new Float64Array(n);
    let ph = 0;
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      const f = 38 + 65 * Math.exp(-t / 0.05);
      ph += (TWO_PI * f) / SR;
      const sub = Math.sin(ph) * Math.exp(-t / 0.42);
      out[i] = Math.tanh((sub * 0.95 + punch[i] * 0.55 + air[i] * 0.14) * 1.5) * 0.9;
    }
    return out;
  },
  whoosh_up() {
    const dur = 0.52;
    const n = Math.round(dur * SR);
    const rand = makeRng(514);
    const raw = new Float64Array(n);
    const fc = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      const u = i / n;
      const e = Math.pow(u, 1.5) * Math.exp(-Math.pow((u - 0.85) / 0.22, 2));
      raw[i] = (rand() * 2 - 1) * e * 0.75;
      fc[i] = 350 * Math.pow(6500 / 350, u);
    }
    return svfProcess(raw, fc, 0.58, 'bp');
  },
  ball_pop() {
    const n = Math.round(0.12 * SR);
    const out = new Float64Array(n);
    let ph = 0;
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      const f = 760 * (1 + 1.5 * Math.exp(-t / 0.01));
      ph += (TWO_PI * f) / SR;
      out[i] = Math.sin(ph) * Math.min(1, t / 0.002) * Math.exp(-t / 0.038) * 0.8;
    }
    return out;
  },
  sparkle_hi() {
    const n = Math.round(0.95 * SR);
    const out = new Float64Array(n);
    const notes = ['E7', 'B7', 'G#7', 'E8'];
    for (let k = 0; k < notes.length; k++) {
      const b = fmBell(noteHz(notes[k]), 0.58, { modRatio: 3.5, modIndex: 1.6, decay: 0.22 });
      const off = Math.round(k * 0.055 * SR);
      for (let i = 0; i < b.length && off + i < n; i++) out[off + i] += b[i] * 0.24;
    }
    return out;
  },
  suck() {
    const n = Math.round(0.32 * SR);
    const rand = makeRng(515);
    const raw = new Float64Array(n);
    const fc = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      raw[i] = (rand() * 2 - 1) * (1 - Math.exp(-t / 0.03)) * Math.exp(-t / 0.12);
      fc[i] = 3000 * Math.exp(-t / 0.1) + 300;
    }
    const bpAir = svfProcess(raw, fc, 0.7, 'bp');
    const out = new Float64Array(n);
    let ph = 0;
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      const f = 900 * Math.exp(-t / 0.12) + 120;
      ph += (TWO_PI * f) / SR;
      out[i] = Math.sin(ph) * Math.exp(-t / 0.14) * 0.42 + bpAir[i] * 0.45;
    }
    return out;
  },
  boing_c5() {
    const n = Math.round(0.22 * SR);
    const f0 = noteHz('C5');
    const out = new Float64Array(n);
    let ph = 0;
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      const fr = f0 * (1 + 0.6 * Math.exp(-t / 0.02)) * (1 + 0.03 * Math.sin(TWO_PI * 28 * t));
      ph += (TWO_PI * fr) / SR;
      out[i] = Math.sin(ph) * Math.exp(-t / 0.08) * 0.55 + Math.sin(ph * 2) * Math.exp(-t / 0.03) * 0.16;
    }
    return out;
  },
  boing_g5() {
    const n = Math.round(0.22 * SR);
    const f0 = noteHz('G5');
    const out = new Float64Array(n);
    let ph = 0;
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      const fr = f0 * (1 + 0.6 * Math.exp(-t / 0.02)) * (1 + 0.03 * Math.sin(TWO_PI * 28 * t));
      ph += (TWO_PI * fr) / SR;
      out[i] = Math.sin(ph) * Math.exp(-t / 0.08) * 0.55 + Math.sin(ph * 2) * Math.exp(-t / 0.03) * 0.16;
    }
    return out;
  },
  land_thump() {
    const n = Math.round(0.38 * SR);
    const rand = makeRng(516);
    const raw = new Float64Array(n);
    for (let i = 0; i < n; i++) raw[i] = (rand() * 2 - 1) * Math.exp(-(i / SR) / 0.015);
    const th = svfProcess(raw, 2500, 0.7, 'lp');
    const out = new Float64Array(n);
    let ph = 0;
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      const f = 70 + 90 * Math.exp(-t / 0.03);
      ph += (TWO_PI * f) / SR;
      out[i] = Math.sin(ph) * Math.exp(-t / 0.12) * 0.74 + th[i] * 0.42;
    }
    return out;
  },
  expand_air() {
    const dur = 0.48;
    const n = Math.round(dur * SR);
    const rand = makeRng(517);
    const raw = new Float64Array(n);
    const fc = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      const u = i / n;
      const e = Math.pow(u, 1.4) * Math.exp(-Math.pow((u - 0.8) / 0.24, 2));
      raw[i] = (rand() * 2 - 1) * e * 0.55;
      fc[i] = 600 * Math.pow(9000 / 600, u);
    }
    return svfProcess(raw, fc, 0.55, 'bp');
  },
  outro_burst() {
    const n = Math.round(1.45 * SR);
    const notes = ['C4', 'G4', 'B4', 'D5', 'E5', 'G5', 'B5'];
    const out = new Float64Array(n);
    for (let k = 0; k < notes.length; k++) {
      const b = fmBell(noteHz(notes[k]), 1.35, { modRatio: 2.0, modIndex: 1.6, decay: 0.62 });
      const off = Math.round(k * 0.022 * SR);
      for (let i = 0; i < b.length && i + off < n; i++) out[i + off] += b[i] * 0.25;
    }
    const sub = subBass(noteHz('C2'), 1.1, { glideFrom: noteHz('G2'), drive: 1.2 });
    for (let i = 0; i < sub.length && i < n; i++) out[i] += sub[i] * 0.52;
    return out;
  },
  intro_ticks_10() {
    const out = new Float64Array(Math.round(1.62 * SR));
    const rand = makeRng(518);
    for (let i = 0; i < 10; i++) {
      const freq = 2250 + i * 135;
      const len = Math.round(0.032 * SR);
      const airRaw = new Float64Array(len);
      for (let j = 0; j < len; j++) airRaw[j] = (rand() * 2 - 1) * Math.exp(-(j / SR) / 0.005);
      const air = svfProcess(airRaw, 3800, 0.8, 'hp');
      const off = Math.round(i * 0.15 * SR);
      const amp = 0.34 + 0.26 * (i / 9);
      for (let j = 0; j < len && off + j < out.length; j++) {
        const t = j / SR;
        const click = Math.sin(TWO_PI * freq * t) * Math.exp(-t / 0.006);
        out[off + j] += (click * 0.65 + air[j] * 0.35) * amp;
      }
    }
    return out;
  },
  intro_ticks_15() {
    const out = new Float64Array(Math.round(1.62 * SR));
    const rand = makeRng(519);
    for (let i = 0; i < 15; i++) {
      const freq = 2180 + i * 110;
      const len = Math.round(0.028 * SR);
      const airRaw = new Float64Array(len);
      for (let j = 0; j < len; j++) airRaw[j] = (rand() * 2 - 1) * Math.exp(-(j / SR) / 0.0045);
      const air = svfProcess(airRaw, 4000, 0.8, 'hp');
      const off = Math.round(i * 0.10 * SR);
      const amp = 0.32 + 0.28 * (i / 14);
      for (let j = 0; j < len && off + j < out.length; j++) {
        const t = j / SR;
        const click = Math.sin(TWO_PI * freq * t) * Math.exp(-t / 0.0055);
        out[off + j] += (click * 0.65 + air[j] * 0.35) * amp;
      }
    }
    return out;
  },

  // 05 LiDAR Point Cloud
  lidar_sweep() {
    const n = Math.round(1.3 * SR);
    const rand = makeRng(521);
    const raw = new Float64Array(n);
    const fc = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      raw[i] = (rand() * 2 - 1) * Math.sin(Math.PI * Math.min(1, t / 1.3));
      fc[i] = 320 + 2600 * Math.pow(t / 1.3, 0.7);
    }
    const sweep = svfProcess(raw, fc, 0.45, 'bp');
    const ping = fmBell(noteHz('G6'), 1.1, { modRatio: 2.0, modIndex: 1.4, decay: 0.5 });
    for (let i = 0; i < n; i++) sweep[i] = sweep[i] * 0.55 + (ping[i] || 0) * 0.36;
    return sweep;
  },
  swarm_coalesce() {
    const n = Math.round(1.4 * SR);
    const out = new Float64Array(n);
    const notes = ['C5', 'G5', 'D6', 'G6'];
    for (let k = 0; k < notes.length; k++) {
      const b = fmBell(noteHz(notes[k]), 1.1, { modRatio: 2.0, modIndex: 1.2, decay: 0.45 });
      const off = Math.round(k * 0.08 * SR);
      for (let i = 0; i < b.length && off + i < n; i++) out[off + i] += b[i] * 0.24;
    }
    const bed = SFX.whoosh_up();
    for (let i = 0; i < bed.length && i < n; i++) out[i] += bed[i] * 0.42;
    return out;
  },
  focus_click() {
    const r = rimshot(522);
    const b = fmBell(noteHz('C6'), 0.22, { modRatio: 2.5, modIndex: 1.1, decay: 0.06 });
    const out = new Float64Array(b.length);
    for (let i = 0; i < out.length; i++) out[i] = (r[i] || 0) * 0.5 + b[i] * 0.35;
    return out;
  },

  // 06 Clay Theater
  clay_plop() {
    const n = Math.round(0.3 * SR);
    const out = new Float64Array(n);
    let ph = 0;
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      const f = 90 + 180 * Math.exp(-t / 0.04) + 22 * Math.sin(TWO_PI * 14 * t);
      ph += (TWO_PI * f) / SR;
      out[i] = Math.sin(ph) * Math.exp(-t / 0.11) * 0.76;
    }
    return out;
  },
  clay_hop() {
    const m = marimba(noteHz('E5'), 0.28);
    const p = SFX.ball_pop();
    const out = new Float64Array(m.length);
    for (let i = 0; i < out.length; i++) out[i] = m[i] * 0.55 + (p[i] || 0) * 0.45;
    return out;
  },
  star_chime() {
    const n = Math.round(1.6 * SR);
    const out = new Float64Array(n);
    const chord = ['C5', 'E5', 'G5', 'B5', 'D6'];
    for (let k = 0; k < chord.length; k++) {
      const b = fmBell(noteHz(chord[k]), 1.4, { modRatio: 2.0, modIndex: 1.0, decay: 0.65 });
      const off = Math.round(k * 0.045 * SR);
      for (let i = 0; i < b.length && off + i < n; i++) out[off + i] += b[i] * 0.25;
    }
    return out;
  },

  // 07 CAD Blueprint
  draft_pen() {
    const n = Math.round(0.42 * SR);
    const rand = makeRng(523);
    const raw = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      raw[i] = (rand() * 2 - 1) * (0.55 + 0.45 * Math.sin(TWO_PI * 11 * t)) * Math.sin((Math.PI * t) / 0.42);
    }
    return svfProcess(raw, 3400, 0.8, 'bp');
  },
  servo_explode() {
    const n = Math.round(0.65 * SR);
    const rand = makeRng(524);
    const raw = new Float64Array(n);
    const fc = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      raw[i] = (rand() * 2 - 1) * Math.sin((Math.PI * t) / 0.65);
      fc[i] = 900 + 2400 * (t / 0.65);
    }
    const hiss = svfProcess(raw, fc, 0.55, 'bp');
    const out = new Float64Array(n);
    let ph = 0;
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      const f = 190 + 260 * (t / 0.65);
      ph += (TWO_PI * f) / SR;
      out[i] = hiss[i] * 0.5 + Math.sin(ph) * Math.sin((Math.PI * t) / 0.65) * 0.28;
    }
    return out;
  },
  laser_wipe() {
    return SFX.orb_magnify();
  },
  metal_latch() {
    const n = Math.round(0.32 * SR);
    const b = fmBell(noteHz('A5'), 0.28, { modRatio: 2.756, modIndex: 2.4, decay: 0.1 });
    const k = softKick(0.18, 220, 65);
    const out = new Float64Array(n);
    for (let i = 0; i < n; i++) out[i] = (b[i] || 0) * 0.48 + (k[i] || 0) * 0.62;
    return out;
  },

  // 08 Swiss Kinetic
  grid_zip() {
    const n = Math.round(0.24 * SR);
    const rand = makeRng(525);
    const raw = new Float64Array(n);
    const fc = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      raw[i] = (rand() * 2 - 1) * Math.sin((Math.PI * t) / 0.24);
      fc[i] = 1800 + 5200 * (t / 0.24);
    }
    return svfProcess(raw, fc, 0.75, 'bp');
  },
  swiss_slam() {
    const k = softKick(0.28, 175, 48);
    const r = rimshot(526);
    const out = new Float64Array(k.length);
    for (let i = 0; i < out.length; i++) out[i] = k[i] * 0.85 + (r[i] || 0) * 0.58;
    return out;
  },
  type_clack() {
    return rimshot(527);
  },

  // 09 Candy 3D
  ceramic_drop() {
    const m = marimba(noteHz('G5'), 0.26);
    const k = softKick(0.18, 160, 64);
    const out = new Float64Array(m.length);
    for (let i = 0; i < out.length; i++) out[i] = m[i] * 0.6 + (k[i] || 0) * 0.55;
    return out;
  },
  brass_whir() {
    const n = Math.round(1.1 * SR);
    const out = new Float64Array(n);
    let ph = 0;
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      const rate = 6 + 18 * Math.min(1, t / 0.8);
      const f = 440 + 40 * Math.sin(TWO_PI * rate * t);
      ph += (TWO_PI * f) / SR;
      out[i] = Math.sin(ph) * Math.sin((Math.PI * t) / 1.1) * 0.28;
    }
    const ch = fmBell(noteHz('A5'), 0.9, { modRatio: 2.0, modIndex: 1.5, decay: 0.4 });
    for (let i = 0; i < ch.length && i < n; i++) out[i] += ch[i] * 0.32;
    return out;
  },
  glass_roll() {
    const n = Math.round(1.3 * SR);
    const rand = makeRng(528);
    const raw = new Float64Array(n);
    for (let i = 0; i < n; i++) raw[i] = (rand() * 2 - 1) * Math.sin((Math.PI * i) / n);
    const roll = svfProcess(raw, 420, 0.7, 'lp');
    const clink = fmBell(noteHz('E6'), 1.0, { modRatio: 2.0, modIndex: 1.1, decay: 0.4 });
    for (let i = 0; i < n; i++) roll[i] = roll[i] * 0.45 + (clink[i] || 0) * 0.32;
    return roll;
  },

  // 10 Synthwave VHS
  vhs_insert() {
    const n = Math.round(0.45 * SR);
    const rand = makeRng(529);
    const raw = new Float64Array(n);
    for (let i = 0; i < n; i++) raw[i] = (rand() * 2 - 1) * Math.exp(-(i / SR) / 0.14);
    const snap = svfProcess(raw, 2600, 0.65, 'bp');
    const clunk = softKick(0.18, 190, 58);
    const out = new Float64Array(n);
    for (let i = 0; i < n; i++) out[i] = snap[i] * 0.55 + (clunk[i] || 0) * 0.65;
    return out;
  },
  outrun_pass() {
    return SFX.whoosh_up();
  },
  chrome_flash() {
    const br = analogBrass(['A3', 'E4', 'A4', 'C#5'].map(noteHz), 1.1, { cutoffLo: 400, cutoffHi: 3200 });
    const sp = SFX.sparkle_hi();
    const gs = gatedSnare(530);
    const out = new Float64Array(br.length);
    for (let i = 0; i < out.length; i++) out[i] = br[i] * 0.65 + (sp[i] || 0) * 0.32 + (gs[i] || 0) * 0.48;
    return out;
  },
  domino_clink() {
    const b = fmBell(noteHz('A6'), 0.24, { modRatio: 2.3, modIndex: 1.4, decay: 0.07 });
    const k = softKick(0.10, 210, 75);
    const out = new Float64Array(b.length);
    for (let i = 0; i < out.length; i++) out[i] = b[i] * 0.52 + (k[i] || 0) * 0.48;
    return out;
  },

  // 11 Bento Keynote
  bento_whoosh() {
    return SFX.whoosh_up();
  },
  chip_hum() {
    const bass = subBass(noteHz('D2'), 0.85, { glideFrom: noteHz('A2'), drive: 1.25 });
    const bell = fmBell(noteHz('A5'), 0.75, { modRatio: 2.0, modIndex: 1.1, decay: 0.28 });
    const out = new Float64Array(Math.max(bass.length, bell.length));
    for (let i = 0; i < out.length; i++) out[i] = (bass[i] || 0) * 0.62 + (bell[i] || 0) * 0.38;
    return out;
  },
  ui_chime() {
    const n = Math.round(0.45 * SR);
    const b1 = fmBell(noteHz('F#5'), 0.42, { modRatio: 2.0, modIndex: 1.0, decay: 0.16 });
    const b2 = fmBell(noteHz('A5'), 0.36, { modRatio: 2.0, modIndex: 1.0, decay: 0.18 });
    const out = new Float64Array(n);
    const off = Math.round(0.08 * SR);
    for (let i = 0; i < n; i++) out[i] = (b1[i] || 0) * 0.45 + (i >= off ? (b2[i - off] || 0) * 0.5 : 0);
    return out;
  },

  // 12 Globe Network
  sonar_ping() {
    return fmBell(noteHz('F#6'), 0.85, { modRatio: 1.0, modIndex: 0.4, decay: 0.36 });
  },
  arc_launch() {
    const dur = 0.42;
    const n = Math.round(dur * SR);
    const rand = makeRng(531);
    const raw = new Float64Array(n);
    const fc = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      const u = i / n;
      raw[i] = (rand() * 2 - 1) * Math.sin(Math.PI * u) * 0.55;
      fc[i] = 600 + 3800 * u;
    }
    const air = svfProcess(raw, fc, 0.7, 'bp');
    const bell = fmBell(noteHz('C#6'), 0.38, { modRatio: 2.0, modIndex: 1.3, decay: 0.12 });
    for (let i = 0; i < n; i++) air[i] = air[i] * 0.6 + (bell[i] || 0) * 0.42;
    return air;
  },

  // 13 Isometric City
  tower_pop() {
    const m = marimba(noteHz('E5'), 0.24);
    const k = softKick(0.14, 185, 65);
    const out = new Float64Array(m.length);
    for (let i = 0; i < out.length; i++) out[i] = m[i] * 0.62 + (k[i] || 0) * 0.48;
    return out;
  },
  night_chime() {
    const n = Math.round(0.95 * SR);
    const out = new Float64Array(n);
    const notes = ['B5', 'F#6', 'A6'];
    for (let k = 0; k < notes.length; k++) {
      const b = fmBell(noteHz(notes[k]), 0.65, { modRatio: 2.0, modIndex: 1.1, decay: 0.28 });
      const off = Math.round(k * 0.09 * SR);
      for (let i = 0; i < b.length && off + i < n; i++) out[off + i] += b[i] * 0.32;
    }
    return out;
  },

  // 14 Editorial Data
  ticker_roll() {
    return rimshot(532);
  },
  marker_highlight() {
    return SFX.marker_draw();
  },

  // 15 Fourier Chalkboard
  chalk_draw() {
    const n = Math.round(0.32 * SR);
    const rand = makeRng(533);
    const raw = new Float64Array(n);
    for (let i = 0; i < n; i++) raw[i] = (rand() * 2 - 1) * Math.sin((Math.PI * i) / n);
    return svfProcess(raw, 2800, 1.35, 'bp');
  },
  harmonic_lock() {
    const ch = fmBell(noteHz('G5'), 0.72, { modRatio: 2.0, modIndex: 0.9, decay: 0.3 });
    const sub = subBass(noteHz('C2'), 0.55, { drive: 1.15 });
    for (let i = 0; i < ch.length; i++) ch[i] = ch[i] * 0.55 + (sub[i] || 0) * 0.45;
    return ch;
  },
  bell_gong() {
    const n = Math.round(1.5 * SR);
    const out = new Float64Array(n);
    const notes = ['D5', 'A5', 'F#6'];
    for (let k = 0; k < notes.length; k++) {
      const b = fmBell(noteHz(notes[k]), 1.35, { modRatio: 2.0, modIndex: 1.15, decay: 0.58 });
      for (let i = 0; i < b.length && i < n; i++) out[i] += b[i] * (0.42 - k * 0.08);
    }
    const thump = softKick(0.14, 150, 52);
    for (let i = 0; i < thump.length && i < n; i++) out[i] += thump[i] * 0.48;
    return out;
  },
  engine_rev() {
    const dur = 0.68;
    const n = Math.round(dur * SR);
    const rand = makeRng(534);
    const raw = new Float64Array(n);
    const air = new Float64Array(n);
    const fc = new Float64Array(n);
    let ph = 0;
    for (let i = 0; i < n; i++) {
      const u = i / n;
      const f = 72 + 125 * Math.pow(u, 0.75);
      ph = (ph + f / SR) % 1;
      const saw = ph * 2 - 1;
      const env = Math.sin(Math.PI * Math.pow(u, 0.7));
      raw[i] = (saw * 0.65 + (ph * 2 < 1 ? 0.35 : -0.35)) * env;
      air[i] = (rand() * 2 - 1) * env * 0.42;
      fc[i] = 320 + 2400 * u;
    }
    const growl = svfProcess(raw, 1100, 0.75, 'lp');
    const turbo = svfProcess(air, fc, 0.6, 'bp');
    const out = new Float64Array(n);
    for (let i = 0; i < n; i++) out[i] = Math.tanh((growl[i] * 0.72 + turbo[i] * 0.55) * 1.4) * 0.85;
    return out;
  },

  // 16–22 Punchy Intro SFX
  code_theme_flip() {
    const k = softKick(0.26, 195, 52);
    const w = SFX.grid_zip();
    const out = new Float64Array(k.length);
    for (let i = 0; i < out.length; i++) out[i] = k[i] * 0.72 + (w[i] || 0) * 0.55;
    return out;
  },
  orb_spawn() {
    return fmBell(noteHz('A5'), 0.68, { modRatio: 2.0, modIndex: 1.5, decay: 0.28 });
  },
  code_bounce_1() { return marimba(noteHz('C5'), 0.24); },
  code_bounce_2() { return marimba(noteHz('E5'), 0.24); },
  code_bounce_3() { return marimba(noteHz('G5'), 0.28); },
  portal_dive() {
    const w = SFX.whoosh_up();
    const b = subBass(noteHz('D2'), 0.55, { glideFrom: noteHz('A2'), drive: 1.3 });
    const out = new Float64Array(Math.max(w.length, b.length));
    for (let i = 0; i < out.length; i++) out[i] = (w[i] || 0) * 0.65 + (b[i] || 0) * 0.55;
    return out;
  },
  orb_land() {
    const k = softKick(0.24, 155, 48);
    const ch = fmBell(noteHz('E6'), 0.75, { modRatio: 2.0, modIndex: 1.2, decay: 0.32 });
    const out = new Float64Array(ch.length);
    for (let i = 0; i < out.length; i++) out[i] = (k[i] || 0) * 0.7 + ch[i] * 0.52;
    return out;
  },
  drum_whir() { return SFX.brass_whir(); },
  drum_clack() {
    const r = rimshot(541);
    const m = marimba(noteHz('G4'), 0.16);
    const out = new Float64Array(m.length);
    for (let i = 0; i < out.length; i++) out[i] = (r[i] || 0) * 0.65 + m[i] * 0.45;
    return out;
  },
  lock_chime() { return SFX.bell_gong(); },
  whoosh_smash() {
    const w = SFX.whoosh_up();
    const s = SFX.swiss_slam();
    const out = new Float64Array(Math.max(w.length, s.length));
    for (let i = 0; i < out.length; i++) out[i] = (w[i] || 0) * 0.75 + (s[i] || 0) * 0.48;
    return out;
  },
  glass_knock() {
    const m = marimba(noteHz('C4'), 0.22);
    const r = rimshot(542);
    const out = new Float64Array(m.length);
    for (let i = 0; i < out.length; i++) out[i] = m[i] * 0.68 + (r[i] || 0) * 0.52;
    return out;
  },
  glass_crack_heavy() {
    const k = softKick(0.32, 165, 45);
    const s = SFX.glass_knock();
    const out = new Float64Array(k.length);
    for (let i = 0; i < out.length; i++) out[i] = k[i] * 0.8 + (s[i] || 0) * 0.55;
    return out;
  },
  glass_shatter() {
    const n = Math.round(1.1 * SR);
    const rand = makeRng(543);
    const noise = new Float64Array(n);
    for (let i = 0; i < n; i++) noise[i] = (rand() * 2 - 1) * Math.exp(-(i / SR) / 0.24);
    const shards = svfProcess(noise, 4600, 0.8, 'hp');
    const boom = softKick(0.45, 160, 42);
    const bell = fmBell(noteHz('B6'), 0.6, { modRatio: 2.75, modIndex: 1.8, decay: 0.18 });
    const out = new Float64Array(n);
    for (let i = 0; i < n; i++) out[i] = Math.tanh((shards[i] * 0.85 + (boom[i] || 0) * 0.72 + (bell[i] || 0) * 0.35) * 1.35) * 0.9;
    return out;
  },
  foil_tear() { return SFX.paper_tear(); },
  card_whoosh() { return SFX.grid_zip(); },
  foil_flip_flash() { return SFX.outro_burst(); },
  flap_clatter() {
    const n = Math.round(0.48 * SR);
    const out = new Float64Array(n);
    for (let k = 0; k < 5; k++) {
      const r = rimshot(550 + k);
      const off = Math.round(k * 0.08 * SR);
      for (let i = 0; i < r.length && off + i < n; i++) out[off + i] += r[i] * (0.38 + k * 0.06);
    }
    return out;
  },
  flap_wave() {
    const n = Math.round(0.65 * SR);
    const out = new Float64Array(n);
    for (let k = 0; k < 8; k++) {
      const r = rimshot(560 + k);
      const off = Math.round(k * 0.055 * SR);
      for (let i = 0; i < r.length && off + i < n; i++) out[off + i] += r[i] * 0.36;
    }
    const ch = fmBell(noteHz('G5'), 0.55, { modRatio: 2.0, modIndex: 1.0, decay: 0.22 });
    for (let i = 0; i < n; i++) out[i] += (ch[i] || 0) * 0.35;
    return out;
  },
  brick_clack() { return SFX.clay_hop(); },
  crown_drop() { return SFX.star_chime(); },
  comic_boom() { return SFX.impact_boom(); },
  comic_zap() {
    const k = softKick(0.16, 220, 62);
    const r = rimshot(570);
    const out = new Float64Array(k.length);
    for (let i = 0; i < out.length; i++) out[i] = k[i] * 0.65 + (r[i] || 0) * 0.65;
    return out;
  },
  comic_pow() { return SFX.card_slap(); },
  paper_curl() { return SFX.paper_tear(); },
  hop_world_1() {
    const m = marimba(noteHz('C5'), 0.36);
    const k = softKick(0.24, 165, 50);
    const a = SFX.expand_air();
    const out = new Float64Array(a.length);
    for (let i = 0; i < out.length; i++) out[i] = (m[i] || 0) * 0.62 + (k[i] || 0) * 0.68 + a[i] * 0.42;
    return out;
  },
  hop_world_2() {
    const m = marimba(noteHz('E5'), 0.36);
    const k = softKick(0.24, 175, 52);
    const a = SFX.expand_air();
    const out = new Float64Array(a.length);
    for (let i = 0; i < out.length; i++) out[i] = (m[i] || 0) * 0.64 + (k[i] || 0) * 0.68 + a[i] * 0.44;
    return out;
  },
  hop_world_3() {
    const m = fmBell(noteHz('G5'), 0.42, { modRatio: 2.0, modIndex: 1.3, decay: 0.18 });
    const k = softKick(0.26, 185, 54);
    const a = SFX.expand_air();
    const out = new Float64Array(a.length);
    for (let i = 0; i < out.length; i++) out[i] = (m[i] || 0) * 0.56 + (k[i] || 0) * 0.72 + a[i] * 0.46;
    return out;
  },
  hop_world_4() {
    const m = fmBell(noteHz('C6'), 0.65, { modRatio: 2.0, modIndex: 1.2, decay: 0.30 });
    const k = softKick(0.30, 195, 48);
    const a = SFX.expand_air();
    const out = new Float64Array(m.length);
    for (let i = 0; i < out.length; i++) out[i] = m[i] * 0.60 + (k[i] || 0) * 0.75 + (a[i] || 0) * 0.48;
    return out;
  },
  needle_drop() {
    const n = Math.round(0.62 * SR);
    const rand = makeRng(581);
    const raw = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      const pop = t < 0.012 ? (rand() * 2 - 1) * Math.exp(-t / 0.0025) * 1.4 : 0;
      const crackle = rand() > 0.985 ? (rand() * 2 - 1) * 0.55 * Math.exp(-t / 0.45) : (rand() * 2 - 1) * 0.04;
      raw[i] = pop + crackle;
    }
    const vinyl = svfProcess(raw, 2800, 0.75, 'bp');
    const thump = softKick(0.28, 130, 44);
    const out = new Float64Array(n);
    for (let i = 0; i < n; i++) out[i] = Math.tanh((vinyl[i] * 0.95 + (thump[i] || 0) * 0.78) * 1.3) * 0.9;
    return out;
  },
  af_beep() {
    const n = Math.round(0.14 * SR);
    const b1 = fmBell(noteHz('E6'), 0.07, { modRatio: 1.0, modIndex: 0.3, decay: 0.04 });
    const b2 = fmBell(noteHz('B6'), 0.09, { modRatio: 1.0, modIndex: 0.3, decay: 0.05 });
    const out = new Float64Array(n);
    const off = Math.round(0.048 * SR);
    for (let i = 0; i < n; i++) out[i] = (b1[i] || 0) * 0.45 + (i >= off ? (b2[i - off] || 0) * 0.52 : 0);
    return out;
  },
  camera_shutter() {
    const n = Math.round(0.22 * SR);
    const r1 = rimshot(591);
    const r2 = rimshot(592);
    const k = softKick(0.10, 240, 75);
    const out = new Float64Array(n);
    const off = Math.round(0.042 * SR);
    for (let i = 0; i < n; i++) {
      out[i] = (r1[i] || 0) * 0.72 + (k[i] || 0) * 0.42 + (i >= off ? (r2[i - off] || 0) * 0.65 : 0);
    }
    return out;
  },

  // 26–30 New Distinct Intro SFX
  prism_chord() {
    const n = Math.round(1.55 * SR);
    const out = new Float64Array(n);
    const lydian = ['C5', 'E5', 'G5', 'B5', 'D6', 'F#6', 'A6'];
    for (let k = 0; k < lydian.length; k++) {
      const b = fmBell(noteHz(lydian[k]), 1.25, { modRatio: 2.0, modIndex: 1.35, decay: 0.56 });
      const off = Math.round(k * 0.032 * SR);
      for (let i = 0; i < b.length && off + i < n; i++) out[off + i] += b[i] * 0.24;
    }
    const air = SFX.expand_air();
    for (let i = 0; i < air.length && i < n; i++) out[i] += air[i] * 0.42;
    return out;
  },
  wax_stamp_thud() {
    const n = Math.round(0.55 * SR);
    const k = softKick(0.38, 138, 42);
    const m = marimba(noteHz('D3'), 0.26);
    const b = fmBell(noteHz('A5'), 0.42, { modRatio: 2.4, modIndex: 1.1, decay: 0.16 });
    const out = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      out[i] = Math.tanh(((k[i] || 0) * 0.85 + (m[i] || 0) * 0.55 + (b[i] || 0) * 0.28) * 1.25) * 0.9;
    }
    return out;
  },
  lever_pull() {
    const n = Math.round(0.42 * SR);
    const out = new Float64Array(n);
    for (let k = 0; k < 5; k++) {
      const r = rimshot(601 + k);
      const off = Math.round(k * 0.048 * SR);
      for (let i = 0; i < r.length && off + i < n; i++) out[off + i] += r[i] * 0.36;
    }
    const clunk = softKick(0.22, 185, 52);
    const cOff = Math.round(0.22 * SR);
    for (let i = 0; i < clunk.length && cOff + i < n; i++) out[cOff + i] += clunk[i] * 0.78;
    return out;
  },
  reel_stop() {
    const k = softKick(0.22, 195, 54);
    const r = rimshot(612);
    const b = fmBell(noteHz('C6'), 0.24, { modRatio: 2.0, modIndex: 1.2, decay: 0.09 });
    const out = new Float64Array(b.length);
    for (let i = 0; i < out.length; i++) out[i] = (k[i] || 0) * 0.72 + (r[i] || 0) * 0.62 + b[i] * 0.36;
    return out;
  },
  jackpot_bell() {
    const n = Math.round(1.45 * SR);
    const out = new Float64Array(n);
    const notes = ['G5', 'B5', 'D6', 'G6', 'B6'];
    for (let k = 0; k < 10; k++) {
      const nt = notes[k % notes.length];
      const b = fmBell(noteHz(nt), 0.55, { modRatio: 2.0, modIndex: 1.5, decay: 0.24 });
      const off = Math.round(k * 0.065 * SR);
      for (let i = 0; i < b.length && off + i < n; i++) out[off + i] += b[i] * 0.28;
    }
    const k0 = softKick(0.32, 165, 48);
    for (let i = 0; i < k0.length && i < n; i++) out[i] += k0[i] * 0.65;
    return out;
  },
  paper_fold() {
    const n = Math.round(0.28 * SR);
    const rand = makeRng(625);
    const raw = new Float64Array(n);
    const fc = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      const u = i / n;
      raw[i] = (rand() * 2 - 1) * Math.sin(Math.PI * Math.pow(u, 0.65)) * 0.85;
      fc[i] = 1600 + 2600 * (1 - u);
    }
    const rustle = svfProcess(raw, fc, 0.75, 'bp');
    const snap = marimba(noteHz('F4'), 0.14);
    const out = new Float64Array(n);
    for (let i = 0; i < n; i++) out[i] = rustle[i] * 0.75 + (snap[i] || 0) * 0.34;
    return out;
  },
  capsule_pop() {
    const p = SFX.ball_pop();
    const b = fmBell(noteHz('E6'), 0.48, { modRatio: 2.0, modIndex: 1.4, decay: 0.20 });
    const out = new Float64Array(b.length);
    for (let i = 0; i < out.length; i++) out[i] = (p[i] || 0) * 0.85 + b[i] * 0.45;
    return out;
  },
  type_strike() {
    const r = rimshot(641);
    const k = softKick(0.11, 235, 68);
    const b = fmBell(noteHz('A6'), 0.08, { modRatio: 2.7, modIndex: 1.8, decay: 0.03 });
    const out = new Float64Array(r.length);
    for (let i = 0; i < out.length; i++) out[i] = r[i] * 0.78 + (k[i] || 0) * 0.52 + (b[i] || 0) * 0.32;
    return out;
  },
  carriage_ding() {
    const n = Math.round(0.95 * SR);
    const zip = SFX.grid_zip();
    const d1 = fmBell(noteHz('D7'), 0.85, { modRatio: 2.0, modIndex: 1.6, decay: 0.42 });
    const d2 = fmBell(noteHz('A6'), 0.72, { modRatio: 2.41, modIndex: 1.1, decay: 0.35 });
    const out = new Float64Array(n);
    const bellOff = Math.round(0.10 * SR);
    for (let i = 0; i < n; i++) {
      out[i] = (zip[i] || 0) * 0.52 + (i >= bellOff ? ((d1[i - bellOff] || 0) * 0.62 + (d2[i - bellOff] || 0) * 0.38) : 0);
    }
    return out;
  },
  vault_bolt() {
    const n = Math.round(0.62 * SR);
    const out = new Float64Array(n);
    for (let k = 0; k < 6; k++) {
      const m = SFX.metal_latch();
      const off = Math.round(k * 0.035 * SR);
      for (let i = 0; i < m.length && off + i < n; i++) out[off + i] += m[i] * 0.36;
    }
    const boom = softKick(0.42, 145, 42);
    for (let i = 0; i < boom.length && i < n; i++) out[i] = Math.tanh((out[i] + boom[i] * 0.75) * 1.25) * 0.9;
    return out;
  },
  vault_swing() {
    const sub = subBass(noteHz('D1'), 0.78, { glideFrom: noteHz('A1'), drive: 1.35 });
    const air = SFX.expand_air();
    const out = new Float64Array(Math.max(sub.length, air.length));
    for (let i = 0; i < out.length; i++) out[i] = (sub[i] || 0) * 0.65 + (air[i] || 0) * 0.55;
    return out;
  },
  steel_clack() {
    const n = Math.round(0.36 * SR);
    const b1 = fmBell(3180, 0.36, { modRatio: 2.756, modIndex: 2.2, decay: 0.08 });
    const b2 = fmBell(5240, 0.22, { modRatio: 1.414, modIndex: 1.5, decay: 0.05 });
    const r = rimshot(655);
    const out = new Float64Array(n);
    for (let i = 0; i < n; i++) out[i] = Math.tanh(((b1[i] || 0) * 0.62 + (b2[i] || 0) * 0.42 + (r[i] || 0) * 0.55) * 1.35) * 0.9;
    return out;
  },
  steel_clack_heavy() {
    const cl = SFX.steel_clack();
    const k = softKick(0.28, 175, 48);
    const ch = fmBell(noteHz('A5'), 0.62, { modRatio: 2.0, modIndex: 1.2, decay: 0.28 });
    const out = new Float64Array(ch.length);
    for (let i = 0; i < out.length; i++) out[i] = (cl[i] || 0) * 0.85 + (k[i] || 0) * 0.68 + ch[i] * 0.42;
    return out;
  },
  ink_roller() {
    const n = Math.round(0.75 * SR);
    const rand = makeRng(662);
    const raw = new Float64Array(n);
    const fc = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      const u = i / n;
      raw[i] = (rand() * 2 - 1) * Math.sin(Math.PI * u) * 0.65;
      fc[i] = 750 + 950 * Math.sin(Math.PI * u);
    }
    return svfProcess(raw, fc, 0.65, 'bp');
  },
  press_cylinder() {
    const n = Math.round(0.85 * SR);
    const sub = subBass(noteHz('E1'), 0.82, { glideFrom: noteHz('B1'), drive: 1.3 });
    const roll = SFX.ink_roller();
    const k = softKick(0.26, 150, 46);
    const out = new Float64Array(n);
    for (let i = 0; i < n; i++) out[i] = Math.tanh(((sub[i] || 0) * 0.58 + (roll[i] || 0) * 0.62 + (k[i] || 0) * 0.55) * 1.2) * 0.88;
    return out;
  },
  sand_shimmer() {
    const n = Math.round(1.15 * SR);
    const rand = makeRng(671);
    const raw = new Float64Array(n);
    for (let i = 0; i < n; i++) raw[i] = (rand() * 2 - 1) * Math.sin((Math.PI * i) / n) * 0.35;
    const hiss = svfProcess(raw, 4800, 0.85, 'bp');
    const b1 = fmBell(noteHz('A6'), 0.9, { modRatio: 2.0, modIndex: 0.9, decay: 0.42 });
    const out = new Float64Array(n);
    for (let i = 0; i < n; i++) out[i] = (hiss[i] || 0) * 0.65 + (b1[i] || 0) * 0.32;
    return out;
  },
  metro_tick_hi() {
    const m = marimba(noteHz('C6'), 0.16);
    const r = rimshot(672);
    const out = new Float64Array(Math.max(m.length, r.length));
    for (let i = 0; i < out.length; i++) out[i] = (m[i] || 0) * 0.68 + (r[i] || 0) * 0.65;
    return out;
  },
  metro_tick_lo() {
    const m = marimba(noteHz('G5'), 0.16);
    const r = rimshot(673);
    const out = new Float64Array(Math.max(m.length, r.length));
    for (let i = 0; i < out.length; i++) out[i] = (m[i] || 0) * 0.68 + (r[i] || 0) * 0.62;
    return out;
  },
  fizz_boil() {
    const n = Math.round(0.85 * SR);
    const rand = makeRng(674);
    const raw = new Float64Array(n);
    const fc = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      const u = i / n;
      raw[i] = (rand() * 2 - 1) * Math.sin(Math.PI * u) * 0.62;
      fc[i] = 1200 + 2800 * u;
    }
    return svfProcess(raw, fc, 0.75, 'bp');
  },
  billiard_break() {
    const n = Math.round(0.75 * SR);
    const out = new Float64Array(n);
    const offsets = [0, 0.018, 0.038, 0.065, 0.105, 0.16];
    for (let k = 0; k < offsets.length; k++) {
      const cl = SFX.domino_clink();
      const r = rimshot(680 + k);
      const off = Math.round(offsets[k] * SR);
      const g = 0.85 - k * 0.11;
      for (let i = 0; i < Math.max(cl.length, r.length) && off + i < n; i++) {
        out[off + i] += ((cl[i] || 0) * 0.62 + (r[i] || 0) * 0.58) * g;
      }
    }
    const boom = softKick(0.24, 185, 50);
    for (let i = 0; i < boom.length && i < n; i++) out[i] = Math.tanh((out[i] + (boom[i] || 0) * 0.65) * 1.25) * 0.9;
    return out;
  },
  arrow_thud() {
    const k = softKick(0.20, 175, 48);
    const r = rimshot(690);
    const out = new Float64Array(Math.max(k.length, r.length));
    for (let i = 0; i < out.length; i++) out[i] = (k[i] || 0) * 0.78 + (r[i] || 0) * 0.58;
    return out;
  },
  arrow_bullseye() {
    const t = SFX.arrow_thud();
    const b = fmBell(noteHz('D6'), 0.68, { modRatio: 2.0, modIndex: 1.3, decay: 0.30 });
    const out = new Float64Array(Math.max(t.length, b.length));
    for (let i = 0; i < out.length; i++) out[i] = (t[i] || 0) * 0.85 + (b[i] || 0) * 0.52;
    return out;
  },
};

function mixMono(L, R, startSec, mono, gain = 1, pan = 0) {
  const start = Math.round(startSec * SR);
  const p = clamp((pan + 1) * 0.5, 0, 1);
  const gL = Math.cos(p * Math.PI * 0.5) * gain;
  const gR = Math.sin(p * Math.PI * 0.5) * gain;
  for (let i = 0; i < mono.length; i++) {
    const idx = start + i;
    if (idx >= 0 && idx < L.length) {
      L[idx] += mono[i] * gL;
      R[idx] += mono[i] * gR;
    }
  }
}

function addStereoDelay(L, R, delaySec = 0.375, feedback = 0.28, mix = 0.16) {
  const dL = Math.round(delaySec * SR);
  const dR = Math.round(delaySec * 1.333 * SR);
  const bufL = new Float64Array(L.length);
  const bufR = new Float64Array(R.length);
  for (let i = 0; i < L.length; i++) {
    const tapL = i >= dL ? bufR[i - dL] * feedback : 0;
    const tapR = i >= dR ? bufL[i - dR] * feedback : 0;
    bufL[i] = L[i] * mix + tapL;
    bufR[i] = R[i] * mix + tapR;
    L[i] += tapL;
    R[i] += tapR;
  }
}

function addStereoReverb(L, R, wet = 0.24, decay = 0.75) {
  const combL = [1487, 1741, 2029, 2347];
  const combR = [1511, 1777, 2063, 2381];
  const n = L.length;
  const wetL = new Float64Array(n);
  const wetR = new Float64Array(n);
  function runComb(src, dst, delaySamples, fb) {
    let lp = 0;
    const buf = new Float64Array(delaySamples);
    let idx = 0;
    for (let i = 0; i < n; i++) {
      const y = buf[idx];
      lp = y * 0.72 + lp * 0.28;
      buf[idx] = src[i] + lp * fb;
      dst[i] += y * 0.25;
      idx = (idx + 1) % delaySamples;
    }
  }
  for (const d of combL) runComb(L, wetL, d, decay);
  for (const d of combR) runComb(R, wetR, d, decay);
  for (let i = 0; i < n; i++) {
    L[i] = L[i] * (1 - wet * 0.25) + wetL[i] * wet;
    R[i] = R[i] * (1 - wet * 0.25) + wetR[i] * wet;
  }
}

// ---------- Score Profiles ----------
function scoreGlass(L, R, start, dur) {
  const chords = [
    { t: 0.0, d: 2.2, bass: 'C2', pad: ['C3', 'G3', 'D4', 'E4'], arp: ['C5', 'E5', 'G5', 'B5', 'D6'] },
    { t: 2.0, d: 2.2, bass: 'A1', pad: ['A2', 'E3', 'B3', 'C4'], arp: ['A4', 'C5', 'E5', 'G5', 'B5'] },
    { t: 4.0, d: 2.2, bass: 'F1', pad: ['F2', 'C3', 'G3', 'A3'], arp: ['F4', 'A4', 'C5', 'E5', 'G5'] },
    { t: 6.0, d: 2.0, bass: 'G1', pad: ['G2', 'D3', 'A3', 'C4'], arp: ['G4', 'B4', 'D5', 'F#5', 'A5'] },
    { t: 8.0, d: Math.max(1.5, dur - 8.0), bass: 'C2', pad: ['C3', 'G3', 'B3', 'D4', 'E4'], arp: ['C5', 'E5', 'G5', 'B5', 'D6'] },
  ];
  for (const ch of chords) {
    if (ch.t >= dur) continue;
    const len = Math.min(ch.d, dur - ch.t);
    mixMono(L, R, start + ch.t, warmPad(ch.pad.map(noteHz), len), 0.34, 0);
    mixMono(L, R, start + ch.t, subBass(noteHz(ch.bass), Math.min(1.6, len)), 0.44, 0);
  }
  for (let t = 0.25; t < Math.min(dur - 0.5, 8.25); t += 0.25) {
    const ch = chords.slice().reverse().find((c) => t >= c.t) || chords[0];
    const idx = Math.floor(t / 0.25) % ch.arp.length;
    mixMono(L, R, start + t, fmBell(noteHz(ch.arp[idx]), 0.7, { modRatio: 2, modIndex: 1.4, decay: 0.32 }), 0.22, idx % 2 === 0 ? -0.35 : 0.35);
  }
  for (let t = 2.0; t < Math.min(dur - 0.5, 7.6); t += 0.5) {
    mixMono(L, R, start + t, softKick(0.3, 115, 48), 0.36, 0);
    if (t + 0.25 < dur) mixMono(L, R, start + t + 0.25, crispHat(0.055, Math.round(t * 100)), 0.14, 0.2);
  }
}

function scoreInk(L, R, start, dur) {
  // D Major Pentatonic Guzheng (D, E, F#, A, B) + Xiao Bamboo Flute
  mixMono(L, R, start, warmPad(['D2', 'A2', 'F#3'].map(noteHz), dur, { cutoffStart: 180, cutoffPeak: 520, attack: 1.0, release: 1.2 }), 0.28, 0);
  const plucks = [
    [0.25, 'D4', -0.25], [0.75, 'A4', 0.2], [1.25, 'F#4', -0.15], [1.75, 'E4', 0.25],
    [2.50, 'D5', -0.3], [3.00, 'B4', 0.15], [3.50, 'A4', -0.2], [4.00, 'F#4', 0.25],
    [4.75, 'E5', -0.2], [5.25, 'D5', 0.3], [5.75, 'A4', -0.15], [6.25, 'B4', 0.2],
    [7.00, 'D5', -0.25], [7.35, 'F#5', 0.25], [7.80, 'A5', 0.0],
  ];
  for (let i = 0; i < plucks.length; i++) {
    const [pt, pn, pan] = plucks[i];
    if (pt < dur) mixMono(L, R, start + pt, karplusPluck(noteHz(pn), 2.1, { brightness: 0.72, damping: 0.9972, seed: 700 + i }), 0.34, pan);
  }
  const fluteNotes = [
    [1.8, 'A4', 1.6], [3.6, 'F#4', 1.5], [5.4, 'E4', 1.3], [6.9, 'D5', 2.4],
  ];
  for (let i = 0; i < fluteNotes.length; i++) {
    const [ft, fn, fd] = fluteNotes[i];
    if (ft < dur) mixMono(L, R, start + ft, xiaoFlute(noteHz(fn), Math.min(fd, dur - ft), 800 + i), 0.32, 0.12);
  }
  // Resonant deep bronze bell at start & end
  mixMono(L, R, start + 0.22, fmBell(noteHz('D2'), 3.2, { modRatio: 1.414, modIndex: 1.2, decay: 1.6 }), 0.38, 0);
  if (dur > 8.4) mixMono(L, R, start + 8.38, fmBell(noteHz('D3'), 1.6, { modRatio: 1.414, modIndex: 0.9, decay: 1.0 }), 0.28, -0.2);
}

function scoreChrome(L, R, start, dur) {
  mixMono(L, R, start, warmPad(['D2', 'A2', 'F3', 'E4'].map(noteHz), dur, { cutoffStart: 140, cutoffPeak: 680, attack: 1.2, release: 1.0 }), 0.36, 0);
  mixMono(L, R, start, subBass(noteHz('D1'), Math.min(5.5, dur), { drive: 1.4 }), 0.44, 0);
  for (let t = 2.0; t < Math.min(dur - 0.6, 8.0); t += 0.5) {
    mixMono(L, R, start + t, subBass(noteHz(t < 5 ? 'D2' : 'A1'), 0.32, { drive: 1.3 }), 0.22 + 0.16 * (t / 8), 0);
  }
  if (dur > 4.0) mixMono(L, R, start + 3.2, analogBrass(['D2', 'A2', 'D3', 'F3'].map(noteHz), 2.8, { cutoffLo: 150, cutoffHi: 1500 }), 0.36, 0);
  if (dur > 7.5) {
    mixMono(L, R, start + 6.4, analogBrass(['Bb1', 'F2', 'C3', 'D3'].map(noteHz), 1.7, { cutoffLo: 180, cutoffHi: 2100 }), 0.42, 0);
    mixMono(L, R, start + 8.0, analogBrass(['D2', 'A2', 'E3', 'A3'].map(noteHz), Math.max(1.2, dur - 8.0), { cutoffLo: 220, cutoffHi: 2300 }), 0.44, 0);
  }
}

function scoreCollage(L, R, start, dur) {
  // 120 BPM Indie Boom-Bap (Kick on 1 & 2.5, Snare on 2 & 4, Rhodes Fmaj7 -> Em7 -> Dm7 -> Cmaj7)
  const chords = [
    { t: 0.0, d: 2.5, bass: 'F2', keys: ['F3', 'A3', 'C4', 'E4'] },
    { t: 2.5, d: 2.5, bass: 'E2', keys: ['E3', 'G3', 'B3', 'D4'] },
    { t: 5.0, d: 2.5, bass: 'D2', keys: ['D3', 'F3', 'A3', 'C4'] },
    { t: 7.5, d: Math.max(1.5, dur - 7.5), bass: 'C2', keys: ['C3', 'E3', 'G3', 'B3'] },
  ];
  for (const ch of chords) {
    if (ch.t >= dur) continue;
    mixMono(L, R, start + ch.t, subBass(noteHz(ch.bass), Math.min(1.6, ch.d), { drive: 1.08 }), 0.42, 0);
    for (let k = 0; k < ch.keys.length; k++) {
      mixMono(L, R, start + ch.t + k * 0.03, fmBell(noteHz(ch.keys[k]), Math.min(1.9, ch.d), { modRatio: 1.0, modIndex: 0.9, decay: 0.75 }), 0.16, -0.25 + k * 0.16);
    }
  }
  for (let bar = 0; bar < Math.floor(dur / 2); bar++) {
    const b = bar * 2;
    mixMono(L, R, start + b + 0.0, softKick(0.32, 125, 50), 0.46, 0);
    mixMono(L, R, start + b + 0.5, brushSnare(0.18, 900 + bar), 0.34, -0.1);
    mixMono(L, R, start + b + 0.75, softKick(0.28, 118, 50), 0.36, 0);
    mixMono(L, R, start + b + 1.0, softKick(0.32, 125, 50), 0.42, 0);
    mixMono(L, R, start + b + 1.5, brushSnare(0.18, 950 + bar), 0.36, 0.1);
    for (let e = 0; e < 8; e++) {
      mixMono(L, R, start + b + e * 0.25, crispHat(0.055, 600 + bar * 8 + e), e % 2 === 0 ? 0.16 : 0.1, 0.25);
    }
  }
}

function scoreReelIntro(L, R, start, dur) {
  // Bar 1 (0.0 -> 2.0s): deep A1 sub-pulses (matching reference quarter pulse tension)
  for (let q = 0; q < 4; q++) {
    const qt = q * 0.5;
    if (qt < Math.min(2.0, dur)) {
      mixMono(L, R, start + qt, subBass(noteHz('A1'), 0.45, { drive: 1.18 }), 0.54, 0);
    }
  }
  // Bar 2 (2.0 -> 4.0s): 120 BPM four-on-the-floor punchy kick + sidechain-pumped Am/C pad + off-beat bass
  if (dur > 2.0) {
    const bar2Dur = dur - 2.0;
    const padSamples = Math.round(bar2Dur * SR);
    const scPadL = new Float64Array(padSamples);
    const scPadR = new Float64Array(padSamples);
    const p1 = warmPad(['A3', 'C4', 'E4', 'G4'].map(noteHz), bar2Dur, { cutoffStart: 620, cutoffPeak: 1750, attack: 0.08, release: 0.35 });
    mixMono(scPadL, scPadR, 0, p1, 0.44, 0);
    // Apply sidechain ducking on every quarter beat (0, 0.5, 1.0, 1.5s within Bar 2)
    for (let q = 0; q < 4; q++) {
      const kIdx = Math.round(q * 0.5 * SR);
      const duckN = Math.round(0.35 * SR);
      for (let j = 0; j < duckN && kIdx + j < padSamples; j++) {
        const g = 1 - 0.55 * Math.exp(-(j / SR) / 0.18);
        scPadL[kIdx + j] *= g;
        scPadR[kIdx + j] *= g;
      }
      if (2.0 + q * 0.5 < dur) {
        mixMono(L, R, start + 2.0 + q * 0.5, softKick(0.38, 150, 46), 0.72, 0);
      }
      if (2.25 + q * 0.5 < dur) {
        mixMono(L, R, start + 2.25 + q * 0.5, subBass(noteHz(q < 2 ? 'A2' : 'C3'), 0.22, { drive: 1.2 }), 0.44, 0);
      }
    }
    const bar2Idx = Math.round((start + 2.0) * SR);
    for (let i = 0; i < padSamples && bar2Idx + i < L.length; i++) {
      L[bar2Idx + i] += scPadL[i];
      R[bar2Idx + i] += scPadR[i];
    }
    for (let e = 0; e < 8; e++) {
      const ht = 2.0 + e * 0.25;
      if (ht < dur) mixMono(L, R, start + ht, crispHat(e % 2 ? 0.075 : 0.055, 520 + e), e % 2 ? 0.22 : 0.12, 0.28);
    }
  }
}

function scoreReelOutro(L, R, start, dur) {
  // Warm resolving Am -> F -> C analog pad + bell cadence + tail
  mixMono(L, R, start, warmPad(['A3', 'E4', 'B4', 'C5'].map(noteHz), Math.min(dur, 4.4), { cutoffStart: 480, cutoffPeak: 1850, attack: 0.22, release: 1.2 }), 0.44, 0);
  mixMono(L, R, start, subBass(noteHz('A1'), Math.min(2.2, dur), { drive: 1.15 }), 0.44, 0);
  const chimes = [[0.0, 'A4', -0.2], [0.75, 'E5', 0.28], [2.0, 'C5', -0.2], [2.75, 'G5', 0.25]];
  for (const [ct, nt, pan] of chimes) {
    if (ct < dur - 0.5) mixMono(L, R, start + ct, fmBell(noteHz(nt), 1.8, { modRatio: 2, modIndex: 1.1, decay: 0.72 }), 0.24, pan);
  }
  if (dur > 4.2) {
    mixMono(L, R, start + 4.0, warmPad(['A3', 'E4', 'C5'].map(noteHz), dur - 4.0, { cutoffStart: 950, cutoffPeak: 620, attack: 0.15, release: 1.1 }), 0.36, 0);
  }
}

function scoreReelCard(L, R, start, dur, mode) {
  if (mode === 'reel_intro') {
    scoreReelIntro(L, R, start, dur);
  } else if (mode === 'reel_slate') {
    mixMono(L, R, start + 0.05, fmBell(noteHz('G5'), 0.75, { modRatio: 2, modIndex: 1.2, decay: 0.3 }), 0.25, 0.2);
  } else if (mode === 'reel_outro') {
    scoreReelOutro(L, R, start, dur);
  }
}

function scoreLidar(L, R, start, dur) {
  // Deep C minor atmospheric pulse + crystal radar pings
  const chords = [
    { t: 0.0, d: 2.6, bass: 'C2', pad: ['C3', 'G3', 'Eb4'] },
    { t: 2.5, d: 2.6, bass: 'G1', pad: ['G2', 'D3', 'Bb3'] },
    { t: 5.0, d: 2.6, bass: 'Ab1', pad: ['Ab2', 'Eb3', 'C4'] },
    { t: 7.5, d: Math.max(1.5, dur - 7.5), bass: 'Eb2', pad: ['Eb3', 'Bb3', 'G4'] },
  ];
  for (const ch of chords) {
    if (ch.t >= dur) continue;
    const len = Math.min(ch.d, dur - ch.t);
    mixMono(L, R, start + ch.t, warmPad(ch.pad.map(noteHz), len, { cutoffStart: 220, cutoffPeak: 1450, attack: 0.45, release: 0.8 }), 0.34, 0);
    mixMono(L, R, start + ch.t, subBass(noteHz(ch.bass), len * 0.9, { drive: 1.28 }), 0.44, 0);
  }
  const arp = ['G5', 'C6', 'Eb6', 'D6', 'G5', 'Bb5', 'F5', 'G5'];
  for (let t = 0; t < dur - 0.35; t += 0.375) {
    const idx = Math.floor(t / 0.375) % arp.length;
    mixMono(L, R, start + t, fmBell(noteHz(arp[idx]), 0.85, { modRatio: 2.0, modIndex: 1.4, decay: 0.38 }), 0.2, idx % 2 === 0 ? -0.35 : 0.35);
  }
  for (let t = 2.0; t < dur - 0.5; t += 0.5) {
    mixMono(L, R, start + t, softKick(0.3, 120, 44), 0.34, 0);
  }
}

function scoreClay(L, R, start, dur) {
  // Playful acoustic marimba + upright bass + soft finger-snaps (120 BPM)
  const bars = [
    { b: 0, root: 'C3', mel: ['E5', 'G5', 'A5', 'G5', 'E5', 'D5', 'C5', 'D5'] },
    { b: 2, root: 'G2', mel: ['D5', 'G5', 'B5', 'G5', 'D5', 'B4', 'G4', 'B4'] },
    { b: 4, root: 'A2', mel: ['C5', 'E5', 'A5', 'E5', 'C5', 'B4', 'A4', 'E5'] },
    { b: 6, root: 'F2', mel: ['C5', 'F5', 'A5', 'F5', 'C5', 'A4', 'F4', 'G4'] },
    { b: 8, root: 'C3', mel: ['E5', 'G5', 'C6', 'G5', 'E5', 'G5', 'C6', null] },
  ];
  for (const bar of bars) {
    if (bar.b >= dur) continue;
    mixMono(L, R, start + bar.b, uprightBass(noteHz(bar.root), 0.78), 0.42, 0);
    if (bar.b + 1.0 < dur) mixMono(L, R, start + bar.b + 1.0, uprightBass(noteHz(bar.root) * 1.5, 0.72), 0.36, 0);
    mixMono(L, R, start + bar.b, softKick(0.28, 125, 52), 0.42, 0);
    if (bar.b + 0.5 < dur) mixMono(L, R, start + bar.b + 0.5, brushSnare(0.14, 700 + bar.b), 0.28, 0.15);
    if (bar.b + 1.0 < dur) mixMono(L, R, start + bar.b + 1.0, softKick(0.28, 120, 50), 0.38, 0);
    if (bar.b + 1.5 < dur) mixMono(L, R, start + bar.b + 1.5, brushSnare(0.14, 720 + bar.b), 0.3, -0.15);
    for (let e = 0; e < 8; e++) {
      const nt = bar.mel[e];
      if (nt && bar.b + e * 0.25 < dur - 0.15) {
        mixMono(L, R, start + bar.b + e * 0.25, marimba(noteHz(nt), 0.5), e % 2 === 0 ? 0.34 : 0.24, -0.22 + (e % 3) * 0.2);
      }
    }
  }
}

function scoreBlueprint(L, R, start, dur) {
  // Precision mechanical 120 BPM clockwork opening into warm industrial pad + brass at t=5.8s
  for (let t = 0; t < dur - 0.2; t += 0.125) {
    const s = Math.round(t / 0.125);
    mixMono(L, R, start + t, rimshot(800 + s), s % 4 === 0 ? 0.28 : 0.14, s % 2 ? 0.32 : -0.32);
  }
  const arp = ['A3', 'E4', 'A4', 'E4', 'G3', 'D4', 'G4', 'D4'];
  for (let t = 0; t < dur - 0.25; t += 0.25) {
    const idx = Math.floor(t / 0.25) % arp.length;
    mixMono(L, R, start + t, pluckSaw(noteHz(arp[idx]), 0.18, 1400, 0.55), 0.24, 0.18);
  }
  for (let t = 0; t < dur - 0.3; t += 0.5) {
    mixMono(L, R, start + t, softKick(0.28, 130, 52), 0.42, 0);
  }
  if (dur > 2.8) {
    const tB = Math.min(4.8, dur * 0.48);
    mixMono(L, R, start + tB, analogBrass(['A2', 'E3', 'A3', 'C4'].map(noteHz), Math.max(1.5, dur - tB), { cutoffLo: 280, cutoffHi: 2100 }), 0.38, 0);
  }
}

function scoreSwiss(L, R, start, dur) {
  // Constructivist 120 BPM tight grid groove: punchy kick + rimshot + staccato octave bass
  const bassNotes = ['A2', 'A2', 'G2', 'G2', 'F2', 'F2', 'E2', 'G2'];
  for (let q = 0; q * 0.5 < dur - 0.2; q++) {
    const t = q * 0.5;
    mixMono(L, R, start + t, softKick(0.24, 155, 48), 0.55, 0);
    if (q % 2 === 1) {
      mixMono(L, R, start + t, rimshot(900 + q), 0.38, 0.15);
      mixMono(L, R, start + t, brushSnare(0.14, 920 + q), 0.28, -0.1);
    }
    const bn = bassNotes[q % bassNotes.length];
    mixMono(L, R, start + t, pluckSaw(noteHz(bn), 0.2, 1600, 0.5), 0.42, 0);
    if (t + 0.25 < dur - 0.15) {
      mixMono(L, R, start + t + 0.25, pluckSaw(noteHz(bn) * 2, 0.14, 2400, 0.45), 0.26, q % 2 ? -0.25 : 0.25);
    }
  }
}

function scoreCandy(L, R, start, dur) {
  // Warm pastel Fmaj9 -> Em7 -> Dm9 -> Cmaj9 electric Rhodes + pizzicato studio groove
  const chords = [
    { t: 0.0, d: 2.6, bass: 'F2', notes: ['F3', 'A3', 'C4', 'E4', 'G4'] },
    { t: 2.5, d: 2.6, bass: 'E2', notes: ['E3', 'G3', 'B3', 'D4', 'F#4'] },
    { t: 5.0, d: 2.6, bass: 'D2', notes: ['D3', 'F3', 'A3', 'C4', 'E4'] },
    { t: 7.5, d: Math.max(1.5, dur - 7.5), bass: 'C2', notes: ['C3', 'E3', 'G3', 'B3', 'D4'] },
  ];
  for (const ch of chords) {
    if (ch.t >= dur) continue;
    mixMono(L, R, start + ch.t, uprightBass(noteHz(ch.bass), Math.min(2.1, ch.d)), 0.38, 0);
    for (let k = 0; k < ch.notes.length; k++) {
      mixMono(L, R, start + ch.t + k * 0.035, fmBell(noteHz(ch.notes[k]), Math.min(2.1, ch.d), { modRatio: 1.0, modIndex: 0.85, decay: 0.82 }), 0.15, -0.3 + k * 0.15);
    }
  }
  for (let b = 0; b + 0.2 < dur; b += 0.5) {
    mixMono(L, R, start + b, crispHat(0.05, 950 + Math.round(b * 10)), 0.12, 0.22);
    if (Math.round(b * 2) % 2 === 1) mixMono(L, R, start + b, brushSnare(0.14, 960), 0.22, -0.15);
  }
}

function scoreSynthwave(L, R, start, dur) {
  // Authentic 1980s Outrun 120 BPM rolling 16th saw bass + gated snare on 2 & 4 + lush Juno lead
  const prog = [
    { t: 0.0, root: 'A1', pad: ['A3', 'C4', 'E4'], mel: ['E5', 'C5', 'A4', 'C5', 'E5', 'G5'] },
    { t: 2.5, root: 'F1', pad: ['F3', 'A3', 'C4'], mel: ['F5', 'C5', 'A4', 'F5', 'E5', 'D5'] },
    { t: 5.0, root: 'C2', pad: ['C3', 'E3', 'G3'], mel: ['G5', 'E5', 'C5', 'E5', 'G5', 'A5'] },
    { t: 7.5, root: 'G1', pad: ['G3', 'B3', 'D4'], mel: ['B5', 'G5', 'D5', 'B4', 'G5', 'A5'] },
  ];
  for (let p = 0; p < prog.length; p++) {
    const ch = prog[p];
    if (ch.t >= dur) continue;
    const nextT = p + 1 < prog.length ? prog[p + 1].t : dur;
    const segDur = Math.min(nextT - ch.t, dur - ch.t);
    mixMono(L, R, start + ch.t, warmPad(ch.pad.map(noteHz), segDur, { cutoffStart: 500, cutoffPeak: 2200, attack: 0.25, release: 0.65 }), 0.34, 0);
    // Driving 16th-note rolling saw bass
    for (let s = 0; ch.t + s * 0.125 < ch.t + segDur - 0.12; s++) {
      const f = noteHz(ch.root) * (s % 4 === 2 ? 2 : 1);
      mixMono(L, R, start + ch.t + s * 0.125, pluckSaw(f, 0.11, 1350, 0.45), s % 4 === 0 ? 0.38 : 0.28, 0);
    }
    // Soaring Juno melody phrases
    for (let m = 0; m < ch.mel.length; m++) {
      const mt = ch.t + m * 0.375;
      if (mt < dur - 0.3) {
        mixMono(L, R, start + mt, pluckSaw(noteHz(ch.mel[m]), 0.32, 2600, 0.45), 0.24, m % 2 ? 0.22 : -0.22);
      }
    }
  }
  // Punchy four-on-floor kick + 80s gated snare on beats 2 & 4
  for (let b = 0; b < dur - 0.25; b += 0.5) {
    mixMono(L, R, start + b, softKick(0.32, 165, 46), 0.58, 0);
    if (Math.round(b * 2) % 2 === 1) {
      mixMono(L, R, start + b, gatedSnare(1100 + Math.round(b * 4)), 0.44, 0);
    }
  }
}

function scoreBento(L, R, start, dur) {
  // Sleek Cupertino 120 BPM minimal tech pulse: sub kick + crisp Dmaj9 bells + warm pad
  const chords = [
    { t: 0.0, d: 3.0, bass: 'D2', pad: ['D3', 'A3', 'E4', 'F#4'], bells: ['A5', 'E6', 'F#6', 'D6'] },
    { t: 3.0, d: 3.0, bass: 'B1', pad: ['B2', 'F#3', 'D4', 'A4'], bells: ['F#5', 'D6', 'A5', 'E6'] },
    { t: 6.0, d: Math.max(1.5, dur - 6.0), bass: 'G1', pad: ['G2', 'D3', 'A3', 'B3'], bells: ['D5', 'A5', 'B5', 'F#6'] },
  ];
  for (const ch of chords) {
    if (ch.t >= dur) continue;
    const len = Math.min(ch.d, dur - ch.t);
    mixMono(L, R, start + ch.t, warmPad(ch.pad.map(noteHz), len, { cutoffStart: 320, cutoffPeak: 1450, attack: 0.25, release: 0.6 }), 0.32, 0);
    mixMono(L, R, start + ch.t, subBass(noteHz(ch.bass), Math.min(1.8, len), { drive: 1.15 }), 0.44, 0);
  }
  for (let q = 0; q * 0.5 < dur - 0.2; q++) {
    const t = q * 0.5;
    mixMono(L, R, start + t, softKick(0.24, 145, 46), 0.52, 0);
    if (t + 0.25 < dur - 0.1) mixMono(L, R, start + t + 0.25, crispHat(0.045, 540 + q), 0.14, 0.22);
    const ch = chords.slice().reverse().find((c) => t >= c.t) || chords[0];
    const nt = ch.bells[q % ch.bells.length];
    mixMono(L, R, start + t, fmBell(noteHz(nt), 0.55, { modRatio: 2.0, modIndex: 1.1, decay: 0.24 }), 0.22, q % 2 ? 0.28 : -0.28);
  }
}

function scoreGlobe(L, R, start, dur) {
  // Cinematic F#m -> D -> A -> E global pulse
  const prog = [
    { t: 0.0, root: 'F#1', pad: ['F#3', 'C#4', 'A4'], arp: ['C#5', 'F#5', 'A5', 'E6'] },
    { t: 2.5, root: 'D1', pad: ['D3', 'A3', 'F#4'], arp: ['A4', 'D5', 'F#5', 'E6'] },
    { t: 5.0, root: 'A1', pad: ['A2', 'E3', 'C#4'], arp: ['E5', 'A5', 'C#6', 'B5'] },
    { t: 7.5, root: 'E1', pad: ['E3', 'B3', 'G#4'], arp: ['B4', 'E5', 'G#5', 'C#6'] },
  ];
  for (let p = 0; p < prog.length; p++) {
    const ch = prog[p];
    if (ch.t >= dur) continue;
    const nextT = p + 1 < prog.length ? prog[p + 1].t : dur;
    const len = Math.min(nextT - ch.t, dur - ch.t);
    mixMono(L, R, start + ch.t, warmPad(ch.pad.map(noteHz), len, { cutoffStart: 240, cutoffPeak: 1550, attack: 0.35, release: 0.7 }), 0.34, 0);
    for (let s = 0; ch.t + s * 0.25 < ch.t + len - 0.15; s++) {
      const f = noteHz(ch.root) * (s % 2 ? 2 : 1);
      mixMono(L, R, start + ch.t + s * 0.25, subBass(f, 0.20, { drive: 1.25 }), 0.42, 0);
      mixMono(L, R, start + ch.t + s * 0.25, fmBell(noteHz(ch.arp[s % ch.arp.length]), 0.62, { modRatio: 2.0, modIndex: 1.2, decay: 0.28 }), 0.20, s % 2 ? -0.32 : 0.32);
    }
  }
}

function scoreIsometric(L, R, start, dur) {
  // Architectural marimba & staccato city groove
  const pat = ['E5', 'G#5', 'B5', 'F#5', 'D#5', 'F#5', 'B4', 'E5'];
  const bass = ['E2', 'E2', 'C#2', 'C#2', 'A1', 'A1', 'B1', 'D#2'];
  mixMono(L, R, start, warmPad(['E3', 'B3', 'G#4'].map(noteHz), dur, { cutoffStart: 350, cutoffPeak: 1100, attack: 0.5, release: 0.8 }), 0.28, 0);
  for (let i = 0; i * 0.25 < dur - 0.18; i++) {
    const t = i * 0.25;
    mixMono(L, R, start + t, marimba(noteHz(pat[i % pat.length]), 0.45), i % 2 === 0 ? 0.30 : 0.22, -0.25 + (i % 3) * 0.22);
    if (i % 2 === 0) {
      mixMono(L, R, start + t, uprightBass(noteHz(bass[(i / 2) % bass.length]), 0.44), 0.40, 0);
      mixMono(L, R, start + t, softKick(0.22, 130, 50), 0.42, 0);
    } else if (i % 4 === 3) {
      mixMono(L, R, start + t, brushSnare(0.14, 560 + i), 0.24, 0.18);
    }
  }
}

function scoreEditorial(L, R, start, dur) {
  // Financial Chronicle documentary staccato ostinato in G minor
  const arp = ['G4', 'Bb4', 'D5', 'F5', 'D5', 'Bb4', 'A4', 'D5'];
  const roots = ['G2', 'Eb2', 'C2', 'D2'];
  for (let b = 0; b * 2.5 < dur; b++) {
    const bt = b * 2.5;
    mixMono(L, R, start + bt, uprightBass(noteHz(roots[b % roots.length]), Math.min(2.2, dur - bt)), 0.44, 0);
  }
  for (let i = 0; i * 0.25 < dur - 0.15; i++) {
    const t = i * 0.25;
    mixMono(L, R, start + t, fmBell(noteHz(arp[i % arp.length]), 0.36, { modRatio: 1.0, modIndex: 0.75, decay: 0.16 }), 0.24, (i % 2 ? 0.2 : -0.2));
    if (i % 2 === 0) mixMono(L, R, start + t, softKick(0.20, 120, 48), 0.36, 0);
    if (i % 4 === 2) mixMono(L, R, start + t, rimshot(580 + i), 0.24, 0.12);
  }
}

function scoreFourier(L, R, start, dur) {
  // Pure harmonic overtone series lattice in C Lydian
  mixMono(L, R, start, warmPad(['C3', 'G3', 'E4', 'B4'].map(noteHz), dur, { cutoffStart: 280, cutoffPeak: 1350, attack: 0.6, release: 0.9 }), 0.34, 0);
  mixMono(L, R, start, subBass(noteHz('C2'), Math.min(5.0, dur), { drive: 1.12 }), 0.40, 0);
  if (dur > 5.0) mixMono(L, R, start + 5.0, subBass(noteHz('G1'), dur - 5.0, { drive: 1.12 }), 0.40, 0);
  const series = ['C4', 'G4', 'C5', 'E5', 'G5', 'B5', 'D6', 'G5'];
  for (let i = 0; i * 0.333 < dur - 0.25; i++) {
    const t = i * 0.333;
    const nt = series[i % series.length];
    mixMono(L, R, start + t, fmBell(noteHz(nt), 1.15, { modRatio: 1.0, modIndex: 0.55, decay: 0.48 }), 0.24, Math.sin(i * 0.9) * 0.38);
  }
}

function scoreLiveCode(L, R, start, dur) {
  // Clean tech minimal pulse in A minor (0..6s intro curve)
  mixMono(L, R, start, warmPad(['A2', 'E3', 'B3', 'C4'].map(noteHz), dur, { cutoffStart: 280, cutoffPeak: 1550, attack: 0.28, release: 0.65 }), 0.28, 0);
  mixMono(L, R, start + 0.9, subBass(noteHz('A1'), Math.max(1.2, dur - 0.9), { drive: 1.2 }), 0.42, 0);
  const arp = ['A4', 'C5', 'E5', 'G5', 'E5', 'C5', 'B4', 'E5'];
  for (let i = 0; i * 0.25 < dur - 0.15; i++) {
    const t = i * 0.25;
    mixMono(L, R, start + t, fmBell(noteHz(arp[i % arp.length]), 0.42, { modRatio: 2.0, modIndex: 1.0, decay: 0.18 }), 0.20, (i % 2 ? 0.26 : -0.26));
    if (t >= 1.0 && i % 2 === 0) mixMono(L, R, start + t, softKick(0.20, 145, 48), 0.36, 0);
  }
}

function scoreOdometer(L, R, start, dur) {
  // Tense ticking rhythmic pulse resolving into warm D major reveal
  mixMono(L, R, start, warmPad(['D3', 'A3', 'E4'].map(noteHz), Math.min(2.6, dur), { cutoffStart: 220, cutoffPeak: 1100, attack: 0.18, release: 0.45 }), 0.26, 0);
  if (dur > 2.5) mixMono(L, R, start + 2.5, warmPad(['D3', 'F#3', 'A3', 'E4'].map(noteHz), dur - 2.5, { cutoffStart: 360, cutoffPeak: 1850, attack: 0.22, release: 0.65 }), 0.32, 0);
  for (let i = 0; i * 0.18 < Math.min(dur - 0.2, 2.3); i++) {
    mixMono(L, R, start + i * 0.18, crispHat(0.04, 620 + i), 0.14, (i % 2 ? 0.25 : -0.25));
  }
  if (dur > 2.0) mixMono(L, R, start + 2.06, subBass(noteHz('D2'), Math.max(1.2, dur - 2.06), { drive: 1.25 }), 0.44, 0);
}

function scoreShatter(L, R, start, dur) {
  // Cinematic suspense sub drone + luminous E major aftermath
  mixMono(L, R, start, subBass(noteHz('E1'), Math.min(2.5, dur), { drive: 1.35 }), 0.42, 0);
  if (dur > 2.45) {
    mixMono(L, R, start + 2.46, warmPad(['E3', 'B3', 'G#4', 'D#5'].map(noteHz), dur - 2.46, { cutoffStart: 420, cutoffPeak: 2200, attack: 0.15, release: 0.7 }), 0.34, 0);
    mixMono(L, R, start + 2.46, subBass(noteHz('E2'), Math.max(1.0, dur - 2.46), { drive: 1.2 }), 0.44, 0);
  }
}

function scoreFoil(L, R, start, dur) {
  // Radiant euphoric Gmaj9 chord shimmer + 120 BPM bounce
  mixMono(L, R, start, warmPad(['G3', 'D4', 'F#4', 'A4'].map(noteHz), dur, { cutoffStart: 340, cutoffPeak: 1950, attack: 0.2, release: 0.75 }), 0.32, 0);
  mixMono(L, R, start, subBass(noteHz('G1'), dur, { drive: 1.18 }), 0.38, 0);
  const sh = ['G5', 'B5', 'D6', 'F#6', 'D6', 'B5'];
  for (let i = 0; i * 0.25 < dur - 0.2; i++) {
    const t = i * 0.25;
    mixMono(L, R, start + t, fmBell(noteHz(sh[i % sh.length]), 0.6, { modRatio: 2.0, modIndex: 1.3, decay: 0.26 }), 0.22, Math.sin(i * 0.8) * 0.35);
    if (i % 2 === 0 && t >= 0.4) mixMono(L, R, start + t, softKick(0.22, 140, 48), 0.38, 0);
  }
}

function scoreSplitFlap(L, R, start, dur) {
  // Upbeat editorial newsroom groove in F#m -> A
  mixMono(L, R, start, warmPad(['F#3', 'A3', 'C#4', 'E4'].map(noteHz), dur, { cutoffStart: 280, cutoffPeak: 1350, attack: 0.25, release: 0.6 }), 0.28, 0);
  const bass = ['F#2', 'F#2', 'D2', 'E2'];
  for (let i = 0; i * 0.25 < dur - 0.15; i++) {
    const t = i * 0.25;
    if (i % 2 === 0) {
      mixMono(L, R, start + t, uprightBass(noteHz(bass[(i / 2) % bass.length]), 0.42), 0.38, 0);
      mixMono(L, R, start + t, softKick(0.20, 140, 50), 0.40, 0);
    } else if (i % 4 === 3) {
      mixMono(L, R, start + t, rimshot(660 + i), 0.22, 0.15);
    }
  }
}

function scoreBauhaus(L, R, start, dur) {
  // Crisp Bauhaus 125 BPM staccato brass/marimba primary groove in F major
  mixMono(L, R, start, warmPad(['F3', 'A3', 'C4', 'E4'].map(noteHz), dur, { cutoffStart: 480, cutoffPeak: 1800, attack: 0.14, release: 0.55 }), 0.26, 0);
  const arp = ['F5', 'C5', 'A5', 'G5', 'F5', 'D5', 'C5', 'A4'];
  for (let i = 0; i * 0.22 < dur - 0.15; i++) {
    const t = i * 0.22;
    mixMono(L, R, start + t, marimba(noteHz(arp[i % arp.length]), 0.34), 0.28, (i % 2 ? 0.26 : -0.26));
    if (i % 2 === 0) mixMono(L, R, start + t, softKick(0.22, 165, 50), 0.44, 0);
    if (i % 4 === 2) mixMono(L, R, start + t, rimshot(710 + i), 0.26, 0.15);
  }
}

function scoreComic(L, R, start, dur) {
  // Energetic punchy hip-hop/funk beat at 120 BPM in G major
  mixMono(L, R, start, warmPad(['G3', 'B3', 'D4', 'F#4'].map(noteHz), dur, { cutoffStart: 450, cutoffPeak: 1850, attack: 0.15, release: 0.55 }), 0.26, 0);
  for (let i = 0; i * 0.25 < dur - 0.15; i++) {
    const t = i * 0.25;
    if (i % 4 === 0) mixMono(L, R, start + t, softKick(0.24, 170, 48), 0.48, 0);
    if (i % 4 === 2) mixMono(L, R, start + t, brushSnare(0.16, 680 + i), 0.32, 0.12);
    if (i % 2 === 1) mixMono(L, R, start + t, crispHat(0.05, 690 + i), 0.16, -0.22);
  }
}

function scoreHopper(L, R, start, dur) {
  // Progressive 4-world harmonic lift: Cmaj -> Fmaj -> Amin -> G6/Cmaj9
  const stages = [
    { t: 0.00, d: 1.06, pad: ['C3', 'G3', 'E4'], bass: 'C2' },
    { t: 1.06, d: 0.68, pad: ['F3', 'A3', 'C4', 'E4'], bass: 'F1' },
    { t: 1.74, d: 0.68, pad: ['A3', 'E4', 'G4', 'B4'], bass: 'A1' },
    { t: 2.42, d: Math.max(1.2, dur - 2.42), pad: ['C3', 'G3', 'B3', 'D4', 'E4'], bass: 'C2' },
  ];
  for (const st of stages) {
    if (st.t >= dur) continue;
    const len = Math.min(st.d + 0.15, dur - st.t);
    mixMono(L, R, start + st.t, warmPad(st.pad.map(noteHz), len, { cutoffStart: 420, cutoffPeak: 1900, attack: 0.12, release: 0.45 }), 0.30, 0);
    mixMono(L, R, start + st.t, subBass(noteHz(st.bass), Math.min(0.85, len), { drive: 1.15 }), 0.40, 0);
  }
  const arp = ['C5', 'E5', 'G5', 'B5', 'D6', 'B5', 'G5', 'E5'];
  for (let i = 0; i * 0.22 < dur - 0.15; i++) {
    mixMono(L, R, start + i * 0.22, fmBell(noteHz(arp[i % arp.length]), 0.42, { modRatio: 2.0, modIndex: 0.9, decay: 0.18 }), 0.20, Math.sin(i) * 0.32);
  }
}

function scoreVinyl(L, R, start, dur) {
  // Warm analog Rhodes + upright walking bass + 128 BPM boom-bap vinyl groove kicking in at needle drop (1.08s)!
  mixMono(L, R, start + 1.08, warmPad(['D3', 'F3', 'A3', 'C4', 'E4'].map(noteHz), Math.max(1.0, dur - 1.08), { cutoffStart: 520, cutoffPeak: 1850, attack: 0.08, release: 0.6 }), 0.30, 0);
  const walk = ['D2', 'F2', 'A2', 'C3', 'G2', 'Bb2', 'C3', 'A2'];
  let idx = 0;
  for (let t = 1.08; t < dur - 0.15; t += 0.234) {
    if (idx % 2 === 0) {
      mixMono(L, R, start + t, uprightBass(noteHz(walk[(idx / 2) % walk.length]), 0.44), 0.44, -0.1);
      mixMono(L, R, start + t, softKick(0.24, 140, 48), 0.46, 0);
    } else {
      mixMono(L, R, start + t, brushSnare(0.16, 920 + idx), 0.32, 0.14);
    }
    mixMono(L, R, start + t, crispHat(0.05, 960 + idx), 0.15, 0.25);
    idx++;
  }
}

function scoreShutterCam(L, R, start, dur) {
  // Crisp minimalist Leica documentary pluck + warm string pad in E major
  mixMono(L, R, start, warmPad(['E3', 'B3', 'F#4', 'G#4'].map(noteHz), dur, { cutoffStart: 380, cutoffPeak: 1750, attack: 0.20, release: 0.6 }), 0.28, 0);
  const pl = ['E4', 'B4', 'F#5', 'G#5', 'B5', 'G#5', 'F#5', 'E5'];
  for (let i = 0; i * 0.24 < dur - 0.15; i++) {
    const t = i * 0.24;
    mixMono(L, R, start + t, karplusPluck(noteHz(pl[i % pl.length]), 0.65, { brightness: 0.78, damping: 0.996, seed: 980 + i }), 0.26, (i % 2 ? 0.26 : -0.26));
    if (t >= 0.8 && i % 2 === 0) mixMono(L, R, start + t, softKick(0.20, 145, 50), 0.36, 0);
  }
}

function scorePrism(L, R, start, dur) {
  // Shimmering F Lydian optical crystal bells & warm rainbow pad opening at prism split (0.68s)
  mixMono(L, R, start, warmPad(['F3', 'C4', 'G4', 'A4', 'E5'].map(noteHz), dur, { cutoffStart: 360, cutoffPeak: 2150, attack: 0.24, release: 0.65 }), 0.30, 0);
  mixMono(L, R, start + 0.68, subBass(noteHz('F1'), Math.max(1.2, dur - 0.68), { drive: 1.15 }), 0.42, 0);
  const prismArp = ['F5', 'A5', 'C6', 'E6', 'B5', 'G5', 'A5', 'C6'];
  for (let i = 0; i * 0.22 < dur - 0.18; i++) {
    const t = i * 0.22;
    mixMono(L, R, start + t, fmBell(noteHz(prismArp[i % prismArp.length]), 0.58, { modRatio: 2.0, modIndex: 1.25, decay: 0.24 }), 0.22, Math.sin(i * 0.9) * 0.38);
    if (t >= 0.68 && i % 2 === 0) mixMono(L, R, start + t, softKick(0.22, 148, 48), 0.38, 0);
  }
}

function scoreWaxSeal(L, R, start, dur) {
  // Noble classical harpsichord/lute Karplus-Strong chamber progression in D major + warm cello drone
  mixMono(L, R, start, warmPad(['D3', 'A3', 'F#4', 'D4'].map(noteHz), dur, { cutoffStart: 280, cutoffPeak: 1450, attack: 0.30, release: 0.75 }), 0.30, 0);
  mixMono(L, R, start + 1.14, subBass(noteHz('D2'), Math.max(1.2, dur - 1.14), { drive: 1.12 }), 0.42, 0);
  const chamber = ['D4', 'A4', 'F#5', 'E5', 'D5', 'A4', 'B4', 'F#5'];
  for (let i = 0; i * 0.26 < dur - 0.18; i++) {
    const t = i * 0.26;
    mixMono(L, R, start + t, karplusPluck(noteHz(chamber[i % chamber.length]), 0.85, { brightness: 0.82, damping: 0.997, seed: 1020 + i }), 0.28, (i % 2 ? 0.24 : -0.24));
  }
}

function scoreRadar(L, R, start, dur) {
  // Tense submarine-sonar 16th-note pulse in C#m resolving to A major intelligence theme at 2.96s
  mixMono(L, R, start, warmPad(['C#3', 'G#3', 'E4'].map(noteHz), Math.min(3.0, dur), { cutoffStart: 260, cutoffPeak: 1350, attack: 0.18, release: 0.45 }), 0.28, 0);
  if (dur > 2.95) {
    mixMono(L, R, start + 2.96, warmPad(['A2', 'E3', 'B3', 'C#4'].map(noteHz), dur - 2.96, { cutoffStart: 420, cutoffPeak: 1950, attack: 0.15, release: 0.6 }), 0.32, 0);
  }
  for (let s = 0; s * 0.125 < dur - 0.12; s++) {
    const t = s * 0.125;
    const root = t < 2.96 ? 'C#2' : 'A1';
    if (s % 2 === 0) mixMono(L, R, start + t, pluckSaw(noteHz(root), 0.12, 1250, 0.45), 0.32, 0);
    if (s % 4 === 0) mixMono(L, R, start + t, softKick(0.22, 150, 46), 0.44, 0);
    if (s % 4 === 2) mixMono(L, R, start + t, crispHat(0.045, 1080 + s), 0.15, 0.24);
  }
}

function scoreJackpot(L, R, start, dur) {
  // Upbeat 1950s swing/arcade brass & upright walking bass in Bb major -> triumphant burst at 2.14s!
  mixMono(L, R, start, warmPad(['Bb3', 'D4', 'F4', 'G4'].map(noteHz), dur, { cutoffStart: 460, cutoffPeak: 2100, attack: 0.14, release: 0.55 }), 0.28, 0);
  const walk = ['Bb2', 'D3', 'F3', 'G3', 'F3', 'D3', 'C3', 'F2'];
  for (let i = 0; i * 0.22 < dur - 0.15; i++) {
    const t = i * 0.22;
    if (i % 2 === 0) {
      mixMono(L, R, start + t, uprightBass(noteHz(walk[(i / 2) % walk.length]), 0.40), 0.44, 0);
      mixMono(L, R, start + t, softKick(0.22, 155, 50), 0.44, 0);
    } else {
      mixMono(L, R, start + t, brushSnare(0.14, 1140 + i), 0.30, 0.15);
    }
    mixMono(L, R, start + t, marimba(noteHz(walk[i % walk.length]) * 4, 0.26), 0.22, (i % 2 ? -0.25 : 0.25));
  }
  if (dur > 2.2) {
    mixMono(L, R, start + 2.16, analogBrass(['Bb2', 'F3', 'Bb3', 'D4'].map(noteHz), Math.min(1.6, dur - 2.16), { cutoffLo: 420, cutoffHi: 2500 }), 0.38, 0);
  }
}

function scoreOrigami(L, R, start, dur) {
  // Sunlit architectural Koto/Guzheng pentatonic + wooden marimba in G major
  mixMono(L, R, start, warmPad(['G3', 'D4', 'A4', 'B4'].map(noteHz), dur, { cutoffStart: 340, cutoffPeak: 1650, attack: 0.25, release: 0.7 }), 0.28, 0);
  const penta = ['G4', 'A4', 'B4', 'D5', 'E5', 'G5', 'E5', 'D5'];
  for (let i = 0; i * 0.24 < dur - 0.16; i++) {
    const t = i * 0.24;
    const nt = penta[i % penta.length];
    mixMono(L, R, start + t, karplusPluck(noteHz(nt), 0.9, { brightness: 0.76, damping: 0.997, seed: 1200 + i }), 0.26, Math.sin(i * 0.85) * 0.34);
    if (i % 2 === 0) mixMono(L, R, start + t, marimba(noteHz(nt) * 0.5, 0.38), 0.24, 0);
    if (t >= 1.0 && i % 4 === 0) mixMono(L, R, start + t, softKick(0.20, 135, 50), 0.36, 0);
  }
}

function scoreGashapon(L, R, start, dur) {
  // Playful bright marimba + Rhodes Cmaj9 toyshop groove
  mixMono(L, R, start, warmPad(['C3', 'G3', 'B3', 'E4'].map(noteHz), dur, { cutoffStart: 420, cutoffPeak: 2050, attack: 0.16, release: 0.6 }), 0.28, 0);
  const notes = ['C5', 'E5', 'G5', 'A5', 'C6', 'A5', 'G5', 'E5'];
  for (let i = 0; i * 0.22 < dur - 0.15; i++) {
    const t = i * 0.22;
    mixMono(L, R, start + t, marimba(noteHz(notes[i % notes.length]), 0.34), 0.30, (i % 2 ? 0.26 : -0.26));
    if (i % 2 === 0) mixMono(L, R, start + t, uprightBass(noteHz(i % 4 === 0 ? 'C2' : 'G2'), 0.38), 0.40, 0);
    if (t >= 1.6 && i % 2 === 0) mixMono(L, R, start + t, softKick(0.20, 150, 50), 0.40, 0);
  }
}

function scoreTypewriter(L, R, start, dur) {
  // Classic Parisian jazz/literary upright walking bass + Rhodes chords in F major
  mixMono(L, R, start, warmPad(['F3', 'A3', 'C4', 'E4'].map(noteHz), dur, { cutoffStart: 360, cutoffPeak: 1750, attack: 0.22, release: 0.65 }), 0.28, 0);
  const walk = ['F2', 'A2', 'C3', 'D3', 'C3', 'A2', 'G2', 'C2'];
  for (let i = 0; i * 0.25 < dur - 0.16; i++) {
    const t = i * 0.25;
    if (i % 2 === 0) {
      mixMono(L, R, start + t, uprightBass(noteHz(walk[(i / 2) % walk.length]), 0.44), 0.44, 0);
      if (t >= 1.8) mixMono(L, R, start + t, softKick(0.22, 138, 48), 0.38, 0);
    } else {
      mixMono(L, R, start + t, brushSnare(0.14, 1320 + i), 0.26, 0.16);
    }
  }
}

function scoreVault(L, R, start, dur) {
  // Cinematic heist/treasury sub-pulse in D minor opening into triumphant D major brass at 1.88s!
  mixMono(L, R, start, subBass(noteHz('D1'), Math.min(2.0, dur), { drive: 1.3 }), 0.44, 0);
  mixMono(L, R, start, warmPad(['D3', 'A3', 'F4'].map(noteHz), Math.min(1.95, dur), { cutoffStart: 240, cutoffPeak: 1100, attack: 0.15, release: 0.4 }), 0.28, 0);
  if (dur > 1.9) {
    mixMono(L, R, start + 1.88, analogBrass(['D2', 'A2', 'D3', 'F#3', 'A3'].map(noteHz), Math.max(1.2, dur - 1.88), { cutoffLo: 360, cutoffHi: 2450 }), 0.42, 0);
    mixMono(L, R, start + 1.88, subBass(noteHz('D2'), Math.max(1.2, dur - 1.88), { drive: 1.2 }), 0.44, 0);
  }
  for (let i = 0; i * 0.25 < dur - 0.15; i++) {
    const t = i * 0.25;
    if (i % 2 === 0) mixMono(L, R, start + t, softKick(0.24, 155, 46), 0.44, 0);
    mixMono(L, R, start + t, crispHat(0.045, 1380 + i), 0.15, (i % 2 ? 0.24 : -0.24));
  }
}

function scoreCradle(L, R, start, dur) {
  // Minimalist precision glass-marimba & harmonic pendulum pulse in A major
  mixMono(L, R, start, warmPad(['A2', 'E3', 'B3', 'C#4'].map(noteHz), dur, { cutoffStart: 320, cutoffPeak: 1800, attack: 0.24, release: 0.7 }), 0.30, 0);
  mixMono(L, R, start + 0.64, subBass(noteHz('A1'), Math.max(1.2, dur - 0.64), { drive: 1.15 }), 0.40, 0);
  const arp = ['A4', 'E5', 'B5', 'C#6', 'B5', 'E5'];
  for (let i = 0; i * 0.24 < dur - 0.16; i++) {
    const t = i * 0.24;
    mixMono(L, R, start + t, fmBell(noteHz(arp[i % arp.length]), 0.56, { modRatio: 2.0, modIndex: 1.0, decay: 0.24 }), 0.22, Math.sin(i * 1.1) * 0.35);
    if (t >= 2.28 && i % 2 === 0) mixMono(L, R, start + t, softKick(0.20, 145, 48), 0.38, 0);
  }
}

function scoreLetterpress(L, R, start, dur) {
  // Noble documentary cello/pad & rhythmic mechanical press pulse in G major
  mixMono(L, R, start, warmPad(['G2', 'D3', 'B3', 'D4'].map(noteHz), dur, { cutoffStart: 300, cutoffPeak: 1850, attack: 0.24, release: 0.7 }), 0.32, 0);
  const pl = ['G4', 'D5', 'B4', 'G5', 'F#5', 'D5', 'B4', 'A4'];
  for (let i = 0; i * 0.25 < dur - 0.16; i++) {
    const t = i * 0.25;
    mixMono(L, R, start + t, karplusPluck(noteHz(pl[i % pl.length]), 0.78, { brightness: 0.80, damping: 0.996, seed: 1450 + i }), 0.28, (i % 2 ? 0.25 : -0.25));
    if (i % 2 === 0) mixMono(L, R, start + t, softKick(0.22, 140, 48), 0.42, 0);
  }
}

function writeWav16(filePath, L, R) {
  const numSamples = L.length;
  const dataBytes = numSamples * 4;
  const buf = Buffer.alloc(44 + dataBytes);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + dataBytes, 4); buf.write('WAVE', 8);
  buf.write('fmt ', 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34);
  buf.write('data', 36); buf.writeUInt32LE(dataBytes, 40);
  let off = 44;
  for (let i = 0; i < numSamples; i++) {
    buf.writeInt16LE(Math.round(clamp(L[i], -1, 1) * 32767), off);
    buf.writeInt16LE(Math.round(clamp(R[i], -1, 1) * 32767), off + 2);
    off += 4;
  }
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, buf);
}

function sectionRms(bufL, bufR, startSample, endSample) {
  let sum = 0;
  let count = 0;
  for (let i = startSample; i < endSample; i++) {
    sum += bufL[i] * bufL[i] + bufR[i] * bufR[i];
    count += 2;
  }
  return count > 0 ? Math.sqrt(sum / count) : 0;
}

function renderSectionProfile(secL, secR, dur, profile) {
  if (profile === 'glass' || profile === '01') scoreGlass(secL, secR, 0, dur);
  else if (profile === 'ink' || profile === '02') scoreInk(secL, secR, 0, dur);
  else if (profile === 'chrome' || profile === '03') scoreChrome(secL, secR, 0, dur);
  else if (profile === 'collage' || profile === '04') scoreCollage(secL, secR, 0, dur);
  else if (profile === 'lidar' || profile === '05') scoreLidar(secL, secR, 0, dur);
  else if (profile === 'clay' || profile === '06') scoreClay(secL, secR, 0, dur);
  else if (profile === 'blueprint' || profile === '07') scoreBlueprint(secL, secR, 0, dur);
  else if (profile === 'swiss' || profile === '08') scoreSwiss(secL, secR, 0, dur);
  else if (profile === 'candy' || profile === '09') scoreCandy(secL, secR, 0, dur);
  else if (profile === 'synthwave' || profile === '10') scoreSynthwave(secL, secR, 0, dur);
  else if (profile === 'bento' || profile === '11') scoreBento(secL, secR, 0, dur);
  else if (profile === 'globe' || profile === '12') scoreGlobe(secL, secR, 0, dur);
  else if (profile === 'isometric' || profile === '13') scoreIsometric(secL, secR, 0, dur);
  else if (profile === 'editorial' || profile === '14') scoreEditorial(secL, secR, 0, dur);
  else if (profile === 'fourier' || profile === '15') scoreFourier(secL, secR, 0, dur);
  else if (profile === 'livecode' || profile === '16') scoreLiveCode(secL, secR, 0, dur);
  else if (profile === 'odometer' || profile === '17') scoreOdometer(secL, secR, 0, dur);
  else if (profile === 'shatter' || profile === '18') scoreShatter(secL, secR, 0, dur);
  else if (profile === 'foil' || profile === '19') scoreFoil(secL, secR, 0, dur);
  else if (profile === 'splitflap' || profile === '20') scoreSplitFlap(secL, secR, 0, dur);
  else if (profile === 'bauhaus' || profile === '21') scoreBauhaus(secL, secR, 0, dur);
  else if (profile === 'comic' || profile === '22') scoreComic(secL, secR, 0, dur);
  else if (profile === 'hopper' || profile === '23') scoreHopper(secL, secR, 0, dur);
  else if (profile === 'vinyl' || profile === '24') scoreVinyl(secL, secR, 0, dur);
  else if (profile === 'shuttercam' || profile === '25') scoreShutterCam(secL, secR, 0, dur);
  else if (profile === 'waxseal' || profile === '26') scoreWaxSeal(secL, secR, 0, dur);
  else if (profile === 'jackpot' || profile === '27') scoreJackpot(secL, secR, 0, dur);
  else if (profile === 'gashapon' || profile === '28') scoreGashapon(secL, secR, 0, dur);
  else if (profile === 'cradle' || profile === '29') scoreCradle(secL, secR, 0, dur);
  else if (profile === 'hourglass' || profile === '30') scorePrism(secL, secR, 0, dur);
  else if (profile === 'claw' || profile === '31') scoreGashapon(secL, secR, 0, dur);
  else if (profile === 'snowglobe' || profile === '32') scoreFoil(secL, secR, 0, dur);
  else if (profile === 'gyro' || profile === '33') scoreVault(secL, secR, 0, dur);
  else if (profile === 'scale' || profile === '34') scoreOrigami(secL, secR, 0, dur);
  else if (profile === 'metronome' || profile === '35') scoreBauhaus(secL, secR, 0, dur);
  else if (profile === 'alchemy' || profile === '36') scoreHopper(secL, secR, 0, dur);
  else if (profile === 'billiard' || profile === '37') scoreTypewriter(secL, secR, 0, dur);
  else if (profile === 'archery' || profile === '38') scoreLetterpress(secL, secR, 0, dur);
  else if (profile === 'robot' || profile === '39') scoreClay(secL, secR, 0, dur);
  else scoreReelCard(secL, secR, 0, dur, profile);
}

function synthesizePlan(plan, outWavPath) {
  const duration = plan.duration || plan.sections.reduce((m, s) => Math.max(m, (s.start || 0) + (s.dur || 10)), 0);
  const totalSamples = Math.max(SR, Math.round(duration * SR));
  const musicL = new Float64Array(totalSamples);
  const musicR = new Float64Array(totalSamples);
  const balance = Boolean(plan.balanceSections);
  const targetRms = plan.targetRms || 0.115;

  for (const sec of plan.sections || []) {
    const st = sec.start || 0;
    const dur = sec.dur || 10;
    const p = sec.profile || 'glass';

    const secSamples = Math.max(SR, Math.round((dur + 0.35) * SR));
    const secL = new Float64Array(secSamples);
    const secR = new Float64Array(secSamples);
    renderSectionProfile(secL, secR, dur, p);

    for (const cue of sec.cues || []) {
      const fn = SFX[cue.sfx];
      if (!fn) continue;
      mixMono(secL, secR, cue.t || 0, fn(), cue.gain ?? 0.55, cue.pan ?? 0);
    }

    let gain = sec.gain ?? 1.0;
    if (balance) {
      const a0 = Math.round(dur * 0.12 * SR);
      const a1 = Math.min(secSamples, Math.round(dur * 0.88 * SR));
      const rms = sectionRms(secL, secR, a0, a1);
      if (rms > 1e-4) {
        gain *= clamp(targetRms / rms, 0.52, 1.95);
      }
    }

    const fadeInN = Math.round(0.14 * SR);
    const fadeOutStartN = Math.round(Math.max(0.2, dur - 0.18) * SR);
    const fadeOutLen = Math.max(1, secSamples - fadeOutStartN);
    const startIdx = Math.round(st * SR);

    for (let i = 0; i < secSamples; i++) {
      const dst = startIdx + i;
      if (dst < 0 || dst >= totalSamples) continue;
      const fi = i < fadeInN ? i / fadeInN : 1;
      const fo = i > fadeOutStartN ? clamp(1 - (i - fadeOutStartN) / fadeOutLen, 0, 1) : 1;
      const w = fi * fo * gain;
      musicL[dst] += secL[i] * w;
      musicR[dst] += secR[i] * w;
    }
  }

  // Smooth transition ducking so bouncing ball & iris SFX cut cleanly through the score
  for (const dw of plan.duckWindows || []) {
    const i0 = Math.max(0, Math.round((dw.t0 || 0) * SR));
    const i1 = Math.min(totalSamples, Math.round((dw.t1 || 0) * SR));
    const targetG = dw.gain ?? 0.65;
    const ramp = Math.round(0.08 * SR);
    for (let i = i0; i < i1; i++) {
      const inEdge = clamp((i - i0) / Math.max(1, ramp), 0, 1);
      const outEdge = clamp((i1 - i) / Math.max(1, ramp), 0, 1);
      const duckEnv = Math.min(inEdge, outEdge);
      const g = 1 - (1 - targetG) * duckEnv;
      musicL[i] *= g;
      musicR[i] *= g;
    }
  }

  // Mix global transition SFX after music ducking (stereo-panned across Left/Right)
  for (const gc of plan.globalCues || []) {
    const fn = SFX[gc.sfx];
    if (!fn) continue;
    mixMono(musicL, musicR, gc.t || 0, fn(), gc.gain ?? 0.72, gc.pan ?? 0);
  }

  const L = musicL;
  const R = musicR;

  addStereoDelay(L, R, 0.375, 0.28, 0.14);
  addStereoReverb(L, R, 0.22, 0.74);

  const fadeIn = Math.round(0.015 * SR);
  const fadeOut = Math.round(0.28 * SR);
  let peak = 1e-6;
  for (let i = 0; i < totalSamples; i++) {
    const fi = i < fadeIn ? i / fadeIn : 1;
    const fo = i > totalSamples - fadeOut ? (totalSamples - i) / fadeOut : 1;
    L[i] = Math.tanh(L[i] * fi * fo * 1.12);
    R[i] = Math.tanh(R[i] * fi * fo * 1.12);
    peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
  }
  const norm = 0.89 / peak;
  for (let i = 0; i < totalSamples; i++) { L[i] *= norm; R[i] *= norm; }
  writeWav16(outWavPath, L, R);
  return outWavPath;
}

if (require.main === module) {
  const [, , planPath, outWav] = process.argv;
  if (!planPath || !outWav) {
    console.error('Usage: node audio/synth.js <plan.json> <out.wav>');
    process.exit(1);
  }
  const plan = JSON.parse(fs.readFileSync(path.resolve(planPath), 'utf8'));
  synthesizePlan(plan, path.resolve(outWav));
  console.log(`✔ Audio synthesized: ${outWav}`);
}

module.exports = { synthesizePlan, SFX };
