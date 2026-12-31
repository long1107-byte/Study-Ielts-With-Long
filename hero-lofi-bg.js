/* ==========================================================================
   Study IELTS With Long — 60 FPS Lofi Study Room Background (Hero Scoped)
   Synced with HeroCharacter mood/level & Light/Dark theme.
   Auto-pauses offscreen, when tab hidden, inactive view, or reduced motion.
   ========================================================================== */
(function () {
  'use strict';

  var PRO_THEME = 'lofi-study';
  var CHAR_POS = 'right';
  var CHAR_X = 73.5;
  var CHAR_Y = 52.5;
  var WIN_SCALE = 100;
  var DETAIL_LEVEL = 'full';
  var SHOW_RIBBON = false;
  var MOUSE_FX = true;
  var GLOW_SCALE = 1.15;
  var DENSITY = 1.0;

  var AMBIENT_MOTES = Array.from({ length: 84 }, function (_, i) {
    return {
      x: ((i * 73.13) % 100) / 100,
      y: ((i * 41.79 + 17) % 100) / 100,
      r: 1.4 + (i % 6) * 1.05,
      speed: 0.012 + (i % 7) * 0.0055,
      drift: ((i % 9) - 4) * 0.0035,
      phase: i * 0.91,
      bokeh: i % 5 === 0
    };
  });
  var RAIN_STREAKS = Array.from({ length: 84 }, function (_, i) {
    return {
      x: ((i * 53.7) % 100) / 100,
      y: ((i * 29.3) % 100) / 100,
      spd: 0.48 + (i % 5) * 0.14
    };
  });

  function getMoodPalette(mood, level) {
    var lv = mood === 'normal' ? 1 : Math.max(1, Math.min(3, level || 1));
    if (mood === 'happy') {
      return {
        primary: '#ffca3a',
        secondary: lv === 3 ? '#fde047' : '#3b82f6',
        accent: '#fb923c',
        glowRgba: function (a) { return 'rgba(255, 202, 58, ' + a + ')'; },
        secRgba: function (a) { return 'rgba(251, 146, 60, ' + a + ')'; },
        auraRgba: function (a) { return 'rgba(250, 190, 42, ' + a + ')'; },
        intensity: 0.74 + lv * 0.24
      };
    }
    if (mood === 'angry') {
      return {
        primary: '#ff2a3c',
        secondary: lv === 3 ? '#ff9500' : '#ff5263',
        accent: '#fff3b0',
        glowRgba: function (a) { return 'rgba(255, 42, 60, ' + a + ')'; },
        secRgba: function (a) { return 'rgba(255, 118, 24, ' + a + ')'; },
        auraRgba: function (a) { return 'rgba(230, 28, 62, ' + a + ')'; },
        intensity: 0.78 + lv * 0.26
      };
    }
    if (mood === 'sad') {
      return {
        primary: '#818cf8',
        secondary: '#60a5fa',
        accent: '#94a3b8',
        glowRgba: function (a) { return 'rgba(129, 140, 248, ' + a + ')'; },
        secRgba: function (a) { return 'rgba(96, 165, 250, ' + a + ')'; },
        auraRgba: function (a) { return 'rgba(99, 102, 241, ' + a + ')'; },
        intensity: 0.62 + lv * 0.14
      };
    }
    return {
      primary: '#3b66f5',
      secondary: '#38bdf8',
      accent: '#ffca3a',
      glowRgba: function (a) { return 'rgba(59, 102, 245, ' + a + ')'; },
      secRgba: function (a) { return 'rgba(56, 189, 248, ' + a + ')'; },
      auraRgba: function (a) { return 'rgba(24, 100, 255, ' + a + ')'; },
      intensity: 0.85
    };
  }

  function drawGlow(ctx, x, y, r, colorStart, colorEnd) {
    var g = ctx.createRadialGradient(x, y, 0, x, y, Math.max(1, r));
    g.addColorStop(0, colorStart);
    g.addColorStop(1, colorEnd || 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, Math.max(1, r), 0, Math.PI * 2);
    ctx.fill();
  }

  function drawFourStar(ctx, x, y, r, col) {
    ctx.save();
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.quadraticCurveTo(x + r * 0.16, y - r * 0.16, x + r, y);
    ctx.quadraticCurveTo(x + r * 0.16, y + r * 0.16, x, y + r);
    ctx.quadraticCurveTo(x - r * 0.16, y + r * 0.16, x - r, y);
    ctx.quadraticCurveTo(x - r * 0.16, y - r * 0.16, x, y - r);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function rr(ctx, x, y, w, h, r) {
    if (w <= 0 || h <= 0) return;
    var rad = Math.min(r, w / 2, h / 2);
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

  function renderAmbientMotes(ctx, W, H, t, u, pal, cfg) {
    var count = Math.min(AMBIENT_MOTES.length, Math.round(AMBIENT_MOTES.length * cfg.density));
    var px = cfg.px * 16 * u;
    var py = cfg.py * 9 * u;
    var curX = (cfg.curX != null ? cfg.curX : 0.5) * W;
    var curY = (cfg.curY != null ? cfg.curY : 0.5) * H;
    var curPush = cfg.mouseFx !== false ? (cfg.curActive || 0) : 0;
    var pushRadius = Math.min(W, H) * 0.24;

    ctx.save();
    for (var i = 0; i < count; i++) {
      var m = AMBIENT_MOTES[i];
      var dirY = cfg.mood === 'sad' ? 1 : -1;
      var spdMult = cfg.mood === 'angry' ? (1.4 + cfg.level * 0.5) : (cfg.mood === 'happy' ? 1.15 : 0.7);
      var mx = ((m.x + t * m.drift + 10) % 1) * W + px * (m.bokeh ? 0.7 : 0.35);
      var my = ((m.y + dirY * t * m.speed * spdMult + 10) % 1) * H + py * (m.bokeh ? 0.7 : 0.35);

      if (curPush > 0.02) {
        var dx = mx - curX;
        var dy = my - curY;
        var dist = Math.hypot(dx, dy);
        if (dist > 1 && dist < pushRadius) {
          var f = (1 - dist / pushRadius) * curPush;
          var push = f * f * 44 * u;
          mx += (dx / dist) * push - (dy / dist) * f * 12 * u;
          my += (dy / dist) * push + (dx / dist) * f * 12 * u;
        }
      }
      var pulse = 0.45 + 0.55 * Math.sin(t * 2.1 + m.phase);
      if (m.bokeh) {
        drawGlow(ctx, mx, my, m.r * 5.0 * u, pal.glowRgba(0.14 * pulse * cfg.glowScale));
      } else if (cfg.mood === 'happy' && i % 3 === 0) {
        drawFourStar(ctx, mx, my, m.r * 2.1 * u * pulse, 'rgba(255, 245, 175, ' + (0.65 * pulse) + ')');
      } else {
        ctx.fillStyle = i % 2 === 0 ? pal.glowRgba(0.55 * pulse) : 'rgba(255, 255, 255, ' + (0.42 * pulse) + ')';
        ctx.beginPath();
        ctx.arc(mx, my, m.r * u, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    var vig = ctx.createRadialGradient(W * 0.5, H * 0.48, Math.min(W, H) * 0.38, W * 0.5, H * 0.48, Math.max(W, H) * 0.78);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, cfg.mood === 'angry' ? 'rgba(24, 2, 7, ' + (0.42 + cfg.level * 0.06) + ')' : 'rgba(2, 5, 14, 0.44)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  function renderLofiStudyRoom(ctx, W, H, t, cfg) {
    var pal = getMoodPalette(cfg.mood, cfg.level);
    var u = Math.min(W, H) / 1000;
    var px = cfg.px * 11 * u;
    var py = cfg.py * 6.5 * u;
    var hasMouseFx = cfg.mouseFx !== false;
    var curNx = cfg.curX != null ? cfg.curX : 0.5;
    var curNy = cfg.curY != null ? cfg.curY : 0.5;
    var curActive = hasMouseFx ? (cfg.curActive || 0) : 0;
    var lv = cfg.mood === 'normal' ? 1 : Math.max(1, Math.min(3, cfg.level));
    var gs = cfg.glowScale * pal.intensity;
    var isRight = (cfg.charPos === 'right') || ((cfg.charX != null ? cfg.charX : 73.5) >= 60);
    var isBright = (cfg.wallTone || 'dark') === 'bright';
    var isFull = (cfg.detailLevel || 'full') === 'full';
    var wScale = (cfg.winScale != null ? cfg.winScale : 100) / 100;

    var now = new Date();
    var clockHH = String(now.getHours()).padStart(2, '0');
    var clockMM = String(now.getMinutes()).padStart(2, '0');
    var clockSec = now.getSeconds() + now.getMilliseconds() / 1000;

    var stormFlashA = (cfg.mood === 'angry' && lv === 2)
      ? Math.max(Math.pow(Math.max(0, Math.sin(t * 3.8)), 10), Math.pow(Math.max(0, Math.sin(t * 2.9 + 2.1)), 12))
      : (cfg.mood === 'angry' && lv === 3)
        ? 0.25 + 0.35 * Math.pow(Math.max(0, Math.sin(t * 4.7)), 6)
        : (cfg.mood === 'sad' && lv === 3)
          ? Math.pow(Math.max(0, Math.sin(t * 3.1 + 1.4)), 14)
          : 0;

    var mat = isBright ? {
      wallTop: '#569BE0', wallMid: '#CDE3F8', wallBot: '#F2F6FA',
      trim: '#FFFFFF', trimShade: '#C8D8EA',
      woodDark: '#8E623D', woodMid: '#B8865A', woodLight: '#DBB48A',
      deskTop: '#C99B6B', deskFront: '#8F643E', deskLip: '#E3C39C',
      wainscotBg: 'rgba(235, 243, 252, 0.85)', wainscotLine: 'rgba(130, 160, 194, 0.36)',
      shelfBack: 'rgba(241, 245, 250, 0.94)',
      metalDark: '#1E293B', metalBrass: '#D4A04A',
      curtainA: '#1E4C9A', curtainB: '#538ED9', curtainHi: '#8ABDF5',
      paper: '#FFFDF7', paperLine: 'rgba(100, 116, 139, 0.28)',
      matBg: '#1F3A61', matStitch: 'rgba(255, 255, 255, 0.28)',
      lampShade: '#1E3A5F', warmBulb: '#FFF6CF'
    } : {
      wallTop: cfg.mood === 'angry' ? (lv === 3 ? '#28070d' : '#1d070e') : (cfg.mood === 'happy' ? (lv === 3 ? '#1c1836' : '#162040') : (cfg.mood === 'sad' ? '#091022' : '#0f1936')),
      wallMid: cfg.mood === 'angry' ? '#18050b' : (cfg.mood === 'happy' ? '#121933' : (cfg.mood === 'sad' ? '#0a1226' : '#0e1732')),
      wallBot: cfg.mood === 'angry' ? '#0d0306' : '#070c1b',
      trim: '#1C2742', trimShade: '#0A1020',
      woodDark: '#1D1412', woodMid: '#36231C', woodLight: '#593B2E',
      deskTop: '#2E1F1B', deskFront: '#1A110F', deskLip: '#4D352B',
      wainscotBg: 'rgba(10, 16, 32, 0.72)', wainscotLine: 'rgba(255, 255, 255, 0.055)',
      shelfBack: 'rgba(11, 14, 26, 0.96)',
      metalDark: '#1A2233', metalBrass: '#C99B4E',
      curtainA: '#0E152B', curtainB: '#1E2C52', curtainHi: '#3C548A',
      paper: '#EDE8DC', paperLine: 'rgba(71, 85, 105, 0.35)',
      matBg: '#16223A', matStitch: 'rgba(148, 163, 184, 0.32)',
      lampShade: '#1D2842', warmBulb: '#FFE7A3'
    };

    var anchorX = W * ((cfg.charX != null ? cfg.charX : (isRight ? 73.5 : 50)) / 100);
    var auraY = H * ((cfg.charY != null ? cfg.charY : 52.5) / 100);
    var baseWinW = Math.min(W * (isRight ? 0.45 : 0.64), H * (isRight ? 1.08 : 1.24));
    var winW = Math.min(W * (isRight ? 0.56 : 0.80), baseWinW * wScale);
    var winH = Math.min(H * 0.74, H * 0.725 * (0.94 + wScale * 0.06));
    var winX = Math.max(36 * u, Math.min(W - winW - (isRight ? 84 : 44) * u, anchorX - winW / 2)) + px * 0.22;
    var winY = Math.max(54 * u, H * 0.088) + py * 0.16;
    var winR = Math.min(winW * 0.11, 74 * u);
    var sillY = winY + winH - 2 * u;
    var deskY = H * 0.835 + py * 0.32;
    var moodBounceCol = cfg.mood === 'angry'
      ? 'rgba(255, 78, 56, ' + ((0.22 + stormFlashA * 0.36) * cfg.glowScale) + ')'
      : (cfg.mood === 'sad'
        ? 'rgba(120, 175, 255, ' + ((0.18 + stormFlashA * 0.32) * cfg.glowScale) + ')'
        : pal.glowRgba(0.24 * gs));

    function drawWoodGrain(x, y, w, h, seed, alpha) {
      ctx.save();
      ctx.strokeStyle = isBright ? 'rgba(110, 72, 38, ' + alpha + ')' : 'rgba(255, 220, 185, ' + alpha + ')';
      ctx.lineWidth = 1.2 * u;
      var lines = Math.max(3, Math.round(h / (16 * u)));
      for (var i = 0; i < lines; i++) {
        var ly = y + ((i + 0.5) / lines) * h;
        ctx.beginPath();
        ctx.moveTo(x, ly);
        ctx.bezierCurveTo(
          x + w * 0.33, ly + Math.sin(seed + i * 2.1) * 3.5 * u,
          x + w * 0.66, ly - Math.cos(seed + i * 1.4) * 3.5 * u,
          x + w, ly + Math.sin(seed + i) * 2 * u
        );
        ctx.stroke();
      }
      ctx.restore();
    }

    function drawLightningBolt(sx, sy, ex, ey, seed, color, width, alpha) {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      var pts = [[sx, sy]];
      var segs = 8;
      for (var s = 1; s < segs; s++) {
        var f = s / segs;
        pts.push([sx + (ex - sx) * f + Math.sin(seed * 19.3 + s * 7.7) * 34 * u, sy + (ey - sy) * f]);
      }
      pts.push([ex, ey]);
      ctx.strokeStyle = cfg.mood === 'sad' ? 'rgba(96, 165, 250, 0.55)' : 'rgba(255, 65, 50, 0.60)';
      ctx.globalAlpha = alpha * 0.72;
      ctx.lineWidth = width * 3.6;
      ctx.beginPath();
      pts.forEach(function (p, idx) { if (idx === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]); });
      ctx.stroke();
      ctx.strokeStyle = color;
      ctx.globalAlpha = alpha;
      ctx.lineWidth = width;
      ctx.stroke();
      var bp = pts[3];
      ctx.lineWidth = width * 0.52;
      ctx.beginPath();
      ctx.moveTo(bp[0], bp[1]);
      ctx.lineTo(bp[0] + (seed % 2 === 0 ? 44 : -44) * u, bp[1] + 52 * u);
      ctx.lineTo(bp[0] + (seed % 2 === 0 ? 68 : -68) * u, bp[1] + 106 * u);
      ctx.stroke();
      ctx.restore();
    }

    function drawPottedPlant(cx, baseY, sc, style, swayT) {
      ctx.save();
      ctx.translate(cx, baseY);
      var sway = Math.sin(swayT * 1.4 + cx * 0.01) * 3.5 * sc * u;
      ctx.fillStyle = 'rgba(0,0,0,0.34)';
      ctx.beginPath();
      ctx.ellipse(0, 2 * sc * u, 28 * sc * u, 6.5 * sc * u, 0, 0, Math.PI * 2);
      ctx.fill();
      var potTopW = 46 * sc * u, potBotW = 34 * sc * u, potH = 44 * sc * u;
      if (style === 'trailing') {
        [{ dx: -16, len: 58, side: -1 }, { dx: -6, len: 74, side: -1 }, { dx: 12, len: 62, side: 1 }].forEach(function (v, idx) {
          ctx.save();
          ctx.strokeStyle = '#1E5B3A';
          ctx.lineWidth = 2.4 * sc * u;
          var ex = v.dx * sc * u + sway * 1.4;
          var ey = -potH * 0.65 + v.len * sc * u;
          ctx.beginPath();
          ctx.moveTo(v.dx * sc * u, -potH + 4 * sc * u);
          ctx.quadraticCurveTo((v.dx + v.side * 18) * sc * u + sway, -potH + v.len * 0.5 * sc * u, ex, ey);
          ctx.stroke();
          for (var k = 1; k <= 4; k++) {
            var f = k / 4;
            var lx = (v.dx + v.side * 11 * Math.sin(f * Math.PI)) * sc * u + sway * f;
            var ly = -potH + (f * v.len) * sc * u;
            ctx.save();
            ctx.translate(lx, ly);
            ctx.rotate(v.side * (0.4 + k * 0.15));
            ctx.fillStyle = (k + idx) % 2 === 0 ? '#2E8555' : '#40A66C';
            ctx.beginPath();
            ctx.ellipse(0, 0, 10 * sc * u, 6 * sc * u, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
          ctx.restore();
        });
      }
      var leafDefs = style === 'tall'
        ? [[-34, -84, -0.8, 22, 11], [28, -90, 0.72, 23, 12], [-18, -118, -0.4, 24, 13], [16, -112, 0.35, 22, 11], [0, -138, 0.05, 25, 13], [-44, -58, -1.1, 20, 10], [42, -62, 1.0, 21, 10]]
        : [[-22, -62, -0.75, 16, 8.5], [20, -64, 0.72, 16, 8.5], [-10, -78, -0.3, 17, 9.5], [10, -76, 0.3, 17, 9], [0, -86, 0.02, 18, 9.5]];
      leafDefs.forEach(function (ld, i) {
        var ox = ld[0], oy = ld[1], ang = ld[2], rw = ld[3], rh = ld[4];
        var lx = ox * sc * u + sway * (Math.abs(oy) / 80);
        var ly = oy * sc * u;
        ctx.strokeStyle = '#184A30';
        ctx.lineWidth = (style === 'tall' ? 3.2 : 2.3) * sc * u;
        ctx.beginPath();
        ctx.moveTo(0, -potH + 4 * sc * u);
        ctx.quadraticCurveTo(lx * 0.45, -potH - (Math.abs(oy) - potH) * 0.55, lx, ly);
        ctx.stroke();
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(ang + sway * 0.008);
        var lg = ctx.createLinearGradient(-rw * sc * u, -rh * sc * u, rw * sc * u, rh * sc * u);
        lg.addColorStop(0, i % 2 === 0 ? '#3FA86E' : '#52C482');
        lg.addColorStop(1, '#1A5234');
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.ellipse(0, 0, rw * sc * u, rh * sc * u, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(220, 252, 231, 0.38)';
        ctx.lineWidth = 1.2 * sc * u;
        ctx.beginPath();
        ctx.moveTo(-rw * 0.7 * sc * u, 0);
        ctx.lineTo(rw * 0.7 * sc * u, 0);
        ctx.stroke();
        ctx.restore();
      });
      var potG = ctx.createLinearGradient(-potTopW / 2, 0, potTopW / 2, 0);
      if (style === 'tall') {
        potG.addColorStop(0, isBright ? '#CBD5E1' : '#334155');
        potG.addColorStop(0.35, isBright ? '#F8FAFC' : '#64748B');
        potG.addColorStop(1, isBright ? '#94A3B8' : '#1E293B');
      } else {
        potG.addColorStop(0, '#9A4B33');
        potG.addColorStop(0.38, '#D97757');
        potG.addColorStop(1, '#6E3221');
      }
      ctx.fillStyle = potG;
      ctx.beginPath();
      ctx.moveTo(-potTopW / 2, -potH);
      ctx.lineTo(potTopW / 2, -potH);
      ctx.lineTo(potBotW / 2, 0);
      ctx.lineTo(-potBotW / 2, 0);
      ctx.closePath();
      ctx.fill();
      rr(ctx, -potTopW / 2 - 4 * sc * u, -potH - 7 * sc * u, potTopW + 8 * sc * u, 11 * sc * u, 4 * sc * u);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 1.4 * sc * u;
      ctx.beginPath();
      ctx.moveTo(-potTopW / 2, -potH - 4 * sc * u);
      ctx.lineTo(potTopW / 2, -potH - 4 * sc * u);
      ctx.stroke();
      ctx.restore();
    }

    function drawLofiCat(cx, baseY, sc) {
      ctx.save();
      ctx.translate(cx, baseY);
      var tailSway = Math.sin(t * 1.9) * 9 * sc * u;
      var earTwitch = Math.pow(Math.max(0, Math.sin(t * 0.7)), 28) * 3.5 * sc * u;
      var catCol = isBright ? '#1E293B' : '#0B0F1E';
      var rimCol = cfg.mood === 'angry'
        ? 'rgba(255, 130, 100, ' + (0.55 + stormFlashA * 0.4) + ')'
        : (cfg.mood === 'happy' ? 'rgba(254, 240, 138, 0.75)' : 'rgba(186, 230, 253, 0.55)');
      ctx.fillStyle = 'rgba(0,0,0,0.36)';
      ctx.beginPath(); ctx.ellipse(0, 2 * sc * u, 38 * sc * u, 7 * sc * u, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = catCol;
      ctx.lineWidth = 10 * sc * u;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(22 * sc * u, -10 * sc * u);
      ctx.bezierCurveTo(44 * sc * u + tailSway, -4 * sc * u, 42 * sc * u + tailSway * 1.3, 28 * sc * u, 28 * sc * u + tailSway * 0.6, 48 * sc * u);
      ctx.stroke();
      var lookBias = curActive * Math.max(-1, Math.min(1, curNx - 0.72));
      ctx.save();
      ctx.translate(0, -12 * sc * u);
      ctx.rotate(lookBias * 0.09);
      ctx.translate(0, 12 * sc * u);
      ctx.fillStyle = catCol;
      ctx.beginPath(); ctx.ellipse(0, -24 * sc * u, 26 * sc * u, 28 * sc * u, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse((-6 + lookBias * 3) * sc * u, -52 * sc * u, 18 * sc * u, 16 * sc * u, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath();
      ctx.moveTo((-20 + lookBias * 3) * sc * u, -60 * sc * u);
      ctx.lineTo((-22 + lookBias * 6) * sc * u, -78 * sc * u);
      ctx.lineTo((-8 + lookBias * 3) * sc * u, -66 * sc * u);
      ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.moveTo((0 + lookBias * 3) * sc * u, -66 * sc * u);
      ctx.lineTo((10 + lookBias * 6) * sc * u + earTwitch, -78 * sc * u);
      ctx.lineTo((12 + lookBias * 3) * sc * u, -60 * sc * u);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#E61C2E'; ctx.lineWidth = 4 * sc * u;
      ctx.beginPath(); ctx.arc((-5 + lookBias * 2) * sc * u, -40 * sc * u, 14 * sc * u, 0.35, Math.PI - 0.35); ctx.stroke();
      ctx.fillStyle = '#FCD34D';
      ctx.beginPath(); ctx.arc((-5 + lookBias * 2) * sc * u, -27 * sc * u, 3.2 * sc * u, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = rimCol; ctx.lineWidth = 2 * sc * u;
      ctx.beginPath(); ctx.arc(0, -24 * sc * u, 26 * sc * u, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
      ctx.restore();
      ctx.restore();
    }

    function drawWallClock(cx, cy, r) {
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.34)';
      ctx.beginPath(); ctx.arc(cx + 4 * u, cy + 7 * u, r + 4 * u, 0, Math.PI * 2); ctx.fill();
      var rimG = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
      rimG.addColorStop(0, isBright ? '#E2C07D' : '#8B6B38');
      rimG.addColorStop(0.5, isBright ? '#9A7234' : '#4E3919');
      rimG.addColorStop(1, isBright ? '#F6DFA4' : '#B89250');
      ctx.fillStyle = rimG;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = isBright ? '#FFFDF9' : '#18223A';
      ctx.beginPath(); ctx.arc(cx, cy, r * 0.87, 0, Math.PI * 2); ctx.fill();
      for (var i = 0; i < 12; i++) {
        var ang = (i / 12) * Math.PI * 2 - Math.PI / 2;
        var isMajor = i % 3 === 0;
        ctx.strokeStyle = isBright ? '#1E293B' : '#CBD5E1';
        ctx.lineWidth = (isMajor ? 3 : 1.6) * u;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ang) * r * (isMajor ? 0.64 : 0.72), cy + Math.sin(ang) * r * (isMajor ? 0.64 : 0.72));
        ctx.lineTo(cx + Math.cos(ang) * r * 0.80, cy + Math.sin(ang) * r * 0.80);
        ctx.stroke();
      }
      var hAng = (((now.getHours() % 12) + now.getMinutes() / 60) / 12) * Math.PI * 2 - Math.PI / 2;
      var mAng = ((now.getMinutes() + clockSec / 60) / 60) * Math.PI * 2 - Math.PI / 2;
      var sAng = (clockSec / 60) * Math.PI * 2 - Math.PI / 2;
      ctx.lineCap = 'round';
      ctx.strokeStyle = isBright ? '#0F172A' : '#F8FAFC';
      ctx.lineWidth = 4 * u;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(hAng) * r * 0.44, cy + Math.sin(hAng) * r * 0.44); ctx.stroke();
      ctx.lineWidth = 2.8 * u;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(mAng) * r * 0.64, cy + Math.sin(mAng) * r * 0.64); ctx.stroke();
      ctx.strokeStyle = '#E61C2E'; ctx.lineWidth = 1.6 * u;
      ctx.beginPath(); ctx.moveTo(cx - Math.cos(sAng) * r * 0.14, cy - Math.sin(sAng) * r * 0.14); ctx.lineTo(cx + Math.cos(sAng) * r * 0.72, cy + Math.sin(sAng) * r * 0.72); ctx.stroke();
      ctx.fillStyle = '#E61C2E';
      ctx.beginPath(); ctx.arc(cx, cy, 3.6 * u, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.beginPath(); ctx.arc(cx, cy, r * 0.87, -Math.PI * 0.85, -Math.PI * 0.15); ctx.closePath(); ctx.fill();
      ctx.restore();
    }

    function drawFairyStringLights(xStart, xEnd, yBase, sag, bulbs) {
      ctx.save();
      ctx.strokeStyle = isBright ? 'rgba(51, 65, 85, 0.45)' : 'rgba(15, 23, 42, 0.9)';
      ctx.lineWidth = 2.2 * u;
      ctx.beginPath(); ctx.moveTo(xStart, yBase); ctx.quadraticCurveTo((xStart + xEnd) / 2, yBase + sag, xEnd, yBase); ctx.stroke();
      for (var i = 1; i < bulbs; i++) {
        var f = i / bulbs;
        var bx = xStart + (xEnd - xStart) * f;
        var by = (1 - f) * (1 - f) * yBase + 2 * (1 - f) * f * (yBase + sag) + f * f * yBase;
        var tw = 0.72 + 0.28 * Math.sin(t * 2.2 + i * 1.45 + xStart * 0.01);
        var bulbCol = cfg.mood === 'sad'
          ? 'rgba(191, 219, 254, ' + (0.42 * tw * cfg.glowScale) + ')'
          : (cfg.mood === 'angry'
            ? 'rgba(255, 190, 120, ' + (0.44 * tw * cfg.glowScale) + ')'
            : 'rgba(255, 224, 130, ' + (0.48 * tw * cfg.glowScale) + ')');
        drawGlow(ctx, bx, by + 6 * u, (26 + tw * 10) * u, bulbCol);
        ctx.fillStyle = isBright ? '#475569' : '#1E293B';
        ctx.fillRect(bx - 2.2 * u, by, 4.4 * u, 5 * u);
        ctx.fillStyle = cfg.mood === 'sad' ? '#E0F2FE' : '#FFF7D6';
        ctx.beginPath(); ctx.arc(bx, by + 7 * u, 3.8 * u, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    function drawBookRow(startX, shelfTopY, maxW, seedBase) {
      var cols = isBright
        ? ['#0656EC', '#E61C2E', '#0F2942', '#D97706', '#2E7D5B', '#4F46E5', '#C2410C', '#475569']
        : ['#1E3A8A', '#881337', '#1E293B', '#7C2D12', '#14532D', '#3730A3', '#0F766E', '#581C87'];
      var bx = startX, idx = seedBase;
      while (bx < startX + maxW - 18 * u) {
        var bw = (13 + (idx % 4) * 4.5) * u;
        var bh = (52 + ((idx * 7) % 5) * 9.5) * u;
        var tilt = (idx % 9 === 0 && bx < startX + maxW - 38 * u) ? -0.14 : 0;
        ctx.save();
        ctx.translate(bx + bw / 2, shelfTopY);
        if (tilt) ctx.rotate(tilt);
        rr(ctx, -bw / 2, -bh, bw, bh, 2.2 * u);
        ctx.fillStyle = cols[idx % cols.length]; ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.14)';
        ctx.fillRect(-bw / 2 + 1.5 * u, -bh + 2 * u, bw * 0.28, bh - 4 * u);
        ctx.fillStyle = 'rgba(0,0,0,0.22)';
        ctx.fillRect(bw * 0.26, -bh + 2 * u, bw * 0.22, bh - 4 * u);
        ctx.fillStyle = 'rgba(253, 224, 71, 0.58)';
        ctx.fillRect(-bw / 2 + 2 * u, -bh + 10 * u, bw - 4 * u, 2.2 * u);
        ctx.fillRect(-bw / 2 + 2 * u, -12 * u, bw - 4 * u, 2.2 * u);
        if (idx % 3 === 0) {
          ctx.fillStyle = 'rgba(255,255,255,0.7)';
          ctx.fillRect(-bw / 2 + 3.5 * u, -bh * 0.62, bw - 7 * u, 14 * u);
        }
        ctx.restore();
        bx += bw + (tilt ? 7.5 : 2.6) * u;
        idx++;
      }
    }

    function drawBookStack(cx, baseY, books) {
      var curY = baseY;
      books.forEach(function (b, i) {
        var bw = b.w * u, bh = b.h * u, bx = cx - bw / 2 + (b.ox || 0) * u;
        if (i === 0) {
          ctx.fillStyle = 'rgba(0,0,0,0.34)';
          rr(ctx, bx + 4 * u, curY - 4 * u, bw, 9 * u, 4 * u); ctx.fill();
        }
        rr(ctx, bx, curY - bh, bw, bh, 3.5 * u);
        ctx.fillStyle = b.col; ctx.fill();
        ctx.fillStyle = isBright ? '#FAF6EE' : '#D4CEBF';
        ctx.fillRect(bx + 8 * u, curY - bh + 3.2 * u, bw - 14 * u, bh - 6.4 * u);
        ctx.strokeStyle = 'rgba(100,116,139,0.32)'; ctx.lineWidth = 1 * u;
        ctx.beginPath(); ctx.moveTo(bx + 10 * u, curY - bh * 0.5); ctx.lineTo(bx + bw - 8 * u, curY - bh * 0.5); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.20)';
        ctx.fillRect(bx + 3 * u, curY - bh, bw - 6 * u, 2.8 * u);
        if (b.ribbon) {
          ctx.fillStyle = '#E61C2E';
          ctx.beginPath();
          ctx.moveTo(bx + bw * 0.25, curY - 2 * u);
          ctx.lineTo(bx + bw * 0.25 + 6 * u, curY - 2 * u);
          ctx.lineTo(bx + bw * 0.25 + 6 * u, curY + 12 * u);
          ctx.lineTo(bx + bw * 0.25 + 3 * u, curY + 8 * u);
          ctx.lineTo(bx + bw * 0.25, curY + 12 * u);
          ctx.closePath(); ctx.fill();
        }
        curY -= bh;
      });
    }

    function drawTallBookshelf(sx, sy, sw, sh) {
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.42)';
      rr(ctx, sx + 8 * u, sy + 6 * u, sw, sh, 10 * u); ctx.fill();
      rr(ctx, sx, sy, sw, sh, 8 * u);
      ctx.fillStyle = mat.woodMid; ctx.fill();
      ctx.strokeStyle = mat.woodDark; ctx.lineWidth = 3 * u; ctx.stroke();
      rr(ctx, sx - 6 * u, sy - 8 * u, sw + 12 * u, 14 * u, 4 * u);
      ctx.fillStyle = mat.woodLight; ctx.fill();
      var pad = 12 * u, innerX = sx + pad, innerY = sy + pad, innerW = sw - pad * 2, innerH = sh - pad * 2;
      rr(ctx, innerX, innerY, innerW, innerH, 3 * u);
      ctx.fillStyle = mat.shelfBack; ctx.fill();
      var rows = 5, rowH = innerH / rows;
      for (var r = 0; r < rows; r++) {
        var ry = innerY + (r + 1) * rowH;
        var ledY = innerY + r * rowH + 3 * u;
        var ledG = ctx.createLinearGradient(0, ledY, 0, ledY + rowH * 0.72);
        ledG.addColorStop(0, isBright ? 'rgba(255, 240, 195, 0.28)' : 'rgba(255, 210, 130, ' + (0.24 * cfg.glowScale) + ')');
        ledG.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = ledG; ctx.fillRect(innerX + 2 * u, ledY, innerW - 4 * u, rowH * 0.72);
        ctx.fillStyle = isBright ? 'rgba(255,255,255,0.65)' : 'rgba(255, 232, 165, 0.72)';
        ctx.fillRect(innerX + 10 * u, ledY, innerW - 20 * u, 2.2 * u);
        if (r === 0) {
          drawBookRow(innerX + 10 * u, ry - 10 * u, innerW * 0.56, 3);
          drawPottedPlant(innerX + innerW - 26 * u, ry - 10 * u, 0.62, 'trailing', t + 1.2);
        } else if (r === 1) {
          var gcx = innerX + 34 * u, gcy = ry - 44 * u;
          ctx.fillStyle = mat.metalBrass;
          ctx.fillRect(gcx - 12 * u, ry - 14 * u, 24 * u, 4 * u);
          ctx.fillRect(gcx - 2 * u, gcy + 14 * u, 4 * u, 16 * u);
          ctx.strokeStyle = mat.metalBrass; ctx.lineWidth = 2.4 * u;
          ctx.beginPath(); ctx.arc(gcx, gcy, 21 * u, -0.8, 2.4); ctx.stroke();
          ctx.fillStyle = '#2563EB'; ctx.beginPath(); ctx.arc(gcx, gcy, 17 * u, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#34D399';
          ctx.beginPath(); ctx.ellipse(gcx - 5 * u, gcy - 4 * u, 7 * u, 5 * u, 0.4, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.ellipse(gcx + 6 * u, gcy + 5 * u, 6 * u, 4 * u, -0.3, 0, Math.PI * 2); ctx.fill();
          drawBookRow(innerX + 68 * u, ry - 10 * u, innerW - 76 * u, 11);
        } else if (r === 2) {
          drawBookRow(innerX + 10 * u, ry - 10 * u, innerW * 0.58, 17);
          var tx = innerX + innerW - 36 * u;
          rr(ctx, tx - 16 * u, ry - 52 * u, 32 * u, 40 * u, 4 * u);
          ctx.fillStyle = '#1E293B'; ctx.fill();
          ctx.strokeStyle = mat.metalBrass; ctx.lineWidth = 2.5 * u; ctx.stroke();
          ctx.fillStyle = '#FCD34D'; ctx.beginPath(); ctx.arc(tx, ry - 34 * u, 7.5 * u, 0, Math.PI * 2); ctx.fill();
          ctx.fillRect(tx - 9 * u, ry - 21 * u, 18 * u, 3 * u);
        } else if (r === 3) {
          drawBookStack(innerX + 54 * u, ry - 10 * u, [
            { w: 72, h: 15, col: '#1D4ED8', ox: 0 },
            { w: 66, h: 13, col: '#991B1B', ox: 2, ribbon: true },
            { w: 58, h: 12, col: '#14532D', ox: -1 }
          ]);
          drawBookRow(innerX + 98 * u, ry - 10 * u, innerW - 106 * u, 25);
        } else {
          for (var b = 0; b < 3; b++) {
            var bx = innerX + 10 * u + b * ((innerW - 26 * u) / 3);
            var bw = (innerW - 34 * u) / 3;
            if (bw < 24 * u) continue;
            rr(ctx, bx, ry - 66 * u, bw, 56 * u, 4 * u);
            ctx.fillStyle = b === 1 ? (isBright ? '#0656EC' : '#1E3A8A') : (isBright ? '#CBD5E1' : '#334155');
            ctx.fill();
            ctx.fillStyle = '#F8FAFC'; ctx.fillRect(bx + 6 * u, ry - 48 * u, bw - 12 * u, 12 * u);
            ctx.fillStyle = '#0F172A'; ctx.beginPath(); ctx.arc(bx + bw / 2, ry - 24 * u, 4 * u, 0, Math.PI * 2); ctx.fill();
          }
        }
        if (r < rows - 1) {
          ctx.fillStyle = mat.woodMid; ctx.fillRect(innerX - 2 * u, ry - 10 * u, innerW + 4 * u, 10 * u);
          ctx.fillStyle = mat.woodLight; ctx.fillRect(innerX - 2 * u, ry - 10 * u, innerW + 4 * u, 2.5 * u);
        }
      }
      ctx.restore();
    }

    function drawPegboard(pxX, pxY, pw, ph) {
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.32)';
      rr(ctx, pxX + 4 * u, pxY + 6 * u, pw, ph, 10 * u); ctx.fill();
      rr(ctx, pxX, pxY, pw, ph, 10 * u);
      ctx.fillStyle = isBright ? '#E8D5B7' : '#3E2D24'; ctx.fill();
      ctx.strokeStyle = mat.woodDark; ctx.lineWidth = 3 * u; ctx.stroke();
      ctx.fillStyle = isBright ? 'rgba(92, 64, 38, 0.25)' : 'rgba(0,0,0,0.38)';
      var step = 20 * u;
      for (var gy = pxY + 18 * u; gy < pxY + ph - 12 * u; gy += step) {
        for (var gx = pxX + 18 * u; gx < pxX + pw - 12 * u; gx += step) {
          ctx.beginPath(); ctx.arc(gx, gy, 2.2 * u, 0, Math.PI * 2); ctx.fill();
        }
      }
      function drawNote(nx, ny, nw, nh, rot, col, pinCol) {
        ctx.save();
        ctx.translate(nx + nw / 2, ny + nh / 2); ctx.rotate(rot);
        ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(-nw / 2 + 2 * u, -nh / 2 + 3 * u, nw, nh);
        ctx.fillStyle = col; ctx.fillRect(-nw / 2, -nh / 2, nw, nh);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
        ctx.fillRect(-nw / 2 + 7 * u, -nh / 2 + 16 * u, nw - 14 * u, 3 * u);
        ctx.fillRect(-nw / 2 + 7 * u, -nh / 2 + 24 * u, nw - 22 * u, 2.5 * u);
        ctx.fillRect(-nw / 2 + 7 * u, -nh / 2 + 31 * u, nw - 18 * u, 2.5 * u);
        ctx.fillStyle = pinCol; ctx.beginPath(); ctx.arc(0, -nh / 2 + 6 * u, 3.6 * u, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
      drawNote(pxX + 14 * u, pxY + 18 * u, 56 * u, 48 * u, -0.06, '#FEF08A', '#E61C2E');
      drawNote(pxX + pw - 70 * u, pxY + 26 * u, 52 * u, 52 * u, 0.08, '#BAE6FD', '#0656EC');
      drawNote(pxX + 18 * u, pxY + 86 * u, 54 * u, 44 * u, 0.04, '#FECDD3', '#16A34A');
      ctx.save();
      ctx.translate(pxX + pw * 0.66, pxY + 118 * u); ctx.rotate(-0.08);
      ctx.fillStyle = '#FFFFFF'; ctx.fillRect(-26 * u, -30 * u, 52 * u, 60 * u);
      ctx.fillStyle = '#2563EB'; ctx.fillRect(-21 * u, -25 * u, 42 * u, 38 * u);
      ctx.fillStyle = '#FCD34D'; ctx.beginPath(); ctx.arc(8 * u, -12 * u, 7 * u, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1E3A8A';
      ctx.beginPath(); ctx.moveTo(-21 * u, 13 * u); ctx.lineTo(-4 * u, -4 * u); ctx.lineTo(14 * u, 13 * u); ctx.closePath(); ctx.fill();
      ctx.restore();
      rr(ctx, pxX + 12 * u, pxY + ph - 32 * u, pw - 24 * u, 10 * u, 3 * u);
      ctx.fillStyle = mat.woodLight; ctx.fill();
      drawPottedPlant(pxX + pw * 0.34, pxY + ph - 32 * u, 0.44, 'bush', t + 2.5);
      ctx.fillStyle = '#E61C2E';
      rr(ctx, pxX + pw * 0.68, pxY + ph - 62 * u, 10 * u, 30 * u, 4 * u); ctx.fill();
      ctx.restore();
    }

    function drawFramedPoster(fx, fy, fw, fh, variant) {
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      rr(ctx, fx + 4 * u, fy + 6 * u, fw, fh, 5 * u); ctx.fill();
      rr(ctx, fx, fy, fw, fh, 5 * u); ctx.fillStyle = mat.woodDark; ctx.fill();
      rr(ctx, fx + 7 * u, fy + 7 * u, fw - 14 * u, fh - 14 * u, 2 * u);
      ctx.fillStyle = isBright ? '#FAFBFD' : '#1E293B'; ctx.fill();
      var ax = fx + 15 * u, ay = fy + 15 * u, aw = fw - 30 * u, ah = fh - 30 * u;
      if (variant === 'london') {
        ctx.fillStyle = isBright ? '#DBEAFE' : '#162447'; ctx.fillRect(ax, ay, aw, ah);
        ctx.fillStyle = '#E61C2E'; ctx.beginPath(); ctx.arc(ax + aw * 0.5, ay + ah * 0.42, Math.min(aw, ah) * 0.25, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#0F2942';
        ctx.fillRect(ax + aw * 0.28, ay + ah * 0.45, aw * 0.14, ah * 0.55);
        ctx.fillRect(ax + aw * 0.46, ay + ah * 0.28, aw * 0.18, ah * 0.72);
        ctx.fillRect(ax + aw * 0.68, ay + ah * 0.52, aw * 0.15, ah * 0.48);
      } else {
        ctx.fillStyle = isBright ? '#F1F5F9' : '#0F172A'; ctx.fillRect(ax, ay, aw, ah);
        ctx.strokeStyle = mat.metalBrass; ctx.lineWidth = 2 * u; ctx.strokeRect(ax + 5 * u, ay + 5 * u, aw - 10 * u, ah - 10 * u);
        ctx.fillStyle = mat.metalBrass; ctx.fillRect(ax + aw * 0.2, ay + ah * 0.25, aw * 0.6, 4 * u);
        ctx.fillStyle = isBright ? '#0656EC' : '#60A5FA'; ctx.fillRect(ax + aw * 0.28, ay + ah * 0.40, aw * 0.44, 5 * u);
        ctx.fillStyle = '#E61C2E'; ctx.beginPath(); ctx.arc(ax + aw * 0.5, ay + ah * 0.70, 9 * u, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    function drawIeltsCertificate(fx, fy, fw, fh) {
      var s = fw / 252;
      ctx.save();
      var lampCx = fx + fw / 2, lampY = fy - 14 * s * u, barW = fw * 0.48;
      var spotG = ctx.createLinearGradient(lampCx, lampY + 4 * s * u, lampCx, fy + fh * 0.96);
      spotG.addColorStop(0, isBright ? 'rgba(255, 244, 200, 0.36)' : 'rgba(255, 224, 145, ' + (0.34 * cfg.glowScale) + ')');
      spotG.addColorStop(0.55, isBright ? 'rgba(255, 244, 200, 0.11)' : 'rgba(255, 214, 130, ' + (0.14 * cfg.glowScale) + ')');
      spotG.addColorStop(1, 'rgba(255, 214, 130, 0)');
      ctx.fillStyle = spotG;
      ctx.beginPath();
      ctx.moveTo(lampCx - barW * 0.45, lampY + 5 * s * u);
      ctx.lineTo(lampCx + barW * 0.45, lampY + 5 * s * u);
      ctx.lineTo(fx + fw + 16 * s * u, fy + fh * 0.98);
      ctx.lineTo(fx - 16 * s * u, fy + fh * 0.98);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#4E3919';
      ctx.fillRect(lampCx - 4 * s * u, lampY - 5 * s * u, 8 * s * u, 8 * s * u);
      rr(ctx, lampCx - barW / 2, lampY - 3 * s * u, barW, 7.5 * s * u, 3.8 * s * u);
      var tubeG = ctx.createLinearGradient(lampCx - barW / 2, 0, lampCx + barW / 2, 0);
      tubeG.addColorStop(0, '#8A6732'); tubeG.addColorStop(0.5, '#F6DDA0'); tubeG.addColorStop(1, '#7D5B29');
      ctx.fillStyle = tubeG; ctx.fill();
      ctx.fillStyle = mat.warmBulb;
      ctx.fillRect(lampCx - barW * 0.42, lampY + 3.5 * s * u, barW * 0.84, 2 * s * u);
      ctx.fillStyle = 'rgba(0,0,0,0.48)';
      rr(ctx, fx + 5 * s * u, fy + 9 * s * u, fw, fh, 6 * s * u); ctx.fill();
      rr(ctx, fx, fy, fw, fh, 6 * s * u);
      var frmG = ctx.createLinearGradient(fx, fy, fx + fw, fy + fh);
      frmG.addColorStop(0, '#593B28'); frmG.addColorStop(0.5, '#2A1A12'); frmG.addColorStop(1, '#4B3120');
      ctx.fillStyle = frmG; ctx.fill();
      var fPad = 7.5 * s * u;
      rr(ctx, fx + fPad, fy + fPad, fw - fPad * 2, fh - fPad * 2, 2.5 * s * u);
      ctx.fillStyle = '#D9A64E'; ctx.fill();
      var pPad = 11 * s * u, px0 = fx + pPad, py0 = fy + pPad, pw0 = fw - pPad * 2, ph0 = fh - pPad * 2;
      ctx.fillStyle = isBright ? '#FFFDF8' : '#F4EFE3';
      ctx.fillRect(px0, py0, pw0, ph0);
      var paperG = ctx.createRadialGradient(px0 + pw0 * 0.5, py0 + ph0 * 0.14, 10 * s * u, px0 + pw0 * 0.5, py0 + ph0 * 0.5, pw0 * 0.72);
      paperG.addColorStop(0, 'rgba(255, 250, 226, 0.65)');
      paperG.addColorStop(1, 'rgba(205, 188, 152, 0.20)');
      ctx.fillStyle = paperG; ctx.fillRect(px0, py0, pw0, ph0);
      ctx.strokeStyle = 'rgba(15, 41, 66, 0.32)'; ctx.lineWidth = 1.6 * s * u;
      ctx.strokeRect(px0 + 5.5 * s * u, py0 + 5.5 * s * u, pw0 - 11 * s * u, ph0 - 11 * s * u);
      ctx.strokeStyle = 'rgba(202, 138, 4, 0.60)'; ctx.lineWidth = 1.1 * s * u;
      ctx.strokeRect(px0 + 8.5 * s * u, py0 + 8.5 * s * u, pw0 - 17 * s * u, ph0 - 17 * s * u);
      var certCx = px0 + pw0 / 2;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(15, 23, 42, 0.10)';
      ctx.font = '900 ' + Math.round(76 * s * u) + 'px "Be Vietnam Pro", "Inter", system-ui, sans-serif';
      ctx.fillText('IELTS', certCx + 1.5 * s * u, py0 + ph0 * 0.36 + 2 * s * u, pw0 - 18 * s * u);
      ctx.fillStyle = '#C81E2E';
      ctx.fillText('IELTS', certCx, py0 + ph0 * 0.36, pw0 - 18 * s * u);
      var divW = pw0 * 0.48;
      ctx.fillStyle = '#D4A04A';
      rr(ctx, certCx - divW / 2, py0 + ph0 * 0.595, divW, 3.4 * s * u, 1.7 * s * u); ctx.fill();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.10)';
      ctx.font = '800 ' + Math.round(52 * s * u) + 'px "IBM Plex Mono", "Be Vietnam Pro", ui-monospace, sans-serif';
      ctx.fillText('7.0', certCx + 1 * s * u, py0 + ph0 * 0.79 + 1.5 * s * u, pw0 - 30 * s * u);
      ctx.fillStyle = '#0F2942';
      ctx.fillText('7.0', certCx, py0 + ph0 * 0.79, pw0 - 30 * s * u);
      ctx.save();
      rr(ctx, fx + pPad, fy + pPad, pw0, ph0, 1.5 * s * u); ctx.clip();
      var glareShift = (curNx - 0.5) * curActive * fw * 0.42;
      ctx.fillStyle = 'rgba(255, 255, 255, ' + (0.09 + stormFlashA * 0.08 + curActive * 0.05) + ')';
      ctx.beginPath();
      ctx.moveTo(fx + fw * 0.12 + glareShift, fy);
      ctx.lineTo(fx + fw * 0.34 + glareShift, fy);
      ctx.lineTo(fx + fw * 0.04 + glareShift, fy + fh);
      ctx.lineTo(fx - fw * 0.12 + glareShift, fy + fh);
      ctx.closePath(); ctx.fill();
      ctx.restore();
      ctx.restore();
    }

    function drawStudioMic(cx, baseY, sc) {
      ctx.save(); ctx.translate(cx, baseY);
      ctx.fillStyle = 'rgba(0,0,0,0.38)'; ctx.beginPath(); ctx.ellipse(0, 4 * sc * u, 28 * sc * u, 7 * sc * u, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0F172A'; ctx.beginPath(); ctx.ellipse(0, 0, 26 * sc * u, 6.5 * sc * u, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#475569'; ctx.fillRect(-3.2 * sc * u, -78 * sc * u, 6.4 * sc * u, 78 * sc * u);
      ctx.save(); ctx.translate(4 * sc * u, -90 * sc * u); ctx.rotate(0.28);
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 3 * sc * u;
      ctx.beginPath(); ctx.arc(0, 0, 18 * sc * u, 0.2, Math.PI - 0.2); ctx.stroke();
      rr(ctx, -10 * sc * u, -28 * sc * u, 20 * sc * u, 44 * sc * u, 10 * sc * u);
      ctx.fillStyle = '#1E293B'; ctx.fill();
      rr(ctx, -9 * sc * u, -27 * sc * u, 18 * sc * u, 22 * sc * u, 9 * sc * u);
      ctx.fillStyle = '#94A3B8'; ctx.fill();
      ctx.strokeStyle = 'rgba(15,23,42,0.45)'; ctx.lineWidth = 1.2 * sc * u;
      for (var my = -22; my < -8; my += 4) {
        ctx.beginPath(); ctx.moveTo(-8 * sc * u, my * sc * u); ctx.lineTo(8 * sc * u, my * sc * u); ctx.stroke();
      }
      var livePulse = 0.55 + 0.45 * Math.sin(t * 3.8);
      drawGlow(ctx, 0, 2 * sc * u, 10 * sc * u, 'rgba(230, 28, 62, ' + (0.55 * livePulse) + ')');
      ctx.fillStyle = '#FF2A3C'; ctx.beginPath(); ctx.arc(0, 2 * sc * u, 2.5 * sc * u, 0, Math.PI * 2); ctx.fill();
      ctx.restore(); ctx.restore();
    }

    function drawHeadphoneStand(cx, baseY, sc) {
      ctx.save(); ctx.translate(cx, baseY);
      ctx.fillStyle = 'rgba(0,0,0,0.34)'; ctx.beginPath(); ctx.ellipse(0, 3 * sc * u, 24 * sc * u, 6 * sc * u, 0, 0, Math.PI * 2); ctx.fill();
      rr(ctx, -20 * sc * u, -6 * sc * u, 40 * sc * u, 8 * sc * u, 3 * sc * u);
      ctx.fillStyle = mat.woodLight; ctx.fill();
      ctx.fillStyle = mat.woodMid; ctx.fillRect(-3.5 * sc * u, -90 * sc * u, 7 * sc * u, 86 * sc * u);
      ctx.fillStyle = mat.woodLight; rr(ctx, -12 * sc * u, -94 * sc * u, 24 * sc * u, 8 * sc * u, 4 * sc * u); ctx.fill();
      ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 8.5 * sc * u;
      ctx.beginPath(); ctx.arc(0, -64 * sc * u, 28 * sc * u, Math.PI, 0); ctx.stroke();
      ctx.strokeStyle = '#1D4ED8'; ctx.lineWidth = 3 * sc * u;
      ctx.beginPath(); ctx.arc(0, -64 * sc * u, 29 * sc * u, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
      [-26, 26].forEach(function (ox) {
        rr(ctx, (ox - 10) * sc * u, -64 * sc * u, 20 * sc * u, 34 * sc * u, 9 * sc * u);
        ctx.fillStyle = '#1E293B'; ctx.fill();
        ctx.strokeStyle = cfg.mood === 'angry' ? 'rgba(255,60,75,0.6)' : 'rgba(56,189,248,0.5)';
        ctx.lineWidth = 1.8 * sc * u; ctx.stroke();
      });
      ctx.restore();
    }

    function drawStudioSpeaker(cx, baseY, sc) {
      ctx.save(); ctx.translate(cx, baseY);
      var sw = 72 * sc * u, sh = 112 * sc * u;
      ctx.fillStyle = 'rgba(0,0,0,0.4)'; rr(ctx, -sw / 2 + 4 * sc * u, -sh + 5 * sc * u, sw, sh, 8 * sc * u); ctx.fill();
      rr(ctx, -sw / 2, -sh, sw, sh, 8 * sc * u); ctx.fillStyle = mat.woodMid; ctx.fill();
      rr(ctx, -sw / 2 + 5 * sc * u, -sh + 5 * sc * u, sw - 10 * sc * u, sh - 10 * sc * u, 5 * sc * u); ctx.fillStyle = '#111827'; ctx.fill();
      ctx.fillStyle = '#334155'; ctx.beginPath(); ctx.arc(0, -sh * 0.72, 11 * sc * u, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0F172A'; ctx.beginPath(); ctx.arc(0, -sh * 0.72, 6 * sc * u, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#334155'; ctx.beginPath(); ctx.arc(0, -sh * 0.34, 21 * sc * u, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#CA8A04'; ctx.beginPath(); ctx.arc(0, -sh * 0.34, 17 * sc * u, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0F172A'; ctx.beginPath(); ctx.arc(0, -sh * 0.34, 6.5 * sc * u, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = pal.secondary; ctx.beginPath(); ctx.arc(0, -11 * sc * u, 2.1 * sc * u, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    function drawDigitalClock(cx, baseY, sc) {
      ctx.save(); ctx.translate(cx, baseY);
      var cw = 96 * sc * u, ch = 46 * sc * u;
      ctx.fillStyle = 'rgba(0,0,0,0.38)'; rr(ctx, -cw / 2 + 3 * sc * u, -ch + 4 * sc * u, cw, ch, 8 * sc * u); ctx.fill();
      rr(ctx, -cw / 2, -ch, cw, ch, 8 * sc * u); ctx.fillStyle = mat.woodDark; ctx.fill();
      rr(ctx, -cw / 2 + 5 * sc * u, -ch + 5 * sc * u, cw - 10 * sc * u, ch - 10 * sc * u, 5 * sc * u); ctx.fillStyle = '#0B0F1A'; ctx.fill();
      ctx.fillStyle = cfg.mood === 'angry' ? '#FF6B6B' : '#F8FAFC';
      ctx.font = '700 ' + Math.round(21 * sc * u) + 'px "IBM Plex Mono", ui-monospace, monospace';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(clockHH + ':' + clockMM, 0, -ch / 2 + 1 * sc * u);
      ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.lineWidth = 1.5 * sc * u;
      ctx.beginPath(); ctx.moveTo(-cw / 2 + 6 * sc * u, -ch / 2); ctx.lineTo(cw / 2 - 6 * sc * u, -ch / 2); ctx.stroke();
      ctx.restore();
    }

    function drawPenHolder(cx, baseY, sc) {
      ctx.save(); ctx.translate(cx, baseY);
      ctx.fillStyle = 'rgba(0,0,0,0.34)'; ctx.beginPath(); ctx.ellipse(0, 3 * sc * u, 22 * sc * u, 5.5 * sc * u, 0, 0, Math.PI * 2); ctx.fill();
      [
        { x: -9, ang: -0.22, h: 66, col: '#FACC15' },
        { x: -2, ang: -0.05, h: 72, col: '#0656EC' },
        { x: 5, ang: 0.14, h: 62, col: '#E61C2E' },
        { x: 11, ang: 0.25, h: 68, col: '#10B981' }
      ].forEach(function (p) {
        ctx.save(); ctx.translate(p.x * sc * u, -34 * sc * u); ctx.rotate(p.ang);
        rr(ctx, -3.2 * sc * u, -(p.h - 32) * sc * u, 6.4 * sc * u, p.h * sc * u, 2 * sc * u);
        ctx.fillStyle = p.col; ctx.fill(); ctx.restore();
      });
      rr(ctx, -17 * sc * u, -44 * sc * u, 34 * sc * u, 44 * sc * u, 5 * sc * u);
      ctx.fillStyle = isBright ? '#334155' : '#475569'; ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(-13 * sc * u, -40 * sc * u, 6 * sc * u, 36 * sc * u);
      ctx.restore();
    }

    function drawOpenNotebook(cx, baseY, sc) {
      ctx.save(); ctx.translate(cx, baseY);
      ctx.fillStyle = 'rgba(0,0,0,0.34)'; ctx.beginPath(); ctx.ellipse(0, 6 * sc * u, 74 * sc * u, 16 * sc * u, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0F2942';
      ctx.beginPath(); ctx.moveTo(-64 * sc * u, -18 * sc * u); ctx.lineTo(64 * sc * u, -18 * sc * u); ctx.lineTo(78 * sc * u, 14 * sc * u); ctx.lineTo(-78 * sc * u, 14 * sc * u); ctx.closePath(); ctx.fill();
      ctx.fillStyle = mat.paper;
      ctx.beginPath(); ctx.moveTo(-58 * sc * u, -16 * sc * u); ctx.lineTo(-2 * sc * u, -16 * sc * u); ctx.lineTo(-2 * sc * u, 10 * sc * u); ctx.lineTo(-72 * sc * u, 10 * sc * u); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(2 * sc * u, -16 * sc * u); ctx.lineTo(58 * sc * u, -16 * sc * u); ctx.lineTo(72 * sc * u, 10 * sc * u); ctx.lineTo(2 * sc * u, 10 * sc * u); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = mat.paperLine; ctx.lineWidth = 1.1 * sc * u;
      for (var r = 0; r < 4; r++) {
        var ly = (-10 + r * 5.2) * sc * u;
        ctx.beginPath(); ctx.moveTo(-52 * sc * u, ly); ctx.lineTo(-10 * sc * u, ly); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(10 * sc * u, ly); ctx.lineTo(54 * sc * u, ly); ctx.stroke();
      }
      ctx.fillStyle = '#FACC15'; ctx.fillRect(60 * sc * u, -10 * sc * u, 9 * sc * u, 6 * sc * u);
      ctx.fillStyle = '#E61C2E'; ctx.fillRect(62 * sc * u, -2 * sc * u, 9 * sc * u, 6 * sc * u);
      ctx.strokeStyle = '#F59E0B'; ctx.lineWidth = 4 * sc * u; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(16 * sc * u, 18 * sc * u); ctx.lineTo(70 * sc * u, -6 * sc * u); ctx.stroke();
      ctx.restore();
    }

    function drawWaterGlass(cx, baseY, sc) {
      ctx.save(); ctx.translate(cx, baseY);
      ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.beginPath(); ctx.ellipse(0, 2 * sc * u, 16 * sc * u, 4 * sc * u, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(224, 242, 254, 0.22)';
      ctx.beginPath(); ctx.moveTo(-13 * sc * u, -34 * sc * u); ctx.lineTo(13 * sc * u, -34 * sc * u); ctx.lineTo(10 * sc * u, 0); ctx.lineTo(-10 * sc * u, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = cfg.mood === 'angry' ? 'rgba(255, 160, 150, 0.34)' : 'rgba(125, 211, 252, 0.38)';
      ctx.beginPath(); ctx.moveTo(-11.5 * sc * u, -18 * sc * u); ctx.lineTo(11.5 * sc * u, -18 * sc * u); ctx.lineTo(10 * sc * u, 0); ctx.lineTo(-10 * sc * u, 0); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.68)'; ctx.lineWidth = 2 * sc * u;
      ctx.beginPath(); ctx.moveTo(-7 * sc * u, -30 * sc * u); ctx.lineTo(-5 * sc * u, -4 * sc * u); ctx.stroke();
      ctx.restore();
    }

    function drawDeskLaptop(cx, baseY, sc) {
      ctx.save(); ctx.translate(cx, baseY);
      var lidW = 192 * sc * u, lidH = 112 * sc * u, baseFrontW = 224 * sc * u, baseDepth = 44 * sc * u, bezel = 7.5 * sc * u;
      ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
      ctx.beginPath(); ctx.ellipse(0, baseDepth + 4 * sc * u, baseFrontW * 0.56, 11 * sc * u, 0, 0, Math.PI * 2); ctx.fill();
      var scrCol = cfg.mood === 'angry'
        ? 'rgba(255, 75, 85, ' + ((0.20 + stormFlashA * 0.14) * cfg.glowScale) + ')'
        : (cfg.mood === 'happy'
          ? 'rgba(250, 204, 21, ' + (0.20 * cfg.glowScale) + ')'
          : (cfg.mood === 'sad'
            ? 'rgba(129, 140, 248, ' + (0.20 * cfg.glowScale) + ')'
            : 'rgba(56, 189, 248, ' + (0.22 * cfg.glowScale) + ')'));
      drawGlow(ctx, 0, 12 * sc * u, 132 * sc * u, scrCol);
      rr(ctx, -lidW / 2, -lidH, lidW, lidH, 9 * sc * u);
      var lidG = ctx.createLinearGradient(-lidW / 2, -lidH, lidW / 2, 0);
      if (isBright) { lidG.addColorStop(0, '#CBD5E1'); lidG.addColorStop(0.5, '#94A3B8'); lidG.addColorStop(1, '#64748B'); }
      else { lidG.addColorStop(0, '#475569'); lidG.addColorStop(0.5, '#1E293B'); lidG.addColorStop(1, '#0F172A'); }
      ctx.fillStyle = lidG; ctx.fill();
      ctx.strokeStyle = isBright ? 'rgba(255,255,255,0.6)' : 'rgba(148,163,184,0.34)'; ctx.lineWidth = 1.6 * sc * u; ctx.stroke();
      ctx.fillStyle = '#0F172A'; ctx.beginPath(); ctx.arc(0, -lidH + 4 * sc * u, 1.8 * sc * u, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#38BDF8'; ctx.beginPath(); ctx.arc(0, -lidH + 4 * sc * u, 0.8 * sc * u, 0, Math.PI * 2); ctx.fill();
      var sx = -lidW / 2 + bezel, sy = -lidH + bezel, sw = lidW - bezel * 2, sh = lidH - bezel * 2.1;
      rr(ctx, sx, sy, sw, sh, 4 * sc * u);
      var dispG = ctx.createLinearGradient(sx, sy, sx, sy + sh);
      dispG.addColorStop(0, '#0B1224'); dispG.addColorStop(1, cfg.mood === 'angry' ? '#240A12' : '#0F1D3A');
      ctx.fillStyle = dispG; ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)'; ctx.fillRect(sx, sy, sw, 14 * sc * u);
      ['#EF4444', '#F59E0B', '#22C55E'].forEach(function (dc, i) {
        ctx.fillStyle = dc; ctx.beginPath(); ctx.arc(sx + (8 + i * 7.5) * sc * u, sy + 7 * sc * u, 2.2 * sc * u, 0, Math.PI * 2); ctx.fill();
      });
      rr(ctx, sx + sw - 46 * sc * u, sy + 2.8 * sc * u, 41 * sc * u, 8.6 * sc * u, 4.3 * sc * u);
      ctx.fillStyle = pal.glowRgba(0.28); ctx.fill();
      ctx.fillStyle = '#F8FAFC';
      ctx.font = '700 ' + Math.round(5.6 * sc * u) + 'px "Be Vietnam Pro", system-ui, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('BAND 7.0', sx + sw - 25.5 * sc * u, sy + 7.2 * sc * u);
      var bars = 15, waveW = sw * 0.72, waveStartX = -waveW / 2, waveMidY = sy + sh * 0.50, barStep = waveW / bars;
      for (var b = 0; b < bars; b++) {
        var env = Math.sin(((b + 0.5) / bars) * Math.PI);
        var amp = (8 + 20 * env * (0.45 + 0.55 * Math.abs(Math.sin(t * 4.2 + b * 0.72)))) * sc * u;
        rr(ctx, waveStartX + b * barStep + 1.4 * sc * u, waveMidY - amp / 2, barStep - 2.8 * sc * u, amp, 2 * sc * u);
        ctx.fillStyle = b % 3 === 0 ? pal.secondary : pal.primary; ctx.fill();
      }
      ctx.fillStyle = 'rgba(226, 232, 240, 0.35)'; rr(ctx, -sw * 0.32, sy + sh * 0.76, sw * 0.64, 3.2 * sc * u, 1.6 * sc * u); ctx.fill();
      ctx.fillStyle = 'rgba(148, 163, 184, 0.24)'; rr(ctx, -sw * 0.22, sy + sh * 0.85, sw * 0.44, 2.8 * sc * u, 1.4 * sc * u); ctx.fill();
      ctx.save(); rr(ctx, sx, sy, sw, sh, 4 * sc * u); ctx.clip();
      ctx.fillStyle = 'rgba(255, 255, 255, ' + (0.065 + stormFlashA * 0.06) + ')';
      ctx.beginPath(); ctx.moveTo(sx + sw * 0.08, sy); ctx.lineTo(sx + sw * 0.34, sy); ctx.lineTo(sx + sw * 0.02, sy + sh); ctx.lineTo(sx - sw * 0.14, sy + sh); ctx.closePath(); ctx.fill();
      ctx.restore();
      rr(ctx, -lidW * 0.38, -2.5 * sc * u, lidW * 0.76, 5.5 * sc * u, 2 * sc * u); ctx.fillStyle = '#0F172A'; ctx.fill();
      var deckG = ctx.createLinearGradient(0, 0, 0, baseDepth);
      if (isBright) { deckG.addColorStop(0, '#E2E8F0'); deckG.addColorStop(0.85, '#CBD5E1'); deckG.addColorStop(1, '#94A3B8'); }
      else { deckG.addColorStop(0, '#334155'); deckG.addColorStop(0.85, '#1E293B'); deckG.addColorStop(1, '#0F172A'); }
      ctx.fillStyle = deckG;
      ctx.beginPath(); ctx.moveTo(-lidW / 2, 0); ctx.lineTo(lidW / 2, 0); ctx.lineTo(baseFrontW / 2, baseDepth - 6 * sc * u); ctx.lineTo(-baseFrontW / 2, baseDepth - 6 * sc * u); ctx.closePath(); ctx.fill();
      rr(ctx, -baseFrontW / 2, baseDepth - 7 * sc * u, baseFrontW, 7.5 * sc * u, 3.5 * sc * u);
      ctx.fillStyle = isBright ? '#94A3B8' : '#0F172A'; ctx.fill();
      ctx.fillStyle = isBright ? '#64748B' : '#334155';
      rr(ctx, -18 * sc * u, baseDepth - 6.5 * sc * u, 36 * sc * u, 3.4 * sc * u, 1.7 * sc * u); ctx.fill();
      for (var row = 0; row < 3; row++) {
        var fy = (5.5 + row * 7.2) * sc * u;
        var rowSpan = (lidW + (baseFrontW - lidW) * (fy / baseDepth)) * 0.84;
        var keys = row === 2 ? 9 : 12;
        var kw = (rowSpan - (keys - 1) * 2.2 * sc * u) / keys;
        for (var k = 0; k < keys; k++) {
          var kx = -rowSpan / 2 + k * (kw + 2.2 * sc * u);
          ctx.fillStyle = '#0F172A'; ctx.fillRect(kx, fy, kw, 4.6 * sc * u);
          ctx.fillStyle = pal.glowRgba(0.28); ctx.fillRect(kx + 0.6 * sc * u, fy + 3.4 * sc * u, kw - 1.2 * sc * u, 1.1 * sc * u);
        }
      }
      ctx.fillStyle = isBright ? 'rgba(148, 163, 184, 0.45)' : 'rgba(15, 23, 42, 0.52)';
      ctx.beginPath(); ctx.moveTo(-26 * sc * u, 28 * sc * u); ctx.lineTo(26 * sc * u, 28 * sc * u); ctx.lineTo(31 * sc * u, 36 * sc * u); ctx.lineTo(-31 * sc * u, 36 * sc * u); ctx.closePath(); ctx.fill();
      var mx = baseFrontW * 0.5 + 24 * sc * u, my = baseDepth * 0.62;
      ctx.fillStyle = 'rgba(0,0,0,0.34)'; ctx.beginPath(); ctx.ellipse(mx + 1.5 * sc * u, my + 4 * sc * u, 14 * sc * u, 8.5 * sc * u, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = isBright ? '#F1F5F9' : '#1E293B'; ctx.beginPath(); ctx.ellipse(mx, my, 13 * sc * u, 9 * sc * u, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = pal.glowRgba(0.45); ctx.lineWidth = 1.2 * sc * u;
      ctx.beginPath(); ctx.moveTo(mx, my - 7.5 * sc * u); ctx.lineTo(mx, my - 1 * sc * u); ctx.stroke();
      ctx.restore();
    }

    function drawCoffeeMug(cx, baseY, sc) {
      ctx.save(); ctx.translate(cx, baseY);
      ctx.fillStyle = 'rgba(0,0,0,0.32)'; ctx.beginPath(); ctx.ellipse(0, 4 * sc * u, 26 * sc * u, 6.5 * sc * u, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = isBright ? '#E2E8F0' : '#334155'; ctx.beginPath(); ctx.ellipse(0, 1 * sc * u, 24 * sc * u, 5.5 * sc * u, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = isBright ? '#FFFFFF' : '#475569'; ctx.beginPath(); ctx.ellipse(0, -1 * sc * u, 21 * sc * u, 4 * sc * u, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = isBright ? '#CBD5E1' : '#94A3B8'; ctx.lineWidth = 4.5 * sc * u;
      ctx.beginPath(); ctx.arc(14 * sc * u, -20 * sc * u, 9.5 * sc * u, -Math.PI * 0.45, Math.PI * 0.48); ctx.stroke();
      var mugG = ctx.createLinearGradient(-16 * sc * u, 0, 16 * sc * u, 0);
      if (isBright) { mugG.addColorStop(0, '#CBD5E1'); mugG.addColorStop(0.35, '#FFFFFF'); mugG.addColorStop(1, '#94A3B8'); }
      else { mugG.addColorStop(0, '#94A3B8'); mugG.addColorStop(0.35, '#F1F5F9'); mugG.addColorStop(1, '#64748B'); }
      ctx.fillStyle = mugG; rr(ctx, -16 * sc * u, -38 * sc * u, 32 * sc * u, 38 * sc * u, 5 * sc * u); ctx.fill();
      ctx.fillStyle = '#E61C2E'; ctx.fillRect(-16 * sc * u, -22 * sc * u, 32 * sc * u, 4 * sc * u);
      ctx.fillStyle = isBright ? '#F8FAFC' : '#E2E8F0'; ctx.beginPath(); ctx.ellipse(0, -37 * sc * u, 16 * sc * u, 4.5 * sc * u, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#3B1F14'; ctx.beginPath(); ctx.ellipse(0, -37 * sc * u, 13.5 * sc * u, 3.2 * sc * u, 0, 0, Math.PI * 2); ctx.fill();
      ctx.lineCap = 'round';
      for (var i = 0; i < 3; i++) {
        var phase = (t * 0.85 + i * 0.34) % 1;
        var sx = (-7 + i * 7) * sc * u + Math.sin(t * 2.2 + i * 2.1) * 4.5 * sc * u;
        var sy = -42 * sc * u - phase * 36 * sc * u;
        var fade = Math.sin(phase * Math.PI);
        ctx.strokeStyle = isBright ? 'rgba(148, 163, 184, ' + (0.42 * fade) + ')' : 'rgba(255, 248, 230, ' + (0.34 * fade) + ')';
        ctx.lineWidth = (2.6 - phase * 1.1) * sc * u;
        ctx.beginPath(); ctx.moveTo(sx, sy + 12 * sc * u); ctx.quadraticCurveTo(sx + Math.cos(t * 2 + i) * 6 * sc * u, sy + 4 * sc * u, sx - 2 * sc * u, sy - 6 * sc * u); ctx.stroke();
      }
      ctx.restore();
    }

    function drawDeskLamp(cx, baseY, sc) {
      ctx.save(); ctx.translate(cx, baseY);
      var bulbX = 56 * sc * u, bulbY = -126 * sc * u;
      var coneG = ctx.createRadialGradient(bulbX, bulbY + 12 * sc * u, 6 * sc * u, bulbX + 26 * sc * u, 10 * sc * u, 165 * sc * u);
      coneG.addColorStop(0, isBright ? 'rgba(255, 246, 200, 0.34)' : 'rgba(255, 224, 145, ' + (0.28 * cfg.glowScale) + ')');
      coneG.addColorStop(0.55, isBright ? 'rgba(255, 244, 200, 0.10)' : 'rgba(255, 210, 120, ' + (0.12 * cfg.glowScale) + ')');
      coneG.addColorStop(1, 'rgba(255, 210, 120, 0)');
      ctx.fillStyle = coneG;
      ctx.beginPath(); ctx.moveTo(bulbX - 18 * sc * u, bulbY); ctx.lineTo(bulbX + 24 * sc * u, bulbY - 6 * sc * u); ctx.lineTo(bulbX + 165 * sc * u, 38 * sc * u); ctx.lineTo(bulbX - 96 * sc * u, 38 * sc * u); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.38)'; ctx.beginPath(); ctx.ellipse(0, 4 * sc * u, 38 * sc * u, 8.5 * sc * u, 0, 0, Math.PI * 2); ctx.fill();
      rr(ctx, -34 * sc * u, -10 * sc * u, 68 * sc * u, 12 * sc * u, 6 * sc * u); ctx.fillStyle = mat.lampShade; ctx.fill();
      ctx.fillStyle = mat.metalBrass; rr(ctx, 12 * sc * u, -14 * sc * u, 8 * sc * u, 4.5 * sc * u, 2 * sc * u); ctx.fill();
      ctx.strokeStyle = mat.metalDark; ctx.lineWidth = 6.5 * sc * u; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(-4 * sc * u, -10 * sc * u); ctx.lineTo(-34 * sc * u, -86 * sc * u); ctx.lineTo(36 * sc * u, -150 * sc * u); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = 2 * sc * u; ctx.stroke();
      [[-4, -10], [-34, -86], [36, -150]].forEach(function (j) {
        ctx.fillStyle = mat.metalBrass; ctx.beginPath(); ctx.arc(j[0] * sc * u, j[1] * sc * u, 6 * sc * u, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#1E293B'; ctx.beginPath(); ctx.arc(j[0] * sc * u, j[1] * sc * u, 2.6 * sc * u, 0, Math.PI * 2); ctx.fill();
      });
      ctx.save(); ctx.translate(bulbX - 6 * sc * u, bulbY - 10 * sc * u); ctx.rotate(0.46);
      ctx.fillStyle = mat.lampShade;
      ctx.beginPath(); ctx.moveTo(-12 * sc * u, -20 * sc * u); ctx.lineTo(12 * sc * u, -20 * sc * u); ctx.lineTo(32 * sc * u, 16 * sc * u); ctx.lineTo(-32 * sc * u, 16 * sc * u); ctx.closePath(); ctx.fill();
      ctx.fillStyle = mat.metalBrass; rr(ctx, -10 * sc * u, -26 * sc * u, 20 * sc * u, 9 * sc * u, 4 * sc * u); ctx.fill();
      ctx.fillStyle = mat.warmBulb; ctx.beginPath(); ctx.ellipse(0, 16 * sc * u, 28 * sc * u, 6.5 * sc * u, 0, 0, Math.PI * 2); ctx.fill();
      drawGlow(ctx, 0, 18 * sc * u, 44 * sc * u, 'rgba(255, 232, 165, ' + (0.58 * cfg.glowScale) + ')');
      ctx.restore(); ctx.restore();
    }

    // LAYER 1: WALL
    var wallG = ctx.createLinearGradient(0, 0, W * 0.85, H);
    if (isBright) {
      if (cfg.mood === 'happy') {
        wallG.addColorStop(0, '#5FA7EE'); wallG.addColorStop(0.40, '#C8E4FB'); wallG.addColorStop(0.75, '#F5F7EC'); wallG.addColorStop(1, '#FFF6DA');
      } else if (cfg.mood === 'angry') {
        wallG.addColorStop(0, '#4E9AE0'); wallG.addColorStop(0.36, '#BCD9F4'); wallG.addColorStop(0.68, '#EBF3FA'); wallG.addColorStop(1, lv >= 2 ? '#F6DFE6' : '#EBF2FA');
      } else if (cfg.mood === 'sad') {
        wallG.addColorStop(0, '#628BC0'); wallG.addColorStop(0.45, '#BED3EA'); wallG.addColorStop(1, '#E6EEF8');
      } else {
        wallG.addColorStop(0, '#4794DF'); wallG.addColorStop(0.42, '#BCD9F5'); wallG.addColorStop(1, '#F1F7FE');
      }
    } else {
      wallG.addColorStop(0, mat.wallTop); wallG.addColorStop(0.55, mat.wallMid); wallG.addColorStop(1, mat.wallBot);
    }
    ctx.fillStyle = wallG; ctx.fillRect(0, 0, W, H);
    if (isBright) {
      drawGlow(ctx, W * 0.24 + px * 0.2, H * 0.56, Math.max(W, H) * 0.40, 'rgba(255, 255, 255, 0.52)');
      drawGlow(ctx, W * 0.12 + px * 0.1, H * 0.78, Math.max(W, H) * 0.30, 'rgba(255, 255, 255, 0.42)');
    }
    ctx.save();
    var slatStep = 76 * u;
    for (var sxW = (px * 0.35) % slatStep; sxW < W; sxW += slatStep) {
      ctx.fillStyle = isBright ? 'rgba(15, 41, 66, 0.025)' : 'rgba(255, 255, 255, 0.022)';
      ctx.fillRect(sxW, 42 * u, 2.5 * u, deskY - 42 * u);
      ctx.fillStyle = isBright ? 'rgba(255, 255, 255, 0.12)' : 'rgba(0, 0, 0, 0.20)';
      ctx.fillRect(sxW + 2.5 * u, 42 * u, 2 * u, deskY - 42 * u);
    }
    ctx.restore();

    var wainY = H * 0.665;
    ctx.save();
    ctx.fillStyle = mat.wainscotBg; ctx.fillRect(0, wainY, W, deskY - wainY + 6 * u);
    ctx.fillStyle = mat.trim; ctx.fillRect(0, wainY - 6 * u, W, 10 * u);
    ctx.fillStyle = isBright ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.08)'; ctx.fillRect(0, wainY - 6 * u, W, 2.2 * u);
    ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(0, wainY + 4 * u, W, 5 * u);
    var panelW = 148 * u;
    for (var pxP = 20 * u + (px * 0.32) % panelW; pxP < W; pxP += panelW) {
      rr(ctx, pxP, wainY + 18 * u, panelW - 28 * u, Math.max(24 * u, deskY - wainY - 36 * u), 5 * u);
      ctx.strokeStyle = mat.wainscotLine; ctx.lineWidth = 2.5 * u; ctx.stroke();
    }
    ctx.restore();

    ctx.save();
    ctx.fillStyle = isBright ? '#DCE8F5' : '#080C18'; ctx.fillRect(0, 0, W, 38 * u);
    ctx.fillStyle = mat.trim; ctx.fillRect(0, 34 * u, W, 8 * u);
    ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.fillRect(0, 42 * u, W, 8 * u);
    [0.22, 0.44].forEach(function (fx) {
      var lx = W * fx + px * 0.35;
      ctx.fillStyle = isBright ? 'rgba(255,255,255,0.75)' : '#334155';
      ctx.beginPath(); ctx.ellipse(lx, 36 * u, 16 * u, 4 * u, 0, 0, Math.PI * 2); ctx.fill();
      drawGlow(ctx, lx, 44 * u, 145 * u, isBright ? 'rgba(255, 250, 230, 0.16)' : 'rgba(255, 214, 150, ' + (0.13 * cfg.glowScale) + ')');
    });
    ctx.restore();

    drawGlow(ctx, winX + winW / 2, auraY, Math.max(winW, winH) * 0.98, moodBounceCol);

    // LAYER 2: WINDOW & SKY
    ctx.save();
    rr(ctx, winX - 18 * u, winY - 14 * u, winW + 36 * u, winH + 22 * u, winR + 10 * u);
    ctx.fillStyle = isBright ? '#DCE8F5' : '#0C1224'; ctx.fill();
    ctx.restore();

    ctx.save();
    rr(ctx, winX, winY, winW, winH, winR); ctx.clip();
    var skyG = ctx.createLinearGradient(0, winY, 0, winY + winH);
    if (cfg.mood === 'happy') {
      if (lv === 1) { skyG.addColorStop(0, '#184299'); skyG.addColorStop(0.54, '#60a5fa'); skyG.addColorStop(0.84, '#fed7aa'); skyG.addColorStop(1, '#fef08a'); }
      else if (lv === 2) { skyG.addColorStop(0, isBright ? '#2463d1' : '#18377a'); skyG.addColorStop(0.5, '#60a5fa'); skyG.addColorStop(0.85, '#fde68a'); skyG.addColorStop(1, '#fef9c3'); }
      else { skyG.addColorStop(0, '#090e38'); skyG.addColorStop(0.45, '#1e2778'); skyG.addColorStop(0.78, '#b45309'); skyG.addColorStop(1, '#fde047'); }
    } else if (cfg.mood === 'angry') {
      if (lv === 1) { skyG.addColorStop(0, '#2a0918'); skyG.addColorStop(0.55, '#9f1239'); skyG.addColorStop(1, '#fb923c'); }
      else if (lv === 2) { skyG.addColorStop(0, isBright ? '#3b1026' : '#180209'); skyG.addColorStop(0.44, isBright ? '#b81d40' : '#7f1d1d'); skyG.addColorStop(0.78, isBright ? '#f06478' : '#dc2626'); skyG.addColorStop(1, '#ffd4db'); }
      else { skyG.addColorStop(0, '#0f0105'); skyG.addColorStop(0.38, '#5c0512'); skyG.addColorStop(0.74, '#b91c1c'); skyG.addColorStop(1, '#fb923c'); }
    } else if (cfg.mood === 'sad') {
      if (lv === 1) { skyG.addColorStop(0, '#1e325c'); skyG.addColorStop(0.62, '#476599'); skyG.addColorStop(1, '#9ab2d4'); }
      else if (lv === 2) { skyG.addColorStop(0, '#0d1833'); skyG.addColorStop(0.55, '#1e335c'); skyG.addColorStop(1, '#58749e'); }
      else { skyG.addColorStop(0, '#03060f'); skyG.addColorStop(0.42, '#0f1c38'); skyG.addColorStop(0.78, '#1e3557'); skyG.addColorStop(1, '#47658a'); }
    } else {
      skyG.addColorStop(0, isBright ? '#1458b8' : '#061133'); skyG.addColorStop(0.52, isBright ? '#4f9af2' : '#13378c'); skyG.addColorStop(1, isBright ? '#d8ecff' : '#4f94f5');
    }
    ctx.fillStyle = skyG; ctx.fillRect(winX, winY, winW, winH);
    var skyCx = winX + winW * 0.5;

    if (cfg.mood === 'normal') {
      for (var s = 0; s < 36; s++) {
        var sxS = winX + (((s * 67.3) % 94) + 3) / 100 * winW;
        var syS = winY + (((s * 31.7) % 52) + 4) / 100 * winH;
        var twS = 0.4 + 0.6 * Math.sin(t * 2.1 + s * 1.3);
        drawFourStar(ctx, sxS, syS, (2.4 + (s % 4) * 1.2) * u * twS, 'rgba(255,255,255,' + twS + ')');
      }
      var moonX = winX + winW * 0.80, moonY = winY + winH * 0.21;
      drawGlow(ctx, moonX, moonY, 96 * u, 'rgba(219, 234, 254, 0.52)');
      ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.arc(moonX, moonY, 29 * u, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = isBright ? '#256bc7' : '#0e286b'; ctx.beginPath(); ctx.arc(moonX + 10.5 * u, moonY - 6 * u, 25 * u, 0, Math.PI * 2); ctx.fill();
      for (var c = 0; c < 4; c++) {
        var cxC = winX + (((c * 0.31 + t * 0.008) % 1.3) - 0.15) * winW;
        drawGlow(ctx, cxC, winY + winH * (0.34 + (c % 2) * 0.14), 108 * u, 'rgba(147, 197, 253, 0.14)');
      }
      var shootPhase = (t * 0.28) % 1;
      if (shootPhase < 0.35) {
        var sf = shootPhase / 0.35, stX = winX + winW * (0.10 + sf * 0.36), stY = winY + winH * (0.12 + sf * 0.18);
        var sg = ctx.createLinearGradient(stX, stY, stX - 78 * u, stY - 38 * u);
        sg.addColorStop(0, 'rgba(255,255,255,0.95)'); sg.addColorStop(1, 'rgba(147,197,253,0)');
        ctx.strokeStyle = sg; ctx.lineWidth = 3 * u;
        ctx.beginPath(); ctx.moveTo(stX, stY); ctx.lineTo(stX - 78 * u, stY - 38 * u); ctx.stroke();
      }
    } else if (cfg.mood === 'happy') {
      if (lv === 1) {
        var sunY1 = winY + winH * 0.68;
        drawGlow(ctx, skyCx, sunY1, winW * 0.52, 'rgba(254, 240, 138, 0.64)');
        ctx.fillStyle = '#fffbeb'; ctx.beginPath(); ctx.arc(skyCx, sunY1, 54 * u, 0, Math.PI * 2); ctx.fill();
      } else if (lv === 2) {
        var sunY2 = winY + winH * 0.66;
        drawGlow(ctx, skyCx, sunY2, winW * 0.58, 'rgba(254, 243, 199, 0.58)');
        ctx.save(); ctx.translate(skyCx, sunY2);
        for (var rR = 0; rR < 14; rR++) {
          var aR = (rR / 14) * Math.PI * 2 + t * 0.08;
          ctx.fillStyle = 'rgba(255, 251, 235, 0.14)';
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, winW * 0.92, aR, aR + 0.12); ctx.closePath(); ctx.fill();
        }
        ctx.restore();
        var rbR = winW * 0.46;
        ['rgba(239,68,68,0.34)','rgba(249,115,22,0.34)','rgba(250,204,21,0.36)','rgba(34,197,94,0.32)','rgba(59,130,246,0.34)','rgba(168,85,247,0.32)'].forEach(function (col, idx) {
          ctx.strokeStyle = col; ctx.lineWidth = 8.5 * u;
          ctx.beginPath(); ctx.arc(skyCx, winY + winH * 0.84, rbR - idx * 8 * u, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
        });
      } else {
        [
          { fx: 0.18, fy: 0.24, col: '#fde047', col2: '#fb923c', off: 0.0, rad: 94 },
          { fx: 0.82, fy: 0.22, col: '#ff477e', col2: '#fde047', off: 0.32, rad: 96 },
          { fx: 0.24, fy: 0.46, col: '#38bdf8', col2: '#ffffff', off: 0.61, rad: 78 },
          { fx: 0.78, fy: 0.48, col: '#fbbf24', col2: '#ffffff', off: 0.82, rad: 82 },
          { fx: 0.50, fy: 0.16, col: '#fef08a', col2: '#f43f5e', off: 0.18, rad: 88 }
        ].forEach(function (b, bIdx) {
          var cyc = (t * 0.58 + b.off) % 1, bx = winX + winW * b.fx, by = winY + winH * b.fy;
          if (cyc < 0.18) {
            var rf = cyc / 0.18;
            ctx.strokeStyle = 'rgba(255, 248, 200, 0.75)'; ctx.lineWidth = 2.6 * u;
            ctx.beginPath(); ctx.moveTo(bx, winY + winH * 0.86 - rf * (winY + winH * 0.86 - by)); ctx.lineTo(bx, winY + winH * 0.86 - rf * (winY + winH * 0.86 - by) + 24 * u); ctx.stroke();
          } else {
            var ef = (cyc - 0.18) / 0.82, ease = 1 - Math.pow(1 - ef, 2.4), fade = Math.max(0, 1 - Math.pow(ef, 1.8));
            var maxR = b.rad * u * (0.9 + cfg.density * 0.15);
            drawGlow(ctx, bx, by, maxR * 1.2 * ease, 'rgba(254, 240, 138, ' + (0.42 * fade) + ')');
            ctx.save(); ctx.globalAlpha = fade; ctx.lineCap = 'round';
            for (var rF = 0; rF < 18; rF++) {
              var ang = (rF / 18) * Math.PI * 2 + bIdx * 0.3, rOut = maxR * ease * (0.82 + (rF % 3) * 0.12), grav = ef * ef * 34 * u;
              ctx.strokeStyle = rF % 2 === 0 ? b.col : b.col2; ctx.lineWidth = (3.0 - ef * 1.7) * u;
              ctx.beginPath();
              ctx.moveTo(bx + Math.cos(ang) * rOut * 0.44, by + Math.sin(ang) * rOut * 0.44 + grav * 0.4);
              ctx.lineTo(bx + Math.cos(ang) * rOut, by + Math.sin(ang) * rOut + grav);
              ctx.stroke();
            }
            ctx.restore();
          }
        });
      }
    } else if (cfg.mood === 'angry') {
      var cloudCount = 5 + lv * 2;
      for (var cA = 0; cA < cloudCount; cA++) {
        var cxCloud = winX + (((cA * 0.21 + t * (0.015 + lv * 0.01)) % 1.3) - 0.15) * winW;
        var cyCloud = winY + winH * (0.12 + (cA % 3) * 0.10);
        drawGlow(ctx, cxCloud, cyCloud, (116 + lv * 18) * u, lv === 3 ? 'rgba(24, 2, 7, 0.80)' : (isBright ? 'rgba(130, 22, 48, 0.46)' : 'rgba(42, 4, 14, 0.68)'));
      }
      if (lv === 1) {
        drawGlow(ctx, skyCx, winY + winH * 0.72, winW * 0.46, 'rgba(249, 115, 22, 0.50)');
      } else if (lv === 2) {
        var f1 = Math.pow(Math.max(0, Math.sin(t * 3.8)), 10), f2 = Math.pow(Math.max(0, Math.sin(t * 2.9 + 2.1)), 12);
        if (f1 > 0.08 || f2 > 0.08) { ctx.fillStyle = 'rgba(255, 220, 210, ' + (Math.max(f1, f2) * 0.25) + ')'; ctx.fillRect(winX, winY, winW, winH); }
        drawLightningBolt(winX + winW * 0.16, winY, winX + winW * 0.11, winY + winH * 0.76, 1, '#fff3b0', 4.2 * u, Math.max(0.42, f1));
        drawLightningBolt(winX + winW * 0.85, winY, winX + winW * 0.80, winY + winH * 0.78, 2, '#fde047', 4.4 * u, Math.max(0.45, f2));
      } else {
        drawGlow(ctx, skyCx, winY + winH * 0.84, winW * 0.64, 'rgba(255, 92, 24, 0.58)');
        var meteorCount = Math.max(6, Math.round(10 * Math.min(1.3, cfg.density)));
        for (var m = 0; m < meteorCount; m++) {
          var spd = 0.28 + (m % 4) * 0.085, prog = (t * spd + m * 0.173) % 1.25;
          var startFracX = 0.18 + ((m * 37) % 92) / 100, dxTotal = -winW * 0.44, dyTotal = winH * 0.88;
          if (prog <= 1.0) {
            var mx = winX + winW * startFracX + dxTotal * prog, my = winY - 40 * u + dyTotal * prog;
            var isGiant = m % 3 === 0, coreR = (isGiant ? 11.5 : 7) * u, tailLen = (isGiant ? 210 : 132) * u;
            var angM = Math.atan2(dyTotal, dxTotal), txM = mx - Math.cos(angM) * tailLen, tyM = my - Math.sin(angM) * tailLen;
            ctx.save();
            var wakeG = ctx.createLinearGradient(mx, my, txM, tyM);
            wakeG.addColorStop(0, 'rgba(255, 250, 200, 0.98)'); wakeG.addColorStop(0.24, 'rgba(255, 130, 24, 0.88)'); wakeG.addColorStop(0.65, 'rgba(220, 38, 38, 0.40)'); wakeG.addColorStop(1, 'rgba(127, 29, 29, 0)');
            ctx.strokeStyle = wakeG; ctx.lineWidth = coreR * 2.1; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(txM, tyM); ctx.stroke();
            drawGlow(ctx, mx, my, coreR * 4.4, 'rgba(255, 165, 36, 0.65)');
            ctx.fillStyle = '#fffbeb'; ctx.beginPath(); ctx.arc(mx, my, coreR, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
          } else {
            var efM = (prog - 1.0) / 0.25, fadeM = Math.max(0, 1 - efM);
            drawGlow(ctx, winX + winW * startFracX + dxTotal, winY + dyTotal - 12 * u, (38 + efM * 112) * u * 1.4, 'rgba(255, 180, 60, ' + (0.72 * fadeM) + ')');
          }
        }
      }
    } else if (cfg.mood === 'sad') {
      if (lv === 3) {
        for (var cS = 0; cS < 6; cS++) {
          var cxS = winX + (((cS * 0.19 - t * 0.03 + 10) % 1.2) - 0.1) * winW;
          drawGlow(ctx, cxS, winY + winH * (0.10 + (cS % 2) * 0.08), 148 * u, 'rgba(5, 10, 24, 0.84)');
        }
        if (stormFlashA > 0.04) {
          ctx.fillStyle = 'rgba(186, 230, 253, ' + (stormFlashA * 0.24) + ')'; ctx.fillRect(winX, winY, winW, winH);
          drawLightningBolt(winX + winW * 0.20, winY, winX + winW * 0.16, winY + winH * 0.74, 5, '#e0f2fe', 4 * u, stormFlashA);
        }
        var torBaseX = winX + winW * 0.79, torTopY = winY + winH * 0.06, torH = winY + winH * 0.84 - torTopY;
        ctx.save();
        for (var iT = 0; iT < 30; iT++) {
          var fT = iT / 29, sliceX = torBaseX + Math.sin(t * 2.4 - fT * 4.5) * (22 * fT + 6) * u, sliceY = torTopY + fT * torH;
          var rxT = (148 * Math.pow(1 - fT, 1.55) + 16) * u, ryT = (20 * (1 - fT * 0.55) + 7) * u;
          ctx.fillStyle = 'rgba(30, 41, 59, ' + (0.44 + (1 - fT) * 0.22) + ')';
          ctx.beginPath(); ctx.ellipse(sliceX, sliceY, rxT, ryT, 0, 0, Math.PI * 2); ctx.fill();
          if (iT % 2 === 0) {
            ctx.strokeStyle = 'rgba(203, 213, 225, ' + (0.30 + stormFlashA * 0.25) + ')'; ctx.lineWidth = 2.2 * u;
            var spinOff = (t * 4.2 + iT * 0.65) % (Math.PI * 2);
            ctx.beginPath(); ctx.ellipse(sliceX, sliceY, rxT * 1.05, ryT * 0.85, 0, spinOff, spinOff + Math.PI * 0.9); ctx.stroke();
          }
        }
        ctx.restore();
      } else {
        for (var cS2 = 0; cS2 < 5; cS2++) {
          var cxS2 = winX + (((cS2 * 0.24 + t * 0.014) % 1.25) - 0.12) * winW;
          drawGlow(ctx, cxS2, winY + winH * (0.18 + (cS2 % 2) * 0.1), 126 * u, 'rgba(15, 23, 42, 0.46)');
        }
      }
    }

    // Parallax City Skyline
    var farCol = cfg.mood === 'angry' ? 'rgba(92, 16, 32, 0.55)' : (cfg.mood === 'happy' && lv < 3 ? 'rgba(37, 99, 235, 0.28)' : 'rgba(15, 28, 68, 0.55)');
    for (var iF = 0; iF < 16; iF++) {
      var fw = winW / 14, fh = (0.18 + ((iF * 53 + 7) % 20) / 100) * winH;
      ctx.fillStyle = farCol; ctx.fillRect(winX + iF * fw * 0.92 - 10 * u + px * 0.08, winY + winH - fh, fw + 4 * u, fh + 4);
    }
    var mistG = ctx.createLinearGradient(0, winY + winH * 0.68, 0, winY + winH);
    mistG.addColorStop(0, 'rgba(255,255,255,0)');
    mistG.addColorStop(1, cfg.mood === 'angry' ? 'rgba(255, 110, 80, 0.22)' : (cfg.mood === 'happy' ? 'rgba(254, 240, 138, 0.22)' : 'rgba(148, 197, 255, 0.16)'));
    ctx.fillStyle = mistG; ctx.fillRect(winX, winY + winH * 0.68, winW, winH * 0.32);

    var bldCol = cfg.mood === 'angry' ? (isBright ? '#3b1524' : '#140307') : (cfg.mood === 'happy' && lv < 3 ? '#1e2f63' : '#08122E');
    var bldCount = 13, bw = winW / bldCount;
    for (var iB = 0; iB < bldCount; iB++) {
      var bh = (0.11 + ((iB * 37 + 11) % 19) / 100) * winH, bxB = winX + iB * bw + px * 0.16, byB = winY + winH - bh;
      ctx.fillStyle = bldCol; ctx.fillRect(bxB - 1, byB, bw + 2, bh + 4);
      if (iB % 3 === 0) ctx.fillRect(bxB + bw * 0.2, byB - 9 * u, bw * 0.24, 9 * u);
      if (iB % 4 === 1) {
        ctx.fillStyle = '#0F172A'; ctx.fillRect(bxB + bw * 0.48, byB - 26 * u, 2.2 * u, 26 * u);
        var blink = 0.25 + 0.75 * Math.pow(Math.max(0, Math.sin(t * 2.4 + iB)), 4);
        drawGlow(ctx, bxB + bw * 0.49, byB - 27 * u, 10 * u, 'rgba(255, 50, 65, ' + (0.8 * blink) + ')');
        ctx.fillStyle = '#FF3B4D'; ctx.beginPath(); ctx.arc(bxB + bw * 0.49, byB - 27 * u, 2.4 * u, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = cfg.mood === 'angry' ? 'rgba(255, 165, 140, 0.50)' : (cfg.mood === 'sad' ? 'rgba(191, 219, 254, 0.36)' : 'rgba(255, 236, 153, 0.55)');
      for (var wy = byB + 11 * u; wy < winY + winH - 10 * u; wy += 15 * u) {
        for (var wx = bxB + 6 * u; wx < bxB + bw - 8 * u; wx += 13 * u) {
          if ((iB * 3 + Math.round(wy)) % 3 !== 0) ctx.fillRect(wx, wy, 4.4 * u, 5.5 * u);
        }
      }
    }

    if (cfg.mood === 'sad') {
      var dropCount = Math.round((lv === 1 ? 30 : (lv === 2 ? 58 : 82)) * Math.min(1.25, cfg.density));
      var slant = lv === 3 ? -34 * u : (lv === 2 ? -14 * u : -5 * u);
      ctx.strokeStyle = lv === 3 ? 'rgba(224, 242, 254, 0.56)' : 'rgba(191, 219, 254, 0.42)';
      ctx.lineWidth = (lv === 3 ? 2.2 : 1.6) * u;
      for (var iR = 0; iR < dropCount; iR++) {
        var rD = RAIN_STREAKS[iR % RAIN_STREAKS.length], spdR = lv === 3 ? 2.3 : (lv === 2 ? 1.45 : 0.75);
        var rxR = winX + ((rD.x - t * (lv === 3 ? 0.38 : 0.06) + 10) % 1) * winW;
        var ryR = winY + ((rD.y + t * rD.spd * spdR) % 1) * winH;
        ctx.beginPath(); ctx.moveTo(rxR, ryR); ctx.lineTo(rxR + slant, ryR + (lv === 3 ? 52 : 34) * u); ctx.stroke();
      }
      for (var dP = 0; dP < 24; dP++) {
        var dxP = winX + (((dP * 43.1) % 92) + 4) / 100 * winW;
        var dyP = winY + (((dP * 19.7) + t * (4 + dP % 3)) % 92 + 4) / 100 * winH;
        ctx.fillStyle = 'rgba(224, 242, 254, 0.55)'; ctx.beginPath(); ctx.ellipse(dxP, dyP, 2.2 * u, 3.4 * u, 0, 0, Math.PI * 2); ctx.fill();
      }
    }

    // Soft aurora ribbon
    ctx.save();
    var aurY = winY + winH * (0.26 + Math.sin(t * 0.45) * 0.03);
    var aurG = ctx.createLinearGradient(winX, aurY - 40 * u, winX + winW, aurY + 60 * u);
    if (cfg.mood === 'happy') { aurG.addColorStop(0, 'rgba(254,240,138,0)'); aurG.addColorStop(0.5, 'rgba(253,224,71,0.14)'); aurG.addColorStop(1, 'rgba(251,146,60,0)'); }
    else if (cfg.mood === 'angry') { aurG.addColorStop(0, 'rgba(255,60,45,0)'); aurG.addColorStop(0.5, 'rgba(255,92,58,' + (0.14 + stormFlashA * 0.08) + ')'); aurG.addColorStop(1, 'rgba(220,38,38,0)'); }
    else if (cfg.mood === 'sad') { aurG.addColorStop(0, 'rgba(96,165,250,0)'); aurG.addColorStop(0.5, 'rgba(129,140,248,0.12)'); aurG.addColorStop(1, 'rgba(148,163,184,0)'); }
    else { aurG.addColorStop(0, 'rgba(56,189,248,0)'); aurG.addColorStop(0.45, 'rgba(52,211,153,0.12)'); aurG.addColorStop(0.75, 'rgba(96,165,250,0.11)'); aurG.addColorStop(1, 'rgba(56,189,248,0)'); }
    ctx.fillStyle = aurG;
    ctx.beginPath();
    ctx.moveTo(winX, aurY - 12 * u);
    ctx.bezierCurveTo(winX + winW * 0.30, aurY - 62 * u + Math.sin(t * 0.7) * 18 * u, winX + winW * 0.72, aurY + 42 * u - Math.cos(t * 0.6) * 18 * u, winX + winW, aurY - 8 * u);
    ctx.lineTo(winX + winW, aurY + 95 * u); ctx.lineTo(winX, aurY + 95 * u); ctx.closePath(); ctx.fill();
    ctx.restore();

    if (cfg.mood === 'normal' || (cfg.mood === 'sad' && lv < 3)) {
      var planeP = (t * 0.045) % 1.35, plX = winX + (planeP - 0.15) * winW, plY = winY + winH * (0.24 - planeP * 0.045);
      var navBlink = Math.pow(Math.max(0, Math.sin(t * 4.5)), 6);
      ctx.fillStyle = 'rgba(226, 232, 240, 0.75)'; ctx.beginPath(); ctx.arc(plX, plY, 2 * u, 0, Math.PI * 2); ctx.fill();
      if (navBlink > 0.1) { drawGlow(ctx, plX - 4 * u, plY + 1 * u, 11 * u, 'rgba(255, 59, 77, ' + (0.85 * navBlink) + ')'); ctx.fillStyle = '#FF3B4D'; ctx.beginPath(); ctx.arc(plX - 4 * u, plY + 1 * u, 1.8 * u, 0, Math.PI * 2); ctx.fill(); }
    } else if (cfg.mood === 'happy' && lv >= 2) {
      var lanCount = lv === 3 ? 9 : 5;
      for (var lN = 0; lN < lanCount; lN++) {
        var progL = (t * (0.025 + (lN % 3) * 0.009) + lN * 0.17) % 1;
        var lxN = winX + (((lN * 29 + 14) % 86) + 7) / 100 * winW + Math.sin(t * 0.9 + lN * 2.1) * 14 * u;
        var lyN = winY + winH * (0.86 - progL * 0.78), fadeL = Math.sin(progL * Math.PI);
        drawGlow(ctx, lxN, lyN, 16 * u, 'rgba(255, 198, 70, ' + (0.42 * fadeL) + ')');
        ctx.fillStyle = 'rgba(255, 244, 180, ' + (0.82 * fadeL) + ')'; rr(ctx, lxN - 4 * u, lyN - 5.5 * u, 8 * u, 10 * u, 3 * u); ctx.fill();
      }
    } else if (cfg.mood === 'angry' && lv >= 2) {
      var embCount = lv === 3 ? 22 : 12;
      for (var eB = 0; eB < embCount; eB++) {
        var progE = (t * (0.09 + (eB % 4) * 0.03) + eB * 0.13) % 1;
        var exB = winX + (((eB * 47 + 9) % 94) + 3) / 100 * winW + Math.sin(t * 2.4 + eB) * 18 * u;
        var eyB = winY + winH * (0.94 - progE * 0.92), fadeE = Math.sin(progE * Math.PI);
        ctx.fillStyle = eB % 2 === 0 ? 'rgba(255, 145, 50, ' + (0.72 * fadeE) + ')' : 'rgba(255, 232, 130, ' + (0.65 * fadeE) + ')';
        ctx.beginPath(); ctx.arc(exB, eyB, (1.8 + (eB % 3) * 0.9) * u, 0, Math.PI * 2); ctx.fill();
      }
    }

    // Soft feathered backlight aura behind character
    if (isBright) {
      var orbR = Math.min(winW * 0.47, H * 0.315);
      var orbG = ctx.createRadialGradient(winX + winW * 0.5, auraY, orbR * 0.14, winX + winW * 0.5, auraY, orbR);
      orbG.addColorStop(0, 'rgba(255, 255, 255, 0.65)'); orbG.addColorStop(0.58, pal.auraRgba(0.28 * cfg.glowScale)); orbG.addColorStop(1, pal.auraRgba(0));
      ctx.fillStyle = orbG; ctx.beginPath(); ctx.arc(winX + winW * 0.5, auraY, orbR, 0, Math.PI * 2); ctx.fill();
    } else {
      drawGlow(ctx, winX + winW * 0.5, H * 0.48, Math.min(winW, winH) * 0.44, pal.glowRgba(0.24 * gs));
    }

    var winSheenShift = (curNx - 0.5) * curActive * winW * 0.22;
    ctx.fillStyle = 'rgba(255, 255, 255, ' + (0.055 + curActive * 0.035) + ')';
    ctx.beginPath();
    ctx.moveTo(winX + winW * 0.08 + winSheenShift, winY); ctx.lineTo(winX + winW * 0.24 + winSheenShift, winY);
    ctx.lineTo(winX + winW * 0.03 + winSheenShift, winY + winH); ctx.lineTo(winX - winW * 0.10 + winSheenShift, winY + winH);
    ctx.closePath(); ctx.fill();

    var winVig = ctx.createRadialGradient(winX + winW * 0.5, winY + winH * 0.48, Math.min(winW, winH) * 0.34, winX + winW * 0.5, winY + winH * 0.5, Math.max(winW, winH) * 0.72);
    winVig.addColorStop(0, 'rgba(0,0,0,0)'); winVig.addColorStop(1, 'rgba(4, 10, 24, 0.26)');
    ctx.fillStyle = winVig; ctx.fillRect(winX, winY, winW, winH);
    ctx.strokeStyle = isBright ? 'rgba(255, 255, 255, 0.42)' : '#121B33'; ctx.lineWidth = 7 * u;
    ctx.beginPath(); ctx.moveTo(winX + winW * 0.14, winY); ctx.lineTo(winX + winW * 0.14, winY + winH); ctx.moveTo(winX + winW * 0.86, winY); ctx.lineTo(winX + winW * 0.86, winY + winH); ctx.stroke();
    ctx.restore();

    // Volumetric shafts
    ctx.save();
    var shaftG = ctx.createLinearGradient(winX + winW * 0.5, winY + winH * 0.1, winX - 180 * u, deskY + 40 * u);
    shaftG.addColorStop(0, cfg.mood === 'angry' ? 'rgba(255, 95, 70, ' + ((0.08 + stormFlashA * 0.09) * cfg.glowScale) + ')' : (cfg.mood === 'happy' ? 'rgba(254, 240, 138, 0.12)' : 'rgba(147, 197, 253, 0.07)'));
    shaftG.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = shaftG;
    ctx.beginPath(); ctx.moveTo(winX + winW * 0.08, winY + winH * 0.15); ctx.lineTo(winX + winW * 0.72, winY + winH * 0.15); ctx.lineTo(winX + winW * 0.15, deskY + 20 * u); ctx.lineTo(winX - 280 * u, deskY + 20 * u); ctx.closePath(); ctx.fill();
    ctx.restore();

    // LAYER 3: WINDOW CASING, CURTAINS, SILL, PLANT & CAT
    ctx.save();
    rr(ctx, winX, winY, winW, winH, winR);
    ctx.strokeStyle = isBright ? '#F8FBFF' : '#182545'; ctx.lineWidth = 14 * u; ctx.stroke();
    ctx.strokeStyle = cfg.mood === 'angry' ? (isBright ? 'rgba(230, 28, 62, 0.42)' : 'rgba(255, 115, 45, ' + (0.72 + stormFlashA * 0.25) + ')') : pal.glowRgba(0.48 * cfg.glowScale);
    ctx.lineWidth = 3 * u; ctx.stroke();

    var curtW = 58 * u;
    function drawPleatedCurtain(side) {
      var outerX = side < 0 ? winX - 22 * u : winX + winW + 22 * u;
      var innerX = side < 0 ? winX + curtW : winX + winW - curtW;
      var tieY = winY + winH * 0.62;
      var g = ctx.createLinearGradient(outerX, 0, innerX, 0);
      g.addColorStop(0, mat.curtainA); g.addColorStop(0.6, mat.curtainB); g.addColorStop(1, mat.curtainHi);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(outerX, winY - 14 * u); ctx.lineTo(innerX, winY - 14 * u);
      ctx.quadraticCurveTo(outerX + (innerX - outerX) * 0.52, tieY - 40 * u, outerX + (innerX - outerX) * 0.34, tieY);
      ctx.quadraticCurveTo(innerX + side * 6 * u, winY + winH * 0.85, outerX + (innerX - outerX) * 0.72, winY + winH + 10 * u);
      ctx.lineTo(outerX, winY + winH + 10 * u); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.32)'; ctx.lineWidth = 3 * u;
      [0.28, 0.54, 0.76].forEach(function (f) {
        var fxC = outerX + (innerX - outerX) * f;
        ctx.beginPath(); ctx.moveTo(fxC, winY - 10 * u); ctx.quadraticCurveTo(outerX + (innerX - outerX) * f * 0.5, tieY, outerX + (innerX - outerX) * f * 0.8, winY + winH + 6 * u); ctx.stroke();
      });
      ctx.strokeStyle = mat.metalBrass; ctx.lineWidth = 6 * u;
      ctx.beginPath(); ctx.moveTo(outerX, tieY + 2 * u); ctx.quadraticCurveTo(outerX + (innerX - outerX) * 0.25, tieY + 8 * u, outerX + (innerX - outerX) * 0.42, tieY - 4 * u); ctx.stroke();
      ctx.strokeStyle = cfg.mood === 'angry' ? 'rgba(255, 110, 80, ' + (0.45 + stormFlashA * 0.4) + ')' : (cfg.mood === 'happy' ? 'rgba(254, 240, 138, 0.48)' : 'rgba(147, 197, 253, 0.35)');
      ctx.lineWidth = 2.4 * u;
      ctx.beginPath(); ctx.moveTo(innerX, winY - 10 * u); ctx.quadraticCurveTo(outerX + (innerX - outerX) * 0.52, tieY - 40 * u, outerX + (innerX - outerX) * 0.34, tieY); ctx.stroke();
    }
    drawPleatedCurtain(-1);
    drawPleatedCurtain(1);

    ctx.fillStyle = isBright ? '#1E3A6D' : '#243459';
    rr(ctx, winX - 38 * u, winY - 22 * u, winW + 76 * u, 9 * u, 4.5 * u); ctx.fill();
    [winX - 42 * u, winX + winW + 42 * u].forEach(function (fx) {
      ctx.fillStyle = mat.metalBrass; ctx.beginPath(); ctx.arc(fx, winY - 17.5 * u, 8.5 * u, 0, Math.PI * 2); ctx.fill();
    });
    rr(ctx, winX - 28 * u, sillY, winW + 56 * u, 16 * u, 6 * u);
    ctx.fillStyle = isBright ? '#FFFFFF' : mat.woodMid; ctx.fill();
    ctx.fillStyle = cfg.mood === 'angry' ? 'rgba(255, 105, 80, ' + (0.52 + stormFlashA * 0.35) + ')' : pal.glowRgba(0.45 * cfg.glowScale);
    ctx.fillRect(winX - 22 * u, sillY, winW + 44 * u, 3.2 * u);
    drawPottedPlant(winX + 52 * u, sillY + 2 * u, 0.72, 'trailing', t);
    drawBookStack(winX + 124 * u, sillY + 2 * u, [{ w: 68, h: 12, col: '#1D4ED8' }, { w: 58, h: 11, col: '#E61C2E', ox: 3 }]);
    drawLofiCat(winX + winW - 74 * u, sillY + 2 * u, 0.86);
    ctx.restore();

    // LAYER 4: LEFT BOOKSHELF, CERTIFICATE, CLOCK, PEGBOARD & RIGHT WALL
    var leftSpace = winX - 36 * u, shelfRight = 18 * u;
    if (leftSpace > 240 * u) {
      var shelfW = isRight ? (isFull ? Math.min(200 * u, leftSpace * 0.19) : Math.min(180 * u, leftSpace * 0.16)) : Math.min(265 * u, leftSpace - 24 * u);
      if (shelfW > 110 * u) {
        drawTallBookshelf(16 * u + px * 0.42, H * 0.095 + py * 0.22, shelfW, deskY - H * 0.095 + 2 * u);
        shelfRight = 16 * u + shelfW;
      }
    }
    // Measure right edge of hero text block so wall certificate & pegboard never sit behind text (§6.1)
    var heroTextMinX = 0;
    try {
      var heroTextEl = document.querySelector('.hero-sky-band .hero-inner > div:first-child');
      if (heroTextEl && typeof heroTextEl.getBoundingClientRect === 'function') {
        var cRect = ctx.canvas.getBoundingClientRect();
        var tRect = heroTextEl.getBoundingClientRect();
        if (cRect.width > 0 && tRect.width > 0) {
          heroTextMinX = (tRect.right - cRect.left) * (W / cRect.width) + 32;
        }
      }
    } catch (e) {}

    if (isRight && leftSpace >= 500 * u) {
      var certW = 252 * u, certH = 182 * u, certCx = winX - 186 * u, certX = certCx - certW / 2, certY = H * 0.232 + py * 0.24;
      if (heroTextMinX > 0 && certX < heroTextMinX) {
        var shiftR = Math.min(heroTextMinX - certX, Math.max(0, (winX - 24 * u) - (certX + certW)));
        certX += shiftR;
        certCx = certX + certW / 2;
      }
      var canShowCert = (heroTextMinX === 0) || (certX >= heroTextMinX - 4);
      var gapCert = (winX - 20 * u) - Math.max(heroTextMinX, shelfRight + 24 * u);
      if (!canShowCert && gapCert >= 140 * u) {
        certW = Math.min(certW, gapCert);
        certH = certW * (182 / 252);
        certX = winX - 20 * u - certW;
        certCx = certX + certW / 2;
        canShowCert = true;
      }
      var flX = shelfRight + 28 * u + px * 0.35, flW = Math.min(480 * u, (certX - 44 * u) - (shelfRight + 28 * u)), flY = H * 0.185 + py * 0.24;
      if (flW > 190 * u) {
        ctx.save();
        ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.fillRect(flX + 4 * u, flY + 12 * u, flW, 12 * u);
        ctx.fillStyle = mat.metalDark; ctx.fillRect(flX + 40 * u, flY + 10 * u, 7 * u, 28 * u); ctx.fillRect(flX + flW - 47 * u, flY + 10 * u, 7 * u, 28 * u);
        rr(ctx, flX, flY, flW, 13 * u, 4 * u); ctx.fillStyle = mat.woodMid; ctx.fill();
        ctx.fillStyle = mat.woodLight; ctx.fillRect(flX + 2 * u, flY, flW - 4 * u, 3 * u);
        drawPottedPlant(flX + 46 * u, flY, 0.62, 'trailing', t + 0.8);
        drawBookRow(flX + 90 * u, flY, Math.min(180 * u, flW * 0.42), 7);
        drawPottedPlant(flX + flW - 50 * u, flY, 0.56, 'bush', t + 3.1);
        if (flW > 360 * u) drawFramedPoster(flX + flW * 0.58, flY - 82 * u, 68 * u, 82 * u, 'cert');
        ctx.restore();
      }
      if (canShowCert) {
        drawWallClock(certCx + px * 0.36, H * 0.132 + py * 0.24, 38 * u);
        drawIeltsCertificate(certX + px * 0.36, certY, certW, certH);
        var pegW = Math.min(156 * u, certW);
        var pegX = certCx - pegW / 2;
        if (isFull && (heroTextMinX === 0 || pegX >= heroTextMinX - 4)) {
          drawPegboard(pegX + px * 0.36, H * 0.448 + py * 0.24, pegW, 186 * u);
        }
      }
    } else if (leftSpace >= 250 * u) {
      var availW = winX - 44 * u - Math.max(shelfRight + 20 * u, heroTextMinX);
      if (availW >= 136 * u) {
        var certW2 = Math.min(252 * u, Math.max(136 * u, availW * 0.94)), certH2 = certW2 * (182 / 252);
        var certX2 = winX - 24 * u - certW2;
        var certCx2 = certX2 + certW2 / 2;
        drawWallClock(certCx2 + px * 0.36, H * 0.132 + py * 0.24, 37 * u);
        drawIeltsCertificate(certX2 + px * 0.36, H * 0.232 + py * 0.24, certW2, certH2);
        if (isFull && availW > 170 * u && (heroTextMinX === 0 || (certCx2 - 72 * u) >= heroTextMinX - 4)) {
          drawPegboard(certCx2 - 72 * u + px * 0.36, H * 0.448 + py * 0.24, 144 * u, 178 * u);
        }
      }
    }

    if (isFull) {
      if (winX - 30 * u > 120 * u) drawFairyStringLights(18 * u, winX - 30 * u, 56 * u, 54 * u, 11);
      drawFairyStringLights(Math.max(18 * u, winX - 30 * u), Math.min(W - 18 * u, winX + winW + 28 * u), 48 * u, 36 * u, 9);
    }

    var rightStart = winX + winW + 24 * u, rightSpace = W - rightStart;
    if (rightSpace > 42 * u) {
      var lampX = Math.min(W - 42 * u, rightStart + rightSpace * 0.42) + px * 0.48, lampY = H * 0.21 + py * 0.36;
      if (!isBright) {
        var ledV = ctx.createLinearGradient(0, H * 0.14, 0, H * 0.78);
        ledV.addColorStop(0, 'rgba(0,0,0,0)'); ledV.addColorStop(0.5, pal.glowRgba(0.80 * cfg.glowScale)); ledV.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = ledV; rr(ctx, W - 26 * u + px * 0.65, H * 0.14, 8 * u, H * 0.64, 4 * u); ctx.fill();
      }
      ctx.strokeStyle = isBright ? '#6485B0' : '#334155'; ctx.lineWidth = 3 * u;
      ctx.beginPath(); ctx.moveTo(lampX, 0); ctx.lineTo(lampX, lampY); ctx.stroke();
      drawGlow(ctx, lampX, lampY + 95 * u, 190 * u, pal.secRgba((isBright ? 0.16 : 0.26) * gs));
      ctx.fillStyle = isBright ? '#0F2942' : '#1E293B'; ctx.beginPath(); ctx.arc(lampX, lampY + 12 * u, 30 * u, Math.PI, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = mat.metalBrass; ctx.fillRect(lampX - 10 * u, lampY - 22 * u, 20 * u, 8 * u);
      ctx.fillStyle = mat.warmBulb; ctx.beginPath(); ctx.ellipse(lampX, lampY + 12 * u, 24 * u, 6.5 * u, 0, 0, Math.PI * 2); ctx.fill();
      if (rightSpace > 125 * u && isFull) drawFramedPoster(lampX - 42 * u, H * 0.34 + py * 0.28, 84 * u, 108 * u, 'london');
      drawPottedPlant(W - 52 * u + px * 0.55, deskY + 8 * u, rightSpace > 118 * u ? 1.02 : 0.88, 'tall', t);
    }

    // LAYER 5: FULL-WIDTH DESK & PROPS
    ctx.save();
    if (!isBright) drawGlow(ctx, W * 0.5, deskY, W * 0.45, cfg.mood === 'angry' ? 'rgba(255, 52, 68, ' + (0.44 * cfg.glowScale) + ')' : pal.glowRgba(0.38 * cfg.glowScale));
    var topG = ctx.createLinearGradient(0, deskY, 0, deskY + 56 * u);
    topG.addColorStop(0, mat.deskLip); topG.addColorStop(0.28, mat.deskTop); topG.addColorStop(1, mat.deskFront);
    ctx.fillStyle = topG; ctx.fillRect(0, deskY, W, H - deskY);
    drawWoodGrain(0, deskY + 4 * u, W, H - deskY, 4.2, isBright ? 0.08 : 0.06);
    ctx.fillStyle = cfg.mood === 'angry' ? 'rgba(255, 95, 78, ' + (0.58 + stormFlashA * 0.35) + ')' : pal.glowRgba(0.55 * cfg.glowScale);
    ctx.fillRect(0, deskY, W, 3.5 * u);
    ctx.fillStyle = isBright ? 'rgba(0,0,0,0.14)' : 'rgba(0,0,0,0.34)'; ctx.fillRect(0, deskY + (H - deskY) * 0.62, W, 5 * u);
    var propY = deskY + 26 * u;
    if (W / H >= 1.65 && isRight) {
      var matX = Math.max(290 * u, W * 0.14), matW = Math.min(640 * u, winX - matX - 245 * u);
      if (matW > 260 * u) {
        rr(ctx, matX, deskY + 12 * u, matW, Math.min(118 * u, (H - deskY) * 0.72), 14 * u);
        ctx.fillStyle = mat.matBg; ctx.fill();
        ctx.setLineDash([7 * u, 6 * u]); ctx.strokeStyle = mat.matStitch; ctx.lineWidth = 1.6 * u; ctx.stroke(); ctx.setLineDash([]);
        var isWideMat = matW >= 480 * u, lapCx = matX + matW * (isWideMat ? 0.50 : 0.44);
        drawDeskLaptop(lapCx, deskY + 52 * u, isWideMat ? 0.88 : 0.74);
        if (isWideMat) drawOpenNotebook(lapCx - Math.min(200 * u, matW * 0.33), deskY + 74 * u, 0.80);
        drawCoffeeMug(lapCx + Math.min(186 * u, matW * 0.36), deskY + 56 * u, isWideMat ? 0.88 : 0.78);
        if (matW > 520 * u) drawPenHolder(lapCx + Math.min(248 * u, matW * 0.41), deskY + 46 * u, 0.86);
      }
      drawBookStack(94 * u, deskY + 52 * u, [{ w: 120, h: 20, col: '#1E3A8A' }, { w: 108, h: 17, col: '#991B1B', ox: 4, ribbon: true }, { w: 96, h: 15, col: '#065F46', ox: -3 }]);
      drawDeskLamp(218 * u, deskY + 40 * u, 1);
      drawDigitalClock(winX - 182 * u, deskY + 42 * u, 0.86);
      drawStudioSpeaker(winX - 74 * u, deskY + 34 * u, 0.86);
      drawStudioMic(winX + 108 * u, deskY + 48 * u, 0.92);
      drawWaterGlass(winX + winW - 186 * u, deskY + 46 * u, 0.92);
      drawHeadphoneStand(winX + winW - 102 * u, deskY + 42 * u, 0.94);
      if (rightSpace > 118 * u) drawStudioSpeaker(winX + winW + 48 * u, deskY + 34 * u, 0.86);
    } else {
      drawStudioSpeaker(Math.max(76 * u, winX - 66 * u), deskY + 34 * u, 0.86);
      drawDeskLaptop(winX + winW * 0.16, deskY + 52 * u, W > 700 ? 0.78 : 0.64);
      drawCoffeeMug(winX + winW * 0.30, deskY + 48 * u, 0.86);
      drawStudioMic(winX + winW * 0.37, deskY + 50 * u, 0.88);
      drawOpenNotebook(winX + winW * 0.67, propY + 36 * u, 0.78);
      drawWaterGlass(winX + winW * 0.79, deskY + 46 * u, 0.86);
      drawHeadphoneStand(winX + winW * 0.88, deskY + 42 * u, 0.88);
      drawDigitalClock(Math.min(W - 88 * u, winX + winW + 58 * u), deskY + 42 * u, 0.84);
      if (W / H >= 0.9 && leftSpace > 140 * u) {
        drawDeskLamp(Math.max(120 * u, winX - 180 * u), deskY + 42 * u, 1);
        drawPenHolder(Math.min(W - 120 * u, winX + winW + 140 * u), deskY + 46 * u, 0.84);
      }
    }
    ctx.restore();

    // Subtle key-light halo gliding smoothly with cursor
    if (hasMouseFx && curActive > 0.02) {
      var kx = curNx * W, ky = curNy * H, kr = Math.min(W, H) * 0.34;
      ctx.save();
      ctx.globalCompositeOperation = isBright ? 'soft-light' : 'screen';
      drawGlow(ctx, kx, ky, kr, isBright ? 'rgba(255, 255, 255, ' + (0.26 * curActive) + ')' : pal.glowRgba(0.11 * curActive * Math.min(1.3, cfg.glowScale)));
      drawGlow(ctx, kx, ky, kr * 0.42, isBright ? 'rgba(255, 252, 235, ' + (0.18 * curActive) + ')' : 'rgba(255, 244, 214, ' + (0.075 * curActive) + ')');
      ctx.restore();
    }

    if (!isBright) renderAmbientMotes(ctx, W, H, t, u, pal, cfg);
  }

  var controller = null;

  function mount(hostEl, options) {
    if (!hostEl) return null;
    if (controller) controller.destroy();
    var opts = options || {};
    var canvas = document.createElement('canvas');
    canvas.id = 'proBgCanvas';
    canvas.className = 'hero-lofi-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    hostEl.insertBefore(canvas, hostEl.firstChild);

    var ctx = canvas.getContext('2d');
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var state = {
      mood: opts.mood || 'normal',
      level: opts.level || 1,
      theme: opts.theme === 'light' ? 'light' : 'dark',
      active: true,
      inView: true,
      tabVisible: !document.hidden,
      rafId: 0,
      prev: performance.now(),
      tSec: 0,
      mx: 0, my: 0, tx: 0, ty: 0,
      curX: 0.5, curY: 0.5, curActive: 0,
      tCurX: 0.5, tCurY: 0.5, tCurActive: 0
    };

    function resize() {
      var rect = hostEl.getBoundingClientRect();
      /* Cap DPR at 1.25 for silky 60fps alongside character animations */
      var dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      var w = Math.max(320, Math.round(rect.width));
      var h = Math.max(320, Math.round(rect.height));
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      if (!state.rafId) renderStatic();
    }

    function buildCfg() {
      return {
        theme: PRO_THEME,
        mood: state.mood,
        level: state.level,
        charPos: CHAR_POS,
        charX: CHAR_X,
        charY: CHAR_Y,
        winScale: WIN_SCALE,
        wallTone: state.theme === 'light' ? 'bright' : 'dark',
        detailLevel: DETAIL_LEVEL,
        showRibbon: SHOW_RIBBON,
        mouseFx: MOUSE_FX,
        curX: state.tCurX,
        curY: state.tCurY,
        curActive: state.tCurActive,
        glowScale: GLOW_SCALE,
        density: DENSITY,
        px: state.tx,
        py: state.ty
      };
    }

    function renderStatic() {
      if (!ctx || canvas.width <= 0 || canvas.height <= 0) return;
      renderLofiStudyRoom(ctx, canvas.width, canvas.height, state.tSec, buildCfg());
    }

    function shouldRun() {
      return !reduce && state.active && state.inView && state.tabVisible;
    }

    function stopLoop() {
      if (state.rafId) {
        cancelAnimationFrame(state.rafId);
        state.rafId = 0;
      }
    }

    function tick(ts) {
      if (!shouldRun()) {
        state.rafId = 0;
        return;
      }
      var dt = Math.min(0.05, Math.max(0, (ts - state.prev) / 1000));
      state.prev = ts;
      state.tSec += dt;
      state.tx += (state.mx - state.tx) * 0.09;
      state.ty += (state.my - state.ty) * 0.09;
      state.tCurX += (state.curX - state.tCurX) * 0.12;
      state.tCurY += (state.curY - state.tCurY) * 0.12;
      state.tCurActive += (state.curActive - state.tCurActive) * 0.09;
      renderLofiStudyRoom(ctx, canvas.width, canvas.height, state.tSec, buildCfg());
      state.rafId = requestAnimationFrame(tick);
    }

    function syncLoop() {
      if (shouldRun()) {
        if (!state.rafId) {
          state.prev = performance.now();
          state.rafId = requestAnimationFrame(tick);
        }
      } else {
        stopLoop();
        renderStatic();
      }
    }

    function onMove(x, y) {
      var rect = hostEl.getBoundingClientRect();
      if (y < rect.top || y > rect.bottom) {
        state.curActive = 0;
        return;
      }
      var nx = (x - rect.left) / Math.max(1, rect.width);
      var ny = (y - rect.top) / Math.max(1, rect.height);
      state.mx = (nx - 0.5) * 2;
      state.my = (ny - 0.5) * 2;
      state.curX = nx;
      state.curY = ny;
      state.curActive = 1;
    }
    var handleMouseMove = function (e) { onMove(e.clientX, e.clientY); };
    var handleMouseLeave = function () { state.curActive = 0; state.mx = 0; state.my = 0; };
    var handleTouchMove = function (e) { if (e.touches[0]) onMove(e.touches[0].clientX, e.touches[0].clientY); };
    var handleTouchEnd = function () { state.curActive = 0; };
    var handleVis = function () { state.tabVisible = !document.hidden; syncLoop(); };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mouseleave', handleMouseLeave);
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', handleVis);

    var ro = null;
    if ('ResizeObserver' in window) {
      ro = new ResizeObserver(resize);
      ro.observe(hostEl);
    }
    var io = null;
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(function (entries) {
        var entry = entries[0];
        state.inView = entry ? entry.isIntersecting : true;
        syncLoop();
      }, { threshold: 0.04 });
      io.observe(hostEl);
    }

    resize();
    syncLoop();

    controller = {
      setTheme: function (theme) {
        state.theme = theme === 'light' ? 'light' : 'dark';
        renderStatic();
      },
      setMood: function (mood, level) {
        if (mood) state.mood = mood;
        if (level != null) state.level = Math.max(1, Math.min(3, Number(level) || 1));
        if (!state.rafId) renderStatic();
      },
      setActive: function (isActive) {
        state.active = Boolean(isActive);
        syncLoop();
      },
      destroy: function () {
        stopLoop();
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseleave', handleMouseLeave);
        window.removeEventListener('touchmove', handleTouchMove);
        window.removeEventListener('touchend', handleTouchEnd);
        window.removeEventListener('resize', resize);
        document.removeEventListener('visibilitychange', handleVis);
        if (ro) ro.disconnect();
        if (io) io.disconnect();
        if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
        controller = null;
      }
    };
    return controller;
  }

  window.HeroLofiBg = {
    mount: mount,
    setTheme: function (t) { if (controller) controller.setTheme(t); },
    setMood: function (m, lv) { if (controller) controller.setMood(m, lv); },
    setActive: function (a) { if (controller) controller.setActive(a); },
    destroy: function () { if (controller) controller.destroy(); }
  };
})();
