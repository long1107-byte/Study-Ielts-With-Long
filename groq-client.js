/* ==========================================================================
   Study IELTS With Long — Groq Free API Client (Whisper + LLM)
   BYOK stored strictly in localStorage. Never hardcoded.
   Whisper transcribes real recorded audio -> LLM grades 6-module IELTS JSON.
   ========================================================================== */
(function () {
  'use strict';

  var GROQ_BASE = 'https://api.groq.com/openai/v1';

  var DEFAULT_GROQ_MODEL = 'openai/gpt-oss-120b';
  var DEPRECATED_MODELS = {
    'llama-3.3-70b-versatile': true,
    'llama-3.1-8b-instant': true
  };

  var VALID_FIX_TAGS = {
    'THÌ': 'THÌ',
    'COLOCATION': 'COLOCATION',
    'COLLOCATION': 'COLOCATION',
    'GIỚI TỪ': 'GIỚI TỪ',
    'LẶP TỪ': 'LẶP TỪ',
    'CHIA ĐỘNG TỪ': 'CHIA ĐỘNG TỪ',
    'DÙNG TỪ SAI NGHĨA': 'DÙNG TỪ SAI NGHĨA',
    'CẤU TRÚC CÂU': 'CẤU TRÚC CÂU'
  };

  var VALID_PRON_CATS = {
    'MẤT ÂM CUỐI': true,
    'TRỌNG ÂM TỪ': true,
    'ÂM /θ/ /ð/': true,
    'NGUYÊN ÂM': true,
    'CỤM PHỤ ÂM': true
  };

  var FLUENCY_TAG_MAP = {
    'NGỪNG DÀI': 'NGỪNG DÀI',
    'NGỪNG DÀI GIỮA CỤM': 'NGỪNG DÀI',
    'NGỪNG LÂU': 'NGỪNG DÀI',
    'NGẮT QUÃNG': 'NGỪNG DÀI',
    'LONG_PAUSE': 'NGỪNG DÀI',
    'LONG PAUSE': 'NGỪNG DÀI',
    'PAUSE': 'NGỪNG DÀI',
    'PAUSES': 'NGỪNG DÀI',
    'HESITATION': 'NGỪNG DÀI',
    'LẶP TỪ': 'LẶP TỪ',
    'LẶP LẠI': 'LẶP TỪ',
    'REPETITION': 'LẶP TỪ',
    'REPEAT': 'LẶP TỪ',
    'REPEATS': 'LẶP TỪ',
    'REPEATING': 'LẶP TỪ',
    'TỰ SỬA NHIỀU': 'TỰ SỬA NHIỀU',
    'TỰ SỬA': 'TỰ SỬA NHIỀU',
    'SELF_CORRECTION': 'TỰ SỬA NHIỀU',
    'SELF-CORRECTION': 'TỰ SỬA NHIỀU',
    'SELF CORRECTION': 'TỰ SỬA NHIỀU',
    'RESTART': 'TỰ SỬA NHIỀU',
    'STUTTER': 'TỰ SỬA NHIỀU',
    'NÓI CHẬM': 'NÓI CHẬM',
    'TỐC ĐỘ CHẬM': 'NÓI CHẬM',
    'SLOW': 'NÓI CHẬM',
    'SLOW_SPEECH': 'NÓI CHẬM',
    'SLOW SPEECH': 'NÓI CHẬM',
    'SLOW_PACE': 'NÓI CHẬM',
    'NHIỀU TỪ ĐỆM': 'NHIỀU TỪ ĐỆM',
    'LẶP TỪ ĐỆM': 'NHIỀU TỪ ĐỆM',
    'TỪ ĐỆM': 'NHIỀU TỪ ĐỆM',
    'FILLER': 'NHIỀU TỪ ĐỆM',
    'FILLERS': 'NHIỀU TỪ ĐỆM',
    'HIGH_FILLER': 'NHIỀU TỪ ĐỆM',
    'HIGH FILLER': 'NHIỀU TỪ ĐỆM',
    'MANY_FILLERS': 'NHIỀU TỪ ĐỆM',
    'NÓI NHANH': 'NÓI NHANH',
    'FAST': 'NÓI NHANH',
    'TOO_FAST': 'NÓI NHANH',
    'FAST_SPEECH': 'NÓI NHANH',
    'NHỊP NÓI ỔN ĐỊNH': 'NHỊP NÓI ỔN ĐỊNH',
    'STEADY': 'NHỊP NÓI ỔN ĐỊNH',
    'STABLE': 'NHỊP NÓI ỔN ĐỊNH',
    'GOOD_PACE': 'NHỊP NÓI ỔN ĐỊNH',
    'CHỜ ĐO ÂM THANH': 'CHỜ ĐO ÂM THANH'
  };

  var VALID_FLOW_COLORS = {
    'dark': true,
    'olive': true,
    'purple': true,
    'blue': true
  };

  function normalizeModel(model) {
    var m = String(model || '').trim();
    if (!m || DEPRECATED_MODELS[m]) return DEFAULT_GROQ_MODEL;
    return m;
  }

  function roundIeltsBand(v) {
    var n = Number(v);
    if (!Number.isFinite(n)) return 0;
    n = Math.min(9, Math.max(0, n));
    var base = Math.floor(n);
    var frac = n - base;
    if (frac < 0.25) return base;
    if (frac < 0.75) return base + 0.5;
    return base + 1;
  }

  function deriveCefr(b) {
    if (b >= 8.5) return 'C2';
    if (b >= 7.0) return 'C1';
    if (b >= 5.5) return 'B2';
    if (b >= 4.0) return 'B1';
    if (b >= 3.0) return 'A2';
    return 'A1';
  }

  function getPartLabel(mode) {
    var map = {
      full: 'Full 3-Part Mock Test',
      part_1: 'Part 1 Only',
      part_2: 'Part 2 Only',
      part_3: 'Part 3 Only'
    };
    return map[mode] || map.full;
  }

  function getRecommendedRange(mode, entryCount) {
    if (mode === 'part_2') return '90–120s';
    if (mode === 'part_1') return (entryCount > 1 ? (entryCount * 20) + '–' + (entryCount * 40) + 's' : '25–45s');
    if (mode === 'part_3') return (entryCount > 1 ? (entryCount * 35) + '–' + (entryCount * 55) + 's' : '35–60s');
    return '3–6 phút';
  }

  function sanitizeRecommendedRange(val, mode, entryCount) {
    var s = collapseWs(val);
    if (!s) return getRecommendedRange(mode, entryCount);
    if (/wpm/i.test(s) || /từ\s*\/\s*phút/i.test(s)) {
      return getRecommendedRange(mode, entryCount);
    }
    if (!/(?:\d\s*s\b|giây|phút|\d\s*min\b)/i.test(s)) {
      return getRecommendedRange(mode, entryCount);
    }
    return s;
  }

  function clampIntBand(v, fallback) {
    var n = Math.round(Number(v));
    if (!Number.isFinite(n)) return (Number.isFinite(fallback) ? Math.min(8, Math.max(3, Math.round(fallback))) : 5);
    return Math.min(8, Math.max(3, n));
  }

  function safeParseJson(rawText) {
    var raw = String(rawText || '').trim();
    if (!raw) throw new Error('Groq trả về phản hồi JSON rỗng.');
    try {
      return JSON.parse(raw);
    } catch (e1) {
      var stripped = raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
      try {
        return JSON.parse(stripped);
      } catch (e2) {
        throw new Error('Phản hồi JSON từ Groq bị cắt hoặc sai cấu trúc — chưa chấm để tránh bịa điểm.');
      }
    }
  }

  function repairTruncatedJson(input) {
    var inStr = false;
    var esc = false;
    var stack = [];
    for (var i = 0; i < input.length; i++) {
      var ch = input[i];
      if (inStr) {
        if (esc) { esc = false; }
        else if (ch === '\\') { esc = true; }
        else if (ch === '"') { inStr = false; }
        continue;
      }
      if (ch === '"') { inStr = true; }
      else if (ch === '{') { stack.push('}'); }
      else if (ch === '[') { stack.push(']'); }
      else if ((ch === '}' || ch === ']') && stack.length && stack[stack.length - 1] === ch) {
        stack.pop();
      }
    }
    var out = input;
    if (esc) out = out.slice(0, -1);
    if (inStr) out += '"';
    out = out.replace(/,\s*$/, '');
    out = out.replace(/:\s*$/, ': null');
    out = out.replace(/,\s*"[^"]*"\s*$/, '');
    while (stack.length) {
      out = out.replace(/,\s*$/, '');
      out += stack.pop();
    }
    return out;
  }

  function collapseWs(s) {
    return String(s || '').replace(/\s+/g, ' ').trim();
  }

  function tokenize(s) {
    return String(s || '')
      .toLowerCase()
      .replace(/[^a-z0-9'\s-]/g, ' ')
      .split(/\s+/)
      .filter(Boolean);
  }

  function escapeRegExp(s) {
    return String(s || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  // Strict grounding check: returns true only when needle matches transcript verbatim
  // or shares substantial exact word overlap (prevents hallucinated phrases from other samples).
  function matchesTranscript(needle, transcript, isSingleWord) {
    var n = collapseWs(needle);
    var t = collapseWs(transcript);
    if (!n || !t) return false;
    var nLow = n.toLowerCase();
    var tLow = t.toLowerCase();

    if (isSingleWord) {
      var cleanWord = nLow.replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, '');
      if (!cleanWord) return false;
      var tTokens = tokenize(t);
      for (var w = 0; w < tTokens.length; w++) {
        var tok = tTokens[w].replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, '');
        if (tok === cleanWord) return true;
      }
      return false;
    }

    if (tLow.indexOf(nLow) !== -1) return true;

    var nToks = tokenize(n).filter(function (x) { return x.length >= 2; });
    if (!nToks.length) return false;
    var tSet = {};
    tokenize(t).forEach(function (x) { tSet[x] = true; });
    var hits = 0;
    for (var i = 0; i < nToks.length; i++) {
      if (tSet[nToks[i]]) hits++;
    }
    var ratio = hits / nToks.length;
    if (nToks.length <= 2) return hits >= nToks.length;
    return hits >= 2 && ratio >= 0.6;
  }

  function countFillers(text) {
    var matches = String(text || '').match(/\b(um|uh|er|erm|ah|hmm|you know|i mean|actually|basically|like)\b/gi);
    return matches ? matches.length : 0;
  }

  function countImmediateRepeats(text) {
    var m = String(text || '').toLowerCase().match(/\b([a-z']{2,})\s+\1\b/g);
    return m ? m.length : 0;
  }

  function computeFallbackMetrics(transcripts, totalWords, mode) {
    var combined = transcripts.map(function (t) { return t.transcript || ''; }).join(' ');
    var durSum = transcripts.reduce(function (s, t) {
      var d = Number(t.durationSec);
      return s + (Number.isFinite(d) && d > 0 ? d : 0);
    }, 0);
    var estDur = durSum > 0 ? Math.round(durSum) : (totalWords > 0 ? Math.max(10, Math.round((totalWords / 120) * 60)) : 0);
    var wpm = estDur > 0 ? Math.round((totalWords / estDur) * 60) : 0;
    var fillers = countFillers(combined);
    var fillerPerMin = estDur > 0 ? Number(((fillers / estDur) * 60).toFixed(1)) : 0;
    var repeats = countImmediateRepeats(combined);
    return {
      duration_sec: estDur,
      recommended_range: getRecommendedRange(mode, transcripts.length),
      wpm: wpm,
      filler_per_min: fillerPerMin,
      long_pauses_count: 0,
      max_pause_sec: 0,
      repeat_count: repeats,
      timeline: estDur > 0 ? [{ type: 'speech', duration: estDur }] : []
    };
  }

  function normalizeFixTag(tag) {
    var up = String(tag || '').toUpperCase().trim();
    if (VALID_FIX_TAGS[up]) return VALID_FIX_TAGS[up];
    if (up.indexOf('TENSE') !== -1 || up.indexOf('THÌ') !== -1) return 'THÌ';
    if (up.indexOf('COLOC') !== -1 || up.indexOf('COLLOC') !== -1) return 'COLOCATION';
    if (up.indexOf('PREP') !== -1 || up.indexOf('GIỚI') !== -1) return 'GIỚI TỪ';
    if (up.indexOf('REP') !== -1 || up.indexOf('LẶP') !== -1) return 'LẶP TỪ';
    if (up.indexOf('AGREE') !== -1 || up.indexOf('S-V') !== -1 || up.indexOf('CHIA') !== -1) return 'CHIA ĐỘNG TỪ';
    if (up.indexOf('CẤU TRÚC') !== -1 || up.indexOf('STRUCT') !== -1 || up.indexOf('CLAUSE') !== -1 || up.indexOf('SENTENCE') !== -1 || up.indexOf('GRAMMAR') !== -1) return 'CẤU TRÚC CÂU';
    return 'DÙNG TỪ SAI NGHĨA';
  }

  function normalizePronCategory(cat) {
    var up = String(cat || '').toUpperCase().trim();
    if (VALID_PRON_CATS[up]) return up;
    if (up.indexOf('CỤM PHỤ ÂM') !== -1 || up.indexOf('CLUSTER') !== -1 || up.indexOf('CONSONANT CLUSTER') !== -1) return 'CỤM PHỤ ÂM';
    if (up.indexOf('FINAL') !== -1 || up.indexOf('CUỐI') !== -1 || up.indexOf('ENDING') !== -1) return 'MẤT ÂM CUỐI';
    if (up.indexOf('STRESS') !== -1 || up.indexOf('TRỌNG') !== -1) return 'TRỌNG ÂM TỪ';
    if (up.indexOf('TH') !== -1 || up.indexOf('θ') !== -1 || up.indexOf('ð') !== -1) return 'ÂM /θ/ /ð/';
    return 'NGUYÊN ÂM';
  }

  function normalizeFluencyTag(rawTag) {
    var up = collapseWs(String(rawTag || '')).toUpperCase();
    if (!up) return '';
    if (FLUENCY_TAG_MAP[up]) return FLUENCY_TAG_MAP[up];
    if (up.indexOf('LONG_PAUSE') !== -1 || up.indexOf('PAUSE') !== -1 || up.indexOf('NGỪNG') !== -1 || up.indexOf('NGẮT') !== -1 || up.indexOf('HESITAT') !== -1) return 'NGỪNG DÀI';
    if (up.indexOf('SELF_CORRECT') !== -1 || up.indexOf('SELF-CORRECT') !== -1 || up.indexOf('SELF CORRECT') !== -1 || up.indexOf('TỰ SỬA') !== -1 || up.indexOf('RESTART') !== -1 || up.indexOf('STUTTER') !== -1) return 'TỰ SỬA NHIỀU';
    if (up.indexOf('FILLER') !== -1 || up.indexOf('TỪ ĐỆM') !== -1 || up.indexOf('ĐỆM') !== -1) return 'NHIỀU TỪ ĐỆM';
    if (up.indexOf('REPEAT') !== -1 || up.indexOf('REPETIT') !== -1 || up.indexOf('LẶP') !== -1) return 'LẶP TỪ';
    if (up.indexOf('SLOW') !== -1 || up.indexOf('CHẬM') !== -1) return 'NÓI CHẬM';
    if (up.indexOf('FAST') !== -1 || up.indexOf('NHANH') !== -1) return 'NÓI NHANH';
    if (up.indexOf('STEADY') !== -1 || up.indexOf('STABLE') !== -1 || up.indexOf('ỔN ĐỊNH') !== -1) return 'NHỊP NÓI ỔN ĐỊNH';
    // Reject unknown raw uppercase English ASCII tags so UI never mixes English enums with Vietnamese
    if (/^[A-Z0-9_\-\s/]+$/.test(up)) return '';
    return up;
  }

  function dedupeTags(list) {
    var seen = {};
    var out = [];
    for (var i = 0; i < list.length; i++) {
      var t = list[i];
      if (!t || seen[t]) continue;
      seen[t] = true;
      out.push(t);
    }
    return out;
  }

  // Deterministically builds annotated_segments directly from rawTranscript + verified fixes + verified pronWords
  function buildAnnotatedSegments(rawTranscript, fixes, pronWords, goodPhrases, pauseTimeline) {
    var raw = String(rawTranscript || '');
    if (!raw) return [];

    var lowRaw = raw.toLowerCase();
    var spans = [];

    // 1. Place non-overlapping fix spans (exact substring matches only)
    for (var i = 0; i < fixes.length; i++) {
      var fx = fixes[i];
      var needle = collapseWs(fx.wrong);
      if (!needle) continue;
      var pos = lowRaw.indexOf(needle.toLowerCase());
      if (pos === -1) continue;
      var end = pos + needle.length;
      if (!overlapsAny(spans, pos, end)) {
        spans.push({ start: pos, end: end, seg: { type: 'fix', id: fx.id, wrong: raw.slice(pos, end), right: fx.right } });
      }
    }

    // 2. Place non-overlapping good phrase highlights
    (Array.isArray(goodPhrases) ? goodPhrases : []).forEach(function (gp) {
      var phrase = collapseWs(gp);
      if (!phrase || phrase.length < 3) return;
      var p = lowRaw.indexOf(phrase.toLowerCase());
      if (p === -1) return;
      var e = p + phrase.length;
      if (!overlapsAny(spans, p, e)) {
        spans.push({ start: p, end: e, seg: { type: 'good', text: raw.slice(p, e) } });
      }
    });

    // 3. Place non-overlapping pron word highlights
    for (var j = 0; j < pronWords.length; j++) {
      var pw = collapseWs(pronWords[j].word);
      if (!pw) continue;
      var re = new RegExp('\\b' + escapeRegExp(pw) + '\\b', 'i');
      var m = re.exec(raw);
      if (!m) continue;
      var ps = m.index;
      var pe = ps + m[0].length;
      if (!overlapsAny(spans, ps, pe)) {
        spans.push({ start: ps, end: pe, seg: { type: 'pron', text: raw.slice(ps, pe) } });
      }
    }

    spans.sort(function (a, b) { return a.start - b.start; });

    var segments = [];
    var cursor = 0;
    for (var k = 0; k < spans.length; k++) {
      var sp = spans[k];
      if (sp.start > cursor) {
        segments.push({ type: 'text', text: raw.slice(cursor, sp.start) });
      }
      segments.push(sp.seg);
      cursor = sp.end;
    }
    if (cursor < raw.length) {
      segments.push({ type: 'text', text: raw.slice(cursor) });
    }

    // 4. Append verified pause markers only if real measured pauses exist in timeline
    var realPauses = (Array.isArray(pauseTimeline) ? pauseTimeline : []).filter(function (ev) {
      return ev && ev.type === 'pause' && Number(ev.duration) >= 1.5;
    });
    if (realPauses.length && segments.length) {
      var insertCount = Math.min(realPauses.length, 3);
      for (var pIdx = 0; pIdx < insertCount; pIdx++) {
        var sec = Number(Number(realPauses[pIdx].duration).toFixed(1));
        var targetIdx = Math.min(segments.length, Math.max(1, Math.floor(((pIdx + 1) / (insertCount + 1)) * segments.length)));
        segments.splice(targetIdx, 0, { type: 'pause', sec: sec });
      }
    }

    return segments.filter(function (s) {
      return s.type !== 'text' || s.text.length > 0;
    });
  }

  function overlapsAny(spans, start, end) {
    for (var i = 0; i < spans.length; i++) {
      if (start < spans[i].end && end > spans[i].start) return true;
    }
    return false;
  }

  function verifyExistingSegments(rawSegs, rawTranscript, validFixes, validPronWords) {
    if (!Array.isArray(rawSegs) || !rawSegs.length) return null;
    var fixMap = {};
    validFixes.forEach(function (f) { fixMap[String(f.id)] = f; });
    var pronSet = {};
    validPronWords.forEach(function (w) { pronSet[String(w.word).toLowerCase()] = true; });

    var cleaned = [];
    var joined = '';
    for (var i = 0; i < rawSegs.length; i++) {
      var s = rawSegs[i];
      if (!s || typeof s !== 'object') continue;
      if (s.type === 'text' && typeof s.text === 'string') {
        cleaned.push({ type: 'text', text: s.text });
        joined += s.text;
      } else if (s.type === 'fix') {
        var wrong = String(s.wrong || '');
        var fx = fixMap[String(s.id)];
        if (fx && matchesTranscript(wrong, rawTranscript, false)) {
          cleaned.push({ type: 'fix', id: fx.id, wrong: wrong, right: String(s.right || fx.right) });
          joined += wrong;
        } else if (wrong && matchesTranscript(wrong, rawTranscript, false)) {
          cleaned.push({ type: 'text', text: wrong });
          joined += wrong;
        }
      } else if (s.type === 'pron') {
        var pw = String(s.text || '');
        if (pw && pronSet[pw.toLowerCase()] && matchesTranscript(pw, rawTranscript, true)) {
          cleaned.push({ type: 'pron', text: pw });
          joined += pw;
        } else if (pw && matchesTranscript(pw, rawTranscript, true)) {
          cleaned.push({ type: 'text', text: pw });
          joined += pw;
        }
      } else if (s.type === 'good') {
        var gt = String(s.text || '');
        if (gt && matchesTranscript(gt, rawTranscript, false)) {
          cleaned.push({ type: 'good', text: gt });
          joined += gt;
        }
      } else if (s.type === 'pause' && Number(s.sec) >= 1.0) {
        cleaned.push({ type: 'pause', sec: Number(Number(s.sec).toFixed(1)) });
      }
    }

    var rawTokens = tokenize(rawTranscript);
    var joinTokens = tokenize(joined);
    if (!cleaned.length || !rawTokens.length) return null;
    if (joinTokens.length < rawTokens.length * 0.65 || joinTokens.length > rawTokens.length * 1.35) {
      return null;
    }
    return cleaned;
  }

  function reconcileFluencyTags(rawTags, m2, hasRealSpeechMetrics) {
    var normalized = (Array.isArray(rawTags) ? rawTags : []).map(normalizeFluencyTag).filter(Boolean);
    var tags = dedupeTags(normalized);

    // Drop pause tags when no real long pauses were measured
    if (m2.long_pauses_count === 0) {
      tags = tags.filter(function (t) { return t !== 'NGỪNG DÀI'; });
    } else if (m2.long_pauses_count >= 1 && m2.max_pause_sec >= 1.5 && tags.indexOf('NGỪNG DÀI') === -1) {
      tags.unshift('NGỪNG DÀI');
    }

    if (m2.wpm >= 110) {
      tags = tags.filter(function (t) { return t !== 'NÓI CHẬM'; });
    } else if (m2.wpm > 0 && m2.wpm < 100 && tags.indexOf('NÓI CHẬM') === -1) {
      tags.push('NÓI CHẬM');
    }

    if (m2.filler_per_min >= 4 && tags.indexOf('NHIỀU TỪ ĐỆM') === -1) {
      tags.push('NHIỀU TỪ ĐỆM');
    } else if (m2.filler_per_min < 2) {
      tags = tags.filter(function (t) { return t !== 'NHIỀU TỪ ĐỆM'; });
    }

    if (m2.repeat_count >= 3 && tags.indexOf('LẶP TỪ') === -1) {
      tags.push('LẶP TỪ');
    }

    tags = dedupeTags(tags);
    // Drop positive filler tag if negative fluency flags already exist
    if (tags.length > 1) {
      tags = tags.filter(function (t) { return t !== 'NHỊP NÓI ỔN ĐỊNH' && t !== 'CHỜ ĐO ÂM THANH'; });
    }
    if (!tags.length) {
      tags.push(hasRealSpeechMetrics ? 'NHỊP NÓI ỔN ĐỊNH' : 'CHỜ ĐO ÂM THANH');
    }
    return tags.slice(0, 4);
  }

  function sanitizeQuestionReports(parsed, transcripts, six, calc, isPronunciationEstimated) {
    var rawList = Array.isArray(parsed.question_reports) ? parsed.question_reports : [];
    var defaultScores = {
      FC: clampIntBand(calc && calc.criteria ? calc.criteria.FC : 5, 5),
      LR: clampIntBand(calc && calc.criteria ? calc.criteria.LR : 5, 5),
      GRA: clampIntBand(calc && calc.criteria ? calc.criteria.GRA : 5, 5),
      P: clampIntBand(calc && calc.criteria ? calc.criteria.P : 5, 5)
    };
    var usedRawIdx = {};

    return transcripts.map(function (tr, i) {
      var matchIdx = -1;
      // 1. Exact index match
      for (var a = 0; a < rawList.length; a++) {
        if (!usedRawIdx[a] && rawList[a] && Number(rawList[a].index) === i) {
          matchIdx = a;
          break;
        }
      }
      // 2. Exact prompt text match
      if (matchIdx === -1 && tr.question) {
        var qLow = collapseWs(tr.question).toLowerCase();
        for (var b = 0; b < rawList.length; b++) {
          if (!usedRawIdx[b] && rawList[b] && collapseWs(rawList[b].question).toLowerCase() === qLow) {
            matchIdx = b;
            break;
          }
        }
      }
      // 3. Positional fallback
      if (matchIdx === -1 && rawList[i] && !usedRawIdx[i]) {
        matchIdx = i;
      }

      var raw = matchIdx !== -1 ? rawList[matchIdx] : {};
      if (matchIdx !== -1) usedRawIdx[matchIdx] = true;

      var qTranscript = collapseWs(tr.transcript || raw.verbatim_transcript || '');
      var rawSc = (raw && raw.scores && typeof raw.scores === 'object') ? raw.scores : {};
      var qScores = {
        FC: clampIntBand(rawSc.FC != null ? rawSc.FC : rawSc.fc, defaultScores.FC),
        LR: clampIntBand(rawSc.LR != null ? rawSc.LR : rawSc.lr, defaultScores.LR),
        GRA: clampIntBand(rawSc.GRA != null ? rawSc.GRA : rawSc.gra, defaultScores.GRA),
        P: clampIntBand(rawSc.P != null ? rawSc.P : rawSc.p, defaultScores.P)
      };

      // Strict per-question Zero-Hallucination filtering for fixes
      var fixes = [];
      var seenFixes = {};
      var rawFixes = Array.isArray(raw.fixes) ? raw.fixes : [];
      for (var f = 0; f < rawFixes.length; f++) {
        var fx = rawFixes[f];
        if (!fx || typeof fx !== 'object') continue;
        var wrong = collapseWs(fx.wrong || fx.original_sentence || '');
        var right = collapseWs(fx.right || fx.natural_correction || '');
        if (!wrong || !right || wrong.toLowerCase() === right.toLowerCase()) continue;
        if (seenFixes[wrong.toLowerCase()]) continue;
        if (!matchesTranscript(wrong, qTranscript, false)) continue;
        seenFixes[wrong.toLowerCase()] = true;
        fixes.push({
          id: fixes.length + 1,
          wrong: wrong,
          right: right,
          tag: normalizeFixTag(fx.tag || fx.error_category),
          reason: String(fx.reason || fx.explanation_vi || '').trim(),
          why_wrong_and_band_impact: String(fx.why_wrong_and_band_impact || fx.reason || fx.explanation_vi || '').trim(),
          natural_fix_band_7: collapseWs(fx.natural_fix_band_7 || right),
          elite_upgrade_band_8_5: collapseWs(fx.elite_upgrade_band_8_5 || '')
        });
      }
      // Backfill any verified global fix that matches THIS question's transcript
      six.module5_vocab_grammar.fixes.forEach(function (gfx) {
        if (seenFixes[gfx.wrong.toLowerCase()]) return;
        if (matchesTranscript(gfx.wrong, qTranscript, false)) {
          seenFixes[gfx.wrong.toLowerCase()] = true;
          fixes.push({
            id: fixes.length + 1,
            wrong: gfx.wrong,
            right: gfx.right,
            tag: gfx.tag,
            reason: gfx.reason,
            why_wrong_and_band_impact: gfx.why_wrong_and_band_impact || gfx.reason || '',
            natural_fix_band_7: gfx.natural_fix_band_7 || gfx.right,
            elite_upgrade_band_8_5: gfx.elite_upgrade_band_8_5 || ''
          });
        }
      });

      // Strict per-question Zero-Hallucination filtering for pronunciation_words
      var pronWords = [];
      var seenPron = {};
      var rawProns = Array.isArray(raw.pronunciation_words) ? raw.pronunciation_words : [];
      for (var p = 0; p < rawProns.length; p++) {
        var pw = rawProns[p];
        if (!pw || typeof pw !== 'object') continue;
        var word = collapseWs(pw.word || '');
        if (!word || seenPron[word.toLowerCase()]) continue;
        if (!matchesTranscript(word, qTranscript, true)) continue;
        seenPron[word.toLowerCase()] = true;
        var tipTxt = String(pw.tip || pw.spoken_issue_vi || '').trim();
        if (isPronunciationEstimated && tipTxt && tipTxt.toLowerCase().indexOf('ước lượng') === -1 && tipTxt.toLowerCase().indexOf('whisper') === -1) {
          tipTxt = tipTxt + ' (Ước lượng từ bản chép Whisper)';
        }
        pronWords.push({
          word: word,
          category: normalizePronCategory(pw.category || pw.error_type),
          severity: String(pw.severity || '').toLowerCase() === 'heavy' ? 'heavy' : 'light',
          ipa_standard: String(pw.ipa_standard || pw.ipa_target || '').trim(),
          ipa_user: String(pw.ipa_user || pw.spoken_ipa || '').trim(),
          tip: tipTxt
        });
      }
      if (!pronWords.length) {
        six.module4_pronunciation.words.forEach(function (gw) {
          if (seenPron[gw.word.toLowerCase()]) return;
          if (matchesTranscript(gw.word, qTranscript, true)) {
            seenPron[gw.word.toLowerCase()] = true;
            var gTip = gw.tip;
            if (isPronunciationEstimated && gTip && gTip.toLowerCase().indexOf('ước lượng') === -1 && gTip.toLowerCase().indexOf('whisper') === -1) {
              gTip = gTip + ' (Ước lượng từ bản chép Whisper)';
            }
            pronWords.push({
              word: gw.word,
              category: gw.category,
              severity: gw.severity,
              ipa_standard: gw.ipa_standard,
              ipa_user: gw.ipa_user,
              tip: gTip
            });
          }
        });
      }

      // Strict per-question Zero-Hallucination filtering for upgrades
      var upgrades = [];
      var seenUp = {};
      var rawUp = Array.isArray(raw.upgrades) ? raw.upgrades : [];
      for (var u = 0; u < rawUp.length; u++) {
        var up = rawUp[u];
        if (!up || typeof up !== 'object') continue;
        var fromTxt = collapseWs(up.from || up.basic || '');
        var toTxt = collapseWs(up.to || up.better || '');
        if (!fromTxt || !toTxt || seenUp[fromTxt.toLowerCase()]) continue;
        if (!matchesTranscript(fromTxt, qTranscript, false)) continue;
        seenUp[fromTxt.toLowerCase()] = true;
        upgrades.push({
          from: fromTxt,
          to: toTxt,
          example: collapseWs(up.example || '')
        });
      }
      if (!upgrades.length) {
        six.module5_vocab_grammar.upgrades.forEach(function (gu) {
          if (seenUp[gu.from.toLowerCase()]) return;
          if (matchesTranscript(gu.from, qTranscript, false)) {
            seenUp[gu.from.toLowerCase()] = true;
            upgrades.push({ from: gu.from, to: gu.to, example: gu.example });
          }
        });
      }

      var bandNextModel = String(raw.band_next_model || '').trim();
      var band8Model = String(raw.band_8_model || '').trim();
      if (transcripts.length === 1) {
        if (!bandNextModel) bandNextModel = six.module6_samples.band6.text || '';
        if (!band8Model && six.module6_samples.band8[0]) band8Model = six.module6_samples.band8[0].text || '';
      }

      return {
        index: i,
        partKey: tr.partKey || 'part_1',
        question: tr.question || String(raw.question || '').trim(),
        durationSec: Number(tr.durationSec) || Number(raw.durationSec) || 0,
        verbatim_transcript: qTranscript,
        scores: qScores,
        strength: String(raw.strength || '').trim() || ('Bạn đã hoàn thành ý chính cho câu hỏi ' + (i + 1) + ' rõ ràng, dễ hiểu.'),
        advice: String(raw.advice || '').trim() || (fixes.length ? 'Ưu tiên sửa lại câu: "' + fixes[0].wrong + '" → "' + fixes[0].right + '".' : 'Mở rộng thêm 1 lý do hoặc ví dụ cụ thể để nâng Band FC và LR.'),
        fixes: fixes.slice(0, 8),
        pronunciation_words: pronWords.slice(0, 8),
        upgrades: upgrades.slice(0, 6),
        band_next_model: bandNextModel,
        band_8_model: band8Model
      };
    });
  }

  function sanitizeSixModules(parsed, transcripts, calc, mode, speechMetrics) {
    var rawTranscript = transcripts.map(function (t) { return collapseWs(t.transcript); }).filter(Boolean).join(' ');
    var totalWords = transcripts.reduce(function (s, t) {
      return s + (window.ScoringRubric ? window.ScoringRubric.countWords(t.transcript) : tokenize(t.transcript).length);
    }, 0);

    var band = calc.band;
    var scores = {
      FC: calc.criteria.FC,
      LR: calc.criteria.LR,
      GRA: calc.criteria.GRA,
      P: calc.criteria.P
    };

    var hasRealMetrics = Boolean(speechMetrics && typeof speechMetrics === 'object');
    var fallbackM2 = computeFallbackMetrics(transcripts, totalWords, mode);
    var rawM2 = (parsed.module2_fluency && typeof parsed.module2_fluency === 'object') ? parsed.module2_fluency : {};

    var m2 = {
      duration_sec: hasRealMetrics && Number.isFinite(Number(speechMetrics.duration_sec)) ? Math.round(Number(speechMetrics.duration_sec)) : (Number.isFinite(Number(rawM2.duration_sec)) && Number(rawM2.duration_sec) > 0 ? Math.round(Number(rawM2.duration_sec)) : fallbackM2.duration_sec),
      recommended_range: sanitizeRecommendedRange(rawM2.recommended_range, mode, transcripts.length),
      wpm: hasRealMetrics && Number.isFinite(Number(speechMetrics.wpm)) && Number(speechMetrics.wpm) > 0 ? Math.round(Number(speechMetrics.wpm)) : fallbackM2.wpm,
      filler_per_min: hasRealMetrics && speechMetrics.filler_per_min !== undefined && speechMetrics.filler_per_min !== null && Number.isFinite(Number(speechMetrics.filler_per_min)) ? Number(Number(speechMetrics.filler_per_min).toFixed(1)) : fallbackM2.filler_per_min,
      long_pauses_count: hasRealMetrics && Number.isFinite(Number(speechMetrics.long_pauses_count)) ? Math.max(0, Math.round(Number(speechMetrics.long_pauses_count))) : 0,
      max_pause_sec: hasRealMetrics && Number.isFinite(Number(speechMetrics.max_pause_sec)) ? Number(Number(speechMetrics.max_pause_sec).toFixed(1)) : 0,
      repeat_count: hasRealMetrics && speechMetrics.repeat_count !== undefined && speechMetrics.repeat_count !== null && Number.isFinite(Number(speechMetrics.repeat_count)) ? Math.max(0, Math.round(Number(speechMetrics.repeat_count))) : fallbackM2.repeat_count,
      timeline: (hasRealMetrics && Array.isArray(speechMetrics.timeline) && speechMetrics.timeline.length)
        ? speechMetrics.timeline.map(function (seg) {
            var t = String(seg.type || 'speech');
            if (t !== 'speech' && t !== 'filler' && t !== 'repeat' && t !== 'pause') t = 'speech';
            return { type: t, duration: Number(Math.max(0.2, Number(seg.duration) || 1).toFixed(1)) };
          })
        : fallbackM2.timeline,
      issue_details: Array.isArray(rawM2.issue_details) ? rawM2.issue_details.map(function (it) {
        return { tag: normalizeFluencyTag(it.tag || '') || String(it.tag || '').trim(), text: String(it.text || '').trim() };
      }).filter(function (it) { return it.tag || it.text; }).slice(0, 4) : [],
      note: String(rawM2.note || (hasRealMetrics ? 'Số liệu tốc độ và khoảng ngừng được đo trực tiếp từ bản ghi âm thật.' : 'Groq chỉ đọc bản chép chữ từ Whisper nên khoảng ngừng chưa được đo bằng sóng âm.')).trim()
    };
    m2.tags = reconcileFluencyTags(rawM2.tags, m2, hasRealMetrics);

    // Module 5: fixes & upgrades — strict zero-hallucination filter
    var rawM5 = (parsed.module5_vocab_grammar && typeof parsed.module5_vocab_grammar === 'object') ? parsed.module5_vocab_grammar : {};
    var fixes = [];
    var fixSeq = 1;
    (Array.isArray(rawM5.fixes) ? rawM5.fixes : []).forEach(function (fx) {
      if (!fx || typeof fx !== 'object') return;
      var wrong = collapseWs(fx.wrong || fx.original_sentence || '');
      var right = collapseWs(fx.right || fx.natural_correction || '');
      if (!wrong || !right || wrong.toLowerCase() === right.toLowerCase()) return;
      if (!matchesTranscript(wrong, rawTranscript, false)) return;
      fixes.push({
        id: fixSeq++,
        wrong: wrong,
        right: right,
        tag: normalizeFixTag(fx.tag || fx.error_category),
        reason: String(fx.reason || fx.explanation_vi || '').trim(),
        why_wrong_and_band_impact: String(fx.why_wrong_and_band_impact || fx.reason || fx.explanation_vi || '').trim(),
        natural_fix_band_7: collapseWs(fx.natural_fix_band_7 || right),
        elite_upgrade_band_8_5: collapseWs(fx.elite_upgrade_band_8_5 || '')
      });
    });

    var upgrades = (Array.isArray(rawM5.upgrades) ? rawM5.upgrades : []).map(function (u) {
      return {
        from: collapseWs(u.from || u.basic || ''),
        to: collapseWs(u.to || u.better || ''),
        example: collapseWs(u.example || '')
      };
    }).filter(function (u) { return u.from && u.to && matchesTranscript(u.from, rawTranscript, false); }).slice(0, 8);

    // Module 4: pronunciation — every word MUST appear verbatim in rawTranscript
    var rawM4 = (parsed.module4_pronunciation && typeof parsed.module4_pronunciation === 'object') ? parsed.module4_pronunciation : {};
    var seenPron = {};
    var pronWords = [];
    (Array.isArray(rawM4.words) ? rawM4.words : []).forEach(function (w) {
      if (!w || typeof w !== 'object') return;
      var word = collapseWs(w.word || '');
      if (!word || seenPron[word.toLowerCase()]) return;
      if (!matchesTranscript(word, rawTranscript, true)) return;
      seenPron[word.toLowerCase()] = true;
      pronWords.push({
        word: word,
        category: normalizePronCategory(w.category || w.error_type),
        severity: String(w.severity || '').toLowerCase() === 'heavy' ? 'heavy' : 'light',
        ipa_standard: String(w.ipa_standard || w.ipa_target || '').trim(),
        ipa_user: String(w.ipa_user || w.spoken_ipa || '').trim(),
        tip: String(w.tip || w.spoken_issue_vi || '').trim()
      });
    });

    var intonationFixes = (Array.isArray(rawM4.intonation_fixes) ? rawM4.intonation_fixes : []).map(function (it) {
      return { sentence: collapseWs(it.sentence || ''), tip: String(it.tip || '').trim() };
    }).filter(function (it) {
      return it.sentence && matchesTranscript(it.sentence, rawTranscript, false);
    }).slice(0, 4);

    var errorGroups = (Array.isArray(rawM4.error_groups) ? rawM4.error_groups : []).map(function (g) {
      return { title: String(g.title || '').trim(), desc: String(g.desc || '').trim() };
    }).filter(function (g) { return g.title || g.desc; }).slice(0, 4);

    var m4 = {
      error_groups: errorGroups,
      overview: String(rawM4.overview || 'Lưu ý: Groq đánh giá dựa trên bản chép Whisper nên lỗi phát âm được ước lượng từ các từ thí sinh đã nói; hãy dùng Gemini 2.5 Flash để nghe sóng âm trực tiếp.').trim(),
      intonation_fixes: intonationFixes,
      words: pronWords.slice(0, 10)
    };

    var goodPhrases = [];
    (Array.isArray(rawM5.annotated_segments) ? rawM5.annotated_segments : []).forEach(function (sg) {
      if (sg && sg.type === 'good' && sg.text && matchesTranscript(sg.text, rawTranscript, false)) {
        goodPhrases.push(sg.text);
      }
    });

    var verifiedSegs = verifyExistingSegments(rawM5.annotated_segments, rawTranscript, fixes, m4.words);
    var annotatedSegments = verifiedSegs || buildAnnotatedSegments(rawTranscript, fixes, m4.words, goodPhrases, m2.timeline);

    var m5 = {
      raw_transcript: rawTranscript,
      annotated_segments: annotatedSegments,
      fixes: fixes,
      upgrades: upgrades
    };

    // Module 1: question check
    var rawM1 = (parsed.module1_question_check && typeof parsed.module1_question_check === 'object') ? parsed.module1_question_check : {};
    var checklist = (Array.isArray(rawM1.checklist) ? rawM1.checklist : []).map(function (item) {
      var st = String(item.status || 'partial').toLowerCase();
      if (st !== 'pass' && st !== 'partial' && st !== 'miss') st = 'partial';
      var q = collapseWs(item.quote || '');
      if (q && !matchesTranscript(q, rawTranscript, false)) q = '';
      return {
        label: String(item.label || '').trim(),
        status: st,
        quote: q
      };
    }).filter(function (item) { return item.label; });
    var passedCount = checklist.filter(function (item) { return item.status === 'pass'; }).length;
    var m1 = {
      passed_count: checklist.length ? passedCount : (Number(rawM1.passed_count) || 0),
      total_count: checklist.length || (Number(rawM1.total_count) || 0),
      question_type: String(rawM1.question_type || (mode === 'part_2' ? 'Mô tả Cue Card' : mode === 'part_3' ? 'Nguyên nhân – giải pháp' : 'Trả lời trực tiếp')).trim(),
      framework_name: String(rawM1.framework_name || 'Khung trả lời IELTS rõ ý').trim(),
      framework_desc: String(rawM1.framework_desc || 'Trả lời trực tiếp → giải thích lý do → thêm ví dụ cụ thể.').trim(),
      checklist: checklist,
      self_reflection: Array.isArray(rawM1.self_reflection) ? rawM1.self_reflection.map(String).filter(Boolean).slice(0, 4) : []
    };

    // Module 3: coherence
    var rawM3 = (parsed.module3_coherence && typeof parsed.module3_coherence === 'object') ? parsed.module3_coherence : {};
    var flow = (Array.isArray(rawM3.flow) ? rawM3.flow : []).map(function (n) {
      var snip = collapseWs(n.snippet || '');
      if (snip && !matchesTranscript(snip, rawTranscript, false)) snip = '';
      var col = String(n.color || 'dark').toLowerCase();
      if (!VALID_FLOW_COLORS[col]) col = 'dark';
      return {
        role: String(n.role || 'Chi tiết').trim(),
        color: col,
        snippet: snip
      };
    }).filter(function (n) { return n.role && n.snippet; }).slice(0, 6);
    var m3 = {
      flow: flow,
      linking_issue: String(rawM3.linking_issue || '').trim(),
      structure_tip: String(rawM3.structure_tip || '').trim(),
      idea_tip: String(rawM3.idea_tip || '').trim()
    };

    // Module 6: model answers
    var rawM6 = (parsed.module6_samples && typeof parsed.module6_samples === 'object') ? parsed.module6_samples : {};
    var nextTierVal = band >= 7.0 ? 8.0 : Math.min(7.5, Math.max(5.5, band + 1.0));
    var nextTierLabel = 'BÀI MẪU BAND ' + nextTierVal.toFixed(1);
    var rawB6 = (rawM6.band6 && typeof rawM6.band6 === 'object') ? rawM6.band6 : {};
    var band6 = {
      label: String(rawB6.label || nextTierLabel).trim(),
      text: String(rawB6.text || '').trim(),
      differences: Array.isArray(rawB6.differences) ? rawB6.differences.map(String).filter(Boolean).slice(0, 5) : [],
      vocab: Array.isArray(rawB6.vocab) ? rawB6.vocab.map(function (v) {
        return { phrase: String(v.phrase || '').trim(), meaning: String(v.meaning || v.meaning_vi || '').trim() };
      }).filter(function (v) { return v.phrase; }).slice(0, 6) : []
    };
    var band8 = (Array.isArray(rawM6.band8) ? rawM6.band8 : []).map(function (b, idx) {
      return {
        title: String(b.title || (idx === 0 ? 'BÀI MẪU 1 · PHÁT TRIỂN TỪ Ý CỦA BẠN' : 'BÀI MẪU 2 · MỘT HƯỚNG KHÁC')).trim(),
        text: String(b.text || '').trim(),
        vocab: Array.isArray(b.vocab) ? b.vocab.map(function (v) {
          return { phrase: String(v.phrase || '').trim(), meaning: String(v.meaning || v.meaning_vi || '').trim() };
        }).filter(function (v) { return v.phrase; }).slice(0, 6) : []
      };
    }).filter(function (b) { return b.text; }).slice(0, 2);

    // Summary — quick_drill_words strictly grounded in transcript
    var rawSum = (parsed.summary && typeof parsed.summary === 'object') ? parsed.summary : {};
    var drill = (Array.isArray(rawSum.quick_drill_words) ? rawSum.quick_drill_words : [])
      .map(function (w) { return collapseWs(w); })
      .filter(function (w) { return w && matchesTranscript(w, rawTranscript, true); });
    if (!drill.length) {
      drill = m4.words.slice(0, 3).map(function (w) { return w.word; });
    }
    var summary = {
      strength: String(rawSum.strength || 'Bạn đã hoàn thành câu trả lời rõ ý và bám sát chủ đề được hỏi.').trim(),
      advice: String(rawSum.advice || 'Ưu tiên sửa các lỗi ngữ pháp lặp lại và luyện rõ phụ âm cuối cho các từ đã đánh dấu.').trim(),
      quick_drill_words: drill.slice(0, 5)
    };

    return {
      scores: scores,
      summary: summary,
      module1_question_check: m1,
      module2_fluency: m2,
      module3_coherence: m3,
      module4_pronunciation: m4,
      module5_vocab_grammar: m5,
      module6_samples: { band6: band6, band8: band8 }
    };
  }

  async function testConnection(apiKey, model) {
    var key = String(apiKey || '').trim();
    if (!key) return { ok: false, message: 'Please enter your Groq API key first.' };
    var cleanModel = normalizeModel(model);
    try {
      var res = await fetch(GROQ_BASE + '/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': 'Bearer ' + key,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: cleanModel,
          messages: [{ role: 'user', content: 'Reply OK' }],
          max_tokens: 16
        })
      });
      if (!res.ok) {
        var errTxt = '';
        try { errTxt = (await res.json())?.error?.message || ''; } catch (e) {}
        return { ok: false, message: 'Groq error (HTTP ' + res.status + '): ' + (errTxt || 'Check key or model.') };
      }
      return { ok: true, message: 'Groq connected! (' + cleanModel + ' + whisper-large-v3-turbo ready)' };
    } catch (err) {
      return { ok: false, message: 'Network error contacting Groq: ' + (err?.message || err) };
    }
  }

  async function transcribeAudio(apiKey, blob, idx, signal) {
    var form = new FormData();
    var ext = (blob.type && blob.type.includes('mp4')) ? 'mp4' : 'webm';
    form.append('file', blob, 'part_' + (idx + 1) + '.' + ext);
    form.append('model', 'whisper-large-v3-turbo');
    form.append('language', 'en');
    form.append('response_format', 'json');
    form.append('prompt', 'Verbatim IELTS Speaking response. Keep filler words like um, uh, er, like, you know and repetitions.');
    var res = await fetch(GROQ_BASE + '/audio/transcriptions', {
      method: 'POST',
      signal: signal,
      headers: { 'Authorization': 'Bearer ' + apiKey },
      body: form
    });
    if (!res.ok) throw new Error('Whisper không chép được lời câu ' + (idx + 1) + ' (HTTP ' + res.status + ').');
    var data = await res.json();
    return String(data?.text || '').trim();
  }

  async function evaluateSubmission(opts) {
    opts = opts || {};
    var key = String(opts.apiKey || '').trim();
    if (!key) throw new Error('Missing Groq API key.');
    var cleanModel = normalizeModel(opts.model);
    var entries = opts.entries || [];
    var mode = opts.mode || 'full';
    var speechMetrics = (opts.speechMetrics && typeof opts.speechMetrics === 'object') ? opts.speechMetrics : null;
    var onProgress = typeof opts.onProgress === 'function' ? opts.onProgress : function () {};

    var signal = opts.signal || undefined;
    var transcripts = [];
    for (var i = 0; i < entries.length; i++) {
      var e = entries[i];
      onProgress('Groq Whisper đang chép lời câu ' + (i + 1) + '/' + entries.length + '...');
      var txt = collapseWs(e.transcript || e.draftText || '');
      if (e.blob && e.blob.size > 0) {
        txt = collapseWs(await transcribeAudio(key, e.blob, i, signal));
      }
      if (!txt || txt.split(/\s+/).filter(Boolean).length < 3) {
        throw new Error('Không nghe được đủ lời ở câu ' + (i + 1) + ' (dưới 3 từ). Chưa chấm để tránh bịa điểm.');
      }
      transcripts.push({
        partKey: e.partKey || 'part_1',
        question: e.question || '',
        transcript: txt,
        durationSec: Number(e.durationSec) || 0,
        hasAudio: Boolean(e.blob && e.blob.size > 0)
      });
    }

    var totalWords = transcripts.reduce(function (sum, t) {
      return sum + (window.ScoringRubric ? window.ScoringRubric.countWords(t.transcript) : tokenize(t.transcript).length);
    }, 0);
    var measuredMetrics = speechMetrics || computeFallbackMetrics(transcripts, totalWords, mode);
    var partShortMap = { part_1: 'p1', part_2: 'p2', part_3: 'p3' };
    var requiredPartKeys = [];
    var indexedTranscripts = transcripts.map(function (tr, idx) {
      var shortPk = partShortMap[tr.partKey] || 'p1';
      if (requiredPartKeys.indexOf(shortPk) === -1) requiredPartKeys.push(shortPk);
      return {
        index: idx,
        partKey: tr.partKey,
        question: tr.question,
        durationSec: tr.durationSec,
        verbatim_transcript: tr.transcript
      };
    });

    onProgress('Groq ' + cleanModel + ' grading ' + transcripts.length + ' question(s) individually...');
    var sysPrompt = (window.ScoringRubric && window.ScoringRubric.SYSTEM_PROMPT)
      ? window.ScoringRubric.SYSTEM_PROMPT
      : 'You are a strict official IELTS Speaking Examiner. Return strict JSON only.';

    var prompt = [
      'You are grading a Vietnamese IELTS Speaking learner. Return STRICT JSON ONLY matching the exact schema below.',
      'CRITICAL PER-QUESTION GRADING RULE (NO SHALLOW GRADING):',
      '- The candidate submitted ' + transcripts.length + ' question(s) (index 0..' + (transcripts.length - 1) + ').',
      '- You MUST populate "question_reports" with EXACTLY ' + transcripts.length + ' detailed object(s), matching each submitted "index" (0..' + (transcripts.length - 1) + ')!',
      '- Grade EVERY SINGLE QUESTION individually — DO NOT only grade Question 1, DO NOT lump all answers into one vague paragraph.',
      '- Each item in "question_reports" needs: real fixes from THAT question, estimated pronunciation tips from THAT question (honestly noted as estimated from Whisper text), phrase upgrades from THAT question, a +1.0 band rewrite ("band_next_model"), and a Band 8.0 rewrite ("band_8_model") with **highlighted collocations**.',
      '',
      'CRITICAL ZERO-HALLUCINATION RULE:',
      '- Every "quote", "snippet", "fix.wrong", "upgrade.from", "pronunciation.word", "quick_drill_words", and "intonation_fixes.sentence" MUST come VERBATIM from the transcript.',
      '- Inside "question_reports[i]", every item in "fixes[].wrong", "pronunciation_words[].word", and "upgrades[].from" MUST come VERBATIM from THAT question\'s own verbatim_transcript.',
      '- NEVER copy example phrases or invent words the candidate did NOT say.',
      '- Use measured speech metrics faithfully; do NOT invent fake pauses if long_pauses_count is 0.',
      '- FLUENCY TAG RULE: Inside "module2_fluency.tags" and "issue_details[].tag", ONLY use clean Vietnamese labels from: "NGỪNG DÀI", "LẶP TỪ", "TỰ SỬA NHIỀU", "NÓI CHẬM", "NHIỀU TỪ ĐỆM", "NÓI NHANH", "NHỊP NÓI ỔN ĐỊNH". NEVER output English tokens like LONG_PAUSE, SELF_CORRECTION, REPETITION, SLOW_SPEECH, HIGH_FILLER, and NEVER duplicate tags.',
      '- DURATION RANGE RULE: "module2_fluency.recommended_range" MUST be a duration range in seconds/minutes (e.g. "' + getRecommendedRange(mode, transcripts.length) + '"), NEVER WPM!',
      '',
      'Topic: ' + (opts.topicTitle || 'IELTS Speaking'),
      'Mode: ' + getPartLabel(mode),
      'Required keys inside "parts": ' + JSON.stringify(requiredPartKeys),
      'Measured Speech Metrics (ground truth): ' + JSON.stringify(measuredMetrics),
      'Candidate Questions & Verbatim Transcripts (' + transcripts.length + ' items): ' + JSON.stringify(indexedTranscripts),
      '',
      'Return JSON with this exact structure:',
      '{',
      '  "parts": {',
      '    "' + requiredPartKeys[0] + '": {"FC": 6, "LR": 6, "GRA": 5, "P": 5, "evidence": {"FC": "exact quote", "LR": "exact quote", "GRA": "exact quote"}}',
      '  },',
      '  "penalties": [],',
      '  "signs": [],',
      '  "internal": {"H1": false, "H2": false, "H3": false, "H4": false, "injection": false, "surprise_questions": []},',
      '  "criteria_tips": {',
      '    "FC": {"reason_for_band": "Vietnamese reason why this FC score", "to_reach_plus_half": "Specific action to reach +0.5 FC"},',
      '    "LR": {"reason_for_band": "Vietnamese reason why this LR score", "to_reach_plus_half": "Specific action to reach +0.5 LR"},',
      '    "GRA": {"reason_for_band": "Vietnamese reason why this GRA score", "to_reach_plus_half": "Specific action to reach +0.5 GRA"},',
      '    "P": {"reason_for_band": "Vietnamese reason why this P score", "to_reach_plus_half": "Specific action to reach +0.5 P"}',
      '  },',
      '  "summary": {',
      '    "strength": "1 specific encouraging Vietnamese sentence",',
      '    "advice": "1-2 concise Vietnamese sentences on top priority",',
      '    "quick_drill_words": ["exact word from transcript"]',
      '  },',
      '  "question_reports": [',
      '    {',
      '      "index": 0,',
      '      "partKey": "' + (transcripts[0] ? transcripts[0].partKey : 'part_1') + '",',
      '      "question": "exact prompt",',
      '      "durationSec": 30,',
      '      "verbatim_transcript": "exact words spoken in this question",',
      '      "scores": {"FC": 5, "LR": 5, "GRA": 5, "P": 5},',
      '      "strength": "1 specific encouraging Vietnamese sentence citing what the candidate actually said in THIS question",',
      '      "advice": "1 concrete actionable Vietnamese tip for THIS question",',
      '      "fixes": [{"id": 1, "wrong": "exact substring from THIS question", "right": "natural corrected version", "tag": "THÌ|COLOCATION|GIỚI TỪ|LẶP TỪ|CHIA ĐỘNG TỪ|DÙNG TỪ SAI NGHĨA|CẤU TRÚC CÂU", "reason": "clear Vietnamese explanation (why wrong + how to fix)", "why_wrong_and_band_impact": "detailed Vietnamese reason & band impact", "natural_fix_band_7": "natural Band 7 correction", "elite_upgrade_band_8_5": "Band 8.5+ rewrite keeping original idea"}],',
      '      "pronunciation_words": [{"word": "exact word from THIS question", "category": "MẤT ÂM CUỐI|TRỌNG ÂM TỪ|ÂM /θ/ /ð/|NGUYÊN ÂM|CỤM PHỤ ÂM", "severity": "heavy|light", "ipa_standard": "/.../", "ipa_user": "/.../", "tip": "specific Vietnamese tongue/mouth/stress instruction (ước lượng từ bản chép Whisper)"}],',
      '      "upgrades": [{"from": "simple phrase from THIS question", "to": "natural Band 7+ upgrade", "example": "Full natural English sentence"}],',
      '      "band_next_model": "Natural upgraded answer (+1.0 band) rewritten from THIS question\'s own ideas with **highlighted collocations**",',
      '      "band_8_model": "Band 8.0 natural answer for THIS question with **highlighted collocations**"',
      '    }',
      '  ],',
      '  "module1_question_check": {',
      '    "passed_count": 2, "total_count": 3,',
      '    "question_type": "Trả lời trực tiếp | Mô tả Cue Card | Nguyên nhân – giải pháp",',
      '    "framework_name": "Khung PEEL / Khung trả lời IELTS",',
      '    "framework_desc": "Brief Vietnamese structure & target duration",',
      '    "checklist": [{"label": "Vietnamese criterion", "status": "pass|partial|miss", "quote": "exact snippet from transcript"}],',
      '    "self_reflection": ["Câu hỏi gợi mở 1?", "Câu hỏi gợi mở 2?"]',
      '  },',
      '  "module2_fluency": {',
      '    "tags": ["NHỊP NÓI ỔN ĐỊNH"],',
      '    "duration_sec": ' + (measuredMetrics.duration_sec || 0) + ',',
      '    "recommended_range": "' + getRecommendedRange(mode, transcripts.length) + '",',
      '    "wpm": ' + (measuredMetrics.wpm || 0) + ',',
      '    "filler_per_min": ' + (measuredMetrics.filler_per_min || 0) + ',',
      '    "long_pauses_count": ' + (measuredMetrics.long_pauses_count || 0) + ',',
      '    "max_pause_sec": ' + (measuredMetrics.max_pause_sec || 0) + ',',
      '    "repeat_count": ' + (measuredMetrics.repeat_count || 0) + ',',
      '    "timeline": [{"type": "speech", "duration": 6.2}],',
      '    "issue_details": [{"tag": "NGỪNG DÀI", "text": "Vietnamese explanation"}],',
      '    "note": "1 concise Vietnamese note"',
      '  },',
      '  "module3_coherence": {',
      '    "flow": [{"role": "Trả lời|Lý do|Ví dụ|Chi tiết|Kết luận", "color": "dark|olive|purple|blue", "snippet": "exact short quote from transcript"}],',
      '    "linking_issue": "Vietnamese note on connectors/repetition",',
      '    "structure_tip": "Vietnamese structure suggestion",',
      '    "idea_tip": "Vietnamese idea expansion tip"',
      '  },',
      '  "module4_pronunciation": {',
      '    "error_groups": [{"title": "CATEGORY – WORD1, WORD2", "desc": "Vietnamese explanation"}],',
      '    "overview": "1 concise Vietnamese sentence (note this is estimated from Whisper text)",',
      '    "intonation_fixes": [{"sentence": "exact phrase from transcript", "tip": "Vietnamese stress/intonation tip"}],',
      '    "words": [{"word": "exact word from transcript", "category": "MẤT ÂM CUỐI|TRỌNG ÂM TỪ|ÂM /θ/ /ð/|NGUYÊN ÂM|CỤM PHỤ ÂM", "severity": "heavy|light", "ipa_standard": "/.../", "ipa_user": "/.../", "tip": "Specific Vietnamese tongue/mouth/stress tip"}]',
      '  },',
      '  "module5_vocab_grammar": {',
      '    "raw_transcript": "exact verbatim transcript joined across responses",',
      '    "fixes": [{"id": 1, "wrong": "exact substring from transcript", "right": "corrected version", "tag": "THÌ|COLOCATION|GIỚI TỪ|LẶP TỪ|CHIA ĐỘNG TỪ|DÙNG TỪ SAI NGHĨA|CẤU TRÚC CÂU", "reason": "Vietnamese explanation", "why_wrong_and_band_impact": "Vietnamese reason & band impact", "natural_fix_band_7": "natural Band 7 fix", "elite_upgrade_band_8_5": "Band 8.5+ rewrite keeping original idea"}],',
      '    "upgrades": [{"from": "simple phrase from transcript", "to": "natural Band 7.5+ upgrade", "example": "Full English sentence example"}]',
      '  },',
      '  "module6_samples": {',
      '    "band6": {',
      '      "label": "BÀI MẪU BAND 7.0",',
      '      "text": "Natural improved answer keeping candidate ideas with **highlighted collocations**",',
      '      "differences": ["Thay ... bằng ... để tự nhiên hơn."],',
      '      "vocab": [{"phrase": "collocation", "meaning": "Vietnamese meaning"}]',
      '    },',
      '    "band8": [',
      '      {"title": "BÀI MẪU 1 · PHÁT TRIỂN TỪ Ý CỦA BẠN", "text": "Full Band 8 answer with **phrase**", "vocab": [{"phrase": "...", "meaning": "..."}]},',
      '      {"title": "BÀI MẪU 2 · MỘT HƯỚNG KHÁC", "text": "Full Band 8 alternative angle with **phrase**", "vocab": [{"phrase": "...", "meaning": "..."}]}',
      '    ]',
      '  }',
      '}',
      'Include ALL ' + transcripts.length + ' items inside "question_reports" (index 0..' + (transcripts.length - 1) + ') and include all keys in "parts" (' + requiredPartKeys.join(', ') + ').'
    ].join('\n');

    var res = await fetch(GROQ_BASE + '/chat/completions', {
      method: 'POST',
      signal: signal,
      headers: {
        'Authorization': 'Bearer ' + key,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: cleanModel,
        response_format: { type: 'json_object' },
        temperature: 0.2,
        max_tokens: 6144,
        messages: [
          { role: 'system', content: sysPrompt },
          { role: 'user', content: prompt }
        ]
      })
    });
    if (!res.ok) {
      var errText = '';
      try { errText = (await res.json())?.error?.message || ''; } catch (e) {}
      throw new Error('Groq grading failed (HTTP ' + res.status + '): ' + errText);
    }
    var payload = await res.json();
    var choice = payload && payload.choices && payload.choices[0];
    if (choice && choice.finish_reason && choice.finish_reason !== 'stop') {
      throw new Error('Phản hồi từ Groq bị cắt giữa chừng (' + choice.finish_reason + '). Chưa chấm để tránh bịa điểm.');
    }
    var raw = (choice && choice.message && choice.message.content) || '{}';
    var parsed = safeParseJson(raw);
    if (window.ScoringRubric && typeof window.ScoringRubric.validateOutput === 'function') {
      window.ScoringRubric.validateOutput(parsed, transcripts.map(function (t, ti) { return { index: ti }; }), false);
    }

    var autoPenalties = Array.isArray(parsed.penalties) ? parsed.penalties.slice() : [];
    var p2t = transcripts.find(function (t) { return t.partKey === 'part_2'; });
    if (p2t && p2t.durationSec > 0 && p2t.durationSec < 60 && autoPenalties.indexOf('T2') === -1) {
      autoPenalties.push('T2');
    }

    var normParts = window.ScoringRubric ? window.ScoringRubric.normalizePartsInput(parsed.parts) : (parsed.parts || {});
    // If LLM omitted "parts", derive present part keys from question_reports scores
    if (!Object.keys(normParts).length && Array.isArray(parsed.question_reports) && parsed.question_reports.length) {
      var buckets = {};
      parsed.question_reports.forEach(function (qr) {
        if (!qr || !qr.scores) return;
        var pk = partShortMap[qr.partKey] || requiredPartKeys[0] || 'p1';
        if (!buckets[pk]) buckets[pk] = { FC: [], LR: [], GRA: [], P: [] };
        ['FC', 'LR', 'GRA', 'P'].forEach(function (c) {
          var v = Number(qr.scores[c]);
          if (Number.isFinite(v)) buckets[pk][c].push(v);
        });
      });
      Object.keys(buckets).forEach(function (pk) {
        normParts[pk] = {};
        ['FC', 'LR', 'GRA', 'P'].forEach(function (c) {
          var arr = buckets[pk][c];
          normParts[pk][c] = arr.length ? clampIntBand(arr.reduce(function (a, b) { return a + b; }, 0) / arr.length, 5) : 5;
        });
      });
    }

    var hasWhisperAudio = transcripts.some(function (t) { return Boolean(t.hasAudio || t.durationSec > 0); });
    var computedAsrConf = totalWords >= 30 ? (hasWhisperAudio ? 0.90 : 0.80) : 0.45;
    var calc = window.ScoringRubric
      ? window.ScoringRubric.finalBand({
          parts: normParts,
          total_words: totalWords,
          asr_confidence: computedAsrConf,
          penalties: autoPenalties,
          signs: Array.isArray(parsed.signs) ? parsed.signs : []
        })
      : {
          status: 'ok',
          band: roundIeltsBand(5.5),
          raw: 5.5,
          criteria: { FC: 6, LR: 5, GRA: 5, P: 6 },
          penalties: autoPenalties,
          signs: [],
          bonusApplied: false,
          penaltyApplied: false
        };

    if (calc.status === 'khong_du_du_lieu') {
      throw new Error('Không đủ dữ liệu để ước lượng band (bài nói dưới 30 từ hoặc thiếu nội dung). Bạn hãy nói dài hơn rồi chấm lại nhé!');
    }

    var six = sanitizeSixModules(parsed, transcripts, calc, mode, speechMetrics);
    var questionReports = sanitizeQuestionReports(parsed, transcripts, six, calc, true);

    // Align part_analyses[pk].questions_and_responses cleanly with questionReports (keeps audio playback URLs aligned by index)
    var partAnalyses = {
      part_1: { questions_and_responses: [] },
      part_2: { questions_and_responses: [] },
      part_3: { questions_and_responses: [] }
    };
    questionReports.forEach(function (qr) {
      var target = partAnalyses[qr.partKey] || partAnalyses.part_1;
      var qFixes = qr.fixes.map(function (fx) {
        return {
          original_sentence: fx.wrong,
          natural_correction: fx.right,
          error_category: fx.tag,
          explanation_vi: fx.reason,
          also_valid: ''
        };
      });
      var qProns = qr.pronunciation_words.map(function (w) {
        return {
          word: w.word,
          ipa_target: w.ipa_standard,
          spoken_ipa: w.ipa_user,
          syllable_stress: '',
          severity: w.severity === 'heavy' ? 'major' : 'minor',
          error_type: w.category,
          spoken_issue_vi: w.tip
        };
      });

      target.questions_and_responses.push({
        index: qr.index,
        question: qr.question,
        durationSec: qr.durationSec || 0,
        verbatim_transcript: qr.verbatim_transcript,
        transcript: qr.verbatim_transcript,
        scores: qr.scores,
        strength: qr.strength,
        advice: qr.advice,
        pronunciation_flags: qProns,
        sentence_corrections: qFixes,
        upgrades: qr.upgrades,
        band_7_model: qr.band_next_model || six.module6_samples.band6.text || '',
        band_8_model: qr.band_8_model || ''
      });
      if (!target.band_7_model && (qr.band_next_model || six.module6_samples.band6.text)) {
        target.band_7_model = qr.band_next_model || six.module6_samples.band6.text;
      }
    });

    var report = {
      id: 'test-' + Date.now(),
      timestamp: new Date().toISOString(),
      model: 'groq/' + cleanModel + ' + whisper-v3-turbo',
      topicTitle: opts.topicTitle || 'IELTS Speaking',
      mode: mode,
      partLabel: getPartLabel(mode),
      isDemo: false,
      isTextOnlyFallback: true,
      pronunciation_source: 'none_whisper_text_only',
      // §5.10 STRICT: Groq Whisper only reads text -> NO P score, NO overall band, NO CEFR, NO fake IPA!
      overall_band: null,
      cefr_level: null,
      scores: { FC: six.scores.FC, LR: six.scores.LR, GRA: six.scores.GRA, P: null },
      summary: six.summary,
      question_reports: questionReports.map(function (qr) {
        qr.scores = { FC: qr.scores.FC, LR: qr.scores.LR, GRA: qr.scores.GRA, P: null };
        qr.pronunciation_words = [];
        return qr;
      }),
      module1_question_check: six.module1_question_check,
      module2_fluency: six.module2_fluency,
      module3_coherence: six.module3_coherence,
      module4_pronunciation: { error_groups: [], overview: 'Groq chỉ đọc bản chép lời từ Whisper nên không chấm phát âm và không tính band tổng.', intonation_fixes: [], words: [] },
      module5_vocab_grammar: six.module5_vocab_grammar,
      module6_samples: six.module6_samples,
      part_analyses: partAnalyses,
      // Backward-compatible root fields
      _internal: parsed.internal || {},
      penalties_applied: calc.penalties,
      excellence_signs: calc.signs,
      rubric_meta: { raw: null, bonusApplied: false, penaltyApplied: calc.penaltyApplied, label: 'Chấm tạm qua Groq (không có điểm P & band tổng)' },
      examiner_executive_summary: six.summary.strength,
      examiner_summary_vi: six.summary.strength,
      examiner_summary_en: 'Estimated FC/LR/GRA from Whisper transcript only (no acoustic pronunciation score).',
      next_step: six.summary.advice,
      criteria_breakdown: (function () {
        var ct = (parsed.criteria_tips && typeof parsed.criteria_tips === 'object') ? parsed.criteria_tips : {};
        return [
          {
            code: 'FC',
            name: 'Fluency & Coherence (đánh giá từ bản chép, độ tin cậy thấp)',
            band_score: six.scores.FC,
            summary_vi: six.module2_fluency.note || six.summary.strength,
            reason_for_band: String((ct.FC && ct.FC.reason_for_band) || six.module2_fluency.note || six.summary.strength || '').trim(),
            to_reach_plus_half: String((ct.FC && ct.FC.to_reach_plus_half) || 'Giảm khoảng ngừng dài trên 1.5s và dùng liên từ chuyển ý đa dạng hơn.').trim(),
            band_justification: 'Estimated from Whisper transcript text (low confidence).'
          },
          {
            code: 'LR',
            name: 'Lexical Resource',
            band_score: six.scores.LR,
            summary_vi: six.module3_coherence.linking_issue || 'Xem bảng nâng cấp từ vựng ở Module 5.',
            reason_for_band: String((ct.LR && ct.LR.reason_for_band) || six.module3_coherence.linking_issue || '').trim(),
            to_reach_plus_half: String((ct.LR && ct.LR.to_reach_plus_half) || 'Thay các từ lặp cơ bản bằng collocations chính xác theo chủ đề.').trim(),
            band_justification: 'Estimated from lexical diversity and collocations.'
          },
          {
            code: 'GRA',
            name: 'Grammatical Range & Accuracy',
            band_score: six.scores.GRA,
            summary_vi: six.summary.advice,
            reason_for_band: String((ct.GRA && ct.GRA.reason_for_band) || six.summary.advice || '').trim(),
            to_reach_plus_half: String((ct.GRA && ct.GRA.to_reach_plus_half) || 'Kết hợp tối thiểu 2–3 kiểu câu phức (mệnh đề quan hệ, điều kiện, nhượng bộ) chính xác.').trim(),
            band_justification: 'Estimated from sentence structure and accuracy.'
          },
          {
            code: 'P',
            name: 'Pronunciation (không có dữ liệu âm thanh)',
            band_score: null,
            summary_vi: 'Groq chỉ nhận văn bản từ Whisper nên không chấm phát âm.',
            reason_for_band: 'Chưa chấm vì không gửi âm thanh trực tiếp cho mô hình.',
            to_reach_plus_half: 'Dùng Gemini 3.8 Flash để nghe và chấm phát âm thật.',
            band_justification: 'No acoustic audio model used.'
          }
        ];
      })(),
      lexical_upgrades: six.module5_vocab_grammar.upgrades.map(function (u) {
        return { basic: u.from, better: u.to, vi: u.example };
      }),
      key_vocabulary_upgrades: six.module5_vocab_grammar.upgrades.map(function (u) {
        return { basic: u.from, better: u.to, vi: u.example };
      })
    };

    return report;
  }

  window.GroqEngine = {
    testConnection: testConnection,
    evaluateSubmission: evaluateSubmission
  };
})();
