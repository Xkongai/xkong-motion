/* xkong-motion core runtime: deterministic 1920x1080 motion timeline.
 * Classic IIFE (no ES modules) so scenes open cleanly both via file:// and localhost.
 */
(function () {
  const W = 1920;
  const H = 1080;
  const Q = new URLSearchParams(location.search);
  const RENDER = Q.has('render');
  const RS = RENDER ? Math.max(0.1, parseFloat(Q.get('rs') || '1') || 1) : 1;
  const NOLABEL = Q.has('nolabel');

  // ---------- deterministic math & easings ----------
  const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
  const lerp = (a, b, t) => a + (b - a) * t;
  const inv = (a, b, x) => (b === a ? (x >= b ? 1 : 0) : clamp((x - a) / (b - a)));
  const smoothstep = (a, b, x) => {
    const t = inv(a, b, x);
    return t * t * (3 - 2 * t);
  };
  const smootherstep = (a, b, x) => {
    const t = inv(a, b, x);
    return t * t * t * (t * (t * 6 - 15) + 10);
  };
  const remap = (x, a, b, c, d, ease = (k) => k) => lerp(c, d, ease(inv(a, b, x)));

  const E = {
    linear: (t) => t,
    inQuad: (t) => t * t,
    outQuad: (t) => 1 - (1 - t) * (1 - t),
    inOutQuad: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
    inCubic: (t) => t * t * t,
    outCubic: (t) => 1 - Math.pow(1 - t, 3),
    inOutCubic: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
    outQuart: (t) => 1 - Math.pow(1 - t, 4),
    inQuart: (t) => t * t * t * t,
    inOutQuart: (t) => (t < 0.5 ? 8 * Math.pow(t, 4) : 1 - Math.pow(-2 * t + 2, 4) / 2),
    outQuint: (t) => 1 - Math.pow(1 - t, 5),
    inQuint: (t) => Math.pow(t, 5),
    inOutQuint: (t) => (t < 0.5 ? 16 * Math.pow(t, 5) : 1 - Math.pow(-2 * t + 2, 5) / 2),
    outExpo: (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t)),
    inExpo: (t) => (t <= 0 ? 0 : Math.pow(2, 10 * t - 10)),
    inOutExpo: (t) =>
      t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? Math.pow(2, 20 * t - 10) / 2 : (2 - Math.pow(2, -20 * t + 10)) / 2,
    outBack: (t, s = 1.70158) => 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2),
    inBack: (t, s = 1.70158) => (s + 1) * t * t * t - s * t * t,
    outSine: (t) => Math.sin((t * Math.PI) / 2),
    inOutSine: (t) => -(Math.cos(Math.PI * t) - 1) / 2,
  };

  const win = (t, start, dur, ease = E.linear) => ease(inv(start, start + dur, t));

  // Closed-form deterministic damped spring (pure function of elapsed seconds t)
  function spring(t, opts = {}) {
    if (t <= 0) return 0;
    const k = opts.stiffness ?? opts.k ?? 180;
    const c = opts.damping ?? opts.c ?? 15;
    const m = opts.mass ?? opts.m ?? 1;
    const v0 = opts.velocity ?? opts.v0 ?? 0;
    const w0 = Math.sqrt(k / m);
    const z = c / (2 * Math.sqrt(k * m));
    if (z < 1) {
      const wd = w0 * Math.sqrt(1 - z * z);
      const A = 1;
      const B = (z * w0 * A - v0) / wd;
      return 1 - Math.exp(-z * w0 * t) * (A * Math.cos(wd * t) + B * Math.sin(wd * t));
    }
    const r = -w0;
    return 1 - Math.exp(r * t) * (1 + (-r - v0) * t);
  }

  // Deterministic PRNG & noise
  function mulberry32(seed = 1) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const hash1 = (n) => {
    const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return s - Math.floor(s);
  };

  const hash2 = (x, y) => {
    const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
    return s - Math.floor(s);
  };

  function noise1D(x) {
    const i = Math.floor(x);
    const f = x - i;
    const u = f * f * (3 - 2 * f);
    return lerp(hash1(i), hash1(i + 1), u) * 2 - 1;
  }

  function noise2D(x, y) {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = x - ix;
    const fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx);
    const uy = fy * fy * (3 - 2 * fy);
    const n00 = hash2(ix, iy);
    const n10 = hash2(ix + 1, iy);
    const n01 = hash2(ix, iy + 1);
    const n11 = hash2(ix + 1, iy + 1);
    return lerp(lerp(n00, n10, ux), lerp(n01, n11, ux), uy) * 2 - 1;
  }

  function fbm2D(x, y, octaves = 4) {
    let val = 0;
    let amp = 0.5;
    let freq = 1;
    for (let i = 0; i < octaves; i++) {
      val += amp * noise2D(x * freq, y * freq);
      freq *= 2.02;
      amp *= 0.5;
    }
    return val;
  }

  const stepTime = (t, fps) => Math.floor(t * fps + 1e-6) / fps;

  // ---------- configuration override via ?cfg=... ----------
  function decodeCfgParam(raw) {
    if (!raw) return {};
    try {
      return JSON.parse(raw);
    } catch (_) {
      try {
        const b64 = raw.replace(/-/g, '+').replace(/_/g, '/');
        const bin = atob(b64);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        return JSON.parse(new TextDecoder().decode(bytes));
      } catch (__) {
        return {};
      }
    }
  }

  function cfg(defaults = {}) {
    const overrides = decodeCfgParam(Q.get('cfg'));
    const merged = Object.assign({}, defaults, overrides);
    Cine._cfg = merged;
    return merged;
  }

  // ---------- stage & canvas ----------
  let _stageEl = null;
  let _previewBar = null;

  function makeStage(bg = '#050608') {
    document.documentElement.style.cssText = `margin:0;padding:0;height:100%;background:${RENDER ? bg : '#0a0b0e'};overflow:hidden;`;
    document.body.style.cssText = 'margin:0;padding:0;height:100%;overflow:hidden;user-select:none;';

    let stage = document.getElementById('stage');
    if (!stage) {
      stage = document.createElement('div');
      stage.id = 'stage';
      document.body.prepend(stage);
    }
    stage.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H}px;overflow:hidden;background:${bg};transform-origin:0 0;`;
    _stageEl = stage;

    if (RENDER) {
      const baseScale = RS !== 1 ? ` scale(${RS})` : '';
      stage.style.transform = baseScale.trim();
      window.__setJitter = (dx, dy) => {
        Cine.jitter = [dx, dy];
        if (Cine.shaderHandlesJitter) return;
        stage.style.transform = `translate(${dx}px, ${dy}px)${baseScale}`;
      };
    } else {
      const fit = () => {
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const s = Math.min(vw / W, vh / H);
        const ox = Math.floor((vw - W * s) / 2);
        const oy = Math.floor((vh - H * s) / 2);
        stage.style.transform = `translate(${ox}px, ${oy}px) scale(${s})`;
      };
      fit();
      window.addEventListener('resize', fit);
    }
    return stage;
  }

  function canvas2d(stage, zIndex = 1) {
    const target = stage || _stageEl || makeStage();
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(W * RS));
    canvas.height = Math.max(1, Math.round(H * RS));
    canvas.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H}px;z-index:${zIndex};pointer-events:none;`;
    target.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(RS, 0, 0, RS, 0, 0);
    return {
      canvas,
      ctx,
      k: RS,
      reset() {
        ctx.setTransform(RS, 0, 0, RS, 0, 0);
      },
      clear() {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.setTransform(RS, 0, 0, RS, 0, 0);
      },
    };
  }

  function createPreviewControls(title, duration, fps, onSeek, getPaused, setPaused, getTime) {
    if (_previewBar) return _previewBar;
    const bar = document.createElement('div');
    bar.style.cssText = [
      'position:fixed',
      'left:50%',
      'bottom:18px',
      'transform:translateX(-50%)',
      'z-index:9999',
      'display:flex',
      'align-items:center',
      'gap:12px',
      'padding:8px 16px',
      'border-radius:999px',
      'background:rgba(16,18,24,0.78)',
      'backdrop-filter:blur(12px)',
      'border:1px solid rgba(255,255,255,0.14)',
      'color:#f3f4f6',
      'font:500 13px/1 -apple-system,BlinkMacSystemFont,"Inter",sans-serif',
      'box-shadow:0 12px 32px rgba(0,0,0,0.45)',
      'min-width:min(560px,90vw)',
    ].join(';');

    const btn = document.createElement('button');
    btn.textContent = '❚❚';
    btn.style.cssText = 'background:rgba(255,255,255,0.12);border:none;color:#fff;width:28px;height:28px;border-radius:50%;cursor:pointer;font-size:11px;flex-shrink:0;';

    const label = document.createElement('span');
    label.textContent = title || 'CineCode Scene';
    label.style.cssText = 'opacity:0.85;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:160px;';

    const slider = document.createElement('input');
    slider.type = 'range';
    slider.min = '0';
    slider.max = String(duration);
    slider.step = String(1 / fps);
    slider.value = '0';
    slider.style.cssText = 'flex:1;accent-color:#60a5fa;cursor:pointer;';

    const timeEl = document.createElement('span');
    timeEl.style.cssText = 'font-variant-numeric:tabular-nums;opacity:0.8;min-width:86px;text-align:right;';

    bar.append(btn, label, slider, timeEl);
    document.body.appendChild(bar);

    const togglePause = () => {
      const next = !getPaused();
      setPaused(next);
      btn.textContent = next ? '▶' : '❚❚';
    };

    btn.addEventListener('click', togglePause);
    slider.addEventListener('input', () => {
      if (!getPaused()) togglePause();
      onSeek(parseFloat(slider.value));
    });

    window.addEventListener('keydown', (e) => {
      if (e.code === 'Space') {
        e.preventDefault();
        togglePause();
      } else if (e.code === 'ArrowRight') {
        if (!getPaused()) togglePause();
        onSeek((getTime() + 1 / fps) % duration);
      } else if (e.code === 'ArrowLeft') {
        if (!getPaused()) togglePause();
        onSeek((getTime() - 1 / fps + duration) % duration);
      }
    });

    _previewBar = {
      update(t) {
        slider.value = String(t);
        timeEl.textContent = `${t.toFixed(2)}s / ${duration.toFixed(1)}s`;
      },
    };
    return _previewBar;
  }

  // ---------- scene lifecycle ----------
  async function scene(spec) {
    const duration = spec.duration ?? 10;
    const fps = spec.fps ?? 30;
    const fonts = spec.fonts || [];
    const frameKey = typeof spec.frameKey === 'function' ? spec.frameKey : null;
    const cues = spec.cues || [];

    window.__meta = { title: spec.title || '', duration, fps };
    window.__cues = cues;
    window.__frameKey = frameKey;

    try {
      if (document.fonts && fonts.length) {
        const loaders = fonts.map((f) => document.fonts.load(f).catch(() => null));
        await Promise.race([
          Promise.all([document.fonts.ready, ...loaders]),
          new Promise((r) => setTimeout(r, 2500)),
        ]);
      } else if (document.fonts) {
        await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))]);
      }

      if (spec.setup) await spec.setup();

      const seekFn = async (t) => {
        try {
          if (spec.before) await spec.before(t);
          await spec.render(t);
          if (Cine._activeGL) Cine._activeGL.finish();
          return true;
        } catch (err) {
          window.__error = err && (err.stack || err.message) ? err.stack || err.message : String(err);
          console.error(err);
          throw err;
        }
      };

      window.__seek = seekFn;

      if (RENDER) {
        await seekFn(0);
        window.__ready = true;
        return;
      }

      // Interactive browser preview loop
      let curT = 0;
      let paused = false;
      let busy = false;
      let lastWall = performance.now();

      const bar = createPreviewControls(
        spec.title,
        duration,
        fps,
        (t) => {
          curT = clamp(t, 0, duration - 1e-4);
          Promise.resolve(seekFn(curT));
          bar.update(curT);
        },
        () => paused,
        (v) => {
          paused = v;
          lastWall = performance.now();
        },
        () => curT
      );

      await seekFn(0);
      bar.update(0);
      window.__ready = true;

      function tick(now) {
        const dt = Math.min(0.1, (now - lastWall) / 1000);
        lastWall = now;
        if (!paused && !busy) {
          busy = true;
          curT = (curT + dt) % duration;
          Promise.resolve(seekFn(curT)).finally(() => {
            busy = false;
          });
          bar.update(curT);
        }
        requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    } catch (err) {
      window.__error = err && (err.stack || err.message) ? err.stack || err.message : String(err);
      console.error(err);
    }
  }

  const Cine = {
    W,
    H,
    RENDER,
    RS,
    NOLABEL,
    jitter: [0, 0],
    shaderHandlesJitter: false,
    _activeGL: null,
    _cfg: {},
    clamp,
    lerp,
    inv,
    smoothstep,
    smootherstep,
    remap,
    E,
    win,
    spring,
    mulberry32,
    rng: mulberry32,
    hash1,
    hash2,
    noise1D,
    noise2D,
    fbm2D,
    stepTime,
    cfg,
    makeStage,
    canvas2d,
    scene,
  };

  window.Cine = Cine;
})();
