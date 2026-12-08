#!/usr/bin/env node
'use strict';

const fs = require('fs');
const http = require('http');
const path = require('path');
const { spawnSync } = require('child_process');
const { chromium } = require('playwright-core');
const { findBrowserExecutable } = require('./scripts/setup');

const ROOT = __dirname;
const CALLER_CWD = process.cwd();
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
};

function startStaticServer(rootDir) {
  const absRoot = path.resolve(rootDir);
  const rootPrefix = absRoot.endsWith(path.sep) ? absRoot : absRoot + path.sep;
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const cleanUrl = (req.url || '/').split('?')[0];
      let decoded;
      try {
        decoded = decodeURIComponent(cleanUrl);
      } catch (_) {
        res.writeHead(400);
        res.end('Bad request');
        return;
      }
      const relPath = decoded.replace(/^\/+/, '');
      const fullPath = path.resolve(absRoot, relPath);
      if (fullPath !== absRoot && !fullPath.startsWith(rootPrefix)) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
      }
      fs.readFile(fullPath, (err, data) => {
        if (err) {
          res.writeHead(404);
          res.end('Not found');
          return;
        }
        const ext = path.extname(fullPath).toLowerCase();
        res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
        res.end(data);
      });
    });
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, port: addr.port });
    });
  });
}

function parseArgs(argv) {
  const opts = {
    html: null,
    still: null,
    out: null,
    frames: null,
    rs: 1,
    mb: null,
    shutter: 0.5,
    cfg: null,
    nolabel: false,
    swgpu: false,
    force: false,
    start: null,
    end: null,
  };
  const rest = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--still') opts.still = parseFloat(argv[++i]);
    else if (a === '--out') opts.out = argv[++i];
    else if (a === '--frames') opts.frames = argv[++i];
    else if (a === '--rs') opts.rs = parseFloat(argv[++i]);
    else if (a === '--mb') opts.mb = parseInt(argv[++i], 10);
    else if (a === '--shutter') opts.shutter = parseFloat(argv[++i]);
    else if (a === '--cfg') opts.cfg = argv[++i];
    else if (a === '--nolabel') opts.nolabel = true;
    else if (a === '--swgpu') opts.swgpu = true;
    else if (a === '--force') opts.force = true;
    else if (a === '--start') opts.start = parseInt(argv[++i], 10);
    else if (a === '--end') opts.end = parseInt(argv[++i], 10);
    else rest.push(a);
  }
  opts.html = rest[0] || null;
  return opts;
}

