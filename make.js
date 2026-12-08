#!/usr/bin/env node
'use strict';

/* xkong-motion Unified CLI
 * Safe to invoke from ANY working directory: node "$XM/make.js" <cmd> ...
 * Relative --out paths always resolve against the caller's current working directory (process.cwd()).
 *
 * Commands:
 *   doctor                                           Check Node.js / FFmpeg / Chromium / CJK fonts
 *   list [--theme dark|light] [--dur 6|10] [--search q]  List & filter all curated styles
 *   info <id|slug>                                   Show customizable Cine.cfg keys & defaults
 *   preflight <id|slug> --set k="v"                  Validate copy lengths before rendering
 *   board <id1,id2,id3> [--out board.jpg]            Generate 3-direction visual blind-pick board
 *   still <id> <sec> [--set k="v"] [--out file.jpg]  Render a single preview frame (~1s)
 *   style <id...> [--draft] [--aspect 16:9|9:16|9:16-crop] [--wm logo.png] [--no-cache] [--verify]
 *   reel [all|ids] [name] [--config reel.json] [--aspect ...] [--wm logo.png] [--avatar a.png] [--outro-logo l.png] [--top-logo t.png]
 *   verify <file.mp4> [--sheet qa.jpg]               Run hard quality gate (codec/luma/silence/LUFS)
 *   prefs <show|set|log|reject|reset>                Manage local-only ~/.xkong-motion/prefs.json
 *   clean                                            Remove temporary frames/ render caches
 *   cover                                            Regenerate README hero cover (docs/cover.jpg)
 *   brand "MY STUDIO"                                Batch-update default corner brand in local copy
 *   validate                                         Run repository integrity & determinism checks
 */

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const { synthesizePlan } = require('./audio/synth');

const ROOT = __dirname;
const CALLER_CWD = process.cwd();
const IN_ENGINE_DIR = path.resolve(CALLER_CWD) === path.resolve(ROOT);
const STYLES_DIR = path.join(ROOT, 'styles');
const CATALOG = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs', 'catalog.json'), 'utf8'));

function defaultOutDir() {
  return IN_ENGINE_DIR ? path.join(ROOT, 'out') : path.join(CALLER_CWD, 'output');
}

function resolveUserPath(p) {
  return path.isAbsolute(p) ? p : path.resolve(CALLER_CWD, p);
}

function displayPath(absPath) {
  const rel = path.relative(CALLER_CWD, absPath);
  return rel && !rel.startsWith('..') && !path.isAbsolute(rel) ? rel : absPath;
}

function parseCLI(argv) {
  const flags = {
    draft: false,
    force: false,
    swgpu: false,
    nolabel: false,
    noCache: false,
    verify: false,
    mb: null,
    out: null,
    cacheDir: null,
    theme: null,
    dur: null,
    search: null,
    sheet: null,
    aspect: '16:9',
    wm: null,
    config: null,
    avatar: null,
    outroLogo: null,
    topLogo: null,
    set: {},
  };
  const pos = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--draft') flags.draft = true;
    else if (a === '--force') flags.force = true;
    else if (a === '--swgpu') flags.swgpu = true;
    else if (a === '--nolabel') flags.nolabel = true;
    else if (a === '--no-cache') flags.noCache = true;
    else if (a === '--verify') flags.verify = true;
    else if (a === '--mb') flags.mb = parseInt(argv[++i], 10);
    else if (a === '--out') flags.out = argv[++i];
    else if (a === '--cache-dir') flags.cacheDir = argv[++i];
    else if (a === '--theme') flags.theme = (argv[++i] || '').toLowerCase();
    else if (a === '--dur') flags.dur = parseFloat(argv[++i]);
    else if (a === '--search') flags.search = (argv[++i] || '').toLowerCase();
    else if (a === '--sheet') flags.sheet = argv[++i];
    else if (a === '--aspect') flags.aspect = (argv[++i] || '16:9').toLowerCase();
    else if (a === '--wm') flags.wm = argv[++i];
    else if (a === '--config') flags.config = argv[++i];
    else if (a === '--avatar') flags.avatar = argv[++i];
    else if (a === '--outro-logo') flags.outroLogo = argv[++i];
    else if (a === '--top-logo') flags.topLogo = argv[++i];
    else if (a === '--set') {
      while (i + 1 < argv.length && !argv[i + 1].startsWith('--') && argv[i + 1].includes('=')) {
        const kv = argv[++i];
        const eq = kv.indexOf('=');
        flags.set[kv.slice(0, eq)] = kv.slice(eq + 1);
      }
    } else if (a.startsWith('--set=')) {
      const kv = a.slice(6);
      const eq = kv.indexOf('=');
      if (eq > 0) flags.set[kv.slice(0, eq)] = kv.slice(eq + 1);
    } else {
      pos.push(a);
    }
  }
  return { cmd: pos[0] || 'list', args: pos.slice(1), flags };
}

