#!/usr/bin/env node
'use strict';

/* xkong-motion Automated Delivery Quality Gate (Red / Yellow / Green)
 *   node scripts/verify.js <video.mp4> [--sheet qa.jpg] [--json]
 *
 * Exit codes:
 *   0 = GREEN (PASS) or YELLOW (WARN — inspect warnings before delivery)
 *   2 = RED (FAIL — do not deliver until red items are resolved)
 */

const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

function parseArgs(argv) {
  const opts = { file: null, sheet: null, json: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--sheet') opts.sheet = argv[++i];
    else if (a === '--json') opts.json = true;
    else if (!opts.file) opts.file = a;
  }
  return opts;
}

function parseRatio(r) {
  if (!r || !r.includes('/')) return parseFloat(r) || 0;
  const [a, b] = r.split('/').map(Number);
  return b ? a / b : 0;
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (!opts.file) {
    console.error('用法：node scripts/verify.js <video.mp4> [--sheet qa_sheet.jpg] [--json]');
    process.exit(2);
  }

  const videoPath = path.resolve(process.cwd(), opts.file);
  const reds = [];
  const yellows = [];
  const info = { file: videoPath };

  if (!fs.existsSync(videoPath)) {
    reds.push(`视频文件不存在：${videoPath}`);
    return finish('RED', reds, yellows, info, opts.json);
  }

  const stat = fs.statSync(videoPath);
  info.sizeBytes = stat.size;
  info.sizeMB = +(stat.size / 1024 / 1024).toFixed(2);
  if (stat.size < 10000) reds.push(`视频文件过小（${stat.size} bytes），可能编码中断`);

  // 1. ffprobe stream inspection
  const probe = spawnSync(
    'ffprobe',
    ['-v', 'error', '-show_format', '-show_streams', '-of', 'json', videoPath],
    { encoding: 'utf8' }
  );
  if (probe.status !== 0) {
    reds.push('ffprobe 执行失败，请确认已正确安装 FFmpeg/ffprobe');
    return finish('RED', reds, yellows, info, opts.json);
  }

  const meta = JSON.parse(probe.stdout || '{}');
  const vStream = (meta.streams || []).find((s) => s.codec_type === 'video');
  const aStream = (meta.streams || []).find((s) => s.codec_type === 'audio');
  const duration = parseFloat((meta.format && meta.format.duration) || (vStream && vStream.duration) || '0');
  info.duration = +duration.toFixed(3);

  if (!vStream) {
    reds.push('缺少视频轨');
  } else {
    info.video = {
      codec: vStream.codec_name,
      tag: vStream.codec_tag_string,
      width: vStream.width,
      height: vStream.height,
      pixFmt: vStream.pix_fmt,
      colorRange: vStream.color_range || 'unknown',
      fps: +parseRatio(vStream.r_frame_rate).toFixed(2),
    };
    if (vStream.codec_name !== 'h264') yellows.push(`视频编码为 ${vStream.codec_name}（推荐 h264）`);
    if (vStream.pix_fmt !== 'yuv420p') reds.push(`像素格式为 ${vStream.pix_fmt}，QuickTime/移动端可能无法播放（需 yuv420p）`);
    if (vStream.codec_tag_string && vStream.codec_tag_string !== 'avc1') {
      yellows.push(`视频 tag 为 ${vStream.codec_tag_string}（QuickTime 推荐 avc1）`);
    }
    if (vStream.width < 640 || vStream.height < 360) yellows.push(`分辨率偏低：${vStream.width}×${vStream.height}`);
    if (duration <= 0.5) reds.push(`视频时长异常：${duration}s`);
  }

  if (!aStream) {
    yellows.push('未检测到音频轨（静音视频）');
  } else {
    info.audio = {
      codec: aStream.codec_name,
      sampleRate: Number(aStream.sample_rate),
      channels: aStream.channels,
    };
    if (aStream.codec_name !== 'aac') yellows.push(`音频编码为 ${aStream.codec_name}（推荐 aac）`);
    if (Number(aStream.sample_rate) !== 48000) yellows.push(`采样率为 ${aStream.sample_rate}Hz（推荐 48000Hz）`);
  }

  // 2. blackdetect (mid-video black screen check, ignoring fade-in first 0.5s & fade-out last 1.1s)
  const bd = spawnSync(
    'ffmpeg',
    ['-v', 'info', '-i', videoPath, '-vf', 'blackdetect=d=0.35:pix_th=0.06', '-an', '-f', 'null', '-'],
    { encoding: 'utf8' }
  );
  const blacks = [];
  const bdRe = /black_start:([0-9.]+)\s+black_end:([0-9.]+)\s+black_duration:([0-9.]+)/g;
  let bm;
  while ((bm = bdRe.exec(bd.stderr || '')) !== null) {
    const s = parseFloat(bm[1]);
    const e = parseFloat(bm[2]);
    const d = parseFloat(bm[3]);
    const isEdgeFade = s < 0.5 || e > duration - 1.1;
    blacks.push({ start: s, end: e, duration: d, edgeFade: isEdgeFade });
    if (!isEdgeFade) {
      if (d >= 1.0) reds.push(`中段检测到连续黑屏 ${s.toFixed(2)}s–${e.toFixed(2)}s（${d.toFixed(2)}s）`);
      else yellows.push(`中段检测到短暂暗场/黑帧 ${s.toFixed(2)}s–${e.toFixed(2)}s（${d.toFixed(2)}s），请目视确认为设计转场`);
    }
  }
  info.blackIntervals = blacks;

  // 3. silencedetect + ebur128 loudness
  if (aStream) {
    const ad = spawnSync(
      'ffmpeg',
      ['-v', 'info', '-i', videoPath, '-vn', '-af', 'silencedetect=n=-48dB:d=1.5,ebur128=peak=true', '-f', 'null', '-'],
      { encoding: 'utf8' }
    );
    const stderr = ad.stderr || '';
    const silences = [];
    const sRe = /silence_start:\s*([0-9.]+)[\s\S]*?silence_end:\s*([0-9.]+)\s*\|\s*silence_duration:\s*([0-9.]+)/g;
    let sm;
    while ((sm = sRe.exec(stderr)) !== null) {
      const ss = parseFloat(sm[1]);
      const se = parseFloat(sm[2]);
      const sd = parseFloat(sm[3]);
      silences.push({ start: ss, end: se, duration: sd });
      if (sd >= 2.5) yellows.push(`检测到较长静音段 ${ss.toFixed(2)}s–${se.toFixed(2)}s（${sd.toFixed(2)}s）`);
    }
    info.silenceIntervals = silences;

    const iMatches = [...stderr.matchAll(/I:\s*(-?[0-9.]+)\s*LUFS/g)];
    const pMatches = [...stderr.matchAll(/Peak:\s*(-?[0-9.]+)\s*dBFS/g)];
    const lufs = iMatches.length ? parseFloat(iMatches[iMatches.length - 1][1]) : null;
    const peak = pMatches.length ? parseFloat(pMatches[pMatches.length - 1][1]) : null;
    info.loudness = { integratedLUFS: lufs, truePeakDBFS: peak };
    if (lufs !== null) {
      if (lufs < -28) reds.push(`音频综合响度过低（${lufs} LUFS），接近无声`);
      else if (lufs < -19 || lufs > -10) yellows.push(`音频响度 ${lufs} LUFS（推荐范围 -18 ~ -12 LUFS）`);
    }
    if (peak !== null && peak > 0.1) {
      yellows.push(`音频峰值 ${peak} dBFS，可能存在轻微削波`);
    }
  }

  // 4. Optional visual QA contact sheet (15% / 40% / 68% / 90%): 4x1 strip for portrait, 2x2 grid for landscape
  if (opts.sheet && duration > 0.4) {
    const sheetAbs = path.resolve(process.cwd(), opts.sheet);
    fs.mkdirSync(path.dirname(sheetAbs), { recursive: true });
    const isPortrait = Boolean(info.video && info.video.height > info.video.width);
    const cw = isPortrait ? 360 : 640;
    const ch = isPortrait ? 640 : 360;
    const fracs = [0.15, 0.40, 0.68, 0.90];
    const tmpFrames = [];
    const tmpPrefix = `${sheetAbs}.tmp_`;
    let allOk = true;
    for (let i = 0; i < fracs.length; i++) {
      const ts = Math.max(0.05, Math.min(duration - 0.1, duration * fracs[i])).toFixed(3);
      const tf = `${tmpPrefix}${i}.jpg`;
      const ex = spawnSync(
        'ffmpeg',
        ['-y', '-v', 'error', '-ss', ts, '-i', videoPath, '-frames:v', '1', '-vf', `scale=${cw}:${ch}:force_original_aspect_ratio=decrease,pad=${cw}:${ch}:(ow-iw)/2:(oh-ih)/2:color=#0c0d11`, '-q:v', '3', tf],
        { stdio: 'pipe' }
      );
      if (ex.status !== 0 || !fs.existsSync(tf)) allOk = false;
      else tmpFrames.push(tf);
    }
    if (allOk && tmpFrames.length === 4) {
      const fc = isPortrait
        ? '[0:v][1:v][2:v][3:v]hstack=inputs=4[v]'
        : '[0:v][1:v]hstack=inputs=2[top];[2:v][3:v]hstack=inputs=2[bot];[top][bot]vstack=inputs=2[v]';
      const tile = spawnSync(
        'ffmpeg',
        [
          '-y', '-v', 'error',
          '-i', tmpFrames[0], '-i', tmpFrames[1], '-i', tmpFrames[2], '-i', tmpFrames[3],
          '-filter_complex', fc,
          '-map', '[v]', '-q:v', '3', sheetAbs,
        ],
        { stdio: 'pipe' }
      );
      if (tile.status === 0) info.contactSheet = sheetAbs;
    }
    for (const tf of tmpFrames) fs.rmSync(tf, { force: true });
  }

  const status = reds.length > 0 ? 'RED' : yellows.length > 0 ? 'YELLOW' : 'GREEN';
  return finish(status, reds, yellows, info, opts.json);
}

