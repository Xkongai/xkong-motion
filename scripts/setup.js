#!/usr/bin/env node
'use strict';

/* xkong-motion Cross-Platform Environment Detector & Setup Helper
 *   node scripts/setup.js            Detect dependencies and auto-install Playwright Chromium if needed
 *   node scripts/setup.js --check    Read-only diagnostic (never installs or modifies files)
 *   node scripts/setup.js --json     Machine-readable diagnostic JSON output (implies --check)
 */

const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');

function ok(msg) {
  console.log(`\x1b[32m✔\x1b[0m ${msg}`);
}

function warn(msg) {
  console.log(`\x1b[33m!\x1b[0m ${msg}`);
}

function fail(msg) {
  console.error(`\x1b[31m✖\x1b[0m ${msg}`);
}

function findPlaywrightChromium() {
  const home = os.homedir();
  const cacheBases = [
    path.join(home, 'Library', 'Caches', 'ms-playwright'),
    path.join(home, '.cache', 'ms-playwright'),
    path.join(process.env.LOCALAPPDATA || '', 'ms-playwright'),
  ].filter(Boolean);

  for (const base of cacheBases) {
    if (!fs.existsSync(base)) continue;
    const entries = fs.readdirSync(base).filter((d) => d.startsWith('chromium-')).sort().reverse();
    for (const dir of entries) {
      const candidates = [
        path.join(base, dir, 'chrome-mac', 'Chromium.app', 'Contents', 'MacOS', 'Chromium'),
        path.join(base, dir, 'chrome-mac-arm64', 'Chromium.app', 'Contents', 'MacOS', 'Chromium'),
        path.join(base, dir, 'chrome-linux', 'chrome'),
        path.join(base, dir, 'chrome-win', 'chrome.exe'),
      ];
      for (const c of candidates) {
        if (fs.existsSync(c)) return c;
      }
    }
  }
  return null;
}

