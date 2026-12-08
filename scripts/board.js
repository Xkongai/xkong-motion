#!/usr/bin/env node
'use strict';

/* xkong-motion Three-Direction Visual Comparison Board Generator
 *   node scripts/board.js 02,05,16 [--out direction-board.jpg] [--title "你的主题"]
 *
 * Renders a crisp side-by-side 3-up (or 2–4 up) visual specimen board from docs/preview-NN.jpg
 * with style code, Chinese/English names, duration, dark/light theme, category & color swatches.
 */

const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright-core');
const { findBrowserExecutable } = require('./setup');

const ROOT = path.resolve(__dirname, '..');
const CATALOG = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs', 'catalog.json'), 'utf8'));

function parseArgs(argv) {
  const opts = { ids: [], out: null, title: '风格方向候选对比板 · Pick Your Direction' };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--out') opts.out = argv[++i];
    else if (a === '--title') opts.title = argv[++i];
    else {
      for (const p of a.split(',')) {
        const clean = p.trim();
        if (clean) opts.ids.push(clean);
      }
    }
  }
  return opts;
}

function escapeHtml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.ids.length < 2 || opts.ids.length > 6) {
    console.error('用法：node scripts/board.js 02,05,16 [--out board.jpg] [--title "主题"]（支持 2–6 个代号）');
    process.exit(1);
  }

  const items = opts.ids.map((raw) => {
    const padded = /^\d+$/.test(raw) ? raw.padStart(2, '0') : raw.toLowerCase();
    const hit = CATALOG.find((c) => c.id === padded || c.slug === padded);
    if (!hit) {
      console.error(`✖ 未找到风格代号：${raw}`);
      process.exit(1);
    }
    const imgPath = path.join(ROOT, 'docs', `preview-${hit.id}.jpg`);
    const b64 = fs.existsSync(imgPath) ? `data:image/jpeg;base64,${fs.readFileSync(imgPath).toString('base64')}` : '';
    return Object.assign({}, hit, { imgData: b64 });
  });

  const cols = items.length <= 3 ? items.length : Math.min(3, Math.ceil(items.length / 2));
  const rows = Math.ceil(items.length / cols);
  const width = 1920;
  const height = rows === 1 ? 660 : 1080;

  const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
  const cardsHtml = items
    .map((it, idx) => {
      const dots = (it.palette || [])
        .map((c) => `<span class="dot" style="background:${escapeHtml(c)}"></span>`)
        .join('');
      return `
      <div class="card">
        <div class="thumb-wrap">
          <img src="${it.imgData}" alt="${escapeHtml(it.name)}" />
          <div class="badge">方向 ${letters[idx]} · 代号 ${escapeHtml(it.id)}</div>
          <div class="meta-pill">${it.duration}s · ${it.theme === 'dark' ? '深底' : '浅底'}</div>
        </div>
        <div class="body">
          <div class="row1">
            <span class="name">${escapeHtml(it.name)}</span>
            <span class="slug">${escapeHtml(it.slug)}</span>
          </div>
          <div class="cat">${escapeHtml(it.category)}</div>
          <div class="tech">${escapeHtml(it.tech)}</div>
          <div class="swatches">${dots}</div>
        </div>
      </div>`;
    })
    .join('\n');

  const html = `<!doctype html>
  <html lang="zh-CN"><head><meta charset="utf-8"><style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      width: ${width}px; height: ${height}px; overflow: hidden;
      background: radial-gradient(circle at 50% 18%, #151e34 0%, #090c15 62%, #05060b 100%);
      color: #f8fafc;
      font-family: "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", -apple-system, BlinkMacSystemFont, sans-serif;
      display: flex; flex-direction: column; padding: 42px 54px 36px;
    }
    .hdr { display: flex; align-items: baseline; justify-content: space-between; margin-bottom: 26px; }
    .eyebrow { font-size: 14px; font-weight: 700; letter-spacing: 3px; color: #4ade80; text-transform: uppercase; }
    .title { font-size: 36px; font-weight: 900; letter-spacing: 0.5px; margin-top: 6px; }
    .hint { font-size: 16px; color: #94a3b8; }
    .grid {
      flex: 1; display: grid; grid-template-columns: repeat(${cols}, 1fr);
      gap: 28px; align-items: stretch;
    }
    .card {
      background: rgba(15, 23, 42, 0.88);
      border: 1px solid rgba(255,255,255,0.14);
      border-radius: 18px; overflow: hidden;
      display: flex; flex-direction: column;
      box-shadow: 0 22px 46px rgba(0,0,0,0.48);
    }
    .thumb-wrap { position: relative; width: 100%; aspect-ratio: 16/9; background: #000; overflow: hidden; }
    .thumb-wrap img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .badge {
      position: absolute; top: 14px; left: 14px;
      background: rgba(8, 12, 22, 0.86); color: #4ade80;
      border: 1px solid rgba(74, 222, 128, 0.45);
      padding: 6px 13px; border-radius: 999px; font-size: 15px; font-weight: 800;
    }
    .meta-pill {
      position: absolute; top: 14px; right: 14px;
      background: rgba(8, 12, 22, 0.78); color: #e2e8f0;
      border: 1px solid rgba(255,255,255,0.2);
      padding: 5px 11px; border-radius: 999px; font-size: 13px; font-weight: 600;
    }
    .body { padding: 18px 20px 18px; display: flex; flex-direction: column; gap: 7px; flex: 1; }
    .row1 { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }
    .name { font-size: 24px; font-weight: 800; color: #ffffff; }
    .slug { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 13px; color: #64748b; }
    .cat { font-size: 14px; color: #38bdf8; font-weight: 600; }
    .tech { font-size: 14px; color: #cbd5e1; line-height: 1.45; }
    .swatches { margin-top: auto; padding-top: 8px; display: flex; gap: 8px; }
    .dot { width: 16px; height: 16px; border-radius: 50%; border: 1.5px solid rgba(255,255,255,0.35); display: inline-block; }
  </style></head>
  <body>
    <div class="hdr">
      <div>
        <div class="eyebrow">DIRECTION BOARD · ${items.length} CANDIDATES</div>
        <div class="title">${escapeHtml(opts.title)}</div>
      </div>
      <div class="hint">直接回复「方向 A / B / C」或对应代号即可开始定制</div>
    </div>
    <div class="grid">${cardsHtml}</div>
  </body></html>`;

  const executablePath = findBrowserExecutable();
  if (!executablePath) {
    console.error('✖ 未找到 Chrome/Chromium，请先运行 npm run setup');
    process.exit(1);
  }
  const outAbs = opts.out
    ? path.resolve(process.cwd(), opts.out)
    : path.resolve(process.cwd(), 'output', `board_${items.map((x) => x.id).join('-')}.jpg`);
  fs.mkdirSync(path.dirname(outAbs), { recursive: true });

  const browser = await chromium.launch({
    executablePath,
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--hide-scrollbars'],
  });
  try {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
    await page.setContent(html, { waitUntil: 'load' });
    await page.screenshot({ path: outAbs, type: 'jpeg', quality: 90 });
  } finally {
    await browser.close();
  }
  const rel = path.relative(process.cwd(), outAbs);
  console.log(`✔ 方向对比板已生成：${rel && !rel.startsWith('..') ? rel : outAbs}`);
}

main().catch((e) => {
  console.error('✖ board error:', e.message);
  process.exit(1);
});
