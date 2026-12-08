/* xkong-motion shared typography, procedural paper/grain textures, and color/drawing helpers. */
(function () {
  const FONT_SANS =
    '"PingFang SC", "Hiragino Sans GB", "Noto Sans CJK SC", "Microsoft YaHei", "Inter Display", "Inter", system-ui, sans-serif';
  const FONT_SERIF =
    '"Songti SC", "STSong", "Hiragino Mincho ProN", "Noto Serif CJK SC", "Didot", "Bodoni 72", Georgia, serif';
  const FONT_DISPLAY =
    '"Inter Display", "Inter", "SF Pro Display", "Helvetica Neue", "PingFang SC", system-ui, sans-serif';
  const FONT_MONO = '"SF Mono", "JetBrains Mono", "Menlo", "Consolas", monospace';

  function hexToRgb(hex) {
    const clean = String(hex).replace('#', '').trim();
    const full =
      clean.length === 3
        ? clean
            .split('')
            .map((c) => c + c)
            .join('')
        : clean;
    const n = parseInt(full, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function hexToVec3(hex) {
    const [r, g, b] = hexToRgb(hex);
    return [r / 255, g / 255, b / 255];
  }

  function rgba(hex, a) {
    const [r, g, b] = hexToRgb(hex);
    return `rgba(${r},${g},${b},${a})`;
  }

  function roundRectPath(x, y, w, h, r) {
    const rad = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
    const p = new Path2D();
    p.moveTo(x + rad, y);
    p.lineTo(x + w - rad, y);
    p.quadraticCurveTo(x + w, y, x + w, y + rad);
    p.lineTo(x + w, y + h - rad);
    p.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    p.lineTo(x + rad, y + h);
    p.quadraticCurveTo(x, y + h, x, y + h - rad);
    p.lineTo(x, y + rad);
    p.quadraticCurveTo(x, y, x + rad, y);
    p.closePath();
    return p;
  }

  function fitTextSize(ctx, text, maxWidth, baseSize, weight = 700, family = FONT_SANS, minSize = 18) {
    let size = baseSize;
    while (size > minSize) {
      ctx.font = `${weight} ${size}px ${family}`;
      if (ctx.measureText(text).width <= maxWidth) return size;
      size -= 2;
    }
    return minSize;
  }

  function drawTrackingText(ctx, text, x, y, tracking = 0, align = 'center') {
    const chars = Array.from(String(text));
    if (!chars.length) return;
    if (tracking === 0) {
      ctx.textAlign = align;
      ctx.fillText(text, x, y);
      return;
    }
    const widths = chars.map((ch) => ctx.measureText(ch).width);
    const total = widths.reduce((a, b) => a + b, 0) + tracking * Math.max(0, chars.length - 1);
    let cursor = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x;
    ctx.textAlign = 'left';
    for (let i = 0; i < chars.length; i++) {
      ctx.fillText(chars[i], cursor, y);
      cursor += widths[i] + tracking;
    }
  }

  function makePaperTexture(w, h, opts = {}) {
    const baseHex = opts.base || '#efe6d5';
    const shadeHex = opts.shade || '#dccdb3';
    const fiberAlpha = opts.fiberAlpha ?? 0.08;
    const speckAlpha = opts.speckAlpha ?? 0.055;
    const seed = opts.seed ?? 42;
    const rng = window.Cine.rng(seed);
    const [br, bg, bb] = hexToRgb(baseHex);
    const [sr, sg, sb] = hexToRgb(shadeHex);

    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d', { willReadFrequently: true });

    const img = g.createImageData(w, h);
    const data = img.data;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const cloud = window.Cine.fbm2D(x * 0.012 + seed, y * 0.012 + seed * 1.7, 3) * 0.5 + 0.5;
        const tooth = (window.Cine.hash2(x + seed * 13, y + seed * 7) - 0.5) * 16;
        const idx = (y * w + x) * 4;
        data[idx] = window.Cine.clamp(Math.round(window.Cine.lerp(br, sr, cloud * 0.55) + tooth), 0, 255);
        data[idx + 1] = window.Cine.clamp(Math.round(window.Cine.lerp(bg, sg, cloud * 0.55) + tooth), 0, 255);
        data[idx + 2] = window.Cine.clamp(Math.round(window.Cine.lerp(bb, sb, cloud * 0.55) + tooth), 0, 255);
        data[idx + 3] = 255;
      }
    }
    g.putImageData(img, 0, 0);

    // Organic cotton fibers
    const fiberCount = Math.floor((w * h) / 480);
    for (let i = 0; i < fiberCount; i++) {
      const fx = rng() * w;
      const fy = rng() * h;
      const ang = rng() * Math.PI * 2;
      const len = 6 + rng() * 18;
      g.strokeStyle = i % 3 === 0 ? `rgba(255,250,240,${fiberAlpha * 1.1})` : `rgba(85,62,42,${fiberAlpha})`;
      g.lineWidth = 0.6 + rng() * 0.9;
      g.beginPath();
      g.moveTo(fx, fy);
      g.quadraticCurveTo(
        fx + Math.cos(ang + 0.35) * len * 0.5,
        fy + Math.sin(ang + 0.35) * len * 0.5,
        fx + Math.cos(ang) * len,
        fy + Math.sin(ang) * len
      );
      g.stroke();
    }

    // Fine mineral flecks
    const speckCount = Math.floor((w * h) / 700);
    for (let i = 0; i < speckCount; i++) {
      const sx = rng() * w;
      const sy = rng() * h;
      g.fillStyle = `rgba(60,42,26,${speckAlpha * (0.4 + rng() * 0.8)})`;
      g.fillRect(sx, sy, 1 + rng() * 1.4, 1 + rng() * 1.4);
    }

    return c;
  }

  function drawVignette(ctx, w, h, strength = 0.45) {
    const grad = ctx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.25, w * 0.5, h * 0.5, Math.hypot(w, h) * 0.55);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(1, `rgba(0,0,0,${strength})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  }

  function drawCornerSignature(ctx, text, t, alpha = 0.38) {
    if (window.Cine.NOLABEL || !text) return;
    const fade = window.Cine.win(t, 0.4, 0.8, window.Cine.E.outCubic);
    if (fade <= 0) return;
    ctx.save();
    ctx.globalAlpha = alpha * fade;
    ctx.fillStyle = '#ffffff';
    ctx.font = `500 13px ${FONT_MONO}`;
    drawTrackingText(ctx, text, 1920 - 44, 1080 - 30, 1.5, 'right');
    ctx.restore();
  }

  window.CineKit = {
    FONT_SANS,
    FONT_SERIF,
    FONT_DISPLAY,
    FONT_MONO,
    hexToRgb,
    hexToVec3,
    rgba,
    roundRectPath,
    fitTextSize,
    drawTrackingText,
    makePaperTexture,
    drawVignette,
    drawCornerSignature,
  };
})();
