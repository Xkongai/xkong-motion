#!/usr/bin/env node
'use strict';

/* xkong-motion Repository Integrity, Determinism & Output-Cleanliness Validator
 * Runs locally (`npm run validate`) and in GitHub Actions CI.
 */

const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const errors = [];

function check(cond, msg) {
  if (!cond) errors.push(msg);
}

function main() {
  // 1. Required root files (self-contained skill repository contract)
  const required = [
    'SKILL.md',
    'AGENTS.md',
    'README.md',
    'README.en.md',
    'SECURITY.md',
    'CHANGELOG.md',
    'CONTRIBUTING.md',
    'LICENSE',
    'package.json',
    'test-prompts.json',
    'make.js',
    'render.js',
    'docs/catalog.json',
    'docs/STYLES.md',
    'docs/ENVIRONMENT.md',
    'docs/index.html',
    'docs/cover.jpg',
    'scripts/setup.js',
    'scripts/check_env.sh',
    'scripts/verify.js',
    'scripts/preflight.js',
    'scripts/board.js',
    'scripts/prefs.js',
  ];
  for (const rel of required) {
    check(fs.existsSync(path.join(ROOT, rel)), `Missing required file: ${rel}`);
  }

  // 2. JS syntax check across all core & helper scripts
  const jsFiles = [
    'make.js', 'render.js', 'audio/synth.js', 'comp/balls.js',
    'lib/cine.js', 'lib/gl.js', 'lib/kit.js', 'lib/rm.js',
    'scripts/setup.js', 'scripts/verify.js', 'scripts/preflight.js',
    'scripts/board.js', 'scripts/prefs.js', 'scripts/validate-repo.js',
  ];
  for (const rel of jsFiles) {
    const r = spawnSync(process.execPath, ['--check', path.join(ROOT, rel)], { encoding: 'utf8' });
    check(r.status === 0, `Syntax error in ${rel}: ${r.stderr}`);
  }

  // 3. SKILL.md frontmatter + references + all style codes
  const skillPath = path.join(ROOT, 'SKILL.md');
  const catalog = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs', 'catalog.json'), 'utf8'));
  if (fs.existsSync(skillPath)) {
    const sm = fs.readFileSync(skillPath, 'utf8');
    const fmMatch = sm.match(/^---\n([\s\S]*?)\n---\n/);
    check(Boolean(fmMatch), 'SKILL.md missing YAML frontmatter');
    if (fmMatch) {
      check(/^name:\s*xkong-motion\s*$/m.test(fmMatch[1]), 'SKILL.md name must be "xkong-motion"');
      check(/^description:/m.test(fmMatch[1]), 'SKILL.md missing description');
    }
    const refs = new Set([...sm.matchAll(/(?:references|scripts)\/[A-Za-z0-9_.-]+/g)].map((m) => m[0]));
    for (const ref of refs) {
      check(fs.existsSync(path.join(ROOT, ref)), `SKILL.md references missing file: ${ref}`);
    }
    for (const item of catalog) {
      check(sm.includes(`| **${item.id}** |`), `SKILL.md missing style code ${item.id} in quick table`);
    }
  }

  // 4. All styles: catalog sync, determinism, audioProfile, preview image, ZERO author watermark in outputs
  const synthSrc = fs.readFileSync(path.join(ROOT, 'audio', 'synth.js'), 'utf8');
  const styleDirs = fs.readdirSync(path.join(ROOT, 'styles')).filter((d) => /^\d\d-/.test(d)).sort();
  check(styleDirs.length === catalog.length, `Style dir count (${styleDirs.length}) !== catalog.json (${catalog.length})`);

  for (const item of catalog) {
    const dir = `${item.id}-${item.slug}`;
    const htmlPath = path.join(ROOT, 'styles', dir, 'index.html');
    const metaPath = path.join(ROOT, 'styles', dir, 'meta.json');
    check(fs.existsSync(htmlPath), `Missing ${dir}/index.html`);
    check(fs.existsSync(metaPath), `Missing ${dir}/meta.json`);
    check(fs.existsSync(path.join(ROOT, 'docs', `preview-${item.id}.jpg`)), `Missing docs/preview-${item.id}.jpg`);

    if (fs.existsSync(metaPath)) {
      const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
      check(meta.id === item.id && meta.slug === item.slug, `meta.json mismatch in ${dir}`);
      check(synthSrc.includes(meta.audioProfile), `${dir}: audioProfile "${meta.audioProfile}" missing in audio/synth.js`);
    }
    if (fs.existsSync(htmlPath)) {
      const html = fs.readFileSync(htmlPath, 'utf8');
      check(!/Math\.random\s*\(/.test(html), `${dir}: forbidden Math.random()`);
      check(!/type\s*=\s*['"]module['"]/.test(html), `${dir}: forbidden type="module"`);
      check(!/https?:\/\//.test(html), `${dir}: forbidden external URL inside style HTML`);
      check(!/Date\.now\s*\(|performance\.now\s*\(/.test(html), `${dir}: forbidden wall-clock timer`);
      check(!/localStorage|sessionStorage|document\.cookie/.test(html), `${dir}: forbidden web storage`);
      check(/brand:\s*''/.test(html), `${dir}: default brand must be empty ('') so rendered videos stay watermark-free`);
      check(!/小孔|奇异点|xiaokong|粉丝群|置顶链接/i.test(html), `${dir}: author personal identity found inside style source`);
    }
  }

  // 5. Output-engine cleanliness (comp/, lib/, audio/, make.js, render.js must have ZERO author image/ID in rendered frames)
  for (const rel of ['comp/reel.html', 'comp/card.html', 'comp/balls.js', 'lib/cine.js', 'lib/kit.js', 'lib/gl.js', 'lib/rm.js', 'audio/synth.js']) {
    const src = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    check(!/小孔|奇异点|xiaokong|粉丝群|置顶链接|antigravity-logo/i.test(src), `Author/third-party watermark text found in engine file: ${rel}`);
  }
  const compFiles = fs.readdirSync(path.join(ROOT, 'comp'));
  check(!compFiles.some((f) => /\.(png|jpg|jpeg|webp)$/i.test(f)), `Unexpected image binary in comp/: ${compFiles.join(', ')}`);

  // 6. Machine-privacy scan across all tracked text files (no local paths, usernames, hostnames, API keys)
  const skipDirs = new Set(['node_modules', '.git', 'frames', 'out', 'output']);
  const textExts = new Set(['.js', '.json', '.md', '.html', '.sh', '.yml', '.yaml', '.css', '']);
  function walk(dir) {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      if (skipDirs.has(ent.name)) continue;
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) walk(full);
      else if (textExts.has(path.extname(ent.name).toLowerCase())) {
        const rel = path.relative(ROOT, full);
        if (rel === 'scripts/validate-repo.js' || rel === 'package-lock.json') continue;
        const s = fs.readFileSync(full, 'utf8');
        if (/\/Users\/[a-zA-Z]|MacBook-Pro|JimdeMacBook|\bJim\b|Windows\/antigravity|sk-[A-Za-z0-9]{16,}|ghp_[A-Za-z0-9]{16,}|AIza[0-9A-Za-z_-]{16,}/.test(s)) {
          errors.push(`Machine-local path / private token leak detected in: ${rel}`);
        }
        if (/cinecode-20|cinecode-30/i.test(s)) {
          errors.push(`Legacy repo name found in: ${rel}`);
        }
      }
    }
  }
  walk(ROOT);

  // 7. test-prompts.json schema check
  const tpPath = path.join(ROOT, 'test-prompts.json');
  if (fs.existsSync(tpPath)) {
    const arr = JSON.parse(fs.readFileSync(tpPath, 'utf8'));
    check(Array.isArray(arr) && arr.length >= 10, 'test-prompts.json must contain >= 10 regression test cases');
    for (const tc of arr) {
      check(tc.id && tc.prompt && tc.expected && tc.tests, `Invalid test case in test-prompts.json: ${JSON.stringify(tc)}`);
    }
  }

  if (errors.length) {
    console.error(`\n✖ Validation FAILED (${errors.length} issue(s)):\n`);
    for (const e of errors) console.error(`  - ${e}`);
    console.error('');
    process.exit(1);
  }
  console.log(`\n✔ All repository validation checks PASSED (${catalog.length} styles, deterministic, watermark-free outputs, zero machine leaks).\n`);
}

main();
