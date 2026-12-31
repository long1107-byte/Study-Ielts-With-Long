/* ==========================================================================
   Study IELTS With Long — assets/silk-materials.js
   Unified Atmospheric Silk Background Engine + 16-Asset Transparent Studio
   Zero external dependencies · Strict ES6+ · Tricolor palette only:
     Royal Blue #0656EC · Blue Light #2E85FF · Blue Deep #042A82 · Blue Dark #071F59
     Crimson Red #E61C2E · Red Bright #FF2A3E · Red Deep #B30D1D
     Pure White #FFFFFF · Ice #EEF5FF
   ========================================================================== */
(function (global) {
  'use strict';

  /* ------------------------------------------------------------------------
     1. STRICT TRICOLOR PALETTE & COLOR HELPERS
     ------------------------------------------------------------------------ */
  const HEX = Object.freeze({
    blue: '#0656EC',
    blueLight: '#2E85FF',
    blueDeep: '#042A82',
    blueDark: '#071F59',
    red: '#E61C2E',
    redBright: '#FF2A3E',
    redDeep: '#B30D1D',
    white: '#FFFFFF',
    ice: '#EEF5FF',
  });

  const RGB = Object.freeze({
    blue: [6, 86, 236],
    blueLight: [46, 133, 255],
    blueDeep: [4, 42, 130],
    blueDark: [7, 31, 89],
    red: [230, 28, 46],
    redBright: [255, 42, 62],
    redDeep: [179, 13, 29],
    white: [255, 255, 255],
    ice: [238, 245, 255],
  });

  const FONT_SANS = "'Be Vietnam Pro', 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
  const FONT_MONO = "'IBM Plex Mono', ui-monospace, SFMono-Regular, Menlo, monospace";

  function rgba(rgb, alpha) {
    const a = Math.max(0, Math.min(1, alpha));
    return `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${a.toFixed(4)})`;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function lerpRgb(c1, c2, t) {
    const u = clamp(t, 0, 1);
    return [
      Math.round(c1[0] + (c2[0] - c1[0]) * u),
      Math.round(c1[1] + (c2[1] - c1[1]) * u),
      Math.round(c1[2] + (c2[2] - c1[2]) * u),
    ];
  }

  function easeOutCubic(t) {
    const u = 1 - clamp(t, 0, 1);
    return 1 - u * u * u;
  }

  function prefersReducedMotion() {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function resolvePaletteColor(value, fallback) {
    const allowed = Object.values(HEX);
    const s = String(value || '').trim().toUpperCase();
    return allowed.includes(s) ? s : fallback;
  }

  /* ------------------------------------------------------------------------
     2. SHARED CANVAS GEOMETRY & TYPOGRAPHY PRIMITIVES
     ------------------------------------------------------------------------ */
  function rrect(ctx, x, y, w, h, radius) {
    let tl, tr, br, bl;
    if (Array.isArray(radius)) {
      tl = radius[0] || 0;
      tr = radius[1] || 0;
      br = radius[2] || 0;
      bl = radius[3] || 0;
    } else {
      tl = tr = br = bl = Math.max(0, radius || 0);
    }
    const maxR = Math.min(w, h) * 0.5;
    tl = Math.min(tl, maxR);
    tr = Math.min(tr, maxR);
    br = Math.min(br, maxR);
    bl = Math.min(bl, maxR);

    ctx.beginPath();
    ctx.moveTo(x + tl, y);
    ctx.lineTo(x + w - tr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + tr);
    ctx.lineTo(x + w, y + h - br);
    ctx.quadraticCurveTo(x + w, y + h, x + w - br, y + h);
    ctx.lineTo(x + bl, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - bl);
    ctx.lineTo(x, y + tl);
    ctx.quadraticCurveTo(x, y, x + tl, y);
    ctx.closePath();
  }

  function clearShadow(ctx) {
    ctx.shadowColor = 'rgba(4,42,130,0)';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
  }

  function applySoftShadow(ctx, enabled, tone, level) {
    if (!enabled) {
      clearShadow(ctx);
      return;
    }
    const strength = level || 'md';
    const isBlueBg = tone === 'on-blue';
    if (strength === 'sm') {
      ctx.shadowColor = isBlueBg ? rgba(RGB.blueDark, 0.28) : rgba(RGB.blueDeep, 0.14);
      ctx.shadowBlur = 12;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 5;
    } else if (strength === 'lg') {
      ctx.shadowColor = isBlueBg ? rgba(RGB.blueDark, 0.38) : rgba(RGB.blueDeep, 0.2);
      ctx.shadowBlur = 28;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 12;
    } else {
      ctx.shadowColor = isBlueBg ? rgba(RGB.blueDark, 0.34) : rgba(RGB.blueDeep, 0.17);
      ctx.shadowBlur = 20;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 8;
    }
  }

  function fitFont(ctx, text, maxWidth, startPx, minPx, weight, family) {
    const fam = family || FONT_SANS;
    const wt = weight || 800;
    let size = startPx;
    const str = String(text == null ? '' : text);
    while (size > minPx) {
      ctx.font = `${wt} ${size}px ${fam}`;
      if (ctx.measureText(str).width <= maxWidth) break;
      size -= 1;
    }
    ctx.font = `${wt} ${Math.max(minPx, size)}px ${fam}`;
    return Math.max(minPx, size);
  }

  function drawSoftSparkle(ctx, cx, cy, r, colorHex, alpha, rotation) {
    const a = alpha == null ? 1 : alpha;
    const rot = rotation || 0;
    const inner = r * 0.22;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.globalAlpha *= a;

    // Soft bloom halo behind the star
    const rgb = colorHex === HEX.white ? RGB.white
      : colorHex === HEX.ice ? RGB.ice
      : colorHex === HEX.blue ? RGB.blue
      : colorHex === HEX.blueLight ? RGB.blueLight
      : colorHex === HEX.blueDeep ? RGB.blueDeep
      : colorHex === HEX.redBright ? RGB.redBright
      : colorHex === HEX.redDeep ? RGB.redDeep
      : RGB.red;
    const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 1.45);
    halo.addColorStop(0, rgba(rgb, 0.42));
    halo.addColorStop(0.55, rgba(rgb, 0.12));
    halo.addColorStop(1, rgba(rgb, 0));
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.45, 0, Math.PI * 2);
    ctx.fill();

    // 4-point concave silk sparkle
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.quadraticCurveTo(inner * 0.65, -inner * 0.65, r, 0);
    ctx.quadraticCurveTo(inner * 0.65, inner * 0.65, 0, r);
    ctx.quadraticCurveTo(-inner * 0.65, inner * 0.65, -r, 0);
    ctx.quadraticCurveTo(-inner * 0.65, -inner * 0.65, 0, -r);
    ctx.closePath();
    ctx.fillStyle = colorHex || HEX.red;
    ctx.fill();

    // Crisp center dot
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(0.9, r * 0.13), 0, Math.PI * 2);
    ctx.fillStyle = rgba(RGB.white, colorHex === HEX.white ? 0.98 : 0.85);
    ctx.fill();
    ctx.restore();
  }

  function cubicPoint(p0, p1, p2, p3, t) {
    const mt = 1 - t;
    const mt2 = mt * mt;
    const t2 = t * t;
    const a = mt2 * mt;
    const b = 3 * mt2 * t;
    const c = 3 * mt * t2;
    const d = t2 * t;
    return [
      a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0],
      a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1],
    ];
  }

  function drawMiniSilkRibbon(ctx, x, y, w, h, tone, alpha) {
    const isBlueBg = tone === 'on-blue';
    const a = alpha == null ? 0.22 : alpha;
    ctx.save();
    const count = 9;
    for (let i = 0; i < count; i++) {
      const f = i / (count - 1);
      const yOff = (f - 0.5) * h * 0.42;
      const p0 = [x - w * 0.08, y + h * 0.85 + yOff * 0.7];
      const p1 = [x + w * 0.28, y + h * 0.15 - yOff * 1.1];
      const p2 = [x + w * 0.68, y + h * 0.95 + yOff * 1.25];
      const p3 = [x + w * 1.08, y + h * 0.18 - yOff * 0.6];
      const col = isBlueBg
        ? lerpRgb(RGB.ice, f > 0.62 ? RGB.redBright : RGB.blueLight, f)
        : lerpRgb(RGB.blue, f > 0.6 ? RGB.red : RGB.blueLight, f);
      ctx.beginPath();
      ctx.moveTo(p0[0], p0[1]);
      ctx.bezierCurveTo(p1[0], p1[1], p2[0], p2[1], p3[0], p3[1]);
      ctx.strokeStyle = rgba(col, a * (0.45 + 0.55 * Math.sin(f * Math.PI)));
      ctx.lineWidth = i === 4 ? 1.5 : 0.9;
      ctx.stroke();
    }
    ctx.restore();
  }

  /* ------------------------------------------------------------------------
     3. ATMOSPHERIC SILK BACKGROUND ENGINE
     (Transparent over lower-bg-light.jpg / lower-bg-dark.jpg — NO opaque base!)
     ------------------------------------------------------------------------ */
  function drawAuroraGlow(ctx, cx, cy, rx, ry, rgb, peakAlpha, angle) {
    if (peakAlpha <= 0.001 || rx <= 1 || ry <= 1) return;
    ctx.save();
    ctx.translate(cx, cy);
    if (angle) ctx.rotate(angle);
    ctx.scale(1, ry / rx);
    const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
    grad.addColorStop(0, rgba(rgb, peakAlpha));
    grad.addColorStop(0.42, rgba(rgb, peakAlpha * 0.45));
    grad.addColorStop(0.75, rgba(rgb, peakAlpha * 0.12));
    grad.addColorStop(1, rgba(rgb, 0));
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawSoftGlobeWatermark(ctx, cx, cy, radius, rgb, alpha, phase) {
    if (radius <= 8 || alpha <= 0.002) return;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.18 + Math.sin(phase) * 0.03);

    // Subtle interior sphere haze
    const fillGrad = ctx.createRadialGradient(-radius * 0.25, -radius * 0.28, radius * 0.05, 0, 0, radius);
    fillGrad.addColorStop(0, rgba(rgb, alpha * 0.35));
    fillGrad.addColorStop(0.7, rgba(rgb, alpha * 0.12));
    fillGrad.addColorStop(1, rgba(rgb, 0));
    ctx.fillStyle = fillGrad;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();

    // Outer meridian ring
    ctx.strokeStyle = rgba(rgb, alpha * 0.95);
    ctx.lineWidth = Math.max(1, radius * 0.0065);
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();

    // Latitude ellipses
    const latLevels = [-0.62, -0.31, 0, 0.31, 0.62];
    for (let i = 0; i < latLevels.length; i++) {
      const lv = latLevels[i];
      const ry = radius * lv;
      const rx = Math.sqrt(Math.max(0, radius * radius - ry * ry));
      if (rx < 4) continue;
      ctx.beginPath();
      ctx.strokeStyle = rgba(rgb, alpha * (lv === 0 ? 0.8 : 0.48));
      ctx.lineWidth = lv === 0 ? Math.max(0.9, radius * 0.0055) : Math.max(0.7, radius * 0.0038);
      ctx.ellipse(0, ry, rx, rx * 0.14, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Longitude ellipses gently rotating
    const meridians = 4;
    for (let j = 0; j < meridians; j++) {
      const ang = (j / meridians) * Math.PI + phase * 0.18;
      const rx = Math.abs(Math.cos(ang)) * radius;
      if (rx < 3) continue;
      ctx.beginPath();
      ctx.strokeStyle = rgba(rgb, alpha * (0.42 + 0.3 * Math.abs(Math.sin(ang))));
      ctx.lineWidth = Math.max(0.7, radius * 0.004);
      ctx.ellipse(0, 0, rx, radius, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Subtle orbital halo ring
    ctx.save();
    ctx.rotate(0.42);
    ctx.beginPath();
    ctx.strokeStyle = rgba(rgb, alpha * 0.55);
    ctx.setLineDash([4, 9]);
    ctx.lineWidth = Math.max(0.8, radius * 0.0045);
    ctx.ellipse(0, 0, radius * 1.18, radius * 0.3, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    ctx.restore();
  }

  function drawCurvedDotArc(ctx, p0, p1, p2, p3, count, rgb, alpha, phase, sizeScale) {
    const sScale = sizeScale || 1;
    ctx.save();
    for (let i = 0; i < count; i++) {
      const u = i / Math.max(1, count - 1);
      // Gentle travelling wave along the arc
      const pt = cubicPoint(p0, p1, p2, p3, u);
      const env = Math.sin(u * Math.PI);
      const shimmer = 0.62 + 0.38 * Math.sin(phase * 1.4 - u * 5.2);
      const r = (1.1 + env * 2.1) * sScale;
      const dotAlpha = alpha * env * shimmer;
      if (dotAlpha <= 0.01) continue;
      ctx.beginPath();
      ctx.arc(pt[0], pt[1], r, 0, Math.PI * 2);
      ctx.fillStyle = rgba(rgb, dotAlpha);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawSilkFilamentBundle(ctx, cfg) {
    const strands = cfg.strands || 28;
    const p0 = cfg.p0;
    const p1 = cfg.p1;
    const p2 = cfg.p2;
    const p3 = cfg.p3;
    const spreadStart = cfg.spreadStart || 36;
    const spreadMid1 = cfg.spreadMid1 || 88;
    const spreadMid2 = cfg.spreadMid2 || 72;
    const spreadEnd = cfg.spreadEnd || 34;
    const rgbA = cfg.rgbA || RGB.blue;
    const rgbB = cfg.rgbB || RGB.red;
    const rgbHighlight = cfg.rgbHighlight || RGB.white;
    const baseAlpha = cfg.alpha == null ? 0.24 : cfg.alpha;
    const lineWidth = cfg.lineWidth || 1.05;
    const phase = cfg.phase || 0;
    const twistFreq = cfg.twistFreq || 1.35;
    const angleBias = cfg.angleBias == null ? 1 : cfg.angleBias;
    const blendMode = cfg.blendMode || 'source-over';

    ctx.save();
    ctx.globalCompositeOperation = blendMode;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (let i = 0; i < strands; i++) {
      const u = strands === 1 ? 0 : i / (strands - 1);
      const k = u * 2 - 1; // -1 .. 1
      const env = Math.sin(u * Math.PI); // peaks in middle strands

      const wave0 = Math.sin(phase + k * twistFreq * 1.1) * 0.22;
      const wave1 = Math.sin(phase * 1.0 + k * twistFreq * 1.8 + 0.9);
      const wave2 = Math.cos(phase * 0.95 + k * twistFreq * 1.65 - 0.6);
      const wave3 = Math.sin(phase + k * twistFreq + 1.8) * 0.26;

      const s0x = p0[0] + k * spreadStart * 0.26 * angleBias;
      const s0y = p0[1] + k * spreadStart + wave0 * 14;

      const s1x = p1[0] + k * spreadMid1 * 0.48 * angleBias + wave1 * 12;
      const s1y = p1[1] + k * spreadMid1 * 0.85 + wave1 * 16;

      const s2x = p2[0] - k * spreadMid2 * 0.44 * angleBias + wave2 * 10;
      const s2y = p2[1] - k * spreadMid2 * 0.82 + wave2 * 18;

      const s3x = p3[0] + k * spreadEnd * 0.22 * angleBias;
      const s3y = p3[1] + k * spreadEnd + wave3 * 12;

      const isCore = i === Math.floor(strands * 0.46) || i === Math.floor(strands * 0.56);
      const mixT = clamp(u * 0.9 + Math.sin(phase * 0.5 + u * 2.2) * 0.1, 0, 1);
      const baseCol = isCore ? lerpRgb(rgbA, rgbHighlight, 0.55) : lerpRgb(rgbA, rgbB, mixT);
      const strandAlpha = baseAlpha * (0.28 + 0.72 * Math.pow(env, 0.75)) * (isCore ? 1.38 : 1);

      // Subtle gradient along filament length so ends dissolve seamlessly
      const grad = ctx.createLinearGradient(s0x, s0y, s3x, s3y);
      grad.addColorStop(0, rgba(baseCol, strandAlpha * 0.12));
      grad.addColorStop(0.22, rgba(baseCol, strandAlpha * 0.92));
      grad.addColorStop(0.55, rgba(lerpRgb(baseCol, rgbHighlight, isCore ? 0.42 : 0.18), strandAlpha));
      grad.addColorStop(0.84, rgba(lerpRgb(baseCol, rgbB, 0.28), strandAlpha * 0.82));
      grad.addColorStop(1, rgba(baseCol, strandAlpha * 0.08));

      ctx.beginPath();
      ctx.moveTo(s0x, s0y);
      ctx.bezierCurveTo(s1x, s1y, s2x, s2y, s3x, s3y);
      ctx.strokeStyle = grad;
      ctx.lineWidth = isCore ? lineWidth * 1.65 : lineWidth * (0.68 + env * 0.58);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawSculptedSilkWave(ctx, cfg) {
    const top = cfg.top;
    const bot = cfg.bot;
    const fillStart = cfg.fillStart || RGB.white;
    const fillMid = cfg.fillMid || RGB.blueLight;
    const fillEnd = cfg.fillEnd || RGB.blue;
    const alpha = cfg.alpha == null ? 0.16 : cfg.alpha;
    const rimRgb = cfg.rimRgb || RGB.white;
    const rimAlpha = cfg.rimAlpha == null ? 0.28 : cfg.rimAlpha;
    const rimWidth = cfg.rimWidth || 1.4;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(top[0][0], top[0][1]);
    ctx.bezierCurveTo(top[1][0], top[1][1], top[2][0], top[2][1], top[3][0], top[3][1]);
    ctx.lineTo(bot[3][0], bot[3][1]);
    ctx.bezierCurveTo(bot[2][0], bot[2][1], bot[1][0], bot[1][1], bot[0][0], bot[0][1]);
    ctx.closePath();

    const grad = ctx.createLinearGradient(top[0][0], top[0][1], bot[3][0], bot[3][1]);
    grad.addColorStop(0, rgba(fillStart, alpha * 0.08));
    grad.addColorStop(0.28, rgba(fillStart, alpha * 0.95));
    grad.addColorStop(0.58, rgba(fillMid, alpha * 0.68));
    grad.addColorStop(0.85, rgba(fillEnd, alpha * 0.34));
    grad.addColorStop(1, rgba(fillEnd, 0));
    ctx.fillStyle = grad;
    ctx.fill();

    // Specular silk crest edge
    if (rimAlpha > 0.005) {
      const rimGrad = ctx.createLinearGradient(top[0][0], top[0][1], top[3][0], top[3][1]);
      rimGrad.addColorStop(0, rgba(rimRgb, 0));
      rimGrad.addColorStop(0.24, rgba(rimRgb, rimAlpha * 0.85));
      rimGrad.addColorStop(0.56, rgba(rimRgb, rimAlpha));
      rimGrad.addColorStop(0.88, rgba(rimRgb, rimAlpha * 0.45));
      rimGrad.addColorStop(1, rgba(rimRgb, 0));
      ctx.beginPath();
      ctx.moveTo(top[0][0], top[0][1]);
      ctx.bezierCurveTo(top[1][0], top[1][1], top[2][0], top[2][1], top[3][0], top[3][1]);
      ctx.strokeStyle = rimGrad;
      ctx.lineWidth = rimWidth;
      ctx.stroke();
    }
    ctx.restore();
  }

  function renderBackgroundScene(ctx, W, H, theme, layout, phase) {
    // CRITICAL: Always clear to pure transparency so lower-bg-light.jpg / lower-bg-dark.jpg shines through
    ctx.clearRect(0, 0, W, H);
    if (W < 4 || H < 4) return;

    const isDark = theme === 'dark';
    const minDim = Math.min(W, H);
    const amp = clamp(H * 0.02, 10, 22);
    const s1 = Math.sin(phase) * amp;
    const c1 = Math.cos(phase) * amp;
    const s2 = Math.sin(phase * 0.85 + 1.4) * amp * 0.82;
    const c2 = Math.cos(phase * 0.72 + 0.7) * amp * 0.74;

    // 1. Subtle atmospheric aurora blooms (kept gentle to preserve underlying photo detail)
    if (isDark) {
      drawAuroraGlow(ctx, W * 0.16 + c1 * 0.6, H * 0.24 + s1 * 0.5, W * 0.36, H * 0.34, RGB.blueLight, 0.13, -0.2);
      drawAuroraGlow(ctx, W * 0.84 - c2 * 0.5, H * 0.72 + s2 * 0.4, W * 0.34, H * 0.32, RGB.redBright, 0.12, 0.18);
      drawAuroraGlow(ctx, W * 0.56, H * 0.46 + s1 * 0.35, W * 0.28, H * 0.25, RGB.ice, 0.06, 0);
    } else {
      drawAuroraGlow(ctx, W * 0.15 + c1 * 0.5, H * 0.22 + s1 * 0.4, W * 0.35, H * 0.3, RGB.blueLight, 0.09, -0.15);
      drawAuroraGlow(ctx, W * 0.86 - c2 * 0.5, H * 0.74 + s2 * 0.4, W * 0.32, H * 0.3, RGB.red, 0.07, 0.16);
      drawAuroraGlow(ctx, W * 0.52, H * 0.38, W * 0.3, H * 0.24, RGB.white, 0.14, 0);
    }

    // 2. Soft globe watermark
    if (layout === 'glass-curves') {
      drawSoftGlobeWatermark(
        ctx, W * 0.76 + c1 * 0.25, H * 0.46 + s1 * 0.2,
        minDim * 0.34, isDark ? RGB.ice : RGB.blueDeep, isDark ? 0.09 : 0.065, phase
      );
    } else if (layout === 'luminous-waves') {
      drawSoftGlobeWatermark(
        ctx, W * 0.82 + c2 * 0.2, H * 0.3 + s1 * 0.2,
        minDim * 0.26, isDark ? RGB.blueLight : RGB.blue, isDark ? 0.085 : 0.06, phase
      );
    } else {
      drawSoftGlobeWatermark(
        ctx, W * 0.8 + c1 * 0.2, H * 0.28 + s2 * 0.2,
        minDim * 0.29, isDark ? RGB.white : RGB.blueDeep, isDark ? 0.08 : 0.06, phase
      );
    }

    // 3. Layout-specific sculpted silk folds, filament bundles & orbital dot arcs
    if (layout === 'luminous-waves') {
      // Rolling horizontal translucent silk waves
      drawSculptedSilkWave(ctx, {
        top: [[-W * 0.08, H * 0.62 + s1], [W * 0.28, H * 0.46 - c1], [W * 0.66, H * 0.76 + s2], [W * 1.08, H * 0.52 - s1 * 0.6]],
        bot: [[-W * 0.08, H * 0.94 + s2 * 0.4], [W * 0.32, H * 0.76 + c1 * 0.6], [W * 0.68, H * 1.02], [W * 1.08, H * 0.82]],
        fillStart: isDark ? RGB.ice : RGB.white,
        fillMid: isDark ? RGB.blueLight : RGB.blueLight,
        fillEnd: isDark ? RGB.blue : RGB.blue,
        alpha: isDark ? 0.14 : 0.16,
        rimRgb: isDark ? RGB.white : RGB.white,
        rimAlpha: isDark ? 0.32 : 0.36,
        rimWidth: 1.5,
      });
      drawSculptedSilkWave(ctx, {
        top: [[-W * 0.06, H * 0.74 - s2 * 0.7], [W * 0.34, H * 0.84 + s1], [W * 0.68, H * 0.54 - c2], [W * 1.06, H * 0.68 + s2 * 0.6]],
        bot: [[-W * 0.06, H * 1.04], [W * 0.36, H * 1.08], [W * 0.72, H * 0.88], [W * 1.06, H * 0.98]],
        fillStart: isDark ? RGB.redBright : RGB.red,
        fillMid: isDark ? RGB.blueLight : RGB.blue,
        fillEnd: isDark ? RGB.blueDark : RGB.blueDeep,
        alpha: isDark ? 0.12 : 0.085,
        rimRgb: isDark ? RGB.redBright : RGB.red,
        rimAlpha: isDark ? 0.28 : 0.18,
        rimWidth: 1.25,
      });

      drawSilkFilamentBundle(ctx, {
        strands: 30,
        p0: [-W * 0.08, H * 0.56 + s1 * 0.7],
        p1: [W * 0.3, H * 0.38 - c1],
        p2: [W * 0.68, H * 0.72 + s2],
        p3: [W * 1.08, H * 0.44 - s1 * 0.5],
        spreadStart: H * 0.055,
        spreadMid1: H * 0.12,
        spreadMid2: H * 0.1,
        spreadEnd: H * 0.06,
        rgbA: isDark ? RGB.white : RGB.blue,
        rgbB: isDark ? RGB.blueLight : RGB.blueLight,
        rgbHighlight: RGB.white,
        alpha: isDark ? 0.24 : 0.21,
        lineWidth: 1.05,
        phase,
        blendMode: isDark ? 'screen' : 'source-over',
      });
      drawSilkFilamentBundle(ctx, {
        strands: 26,
        p0: [-W * 0.08, H * 0.78 - s2 * 0.6],
        p1: [W * 0.36, H * 0.82 + s1 * 0.9],
        p2: [W * 0.66, H * 0.48 - c2 * 0.9],
        p3: [W * 1.08, H * 0.66 + s2 * 0.5],
        spreadStart: H * 0.04,
        spreadMid1: H * 0.095,
        spreadMid2: H * 0.095,
        spreadEnd: H * 0.048,
        rgbA: isDark ? RGB.redBright : RGB.red,
        rgbB: isDark ? RGB.ice : RGB.blue,
        rgbHighlight: isDark ? RGB.white : RGB.redBright,
        alpha: isDark ? 0.22 : 0.16,
        lineWidth: 0.95,
        phase: phase + 1.2,
        twistFreq: 1.55,
        blendMode: isDark ? 'screen' : 'source-over',
      });

      drawCurvedDotArc(
        ctx,
        [W * 0.08, H * 0.24 + s1 * 0.4], [W * 0.32, H * 0.08], [W * 0.66, H * 0.14], [W * 0.92, H * 0.34 - s2 * 0.3],
        26, isDark ? RGB.ice : RGB.blue, isDark ? 0.28 : 0.18, phase, 0.9
      );
      drawCurvedDotArc(
        ctx,
        [W * 0.14, H * 0.86], [W * 0.4, H * 0.68], [W * 0.7, H * 0.82], [W * 0.95, H * 0.56],
        20, isDark ? RGB.redBright : RGB.red, isDark ? 0.28 : 0.17, phase + 2, 0.85
      );
    } else if (layout === 'glass-curves') {
      // Sculpted architectural crescent glass folds
      drawSculptedSilkWave(ctx, {
        top: [[-W * 0.06, H * 0.18 + s1 * 0.5], [W * 0.26, H * 0.06 - c1 * 0.6], [W * 0.56, H * 0.58 + s2 * 0.8], [W * 0.74, H * 1.08]],
        bot: [[-W * 0.14, H * 0.48 + s2 * 0.4], [W * 0.14, H * 0.38], [W * 0.34, H * 0.78], [W * 0.42, H * 1.12]],
        fillStart: isDark ? RGB.white : RGB.white,
        fillMid: isDark ? RGB.blueLight : RGB.ice,
        fillEnd: isDark ? RGB.blueDeep : RGB.blueLight,
        alpha: isDark ? 0.14 : 0.18,
        rimRgb: isDark ? RGB.white : RGB.white,
        rimAlpha: isDark ? 0.36 : 0.4,
        rimWidth: 1.6,
      });
      drawSculptedSilkWave(ctx, {
        top: [[W * 1.08, H * 0.1 - s2 * 0.4], [W * 0.72, H * 0.24 + c2 * 0.6], [W * 0.44, H * 0.72 - s1 * 0.5], [W * 0.28, H * 1.08]],
        bot: [[W * 1.12, H * 0.42], [W * 0.82, H * 0.54], [W * 0.64, H * 0.88], [W * 0.58, H * 1.12]],
        fillStart: isDark ? RGB.ice : RGB.white,
        fillMid: isDark ? RGB.redBright : RGB.blueLight,
        fillEnd: isDark ? RGB.blueDark : RGB.blue,
        alpha: isDark ? 0.11 : 0.11,
        rimRgb: isDark ? RGB.blueLight : RGB.blueLight,
        rimAlpha: isDark ? 0.28 : 0.22,
        rimWidth: 1.2,
      });

      drawSilkFilamentBundle(ctx, {
        strands: 28,
        p0: [-W * 0.06, H * 0.12 + s1 * 0.6],
        p1: [W * 0.3, H * 0.16 - c1 * 0.8],
        p2: [W * 0.54, H * 0.62 + s2],
        p3: [W * 0.84, H * 1.08],
        spreadStart: H * 0.04,
        spreadMid1: H * 0.088,
        spreadMid2: H * 0.08,
        spreadEnd: H * 0.05,
        rgbA: isDark ? RGB.white : RGB.blue,
        rgbB: isDark ? RGB.blueLight : RGB.blueDeep,
        rgbHighlight: RGB.white,
        alpha: isDark ? 0.24 : 0.19,
        lineWidth: 1.0,
        phase,
        angleBias: 0.75,
        blendMode: isDark ? 'screen' : 'source-over',
      });
      drawSilkFilamentBundle(ctx, {
        strands: 26,
        p0: [W * 1.08, H * 0.2 - s2 * 0.5],
        p1: [W * 0.76, H * 0.22 + c2 * 0.7],
        p2: [W * 0.56, H * 0.68 - s1 * 0.7],
        p3: [W * 0.34, H * 1.08],
        spreadStart: H * 0.036,
        spreadMid1: H * 0.075,
        spreadMid2: H * 0.075,
        spreadEnd: H * 0.042,
        rgbA: isDark ? RGB.redBright : RGB.red,
        rgbB: isDark ? RGB.white : RGB.blueLight,
        rgbHighlight: RGB.white,
        alpha: isDark ? 0.2 : 0.14,
        lineWidth: 0.92,
        phase: phase + 1.8,
        angleBias: -0.75,
        blendMode: isDark ? 'screen' : 'source-over',
      });

      drawCurvedDotArc(
        ctx,
        [W * 0.52, H * 0.12], [W * 0.78, H * 0.06], [W * 0.96, H * 0.32], [W * 0.88, H * 0.74],
        24, isDark ? RGB.ice : RGB.blue, isDark ? 0.25 : 0.16, phase, 0.95
      );
      drawCurvedDotArc(
        ctx,
        [W * 0.08, H * 0.56], [W * 0.24, H * 0.78], [W * 0.52, H * 0.88], [W * 0.76, H * 0.82],
        18, isDark ? RGB.redBright : RGB.red, isDark ? 0.26 : 0.16, phase + 1.4, 0.85
      );
    } else {
      // Default: 'silk-ribbons' — sweeping asymmetric Royal Blue & Crimson 32-strand silk ribbons
      drawSculptedSilkWave(ctx, {
        top: [[-W * 0.08, H * 0.76 + s1 * 0.7], [W * 0.24, H * 0.48 - c1], [W * 0.62, H * 0.26 + s2 * 0.8], [W * 1.08, H * 0.44 - s1 * 0.6]],
        bot: [[-W * 0.08, H * 0.98], [W * 0.28, H * 0.8 + c1 * 0.6], [W * 0.68, H * 0.6 + s2 * 0.5], [W * 1.08, H * 0.78]],
        fillStart: isDark ? RGB.blueLight : RGB.white,
        fillMid: isDark ? RGB.ice : RGB.blueLight,
        fillEnd: isDark ? RGB.blue : RGB.blue,
        alpha: isDark ? 0.12 : 0.15,
        rimRgb: isDark ? RGB.white : RGB.white,
        rimAlpha: isDark ? 0.34 : 0.38,
        rimWidth: 1.5,
      });

      // Primary 32-strand royal blue / white silk bundle sweeping lower-left → upper-right
      drawSilkFilamentBundle(ctx, {
        strands: 32,
        p0: [-W * 0.08, H * 0.84 + s1 * 0.6],
        p1: [W * 0.26, H * 0.62 - c1],
        p2: [W * 0.62, H * 0.22 + s2],
        p3: [W * 1.08, H * 0.38 - s1 * 0.5],
        spreadStart: H * 0.06,
        spreadMid1: H * 0.14,
        spreadMid2: H * 0.115,
        spreadEnd: H * 0.065,
        rgbA: isDark ? RGB.white : RGB.blue,
        rgbB: isDark ? RGB.blueLight : RGB.blueLight,
        rgbHighlight: RGB.white,
        alpha: isDark ? 0.25 : 0.22,
        lineWidth: 1.05,
        phase,
        twistFreq: 1.35,
        blendMode: isDark ? 'screen' : 'source-over',
      });

      // Secondary 28-strand crimson / accent silk bundle weaving upper-left → lower-right
      drawSilkFilamentBundle(ctx, {
        strands: 28,
        p0: [-W * 0.08, H * 0.26 - s2 * 0.5],
        p1: [W * 0.28, H * 0.16 + c2 * 0.8],
        p2: [W * 0.68, H * 0.78 - s1 * 0.85],
        p3: [W * 1.08, H * 0.68 + s2 * 0.6],
        spreadStart: H * 0.044,
        spreadMid1: H * 0.105,
        spreadMid2: H * 0.1,
        spreadEnd: H * 0.052,
        rgbA: isDark ? RGB.redBright : RGB.red,
        rgbB: isDark ? RGB.ice : RGB.blue,
        rgbHighlight: isDark ? RGB.white : RGB.redBright,
        alpha: isDark ? 0.22 : 0.165,
        lineWidth: 0.96,
        phase: phase + 2.1,
        twistFreq: 1.5,
        blendMode: isDark ? 'screen' : 'source-over',
      });

      // Accent upper fold
      drawSculptedSilkWave(ctx, {
        top: [[W * 0.18, -H * 0.08], [W * 0.42, H * 0.16 + s2 * 0.5], [W * 0.76, H * 0.1 - c2 * 0.5], [W * 1.08, H * 0.24]],
        bot: [[W * 0.12, H * 0.06], [W * 0.4, H * 0.3], [W * 0.74, H * 0.26], [W * 1.08, H * 0.42]],
        fillStart: isDark ? RGB.redBright : RGB.white,
        fillMid: isDark ? RGB.blueLight : RGB.ice,
        fillEnd: isDark ? RGB.blueDark : RGB.blueLight,
        alpha: isDark ? 0.08 : 0.12,
        rimRgb: isDark ? RGB.ice : RGB.white,
        rimAlpha: isDark ? 0.24 : 0.28,
        rimWidth: 1.15,
      });

      // Curved dot arcs
      drawCurvedDotArc(
        ctx,
        [W * 0.06, H * 0.42 + s1 * 0.4], [W * 0.28, H * 0.14], [W * 0.64, H * 0.12], [W * 0.9, H * 0.44 - s2 * 0.3],
        28, isDark ? RGB.white : RGB.blue, isDark ? 0.27 : 0.17, phase, 0.92
      );
      drawCurvedDotArc(
        ctx,
        [W * 0.16, H * 0.9], [W * 0.44, H * 0.76], [W * 0.74, H * 0.58], [W * 0.94, H * 0.28],
        22, isDark ? RGB.redBright : RGB.red, isDark ? 0.28 : 0.17, phase + 1.6, 0.85
      );
    }
  }

  function mountBackground(canvas, opts) {
    if (!canvas || typeof canvas.getContext !== 'function') {
      return {
        setTheme() {},
        setLayout() {},
        pause() {},
        resume() {},
        destroy() {},
      };
    }

    const ctx = canvas.getContext('2d', { alpha: true });
    const options = opts || {};
    const docTheme = (typeof document !== 'undefined' && document.documentElement)
      ? document.documentElement.getAttribute('data-theme')
      : null;

    let theme = options.theme || (docTheme === 'dark' ? 'dark' : 'light');
    let layout = options.layout || 'silk-ribbons';
    let manualPaused = Boolean(options.paused);
    let inViewport = true;
    let docHidden = typeof document !== 'undefined' ? Boolean(document.hidden) : false;
    let reduced = prefersReducedMotion();
    let destroyed = false;

    let width = 0;
    let height = 0;
    let rafId = null;
    let lastDrawTime = 0;
    let startTime = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const PERIOD_MS = 18000;
    const MIN_FRAME_DELTA = 30; // Smooth ~33fps calm atmospheric drift

    function syncSize() {
      const parent = canvas.parentElement || document.body || canvas;
      const rect = parent ? parent.getBoundingClientRect() : canvas.getBoundingClientRect();
      const cssW = Math.max(1, Math.round(rect.width || window.innerWidth || 1280));
      const cssH = Math.max(1, Math.round(rect.height || window.innerHeight || 720));
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      const targetW = Math.round(cssW * dpr);
      const targetH = Math.round(cssH * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH || width !== cssW || height !== cssH) {
        canvas.width = targetW;
        canvas.height = targetH;
        canvas.style.width = `${cssW}px`;
        canvas.style.height = `${cssH}px`;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        width = cssW;
        height = cssH;
      }
    }

    function drawFrame(now) {
      if (destroyed) return;
      syncSize();
      const elapsed = Math.max(0, (now - startTime) % PERIOD_MS);
      const phase = reduced ? 0.35 : (elapsed / PERIOD_MS) * Math.PI * 2;
      renderBackgroundScene(ctx, width, height, theme, layout, phase);
      lastDrawTime = now;
    }

    function canAnimate() {
      return !destroyed && !manualPaused && !docHidden && inViewport && !reduced;
    }

    function stopLoop() {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    function tick(now) {
      if (!canAnimate()) {
        rafId = null;
        return;
      }
      if (now - lastDrawTime >= MIN_FRAME_DELTA) {
        drawFrame(now);
      }
      rafId = requestAnimationFrame(tick);
    }

    function startLoop() {
      if (destroyed) return;
      const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
      if (reduced) {
        stopLoop();
        drawFrame(now);
        return;
      }
      if (!canAnimate()) return;
      if (rafId === null) {
        lastDrawTime = 0;
        rafId = requestAnimationFrame(tick);
      }
    }

    // Observers & listeners
    let resizeObs = null;
    const observeTarget = canvas.parentElement || canvas;
    if (typeof ResizeObserver !== 'undefined' && observeTarget) {
      resizeObs = new ResizeObserver(() => {
        if (destroyed) return;
        const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
        drawFrame(now);
      });
      resizeObs.observe(observeTarget);
    }

    const onWinResize = () => {
      if (destroyed) return;
      drawFrame(typeof performance !== 'undefined' ? performance.now() : Date.now());
    };
    if (!resizeObs && typeof window !== 'undefined') {
      window.addEventListener('resize', onWinResize, { passive: true });
    }

    let interObs = null;
    if (typeof IntersectionObserver !== 'undefined') {
      interObs = new IntersectionObserver((entries) => {
        const entry = entries && entries[0];
        inViewport = entry ? (entry.isIntersecting || entry.intersectionRatio > 0) : true;
        if (canAnimate()) startLoop();
        else stopLoop();
      }, { threshold: 0.01 });
      interObs.observe(canvas);
    }

    const onVisChange = () => {
      docHidden = Boolean(document.hidden);
      if (canAnimate()) startLoop();
      else stopLoop();
    };
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', onVisChange);
    }

    let motionMQ = null;
    const onMotionChange = (ev) => {
      reduced = Boolean(ev && ev.matches);
      if (reduced) {
        stopLoop();
        drawFrame(typeof performance !== 'undefined' ? performance.now() : Date.now());
      } else {
        startLoop();
      }
    };
    if (typeof window !== 'undefined' && window.matchMedia) {
      motionMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
      if (motionMQ.addEventListener) motionMQ.addEventListener('change', onMotionChange);
      else if (motionMQ.addListener) motionMQ.addListener(onMotionChange);
    }

    // Initial crisp frame + start loop when permitted
    drawFrame(startTime);
    startLoop();

    return {
      setTheme(nextTheme) {
        if (destroyed) return;
        theme = nextTheme === 'dark' ? 'dark' : 'light';
        drawFrame(typeof performance !== 'undefined' ? performance.now() : Date.now());
      },
      setLayout(nextLayout) {
        if (destroyed) return;
        if (nextLayout === 'silk-ribbons' || nextLayout === 'luminous-waves' || nextLayout === 'glass-curves') {
          layout = nextLayout;
        }
        drawFrame(typeof performance !== 'undefined' ? performance.now() : Date.now());
      },
      pause() {
        manualPaused = true;
        stopLoop();
      },
      resume() {
        manualPaused = false;
        startLoop();
      },
      destroy() {
        if (destroyed) return;
        destroyed = true;
        stopLoop();
        if (resizeObs) resizeObs.disconnect();
        if (interObs) interObs.disconnect();
        if (!resizeObs && typeof window !== 'undefined') {
          window.removeEventListener('resize', onWinResize);
        }
        if (typeof document !== 'undefined') {
          document.removeEventListener('visibilitychange', onVisChange);
        }
        if (motionMQ) {
          if (motionMQ.removeEventListener) motionMQ.removeEventListener('change', onMotionChange);
          else if (motionMQ.removeListener) motionMQ.removeListener(onMotionChange);
        }
      },
    };
  }

  /* ------------------------------------------------------------------------
     4. ASSET STUDIO VECTOR MARK HELPERS
     ------------------------------------------------------------------------ */
  function drawTricolorPillSurface(ctx, x, y, w, h, r, tone, shadow) {
    const isBlueBg = tone === 'on-blue';
    ctx.save();
    applySoftShadow(ctx, shadow, tone, 'md');
    rrect(ctx, x, y, w, h, r);
    const fill = ctx.createLinearGradient(x, y, x + w, y + h);
    if (isBlueBg) {
      fill.addColorStop(0, rgba(RGB.white, 0.98));
      fill.addColorStop(0.58, rgba(RGB.ice, 0.95));
      fill.addColorStop(1, rgba(RGB.white, 0.92));
    } else {
      fill.addColorStop(0, HEX.blue);
      fill.addColorStop(0.58, HEX.blueDeep);
      fill.addColorStop(1, HEX.blueDark);
    }
    ctx.fillStyle = fill;
    ctx.fill();
    clearShadow(ctx);

    // Subtle clipped silk wave reflection
    ctx.save();
    rrect(ctx, x, y, w, h, r);
    ctx.clip();
    drawMiniSilkRibbon(ctx, x, y, w, h, isBlueBg ? 'on-white' : 'on-blue', isBlueBg ? 0.16 : 0.24);
    const sheen = ctx.createLinearGradient(x, y, x, y + h * 0.55);
    sheen.addColorStop(0, rgba(RGB.white, isBlueBg ? 0.6 : 0.24));
    sheen.addColorStop(1, rgba(RGB.white, 0));
    ctx.fillStyle = sheen;
    ctx.fillRect(x, y, w, h * 0.55);
    ctx.restore();

    // Crisp rim border
    rrect(ctx, x + 0.75, y + 0.75, w - 1.5, h - 1.5, Math.max(2, r - 0.75));
    ctx.strokeStyle = isBlueBg ? rgba(RGB.blueLight, 0.36) : rgba(RGB.white, 0.32);
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }

  function drawLightGlassCardSurface(ctx, x, y, w, h, r, tone, shadow) {
    const isBlueBg = tone === 'on-blue';
    ctx.save();
    applySoftShadow(ctx, shadow, tone, 'lg');
    rrect(ctx, x, y, w, h, r);
    const fill = ctx.createLinearGradient(x, y, x + w, y + h);
    if (isBlueBg) {
      fill.addColorStop(0, rgba(RGB.blueDeep, 0.88));
      fill.addColorStop(0.52, rgba(RGB.blueDark, 0.9));
      fill.addColorStop(1, rgba(RGB.blue, 0.8));
    } else {
      fill.addColorStop(0, rgba(RGB.white, 0.98));
      fill.addColorStop(0.65, rgba(RGB.ice, 0.96));
      fill.addColorStop(1, rgba(RGB.white, 0.97));
    }
    ctx.fillStyle = fill;
    ctx.fill();
    clearShadow(ctx);

    ctx.save();
    rrect(ctx, x, y, w, h, r);
    ctx.clip();
    drawMiniSilkRibbon(ctx, x, y, w, h, tone, isBlueBg ? 0.24 : 0.15);
    // Soft top-right corner bloom
    drawAuroraGlow(ctx, x + w * 0.92, y + h * 0.14, w * 0.34, h * 0.5, isBlueBg ? RGB.redBright : RGB.blueLight, isBlueBg ? 0.18 : 0.1, 0);
    ctx.restore();

    rrect(ctx, x + 1, y + 1, w - 2, h - 2, Math.max(2, r - 1));
    ctx.strokeStyle = isBlueBg ? rgba(RGB.white, 0.34) : rgba(RGB.blue, 0.18);
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  function drawBandRingCore(ctx, opts) {
    const w = opts.w || 360;
    const h = opts.h || 360;
    const cx = w * 0.5;
    const cy = h * 0.5;
    const radius = Math.min(w, h) * 0.36;
    const strokeW = Math.max(14, radius * 0.175);
    const tone = opts.tone || 'on-white';
    const isBlueBg = tone === 'on-blue';
    const blank = Boolean(opts.blank);
    const shadow = opts.shadow !== false;
    const parsed = parseFloat(String(opts.main == null ? '8.5' : opts.main).replace(/[^0-9.]/g, ''));
    const rawScore = Number.isFinite(parsed) ? clamp(parsed, 0, 9) : 8.5;
    const score = opts.progressScore != null ? clamp(opts.progressScore, 0, 9) : rawScore;
    const ratio = clamp(score / 9, 0, 1);

    ctx.save();

    // Soft outer halo plate
    applySoftShadow(ctx, shadow, tone, 'lg');
    ctx.beginPath();
    ctx.arc(cx, cy, radius + strokeW * 0.95, 0, Math.PI * 2);
    ctx.fillStyle = isBlueBg ? rgba(RGB.blueDark, 0.62) : rgba(RGB.white, 0.96);
    ctx.fill();
    clearShadow(ctx);

    ctx.beginPath();
    ctx.arc(cx, cy, radius + strokeW * 0.95, 0, Math.PI * 2);
    ctx.strokeStyle = isBlueBg ? rgba(RGB.white, 0.24) : rgba(RGB.blue, 0.12);
    ctx.lineWidth = 2;
    ctx.stroke();

    // Recessed circular track
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.strokeStyle = isBlueBg ? rgba(RGB.white, 0.18) : rgba(RGB.blue, 0.11);
    ctx.lineWidth = strokeW;
    ctx.stroke();

    // Subtle tick dots around inner edge
    const tickR = radius - strokeW * 0.78;
    for (let i = 0; i < 9; i++) {
      const ang = -Math.PI * 0.5 + (i / 9) * Math.PI * 2;
      const tx = cx + Math.cos(ang) * tickR;
      const ty = cy + Math.sin(ang) * tickR;
      ctx.beginPath();
      ctx.arc(tx, ty, i === 0 ? 2.6 : 1.7, 0, Math.PI * 2);
      ctx.fillStyle = isBlueBg ? rgba(RGB.ice, 0.42) : rgba(RGB.blueDeep, 0.24);
      ctx.fill();
    }

    // Sweeping Royal Blue -> Crimson Red arc
    const startAngle = -Math.PI * 0.5;
    const endAngle = startAngle + Math.PI * 2 * ratio;

    if (ratio > 0.004) {
      const arcGrad = ctx.createLinearGradient(cx - radius, cy - radius, cx + radius, cy + radius);
      arcGrad.addColorStop(0, HEX.blue);
      arcGrad.addColorStop(0.45, HEX.blueLight);
      arcGrad.addColorStop(0.76, HEX.red);
      arcGrad.addColorStop(1, HEX.redBright);

      ctx.beginPath();
      ctx.arc(cx, cy, radius, startAngle, endAngle);
      ctx.strokeStyle = arcGrad;
      ctx.lineWidth = strokeW;
      ctx.lineCap = 'round';
      ctx.stroke();

      // Delicate specular highlight ridge inside the arc
      ctx.beginPath();
      ctx.arc(cx, cy, radius, startAngle, endAngle);
      ctx.strokeStyle = rgba(RGB.white, 0.28);
      ctx.lineWidth = Math.max(2, strokeW * 0.18);
      ctx.lineCap = 'round';
      ctx.stroke();

      // Glowing crimson leading orb
      const ox = cx + Math.cos(endAngle) * radius;
      const oy = cy + Math.sin(endAngle) * radius;
      const orbGlow = ctx.createRadialGradient(ox, oy, 0, ox, oy, strokeW * 1.15);
      orbGlow.addColorStop(0, rgba(RGB.redBright, 0.72));
      orbGlow.addColorStop(0.45, rgba(RGB.red, 0.34));
      orbGlow.addColorStop(1, rgba(RGB.red, 0));
      ctx.fillStyle = orbGlow;
      ctx.beginPath();
      ctx.arc(ox, oy, strokeW * 1.15, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(ox, oy, strokeW * 0.42, 0, Math.PI * 2);
      ctx.fillStyle = HEX.redBright;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ox, oy, strokeW * 0.22, 0, Math.PI * 2);
      ctx.fillStyle = HEX.white;
      ctx.fill();
    }

    // Center white/blue crisp silk dial
    const innerR = radius - strokeW * 0.94;
    const dialGrad = ctx.createRadialGradient(cx - innerR * 0.2, cy - innerR * 0.28, 4, cx, cy, innerR);
    if (isBlueBg) {
      dialGrad.addColorStop(0, rgba(RGB.blue, 0.36));
      dialGrad.addColorStop(1, rgba(RGB.blueDeep, 0.56));
    } else {
      dialGrad.addColorStop(0, HEX.white);
      dialGrad.addColorStop(1, HEX.ice);
    }
    ctx.beginPath();
    ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
    ctx.fillStyle = dialGrad;
    ctx.fill();

    if (!blank) {
      const displayScore = opts.displayText != null
        ? String(opts.displayText)
        : (opts.main == null ? '8.5' : String(opts.main));
      const subText = opts.sub == null ? 'OVERALL BAND' : String(opts.sub);

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      fitFont(ctx, displayScore, innerR * 1.56, Math.round(innerR * 0.84), 28, 800, FONT_SANS);
      ctx.fillStyle = isBlueBg ? HEX.white : HEX.blueDark;
      ctx.fillText(displayScore, cx, cy - innerR * 0.08);

      // Tiny crimson separator bar
      rrect(ctx, cx - 18, cy + innerR * 0.28, 36, 4, 2);
      ctx.fillStyle = HEX.red;
      ctx.fill();

      if (subText) {
        fitFont(ctx, subText.toUpperCase(), innerR * 1.62, Math.round(innerR * 0.145), 10, 700, FONT_SANS);
        ctx.fillStyle = isBlueBg ? rgba(RGB.ice, 0.9) : HEX.blue;
        ctx.fillText(subText.toUpperCase(), cx, cy + innerR * 0.5);
      }
    }

    // Floating corner sparkles
    drawSoftSparkle(ctx, cx + radius * 0.98, cy - radius * 0.88, 12, isBlueBg ? HEX.white : HEX.red, 0.92, 0.15);
    drawSoftSparkle(ctx, cx - radius * 0.96, cy + radius * 0.84, 9, isBlueBg ? HEX.redBright : HEX.blueLight, 0.85, -0.2);

    ctx.restore();
  }

  function drawSkillIcon(ctx, kind, cx, cy, size, primary, accent, white) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (kind === 'listening') {
      // Headband arc
      ctx.beginPath();
      ctx.arc(0, 2, size * 0.36, Math.PI, 0, false);
      ctx.strokeStyle = primary;
      ctx.lineWidth = size * 0.11;
      ctx.stroke();

      // Ear cups
      rrect(ctx, -size * 0.44, -size * 0.02, size * 0.2, size * 0.38, size * 0.08);
      ctx.fillStyle = accent;
      ctx.fill();
      rrect(ctx, size * 0.24, -size * 0.02, size * 0.2, size * 0.38, size * 0.08);
      ctx.fillStyle = primary;
      ctx.fill();

      // Center audio waveform bars
      const bars = [-0.14, -0.05, 0.05, 0.14];
      const heights = [0.18, 0.34, 0.28, 0.16];
      for (let i = 0; i < bars.length; i++) {
        ctx.beginPath();
        ctx.moveTo(bars[i] * size, (0.2 - heights[i] * 0.5) * size);
        ctx.lineTo(bars[i] * size, (0.2 + heights[i] * 0.5) * size);
        ctx.strokeStyle = i % 2 === 0 ? primary : accent;
        ctx.lineWidth = size * 0.065;
        ctx.stroke();
      }
    } else if (kind === 'reading') {
      // Open book left page
      ctx.beginPath();
      ctx.moveTo(0, -size * 0.22);
      ctx.quadraticCurveTo(-size * 0.24, -size * 0.34, -size * 0.44, -size * 0.22);
      ctx.lineTo(-size * 0.44, size * 0.28);
      ctx.quadraticCurveTo(-size * 0.24, size * 0.16, 0, size * 0.28);
      ctx.closePath();
      ctx.fillStyle = primary;
      ctx.fill();

      // Open book right page
      ctx.beginPath();
      ctx.moveTo(0, -size * 0.22);
      ctx.quadraticCurveTo(size * 0.24, -size * 0.34, size * 0.44, -size * 0.22);
      ctx.lineTo(size * 0.44, size * 0.28);
      ctx.quadraticCurveTo(size * 0.24, size * 0.16, 0, size * 0.28);
      ctx.closePath();
      ctx.fillStyle = white;
      ctx.fill();
      ctx.strokeStyle = primary;
      ctx.lineWidth = size * 0.06;
      ctx.stroke();

      // Text lines on right page
      ctx.strokeStyle = primary;
      ctx.lineWidth = size * 0.042;
      for (let r = 0; r < 3; r++) {
        const ly = (-0.08 + r * 0.12) * size;
        ctx.beginPath();
        ctx.moveTo(size * 0.12, ly);
        ctx.lineTo(size * 0.34, ly - size * 0.02);
        ctx.stroke();
      }

      // Crimson silk bookmark ribbon
      ctx.beginPath();
      ctx.moveTo(-size * 0.18, -size * 0.28);
      ctx.lineTo(-size * 0.18, size * 0.42);
      ctx.lineTo(-size * 0.11, size * 0.33);
      ctx.lineTo(-size * 0.04, size * 0.42);
      ctx.lineTo(-size * 0.04, -size * 0.26);
      ctx.closePath();
      ctx.fillStyle = accent;
      ctx.fill();
    } else if (kind === 'writing') {
      // Sweeping ink flourish
      ctx.beginPath();
      ctx.moveTo(-size * 0.42, size * 0.34);
      ctx.bezierCurveTo(-size * 0.18, size * 0.44, size * 0.06, size * 0.16, size * 0.36, size * 0.3);
      ctx.strokeStyle = accent;
      ctx.lineWidth = size * 0.075;
      ctx.stroke();

      // Tilted fountain pen nib
      ctx.save();
      ctx.rotate(-0.72);
      ctx.beginPath();
      ctx.moveTo(0, -size * 0.42);
      ctx.quadraticCurveTo(size * 0.22, -size * 0.04, size * 0.14, size * 0.18);
      ctx.lineTo(-size * 0.14, size * 0.18);
      ctx.quadraticCurveTo(-size * 0.22, -size * 0.04, 0, -size * 0.42);
      ctx.closePath();
      ctx.fillStyle = primary;
      ctx.fill();

      // Nib slit & breather hole
      ctx.beginPath();
      ctx.moveTo(0, -size * 0.4);
      ctx.lineTo(0, -size * 0.04);
      ctx.strokeStyle = white;
      ctx.lineWidth = size * 0.04;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -size * 0.02, size * 0.055, 0, Math.PI * 2);
      ctx.fillStyle = white;
      ctx.fill();

      // Pen collar
      rrect(ctx, -size * 0.16, size * 0.18, size * 0.32, size * 0.11, size * 0.04);
      ctx.fillStyle = accent;
      ctx.fill();
      ctx.restore();
    } else {
      // Speaking: studio condenser microphone + acoustic wave rings
      ctx.strokeStyle = accent;
      ctx.lineWidth = size * 0.055;
      ctx.beginPath();
      ctx.arc(0, -size * 0.1, size * 0.36, -0.6, 0.6);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -size * 0.1, size * 0.36, Math.PI - 0.6, Math.PI + 0.6);
      ctx.stroke();

      // Mic capsule
      rrect(ctx, -size * 0.16, -size * 0.4, size * 0.32, size * 0.5, size * 0.16);
      ctx.fillStyle = primary;
      ctx.fill();

      // Mic grille lines
      ctx.strokeStyle = white;
      ctx.lineWidth = size * 0.036;
      for (let g = 0; g < 3; g++) {
        const gy = (-0.24 + g * 0.095) * size;
        ctx.beginPath();
        ctx.moveTo(-size * 0.09, gy);
        ctx.lineTo(size * 0.09, gy);
        ctx.stroke();
      }

      // Stand cradle & base
      ctx.beginPath();
      ctx.arc(0, -size * 0.02, size * 0.25, 0.15, Math.PI - 0.15);
      ctx.strokeStyle = accent;
      ctx.lineWidth = size * 0.068;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, size * 0.23);
      ctx.lineTo(0, size * 0.38);
      ctx.moveTo(-size * 0.18, size * 0.38);
      ctx.lineTo(size * 0.18, size * 0.38);
      ctx.strokeStyle = primary;
      ctx.lineWidth = size * 0.072;
      ctx.stroke();
    }

    ctx.restore();
  }

  function createSkillCardDrawer(kind) {
    return function drawSkillCard(ctx, opts) {
      const w = opts.w || 360;
      const h = opts.h || 260;
      const tone = opts.tone || 'on-white';
      const isBlueBg = tone === 'on-blue';
      const blank = Boolean(opts.blank);
      const shadow = opts.shadow !== false;
      const pad = 20;
      const cw = w - pad * 2;
      const ch = h - pad * 2;

      drawLightGlassCardSurface(ctx, pad, pad, cw, ch, 30, tone, shadow);

      // Top tricolor accent bar
      ctx.save();
      rrect(ctx, pad + 26, pad + 20, 48, 6, 3);
      const barGrad = ctx.createLinearGradient(pad + 26, 0, pad + 74, 0);
      barGrad.addColorStop(0, isBlueBg ? HEX.white : HEX.blue);
      barGrad.addColorStop(1, HEX.red);
      ctx.fillStyle = barGrad;
      ctx.fill();
      ctx.restore();

      // Icon medallion
      const icx = w * 0.5;
      const icy = pad + ch * 0.39;
      ctx.save();
      ctx.beginPath();
      ctx.arc(icx, icy, 46, 0, Math.PI * 2);
      ctx.fillStyle = isBlueBg ? rgba(RGB.white, 0.16) : rgba(RGB.blue, 0.08);
      ctx.fill();
      ctx.strokeStyle = isBlueBg ? rgba(RGB.white, 0.36) : rgba(RGB.blue, 0.2);
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();

      drawSkillIcon(
        ctx,
        kind,
        icx,
        icy,
        58,
        isBlueBg ? HEX.white : HEX.blue,
        isBlueBg ? HEX.redBright : HEX.red,
        isBlueBg ? HEX.blueDark : HEX.white
      );

      if (!blank) {
        const mainText = String(opts.main == null ? '' : opts.main).toUpperCase();
        const subText = String(opts.sub == null ? '' : opts.sub).toUpperCase();

        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        fitFont(ctx, mainText, cw - 40, 26, 15, 800, FONT_SANS);
        ctx.fillStyle = isBlueBg ? HEX.white : HEX.blueDark;
        ctx.fillText(mainText, cxCenter(w), pad + ch * 0.72);

        if (subText) {
          fitFont(ctx, subText, cw - 72, 13, 10, 700, FONT_SANS);
          const pillW = Math.min(cw - 44, ctx.measureText(subText).width + 32);
          const pillX = w * 0.5 - pillW * 0.5;
          const pillY = pad + ch * 0.81 - 12;
          rrect(ctx, pillX, pillY, pillW, 26, 13);
          ctx.fillStyle = isBlueBg ? HEX.redBright : HEX.red;
          ctx.fill();
          ctx.fillStyle = HEX.white;
          ctx.fillText(subText, w * 0.5, pillY + 13.5);
        }
      }

      drawSoftSparkle(ctx, w - pad - 28, pad + 30, 10, isBlueBg ? HEX.white : HEX.red, 0.9, 0.2);
    };
  }

  function cxCenter(w) {
    return w * 0.5;
  }

  /* ------------------------------------------------------------------------
     5. THE 16 TRANSPARENT PNG IELTS STUDIO ASSETS
     ------------------------------------------------------------------------ */
  const ASSETS = [
    /* ---------------- TAGS (4) ---------------- */
    {
      id: 'code-tag',
      cat: 'tags',
      name: 'Code Tag',
      tag: 'TAG',
      w: 440,
      h: 124,
      main: 'IELTS-80',
      sub: 'CODE',
      defaultMain: 'IELTS-80',
      defaultSub: 'CODE',
      hasSub: true,
      shadow: true,
      draw(ctx, opts) {
        const w = opts.w || 440;
        const h = opts.h || 124;
        const tone = opts.tone || 'on-white';
        const isBlueBg = tone === 'on-blue';
        const blank = Boolean(opts.blank);
        const shadow = opts.shadow !== false;
        const padX = 22;
        const padY = 20;
        const pw = w - padX * 2;
        const ph = h - padY * 2;
        const r = ph * 0.28;
        const stubW = 122;

        // Ticket base
        ctx.save();
        applySoftShadow(ctx, shadow, tone, 'md');
        rrect(ctx, padX, padY, pw, ph, r);
        ctx.fillStyle = HEX.white;
        ctx.fill();
        clearShadow(ctx);

        // Left crimson/blue stub clipped cleanly inside ticket
        ctx.save();
        rrect(ctx, padX, padY, pw, ph, r);
        ctx.clip();
        const stubGrad = ctx.createLinearGradient(padX, padY, padX + stubW, padY + ph);
        stubGrad.addColorStop(0, isBlueBg ? HEX.red : HEX.blue);
        stubGrad.addColorStop(1, isBlueBg ? HEX.redDeep : HEX.blueDeep);
        ctx.fillStyle = stubGrad;
        ctx.fillRect(padX, padY, stubW, ph);
        drawMiniSilkRibbon(ctx, padX, padY, pw, ph, 'on-white', 0.14);
        ctx.restore();

        // Subtle outer border
        rrect(ctx, padX + 0.8, padY + 0.8, pw - 1.6, ph - 1.6, r - 0.8);
        ctx.strokeStyle = isBlueBg ? rgba(RGB.blueLight, 0.35) : rgba(RGB.blue, 0.22);
        ctx.lineWidth = 1.6;
        ctx.stroke();

        // Dashed tear divider
        ctx.save();
        ctx.setLineDash([5, 6]);
        ctx.beginPath();
        ctx.moveTo(padX + stubW, padY + 12);
        ctx.lineTo(padX + stubW, padY + ph - 12);
        ctx.strokeStyle = isBlueBg ? rgba(RGB.red, 0.38) : rgba(RGB.blue, 0.28);
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();

        // Tiny corner notches along tear seam
        ctx.save();
        ctx.globalCompositeOperation = 'destination-out';
        ctx.beginPath();
        ctx.arc(padX + stubW, padY, 7.5, 0, Math.PI * 2);
        ctx.arc(padX + stubW, padY + ph, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (!blank) {
          const subText = String(opts.sub == null ? 'CODE' : opts.sub).toUpperCase();
          const mainText = String(opts.main == null ? 'IELTS-80' : opts.main).toUpperCase();

          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          fitFont(ctx, subText, stubW - 22, 20, 12, 800, FONT_SANS);
          ctx.fillStyle = HEX.white;
          ctx.fillText(subText, padX + stubW * 0.5, padY + ph * 0.52);

          const rightAreaW = pw - stubW - 36;
          fitFont(ctx, mainText, rightAreaW, 34, 16, 700, FONT_MONO);
          ctx.fillStyle = isBlueBg ? HEX.blueDark : HEX.blueDeep;
          ctx.fillText(mainText, padX + stubW + (pw - stubW) * 0.5, padY + ph * 0.52);
        }

        drawSoftSparkle(ctx, padX + pw - 16, padY + 12, 10, isBlueBg ? HEX.redBright : HEX.red, 0.94, 0.12);
        ctx.restore();
      },
    },
    {
      id: 'academic-pill',
      cat: 'tags',
      name: 'Academic Pill',
      tag: 'TAG',
      w: 500,
      h: 120,
      main: 'IELTS ACADEMIC',
      sub: 'SPEAKING',
      defaultMain: 'IELTS ACADEMIC',
      defaultSub: 'SPEAKING',
      hasSub: true,
      shadow: true,
      draw(ctx, opts) {
        const w = opts.w || 500;
        const h = opts.h || 120;
        const tone = opts.tone || 'on-white';
        const isBlueBg = tone === 'on-blue';
        const blank = Boolean(opts.blank);
        const shadow = opts.shadow !== false;
        const padX = 22;
        const padY = 20;
        const pw = w - padX * 2;
        const ph = h - padY * 2;

        drawTricolorPillSurface(ctx, padX, padY, pw, ph, ph * 0.5, tone, shadow);

        // Left globe emblem circle
        const gx = padX + ph * 0.5;
        const gy = padY + ph * 0.5;
        const gr = ph * 0.3;
        ctx.save();
        ctx.beginPath();
        ctx.arc(gx, gy, gr, 0, Math.PI * 2);
        ctx.fillStyle = isBlueBg ? HEX.blue : HEX.white;
        ctx.fill();
        ctx.strokeStyle = isBlueBg ? HEX.white : HEX.blueLight;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(gx, gy, gr * 0.62, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(gx, gy, gr * 0.28, gr * 0.62, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(gx - gr * 0.62, gy);
        ctx.lineTo(gx + gr * 0.62, gy);
        ctx.stroke();
        ctx.restore();

        if (!blank) {
          const mainText = String(opts.main == null ? 'IELTS ACADEMIC' : opts.main).toUpperCase();
          const subText = String(opts.sub == null ? 'SPEAKING' : opts.sub).toUpperCase();
          const textX = padX + ph + 4;
          const availW = pw - ph - 38;

          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          if (subText) {
            fitFont(ctx, subText, availW, 12, 9, 800, FONT_SANS);
            const tagW = Math.min(availW, ctx.measureText(subText).width + 20);
            rrect(ctx, textX, padY + 13, tagW, 20, 10);
            ctx.fillStyle = isBlueBg ? HEX.red : HEX.redBright;
            ctx.fill();
            ctx.fillStyle = HEX.white;
            ctx.textAlign = 'center';
            ctx.fillText(subText, textX + tagW * 0.5, padY + 23.5);
            ctx.textAlign = 'left';
          }

          fitFont(ctx, mainText, availW, 26, 15, 800, FONT_SANS);
          ctx.fillStyle = isBlueBg ? HEX.blueDark : HEX.white;
          ctx.fillText(mainText, textX, padY + (subText ? 54 : ph * 0.52));
        }

        drawSoftSparkle(ctx, padX + pw - 22, padY + 14, 10, isBlueBg ? HEX.red : HEX.white, 0.9, 0.2);
      },
    },
    {
      id: 'target-badge',
      cat: 'tags',
      name: 'Target Band Badge',
      tag: 'TAG',
      w: 520,
      h: 136,
      main: 'TARGET BAND 8.0+',
      sub: 'VIP',
      defaultMain: 'TARGET BAND 8.0+',
      defaultSub: 'VIP',
      hasSub: true,
      shadow: true,
      draw(ctx, opts) {
        const w = opts.w || 520;
        const h = opts.h || 136;
        const tone = opts.tone || 'on-white';
        const isBlueBg = tone === 'on-blue';
        const blank = Boolean(opts.blank);
        const shadow = opts.shadow !== false;
        const padX = 24;
        const padY = 26;
        const pw = w - padX * 2;
        const ph = h - padY * 2;

        drawLightGlassCardSurface(ctx, padX, padY, pw, ph, 24, tone, shadow);

        // Left shield emblem
        const sx = padX + 46;
        const sy = padY + ph * 0.5;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(sx, sy - 24);
        ctx.lineTo(sx + 21, sy - 14);
        ctx.lineTo(sx + 18, sy + 6);
        ctx.quadraticCurveTo(sx + 12, sy + 20, sx, sy + 25);
        ctx.quadraticCurveTo(sx - 12, sy + 20, sx - 18, sy + 6);
        ctx.lineTo(sx - 21, sy - 14);
        ctx.closePath();
        const sg = ctx.createLinearGradient(sx, sy - 24, sx, sy + 25);
        sg.addColorStop(0, isBlueBg ? HEX.white : HEX.blue);
        sg.addColorStop(1, isBlueBg ? HEX.ice : HEX.blueDeep);
        ctx.fillStyle = sg;
        ctx.fill();
        drawSoftSparkle(ctx, sx, sy - 1, 9, isBlueBg ? HEX.red : HEX.white, 0.96, 0);
        ctx.restore();

        // Top-right overlapping VIP crimson pill
        const vipW = 86;
        const vipH = 30;
        const vipX = padX + pw - vipW - 20;
        const vipY = padY - 12;
        ctx.save();
        applySoftShadow(ctx, shadow, tone, 'sm');
        rrect(ctx, vipX, vipY, vipW, vipH, 15);
        const vg = ctx.createLinearGradient(vipX, vipY, vipX + vipW, vipY);
        vg.addColorStop(0, HEX.red);
        vg.addColorStop(1, HEX.redBright);
        ctx.fillStyle = vg;
        ctx.fill();
        clearShadow(ctx);
        rrect(ctx, vipX + 0.8, vipY + 0.8, vipW - 1.6, vipH - 1.6, 14.2);
        ctx.strokeStyle = rgba(RGB.white, 0.72);
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.restore();

        if (!blank) {
          const mainText = String(opts.main == null ? 'TARGET BAND 8.0+' : opts.main).toUpperCase();
          const subText = String(opts.sub == null ? 'VIP' : opts.sub).toUpperCase();

          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          fitFont(ctx, subText, vipW - 18, 14, 10, 800, FONT_SANS);
          ctx.fillStyle = HEX.white;
          ctx.fillText(subText, vipX + vipW * 0.5, vipY + vipH * 0.52);

          ctx.textAlign = 'left';
          fitFont(ctx, mainText, pw - 118, 28, 16, 800, FONT_SANS);
          ctx.fillStyle = isBlueBg ? HEX.white : HEX.blueDark;
          ctx.fillText(mainText, padX + 86, padY + ph * 0.54);
        }

        drawSoftSparkle(ctx, padX + pw - 14, padY + ph - 12, 9, isBlueBg ? HEX.blueLight : HEX.blue, 0.88, -0.2);
      },
    },
    {
      id: 'protip-tag',
      cat: 'tags',
      name: 'Pro Tip Callout',
      tag: 'TAG',
      w: 520,
      h: 132,
      main: 'MẸO ĐẠT ĐIỂM CAO',
      sub: 'PRO TIP',
      defaultMain: 'MẸO ĐẠT ĐIỂM CAO',
      defaultSub: 'PRO TIP',
      hasSub: true,
      shadow: true,
      draw(ctx, opts) {
        const w = opts.w || 520;
        const h = opts.h || 132;
        const tone = opts.tone || 'on-white';
        const isBlueBg = tone === 'on-blue';
        const blank = Boolean(opts.blank);
        const shadow = opts.shadow !== false;
        const padX = 22;
        const padY = 20;
        const pw = w - padX * 2;
        const ph = h - padY * 2;

        // Asymmetric soft callout ribbon with speech tail
        ctx.save();
        applySoftShadow(ctx, shadow, tone, 'md');
        rrect(ctx, padX, padY, pw, ph, [26, 26, 26, 8]);
        const bg = ctx.createLinearGradient(padX, padY, padX + pw, padY + ph);
        if (isBlueBg) {
          bg.addColorStop(0, HEX.white);
          bg.addColorStop(1, HEX.ice);
        } else {
          bg.addColorStop(0, HEX.blue);
          bg.addColorStop(0.65, HEX.blueDeep);
          bg.addColorStop(1, HEX.blueDark);
        }
        ctx.fillStyle = bg;
        ctx.fill();
        clearShadow(ctx);

        // Left crimson energy accent bar
        ctx.save();
        rrect(ctx, padX, padY, pw, ph, [26, 26, 26, 8]);
        ctx.clip();
        ctx.fillStyle = HEX.red;
        ctx.fillRect(padX, padY, 10, ph);
        drawMiniSilkRibbon(ctx, padX, padY, pw, ph, isBlueBg ? 'on-white' : 'on-blue', isBlueBg ? 0.14 : 0.22);
        ctx.restore();

        rrect(ctx, padX + 0.8, padY + 0.8, pw - 1.6, ph - 1.6, [25.2, 25.2, 25.2, 7.2]);
        ctx.strokeStyle = isBlueBg ? rgba(RGB.blue, 0.2) : rgba(RGB.white, 0.34);
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.restore();

        // Sparkle medallion on left
        drawSoftSparkle(ctx, padX + 42, padY + ph * 0.5, 16, isBlueBg ? HEX.red : HEX.white, 0.96, 0.08);

        if (!blank) {
          const subText = String(opts.sub == null ? 'PRO TIP' : opts.sub).toUpperCase();
          const mainText = String(opts.main == null ? 'MẸO ĐẠT ĐIỂM CAO' : opts.main).toUpperCase();
          const textX = padX + 74;
          const availW = pw - 104;

          ctx.textBaseline = 'middle';
          if (subText) {
            fitFont(ctx, subText, availW, 12, 9, 800, FONT_SANS);
            const tagW = Math.min(availW, ctx.measureText(subText).width + 22);
            rrect(ctx, textX, padY + 16, tagW, 22, 11);
            ctx.fillStyle = isBlueBg ? HEX.red : HEX.redBright;
            ctx.fill();
            ctx.textAlign = 'center';
            ctx.fillStyle = HEX.white;
            ctx.fillText(subText, textX + tagW * 0.5, padY + 27.5);
          }

          ctx.textAlign = 'left';
          fitFont(ctx, mainText, availW, 27, 15, 800, FONT_SANS);
          ctx.fillStyle = isBlueBg ? HEX.blueDark : HEX.white;
          ctx.fillText(mainText, textX, padY + (subText ? 62 : ph * 0.52));
        }

        drawSoftSparkle(ctx, padX + pw - 22, padY + 22, 8, isBlueBg ? HEX.blue : HEX.redBright, 0.9, -0.22);
      },
    },

    /* ---------------- SCORES (4) ---------------- */
    {
      id: 'band-ring',
      cat: 'scores',
      name: 'Band Score Ring',
      tag: 'SCORE',
      w: 360,
      h: 360,
      main: '8.5',
      sub: 'OVERALL BAND',
      defaultMain: '8.5',
      defaultSub: 'OVERALL BAND',
      hasSub: true,
      shadow: true,
      draw(ctx, opts) {
        drawBandRingCore(ctx, opts);
      },
    },
    {
      id: 'band-medal',
      cat: 'scores',
      name: 'Band Achiever Medal',
      tag: 'SCORE',
      w: 340,
      h: 380,
      main: '8.0+',
      sub: 'IELTS ACHIEVER',
      defaultMain: '8.0+',
      defaultSub: 'IELTS ACHIEVER',
      hasSub: true,
      shadow: true,
      draw(ctx, opts) {
        const w = opts.w || 340;
        const h = opts.h || 380;
        const cx = w * 0.5;
        const cy = h * 0.41;
        const tone = opts.tone || 'on-white';
        const isBlueBg = tone === 'on-blue';
        const blank = Boolean(opts.blank);
        const shadow = opts.shadow !== false;

        ctx.save();
        // Twin V-tail silk ribbons beneath medal
        applySoftShadow(ctx, shadow, tone, 'sm');
        // Left Blue Ribbon
        ctx.beginPath();
        ctx.moveTo(cx - 56, cy + 56);
        ctx.lineTo(cx - 94, h - 28);
        ctx.lineTo(cx - 52, h - 48);
        ctx.lineTo(cx - 20, h - 24);
        ctx.lineTo(cx - 8, cy + 72);
        ctx.closePath();
        ctx.fillStyle = isBlueBg ? HEX.blueLight : HEX.blue;
        ctx.fill();

        // Right Crimson Ribbon
        ctx.beginPath();
        ctx.moveTo(cx + 56, cy + 56);
        ctx.lineTo(cx + 94, h - 28);
        ctx.lineTo(cx + 52, h - 48);
        ctx.lineTo(cx + 20, h - 24);
        ctx.lineTo(cx + 8, cy + 72);
        ctx.closePath();
        ctx.fillStyle = HEX.red;
        ctx.fill();
        clearShadow(ctx);

        // Outer scalloped crest circle
        applySoftShadow(ctx, shadow, tone, 'lg');
        const pts = 24;
        const outerR = 114;
        const innerScallop = 104;
        ctx.beginPath();
        for (let i = 0; i < pts * 2; i++) {
          const r = i % 2 === 0 ? outerR : innerScallop;
          const ang = (i / (pts * 2)) * Math.PI * 2 - Math.PI * 0.5;
          const px = cx + Math.cos(ang) * r;
          const py = cy + Math.sin(ang) * r;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        const outerGrad = ctx.createLinearGradient(cx - outerR, cy - outerR, cx + outerR, cy + outerR);
        outerGrad.addColorStop(0, isBlueBg ? HEX.white : HEX.blue);
        outerGrad.addColorStop(0.55, isBlueBg ? HEX.ice : HEX.blueDeep);
        outerGrad.addColorStop(1, HEX.red);
        ctx.fillStyle = outerGrad;
        ctx.fill();
        clearShadow(ctx);

        // Crisp inner white/blue face
        ctx.beginPath();
        ctx.arc(cx, cy, 86, 0, Math.PI * 2);
        ctx.fillStyle = isBlueBg ? HEX.blueDark : HEX.white;
        ctx.fill();
        ctx.strokeStyle = isBlueBg ? rgba(RGB.white, 0.58) : rgba(RGB.blue, 0.22);
        ctx.lineWidth = 3;
        ctx.stroke();

        // Delicate dashed orbit
        ctx.save();
        ctx.setLineDash([4, 6]);
        ctx.beginPath();
        ctx.arc(cx, cy, 74, 0, Math.PI * 2);
        ctx.strokeStyle = isBlueBg ? rgba(RGB.ice, 0.35) : rgba(RGB.red, 0.36);
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();

        // Bottom banner ribbon across lower medal
        const bw = 248;
        const bh = 46;
        const bx = cx - bw * 0.5;
        const by = cy + 68;
        applySoftShadow(ctx, shadow, tone, 'sm');
        rrect(ctx, bx, by, bw, bh, 23);
        const banGrad = ctx.createLinearGradient(bx, by, bx + bw, by);
        banGrad.addColorStop(0, HEX.blueDeep);
        banGrad.addColorStop(0.5, HEX.blue);
        banGrad.addColorStop(1, HEX.red);
        ctx.fillStyle = banGrad;
        ctx.fill();
        clearShadow(ctx);
        rrect(ctx, bx + 1, by + 1, bw - 2, bh - 2, 22);
        ctx.strokeStyle = rgba(RGB.white, 0.65);
        ctx.lineWidth = 2;
        ctx.stroke();

        if (!blank) {
          const mainText = String(opts.main == null ? '8.0+' : opts.main);
          const subText = String(opts.sub == null ? 'IELTS ACHIEVER' : opts.sub).toUpperCase();

          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          fitFont(ctx, mainText, 126, 54, 24, 800, FONT_SANS);
          ctx.fillStyle = isBlueBg ? HEX.white : HEX.blueDark;
          ctx.fillText(mainText, cx, cy - 4);

          fitFont(ctx, subText, bw - 34, 15, 10, 800, FONT_SANS);
          ctx.fillStyle = HEX.white;
          ctx.fillText(subText, cx, by + bh * 0.52);
        }

        drawSoftSparkle(ctx, cx, cy - 52, 9, isBlueBg ? HEX.redBright : HEX.red, 0.96, 0);
        drawSoftSparkle(ctx, cx + 104, cy - 68, 12, isBlueBg ? HEX.white : HEX.blueLight, 0.9, 0.25);
        ctx.restore();
      },
    },
    {
      id: 'lesson-unit',
      cat: 'scores',
      name: 'Lesson Unit Chip',
      tag: 'SCORE',
      w: 460,
      h: 140,
      main: 'UNIT 01',
      sub: 'LESSON MODULE',
      defaultMain: 'UNIT 01',
      defaultSub: 'LESSON MODULE',
      hasSub: true,
      shadow: true,
      draw(ctx, opts) {
        const w = opts.w || 460;
        const h = opts.h || 140;
        const tone = opts.tone || 'on-white';
        const isBlueBg = tone === 'on-blue';
        const blank = Boolean(opts.blank);
        const shadow = opts.shadow !== false;
        const padX = 22;
        const padY = 20;
        const pw = w - padX * 2;
        const ph = h - padY * 2;

        drawLightGlassCardSurface(ctx, padX, padY, pw, ph, 24, tone, shadow);

        // Left tricolor spine inside clipped card
        ctx.save();
        rrect(ctx, padX, padY, pw, ph, 24);
        ctx.clip();
        const spine = ctx.createLinearGradient(0, padY, 0, padY + ph);
        spine.addColorStop(0, HEX.blue);
        spine.addColorStop(0.62, HEX.blueLight);
        spine.addColorStop(1, HEX.red);
        ctx.fillStyle = spine;
        ctx.fillRect(padX, padY, 12, ph);
        ctx.restore();

        // Book/Unit square icon tile
        const tx = padX + 30;
        const ty = padY + 20;
        const ts = ph - 40;
        rrect(ctx, tx, ty, ts, ts, 16);
        ctx.fillStyle = isBlueBg ? rgba(RGB.white, 0.16) : rgba(RGB.blue, 0.09);
        ctx.fill();
        ctx.strokeStyle = isBlueBg ? rgba(RGB.white, 0.34) : rgba(RGB.blue, 0.22);
        ctx.lineWidth = 1.6;
        ctx.stroke();

        // Simple crisp bookmark bars inside icon tile
        ctx.save();
        rrect(ctx, tx + ts * 0.28, ty + ts * 0.25, ts * 0.44, ts * 0.5, 5);
        ctx.strokeStyle = isBlueBg ? HEX.white : HEX.blue;
        ctx.lineWidth = 2.6;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(tx + ts * 0.58, ty + ts * 0.25);
        ctx.lineTo(tx + ts * 0.58, ty + ts * 0.56);
        ctx.strokeStyle = HEX.red;
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.restore();

        if (!blank) {
          const mainText = String(opts.main == null ? 'UNIT 01' : opts.main).toUpperCase();
          const subText = String(opts.sub == null ? 'LESSON MODULE' : opts.sub).toUpperCase();
          const textX = tx + ts + 22;
          const availW = pw - (textX - padX) - 24;

          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          if (subText) {
            fitFont(ctx, subText, availW, 12, 9, 800, FONT_SANS);
            ctx.fillStyle = isBlueBg ? HEX.redBright : HEX.red;
            ctx.fillText(subText, textX, padY + 32);
          }

          fitFont(ctx, mainText, availW, 38, 18, 800, FONT_SANS);
          ctx.fillStyle = isBlueBg ? HEX.white : HEX.blueDark;
          ctx.fillText(mainText, textX, padY + (subText ? 66 : ph * 0.52));
        }

        drawSoftSparkle(ctx, padX + pw - 22, padY + 24, 9, isBlueBg ? HEX.white : HEX.blueLight, 0.86, 0.16);
      },
    },
    {
      id: 'timer-pill',
      cat: 'scores',
      name: 'Part 2 Timer Pill',
      tag: 'SCORE',
      w: 460,
      h: 128,
      main: '02:00',
      sub: 'PART 2 CUE CARD',
      defaultMain: '02:00',
      defaultSub: 'PART 2 CUE CARD',
      hasSub: true,
      shadow: true,
      draw(ctx, opts) {
        const w = opts.w || 460;
        const h = opts.h || 128;
        const tone = opts.tone || 'on-white';
        const isBlueBg = tone === 'on-blue';
        const blank = Boolean(opts.blank);
        const shadow = opts.shadow !== false;
        const padX = 22;
        const padY = 20;
        const pw = w - padX * 2;
        const ph = h - padY * 2;

        drawTricolorPillSurface(ctx, padX, padY, pw, ph, ph * 0.5, tone, shadow);

        // Stopwatch icon dial
        const dx = padX + ph * 0.52;
        const dy = padY + ph * 0.52;
        const dr = 24;
        ctx.save();
        ctx.beginPath();
        ctx.arc(dx, dy, dr, 0, Math.PI * 2);
        ctx.fillStyle = isBlueBg ? rgba(RGB.blue, 0.12) : rgba(RGB.white, 0.16);
        ctx.fill();
        ctx.strokeStyle = isBlueBg ? HEX.blue : HEX.white;
        ctx.lineWidth = 3;
        ctx.stroke();

        // Top stopwatch crown
        ctx.beginPath();
        ctx.moveTo(dx - 7, dy - dr - 5);
        ctx.lineTo(dx + 7, dy - dr - 5);
        ctx.strokeStyle = isBlueBg ? HEX.red : HEX.redBright;
        ctx.lineWidth = 3.5;
        ctx.lineCap = 'round';
        ctx.stroke();

        // Clock hands
        ctx.beginPath();
        ctx.moveTo(dx, dy);
        ctx.lineTo(dx, dy - dr * 0.58);
        ctx.moveTo(dx, dy);
        ctx.lineTo(dx + dr * 0.42, dy + dr * 0.18);
        ctx.strokeStyle = isBlueBg ? HEX.blueDark : HEX.white;
        ctx.lineWidth = 2.6;
        ctx.stroke();

        // Active crimson dot
        ctx.beginPath();
        ctx.arc(dx + dr * 0.72, dy - dr * 0.72, 6, 0, Math.PI * 2);
        ctx.fillStyle = HEX.redBright;
        ctx.fill();
        ctx.strokeStyle = HEX.white;
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.restore();

        if (!blank) {
          const mainText = String(opts.main == null ? '02:00' : opts.main);
          const subText = String(opts.sub == null ? 'PART 2 CUE CARD' : opts.sub).toUpperCase();
          const leftX = padX + ph + 10;

          ctx.textBaseline = 'middle';
          ctx.textAlign = 'left';
          fitFont(ctx, mainText, 160, 42, 22, 700, FONT_MONO);
          ctx.fillStyle = isBlueBg ? HEX.blueDark : HEX.white;
          ctx.fillText(mainText, leftX, padY + ph * 0.52);

          if (subText) {
            const availSub = pw - ph - 170;
            fitFont(ctx, subText, Math.max(88, availSub), 13, 9, 800, FONT_SANS);
            ctx.fillStyle = isBlueBg ? HEX.red : HEX.ice;
            ctx.textAlign = 'right';
            ctx.fillText(subText, padX + pw - 28, padY + ph * 0.52);
          }
        }
      },
    },

    /* ---------------- SKILLS (4) ---------------- */
    {
      id: 'skill-listening',
      cat: 'skills',
      name: 'Skill: Listening',
      tag: 'SKILL',
      w: 360,
      h: 260,
      main: 'LISTENING',
      sub: 'SECTION 1–4',
      defaultMain: 'LISTENING',
      defaultSub: 'SECTION 1–4',
      hasSub: true,
      shadow: true,
      draw: createSkillCardDrawer('listening'),
    },
    {
      id: 'skill-reading',
      cat: 'skills',
      name: 'Skill: Reading',
      tag: 'SKILL',
      w: 360,
      h: 260,
      main: 'READING',
      sub: 'PASSAGE 1–3',
      defaultMain: 'READING',
      defaultSub: 'PASSAGE 1–3',
      hasSub: true,
      shadow: true,
      draw: createSkillCardDrawer('reading'),
    },
    {
      id: 'skill-writing',
      cat: 'skills',
      name: 'Skill: Writing',
      tag: 'SKILL',
      w: 360,
      h: 260,
      main: 'WRITING',
      sub: 'TASK 1 & 2',
      defaultMain: 'WRITING',
      defaultSub: 'TASK 1 & 2',
      hasSub: true,
      shadow: true,
      draw: createSkillCardDrawer('writing'),
    },
    {
      id: 'skill-speaking',
      cat: 'skills',
      name: 'Skill: Speaking',
      tag: 'SKILL',
      w: 360,
      h: 260,
      main: 'SPEAKING',
      sub: 'PART 1–3',
      defaultMain: 'SPEAKING',
      defaultSub: 'PART 1–3',
      hasSub: true,
      shadow: true,
      draw: createSkillCardDrawer('speaking'),
    },

    /* ---------------- FRAMES (4) ---------------- */
    {
      id: 'quote-card',
      cat: 'frames',
      name: 'Model Quote Card',
      tag: 'FRAME',
      w: 760,
      h: 260,
      main: 'Sample Band 7.0+ Response',
      sub: 'MODEL ANSWER',
      defaultMain: 'Sample Band 7.0+ Response',
      defaultSub: 'MODEL ANSWER',
      hasSub: true,
      shadow: true,
      draw(ctx, opts) {
        const w = opts.w || 760;
        const h = opts.h || 260;
        const tone = opts.tone || 'on-white';
        const isBlueBg = tone === 'on-blue';
        const blank = Boolean(opts.blank);
        const shadow = opts.shadow !== false;
        const pad = 26;
        const cw = w - pad * 2;
        const ch = h - pad * 2;

        drawLightGlassCardSurface(ctx, pad, pad, cw, ch, 28, tone, shadow);

        // Oversized decorative quotation glyph
        ctx.save();
        ctx.font = `800 132px ${FONT_SANS}`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillStyle = isBlueBg ? rgba(RGB.redBright, 0.24) : rgba(RGB.blue, 0.12);
        ctx.fillText('“', pad + 26, pad + 6);
        ctx.restore();

        // Top-left overlapping pill badge
        const badgeW = 186;
        const badgeH = 34;
        const bx = pad + 32;
        const by = pad - 15;
        ctx.save();
        applySoftShadow(ctx, shadow, tone, 'sm');
        rrect(ctx, bx, by, badgeW, badgeH, 17);
        const bg = ctx.createLinearGradient(bx, by, bx + badgeW, by);
        bg.addColorStop(0, HEX.blue);
        bg.addColorStop(1, HEX.red);
        ctx.fillStyle = bg;
        ctx.fill();
        clearShadow(ctx);
        rrect(ctx, bx + 0.8, by + 0.8, badgeW - 1.6, badgeH - 1.6, 16.2);
        ctx.strokeStyle = rgba(RGB.white, 0.65);
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.restore();

        // Right vertical silk accent bar
        rrect(ctx, pad + cw - 20, pad + 42, 6, ch - 84, 3);
        ctx.fillStyle = isBlueBg ? HEX.redBright : HEX.red;
        ctx.fill();

        if (!blank) {
          const subText = String(opts.sub == null ? 'MODEL ANSWER' : opts.sub).toUpperCase();
          const mainText = String(opts.main == null ? 'Sample Band 7.0+ Response' : opts.main);

          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          fitFont(ctx, subText, badgeW - 24, 13, 9, 800, FONT_SANS);
          ctx.fillStyle = HEX.white;
          ctx.fillText(subText, bx + badgeW * 0.5, by + badgeH * 0.52);

          ctx.textAlign = 'left';
          fitFont(ctx, mainText, cw - 148, 36, 18, 700, FONT_SANS);
          ctx.fillStyle = isBlueBg ? HEX.white : HEX.blueDark;
          ctx.fillText(mainText, pad + 92, pad + ch * 0.54);

          // Subtle ruled underline accent
          rrect(ctx, pad + 92, pad + ch * 0.72, 128, 4, 2);
          const uGrad = ctx.createLinearGradient(pad + 92, 0, pad + 220, 0);
          uGrad.addColorStop(0, isBlueBg ? HEX.white : HEX.blue);
          uGrad.addColorStop(1, HEX.red);
          ctx.fillStyle = uGrad;
          ctx.fill();
        }

        drawSoftSparkle(ctx, pad + cw - 42, pad + 32, 11, isBlueBg ? HEX.white : HEX.red, 0.9, 0.15);
      },
    },
    {
      id: 'vocab-frame',
      cat: 'frames',
      name: 'Vocab & Grammar Frame',
      tag: 'FRAME',
      w: 760,
      h: 300,
      main: 'CẤU TRÚC GHI ĐIỂM',
      sub: 'VOCAB & GRAMMAR',
      defaultMain: 'CẤU TRÚC GHI ĐIỂM',
      defaultSub: 'VOCAB & GRAMMAR',
      hasSub: true,
      shadow: true,
      draw(ctx, opts) {
        const w = opts.w || 760;
        const h = opts.h || 300;
        const tone = opts.tone || 'on-white';
        const isBlueBg = tone === 'on-blue';
        const blank = Boolean(opts.blank);
        const shadow = opts.shadow !== false;
        const pad = 26;
        const cw = w - pad * 2;
        const ch = h - pad * 2;
        const headerH = 68;

        // Outer glass frame
        drawLightGlassCardSurface(ctx, pad, pad, cw, ch, 26, tone, shadow);

        // Top clipped header ribbon
        ctx.save();
        rrect(ctx, pad, pad, cw, ch, 26);
        ctx.clip();
        const hg = ctx.createLinearGradient(pad, pad, pad + cw, pad + headerH);
        hg.addColorStop(0, isBlueBg ? HEX.white : HEX.blue);
        hg.addColorStop(0.68, isBlueBg ? HEX.ice : HEX.blueDeep);
        hg.addColorStop(1, HEX.red);
        ctx.fillStyle = hg;
        ctx.fillRect(pad, pad, cw, headerH);
        ctx.restore();

        // Subtle writing guide lines in lower content area
        for (let i = 0; i < 3; i++) {
          const ly = pad + headerH + 48 + i * 44;
          if (ly > pad + ch - 26) break;
          ctx.beginPath();
          ctx.moveTo(pad + 34, ly);
          ctx.lineTo(pad + cw - 34, ly);
          ctx.strokeStyle = isBlueBg ? rgba(RGB.white, 0.16) : rgba(RGB.blue, 0.12);
          ctx.lineWidth = 1.4;
          ctx.setLineDash([4, 6]);
          ctx.stroke();
          ctx.setLineDash([]);

          // Tiny crimson bullet dot
          ctx.beginPath();
          ctx.arc(pad + 38, ly - 10, 4, 0, Math.PI * 2);
          ctx.fillStyle = i === 0 ? HEX.red : (isBlueBg ? HEX.blueLight : HEX.blue);
          ctx.fill();
        }

        if (!blank) {
          const mainText = String(opts.main == null ? 'CẤU TRÚC GHI ĐIỂM' : opts.main).toUpperCase();
          const subText = String(opts.sub == null ? 'VOCAB & GRAMMAR' : opts.sub).toUpperCase();

          ctx.textBaseline = 'middle';
          ctx.textAlign = 'left';
          fitFont(ctx, mainText, cw - 260, 26, 15, 800, FONT_SANS);
          ctx.fillStyle = isBlueBg ? HEX.blueDark : HEX.white;
          ctx.fillText(mainText, pad + 32, pad + headerH * 0.52);

          if (subText) {
            fitFont(ctx, subText, 210, 12, 9, 800, FONT_SANS);
            const pillW = ctx.measureText(subText).width + 28;
            const px = pad + cw - pillW - 24;
            const py = pad + headerH * 0.5 - 14;
            rrect(ctx, px, py, pillW, 28, 14);
            ctx.fillStyle = isBlueBg ? HEX.red : rgba(RGB.white, 0.22);
            ctx.fill();
            ctx.textAlign = 'center';
            ctx.fillStyle = HEX.white;
            ctx.fillText(subText, px + pillW * 0.5, py + 14.5);
          }
        }

        drawSoftSparkle(ctx, pad + cw - 22, pad + ch - 22, 10, isBlueBg ? HEX.white : HEX.blueLight, 0.88, 0.22);
        drawSoftSparkle(ctx, pad + 22, pad + ch - 20, 8, HEX.red, 0.86, -0.18);
      },
    },
    {
      id: 'portrait-halo',
      cat: 'frames',
      name: 'Portrait Halo Frame',
      tag: 'FRAME',
      w: 440,
      h: 480,
      main: 'LONG • IELTS',
      sub: 'SPEAKING STUDIO',
      defaultMain: 'LONG • IELTS',
      defaultSub: 'SPEAKING STUDIO',
      hasSub: true,
      shadow: true,
      draw(ctx, opts) {
        const w = opts.w || 440;
        const h = opts.h || 480;
        const cx = w * 0.5;
        const cy = h * 0.44;
        const R = 166;
        const tone = opts.tone || 'on-white';
        const isBlueBg = tone === 'on-blue';
        const blank = Boolean(opts.blank);
        const shadow = opts.shadow !== false;

        ctx.save();
        // Transparent circular interior halo rings (ready to layer over Long's portrait!)
        const outerRingGrad = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
        outerRingGrad.addColorStop(0, isBlueBg ? HEX.white : HEX.blue);
        outerRingGrad.addColorStop(0.52, isBlueBg ? HEX.blueLight : HEX.blueLight);
        outerRingGrad.addColorStop(1, HEX.red);

        applySoftShadow(ctx, shadow, tone, 'lg');
        ctx.beginPath();
        ctx.arc(cx, cy, R, 0, Math.PI * 2);
        ctx.strokeStyle = outerRingGrad;
        ctx.lineWidth = 10;
        ctx.stroke();
        clearShadow(ctx);

        // Soft outer orbit ring
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, R + 18, -0.35, Math.PI + 0.35);
        ctx.strokeStyle = isBlueBg ? rgba(RGB.ice, 0.45) : rgba(RGB.blue, 0.28);
        ctx.lineWidth = 2.4;
        ctx.stroke();

        ctx.setLineDash([4, 8]);
        ctx.beginPath();
        ctx.arc(cx, cy, R + 18, Math.PI + 0.55, Math.PI * 2 - 0.55);
        ctx.strokeStyle = isBlueBg ? rgba(RGB.redBright, 0.65) : rgba(RGB.red, 0.52);
        ctx.lineWidth = 2.4;
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();

        // Crisp inner white rim
        ctx.beginPath();
        ctx.arc(cx, cy, R - 10, 0, Math.PI * 2);
        ctx.strokeStyle = isBlueBg ? rgba(RGB.white, 0.32) : rgba(RGB.white, 0.9);
        ctx.lineWidth = 3;
        ctx.stroke();

        // Overlapping bottom nameplate pill
        const pw = 296;
        const ph = 78;
        const px = cx - pw * 0.5;
        const py = cy + R - 26;
        drawTricolorPillSurface(ctx, px, py, pw, ph, ph * 0.5, tone, shadow);

        if (!blank) {
          const mainText = String(opts.main == null ? 'LONG • IELTS' : opts.main).toUpperCase();
          const subText = String(opts.sub == null ? 'SPEAKING STUDIO' : opts.sub).toUpperCase();

          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          fitFont(ctx, mainText, pw - 42, 26, 15, 800, FONT_SANS);
          ctx.fillStyle = isBlueBg ? HEX.blueDark : HEX.white;
          ctx.fillText(mainText, cx, py + ph * 0.38);

          if (subText) {
            fitFont(ctx, subText, pw - 52, 12, 9, 800, FONT_SANS);
            ctx.fillStyle = isBlueBg ? HEX.red : HEX.ice;
            ctx.fillText(subText, cx, py + ph * 0.72);
          }
        }

        drawSoftSparkle(ctx, cx + R * 0.88, cy - R * 0.72, 14, isBlueBg ? HEX.white : HEX.red, 0.94, 0.14);
        drawSoftSparkle(ctx, cx - R * 0.96, cy + R * 0.25, 10, isBlueBg ? HEX.redBright : HEX.blueLight, 0.88, -0.2);
        ctx.restore();
      },
    },
    {
      id: 'silk-header',
      cat: 'frames',
      name: 'Silk Header Banner',
      tag: 'FRAME',
      w: 960,
      h: 200,
      main: 'STUDY IELTS WITH LONG',
      sub: 'ACADEMIC EDITION',
      defaultMain: 'STUDY IELTS WITH LONG',
      defaultSub: 'ACADEMIC EDITION',
      hasSub: true,
      shadow: true,
      draw(ctx, opts) {
        const w = opts.w || 960;
        const h = opts.h || 200;
        const tone = opts.tone || 'on-white';
        const isBlueBg = tone === 'on-blue';
        const blank = Boolean(opts.blank);
        const shadow = opts.shadow !== false;
        const padX = 28;
        const padY = 24;
        const bw = w - padX * 2;
        const bh = h - padY * 2;

        ctx.save();
        applySoftShadow(ctx, shadow, tone, 'lg');
        rrect(ctx, padX, padY, bw, bh, 32);
        const bg = ctx.createLinearGradient(padX, padY, padX + bw, padY + bh);
        if (isBlueBg) {
          bg.addColorStop(0, rgba(RGB.white, 0.98));
          bg.addColorStop(0.55, rgba(RGB.ice, 0.96));
          bg.addColorStop(1, rgba(RGB.white, 0.94));
        } else {
          bg.addColorStop(0, HEX.blueDark);
          bg.addColorStop(0.42, HEX.blueDeep);
          bg.addColorStop(0.84, HEX.blue);
          bg.addColorStop(1, HEX.blueDeep);
        }
        ctx.fillStyle = bg;
        ctx.fill();
        clearShadow(ctx);

        // Clipped 22-strand atmospheric silk sweep inside header
        ctx.save();
        rrect(ctx, padX, padY, bw, bh, 32);
        ctx.clip();
        drawAuroraGlow(ctx, padX + bw * 0.9, padY + bh * 0.16, bw * 0.34, bh * 0.95, isBlueBg ? RGB.red : RGB.redBright, isBlueBg ? 0.14 : 0.24, -0.2);
        drawSilkFilamentBundle(ctx, {
          strands: 22,
          p0: [padX - 40, padY + bh * 0.85],
          p1: [padX + bw * 0.28, padY + bh * 0.1],
          p2: [padX + bw * 0.68, padY + bh * 1.05],
          p3: [padX + bw + 40, padY + bh * 0.14],
          spreadStart: 16,
          spreadMid1: 38,
          spreadMid2: 34,
          spreadEnd: 20,
          rgbA: isBlueBg ? RGB.blue : RGB.white,
          rgbB: isBlueBg ? RGB.red : RGB.redBright,
          rgbHighlight: RGB.white,
          alpha: isBlueBg ? 0.16 : 0.26,
          lineWidth: 1.1,
          phase: 0.4,
          blendMode: isBlueBg ? 'source-over' : 'screen',
        });
        ctx.restore();

        // Crisp rim border
        rrect(ctx, padX + 1, padY + 1, bw - 2, bh - 2, 31);
        ctx.strokeStyle = isBlueBg ? rgba(RGB.blue, 0.22) : rgba(RGB.white, 0.32);
        ctx.lineWidth = 2;
        ctx.stroke();

        // Brand 'L' crest emblem at left
        const ex = padX + 76;
        const ey = padY + bh * 0.5;
        const er = 40;
        ctx.beginPath();
        ctx.arc(ex, ey, er, 0, Math.PI * 2);
        const crestGrad = ctx.createLinearGradient(ex - er, ey - er, ex + er, ey + er);
        crestGrad.addColorStop(0, HEX.red);
        crestGrad.addColorStop(1, HEX.redBright);
        ctx.fillStyle = crestGrad;
        ctx.fill();
        ctx.strokeStyle = rgba(RGB.white, 0.82);
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `800 44px ${FONT_SANS}`;
        ctx.fillStyle = HEX.white;
        ctx.fillText('L', ex, ey + 2);

        if (!blank) {
          const mainText = String(opts.main == null ? 'STUDY IELTS WITH LONG' : opts.main).toUpperCase();
          const subText = String(opts.sub == null ? 'ACADEMIC EDITION' : opts.sub).toUpperCase();
          const tx = ex + er + 32;
          const availW = bw - (tx - padX) - 54;

          ctx.textAlign = 'left';
          if (subText) {
            fitFont(ctx, subText, availW, 13, 9, 800, FONT_SANS);
            const tagW = Math.min(availW, ctx.measureText(subText).width + 24);
            rrect(ctx, tx, padY + 34, tagW, 24, 12);
            ctx.fillStyle = isBlueBg ? HEX.blue : rgba(RGB.white, 0.18);
            ctx.fill();
            ctx.strokeStyle = isBlueBg ? rgba(RGB.blue, 0.1) : rgba(RGB.white, 0.36);
            ctx.lineWidth = 1.2;
            ctx.stroke();
            ctx.textAlign = 'center';
            ctx.fillStyle = HEX.white;
            ctx.fillText(subText, tx + tagW * 0.5, padY + 46.5);
            ctx.textAlign = 'left';
          }

          fitFont(ctx, mainText, availW, 44, 20, 800, FONT_SANS);
          ctx.fillStyle = isBlueBg ? HEX.blueDark : HEX.white;
          ctx.fillText(mainText, tx, padY + (subText ? 98 : bh * 0.52));
        }

        drawSoftSparkle(ctx, padX + bw - 34, padY + 34, 14, isBlueBg ? HEX.red : HEX.white, 0.94, 0.16);
        drawSoftSparkle(ctx, padX + bw - 68, padY + bh - 34, 9, isBlueBg ? HEX.blue : HEX.redBright, 0.88, -0.2);
        ctx.restore();
      },
    },
  ];

  /* ------------------------------------------------------------------------
     6. ASSET RENDER, DOWNLOAD & LIVE ANIMATION HELPERS
     ------------------------------------------------------------------------ */
  function findAsset(assetOrId) {
    if (!assetOrId) return null;
    if (typeof assetOrId === 'object' && typeof assetOrId.draw === 'function') return assetOrId;
    const id = String(assetOrId);
    return ASSETS.find((a) => a.id === id) || null;
  }

  function renderAsset(canvas, assetOrId, scale, overrideOpts) {
    const asset = findAsset(assetOrId);
    if (!canvas || typeof canvas.getContext !== 'function' || !asset) {
      return { ok: false, error: 'Invalid canvas or asset id' };
    }
    const sc = clamp(Number(scale) || 1, 0.25, 6);
    const outW = Math.max(1, Math.round(asset.w * sc));
    const outH = Math.max(1, Math.round(asset.h * sc));
    canvas.width = outW;
    canvas.height = outH;

    const ctx = canvas.getContext('2d', { alpha: true });
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, outW, outH);
    ctx.scale(sc, sc);

    const ov = overrideOpts || {};
    const drawOpts = {
      w: asset.w,
      h: asset.h,
      tone: ov.tone === 'on-blue' ? 'on-blue' : 'on-white',
      main: ov.main != null ? ov.main : asset.defaultMain,
      sub: ov.sub != null ? ov.sub : asset.defaultSub,
      blank: Boolean(ov.blank),
      shadow: ov.shadow != null ? Boolean(ov.shadow) : Boolean(asset.shadow),
      scale: sc,
      progressScore: ov.progressScore,
      displayText: ov.displayText,
    };

    asset.draw(ctx, drawOpts);
    return { ok: true, asset, width: outW, height: outH, canvas };
  }

  function triggerDownloadUrl(url, fileName, shouldRevoke) {
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.rel = 'noopener';
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    if (shouldRevoke && typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
      setTimeout(() => {
        try {
          URL.revokeObjectURL(url);
        } catch (_) {
          // Ignore revoke errors
        }
      }, 1500);
    }
  }

  function downloadAsset(assetOrId, scale, overrideOpts) {
    const asset = findAsset(assetOrId);
    if (!asset || typeof document === 'undefined') {
      return { ok: false, fileName: '', width: 0, height: 0 };
    }
    const sc = clamp(Number(scale) || 2, 0.5, 6);
    const offscreen = document.createElement('canvas');
    const rendered = renderAsset(offscreen, asset, sc, overrideOpts);
    if (!rendered.ok) {
      return { ok: false, fileName: '', width: 0, height: 0 };
    }

    const tone = (overrideOpts && overrideOpts.tone === 'on-blue') ? 'on-blue' : 'on-white';
    const fileName = `ielts-silk-${asset.id}-${tone}-${rendered.width}x${rendered.height}.png`;

    if (typeof offscreen.toBlob === 'function') {
      offscreen.toBlob((blob) => {
        if (blob && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
          const url = URL.createObjectURL(blob);
          triggerDownloadUrl(url, fileName, true);
        } else {
          try {
            triggerDownloadUrl(offscreen.toDataURL('image/png'), fileName, false);
          } catch (_) {
            // Silent fail if tainted or unsupported
          }
        }
      }, 'image/png');
    } else {
      try {
        triggerDownloadUrl(offscreen.toDataURL('image/png'), fileName, false);
      } catch (_) {
        return { ok: false, fileName, width: rendered.width, height: rendered.height };
      }
    }

    return { ok: true, fileName, width: rendered.width, height: rendered.height };
  }

  const activeRingAnimations = typeof WeakMap !== 'undefined' ? new WeakMap() : null;

  function formatBandLabel(val, target) {
    const v = clamp(val, 0, 9);
    const roundedHalf = Math.round(v * 2) / 2;
    if (Math.abs(v - target) < 0.01) {
      return Number.isInteger(target) ? `${target}.0` : target.toFixed(1);
    }
    return roundedHalf.toFixed(1);
  }

  function animateBandRing(canvas, targetScore, opts) {
    if (!canvas || typeof canvas.getContext !== 'function') {
      return { cancel() {}, finish() {} };
    }
    if (activeRingAnimations && activeRingAnimations.has(canvas)) {
      const prev = activeRingAnimations.get(canvas);
      if (prev && typeof prev.cancel === 'function') prev.cancel();
    }

    const o = opts || {};
    const target = clamp(Number(targetScore) || 0, 0, 9);
    const tone = o.tone === 'on-blue' ? 'on-blue' : 'on-white';
    const label = o.label == null ? 'OVERALL BAND' : String(o.label);
    const duration = Math.max(120, Number(o.duration) || 800);
    const dpr = Math.min((typeof window !== 'undefined' && window.devicePixelRatio) || 1, 2);
    const logical = 360;
    const scale = o.scale != null ? clamp(Number(o.scale), 0.25, 4) : (Math.max(canvas.clientWidth || 0, 180) / logical) * dpr;

    let cancelled = false;
    let rafId = null;
    const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();

    function paint(currentVal, isFinal) {
      renderAsset(canvas, 'band-ring', Math.max(0.5, scale), {
        tone,
        main: Number.isInteger(target) ? `${target}.0` : target.toFixed(1),
        sub: label,
        shadow: o.shadow !== false,
        blank: Boolean(o.blank),
        progressScore: currentVal,
        displayText: isFinal
          ? (Number.isInteger(target) ? `${target}.0` : target.toFixed(1))
          : formatBandLabel(currentVal, target),
      });
    }

    const ctrl = {
      cancel() {
        cancelled = true;
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      },
      finish() {
        ctrl.cancel();
        paint(target, true);
      },
    };
    if (activeRingAnimations) activeRingAnimations.set(canvas, ctrl);

    if (prefersReducedMotion()) {
      paint(target, true);
      return ctrl;
    }

    function step(now) {
      if (cancelled) return;
      const elapsed = Math.max(0, now - t0);
      const t = clamp(elapsed / duration, 0, 1);
      const eased = easeOutCubic(t);
      const current = target * eased;
      paint(current, t >= 1);
      if (t < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        rafId = null;
      }
    }

    paint(0, false);
    rafId = requestAnimationFrame(step);
    return ctrl;
  }

  function renderCodeBadge(canvas, main, sub, tone) {
    if (!canvas || typeof canvas.getContext !== 'function') {
      return { ok: false };
    }
    const asset = findAsset('code-tag');
    const cssW = canvas.clientWidth || asset.w;
    const dpr = Math.min((typeof window !== 'undefined' && window.devicePixelRatio) || 1, 2);
    const scale = clamp((cssW / asset.w) * dpr, 0.5, 4);
    return renderAsset(canvas, asset, scale, {
      tone: tone === 'on-blue' ? 'on-blue' : 'on-white',
      main: main != null ? main : asset.defaultMain,
      sub: sub != null ? sub : asset.defaultSub,
      shadow: true,
    });
  }

  function renderSparkleSvg(size, color) {
    const px = clamp(Number(size) || 18, 8, 128);
    const col = resolvePaletteColor(color, HEX.red);
    return (
      `<svg width="${px}" height="${px}" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">` +
      `<path d="M12 1.5C12.8 7.6 16.4 11.2 22.5 12C16.4 12.8 12.8 16.4 12 22.5C11.2 16.4 7.6 12.8 1.5 12C7.6 11.2 11.2 7.6 12 1.5Z" fill="${col}"/>` +
      `<circle cx="12" cy="12" r="1.5" fill="${HEX.white}" fill-opacity="0.9"/>` +
      `</svg>`
    );
  }

  /* ------------------------------------------------------------------------
     7. PUBLIC API EXPORT
     ------------------------------------------------------------------------ */
  global.IeltsSilk = Object.freeze({
    PALETTE: HEX,
    ASSETS,
    mountBackground,
    renderAsset,
    downloadAsset,
    animateBandRing,
    renderCodeBadge,
    renderSparkleSvg,
  });
})(typeof window !== 'undefined' ? window : globalThis);
