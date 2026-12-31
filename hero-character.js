/* ==========================================================================
   Study IELTS With Long -- Interactive 10-Expression Hero Character Engine
   Pure English copy, musical Web Audio SFX, locale-matched English TTS,
   eye-rig pupil tracking, spring physics, and scoped 60fps FX overlay.
   ========================================================================== */
(function () {
  'use strict';

  var CW = 480;
  var CH = 600;
  var DPR = 2;
  var CROSSFADE_MS = 170;

  var STORAGE_SFX = 'siwl_hero_sfx';
  var STORAGE_VOICE = 'siwl_hero_voice';

  var DEFAULT_KEYS = [
    'normal',
    'happy_1', 'happy_2', 'happy_3',
    'angry_1', 'angry_2', 'angry_3',
    'sad_1', 'sad_2', 'sad_3'
  ];

  var MOOD_LABELS = {
    normal:  'CALM',
    happy_1: 'HAPPY',
    happy_2: 'HAPPY',
    happy_3: 'HAPPY',
    angry_1: 'STRICT',
    angry_2: 'STRICT',
    angry_3: 'STRICT',
    sad_1:   'BLUE',
    sad_2:   'BLUE',
    sad_3:   'BLUE'
  };

  /* Floating background IELTS terms (100% English, 2 parallax layers) */
  var HERO_WORDS_BACK = [
    { text: 'COHERENCE',         left: 3,  top: 12, size: 0.78, alpha: 0.22, depth: 0.55, rot: -2.0, phase: 0.0 },
    { text: 'LEXICAL RESOURCE',  left: 24, top: 7,  size: 0.72, alpha: 0.18, depth: 0.42, rot:  1.0, phase: 0.9 },
    { text: 'COLLOCATION',       left: 48, top: 10, size: 0.76, alpha: 0.20, depth: 0.50, rot: -1.0, phase: 1.7 },
    { text: 'PARAPHRASE',        left: 85, top: 14, size: 0.74, alpha: 0.21, depth: 0.48, rot:  2.0, phase: 2.5 },
    { text: 'FLUENCY',           left: 2,  top: 42, size: 0.86, alpha: 0.19, depth: 0.60, rot:  1.5, phase: 3.1 },
    { text: 'PRONUNCIATION',     left: 88, top: 44, size: 0.70, alpha: 0.18, depth: 0.45, rot: -1.5, phase: 3.9 },
    { text: 'TASK ACHIEVEMENT',  left: 3,  top: 80, size: 0.70, alpha: 0.19, depth: 0.52, rot: -1.0, phase: 4.6 },
    { text: 'CONNECTED SPEECH',  left: 25, top: 88, size: 0.74, alpha: 0.20, depth: 0.44, rot:  1.0, phase: 5.2 },
    { text: 'INTONATION',        left: 47, top: 84, size: 0.80, alpha: 0.21, depth: 0.58, rot: -1.5, phase: 0.4 },
    { text: 'CAMBRIDGE',         left: 86, top: 78, size: 0.78, alpha: 0.20, depth: 0.46, rot:  1.5, phase: 1.3 },
    { text: 'NATURAL FLOW',      left: 55, top: 26, size: 0.68, alpha: 0.15, depth: 0.38, rot:  1.0, phase: 2.2 },
    { text: 'BAND 8.0+',         left: 54, top: 66, size: 0.82, alpha: 0.22, depth: 0.62, rot: -2.0, phase: 3.5 }
  ];

  var HERO_WORDS_FRONT = [
    { text: 'SPEAKING PART 2',    left: 6,  top: 23, size: 0.72, alpha: 0.17, depth: 0.85, rot: -1.0, phase: 0.6 },
    { text: 'SHADOWING',          left: 37, top: 15, size: 0.78, alpha: 0.16, depth: 0.95, rot:  1.5, phase: 1.9 },
    { text: 'DISCOURSE MARKERS',  left: 80, top: 27, size: 0.68, alpha: 0.16, depth: 0.90, rot: -1.0, phase: 2.8 },
    { text: 'IDIOMATIC LANGUAGE', left: 7,  top: 65, size: 0.70, alpha: 0.17, depth: 0.88, rot:  1.0, phase: 3.7 },
    { text: 'STRESS & RHYTHM',    left: 38, top: 90, size: 0.72, alpha: 0.17, depth: 0.92, rot: -1.0, phase: 4.4 },
    { text: 'FULL RANGE',         left: 85, top: 60, size: 0.74, alpha: 0.18, depth: 0.96, rot:  1.5, phase: 5.0 },
    { text: 'CLEAR ARTICULATION', left: 17, top: 93, size: 0.68, alpha: 0.15, depth: 0.82, rot: -1.5, phase: 1.1 },
    { text: 'BAND 8.5',           left: 79, top: 89, size: 0.82, alpha: 0.21, depth: 1.05, rot:  2.0, phase: 2.4 }
  ];

  var WORD_MOOD_COLORS = {
    light: {
      normal: 'rgba(37, 99, 235, 0.72)',
      happy:  'rgba(180, 120, 10, 0.74)',
      angry:  'rgba(190, 24, 58, 0.74)',
      sad:    'rgba(79, 70, 229, 0.72)'
    },
    dark: {
      normal: 'rgba(147, 197, 253, 0.74)',
      happy:  'rgba(253, 224, 71, 0.74)',
      angry:  'rgba(251, 113, 133, 0.74)',
      sad:    'rgba(165, 180, 252, 0.74)'
    }
  };

  /* 50 crisp British/International English IELTS Speaking quotes (5 per pose) */
  var IELTS_QUOTES = {
    normal: [
      'Deep breath, clear posture, steady pace. Let us aim for natural fluency today.',
      'In Part 1, answer directly first, then add one concrete detail or quick example.',
      'Pause briefly to think instead of rushing. Thoughtful rhythm always beats pure speed.',
      'Use linking phrases like "to be honest" and "having said that" naturally, not mechanically.',
      'Paraphrase the question with your own phrasing to show flexible vocabulary straight away.'
    ],
    happy_1: [
      'Nice warmth in your tone. That kind of natural energy lifts your delivery immediately.',
      'Great instinct using "on the whole" there -- it frames your answer like a native speaker.',
      'Smooth sentence stress! Let the key nouns and verbs carry the rhythm.',
      'Crisp pronunciation on those final /s/ endings. Keep that accuracy flowing!',
      'Brilliant start. One strong personal detail beats three vague textbook points.'
    ],
    happy_2: [
      'Spot-on collocation! "Strike a balance" sounds effortless and genuinely Band 7+.',
      'Your Part 2 story has a clear beginning, turning point, and reflection. Love that arc!',
      'That subtle shift in intonation just made your answer ten times more engaging.',
      'Impressive self-correction -- calm, instant, and completely natural in real speech.',
      'You are varying tense smoothly between past habit and present view. Keep soaring!'
    ],
    happy_3: [
      'Pure Band 8+ confidence! Idiomatic, composed, and crystal clear from first word to last.',
      'Outstanding discourse control -- every clause builds cleanly on the previous thought.',
      'That lexical precision was gold. You did not repeat the prompt once!',
      'Your connected speech sounds genuinely British-natural. Examiner smiles guaranteed!',
      'Electric momentum! Remember this exact flow when you walk into the exam room.'
    ],
    angry_1: [
      'Careful with those final /ed/ endings -- "worked" and "decided" need distinct beats.',
      'Too many "ums" in a row. Silence for half a second sounds far more authoritative.',
      'Stop reciting a memorised script. Examiners spot canned answers within five seconds.',
      'Answer the actual question asked, not the topic you wish had appeared.',
      'Watch singular and plural agreement -- tiny slips add up faster than you think.'
    ],
    angry_2: [
      'Do not end a Part 3 answer after one sentence! Give a reason, an example, and a contrast.',
      'Drop "very good" and "very big" right now. Upgrade to "compelling", "substantial", or "vital".',
      'Your intonation flattened out. Stress the contrast words so the examiner can follow you!',
      'Running out of time in Part 2? Always move to your reflection before the buzzer hits.',
      'Rushing does not equal fluency. Slow down by ten percent and articulate every syllable!'
    ],
    angry_3: [
      'Enough filler words! Replace "like, you know, basically" with one crisp, deliberate pause.',
      'Zero eye contact and monotone grammar? Stand tall and deliver that opinion like you mean it!',
      'Do NOT switch tenses mid-anecdote. Pick past simple, lock it in, and own the timeline.',
      'You cannot bluff Part 3 with vague slogans. Give real-world evidence right this second.',
      'No shortcuts today! Pronounce every consonant cluster cleanly and push past your comfort zone.'
    ],
    sad_1: [
      'Forgotten a word mid-sentence? It happens to everyone -- just explain around it calmly.',
      'Tongue feeling heavy today? Even five gentle minutes of shadowing still builds fluency.',
      'A small grammar slip does not ruin your band score. Breathe and keep the story moving.',
      'Low energy happens on long study days. Try one short Part 1 warm-up with no pressure.',
      'Stuck on a Part 2 cue card? Describe the setting first and let memory catch up.'
    ],
    sad_2: [
      'Progress in speaking feels invisible until one day a full sentence clicks effortlessly.',
      'Do not beat yourself up over a bumpy take. Every awkward recording trims a future mistake.',
      'Still staring at the record button? Just say your first honest thought -- perfection comes later.',
      'Comparing your pace to fluent podcasts only stings. Compare yourself to last month instead.',
      'Even seasoned speakers hesitate under a timer. You are allowed to pause and regroup.'
    ],
    sad_3: [
      'Nobody skips the clumsy phase of mastering a language. Stay kind to your own voice.',
      'When your mind goes completely blank, fall back on "Well, I have never thought about that deeply..."',
      'Bad practice sessions still count. Showing up on a rainy day builds real exam resilience.',
      'Take a sip of water, drop your shoulders, and give yourself one softer, slower second try.',
      'I am right here whenever you are ready. One calm sentence is enough to begin again.'
    ]
  };

  /* Clean inline SVG icons (no external icon library dependency) */
  var SVG_SFX_ON =
    '<svg class="icon-on" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>' +
      '<path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>' +
      '<path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>' +
    '</svg>';

  var SVG_SFX_OFF =
    '<svg class="icon-off" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>' +
      '<line x1="23" y1="9" x2="17" y2="15"></line>' +
      '<line x1="17" y1="9" x2="23" y2="15"></line>' +
    '</svg>';

  var SVG_VOICE_ON =
    '<svg class="icon-on" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"></path>' +
      '<path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>' +
      '<line x1="12" y1="19" x2="12" y2="22"></line>' +
    '</svg>';

  var SVG_VOICE_OFF =
    '<svg class="icon-off" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<line x1="2" y1="2" x2="22" y2="22"></line>' +
      '<path d="M18.89 13.23A7.12 7.12 0 0 0 19 12v-2"></path>' +
      '<path d="M5 10v2a7 7 0 0 0 12 5"></path>' +
      '<path d="M15 9.34V5a3 3 0 0 0-5.68-1.33"></path>' +
      '<path d="M9 9v3a3 3 0 0 0 5.12 2.12"></path>' +
      '<line x1="12" y1="19" x2="12" y2="22"></line>' +
    '</svg>';

  function parsePoseKey(poseKey) {
    if (poseKey === 'normal') return { mood: 'normal', level: 1 };
    var parts = String(poseKey).split('_');
    var mood = parts[0] || 'normal';
    var lv = parseInt(parts[1], 10);
    if (isNaN(lv) || lv < 1) lv = 1;
    if (lv > 3) lv = 3;
    return { mood: mood, level: lv };
  }

  function readStorage(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  function writeStorage(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (e) {}
  }

  function formatClock() {
    var d = new Date();
    var h = String(d.getHours());
    var m = String(d.getMinutes());
    if (h.length < 2) h = '0' + h;
    if (m.length < 2) m = '0' + m;
    return h + ':' + m;
  }

  /* Resolve the locale code from the app's voice accent <select> */
  function resolveAccentLocale(selectEl) {
    if (!selectEl) return 'en-GB';
    var raw = String(selectEl.value || '').trim().toLowerCase();
    if (!raw && selectEl.options && selectEl.selectedIndex >= 0) {
      raw = String(selectEl.options[selectEl.selectedIndex].text || '').toLowerCase();
    }
    if (raw.indexOf('en-au') !== -1 || raw.indexOf('au') !== -1 || raw.indexOf('aussie') !== -1 || raw.indexOf('australian') !== -1) {
      return 'en-AU';
    }
    if (raw.indexOf('en-us') !== -1 || raw.indexOf('us') !== -1 || raw.indexOf('american') !== -1) {
      return 'en-US';
    }
    if (raw.indexOf('en-gb') !== -1 || raw.indexOf('gb') !== -1 || raw.indexOf('uk') !== -1 || raw.indexOf('british') !== -1) {
      return 'en-GB';
    }
    if (/^en-[a-z]{2}$/i.test(raw)) {
      return raw.slice(0, 3) + raw.slice(3).toUpperCase();
    }
    return 'en-GB';
  }

  function pickEnglishVoice(voices, locale) {
    if (!voices || !voices.length) return null;
    var target = locale.toLowerCase();
    var exact = voices.filter(function (v) {
      return String(v.lang || '').toLowerCase().replace('_', '-') === target;
    });
    var pool = exact.length ? exact : voices.filter(function (v) {
      return String(v.lang || '').toLowerCase().indexOf(target.split('-')[0]) === 0 &&
             String(v.lang || '').toLowerCase().indexOf(target.split('-')[1] || '') !== -1;
    });
    if (!pool.length) {
      pool = voices.filter(function (v) {
        return /^en\b/i.test(String(v.lang || ''));
      });
    }
    if (!pool.length) return null;

    var preferredPattern = /(natural|neural|google|serena|daniel|kate|martha|libby|sonia|ryan|samantha|aria|jenny|karen|catherine)/i;
    var best = pool.find(function (v) { return preferredPattern.test(v.name || ''); });
    return best || pool[0];
  }

  var activeInstance = null;

  function createInstance(containerEl, options) {
    if (!containerEl) return null;
    var opts = options || {};
    var accentSelectId = opts.accentSelectId || 'select-voice-accent';
    var clockElId = opts.clockElId || 'hero-clock';
    var wordsMountEl = opts.wordsMountEl || null;
    var onMoodChange = typeof opts.onMoodChange === 'function' ? opts.onMoodChange : null;

    var data = window.HERO_CHAR_DATA || null;
    var poseKeys = (data && Array.isArray(data.keys) && data.keys.length === 10)
      ? data.keys.slice()
      : DEFAULT_KEYS.slice();
    var eyeRigs = (data && data.eyeRigs) ? data.eyeRigs : {};
    var poseUris = (data && data.poseUris) ? data.poseUris : {};

    var initialTheme = (document.documentElement.getAttribute('data-theme') === 'dark') ? 'dark' : 'light';
    var reducedMotionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

    var state = {
      poseKey: 'normal',
      prevPoseKey: 'normal',
      mood: 'normal',
      level: 1,
      theme: initialTheme,
      active: true,
      paused: false,
      inViewport: true,
      docHidden: Boolean(document.hidden),
      reducedMotion: reducedMotionQuery ? reducedMotionQuery.matches : false,
      sfxEnabled: readStorage(STORAGE_SFX) !== '0',
      voiceEnabled: readStorage(STORAGE_VOICE) === '1',
      speaking: false,
      destroyed: false,

      transitionStart: 0,
      transitionDur: CROSSFADE_MS,
      mouseX: window.innerWidth * 0.5,
      mouseY: window.innerHeight * 0.35,
      gazeX: 0,
      gazeY: 0,
      tiltX: 0,
      tiltY: 0,
      saccadeX: 0,
      saccadeY: 0,
      nextSaccade: 0,
      lastActiveTime: performance.now(),
      blinkStart: -1000,
      nextBlink: performance.now() + 2600,
      bounceY: 0,
      bounceVel: 0,
      squash: 0,
      squashVel: 0,
      impulseRotZ: 0,
      impulseRotZVel: 0,
      shakeUntil: 0,
      shakeAmp: 0,
      wordParallaxX: 0,
      wordParallaxY: 0,

      lastQuoteMap: {},
      lastQuoteText: '',
      typeTimer: null,
      clockTimer: null,
      rafId: 0
    };

    /* Check whether clockElId already exists elsewhere in the document */
    var externalClockEl = clockElId ? document.getElementById(clockElId) : null;
    if (externalClockEl && containerEl.contains(externalClockEl)) {
      externalClockEl = null;
    }

    /* Build clean semantic DOM inside containerEl (ZERO mood/level switcher buttons!) */
    containerEl.innerHTML = '';
    var stage = document.createElement('div');
    stage.className = 'hero-char-stage is-mood-normal is-lv-1 is-theme-' + state.theme;
    stage.setAttribute('data-mood', 'normal');
    stage.setAttribute('data-level', '1');
    stage.setAttribute('data-pose', 'normal');
    stage.setAttribute('data-theme', state.theme);
    stage.setAttribute('data-speaking', 'false');

    var halo = document.createElement('div');
    halo.className = 'hero-char-halo';
    halo.setAttribute('aria-hidden', 'true');

    var controls = document.createElement('div');
    controls.className = 'hero-char-controls';

    var btnSfx = document.createElement('button');
    btnSfx.type = 'button';
    btnSfx.className = 'hero-icon-btn';
    btnSfx.setAttribute('data-role', 'sfx');
    btnSfx.setAttribute('aria-label', 'Toggle sound effects');
    btnSfx.setAttribute('title', 'Sound effects');
    btnSfx.innerHTML = SVG_SFX_ON + SVG_SFX_OFF;

    var btnVoice = document.createElement('button');
    btnVoice.type = 'button';
    btnVoice.className = 'hero-icon-btn';
    btnVoice.setAttribute('data-role', 'voice');
    btnVoice.setAttribute('aria-label', 'Toggle English voice reading');
    btnVoice.setAttribute('title', 'Read quotes aloud in English');
    btnVoice.innerHTML = SVG_VOICE_ON + SVG_VOICE_OFF;

    controls.appendChild(btnSfx);
    controls.appendChild(btnVoice);

    var bubble = document.createElement('button');
    bubble.type = 'button';
    bubble.className = 'hero-char-bubble';
    bubble.setAttribute('aria-live', 'polite');
    bubble.setAttribute('title', 'Click for another IELTS tip');
    var bubbleText = document.createElement('span');
    bubbleText.className = 'hero-char-bubble-text';
    bubble.appendChild(bubbleText);

    var rigEl = document.createElement('div');
    rigEl.className = 'hero-char-rig';
    rigEl.id = 'hero-char-rig';
    rigEl.setAttribute('role', 'button');
    rigEl.setAttribute('tabindex', '0');
    rigEl.setAttribute('aria-label', 'Interactive IELTS companion');

    var canvas = document.createElement('canvas');
    canvas.id = 'hero-char-canvas';
    canvas.width = CW * DPR;
    canvas.height = CH * DPR;
    canvas.setAttribute('aria-hidden', 'true');
    rigEl.appendChild(canvas);

    var fxCanvas = document.createElement('canvas');
    fxCanvas.className = 'hero-char-fx';
    fxCanvas.setAttribute('aria-hidden', 'true');

    /* No mood/level pill bar over the desk wave (clean seamless Hero) */
    var moodPill = null;
    var clockEl = null;

    stage.appendChild(halo);
    stage.appendChild(controls);
    stage.appendChild(bubble);
    stage.appendChild(rigEl);
    stage.appendChild(fxCanvas);
    containerEl.appendChild(stage);

    /* Mount 2 parallax layers of 100% English IELTS terms */
    function buildWordsLayer(className, items, itemClass) {
      var layer = document.createElement('div');
      layer.className = 'hero-words-layer ' + className;
      layer.setAttribute('aria-hidden', 'true');
      var nodes = [];
      for (var i = 0; i < items.length; i++) {
        var cfg = items[i];
        var span = document.createElement('span');
        span.className = 'hero-word-item ' + itemClass;
        span.textContent = cfg.text;
        span.style.left = cfg.left + '%';
        span.style.top = cfg.top + '%';
        span.style.fontSize = cfg.size + 'rem';
        span.style.opacity = String(cfg.alpha);
        span.style.transform = 'translate3d(0, 0, 0) rotate(' + cfg.rot + 'deg)';
        span.setAttribute('data-depth', String(cfg.depth));
        layer.appendChild(span);
        nodes.push({ el: span, cfg: cfg });
      }
      return { layer: layer, nodes: nodes };
    }

    var wordsBackBuilt = buildWordsLayer('hero-words-back', HERO_WORDS_BACK, 'hero-word-back');
    var wordsFrontBuilt = buildWordsLayer('hero-words-front', HERO_WORDS_FRONT, 'hero-word-front');
    var wordsBackLayer = wordsBackBuilt.layer;
    var wordsFrontLayer = wordsFrontBuilt.layer;
    var wordsNodes = wordsBackBuilt.nodes.concat(wordsFrontBuilt.nodes);

    var wordsHost = (wordsMountEl && wordsMountEl.nodeType === 1) ? wordsMountEl : stage;
    if (wordsHost === stage) {
      stage.insertBefore(wordsBackLayer, stage.firstChild);
      stage.insertBefore(wordsFrontLayer, bubble);
    } else {
      wordsHost.insertBefore(wordsFrontLayer, wordsHost.firstChild);
      wordsHost.insertBefore(wordsBackLayer, wordsHost.firstChild);
    }

    function syncWordsMood() {
      var palette = WORD_MOOD_COLORS[state.theme] || WORD_MOOD_COLORS.light;
      var tint = palette[state.mood] || palette.normal;
      var layers = [wordsBackLayer, wordsFrontLayer];
      for (var i = 0; i < layers.length; i++) {
        var lyr = layers[i];
        lyr.classList.remove(
          'is-mood-normal', 'is-mood-happy', 'is-mood-angry', 'is-mood-sad',
          'is-theme-light', 'is-theme-dark'
        );
        lyr.classList.add('is-mood-' + state.mood, 'is-theme-' + state.theme);
        lyr.setAttribute('data-mood', state.mood);
        lyr.setAttribute('data-theme', state.theme);
        lyr.style.setProperty('--hero-word-tint', tint);
        lyr.style.color = tint;
      }
    }

    /* Canvas contexts + offscreen crossfade buffers */
    var ctx = canvas.getContext('2d');
    var fxCtx = fxCanvas.getContext('2d');
    var bufA = document.createElement('canvas');
    var bufB = document.createElement('canvas');
    bufA.width = bufB.width = CW * DPR;
    bufA.height = bufB.height = CH * DPR;
    var ctxA = bufA.getContext('2d');
    var ctxB = bufB.getContext('2d');

    var fxWidth = 400;
    var fxHeight = 480;
    var fxDpr = 1;

    /* Particle pools scoped to stage */
    var particles = [];
    var raindrops = [];
    var ripples = [];
    var shockwaves = [];

    /* Preload all 10 WebP RGBA sprites */
    var poseImgs = {};
    poseKeys.forEach(function (key) {
      var uri = poseUris[key];
      if (!uri) return;
      var img = new Image();
      img.decoding = 'async';
      img.onload = function () {
        if (state.destroyed) return;
        if (typeof img.decode === 'function') {
          img.decode().catch(function () {});
        }
        if (key === state.poseKey && !state.rafId) {
          renderStaticFrame(performance.now());
        }
      };
      img.src = uri;
      poseImgs[key] = img;
    });

    /* Musical Web Audio Engine (lazy init, smooth envelopes, zero clipping) */
    var audioCtx = null;

    function getAudioCtx() {
      if (state.destroyed) return null;
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      if (!audioCtx) {
        try {
          audioCtx = new Ctx();
        } catch (e) {
          return null;
        }
      }
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(function () {});
      }
      return audioCtx;
    }

    function scheduleTone(ac, dest, type, startTime, freqStart, freqEnd, dur, peakGain, attack) {
      var osc = ac.createOscillator();
      var gain = ac.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, startTime);
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), startTime + dur);
      }
      var atk = attack || 0.014;
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(peakGain, startTime + atk);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(startTime);
      osc.stop(startTime + dur + 0.025);
    }

    function playSound(mood, lv) {
      if (!state.sfxEnabled) return;
      var ac = getAudioCtx();
      if (!ac) return;
      try {
        var now = ac.currentTime;
        var master = ac.createGain();
        master.gain.setValueAtTime(0.85, now);
        master.connect(ac.destination);

        if (mood === 'normal') {
          /* Warm marimba/sine-triangle fifth chime: G4 -> D5 */
          scheduleTone(ac, master, 'triangle', now, 392.00, 392.00, 0.24, 0.068, 0.010);
          scheduleTone(ac, master, 'sine', now, 783.99, 783.99, 0.14, 0.016, 0.008);
          scheduleTone(ac, master, 'triangle', now + 0.085, 587.33, 587.33, 0.34, 0.062, 0.012);
          scheduleTone(ac, master, 'sine', now + 0.085, 1174.66, 1174.66, 0.18, 0.014, 0.008);
        } else if (mood === 'happy') {
          /* Sparkling ascending major-7th / pentatonic arpeggio scaled by level */
          var notes = lv === 1
            ? [523.25, 659.25, 783.99]
            : (lv === 2 ? [523.25, 659.25, 783.99, 987.77] : [523.25, 659.25, 783.99, 987.77, 1174.66]);
          var step = 0.062;
          for (var i = 0; i < notes.length; i++) {
            var t0 = now + i * step;
            var nFreq = notes[i];
            scheduleTone(ac, master, 'triangle', t0, nFreq, nFreq, 0.28 + i * 0.04, 0.052, 0.009);
            scheduleTone(ac, master, 'sine', t0, nFreq * 2, nFreq * 2, 0.18, 0.015 + lv * 0.003, 0.006);
          }
        } else if (mood === 'angry') {
          /* Punchy low-pass filtered sawtooth + triangle brass-tom accent */
          var filter = ac.createBiquadFilter();
          filter.type = 'lowpass';
          filter.Q.setValueAtTime(2.6 + lv * 0.7, now);
          filter.frequency.setValueAtTime(860 + lv * 120, now);
          filter.frequency.exponentialRampToValueAtTime(175, now + 0.24 + lv * 0.05);
          filter.connect(master);

          var dur = 0.24 + lv * 0.06;
          var startHz = 175 + lv * 12;
          var endHz = 92 - lv * 6;
          scheduleTone(ac, filter, 'sawtooth', now, startHz, endHz, dur, 0.058 + lv * 0.008, 0.012);
          scheduleTone(ac, filter, 'triangle', now, startHz * 0.5, endHz * 0.5, dur, 0.068, 0.010);
          if (lv >= 2) {
            scheduleTone(ac, filter, 'sawtooth', now + 0.075, startHz * 0.88, endHz * 0.85, dur * 0.85, 0.040, 0.010);
          }
        } else if (mood === 'sad') {
          /* Gentle descending minor-9th soft-sine/triangle piano sigh */
          var sigh = lv === 1
            ? [349.23, 329.63, 261.63]
            : (lv === 2 ? [349.23, 329.63, 261.63, 220.00] : [329.63, 293.66, 246.94, 196.00]);
          var sStep = 0.115;
          for (var j = 0; j < sigh.length; j++) {
            var st = now + j * sStep;
            var sFreq = sigh[j];
            scheduleTone(ac, master, 'sine', st, sFreq, sFreq * 0.992, 0.48 + j * 0.08, 0.042, 0.032);
            scheduleTone(ac, master, 'triangle', st, sFreq * 0.5, sFreq * 0.496, 0.36, 0.016, 0.030);
          }
        }
      } catch (e) {}
    }

    /* English Speech Synthesis TTS synced to #select-voice-accent */
    function setSpeakingFlag(val) {
      state.speaking = val;
      stage.classList.toggle('is-speaking', val);
      stage.setAttribute('data-speaking', val ? 'true' : 'false');
    }

    function cancelSpeech() {
      if ('speechSynthesis' in window) {
        try { window.speechSynthesis.cancel(); } catch (e) {}
      }
      setSpeakingFlag(false);
    }

    function speakEnglish(text, mood, lv) {
      if (!state.voiceEnabled || !('speechSynthesis' in window) || !text) return;
      try {
        window.speechSynthesis.cancel();
        var selectEl = document.getElementById(accentSelectId);
        var locale = resolveAccentLocale(selectEl);
        var u = new SpeechSynthesisUtterance(text);
        u.lang = locale;
        var voices = window.speechSynthesis.getVoices() || [];
        var chosen = pickEnglishVoice(voices, locale);
        if (chosen) {
          u.voice = chosen;
          u.lang = chosen.lang || locale;
        }
        u.rate = mood === 'angry'
          ? (1.03 + lv * 0.03)
          : (mood === 'happy' ? (1.01 + lv * 0.02) : (mood === 'sad' ? (0.87 - lv * 0.02) : 0.98));
        u.pitch = mood === 'happy'
          ? (1.04 + lv * 0.03)
          : (mood === 'sad' ? (0.88 - lv * 0.02) : (mood === 'angry' ? (0.93 - lv * 0.02) : 1.0));
        u.volume = 0.92;
        u.onstart = function () { if (!state.destroyed) setSpeakingFlag(true); };
        u.onend = function () { if (!state.destroyed) setSpeakingFlag(false); };
        u.onerror = function () { if (!state.destroyed) setSpeakingFlag(false); };
        window.speechSynthesis.speak(u);
      } catch (e) {
        setSpeakingFlag(false);
      }
    }

    function warmVoices() {
      if ('speechSynthesis' in window) {
        try { window.speechSynthesis.getVoices(); } catch (e) {}
      }
    }
    warmVoices();

    /* Sync toggle buttons + inline SVG icon state */
    function syncButtons() {
      btnSfx.classList.toggle('is-active', state.sfxEnabled);
      btnSfx.classList.toggle('is-muted', !state.sfxEnabled);
      btnSfx.setAttribute('aria-pressed', state.sfxEnabled ? 'true' : 'false');
      var sfxOnIcon = btnSfx.querySelector('.icon-on');
      var sfxOffIcon = btnSfx.querySelector('.icon-off');
      if (sfxOnIcon) {
        sfxOnIcon.toggleAttribute('hidden', !state.sfxEnabled);
        sfxOnIcon.style.display = state.sfxEnabled ? '' : 'none';
      }
      if (sfxOffIcon) {
        sfxOffIcon.toggleAttribute('hidden', state.sfxEnabled);
        sfxOffIcon.style.display = state.sfxEnabled ? 'none' : '';
      }

      btnVoice.classList.toggle('is-active', state.voiceEnabled);
      btnVoice.classList.toggle('is-muted', !state.voiceEnabled);
      btnVoice.setAttribute('aria-pressed', state.voiceEnabled ? 'true' : 'false');
      var vOnIcon = btnVoice.querySelector('.icon-on');
      var vOffIcon = btnVoice.querySelector('.icon-off');
      if (vOnIcon) {
        vOnIcon.toggleAttribute('hidden', !state.voiceEnabled);
        vOnIcon.style.display = state.voiceEnabled ? '' : 'none';
      }
      if (vOffIcon) {
        vOffIcon.toggleAttribute('hidden', state.voiceEnabled);
        vOffIcon.style.display = state.voiceEnabled ? 'none' : '';
      }
    }

    /* Update stage classes and data attributes strictly on the mounted stage */
    function syncStageState() {
      stage.classList.remove(
        'is-mood-normal', 'is-mood-happy', 'is-mood-angry', 'is-mood-sad',
        'is-lv-1', 'is-lv-2', 'is-lv-3',
        'is-theme-light', 'is-theme-dark'
      );
      stage.classList.add('is-mood-' + state.mood, 'is-lv-' + state.level, 'is-theme-' + state.theme);
      stage.setAttribute('data-mood', state.mood);
      stage.setAttribute('data-level', String(state.level));
      stage.setAttribute('data-pose', state.poseKey);
      stage.setAttribute('data-theme', state.theme);
      if (moodPill) moodPill.textContent = MOOD_LABELS[state.poseKey] || MOOD_LABELS.normal;
      syncWordsMood();
      if (window.HeroLofiBg && typeof window.HeroLofiBg.setMood === 'function') {
        window.HeroLofiBg.setMood(state.mood, state.level);
      }
    }

    function updateClock() {
      if (clockEl) clockEl.textContent = formatClock();
    }

    /* Quote picker + typewriter speech bubble */
    function pickQuote(poseKey) {
      var list = IELTS_QUOTES[poseKey] || IELTS_QUOTES.normal;
      var lastIdx = state.lastQuoteMap[poseKey];
      var idx = Math.floor(Math.random() * list.length);
      if (list.length > 1 && idx === lastIdx) {
        idx = (idx + 1) % list.length;
      }
      state.lastQuoteMap[poseKey] = idx;
      return list[idx];
    }

    function say(text, durationMs, shouldSpeak) {
      if (state.typeTimer) {
        clearInterval(state.typeTimer);
        state.typeTimer = null;
      }
      bubble.classList.add('is-visible');
      state.lastQuoteText = text;

      if (state.reducedMotion) {
        bubbleText.textContent = text;
      } else {
        var idx = 0;
        var step = text.length > 68 ? 2 : 1;
        bubbleText.innerHTML = '<span class="caret"></span>';
        state.typeTimer = setInterval(function () {
          if (state.destroyed) {
            clearInterval(state.typeTimer);
            state.typeTimer = null;
            return;
          }
          idx = Math.min(text.length, idx + step);
          if (idx >= text.length) {
            bubbleText.textContent = text;
            clearInterval(state.typeTimer);
            state.typeTimer = null;
          } else {
            var safe = text.slice(0, idx)
              .replace(/&/g, '&amp;')
              .replace(/</g, '&lt;')
              .replace(/>/g, '&gt;');
            bubbleText.innerHTML = safe + '<span class="caret"></span>';
          }
        }, 16);
      }

      if (shouldSpeak !== false) {
        speakEnglish(text, state.mood, state.level);
      }
    }

    /* Eye rig drawing (matches reference formulas cleanly at DPR 2) */
    function traceEyePath(c, pts, blinkClose) {
      var p = pts.map(function (pt) { return [pt[0] * DPR, pt[1] * DPR]; });
      var upper = [p[1], p[2], p[3]].map(function (pt, i) {
        var botY = [p[7][1], p[6][1], p[5][1]][i];
        return [pt[0], pt[1] + (botY - pt[1]) * blinkClose];
      });
      c.beginPath();
      c.moveTo(p[0][0], p[0][1]);
      c.quadraticCurveTo(upper[0][0], upper[0][1], upper[1][0], upper[1][1]);
      c.quadraticCurveTo(upper[2][0], upper[2][1], p[4][0], p[4][1]);
      c.quadraticCurveTo(p[5][0], p[5][1], p[6][0], p[6][1]);
      c.quadraticCurveTo(p[7][0], p[7][1], p[0][0], p[0][1]);
      c.closePath();
    }

    function drawStar(c, x, y, r, color) {
      c.save();
      c.fillStyle = color;
      c.translate(x, y);
      c.beginPath();
      for (var i = 0; i < 4; i++) {
        var a = (i * Math.PI) / 2;
        c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        c.lineTo(Math.cos(a + Math.PI / 4) * (r * 0.34), Math.sin(a + Math.PI / 4) * (r * 0.34));
      }
      c.closePath();
      c.fill();
      c.restore();
    }

    function renderPoseWithEyes(targetCtx, poseKey, gazeX, gazeY, blinkClose, t) {
      var im = poseImgs[poseKey];
      targetCtx.clearRect(0, 0, CW * DPR, CH * DPR);
      if (!im || !im.complete || !im.naturalWidth) return;

      targetCtx.imageSmoothingEnabled = true;
      targetCtx.imageSmoothingQuality = 'high';
      targetCtx.drawImage(im, 0, 0, CW * DPR, CH * DPR);

      var rig = eyeRigs[poseKey];
      if (!rig) return;
      var st = rig.style;
      var isRedEye = (st === 'red' || st === 'blaze');

      [rig.eyeL, rig.eyeR].forEach(function (eye) {
        if (!eye || !eye.pts) return;
        var cx = eye.cx * DPR;
        var cy = eye.cy * DPR;
        var r = eye.r * DPR;

        if (!isRedEye && blinkClose > 0.78) {
          targetCtx.save();
          traceEyePath(targetCtx, eye.pts, 0);
          targetCtx.clip();
          targetCtx.fillStyle = rig.lidSkin;
          targetCtx.fillRect(cx - r * 4, cy - r * 3, r * 8, r * 6);
          targetCtx.restore();

          targetCtx.save();
          targetCtx.strokeStyle = 'rgba(38, 22, 24, 0.85)';
          targetCtx.lineWidth = 2.4;
          targetCtx.lineCap = 'round';
          var p0 = [eye.pts[0][0] * DPR, eye.pts[0][1] * DPR];
          var p4 = [eye.pts[4][0] * DPR, eye.pts[4][1] * DPR];
          var midY = (st === 'happy' || st === 'starry')
            ? (eye.pts[2][1] * DPR + cy) * 0.48
            : (eye.pts[6][1] * DPR + cy) * 0.52;
          targetCtx.beginPath();
          targetCtx.moveTo(p0[0], p0[1]);
          targetCtx.quadraticCurveTo(cx, midY, p4[0], p4[1]);
          targetCtx.stroke();
          targetCtx.restore();
          return;
        }

        targetCtx.save();
        traceEyePath(targetCtx, eye.pts, isRedEye ? 0 : blinkClose);
        targetCtx.clip();

        if (!isRedEye) {
          var scG = targetCtx.createLinearGradient(cx, cy - r * 1.1, cx, cy + r * 0.9);
          scG.addColorStop(0, '#dad2d2');
          scG.addColorStop(0.4, '#f7f5f4');
          scG.addColorStop(1, st === 'teary' ? '#e5f0ff' : '#ede7e5');
          targetCtx.fillStyle = scG;
          targetCtx.fillRect(cx - r * 4, cy - r * 3, r * 8, r * 6);

          var ix = cx + gazeX * eye.maxDX * DPR;
          var iy = cy + gazeY * eye.maxDY * DPR;
          var iG = targetCtx.createRadialGradient(ix, iy, r * 0.14, ix, iy, r * 1.05);
          if (st === 'starry') {
            iG.addColorStop(0, '#1d100a');
            iG.addColorStop(0.46, '#5c3416');
            iG.addColorStop(0.84, '#a16207');
            iG.addColorStop(1, '#2a160c');
          } else {
            iG.addColorStop(0, '#120c0e');
            iG.addColorStop(0.48, '#2b1b19');
            iG.addColorStop(0.84, '#4e342c');
            iG.addColorStop(1, '#1e1214');
          }
          targetCtx.fillStyle = iG;
          targetCtx.beginPath();
          targetCtx.arc(ix, iy, r * 1.04, 0, Math.PI * 2);
          targetCtx.fill();

          if (st === 'starry') {
            var sr = r * (0.42 + Math.sin(t * 0.015) * 0.09);
            drawStar(targetCtx, ix - r * 0.12, iy - r * 0.14, sr, '#fef08a');
            targetCtx.fillStyle = 'rgba(255, 255, 255, 0.92)';
            targetCtx.beginPath();
            targetCtx.arc(ix + r * 0.28, iy + r * 0.22, r * 0.16, 0, Math.PI * 2);
            targetCtx.fill();
          } else {
            targetCtx.fillStyle = 'rgba(255, 255, 255, 0.92)';
            targetCtx.beginPath();
            targetCtx.arc(ix - r * 0.28, iy - r * 0.30, r * 0.24, 0, Math.PI * 2);
            targetCtx.fill();
            targetCtx.fillStyle = 'rgba(255, 255, 255, 0.48)';
            targetCtx.beginPath();
            targetCtx.arc(ix + r * 0.26, iy + r * 0.24, r * 0.13, 0, Math.PI * 2);
            targetCtx.fill();
          }

          if (st === 'teary') {
            var shimmer = 0.65 + Math.sin(t * 0.008) * 0.18;
            var tG = targetCtx.createLinearGradient(cx, cy + r * 0.12, cx, cy + r * 1.1);
            tG.addColorStop(0, 'rgba(215, 238, 255, 0)');
            tG.addColorStop(1, 'rgba(225, 244, 255, ' + shimmer.toFixed(2) + ')');
            targetCtx.fillStyle = tG;
            targetCtx.fillRect(cx - r * 4, cy + r * 0.1, r * 8, r * 1.2);
          }

          var shG = targetCtx.createLinearGradient(cx, cy - r * 1.15, cx, cy - r * 0.1);
          shG.addColorStop(0, 'rgba(42, 22, 24, 0.46)');
          shG.addColorStop(1, 'rgba(42, 22, 24, 0)');
          targetCtx.fillStyle = shG;
          targetCtx.fillRect(cx - r * 4, cy - r * 1.4, r * 8, r * 1.35);
        } else {
          /* Glowing red/blaze eyes tracking cursor */
          var pulse = 0.88 + Math.sin(t * 0.024) * 0.12;
          var scR = targetCtx.createRadialGradient(cx, cy, r * 0.2, cx, cy, r * 3.0);
          scR.addColorStop(0, st === 'blaze' ? '#ffe4e4' : '#f7e2e2');
          scR.addColorStop(1, st === 'blaze' ? '#b91c1c' : '#c79e9e');
          targetCtx.fillStyle = scR;
          targetCtx.fillRect(cx - r * 4, cy - r * 3, r * 8, r * 6);

          var rix = cx + gazeX * eye.maxDX * DPR;
          var riy = cy + gazeY * eye.maxDY * DPR;
          var ir = r * (st === 'blaze' ? 1.08 : 1.02) * pulse;
          var rG = targetCtx.createRadialGradient(rix, riy, ir * 0.08, rix, riy, ir * 1.16);
          rG.addColorStop(0, st === 'blaze' ? '#fffbe0' : '#ffd28e');
          rG.addColorStop(0.32, '#ff2436');
          rG.addColorStop(0.78, '#b8091a');
          rG.addColorStop(1, '#4d040c');
          targetCtx.fillStyle = rG;
          targetCtx.beginPath();
          targetCtx.arc(rix, riy, ir * 1.12, 0, Math.PI * 2);
          targetCtx.fill();

          targetCtx.fillStyle = 'rgba(255, 250, 215, 0.92)';
          targetCtx.beginPath();
          targetCtx.arc(rix - ir * 0.22, riy - ir * 0.24, ir * 0.20, 0, Math.PI * 2);
          targetCtx.fill();
        }
        targetCtx.restore();

        var p = eye.pts.map(function (pt) { return [pt[0] * DPR, pt[1] * DPR]; });
        targetCtx.save();
        targetCtx.strokeStyle = isRedEye ? 'rgba(42, 10, 14, 0.92)' : 'rgba(34, 20, 22, 0.85)';
        targetCtx.lineWidth = 2.4;
        targetCtx.lineCap = 'round';
        targetCtx.beginPath();
        targetCtx.moveTo(p[0][0], p[0][1]);
        targetCtx.quadraticCurveTo(p[1][0], p[1][1], p[2][0], p[2][1]);
        targetCtx.quadraticCurveTo(p[3][0], p[3][1], p[4][0], p[4][1]);
        targetCtx.stroke();
        targetCtx.restore();
      });
    }

    function resizeFx() {
      var rect = stage.getBoundingClientRect();
      var w = Math.max(200, Math.round(rect.width || containerEl.clientWidth || 380));
      var h = Math.max(240, Math.round(rect.height || containerEl.clientHeight || 460));
      fxDpr = Math.min(window.devicePixelRatio || 1, 2);
      fxWidth = w;
      fxHeight = h;
      fxCanvas.width = Math.round(w * fxDpr);
      fxCanvas.height = Math.round(h * fxDpr);
      if (fxCtx) {
        fxCtx.setTransform(fxDpr, 0, 0, fxDpr, 0, 0);
      }
    }

    function getCanvasBoxInStage() {
      var sRect = stage.getBoundingClientRect();
      var cRect = canvas.getBoundingClientRect();
      return {
        left: cRect.left - sRect.left,
        top: cRect.top - sRect.top,
        width: cRect.width || fxWidth,
        height: cRect.height || fxHeight
      };
    }

    function getFaceCenterInStage() {
      var box = getCanvasBoxInStage();
      return {
        x: box.left + box.width * 0.50,
        y: box.top + box.height * 0.31
      };
    }

    function spawnBurst(cx, cy, count, palette, shape, level) {
      for (var i = 0; i < count; i++) {
        var ang = Math.random() * Math.PI * 2;
        var spd = 1.6 + Math.random() * (3.2 + level * 1.4);
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 1.4,
          size: 3.8 + Math.random() * (2.2 + level * 0.8),
          life: 1,
          decay: 0.018 + Math.random() * 0.018,
          color: palette[i % palette.length],
          shape: shape
        });
      }
      shockwaves.push({
        x: cx,
        y: cy,
        r: 14,
        maxR: 96 + level * 32,
        life: 1,
        color: palette[0]
      });
    }

    function clearFxCanvas() {
      if (fxCtx) {
        fxCtx.clearRect(0, 0, fxWidth, fxHeight);
      }
    }

    function renderStaticFrame(t) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      renderPoseWithEyes(ctx, state.poseKey, state.gazeX, state.gazeY, 0, t || 0);
      rigEl.style.transform = 'translate3d(0, 0, 0)';
      wordsBackLayer.style.transform = 'translate3d(0, 0, 0)';
      wordsFrontLayer.style.transform = 'translate3d(0, 0, 0)';
      clearFxCanvas();
    }

    function applyPose(nextKey, optionsObj) {
      var opt = optionsObj || {};
      var now = performance.now();
      var parsed = parsePoseKey(nextKey);
      var changed = (state.poseKey !== nextKey);

      if (changed) {
        state.prevPoseKey = state.poseKey;
        state.poseKey = nextKey;
        state.transitionStart = now;
      }
      state.mood = parsed.mood;
      state.level = parsed.level;
      state.lastActiveTime = now;

      syncStageState();

      if (opt.torque) {
        state.impulseRotZVel += opt.torque;
      }

      if (opt.triggerEffects !== false && !state.reducedMotion) {
        var fc = getFaceCenterInStage();
        if (parsed.mood === 'angry') {
          state.shakeUntil = now + 220 + parsed.level * 110;
          state.shakeAmp = 2.8 + parsed.level * 3.2;
          state.bounceVel = -4.8 - parsed.level * 2.0;
          state.squashVel = -0.055 - parsed.level * 0.02;
          spawnBurst(fc.x, fc.y, 10 + parsed.level * 7, ['#ff2a3c', '#ff9500', '#fde047'], 'square', parsed.level);
        } else if (parsed.mood === 'happy') {
          state.bounceVel = -6.4 - parsed.level * 2.4;
          state.squashVel = 0.068 + parsed.level * 0.02;
          spawnBurst(fc.x, fc.y - 12, 12 + parsed.level * 7, ['#f59e0b', '#fde047', '#3b82f6', '#ffffff'], 'star', parsed.level);
        } else if (parsed.mood === 'sad') {
          state.bounceVel = 3.0 + parsed.level * 1.2;
          state.squashVel = -0.04 - parsed.level * 0.012;
          spawnBurst(fc.x, fc.y + 8, 6 + parsed.level * 3, ['#60a5fa', '#93c5fd'], 'square', parsed.level);
        } else {
          state.bounceVel = -3.8;
          state.squashVel = 0.045;
        }
      }

      var quote = opt.quote || pickQuote(nextKey);
      say(quote, opt.bubbleMs || (parsed.mood === 'angry' && parsed.level === 3 ? 5800 : 5000), opt.speak !== false);
      if (opt.sound !== false) {
        playSound(parsed.mood, parsed.level);
      }

      if (onMoodChange) {
        try {
          onMoodChange({
            poseKey: state.poseKey,
            mood: state.mood,
            level: state.level,
            label: MOOD_LABELS[state.poseKey] || MOOD_LABELS.normal
          });
        } catch (e) {}
      }

      if (state.reducedMotion || !state.rafId) {
        renderStaticFrame(now);
      }
    }

    /* Strictly pick a random key different from state.poseKey */
    function triggerRandom(torque) {
      if (state.destroyed) return state.poseKey;
      var candidates = poseKeys.filter(function (k) { return k !== state.poseKey; });
      if (!candidates.length) candidates = poseKeys.slice();
      var nextKey = candidates[Math.floor(Math.random() * candidates.length)];
      if (nextKey === state.poseKey && candidates.length > 1) {
        nextKey = candidates[0];
      }
      applyPose(nextKey, { torque: torque || 0, triggerEffects: true, speak: true, sound: true });
      return nextKey;
    }

    /* Main 60fps loop (auto-paused when hidden, offscreen, inactive, or reduced motion) */
    function loop(t) {
      state.rafId = 0;
      if (!shouldRun()) return;

      var cRect = canvas.getBoundingClientRect();
      var fcx = cRect.left + cRect.width * 0.50;
      var fcy = cRect.top + cRect.height * 0.31;

      /* Natural idle micro-saccades after 2.8s without pointer movement */
      var targetX;
      var targetY;
      if (t - state.lastActiveTime > 2800) {
        if (t > state.nextSaccade) {
          state.saccadeX = (Math.random() - 0.5) * 1.1;
          state.saccadeY = (Math.random() - 0.5) * 0.55;
          state.nextSaccade = t + 1400 + Math.random() * 2400;
        }
        targetX = state.saccadeX;
        targetY = state.saccadeY;
      } else {
        var dx = (state.mouseX - fcx) / Math.max(220, window.innerWidth * 0.35);
        var dy = (state.mouseY - fcy) / Math.max(200, window.innerHeight * 0.35);
        targetX = Math.max(-1, Math.min(1, dx));
        targetY = Math.max(-1, Math.min(1, dy));
      }

      state.gazeX += (targetX - state.gazeX) * 0.24;
      state.gazeY += (targetY - state.gazeY) * 0.24;
      state.wordParallaxX += (targetX - state.wordParallaxX) * 0.06;
      state.wordParallaxY += (targetY - state.wordParallaxY) * 0.06;
      state.tiltY += (targetX * 8.5 - state.tiltY) * 0.11;
      state.tiltX += (-targetY * 6.0 - state.tiltX) * 0.11;

      /* Subtle parallax drift on floating English IELTS word layers */
      var wbx = (-state.wordParallaxX * 11) + Math.sin(t * 0.00052) * 5;
      var wby = (-state.wordParallaxY * 7) + Math.cos(t * 0.00041) * 3.5;
      var wfx = (state.wordParallaxX * 17) + Math.cos(t * 0.00068) * 7;
      var wfy = (state.wordParallaxY * 11) + Math.sin(t * 0.00054) * 4.5;
      wordsBackLayer.style.transform = 'translate3d(' + wbx.toFixed(1) + 'px, ' + wby.toFixed(1) + 'px, 0)';
      wordsFrontLayer.style.transform = 'translate3d(' + wfx.toFixed(1) + 'px, ' + wfy.toFixed(1) + 'px, 0)';
      for (var wi = 0; wi < wordsNodes.length; wi++) {
        var wn = wordsNodes[wi];
        var wCfg = wn.cfg;
        var driftY = Math.sin(t * (0.00055 + wCfg.depth * 0.00025) + wCfg.phase) * (3.5 + wCfg.depth * 3.0);
        var driftX = Math.cos(t * (0.00040 + wCfg.depth * 0.00018) + wCfg.phase) * (2.0 + wCfg.depth * 2.0);
        wn.el.style.transform =
          'translate3d(' + driftX.toFixed(1) + 'px, ' + driftY.toFixed(1) + 'px, 0) rotate(' + wCfg.rot + 'deg)';
      }

      /* Spring bounce + squash + click torque physics */
      state.bounceVel += (0 - state.bounceY) * 0.17;
      state.bounceVel *= 0.72;
      state.bounceY += state.bounceVel;

      state.squashVel += (0 - state.squash) * 0.18;
      state.squashVel *= 0.70;
      state.squash += state.squashVel;

      state.impulseRotZVel += (0 - state.impulseRotZ) * 0.16;
      state.impulseRotZVel *= 0.76;
      state.impulseRotZ += state.impulseRotZVel;

      var sx = 0;
      var sy = 0;
      if (t < state.shakeUntil || (state.mood === 'angry' && state.level === 3)) {
        var amp = t < state.shakeUntil ? state.shakeAmp : 2.1;
        sx = (Math.random() - 0.5) * amp * 2;
        sy = (Math.random() - 0.5) * amp * 2;
      }

      var breathSpeed = state.mood === 'angry'
        ? (0.008 + state.level * 0.002)
        : (state.mood === 'happy' ? (0.0045 + state.level * 0.0012) : (state.mood === 'sad' ? 0.0018 : 0.0028));
      var breathAmp = state.mood === 'angry'
        ? (2.8 + state.level * 0.7)
        : (state.mood === 'happy' ? (3.2 + state.level * 1.1) : (state.mood === 'sad' ? 2.1 : 2.8));
      var breath = Math.sin(t * breathSpeed) * breathAmp;
      var swayZ = Math.sin(t * 0.0014) * (state.mood === 'happy' ? 1.25 : 0.55) + state.impulseRotZ;
      var scaleX = 1 - state.squash * 0.45;
      var scaleY = 1 + state.squash * 0.45;

      rigEl.style.transform =
        'translate3d(' + sx.toFixed(1) + 'px, ' + (breath + state.bounceY + sy).toFixed(1) + 'px, 0) ' +
        'rotateX(' + state.tiltX.toFixed(2) + 'deg) rotateY(' + state.tiltY.toFixed(2) + 'deg) rotateZ(' + swayZ.toFixed(2) + 'deg) ' +
        'scale(' + scaleX.toFixed(3) + ', ' + scaleY.toFixed(3) + ')';

      /* Natural blink (slower when sad, disabled on red/blaze eyes) */
      var blinkClose = 0;
      var curRig = eyeRigs[state.poseKey];
      var curStyle = curRig ? curRig.style : 'calm';
      if (curStyle !== 'red' && curStyle !== 'blaze') {
        var blinkDur = state.mood === 'sad' ? 240 : 165;
        if (t > state.nextBlink) {
          state.blinkStart = t;
          state.nextBlink = t + (state.mood === 'sad' ? 3100 : 2500) + Math.random() * 2800;
        }
        var dt = t - state.blinkStart;
        if (dt >= 0 && dt < blinkDur) {
          blinkClose = Math.sin((dt / blinkDur) * Math.PI);
        }
      }

      /* Smooth 170ms eased crossfade using bufA / bufB */
      var rawProg = Math.min(1, (t - state.transitionStart) / state.transitionDur);
      var easedProg = 1 - Math.pow(1 - rawProg, 3);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      var prevImg = poseImgs[state.prevPoseKey];
      var nextImg = poseImgs[state.poseKey];
      if (
        rawProg < 1 &&
        state.prevPoseKey !== state.poseKey &&
        prevImg && prevImg.complete && prevImg.naturalWidth > 0 &&
        nextImg && nextImg.complete && nextImg.naturalWidth > 0
      ) {
        renderPoseWithEyes(ctxA, state.prevPoseKey, state.gazeX, state.gazeY, blinkClose, t);
        renderPoseWithEyes(ctxB, state.poseKey, state.gazeX, state.gazeY, blinkClose, t);
        ctx.globalAlpha = 1 - easedProg;
        ctx.drawImage(bufA, 0, 0);
        ctx.globalAlpha = easedProg;
        ctx.drawImage(bufB, 0, 0);
        ctx.globalAlpha = 1;
      } else {
        renderPoseWithEyes(ctx, state.poseKey, state.gazeX, state.gazeY, blinkClose, t);
      }

      /* Local scoped FX canvas (subtle on daylight sky & crisp in dark mode) */
      var box = getCanvasBoxInStage();
      var isLight = (state.theme === 'light');
      fxCtx.clearRect(0, 0, fxWidth, fxHeight);

      /* Subtle anime speedlines only at Happy/Angry Lv 3 */
      if ((state.mood === 'angry' || state.mood === 'happy') && state.level === 3) {
        var scx = box.left + box.width * 0.5;
        var scy = box.top + box.height * 0.36;
        var maxR = Math.hypot(fxWidth, fxHeight) * 0.55;
        var lineCount = 22;
        fxCtx.save();
        fxCtx.strokeStyle = state.mood === 'angry'
          ? (isLight ? 'rgba(225, 29, 72, 0.14)' : 'rgba(255, 82, 96, 0.18)')
          : (isLight ? 'rgba(245, 158, 11, 0.16)' : 'rgba(253, 224, 71, 0.16)');
        fxCtx.lineWidth = 1.6;
        for (var i = 0; i < lineCount; i++) {
          var ang = (i / lineCount) * Math.PI * 2 + Math.sin(t * 0.008 + i) * 0.025;
          var r1 = maxR * (0.58 + ((i * 37 + Math.floor(t * 0.05)) % 17) * 0.015);
          fxCtx.beginPath();
          fxCtx.moveTo(scx + Math.cos(ang) * r1, scy + Math.sin(ang) * r1);
          fxCtx.lineTo(scx + Math.cos(ang) * maxR, scy + Math.sin(ang) * maxR);
          fxCtx.stroke();
        }
        fxCtx.restore();
      }

      /* Eye glow aura at Angry Lv 2/3 */
      if (state.mood === 'angry' && state.level >= 2 && curRig) {
        [curRig.eyeL, curRig.eyeR].forEach(function (e) {
          if (!e) return;
          var ex = box.left + (e.cx / CW) * box.width;
          var ey = box.top + (e.cy / CH) * box.height;
          var rad = (state.level === 3 ? 24 : 15) + Math.sin(t * 0.028) * 4;
          var g = fxCtx.createRadialGradient(ex, ey, 1, ex, ey, rad);
          g.addColorStop(0, 'rgba(255, 240, 160, 0.48)');
          g.addColorStop(0.45, 'rgba(255, 32, 48, 0.36)');
          g.addColorStop(1, 'rgba(255, 0, 20, 0)');
          fxCtx.fillStyle = g;
          fxCtx.beginPath();
          fxCtx.arc(ex, ey, rad, 0, Math.PI * 2);
          fxCtx.fill();
        });
      }

      /* Continuous mood particles */
      if (state.mood === 'angry' && particles.length < 48 && Math.random() < 0.11 * state.level) {
        particles.push({
          x: box.left + box.width * (0.12 + Math.random() * 0.76),
          y: box.top + box.height * (0.18 + Math.random() * 0.60),
          vx: (Math.random() - 0.5) * 1.1,
          vy: -1.6 - Math.random() * (1.4 + state.level * 0.6),
          size: 3.4 + Math.random() * 2.2,
          life: 1,
          decay: 0.022 + Math.random() * 0.015,
          color: Math.random() > 0.35 ? '#f43f5e' : '#f59e0b',
          shape: 'square'
        });
      } else if (state.mood === 'happy' && particles.length < 44 && Math.random() < 0.10 * state.level) {
        particles.push({
          x: box.left + box.width * (0.10 + Math.random() * 0.80),
          y: box.top + box.height * (0.10 + Math.random() * 0.58),
          vx: (Math.random() - 0.5) * 0.9,
          vy: -1.1 - Math.random() * (1.0 + state.level * 0.5),
          size: 4.0 + Math.random() * (2.2 + state.level * 1.0),
          life: 1,
          decay: 0.017 + Math.random() * 0.014,
          color: Math.random() > 0.35 ? '#f59e0b' : (isLight ? '#0b5cff' : '#93c5fd'),
          shape: 'star'
        });
      } else if (state.mood === 'sad') {
        var maxDrops = state.level * 16;
        for (var k = 0; k < state.level; k++) {
          if (raindrops.length < maxDrops && Math.random() < 0.38) {
            raindrops.push({
              x: Math.random() * (fxWidth + 60),
              y: -16,
              len: 10 + state.level * 3 + Math.random() * 8,
              vy: 4.8 + state.level * 1.8 + Math.random() * 2.2,
              vx: -0.85
            });
          }
        }
      }

      /* Update raindrops & floor ripples */
      var floorY = fxHeight - 44;
      for (var ri = raindrops.length - 1; ri >= 0; ri--) {
        var rd = raindrops[ri];
        rd.x += rd.vx;
        rd.y += rd.vy;
        if (rd.y > floorY || state.mood !== 'sad') {
          if (state.mood === 'sad' && rd.y > floorY && Math.random() < 0.45) {
            ripples.push({ x: rd.x, y: floorY - Math.random() * 8, rx: 2, life: 1 });
          }
          raindrops.splice(ri, 1);
          continue;
        }
        fxCtx.strokeStyle = isLight
          ? 'rgba(11, 92, 255, ' + (0.20 + state.level * 0.08).toFixed(2) + ')'
          : 'rgba(147, 197, 253, ' + (0.24 + state.level * 0.09).toFixed(2) + ')';
        fxCtx.lineWidth = 1.4;
        fxCtx.beginPath();
        fxCtx.moveTo(rd.x, rd.y);
        fxCtx.lineTo(rd.x + rd.vx * 2.0, rd.y + rd.len);
        fxCtx.stroke();
      }

      for (var rp = ripples.length - 1; rp >= 0; rp--) {
        var rip = ripples[rp];
        rip.rx += 0.6;
        rip.life -= 0.048;
        if (rip.life <= 0) {
          ripples.splice(rp, 1);
          continue;
        }
        fxCtx.save();
        fxCtx.strokeStyle = isLight
          ? 'rgba(11, 92, 255, ' + (rip.life * 0.30).toFixed(2) + ')'
          : 'rgba(147, 197, 253, ' + (rip.life * 0.36).toFixed(2) + ')';
        fxCtx.lineWidth = 1.1;
        fxCtx.beginPath();
        fxCtx.ellipse(rip.x, rip.y, rip.rx, rip.rx * 0.28, 0, 0, Math.PI * 2);
        fxCtx.stroke();
        fxCtx.restore();
      }

      for (var swi = shockwaves.length - 1; swi >= 0; swi--) {
        var sw = shockwaves[swi];
        sw.r += (sw.maxR - sw.r) * 0.16;
        sw.life -= 0.045;
        if (sw.life <= 0) {
          shockwaves.splice(swi, 1);
          continue;
        }
        fxCtx.save();
        fxCtx.strokeStyle = sw.color;
        fxCtx.globalAlpha = Math.max(0, sw.life * 0.72);
        fxCtx.lineWidth = 2.6;
        fxCtx.beginPath();
        fxCtx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
        fxCtx.stroke();
        fxCtx.restore();
      }

      for (var pi = particles.length - 1; pi >= 0; pi--) {
        var pt = particles[pi];
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.vy += (pt.shape === 'star' ? 0.015 : 0.048);
        pt.life -= pt.decay;
        if (pt.life <= 0) {
          particles.splice(pi, 1);
          continue;
        }
        fxCtx.globalAlpha = Math.max(0, pt.life);
        if (pt.shape === 'star') {
          drawStar(fxCtx, pt.x, pt.y, pt.size, pt.color);
        } else {
          fxCtx.fillStyle = pt.color;
          fxCtx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
        }
      }
      fxCtx.globalAlpha = 1;

      state.rafId = window.requestAnimationFrame(loop);
    }

    function shouldRun() {
      return !state.destroyed &&
             state.active &&
             !state.paused &&
             !state.docHidden &&
             state.inViewport &&
             !state.reducedMotion;
    }

    function syncLoop() {
      if (shouldRun()) {
        if (!state.rafId) {
          state.rafId = window.requestAnimationFrame(loop);
        }
      } else {
        if (state.rafId) {
          window.cancelAnimationFrame(state.rafId);
          state.rafId = 0;
        }
        if (!state.destroyed && state.reducedMotion) {
          renderStaticFrame(performance.now());
        }
      }
    }

    /* Event handlers */
    function onPointerMove(e) {
      state.mouseX = e.clientX;
      state.mouseY = e.clientY;
      state.lastActiveTime = performance.now();
    }

    function onTouchMove(e) {
      if (!e.touches || !e.touches[0]) return;
      state.mouseX = e.touches[0].clientX;
      state.mouseY = e.touches[0].clientY;
      state.lastActiveTime = performance.now();
    }

    function onCharacterClick(e) {
      e.preventDefault();
      var rect = canvas.getBoundingClientRect();
      var nx = rect.width ? (e.clientX - rect.left) / rect.width : 0.5;
      var torque = nx < 0.5 ? 2.2 : -2.2;
      triggerRandom(torque);
    }

    function onCharacterKeydown(e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        triggerRandom(Math.random() > 0.5 ? 2.0 : -2.0);
      }
    }

    function onBubbleClick(e) {
      e.stopPropagation();
      var quote = pickQuote(state.poseKey);
      say(quote, 5200, true);
      if (state.sfxEnabled) {
        playSound(state.mood, state.level);
      }
    }

    function onSfxToggle(e) {
      e.stopPropagation();
      state.sfxEnabled = !state.sfxEnabled;
      writeStorage(STORAGE_SFX, state.sfxEnabled ? '1' : '0');
      syncButtons();
      if (state.sfxEnabled) {
        playSound('normal', 1);
      }
    }

    function onVoiceToggle(e) {
      e.stopPropagation();
      state.voiceEnabled = !state.voiceEnabled;
      writeStorage(STORAGE_VOICE, state.voiceEnabled ? '1' : '0');
      syncButtons();
      if (state.voiceEnabled) {
        var currentText = state.lastQuoteText || pickQuote(state.poseKey);
        say(currentText, 5400, true);
      } else {
        cancelSpeech();
      }
    }

    function onVisibilityChange() {
      state.docHidden = Boolean(document.hidden);
      syncLoop();
    }

    function onReducedMotionChange(e) {
      state.reducedMotion = Boolean(e.matches);
      syncLoop();
    }

    function onWindowResize() {
      resizeFx();
      if (!state.rafId && !state.destroyed) {
        renderStaticFrame(performance.now());
      }
    }

    /* Wire up listeners & observers */
    window.addEventListener('mousemove', onPointerMove, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('resize', onWindowResize, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);
    rigEl.addEventListener('click', onCharacterClick);
    rigEl.addEventListener('keydown', onCharacterKeydown);
    bubble.addEventListener('click', onBubbleClick);
    btnSfx.addEventListener('click', onSfxToggle);
    btnVoice.addEventListener('click', onVoiceToggle);

    if ('speechSynthesis' in window && window.speechSynthesis.addEventListener) {
      window.speechSynthesis.addEventListener('voiceschanged', warmVoices);
    }

    if (reducedMotionQuery) {
      if (reducedMotionQuery.addEventListener) {
        reducedMotionQuery.addEventListener('change', onReducedMotionChange);
      } else if (reducedMotionQuery.addListener) {
        reducedMotionQuery.addListener(onReducedMotionChange);
      }
    }

    var intersectionObserver = null;
    if ('IntersectionObserver' in window) {
      intersectionObserver = new IntersectionObserver(function (entries) {
        for (var i = 0; i < entries.length; i++) {
          if (entries[i].target === containerEl) {
            state.inViewport = entries[i].isIntersecting;
            syncLoop();
          }
        }
      }, { threshold: 0.05 });
      intersectionObserver.observe(containerEl);
    }

    var resizeObserver = null;
    if ('ResizeObserver' in window) {
      resizeObserver = new ResizeObserver(function () {
        resizeFx();
      });
      resizeObserver.observe(stage);
    }

    /* Clock ticker (every 30s) */
    updateClock();
    state.clockTimer = null;

    /* Initial render */
    syncButtons();
    syncStageState();
    resizeFx();
    renderStaticFrame(performance.now());
    say(pickQuote('normal'), 6000, false);
    syncLoop();

    /* Controller API */
    var controller = {
      setTheme: function (theme) {
        if (state.destroyed) return;
        state.theme = (theme === 'dark') ? 'dark' : 'light';
        syncStageState();
        if (!state.rafId) {
          renderStaticFrame(performance.now());
        }
      },

      setActive: function (isActive) {
        if (state.destroyed) return;
        state.active = Boolean(isActive);
        if (!state.active) {
          cancelSpeech();
        }
        syncLoop();
      },

      triggerRandom: function () {
        return triggerRandom(Math.random() > 0.5 ? 2.1 : -2.1);
      },

      pause: function () {
        if (state.destroyed) return;
        state.paused = true;
        cancelSpeech();
        syncLoop();
      },

      resume: function () {
        if (state.destroyed) return;
        state.paused = false;
        syncLoop();
      },

      getState: function () {
        return {
          poseKey: state.poseKey,
          mood: state.mood,
          level: state.level,
          label: MOOD_LABELS[state.poseKey] || MOOD_LABELS.normal,
          sfxEnabled: state.sfxEnabled,
          voiceEnabled: state.voiceEnabled,
          active: state.active,
          paused: state.paused,
          theme: state.theme,
          reducedMotion: state.reducedMotion
        };
      },

      destroy: function () {
        if (state.destroyed) return;
        state.destroyed = true;

        if (state.rafId) {
          window.cancelAnimationFrame(state.rafId);
          state.rafId = 0;
        }
        if (state.typeTimer) {
          clearInterval(state.typeTimer);
          state.typeTimer = null;
        }
        if (state.clockTimer) {
          clearInterval(state.clockTimer);
          state.clockTimer = null;
        }
        cancelSpeech();

        window.removeEventListener('mousemove', onPointerMove);
        window.removeEventListener('touchmove', onTouchMove);
        window.removeEventListener('resize', onWindowResize);
        document.removeEventListener('visibilitychange', onVisibilityChange);
        rigEl.removeEventListener('click', onCharacterClick);
        rigEl.removeEventListener('keydown', onCharacterKeydown);
        bubble.removeEventListener('click', onBubbleClick);
        btnSfx.removeEventListener('click', onSfxToggle);
        btnVoice.removeEventListener('click', onVoiceToggle);

        if ('speechSynthesis' in window && window.speechSynthesis.removeEventListener) {
          window.speechSynthesis.removeEventListener('voiceschanged', warmVoices);
        }
        if (reducedMotionQuery) {
          if (reducedMotionQuery.removeEventListener) {
            reducedMotionQuery.removeEventListener('change', onReducedMotionChange);
          } else if (reducedMotionQuery.removeListener) {
            reducedMotionQuery.removeListener(onReducedMotionChange);
          }
        }
        if (intersectionObserver) {
          intersectionObserver.disconnect();
          intersectionObserver = null;
        }
        if (resizeObserver) {
          resizeObserver.disconnect();
          resizeObserver = null;
        }
        if (audioCtx && audioCtx.close) {
          try { audioCtx.close(); } catch (e) {}
          audioCtx = null;
        }
        if (wordsBackLayer && wordsBackLayer.parentNode) {
          wordsBackLayer.parentNode.removeChild(wordsBackLayer);
        }
        if (wordsFrontLayer && wordsFrontLayer.parentNode) {
          wordsFrontLayer.parentNode.removeChild(wordsFrontLayer);
        }
        containerEl.innerHTML = '';
        if (activeInstance === controller) {
          activeInstance = null;
        }
      }
    };

    activeInstance = controller;
    return controller;
  }

  /* Public namespace with convenience forwarding methods */
  window.HeroCharacter = {
    mount: function (containerEl, options) {
      if (activeInstance) {
        activeInstance.destroy();
      }
      return createInstance(containerEl, options);
    },
    setTheme: function (theme) {
      if (activeInstance) activeInstance.setTheme(theme);
    },
    setActive: function (isActive) {
      if (activeInstance) activeInstance.setActive(isActive);
    },
    triggerRandom: function () {
      return activeInstance ? activeInstance.triggerRandom() : null;
    },
    pause: function () {
      if (activeInstance) activeInstance.pause();
    },
    resume: function () {
      if (activeInstance) activeInstance.resume();
    },
    getState: function () {
      return activeInstance ? activeInstance.getState() : null;
    },
    destroy: function () {
      if (activeInstance) activeInstance.destroy();
    }
  };
})();
