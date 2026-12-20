/* Limber — storage (browser only) and the personalisation engine. */
(function () {
  'use strict';
  var D = window.LimberData;
  var KEY = 'limber.v1';

  function defaults() {
    return {
      profile: { setupDone: false, level: null, goal: null, length: 10, care: [], careDeclined: false },
      settings: { rest: 10, intensity: 'standard', sound: true, weeklyGoal: 4, todayLength: null },
      sessions: [], custom: [], tests: [], feedback: [], learnedResetAt: null
    };
  }

  var mem = null;
  function load() {
    var d = defaults();
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var s = JSON.parse(raw);
        Object.keys(d).forEach(function (k) {
          if (s[k] === undefined) return;
          if (d[k] && typeof d[k] === 'object' && !Array.isArray(d[k])) d[k] = Object.assign(d[k], s[k]);
          else d[k] = s[k];
        });
      }
    } catch (e) { if (mem) return mem; }
    return d;
  }
  function save(state) {
    mem = state;
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* private mode: keep in memory */ }
  }

  /* ---------- dates ---------- */
  function dayKey(d) {
    d = d ? new Date(d) : new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function weekStart(d) {
    d = d ? new Date(d) : new Date();
    var x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
    return x;
  }

  /* ---------- feedback-driven learning ---------- */
  // Feedback areas people can report, and what they mean for the engine.
  var FEEL_AREAS = {
    neck: { label: 'Neck', joint: 'neck', area: 'neck' },
    shoulders: { label: 'Shoulders', joint: 'shoulders', area: 'shoulders' },
    upperBack: { label: 'Upper back', area: 'upperBack' },
    lowerBack: { label: 'Lower back', joint: 'lowerBack', area: 'lowerBack' },
    hips: { label: 'Hips', joint: 'hips', area: 'hips' },
    hamstrings: { label: 'Back of legs', area: 'hamstrings' },
    quads: { label: 'Front of thighs', area: 'quads' },
    knees: { label: 'Knees', joint: 'knees' },
    calves: { label: 'Calves', area: 'calves' },
    wrists: { label: 'Wrists', joint: 'wrists' }
  };

  function recentFeedback(state) {
    var since = state.learnedResetAt ? new Date(state.learnedResetAt).getTime() : 0;
    var cutoff = Date.now() - 45 * 864e5;
    return state.feedback.filter(function (f) {
      var t = new Date(f.at).getTime();
      return t > since && t > cutoff;
    });
  }

  function learned(state) {
    var fb = recentFeedback(state);
    var last = fb.slice(-6);
    var soreCount = {}, tight = {};
    last.forEach(function (f) {
      (f.areas || []).forEach(function (a) {
        if (f.feel === 'sore') soreCount[a] = (soreCount[a] || 0) + 1;
      });
    });
    fb.slice(-3).forEach(function (f) {
      if (f.feel === 'tight') (f.areas || []).forEach(function (a) { tight[a] = true; });
    });
    var eased = Object.keys(soreCount).filter(function (a) { return soreCount[a] >= 2; });
    // progression: consecutive "fine" sessions, most recent first
    var streak = 0;
    for (var i = fb.length - 1; i >= 0; i--) { if (fb[i].feel === 'fine') streak++; else break; }
    var level = Math.min(3, Math.floor(streak / 3));
    if (eased.length) level = Math.min(level, 1);
    return { eased: eased, tight: Object.keys(tight), progressLevel: level, progress: 1 + 0.1 * level, streak: streak };
  }

  // Everything that shapes a routine for this person, in one place.
  function context(state) {
    var p = state.profile;
    var care = p.careDeclined ? [] : (p.care || []).slice();
    var L = learned(state);
    var easedJoints = [], easedAreas = [];
    L.eased.forEach(function (a) {
      var m = FEEL_AREAS[a]; if (!m) return;
      if (m.joint) easedJoints.push(m.joint);
      if (m.area) easedAreas.push(m.area);
    });
    var careAll = care.slice();
    easedJoints.forEach(function (j) { if (careAll.indexOf(j) < 0) careAll.push(j); });
    var tightAreas = [];
    L.tight.forEach(function (a) { var m = FEEL_AREAS[a]; if (m && m.area) tightAreas.push(m.area); });
    return {
      care: care, careAll: careAll, easedJoints: easedJoints, easedAreas: easedAreas, eased: L.eased,
      tightAreas: tightAreas, progress: L.progress, progressLevel: L.progressLevel,
      level: p.level, goal: p.goal
    };
  }

  // How a stretch relates to the person's care areas.
  function careInfo(st, ctx) {
    var heavy = [], light = [];
    ctx.careAll.forEach(function (j) {
      var v = (st.loads || {})[j] || 0;
      if (v >= 2) heavy.push(j); else if (v === 1) light.push(j);
    });
    return { heavy: heavy, light: light };
  }

  function jointList(js) {
    var names = js.map(function (j) { return D.JOINTS[j]; });
    if (names.length <= 1) return names.join('');
    return names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1];
  }

  var INTENSITY = { gentle: 0.75, standard: 1, deeper: 1.4 };
  function round5(n) { return Math.max(15, Math.round(n / 5) * 5); }

  // Turn routine items into adapted items with notes. items: [{id, hold?}] or ids.
  function adapt(items, state, opts) {
    opts = opts || {};
    var ctx = context(state);
    var mult = INTENSITY[state.settings.intensity] || 1;
    var out = [];
    items.forEach(function (it) {
      if (typeof it === 'string') it = { id: it };
      var st = D.byId[it.id];
      if (!st) return;
      var notes = [];
      var info = careInfo(st, ctx);
      var swapped = null;
      if (info.heavy.length && !opts.noSwap && st.gentler) {
        var g = D.byId[st.gentler];
        if (g && !careInfo(g, ctx).heavy.length) {
          swapped = st;
          notes.push({ type: 'swap', short: 'Gentler swap for ' + st.name, text: 'Swapped for a gentler option because ' + st.name + ' puts a lot of load through your ' + jointList(info.heavy) + '.' });
          st = g;
          info = careInfo(st, ctx);
        }
      }
      if (info.heavy.length) notes.push({ type: 'care', short: 'Loads your ' + jointList(info.heavy) + '. See the gentler option.', text: 'This one puts a lot of load through your ' + jointList(info.heavy) + '. Try the gentler option below, or skip it.' });
      else if (info.light.length) notes.push({ type: 'light', short: 'Go gently: ' + jointList(info.light), text: 'Some load on your ' + jointList(info.light) + '. Go gently and use the modification if needed.' });
      var base = it.hold && !swapped ? it.hold : st.hold;
      var custom = !!(it.hold && !swapped);
      var factor = custom ? 1 : mult * ctx.progress;
      var eased = st.areas.some(function (a) { return ctx.easedAreas.indexOf(a) >= 0; }) ||
        Object.keys(st.loads || {}).some(function (j) { return ctx.easedJoints.indexOf(j) >= 0; });
      if (eased) { factor *= 0.8; notes.push({ type: 'ease', short: 'Shorter hold after recent soreness', text: 'Shorter hold, because you have mentioned soreness here recently.' }); }
      out.push({ id: st.id, st: st, from: swapped ? swapped.id : null, hold: custom && !eased ? base : round5(base * factor), notes: notes });
    });
    return out;
  }

  function toSteps(adapted) {
    var steps = [];
    adapted.forEach(function (a) {
      if (a.st.sided) {
        steps.push({ st: a.st, item: a, side: 1, hold: a.hold });
        steps.push({ st: a.st, item: a, side: 2, hold: a.hold });
      } else steps.push({ st: a.st, item: a, side: 0, hold: a.hold });
    });
    return steps;
  }

  function restSeconds(state) { return state.settings.rest === 'tap' ? 8 : state.settings.rest; }

  function duration(steps, state) {
    var rest = restSeconds(state), t = 5;
    steps.forEach(function (s, i) {
      t += s.hold;
      if (i < steps.length - 1) t += steps[i + 1].side === 2 ? Math.min(rest, 5) : rest;
    });
    return t;
  }

  /* ---------- today's stretch ---------- */
  var GOAL_W = {
    flexibility: { hamstrings: 3, hips: 3, calves: 1.5, lowerBack: 1, fullBody: 2, shoulders: 1, quads: 1.5 },
    posture: { shoulders: 3, upperBack: 3, neck: 2.5, lowerBack: 2, hips: 1.5 },
    recovery: { calves: 3, hamstrings: 3, quads: 3, hips: 2, lowerBack: 1 },
    relaxation: { lowerBack: 3, hips: 2, neck: 2, fullBody: 1, upperBack: 1 }
  };
  var NEUTRAL_W = { fullBody: 2, lowerBack: 1.5, hips: 1.5, hamstrings: 1.5, shoulders: 1.5, calves: 1, neck: 1, upperBack: 1, quads: 1 };

  function momentNow(d) {
    var h = (d || new Date()).getHours();
    if (h < 11) return 'morning';
    if (h < 16) return 'desk';
    if (h < 20) return 'evening';
    return 'bed';
  }
  var MOMENT_NAME = { morning: 'Morning', desk: 'Midday', evening: 'Evening', bed: 'Wind-down' };

  function seeded(seed) {
    var h = 2166136261;
    for (var i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619); }
    return function () { h += 0x6D2B79F5; var t = h; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }

  function today(state, minutes, when) {
    var ctx = context(state);
    var moment = momentNow(when);
    var rnd = seeded(dayKey(when) + ':' + minutes + ':' + moment);
    var cap = ctx.level === 'regular' ? 3 : 2;
    var W = GOAL_W[ctx.goal] || NEUTRAL_W;
    var lastIds = {};
    state.sessions.slice(-2).forEach(function (s) { (s.stretchIds || []).forEach(function (id) { lastIds[id] = 1; }); });
    var cands = D.stretches.filter(function (st) {
      if (st.difficulty > cap) return false;
      if (careInfo(st, ctx).heavy.length) return false;
      if (moment === 'desk' && st.moments.indexOf('desk') < 0) return false;
      if (moment === 'bed' && st.moments.indexOf('bed') < 0) return false;
      return true;
    });
    D.stretches.forEach(function (st) {
      var sc = 0;
      st.areas.forEach(function (a) { sc += W[a] || 0; if (ctx.tightAreas.indexOf(a) >= 0) sc += 2; });
      if (st.moments.indexOf(moment) >= 0) sc += 3;
      if (ctx.level === 'new' && st.difficulty === 1) sc += 1;
      if (ctx.goal === 'relaxation' && st.motion === 'hold' && (st.pos === 'lying' || st.pos === 'seated')) sc += 1.5;
      if (lastIds[st.id]) sc -= 2.5;
      sc += rnd() * 2.5;
      st._score = sc;
    });
    cands.sort(function (a, b) { return b._score - a._score; });
    var budget = minutes * 60, picked = [];
    for (var i = 0; i < cands.length; i++) {
      var trial = picked.concat([cands[i].id]);
      var t = duration(toSteps(adapt(trial, state)), state);
      if (t <= budget + 20) picked = trial;
      if (t >= budget - 20) break;
    }
    // Not enough suitable stretches for this moment? Widen the pool gently (never standing ones before bed).
    if (duration(toSteps(adapt(picked, state)), state) < budget - 60) {
      var extra = D.stretches.filter(function (st) {
        return picked.indexOf(st.id) < 0 && st.difficulty <= cap && !careInfo(st, ctx).heavy.length &&
          !(moment === 'bed' && (st.pos === 'standing' || st.motion === 'loop' || st.difficulty > 1)) && !(moment === 'desk' && st.equipment.indexOf('mat') >= 0);
      }).sort(function (a, b) { return (b._score || 0) - (a._score || 0); });
      for (var j = 0; j < extra.length; j++) {
        var trial2 = picked.concat([extra[j].id]);
        var t2 = duration(toSteps(adapt(trial2, state)), state);
        if (t2 <= budget + 20) picked = trial2;
        if (t2 >= budget - 20) break;
      }
    }
    // Gentle order: warm-up flows first within each position, standing before floor.
    picked.sort(function (a, b) {
      var A = D.byId[a], B = D.byId[b];
      var pa = D.POS_ORDER[A.pos], pb = D.POS_ORDER[B.pos];
      if (pa !== pb) return pa - pb;
      return (A.motion === 'hold' ? 1 : 0) - (B.motion === 'hold' ? 1 : 0);
    });
    return { id: 'today-' + minutes, name: MOMENT_NAME[moment] + ' stretch', blurb: 'Picked for ' + (ctx.goal ? 'your ' + ctx.goal + ' goal, ' : '') + 'the time of day and how recent sessions felt.', items: picked, generated: true, minutes: minutes };
  }

  /* ---------- progress ---------- */
  function weekSessions(state, d) {
    var ws = weekStart(d).getTime(), we = ws + 7 * 864e5;
    return state.sessions.filter(function (s) { var t = new Date(s.at).getTime(); return t >= ws && t < we; });
  }

  var TESTS = [
    { id: 'toeTouch', name: 'Toe touch', unit: 'cm', lowerBetter: true, min: -40, max: 80,
      how: 'Stand tall, feet together, knees straight but not locked. Slowly reach down toward the floor and hold for a moment. Measure the gap between your fingertips and the floor.',
      input: 'Gap to the floor, in cm (0 if you touch it)' },
    { id: 'behindBack', name: 'Behind-the-back reach', unit: 'cm', lowerBetter: true, min: -30, max: 60,
      how: 'Reach one hand over your shoulder and down your back, and the other hand up from below. Measure the gap between your fingertips. Test your tighter side each time.',
      input: 'Gap between fingertips, in cm (0 if they touch, negative if they overlap)' },
    { id: 'squat', name: 'Deep squat comfort', unit: '/5', lowerBetter: false, min: 1, max: 5,
      how: 'Holding something sturdy if you like, lower into a comfortable deep squat with heels down if you can. Rate how comfortable it feels.',
      input: '1 = could not get far, 5 = could rest there easily' },
    { id: 'balance', name: 'Single-leg balance', unit: 's', lowerBetter: false, min: 0, max: 60,
      how: 'Stand near a wall or chair for safety. Lift one foot and time how long you can balance, up to 60 seconds. Use your less steady leg each time.',
      input: 'Seconds balanced (up to 60)' }
  ];

  function testChange(state, id) {
    var vals = state.tests.filter(function (t) { return typeof t[id] === 'number'; });
    if (vals.length < 2) return null;
    var first = vals[0], last = vals[vals.length - 1];
    var def = TESTS.filter(function (t) { return t.id === id; })[0];
    var diff = last[id] - first[id];
    var better = def.lowerBetter ? -diff : diff;
    return { first: first, last: last, diff: diff, better: better, def: def };
  }

  function encouragement(state) {
    var best = null;
    TESTS.forEach(function (t) {
      var c = testChange(state, t.id);
      if (!c || c.better <= 0) return;
      var rel = c.better / (t.id === 'squat' ? 1 : t.id === 'balance' ? 10 : 5);
      if (!best || rel > best.rel) best = { c: c, rel: rel };
    });
    if (best) {
      var c = best.c, since = new Date(c.first.at).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
      var amt = Math.abs(c.diff);
      var line = {
        toeTouch: 'Your toe-touch gap is ' + amt + ' cm smaller than in ' + since + '.',
        behindBack: 'Your hands are ' + amt + ' cm closer behind your back than in ' + since + '.',
        squat: 'Deep squats feel more comfortable than they did in ' + since + '.',
        balance: 'You can balance ' + amt + ' seconds longer than in ' + since + '.'
      }[c.def.id];
      return line + ' Nice work.';
    }
    var wk = weekSessions(state).length, goal = state.settings.weeklyGoal;
    var fb = recentFeedback(state).slice(-6);
    var fine = fb.filter(function (f) { return f.feel === 'fine'; }).length;
    if (wk >= goal) return 'You have reached your weekly goal. Anything more is a bonus.';
    if (fb.length >= 3 && fine >= Math.ceil(fb.length * 0.6)) return 'Most of your recent sessions have felt fine. Your body is getting used to this.';
    var total = state.sessions.length;
    if (total >= 10) return total + ' sessions so far. That kind of consistency is what helps flexibility most.';
    if (total > 0) return 'You have stretched ' + total + (total === 1 ? ' time' : ' times') + ' so far. Every session counts.';
    return 'Your first stretch is the hardest to start. Five minutes is plenty.';
  }

  window.Limber = {
    load: load, save: save, defaults: defaults, dayKey: dayKey, weekStart: weekStart,
    context: context, careInfo: careInfo, adapt: adapt, toSteps: toSteps, duration: duration, today: today,
    learned: learned, FEEL_AREAS: FEEL_AREAS, weekSessions: weekSessions, TESTS: TESTS, testChange: testChange,
    encouragement: encouragement, jointList: jointList, momentNow: momentNow, restSeconds: restSeconds
  };
})();