function encodeCfg(obj) {
  if (!obj || Object.keys(obj).length === 0) return null;
  return Buffer.from(JSON.stringify(obj), 'utf8')
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

function ensureFFmpeg() {
  const r = spawnSync('ffmpeg', ['-version'], { encoding: 'utf8' });
  if (r.status !== 0) {
    console.error('✖ 未在 PATH 中检测到 ffmpeg。请先运行 `node make.js doctor` 查看对应系统的安装命令。');
    process.exit(1);
  }
}

function validateAspect(aspect) {
  const a = String(aspect || '16:9').toLowerCase();
  if (!['16:9', '9:16', '9:16-crop'].includes(a)) {
    console.error(`✖ 不支持的 --aspect 参数：${aspect}（可选：16:9 | 9:16 | 9:16-crop）`);
    process.exit(1);
  }
  return a;
}

function resolveUserImage(rawPath, flagName) {
  if (!rawPath) return null;
  const abs = resolveUserPath(rawPath);
  const authorDir = path.resolve(ROOT, 'docs', 'author') + path.sep;
  if (abs.startsWith(authorDir)) {
    console.error(`✖ ${flagName} 禁止引用 docs/author/（该目录仅供 README 作者区展示），请传入你自己的图片路径。`);
    process.exit(1);
  }
  if (!fs.existsSync(abs)) {
    console.error(`✖ ${flagName} 指定的图片不存在：${abs}`);
    process.exit(1);
  }
  return abs;
}

function buildMuxArgs({ framesPattern, fps, wavPath, outMp4, draft, aspect, wmPath }) {
  const mode = validateAspect(aspect);
  const args = ['-y', '-v', 'error', '-framerate', String(fps), '-i', framesPattern, '-i', wavPath];
  if (wmPath) args.push('-i', wmPath);

  if (mode === '16:9' && !wmPath) {
    args.push('-vf', 'scale=1920:1080:in_range=jpeg:out_range=tv:flags=lanczos,format=yuv420p');
  } else {
    const parts = [];
    if (mode === '16:9') {
      parts.push('[0:v]scale=1920:1080:in_range=jpeg:out_range=tv:flags=lanczos[base]');
    } else if (mode === '9:16') {
      parts.push('[0:v]scale=1920:1080:in_range=jpeg:out_range=tv:flags=lanczos,split=2[bg0][fg0]');
      parts.push('[bg0]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,boxblur=28:2,eq=brightness=-0.12[bg]');
      parts.push('[fg0]scale=1080:-2:flags=lanczos[fg]');
      parts.push('[bg][fg]overlay=(W-w)/2:(H-h)/2[base]');
    } else {
      parts.push('[0:v]scale=1920:1080:in_range=jpeg:out_range=tv:flags=lanczos,scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920[base]');
    }
    if (wmPath) {
      const mx = mode === '16:9' ? 64 : 36;
      const my = mode === '16:9' ? 44 : 56;
      const wh = mode === '16:9' ? 34 : 30;
      parts.push(`[2:v]scale=-1:${wh},format=rgba,colorchannelmixer=aa=0.88[wm]`);
      parts.push(`[base][wm]overlay=W-w-${mx}:${my}:format=auto,format=yuv420p[vout]`);
    } else {
      parts.push('[base]format=yuv420p[vout]');
    }
    args.push('-filter_complex', parts.join(';'), '-map', '[vout]', '-map', '1:a');
  }

  args.push(
    '-af', 'loudnorm=I=-15:TP=-1.5:LRA=11',
    '-c:v', 'libx264',
    '-preset', draft ? 'veryfast' : 'medium',
    '-crf', draft ? '21' : '16',
    '-color_range', 'tv',
    '-pix_fmt', 'yuv420p',
    '-tag:v', 'avc1',
    '-ar', '48000',
    '-ac', '2',
    '-c:a', 'aac',
    '-b:a', '192k',
    '-shortest',
    '-movflags', '+faststart',
    outMp4
  );
  return args;
}

function listReadyDirs() {
  if (!fs.existsSync(STYLES_DIR)) return [];
  return fs
    .readdirSync(STYLES_DIR)
    .filter((d) => /^\d\d-/.test(d) && fs.existsSync(path.join(STYLES_DIR, d, 'index.html')))
    .sort();
}

function resolveStyle(idSpec) {
  const clean = String(idSpec).trim();
  const padded = /^\d+$/.test(clean) ? clean.padStart(2, '0') : clean;
  const dirs = listReadyDirs();
  const dir =
    dirs.find((d) => d.startsWith(padded + '-')) ||
    dirs.find((d) => d === clean || d.slice(3) === clean.toLowerCase());
  if (!dir) return null;
  const id = dir.slice(0, 2);
  const metaPath = path.join(STYLES_DIR, dir, 'meta.json');
  const meta = fs.existsSync(metaPath)
    ? JSON.parse(fs.readFileSync(metaPath, 'utf8'))
    : { id, slug: dir.slice(3), duration: 10, fps: 30, mb: 4, shutter: 0.5, audioProfile: 'bento' };
  return { id, dir, html: path.join('styles', dir, 'index.html'), meta };
}

function resolveIds(specs) {
  const readyIds = listReadyDirs().map((d) => d.slice(0, 2));
  if (!specs.length || specs[0] === 'all') return readyIds;
  const out = [];
  for (const raw of specs) {
    for (const part of raw.split(',')) {
      const clean = part.trim();
      if (!clean) continue;
      const st = resolveStyle(clean);
      if (!st) {
        console.error(`✖ 未找到风格代号：${clean}（可用代号：01–${String(readyIds.length).padStart(2, '0')}，运行 list 查看）`);
        process.exit(1);
      }
      out.push(st.id);
    }
  }
  return out;
}

function extractCfgObject(htmlRelPath) {
  const src = fs.readFileSync(path.join(ROOT, htmlRelPath), 'utf8');
  const m = src.match(/Cine\.cfg\s*\(\s*(\{[\s\S]*?\})\s*\)/);
  if (!m) return {};
  const entries = {};
  const re = /([a-zA-Z0-9_]+)\s*:\s*(?:'((?:\\'|[^'])*)'|"((?:\\"|[^"])*)")/g;
  let kv;
  while ((kv = re.exec(m[1])) !== null) {
    entries[kv[1]] = kv[2] !== undefined ? kv[2].replace(/\\'/g, "'") : kv[3].replace(/\\"/g, '"');
  }
  return entries;
}

function runNode(scriptRel, args, cwd = CALLER_CWD) {
  const r = spawnSync(process.execPath, [path.join(ROOT, scriptRel), ...args], {
    cwd,
    stdio: 'inherit',
    shell: false,
  });
  if (r.status !== 0) process.exit(r.status || 1);
}

function runFFmpeg(args) {
  const r = spawnSync('ffmpeg', args, { cwd: CALLER_CWD, stdio: 'inherit', shell: false });
  if (r.status !== 0) {
    console.error(`✖ ffmpeg failed with exit code ${r.status}`);
    process.exit(r.status || 1);
  }
}

function readCues(framesDir) {
  const p = path.join(framesDir, 'cues.json');
  return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : [];
}

function framesBaseDir(flags) {
  return flags.cacheDir ? resolveUserPath(flags.cacheDir) : path.join(ROOT, 'frames');
}

function cmdList(flags) {
  let items = CATALOG.slice();
  if (flags.theme === 'dark' || flags.theme === 'light') {
    items = items.filter((c) => c.theme === flags.theme);
  }
  if (flags.dur && !Number.isNaN(flags.dur)) {
    items = items.filter((c) => Number(c.duration) === flags.dur);
  }
  if (flags.search) {
    const q = flags.search;
    items = items.filter((c) =>
      `${c.id} ${c.slug} ${c.name} ${c.nameEn} ${c.category} ${c.tech} ${c.description}`.toLowerCase().includes(q)
    );
  }

  console.log(`\nxkong-motion · 精选纯代码动态视频风格目录（显示 ${items.length}/${CATALOG.length} 种）\n`);
  for (const item of items) {
    const dur = `${item.duration || 10}s`;
    const theme = item.theme === 'dark' ? '深底' : '浅底';
    console.log(`  [${item.id}] ${item.name} (${item.slug}) · ${dur} · ${theme}  |  ${item.category}`);
  }
  console.log('\n常用命令:');
  console.log('  node make.js doctor                                  # 环境自检');
  console.log('  node make.js list --theme dark --dur 6               # 按底色/时长/关键词筛选');
  console.log('  node make.js board 02,05,16                          # 生成 3 方向视觉盲选对比板');
  console.log('  node make.js info 02                                 # 查看代号 02 全部可调参数');
  console.log('  node make.js preflight 02 --set title="你的标题"      # 渲染前字数防溢出预检');
  console.log('  node make.js still 02 4.5 --set title="你的标题"      # 1 秒静帧抽检');
  console.log('  node make.js style 02 --draft                        # 540p 草稿成片');
  console.log('  node make.js style 02 --verify --no-cache            # 横屏 16:9 1080p 成片 + 红绿灯质检 + 清缓存');
  console.log('  node make.js style 02 --aspect 9:16 --verify         # 竖屏 9:16 (1080×1920 毛玻璃不裁切)');
  console.log('  node make.js style 02 --wm ./my-logo.png             # 叠加用户自己的右上角透明 Logo');
  console.log('  node make.js reel all my-reel --config reel.json     # 一键合成自定义 30 风格展示合集');
  console.log('  node make.js clean                                   # 清理临时 frames/ 缓存\n');
}

function cmdInfo(args) {
  if (!args[0]) {
    console.error('用法：node make.js info <代号或slug>   例如：node make.js info 02');
    process.exit(1);
  }
  const st = resolveStyle(args[0]);
  if (!st) {
    console.error(`✖ 未找到风格：${args[0]}`);
    process.exit(1);
  }
  const cat = CATALOG.find((c) => c.id === st.id) || {};
  const cfg = extractCfgObject(st.html);

  console.log(`\n[${st.id}] ${cat.name || st.meta.slug}  (${cat.nameEn || ''})`);
  console.log('------------------------------------------------------------');
  console.log(`目录      : ${st.dir}`);
  console.log(`适用赛道  : ${cat.category || '-'}`);
  console.log(`背景亮度  : ${cat.theme === 'dark' ? '深底 (dark)' : '浅底 (light)'}`);
  console.log(`渲染特性  : ${cat.tech || '-'}`);
  console.log(`视觉说明  : ${cat.description || '-'}`);
  console.log(`默认规格  : 1920×1080 · ${st.meta.fps || 30}fps · ${st.meta.duration || 10}s · mb=${st.meta.mb || 4} · 音效=${st.meta.audioProfile || st.id}`);
  console.log(`主题色板  : ${(cat.palette || []).join('  ')}`);
  console.log('\n可定制参数（通过 --set key="value" 动态覆盖；brand 默认为空即零水印）：');
  const keys = Object.keys(cfg);
  if (!keys.length) {
    console.log('  (无字符串默认参数，可直接编辑 index.html)');
  } else {
    for (const k of keys) {
      console.log(`  --set ${k.padEnd(15, ' ')}= "${cfg[k]}"`);
    }
  }
  const mid = ((st.meta.duration || 10) * 0.78).toFixed(1);
  console.log('\n示例命令：');
  console.log(`  node make.js preflight ${st.id} --set title="你的主标题" sub="你的副标题"`);
  console.log(`  node make.js still ${st.id} ${mid} --set title="你的主标题" sub="你的副标题"`);
  console.log(`  node make.js style ${st.id} --verify --set title="你的主标题" sub="你的副标题"\n`);
}

function cmdStill(args, flags) {
  const id = resolveIds(args[0] ? [args[0]] : ['01'])[0];
  const sec = args[1] !== undefined ? parseFloat(args[1]) : 5.0;
  const st = resolveStyle(id);
  const rs = flags.draft ? '0.5' : '1';
  const cfg = encodeCfg(flags.set);
  const outAbs = flags.out
    ? resolveUserPath(flags.out)
    : path.join(defaultOutDir(), `still_${id}_${sec.toFixed(1)}s${flags.draft ? '_draft' : ''}.jpg`);
  const rArgs = [st.html, '--still', String(sec), '--rs', rs, '--out', outAbs];
  if (cfg) rArgs.push('--cfg', cfg);
  if (flags.nolabel) rArgs.push('--nolabel');
  if (flags.swgpu) rArgs.push('--swgpu');
  runNode('render.js', rArgs);
}

function renderStyleFrames(id, flags, extraCfg = null) {
  const st = resolveStyle(id);
  const mergedSet = Object.assign({}, flags.set, extraCfg || {});
  const cfgStr = encodeCfg(mergedSet);
  const rs = flags.draft ? '0.5' : '1';
  const mb = flags.draft ? 1 : (flags.mb || st.meta.mb || 4);
  const shutter = st.meta.shutter ?? 0.5;
  const cfgHash = cfgStr ? '_' + crypto.createHash('md5').update(cfgStr).digest('hex').slice(0, 6) : '';
  const framesDir = path.join(framesBaseDir(flags), `${id}${flags.draft ? '_draft' : ''}${cfgHash}`);

  const rArgs = [
    st.html,
    '--frames',
    framesDir,
    '--rs',
    rs,
    '--mb',
    String(mb),
    '--shutter',
    String(shutter),
  ];
  if (cfgStr) rArgs.push('--cfg', cfgStr);
  if (flags.nolabel) rArgs.push('--nolabel');
  if (flags.swgpu) rArgs.push('--swgpu');
  if (flags.force || cfgStr) rArgs.push('--force');

  const expected = Math.round((st.meta.duration || 10) * (st.meta.fps || 30));
  const existingCount = fs.existsSync(framesDir)
    ? fs.readdirSync(framesDir).filter((f) => /^f\d{5}\.jpg$/.test(f)).length
    : 0;

  if (!flags.force && !cfgStr && existingCount >= expected) {
    console.log(`▶ ${st.dir} 已有完整 ${existingCount} 帧缓存，跳过逐帧截图（加 --force 重渲）`);
  } else {
    console.log(`\n▶ 渲染 ${st.dir} (${flags.draft ? 'Draft 540p' : 'Full 1080p'}, mb=${mb})`);
    runNode('render.js', rArgs);
  }
  return { st, framesDir };
}

function cmdStyle(args, flags) {
  ensureFFmpeg();
  const aspect = validateAspect(flags.aspect);
  const wmPath = resolveUserImage(flags.wm, '--wm');
  const picked = resolveIds(args);
  const baseOut = defaultOutDir();
  fs.mkdirSync(baseOut, { recursive: true });

  for (const id of picked) {
    const { st, framesDir } = renderStyleFrames(id, flags);
    const cues = readCues(framesDir);
    const aspectSuffix = aspect === '16:9' ? '' : aspect === '9:16' ? '-9x16' : '-9x16-crop';
    const outMp4 =
      flags.out && picked.length === 1
        ? resolveUserPath(flags.out)
        : path.join(baseOut, `${id}-${st.meta.slug}${aspectSuffix}${flags.draft ? '-draft' : ''}.mp4`);
    fs.mkdirSync(path.dirname(outMp4), { recursive: true });
    const wavPath = `${outMp4}.tmp.wav`;

    synthesizePlan(
      {
        duration: st.meta.duration || 10,
        sections: [{ profile: st.meta.audioProfile || id, start: 0, dur: st.meta.duration || 10, cues }],
      },
      wavPath
    );

    runFFmpeg(
      buildMuxArgs({
        framesPattern: path.join(framesDir, 'f%05d.jpg'),
        fps: st.meta.fps || 30,
        wavPath,
        outMp4,
        draft: flags.draft,
        aspect,
        wmPath,
      })
    );
    fs.rmSync(wavPath, { force: true });
    if (flags.noCache) {
      fs.rmSync(framesDir, { recursive: true, force: true });
    }
    console.log(`✔ 成片已导出：${displayPath(outMp4)} (${aspect}${wmPath ? ' + 自定义水印' : ''})`);

    if (flags.verify) {
      const sheetPath = flags.sheet ? resolveUserPath(flags.sheet) : `${outMp4.replace(/\.mp4$/i, '')}_qa.jpg`;
      runNode(path.join('scripts', 'verify.js'), [outMp4, '--sheet', sheetPath]);
    }
  }
}

function cmdReel(args, flags) {
  ensureFFmpeg();
  let fileCfg = {};
  if (flags.config) {
    const cfgAbs = resolveUserPath(flags.config);
    if (!fs.existsSync(cfgAbs)) {
      console.error(`✖ 未找到合集配置文件：${cfgAbs}`);
      process.exit(1);
    }
    fileCfg = JSON.parse(fs.readFileSync(cfgAbs, 'utf8'));
  }

  const aspect = validateAspect(flags.aspect !== '16:9' ? flags.aspect : (fileCfg.aspect || '16:9'));
  const wmPath = resolveUserImage(flags.wm || fileCfg.wm, '--wm');
  const avatarAbs = resolveUserImage(flags.avatar || fileCfg.avatar, '--avatar');
  const outroLogoAbs = resolveUserImage(flags.outroLogo || fileCfg.outroLogo, '--outro-logo');
  const topLogoAbs = resolveUserImage(flags.topLogo || fileCfg.topLogo, '--top-logo');

  const idArg = args[0] ? [args[0]] : fileCfg.ids ? [Array.isArray(fileCfg.ids) ? fileCfg.ids.join(',') : String(fileCfg.ids)] : ['all'];
  const outName = args[1] || fileCfg.name || 'reel';
  const picked = resolveIds(idArg);
  const baseOut = defaultOutDir();
  const aspectSuffix = aspect === '16:9' ? '' : aspect === '9:16' ? '-9x16' : '-9x16-crop';
  const outReel = flags.out ? resolveUserPath(flags.out) : path.join(baseOut, `${outName}${aspectSuffix}.mp4`);
  fs.mkdirSync(path.dirname(outReel), { recursive: true });
  const tmpDir = path.join(path.dirname(outReel), `_reel_tmp_${Date.now()}`);
  fs.mkdirSync(tmpDir, { recursive: true });

  // Stage any user-provided external avatar/logo images temporarily under ROOT/frames/_reel_assets_* (auto-deleted)
  const stagedAssetDirName = `_reel_assets_${Date.now()}`;
  const stagedAssetDir = path.join(ROOT, 'frames', stagedAssetDirName);
  const stagedReelOverrides = {};
  function stageAsset(absPath, key) {
    if (!absPath) return;
    fs.mkdirSync(stagedAssetDir, { recursive: true });
    const ext = path.extname(absPath) || '.png';
    const fname = `${key}${ext}`;
    fs.copyFileSync(absPath, path.join(stagedAssetDir, fname));
    stagedReelOverrides[key] = `../frames/${stagedAssetDirName}/${fname}`;
  }

  const perStyleMap = {};
  if (fileCfg.styles && typeof fileCfg.styles === 'object') {
    for (const [k, v] of Object.entries(fileCfg.styles)) {
      const st = resolveStyle(k);
      if (st && v && typeof v === 'object') perStyleMap[st.id] = v;
    }
  }

  const T_INTRO = 4.0;
  const T_BLOCK = 5.5;
  const T_OUTRO = 5.6;
  const totalDur = T_INTRO + picked.length * T_BLOCK + T_OUTRO;
  const CLIP_STARTS_BY_SLUG = {
    'candy-3d': 1.1,
    'ink-scroll': 3.5,
    'liquid-chrome': 3.0,
    'collage-desk': 3.4,
    'neural-lidar': 3.0,
    'clay-theater': 2.8,
    'swiss-kinetic': 2.2,
    'globe-network': 1.4,
    'isometric-city': 0.9,
    'editorial-data': 1.2,
    'fourier-chalkboard': 1.4,
  };

  const audioSections = [];
  const globalCues = [];
  const duckWindows = [];
  const renderedStyleDirs = [];
  const frameDirsMap = {};

  try {
    stageAsset(avatarAbs, 'avatar');
    stageAsset(outroLogoAbs, 'outroLogo');
    stageAsset(topLogoAbs, 'topLogo');

    // Note: comp/reel.html fetches frames from ../frames/<dirName>/fNNNNN.jpg relative to ROOT
    const styleFlags = Object.assign({}, flags, { set: {}, cacheDir: null });
    const styleInfos = [];
    for (let i = 0; i < picked.length; i++) {
      const id = picked[i];
      const extraCfg = perStyleMap[id] || null;
      const { st, framesDir } = renderStyleFrames(id, styleFlags, extraCfg);
      renderedStyleDirs.push(framesDir);
      frameDirsMap[id] = path.basename(framesDir);
      const clipStart = CLIP_STARTS_BY_SLUG[st.meta.slug] ?? 0.0;
      const cues = readCues(framesDir)
        .map((c) => Object.assign({}, c, { t: +(Number(c.t || 0) - clipStart).toFixed(3) }))
        .filter((c) => c.t >= 0.02 && c.t < T_BLOCK - 1.15);
      styleInfos.push({ id, st, framesDir, cues });
    }

    const mergedReelCfg = Object.assign(
      { ids: picked.join(','), frameDirs: frameDirsMap },
      fileCfg.reel || {},
      stagedReelOverrides,
      flags.set
    );
    const hasCustomReelOpts =
      Object.keys(flags.set).length > 0 ||
      Boolean(fileCfg.reel) ||
      Object.keys(perStyleMap).length > 0 ||
      Object.keys(stagedReelOverrides).length > 0;
    const reelCfg = encodeCfg(mergedReelCfg);
    const mb = flags.draft ? 1 : (flags.mb || 2);
    const rs = flags.draft ? '0.5' : '1';
    const reelFramesDir = path.join(framesBaseDir(flags), `_reel_${outName}${flags.draft ? '_draft' : ''}`);
    const expectedReelFrames = Math.round(totalDur * 30);
    const existingReelCount = fs.existsSync(reelFramesDir)
      ? fs.readdirSync(reelFramesDir).filter((f) => /^f\d{5}\.jpg$/.test(f)).length
      : 0;
    const rArgs = [
      path.join('comp', 'reel.html'),
      '--frames', reelFramesDir,
      '--rs', rs,
      '--mb', String(mb),
      '--shutter', '0.45',
      '--cfg', reelCfg,
    ];
    if (flags.force || hasCustomReelOpts) rArgs.push('--force');
    if (flags.swgpu) rArgs.push('--swgpu');
    if (!flags.force && !hasCustomReelOpts && existingReelCount >= expectedReelFrames) {
      console.log(`\n▶ 复用完整 ${existingReelCount} 帧合集缓存（加 --force 全量重渲）`);
    } else {
      const customCount = Object.keys(perStyleMap).length;
      console.log(`\n▶ 合成动效展示合集 (${picked.length} 种风格${customCount ? `，含 ${customCount} 条自定义文案` : ''}, ${totalDur.toFixed(1)}s, mb=${mb})`);
      runNode('render.js', rArgs);
    }

    audioSections.push({
      profile: 'reel_intro',
      start: 0,
      dur: T_INTRO,
      cues: [
        { t: 0.05, sfx: 'riser_short', gain: 0.78, pan: 0 },
        { t: 0.25, sfx: picked.length >= 15 ? 'intro_ticks_15' : picked.length >= 10 ? 'intro_ticks_10' : 'intro_ticks', gain: 0.68, pan: 0 },
        { t: 1.75, sfx: 'impact_boom', gain: 0.90, pan: 0 },
        { t: 3.00, sfx: 'whoosh_up', gain: 0.68, pan: 0 },
        { t: 3.35, sfx: 'ball_pop', gain: 0.78, pan: -0.15 },
        { t: 3.62, sfx: 'sparkle_hi', gain: 0.55, pan: -0.30 },
      ],
    });
    const introDotStag = picked.length > 20 ? +(0.52 / Math.max(1, picked.length - 1)).toFixed(4) : picked.length > 11 ? 0.03 : 0.04;
    for (let i = 0; i < picked.length; i++) {
      const pan = picked.length > 1 ? (i / (picked.length - 1) - 0.5) * 0.45 : 0;
      globalCues.push({ t: 2.50 + i * introDotStag, sfx: 'ui_tick', gain: 0.26, pan });
    }

    for (let k = 0; k < styleInfos.length; k++) {
      const { id, st, cues } = styleInfos[k];
      audioSections.push({ profile: st.meta.audioProfile || id, start: T_INTRO + k * T_BLOCK, dur: T_BLOCK, cues });
    }

    for (let k = 0; k <= styleInfos.length; k++) {
      const B = T_INTRO + k * T_BLOCK;
      const isLastToCenter = k === styleInfos.length;
      const panDest = isLastToCenter ? 0 : (k % 2 === 0 ? -0.42 : 0.42);
      globalCues.push({ t: B, sfx: 'land_thump', gain: 0.85, pan: panDest });
      globalCues.push({ t: B + 0.02, sfx: 'expand_air', gain: 0.68, pan: panDest });
      if (k > 0) {
        const panSrc = (k - 1) % 2 === 0 ? -0.42 : 0.42;
        const panH1 = panSrc + (panDest - panSrc) * 0.35;
        const panH2 = panSrc + (panDest - panSrc) * 0.68;
        globalCues.push({ t: B - 1.28, sfx: 'suck', gain: 0.78, pan: panSrc });
        globalCues.push({ t: B - 0.73, sfx: 'boing_c5', gain: 0.80, pan: panH1 });
        globalCues.push({ t: B - 0.48, sfx: 'boing_g5', gain: 0.82, pan: panH2 });
        globalCues.push({ t: B - 0.48, sfx: 'sparkle_hi', gain: 0.48, pan: panH2 });
        duckWindows.push({ t0: B - 1.32, t1: B + 0.25, gain: 0.72 });
      }
    }

    const tOutro = T_INTRO + picked.length * T_BLOCK;
    audioSections.push({
      profile: 'reel_outro',
      start: tOutro,
      dur: T_OUTRO,
      cues: [
        { t: 0.10, sfx: 'sparkle_hi', gain: 0.60, pan: 0 },
        { t: 0.34, sfx: 'impact_boom', gain: 0.42, pan: 0 },
      ],
    });
    const outroTickStag = picked.length > 22 ? +(0.82 / Math.max(1, picked.length - 1)).toFixed(4) : picked.length > 11 ? 0.035 : 0.05;
    const outroHopBase = picked.length > 22 ? 1.50 : picked.length > 11 ? 1.45 : 1.55;
    const outroHopStag = picked.length > 22 ? +(1.35 / Math.max(1, picked.length - 1)).toFixed(4) : picked.length > 11 ? 0.06 : 0.08;
    for (let i = 0; i < picked.length; i++) {
      const pan = picked.length > 1 ? (i / (picked.length - 1) - 0.5) * 0.6 : 0;
      globalCues.push({ t: tOutro + 0.10 + i * outroTickStag, sfx: 'ui_tick', gain: 0.28, pan });
      globalCues.push({ t: tOutro + outroHopBase + i * outroHopStag, sfx: 'ball_pop', gain: 0.36, pan });
    }

    const reelWav = path.join(tmpDir, 'reel.wav');
    synthesizePlan(
      { duration: totalDur, balanceSections: true, targetRms: 0.115, sections: audioSections, duckWindows, globalCues },
      reelWav
    );

    runFFmpeg(
      buildMuxArgs({
        framesPattern: path.join(reelFramesDir, 'f%05d.jpg'),
        fps: 30,
        wavPath: reelWav,
        outMp4: outReel,
        draft: flags.draft,
        aspect,
        wmPath,
      })
    );
    if (flags.noCache) {
      fs.rmSync(reelFramesDir, { recursive: true, force: true });
      for (const sd of renderedStyleDirs) fs.rmSync(sd, { recursive: true, force: true });
    }
    console.log(`✔ 动效合集已导出：${displayPath(outReel)} (${totalDur.toFixed(1)}s, ${aspect}${wmPath ? ' + 自定义水印' : ''})`);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
    fs.rmSync(stagedAssetDir, { recursive: true, force: true });
  }

  if (flags.verify) {
    const sheetPath = flags.sheet ? resolveUserPath(flags.sheet) : `${outReel.replace(/\.mp4$/i, '')}_qa.jpg`;
    runNode(path.join('scripts', 'verify.js'), [outReel, '--sheet', sheetPath]);
  }
}

function dirSizeBytes(dir) {
  if (!fs.existsSync(dir)) return 0;
  let total = 0;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) total += dirSizeBytes(p);
    else if (entry.isFile()) total += fs.statSync(p).size;
  }
  return total;
}

function cmdClean(flags) {
  const target = framesBaseDir(flags);
  if (!fs.existsSync(target)) {
    console.log('✔ 无需清理：frames 缓存目录不存在。');
    return;
  }
  const mb = (dirSizeBytes(target) / 1024 / 1024).toFixed(1);
  fs.rmSync(target, { recursive: true, force: true });
  console.log(`✔ 已清理帧缓存：${target}（释放约 ${mb} MB）`);
}

function cmdCover(flags) {
  const outPath = path.join(ROOT, 'docs', 'cover.jpg');
  const coverArgs = [path.join('comp', 'cover.html'), '--still', '0', '--rs', '1', '--out', outPath];
  if (flags.swgpu) coverArgs.push('--swgpu');
  runNode('render.js', coverArgs);
  console.log('✔ README 旗舰总封面已更新：docs/cover.jpg');
}

function cmdBrand(args) {
  const newBrand = args.join(' ').trim();
  for (const dir of listReadyDirs()) {
    const htmlPath = path.join(STYLES_DIR, dir, 'index.html');
    const src = fs.readFileSync(htmlPath, 'utf8');
    const next = src.replace(/brand:\s*'[^']*'/g, `brand: '${newBrand.replace(/'/g, "\\'")}'`);
    if (next !== src) {
      fs.writeFileSync(htmlPath, next, 'utf8');
      console.log(`✔ 已更新 ${dir} 默认署名为：${newBrand || '(空 / 无水印)'}`);
    }
  }
}

function main() {
  const rawRest = process.argv.slice(3);
  const { cmd, args, flags } = parseCLI(process.argv.slice(2));
  if (cmd === 'doctor') runNode(path.join('scripts', 'setup.js'), ['--check', ...rawRest]);
  else if (cmd === 'list') cmdList(flags);
  else if (cmd === 'info') cmdInfo(args);
  else if (cmd === 'preflight') runNode(path.join('scripts', 'preflight.js'), rawRest);
  else if (cmd === 'board') runNode(path.join('scripts', 'board.js'), rawRest);
  else if (cmd === 'verify') runNode(path.join('scripts', 'verify.js'), rawRest);
  else if (cmd === 'prefs') runNode(path.join('scripts', 'prefs.js'), rawRest);
  else if (cmd === 'validate') runNode(path.join('scripts', 'validate-repo.js'), rawRest);
  else if (cmd === 'still') cmdStill(args, flags);
  else if (cmd === 'style') cmdStyle(args, flags);
  else if (cmd === 'reel') cmdReel(args, flags);
  else if (cmd === 'clean') cmdClean(flags);
  else if (cmd === 'cover') cmdCover(flags);
  else if (cmd === 'brand') cmdBrand(args);
  else {
    console.error(`未知命令：${cmd}`);
    cmdList(flags);
    process.exit(1);
  }
}

main();