function findBrowserExecutable() {
  if (process.env.CHROME_PATH && fs.existsSync(process.env.CHROME_PATH)) {
    return process.env.CHROME_PATH;
  }
  const candidates = [];
  if (process.platform === 'darwin') {
    candidates.push(
      '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
      '/Applications/Chromium.app/Contents/MacOS/Chromium',
      '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
      '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser'
    );
  } else if (process.platform === 'win32') {
    const pf = process.env['PROGRAMFILES'] || 'C:\\Program Files';
    const pf86 = process.env['PROGRAMFILES(X86)'] || 'C:\\Program Files (x86)';
    const local = process.env.LOCALAPPDATA || '';
    candidates.push(
      path.join(pf, 'Google', 'Chrome', 'Application', 'chrome.exe'),
      path.join(pf86, 'Google', 'Chrome', 'Application', 'chrome.exe'),
      path.join(local, 'Google', 'Chrome', 'Application', 'chrome.exe'),
      path.join(pf86, 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
      path.join(pf, 'Microsoft', 'Edge', 'Application', 'msedge.exe')
    );
  } else {
    candidates.push(
      '/usr/bin/google-chrome',
      '/usr/bin/google-chrome-stable',
      '/usr/bin/chromium',
      '/usr/bin/chromium-browser',
      '/snap/bin/chromium'
    );
  }
  for (const c of candidates) {
    if (c && fs.existsSync(c)) return c;
  }
  return findPlaywrightChromium();
}

function checkCjkFonts() {
  if (process.platform === 'darwin') {
    const pingFang = '/System/Library/Fonts/PingFang.ttc';
    const stHeiti = '/System/Library/Fonts/STHeiti Medium.ttc';
    return {
      ok: fs.existsSync(pingFang) || fs.existsSync(stHeiti),
      detail: fs.existsSync(pingFang) ? 'macOS PingFang SC (built-in)' : 'macOS system fonts',
      hint: 'macOS ships with Chinese fonts by default.',
    };
  }
  if (process.platform === 'win32') {
    const windir = process.env.WINDIR || 'C:\\Windows';
    const msyh = path.join(windir, 'Fonts', 'msyh.ttc');
    const simhei = path.join(windir, 'Fonts', 'simhei.ttf');
    const found = fs.existsSync(msyh) || fs.existsSync(simhei);
    return {
      ok: found,
      detail: found ? 'Windows Microsoft YaHei / SimHei (built-in)' : 'CJK font not detected in Windows\\Fonts',
      hint: 'Install Chinese language pack or Noto Sans SC if rendering Chinese titles.',
    };
  }
  const fc = spawnSync('fc-list', [':lang=zh', 'family'], { encoding: 'utf8' });
  if (fc.status === 0 && (fc.stdout || '').trim().length > 0) {
    const sample = (fc.stdout || '').split('\n')[0].trim();
    return { ok: true, detail: `fontconfig CJK detected (${sample})`, hint: '' };
  }
  return {
    ok: false,
    detail: 'No CJK font detected via fc-list',
    hint: 'sudo apt-get install -y fonts-noto-cjk && fc-cache -fv',
  };
}

function installHints() {
  if (process.platform === 'darwin') {
    return {
      node: 'brew install node  # 或前往 https://nodejs.org 下载 LTS (>=18)',
      ffmpeg: 'brew install ffmpeg',
      browser: '安装 Google Chrome，或运行 npx playwright-core install chromium',
      deps: `npm --prefix "${ROOT}" install`,
    };
  }
  if (process.platform === 'win32') {
    return {
      node: 'winget install OpenJS.NodeJS.LTS  # 或前往 https://nodejs.org 下载 LTS (>=18)',
      ffmpeg: 'winget install Gyan.FFmpeg  # 安装后请重启终端',
      browser: '系统 Edge/Chrome 会自动复用，或运行 npx playwright-core install chromium',
      deps: `npm --prefix "${ROOT}" install`,
    };
  }
  return {
    node: '使用 nvm / NodeSource 安装 Node.js 18+ LTS',
    ffmpeg: 'sudo apt-get update && sudo apt-get install -y ffmpeg',
    browser: 'npx playwright-core install chromium && npx playwright-core install-deps chromium',
    deps: `npm --prefix "${ROOT}" install`,
  };
}

function collectReport() {
  const hints = installHints();
  const nodeMajor = parseInt(process.versions.node.split('.')[0], 10);
  const nodeOk = nodeMajor >= 18;

  const ff = spawnSync('ffmpeg', ['-version'], { encoding: 'utf8' });
  const ffOk = ff.status === 0;
  const ffVersion = ffOk ? (ff.stdout || '').split('\n')[0].trim() : null;

  const fp = spawnSync('ffprobe', ['-version'], { encoding: 'utf8' });
  const fpOk = fp.status === 0;

  let pwOk = false;
  let pwVersion = null;
  try {
    const pkgPath = require.resolve('playwright-core/package.json', { paths: [ROOT] });
    pwVersion = JSON.parse(fs.readFileSync(pkgPath, 'utf8')).version;
    pwOk = true;
  } catch (_) {}

  const browser = findBrowserExecutable();
  const cjk = checkCjkFonts();

  return {
    platform: `${process.platform}-${process.arch}`,
    engine: 'xkong-motion',
    note: '100% local offline engine. Zero Python, zero Remotion required. Pure Node.js + Chromium/Chrome + FFmpeg.',
    checks: {
      node: { ok: nodeOk, version: `v${process.versions.node}`, required: '>=18.0.0', hint: hints.node },
      ffmpeg: { ok: ffOk, version: ffVersion, hint: hints.ffmpeg },
      ffprobe: { ok: fpOk, optional: true, hint: 'Bundled with ffmpeg (used by scripts/verify.js)' },
      playwrightCore: { ok: pwOk, version: pwVersion, hint: hints.deps },
      browser: { ok: Boolean(browser), name: browser ? path.basename(browser) : null, resolved: Boolean(browser), hint: hints.browser },
      cjkFonts: { ok: cjk.ok, optional: true, detail: cjk.detail, hint: cjk.hint },
    },
    ready: Boolean(nodeOk && ffOk && pwOk && browser),
  };
}

function main() {
  const argv = process.argv.slice(2);
  const jsonMode = argv.includes('--json');
  const checkOnly = argv.includes('--check') || jsonMode;

  const report = collectReport();
  const browserPath = findBrowserExecutable();

  if (jsonMode) {
    console.log(JSON.stringify(report, null, 2));
    process.exit(report.ready ? 0 : 1);
  }

  console.log('\nxkong-motion Environment Check');
  console.log('------------------------------');
  console.log('说明：100% 本地离线引擎（HTML5 Canvas / WebGL2 + Node.js），无需 Python，也无需 Remotion。\n');

  let hasFatal = false;

  if (report.checks.node.ok) ok(`Node.js ${report.checks.node.version}`);
  else {
    fail(`Node.js ${report.checks.node.version} 版本过低，需要 >= 18.0.0`);
    console.log(`  安装指引：${report.checks.node.hint}`);
    hasFatal = true;
  }

  if (report.checks.ffmpeg.ok) ok(`FFmpeg 已就绪 (${report.checks.ffmpeg.version})`);
  else {
    fail('未在 PATH 中找到 ffmpeg');
    console.log(`  安装指引：${report.checks.ffmpeg.hint}`);
    hasFatal = true;
  }

  if (report.checks.ffprobe.ok) ok('ffprobe 已就绪（支持 verify.js 硬门禁质检）');
  else warn('未检测到 ffprobe（可选；verify.js 质检脚本需要它，通常随 FFmpeg 一同安装）');

  if (report.checks.playwrightCore.ok) ok(`playwright-core v${report.checks.playwrightCore.version} 已安装`);
  else {
    fail('缺少依赖 playwright-core');
    console.log(`  安装指引：${report.checks.playwrightCore.hint}`);
    hasFatal = true;
  }

  if (browserPath) {
    ok(`浏览器内核已就绪：${browserPath}`);
  } else if (checkOnly) {
    fail('未检测到系统 Chrome / Edge / Chromium 或 Playwright Chromium');
    console.log(`  安装指引：${report.checks.browser.hint}`);
    hasFatal = true;
  } else if (report.checks.playwrightCore.ok) {
    warn('未检测到系统 Chrome / Edge / Chromium，正在自动安装 Playwright Chromium...');
    const inst = spawnSync('npx', ['playwright-core', 'install', 'chromium'], {
      cwd: ROOT,
      stdio: 'inherit',
      shell: process.platform === 'win32',
    });
    const afterBrowser = inst.status === 0 ? findBrowserExecutable() : null;
    if (afterBrowser) ok(`Playwright Chromium 安装成功：${afterBrowser}`);
    else {
      fail('Playwright Chromium 自动安装失败，请手动安装 Google Chrome 或运行 npx playwright-core install chromium');
      hasFatal = true;
    }
  } else {
    warn('请先运行 npm install，再运行 npm run setup 自动检测/安装浏览器。');
    hasFatal = true;
  }

  if (report.checks.cjkFonts.ok) ok(`中文字体已就绪：${report.checks.cjkFonts.detail}`);
  else {
    warn(`未检测到系统中文字体：${report.checks.cjkFonts.detail}`);
    if (report.checks.cjkFonts.hint) console.log(`  推荐安装：${report.checks.cjkFonts.hint}`);
  }

  if (hasFatal) {
    console.error('\n✖ 环境检测未通过，请补齐上方缺失项后重新运行 node "$XM/make.js" doctor。\n');
    process.exit(1);
  }

  console.log('\n✔ 全部核心环境已就绪！推荐下一步：');
  console.log('  node make.js list                 # 查看全部 30 种风格代号 (01–30)');
  console.log('  node make.js board 02,05,16       # 生成 3 方向视觉盲选对比板');
  console.log('  node make.js info 02              # 查看 02 号风格可定制参数');
  console.log('  node make.js still 02 4.5         # 1 秒渲染单帧预览图\n');
}

if (require.main === module) {
  main();
}

module.exports = { findBrowserExecutable, collectReport };
