#!/usr/bin/env node
'use strict';

/* xkong-motion Pre-Render Copy Overflow Preflight
 *   node scripts/preflight.js <id|slug> --set title="..." sub="..." [--json]
 *
 * Weighted length: CJK/full-width char = 1.0, ASCII/half-width char = 0.55
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const STYLES_DIR = path.join(ROOT, 'styles');

const SLOT_LIMITS = [
  { re: /^(seal|waxMotif|badgeWord)$/, warn: 2.2, fail: 4.2, hint: '印章/火漆/徽章短词建议 2 个汉字' },
  { re: /^(boomText|wowText|p[A-D]_tag|c[1-3]Num|p[A-D]_num)$/, warn: 5, fail: 9, hint: '拟声词/角标建议保持极短（≤ 6 英文或 3 汉字）' },
  { re: /^(word[1-3])$/, warn: 3.5, fail: 6.5, hint: '卡点大词建议 2–3 个汉字' },
  { re: /^targetNum$/, warn: 6, fail: 9, hint: '滚轮目标数字建议 3–6 位纯数字' },
  { re: /^(p[A-D]_title|b[2-4]Title|c[1-3]Title|w[1-4]Title|s[1-3]Title)$/, warn: 6.5, fail: 11, hint: '分镜/卡片标题建议 4–6 个汉字' },
  { re: /^(p[A-D]_bub|b[1-4]Sub|c[1-3]Sub|w[1-4]Sub)$/, warn: 13, fail: 20, hint: '气泡/卡片副标建议 8–12 个汉字' },
  { re: /^(title|goldHeadline|b1Title|packTitle)$/, warn: 10.5, fail: 18, hint: '主标题建议 4–10 个汉字' },
  { re: /^(sub|splashBanner|question|goldBubble)$/, warn: 24, fail: 38, hint: '副标题/横幅建议 12–24 个汉字' },
  { re: /^(m[1-3]|hit[1-3]|shot[1-3]|flipTag|pourTag|shakeTag|beamTag|heavyTag|gemTag|setTag|beatTag|popTag|stampCallout)$/, warn: 22, fail: 34, hint: '步骤提示条建议控制在 12–20 个汉字以内' },
  { re: /^r[1-4]$/, warn: 16, fail: 24, hint: '翻牌行文本建议 ≤ 16 宽字符，避免字符格截断' },
  { re: /^s[1-4]$/, warn: 5, fail: 8, hint: '翻牌右侧分值建议 ≤ 6 字符（如 98.5★）' },
  { re: /^brand$/, warn: 16, fail: 28, hint: '角落署名建议简短（或设为空字符串隐藏）' },
];

function weightedLen(str) {
  let n = 0;
  for (const ch of Array.from(String(str || ''))) {
    n += /[\u0000-\u00ff]/.test(ch) ? 0.55 : 1.0;
  }
  return +n.toFixed(2);
}

function parseArgs(argv) {
  const opts = { id: null, set: {}, json: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--json') opts.json = true;
    else if (a === '--set') {
      while (i + 1 < argv.length && !argv[i + 1].startsWith('--') && argv[i + 1].includes('=')) {
        const kv = argv[++i];
        const eq = kv.indexOf('=');
        opts.set[kv.slice(0, eq)] = kv.slice(eq + 1);
      }
    } else if (a.startsWith('--set=')) {
      const kv = a.slice(6);
      const eq = kv.indexOf('=');
      if (eq > 0) opts.set[kv.slice(0, eq)] = kv.slice(eq + 1);
    } else if (!opts.id) {
      opts.id = a;
    }
  }
  return opts;
}

function resolveStyleDir(spec) {
  const clean = String(spec || '').trim();
  const padded = /^\d+$/.test(clean) ? clean.padStart(2, '0') : clean;
  const dirs = fs.readdirSync(STYLES_DIR).filter((d) => /^\d\d-/.test(d)).sort();
  return dirs.find((d) => d.startsWith(padded + '-')) || dirs.find((d) => d === clean || d.slice(3) === clean.toLowerCase());
}

function extractKeys(dir) {
  const html = fs.readFileSync(path.join(STYLES_DIR, dir, 'index.html'), 'utf8');
  const m = html.match(/Cine\.cfg\s*\(\s*(\{[\s\S]*?\})\s*\)/);
  if (!m) return [];
  return [...m[1].matchAll(/([a-zA-Z0-9_]+)\s*:/g)].map((x) => x[1]);
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (!opts.id) {
    console.error('用法：node scripts/preflight.js <代号|slug> --set title="..." sub="..." [--json]');
    process.exit(2);
  }
  const dir = resolveStyleDir(opts.id);
  if (!dir) {
    console.error(`✖ 未找到风格：${opts.id}`);
    process.exit(2);
  }
  const validKeys = extractKeys(dir);
  const reds = [];
  const yellows = [];

  for (const [k, v] of Object.entries(opts.set)) {
    if (!validKeys.includes(k)) {
      yellows.push(`参数 "${k}" 不在 ${dir} 的 Cine.cfg 中（将被忽略）；可用键：${validKeys.join(', ')}`);
      continue;
    }
    const wl = weightedLen(v);
    if (k === 'targetNum' && !/^\d[\d,.\s]*$/.test(String(v).trim())) {
      yellows.push(`targetNum="${v}" 含非数字字符，滚轮计数效果建议使用纯数字`);
    }
    const rule = SLOT_LIMITS.find((r) => r.re.test(k));
    if (rule) {
      if (wl > rule.fail) reds.push(`参数 ${k} 过长（等效 ${wl} 字 > 红线 ${rule.fail}）："${v}" — ${rule.hint}`);
      else if (wl > rule.warn) yellows.push(`参数 ${k} 偏长（等效 ${wl} 字 > 建议 ${rule.warn}）："${v}" — ${rule.hint}`);
    } else if (wl > 34) {
      yellows.push(`参数 ${k} 较长（等效 ${wl} 字），请务必抽帧检查是否溢出`);
    }
  }

  const status = reds.length ? 'RED' : yellows.length ? 'YELLOW' : 'GREEN';
  if (opts.json) {
    console.log(JSON.stringify({ status, style: dir, checkedKeys: Object.keys(opts.set), reds, yellows }, null, 2));
  } else {
    const tag = status === 'GREEN' ? '\x1b[32m[GREEN]\x1b[0m' : status === 'YELLOW' ? '\x1b[33m[YELLOW]\x1b[0m' : '\x1b[31m[RED]\x1b[0m';
    console.log(`\n文案预检 ${tag} ${dir}（检查 ${Object.keys(opts.set).length} 个参数）`);
    for (const r of reds) console.error(`  \x1b[31m✖ 红灯：\x1b[0m${r}`);
    for (const y of yellows) console.log(`  \x1b[33m! 黄灯：\x1b[0m${y}`);
    if (status === 'GREEN') console.log('  ✔ 全部参数键有效且长度在安全视觉容量内。\n');
  }
  process.exit(status === 'RED' ? 2 : 0);
}

main();
