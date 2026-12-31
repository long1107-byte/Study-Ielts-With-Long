/* ==========================================================================
   Study IELTS With Long — Unified Single-Scroll Controller
   - Continuous Scroll: Sky Hero -> 3-Card Blue/Red/White Bento -> Setup -> 50 Topics
   - Interactive 10-Expression 2D Character Stage (assets/hero-character.js)
   - Custom Inline SVGs (ZERO cheap emoji mascots!)
   - Silent 1-Time Persistent Microphone Stream (no nagging!)
   - Practice vs Real Exam Auto-Timer + Auto-TTS Examiner Voice
   - Horizontal Band Report + Inline Diff + Vietnamese Explanations + Band 7.0 Model
   ========================================================================== */
(() => {
  'use strict';

  const KEYS = {
    theme: 'siwl_theme',
    apiKey: 'siwl_gemini_key',
    model: 'siwl_gemini_model',
    groqKey: 'siwl_groq_api_key',
    groqModel: 'siwl_groq_model',
    rememberKey: 'siwl_remember_key',
    history: 'siwl_history_v1',
    bookmarks: 'siwl_bookmarks_v1',
    tracker: 'siwl_bento_tracker_v1',
    topicTrack: 'siwl_topic_track',
  };

  function readKey(k) {
    try { return sessionStorage.getItem(k) || localStorage.getItem(k) || ''; } catch { return ''; }
  }
  function writeKey(k, val, remember) {
    try {
      sessionStorage.setItem(k, val || '');
      if (remember && val) localStorage.setItem(k, val);
      else localStorage.removeItem(k);
    } catch {}
  }
  function clearKey(k) {
    try { sessionStorage.removeItem(k); localStorage.removeItem(k); } catch {}
  }
  function migrateGeminiModel(m) {
    const s = String(m || '').trim();
    if (!s || /^gemini-2\./i.test(s)) return 'gemini-3.8-flash';
    return s;
  }

  const BANDS = [4.0, 4.5, 5.0, 5.5, 6.0, 6.5, 7.0, 7.5, 8.0, 8.5, 9.0];
  const VN_DAYS = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
  const VN_DAY_FULL = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];

  const $ = (id) => document.getElementById(id);

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function dateKey(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function loadJson(key, fb) {
    try { const r = localStorage.getItem(key); return r ? JSON.parse(r) : fb; } catch { return fb; }
  }
  function saveJson(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (err) {
      if (err && (err.name === 'QuotaExceededError' || err.code === 22)) {
        if (typeof showAlert === 'function') showAlert('Không lưu được lịch sử vì bộ nhớ trình duyệt đã đầy.');
      }
    }
  }

  // ---------- Handcrafted Kawaii Material SVGs (Exact Reference Style!) ----------
  const SVG_SUN = `<svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2M12 19.5v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2.5 12h2M19.5 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>`;
  const SVG_LOCK = `<svg viewBox="0 0 20 20" class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="4" y="9" width="12" height="8" rx="2"/><path d="M7 9V6.5a3 3 0 0 1 6 0V9"/></svg>`;
  const SVG_UNLOCK = `<svg viewBox="0 0 20 20" class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="4" y="9" width="12" height="8" rx="2"/><path d="M7 9V6.5a3 3 0 0 1 5.6-1.5"/></svg>`;

  // Card 1 — Kawaii scalloped Sun sticker harmonized to Crimson Red · White · Navy!
  const SVG_KAWAII_SUN = `<svg viewBox="0 0 84 84" class="w-[68px] h-[68px] hidden sm:block absolute top-10 right-4 z-10 pointer-events-none" aria-hidden="true">
    <path d="M42 3l4.6 6.2 7.5-1.5 2.4 7.3 7.7.6.2 7.7 7.1 2.8-2 7.4 5.9 4.9-4.1 6.5 4.1 6.5-5.9 4.9 2 7.4-7.1 2.8-.2 7.7-7.7.6-2.4 7.3-7.5-1.5L42 81l-4.6-6.2-7.5 1.5-2.4-7.3-7.7-.6-.2-7.7-7.1-2.8 2-7.4-5.9-4.9 4.1-6.5-4.1-6.5 5.9-4.9-2-7.4 7.1-2.8.2-7.7 7.7-.6 2.4-7.3 7.5 1.5z" fill="#EF233C" stroke="#0B1F4D" stroke-width="1.8" stroke-linejoin="round"/>
    <circle cx="42" cy="42" r="24" fill="#FFFFFF" stroke="#0B1F4D" stroke-width="1.6"/>
    <circle cx="34.5" cy="40" r="2.2" fill="#0B1F4D"/>
    <circle cx="49.5" cy="40" r="2.2" fill="#0B1F4D"/>
    <circle cx="30" cy="44.5" r="3" fill="#FF8FA3" opacity="0.82"/>
    <circle cx="54" cy="44.5" r="3" fill="#FF8FA3" opacity="0.82"/>
    <path d="M36.5 45.8c1.8 3.2 9.2 3.2 11 0" fill="none" stroke="#0B1F4D" stroke-width="2.1" stroke-linecap="round"/>
  </svg>`;

  // Card 2 — Kawaii white smiling Cloud sticker
  const SVG_KAWAII_CLOUD = `<svg viewBox="0 0 68 44" class="w-12 h-8 shrink-0" aria-hidden="true">
    <path d="M16 37h37a10.5 10.5 0 0 0 1-20.9A13.5 13.5 0 0 0 28 11.5a11.5 11.5 0 0 0-12 25.5Z" fill="#FFFFFF" stroke="#0B1F4D" stroke-width="1.8" stroke-linejoin="round"/>
    <circle cx="29" cy="24.5" r="1.9" fill="#0B1F4D"/>
    <circle cx="40" cy="24.5" r="1.9" fill="#0B1F4D"/>
    <circle cx="24.8" cy="28" r="2.5" fill="#FF9EB0" opacity="0.82"/>
    <circle cx="44.2" cy="28" r="2.5" fill="#FF9EB0" opacity="0.82"/>
    <path d="M31.5 28.2c1.4 2.1 4.6 2.1 6 0" fill="none" stroke="#0B1F4D" stroke-width="1.7" stroke-linecap="round"/>
  </svg>`;

  // Streak icon — Sleepy droplet with floating zZ when streak = 0
  const SVG_FLAME_IDLE = `<svg viewBox="0 0 38 36" class="w-9 h-9" fill="none" aria-hidden="true">
    <path d="M16.5 5c4.6 6 7.5 10.6 7.5 15.6a7.5 7.5 0 1 1-15 0C9 15.6 11.9 11 16.5 5Z" fill="#DCE7FA" stroke="#0B1F4D" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M12.5 17.5c.8-2.6 2.1-4.8 3.2-6.5" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round" opacity="0.9"/>
    <path d="M13 21.8c.7.9 1.9.9 2.6 0M17.5 21.8c.7.9 1.9.9 2.6 0" stroke="#0B1F4D" stroke-width="1.4" stroke-linecap="round"/>
    <ellipse cx="16.5" cy="25.2" rx="1.6" ry="1.1" fill="#0B1F4D" opacity="0.65"/>
    <g class="svg-zzz" fill="#3B5584" font-family="Be Vietnam Pro, sans-serif" font-weight="800">
      <text x="24" y="13" font-size="8">z</text>
      <text x="29" y="8" font-size="6.5">Z</text>
    </g>
  </svg>`;

  // Streak icon — Bright multi-layer Crimson/White/Blue animated flame when streak >= 1
  const SVG_FLAME_ACTIVE = `<svg viewBox="0 0 34 34" class="w-9 h-9 svg-flame-dance" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="kFlameOut" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FF4D6D"/><stop offset="100%" stop-color="#D90429"/></linearGradient>
      <linearGradient id="kFlameIn" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FFFFFF"/><stop offset="100%" stop-color="#FFD6DE"/></linearGradient>
    </defs>
    <path d="M17.4 2.5C19.2 7.8 25.4 10.2 25.4 17.8a8.6 8.6 0 1 1-17.2 0c0-4 2.1-7.6 4.8-10-.2 2.4 1 4 2.5 4.7-.4-4.2.3-7.6 1.9-10Z" fill="url(#kFlameOut)" stroke="#0B1F4D" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M16.8 13.4c1.6 2.8 4 4.2 4 7.5a4 4 0 1 1-8 0c0-2.6 1.8-4.9 4-7.5Z" fill="url(#kFlameIn)"/>
    <circle cx="14.5" cy="21" r="1.1" fill="#0B1F4D"/>
    <circle cx="19.3" cy="21" r="1.1" fill="#0B1F4D"/>
    <path d="M15.4 23.8c1 1.2 2.2 1.2 3.2 0" stroke="#0B1F4D" stroke-width="1.2" stroke-linecap="round"/>
  </svg>`;

  // Card 3 — Tilted smiling mini Calendar sticker w/ red header strip peeking corner!
  const SVG_CAL_STICKER = `<svg viewBox="0 0 46 46" class="w-11 h-11 absolute -top-2.5 right-4 z-10 pointer-events-none" style="transform: rotate(12deg); filter: drop-shadow(0 6px 12px rgba(0,0,0,0.48));" aria-hidden="true">
    <rect x="5" y="9" width="36" height="32" rx="7" fill="#FFFFFF" stroke="#0B1F4D" stroke-width="1.8"/>
    <path d="M5 16a7 7 0 0 1 7-7h22a7 7 0 0 1 7 7v4H5v-4Z" fill="#EF233C" stroke="#0B1F4D" stroke-width="1.6"/>
    <circle cx="15" cy="14" r="1.5" fill="#FFFFFF"/>
    <circle cx="31" cy="14" r="1.5" fill="#FFFFFF"/>
    <circle cx="17" cy="28" r="2" fill="#0B1F4D"/>
    <circle cx="29" cy="28" r="2" fill="#0B1F4D"/>
    <circle cx="13.5" cy="31.5" r="2.1" fill="#FF9EB0" opacity="0.82"/>
    <circle cx="32.5" cy="31.5" r="2.1" fill="#FF9EB0" opacity="0.82"/>
    <path d="M20 32.5c1.6 1.8 4.4 1.8 6 0" fill="none" stroke="#0B1F4D" stroke-width="1.6" stroke-linecap="round"/>
  </svg>`;
  const SVG_CHECK = `<svg viewBox="0 0 16 16" class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8.5l3.2 3.2L13 5"/></svg>`;
  const SVG_STAR_FILLED = `<svg viewBox="0 0 20 20" class="w-4 h-4" fill="#E11D48" stroke="#E11D48" stroke-width="1.2"><path d="M10 2l2.4 5 5.4.7-4 3.8 1 5.4L10 14.2 5.2 17l1-5.4-4-3.8 5.4-.7L10 2z"/></svg>`;
  const SVG_STAR_EMPTY = `<svg viewBox="0 0 20 20" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M10 2l2.4 5 5.4.7-4 3.8 1 5.4L10 14.2 5.2 17l1-5.4-4-3.8 5.4-.7L10 2z"/></svg>`;

  const state = {
    theme: localStorage.getItem(KEYS.theme) === 'dark' ? 'dark' : 'light',
    rememberKey: localStorage.getItem(KEYS.rememberKey) === '1',
    apiKey: readKey(KEYS.apiKey),
    model: migrateGeminiModel(localStorage.getItem(KEYS.model)),
    groqKey: readKey(KEYS.groqKey),
    groqModel: (function () {
      const m = localStorage.getItem(KEYS.groqModel) || 'openai/gpt-oss-120b';
      return (m === 'llama-3.3-70b-versatile' || m === 'llama-3.1-8b-instant') ? 'openai/gpt-oss-120b' : m;
    })(),
    topicTrack: localStorage.getItem(KEYS.topicTrack) === 'beginner' ? 'beginner' : 'forecast',
    topics: [],
    selectedTopicId: null,
    selectedCategory: 'All',
    searchQuery: '',
    partMode: 'full',
    timerMode: 'practice',
    voiceAccent: 'en-GB',
    bookmarks: new Set(loadJson(KEYS.bookmarks, [])),
    tracker: loadJson(KEYS.tracker, { targetBand: 6.5, locked: true, studiedDates: [] }),
    examQueue: [],
    currentIdx: 0,
    responses: {},
    part2Notes: '',
    isRecording: false,
    examActive: false,
    qToken: 0,
    mediaStream: null,
    mediaRecorder: null,
    audioChunks: [],
    audioCtx: null,
    analyser: null,
    waveRaf: null,
    speechRec: null,
    prepTimerId: null,
    speakTimerId: null,
    speakSeconds: 0,
    isTransitioning: false,
    bentoMounted: false,
    lastReport: null,
    surpriseQuestions: [],
    surprisePromise: null,
    activeGradeAbort: null,
    partAskedRepeat: {},
    part2Nudged: false,
    silenceBaseline: 0.012,
  };
  let lastRingCtrl = null;
  const peekedTopics = new Set();
  let warmupIdx = 0;

  function getActiveTopics() {
    if (state.topicTrack === 'beginner') {
      return Array.isArray(window.BEGINNER_TOPICS) ? window.BEGINNER_TOPICS : [];
    }
    return Array.isArray(window.CURATED_TOPICS) ? window.CURATED_TOPICS : [];
  }

  state.topics = getActiveTopics();
  if (state.topics.length) state.selectedTopicId = state.topics[0].id;

  // Permanent topic codes: Forecast T-01..T-50, Beginner B-01..B-50 (invariant under filter/search/bookmark)
  const topicCodeById = new Map();
  function rebuildTopicCodes() {
    topicCodeById.clear();
    const forecast = Array.isArray(window.CURATED_TOPICS) ? window.CURATED_TOPICS : [];
    forecast.forEach((t, idx) => {
      topicCodeById.set(t.id, `T-${String(idx + 1).padStart(2, '0')}`);
    });
    const beginner = Array.isArray(window.BEGINNER_TOPICS) ? window.BEGINNER_TOPICS : [];
    beginner.forEach((t, idx) => {
      topicCodeById.set(t.id, `B-${String(idx + 1).padStart(2, '0')}`);
    });
  }
  rebuildTopicCodes();

  // ---------- Lightweight Live UI Helpers (60fps, Zero Canvas Bloat!) ----------
  function pillTone() { return state.theme === 'dark' ? 'on-blue' : 'on-white'; }
  function stickerVersion() { return state.theme === 'dark' ? 'red-theme' : 'blue-theme'; }
  function hydrateStickers(root = document) {
    if (window.KawaiiStickers?.hydrateAll) {
      window.KawaiiStickers.hydrateAll(root, stickerVersion(), state.theme !== 'dark');
    }
  }

  function renderTargetBadge() {
    const el = $('target-band-pill');
    if (el) el.textContent = `TARGET BAND ${Number(state.tracker.targetBand || 6.5).toFixed(1)}+`;
    if (typeof syncVipOverall === 'function') syncVipOverall();
  }

  function setExamTimerDisplay(text, progressRatio = null, isUrgent = false) {
    const el = $('exam-timer');
    if (el) {
      el.textContent = text;
      el.classList.toggle('is-urgent', Boolean(isUrgent));
    }
    const bar = $('exam-timer-bar');
    if (bar && progressRatio !== null) {
      const pct = Math.max(0, Math.min(100, progressRatio * 100));
      bar.style.width = `${pct.toFixed(1)}%`;
      bar.classList.toggle('is-urgent', Boolean(isUrgent));
    } else if (bar) {
      bar.style.width = '100%';
      bar.classList.remove('is-urgent');
    }
  }

  function animateBandCounter(el, targetVal, duration = 680) {
    if (!el) return;
    const end = Math.max(0, Math.min(9, Number(targetVal) || 0));
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { el.textContent = end.toFixed(1); return; }
    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = (end * eased).toFixed(1);
      if (t < 1) requestAnimationFrame(step);
      else el.textContent = end.toFixed(1);
    };
    requestAnimationFrame(step);
  }

  function buildRadarSvg(scores) {
    const cx = 100, cy = 100, rMax = 66;
    const rawVals = [scores.FC, scores.LR, scores.GRA, scores.P];
    const hasP = rawVals[3] !== null && rawVals[3] !== undefined && Number.isFinite(Number(rawVals[3]));
    const vals = rawVals.map((v) => (v !== null && v !== undefined && Number.isFinite(Number(v))) ? Math.max(0, Math.min(9, Number(v))) : 0);
    const dirs = [[0, -1], [1, 0], [0, 1], [-1, 0]];
    const labels = [
      { k: 'FC', x: 100, y: 18, anchor: 'middle', txt: rawVals[0] != null ? vals[0] : '—' },
      { k: 'LR', x: 184, y: 104, anchor: 'middle', txt: rawVals[1] != null ? vals[1] : '—' },
      { k: 'GRA', x: 100, y: 189, anchor: 'middle', txt: rawVals[2] != null ? vals[2] : '—' },
      { k: 'P', x: 16, y: 104, anchor: 'middle', txt: hasP ? vals[3] : '—' }
    ];
    const polyPts = (ratio) => dirs.map(([dx, dy]) => `${(cx + dx * rMax * ratio).toFixed(1)},${(cy + dy * rMax * ratio).toFixed(1)}`).join(' ');
    const dataPts = vals.map((v, i) => `${(cx + dirs[i][0] * rMax * (v / 9)).toFixed(1)},${(cy + dirs[i][1] * rMax * (v / 9)).toFixed(1)}`).join(' ');
    return `
      <svg class="radar-svg" viewBox="0 0 200 200" role="img" aria-label="4-skill IELTS Radar Chart">
        <polygon points="${polyPts(1)}" fill="none" stroke="var(--border-strong)" stroke-width="1"/>
        <polygon points="${polyPts(0.66)}" fill="none" stroke="var(--border)" stroke-width="1" stroke-dasharray="3 3"/>
        <polygon points="${polyPts(0.33)}" fill="none" stroke="var(--border)" stroke-width="1" stroke-dasharray="3 3"/>
        <line x1="${cx}" y1="${cy - rMax}" x2="${cx}" y2="${cy + rMax}" stroke="var(--border)" stroke-width="1"/>
        <line x1="${cx - rMax}" y1="${cy}" x2="${cx + rMax}" y2="${cy}" stroke="var(--border)" stroke-width="1"/>
        <polygon id="report-radar-poly" class="radar-poly is-init" points="${dataPts}" fill="rgba(11,92,255,0.20)" stroke="#0B5CFF" stroke-width="2.2" stroke-linejoin="round"/>
        ${vals.map((v, i) => (rawVals[i] == null ? '' : `<circle cx="${(cx + dirs[i][0] * rMax * (v / 9)).toFixed(1)}" cy="${(cy + dirs[i][1] * rMax * (v / 9)).toFixed(1)}" r="3.6" fill="${i === 2 ? '#E11D48' : '#0B5CFF'}" stroke="#FFFFFF" stroke-width="1.4"/>`)).join('')}
        ${labels.map((lb, i) => `<text x="${lb.x}" y="${lb.y}" text-anchor="${lb.anchor}" font-family="var(--font-mono)" font-size="11" font-weight="800" fill="${i === 2 ? 'var(--red)' : 'var(--blue)'}">${lb.k} ${lb.txt}</text>`).join('')}
      </svg>
    `;
  }

  function renderReportSilkAssets(skipRingSweep = false) {
    if (!state.lastReport || $('results-view')?.classList.contains('hidden')) return;
    const band = Number(state.lastReport.overall_band || 0);
    const ringCanvas = $('report-band-ring');
    if (ringCanvas && window.IeltsSilk?.animateBandRing) {
      ringCanvas.style.width = '188px';
      ringCanvas.style.height = '188px';
      ringCanvas.style.aspectRatio = '1 / 1';
      if (lastRingCtrl && typeof lastRingCtrl.cancel === 'function') lastRingCtrl.cancel();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const ctrl = window.IeltsSilk.animateBandRing(ringCanvas, band, {
        tone: pillTone(),
        label: 'OVERALL BAND',
        duration: 800,
        scale: (188 / 360) * dpr,
      });
      lastRingCtrl = ctrl;
      if (skipRingSweep && ctrl && typeof ctrl.finish === 'function') ctrl.finish();
    }
  }

  // Lightweight 14-spark burst on streak check-in (pure CSS transform!)
  function confettiBurst(el) {
    if (!el || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const colors = ['#0656EC', '#E61C2E', '#FFFFFF', '#2E85FF', '#FF4D62'];
    for (let i = 0; i < 14; i++) {
      const sp = document.createElement('span');
      sp.className = 'confetti-spark';
      const ang = (i / 14) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
      const dist = 38 + Math.random() * 52;
      sp.style.left = `${cx}px`;
      sp.style.top = `${cy}px`;
      sp.style.background = colors[i % colors.length];
      sp.style.setProperty('--dx', `${Math.round(Math.cos(ang) * dist)}px`);
      sp.style.setProperty('--dy', `${Math.round(Math.sin(ang) * dist - 14)}px`);
      sp.style.setProperty('--rot', `${Math.round((Math.random() - 0.5) * 260)}deg`);
      document.body.appendChild(sp);
      setTimeout(() => sp.remove(), 700);
    }
  }

  // Daily Quick-Fire Warm-up Pool (from real 50 topics!)
  function getWarmupPool() {
    const items = [];
    state.topics.forEach((t) => {
      if (t.part1?.questions?.[0]) items.push({ part: 'PART 1', title: t.part1.topic || t.category, q: t.part1.questions[0], topic: t });
      if (t.part3?.questions?.[0]) items.push({ part: 'PART 3', title: t.part3.topic || t.category, q: t.part3.questions[0], topic: t });
    });
    return items.length ? items : [{ part: 'PART 1', title: 'Daily Routine', q: 'What mobile apps do you rely on most during a typical weekday?', topic: state.topics[0] }];
  }

  function renderWarmup(spin = false) {
    const pool = getWarmupPool();
    if (spin) warmupIdx = Math.floor(Math.random() * pool.length);
    const item = pool[warmupIdx % pool.length];
    if ($('warmup-meta')) $('warmup-meta').textContent = `${item.part} · ${item.title}`;
    if ($('warmup-question')) $('warmup-question').textContent = item.q;
    const hb = $('warmup-hints-box');
    if (hb) {
      hb.classList.add('hidden');
      const b1 = item.topic?.part2?.bullets?.[0] || 'nêu quan điểm rõ ràng ngay câu đầu tiên';
      const b2 = item.topic?.part2?.bullets?.[1] || 'đưa 1 ví dụ cá nhân cụ thể ở thì quá khứ hoặc hiện tại';
      const b3 = item.topic?.category || 'IELTS Speaking';
      hb.innerHTML = `
        <div class="warmup-hint-item"><strong style="color:#0656EC;">1. Point (Mở ý):</strong> Trả lời thẳng câu hỏi + dùng <em>"Actually, I'd say..."</em> xoay quanh <strong>${esc(b1)}</strong>.</div>
        <div class="warmup-hint-item"><strong style="color:var(--red);">2. Example (Dẫn chứng):</strong> Cụ thể hóa bằng 1 trải nghiệm thực tế: <strong>${esc(b2)}</strong>.</div>
        <div class="warmup-hint-item"><strong style="color:var(--ink);">3. Upgrade (Từ vựng):</strong> Lồng 2 collocation chủ đề <strong>${esc(b3)}</strong> và kéo nhẹ ngữ điệu cuối câu.</div>
      `;
    }
  }

  // ---------- Theme & Views ----------
  function renderStreakSealCanvas() {
    const c = $('streak-seal-canvas');
    if (!c || !window.KawaiiStickers?.renderStreakSeal) return;
    const set = new Set(state.tracker.studiedDates || []);
    window.KawaiiStickers.renderStreakSeal(c, {
      count: computeStreak(),
      doneToday: set.has(dateKey(new Date())),
      theme: state.theme,
      cssSize: 184,
      label: 'ngày liên tiếp'
    });
  }

  function applyTheme(t) {
    state.theme = t === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', state.theme);
    try { localStorage.setItem(KEYS.theme, state.theme); } catch {}
    document.querySelectorAll('[data-theme-icon="sun"]').forEach((e) => e.classList.toggle('hidden', state.theme !== 'dark'));
    document.querySelectorAll('[data-theme-icon="moon"]').forEach((e) => e.classList.toggle('hidden', state.theme === 'dark'));
    renderTargetBadge();
    renderReportSilkAssets(true);
    hydrateStickers(document);
    renderStreakSealCanvas();
    window.HeroLofiBg?.setTheme?.(state.theme);
    window.HeroCharacter?.setTheme?.(state.theme);
  }

  function showAlert(msg) {
    $('app-alert-text').textContent = msg;
    $('app-alert').classList.remove('hidden');
  }
  function hideAlert() { $('app-alert').classList.add('hidden'); }

  function showView(view) {
    // §4.10 Single cleanup path whenever leaving the exam room!
    if (view !== 'exam' && state.examActive) {
      state.examActive = false;
      state.qToken = (state.qToken || 0) + 1;
      clearTimers();
      window.speechSynthesis?.cancel();
      if (state.isRecording) {
        stopRecWait().then(() => releaseMic());
      } else {
        releaseMic();
      }
      document.body.classList.remove('is-real-exam');
    }
    if (view === 'exam') {
      state.examActive = true;
      document.body.classList.toggle('is-real-exam', state.timerMode === 'real');
    }
    ['dashboard-view', 'exam-view', 'results-view'].forEach((id) => {
      const el = $(id);
      const active = id === `${view}-view`;
      el.classList.toggle('hidden', !active);
      if (active) {
        el.classList.remove('view-panel-enter');
        void el.offsetWidth;
        el.classList.add('view-panel-enter');
      }
    });
    document.querySelectorAll('[data-nav="dashboard"]').forEach((b) => b.classList.toggle('is-active', view === 'dashboard'));
    window.HeroLofiBg?.setActive?.(view === 'dashboard');
    window.HeroCharacter?.setActive?.(view === 'dashboard');
    if (view !== 'dashboard') window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ---------- Dynamic Huy Hiệu Lượn Sóng Band (matches user's Band 8.0 sticker!) ----------
  const BAND_SCALLOP_18 = 'M 60.0 6.0 C 64.6 5.2, 64.2 14.5, 68.1 14.2 C 71.6 15.8, 74.5 6.9, 78.5 9.3 C 83.0 10.1, 79.5 18.7, 83.2 19.7 C 86.1 22.5, 91.7 15.1, 94.7 18.6 C 98.7 20.9, 92.4 27.8, 95.6 30.1 C 97.3 33.6, 105.2 28.6, 106.8 33.0 C 109.7 36.5, 101.5 40.9, 103.7 44.1 C 104.1 48.0, 113.2 46.0, 113.2 50.6 C 114.8 55.0, 105.5 56.2, 106.5 60.0 C 105.5 63.8, 114.8 65.0, 113.2 69.4 C 113.2 74.0, 104.1 72.0, 103.7 75.9 C 101.5 79.1, 109.7 83.5, 106.8 87.0 C 105.2 91.4, 97.3 86.4, 95.6 89.9 C 92.4 92.2, 98.7 99.1, 94.7 101.4 C 91.7 104.9, 86.1 97.5, 83.2 100.3 C 79.5 101.3, 83.0 109.9, 78.5 110.7 C 74.5 113.1, 71.6 104.2, 68.1 105.8 C 64.2 105.5, 64.6 114.8, 60.0 114.0 C 55.4 114.8, 55.8 105.5, 51.9 105.8 C 48.4 104.2, 45.5 113.1, 41.5 110.7 C 37.0 109.9, 40.5 101.3, 36.7 100.3 C 33.9 97.5, 28.3 104.9, 25.3 101.4 C 21.3 99.1, 27.6 92.2, 24.4 89.9 C 22.7 86.4, 14.8 91.4, 13.2 87.0 C 10.3 83.5, 18.5 79.1, 16.3 75.9 C 15.9 72.0, 6.8 74.0, 6.8 69.4 C 5.2 65.0, 14.5 63.8, 13.5 60.0 C 14.5 56.2, 5.2 55.0, 6.8 50.6 C 6.8 46.0, 15.9 48.0, 16.3 44.1 C 18.5 40.9, 10.3 36.5, 13.2 33.0 C 14.8 28.6, 22.7 33.6, 24.4 30.1 C 27.6 27.8, 21.3 20.9, 25.3 18.6 C 28.3 15.1, 33.9 22.5, 36.7 19.7 C 40.5 18.7, 37.0 10.1, 41.5 9.3 C 45.5 6.9, 48.4 15.8, 51.9 14.2 C 55.8 14.5, 55.4 5.2, 60.0 6.0 Z';
  function renderBandScallopBadge(bandStr, subLabel, sizePx) {
    const label = esc(subLabel || 'OVERALL');
    const txt = esc(bandStr || '--');
    return `<svg viewBox="0 0 120 120" width="${sizePx}" height="${sizePx}" style="display:block;filter:drop-shadow(0 3px 6px rgba(10,25,78,0.20));" aria-hidden="true">
      <path d="${BAND_SCALLOP_18}" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${BAND_SCALLOP_18}" fill="#E61C2E" stroke="#0A194E" stroke-width="2.4" stroke-linejoin="round"/>
      <circle cx="60" cy="60" r="39" fill="#FFFFFF" stroke="#0A194E" stroke-width="2"/>
      <circle cx="60" cy="60" r="33.5" fill="none" stroke="#0B5CFF" stroke-width="1.6" stroke-dasharray="3 2.5"/>
      <path d="M60 30.5l1.6 4.2 4.2 1.6-4.2 1.6-1.6 4.2-1.6-4.2-4.2-1.6 4.2-1.6Z" fill="#E61C2E"/>
      <text x="60" y="65" text-anchor="middle" font-family="IBM Plex Mono, Be Vietnam Pro, monospace" font-size="${txt.length > 3 ? '21' : '27'}" font-weight="800" fill="#0A194E" letter-spacing="-0.8">${txt}</text>
      <rect x="36" y="72.5" width="48" height="14" rx="7" fill="#0B5CFF"/>
      <text x="60" y="82.4" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-size="7.4" font-weight="800" fill="#FFFFFF" letter-spacing="0.4">${label}</text>
    </svg>`;
  }

  const VIP_MOOD_ICONS = {
    normal: '<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z"/></svg>',
    happy: '<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d="M3 18L4.8 7.5L9.5 11.8L12 5.5L14.5 11.8L19.2 7.5L21 18H3ZM4 20H20V21.5H4V20Z"/></svg>',
    angry: '<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d="M13 2L4 13.5H11L10 22L20 10.5H13L13 2Z"/></svg>',
    sad: '<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.5C12 2.5 5.5 10.2 5.5 14.8C5.5 18.4 8.4 21.5 12 21.5C15.6 21.5 18.5 18.4 18.5 14.8C18.5 10.2 12 2.5 12 2.5Z"/></svg>'
  };
  function syncVipMood(mood) {
    const m = (mood === 'happy' || mood === 'angry' || mood === 'sad') ? mood : 'normal';
    document.body.setAttribute('data-mood', m);
    const emb = $('vipBrandEmblem');
    if (emb) emb.innerHTML = VIP_MOOD_ICONS[m];
  }
  function roundIeltsHalf(v) { return Math.round(Math.max(0, Math.min(9, Number(v) || 0)) * 2) / 2; }
  function syncVipOverall() {
    const list = loadHistory();
    const target = Number(state.tracker.targetBand || 6.5);
    let fc = 0, lr = 0, gra = 0, pr = 0, nCrit = 0;
    list.forEach((it) => {
      // §5.10 Skip Groq text-only entries (overall_band === null) from average!
      if (it.overall_band === null || it.overall_band === undefined) return;
      const cb = it.criteria_breakdown || [];
      if (!cb.length) return;
      const getScore = (codes) => {
        const found = cb.find((c) => codes.some((k) => String(c.code || c.name || '').toUpperCase().startsWith(k)));
        return found && found.band_score !== null && found.band_score !== undefined ? Number(found.band_score) : 0;
      };
      const f = getScore(['FC', 'FLUENCY']), l = getScore(['LR', 'LEXICAL']), g = getScore(['GRA', 'GRAMM']), p = getScore(['P', 'PRON']);
      if (f && l && g && p) { fc += f; lr += l; gra += g; pr += p; nCrit += 1; }
    });
    const hasTests = list.length > 0 && nCrit > 0;
    const avgFC = hasTests ? roundIeltsHalf(fc / nCrit) : 0;
    const avgLR = hasTests ? roundIeltsHalf(lr / nCrit) : 0;
    const avgGRA = hasTests ? roundIeltsHalf(gra / nCrit) : 0;
    const avgPR = hasTests ? roundIeltsHalf(pr / nCrit) : 0;
    const raw = hasTests ? (avgFC + avgLR + avgGRA + avgPR) / 4 : 0;
    const band = hasTests ? roundIeltsHalf(raw) : 0;
    const displayBand = hasTests ? band.toFixed(1) : target.toFixed(1);
    const badgeSub = hasTests ? 'OVERALL' : 'MỤC TIÊU';
    const smMount = $('vipOverallBadgeMount');
    const lgMount = $('popOverallBadgeMount');
    if (smMount) smMount.innerHTML = renderBandScallopBadge(displayBand, hasTests ? 'BAND' : 'GOAL', 38);
    if (lgMount) lgMount.innerHTML = renderBandScallopBadge(displayBand, badgeSub, 68);
    const scEl = $('vipOverallScore');
    if (scEl) {
      scEl.textContent = hasTests ? band.toFixed(1) : '--';
      scEl.classList.toggle('is-elite', hasTests && band >= 8);
      scEl.classList.toggle('is-low', hasTests && band < 6);
    }
    const sub = $('vipOverallSub');
    if (sub) sub.textContent = hasTests ? (band >= target ? `Reached ${target.toFixed(1)}!` : `Target ${target.toFixed(1)}`) : `Target ${target.toFixed(1)}`;
    const rawEl = $('popRawAvg');
    if (rawEl) rawEl.textContent = hasTests ? `Raw average: ${raw.toFixed(2)} / 9.0` : 'No graded tests yet';
    const dlt = $('popTargetDelta');
    if (dlt) dlt.textContent = hasTests ? (band >= target ? `Goal ${target.toFixed(1)} reached!` : `+${(target - band).toFixed(1)} to reach ${target.toFixed(1)}`) : `Goal: Band ${target.toFixed(1)}`;
    const sEl = $('popSessionsTxt');
    if (sEl) sEl.textContent = `${list.length} test${list.length === 1 ? '' : 's'}`;
    [['FC', avgFC], ['LR', avgLR], ['GRA', avgGRA], ['PR', avgPR]].forEach(([code, val]) => {
      const vEl = $('val' + code); if (vEl) vEl.textContent = hasTests ? val.toFixed(1) : '--';
      const bEl = $('bar' + code);
      if (bEl) {
        bEl.style.width = hasTests ? `${Math.max(6, Math.min(100, (val / 9) * 100)).toFixed(1)}%` : '0%';
        bEl.style.background = (val < 6 && hasTests) ? 'linear-gradient(90deg,#be123c,#e11d48)' : 'linear-gradient(90deg,#0B5CFF,#3B82F6)';
      }
    });
    const hList = $('popHistoryList');
    if (hList) {
      hList.innerHTML = list.length
        ? list.slice(0, 3).map((it) => {
            const hasB = it.overall_band !== null && it.overall_band !== undefined && Number.isFinite(Number(it.overall_band));
            return `<div class="ov-hist-item"><span>${esc(it.topicTitle || 'Speaking Practice')}</span><b>${hasB ? Number(it.overall_band).toFixed(1) : '—'}</b></div>`;
          }).join('')
        : `<div class="ov-hist-item"><span>Complete a Speaking test to track your band</span><b>--</b></div>`;
    }
  }

  // ---------- 3-Card Bento Study Tracker (Strictly Blue · Red · White + Custom SVGs!) ----------
  function computeStreak() {
    const set = new Set(state.tracker.studiedDates || []);
    let s = 0;
    const c = new Date();
    for (let i = 0; i < 365; i++) {
      if (set.has(dateKey(c))) { s += 1; c.setDate(c.getDate() - 1); } else break;
    }
    return s;
  }

  function markToday() {
    const k = dateKey(new Date());
    const set = new Set(state.tracker.studiedDates || []);
    if (!set.has(k)) {
      set.add(k);
      state.tracker.studiedDates = Array.from(set);
      saveJson(KEYS.tracker, state.tracker);
      renderBentoTracker();
      const seal = $('streak-seal');
      if (seal) confettiBurst(seal);
    }
  }

  // Real-time 4-period Greeting Pill (Morning / Afternoon / Evening / Late Night)
  function getGreetingPeriod() {
    const h = new Date().getHours();
    if (h >= 5 && h < 12) {
      return {
        key: 'morning',
        text: 'Chào buổi sáng, Long',
        icon: `<svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="13" r="4" fill="currentColor" stroke="none"/><path d="M12 4v2.5M4.9 10l1.8 1.5M19.1 10l-1.8 1.5M3 17h18M7 20h10"/></svg>`
      };
    }
    if (h >= 12 && h < 18) {
      return {
        key: 'afternoon',
        text: 'Chào buổi chiều, Long',
        icon: `<svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2" fill="currentColor" stroke="none"/><path d="M12 2.8v2.6M12 18.6v2.6M2.8 12h2.6M18.6 12h2.6M5.5 5.5l1.9 1.9M16.6 16.6l1.9 1.9M18.5 5.5l-1.9 1.9M7.4 16.6l-1.9 1.9"/></svg>`
      };
    }
    if (h >= 18 && h < 22) {
      return {
        key: 'evening',
        text: 'Chào buổi tối, Long',
        icon: `<svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" aria-hidden="true"><path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5Z" fill="currentColor"/><path d="M16 4l.6 1.6L18.2 6l-1.6.6L16 8.2l-.6-1.6L13.8 6l1.6-.4Z" fill="currentColor"/><circle cx="19.5" cy="9" r="1" fill="currentColor"/></svg>`
      };
    }
    return {
      key: 'night',
      text: 'Học khuya nhẹ nhé, Long',
      icon: `<svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" aria-hidden="true"><path d="M17.5 14A6.5 6.5 0 0 1 10 6.5a6.5 6.5 0 1 0 7.5 7.5Z" fill="currentColor"/><path d="M15.5 5.2h3.1l-3.1 3.3h3.1" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`
    };
  }
  let lastGreetingKey = '';
  let lastStreakDateKey = dateKey(new Date());
  let greetingTimerId = null;
  function refreshGreeting() {
    const todayNow = dateKey(new Date());
    if (todayNow !== lastStreakDateKey) {
      lastStreakDateKey = todayNow;
      renderBentoTracker();
      return;
    }
    const g = getGreetingPeriod();
    if (g.key === lastGreetingKey) return;
    lastGreetingKey = g.key;
    const iconEl = $('manifest-greeting-icon');
    const textEl = $('manifest-greeting-text');
    if (iconEl) iconEl.innerHTML = g.icon;
    if (textEl) textEl.textContent = g.text;
  }

  // UNLIT TODAY (!doneToday): Cute SAD teary blue-slate flame mascot waiting to be lit!
  const SVG_FLAME_SAD = `<svg viewBox="0 0 44 46" class="svg-flame-emblem svg-flame-sad" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="sgSadBody" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#94A3B8"/><stop offset="55%" stop-color="#64748B"/><stop offset="100%" stop-color="#475569"/></linearGradient>
      <linearGradient id="sgSadCore" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#F1F5F9"/><stop offset="100%" stop-color="#CBD5E1"/></linearGradient>
    </defs>
    <!-- Drooping unlit ember body -->
    <path d="M23 5C19.5 11.5 12.2 16 10.5 23.5C8.9 30.8 12.8 40.5 22 41.5C31.2 40.5 34.8 30.8 32.8 23.5C31.5 18.8 29.2 16 27.6 13.4C26.4 15.6 25.4 16.5 24.4 17C25.2 12.6 24.6 8.2 23 5Z" fill="url(#sgSadBody)" stroke="#0A194E" stroke-width="2" stroke-linejoin="round"/>
    <path d="M22 21C20.2 23.8 17 26.8 16.6 31C16.2 35.2 18.6 38.2 22 38.5C25.4 38.2 27.8 35.2 27.4 31C27 26.8 23.8 23.8 22 21Z" fill="url(#sgSadCore)"/>
    <!-- Sad slanting eyebrows -->
    <path d="M16.2 27.2l3.2-1.4M27.8 27.2l-3.2-1.4" stroke="#0A194E" stroke-width="1.5" stroke-linecap="round"/>
    <!-- Watery teary eyes -->
    <circle cx="18.2" cy="30.2" r="1.6" fill="#0A194E"/>
    <circle cx="25.8" cy="30.2" r="1.6" fill="#0A194E"/>
    <circle cx="17.7" cy="29.6" r="0.6" fill="#FFFFFF"/>
    <circle cx="25.3" cy="29.6" r="0.6" fill="#FFFFFF"/>
    <!-- Falling teardrop -->
    <path d="M27.5 32.8c1.1 1.6 1.5 2.5 1.5 3.1a1.5 1.5 0 1 1-3 0c0-.6.4-1.5 1.5-3.1Z" fill="#38BDF8" stroke="#0A194E" stroke-width="0.9"/>
    <!-- Tiny pouty frown -->
    <path d="M19.8 35c1.3-1.2 3.1-1.2 4.4 0" stroke="#0A194E" stroke-width="1.5" stroke-linecap="round"/>
    <!-- Tiny sigh puff -->
    <circle cx="35.5" cy="14" r="2.2" fill="#CBD5E1" stroke="#475569" stroke-width="1"/>
    <circle cx="39" cy="11" r="1.5" fill="#E2E8F0" stroke="#475569" stroke-width="0.9"/>
  </svg>`;

  // LIT TODAY (doneToday — sau khi học xong 1 bài Speaking!): Roaring BLAZING HAPPY flame!
  const SVG_STREAK_FLAME_PRO = `<svg viewBox="0 0 44 46" class="svg-flame-emblem svg-flame-dance" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="sgFlameOuter" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FF9F1C"/><stop offset="38%" stop-color="#FF3B5C"/><stop offset="100%" stop-color="#B00D2E"/></linearGradient>
      <linearGradient id="sgFlameMid" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FFE66D"/><stop offset="100%" stop-color="#FF6B35"/></linearGradient>
      <linearGradient id="sgFlameCore" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FFFFFF"/><stop offset="100%" stop-color="#FFF3B0"/></linearGradient>
    </defs>
    <!-- Soft outer glow aura -->
    <circle cx="22" cy="27" r="18" fill="rgba(255, 190, 40, 0.24)"/>
    <!-- Roaring outer flame -->
    <path d="M22 2.5C19.2 9.5 11.4 13.5 9.2 21.8C7 30.2 11.5 41.2 22 42.6C32.5 41.2 37 30.2 34.8 21.8C33.2 16 29.8 12.6 28 9.2C26.2 12 24.8 13.6 23.6 14.4C24.8 10 24.4 5.8 22 2.5Z" fill="url(#sgFlameOuter)" stroke="#0A194E" stroke-width="2" stroke-linejoin="round"/>
    <!-- Mid golden blaze -->
    <path d="M22 14.5C19.4 19.2 14.2 22.8 13.6 29.2C13 35.6 16.8 39.8 22 40.2C27.2 39.8 31 35.6 30.4 29.2C29.8 22.8 24.6 19.2 22 14.5Z" fill="url(#sgFlameMid)"/>
    <!-- Luminous white core -->
    <path d="M22 21.5C20.2 24.8 17.4 27.6 17.2 31.8C17 36 19.2 38.6 22 38.8C24.8 38.6 27 36 26.8 31.8C26.6 27.6 23.8 24.8 22 21.5Z" fill="url(#sgFlameCore)"/>
    <!-- Joyful arched ^ ^ eyes -->
    <path d="M17 30.6c.8-1.5 2.4-1.5 3.2 0M23.8 30.6c.8-1.5 2.4-1.5 3.2 0" stroke="#0A194E" stroke-width="1.7" stroke-linecap="round"/>
    <!-- Rosy cheeks -->
    <circle cx="15.8" cy="32.8" r="1.5" fill="#FF6B8A" opacity="0.65"/>
    <circle cx="28.2" cy="32.8" r="1.5" fill="#FF6B8A" opacity="0.65"/>
    <!-- Happy beaming smile -->
    <path d="M19.2 33.4c1.5 2 4.1 2 5.6 0" stroke="#0A194E" stroke-width="1.6" stroke-linecap="round"/>
    <!-- Celebration sparks -->
    <path d="M8 10l1 2.6 2.6 1-2.6 1-1 2.6-1-2.6-2.6-1 2.6-1Z" fill="#FFD166"/>
    <path d="M36 8l.9 2.2 2.2.9-2.2.9-.9 2.2-.9-2.2-2.2-.9 2.2-.9Z" fill="#0B5CFF"/>
    <circle cx="38.5" cy="18" r="1.8" fill="#FF9F1C"/>
  </svg>`;

  const SMOOTH_SCALLOP_16 = 'M 80.0 6.5 C 86.7 5.6, 86.6 18.7, 92.2 18.7 C 97.4 20.8, 102.3 8.7, 108.1 12.1 C 114.6 13.8, 109.6 25.8, 114.7 28.0 C 118.7 32.0, 127.9 22.7, 132.0 28.0 C 137.3 32.1, 128.0 41.3, 132.0 45.3 C 134.2 50.4, 146.2 45.4, 147.9 51.9 C 151.3 57.7, 139.2 62.6, 141.3 67.8 C 141.3 73.4, 154.4 73.3, 153.5 80.0 C 154.4 86.7, 141.3 86.6, 141.3 92.2 C 139.2 97.4, 151.3 102.3, 147.9 108.1 C 146.2 114.6, 134.2 109.6, 132.0 114.7 C 128.0 118.7, 137.3 127.9, 132.0 132.0 C 127.9 137.3, 118.7 128.0, 114.7 132.0 C 109.6 134.2, 114.6 146.2, 108.1 147.9 C 102.3 151.3, 97.4 139.2, 92.2 141.3 C 86.6 141.3, 86.7 154.4, 80.0 153.5 C 73.3 154.4, 73.4 141.3, 67.8 141.3 C 62.6 139.2, 57.7 151.3, 51.9 147.9 C 45.4 146.2, 50.4 134.2, 45.3 132.0 C 41.3 128.0, 32.1 137.3, 28.0 132.0 C 22.7 127.9, 32.0 118.7, 28.0 114.7 C 25.8 109.6, 13.8 114.6, 12.1 108.1 C 8.7 102.3, 20.8 97.4, 18.7 92.2 C 18.7 86.6, 5.6 86.7, 6.5 80.0 C 5.6 73.3, 18.7 73.4, 18.7 67.8 C 20.8 62.6, 8.7 57.7, 12.1 51.9 C 13.8 45.4, 25.8 50.4, 28.0 45.3 C 32.0 41.3, 22.7 32.1, 28.0 28.0 C 32.1 22.7, 41.3 32.0, 45.3 28.0 C 50.4 25.8, 45.4 13.8, 51.9 12.1 C 57.7 8.7, 62.6 20.8, 67.8 18.7 C 73.4 18.7, 73.3 5.6, 80.0 6.5 Z';

  function computeBestStreak() {
    const dates = Array.from(new Set(state.tracker.studiedDates || [])).sort();
    if (!dates.length) return 0;
    let best = 1, cur = 1;
    for (let i = 1; i < dates.length; i++) {
      const prev = new Date(dates[i - 1] + 'T00:00:00');
      const next = new Date(dates[i] + 'T00:00:00');
      const diff = Math.round((next - prev) / 86400000);
      if (diff === 1) { cur += 1; best = Math.max(best, cur); }
      else if (diff > 1) { cur = 1; }
    }
    return best;
  }

  function renderBentoTracker() {
    const mount = $('bento-tracker-mount');
    if (!mount) return;
    const now = new Date();
    const todayK = dateKey(now);
    const set = new Set(state.tracker.studiedDates || []);
    const doneToday = set.has(todayK);
    const streak = computeStreak();
    const bestStreak = Math.max(streak, computeBestStreak());
    const totalDaysCount = set.size;
    const targetBand = Number(state.tracker.targetBand || 6.5).toFixed(1);
    const locked = Boolean(state.tracker.locked);

    const rolling = [];
    for (let off = 6; off >= 0; off--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - off);
      rolling.push({ label: VN_DAYS[d.getDay()], done: set.has(dateKey(d)), isToday: off === 0 });
    }

    const y = now.getFullYear(), m = now.getMonth();
    const startOff = new Date(y, m, 1).getDay() === 0 ? 6 : new Date(y, m, 1).getDay() - 1;
    const totalDays = new Date(y, m + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < startOff; i++) cells.push('<div></div>');
    for (let day = 1; day <= totalDays; day++) {
      const k = dateKey(new Date(y, m, day));
      const isT = day === now.getDate();
      const up = day > now.getDate();
      const done = set.has(k);
      if (isT) {
        cells.push(`
          <div class="cal-day is-today" aria-label="Hôm nay ${day}/${m + 1}">
            <svg viewBox="0 0 38 38" class="w-[34px] h-[34px] absolute inset-0 m-auto ${done ? '' : 'svg-today-glow'}" aria-hidden="true">
              <path d="M 19.00 1.50 L 22.75 4.99 L 27.75 3.84 L 29.25 8.75 L 34.16 10.25 L 33.01 15.25 L 36.50 19.00 L 33.01 22.75 L 34.16 27.75 L 29.25 29.25 L 27.75 34.16 L 22.75 33.01 L 19.00 36.50 L 15.25 33.01 L 10.25 34.16 L 8.75 29.25 L 3.84 27.75 L 4.99 22.75 L 1.50 19.00 L 4.99 15.25 L 3.84 10.25 L 8.75 8.75 L 10.25 3.84 L 15.25 4.99 Z" fill="${done ? '#0656EC' : '#EF233C'}" stroke="#FFFFFF" stroke-width="1.4" stroke-linejoin="round"/>
            </svg>
            <span class="relative z-10">${day}</span>
          </div>
        `);
      } else {
        cells.push(`<div class="cal-day ${up ? 'is-upcoming' : ''} ${done ? 'is-done' : ''}">${day}</div>`);
      }
    }

    const enterCls = state.bentoMounted ? '' : 'motion-enter ';
    state.bentoMounted = true;

    const greeting = getGreetingPeriod();
    lastGreetingKey = greeting.key;
    mount.innerHTML = `
      <!-- Card 1: Manifest band điểm (Luminous White Ceramic · Blue & Red Accents) -->
      <div class="bento-card bento-manifest ${enterCls ? enterCls + 'motion-bento-1' : ''}">
        <div class="manifest-accent-bar" aria-hidden="true"></div>
        <div class="absolute -top-12 -right-8 w-52 h-52 rounded-full pointer-events-none" style="background:rgba(11,92,255,0.08);"></div>
        <div class="absolute -bottom-16 left-[34%] w-36 h-36 rounded-full pointer-events-none" style="background:rgba(239,35,60,0.07);"></div>
        <span class="absolute top-6 left-[36%] w-2 h-2 rounded-full pointer-events-none" style="background:#0B5CFF; opacity:0.55;"></span>
        <span class="absolute top-7 right-11 w-3 h-3 rounded-full border-2 pointer-events-none" style="border-color:#EF233C; opacity:0.55;"></span>
        <span class="absolute top-6 right-16 w-1.5 h-1.5 rounded-full pointer-events-none" style="background:#EF233C; opacity:0.75;"></span>
        <canvas data-sticker="corner-ornament" data-size="106" class="sticker-abs hidden sm:block top-2 right-3" aria-hidden="true"></canvas>

        <div class="space-y-3 max-w-sm relative z-10">
          <div class="manifest-greeting-pill">
            <div class="manifest-greeting-inner">
              <span id="manifest-greeting-icon" class="manifest-sun-disc">${greeting.icon}</span>
              <span id="manifest-greeting-text">${esc(greeting.text)}</span>
              <span class="manifest-greeting-dot" aria-hidden="true"></span>
            </div>
          </div>
          <h2 class="manifest-heading">Manifest<br/>band điểm</h2>
          <div class="flex items-baseline gap-1" style="color:#0B1F4D;">
            <span id="manifest-big-score" class="text-5xl sm:text-6xl font-extrabold leading-none tracking-tight">${targetBand}</span>
            <span class="text-2xl font-bold" style="color:#0B5CFF;">/9</span>
          </div>
          <p class="text-xs sm:text-sm font-semibold leading-snug" style="color:#334E7A;">
            Đặt mục tiêu band điểm và luyện Speaking mỗi ngày
          </p>
        </div>

        <div class="manifest-drum-col">
          <div class="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-wider" style="color:#0B1F4D;">
            <span>CHỌN BAND ⇅</span>
            <button type="button" id="btn-drum-lock" class="drum-lock-btn ${locked ? '' : 'is-unlocked'}" aria-label="Lock or unlock target band">${locked ? SVG_LOCK : SVG_UNLOCK}</button>
          </div>
          <div class="relative w-full">
            <div class="manifest-drum-lens">
              <span style="color:#0B5CFF; opacity:0.72;">${locked ? SVG_LOCK : ''}</span>
            </div>
            <div id="band-drum-scroll" class="drum-viewport ${locked ? 'is-locked' : ''}">
              <div class="drum-spacer"></div>
              ${BANDS.map((b) => `<div class="drum-item ${b.toFixed(1) === targetBand ? 'is-selected' : ''}" data-band="${b.toFixed(1)}">${b.toFixed(1)}</div>`).join('')}
              <div class="drum-spacer"></div>
            </div>
          </div>
        </div>
      </div>

      <!-- Card 2: Chuỗi ngày học (Light: Royal Blue · Dark: Crimson Red — Exact Wave Match!) -->
      <div class="bento-card bento-streak ${enterCls ? enterCls + 'motion-bento-2' : ''}">
        <div class="flex items-start justify-between gap-2">
          <div class="space-y-1.5">
            <h3 class="text-2xl font-extrabold tracking-tight text-white">Chuỗi ngày học</h3>
            <span class="streak-sub-pill">
              ${doneToday ? 'Đang cháy rực! Giữ vững phong độ hôm nay!' : 'Học 1 bài Speaking để thắp lửa nhé!'}
            </span>
          </div>
          <canvas data-sticker="dreamy-cloud-rainbow" data-size="82" class="sticker-inline shrink-0" aria-hidden="true"></canvas>
        </div>

        <div class="streak-orbit-stage">
          <div class="w-44 h-44 rounded-full bg-white/15 absolute"></div>
          <svg viewBox="0 0 264 204" class="absolute inset-0 w-full h-full" aria-hidden="true">
            <g class="svg-orbit-slow" style="transform-origin:132px 102px;">
              <circle cx="132" cy="102" r="88" fill="none" stroke="rgba(255,255,255,0.48)" stroke-width="1.4" stroke-dasharray="4 4"/>
            </g>
            <g class="svg-orbit-rev" style="transform-origin:132px 102px;">
              <circle cx="132" cy="102" r="100" fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="1.2" stroke-dasharray="3 5"/>
            </g>
            <!-- Cute mini planet 1: Coral-red ringed planet top-left -->
            <g class="svg-planet-float">
              <ellipse cx="34" cy="40" rx="19" ry="5.5" fill="none" stroke="#FFFFFF" stroke-width="2.2" transform="rotate(-18 34 40)"/>
              <circle cx="34" cy="40" r="11" fill="#FF6B7F" stroke="#0B1F4D" stroke-width="1.6"/>
              <path d="M17 45c8 2 22 0 33-7" fill="none" stroke="#FFFFFF" stroke-width="1.9" stroke-linecap="round"/>
              <circle cx="31" cy="39" r="1.1" fill="#0B1F4D"/><circle cx="37" cy="39" r="1.1" fill="#0B1F4D"/>
            </g>
            <!-- Cute mini planet 2: Soft ice-blue planet top-right -->
            <g class="svg-planet-float-b">
              <circle cx="228" cy="38" r="11.5" fill="#DCEBFF" stroke="#0B1F4D" stroke-width="1.6"/>
              <circle cx="224" cy="34" r="2.4" fill="#FFFFFF" opacity="0.9"/>
            </g>
            <!-- Tiny white star dots -->
            <circle cx="10" cy="104" r="3" fill="#FFFFFF" opacity="0.88"/>
            <circle cx="252" cy="102" r="2.6" fill="#FFFFFF" opacity="0.72"/>
            <!-- Cute mini planet 3: Sky-blue planet with crimson headphones bottom-left -->
            <g class="svg-planet-float-b">
              <circle cx="34" cy="162" r="12.5" fill="#93C5FD" stroke="#0B1F4D" stroke-width="1.6"/>
              <path d="M21.5 161a12.5 12.5 0 0 1 25 0" fill="none" stroke="#EF233C" stroke-width="3" stroke-linecap="round"/>
              <rect x="19" y="158" width="4.5" height="9" rx="2" fill="#EF233C" stroke="#0B1F4D" stroke-width="1.2"/>
              <rect x="44.5" y="158" width="4.5" height="9" rx="2" fill="#EF233C" stroke="#0B1F4D" stroke-width="1.2"/>
              <circle cx="30.5" cy="162" r="1.1" fill="#0B1F4D"/><circle cx="37.5" cy="162" r="1.1" fill="#0B1F4D"/>
              <path d="M32 165.4c1.2 1.2 2.8 1.2 4 0" stroke="#0B1F4D" stroke-width="1.2" stroke-linecap="round"/>
            </g>
            <!-- Cute mini planet 4: Crisp white planet with royal-blue round glasses bottom-right -->
            <g class="svg-planet-float">
              <circle cx="228" cy="160" r="13" fill="#FFFFFF" stroke="#0B1F4D" stroke-width="1.6"/>
              <circle cx="223" cy="159" r="3.4" fill="none" stroke="#0B5CFF" stroke-width="1.6"/>
              <circle cx="233" cy="159" r="3.4" fill="none" stroke="#0B5CFF" stroke-width="1.6"/>
              <path d="M226.4 159h3.2" stroke="#0B5CFF" stroke-width="1.4"/>
              <circle cx="223" cy="159" r="1" fill="#0B1F4D"/><circle cx="233" cy="159" r="1" fill="#0B1F4D"/>
              <path d="M225.5 165c1.6 1.5 3.4 1.5 5 0" stroke="#0B1F4D" stroke-width="1.2" stroke-linecap="round"/>
            </g>
          </svg>

          <div id="streak-seal" class="streak-seal ${doneToday ? 'is-lit' : 'is-unlit'}" title="Chuỗi tự thắp sáng khi bạn hoàn thành 1 bài Speaking">
            <canvas id="streak-seal-canvas" aria-label="${streak} ngày liên tiếp"></canvas>
          </div>
        </div>

        <div class="streak-stats-row">
          <div class="streak-stat-chip">
            <span class="streak-stat-lbl">Kỷ lục</span>
            <strong class="streak-stat-val font-mono">${bestStreak} ngày</strong>
          </div>
          <div class="streak-stat-chip">
            <span class="streak-stat-lbl">Tổng học</span>
            <strong class="streak-stat-val font-mono">${totalDaysCount} ngày</strong>
          </div>
        </div>

        <div class="streak-days-strip">
          ${rolling.map((d) => `
            <div class="s-day-col">
              <span class="s-day-dot ${d.isToday ? 'is-today' : ''} ${d.done ? 'is-done' : ''}">${d.done ? SVG_CHECK : ''}</span>
              <span>${d.label}</span>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- Card 3: Hoạt động học tập (Midnight Royal Navy) -->
      <div class="bento-card bento-calendar ${enterCls ? enterCls + 'motion-bento-3' : ''}">
        <canvas data-sticker="clock-buddy" data-size="64" class="sticker-abs top-3 right-3" style="transform: rotate(8deg);" aria-hidden="true"></canvas>
        <div class="pr-16">
          <h3 class="text-2xl font-extrabold tracking-tight text-white leading-tight">Hoạt động học tập</h3>
          <div class="text-sm font-semibold text-[#9EB3D9] mt-1">Tháng ${m + 1} · ${y}</div>
        </div>

        <div class="cal-status-pill ${doneToday ? 'is-done' : ''}">
          ${VN_DAY_FULL[now.getDay()]}, ${String(now.getDate()).padStart(2, '0')}/${String(m + 1).padStart(2, '0')} · Hôm nay · ${doneToday ? 'đã học' : 'chưa học'}
        </div>

        <div class="cal-grid">
          <div class="cal-weekday">T2</div><div class="cal-weekday">T3</div><div class="cal-weekday">T4</div>
          <div class="cal-weekday">T5</div><div class="cal-weekday">T6</div><div class="cal-weekday">T7</div><div class="cal-weekday">CN</div>
          ${cells.join('')}
        </div>
      </div>
    `;

    hydrateStickers(mount);
    renderStreakSealCanvas();
    const lockBtn = $('btn-drum-lock');
    if (lockBtn) lockBtn.addEventListener('click', () => { state.tracker.locked = !state.tracker.locked; saveJson(KEYS.tracker, state.tracker); renderBentoTracker(); });

    const drum = $('band-drum-scroll');
    if (drum) {
      const idx = Math.max(0, BANDS.findIndex((b) => b.toFixed(1) === targetBand));
      drum.scrollTop = idx * 48;
      if (!locked) {
        let t = null;
        drum.addEventListener('scroll', () => {
          clearTimeout(t);
          t = setTimeout(() => {
            const snap = Math.min(BANDS.length - 1, Math.max(0, Math.round(drum.scrollTop / 48)));
            state.tracker.targetBand = BANDS[snap];
            saveJson(KEYS.tracker, state.tracker);
            const big = $('manifest-big-score');
            if (big) big.textContent = BANDS[snap].toFixed(1);
            drum.querySelectorAll('.drum-item').forEach((it, i) => it.classList.toggle('is-selected', i === snap));
            renderTargetBadge();
          }, 80);
        });
        drum.querySelectorAll('.drum-item').forEach((it, i) => it.addEventListener('click', () => {
          drum.scrollTo({ top: i * 48, behavior: 'smooth' });
          state.tracker.targetBand = BANDS[i];
          saveJson(KEYS.tracker, state.tracker);
          const big = $('manifest-big-score');
          if (big) big.textContent = BANDS[i].toFixed(1);
          drum.querySelectorAll('.drum-item').forEach((el, j) => el.classList.toggle('is-selected', j === i));
          renderTargetBadge();
        }));
      }
    }
  }

  // ---------- 2-Track 50+50 Topic Library ----------
  function updateTrackSwitcherUI() {
    const forecastCount = Array.isArray(window.CURATED_TOPICS) ? window.CURATED_TOPICS.length : 0;
    const beginnerCount = Array.isArray(window.BEGINNER_TOPICS) ? window.BEGINNER_TOPICS.length : 0;
    const fEl = $('track-count-forecast');
    const bEl = $('track-count-beginner');
    if (fEl) fEl.textContent = String(forecastCount || 50);
    if (bEl) bEl.textContent = String(beginnerCount || 50);

    document.querySelectorAll('[data-topic-track]').forEach((btn) => {
      const isAct = btn.dataset.topicTrack === state.topicTrack;
      btn.classList.toggle('is-active', isAct);
      btn.setAttribute('aria-selected', String(isAct));
    });

    const isBeginner = state.topicTrack === 'beginner';
    const heading = $('topics-heading');
    if (heading) {
      const cnt = state.topics.length || 50;
      heading.textContent = isBeginner ? `${cnt} Beginner Topics` : `${cnt} Speaking Topics`;
    }
    const badge = $('topics-track-badge');
    if (badge) {
      badge.textContent = isBeginner ? 'BEGINNER 4.0–5.5' : `FORECAST ${state.topics.length || 50}`;
      badge.classList.toggle('is-beginner', isBeginner);
    }
  }

  function renderTopicsDoneBadge() {
    const doneEl = $('topics-done-badge');
    if (!doneEl) return;
    const doneSet = new Set(loadHistory().map((h) => h.topicTitle));
    const doneTotal = state.topics.filter((t) => doneSet.has(t.title)).length;
    doneEl.textContent = `${doneTotal} / ${state.topics.length} Done`;
  }

  function switchTopicTrack(track) {
    const next = track === 'beginner' ? 'beginner' : 'forecast';
    if (state.topicTrack === next) return;
    state.topicTrack = next;
    try { localStorage.setItem(KEYS.topicTrack, next); } catch {}
    state.selectedCategory = 'All';
    state.searchQuery = '';
    const searchEl = $('topic-search');
    if (searchEl) searchEl.value = '';
    state.topics = getActiveTopics();
    state.selectedTopicId = state.topics[0]?.id || null;
    updateTrackSwitcherUI();
    renderCategoryChips();
    renderTopics();
    renderTopicsDoneBadge();
    renderWarmup(false);
    hydrateStickers($('topics-section') || document);
  }

  function diffBadgeClass(diff) {
    const d = String(diff || 'B2').trim().toUpperCase();
    if (d.startsWith('A2')) return 'is-a2';
    if (d.startsWith('B1')) return 'is-b1';
    if (d.startsWith('C1') || d.startsWith('C2')) return 'is-c1';
    return 'is-b2';
  }

  function renderCategoryChips() {
    const cats = ['All', 'Bookmarked', ...Array.from(new Set(state.topics.map((t) => t.category)))];
    $('category-chips').innerHTML = cats
      .map((c) => `<button type="button" data-cat="${esc(c)}" class="cat-chip ${state.selectedCategory === c ? 'is-active' : ''}">${esc(c)}${c === 'Bookmarked' ? ` (${state.bookmarks.size})` : ''}</button>`)
      .join('');
    $('category-chips').querySelectorAll('.cat-chip').forEach((b) => b.addEventListener('click', () => {
      state.selectedCategory = b.dataset.cat; renderCategoryChips(); renderTopics();
    }));
  }

  function getFilteredTopics() {
    const q = state.searchQuery.trim().toLowerCase();
    return state.topics.filter((t) => {
      if (state.selectedCategory === 'Bookmarked' && !state.bookmarks.has(t.id)) return false;
      if (state.selectedCategory !== 'All' && state.selectedCategory !== 'Bookmarked' && t.category !== state.selectedCategory) return false;
      if (q && !(t.title.toLowerCase().includes(q) || t.category.toLowerCase().includes(q) || (t.summary || '').toLowerCase().includes(q))) return false;
      return true;
    });
  }

  function renderTopics() {
    const list = getFilteredTopics();
    const doneSet = new Set(loadHistory().map((h) => h.topicTitle));
    renderTopicsDoneBadge();
    const trackLabel = state.topicTrack === 'beginner' ? 'chủ đề Người mới bắt đầu (Band 4.0–5.5)' : 'chủ đề Forecast';
    $('topic-count-text').textContent = `${list.length} / ${state.topics.length} ${trackLabel} · bấm "Xem câu hỏi" để soi nhanh trước khi thi`;
    if (!list.length) {
      $('topic-grid').innerHTML = `<div class="studio-card p-8 text-center text-sm col-span-full" style="color:var(--ink-muted);">Không tìm thấy chủ đề phù hợp.</div>`;
      return;
    }
    const isBeginnerTrack = state.topicTrack === 'beginner';
    $('topic-grid').innerHTML = list.map((t) => {
      const sel = t.id === state.selectedTopicId;
      const bm = state.bookmarks.has(t.id);
      const isDone = doneSet.has(t.title);
      const isPeek = peekedTopics.has(t.id);
      const tCode = topicCodeById.get(t.id) || (isBeginnerTrack ? 'B-00' : 'T-00');
      const diffTxt = t.difficulty || (isBeginnerTrack ? 'A2' : 'B2');
      const diffCls = diffBadgeClass(diffTxt);
      return `
        <div role="button" tabindex="0" data-topic-id="${esc(t.id)}" class="topic-card ${sel ? 'is-selected' : ''} flex flex-col justify-between gap-3">
          <div>
            <div class="flex items-center justify-between gap-2 mb-2.5">
              <div class="flex items-center gap-1.5 min-w-0">
                <span class="topic-ticket ${isBeginnerTrack ? 'is-beginner' : ''}" aria-label="Topic code ${esc(tCode)}">
                  <span class="topic-ticket-stub" aria-hidden="true"></span>
                  <span class="topic-ticket-code">${esc(tCode)}</span>
                </span>
                <span class="text-[11px] font-bold px-2.5 py-0.5 rounded-full truncate" style="background:var(--blue-soft);color:var(--blue);">${esc(t.category)}</span>
                ${isDone ? '<span class="topic-done-pill">DONE</span>' : ''}
              </div>
              <div class="flex items-center gap-1.5 shrink-0">
                <span class="topic-diff-badge ${diffCls}">${esc(diffTxt)}</span>
                <button type="button" data-bm="${esc(t.id)}" aria-label="Bookmark" class="p-1" style="color:var(--ink-muted);">${bm ? SVG_STAR_FILLED : SVG_STAR_EMPTY}</button>
              </div>
            </div>
            <div class="font-extrabold text-[15px] leading-snug" style="color:var(--ink);">${esc(t.title)}</div>
            <p class="text-xs mt-1.5" style="color:var(--ink-muted);">${esc(t.summary)}</p>
            ${isPeek ? `
              <div class="topic-peek-panel mt-2.5 space-y-1.5">
                <div><strong style="color:var(--blue);">P1:</strong> ${esc(t.part1?.questions?.[0] || '')}</div>
                <div><strong style="color:var(--red);">P2:</strong> ${esc(t.part2?.prompt || '')}</div>
              </div>
            ` : ''}
          </div>
          <div class="flex items-center justify-between text-[11px] font-mono pt-2.5 border-t" style="border-color:var(--border);color:var(--ink-muted);">
            <button type="button" data-peek="${esc(t.id)}" class="topic-peek-btn font-sans">${isPeek ? 'Ẩn câu hỏi' : 'Xem câu hỏi'}</button>
            ${sel ? '<span class="font-sans font-bold" style="color:var(--blue);">Selected ✓</span>' : '<span>P1·P2·P3</span>'}
          </div>
        </div>
      `;
    }).join('');
    $('topic-grid').querySelectorAll('.topic-card').forEach((card) => card.addEventListener('click', (e) => {
      if (e.target.closest('[data-bm]') || e.target.closest('[data-peek]')) return;
      state.selectedTopicId = card.dataset.topicId;
      renderTopics();
    }));
    $('topic-grid').querySelectorAll('[data-peek]').forEach((btn) => btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = btn.dataset.peek;
      if (peekedTopics.has(id)) peekedTopics.delete(id); else peekedTopics.add(id);
      renderTopics();
    }));
    $('topic-grid').querySelectorAll('[data-bm]').forEach((btn) => btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = btn.dataset.bm;
      if (state.bookmarks.has(id)) state.bookmarks.delete(id); else state.bookmarks.add(id);
      saveJson(KEYS.bookmarks, Array.from(state.bookmarks));
      renderCategoryChips(); renderTopics();
    }));
  }

  // ---------- Exam Room (Silent 1-Time Persistent Mic Stream) ----------
  function getSelectedTopic() {
    const inActive = state.topics.find((t) => t.id === state.selectedTopicId);
    if (inActive) return inActive;
    const allTracks = [
      ...(Array.isArray(window.CURATED_TOPICS) ? window.CURATED_TOPICS : []),
      ...(Array.isArray(window.BEGINNER_TOPICS) ? window.BEGINNER_TOPICS : []),
    ];
    return allTracks.find((t) => t.id === state.selectedTopicId) || state.topics[0] || allTracks[0];
  }
  function buildQueue(topic, mode) {
    const q = [];
    const isReal = state.timerMode === 'real';
    if (isReal && mode === 'full') {
      const hr = new Date().getHours();
      const greet = hr >= 18 ? 'Good evening' : (hr >= 12 ? 'Good afternoon' : 'Good morning');
      const examinerName = state.voiceAccent === 'en-US' ? 'James' : 'Anna';
      q.push({ kind: 'say', scored: false, partKey: 'intro', partLabel: 'INTRO', subtitle: 'Warm-up Greeting (unscored)', question: `${greet}. My name is ${examinerName}, and I'll be your examiner today. Can you tell me your full name, please?`, limitSec: 10 });
      q.push({ kind: 'say', scored: false, partKey: 'intro', partLabel: 'INTRO', subtitle: 'Warm-up Greeting (unscored)', question: 'Thank you. And what should I call you?', limitSec: 10 });
      q.push({ kind: 'say', scored: false, partKey: 'intro', partLabel: 'INTRO', subtitle: 'Warm-up Greeting (unscored)', question: "Thank you. Could you tell me where you're from?", limitSec: 10 });
      // Add 2 random non-overlapping Part 1 frames (A + B) + selected topic Part 1
      const frames = window.Part1Frames ? window.Part1Frames.selectPart1Frames(topic) : [];
      frames.forEach((fr, fi) => {
        fr.questions.forEach((x, xi) => {
          q.push({ kind: 'ask', scored: true, partKey: 'part_1', partLabel: 'PART 1', subtitle: `Frame ${fr.id} — ${fi === 0 ? 'Work / Study' : 'Home / Hometown'}`, question: xi === 0 ? `${fr.lead} ${x}` : x, limitSec: 35 });
        });
      });
      (topic.part1?.questions || []).forEach((x, xi) => {
        q.push({ kind: 'ask', scored: true, partKey: 'part_1', partLabel: 'PART 1', subtitle: `Interview — ${topic.part1.topic}`, question: xi === 0 ? `Let's move on to talk about ${topic.part1.topic}. ${x}` : x, limitSec: 35 });
      });
      // Part 2 + 2 Appendix A follow-ups
      q.push({ kind: 'longTurn', scored: true, partKey: 'part_2', partLabel: 'PART 2', subtitle: 'Cue Card Long Turn', question: topic.part2.prompt, bullets: topic.part2.bullets, limitSec: 120 });
      (topic.part2?.followUps || []).slice(0, 2).forEach((fx) => {
        q.push({ kind: 'ask', scored: true, followUp: true, partKey: 'part_2', partLabel: 'PART 2', subtitle: 'Part 2 Rounding-off Question', question: fx, limitSec: 30 });
      });
      // Part 3
      (topic.part3?.questions || []).forEach((x, xi) => {
        q.push({ kind: 'ask', scored: true, partKey: 'part_3', partLabel: 'PART 3', subtitle: `Discussion — ${topic.part3.topic}`, question: xi === 0 ? `We've been talking about ${topic.part2.prompt.replace(/^Describe\s+/i, '').slice(0, 56)}, and I'd like to discuss with you some more general questions related to this. ${x}` : x, limitSec: 60 });
      });
      return q;
    }
    if (mode === 'full' || mode === 'part_1') topic.part1.questions.forEach((x) => q.push({ kind: 'ask', scored: true, partKey: 'part_1', partLabel: 'PART 1', subtitle: `Interview — ${topic.part1.topic}`, question: x, limitSec: isReal ? 35 : 30 }));
    if (mode === 'full' || mode === 'part_2') {
      q.push({ kind: 'longTurn', scored: true, partKey: 'part_2', partLabel: 'PART 2', subtitle: 'Cue Card Long Turn', question: topic.part2.prompt, bullets: topic.part2.bullets, limitSec: 120 });
      if (isReal && Array.isArray(topic.part2?.followUps)) {
        topic.part2.followUps.slice(0, 2).forEach((fx) => q.push({ kind: 'ask', scored: true, followUp: true, partKey: 'part_2', partLabel: 'PART 2', subtitle: 'Part 2 Rounding-off Question', question: fx, limitSec: 30 }));
      }
    }
    if (mode === 'full' || mode === 'part_3') topic.part3.questions.forEach((x) => q.push({ kind: 'ask', scored: true, partKey: 'part_3', partLabel: 'PART 3', subtitle: `Discussion — ${topic.part3.topic}`, question: x, limitSec: isReal ? 60 : 45 }));
    return q;
  }

  function speakText(text, accent = state.voiceAccent, rate = 0.96, onDone = null) {
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      $('exam-examiner-stage')?.classList.remove('is-speaking');
      if (typeof onDone === 'function') onDone();
    };
    if (!('speechSynthesis' in window) || !text) { finish(); return; }
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = accent; u.rate = rate;
      const v = window.speechSynthesis.getVoices();
      const m = v.find((x) => x.lang.toLowerCase() === accent.toLowerCase()) || v.find((x) => x.lang.toLowerCase().startsWith(accent.slice(0, 2).toLowerCase()));
      if (m) u.voice = m;
      const exStage = $('exam-examiner-stage');
      u.onstart = () => exStage?.classList.add('is-speaking');
      u.onend = finish;
      u.onerror = finish;
      if (typeof onDone === 'function') {
        setTimeout(finish, 2600 + text.length * 90);
      }
      window.speechSynthesis.speak(u);
    } catch { finish(); }
  }

  async function ensureMic() {
    if (state.mediaStream && state.mediaStream.active) return state.mediaStream;
    const s = await navigator.mediaDevices.getUserMedia({ audio: true });
    s.getAudioTracks().forEach((tr) => {
      tr.onended = () => {
        if (state.examActive && state.isRecording) {
          stopRecWait();
          showAlert('Mất kết nối micro. Cắm lại micro rồi bấm Tiếp tục / ghi lại câu đang dở.');
          $('rec-status-text').textContent = 'Mất kết nối micro';
        }
      };
    });
    state.mediaStream = s;
    return s;
  }
  function releaseMic() {
    if (state.mediaStream) { state.mediaStream.getTracks().forEach((t) => t.stop()); state.mediaStream = null; }
  }
  function fmtTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }
  function clearTimers() {
    if (state.prepTimerId) { clearInterval(state.prepTimerId); state.prepTimerId = null; }
    if (state.speakTimerId) { clearInterval(state.speakTimerId); state.speakTimerId = null; }
  }

  function drawIdleWave() {
    const c = $('waveform-canvas'); if (!c) return;
    const ctx = c.getContext('2d'); ctx.clearRect(0, 0, c.width, c.height);
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    for (let x = 14; x < c.width - 14; x += 14) ctx.fillRect(x, c.height / 2 - 2, 7, 4);
  }
  let vadTimer = null;
  let vadSegments = [];
  let vadCurState = 'speech';
  let vadSegStart = 0;
  let vadActiveIdx = null;
  let reportTranscriptMode = 'fixed';
  let lastReportId = null;

  function startWave(stream, curIdx) {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try {
      state.audioCtx = new AC();
      const src = state.audioCtx.createMediaStreamSource(stream);
      state.analyser = state.audioCtx.createAnalyser(); state.analyser.fftSize = 256;
      src.connect(state.analyser);
      const c = $('waveform-canvas'), ctx = c.getContext('2d');
      const arr = new Uint8Array(state.analyser.frequencyBinCount);
      const timeArr = new Uint8Array(state.analyser.frequencyBinCount);
      vadSegments = [];
      vadCurState = 'silence';
      vadSegStart = performance.now();
      vadActiveIdx = curIdx;
      vadTimer = setInterval(() => {
        if (!state.isRecording || !state.analyser) return;
        state.analyser.getByteTimeDomainData(timeArr);
        let sum = 0;
        for (let i = 0; i < timeArr.length; i++) {
          const v = (timeArr[i] - 128) / 128;
          sum += v * v;
        }
        const rms = Math.sqrt(sum / timeArr.length);
        // §5.1 Record peak RMS for pre-grading silent-mic gate
        const cur = state.responses[curIdx] || (state.responses[curIdx] = {});
        cur.peak = Math.max(cur.peak || 0, rms);
        const nowState = rms > Math.max(0.014, state.silenceBaseline * 1.4) ? 'speech' : 'silence';
        const now = performance.now();
        if (nowState !== vadCurState) {
          vadSegments.push({ type: vadCurState, duration: (now - vadSegStart) / 1000 });
          vadCurState = nowState;
          vadSegStart = now;
        }
      }, 120);
      const loop = () => {
        if (!state.isRecording) return;
        state.waveRaf = requestAnimationFrame(loop);
        state.analyser.getByteFrequencyData(arr);
        ctx.clearRect(0, 0, c.width, c.height);
        const bw = c.width / 42;
        for (let i = 0; i < 42; i++) {
          const val = arr[Math.floor((i / 42) * arr.length)] / 255;
          const h = Math.max(4, val * (c.height - 14));
          ctx.fillStyle = val > 0.65 ? '#FB4D6B' : val > 0.35 ? '#60A5FA' : '#FFFFFF';
          ctx.fillRect(i * bw + 2, (c.height - h) / 2, Math.max(3, bw - 4), h);
        }
      };
      loop();
    } catch {}
  }
  function stopWave() {
    if (vadTimer) { clearInterval(vadTimer); vadTimer = null; }
    if (vadSegStart > 0 && typeof vadActiveIdx === 'number') {
      const tail = (performance.now() - vadSegStart) / 1000;
      if (tail > 0.15) vadSegments.push({ type: vadCurState, duration: tail });
      state.responses[vadActiveIdx] = { ...(state.responses[vadActiveIdx] || {}), vadSegments: vadSegments.slice() };
      vadSegStart = 0;
      vadActiveIdx = null;
    }
    if (state.waveRaf) { cancelAnimationFrame(state.waveRaf); state.waveRaf = null; }
    if (state.audioCtx) { state.audioCtx.close().catch(() => {}); state.audioCtx = null; }
    drawIdleWave();
  }

  function buildAggregatedSpeechMetrics(entries) {
    const timeline = [];
    let totalSec = 0, totalWords = 0, fillerCount = 0, longPauses = 0, maxPause = 0;
    entries.forEach((e, idx) => {
      const dur = Math.max(0, Number(e.durationSec || 0));
      totalSec += dur;
      const txt = String(e.draftText || '');
      totalWords += txt.trim().split(/\s+/).filter(Boolean).length;
      fillerCount += (txt.match(/\b(um+|uh+|er+|erm+|ah+|hmm+|like|you know|actually|basically|i mean)\b/gi) || []).length;
      // §5.11 Trim leading & trailing silence before counting mid-sentence long pauses!
      const rawSegs = Array.isArray(e.vadSegments) ? e.vadSegments : (state.responses[e.queueIdx ?? idx]?.vadSegments || []);
      const segs = rawSegs.slice();
      while (segs.length && segs[0]?.type === 'silence') segs.shift();
      while (segs.length && segs[segs.length - 1]?.type === 'silence') segs.pop();
      if (segs.length) {
        segs.forEach((s) => {
          if (s.type === 'silence' && s.duration >= 1.5) {
            longPauses += 1;
            maxPause = Math.max(maxPause, s.duration);
            timeline.push({ type: 'pause', duration: Number(s.duration.toFixed(1)) });
          } else {
            if (timeline.length && timeline[timeline.length - 1].type === 'speech') {
              timeline[timeline.length - 1].duration = Number((timeline[timeline.length - 1].duration + s.duration).toFixed(1));
            } else {
              timeline.push({ type: 'speech', duration: Number(s.duration.toFixed(1)) });
            }
          }
        });
      } else if (dur > 0) {
        timeline.push({ type: 'speech', duration: dur });
      }
    });
    if (!totalSec) return null;
    const metrics = {
      duration_sec: Math.max(1, Math.round(totalSec)),
      long_pauses_count: longPauses,
      max_pause_sec: Number(maxPause.toFixed(1)),
      timeline: timeline.length ? timeline : [{ type: 'speech', duration: Math.max(1, Math.round(totalSec)) }]
    };
    // Only supply WPM/filler when client STT actually captured words (otherwise let engines compute from verbatim!)
    if (totalWords >= 5) {
      metrics.wpm = Math.round((totalWords / totalSec) * 60);
      metrics.filler_per_min = Number(((fillerCount / totalSec) * 60).toFixed(1));
    }
    return metrics;
  }

  function startStt(idx) {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (!SR) return;
    try {
      const rec = new SR(); rec.continuous = true; rec.interimResults = true; rec.lang = state.voiceAccent;
      let fin = '';
      rec.onresult = (e) => {
        let inter = '';
        for (let i = e.resultIndex; i < e.results.length; i++) {
          if (e.results[i].isFinal) fin += (fin ? ' ' : '') + e.results[i][0].transcript.trim();
          else inter += e.results[i][0].transcript;
        }
        $('live-draft-text').textContent = (fin + (inter ? ' ' + inter : '')).trim() || 'Listening...';
        state.responses[idx] = { ...(state.responses[idx] || {}), draftText: fin };
      };
      rec.onerror = () => {}; rec.start(); state.speechRec = rec;
    } catch {}
  }
  function stopStt() { if (state.speechRec) { try { state.speechRec.stop(); } catch {} state.speechRec = null; } }

  async function startRec() {
    if (state.isRecording) return;
    clearTimers(); hideAlert();
    try {
      const stream = await ensureMic();
      state.audioChunks = [];
      const mime = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'].find((m) => window.MediaRecorder && MediaRecorder.isTypeSupported(m)) || '';
      const opts = { audioBitsPerSecond: 32000 }; if (mime) opts.mimeType = mime;
      const recorder = new MediaRecorder(stream, opts);
      const curIdx = state.currentIdx;
      state.responses[curIdx] = { ...(state.responses[curIdx] || {}), draftText: '' };
      recorder.ondataavailable = (e) => { if (e.data && e.data.size > 0) state.audioChunks.push(e.data); };
      recorder.onstop = () => {
        const snapDuration = state.speakSeconds;
        const blob = new Blob(state.audioChunks, { type: recorder.mimeType || mime || 'audio/webm' });
        const prev = state.responses[curIdx]?.url; if (prev) URL.revokeObjectURL(prev);
        const url = URL.createObjectURL(blob);
        state.responses[curIdx] = { ...(state.responses[curIdx] || {}), blob, url, mimeType: blob.type, durationSec: snapDuration };
        if (curIdx === state.currentIdx && state.timerMode !== 'real') { $('saved-audio-player').src = url; $('saved-audio-box').classList.remove('hidden'); }
        // §4.8 Real Exam background surprise questions from Part 2 long turn!
        const qItem = state.examQueue[curIdx];
        if (state.timerMode === 'real' && qItem && qItem.kind === 'longTurn' && state.apiKey.trim() && window.GeminiEngine?.generateSurpriseQuestions && snapDuration >= 15) {
          state.surprisePromise = window.GeminiEngine.generateSurpriseQuestions({
            apiKey: state.apiKey, blob, mimeType: blob.type
          }).then((qs) => {
            if (Array.isArray(qs) && qs.length) {
              state.surpriseQuestions = qs;
              // Insert up to 2 surprise questions into Part 3 after question 2 if not yet added
              const already = state.examQueue.some((x) => x.surprise);
              if (!already) {
                const p3Positions = state.examQueue.map((x, xi) => x.partKey === 'part_3' ? xi : -1).filter((xi) => xi !== -1);
                if (p3Positions.length >= 2) {
                  const insertAt = Math.max(state.currentIdx + 1, p3Positions[1] + 1);
                  const sqItems = qs.slice(0, 2).map((qt) => ({
                    kind: 'ask', scored: true, surprise: true, partKey: 'part_3', partLabel: 'PART 3',
                    subtitle: 'Examiner Follow-up Question', question: qt, limitSec: 60
                  }));
                  state.examQueue.splice(insertAt, 0, ...sqItems);
                }
              }
            }
          }).catch(() => {});
        }
      };
      state.mediaRecorder = recorder; recorder.start();
      state.isRecording = true; state.speakSeconds = 0;
      $('rec-dot').classList.remove('hidden');
      $('rec-btn-wrap')?.classList.add('is-recording');
      $('rec-status-text').textContent = 'Recording Live...';
      $('btn-record-label').textContent = 'Stop Recording';
      $('saved-audio-box').classList.add('hidden');
      $('live-draft-text').textContent = 'Listening...';
      startWave(stream, curIdx); startStt(curIdx);

      const item = state.examQueue[curIdx];
      const useCd = state.timerMode === 'real' || item.partKey === 'part_2';
      const limit = Math.max(1, Number(item.limitSec || 60));
      setExamTimerDisplay(useCd ? fmtTime(limit) : '00:00', useCd ? 1 : 0, false);
      state.speakTimerId = setInterval(() => {
        state.speakSeconds += 1;
        if (useCd) {
          const left = limit - state.speakSeconds;
          setExamTimerDisplay(fmtTime(Math.max(0, left)), left / limit, left <= 15);
          if (left <= 0) {
            stopRecWait().then(() => {
              if (state.timerMode === 'real' && state.currentIdx < state.examQueue.length - 1) { state.currentIdx += 1; renderQuestion(); }
            });
          }
        } else {
          setExamTimerDisplay(fmtTime(state.speakSeconds), Math.min(1, state.speakSeconds / limit), false);
        }
      }, 1000);
    } catch (err) { showAlert(`Không truy cập được micro: ${err.message}. Hãy cấp quyền micro 1 lần cho trình duyệt.`); }
  }

  function stopRecWait() {
    return new Promise((res) => {
      if (!state.isRecording || !state.mediaRecorder) { res(); return; }
      state.isRecording = false; clearTimers(); stopWave(); stopStt();
      const rec = state.mediaRecorder;
      let settled = false;
      const done = () => {
        if (settled) return;
        settled = true;
        $('rec-dot').classList.add('hidden');
        $('rec-btn-wrap')?.classList.remove('is-recording');
        $('rec-status-text').textContent = 'Saved';
        $('btn-record-label').textContent = 'Re-record Answer';
        res();
      };
      const prev = rec.onstop;
      rec.onstop = (ev) => { if (prev) prev(ev); done(); };
      try { if (rec.state !== 'inactive') rec.stop(); else done(); } catch { done(); }
      setTimeout(done, 1200);
    });
  }

  const EXAM_PART_EXAMINER = {
    part_1: { pose: 'normal', cls: 'is-part-1', tip: 'Answer naturally in 2–4 sentences with a quick reason or example.' },
    part_2: { pose: 'happy_1', cls: 'is-part-2', tip: 'Take your time — cover all four cue-card points clearly!' },
    part_3: { pose: 'normal', cls: 'is-part-3', tip: 'Compare perspectives, explain why, and support with a concrete example.' }
  };
  function syncExamExaminer(partKey) {
    const stage = $('exam-examiner-stage');
    const img = $('exam-examiner-img');
    const tip = $('exam-examiner-tip');
    if (!stage || !img) return;
    const cfg = EXAM_PART_EXAMINER[partKey] || EXAM_PART_EXAMINER.part_1;
    stage.classList.remove('is-part-1', 'is-part-2', 'is-part-3');
    stage.classList.add(cfg.cls);
    if (tip) tip.textContent = cfg.tip;
    const uri = window.HERO_CHAR_DATA?.poseUris?.[cfg.pose];
    if (uri && img.getAttribute('data-pose') !== cfg.pose) {
      img.style.opacity = '0.25';
      img.setAttribute('data-pose', cfg.pose);
      img.src = uri;
      img.onload = () => { img.style.opacity = '1'; };
    }
  }

  function renderQuestion() {
    clearTimers();
    state.qToken = (state.qToken || 0) + 1;
    const myToken = state.qToken;
    const item = state.examQueue[state.currentIdx], topic = getSelectedTopic();
    const isReal = state.timerMode === 'real';
    $('exam-part-badge').textContent = item.partLabel;
    $('exam-topic-title').textContent = topic.title;
    $('exam-mode-label').textContent = isReal ? 'Real Exam · Không tạm dừng · Không ghi lại' : 'Practice Mode · Self-paced';
    $('exam-progress-text').textContent = `Question ${state.currentIdx + 1} / ${state.examQueue.length}`;
    $('exam-part-subtitle').textContent = item.subtitle;
    $('exam-question-text').textContent = item.question;
    syncExamExaminer(item.partKey === 'intro' ? 'part_1' : item.partKey);

    const exitBtn = $('btn-exit-exam');
    if (exitBtn) exitBtn.textContent = isReal ? 'End test' : 'Exit Exam';

    const replayBtn = $('btn-replay-q');
    if (replayBtn) {
      if (isReal && item.partKey === 'part_2') {
        replayBtn.classList.add('hidden');
      } else {
        replayBtn.classList.remove('hidden');
        const usedOnce = Boolean(state.partAskedRepeat[state.currentIdx]);
        replayBtn.disabled = isReal && usedOnce;
        replayBtn.innerHTML = `<i data-lucide="volume-2" class="w-4 h-4"></i> ${isReal ? (usedOnce ? 'Repeated' : 'Ask to repeat') : 'Replay'}`;
      }
    }

    const isP2 = item.kind === 'longTurn' || (item.partKey === 'part_2' && !item.followUp && item.kind !== 'ask');
    const leftCard = $('exam-part-subtitle')?.closest('.studio-card');
    if (leftCard) {
      leftCard.classList.remove('exam-card-enter');
      void leftCard.offsetWidth;
      leftCard.classList.add('exam-card-enter');
    }
    const p2Panel = $('part2-panel');
    p2Panel.classList.toggle('hidden', !isP2);
    if (isP2) {
      p2Panel.classList.remove('cue-card-flip');
      void p2Panel.offsetWidth;
      p2Panel.classList.add('cue-card-flip');
      $('part2-bullets').innerHTML = (item.bullets || []).map((b) => `<li>${esc(b)}</li>`).join('');
      $('part2-notes').value = state.part2Notes;
      setExamTimerDisplay('02:00', 1, false);
      if (!state.responses[state.currentIdx]?.blob) {
        let pLeft = 60; $('prep-badge').textContent = `PREP ${fmtTime(pLeft)}`;
        state.prepTimerId = setInterval(() => {
          pLeft -= 1; $('prep-badge').textContent = `PREP ${fmtTime(Math.max(0, pLeft))}`;
          if (pLeft <= 0) {
            clearTimers();
            if (isReal && state.examActive && state.qToken === myToken) {
              $('prep-badge').textContent = 'PREP DONE';
              speakText("All right. Remember, you have one to two minutes for this, so don't worry if I stop you. I'll tell you when the time is up. Can you start speaking now, please?", state.voiceAccent, 0.96, () => {
                if (state.examActive && state.qToken === myToken && !state.isRecording) startRec();
              });
            } else {
              $('prep-badge').textContent = 'PREP DONE · READY';
              $('rec-status-text').textContent = 'Prep Done — Click Start';
            }
          }
        }, 1000);
      }
    } else {
      setExamTimerDisplay(isReal ? fmtTime(item.limitSec) : '00:00', 1, false);
    }

    const ex = state.responses[state.currentIdx];
    if (ex?.url && !isReal) {
      $('saved-audio-player').src = ex.url;
      $('saved-audio-box').classList.remove('hidden');
      $('btn-record-label').textContent = 'Re-record Answer';
    } else {
      $('saved-audio-box').classList.add('hidden');
      $('btn-record-label').textContent = isReal ? "I've finished" : 'Start Recording';
    }
    $('live-draft-text').textContent = ex?.draftText || 'Nhấn Start Recording và bắt đầu nói...';
    $('btn-prev-q').disabled = state.currentIdx === 0 || isReal;
    $('btn-next-label').textContent = state.currentIdx === state.examQueue.length - 1 ? 'Submit & Grade' : 'Next Question';
    drawIdleWave();

    if (isReal && !isP2) {
      $('rec-status-text').textContent = 'Examiner is speaking...';
      speakText(item.question, state.voiceAccent, 0.96, () => {
        if (state.examActive && state.qToken === myToken && !state.isRecording) {
          $('rec-status-text').textContent = 'Your turn — Recording';
          startRec();
        }
      });
    } else {
      speakText(item.question);
    }
    if (window.lucide) lucide.createIcons();
  }

  function askGroqFallbackConsent(msg) {
    return new Promise((resolve) => {
      const modal = $('groq-fallback-modal');
      const txt = $('groq-fallback-text');
      if (!modal) { resolve(false); return; }
      if (txt) txt.textContent = msg || 'Gemini đang quá tải. Chấm tạm bằng Groq (không có điểm phát âm và band tổng) hay đợi?';
      modal.classList.remove('hidden');
      const cleanup = (ans) => {
        modal.classList.add('hidden');
        $('btn-fb-groq')?.removeEventListener('click', onYes);
        $('btn-fb-wait')?.removeEventListener('click', onNo);
        resolve(ans);
      };
      const onYes = () => cleanup(true);
      const onNo = () => cleanup(false);
      $('btn-fb-groq')?.addEventListener('click', onYes);
      $('btn-fb-wait')?.addEventListener('click', onNo);
    });
  }

  // ---------- Gemini Grading & Report (§5.1 Pre-Gate, §5.10 Consent, §7.1 Abort, §7.2 IndexedDB) ----------
  async function submitGrading() {
    await stopRecWait(); releaseMic(); window.speechSynthesis?.cancel();
    const topic = getSelectedTopic();
    const scoredQueue = [];
    state.examQueue.forEach((item, idx) => {
      if (item.scored === false || item.partKey === 'intro') return;
      scoredQueue.push({
        partKey: item.partKey,
        question: item.question,
        blob: state.responses[idx]?.blob || null,
        mimeType: state.responses[idx]?.mimeType || '',
        draftText: state.responses[idx]?.draftText || '',
        durationSec: state.responses[idx]?.durationSec || 0,
        peak: state.responses[idx]?.peak || 0,
        vadSegments: state.responses[idx]?.vadSegments || [],
        queueIdx: idx,
        qNum: idx + 1
      });
    });

    // §5.1 Strict local pre-grading gate before spending ANY API call!
    const missing = scoredQueue.filter((e) => !e.blob && !e.draftText.trim());
    if (missing.length === scoredQueue.length) {
      showAlert('Chưa có bản ghi nào. Vui lòng trả lời câu hỏi trước khi chấm.');
      return;
    }
    if (state.timerMode !== 'real' && missing.length > 0) {
      showAlert(`Bạn còn thiếu câu ${missing.map((m) => 'Q' + m.qNum).join(', ')}. Hãy ghi âm đủ trước khi chấm để không bịa điểm.`);
      return;
    }
    if (state.timerMode === 'real' && state.partMode === 'full') {
      const answered = scoredQueue.filter((e) => e.blob || e.draftText.trim());
      const p1Done = answered.filter((e) => e.partKey === 'part_1').length;
      const p2Long = answered.find((e) => e.partKey === 'part_2' && e.durationSec >= 30);
      const p3Done = answered.filter((e) => e.partKey === 'part_3').length;
      const gaps = [];
      if (p1Done < 8) gaps.push(`Part 1 (${p1Done}/8 câu)`);
      if (!p2Long) gaps.push('Part 2 (dưới 30 giây)');
      if (p3Done < 3) gaps.push(`Part 3 (${p3Done}/3 câu)`);
      if (gaps.length) {
        showAlert(`Chưa đủ dữ liệu Real Exam để xuất Band tổng: thiếu ${gaps.join(', ')}.`);
        return;
      }
    }
    const tooShort = scoredQueue.filter((e) => e.blob && e.durationSec > 0 && e.durationSec < 3);
    if (tooShort.length) {
      showAlert(`Câu ${tooShort.map((m) => 'Q' + m.qNum).join(', ')} ngắn hơn 3 giây. Hãy nói lại câu đó trước khi chấm.`);
      return;
    }
    const silent = scoredQueue.filter((e) => e.blob && e.peak > 0 && e.peak < 0.006);
    if (silent.length) {
      showAlert(`Câu ${silent.map((m) => 'Q' + m.qNum).join(', ')} gần như im lặng (micro quá nhỏ hoặc mất tiếng). Kiểm tra micro và nói lại.`);
      return;
    }
    const entries = scoredQueue.filter((e) => e.blob || e.draftText.trim());
    if (!state.apiKey.trim() && !state.groqKey.trim()) {
      showAlert('Chưa nhập Gemini hoặc Groq API Key. Hãy mở API Key hoặc xem các bài Ví dụ.');
      openApi();
      return;
    }

    const abort = new AbortController();
    state.activeGradeAbort = abort;
    const timeoutId = setTimeout(() => abort.abort(), 180000);
    const onCancel = () => abort.abort();
    const cancelBtn = $('btn-cancel-grade');
    cancelBtn?.addEventListener('click', onCancel);

    $('loading-overlay').classList.remove('hidden');
    try {
      let report = null;
      const hasGemini = Boolean(state.apiKey.trim());
      const hasGroq = Boolean(state.groqKey.trim());
      const speechMetrics = buildAggregatedSpeechMetrics(entries);
      const loadingTitle = $('loading-title');
      if (hasGemini) {
        if (loadingTitle) loadingTitle.textContent = `${state.model} đang chấm...`;
        try {
          report = await window.GeminiEngine.evaluateSubmission({
            apiKey: state.apiKey, model: state.model, topicTitle: topic.title, mode: state.partMode, entries, speechMetrics,
            signal: abort.signal,
            onProgress: (m) => { $('loading-text').textContent = m; },
          });
        } catch (gemErr) {
          if (abort.signal.aborted) throw gemErr;
          // §5.10 NEVER silently fall back on auth error (401/403)!
          if (gemErr.isAuthError) throw gemErr;
          // Ask explicit user consent before switching to Groq on 429 or 500+
          if (gemErr.isOverload && hasGroq && window.GroqEngine) {
            const okGroq = await askGroqFallbackConsent(`${gemErr.message} Chấm tạm bằng Groq (không có điểm phát âm và band tổng) hay đợi?`);
            if (!okGroq) throw gemErr;
            if (loadingTitle) loadingTitle.textContent = 'Groq Whisper đang chấm tạm...';
            report = await window.GroqEngine.evaluateSubmission({
              apiKey: state.groqKey, model: state.groqModel, topicTitle: topic.title, mode: state.partMode, entries, speechMetrics,
              signal: abort.signal,
              onProgress: (m) => { $('loading-text').textContent = m; },
            });
          } else {
            throw gemErr;
          }
        }
      } else if (hasGroq && window.GroqEngine) {
        if (loadingTitle) loadingTitle.textContent = 'Groq Whisper đang chấm tạm...';
        report = await window.GroqEngine.evaluateSubmission({
          apiKey: state.groqKey, model: state.groqModel, topicTitle: topic.title, mode: state.partMode, entries, speechMetrics,
          signal: abort.signal,
          onProgress: (m) => { $('loading-text').textContent = m; },
        });
      }

      const audioItemsToStore = [];
      ['part_1', 'part_2', 'part_3'].forEach((pk) => {
        const pe = entries.filter((e) => e.partKey === pk);
        (report?.part_analyses?.[pk]?.questions_and_responses || []).forEach((qr, i) => {
          if (pe[i]?.blob) {
            qr._audioUrl = URL.createObjectURL(pe[i].blob);
            audioItemsToStore.push({ partKey: pk, idx: i, blob: pe[i].blob });
          }
          qr.durationSec = pe[i]?.durationSec || 0;
        });
      });
      if (window.AudioStore && report?.id && audioItemsToStore.length) {
        window.AudioStore.put(report.id, audioItemsToStore);
      }
      window.AudioStore?.clearDraft?.();
      markToday();
      saveHistory(report);
      showReport(report);
    } catch (err) {
      if (abort.signal.aborted) {
        showAlert('Đã dừng chấm. Bản ghi vẫn còn, bấm Submit & Grade để thử lại.');
      } else {
        showAlert(err.message || 'Lỗi không xác định khi chấm bài.');
      }
    } finally {
      clearTimeout(timeoutId);
      cancelBtn?.removeEventListener('click', onCancel);
      state.activeGradeAbort = null;
      $('loading-overlay').classList.add('hidden');
    }
  }

  function loadHistory() { return loadJson(KEYS.history, []); }
  function saveHistory(r) {
    if (r.isDemo) return;
    const c = JSON.parse(JSON.stringify(r));
    ['part_1', 'part_2', 'part_3'].forEach((pk) => c?.part_analyses?.[pk]?.questions_and_responses?.forEach((q) => delete q._audioUrl));
    const list = loadHistory();
    list.unshift(c);
    // §6.3 Auto-evict oldest blobs beyond 25 items
    const evicted = list.slice(25);
    evicted.forEach((it) => window.AudioStore?.del?.(it.id));
    saveJson(KEYS.history, list.slice(0, 25));
    renderHistory();
  }

  async function openHistoryReport(item) {
    if (!item) return;
    closeHistory();
    const copy = JSON.parse(JSON.stringify(item));
    if (window.AudioStore) {
      const stored = await window.AudioStore.get(copy.id);
      if (Array.isArray(stored) && stored.length) {
        stored.forEach((s) => {
          const arr = copy?.part_analyses?.[s.partKey]?.questions_and_responses;
          if (arr && arr[s.idx] && s.blob) {
            arr[s.idx]._audioUrl = URL.createObjectURL(s.blob);
          }
        });
      }
    }
    showReport(copy);
  }

  function renderHistory() {
    const list = loadHistory();
    $('header-history-count').textContent = list.length;
    syncVipOverall();
    const statsEl = $('history-stats');
    if (statsEl) {
      const scored = list.filter((it) => it.overall_band !== null && it.overall_band !== undefined && Number.isFinite(Number(it.overall_band)));
      const best = scored.length ? Math.max(...scored.map((it) => Number(it.overall_band))).toFixed(1) : '—';
      const latest = scored.length ? Number(scored[0].overall_band).toFixed(1) : '—';
      let spark = '';
      if (scored.length >= 3) {
        const pts = scored.slice(0, 8).reverse().map((it) => Number(it.overall_band));
        const W = 340, H = 40;
        const coords = pts.map((v, i) => `${((i / (pts.length - 1)) * (W - 16) + 8).toFixed(1)},${(H - 6 - ((v - 3) / 5) * (H - 12)).toFixed(1)}`).join(' ');
        spark = `<svg viewBox="0 0 ${W} ${H}" class="w-full h-10" aria-label="Biểu đồ tiến bộ Band"><polyline points="${coords}" fill="none" stroke="var(--blue)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
      }
      statsEl.innerHTML = `
        <div class="hs-stats-row">
          <div class="hs-stat"><div class="hs-stat-num">${list.length}</div><div class="hs-stat-lbl">Bài đã làm</div></div>
          <div class="hs-stat"><div class="hs-stat-num">${best}</div><div class="hs-stat-lbl">Cao nhất</div></div>
          <div class="hs-stat"><div class="hs-stat-num">${latest}</div><div class="hs-stat-lbl">Gần nhất</div></div>
        </div>
        ${spark}
      `;
    }
    const box = $('history-list');
    if (!list.length) {
      box.innerHTML = `<div class="text-xs text-center py-8" style="color:var(--ink-muted);">Chưa có bài thi nào. Chấm xong bài đầu tiên, kết quả sẽ hiện ở đây.</div>`;
      return;
    }
    box.innerHTML = list.map((it) => {
      const hasBand = it.overall_band !== null && it.overall_band !== undefined && Number.isFinite(Number(it.overall_band));
      const bVal = hasBand ? Number(it.overall_band) : null;
      const bCls = !hasBand ? 'is-na' : (bVal < 5.5 ? 'is-low' : '');
      const bTxt = hasBand ? bVal.toFixed(1) : '—';
      const sc = it.scores || {};
      const dateStr = new Date(it.timestamp).toLocaleDateString('vi-VN');
      return `
        <button type="button" data-hist="${esc(it.id)}" class="hs-card">
          <span class="hs-band ${bCls}">${bTxt}</span>
          <div class="min-w-0 flex-1">
            <div class="text-xs font-extrabold truncate" style="color:var(--ink);">${esc(it.topicTitle)}</div>
            <div class="text-[10.5px]" style="color:var(--ink-muted);">${esc(it.partLabel || it.mode || 'Speaking')} · ${dateStr}</div>
            <div class="hs-crit-row">
              ${['FC', 'LR', 'GRA', 'P'].map((k) => `<span class="hs-crit-pill">${k} ${sc[k] !== null && sc[k] !== undefined ? sc[k] : '—'}</span>`).join('')}
            </div>
          </div>
        </button>
      `;
    }).join('');
    box.querySelectorAll('[data-hist]').forEach((b) => b.addEventListener('click', () => {
      const f = list.find((h) => h.id === b.dataset.hist);
      if (f) openHistoryReport(f);
    }));
  }

  function formatHighlightPhrases(text) {
    return esc(text || '').replace(/\*\*(.+?)\*\*/g, '<span class="m6-hl">$1</span>');
  }

  function showReport(report) {
    if (report && report.id !== lastReportId) {
      reportTranscriptMode = 'fixed';
      lastReportId = report.id || null;
    }
    state.lastReport = report;
    $('res-model-tag').textContent = report.model || state.model;
    const hasOverallBand = report.overall_band !== null && report.overall_band !== undefined && Number.isFinite(Number(report.overall_band));
    const band = hasOverallBand ? Number(report.overall_band) : 0;
    const showMedal = hasOverallBand && band >= 7.5;
    const isTextFallback = Boolean(report.isTextOnlyFallback);
    const isGroqModel = /groq/i.test(String(report.model || ''));

    const sc = report.scores || (() => {
      const map = { FC: null, LR: null, GRA: null, P: null };
      (report.criteria_breakdown || []).forEach((c) => {
        const code = c.code || (String(c.name || '').startsWith('Fluency') ? 'FC' : String(c.name || '').startsWith('Lexical') ? 'LR' : String(c.name || '').startsWith('Gramm') ? 'GRA' : 'P');
        map[code] = (c.band_score !== null && c.band_score !== undefined) ? Number(c.band_score) : null;
      });
      return map;
    })();

    const summary = report.summary || {
      strength: report.examiner_executive_summary || report.examiner_summary_vi || 'Bạn đã hoàn thành bài luyện IELTS Speaking.',
      advice: report.next_step || 'Hãy xem chi tiết 6 mô-đun bên dưới để cải thiện nhanh nhất.',
      quick_drill_words: []
    };

    const m1 = report.module1_question_check;
    const m2 = report.module2_fluency;
    const m3 = report.module3_coherence;
    const m4 = report.module4_pronunciation;
    const m5 = report.module5_vocab_grammar;
    const m6 = report.module6_samples;

    // Collect real audio playback strips keyed safely by entry index
    const audioClips = [];
    const audioClipMap = {};
    ['part_1', 'part_2', 'part_3'].forEach((pk) => {
      (report.part_analyses?.[pk]?.questions_and_responses || []).forEach((qr, idx) => {
        if (qr._audioUrl) {
          const clipObj = { part: pk.replace('_', ' ').toUpperCase(), idx: idx + 1, qIndex: qr.index, q: qr.question, url: qr._audioUrl };
          audioClips.push(clipObj);
          if (qr.index !== undefined && qr.index !== null) audioClipMap[String(qr.index)] = clipObj;
          audioClipMap[`${pk}:${idx}`] = clipObj;
        }
      });
    });

    // Silk Band Ring + Animated 4-Axis SVG Radar Chart + 4 Horizontal Criterion Bars with +0.5 Tips
    const barColors = { FC: '#0B5CFF', LR: '#1E3A8A', GRA: '#E11D48', P: '#0B5CFF' };
    const criteriaRows = [
      { code: 'FC', name: 'Fluency & Coherence', score: sc.FC },
      { code: 'LR', name: 'Lexical Resource', score: sc.LR },
      { code: 'GRA', name: 'Grammatical Range & Accuracy', score: sc.GRA },
      { code: 'P', name: 'Pronunciation', score: sc.P }
    ].map((row) => {
      const found = (report.criteria_breakdown || []).find((c) => c.code === row.code || String(c.name || '').startsWith(row.name.split(' ')[0]));
      return {
        ...row,
        name: found?.name || row.name,
        desc: found ? (found.reason_for_band || found.summary_vi || found.feedback_vi || found.band_justification || '') : '',
        plusHalf: found ? String(found.to_reach_plus_half || '').trim() : ''
      };
    });
    const top3Fixes = (Array.isArray(m5?.fixes) ? m5.fixes : []).slice(0, 3);

    $('res-summary-mount').innerHTML = `
      ${showMedal ? `<div class="flex justify-center pb-1"><canvas data-sticker="level-up-banner" data-size="300" data-rim="false" class="sticker-inline max-w-full" aria-hidden="true"></canvas></div>` : ''}
      ${!hasOverallBand ? `<div class="rounded-xl px-4 py-2.5 text-xs font-bold" style="background:var(--red-soft);border:1px solid var(--red-border);color:var(--red);">Bản chấm tạm qua Groq (chỉ từ bản chép lời Whisper): không có điểm Phát âm (P) và không tính Band tổng. Dùng Gemini 3.8 Flash để chấm âm thanh đầy đủ.</div>` : ''}
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div class="lg:col-span-3 flex flex-col items-center text-center space-y-2 border-b lg:border-b-0 lg:border-r pb-5 lg:pb-0 lg:pr-5" style="border-color:var(--border);">
          <div class="report-band-ring-wrap">
            ${hasOverallBand
              ? `<canvas id="report-band-ring" class="silk-asset-canvas" aria-label="Overall Band ${band.toFixed(1)}"></canvas>`
              : `<div class="w-40 h-40 rounded-full flex flex-col items-center justify-center border-4 border-dashed" style="border-color:var(--border-strong);background:var(--surface-subtle);"><span class="font-mono text-4xl font-black" style="color:var(--ink-muted);">—</span><span class="text-[10px] font-bold uppercase tracking-wider mt-1" style="color:var(--ink-muted);">Chưa đủ P</span></div>`}
            ${showMedal ? '<canvas data-sticker="confetti-cluster" data-size="48" data-rim="false" class="sticker-abs -top-2 -right-3" aria-hidden="true"></canvas>' : ''}
          </div>
          <div class="flex items-center gap-2">
            <span id="report-band-counter" class="radar-band-counter">${hasOverallBand ? '0.0' : '—'}</span>
            ${hasOverallBand ? `<span class="font-mono text-[11px] font-bold px-2.5 py-0.5 rounded-full" style="background:var(--red-soft);color:var(--red);border:1px solid var(--red-border);">CEFR ${esc(report.cefr_level || 'B2')}</span>` : ''}
          </div>
          <div class="text-[10px] font-bold uppercase tracking-wider" style="color:var(--ink-muted);">band ước lượng theo thang của web</div>
          ${showMedal ? `<span class="badge-achiever">★ BAND ${band.toFixed(1)}+ ACHIEVER</span>` : ''}
          <div class="font-extrabold text-sm pt-0.5" style="color:var(--ink);">${esc(report.topicTitle)}</div>
        </div>
        <div class="lg:col-span-3 radar-card">
          ${buildRadarSvg(sc)}
          <span class="text-[10px] font-mono font-bold uppercase tracking-wider mt-1" style="color:var(--ink-muted);">4-Skill Profile</span>
        </div>
        <div class="lg:col-span-6 space-y-3.5">
          ${criteriaRows.map((c, ci) => {
            const hasC = c.score !== null && c.score !== undefined && Number.isFinite(Number(c.score));
            const numC = hasC ? Number(c.score) : 0;
            const pct = hasC ? Math.min(100, (numC / 9) * 100) : 0;
            const col = barColors[c.code] || '#0B5CFF';
            return `
              <div class="space-y-1">
                <div class="flex items-center justify-between text-sm">
                  <span class="font-bold" style="color:var(--ink);"><span class="font-mono text-xs mr-1.5 px-2 py-0.5 rounded-full" style="background:${col}18;color:${col};">${c.code}</span>${esc(c.name)}</span>
                  <span class="font-mono font-extrabold text-base" style="color:${hasC ? col : 'var(--ink-muted)'};">${hasC ? numC.toFixed(1) : '—'}</span>
                </div>
                <div class="horiz-band-bar"><div class="horiz-band-fill" style="width:${pct}%;background:${col};"></div></div>
                ${c.desc ? `<div class="text-xs" style="color:var(--ink-muted);">${esc(c.desc)}</div>` : ''}
                ${(hasC && c.plusHalf) ? `
                  <div>
                    <button type="button" class="m-accordion-toggle" data-acc-target="crit-acc-${ci}"><span>Cách lên +0.5 Band</span><span class="m-accordion-caret">▼</span></button>
                    <div id="crit-acc-${ci}" class="m-accordion-body"><div><div class="m-crit-plus-half">${esc(c.plusHalf)}</div></div></div>
                  </div>
                ` : ''}
              </div>
            `;
          }).join('')}
        </div>
      </div>

      ${top3Fixes.length ? `
        <div class="pt-4 border-t space-y-2.5" style="border-color:var(--border);">
          <div class="text-xs font-extrabold uppercase tracking-wider" style="color:var(--red);">Top ${top3Fixes.length} lỗi nên sửa trước</div>
          <div class="grid grid-cols-1 gap-2">
            ${top3Fixes.map((f, i) => `
              <div class="top-err-card">
                <div class="min-w-0 space-y-1">
                  <div class="text-sm"><strong class="font-mono mr-1.5" style="color:var(--red);">#${i + 1}</strong><del class="diff-del">${esc(f.wrong)}</del> → <ins class="diff-ins">${esc(f.right)}</ins></div>
                  <div class="text-xs" style="color:var(--ink-body);">${esc(f.reason || f.why_wrong_and_band_impact || '')}</div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}

      <div class="space-y-1.5 pt-4 border-t text-center sm:text-left" style="border-color:var(--border);">
        <div class="text-sm font-semibold m-strength-line">💪 ${esc(summary.strength)}</div>
        <p class="text-sm res-readable-p" style="color:var(--ink-body);">${esc(summary.advice)}</p>
      </div>

      ${(summary.quick_drill_words || []).length ? `
        <div class="flex flex-wrap gap-2 pt-1">
          ${summary.quick_drill_words.map((w) => `<button type="button" data-pron="${esc(w)}" class="m-drill-btn">🎙️ Luyện phát âm “${esc(w)}”</button>`).join('')}
        </div>
      ` : ''}

      ${audioClips.length ? `
        <div class="pt-3 border-t space-y-2" style="border-color:var(--border);">
          <div class="text-[11px] font-bold uppercase tracking-wider" style="color:var(--ink-muted);">Bản ghi âm của bạn</div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            ${audioClips.map((c) => `
              <div class="rounded-xl p-2.5 space-y-1" style="background:var(--surface-subtle);border:1px solid var(--border);">
                <div class="text-[11px] font-bold truncate" style="color:var(--ink);"><span class="font-mono" style="color:var(--blue);">${c.part} Q${c.idx}:</span> ${esc(c.q)}</div>
                <audio controls src="${esc(c.url)}" class="w-full h-8"></audio>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}

      ${report.rubric_meta ? `
        <div class="pt-2 space-y-2">
          <div class="flex flex-wrap items-center gap-2">
            <span class="m-rubric-pill">${esc(report.rubric_meta.label || 'Band ước lượng theo thang của web')}${report.rubric_meta.raw != null ? ` · Raw ${esc(report.rubric_meta.raw)}` : ''}</span>
            ${(report.penalties_applied || []).length ? `<span class="m-tag is-red">Trừ lỗi: ${esc(report.penalties_applied.join(', '))} (-0.5)</span>` : ''}
            ${report.rubric_meta.bonusApplied ? `<span class="m-tag">Cộng xuất sắc: ${esc((report.excellence_signs || []).join(', '))}</span>` : ''}
            <button type="button" class="m-accordion-toggle" style="margin-top:0;" data-acc-target="rubric-math-acc"><span>Cách tính band</span><span class="m-accordion-caret">▼</span></button>
          </div>
          <div id="rubric-math-acc" class="m-accordion-body"><div><div class="m-fix-deep">
            <div><strong>Quy tắc của web (không phải quy tắc chính thức IELTS):</strong> 4 tiêu chí nguyên 3–8, gộp ba phần theo trọng số <strong>Part 1 = 25%, Part 2 = 40%, Part 3 = 35%</strong> (.5 làm tròn xuống).</div>
            <div><strong>Làm tròn tổng:</strong> Trung bình 4 tiêu chí làm tròn xuống bước 0.5; trừ 0.5 một lần nếu dính T1/T2/T3; làm tròn lên bước 0.5 nếu có ≥ 3 dấu hiệu S1–S4 và không tiêu chí nào dưới 6. Giới hạn hiển thị: <strong>3.0 – 7.5</strong>.</div>
          </div></div></div>
        </div>
      ` : ''}
    `;

    // Build Per-Question Full Reports List (when user answered multiple questions, e.g. Q1..Q4!)
    const qReports = Array.isArray(report.question_reports) ? report.question_reports : [];
    const renderQuestionDetailCard = (qr, idx) => {
      const qsc = qr.scores || {};
      const fixes = Array.isArray(qr.fixes) ? qr.fixes : [];
      const pWords = Array.isArray(qr.pronunciation_words) ? qr.pronunciation_words : [];
      const ups = Array.isArray(qr.upgrades) ? qr.upgrades : [];
      const clip = audioClipMap[String(qr.index)] || audioClipMap[`${qr.partKey}:${idx}`] || null;
      let diffHtml = esc(qr.verbatim_transcript || '');
      fixes.forEach((f, fIdx) => {
        const w = esc(f.wrong || '');
        if (w && diffHtml.includes(w)) {
          diffHtml = diffHtml.replace(w, `<del class="diff-del">${w}</del> <ins class="diff-ins">${esc(f.right || '')}</ins><span class="diff-num">${fIdx + 1}</span>`);
        }
      });
      return `
        <section class="studio-card p-6 space-y-5">
          <div class="flex flex-wrap items-start justify-between gap-3">
            <div class="space-y-1 flex-1 min-w-0">
              <div class="flex flex-wrap items-center gap-2">
                <span class="m-sec-num">Q${idx + 1}</span>
                <span class="m-tag">${esc(String(qr.partKey || 'part_1').replace('_', ' ').toUpperCase())}</span>
                ${qr.durationSec ? `<span class="font-mono text-xs" style="color:var(--ink-muted);">${Math.round(Number(qr.durationSec))}s</span>` : ''}
              </div>
              <h3 class="text-base sm:text-lg font-extrabold" style="color:var(--ink);">${esc(qr.question || '')}</h3>
            </div>
            <div class="flex flex-wrap items-center gap-1.5 shrink-0">
              ${['FC', 'LR', 'GRA', 'P'].map((k) => `<span class="m-rubric-pill"><strong style="color:var(--blue);">${k}</strong> ${esc(qsc[k] != null ? qsc[k] : '—')}</span>`).join('')}
              <button type="button" class="btn-outline px-3 py-1 text-[11px]" data-retry-q="${esc(qr.question || '')}" data-retry-part="${esc(qr.partKey || 'part_1')}">Luyện lại câu này</button>
            </div>
          </div>

          ${clip ? `<audio controls src="${esc(clip.url)}" class="w-full h-9"></audio>` : ''}

          <div class="m-transcript-box">
            <div class="text-[11px] font-bold uppercase tracking-wider mb-1.5" style="color:var(--ink-muted);">Bản chép nguyên văn &amp; sửa trực tiếp</div>
            ${diffHtml || '<span style="color:var(--ink-muted);">(Không có nội dung văn bản)</span>'}
          </div>

          ${qr.strength || qr.advice ? `
            <div class="space-y-1">
              ${qr.strength ? `<div class="text-sm font-semibold m-strength-line">💪 ${esc(qr.strength)}</div>` : ''}
              ${qr.advice ? `<p class="text-sm" style="color:var(--ink-body);">${esc(qr.advice)}</p>` : ''}
            </div>
          ` : ''}

          ${fixes.length ? `
            <div class="space-y-2.5">
              <div class="text-[11px] font-extrabold uppercase tracking-wider" style="color:var(--red);">Sửa lỗi ngữ pháp &amp; từ vựng (${fixes.length})</div>
              ${fixes.map((f, fIdx) => `
                <div class="m-fix-card">
                  <div class="flex flex-wrap items-center gap-2 text-sm">
                    <span class="font-mono font-extrabold text-xs px-2 py-0.5 rounded-full bg-[#0B5CFF] text-white">${fIdx + 1}</span>
                    <del class="diff-del">${esc(f.wrong)}</del>
                    <span style="color:var(--ink-muted);">→</span>
                    <ins class="diff-ins">${esc(f.right)}</ins>
                    <span class="m-tag">${esc(f.tag || 'NGỮ PHÁP')}</span>
                  </div>
                  <div class="text-xs mt-1.5" style="color:var(--ink-body);">${esc(f.why_wrong_and_band_impact || f.reason || '')}</div>
                  ${(f.natural_fix_band_7 || f.elite_upgrade_band_8_5) ? `
                    <button type="button" class="m-accordion-toggle" data-acc-target="qfix-acc-${idx}-${fIdx}"><span>Xem nâng cấp Band 7.0 / 8.5+</span><span class="m-accordion-caret">▼</span></button>
                    <div id="qfix-acc-${idx}-${fIdx}" class="m-accordion-body"><div><div class="m-fix-deep">
                      ${f.natural_fix_band_7 ? `<div><span class="m-fix-tier-label" style="color:var(--blue);">Natural Fix (Band 7.0):</span> <span style="color:var(--ink);">${esc(f.natural_fix_band_7)}</span></div>` : ''}
                      ${f.elite_upgrade_band_8_5 ? `<div><span class="m-fix-tier-label" style="color:var(--red);">Elite Upgrade (Band 8.5+):</span> <span style="color:var(--ink);">${esc(f.elite_upgrade_band_8_5)}</span></div>` : ''}
                    </div></div></div>
                  ` : ''}
                </div>
              `).join('')}
            </div>
          ` : ''}

          ${pWords.length ? `
            <div class="space-y-2.5">
              <div class="text-[11px] font-extrabold uppercase tracking-wider" style="color:var(--blue);">Phát âm &amp; IPA (${pWords.length} từ)</div>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                ${pWords.map((w) => `
                  <div class="m-word-card">
                    <div class="flex items-center justify-between gap-2">
                      <div class="flex flex-wrap items-center gap-1.5">
                        <span class="m-sev-dot is-${esc(w.severity || 'light')}"></span>
                        <strong class="text-base" style="color:var(--ink);">${esc(w.word)}</strong>
                        <span class="m-tag is-red">${esc(w.category || 'PHÁT ÂM')}</span>
                      </div>
                      <span class="text-[10px] font-extrabold uppercase" style="color:${w.severity === 'heavy' ? 'var(--red)' : 'var(--blue)'};">${w.severity === 'heavy' ? 'LỖI NẶNG' : 'LỖI NHẸ'}</span>
                    </div>
                    <div class="font-mono text-xs" style="color:var(--ink-body);">chuẩn <span class="m-ipa-ok">${esc(w.ipa_standard || '')}</span>${w.ipa_user ? ` · bạn đọc <span class="m-ipa-bad">${esc(w.ipa_user)}</span>` : ''}</div>
                    <div class="text-xs leading-relaxed" style="color:var(--ink-body);">${esc(w.tip || '')}</div>
                    <div><button type="button" data-pron="${esc(w.word)}" class="m-listen-btn is-accent">🔊 Nghe chuẩn</button></div>
                  </div>
                `).join('')}
              </div>
            </div>
          ` : ''}

          ${ups.length ? `
            <div class="space-y-2.5">
              <div class="text-[11px] font-extrabold uppercase tracking-wider" style="color:var(--blue);">Nâng cấp từ vựng</div>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                ${ups.map((u) => `
                  <div class="m-upgrade-card">
                    <div class="min-w-0 space-y-1">
                      <div class="text-sm font-bold"><span class="line-through opacity-60" style="color:var(--ink-muted);">${esc(u.from)}</span> → <span style="color:var(--blue);">${esc(u.to)}</span></div>
                      <div class="text-xs italic" style="color:var(--ink-body);">“${esc(u.example || '')}”</div>
                    </div>
                    <button type="button" data-read="${esc(u.example || u.to)}" class="m-play-btn shrink-0" aria-label="Listen example">▶</button>
                  </div>
                `).join('')}
              </div>
            </div>
          ` : ''}

          ${(qr.band_next_model || qr.band_8_model) ? `
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-3">
              ${qr.band_next_model ? `
                <div class="m6-box is-b6 space-y-2">
                  <div class="flex items-center justify-between gap-2">
                    <span class="text-[11px] font-extrabold uppercase tracking-wider m6-label-b6">BÀI MẪU NÂNG BẬC</span>
                    <button type="button" data-read="${esc(qr.band_next_model.replace(/\*\*/g, ''))}" class="m-listen-btn">🔊 Nghe</button>
                  </div>
                  <p class="text-sm italic leading-relaxed" style="color:var(--ink);">“${formatHighlightPhrases(qr.band_next_model)}”</p>
                </div>
              ` : ''}
              ${qr.band_8_model ? `
                <div class="m6-box is-b8 space-y-2">
                  <div class="flex items-center justify-between gap-2">
                    <span class="text-[11px] font-extrabold uppercase tracking-wider m6-label-b8">BÀI MẪU BAND 8.0</span>
                    <button type="button" data-read="${esc(qr.band_8_model.replace(/\*\*/g, ''))}" class="m-listen-btn">🔊 Nghe</button>
                  </div>
                  <p class="text-sm italic leading-relaxed" style="color:var(--ink);">“${formatHighlightPhrases(qr.band_8_model)}”</p>
                </div>
              ` : ''}
            </div>
          ` : ''}
        </section>
      `;
    };

    // Build all 6 rich modules cleanly
    const modSections = [];
    if (qReports.length > 0) {
      modSections.push(`
        <div class="studio-card p-4 sm:p-5 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="text-xs font-extrabold uppercase tracking-wider" style="color:var(--ink-muted);">Xem chấm chữa chi tiết từng câu (${qReports.length} câu)</span>
          </div>
          <div class="m-q-tabs" id="m-q-tabs">
            <button type="button" class="m-q-tab is-active" data-qtab="all">Toàn bài (6 mô-đun)</button>
            ${qReports.map((qr, i) => `
              <button type="button" class="m-q-tab" data-qtab="${i}">
                <span>Q${i + 1}</span>
                <span class="m-q-tab-badge">${(qr.fixes || []).length} lỗi</span>
              </button>
            `).join('')}
          </div>
        </div>
        <div id="m-q-panel-holder" class="hidden space-y-6"></div>
        <div id="m-all-modules-wrap" class="space-y-6">
      `);
    }

    // MODULE 1: Soi câu hỏi
    if (m1) {
      modSections.push(`
        <section class="studio-card p-6 space-y-4">
          <div class="m-sec-head">
            <span class="m-sec-num">1</span>
            <h3 class="m-sec-title">Soi câu hỏi</h3>
            <span class="m-sec-meta">${Number(m1.passed_count || 0)}/${Number(m1.total_count || 0)} ý đạt · ${esc(m1.question_type || '')}</span>
          </div>
          ${m1.framework_name ? `<div class="text-sm" style="color:var(--ink-body);"><strong style="color:var(--ink);">${esc(m1.framework_name)}:</strong> ${esc(m1.framework_desc || '')}</div>` : ''}
          <div class="space-y-2.5">
            ${(m1.checklist || []).map((it) => `
              <div class="flex items-start gap-3">
                <span class="m-check-dot is-${esc(it.status || 'partial')}">${it.status === 'pass' ? '✓' : (it.status === 'partial' ? '◐' : '✕')}</span>
                <div class="min-w-0">
                  <div class="text-sm font-bold" style="color:var(--ink);">${esc(it.label)}</div>
                  ${it.quote ? `<div class="text-xs italic" style="color:var(--ink-muted);">“${esc(it.quote)}”</div>` : ''}
                </div>
              </div>
            `).join('')}
          </div>
          ${(m1.self_reflection || []).length ? `
            <div class="m-self-ask">
              <div class="m-self-ask-title">TỰ HỎI MÌNH</div>
              <ul class="list-disc pl-5 space-y-1 text-xs sm:text-sm">${m1.self_reflection.map((q) => `<li>${esc(q)}</li>`).join('')}</ul>
            </div>
          ` : ''}
        </section>
      `);
    }

    // MODULE 2: Trôi chảy & Timeline (staggered pause pills + strict Vietnamese unique tags!)
    if (m2) {
      const tl = Array.isArray(m2.timeline) ? m2.timeline : [];
      const totalTl = tl.reduce((s, seg) => s + (Number(seg.duration) || 0), 0) || Math.max(1, Number(m2.duration_sec || 1));
      const durSec = Math.max(1, Number(m2.duration_sec || Math.round(totalTl)));
      let pauseIdx = 0;
      const timelineBars = tl.map((seg) => {
        const pct = Math.max(1.2, ((Number(seg.duration) || 0) / totalTl) * 100);
        let badge = '';
        if (seg.type === 'pause') {
          const posCls = (pauseIdx % 2 === 0) ? 'is-top' : 'is-bot';
          pauseIdx += 1;
          badge = `<span class="m-tl-pause-badge ${posCls}">|| ${Number(seg.duration || 0).toFixed(1)}s</span>`;
        }
        return `<div class="m-tl-seg is-${esc(seg.type || 'speech')}" style="width:${pct.toFixed(2)}%">${badge}</div>`;
      }).join('');

      const tagAlias = {
        'LONG_PAUSE': 'NGỪNG DÀI',
        'NGỪNG DÀI GIỮA CỤM': 'NGỪNG DÀI',
        'SELF_CORRECTION': 'TỰ SỬA NHIỀU',
        'REPETITION': 'LẶP TỪ',
        'LẶP TỪ, TỰ SỬA NHIỀU': 'LẶP TỪ',
        'SLOW_SPEECH': 'NÓI CHẬM',
        'NÓI QUÁ CHẬM': 'NÓI CHẬM',
        'HIGH_FILLER': 'NHIỀU TỪ ĐỆM'
      };
      const cleanTags = Array.from(new Set((m2.tags || []).map((t) => {
        const k = String(t || '').trim().toUpperCase();
        return tagAlias[k] || String(t || '').trim();
      }).filter(Boolean)));
      const recRangeTxt = /wpm/i.test(String(m2.recommended_range || ''))
        ? (report.mode === 'part_2' ? '90–120s' : '30–60s')
        : (m2.recommended_range || '30–60s');

      modSections.push(`
        <section class="studio-card p-6 space-y-4">
          <div class="m-sec-head">
            <span class="m-sec-num">2</span>
            <h3 class="m-sec-title">Trôi chảy</h3>
            ${cleanTags.map((t) => `<span class="m-tag is-warn">${esc(t)}</span>`).join('')}
          </div>
          ${tl.length ? `
            <div class="m-timeline-wrap">
              <div class="m-timeline-bar">${timelineBars}</div>
              <div class="m-tl-axis">
                <span>0s</span>
                <span>${Math.round(durSec * 0.25)}s</span>
                <span>${Math.round(durSec * 0.5)}s</span>
                <span>${Math.round(durSec * 0.75)}s</span>
                <span>${durSec}s</span>
              </div>
              <div class="m-tl-legend">
                <span><i style="background:var(--blue)"></i>Đang nói</span>
                <span><i style="background:#94A3B8"></i>Từ đệm</span>
                <span><i style="background:#1E3A8A"></i>Lặp từ</span>
                <span><i style="background:var(--red)"></i>Ngừng dài giữa cụm</span>
              </div>
            </div>
          ` : ''}
          <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div class="m-kpi"><div class="m-kpi-label">THỜI LƯỢNG</div><div class="m-kpi-val">${durSec}s</div><div class="m-kpi-sub">Gợi ý ${esc(recRangeTxt)}</div></div>
            <div class="m-kpi ${Number(m2.wpm) > 0 && Number(m2.wpm) < 95 ? 'is-alert' : ''}"><div class="m-kpi-label">TỐC ĐỘ</div><div class="m-kpi-val">${Number(m2.wpm || 0)}</div><div class="m-kpi-sub">từ / phút khi nói</div></div>
            <div class="m-kpi"><div class="m-kpi-label">TỪ ĐỆM</div><div class="m-kpi-val">${Number(m2.filler_per_min || 0)}</div><div class="m-kpi-sub">/ phút${Number(m2.repeat_count || 0) > 0 ? ` · ${Number(m2.repeat_count)} lần lặp` : ''}</div></div>
            <div class="m-kpi ${Number(m2.long_pauses_count || 0) >= 3 ? 'is-alert' : ''}"><div class="m-kpi-label">NGỪNG DÀI</div><div class="m-kpi-val">${Number(m2.long_pauses_count || 0)}</div><div class="m-kpi-sub">${m2.max_pause_sec ? `dài nhất ${m2.max_pause_sec}s` : 'lần giữa cụm'}</div></div>
          </div>
          ${(m2.issue_details || []).map((it) => `<div class="flex flex-wrap items-center gap-2 text-sm" style="color:var(--ink-body);"><span class="m-tag is-warn">${esc(tagAlias[String(it.tag || '').trim().toUpperCase()] || it.tag)}</span><span>${esc(it.text)}</span></div>`).join('')}
          ${m2.note ? `<p class="text-xs sm:text-sm" style="color:var(--ink-muted);">${esc(m2.note)}</p>` : ''}
        </section>
      `);
    }

    // MODULE 3: Nội dung & mạch
    if (m3) {
      modSections.push(`
        <section class="studio-card p-6 space-y-4">
          <div class="m-sec-head">
            <span class="m-sec-num">3</span>
            <h3 class="m-sec-title">Nội dung &amp; mạch</h3>
          </div>
          ${(m3.flow || []).length ? `
            <div class="flex flex-wrap items-center gap-2">
              ${m3.flow.map((f, idx) => `${idx > 0 ? '<span class="font-bold opacity-50">→</span>' : ''}<div class="m-flow-node"><span class="m-role is-${esc(f.color || 'dark')}">${esc(f.role)}</span><span class="text-xs sm:text-sm">${esc(f.snippet)}</span></div>`).join('')}
            </div>
          ` : ''}
          ${m3.linking_issue ? `<div class="flex flex-wrap items-center gap-2 text-sm"><span class="m-tag is-warn">CÁCH DÙNG TỪ NỐI</span><span style="color:var(--ink-body);">${esc(m3.linking_issue)}</span></div>` : ''}
          ${m3.structure_tip ? `<div class="text-sm" style="color:var(--ink-body);"><strong style="color:var(--ink);">Gợi ý cấu trúc:</strong> ${esc(m3.structure_tip)}</div>` : ''}
          ${m3.idea_tip ? `<div class="text-sm" style="color:var(--ink-body);"><strong style="color:var(--ink);">Gợi ý ý tưởng:</strong> ${esc(m3.idea_tip)}</div>` : ''}
        </section>
      `);
    }

    // MODULE 4: Phát âm
    if (m4) {
      const pWords = Array.isArray(m4.words) ? m4.words : [];
      modSections.push(`
        <section class="studio-card p-6 space-y-4">
          <div class="m-sec-head">
            <span class="m-sec-num">4</span>
            <h3 class="m-sec-title">Phát âm</h3>
            <span class="m-sec-meta">${pWords.length} từ cần sửa</span>
          </div>
          ${(isTextFallback || report.pronunciation_source === 'estimated_from_whisper') ? `<div class="rounded-xl px-3.5 py-2 text-xs" style="background:var(--surface-subtle);border:1px solid var(--border);color:var(--ink-muted);">${report.pronunciation_source === 'estimated_from_whisper' || isGroqModel ? 'Lưu ý: Groq Whisper chỉ gửi văn bản nên phần phát âm được ước lượng theo lỗi phổ biến — dùng <strong>Gemini 2.5 Flash</strong> để nghe trực tiếp giọng thật.' : 'Lưu ý: Bài nộp ở chế độ văn bản (không có file âm thanh) nên không tự suy diễn lỗi phát âm.'}</div>` : ''}
          ${(m4.error_groups || []).length ? `
            <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
              ${m4.error_groups.map((g) => `<div class="m-pron-group"><div class="m-pron-group-title">${esc(g.title)}</div><div class="text-xs sm:text-sm" style="color:var(--ink-body);">${esc(g.desc)}</div></div>`).join('')}
            </div>
          ` : ''}
          ${m4.overview ? `<p class="text-sm" style="color:var(--ink-muted);">${esc(m4.overview)}</p>` : ''}
          ${(m4.intonation_fixes || []).length ? `
            <div class="m-intonation-box space-y-2.5">
              <div class="text-[11px] font-extrabold uppercase tracking-wider" style="color:var(--ink-muted);">CHỖ NÊN SỬA NGỮ ĐIỆU</div>
              ${m4.intonation_fixes.map((it) => `
                <div class="m-intonation-item">
                  <div class="flex items-start justify-between gap-2">
                    <div class="font-bold text-sm" style="color:var(--ink);">“${esc(it.sentence)}”</div>
                    <button type="button" data-read="${esc(it.sentence)}" class="m-listen-btn shrink-0">🔊 Nghe</button>
                  </div>
                  <div class="text-xs mt-1" style="color:var(--ink-body);">${esc(it.tip)}</div>
                </div>
              `).join('')}
            </div>
          ` : ''}
          ${pWords.length ? `
            <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
              ${pWords.map((w) => `
                <div class="m-word-card">
                  <div class="flex items-center justify-between gap-2">
                    <div class="flex flex-wrap items-center gap-1.5">
                      <span class="m-sev-dot is-${esc(w.severity || 'light')}"></span>
                      <strong class="text-base" style="color:var(--ink);">${esc(w.word)}</strong>
                      <span class="m-tag is-red">${esc(w.category || 'PHÁT ÂM')}</span>
                    </div>
                    <span class="text-[10px] font-extrabold uppercase" style="color:${w.severity === 'heavy' ? 'var(--red)' : 'var(--blue)'};">${w.severity === 'heavy' ? 'LỖI NẶNG' : 'LỖI NHẸ'}</span>
                  </div>
                  <div class="font-mono text-xs" style="color:var(--ink-body);">chuẩn <span class="m-ipa-ok">${esc(w.ipa_standard || '')}</span>${w.ipa_user ? ` &nbsp;·&nbsp; bạn đọc <span class="m-ipa-bad">${esc(w.ipa_user)}</span>` : ''}</div>
                  <div class="text-xs leading-relaxed" style="color:var(--ink-body);">${esc(w.tip || '')}</div>
                  <div><button type="button" data-pron="${esc(w.word)}" class="m-listen-btn is-accent">🔊 Nghe chuẩn</button></div>
                </div>
              `).join('')}
            </div>
          ` : `<div class="text-xs" style="color:var(--ink-muted);">Không có lỗi phát âm nổi bật được ghi nhận trong dữ liệu này.</div>`}
        </section>
      `);
    }

    // MODULE 5: Từ vựng & ngữ pháp (Inline Diff + Toggle!)
    if (m5) {
      const fixes = Array.isArray(m5.fixes) ? m5.fixes : [];
      const upgrades = Array.isArray(m5.upgrades) ? m5.upgrades : [];
      const segs = Array.isArray(m5.annotated_segments) ? m5.annotated_segments : [];
      const annotatedHtml = segs.length
        ? segs.map((seg) => {
            if (seg.type === 'text') return esc(seg.text || '');
            if (seg.type === 'fix') return `<del class="diff-del">${esc(seg.wrong || '')}</del> <ins class="diff-ins">${esc(seg.right || '')}</ins><button type="button" class="diff-num" data-jump-fix="${esc(seg.id)}">${esc(seg.id)}</button>`;
            if (seg.type === 'pron') return `<span class="m-pron-err" title="Lỗi phát âm">${esc(seg.text || '')}</span>`;
            if (seg.type === 'good') return `<span class="m-good-span">${esc(seg.text || '')} <span class="m-good-tag">GOOD</span></span>`;
            if (seg.type === 'pause') return `<span class="m-pause-pill">|| ${esc(seg.sec)}s</span>`;
            return '';
          }).join('')
        : esc(m5.raw_transcript || '');

      modSections.push(`
        <section class="studio-card p-6 space-y-4">
          <div class="m-sec-head justify-between">
            <div class="flex flex-wrap items-center gap-2.5">
              <span class="m-sec-num">5</span>
              <h3 class="m-sec-title">Từ vựng &amp; ngữ pháp</h3>
              <span class="m-sec-meta">${fixes.length} chỗ sửa</span>
            </div>
            <div class="m-toggle-group">
              <button type="button" id="btn-m5-fixed" class="${reportTranscriptMode === 'fixed' ? 'is-active' : ''}">Bản chữa</button>
              <button type="button" id="btn-m5-raw" class="${reportTranscriptMode === 'raw' ? 'is-active' : ''}">Bản ghi gốc</button>
            </div>
          </div>

          <div id="m5-transcript-box" class="m-transcript-box">${reportTranscriptMode === 'fixed' ? annotatedHtml : esc(m5.raw_transcript || '')}</div>

          ${fixes.length ? `
            <div class="space-y-2.5">
              <div class="text-[11px] font-extrabold uppercase tracking-wider" style="color:var(--ink-muted);">🛠️ SỬA LỖI NGỮ PHÁP &amp; TỪ VỰNG</div>
              ${fixes.map((f, fIdx) => `
                <div class="m-fix-card" id="m5-fix-${esc(f.id)}">
                  <div class="flex flex-wrap items-center gap-2 text-sm">
                    <span class="font-mono font-extrabold text-xs px-2 py-0.5 rounded-full bg-[#0B5CFF] text-white">${esc(f.id)}</span>
                    <del class="diff-del">${esc(f.wrong)}</del>
                    <span style="color:var(--ink-muted);">→</span>
                    <ins class="diff-ins">${esc(f.right)}</ins>
                    <span class="m-tag">${esc(f.tag || 'NGỮ PHÁP')}</span>
                  </div>
                  <div class="text-xs mt-1.5" style="color:var(--ink-body);">${esc(f.why_wrong_and_band_impact || f.reason || '')}</div>
                  ${(f.natural_fix_band_7 || f.elite_upgrade_band_8_5) ? `
                    <button type="button" class="m-accordion-toggle" data-acc-target="m5-acc-${fIdx}"><span>Xem nâng cấp Band 7.0 / 8.5+</span><span class="m-accordion-caret">▼</span></button>
                    <div id="m5-acc-${fIdx}" class="m-accordion-body"><div><div class="m-fix-deep">
                      ${f.natural_fix_band_7 ? `<div><span class="m-fix-tier-label" style="color:var(--blue);">Natural Fix (Band 7.0):</span> <span style="color:var(--ink);">${esc(f.natural_fix_band_7)}</span></div>` : ''}
                      ${f.elite_upgrade_band_8_5 ? `<div><span class="m-fix-tier-label" style="color:var(--red);">Elite Upgrade (Band 8.5+):</span> <span style="color:var(--ink);">${esc(f.elite_upgrade_band_8_5)}</span></div>` : ''}
                    </div></div></div>
                  ` : ''}
                </div>
              `).join('')}
            </div>
          ` : ''}

          ${upgrades.length ? `
            <div class="space-y-2.5 pt-2">
              <div class="text-[11px] font-extrabold uppercase tracking-wider" style="color:var(--blue);">✨ NÂNG CẤP TỪ VỰNG</div>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                ${upgrades.map((u) => `
                  <div class="m-upgrade-card">
                    <div class="min-w-0 space-y-1">
                      <div class="text-sm font-bold"><span class="line-through opacity-60" style="color:var(--ink-muted);">${esc(u.from)}</span> → <span style="color:var(--blue);">${esc(u.to)}</span></div>
                      <div class="text-xs italic" style="color:var(--ink-body);">“${esc(u.example || '')}”</div>
                    </div>
                    <button type="button" data-read="${esc(u.example || u.to)}" class="m-play-btn shrink-0" aria-label="Listen example">▶</button>
                  </div>
                `).join('')}
              </div>
            </div>
          ` : ''}
        </section>
      `);
    }

    // MODULE 6: Bài mẫu nâng Band (dynamic tier + Band 8.0 two angles)
    if (m6) {
      const b6 = m6.band6;
      const b8List = Array.isArray(m6.band8) ? m6.band8 : [];
      const b6Match = b6 && b6.label ? String(b6.label).match(/(\d(?:\.\d)?)/) : null;
      const b6Num = b6Match ? b6Match[1] : String(Math.min(8.5, Math.max(6.0, Math.round((band + 0.5) * 2) / 2)).toFixed(1));
      const b6Heading = `Bài mẫu Band ${b6Num}`;
      modSections.push(`
        <section class="studio-card p-6 space-y-5">
          ${b6 && b6.text ? `
            <div class="space-y-3">
              <div class="m-sec-head">
                <span class="m-sec-num">6</span>
                <h3 class="m-sec-title">${esc(b6Heading)}</h3>
                <span class="m-sec-meta">Viết lại từ chính ý của bạn</span>
              </div>
              <div class="m6-box is-b6 space-y-3">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <span class="text-[11px] font-extrabold uppercase tracking-wider m6-label-b6">${esc(b6.label || `BẠN ĐANG Ở BAND ${band.toFixed(1)} · ĐÂY LÀ BAND ${b6Num}`)}</span>
                  <button type="button" data-read="${esc((b6.text || '').replace(/\*\*/g, ''))}" class="m-listen-btn">🔊 Nghe</button>
                </div>
                <p class="text-sm italic leading-relaxed" style="color:var(--ink);">“${formatHighlightPhrases(b6.text)}”</p>
                ${(b6.differences || []).length ? `
                  <div class="pt-2.5 border-t space-y-1" style="border-color:var(--blue-border);">
                    <div class="text-[11px] font-extrabold uppercase tracking-wider m6-label-b6">KHÁC GÌ SO VỚI CÂU CỦA BẠN</div>
                    <ul class="list-disc pl-5 text-xs sm:text-sm space-y-0.5" style="color:var(--ink-body);">${b6.differences.map((d) => `<li>${esc(d)}</li>`).join('')}</ul>
                  </div>
                ` : ''}
              </div>
              ${(b6.vocab || []).length ? `
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  ${b6.vocab.map((v) => `
                    <div class="m6-vocab-chip">
                      <div class="flex items-center justify-between gap-2">
                        <strong class="text-sm" style="color:var(--ink);">${esc(v.phrase)}</strong>
                        <button type="button" data-pron="${esc(v.phrase)}" class="m-play-btn is-sm shrink-0">▶</button>
                      </div>
                      <div class="text-xs" style="color:var(--ink-muted);">${esc(v.meaning || '')}</div>
                    </div>
                  `).join('')}
                </div>
              ` : ''}
            </div>
          ` : ''}

          ${b8List.length ? `
            <div class="space-y-4 pt-3 border-t" style="border-color:var(--border);">
              <div class="m-sec-head">
                <h3 class="m-sec-title">Bài mẫu Band 8.0</h3>
                <span class="m-sec-meta">2 hướng phát triển ý</span>
              </div>
              ${b8List.map((b) => `
                <div class="space-y-2.5">
                  <div class="m6-box is-b8 space-y-2.5">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                      <span class="text-[11px] font-extrabold uppercase tracking-wider m6-label-b8">${esc(b.title || 'BÀI MẪU BAND 8.0')}</span>
                      <button type="button" data-read="${esc((b.text || '').replace(/\*\*/g, ''))}" class="m-listen-btn">🔊 Nghe</button>
                    </div>
                    <p class="text-sm italic leading-relaxed" style="color:var(--ink);">“${formatHighlightPhrases(b.text)}”</p>
                  </div>
                  ${(b.vocab || []).length ? `
                    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                      ${b.vocab.map((v) => `
                        <div class="m6-vocab-chip">
                          <div class="flex items-center justify-between gap-2">
                            <strong class="text-sm" style="color:var(--ink);">${esc(v.phrase)}</strong>
                            <button type="button" data-pron="${esc(v.phrase)}" class="m-play-btn is-sm shrink-0">▶</button>
                          </div>
                          <div class="text-xs" style="color:var(--ink-muted);">${esc(v.meaning || '')}</div>
                        </div>
                      `).join('')}
                    </div>
                  ` : ''}
                </div>
              `).join('')}
            </div>
          ` : ''}
        </section>
      `);
    }

    if (qReports.length > 0) {
      modSections.push(`</div>`);
    }
    $('res-details-mount').innerHTML = modSections.join('');

    // Wire Per-Question Tab Switcher (Toàn bài <-> Q1 <-> Q2 <-> Q3 <-> Q4!)
    const qTabsWrap = $('m-q-tabs');
    const qPanelHolder = $('m-q-panel-holder');
    const allModulesWrap = $('m-all-modules-wrap');
    if (qTabsWrap && qPanelHolder && allModulesWrap) {
      qTabsWrap.querySelectorAll('[data-qtab]').forEach((tab) => {
        tab.addEventListener('click', () => {
          qTabsWrap.querySelectorAll('[data-qtab]').forEach((t) => t.classList.toggle('is-active', t === tab));
          const val = tab.dataset.qtab;
          if (val === 'all') {
            qPanelHolder.classList.add('hidden');
            allModulesWrap.classList.remove('hidden');
          } else {
            const qi = Number(val);
            allModulesWrap.classList.add('hidden');
            qPanelHolder.innerHTML = renderQuestionDetailCard(qReports[qi], qi);
            qPanelHolder.classList.remove('hidden');
            bindAccordions(qPanelHolder);
            qPanelHolder.querySelectorAll('[data-pron]').forEach((b) => b.addEventListener('click', () => speakText(b.dataset.pron, state.voiceAccent, 0.8)));
            qPanelHolder.querySelectorAll('[data-read]').forEach((b) => b.addEventListener('click', () => speakText(b.dataset.read, state.voiceAccent, 0.92)));
            qPanelHolder.querySelectorAll('[data-retry-q]').forEach((b) => b.addEventListener('click', () => {
              state.timerMode = 'practice';
              if ($('select-timer-mode')) $('select-timer-mode').value = 'practice';
              const pk = b.dataset.retryPart || 'part_1';
              state.examQueue = [{ kind: pk === 'part_2' ? 'longTurn' : 'ask', scored: true, partKey: pk, partLabel: pk.replace('_', ' ').toUpperCase(), subtitle: 'Single-question Practice Retry', question: b.dataset.retryQ, bullets: pk === 'part_2' ? (getSelectedTopic()?.part2?.bullets || []) : [], limitSec: pk === 'part_2' ? 120 : 45 }];
              state.currentIdx = 0; state.responses = {}; state.part2Notes = '';
              showView('exam');
              renderQuestion();
            }));
          }
        });
      });
    }

    function bindAccordions(scope) {
      if (!scope) return;
      scope.querySelectorAll('[data-acc-target]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const tgt = document.getElementById(btn.dataset.accTarget);
          if (!tgt) return;
          const open = tgt.classList.toggle('is-open');
          btn.classList.toggle('is-open', open);
        });
      });
    }
    bindAccordions($('res-summary-mount'));
    bindAccordions($('res-details-mount'));

    $('res-summary-mount').querySelectorAll('[data-pron]').forEach((b) => b.addEventListener('click', () => speakText(b.dataset.pron, state.voiceAccent, 0.82)));
    $('res-details-mount').querySelectorAll('[data-pron]').forEach((b) => b.addEventListener('click', () => speakText(b.dataset.pron, state.voiceAccent, 0.8)));
    $('res-details-mount').querySelectorAll('[data-read]').forEach((b) => b.addEventListener('click', () => speakText(b.dataset.read, state.voiceAccent, 0.92)));
    $('res-details-mount').querySelectorAll('[data-jump-fix]').forEach((b) => b.addEventListener('click', () => {
      document.getElementById('m5-fix-' + b.dataset.jumpFix)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }));
    const btnFixed = $('btn-m5-fixed');
    const btnRaw = $('btn-m5-raw');
    const m5Box = $('m5-transcript-box');
    const rawM5Text = esc(m5?.raw_transcript || '');
    const fixedM5Html = (() => {
      const segs = Array.isArray(m5?.annotated_segments) ? m5.annotated_segments : [];
      return segs.length
        ? segs.map((seg) => {
            if (seg.type === 'text') return esc(seg.text || '');
            if (seg.type === 'fix') return `<del class="diff-del">${esc(seg.wrong || '')}</del> <ins class="diff-ins">${esc(seg.right || '')}</ins><button type="button" class="diff-num" data-jump-fix="${esc(seg.id)}">${esc(seg.id)}</button>`;
            if (seg.type === 'pron') return `<span class="m-pron-err" title="Lỗi phát âm">${esc(seg.text || '')}</span>`;
            if (seg.type === 'good') return `<span class="m-good-span">${esc(seg.text || '')} <span class="m-good-tag">GOOD</span></span>`;
            if (seg.type === 'pause') return `<span class="m-pause-pill">|| ${esc(seg.sec)}s</span>`;
            return '';
          }).join('')
        : rawM5Text;
    })();
    const bindJumpBtns = () => {
      m5Box?.querySelectorAll('[data-jump-fix]').forEach((b) => b.addEventListener('click', () => {
        document.getElementById('m5-fix-' + b.dataset.jumpFix)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }));
    };
    if (btnFixed && m5Box) btnFixed.addEventListener('click', () => {
      reportTranscriptMode = 'fixed';
      m5Box.innerHTML = fixedM5Html;
      btnFixed.classList.add('is-active');
      btnRaw?.classList.remove('is-active');
      bindJumpBtns();
    });
    if (btnRaw && m5Box) btnRaw.addEventListener('click', () => {
      reportTranscriptMode = 'raw';
      m5Box.innerHTML = rawM5Text;
      btnRaw.classList.add('is-active');
      btnFixed?.classList.remove('is-active');
    });

    showView('results');
    if (hasOverallBand) {
      renderReportSilkAssets(false);
      animateBandCounter($('report-band-counter'), band, 700);
    }
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const poly = $('report-radar-poly');
        if (poly) { poly.classList.remove('is-init'); poly.classList.add('is-live'); }
      });
    });
    // Staggered reveal on result module cards (55ms cascade capped < 700ms)
    $('res-details-mount').querySelectorAll(':scope section.studio-card, :scope > .studio-card').forEach((card, i) => {
      card.style.setProperty('--stagger', String(Math.min(i, 10)));
      card.classList.add('m-stagger-item');
    });
    hydrateStickers($('results-view'));
    if (window.lucide) lucide.createIcons();
  }

  // ---------- Scroll Progress, Spotlight & Warm-up Bindings ----------
  function bindInteractivePolish() {
    const bar = $('scroll-progress');
    if (bar) {
      let ticking = false;
      const onScroll = () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
          const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
          const pct = Math.min(1, Math.max(0, window.scrollY / max));
          bar.style.transform = `scaleX(${pct.toFixed(4)})`;
          ticking = false;
        });
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    }

    document.querySelectorAll('.spotlight-card').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', `${Math.round(e.clientX - r.left)}px`);
        el.style.setProperty('--my', `${Math.round(e.clientY - r.top)}px`);
      }, { passive: true });
    });

    const spinBtn = $('btn-warmup-spin');
    if (spinBtn) spinBtn.addEventListener('click', () => renderWarmup(true));
    const hintBtn = $('btn-warmup-hint');
    if (hintBtn) hintBtn.addEventListener('click', () => $('warmup-hints-box')?.classList.toggle('hidden'));
    const listenBtn = $('btn-warmup-listen');
    if (listenBtn) listenBtn.addEventListener('click', () => speakText($('warmup-question')?.textContent || '', state.voiceAccent, 0.96));
  }

  // ---------- Modals ----------
  function openApi() {
    $('input-api-key').value = state.apiKey;
    $('select-api-model').value = migrateGeminiModel(state.model);
    if ($('input-groq-key')) $('input-groq-key').value = state.groqKey;
    if ($('select-groq-model')) $('select-groq-model').value = state.groqModel;
    if ($('chk-remember-key')) $('chk-remember-key').checked = Boolean(state.rememberKey);
    $('api-test-msg').classList.add('hidden');
    $('api-modal').classList.remove('hidden');
  }
  function closeApi() { $('api-modal').classList.add('hidden'); }
  function updateApiBadge() {
    const ok = Boolean(state.apiKey.trim() || state.groqKey.trim());
    const apiBtn = $('btn-open-api');
    if (apiBtn) apiBtn.classList.toggle('is-ready', ok);
    $('api-dot').className = 'vip-dot';
    $('api-label').textContent = state.apiKey.trim() ? 'API Ready' : (state.groqKey.trim() ? 'Groq Ready' : 'API Key');
  }
  function openHistory() { renderHistory(); $('history-backdrop').classList.remove('hidden'); $('history-drawer').classList.remove('translate-x-full'); }
  function closeHistory() { $('history-backdrop').classList.add('hidden'); $('history-drawer').classList.add('translate-x-full'); }

  // ---------- Events ----------
  function bindAll() {
    const ovBtn = $('vipOverallBtn'), ovPop = $('vipOverallPop'), ovWrap = $('vipOverallWrap');
    if (ovBtn && ovPop) {
      ovBtn.addEventListener('click', (e) => { e.stopPropagation(); const open = ovPop.classList.toggle('is-open'); ovBtn.setAttribute('aria-expanded', String(open)); });
      document.addEventListener('click', (e) => { if (ovWrap && !ovWrap.contains(e.target)) { ovPop.classList.remove('is-open'); ovBtn.setAttribute('aria-expanded', 'false'); } });
    }
    const vipNav = $('vipNavbar');
    if (vipNav) {
      const onVipScroll = () => vipNav.classList.toggle('is-scrolled', window.scrollY > 24);
      onVipScroll();
      window.addEventListener('scroll', onVipScroll, { passive: true });
    }
    $('btn-theme-toggle').addEventListener('click', () => applyTheme(state.theme === 'dark' ? 'light' : 'dark'));
    $('btn-home').addEventListener('click', () => { showView('dashboard'); window.scrollTo({ top: 0, behavior: 'smooth' }); });
    $('btn-hero-start').addEventListener('click', () => $('setup-section').scrollIntoView({ behavior: 'smooth' }));
    $('btn-back-dashboard').addEventListener('click', () => { window.speechSynthesis?.cancel(); showView('dashboard'); });
    $('btn-dismiss-alert').addEventListener('click', hideAlert);

    document.querySelectorAll('[data-nav="dashboard"]').forEach((b) => b.addEventListener('click', () => { showView('dashboard'); window.scrollTo({ top: 0, behavior: 'smooth' }); }));
    document.querySelectorAll('[data-nav="topics"]').forEach((b) => b.addEventListener('click', () => { showView('dashboard'); setTimeout(() => $('topics-section').scrollIntoView({ behavior: 'smooth' }), 40); }));
    document.querySelectorAll('[data-nav="history"]').forEach((b) => b.addEventListener('click', openHistory));
    $('btn-close-history').addEventListener('click', closeHistory);
    $('history-backdrop').addEventListener('click', closeHistory);

    $('btn-open-api').addEventListener('click', openApi);
    $('btn-close-api').addEventListener('click', closeApi);
    $('btn-test-api').addEventListener('click', async () => {
      const box = $('api-test-msg'); box.className = 'rounded-xl px-3.5 py-2.5 text-xs font-bold bg-slate-100 text-slate-700'; box.textContent = 'Testing...';
      const gKey = $('input-api-key').value.trim();
      const qKey = $('input-groq-key') ? $('input-groq-key').value.trim() : '';
      const msgs = [];
      let anyOk = false;
      if (gKey) {
        const rg = await window.GeminiEngine.testConnection(gKey, $('select-api-model').value);
        msgs.push((rg.ok ? '✓ ' : '✗ ') + rg.message);
        if (rg.ok) anyOk = true;
      }
      if (qKey && window.GroqEngine) {
        const rq = await window.GroqEngine.testConnection(qKey, $('select-groq-model').value);
        msgs.push((rq.ok ? '✓ ' : '✗ ') + rq.message);
        if (rq.ok) anyOk = true;
      }
      if (!msgs.length) {
        msgs.push('Please enter a Gemini or Groq API key first.');
      }
      box.className = `rounded-xl px-3.5 py-2.5 text-xs font-bold ${anyOk ? 'bg-blue-50 text-blue-700' : 'bg-rose-50 text-rose-700'}`;
      box.textContent = msgs.join(' | ');
    });
    $('btn-save-api').addEventListener('click', () => {
      state.apiKey = $('input-api-key').value.trim();
      state.model = migrateGeminiModel($('select-api-model').value);
      state.groqKey = $('input-groq-key') ? $('input-groq-key').value.trim() : '';
      state.groqModel = $('select-groq-model') ? $('select-groq-model').value : 'openai/gpt-oss-120b';
      state.rememberKey = Boolean($('chk-remember-key')?.checked);
      localStorage.setItem(KEYS.rememberKey, state.rememberKey ? '1' : '0');
      writeKey(KEYS.apiKey, state.apiKey, state.rememberKey);
      writeKey(KEYS.groqKey, state.groqKey, state.rememberKey);
      localStorage.setItem(KEYS.model, state.model);
      localStorage.setItem(KEYS.groqModel, state.groqModel);
      updateApiBadge();
      closeApi();
    });
    $('btn-clear-api').addEventListener('click', () => {
      state.apiKey = ''; state.groqKey = '';
      clearKey(KEYS.apiKey); clearKey(KEYS.groqKey);
      $('input-api-key').value = '';
      if ($('input-groq-key')) $('input-groq-key').value = '';
      updateApiBadge();
    });

    $('btn-demo-60')?.addEventListener('click', () => showReport(window.DEMO_REPORTS['6.0']));
    $('btn-demo-70').addEventListener('click', () => showReport(window.DEMO_REPORTS['7.0']));
    $('btn-demo-75').addEventListener('click', () => showReport(window.DEMO_REPORTS['7.5']));

    $('part-mode-group').querySelectorAll('.mode-pill').forEach((b) => b.addEventListener('click', () => {
      state.partMode = b.dataset.partMode;
      $('part-mode-group').querySelectorAll('.mode-pill').forEach((x) => x.classList.toggle('is-active', x === b));
    }));
    $('select-timer-mode').addEventListener('change', (e) => { state.timerMode = e.target.value; });
    $('select-voice-accent').addEventListener('change', (e) => { state.voiceAccent = e.target.value; });
    document.querySelectorAll('[data-topic-track]').forEach((b) => b.addEventListener('click', () => switchTopicTrack(b.dataset.topicTrack)));
    $('topic-search').addEventListener('input', (e) => { state.searchQuery = e.target.value; renderTopics(); });
    $('btn-random-topic').addEventListener('click', () => { const p = getFilteredTopics(); if (p.length) { state.selectedTopicId = p[Math.floor(Math.random() * p.length)].id; renderTopics(); } });

    // 4-Step Pre-Check Modal wiring for Real Exam (§4.2)
    let pcState = { mic: false, spk: false, key: false, meterRaf: null, meterCtx: null };
    const syncPcEnter = () => {
      const btn = $('btn-pc-enter');
      if (btn) btn.disabled = !(pcState.mic && pcState.spk && pcState.key);
    };
    const closePrecheck = () => {
      if (pcState.meterRaf) cancelAnimationFrame(pcState.meterRaf);
      if (pcState.meterCtx) { try { pcState.meterCtx.close(); } catch {} pcState.meterCtx = null; }
      $('precheck-modal')?.classList.add('hidden');
    };
    const enterExamRoom = () => {
      state.examQueue = buildQueue(getSelectedTopic(), state.partMode);
      state.currentIdx = 0; state.responses = {}; state.part2Notes = '';
      state.partAskedRepeat = {}; state.part2Nudged = false;
      state.surpriseQuestions = []; state.surprisePromise = null;
      showView('exam');
      renderQuestion();
    };
    const openPrecheck = () => {
      pcState = { mic: false, spk: false, key: false, meterRaf: null, meterCtx: null };
      ['pc-step-mic', 'pc-step-spk', 'pc-step-key'].forEach((id) => $(id)?.classList.remove('is-ok'));
      if ($('pc-mic-badge')) $('pc-mic-badge').textContent = 'Chưa kiểm';
      if ($('pc-spk-badge')) $('pc-spk-badge').textContent = 'Chưa xác nhận';
      if ($('pc-key-badge')) $('pc-key-badge').textContent = 'Chưa kiểm';
      if ($('pc-mic-bar')) $('pc-mic-bar').style.width = '0%';
      syncPcEnter();
      $('precheck-modal')?.classList.remove('hidden');
    };
    $('btn-close-precheck')?.addEventListener('click', closePrecheck);
    $('btn-pc-cancel')?.addEventListener('click', closePrecheck);
    $('btn-pc-open-key')?.addEventListener('click', () => { closePrecheck(); openApi(); });
    $('btn-pc-mic')?.addEventListener('click', async () => {
      try {
        const s = await ensureMic();
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) { pcState.mic = true; $('pc-mic-badge').textContent = 'Đã cấp quyền'; $('pc-step-mic').classList.add('is-ok'); syncPcEnter(); return; }
        const ctx = new AC(); pcState.meterCtx = ctx;
        const an = ctx.createAnalyser(); an.fftSize = 256;
        ctx.createMediaStreamSource(s).connect(an);
        const buf = new Uint8Array(an.frequencyBinCount);
        const tick = () => {
          if ($('precheck-modal')?.classList.contains('hidden')) return;
          an.getByteTimeDomainData(buf);
          let sum = 0; for (let i = 0; i < buf.length; i++) { const v = (buf[i] - 128) / 128; sum += v * v; }
          const rms = Math.sqrt(sum / buf.length);
          const pct = Math.min(100, Math.round(rms * 520));
          if ($('pc-mic-bar')) $('pc-mic-bar').style.width = `${pct}%`;
          if (rms > 0.025 && !pcState.mic) {
            pcState.mic = true;
            if ($('pc-mic-badge')) $('pc-mic-badge').textContent = '✓ Mic ổn định';
            $('pc-step-mic')?.classList.add('is-ok');
            syncPcEnter();
          }
          pcState.meterRaf = requestAnimationFrame(tick);
        };
        tick();
      } catch (err) {
        if ($('pc-mic-badge')) $('pc-mic-badge').textContent = 'Bị chặn / Lỗi';
        showAlert(`Không truy cập được micro: ${err.message}. Hãy kiểm tra biểu tượng ổ khoá trên thanh địa chỉ.`);
      }
    });
    $('btn-pc-listen')?.addEventListener('click', () => speakText('Good morning. My name is Anna, and I will be your examiner today.', state.voiceAccent, 0.96));
    $('btn-pc-confirm-spk')?.addEventListener('click', () => {
      pcState.spk = true;
      if ($('pc-spk-badge')) $('pc-spk-badge').textContent = '✓ Đã nghe rõ';
      $('pc-step-spk')?.classList.add('is-ok');
      syncPcEnter();
    });
    $('btn-pc-key')?.addEventListener('click', async () => {
      if (!state.apiKey.trim()) { if ($('pc-key-badge')) $('pc-key-badge').textContent = 'Chưa nhập Key'; return; }
      if ($('pc-key-badge')) $('pc-key-badge').textContent = 'Đang thử...';
      const r = await window.GeminiEngine.testConnection(state.apiKey, state.model);
      if (r.ok) {
        pcState.key = true;
        if ($('pc-key-badge')) $('pc-key-badge').textContent = '✓ ' + r.message;
        $('pc-step-key')?.classList.add('is-ok');
      } else {
        if ($('pc-key-badge')) $('pc-key-badge').textContent = '✗ ' + r.message;
      }
      syncPcEnter();
    });
    $('btn-pc-enter')?.addEventListener('click', () => {
      closePrecheck();
      enterExamRoom();
    });

    $('btn-start-speaking').addEventListener('click', async () => {
      hideAlert();
      state.timerMode = $('select-timer-mode').value;
      state.voiceAccent = $('select-voice-accent').value;
      if (state.timerMode === 'real') {
        openPrecheck();
        return;
      }
      try { await ensureMic(); } catch {}
      enterExamRoom();
    });

    $('btn-exit-exam').addEventListener('click', async () => {
      if (state.timerMode === 'real' && state.examActive) {
        if (!window.confirm('Bạn muốn kết thúc bài Real Exam ngay bây giờ? Thoát giữa chừng sẽ mất bài đang thi.')) return;
      }
      await stopRecWait(); clearTimers(); releaseMic(); window.speechSynthesis?.cancel(); showView('dashboard');
    });
    $('btn-replay-q').addEventListener('click', () => {
      const it = state.examQueue[state.currentIdx];
      if (!it) return;
      if (state.timerMode === 'real') {
        if (it.partKey === 'part_2' || state.partAskedRepeat[state.currentIdx]) return;
        state.partAskedRepeat[state.currentIdx] = true;
        $('btn-replay-q').disabled = true;
        $('btn-replay-q').textContent = 'Repeated';
      }
      speakText(it.question);
    });

    // §4.10 & §6.6 Accessibility: beforeunload warning, Esc closes modals, Practice Space & Ctrl+Enter
    window.addEventListener('beforeunload', (e) => {
      if (state.examActive && state.timerMode === 'real') {
        e.preventDefault();
        e.returnValue = '';
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeApi();
        closeHistory();
        closePrecheck();
        if (!$('groq-fallback-modal')?.classList.contains('hidden')) $('btn-fb-wait')?.click();
        return;
      }
      if (!state.examActive || state.timerMode !== 'practice') return;
      const tag = (document.activeElement?.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || tag === 'button') return;
      if (e.code === 'Space') {
        e.preventDefault();
        if (state.isRecording) stopRecWait(); else startRec();
      } else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        $('btn-next-q')?.click();
      }
    });
    $('part2-notes').addEventListener('input', (e) => { state.part2Notes = e.target.value; });
    $('btn-skip-prep').addEventListener('click', () => { clearTimers(); $('prep-badge').textContent = 'PREP DONE'; startRec(); });
    $('btn-record-toggle').addEventListener('click', () => {
      if (state.isRecording) {
        const curItem = state.examQueue[state.currentIdx];
        if (state.timerMode === 'real' && curItem && curItem.kind === 'longTurn' && state.speakSeconds < 60 && !state.part2Nudged) {
          state.part2Nudged = true;
          $('rec-status-text').textContent = 'Can you tell me a little more about that?';
          speakText('Can you tell me a little more about that?', state.voiceAccent, 0.96);
          return;
        }
        stopRecWait();
      } else {
        startRec();
      }
    });

    $('btn-prev-q').addEventListener('click', async () => {
      if (state.isTransitioning || state.currentIdx <= 0) return;
      state.isTransitioning = true; try { await stopRecWait(); state.currentIdx -= 1; renderQuestion(); } finally { state.isTransitioning = false; }
    });
    $('btn-next-q').addEventListener('click', async () => {
      if (state.isTransitioning) return;
      state.isTransitioning = true;
      try {
        if (state.currentIdx < state.examQueue.length - 1) { await stopRecWait(); state.currentIdx += 1; renderQuestion(); }
        else { await submitGrading(); }
      } finally { state.isTransitioning = false; }
    });

  }

  function mountWaveBackdrops() {
    const src = document.querySelector('.lower-studio-band .code-wave-layer');
    if (!src) return;
    ['exam-wave-slot', 'results-wave-slot'].forEach((slotId, idx) => {
      const slot = $(slotId);
      if (!slot || slot.children.length > 0) return;
      const html = src.innerHTML
        .replace(/wBlueTop/g, `wBlueTop_${idx}`)
        .replace(/wRedTop/g, `wRedTop_${idx}`)
        .replace(/wBlueBot/g, `wBlueBot_${idx}`)
        .replace(/wRedBot/g, `wRedBot_${idx}`);
      slot.innerHTML = html;
    });
  }

  // ---------- Boot ----------
  mountWaveBackdrops();
  applyTheme(state.theme);
  updateApiBadge();
  renderBentoTracker();
  updateTrackSwitcherUI();
  renderCategoryChips();
  renderTopics();
  renderHistory();
  renderWarmup(false);
  bindAll();
  bindInteractivePolish();
  hydrateStickers(document);
  window.HeroLofiBg?.mount?.(document.querySelector('.hero-sky-band'), {
    theme: state.theme,
    mood: 'normal',
    level: 1
  });
  window.HeroCharacter?.mount?.($('hero-char-mount'), {
    accentSelectId: 'select-voice-accent',
    wordsMountEl: document.querySelector('.hero-sky-band'),
    onMoodChange: (info) => syncVipMood(info?.mood)
  });
  syncVipMood('normal');
  syncVipOverall();
  window.HeroCharacter?.setTheme?.(state.theme);
  if (!greetingTimerId) greetingTimerId = setInterval(refreshGreeting, 60000);
  if (window.lucide) lucide.createIcons();
})();