function finish(status, reds, yellows, info, jsonMode) {
  const payload = { status, deliverable: status !== 'RED', reds, yellows, info };
  if (jsonMode) {
    console.log(JSON.stringify(payload, null, 2));
  } else {
    const badge =
      status === 'GREEN' ? '\x1b[32m[GREEN · PASS]\x1b[0m'
      : status === 'YELLOW' ? '\x1b[33m[YELLOW · WARN]\x1b[0m'
      : '\x1b[31m[RED · BLOCKED]\x1b[0m';
    console.log(`\n质检门禁 ${badge}  ${path.basename(info.file)} (${info.sizeMB ?? '?'} MB, ${info.duration ?? '?'}s)`);
    if (info.video) {
      console.log(`  视频：${info.video.codec} (${info.video.tag}) · ${info.video.width}×${info.video.height} · ${info.video.fps}fps · ${info.video.pixFmt}`);
    }
    if (info.audio) {
      const lStr = info.loudness && info.loudness.integratedLUFS !== null ? ` · ${info.loudness.integratedLUFS} LUFS (Peak ${info.loudness.truePeakDBFS} dBFS)` : '';
      console.log(`  音频：${info.audio.codec} · ${info.audio.sampleRate}Hz · ${info.audio.channels}ch${lStr}`);
    }
    if (info.contactSheet) console.log(`  质检四宫格：${info.contactSheet}`);
    for (const r of reds) console.error(`  \x1b[31m✖ 红灯：\x1b[0m${r}`);
    for (const y of yellows) console.log(`  \x1b[33m! 黄灯：\x1b[0m${y}`);
    if (status === 'RED') console.error('\n✖ 存在红灯项，禁止直接交付！请修复并重渲后再次运行 verify。\n');
    else if (status === 'YELLOW') console.log('\n! 请结合质检四宫格目视确认黄灯项后再交付。\n');
    else console.log('✔ 全部量化指标通过，请再目视确认质检图文字无裁切/重叠。\n');
  }
  process.exit(status === 'RED' ? 2 : 0);
}

main();
