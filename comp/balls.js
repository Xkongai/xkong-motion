/* xkong-motion Procedural Material-Skinned Physics Balls
 * Renders miniature tactile material spheres centered at (0, 0) with radius R.
 * Skins: 'glass' | 'ink' | 'chrome' | 'collage' | 'default'
 */
(function () {
  function drawPoly(ctx, pts) {
    if (!pts.length) return;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
  }

  function deckledPts(R, count, amp1, f1, amp2, f2, phase = 0) {
    const pts = [];
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const r = R * (1 + amp1 * Math.sin(i * f1 + phase) + amp2 * Math.cos(i * f2 - phase * 0.7));
      pts.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    return pts;
  }

  function drawGlass(ctx, R, t) {
    ctx.save();

    // Exterior chromatic dispersion halos (magenta top-left, cyan bottom-right)
    ctx.save();
    ctx.lineWidth = Math.max(1.8, R * 0.08);
    ctx.strokeStyle = 'rgba(255,46,147,0.75)';
    ctx.beginPath();
    ctx.arc(-R * 0.03, -R * 0.03, R * 1.01, Math.PI * 0.75, Math.PI * 1.65);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(0,240,255,0.8)';
    ctx.beginPath();
    ctx.arc(R * 0.03, R * 0.03, R * 1.01, -Math.PI * 0.25, Math.PI * 0.65);
    ctx.stroke();
    ctx.restore();

    // Base glass sphere clip
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.clip();

    // Deep aurora gradient core
    const bg = ctx.createRadialGradient(-R * 0.28, -R * 0.32, R * 0.06, R * 0.1, R * 0.15, R * 1.18);
    bg.addColorStop(0, '#4b3cff');
    bg.addColorStop(0.35, '#191d58');
    bg.addColorStop(0.72, '#090d2e');
    bg.addColorStop(1, '#040615');
    ctx.fillStyle = bg;
    ctx.fillRect(-R - 2, -R - 2, (R + 2) * 2, (R + 2) * 2);

    // Swirling aurora ribbons inside the lens
    const sweep = ctx.createLinearGradient(-R, -R * 0.6, R, R * 0.8);
    sweep.addColorStop(0, 'rgba(232,34,140,0.48)');
    sweep.addColorStop(0.5, 'rgba(75,60,255,0.28)');
    sweep.addColorStop(1, 'rgba(15,184,255,0.58)');
    ctx.fillStyle = sweep;
    ctx.fillRect(-R, -R, R * 2, R * 2);

    // Refracted spherical latitude/longitude grid lines
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = Math.max(0.8, R * 0.025);
    const rot = t * 0.9;
    for (let i = -2; i <= 2; i++) {
      const k = i * 0.36;
      const rx = Math.max(R * 0.06, Math.abs(Math.sin(rot + k * 1.2)) * R * 0.88);
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, R, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(0, k * R * 0.72, R * Math.cos(k * 0.55), R * 0.22, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Bottom-right cyan caustic focal glow
    const caustic = ctx.createRadialGradient(R * 0.36, R * 0.42, R * 0.02, R * 0.36, R * 0.42, R * 0.62);
    caustic.addColorStop(0, 'rgba(220,252,255,0.9)');
    caustic.addColorStop(0.35, 'rgba(15,184,255,0.55)');
    caustic.addColorStop(1, 'rgba(15,184,255,0)');
    ctx.fillStyle = caustic;
    ctx.fillRect(-R, -R, R * 2, R * 2);

    // Crisp Apple-style specular crescent highlight on upper-left
    ctx.save();
    ctx.rotate(-0.62);
    ctx.fillStyle = 'rgba(255,255,255,0.78)';
    ctx.beginPath();
    ctx.ellipse(0, -R * 0.58, R * 0.46, R * 0.16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.96)';
    ctx.beginPath();
    ctx.ellipse(-R * 0.1, -R * 0.62, R * 0.24, R * 0.075, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Inner Fresnel glass rim
    const rim = ctx.createRadialGradient(0, 0, R * 0.65, 0, 0, R);
    rim.addColorStop(0, 'rgba(255,255,255,0)');
    rim.addColorStop(0.84, 'rgba(255,255,255,0.08)');
    rim.addColorStop(1, 'rgba(255,255,255,0.62)');
    ctx.fillStyle = rim;
    ctx.fillRect(-R, -R, R * 2, R * 2);

    ctx.restore();
  }

  function drawInk(ctx, R, t) {
    ctx.save();
    const pts = deckledPts(R, 28, 0.03, 5, 0.02, 9, 0.3);

    // Warm Xuan-paper base fill + edge outline
    drawPoly(ctx, pts);
    const paper = ctx.createRadialGradient(-R * 0.25, -R * 0.25, R * 0.05, R * 0.15, R * 0.15, R * 1.15);
    paper.addColorStop(0, '#fbf7ee');
    paper.addColorStop(0.7, '#efe6d5');
    paper.addColorStop(1, '#d7cbb2');
    ctx.fillStyle = paper;
    ctx.fill();

    ctx.save();
    drawPoly(ctx, pts);
    ctx.clip();

    // Swirling sumi-ink mountain & cloud washes
    const drift = Math.sin(t * 1.6) * R * 0.08;
    ctx.fillStyle = 'rgba(87,91,96,0.34)';
    ctx.beginPath();
    ctx.arc(-R * 0.25 + drift, -R * 0.18, R * 0.68, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(27,25,23,0.72)';
    ctx.beginPath();
    ctx.moveTo(-R * 1.1, R * 0.95);
    ctx.quadraticCurveTo(-R * 0.45, -R * 0.25, -R * 0.05 + drift * 0.5, R * 0.25);
    ctx.quadraticCurveTo(R * 0.45, -R * 0.55, R * 1.1, R * 0.35);
    ctx.lineTo(R * 1.1, R * 1.1);
    ctx.lineTo(-R * 1.1, R * 1.1);
    ctx.closePath();
    ctx.fill();

    // Deep dark ink stroke swirl
    ctx.strokeStyle = 'rgba(27,25,23,0.88)';
    ctx.lineWidth = Math.max(1.5, R * 0.11);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, R * 0.08, R * 0.56, Math.PI * 0.9, Math.PI * 1.85);
    ctx.stroke();

    // Rotated vermilion cinnabar chop seal
    ctx.save();
    ctx.translate(R * 0.32, -R * 0.26);
    ctx.rotate((-10 * Math.PI) / 180);
    const sz = R * 0.42;
    ctx.fillStyle = '#c5372b';
    ctx.fillRect(-sz / 2, -sz / 2, sz, sz);
    ctx.strokeStyle = '#fbf7ee';
    ctx.lineWidth = Math.max(1.0, R * 0.036);
    ctx.strokeRect(-sz * 0.34, -sz * 0.34, sz * 0.68, sz * 0.68);
    ctx.beginPath();
    ctx.moveTo(0, -sz * 0.34);
    ctx.lineTo(0, sz * 0.34);
    ctx.moveTo(-sz * 0.34, 0);
    ctx.lineTo(sz * 0.34, 0);
    ctx.stroke();
    ctx.restore();

    // Paper rim shading
    const shade = ctx.createRadialGradient(-R * 0.25, -R * 0.25, R * 0.45, 0, 0, R * 1.04);
    shade.addColorStop(0, 'rgba(255,255,255,0)');
    shade.addColorStop(1, 'rgba(65,48,32,0.26)');
    ctx.fillStyle = shade;
    ctx.fillRect(-R * 1.1, -R * 1.1, R * 2.2, R * 2.2);

    ctx.restore();

    drawPoly(ctx, pts);
    ctx.strokeStyle = 'rgba(85,62,42,0.34)';
    ctx.lineWidth = Math.max(1, R * 0.03);
    ctx.stroke();
    ctx.restore();
  }

  function drawChrome(ctx, R, t) {
    ctx.save();
    const pts = [];
    const N = 40;
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2;
      const r = R * (1 + 0.042 * Math.sin(a * 3 + t * 7) + 0.022 * Math.cos(a * 5 - t * 5.2));
      pts.push([Math.cos(a) * r, Math.sin(a) * r]);
    }

    // Subtle soft violet studio backlight aura
    const aura = ctx.createRadialGradient(0, 0, R * 0.7, 0, 0, R * 1.32);
    aura.addColorStop(0, 'rgba(251,191,36,0.28)');
    aura.addColorStop(0.55, 'rgba(124,58,237,0.16)');
    aura.addColorStop(1, 'rgba(124,58,237,0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, R * 1.32, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    drawPoly(ctx, pts);
    ctx.clip();

    // High-contrast studio horizon reflection gradient
    const sky = ctx.createLinearGradient(-R * 0.2, -R * 1.05, R * 0.25, R * 1.05);
    sky.addColorStop(0.0, '#ffffff');
    sky.addColorStop(0.24, '#e5e7eb');
    sky.addColorStop(0.42, '#475569');
    sky.addColorStop(0.49, '#07070d'); // Negative-fill obsidian horizon band
    sky.addColorStop(0.58, '#161124');
    sky.addColorStop(0.76, '#fbbf24'); // Warm 24K gold floor reflection
    sky.addColorStop(0.92, '#7c3aed'); // Deep violet bounce
    sky.addColorStop(1.0, '#e5e7eb');
    ctx.fillStyle = sky;
    ctx.fillRect(-R * 1.2, -R * 1.2, R * 2.4, R * 2.4);

    // Liquid mercury S-curve horizon warp highlight
    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    ctx.beginPath();
    ctx.ellipse(-R * 0.26, -R * 0.42, R * 0.44, R * 0.16, -0.45, 0, Math.PI * 2);
    ctx.fill();

    // Secondary gold floor gleam
    const gold = ctx.createRadialGradient(R * 0.25, R * 0.48, 0, R * 0.25, R * 0.48, R * 0.65);
    gold.addColorStop(0, 'rgba(254,240,138,0.85)');
    gold.addColorStop(0.5, 'rgba(251,191,36,0.35)');
    gold.addColorStop(1, 'rgba(251,191,36,0)');
    ctx.fillStyle = gold;
    ctx.fillRect(-R * 1.2, -R * 1.2, R * 2.4, R * 2.4);

    // Razor-sharp studio softbox glint
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(-R * 0.34, -R * 0.46, R * 0.16, R * 0.06, -0.55, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    drawPoly(ctx, pts);
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = Math.max(1, R * 0.025);
    ctx.stroke();

    // Orbiting 24K gold satellite droplet
    const ang = t * 3.4;
    const dx = Math.cos(ang) * R * 1.22;
    const dy = Math.sin(ang) * R * 0.88;
    const dr = Math.max(2.6, R * 0.13);
    const dg = ctx.createRadialGradient(dx - dr * 0.3, dy - dr * 0.3, dr * 0.1, dx, dy, dr);
    dg.addColorStop(0, '#fef9c3');
    dg.addColorStop(0.45, '#fbbf24');
    dg.addColorStop(1, '#78350f');
    ctx.fillStyle = dg;
    ctx.beginPath();
    ctx.arc(dx, dy, dr, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawCollage(ctx, R, t) {
    ctx.save();
    const outerPts = deckledPts(R * 1.03, 24, 0.055, 7, 0.035, 11, 1.1);
    const innerPts = deckledPts(R * 0.87, 24, 0.045, 7, 0.03, 13, 1.4);

    // Ragged white torn cotton-paper border
    drawPoly(ctx, outerPts);
    ctx.fillStyle = '#f5f0e4';
    ctx.fill();
    ctx.strokeStyle = 'rgba(40,30,20,0.22)';
    ctx.lineWidth = Math.max(1, R * 0.025);
    ctx.stroke();

    // Inner torn kraft & vermilion disc
    ctx.save();
    drawPoly(ctx, innerPts);
    ctx.clip();

    const grad = ctx.createLinearGradient(-R, -R, R, R);
    grad.addColorStop(0, '#d93829');
    grad.addColorStop(0.55, '#c4452b');
    grad.addColorStop(0.56, '#a88258');
    grad.addColorStop(1, '#8c6943');
    ctx.fillStyle = grad;
    ctx.fillRect(-R, -R, R * 2, R * 2);

    // Diagonal halftone print dots
    ctx.fillStyle = 'rgba(30,58,95,0.34)';
    const step = Math.max(5, R * 0.22);
    for (let y = -R; y <= R; y += step) {
      for (let x = -R; x <= R; x += step) {
        if (x + y > -R * 0.2) {
          ctx.beginPath();
          ctx.arc(x + ((Math.round(y / step) % 2) * step * 0.5), y, step * 0.22, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Center printed registration cross / white cutout star accent
    ctx.fillStyle = '#f3ede0';
    ctx.beginPath();
    ctx.arc(R * 0.16, R * 0.24, R * 0.22, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // Translucent masking-tape strip stuck diagonally across upper half
    ctx.save();
    ctx.translate(-R * 0.05, -R * 0.44);
    ctx.rotate(-0.34 + Math.sin(Math.floor(t * 12) * 1.7) * 0.012);
    const tw = R * 1.18;
    const th = R * 0.34;
    ctx.fillStyle = 'rgba(246,238,215,0.84)';
    ctx.beginPath();
    ctx.moveTo(-tw / 2, -th / 2);
    ctx.lineTo(tw / 2, -th / 2);
    ctx.lineTo(tw / 2 - R * 0.07, 0);
    ctx.lineTo(tw / 2, th / 2);
    ctx.lineTo(-tw / 2, th / 2);
    ctx.lineTo(-tw / 2 + R * 0.06, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(130,105,72,0.28)';
    ctx.lineWidth = Math.max(0.8, R * 0.02);
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  function drawDefault(ctx, R, accent) {
    ctx.save();
    const c = accent || '#38bdf8';
    const g = ctx.createRadialGradient(-R * 0.32, -R * 0.35, R * 0.06, R * 0.08, R * 0.1, R * 1.08);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.28, c);
    g.addColorStop(0.85, '#111827');
    g.addColorStop(1, '#05060b');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.beginPath();
    ctx.ellipse(-R * 0.3, -R * 0.36, R * 0.24, R * 0.11, -0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawLidar(ctx, R, t) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.clip();

    const bg = ctx.createRadialGradient(-R * 0.28, -R * 0.3, R * 0.1, 0, 0, R * 1.05);
    bg.addColorStop(0, '#0c243c');
    bg.addColorStop(0.55, '#051022');
    bg.addColorStop(1, '#02050d');
    ctx.fillStyle = bg;
    ctx.fillRect(-R, -R, R * 2, R * 2);

    // Orbiting LiDAR geodesic point cloud ring
    for (let i = 0; i < 36; i++) {
      const phi = (i / 36) * Math.PI * 2 + t * 1.15;
      const lat = Math.sin(i * 1.7 + t * 0.7) * 0.68;
      const x = Math.cos(phi) * Math.cos(lat) * R * 0.72;
      const y = Math.sin(lat) * R * 0.72;
      const z = Math.sin(phi) * Math.cos(lat);
      const sz = (z > 0 ? 1.8 : 1.0) * Math.max(0.8, R * 0.032);
      ctx.fillStyle = i % 7 === 0 ? 'rgba(251, 191, 36, 0.92)' : `rgba(0, 245, 212, ${z > 0 ? 0.9 : 0.32})`;
      ctx.beginPath();
      ctx.arc(x, y, sz, 0, Math.PI * 2);
      ctx.fill();
    }

    // Sweeping laser equator scan band
    const sy = Math.sin(t * 2.2) * R * 0.55;
    const g = ctx.createLinearGradient(0, sy - R * 0.14, 0, sy + R * 0.14);
    g.addColorStop(0, 'rgba(0, 245, 212, 0)');
    g.addColorStop(0.5, 'rgba(0, 245, 212, 0.52)');
    g.addColorStop(1, 'rgba(0, 245, 212, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(-R, sy - R * 0.14, R * 2, R * 0.28);

    ctx.restore();
    ctx.save();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
    ctx.lineWidth = Math.max(1.2, R * 0.03);
    ctx.beginPath();
    ctx.arc(0, 0, R * 0.985, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawClay(ctx, R, t) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.clip();

    // Matte polymer terracotta clay dome shading
    const base = ctx.createRadialGradient(-R * 0.34, -R * 0.36, R * 0.08, 0, 0, R * 1.15);
    base.addColorStop(0, '#f3b19c');
    base.addColorStop(0.58, '#de7c65');
    base.addColorStop(1, '#8d3f31');
    ctx.fillStyle = base;
    ctx.fillRect(-R, -R, R * 2, R * 2);

    // Subtle pinched fingerprint whorl texture arcs
    ctx.strokeStyle = 'rgba(255, 240, 228, 0.16)';
    ctx.lineWidth = Math.max(1, R * 0.028);
    const wShift = Math.sin(Math.floor(t * 12) * 0.5) * 0.04;
    for (let i = 1; i <= 4; i++) {
      ctx.beginPath();
      ctx.arc(-R * 0.18, -R * 0.18, R * 0.16 * i, 0.2 + wShift, Math.PI * 1.1 + wShift);
      ctx.stroke();
    }

    // Soft charcoal mini explorer scarf curve & glowing amber lantern orb
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = Math.max(2, R * 0.08);
    ctx.beginPath();
    ctx.arc(0, -R * 0.04, R * 0.44, Math.PI * 1.05, Math.PI * 1.9);
    ctx.stroke();

    const lGlow = ctx.createRadialGradient(R * 0.34, R * 0.34, 0, R * 0.34, R * 0.34, R * 0.42);
    lGlow.addColorStop(0, '#fef08a');
    lGlow.addColorStop(0.45, '#f59e0b');
    lGlow.addColorStop(1, 'rgba(245,158,11,0)');
    ctx.fillStyle = lGlow;
    ctx.beginPath();
    ctx.arc(R * 0.34, R * 0.34, R * 0.42, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawBlueprint(ctx, R, t) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.clip();

    // Split: left = brushed titanium metal, right = Prussian cyanotype CAD grid
    const bg = ctx.createLinearGradient(-R, 0, R, 0);
    bg.addColorStop(0, '#1e2b3d');
    bg.addColorStop(0.49, '#314259');
    bg.addColorStop(0.51, '#0c3068');
    bg.addColorStop(1, '#071d44');
    ctx.fillStyle = bg;
    ctx.fillRect(-R, -R, R * 2, R * 2);

    // Fine blueprint reticle lines on cyanotype side
    ctx.strokeStyle = 'rgba(147, 197, 253, 0.32)';
    ctx.lineWidth = Math.max(0.8, R * 0.016);
    const step = R * 0.36;
    for (let x = 0; x < R; x += step) {
      ctx.beginPath(); ctx.moveTo(x, -R); ctx.lineTo(x, R); ctx.stroke();
    }
    for (let y = -R; y < R; y += step) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(R, y); ctx.stroke();
    }

    // Coaxial CAD wireframe ring
    ctx.save();
    ctx.rotate(t * 0.85);
    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = Math.max(1.2, R * 0.032);
    ctx.setLineDash([R * 0.14, R * 0.09]);
    ctx.beginPath();
    ctx.arc(0, 0, R * 0.58, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Cyan reality-scan laser seam down center
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = Math.max(1.6, R * 0.045);
    ctx.beginPath();
    ctx.moveTo(0, -R);
    ctx.lineTo(0, R);
    ctx.stroke();

    ctx.restore();
    ctx.save();
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.45)';
    ctx.lineWidth = Math.max(1, R * 0.026);
    ctx.beginPath();
    ctx.arc(0, 0, R * 0.985, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawSwiss(ctx, R, t) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.clip();

    // Cream cotton print base + crisp hairline grid
    ctx.fillStyle = '#f2efe9';
    ctx.fillRect(-R, -R, R * 2, R * 2);

    ctx.strokeStyle = 'rgba(18, 18, 18, 0.18)';
    ctx.lineWidth = Math.max(0.8, R * 0.018);
    for (let i = -1; i <= 1; i += 0.66) {
      ctx.beginPath(); ctx.moveTo(i * R, -R); ctx.lineTo(i * R, R); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-R, i * R); ctx.lineTo(R, i * R); ctx.stroke();
    }

    // Offset Signal Red Swiss disc + multiply black bar overprint
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = '#e53935';
    ctx.beginPath();
    ctx.arc(R * 0.22, -R * 0.14, R * 0.56, 0, Math.PI * 2);
    ctx.fill();

    ctx.rotate(t * 0.35);
    ctx.fillStyle = '#121212';
    ctx.fillRect(-R * 0.72, -R * 0.08, R * 1.15, R * 0.24);
    ctx.restore();

    ctx.restore();
    ctx.save();
    ctx.strokeStyle = 'rgba(18, 18, 18, 0.35)';
    ctx.lineWidth = Math.max(1, R * 0.025);
    ctx.beginPath();
    ctx.arc(0, 0, R * 0.985, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawCandy(ctx, R, t) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.clip();

    // Warm sunlit quartz & rainbow dichroic domino refraction orb
    const bg = ctx.createRadialGradient(-R * 0.25, -R * 0.28, R * 0.05, 0, 0, R);
    bg.addColorStop(0, '#ffffff');
    bg.addColorStop(0.32, '#fde68a');
    bg.addColorStop(0.68, '#f472b6');
    bg.addColorStop(1, '#4c1d95');
    ctx.fillStyle = bg;
    ctx.fillRect(-R, -R, R * 2, R * 2);

    // Refracted chromatic caustic arc inside lower half
    const cols = ['#f43f5e', '#f59e0b', '#10b981', '#06b6d4', '#8b5cf6'];
    for (let i = 0; i < cols.length; i++) {
      ctx.fillStyle = cols[i];
      ctx.globalAlpha = 0.45;
      ctx.beginPath();
      ctx.ellipse(R * (-0.3 + i * 0.15), R * 0.36, R * 0.22, R * 0.12, -0.35 + Math.sin(t + i) * 0.08, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Studio softbox specular highlight window
    ctx.save();
    ctx.translate(-R * 0.34, -R * 0.36);
    ctx.rotate(-0.45);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.90)';
    ctx.fillRect(-R * 0.20, -R * 0.11, R * 0.40, R * 0.22);
    ctx.restore();

    ctx.restore();
  }

  function drawSynthwave(ctx, R, t) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.clip();

    // Deep outrun twilight sky -> sliced amber/magenta sun
    const sky = ctx.createLinearGradient(0, -R, 0, R * 0.18);
    sky.addColorStop(0, '#090314');
    sky.addColorStop(0.65, '#3b0764');
    sky.addColorStop(1, '#db2777');
    ctx.fillStyle = sky;
    ctx.fillRect(-R, -R, R * 2, R * 2);

    // Warm gradient sun disk with dark Outrun horizontal scan gaps
    const sun = ctx.createLinearGradient(0, -R * 0.62, 0, R * 0.12);
    sun.addColorStop(0, '#fde047');
    sun.addColorStop(0.55, '#f97316');
    sun.addColorStop(1, '#ec4899');
    ctx.fillStyle = sun;
    ctx.beginPath();
    ctx.arc(0, -R * 0.24, R * 0.48, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#140624';
    for (let i = 0; i < 3; i++) {
      ctx.fillRect(-R * 0.52, -R * (0.08 - i * 0.095), R * 1.04, R * (0.025 + i * 0.012));
    }

    // Dark foreground highway grid below horizon
    ctx.fillStyle = '#090314';
    ctx.fillRect(-R, R * 0.12, R * 2, R);
    ctx.strokeStyle = '#00f5d4';
    ctx.lineWidth = Math.max(1, R * 0.024);
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo(i * R * 0.12, R * 0.12);
      ctx.lineTo(i * R * 0.48, R);
      ctx.stroke();
    }
    const hScroll = ((t * 1.6) % 1);
    for (let k = 0; k < 4; k++) {
      const f = ((k + hScroll) / 4);
      const y = R * (0.14 + f * f * 0.82);
      ctx.beginPath();
      ctx.moveTo(-R, y); ctx.lineTo(R, y);
      ctx.stroke();
    }

    ctx.restore();
    ctx.save();
    ctx.strokeStyle = 'rgba(236, 72, 153, 0.55)';
    ctx.lineWidth = Math.max(1.2, R * 0.03);
    ctx.beginPath();
    ctx.arc(0, 0, R * 0.985, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawBento(ctx, R, t) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.clip();

    const bg = ctx.createRadialGradient(-R * 0.3, -R * 0.35, R * 0.05, 0, 0, R * 1.1);
    bg.addColorStop(0, '#1e293b');
    bg.addColorStop(0.65, '#0b101b');
    bg.addColorStop(1, '#04060c');
    ctx.fillStyle = bg;
    ctx.fillRect(-R, -R, R * 2, R * 2);

    // 2x2 Frosted Titanium Bento Mini Tiles
    const pad = R * 0.09;
    const s = R * 0.42;
    const tiles = [[-s - pad * 0.5, -s - pad * 0.5, '#38bdf8'], [pad * 0.5, -s - pad * 0.5, '#818cf8'], [-s - pad * 0.5, pad * 0.5, '#22d3ee'], [pad * 0.5, pad * 0.5, '#34d399']];
    for (let i = 0; i < tiles.length; i++) {
      const [tx, ty, col] = tiles[i];
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.fillRect(tx, ty, s, s);
      ctx.strokeStyle = col;
      ctx.lineWidth = Math.max(1, R * 0.028);
      ctx.globalAlpha = 0.55 + 0.35 * Math.sin(t * 2.5 + i);
      ctx.strokeRect(tx, ty, s, s);
    }
    ctx.globalAlpha = 1;
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
    ctx.lineWidth = Math.max(1.2, R * 0.032);
    ctx.beginPath();
    ctx.arc(0, 0, R * 0.985, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawGlobe(ctx, R, t) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.clip();

    const bg = ctx.createRadialGradient(-R * 0.28, -R * 0.3, R * 0.08, 0, 0, R);
    bg.addColorStop(0, '#0f2d52');
    bg.addColorStop(0.65, '#071730');
    bg.addColorStop(1, '#020612');
    ctx.fillStyle = bg;
    ctx.fillRect(-R, -R, R * 2, R * 2);

    // Wireframe longitudes & glowing latitude rings
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.42)';
    ctx.lineWidth = Math.max(0.8, R * 0.02);
    for (let k = -2; k <= 2; k++) {
      ctx.beginPath();
      ctx.ellipse(0, k * R * 0.28, R * Math.cos(k * 0.32), R * 0.14, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.ellipse(0, 0, R * Math.abs(Math.cos(t * 0.85)) * 0.85 + R * 0.12, R, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Golden intercontinental arc + pulsing beacon
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = Math.max(1.5, R * 0.04);
    ctx.beginPath();
    ctx.arc(0, R * 0.15, R * 0.62, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();

    ctx.restore();
    ctx.save();
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.65)';
    ctx.lineWidth = Math.max(1.4, R * 0.036);
    ctx.beginPath();
    ctx.arc(0, 0, R * 0.985, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawIsometric(ctx, R, t) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.clip();

    const sky = ctx.createLinearGradient(0, -R, 0, R);
    sky.addColorStop(0, '#0f172a');
    sky.addColorStop(1, '#1e293b');
    ctx.fillStyle = sky;
    ctx.fillRect(-R, -R, R * 2, R * 2);

    // Central 3-face isometric building tower inside orb
    const s = R * 0.44;
    const dy = Math.sin(t * 2.0) * R * 0.04;
    const h = R * 0.56;
    const kx = s * 0.866;
    const ky = s * 0.5;
    // Top face
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(0, -h * 0.6 + dy);
    ctx.lineTo(kx, -h * 0.6 + ky + dy);
    ctx.lineTo(0, -h * 0.6 + ky * 2 + dy);
    ctx.lineTo(-kx, -h * 0.6 + ky + dy);
    ctx.closePath();
    ctx.fill();
    // Left face
    ctx.fillStyle = '#1e3a8a';
    ctx.beginPath();
    ctx.moveTo(-kx, -h * 0.6 + ky + dy);
    ctx.lineTo(0, -h * 0.6 + ky * 2 + dy);
    ctx.lineTo(0, h * 0.65 + dy);
    ctx.lineTo(-kx, h * 0.65 - ky + dy);
    ctx.closePath();
    ctx.fill();
    // Right face with amber lit windows
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.moveTo(kx, -h * 0.6 + ky + dy);
    ctx.lineTo(0, -h * 0.6 + ky * 2 + dy);
    ctx.lineTo(0, h * 0.65 + dy);
    ctx.lineTo(kx, h * 0.65 - ky + dy);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fbbf24';
    for (let r = 0; r < 3; r++) {
      ctx.fillRect(kx * 0.28, -h * 0.1 + r * R * 0.14 + dy, R * 0.14, R * 0.06);
    }

    ctx.restore();
    ctx.save();
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.55)';
    ctx.lineWidth = Math.max(1.2, R * 0.03);
    ctx.beginPath();
    ctx.arc(0, 0, R * 0.985, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawEditorial(ctx, R, t) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.clip();

    // Warm Financial Times salmon-cream broadsheet fill
    ctx.fillStyle = '#f5ebe0';
    ctx.fillRect(-R, -R, R * 2, R * 2);

    ctx.strokeStyle = 'rgba(24, 24, 27, 0.22)';
    ctx.lineWidth = Math.max(0.8, R * 0.02);
    for (let y = -R * 0.55; y <= R * 0.55; y += R * 0.26) {
      ctx.beginPath(); ctx.moveTo(-R * 0.85, y); ctx.lineTo(R * 0.85, y); ctx.stroke();
    }

    // Yellow chisel highlighter band
    ctx.fillStyle = 'rgba(250, 204, 21, 0.65)';
    ctx.fillRect(-R * 0.72, -R * 0.12, R * 1.44, R * 0.22);

    // Emerald upward financial chart line
    ctx.strokeStyle = '#0f766e';
    ctx.lineWidth = Math.max(2, R * 0.075);
    ctx.beginPath();
    ctx.moveTo(-R * 0.7, R * 0.45);
    ctx.lineTo(-R * 0.2, R * 0.12);
    ctx.lineTo(R * 0.2, R * 0.22);
    ctx.lineTo(R * 0.68, -R * 0.42 + Math.sin(t * 2) * R * 0.04);
    ctx.stroke();

    ctx.restore();
    ctx.save();
    ctx.strokeStyle = 'rgba(24, 24, 27, 0.4)';
    ctx.lineWidth = Math.max(1, R * 0.026);
    ctx.beginPath();
    ctx.arc(0, 0, R * 0.985, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawFourier(ctx, R, t) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.clip();

    const bg = ctx.createRadialGradient(0, 0, R * 0.1, 0, 0, R);
    bg.addColorStop(0, '#102b27');
    bg.addColorStop(1, '#06110f');
    ctx.fillStyle = bg;
    ctx.fillRect(-R, -R, R * 2, R * 2);

    // 3 Nested Fourier Epicycles & Rotating Vectors
    const r1 = R * 0.44;
    const r2 = R * 0.22;
    const a1 = t * 1.6;
    const a2 = -t * 3.2;
    const x1 = Math.cos(a1) * r1;
    const y1 = Math.sin(a1) * r1;
    const x2 = x1 + Math.cos(a2) * r2;
    const y2 = y1 + Math.sin(a2) * r2;

    ctx.strokeStyle = 'rgba(56, 189, 248, 0.42)';
    ctx.lineWidth = Math.max(1, R * 0.025);
    ctx.beginPath(); ctx.arc(0, 0, r1, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(x1, y1, r2, 0, Math.PI * 2); ctx.stroke();

    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = Math.max(1.4, R * 0.04);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();

    ctx.fillStyle = '#fde047';
    ctx.beginPath(); ctx.arc(x2, y2, Math.max(2, R * 0.07), 0, Math.PI * 2); ctx.fill();

    ctx.restore();
    ctx.save();
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.55)';
    ctx.lineWidth = Math.max(1.2, R * 0.03);
    ctx.beginPath();
    ctx.arc(0, 0, R * 0.985, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawLiveCode(ctx, R, t) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.clip();

    const env = ctx.createLinearGradient(-R * 0.2, -R, R * 0.25, R);
    env.addColorStop(0.0, '#fffbeb');
    env.addColorStop(0.24, '#fde047');
    env.addColorStop(0.47, '#1a1004');
    env.addColorStop(0.75, '#f59e0b');
    env.addColorStop(1.0, '#fef3c7');
    ctx.fillStyle = env;
    ctx.fillRect(-R, -R, R * 2, R * 2);

    ctx.strokeStyle = 'rgba(125, 211, 252, 0.72)';
    ctx.lineWidth = Math.max(1.2, R * 0.04);
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(-R * 0.65, i * R * 0.25);
      ctx.quadraticCurveTo(0, i * R * 0.25 + Math.sin(t * 4 + i) * R * 0.14, R * 0.65, i * R * 0.25);
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    ctx.beginPath();
    ctx.ellipse(-R * 0.3, -R * 0.4, R * 0.28, R * 0.12, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawOdometer(ctx, R, t) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.clip();

    const bg = ctx.createLinearGradient(0, -R, 0, R);
    bg.addColorStop(0, '#07090f');
    bg.addColorStop(0.5, '#191e2e');
    bg.addColorStop(1, '#07090f');
    ctx.fillStyle = bg;
    ctx.fillRect(-R, -R, R * 2, R * 2);

    ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
    ctx.lineWidth = Math.max(1, R * 0.03);
    ctx.strokeRect(-R * 0.56, -R * 0.64, R * 1.12, R * 1.28);

    const digit = Math.floor((t * 3) % 10);
    ctx.fillStyle = '#fde68a';
    ctx.font = `900 ${Math.round(R * 1.05)}px "Inter Display", system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(digit), 0, R * 0.06);
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.72)';
    ctx.lineWidth = Math.max(1.2, R * 0.04);
    ctx.beginPath(); ctx.arc(0, 0, R * 0.98, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  function drawShatter(ctx, R, t) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.clip();

    const bg = ctx.createRadialGradient(-R * 0.2, -R * 0.25, R * 0.08, 0, 0, R);
    bg.addColorStop(0, '#fef08a');
    bg.addColorStop(0.45, '#b45309');
    bg.addColorStop(1, '#0b0c12');
    ctx.fillStyle = bg;
    ctx.fillRect(-R, -R, R * 2, R * 2);

    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = Math.max(1.1, R * 0.032);
    for (let i = 0; i < 6; i++) {
      const a = i * (Math.PI / 3) + 0.2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * R * 0.55, Math.sin(a) * R * 0.55);
      ctx.lineTo(Math.cos(a + 0.14) * R, Math.sin(a + 0.14) * R);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawFoil(ctx, R, t) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.clip();

    const ang = t * 1.4;
    const gr = ctx.createLinearGradient(-R * Math.cos(ang), -R * Math.sin(ang), R * Math.cos(ang), R * Math.sin(ang));
    gr.addColorStop(0.0, '#18130c');
    gr.addColorStop(0.35, '#fbbf24');
    gr.addColorStop(0.52, '#38bdf8');
    gr.addColorStop(0.68, '#c084fc');
    gr.addColorStop(1.0, '#18130c');
    ctx.fillStyle = gr;
    ctx.fillRect(-R, -R, R * 2, R * 2);

    ctx.strokeStyle = 'rgba(254, 243, 199, 0.72)';
    ctx.lineWidth = Math.max(1.2, R * 0.04);
    ctx.beginPath(); ctx.arc(0, 0, R * 0.62, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  function drawSplitFlap(ctx, R, t) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.clip();

    ctx.fillStyle = '#25272e';
    ctx.fillRect(-R, -R, R * 2, R);
    ctx.fillStyle = '#18191f';
    ctx.fillRect(-R, 0, R * 2, R);

    ctx.fillStyle = '#f5b042';
    ctx.font = `900 ${Math.round(R * 1.05)}px "Inter Display", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('01', 0, R * 0.04);

    ctx.fillStyle = '#090a0d';
    ctx.fillRect(-R, -R * 0.04, R * 2, R * 0.08);
    ctx.restore();
  }

  function drawBauhaus(ctx, R, t) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.clip();

    // Primary color quadrants (Cream, Signal Red, Cobalt, Sun Yellow)
    ctx.fillStyle = '#fbf6e8';
    ctx.fillRect(-R, -R, R, R);
    ctx.fillStyle = '#e62429';
    ctx.fillRect(0, -R, R, R);
    ctx.fillStyle = '#0052cc';
    ctx.fillRect(-R, 0, R, R);
    ctx.fillStyle = '#ffd400';
    ctx.fillRect(0, 0, R, R);

    ctx.strokeStyle = '#111216';
    ctx.lineWidth = Math.max(2, R * 0.08);
    ctx.beginPath();
    ctx.moveTo(-R, 0); ctx.lineTo(R, 0);
    ctx.moveTo(0, -R); ctx.lineTo(0, R);
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, R * 0.34, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = '#111216';
    ctx.lineWidth = Math.max(2, R * 0.08);
    ctx.beginPath();
    ctx.arc(0, 0, R * 0.96, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawComic(ctx, R, t) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.clip();

    ctx.fillStyle = '#ffd600';
    ctx.fillRect(-R, -R, R * 2, R * 2);

    ctx.fillStyle = 'rgba(232, 34, 44, 0.55)';
    const st = Math.max(4, R * 0.28);
    for (let y = -R; y <= R; y += st) {
      for (let x = -R; x <= R; x += st) {
        ctx.beginPath();
        ctx.arc(x, y, st * 0.24, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.fillStyle = '#e8222c';
    ctx.font = `900 ${Math.round(R * 0.72)}px "Inter Display", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.strokeStyle = '#111216';
    ctx.lineWidth = Math.max(2, R * 0.09);
    ctx.strokeText('POW', 0, R * 0.04);
    ctx.fillText('POW', 0, R * 0.04);
    ctx.restore();
  }

  function drawHopper(ctx, R, t) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.clip();

    const g = ctx.createLinearGradient(-R, -R, R, R);
    g.addColorStop(0.0, '#10b981');
    g.addColorStop(0.35, '#06b6d4');
    g.addColorStop(0.7, '#f97316');
    g.addColorStop(1.0, '#fde047');
    ctx.fillStyle = g;
    ctx.fillRect(-R, -R, R * 2, R * 2);

    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = Math.max(1.5, R * 0.05);
    ctx.beginPath();
    ctx.ellipse(0, 0, R * 0.78, R * 0.32, t * 1.2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawVinyl(ctx, R, t) {
    ctx.save();
    // Miniature spinning 12-inch vinyl LP with Braun orange center label!
    ctx.fillStyle = '#111115';
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.fill();

    ctx.rotate(t * 2.8);
    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.lineWidth = Math.max(1, R * 0.03);
    for (let k = 0.52; k <= 0.86; k += 0.16) {
      ctx.beginPath();
      ctx.arc(0, 0, R * k, -0.4, 0.8);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, R * k, Math.PI - 0.4, Math.PI + 0.8);
      ctx.stroke();
    }

    ctx.fillStyle = '#ff4d00';
    ctx.beginPath();
    ctx.arc(0, 0, R * 0.38, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.arc(0, 0, R * 0.10, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawShutterCam(ctx, R, t) {
    ctx.save();
    // Silver lens barrel + emerald/magenta multi-coated optical glass + iris blades
    ctx.fillStyle = '#e4e4e7';
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = Math.max(1.5, R * 0.05);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, R * 0.82, 0, Math.PI * 2);
    ctx.clip();

    ctx.fillStyle = '#090d16';
    ctx.fillRect(-R, -R, R * 2, R * 2);

    const g = ctx.createRadialGradient(-R * 0.28, -R * 0.28, R * 0.05, 0, 0, R * 0.85);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.35, '#10b981');
    g.addColorStop(0.75, '#2563eb');
    g.addColorStop(1, '#090d16');
    ctx.fillStyle = g;
    ctx.fillRect(-R, -R, R * 2, R * 2);
    ctx.restore();
  }

  function drawPrism(ctx, R, t) {
    ctx.save();
    ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = '#17163b';
    ctx.fillRect(-R, -R, R * 2, R * 2);

    // Rainbow dispersion wedge
    const cols = ['#ff2a55', '#ff7b00', '#ffd600', '#00d68f', '#00bbf9', '#9b5de5'];
    cols.forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      const a0 = -0.55 + i * 0.19;
      ctx.arc(0, 0, R * 1.2, a0, a0 + 0.20);
      ctx.closePath();
      ctx.fill();
    });

    // White incident beam + crystal triangle
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = Math.max(1.5, R * 0.08);
    ctx.beginPath(); ctx.moveTo(-R, R * 0.2); ctx.lineTo(-R * 0.15, 0); ctx.stroke();

    ctx.rotate(t * 0.5);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    for (let k = 0; k < 3; k++) {
      const a = -Math.PI / 2 + (k * Math.PI * 2) / 3;
      if (k === 0) ctx.moveTo(Math.cos(a) * R * 0.52, Math.sin(a) * R * 0.52);
      else ctx.lineTo(Math.cos(a) * R * 0.52, Math.sin(a) * R * 0.52);
    }
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  function drawWaxSeal(ctx, R, t) {
    ctx.save();
    const g = ctx.createRadialGradient(-R * 0.28, -R * 0.28, R * 0.08, 0, 0, R);
    g.addColorStop(0, '#f87171');
    g.addColorStop(0.35, '#dc2626');
    g.addColorStop(0.85, '#991b1b');
    g.addColorStop(1, '#450a0a');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fill();

    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = Math.max(1.5, R * 0.07);
    ctx.beginPath(); ctx.arc(0, 0, R * 0.72, 0, Math.PI * 2); ctx.stroke();

    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = t * 0.6 + (i * Math.PI) / 4;
      const rad = i % 2 === 0 ? R * 0.42 : R * 0.18;
      if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
      else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawRadar(ctx, R, t) {
    ctx.save();
    ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = '#052228';
    ctx.fillRect(-R, -R, R * 2, R * 2);

    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = Math.max(1, R * 0.045);
    ctx.beginPath(); ctx.arc(0, 0, R * 0.55, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, R * 0.88, 0, Math.PI * 2); ctx.stroke();

    const a = t * 3.2;
    ctx.strokeStyle = '#6ee7b7';
    ctx.lineWidth = Math.max(1.5, R * 0.07);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * R, Math.sin(a) * R); ctx.stroke();

    ctx.fillStyle = '#fbbf24';
    ctx.beginPath(); ctx.arc(R * 0.34, -R * 0.28, R * 0.16, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawJackpot(ctx, R, t) {
    // 3x3 Rubik's Cube miniature grid skin!
    ctx.save();
    ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-R, -R, R * 2, R * 2);
    ctx.rotate(t * 0.9);
    const cols = ['#ef4444', '#facc15', '#2563eb', '#10b981', '#ffffff', '#f97316', '#ef4444', '#2563eb', '#facc15'];
    const cell = R * 0.44;
    let k = 0;
    for (let ry = -1; ry <= 1; ry++) {
      for (let rx = -1; rx <= 1; rx++) {
        ctx.fillStyle = cols[k++];
        ctx.fillRect(rx * cell - cell * 0.42, ry * cell - cell * 0.42, cell * 0.84, cell * 0.84);
      }
    }
    ctx.restore();
  }

  function drawGashapon(ctx, R, t) {
    // Two-tone half-crystal half-coral Gashapon capsule ball!
    ctx.save();
    ctx.rotate(Math.sin(t * 2.2) * 0.35);
    ctx.beginPath(); ctx.arc(0, 0, R, Math.PI, 0); cCloseTop();
    function cCloseTop() {
      ctx.closePath();
      ctx.fillStyle = '#e0f2fe';
      ctx.fill();
    }
    ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI); ctx.closePath();
    ctx.fillStyle = '#ef4444'; ctx.fill();
    ctx.strokeStyle = '#1e293b'; ctx.lineWidth = Math.max(1.5, R * 0.08);
    ctx.beginPath(); ctx.moveTo(-R, 0); ctx.lineTo(R, 0); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, R * 0.96, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#fde047';
    ctx.beginPath(); ctx.arc(0, 0, R * 0.24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  function drawTypewriter(ctx, R, t) {
    // Vintage Brass-rimmed Ivory Glass Typewriter Keycap!
    ctx.save();
    ctx.fillStyle = '#047857';
    ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath(); ctx.arc(0, 0, R * 0.84, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fffbeb';
    ctx.beginPath(); ctx.arc(0, 0, R * 0.66, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1c1917';
    ctx.font = `900 ${Math.round(R * 0.72)}px monospace`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('A', 0, R * 0.05);
    ctx.restore();
  }

  function drawVault(ctx, R, t) {
    // Brushed Steel & 24K Brass Vault Wheel!
    ctx.save();
    ctx.fillStyle = '#334155';
    ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = Math.max(1.5, R * 0.12);
    ctx.beginPath(); ctx.arc(0, 0, R * 0.76, 0, Math.PI * 2); ctx.stroke();
    ctx.rotate(t * 2.4);
    ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = Math.max(1.5, R * 0.11);
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI * 2) / 3;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * R * 0.72, Math.sin(a) * R * 0.72); ctx.stroke();
    }
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath(); ctx.arc(0, 0, R * 0.24, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawCradle(ctx, R, t) {
    // Mirror Chrome & Gold Horizon-Reflected Sphere!
    ctx.save();
    ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.clip();
    const g = ctx.createLinearGradient(0, -R, 0, R);
    g.addColorStop(0.0, '#ffffff');
    g.addColorStop(0.45, '#cbd5e1');
    g.addColorStop(0.55, '#0f172a');
    g.addColorStop(0.75, '#f59e0b');
    g.addColorStop(1.0, '#fef08a');
    ctx.fillStyle = g;
    ctx.fillRect(-R, -R, R * 2, R * 2);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(-R * 0.32, -R * 0.36, R * 0.20, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawLetterpress(ctx, R, t) {
    // Raised 24K Brass & Vermilion Ink Stamp Block!
    ctx.save();
    ctx.fillStyle = '#dc2626';
    ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = Math.max(1.5, R * 0.10);
    ctx.strokeRect(-R * 0.56, -R * 0.56, R * 1.12, R * 1.12);
    ctx.fillStyle = '#fef08a';
    ctx.font = `900 ${Math.round(R * 0.78)}px sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('印', 0, R * 0.04);
    ctx.restore();
  }

  function drawHourglass(ctx, R, t) {
    ctx.save();
    ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = '#e0f2fe'; ctx.fillRect(-R, -R, R * 2, R * 2);
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.moveTo(-R * 0.65, -R * 0.72); ctx.lineTo(R * 0.65, -R * 0.72); ctx.lineTo(0, 0);
    ctx.lineTo(R * 0.65, R * 0.72); ctx.lineTo(-R * 0.65, R * 0.72); ctx.lineTo(0, 0);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#1c1917'; ctx.lineWidth = Math.max(1.5, R * 0.08);
    ctx.beginPath(); ctx.arc(0, 0, R * 0.94, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  function drawBilliard9(ctx, R) {
    ctx.save();
    ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = '#fffbeb'; ctx.fillRect(-R, -R, R * 2, R * 2);
    ctx.fillStyle = '#f59e0b'; ctx.fillRect(-R, -R * 0.54, R * 2, R * 1.08);
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, 0, R * 0.42, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0f172a'; ctx.font = `900 ${Math.round(R * 0.55)}px sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('9', 0, R * 0.04);
    ctx.restore();
  }

  function drawBullseye(ctx, R) {
    ctx.save();
    const cols = ['#ffffff', '#1e293b', '#0ea5e9', '#ef4444', '#facc15'];
    cols.forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.arc(0, 0, R * (1 - i * 0.19), 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore();
  }

  function drawRobotBall(ctx, R, t) {
    ctx.save();
    ctx.fillStyle = '#2563eb';
    ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-R * 0.62, -R * 0.28, R * 1.24, R * 0.48);
    ctx.fillStyle = '#fde047';
    ctx.beginPath(); ctx.arc(-R * 0.30, -R * 0.04, R * 0.16, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(R * 0.30, -R * 0.04, R * 0.16, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function draw(ctx, skin, R, t = 0, accent = '#38bdf8') {
    if (R <= 0.5) return;
    if (skin === 'glass') drawGlass(ctx, R, t);
    else if (skin === 'ink') drawInk(ctx, R, t);
    else if (skin === 'chrome') drawChrome(ctx, R, t);
    else if (skin === 'collage') drawCollage(ctx, R, t);
    else if (skin === 'lidar') drawLidar(ctx, R, t);
    else if (skin === 'clay') drawClay(ctx, R, t);
    else if (skin === 'blueprint') drawBlueprint(ctx, R, t);
    else if (skin === 'swiss') drawSwiss(ctx, R, t);
    else if (skin === 'candy') drawCandy(ctx, R, t);
    else if (skin === 'synthwave') drawSynthwave(ctx, R, t);
    else if (skin === 'bento') drawBento(ctx, R, t);
    else if (skin === 'globe') drawGlobe(ctx, R, t);
    else if (skin === 'isometric') drawIsometric(ctx, R, t);
    else if (skin === 'editorial') drawEditorial(ctx, R, t);
    else if (skin === 'fourier') drawFourier(ctx, R, t);
    else if (skin === 'livecode') drawLiveCode(ctx, R, t);
    else if (skin === 'odometer') drawOdometer(ctx, R, t);
    else if (skin === 'shatter') drawShatter(ctx, R, t);
    else if (skin === 'foil') drawFoil(ctx, R, t);
    else if (skin === 'splitflap') drawSplitFlap(ctx, R, t);
    else if (skin === 'bauhaus') drawBauhaus(ctx, R, t);
    else if (skin === 'comic') drawComic(ctx, R, t);
    else if (skin === 'hopper') drawHopper(ctx, R, t);
    else if (skin === 'vinyl') drawVinyl(ctx, R, t);
    else if (skin === 'shuttercam') drawShutterCam(ctx, R, t);
    else if (skin === 'waxseal') drawWaxSeal(ctx, R, t);
    else if (skin === 'jackpot' || skin === 'rubiks') drawJackpot(ctx, R, t);
    else if (skin === 'gashapon' || skin === 'claw') drawGashapon(ctx, R, t);
    else if (skin === 'cradle') drawCradle(ctx, R, t);
    else if (skin === 'hourglass') drawHourglass(ctx, R, t);
    else if (skin === 'snowglobe') drawGlass(ctx, R, t);
    else if (skin === 'gyro') drawVault(ctx, R, t);
    else if (skin === 'scale') drawFoil(ctx, R, t);
    else if (skin === 'metronome') drawVinyl(ctx, R, t);
    else if (skin === 'alchemy') drawCandy(ctx, R, t);
    else if (skin === 'billiard') drawBilliard9(ctx, R);
    else if (skin === 'archery') drawBullseye(ctx, R);
    else if (skin === 'robot') drawRobotBall(ctx, R, t);
    else drawDefault(ctx, R, accent);
  }

  window.CineBalls = { draw };
})();
