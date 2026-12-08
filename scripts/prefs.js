#!/usr/bin/env node
'use strict';

/* xkong-motion Local-Only User Preference & Appearance Ledger
 * Stored strictly on-device at ~/.xkong-motion/prefs.json (NEVER committed, NEVER uploaded).
 *
 * Usage:
 *   node scripts/prefs.js show                         Print saved preferences & recent ledger
 *   node scripts/prefs.js set brand "MY CHANNEL"       Save default personal brand signature
 *   node scripts/prefs.js set theme dark|light|any     Save preferred background brightness
 *   node scripts/prefs.js log 02 "AI 编程避坑"          Record recently delivered style (anti-repeat)
 *   node scripts/prefs.js reject 10 "风格偏童趣"        Record rejected style so agent stops recommending it
 *   node scripts/prefs.js reset                        Delete ~/.xkong-motion/prefs.json
 */

const fs = require('fs');
const os = require('os');
const path = require('path');

const DIR = path.join(os.homedir(), '.xkong-motion');
const FILE = path.join(DIR, 'prefs.json');

function load() {
  if (!fs.existsSync(FILE)) {
    return { schema: 1, brand: '', preferredTheme: 'any', recentStyles: [], rejectedStyles: [] };
  }
  try {
    return JSON.parse(fs.readFileSync(FILE, 'utf8'));
  } catch (_) {
    return { schema: 1, brand: '', preferredTheme: 'any', recentStyles: [], rejectedStyles: [] };
  }
}

function save(data) {
  fs.mkdirSync(DIR, { recursive: true });
  fs.writeFileSync(FILE, JSON.stringify(data, null, 2) + '\n', 'utf8');
}

function main() {
  const [cmd = 'show', ...rest] = process.argv.slice(2);
  if (cmd === 'show') {
    const data = load();
    console.log(JSON.stringify(Object.assign({ storage: '~/.xkong-motion/prefs.json (local-only)' }, data), null, 2));
    return;
  }
  if (cmd === 'set') {
    const key = rest[0];
    const val = rest.slice(1).join(' ');
    const data = load();
    if (key === 'brand') data.brand = val;
    else if (key === 'theme' && ['dark', 'light', 'any'].includes(val)) data.preferredTheme = val;
    else {
      console.error('支持字段：brand <名称> | theme <dark|light|any>');
      process.exit(1);
    }
    save(data);
    console.log(`✔ 已保存本地偏好：${key} = "${val}"`);
    return;
  }
  if (cmd === 'log') {
    const id = String(rest[0] || '').padStart(2, '0');
    const topic = rest.slice(1).join(' ') || '';
    if (!/^\d\d$/.test(id)) {
      console.error('用法：node scripts/prefs.js log <代号> [主题]');
      process.exit(1);
    }
    const data = load();
    data.recentStyles.unshift({ id, topic, at: new Date().toISOString().slice(0, 10) });
    data.recentStyles = data.recentStyles.slice(0, 20);
    save(data);
    console.log(`✔ 已记录交付账本：代号 ${id}${topic ? `（${topic}）` : ''}`);
    return;
  }
  if (cmd === 'reject') {
    const id = String(rest[0] || '').padStart(2, '0');
    const reason = rest.slice(1).join(' ') || '';
    if (!/^\d\d$/.test(id)) {
      console.error('用法：node scripts/prefs.js reject <代号> [原因]');
      process.exit(1);
    }
    const data = load();
    data.rejectedStyles = data.rejectedStyles.filter((r) => r.id !== id);
    data.rejectedStyles.push({ id, reason, at: new Date().toISOString().slice(0, 10) });
    save(data);
    console.log(`✔ 已记录避选风格：代号 ${id}`);
    return;
  }
  if (cmd === 'reset') {
    if (fs.existsSync(FILE)) fs.rmSync(FILE, { force: true });
    console.log('✔ 已重置本地偏好文件。');
    return;
  }
  console.error('未知子命令：', cmd, '（可用：show | set | log | reject | reset）');
  process.exit(1);
}

main();