function gpuArgs(useSwGpu) {
  if (useSwGpu) {
    return ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
  }
  if (process.platform === 'darwin') {
    return ['--use-gl=angle', '--use-angle=metal', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-gpu-rasterization'];
  }
  if (process.platform === 'win32') {
    return ['--use-gl=angle', '--use-angle=d3d11', '--enable-webgl', '--ignore-gpu-blocklist'];
  }
  return ['--enable-webgl', '--ignore-gpu-blocklist'];
}

function isCompleteJpeg(filePath) {
  try {
    const st = fs.statSync(filePath);
    if (st.size < 800) return false;
    const fd = fs.openSync(filePath, 'r');
    const tail = Buffer.alloc(2);
    fs.readSync(fd, tail, 0, 2, st.size - 2);
    fs.closeSync(fd);
    return tail[0] === 0xff && tail[1] === 0xd9;
  } catch (_) {
    return false;
  }
}

function halton(index, base) {
  let f = 1;
  let r = 0;
  let i = index;
  while (i > 0) {
    f /= base;
    r += f * (i % base);
    i = Math.floor(i / base);
  }
  return r;
}

async function openScenePage(url, width, height, useSwGpu) {
  const executablePath = findBrowserExecutable();
  if (!executablePath) {
    throw new Error('No Chrome/Chromium binary found. Run `npm run setup` first.');
  }

  const launchArgs = [
    ...gpuArgs(useSwGpu),
    '--no-sandbox',
    '--disable-dev-shm-usage',
    '--mute-audio',
    '--hide-scrollbars',
  ];

  const browser = await chromium.launch({
    executablePath,
    headless: true,
    args: launchArgs,
  });

  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: 1,
  });

  const page = await context.newPage();
  const consoleErrors = [];

  page.on('pageerror', (err) => consoleErrors.push(err.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });

  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForFunction(() => window.__ready === true || Boolean(window.__error), null, {
    timeout: 30000,
  });

  const pageErr = await page.evaluate(() => window.__error || null);
  if (pageErr) {
    await browser.close();
    throw new Error(`Scene failed to initialize: ${pageErr}\n${consoleErrors.join('\n')}`);
  }

  return { browser, page };
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (!opts.html) {
    console.error('Usage: node render.js <path/to/index.html> [--still sec] [--out file] [--frames dir] [--rs 1] [--mb 4]');
    process.exit(1);
  }

  const absHtml = path.resolve(ROOT, opts.html);
  if (!fs.existsSync(absHtml)) {
    console.error(`Scene file not found: ${absHtml}`);
    process.exit(1);
  }

  const relUrlPath = path.relative(ROOT, absHtml).split(path.sep).join('/');
  const width = Math.max(2, Math.round(1920 * opts.rs));
  const height = Math.max(2, Math.round(1080 * opts.rs));

  const qp = new URLSearchParams();
  qp.set('render', '1');
  qp.set('rs', String(opts.rs));
  if (opts.cfg) qp.set('cfg', opts.cfg);
  if (opts.nolabel) qp.set('nolabel', '1');

  const { server, port } = await startStaticServer(ROOT);
  const url = `http://127.0.0.1:${port}/${relUrlPath}?${qp.toString()}`;

  let session;
  try {
    try {
      session = await openScenePage(url, width, height, opts.swgpu);
    } catch (err) {
      if (!opts.swgpu && /WebGL2|Shader|context/i.test(err.message)) {
        console.warn('Hardware WebGL2 init failed, retrying with SwiftShader software GPU...');
        session = await openScenePage(url, width, height, true);
      } else {
        throw err;
      }
    }

    const { browser, page } = session;
    const meta = await page.evaluate(() => window.__meta || { duration: 10, fps: 30 });
    const cues = await page.evaluate(() => window.__cues || []);
    const duration = meta.duration || 10;
    const fps = meta.fps || 30;
    const totalFrames = Math.round(duration * fps);
    const sceneLabel = path.basename(path.dirname(absHtml));

    if (opts.still !== null) {
      const t = Math.max(0, Math.min(duration - 1e-4, opts.still));
      const outPath = opts.out
        ? (path.isAbsolute(opts.out) ? opts.out : path.resolve(CALLER_CWD, opts.out))
        : path.resolve(CALLER_CWD, path.join('output', `still_${sceneLabel}_${t.toFixed(1)}s.jpg`));
      fs.mkdirSync(path.dirname(outPath), { recursive: true });
      await page.evaluate((sec) => window.__seek(sec), t);
      await page.screenshot({
        path: outPath,
        type: 'jpeg',
        quality: 95,
        animations: 'disabled',
        caret: 'hide',
      });
      const shown = path.relative(CALLER_CWD, outPath);
      console.log(`✔ Still saved: ${shown && !shown.startsWith('..') ? shown : outPath} (${width}x${height} @ ${t.toFixed(2)}s)`);
      await browser.close();
      return;
    }

    const framesDir = opts.frames
      ? (path.isAbsolute(opts.frames) ? opts.frames : path.resolve(CALLER_CWD, opts.frames))
      : path.resolve(ROOT, 'frames', `${sceneLabel}_${Date.now()}`);
    const keepFrames = Boolean(opts.frames);
    const startFrame = opts.start !== null ? Math.max(0, opts.start) : 0;
    const endFrame = opts.end !== null ? Math.min(totalFrames, opts.end) : totalFrames;
    const partialRange = opts.start !== null || opts.end !== null;

    if (opts.force && !partialRange && fs.existsSync(framesDir)) {
      fs.rmSync(framesDir, { recursive: true, force: true });
    }
    fs.mkdirSync(framesDir, { recursive: true });
    if (partialRange && opts.force) {
      for (let n = startFrame; n < endFrame; n++) {
        fs.rmSync(path.join(framesDir, `f${String(n).padStart(5, '0')}.jpg`), { force: true });
      }
    }
    fs.writeFileSync(path.join(framesDir, 'cues.json'), JSON.stringify(cues, null, 2));

    const MB = Math.max(1, opts.mb || 1);
    const SH = opts.shutter;
    const subDir = path.join(framesDir, '_sub');
    if (MB > 1) fs.mkdirSync(subDir, { recursive: true });

    const t0 = Date.now();
    let lastKey = null;
    let lastFile = null;
    let lastSubs = null;

    for (let n = startFrame; n < endFrame; n++) {
      const outFrame = path.join(framesDir, `f${String(n).padStart(5, '0')}.jpg`);
      const tFrame = n / fps;
      const key = await page.evaluate((tt) => (window.__frameKey ? window.__frameKey(tt) : null), tFrame);

      if (MB === 1) {
        if (!opts.force && isCompleteJpeg(outFrame)) {
          lastKey = key;
          lastFile = outFrame;
          continue;
        }
        if (key !== null && key === lastKey && lastFile && isCompleteJpeg(lastFile)) {
          fs.copyFileSync(lastFile, outFrame);
          continue;
        }
        await page.evaluate((tt) => window.__seek(tt), tFrame);
        await page.screenshot({
          path: outFrame,
          type: 'jpeg',
          quality: 94,
          animations: 'disabled',
          caret: 'hide',
          timeout: 0,
        });
        lastKey = key;
        lastFile = outFrame;
      } else {
        const subPaths = Array.from({ length: MB }, (_, k) =>
          path.join(subDir, `s${String(n * MB + k).padStart(6, '0')}.jpg`)
        );
        if (!opts.force && isCompleteJpeg(outFrame)) {
          lastKey = key;
          continue;
        }
        if (!opts.force && subPaths.every(isCompleteJpeg)) {
          lastKey = key;
          lastSubs = subPaths;
          continue;
        }
        if (key !== null && key === lastKey && lastSubs && lastSubs.every(isCompleteJpeg)) {
          for (let k = 0; k < MB; k++) fs.copyFileSync(lastSubs[k], subPaths[k]);
          continue;
        }

        for (let k = 0; k < MB; k++) {
          const tt = Math.max(0, Math.min(duration - 1e-5, (n + SH * ((k + 0.5) / MB - 0.5)) / fps));
          const jx = halton(k + 1, 2) - 0.5;
          const jy = halton(k + 1, 3) - 0.5;
          await page.evaluate(
            ([sec, dx, dy]) => {
              if (window.__setJitter) window.__setJitter(dx, dy);
              return window.__seek(sec);
            },
            [tt, jx, jy]
          );
          await page.screenshot({
            path: subPaths[k],
            type: 'jpeg',
            quality: 97,
            animations: 'disabled',
            caret: 'hide',
            timeout: 0,
          });
        }
        lastKey = key;
        lastSubs = subPaths;
      }

      if (n % 20 === 0 || n === totalFrames - 1) {
        const elapsed = (Date.now() - t0) / 1000;
        const avg = (Date.now() - t0) / (n + 1);
        const eta = ((totalFrames - n - 1) * avg) / 1000;
        process.stdout.write(
          `\r  ${sceneLabel}  ${n + 1}/${totalFrames} frames  (${avg.toFixed(0)}ms/f, ${elapsed.toFixed(1)}s elapsed, ETA ${eta.toFixed(1)}s)   `
        );
      }
    }
    process.stdout.write('\n');

    if (MB > 1) {
      const subPattern = path.join(subDir, 's%06d.jpg');
      const rangeLen = endFrame - startFrame;
      const existingAll = Array.from({ length: rangeLen }, (_, i) =>
        isCompleteJpeg(path.join(framesDir, `f${String(startFrame + i).padStart(5, '0')}.jpg`))
      ).every(Boolean);

      if (!existingAll && rangeLen > 0) {
        const weights = Array(MB).fill('1').join(' ');
        const ff = spawnSync(
          'ffmpeg',
          [
            '-y',
            '-v',
            'error',
            '-framerate',
            String(fps * MB),
            '-start_number',
            String(startFrame * MB),
            '-i',
            subPattern,
            '-vf',
            `tmix=frames=${MB}:weights='${weights}',select='eq(mod(n\\,${MB})\\,${MB - 1})'`,
            '-fps_mode',
            'passthrough',
            '-q:v',
            '2',
            '-start_number',
            String(startFrame),
            '-frames:v',
            String(rangeLen),
            path.join(framesDir, 'f%05d.jpg'),
          ],
          { stdio: 'inherit', shell: false }
        );
        if (ff.status !== 0) {
          throw new Error(`ffmpeg motion-blur blend failed with code ${ff.status}`);
        }
      }
      fs.rmSync(subDir, { recursive: true, force: true });
    }

    if (opts.out) {
      const outVideo = path.isAbsolute(opts.out) ? opts.out : path.resolve(CALLER_CWD, opts.out);
      fs.mkdirSync(path.dirname(outVideo), { recursive: true });
      const ffArgs = [
        '-y',
        '-v',
        'error',
        '-framerate',
        String(fps),
        '-i',
        path.join(framesDir, 'f%05d.jpg'),
        '-vf',
        'scale=1920:1080:in_range=jpeg:out_range=tv:flags=lanczos,format=yuv420p',
        '-c:v',
        'libx264',
        '-preset',
        'medium',
        '-crf',
        '16',
        '-color_range',
        'tv',
        '-pix_fmt',
        'yuv420p',
        '-tag:v',
        'avc1',
        '-movflags',
        '+faststart',
        outVideo,
      ];
      const enc = spawnSync('ffmpeg', ffArgs, { stdio: 'inherit', shell: false });
      if (enc.status !== 0) {
        throw new Error(`ffmpeg video encode failed with code ${enc.status}`);
      }
      if (!keepFrames) fs.rmSync(framesDir, { recursive: true, force: true });
      const shown = path.relative(CALLER_CWD, outVideo);
      console.log(`✔ Video saved: ${shown && !shown.startsWith('..') ? shown : outVideo}`);
    }

    await browser.close();
  } finally {
    server.close();
  }
}

main().catch((err) => {
  console.error(`\n✖ Render error: ${err.message}`);
  process.exit(1);
});
