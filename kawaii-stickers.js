/* ==========================================================================
   Kawaii Stickers Engine — Study IELTS With Long (28-Asset Vector Craft)
   Strict Palette: #0A194E ink · #0656EC blue · #E61C2E red · #FFFFFF white
   Rendered ONCE on boot/theme change (zero rAF loops = locked 60fps!).
   ========================================================================== */
(() => {
  'use strict';

  const INK = '#0A194E';
  const BLUE = '#0656EC';
  const BLUE_MID = '#2F82FF';
  const BLUE_SOFT = '#8BC2FF';
  const BLUE_ICE = '#EAF3FF';
  const RED = '#E61C2E';
  const RED_BRIGHT = '#FF3347';
  const RED_BLUSH = '#FF8FA0';
  const RED_SOFT = '#FFDDE2';
  const WHITE = '#FFFFFF';

  function getColors(version) {
    const isRed = version === 'red-theme';
    return {
      isRed,
      primary: isRed ? RED : BLUE,
      primaryBright: isRed ? RED_BRIGHT : BLUE_MID,
      secondary: isRed ? BLUE : RED,
      secondaryBright: isRed ? BLUE_MID : RED_BRIGHT,
      softPrimary: isRed ? RED_SOFT : BLUE_ICE,
      softSecondary: isRed ? BLUE_ICE : RED_SOFT,
    };
  }

  function rr(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.arcTo(x + w, y, x + w, y + rad, rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.arcTo(x + w, y + h, x + w - rad, y + h, rad);
    ctx.lineTo(x + rad, y + h);
    ctx.arcTo(x, y + h, x, y + h - rad, rad);
    ctx.lineTo(x, y + rad);
    ctx.arcTo(x, y, x + rad, y, rad);
    ctx.closePath();
  }

  function setShadow(ctx, enabled) {
    if (!enabled) {
      ctx.shadowColor = 'transparent';
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
      return;
    }
    ctx.shadowColor = 'rgba(10, 25, 78, 0.24)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 10;
  }

  function noShadow(ctx) {
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
  }

  function drawStickerHalo(ctx, traceFn, opts, width = 32) {
    if (!opts.stickerRim) return;
    ctx.save();
    setShadow(ctx, opts.shadow);
    traceFn();
    ctx.strokeStyle = WHITE;
    ctx.lineWidth = width;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.fillStyle = WHITE;
    ctx.fill();
    ctx.restore();
  }

  function drawKawaiiFace(ctx, cx, cy, scale = 1, style = 'happy', inkColor = INK) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    // Rosy kawaii blush cheeks
    ctx.fillStyle = RED_BLUSH;
    ctx.globalAlpha = 0.68;
    ctx.beginPath();
    ctx.ellipse(-36, 12, 13.5, 8.2, 0, 0, Math.PI * 2);
    ctx.ellipse(36, 12, 13.5, 8.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    ctx.fillStyle = inkColor;
    ctx.strokeStyle = inkColor;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (style === 'wink') {
      ctx.beginPath();
      ctx.arc(-24, -2, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = WHITE;
      ctx.beginPath();
      ctx.arc(-26.6, -4.6, 2.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 5.8;
      ctx.beginPath();
      ctx.arc(24, 1, 9.5, Math.PI * 1.14, Math.PI * 1.86);
      ctx.stroke();
    } else if (style === 'sleepy' || style === 'sweet') {
      ctx.lineWidth = 5.8;
      ctx.beginPath();
      ctx.arc(-24, 2, 9, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(24, 2, 9, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
    } else {
      [-24, 24].forEach((ex) => {
        ctx.fillStyle = inkColor;
        ctx.beginPath();
        ctx.arc(ex, -2, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = WHITE;
        ctx.beginPath();
        ctx.arc(ex - 2.6, -4.6, 2.7, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(ex + 2.2, 1.8, 1.3, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    if (style === 'glasses') {
      ctx.strokeStyle = inkColor;
      ctx.lineWidth = 5.4;
      ctx.beginPath();
      ctx.arc(-24, -2, 16.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(24, -2, 16.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-7.5, -2);
      ctx.lineTo(7.5, -2);
      ctx.stroke();
    }

    ctx.strokeStyle = inkColor;
    ctx.lineWidth = 5.6;
    if (style === 'excited') {
      ctx.fillStyle = RED;
      ctx.beginPath();
      ctx.arc(0, 6, 13.5, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = RED_BLUSH;
      ctx.beginPath();
      ctx.ellipse(0, 14, 7.5, 3.8, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (style === 'ooh') {
      ctx.fillStyle = RED;
      ctx.beginPath();
      ctx.ellipse(0, 11, 7.5, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(0, 5, 11.5, 0.16 * Math.PI, 0.84 * Math.PI);
      ctx.stroke();
    }
    ctx.restore();
  }

  function traceScallop(ctx, cx, cy, outerR, innerR, spikes = 14) {
    ctx.beginPath();
    const total = spikes * 2;
    for (let i = 0; i <= total; i++) {
      const ang = (i * Math.PI) / spikes - Math.PI / 2;
      const r = i % 2 === 0 ? outerR : innerR;
      const x = cx + Math.cos(ang) * r;
      const y = cy + Math.sin(ang) * r;
      if (i === 0) ctx.moveTo(x, y);
      else {
        const prevAng = ((i - 1) * Math.PI) / spikes - Math.PI / 2;
        const midAng = (prevAng + ang) / 2;
        const midR = (outerR + innerR) / 2 + (i % 2 === 0 ? 6 : -2);
        ctx.quadraticCurveTo(cx + Math.cos(midAng) * midR, cy + Math.sin(midAng) * midR, x, y);
      }
    }
    ctx.closePath();
  }

  function drawSparkle(ctx, cx, cy, r, fillCol, outline = false) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx, cy - r);
    ctx.quadraticCurveTo(cx + r * 0.18, cy - r * 0.18, cx + r, cy);
    ctx.quadraticCurveTo(cx + r * 0.18, cy + r * 0.18, cx, cy + r);
    ctx.quadraticCurveTo(cx - r * 0.18, cy + r * 0.18, cx - r, cy);
    ctx.quadraticCurveTo(cx - r * 0.18, cy - r * 0.18, cx, cy - r);
    ctx.closePath();
    ctx.fillStyle = fillCol;
    ctx.fill();
    if (outline) {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4.2;
      ctx.lineJoin = 'round';
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawFloatingBubbles(ctx, items) {
    items.forEach(({ x, y, r, color, hollow }) => {
      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      if (hollow) {
        ctx.strokeStyle = color;
        ctx.lineWidth = Math.max(3.8, r * 0.36);
        ctx.stroke();
      } else {
        ctx.fillStyle = color;
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.65)';
        ctx.beginPath();
        ctx.arc(x - r * 0.28, y - r * 0.28, Math.max(1.8, r * 0.24), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });
  }

  // ---------- 1. Streak Fire Buddy ----------
  function drawStreakFireBuddy(ctx, W, H, opts) {
    const c = getColors(opts.version);
    const cx = W / 2, cy = H / 2 + 28;
    const trace = () => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - 225);
      ctx.bezierCurveTo(cx + 52, cy - 165, cx + 110, cy - 115, cx + 92, cy - 55);
      ctx.bezierCurveTo(cx + 135, cy - 90, cx + 168, cy - 42, cx + 164, cy + 48);
      ctx.bezierCurveTo(cx + 160, cy + 148, cx + 88, cy + 195, cx, cy + 195);
      ctx.bezierCurveTo(cx - 88, cy + 195, cx - 160, cy + 148, cx - 164, cy + 48);
      ctx.bezierCurveTo(cx - 168, cy - 35, cx - 122, cy - 95, cx - 86, cy - 52);
      ctx.bezierCurveTo(cx - 102, cy - 125, cx - 44, cy - 175, cx, cy - 225);
      ctx.closePath();
    };
    drawStickerHalo(ctx, trace, opts, 36);
    ctx.save();
    if (!opts.stickerRim) setShadow(ctx, opts.shadow);
    trace();
    const fg = ctx.createLinearGradient(cx, cy - 220, cx, cy + 195);
    fg.addColorStop(0, c.isRed ? RED_BRIGHT : BLUE_MID);
    fg.addColorStop(1, c.isRed ? '#C90F22' : BLUE);
    ctx.fillStyle = fg;
    ctx.fill();
    noShadow(ctx);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 10.5;
    ctx.lineJoin = 'round';
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx, cy - 75);
    ctx.bezierCurveTo(cx + 76, cy - 10, cx + 104, cy + 68, cx + 92, cy + 124);
    ctx.bezierCurveTo(cx + 78, cy + 172, cx + 38, cy + 184, cx, cy + 184);
    ctx.bezierCurveTo(cx - 38, cy + 184, cx - 78, cy + 172, cx - 92, cy + 124);
    ctx.bezierCurveTo(cx - 104, cy + 68, cx - 76, cy - 10, cx, cy - 75);
    ctx.closePath();
    ctx.fillStyle = WHITE;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 7.5;
    ctx.stroke();

    // Subtle flame gloss
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.beginPath();
    ctx.ellipse(cx - 62, cy - 68, 16, 40, 0.34, 0, Math.PI * 2);
    ctx.fill();

    drawKawaiiFace(ctx, cx, cy + 88, 1.06, 'excited');
    drawSparkle(ctx, cx - 168, cy - 122, 24, c.secondary, true);
    drawSparkle(ctx, cx + 176, cy - 138, 28, WHITE, true);
    drawFloatingBubbles(ctx, [
      { x: cx + 132, y: cy - 190, r: 10.5, color: c.primary, hollow: true },
      { x: cx - 140, y: cy - 176, r: 7.5, color: c.secondary, hollow: false },
    ]);
    ctx.restore();
  }

  // ---------- 2. Grad Cap Scholar Buddy ----------
  function drawScholarBuddy(ctx, W, H, opts) {
    const c = getColors(opts.version);
    const cx = W / 2, cy = H / 2 + 45;
    const trace = () => {
      ctx.beginPath();
      ctx.arc(cx, cy, 152, 0, Math.PI * 2);
      ctx.moveTo(cx, cy - 235);
      ctx.lineTo(cx + 185, cy - 162);
      ctx.lineTo(cx, cy - 95);
      ctx.lineTo(cx - 185, cy - 162);
      ctx.closePath();
    };
    drawStickerHalo(ctx, trace, opts, 36);
    ctx.save();
    if (!opts.stickerRim) setShadow(ctx, opts.shadow);
    ctx.beginPath();
    ctx.arc(cx, cy, 150, 0, Math.PI * 2);
    const bg = ctx.createRadialGradient(cx - 35, cy - 35, 20, cx, cy, 155);
    bg.addColorStop(0, WHITE);
    bg.addColorStop(1, BLUE_ICE);
    ctx.fillStyle = bg;
    ctx.fill();
    noShadow(ctx);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 10.5;
    ctx.stroke();

    // Bowtie
    ctx.fillStyle = c.primary;
    ctx.beginPath();
    ctx.moveTo(cx, cy + 128);
    ctx.lineTo(cx - 38, cy + 109);
    ctx.lineTo(cx - 38, cy + 149);
    ctx.closePath();
    ctx.moveTo(cx, cy + 128);
    ctx.lineTo(cx + 38, cy + 109);
    ctx.lineTo(cx + 38, cy + 149);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 7.5;
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy + 128, 13.5, 0, Math.PI * 2);
    ctx.fillStyle = WHITE;
    ctx.fill();
    ctx.stroke();

    drawKawaiiFace(ctx, cx, cy + 12, 1.38, 'glasses');

    // Grad cap crown
    ctx.beginPath();
    ctx.moveTo(cx - 102, cy - 135);
    ctx.quadraticCurveTo(cx, cy - 86, cx + 102, cy - 135);
    ctx.lineTo(cx + 95, cy - 178);
    ctx.lineTo(cx - 95, cy - 178);
    ctx.closePath();
    ctx.fillStyle = INK;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 8.5;
    ctx.stroke();

    // Mortarboard diamond
    ctx.beginPath();
    ctx.moveTo(cx, cy - 232);
    ctx.lineTo(cx + 182, cy - 164);
    ctx.lineTo(cx, cy - 104);
    ctx.lineTo(cx - 182, cy - 164);
    ctx.closePath();
    ctx.fillStyle = c.secondary;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 10.5;
    ctx.lineJoin = 'round';
    ctx.stroke();

    // Tassel
    ctx.strokeStyle = c.primary;
    ctx.lineWidth = 8.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 166);
    ctx.quadraticCurveTo(cx + 110, cy - 160, cx + 152, cy - 110);
    ctx.lineTo(cx + 152, cy - 62);
    ctx.stroke();
    ctx.fillStyle = c.primary;
    ctx.beginPath();
    ctx.arc(cx + 152, cy - 52, 14.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6.5;
    ctx.stroke();
    ctx.fillStyle = WHITE;
    ctx.beginPath();
    ctx.arc(cx, cy - 166, 11.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawSparkle(ctx, cx - 174, cy - 62, 22, c.primary, true);
    drawFloatingBubbles(ctx, [{ x: cx + 178, y: cy + 52, r: 9, color: BLUE_SOFT, hollow: false }]);
    ctx.restore();
  }

  // ---------- 3. Speaking Microphone Buddy ----------
  function drawSpeakingMicBuddy(ctx, W, H, opts) {
    const c = getColors(opts.version);
    const cx = W / 2, cy = H / 2 - 20;
    const trace = () => {
      rr(ctx, cx - 98, cy - 185, 196, 275, 98);
      ctx.moveTo(cx - 134, cy - 15);
      ctx.arc(cx, cy - 15, 134, 0, Math.PI);
      ctx.moveTo(cx - 88, cy + 205);
      ctx.lineTo(cx + 88, cy + 205);
    };
    drawStickerHalo(ctx, trace, opts, 36);
    ctx.save();
    if (!opts.stickerRim) setShadow(ctx, opts.shadow);

    ctx.strokeStyle = INK;
    ctx.lineWidth = 14.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(cx, cy - 15, 134, 0.08 * Math.PI, 0.92 * Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx, cy + 120);
    ctx.lineTo(cx, cy + 195);
    ctx.stroke();
    rr(ctx, cx - 86, cy + 184, 172, 34, 17);
    ctx.fillStyle = c.primary;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 9.5;
    ctx.stroke();

    rr(ctx, cx - 98, cy - 185, 196, 275, 98);
    ctx.fillStyle = WHITE;
    ctx.fill();
    noShadow(ctx);

    ctx.save();
    rr(ctx, cx - 98, cy - 185, 196, 275, 98);
    ctx.clip();
    ctx.fillStyle = c.secondary;
    ctx.fillRect(cx - 110, cy - 195, 220, 128);
    ctx.strokeStyle = WHITE;
    ctx.lineWidth = 8.5;
    ctx.lineCap = 'round';
    [-146, -120, -94].forEach((gy, i) => {
      const hw = i === 0 ? 34 : 52;
      ctx.beginPath();
      ctx.moveTo(cx - hw, cy + gy);
      ctx.lineTo(cx + hw, cy + gy);
      ctx.stroke();
    });
    ctx.fillStyle = c.primary;
    ctx.fillRect(cx - 110, cy - 72, 220, 16);
    ctx.restore();

    rr(ctx, cx - 98, cy - 185, 196, 275, 98);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 10.5;
    ctx.stroke();
    drawKawaiiFace(ctx, cx, cy + 12, 1.12, 'happy');

    ctx.lineWidth = 9.5;
    ctx.lineCap = 'round';
    [-1, 1].forEach((side) => {
      [156, 192].forEach((rad, i) => {
        ctx.beginPath();
        const a1 = side > 0 ? -0.26 * Math.PI : 0.74 * Math.PI;
        const a2 = side > 0 ? 0.16 * Math.PI : 1.26 * Math.PI;
        ctx.arc(cx, cy - 55, rad, a1, a2);
        ctx.strokeStyle = i === 0 ? c.primary : BLUE_SOFT;
        ctx.stroke();
      });
    });
    drawSparkle(ctx, cx + 150, cy - 175, 22, c.primary, true);
    drawFloatingBubbles(ctx, [{ x: cx - 156, y: cy - 150, r: 8.5, color: c.secondary, hollow: true }]);
    ctx.restore();
  }

  // ---------- 4. Listening Headphone Buddy ----------
  function drawHeadphoneBuddy(ctx, W, H, opts) {
    const c = getColors(opts.version);
    const cx = W / 2, cy = H / 2 + 24;
    const trace = () => {
      ctx.beginPath();
      ctx.arc(cx, cy, 148, 0, Math.PI * 2);
      ctx.arc(cx, cy - 10, 174, Math.PI, 0);
    };
    drawStickerHalo(ctx, trace, opts, 38);
    ctx.save();
    if (!opts.stickerRim) setShadow(ctx, opts.shadow);

    ctx.strokeStyle = c.primary;
    ctx.lineWidth = 28;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(cx, cy - 4, 162, Math.PI * 1.04, Math.PI * 1.96);
    ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 10.5;
    ctx.beginPath();
    ctx.arc(cx, cy - 4, 176, Math.PI * 1.02, Math.PI * 1.98);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy - 4, 148, Math.PI * 1.04, Math.PI * 1.96);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy + 8, 134, 0, Math.PI * 2);
    const g = ctx.createRadialGradient(cx - 32, cy - 30, 16, cx, cy + 8, 140);
    g.addColorStop(0, '#D4E9FF');
    g.addColorStop(1, BLUE_SOFT);
    ctx.fillStyle = g;
    ctx.fill();
    noShadow(ctx);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 10.5;
    ctx.stroke();

    [-1, 1].forEach((side) => {
      const ex = side < 0 ? cx - 178 : cx + 114;
      rr(ctx, ex, cy - 52, 64, 126, 32);
      ctx.fillStyle = c.primary;
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 10.5;
      ctx.stroke();
      rr(ctx, side < 0 ? ex + 44 : ex + 4, cy - 36, 18, 94, 9);
      ctx.fillStyle = WHITE;
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6.5;
      ctx.stroke();
    });
    drawKawaiiFace(ctx, cx, cy + 16, 1.32, 'wink');
    drawSparkle(ctx, cx + 178, cy - 134, 22, c.secondary, true);
    ctx.restore();
  }

  // ---------- 5. Band Rocket Buddy ----------
  function drawBandRocketBuddy(ctx, W, H, opts) {
    const c = getColors(opts.version);
    const cx = W / 2, cy = H / 2 - 4;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(0.46);
    const trace = () => {
      ctx.beginPath();
      ctx.moveTo(0, -212);
      ctx.bezierCurveTo(96, -138, 108, 22, 82, 124);
      ctx.lineTo(138, 178);
      ctx.lineTo(74, 172);
      ctx.lineTo(-74, 172);
      ctx.lineTo(-138, 178);
      ctx.lineTo(-82, 124);
      ctx.bezierCurveTo(-108, 22, -96, -138, 0, -212);
      ctx.closePath();
    };
    drawStickerHalo(ctx, trace, opts, 36);
    if (!opts.stickerRim) setShadow(ctx, opts.shadow);

    // Exhaust flame
    ctx.beginPath();
    ctx.moveTo(-42, 166);
    ctx.quadraticCurveTo(0, 266, 42, 166);
    ctx.closePath();
    ctx.fillStyle = c.secondary;
    ctx.fill();
    noShadow(ctx);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 9.5;
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-22, 166);
    ctx.quadraticCurveTo(0, 222, 22, 166);
    ctx.closePath();
    ctx.fillStyle = WHITE;
    ctx.fill();

    // Side fins
    [-1, 1].forEach((side) => {
      ctx.beginPath();
      ctx.moveTo(side * 76, 62);
      ctx.quadraticCurveTo(side * 144, 104, side * 136, 176);
      ctx.lineTo(side * 66, 144);
      ctx.closePath();
      ctx.fillStyle = c.secondary;
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 10;
      ctx.lineJoin = 'round';
      ctx.stroke();
    });

    // Rocket body
    ctx.beginPath();
    ctx.moveTo(0, -208);
    ctx.bezierCurveTo(92, -132, 104, 24, 78, 146);
    ctx.lineTo(-78, 146);
    ctx.bezierCurveTo(-104, 24, -92, -132, 0, -208);
    ctx.closePath();
    const bg = ctx.createLinearGradient(-84, -120, 84, 140);
    bg.addColorStop(0, WHITE);
    bg.addColorStop(1, BLUE_ICE);
    ctx.fillStyle = bg;
    ctx.fill();

    // Clipped nose cone & stripe
    ctx.save();
    ctx.clip();
    ctx.fillStyle = c.primary;
    ctx.fillRect(-120, -220, 240, 122);
    ctx.fillStyle = c.secondary;
    ctx.fillRect(-120, 114, 240, 42);
    ctx.restore();

    ctx.strokeStyle = INK;
    ctx.lineWidth = 10.5;
    ctx.stroke();

    // Porthole window with kawaii face
    ctx.beginPath();
    ctx.arc(0, 14, 62, 0, Math.PI * 2);
    ctx.fillStyle = c.primary;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 9;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 14, 48, 0, Math.PI * 2);
    ctx.fillStyle = WHITE;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6.5;
    ctx.stroke();
    drawKawaiiFace(ctx, 0, 16, 0.72, 'excited');
    ctx.restore();

    drawSparkle(ctx, cx - 178, cy - 118, 24, c.primary, true);
    drawSparkle(ctx, cx + 178, cy + 88, 22, WHITE, true);
    drawFloatingBubbles(ctx, [
      { x: cx - 156, y: cy + 128, r: 10, color: BLUE_SOFT, hollow: false },
      { x: cx + 148, y: cy - 168, r: 9.5, color: c.secondary, hollow: true },
    ]);
  }

  // ---------- 6. Vocab Book Buddy ----------
  function drawVocabBookBuddy(ctx, W, H, opts) {
    const c = getColors(opts.version);
    const cx = W / 2, cy = H / 2;
    const trace = () => rr(ctx, cx - 155, cy - 180, 310, 358, 42);
    drawStickerHalo(ctx, trace, opts, 36);
    ctx.save();
    if (!opts.stickerRim) setShadow(ctx, opts.shadow);

    // Ribbon bookmark
    ctx.beginPath();
    ctx.moveTo(cx + 52, cy + 150);
    ctx.lineTo(cx + 106, cy + 150);
    ctx.lineTo(cx + 106, cy + 224);
    ctx.lineTo(cx + 79, cy + 198);
    ctx.lineTo(cx + 52, cy + 224);
    ctx.closePath();
    ctx.fillStyle = c.primary;
    ctx.fill();
    noShadow(ctx);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 8.5;
    ctx.lineJoin = 'round';
    ctx.stroke();

    rr(ctx, cx - 142, cy - 164, 306, 344, 38);
    ctx.fillStyle = WHITE;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 10.5;
    ctx.stroke();

    rr(ctx, cx - 155, cy - 180, 296, 336, 38);
    ctx.fillStyle = c.secondary;
    ctx.fill();
    ctx.save();
    rr(ctx, cx - 155, cy - 180, 296, 336, 38);
    ctx.clip();
    ctx.fillStyle = INK;
    ctx.fillRect(cx - 155, cy - 180, 52, 350);
    ctx.restore();
    rr(ctx, cx - 155, cy - 180, 296, 336, 38);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 10.5;
    ctx.stroke();

    rr(ctx, cx - 72, cy - 118, 178, 152, 28);
    ctx.fillStyle = WHITE;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 8.5;
    ctx.stroke();
    drawKawaiiFace(ctx, cx + 17, cy - 42, 1.02, 'sweet');

    ctx.strokeStyle = WHITE;
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 56, cy + 78);
    ctx.lineTo(cx + 88, cy + 78);
    ctx.moveTo(cx - 24, cy + 108);
    ctx.lineTo(cx + 58, cy + 108);
    ctx.stroke();
    drawSparkle(ctx, cx + 168, cy - 166, 24, c.primary, true);
    drawFloatingBubbles(ctx, [{ x: cx - 178, y: cy + 144, r: 8, color: c.primary, hollow: true }]);
    ctx.restore();
  }

  // ---------- 7. Trophy Sticker ----------
  function drawTrophySticker(ctx, W, H, opts) {
    const c = getColors(opts.version);
    const cx = W / 2, cy = H / 2;
    const trace = () => {
      ctx.beginPath();
      ctx.arc(cx, cy - 48, 134, 0, Math.PI);
      ctx.lineTo(cx - 134, cy - 165);
      ctx.lineTo(cx + 134, cy - 165);
      ctx.closePath();
      rr(ctx, cx - 102, cy + 128, 204, 62, 20);
    };
    drawStickerHalo(ctx, trace, opts, 36);
    ctx.save();
    if (!opts.stickerRim) setShadow(ctx, opts.shadow);

    [-1, 1].forEach((side) => {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 34;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(cx + side * 124, cy - 92, 58, side > 0 ? -Math.PI * 0.48 : Math.PI * 0.52, side > 0 ? Math.PI * 0.48 : Math.PI * 1.48);
      ctx.stroke();
      ctx.strokeStyle = c.secondary;
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.arc(cx + side * 124, cy - 92, 58, side > 0 ? -Math.PI * 0.45 : Math.PI * 0.55, side > 0 ? Math.PI * 0.45 : Math.PI * 1.45);
      ctx.stroke();
    });

    ctx.fillStyle = WHITE;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 10.5;
    ctx.beginPath();
    ctx.moveTo(cx - 24, cy + 72);
    ctx.lineTo(cx + 24, cy + 72);
    ctx.lineTo(cx + 38, cy + 132);
    ctx.lineTo(cx - 38, cy + 132);
    ctx.closePath();
    ctx.fill();
    noShadow(ctx);
    ctx.stroke();

    rr(ctx, cx - 104, cy + 128, 208, 62, 22);
    ctx.fillStyle = INK;
    ctx.fill();
    ctx.stroke();
    rr(ctx, cx - 54, cy + 144, 108, 28, 14);
    ctx.fillStyle = c.primary;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(cx - 134, cy - 164);
    ctx.lineTo(cx + 134, cy - 164);
    ctx.lineTo(cx + 126, cy - 52);
    ctx.bezierCurveTo(cx + 120, cy + 48, cx + 56, cy + 88, cx, cy + 88);
    ctx.bezierCurveTo(cx - 56, cy + 88, cx - 120, cy + 48, cx - 126, cy - 52);
    ctx.closePath();
    const cg = ctx.createLinearGradient(cx - 130, cy - 160, cx + 130, cy + 80);
    cg.addColorStop(0, WHITE);
    cg.addColorStop(1, BLUE_ICE);
    ctx.fillStyle = cg;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 10.5;
    ctx.lineJoin = 'round';
    ctx.stroke();

    rr(ctx, cx - 148, cy - 186, 296, 36, 18);
    ctx.fillStyle = c.primary;
    ctx.fill();
    ctx.stroke();
    drawKawaiiFace(ctx, cx, cy - 42, 1.15, 'happy');
    drawSparkle(ctx, cx - 176, cy - 174, 24, c.primary, true);
    drawSparkle(ctx, cx + 180, cy - 154, 28, WHITE, true);
    drawFloatingBubbles(ctx, [{ x: cx + 168, y: cy + 86, r: 9, color: c.secondary, hollow: true }]);
    ctx.restore();
  }

  // ---------- 8. Pomodoro Clock Buddy ----------
  function drawClockBuddy(ctx, W, H, opts) {
    const c = getColors(opts.version);
    const cx = W / 2, cy = H / 2 + 18;
    const trace = () => {
      ctx.beginPath();
      ctx.arc(cx, cy, 168, 0, Math.PI * 2);
      ctx.arc(cx - 126, cy - 136, 54, 0, Math.PI * 2);
      ctx.arc(cx + 126, cy - 136, 54, 0, Math.PI * 2);
    };
    drawStickerHalo(ctx, trace, opts, 36);
    ctx.save();
    if (!opts.stickerRim) setShadow(ctx, opts.shadow);

    ctx.strokeStyle = INK;
    ctx.lineWidth = 18;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 96, cy + 136);
    ctx.lineTo(cx - 124, cy + 178);
    ctx.moveTo(cx + 96, cy + 136);
    ctx.lineTo(cx + 124, cy + 178);
    ctx.stroke();

    [-1, 1].forEach((side) => {
      ctx.save();
      ctx.translate(cx + side * 124, cy - 132);
      ctx.rotate(side * 0.65);
      ctx.beginPath();
      ctx.arc(0, 12, 54, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = c.primary;
      ctx.fill();
      noShadow(ctx);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 10.5;
      ctx.stroke();
      ctx.restore();
    });

    ctx.beginPath();
    ctx.arc(cx, cy, 164, 0, Math.PI * 2);
    ctx.fillStyle = c.secondary;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 10.5;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, 130, 0, Math.PI * 2);
    ctx.fillStyle = WHITE;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 8.5;
    ctx.stroke();

    ctx.strokeStyle = BLUE_SOFT;
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    [[0, -102, 0, -84], [102, 0, 84, 0], [0, 102, 0, 84], [-102, 0, -84, 0]].forEach(([x1, y1, x2, y2]) => {
      ctx.beginPath();
      ctx.moveTo(cx + x1, cy + y1);
      ctx.lineTo(cx + x2, cy + y2);
      ctx.stroke();
    });
    ctx.strokeStyle = c.primary;
    ctx.lineWidth = 9.5;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 16);
    ctx.lineTo(cx, cy - 72);
    ctx.moveTo(cx, cy - 16);
    ctx.lineTo(cx + 46, cy - 38);
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(cx, cy - 16, 8.5, 0, Math.PI * 2);
    ctx.fill();
    drawKawaiiFace(ctx, cx, cy + 36, 0.96, 'happy');
    ctx.restore();
  }

  // ---------- 9. Idea Lightbulb Buddy ----------
  function drawIdeaBulbBuddy(ctx, W, H, opts) {
    const c = getColors(opts.version);
    const cx = W / 2, cy = H / 2 - 22;
    const trace = () => {
      ctx.beginPath();
      ctx.arc(cx, cy - 18, 146, Math.PI * 0.72, Math.PI * 2.28);
      ctx.lineTo(cx + 72, cy + 165);
      ctx.lineTo(cx - 72, cy + 165);
      ctx.closePath();
    };
    drawStickerHalo(ctx, trace, opts, 36);
    ctx.save();
    if (!opts.stickerRim) setShadow(ctx, opts.shadow);

    ctx.lineWidth = 10.5;
    ctx.lineCap = 'round';
    [-2.4, -1.95, -1.57, -1.19, -0.74].forEach((ang, i) => {
      const r1 = 178, r2 = i === 2 ? 222 : 206;
      ctx.strokeStyle = i % 2 === 0 ? c.primary : c.secondary;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * r1, cy - 18 + Math.sin(ang) * r1);
      ctx.lineTo(cx + Math.cos(ang) * r2, cy - 18 + Math.sin(ang) * r2);
      ctx.stroke();
    });

    ctx.beginPath();
    ctx.arc(cx, cy - 18, 142, Math.PI * 0.75, Math.PI * 2.25);
    ctx.quadraticCurveTo(cx + 95, cy + 102, cx + 68, cy + 148);
    ctx.lineTo(cx - 68, cy + 148);
    ctx.quadraticCurveTo(cx - 95, cy + 102, cx - 100, cy + 82);
    ctx.closePath();
    const g = ctx.createRadialGradient(cx - 30, cy - 45, 20, cx, cy, 160);
    g.addColorStop(0, WHITE);
    g.addColorStop(1, c.softPrimary);
    ctx.fillStyle = g;
    ctx.fill();
    noShadow(ctx);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 10.5;
    ctx.lineJoin = 'round';
    ctx.stroke();

    // Gloss dot
    ctx.fillStyle = WHITE;
    ctx.beginPath();
    ctx.ellipse(cx - 66, cy - 78, 16, 30, 0.55, 0, Math.PI * 2);
    ctx.fill();

    rr(ctx, cx - 64, cy + 146, 128, 34, 16);
    ctx.fillStyle = c.secondary;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 9.5;
    ctx.stroke();
    rr(ctx, cx - 48, cy + 178, 96, 30, 15);
    ctx.fillStyle = INK;
    ctx.fill();
    ctx.stroke();
    drawKawaiiFace(ctx, cx, cy + 4, 1.25, 'happy');
    ctx.restore();
  }

  // ---------- 10. Globe Buddy ----------
  function drawGlobeBuddy(ctx, W, H, opts) {
    const c = getColors(opts.version);
    const cx = W / 2, cy = H / 2;
    drawStickerHalo(ctx, () => { ctx.beginPath(); ctx.arc(cx, cy, 154, 0, Math.PI * 2); }, opts, 36);
    ctx.save();
    if (!opts.stickerRim) setShadow(ctx, opts.shadow);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.34);
    ctx.strokeStyle = c.primary;
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.ellipse(0, 0, 232, 66, 0, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 8.5;
    ctx.beginPath();
    ctx.ellipse(0, 0, 240, 74, 0, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();
    ctx.restore();

    ctx.beginPath();
    ctx.arc(cx, cy, 150, 0, Math.PI * 2);
    const gg = ctx.createRadialGradient(cx - 40, cy - 40, 20, cx, cy, 155);
    gg.addColorStop(0, '#3D92FF');
    gg.addColorStop(1, BLUE);
    ctx.fillStyle = gg;
    ctx.fill();
    noShadow(ctx);

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, 150, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    rr(ctx, cx - 155, cy - 95, 118, 54, 27);
    ctx.fill();
    rr(ctx, cx + 62, cy - 115, 120, 62, 31);
    ctx.fill();
    rr(ctx, cx + 56, cy + 56, 118, 52, 26);
    ctx.fill();
    ctx.restore();

    ctx.beginPath();
    ctx.arc(cx, cy, 150, 0, Math.PI * 2);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 10.5;
    ctx.stroke();
    drawKawaiiFace(ctx, cx, cy + 4, 1.25, 'happy', WHITE);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.34);
    ctx.strokeStyle = c.primary;
    ctx.lineWidth = 18;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.ellipse(0, 0, 232, 66, 0, 0.02, Math.PI - 0.02);
    ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 7.5;
    ctx.beginPath();
    ctx.ellipse(0, 0, 240, 74, 0, 0.05, Math.PI - 0.05);
    ctx.stroke();
    ctx.fillStyle = WHITE;
    ctx.beginPath();
    ctx.arc(178, 42, 18.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    drawSparkle(ctx, cx - 175, cy - 145, 22, c.primary, true);
    ctx.restore();
  }

  // ---------- 11. Gift Reward Sticker ----------
  function drawGiftSticker(ctx, W, H, opts) {
    const c = getColors(opts.version);
    const cx = W / 2, cy = H / 2 + 28;
    const trace = () => {
      rr(ctx, cx - 154, cy - 86, 308, 250, 36);
      rr(ctx, cx - 174, cy - 148, 348, 76, 30);
    };
    drawStickerHalo(ctx, trace, opts, 36);
    ctx.save();
    if (!opts.stickerRim) setShadow(ctx, opts.shadow);

    // Bow loops
    [-1, 1].forEach((side) => {
      ctx.save();
      ctx.translate(cx + side * 66, cy - 176);
      ctx.rotate(side * -0.42);
      ctx.beginPath();
      ctx.ellipse(0, 0, 62, 36, 0, 0, Math.PI * 2);
      ctx.fillStyle = c.secondary;
      ctx.fill();
      noShadow(ctx);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 10.5;
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(side * -6, 4, 28, 14, 0, 0, Math.PI * 2);
      ctx.fillStyle = WHITE;
      ctx.globalAlpha = 0.35;
      ctx.fill();
      ctx.restore();
    });

    // Gift body
    rr(ctx, cx - 152, cy - 82, 304, 244, 36);
    const gb = ctx.createLinearGradient(cx - 140, cy - 70, cx + 140, cy + 160);
    gb.addColorStop(0, WHITE);
    gb.addColorStop(1, c.softPrimary);
    ctx.fillStyle = gb;
    ctx.fill();
    noShadow(ctx);

    // Vertical ribbon stripe
    ctx.save();
    rr(ctx, cx - 152, cy - 82, 304, 244, 36);
    ctx.clip();
    ctx.fillStyle = c.secondary;
    ctx.fillRect(cx - 32, cy - 88, 64, 260);
    ctx.restore();

    rr(ctx, cx - 152, cy - 82, 304, 244, 36);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 10.5;
    ctx.stroke();

    // Lid
    rr(ctx, cx - 172, cy - 146, 344, 74, 28);
    ctx.fillStyle = c.primary;
    ctx.fill();
    ctx.save();
    rr(ctx, cx - 172, cy - 146, 344, 74, 28);
    ctx.clip();
    ctx.fillStyle = c.secondary;
    ctx.fillRect(cx - 36, cy - 150, 72, 86);
    ctx.restore();
    rr(ctx, cx - 172, cy - 146, 344, 74, 28);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 10.5;
    ctx.stroke();

    // Bow center knot
    ctx.beginPath();
    ctx.arc(cx, cy - 152, 24, 0, Math.PI * 2);
    ctx.fillStyle = WHITE;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 9.5;
    ctx.stroke();

    // Cute oval badge + face on gift box
    rr(ctx, cx - 86, cy + 4, 172, 118, 34);
    ctx.fillStyle = WHITE;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 8.5;
    ctx.stroke();
    drawKawaiiFace(ctx, cx, cy + 62, 0.98, 'happy');

    drawSparkle(ctx, cx - 186, cy - 158, 24, c.primary, true);
    drawSparkle(ctx, cx + 190, cy - 134, 26, WHITE, true);
    drawFloatingBubbles(ctx, [
      { x: cx + 178, y: cy + 92, r: 9.5, color: c.secondary, hollow: true },
      { x: cx - 178, y: cy + 122, r: 8, color: BLUE_SOFT, hollow: false },
    ]);
    ctx.restore();
  }

  // ---------- 12. Pencil Buddy ----------
  function drawPencilBuddy(ctx, W, H, opts) {
    const c = getColors(opts.version);
    const cx = W / 2, cy = H / 2;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(0.58);
    const trace = () => {
      rr(ctx, -64, -208, 128, 315, 28);
      ctx.moveTo(-64, 102);
      ctx.lineTo(0, 214);
      ctx.lineTo(64, 102);
      ctx.closePath();
    };
    drawStickerHalo(ctx, trace, opts, 36);
    if (!opts.stickerRim) setShadow(ctx, opts.shadow);

    rr(ctx, -64, -206, 128, 78, 32);
    ctx.fillStyle = c.primary;
    ctx.fill();
    noShadow(ctx);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 10.5;
    ctx.stroke();
    ctx.fillStyle = WHITE;
    ctx.fillRect(-64, -148, 128, 42);
    ctx.strokeRect(-64, -148, 128, 42);
    ctx.fillStyle = c.secondary;
    ctx.fillRect(-64, -106, 128, 208);
    ctx.fillStyle = c.secondaryBright;
    ctx.fillRect(-26, -106, 52, 208);
    ctx.strokeRect(-64, -106, 128, 208);

    ctx.beginPath();
    ctx.moveTo(-64, 102);
    ctx.lineTo(0, 214);
    ctx.lineTo(64, 102);
    ctx.closePath();
    ctx.fillStyle = '#FFF0DA';
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-22, 174);
    ctx.lineTo(0, 214);
    ctx.lineTo(22, 174);
    ctx.closePath();
    ctx.fillStyle = INK;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(0, -4, 48, 0, Math.PI * 2);
    ctx.fillStyle = WHITE;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 8.5;
    ctx.stroke();
    drawKawaiiFace(ctx, 0, 0, 0.68, 'happy');
    ctx.restore();
    drawSparkle(ctx, cx + 165, cy - 145, 22, c.primary, true);
  }

  // ---------- 13. Dreamy Cloud & Rainbow ----------
  function drawDreamyCloudRainbow(ctx, W, H, opts) {
    const c = getColors(opts.version);
    const cx = W / 2, cy = H / 2 + 54;
    const trace = () => {
      ctx.beginPath();
      ctx.moveTo(cx - 195, cy + 72);
      ctx.arc(cx - 155, cy + 14, 74, Math.PI * 0.5, Math.PI * 1.48);
      ctx.arc(cx - 56, cy - 38, 96, Math.PI * 1.05, Math.PI * 1.9);
      ctx.arc(cx + 84, cy - 22, 86, Math.PI * 1.15, Math.PI * 1.95);
      ctx.arc(cx + 168, cy + 20, 68, Math.PI * 1.38, Math.PI * 0.5);
      ctx.closePath();
    };
    ctx.save();
    const rCy = cy + 16;
    if (opts.stickerRim) {
      ctx.strokeStyle = WHITE;
      ctx.lineWidth = 44;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(cx, rCy, 184, Math.PI * 1.08, Math.PI * 1.92);
      ctx.stroke();
    }
    [{ rad: 214, col: c.primary }, { rad: 184, col: BLUE_SOFT }, { rad: 154, col: c.secondary }].forEach((b) => {
      ctx.strokeStyle = b.col;
      ctx.lineWidth = 26;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(cx, rCy, b.rad, Math.PI * 1.08, Math.PI * 1.92);
      ctx.stroke();
    });
    ctx.restore();

    drawStickerHalo(ctx, trace, opts, 32);
    ctx.save();
    if (!opts.stickerRim) setShadow(ctx, opts.shadow);
    trace();
    ctx.fillStyle = WHITE;
    ctx.fill();
    noShadow(ctx);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 10.5;
    ctx.lineJoin = 'round';
    ctx.stroke();
    drawKawaiiFace(ctx, cx + 6, cy + 18, 1.18, 'sweet');
    drawSparkle(ctx, cx - 225, cy - 115, 22, c.primary, true);
    drawSparkle(ctx, cx + 225, cy - 95, 24, WHITE, true);
    ctx.restore();
  }

  // ---------- 14. Corner Ornament Sun & Orbit ----------
  function drawCornerOrnament(ctx, W, H, opts) {
    const c = getColors(opts.version);
    const cx = W / 2, cy = H / 2;
    ctx.save();
    ctx.fillStyle = c.softSecondary;
    ctx.beginPath();
    ctx.arc(cx + 68, cy - 58, 188, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = c.softPrimary;
    ctx.beginPath();
    ctx.arc(cx - 110, cy + 92, 114, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.setLineDash([12, 14]);
    ctx.strokeStyle = c.secondary;
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.arc(cx + 40, cy - 30, 224, Math.PI * 0.45, Math.PI * 1.18);
    ctx.stroke();
    ctx.restore();

    const sx = cx + 44, sy = cy - 42;
    const traceSun = () => traceScallop(ctx, sx, sy, 98, 82, 14);
    drawStickerHalo(ctx, traceSun, opts, 26);
    traceSun();
    ctx.fillStyle = c.primary;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 8.5;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(sx, sy, 62, 0, Math.PI * 2);
    ctx.fillStyle = WHITE;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6.5;
    ctx.stroke();
    drawKawaiiFace(ctx, sx, sy + 2, 0.72, 'happy');
    drawSparkle(ctx, cx - 155, cy - 115, 28, c.secondary, true);
    drawSparkle(ctx, cx + 172, cy + 112, 24, c.primary, true);
    drawFloatingBubbles(ctx, [
      { x: sx - 58, y: sy - 118, r: 12, color: c.primary, hollow: true },
      { x: sx + 84, y: sy - 108, r: 8, color: c.secondary, hollow: false },
      { x: cx - 55, y: cy + 145, r: 10, color: c.secondary, hollow: true },
    ]);
    ctx.restore();
  }

  // ---------- 15. Confetti & Sparkles Cluster ----------
  function drawConfettiCluster(ctx, W, H, opts) {
    const c = getColors(opts.version);
    const cx = W / 2, cy = H / 2;
    ctx.save();
    const squiggle = (x, y, rot, col) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.lineCap = 'round';
      if (opts.stickerRim) {
        ctx.strokeStyle = WHITE;
        ctx.lineWidth = 28;
        ctx.beginPath();
        ctx.moveTo(-60, 0);
        ctx.bezierCurveTo(-30, -34, 0, 34, 30, 0);
        ctx.stroke();
      }
      ctx.strokeStyle = col;
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(-60, 0);
      ctx.bezierCurveTo(-30, -34, 0, 34, 30, 0);
      ctx.stroke();
      ctx.restore();
    };
    squiggle(cx - 120, cy - 88, -0.5, c.primary);
    squiggle(cx + 128, cy + 92, 0.45, c.secondary);
    drawSparkle(ctx, cx, cy - 12, 62, c.primary, true);
    drawSparkle(ctx, cx - 138, cy + 88, 42, c.secondary, true);
    drawSparkle(ctx, cx + 158, cy - 18, 36, WHITE, true);
    drawFloatingBubbles(ctx, [
      { x: cx + 82, y: cy - 68, r: 12, color: c.primary, hollow: true },
      { x: cx - 72, y: cy - 12, r: 9, color: c.secondary, hollow: false },
      { x: cx + 12, y: cy + 96, r: 13, color: BLUE_SOFT, hollow: true },
    ]);
    ctx.restore();
  }

  // ---------- 16. Level-Up Celebration Banner (retained for results view) ----------
  function drawLevelUpBanner(ctx, W, H, opts) {
    const c = getColors(opts.version);
    const cx = W / 2, cy = H / 2;
    ctx.save();
    [[-1, 56], [1, W - 56]].forEach(([dir, xEdge]) => {
      ctx.beginPath();
      ctx.moveTo(cx + dir * 240, cy - 34);
      ctx.lineTo(xEdge, cy - 52);
      ctx.lineTo(xEdge + dir * -32, cy + 4);
      ctx.lineTo(xEdge, cy + 56);
      ctx.lineTo(cx + dir * 240, cy + 38);
      ctx.closePath();
      ctx.fillStyle = c.secondary;
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 8.5;
      ctx.lineJoin = 'round';
      ctx.stroke();
    });

    const trace = () => rr(ctx, cx - 280, cy - 66, 560, 132, 66);
    drawStickerHalo(ctx, trace, opts, 26);
    trace();
    const g = ctx.createLinearGradient(cx - 280, cy, cx + 280, cy);
    g.addColorStop(0, BLUE);
    g.addColorStop(0.5, BLUE_MID);
    g.addColorStop(1, RED);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 10.5;
    ctx.stroke();

    drawSparkle(ctx, cx - 216, cy, 28, WHITE, true);
    drawSparkle(ctx, cx + 216, cy, 28, WHITE, true);
    ctx.fillStyle = WHITE;
    ctx.font = '900 44px "Be Vietnam Pro","Inter",sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('BAND LEVEL UP!', cx, cy + 2);
    ctx.restore();
  }

  const REGISTRY = {
    'streak-fire-buddy': { w: 640, h: 640, fn: drawStreakFireBuddy },
    'scholar-buddy': { w: 640, h: 640, fn: drawScholarBuddy },
    'speaking-mic-buddy': { w: 640, h: 640, fn: drawSpeakingMicBuddy },
    'headphone-buddy': { w: 640, h: 640, fn: drawHeadphoneBuddy },
    'band-rocket-buddy': { w: 640, h: 640, fn: drawBandRocketBuddy },
    'vocab-book-buddy': { w: 640, h: 640, fn: drawVocabBookBuddy },
    'trophy-sticker': { w: 640, h: 640, fn: drawTrophySticker },
    'clock-buddy': { w: 640, h: 640, fn: drawClockBuddy },
    'idea-bulb-buddy': { w: 640, h: 640, fn: drawIdeaBulbBuddy },
    'globe-buddy': { w: 640, h: 640, fn: drawGlobeBuddy },
    'gift-sticker': { w: 640, h: 640, fn: drawGiftSticker },
    'pencil-buddy': { w: 640, h: 640, fn: drawPencilBuddy },
    'dreamy-cloud-rainbow': { w: 720, h: 560, fn: drawDreamyCloudRainbow },
    'corner-ornament': { w: 640, h: 640, fn: drawCornerOrnament },
    'confetti-cluster': { w: 640, h: 640, fn: drawConfettiCluster },
    'level-up-banner': { w: 840, h: 200, fn: drawLevelUpBanner },
  };

  function render(canvas, id, opts = {}) {
    const def = REGISTRY[id];
    if (!canvas || !def) return;
    const cssW = Number(opts.cssW || canvas.clientWidth || 72);
    const cssH = Math.round(cssW * (def.h / def.w));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(24, Math.round(cssW * dpr));
    canvas.height = Math.max(24, Math.round(cssH * dpr));
    canvas.style.width = `${cssW}px`;
    canvas.style.height = `${cssH}px`;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.scale(canvas.width / def.w, canvas.height / def.h);
    def.fn(ctx, def.w, def.h, {
      version: opts.version || 'blue-theme',
      stickerRim: opts.stickerRim !== false,
      shadow: opts.shadow !== false,
    });
    ctx.restore();
  }

  function hydrateAll(root = document, version = 'blue-theme', defaultRim = true) {
    if (!root) return;
    root.querySelectorAll('canvas[data-sticker]').forEach((c) => {
      const hasExplicitRim = c.dataset.rim !== undefined;
      render(c, c.dataset.sticker, {
        cssW: Number(c.dataset.size || 68),
        version: c.dataset.forceVersion || version,
        stickerRim: hasExplicitRim ? (c.dataset.rim !== 'false') : defaultRim,
        shadow: c.dataset.shadow !== 'false',
      });
    });
  }

  // ---------- Exact Plush Scalloped Streak Seal (Light & Dark + Sad/Happy Flame) ----------
  function renderStreakSeal(canvas, opts = {}) {
    if (!canvas) return;
    const cssSize = Number(opts.cssSize || 176);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(cssSize * dpr);
    canvas.height = Math.round(cssSize * dpr);
    canvas.style.width = `${cssSize}px`;
    canvas.style.height = `${cssSize}px`;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 640, H = 640, cx = 320, cy = 320;
    const isDark = opts.theme === 'dark';
    const doneToday = Boolean(opts.doneToday);
    const countText = String(Math.max(0, Number(opts.count || 0)));
    const labelText = String(opts.label || 'ngày liên tiếp');

    // Light mode (Blue card) -> Crimson Red seal; Dark mode (Red card) -> Royal Blue seal
    const c = isDark
      ? { primary: BLUE, primaryBright: BLUE_MID, secondary: RED, soft: BLUE_ICE, ring: 'rgba(6, 86, 236, 0.28)' }
      : { primary: RED, primaryBright: RED_BRIGHT, secondary: BLUE, soft: RED_SOFT, ring: 'rgba(230, 28, 46, 0.28)' };

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.scale(canvas.width / W, canvas.height / H);

    // 1. Thick white die-cut sticker halo with soft navy shadow
    const traceOuter = () => traceScallop(ctx, cx, cy, 240, 218, 16);
    ctx.save();
    ctx.shadowColor = 'rgba(10, 25, 78, 0.28)';
    ctx.shadowBlur = 26;
    ctx.shadowOffsetY = 12;
    traceOuter();
    ctx.strokeStyle = WHITE;
    ctx.lineWidth = 34;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.fillStyle = WHITE;
    ctx.fill();
    ctx.restore();

    // 2. Plush colored scalloped cushion
    traceOuter();
    const outerG = ctx.createLinearGradient(cx - 210, cy - 210, cx + 210, cy + 210);
    outerG.addColorStop(0, c.primaryBright);
    outerG.addColorStop(1, c.primary);
    ctx.fillStyle = outerG;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 9;
    ctx.lineJoin = 'round';
    ctx.stroke();

    // 3. Clean luminous inner white disc
    ctx.beginPath();
    ctx.arc(cx, cy, 186, 0, Math.PI * 2);
    const innerG = ctx.createRadialGradient(cx, cy - 48, 18, cx, cy, 186);
    innerG.addColorStop(0, WHITE);
    innerG.addColorStop(1, c.soft);
    ctx.fillStyle = innerG;
    ctx.fill();
    ctx.strokeStyle = WHITE;
    ctx.lineWidth = 8;
    ctx.stroke();

    // 4. Subtle refined dashed accent ring
    ctx.save();
    ctx.setLineDash([10, 12]);
    ctx.strokeStyle = c.ring;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.arc(cx, cy, 166, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // 5. Corner sparkles matching Image 3
    drawSparkle(ctx, cx + 162, cy - 156, 26, c.secondary, true);
    drawSparkle(ctx, cx - 168, cy - 134, 17, WHITE, true);

    // 6. Flame Buddy on left (SAD teary slate-blue if unlit, BLAZING happy if lit!)
    const digits = countText.length;
    const fx = digits > 1 ? cx - 86 : cx - 64;
    const fy = cy - 26;
    ctx.save();
    ctx.translate(fx, fy);
    ctx.scale(0.36, 0.36);

    ctx.beginPath();
    ctx.moveTo(0, -195);
    ctx.bezierCurveTo(48, -140, 96, -96, 80, -40);
    ctx.bezierCurveTo(118, -70, 146, -28, 142, 46);
    ctx.bezierCurveTo(138, 134, 76, 176, 0, 176);
    ctx.bezierCurveTo(-76, 176, -138, 134, -142, 46);
    ctx.bezierCurveTo(-146, -24, -106, -74, -74, -38);
    ctx.bezierCurveTo(-88, -102, -38, -152, 0, -195);
    ctx.closePath();

    const fg = ctx.createLinearGradient(0, -195, 0, 176);
    if (doneToday) {
      fg.addColorStop(0, RED_BRIGHT);
      fg.addColorStop(1, RED);
    } else {
      fg.addColorStop(0, '#94A3B8');
      fg.addColorStop(1, '#475569');
    }
    ctx.fillStyle = fg;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 18;
    ctx.lineJoin = 'round';
    ctx.stroke();

    // Inner white teardrop belly
    ctx.beginPath();
    ctx.moveTo(0, -68);
    ctx.bezierCurveTo(64, -8, 88, 60, 78, 108);
    ctx.bezierCurveTo(66, 150, 32, 160, 0, 160);
    ctx.bezierCurveTo(-32, 160, -66, 150, -78, 108);
    ctx.bezierCurveTo(-88, 60, -64, -8, 0, -68);
    ctx.closePath();
    ctx.fillStyle = WHITE;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 12;
    ctx.stroke();

    if (doneToday) {
      drawKawaiiFace(ctx, 0, 74, 0.96, 'happy');
    } else {
      // Cute sad eyebrows, watery eyes, pout & teardrop
      ctx.save();
      ctx.translate(0, 76);
      ctx.strokeStyle = INK;
      ctx.fillStyle = INK;
      ctx.lineCap = 'round';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(-42, -26); ctx.lineTo(-16, -16);
      ctx.moveTo(42, -26); ctx.lineTo(16, -16);
      ctx.stroke();
      [-26, 26].forEach((ex) => {
        ctx.beginPath(); ctx.arc(ex, 0, 10, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = WHITE;
        ctx.beginPath(); ctx.arc(ex - 3, -3.5, 3.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = INK;
      });
      // Falling blue teardrop
      ctx.fillStyle = '#38BDF8';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(44, 14);
      ctx.quadraticCurveTo(56, 36, 44, 46);
      ctx.quadraticCurveTo(32, 36, 44, 14);
      ctx.fill(); ctx.stroke();
      // Sad tiny pout
      ctx.strokeStyle = INK;
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.arc(0, 38, 18, Math.PI * 1.18, Math.PI * 1.82);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    // 7. Big crisp Streak Number right next to flame
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const numSz = digits > 2 ? 96 : (digits === 2 ? 116 : 132);
    ctx.font = `900 ${numSz}px "Be Vietnam Pro","Montserrat",sans-serif`;
    ctx.fillStyle = INK;
    ctx.fillText(countText, digits > 1 ? cx - 14 : cx + 6, cy - 20);

    // 8. Solid colored rounded pill badge ("ngày liên tiếp")
    const pillW = 248, pillH = 54, pillY = cy + 64;
    rr(ctx, cx - pillW / 2, pillY, pillW, pillH, pillH / 2);
    ctx.fillStyle = c.primary;
    ctx.fill();
    ctx.strokeStyle = WHITE;
    ctx.lineWidth = 5;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 25px "Be Vietnam Pro","Inter",sans-serif';
    ctx.fillStyle = WHITE;
    ctx.fillText(labelText, cx, pillY + pillH / 2 + 1);

    ctx.restore();
  }

  window.KawaiiStickers = Object.freeze({ render, hydrateAll, renderStreakSeal, ids: Object.keys(REGISTRY) });
})();
