/* Limber — the app: views, routine player, builder, progress and settings. */
(function () {
  'use strict';
  var D = window.LimberData, E = window.Limber, F = window.Figure;
  var state = E.load();
  var app = document.getElementById('app');
  var navEl = document.getElementById('nav');
  var mounted = [];

  function save() { E.save(state); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(sel, el) { return (el || document).querySelector(sel); }
  function $$(sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function mins(sec) { var m = Math.round(sec / 60); return m < 1 ? '1 min' : m + ' min'; }
  function fmtTime(s) { s = Math.max(0, Math.ceil(s)); return s >= 60 ? Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') : String(s); }

  /* ---------- icons ---------- */
  var I = {
    home: '<path d="M4 11.5 12 5l8 6.5V20a1 1 0 0 1-1 1h-4.5v-5.5h-5V21H5a1 1 0 0 1-1-1z"/>',
    list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
    book: '<path d="M5 4.5h9a3 3 0 0 1 3 3V20H8a3 3 0 0 1-3-3zM17 7.5h2V20h-2M8 17h9"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    play: '<path d="M8 5.5v13l11-6.5z" fill="currentColor"/>',
    pause: '<path d="M8 5v14M16 5v14" stroke-width="3"/>',
    next: '<path d="M6 5.5v13l9-6.5zM18 5v14" fill="currentColor"/>',
    prev: '<path d="M18 5.5v13l-9-6.5zM6 5v14" fill="currentColor"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    up: '<path d="M6 15l6-6 6 6"/>',
    down: '<path d="M6 9l6 6 6-6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    trash: '<path d="M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13"/>',
    sliders: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
    leaf: '<path d="M5 19C5 10 10 5 20 4c0 10-5 15-14 15zM5 19l8-8"/>'
  };
  function icon(n) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + I[n] + '</svg>'; }
  var LOGO = '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="15" fill="#4F8573"/><path d="M9 21c3-7 8-10 14-10M12 11.5a2.2 2.2 0 1 0 0-.1" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/></svg>';

  function toast(msg) {
    var t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg;
    document.body.appendChild(t); setTimeout(function () { t.remove(); }, 2600);
  }

  /* ---------- routines lookup ---------- */
  function todayLength() { return state.settings.todayLength || state.profile.length || 10; }
  function getRoutine(id) {
    if (/^today-\d+$/.test(id)) return E.today(state, parseInt(id.split('-')[1], 10));
    if (id.indexOf('one-') === 0) { var st = D.byId[id.slice(4)]; return st ? { id: id, name: st.name, items: [st.id], single: true } : null; }
    var r = D.routines.filter(function (x) { return x.id === id; })[0];
    if (r) return r;
    var c = state.custom.filter(function (x) { return x.id === id; })[0];
    if (c) return { id: c.id, name: c.name, items: c.items, custom: true, blurb: 'Your own routine.' };
    return null;
  }
  function plan(r) {
    var adapted = E.adapt(r.items, state);
    var steps = E.toSteps(adapted);
    return { adapted: adapted, steps: steps, seconds: E.duration(steps, state) };
  }

  /* ---------- router ---------- */
  function route() {
    mounted.forEach(function (m) { m.stop(); }); mounted = [];
    var h = location.hash.replace(/^#\/?/, '');
    var parts = h.split('/');
    var v = parts[0] || 'home';
    if (!state.profile.setupDone && !state.profile.setupSkipped && v === 'home') v = 'welcome';
    var views = { home: vHome, welcome: vWelcome, setup: vSetup, routines: vRoutines, routine: vRoutine, library: vLibrary, stretch: vStretch, progress: vProgress, tests: vTests, settings: vSettings, build: vBuild };
    var fn = views[v] || vHome;
    app.innerHTML = '';
    var tab = { home: 'home', routines: 'routines', routine: 'routines', build: 'routines', library: 'library', stretch: 'library', progress: 'progress', tests: 'progress', settings: 'settings' }[v];
    renderNav(tab, v === 'welcome' || v === 'setup');
    fn(parts.slice(1));
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);
  function go(h) { if (location.hash === h) route(); else location.hash = h; }

  function renderNav(active, hide) {
    navEl.hidden = !!hide;
    var items = [['home', 'Today', 'home'], ['routines', 'Routines', 'list'], ['library', 'Library', 'book'], ['progress', 'Progress', 'chart'], ['settings', 'Settings', 'gear']];
    navEl.innerHTML = '<div class="nav-in">' + items.map(function (i) {
      return '<a href="#/' + (i[0] === 'home' ? '' : i[0]) + '"' + (active === i[0] ? ' aria-current="page"' : '') + '>' + icon(i[2]) + i[1] + '</a>';
    }).join('') + '</div>';
  }

  function view(html) { var d = document.createElement('div'); d.className = 'view'; d.innerHTML = html; app.appendChild(d); return d; }
  function topbar(title, backHref, right) {
    return '<div class="topbar">' + (backHref ? '<a class="icon-btn back" href="' + backHref + '" aria-label="Back">' + icon('back') + '</a>' : '') +
      '<h1 style="flex:1;font-size:1.4rem">' + esc(title) + '</h1>' + (right || '') + '</div>';
  }
  function thumb(st, mirror) { return F.svg(st, { t: F.thumbT(st), mirror: mirror }); }

  /* ---------- welcome + setup ---------- */
  function vWelcome() {
    view('<div class="setup"><div class="brand">' + LOGO + 'Limber</div>' +
      '<div style="margin-top:8vh"><h1 style="font-size:2rem">Stretch a little,<br>every day.</h1>' +
      '<p class="muted" style="margin-top:12px">Short, calm routines you can do anywhere. No sign-up, and everything stays on this device.</p></div>' +
      '<div class="card soft" style="margin-top:28px"><h2>Want it tailored to you?</h2><p style="margin-top:6px">Four quick, optional questions about your level, goal and time. You can skip any of them and change them later.</p></div>' +
      '<p class="small muted" style="margin-top:16px">Limber is not medical advice. Stretching should never cause sharp pain. If something hurts, stop, and for injuries see a doctor or physiotherapist.</p>' +
      '<div class="foot"><a class="btn primary block" href="#/setup">Set up (30 seconds)</a><button class="btn ghost block" id="skip">Skip for now</button></div></div>');
    $('#skip').onclick = function () { state.profile.setupSkipped = true; save(); go('#/'); };
  }

  var setupDraft = null;
  function vSetup(args) {
    if (!setupDraft || args[0] === undefined) setupDraft = JSON.parse(JSON.stringify(state.profile));
    var step = parseInt(args[0] || '0', 10);
    var total = 4;
    var dots = '<div class="steps">' + [0, 1, 2, 3].map(function (i) { return '<i class="' + (i <= step ? 'on' : '') + '"></i>'; }).join('') + '</div>';
    var body = '';
    function opts(key, list) {
      return '<div class="choice">' + list.map(function (o) {
        return '<button data-k="' + key + '" data-v="' + o[0] + '" aria-pressed="' + (String(setupDraft[key]) === String(o[0])) + '"><strong>' + o[1] + '</strong>' + (o[2] ? '<span>' + o[2] + '</span>' : '') + '</button>';
      }).join('') + '</div>';
    }
    if (step === 0) body = '<h1>How much do you stretch now?</h1>' + opts('level', [['new', 'New to it', 'Little or no stretching lately'], ['some', 'Now and then', 'A few times a month'], ['regular', 'Regularly', 'Most weeks, comfortable with deeper stretches']]);
    if (step === 1) body = '<h1>What is your main goal?</h1>' + opts('goal', [['flexibility', 'Flexibility', 'Gradually increase your range'], ['posture', 'Posture', 'Ease desk and phone stiffness'], ['recovery', 'Recovery', 'Look after muscles after exercise'], ['relaxation', 'Relaxation', 'Slow down and unwind']]);
    if (step === 2) body = '<h1>How long do you usually have?</h1>' + opts('length', [[5, '5 minutes', 'A quick reset'], [10, '10 minutes', 'A proper stretch'], [20, '20 minutes', 'Time to go deeper']]);
    if (step === 3) {
      var care = setupDraft.care || [];
      body = '<h1>Any areas to be careful with?</h1><p class="muted">Optional. If you choose any, Limber will favour gentler variations for those areas, flag stretches that load them, and show modifications. Nothing here is a diagnosis.</p>' +
        '<div class="chips" style="margin-top:16px">' + Object.keys(D.JOINTS).map(function (j) {
          return '<button class="chip" data-care="' + j + '" aria-pressed="' + (care.indexOf(j) >= 0 && !setupDraft.careDeclined) + '">' + D.JOINTS[j].charAt(0).toUpperCase() + D.JOINTS[j].slice(1) + '</button>';
        }).join('') + '</div>' +
        '<div class="choice" style="margin-top:16px"><button data-none aria-pressed="' + (!setupDraft.careDeclined && !care.length && setupDraft._careAnswered === true) + '"><strong>Nothing to mention</strong></button>' +
        '<button data-declined aria-pressed="' + !!setupDraft.careDeclined + '"><strong>Prefer not to say</strong><span>Skip this entirely. Routines are based only on your goal, time and level.</span></button></div>' +
        '<p class="small muted" style="margin-top:16px">Not medical advice. Stop any stretch that causes sharp pain. For injuries or ongoing pain, see a doctor or physiotherapist.</p>';
    }
    var v = view('<div class="setup">' + '<div class="topbar"><a class="icon-btn back" href="' + (step ? '#/setup/' + (step - 1) : (state.profile.setupDone ? '#/settings' : '#/welcome')) + '" aria-label="Back">' + icon('back') + '</a><span class="muted small">Step ' + (step + 1) + ' of ' + total + '</span><span style="width:52px"></span></div>' + dots +
      '<div style="margin-top:24px" class="view">' + body + '</div>' +
      '<div class="foot"><button class="btn primary block" id="next">' + (step === total - 1 ? 'Finish' : 'Next') + '</button><button class="btn ghost block" id="skipq">Skip this question</button></div></div>');
    $$('[data-k]', v).forEach(function (b) {
      b.onclick = function () {
        var k = b.dataset.k, val = b.dataset.v; setupDraft[k] = k === 'length' ? parseInt(val, 10) : val;
        $$('[data-k="' + k + '"]', v).forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      };
    });
    $$('[data-care]', v).forEach(function (b) {
      b.onclick = function () {
        setupDraft.careDeclined = false; setupDraft._careAnswered = true;
        var c = setupDraft.care || (setupDraft.care = []); var j = b.dataset.care; var i = c.indexOf(j);
        if (i >= 0) c.splice(i, 1); else c.push(j);
        b.setAttribute('aria-pressed', i < 0);
        $('[data-none]', v).setAttribute('aria-pressed', 'false'); $('[data-declined]', v).setAttribute('aria-pressed', 'false');
      };
    });
    var none = $('[data-none]', v), dec = $('[data-declined]', v);
    if (none) none.onclick = function () { setupDraft.care = []; setupDraft.careDeclined = false; setupDraft._careAnswered = true; $$('[data-care]', v).forEach(function (x) { x.setAttribute('aria-pressed', 'false'); }); none.setAttribute('aria-pressed', 'true'); dec.setAttribute('aria-pressed', 'false'); };
    if (dec) dec.onclick = function () { setupDraft.care = []; setupDraft.careDeclined = true; $$('[data-care]', v).forEach(function (x) { x.setAttribute('aria-pressed', 'false'); }); dec.setAttribute('aria-pressed', 'true'); none.setAttribute('aria-pressed', 'false'); };
    function next(skip) {
      if (skip) { var key = ['level', 'goal', 'length', null][step]; if (key) setupDraft[key] = key === 'length' ? 10 : null; if (step === 3) { setupDraft.care = []; setupDraft.careDeclined = true; } }
      if (step < total - 1) { go('#/setup/' + (step + 1)); return; }
      delete setupDraft._careAnswered;
      state.profile = Object.assign(state.profile, setupDraft, { setupDone: true });
      if (!state.profile.length) state.profile.length = 10;
      state.settings.todayLength = null;
      save(); setupDraft = null;
      toast('Preferences saved. Change them any time in Settings.');
      go('#/');
    }
    $('#next').onclick = function () { next(false); };
    $('#skipq').onclick = function () { next(true); };
  }

  /* ---------- home ---------- */
  function weekCard() {
    var ws = E.weekStart(), days = {}, now = E.dayKey();
    E.weekSessions(state).forEach(function (s) { days[E.dayKey(s.at)] = 1; });
    var count = E.weekSessions(state).length, goal = state.settings.weeklyGoal;
    var dots = '';
    'MTWTFSS'.split('').forEach(function (l, i) {
      var d = new Date(ws); d.setDate(d.getDate() + i); var k = E.dayKey(d);
      dots += '<div><i class="' + (days[k] ? 'on' : '') + (k === now ? ' today' : '') + '"></i>' + l + '</div>';
    });
    var msg = count >= goal ? 'Weekly goal reached. Lovely.' : count === 0 ? 'A gentle goal of ' + goal + ' sessions this week. Any stretch counts.' : count + ' of ' + goal + ' this week. Nice and steady.';
    return '<div class="card"><div class="section-head" style="margin:0"><h2>This week</h2><span class="muted small">' + Math.min(count, 99) + ' / ' + goal + '</span></div>' +
      '<p class="muted small" style="margin-top:4px">' + msg + '</p><div class="week-dots">' + dots + '</div></div>';
  }

  function vHome() {
    var len = todayLength();
    var t = getRoutine('today-' + len), p = plan(t);
    var hour = new Date().getHours();
    var greet = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
    var ctx = E.context(state);
    var learnNote = '';
    if (ctx.eased.length) learnNote = '<div class="card care small">Easing off your ' + ctx.eased.map(function (a) { return E.FEEL_AREAS[a].label.toLowerCase(); }).join(', ') + ' for now, because recent sessions felt sore there. <a href="#/settings">Change this</a></div>';
    else if (ctx.progressLevel > 0) learnNote = '<div class="card soft small">Recent sessions felt fine, so holds are a little longer now.</div>';
    var moment = D.routines.filter(function (r) { return r.group === 'moment'; });
    var areas = D.routines.filter(function (r) { return r.group === 'area'; });
    function rcard(r) {
      var pl = plan(r); var first = pl.adapted[Math.min(1, pl.adapted.length - 1)] || pl.adapted[0];
      return '<a class="rcard" href="#/routine/' + r.id + '"><span class="art">' + (first ? thumb(first.st) : '') + '</span><span class="txt"><strong>' + esc(r.name) + '</strong><span>' + mins(pl.seconds) + ' · ' + esc(r.blurb || '') + '</span></span></a>';
    }
    var custom = state.custom.length ? '<section><div class="section-head"><h2>Your routines</h2><a href="#/routines">See all</a></div><div class="hscroll">' + state.custom.map(function (c) { return rcard(getRoutine(c.id)); }).join('') + '</div></section>' : '';
    var v = view('<div class="topbar"><div class="brand">' + LOGO + 'Limber</div><a class="icon-btn" href="#/settings" aria-label="Settings">' + icon('gear') + '</a></div>' +
      '<p class="muted" style="margin-top:4px">' + greet + '</p>' +
      '<button class="start-big" id="start"><div><strong>Start today\'s stretch</strong><span>' + mins(p.seconds) + ' · ' + esc(t.name) + ' · ' + p.adapted.length + ' stretches</span></div><div class="play">' + icon('play') + '</div></button>' +
      '<div><div class="chips big" role="group" aria-label="Length">' + [5, 10, 20].map(function (m) { return '<button class="chip" data-len="' + m + '" aria-pressed="' + (m === len) + '">' + m + ' min</button>'; }).join('') + '</div>' +
      '<p style="text-align:center;margin-top:10px"><a href="#/routine/today-' + len + '" class="small">See what\'s in it</a></p></div>' +
      learnNote + weekCard() +
      '<section><div class="section-head"><h2>For the moment</h2><a href="#/routines">All routines</a></div><div class="hscroll">' + moment.map(rcard).join('') + '</div></section>' +
      '<section><div class="section-head"><h2>By area</h2></div><div class="grid2">' + areas.map(rcard).join('') + '</div></section>' +
      custom +
      '<p class="foot-note">Not medical advice. Stop if anything causes sharp pain. <a href="#/settings">Safety notes</a></p>');
    $('#start', v).onclick = function () { startRoutine(t); };
    $$('[data-len]', v).forEach(function (b) { b.onclick = function () { state.settings.todayLength = parseInt(b.dataset.len, 10); save(); route(); }; });
  }

  /* ---------- routines ---------- */
  function vRoutines() {
    function row(r) {
      var pl = plan(r); var a = pl.adapted[Math.min(1, pl.adapted.length - 1)];
      return '<a class="row" href="#/routine/' + r.id + '"><span class="thumb">' + (a ? thumb(a.st) : '') + '</span><span class="grow"><strong>' + esc(r.name) + '</strong><span class="meta">' + mins(pl.seconds) + ' · ' + pl.adapted.length + ' stretches</span></span></a>';
    }
    var html = topbar('Routines') +
      '<section><div class="section-head"><h2>Today</h2></div><div class="list">' + [5, 10, 20].map(function (m) { var r = getRoutine('today-' + m); r = Object.assign({}, r, { name: 'Today\'s stretch · ' + m + ' min' }); return row(r); }).join('') + '</div></section>' +
      '<section><div class="section-head"><h2>For the moment</h2></div><div class="list">' + D.routines.filter(function (r) { return r.group === 'moment'; }).map(row).join('') + '</div></section>' +
      '<section><div class="section-head"><h2>By area</h2></div><div class="list">' + D.routines.filter(function (r) { return r.group === 'area'; }).map(row).join('') + '</div></section>' +
      '<section><div class="section-head"><h2>Your routines</h2><a href="#/build/new">' + 'New' + '</a></div><div class="list">' +
      (state.custom.length ? state.custom.map(function (c) { return row(getRoutine(c.id)); }).join('') : '<div class="card"><p>Build your own routine from any stretches in the library, in any order, with your own hold times.</p><a class="btn primary" style="margin-top:14px" href="#/build/new">' + icon('plus') + 'Build a routine</a></div>') +
      '</div></section>';
    view(html);
  }

  function settingSegs() {
    var rest = state.settings.rest, inten = state.settings.intensity;
    return '<div class="setting"><h3>Hold length</h3><div class="seg" style="margin-top:8px" role="group" aria-label="Hold length">' +
      [['gentle', 'Gentle'], ['standard', 'Standard'], ['deeper', 'Deeper']].map(function (o) { return '<button data-int="' + o[0] + '" aria-pressed="' + (inten === o[0]) + '">' + o[1] + '</button>'; }).join('') + '</div></div>' +
      '<div class="setting"><h3>Rest between stretches</h3><div class="seg" style="margin-top:8px" role="group" aria-label="Rest">' +
      [[5, '5s'], [10, '10s'], [15, '15s'], [20, '20s'], [30, '30s'], ['tap', 'Tap']].map(function (o) { return '<button data-rest="' + o[0] + '" aria-pressed="' + (String(rest) === String(o[0])) + '">' + o[1] + '</button>'; }).join('') + '</div>' +
      '<p class="muted small" style="margin-top:6px">' + (rest === 'tap' ? 'Each stretch waits until you tap to start.' : 'Remembered for next time.') + '</p></div>';
  }
  function bindSegs(v, after) {
    $$('[data-int]', v).forEach(function (b) { b.onclick = function () { state.settings.intensity = b.dataset.int; save(); after(); }; });
    $$('[data-rest]', v).forEach(function (b) { b.onclick = function () { var r = b.dataset.rest; state.settings.rest = r === 'tap' ? 'tap' : parseInt(r, 10); save(); after(); }; });
  }

  function noteHtml(a) {
    return a.notes.map(function (n) { return '<div class="note ' + (n.type === 'swap' ? 'swap' : '') + '">' + esc(n.short || n.text) + '</div>'; }).join('');
  }

  function vRoutine(args) {
    var r = getRoutine(args[0]);
    if (!r) { view(topbar('Not found', '#/routines') + '<p>That routine no longer exists.</p>'); return; }
    var p = plan(r);
    var swaps = p.adapted.filter(function (a) { return a.from; }).length;
    var html = topbar(r.name, '#/routines', r.custom ? '<a class="icon-btn" href="#/build/' + r.id + '" aria-label="Edit routine">' + icon('sliders') + '</a>' : '') +
      (r.blurb ? '<p class="muted">' + esc(r.blurb) + '</p>' : '') +
      '<div class="tags"><span class="tag">About ' + mins(p.seconds) + '</span><span class="tag">' + p.adapted.length + ' stretches</span>' + (swaps ? '<span class="tag">' + swaps + ' gentler swap' + (swaps > 1 ? 's' : '') + '</span>' : '') + '</div>' +
      '<div class="card">' + settingSegs() + '</div>' +
      '<div class="list">' + p.adapted.map(function (a) {
        var custom = r.items.some(function (it) { return typeof it === 'object' && it.id === a.id && it.hold; });
        return '<a class="row" href="#/stretch/' + a.id + '"><span class="thumb">' + thumb(a.st) + '</span><span class="grow"><strong>' + esc(a.st.name) + '</strong><span class="meta">' + a.hold + 's' + (a.st.sided ? ' each side' : '') + (a.st.motion !== 'hold' ? ' · moving' : '') + (custom ? ' · your hold' : '') + '</span>' + noteHtml(a) + '</span></a>';
      }).join('') + '</div>' +
      (p.adapted.length ? '' : '<p class="muted">No stretches in this routine yet.</p>') +
      '<p class="foot-note">Stop any stretch that causes sharp pain.</p><div style="height:70px"></div>' +
      '<div class="sticky-cta"><div class="in"><button class="btn primary block" id="go"' + (p.adapted.length ? '' : ' disabled') + '>' + icon('play') + 'Start · ' + mins(p.seconds) + '</button></div></div>';
    var v = view(html);
    bindSegs(v, route);
    $('#go', v).onclick = function () { startRoutine(r); };
  }

  /* ---------- library ---------- */
  var libState = { q: '', area: '', diff: '', equip: '', safe: false };
  function vLibrary() {
    var ctx = E.context(state);
    var hasCare = ctx.careAll.length > 0;
    var v = view(topbar('Stretch library') +
      '<div class="search">' + icon('search') + '<input type="search" id="q" placeholder="Search stretches" aria-label="Search stretches" value="' + esc(libState.q) + '"></div>' +
      '<div class="filters">' +
      '<select id="fa" aria-label="Area"><option value="">All areas</option>' + Object.keys(D.AREAS).map(function (k) { return '<option value="' + k + '"' + (libState.area === k ? ' selected' : '') + '>' + D.AREAS[k] + '</option>'; }).join('') + '</select>' +
      '<select id="fd" aria-label="Difficulty"><option value="">Any level</option>' + [1, 2, 3].map(function (k) { return '<option value="' + k + '"' + (String(libState.diff) === String(k) ? ' selected' : '') + '>' + D.DIFF[k] + '</option>'; }).join('') + '</select>' +
      '<select id="fe" aria-label="Equipment"><option value="">Any kit</option>' + Object.keys(D.EQUIP).map(function (k) { return '<option value="' + k + '"' + (libState.equip === k ? ' selected' : '') + '>' + D.EQUIP[k] + '</option>'; }).join('') + '</select>' +
      '</div>' +
      (hasCare ? '<label class="switch"><span>Hide stretches that load my care areas heavily</span><input type="checkbox" id="fs"' + (libState.safe ? ' checked' : '') + '></label>' : '') +
      '<p class="muted small" id="count"></p><div class="lib-grid" id="grid"></div>');
    function draw() {
      var q = libState.q.trim().toLowerCase();
      var list = D.stretches.filter(function (s) {
        if (libState.area && s.areas.indexOf(libState.area) < 0) return false;
        if (libState.diff && String(s.difficulty) !== String(libState.diff)) return false;
        if (libState.equip && s.equipment.indexOf(libState.equip) < 0) return false;
        if (libState.safe && E.careInfo(s, ctx).heavy.length) return false;
        if (q) {
          var hay = (s.name + ' ' + s.areas.map(function (a) { return D.AREAS[a]; }).join(' ') + ' ' + s.how).toLowerCase();
          if (hay.indexOf(q) < 0) return false;
        }
        return true;
      });
      $('#count', v).textContent = list.length + ' of ' + D.stretches.length + ' stretches';
      $('#grid', v).innerHTML = list.map(function (s) {
        var ci = E.careInfo(s, ctx);
        var badge = ci.heavy.length ? '<span class="badge">Loads ' + esc(E.jointList(ci.heavy)) + '</span>' : ci.light.length ? '<span class="badge">Go gently: ' + esc(E.jointList(ci.light)) + '</span>' : '';
        return '<a class="lib-card" href="#/stretch/' + s.id + '"><div class="art">' + thumb(s) + '</div><div class="txt"><strong>' + esc(s.name) + '</strong><div class="meta">' + D.DIFF[s.difficulty] + ' · ' + s.equipment.map(function (e) { return D.EQUIP[e]; }).join(', ') + '</div>' + badge + '</div></a>';
      }).join('') || '<p class="muted">Nothing matches. Try clearing a filter.</p>';
    }
    $('#q', v).oninput = function (e) { libState.q = e.target.value; draw(); };
    $('#fa', v).onchange = function (e) { libState.area = e.target.value; draw(); };
    $('#fd', v).onchange = function (e) { libState.diff = e.target.value; draw(); };
    $('#fe', v).onchange = function (e) { libState.equip = e.target.value; draw(); };
    if ($('#fs', v)) $('#fs', v).onchange = function (e) { libState.safe = e.target.checked; draw(); };
    draw();
  }

  function infoBlock(st, opts) {
    opts = opts || {};
    var g = st.gentler ? D.byId[st.gentler] : null;
    return '<dl class="info"><dt>How to</dt><dd>' + esc(st.how) + '</dd><dt>You should feel</dt><dd>' + esc(st.feel) + '</dd><dt>Avoid</dt><dd>' + esc(st.avoid) + '</dd>' +
      (st.mod ? '<dt>Gentler option</dt><dd>' + esc(st.mod) + (g && opts.links ? ' <a href="#/stretch/' + g.id + '">See ' + esc(g.name) + '</a>' : '') + '</dd>' : '') + '</dl>' +
      '<details class="why"><summary>Why this helps</summary><p>' + esc(st.why) + '</p></details>';
  }

  function vStretch(args) {
    var st = D.byId[args[0]];
    if (!st) { view(topbar('Not found', '#/library')); return; }
    var ctx = E.context(state), ci = E.careInfo(st, ctx);
    var care = ci.heavy.length ? '<div class="card care small">This stretch puts a lot of load through your ' + esc(E.jointList(ci.heavy)) + ', which you asked Limber to be careful with. Consider the gentler option below.</div>' :
      ci.light.length ? '<div class="card care small">Some load on your ' + esc(E.jointList(ci.light)) + '. Go gently, and use the gentler option if needed.</div>' : '';
    var v = view(topbar(st.name, 'javascript:history.back()') +
      '<div class="stage" id="stage"></div>' +
      '<div class="tags">' + st.areas.map(function (a) { return '<span class="tag">' + D.AREAS[a] + '</span>'; }).join('') + '<span class="tag">' + D.DIFF[st.difficulty] + '</span>' + st.equipment.map(function (e) { return '<span class="tag">' + D.EQUIP[e] + '</span>'; }).join('') +
      '<span class="tag">' + (st.motion === 'hold' ? 'Hold ' + st.hold + 's' : 'Moving · ' + st.hold + 's') + (st.sided ? ' each side' : '') + '</span></div>' +
      care + '<div class="card">' + infoBlock(st, { links: true }) + '</div>' +
      '<div class="btn-row"><button class="btn primary" id="try">' + icon('play') + 'Try it</button><button class="btn" id="add">' + icon('plus') + 'Add to routine</button></div>' +
      '<p class="foot-note">Stop if this causes sharp pain.</p>');
    var stage = $('#stage', v);
    var m = F.mount(stage, st, { mirror: false }); mounted.push(m);
    $('#try', v).onclick = function () { startRoutine(getRoutine('one-' + st.id)); };
    $('#add', v).onclick = function () { addToRoutineSheet(st); };
  }

  function sheet(html) {
    var w = document.createElement('div'); w.className = 'sheet-wrap';
    w.innerHTML = '<div class="sheet" role="dialog" aria-modal="true">' + html + '</div>';
    document.body.appendChild(w);
    w.addEventListener('click', function (e) { if (e.target === w) w.remove(); });
    return w;
  }
  function addToRoutineSheet(st) {
    var w = sheet('<div class="topbar"><h2>Add ' + esc(st.name) + ' to…</h2><button class="icon-btn" data-close aria-label="Close">' + icon('x') + '</button></div>' +
      '<div class="list">' + state.custom.map(function (c) { return '<button class="row" data-id="' + c.id + '"><span class="grow"><strong>' + esc(c.name) + '</strong><span class="meta">' + c.items.length + ' stretches</span></span>' + icon('plus') + '</button>'; }).join('') +
      '<button class="row" data-new><span class="grow"><strong>New routine</strong><span class="meta">Start a routine with this stretch</span></span>' + icon('plus') + '</button></div>');
    $('[data-close]', w).onclick = function () { w.remove(); };
    $$('[data-id]', w).forEach(function (b) {
      b.onclick = function () {
        var c = state.custom.filter(function (x) { return x.id === b.dataset.id; })[0];
        c.items.push({ id: st.id, hold: st.hold }); save(); w.remove(); toast('Added to ' + c.name);
      };
    });
    $('[data-new]', w).onclick = function () { w.remove(); buildDraft = { id: null, name: '', items: [{ id: st.id, hold: st.hold }] }; go('#/build/draft'); };
  }

  /* ---------- builder ---------- */
  var buildDraft = null;
  function vBuild(args) {
    var id = args[0];
    if (id === 'new') { buildDraft = { id: null, name: '', items: [] }; history.replaceState(null, '', '#/build/draft'); }
    else if (id !== 'draft' || !buildDraft) {
      var c = state.custom.filter(function (x) { return x.id === id; })[0];
      if (!c) { buildDraft = buildDraft || { id: null, name: '', items: [] }; }
      else buildDraft = JSON.parse(JSON.stringify(c));
      if (c) history.replaceState(null, '', '#/build/draft');
    }
    var d = buildDraft;
    var v = view(topbar(d.id ? 'Edit routine' : 'New routine', d.id ? '#/routine/' + d.id : '#/routines') +
      '<label class="field"><span>Name</span><input type="text" id="nm" maxlength="40" placeholder="e.g. Before my run" value="' + esc(d.name) + '"></label>' +
      '<div><div class="section-head"><h2>Stretches</h2><span class="muted small" id="dur"></span></div><div class="list" id="items"></div>' +
      '<button class="btn block" style="margin-top:12px" id="addst">' + icon('plus') + 'Add stretches</button></div>' +
      '<div class="btn-row"><button class="btn primary" id="sv">Save routine</button></div>' +
      (d.id ? '<button class="btn ghost block" id="del">' + icon('trash') + 'Delete routine</button>' : ''));
    function draw() {
      var steps = E.toSteps(d.items.map(function (it) { var st = D.byId[it.id]; return { st: st, hold: it.hold }; }));
      $('#dur', v).textContent = d.items.length ? 'About ' + mins(E.duration(steps, state)) : '';
      $('#items', v).innerHTML = d.items.length ? d.items.map(function (it, i) {
        var st = D.byId[it.id];
        return '<div class="row build-row"><div class="reorder"><button data-up="' + i + '" aria-label="Move up"' + (i === 0 ? ' disabled' : '') + '>' + icon('up') + '</button><button data-down="' + i + '" aria-label="Move down"' + (i === d.items.length - 1 ? ' disabled' : '') + '>' + icon('down') + '</button></div>' +
          '<span class="thumb">' + thumb(st) + '</span><div class="grow"><strong>' + esc(st.name) + '</strong><div class="bottom"><div class="stepper"><button data-minus="' + i + '" aria-label="Shorter hold">−</button><output>' + it.hold + 's</output><button data-plus="' + i + '" aria-label="Longer hold">+</button></div>' +
          '<span class="meta">' + (st.sided ? 'each side' : '') + '</span></div></div><button class="icon-btn" data-rm="' + i + '" aria-label="Remove">' + icon('x') + '</button></div>';
      }).join('') : '<p class="muted">No stretches yet. Add some from the library.</p>';
      $$('[data-up]', v).forEach(function (b) { b.onclick = function () { var i = +b.dataset.up; d.items.splice(i - 1, 0, d.items.splice(i, 1)[0]); draw(); }; });
      $$('[data-down]', v).forEach(function (b) { b.onclick = function () { var i = +b.dataset.down; d.items.splice(i + 1, 0, d.items.splice(i, 1)[0]); draw(); }; });
      $$('[data-minus]', v).forEach(function (b) { b.onclick = function () { var it = d.items[+b.dataset.minus]; it.hold = Math.max(10, it.hold - 5); draw(); }; });
      $$('[data-plus]', v).forEach(function (b) { b.onclick = function () { var it = d.items[+b.dataset.plus]; it.hold = Math.min(180, it.hold + 5); draw(); }; });
      $$('[data-rm]', v).forEach(function (b) { b.onclick = function () { d.items.splice(+b.dataset.rm, 1); draw(); }; });
    }
    draw();
    $('#nm', v).oninput = function (e) { d.name = e.target.value; };
    $('#addst', v).onclick = function () { pickerSheet(d, draw); };
    $('#sv', v).onclick = function () {
      if (!d.items.length) { toast('Add at least one stretch first.'); return; }
      d.name = (d.name || '').trim() || 'My routine';
      if (d.id) { state.custom = state.custom.map(function (c) { return c.id === d.id ? d : c; }); }
      else { d.id = 'c-' + uid(); state.custom.push(d); }
      save(); var id2 = d.id; buildDraft = null; toast('Routine saved'); go('#/routine/' + id2);
    };
    if ($('#del', v)) $('#del', v).onclick = function () {
      if (!confirm('Delete "' + d.name + '"? This cannot be undone.')) return;
      state.custom = state.custom.filter(function (c) { return c.id !== d.id; }); save(); buildDraft = null; go('#/routines');
    };
  }
  function pickerSheet(d, after) {
    var ctx = E.context(state);
    var w = sheet('<div class="topbar"><h2>Add stretches</h2><button class="icon-btn" data-close aria-label="Done">' + icon('x') + '</button></div>' +
      '<div class="search">' + icon('search') + '<input type="search" id="pq" placeholder="Search" aria-label="Search stretches"></div>' +
      '<select id="pa" aria-label="Area"><option value="">All areas</option>' + Object.keys(D.AREAS).map(function (k) { return '<option value="' + k + '">' + D.AREAS[k] + '</option>'; }).join('') + '</select>' +
      '<div class="list" id="plist"></div><button class="btn primary block" data-close>Done</button>');
    function draw() {
      var q = $('#pq', w).value.toLowerCase(), a = $('#pa', w).value;
      $('#plist', w).innerHTML = D.stretches.filter(function (s) { return (!a || s.areas.indexOf(a) >= 0) && (!q || s.name.toLowerCase().indexOf(q) >= 0); }).map(function (s) {
        var n = d.items.filter(function (it) { return it.id === s.id; }).length;
        var ci = E.careInfo(s, ctx);
        return '<button class="row" data-pick="' + s.id + '"><span class="thumb">' + thumb(s) + '</span><span class="grow"><strong>' + esc(s.name) + '</strong><span class="meta">' + D.DIFF[s.difficulty] + (n ? ' · added' + (n > 1 ? ' ×' + n : '') : '') + '</span>' + (ci.heavy.length ? '<div class="note">Loads ' + esc(E.jointList(ci.heavy)) + '</div>' : '') + '</span>' + icon('plus') + '</button>';
      }).join('');
      $$('[data-pick]', w).forEach(function (b) { b.onclick = function () { var s = D.byId[b.dataset.pick]; d.items.push({ id: s.id, hold: s.hold }); draw(); after(); }; });
    }
    $('#pq', w).oninput = draw; $('#pa', w).onchange = draw;
    $$('[data-close]', w).forEach(function (b) { b.onclick = function () { w.remove(); }; });
    draw();
  }

  /* ---------- progress ---------- */
  function chart(def, entries) {
    var pts = entries.filter(function (e) { return typeof e[def.id] === 'number'; });
    if (!pts.length) return '<p class="muted small">No results yet.</p>';
    var W = 320, H = 120, pl = 34, pr = 12, pt = 12, pb = 22;
    var vals = pts.map(function (p) { return p[def.id]; });
    var lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals);
    if (hi - lo < 4) { lo -= 2; hi += 2; }
    var t0 = new Date(pts[0].at).getTime(), t1 = new Date(pts[pts.length - 1].at).getTime();
    function X(p, i) { return pts.length === 1 ? (pl + W - pr) / 2 : pl + (W - pl - pr) * (t1 === t0 ? i / (pts.length - 1) : (new Date(p.at).getTime() - t0) / (t1 - t0)); }
    // "better" is always up: flip axis for lower-is-better tests
    function Y(v) { var r = (v - lo) / (hi - lo); if (def.lowerBetter) r = 1 - r; return pt + (H - pt - pb) * (1 - r); }
    var path = pts.map(function (p, i) { return (i ? 'L' : 'M') + X(p, i).toFixed(1) + ' ' + Y(p[def.id]).toFixed(1); }).join('');
    var fmt = function (d) { return new Date(d).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }); };
    var topV = def.lowerBetter ? lo : hi, botV = def.lowerBetter ? hi : lo;
    return '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(def.name) + ' over time">' +
      '<line class="axis" x1="' + pl + '" y1="' + (H - pb) + '" x2="' + (W - pr) + '" y2="' + (H - pb) + '"/>' +
      '<text x="' + (pl - 6) + '" y="' + (pt + 4) + '" text-anchor="end">' + Math.round(topV) + '</text><text x="' + (pl - 6) + '" y="' + (H - pb) + '" text-anchor="end">' + Math.round(botV) + '</text>' +
      '<path class="line" d="' + path + '"/>' + pts.map(function (p, i) { return '<circle class="dot" cx="' + X(p, i).toFixed(1) + '" cy="' + Y(p[def.id]).toFixed(1) + '" r="4"/>'; }).join('') +
      '<text x="' + pl + '" y="' + (H - 6) + '">' + fmt(pts[0].at) + '</text>' + (pts.length > 1 ? '<text x="' + (W - pr) + '" y="' + (H - 6) + '" text-anchor="end">' + fmt(pts[pts.length - 1].at) + '</text>' : '') + '</svg>';
  }

  function vProgress() {
    var wk = E.weekSessions(state).length;
    var totalSec = state.sessions.reduce(function (a, s) { return a + (s.seconds || 0); }, 0);
    var counts = {};
    state.sessions.forEach(function (s) { counts[s.name] = (counts[s.name] || 0) + 1; });
    var top = Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; }).slice(0, 4);
    var lastTest = state.tests.length ? state.tests[state.tests.length - 1] : null;
    var nextDue = lastTest ? new Date(new Date(lastTest.at).getTime() + 28 * 864e5) : null;
    var tests = E.TESTS.map(function (t) {
      var c = E.testChange(state, t.id);
      var last = state.tests.filter(function (x) { return typeof x[t.id] === 'number'; }).slice(-1)[0];
      var change = c && c.diff !== 0 ? '<span class="small ' + (c.better > 0 ? '' : 'muted') + '" style="color:' + (c.better > 0 ? 'var(--accent)' : '') + '">' + (t.id === 'squat' ? (c.diff > 0 ? '+' : '') + c.diff + ' point' + (Math.abs(c.diff) === 1 ? '' : 's') : (c.diff > 0 ? '+' : '') + c.diff + ' ' + t.unit) + ' since first check</span>' : '';
      return '<div class="test-card"><div class="head"><h3>' + t.name + '</h3><span class="val">' + (last ? last[t.id] + (t.id === 'squat' ? ' / 5' : ' ' + t.unit) : '–') + '</span></div>' + change + '<div style="margin-top:6px">' + chart(t, state.tests) + '</div>' +
        '<p class="small muted">' + (t.lowerBetter ? 'Smaller is better. Chart shows improvement going up.' : 'Higher is better.') + '</p></div>';
    }).join('');
    var recent = state.sessions.slice(-6).reverse().map(function (s) {
      var fb = state.feedback.filter(function (f) { return f.sessionId === s.id; })[0];
      return '<div class="row" style="min-height:60px;padding:12px 16px"><div class="grow"><strong>' + esc(s.name) + '</strong><span class="meta">' + new Date(s.at).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' }) + ' · ' + mins(s.seconds) + (fb ? ' · felt ' + fb.feel : '') + '</span></div></div>';
    }).join('');
    view(topbar('Progress') +
      '<div class="card soft"><p style="font-weight:600">' + esc(E.encouragement(state)) + '</p></div>' +
      '<div class="stats"><div class="stat"><b>' + wk + '<span style="font-size:1rem;color:var(--muted)">/' + state.settings.weeklyGoal + '</span></b><span>This week</span></div><div class="stat"><b>' + Math.round(totalSec / 60) + '</b><span>Total minutes</span></div><div class="stat"><b>' + state.sessions.length + '</b><span>Sessions</span></div></div>' +
      weekCard() +
      '<section><div class="section-head"><h2>Flexibility checks</h2></div><div class="card">' +
      '<p class="small muted">Four simple self-checks. Retake them about once a month to see how things change.' + (lastTest ? ' Last checked ' + new Date(lastTest.at).toLocaleDateString(undefined, { day: 'numeric', month: 'long' }) + (nextDue > new Date() ? '. Next check whenever you like after ' + nextDue.toLocaleDateString(undefined, { day: 'numeric', month: 'long' }) + '.' : '. Ready for another check when you are.') : '') + '</p>' +
      '<a class="btn primary block" style="margin:14px 0 18px" href="#/tests">' + (lastTest ? 'Retake the checks' : 'Take the checks') + '</a>' + tests + '</div></section>' +
      (top.length ? '<section><div class="section-head"><h2>Routines you have done</h2></div><div class="card"><div class="list">' + top.map(function (n) { return '<div class="switch" style="min-height:36px"><span>' + esc(n) + '</span><span class="muted">' + counts[n] + '×</span></div>'; }).join('') + '</div></div></section>' : '') +
      (recent ? '<section><div class="section-head"><h2>Recent sessions</h2></div><div class="list">' + recent + '</div></section>' : ''));
  }

  function vTests() {
    var vals = {};
    var v = view(topbar('Flexibility checks', '#/progress') +
      '<p class="muted">Warm up with a few minutes of gentle movement first. Do not push into pain; these are for tracking, not for testing your limits.</p>' +
      E.TESTS.map(function (t) {
        var input = t.id === 'squat' ? '<div class="seg" role="group" aria-label="Comfort">' + [1, 2, 3, 4, 5].map(function (n) { return '<button data-sq="' + n + '" aria-pressed="false">' + n + '</button>'; }).join('') + '</div>'
          : '<input type="number" inputmode="decimal" step="1" min="' + t.min + '" max="' + t.max + '" data-t="' + t.id + '" aria-label="' + esc(t.input) + '">';
        var sw = t.id === 'balance' ? '<div class="btn-row" style="margin-top:10px"><button class="btn" id="sw">Start timer</button></div>' : '';
        return '<div class="card"><h2>' + t.name + '</h2><p style="margin-top:6px">' + esc(t.how) + '</p><label class="field" style="margin-top:12px"><span class="small muted" style="font-weight:500">' + esc(t.input) + '</span>' + input + '</label>' + sw + '</div>';
      }).join('') +
      '<button class="btn primary block" id="savet">Save results</button><p class="foot-note">You can leave any check blank.</p>');
    $$('[data-sq]', v).forEach(function (b) { b.onclick = function () { vals.squat = +b.dataset.sq; $$('[data-sq]', v).forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); }; });
    var swBtn = $('#sw', v), timer = null, t0 = 0;
    swBtn.onclick = function () {
      var inp = $('[data-t="balance"]', v);
      if (!timer) {
        t0 = Date.now(); swBtn.textContent = 'Stop';
        timer = setInterval(function () { var s = Math.min(60, Math.floor((Date.now() - t0) / 1000)); inp.value = s; if (s >= 60) { swBtn.click(); } }, 200);
      } else { clearInterval(timer); timer = null; swBtn.textContent = 'Start again'; inp.value = Math.min(60, Math.round((Date.now() - t0) / 1000)); }
    };
    $('#savet', v).onclick = function () {
      if (timer) { clearInterval(timer); timer = null; }
      var rec = { at: new Date().toISOString() }, any = false;
      $$('[data-t]', v).forEach(function (i) {
        if (i.value === '') return; var n = parseFloat(i.value); var def = E.TESTS.filter(function (t) { return t.id === i.dataset.t; })[0];
        if (!isNaN(n)) { rec[i.dataset.t] = Math.max(def.min, Math.min(def.max, Math.round(n))); any = true; }
      });
      if (vals.squat) { rec.squat = vals.squat; any = true; }
      if (!any) { toast('Enter at least one result.'); return; }
      state.tests.push(rec); save(); toast('Results saved'); go('#/progress');
    };
  }

  /* ---------- settings ---------- */
  function vSettings() {
    var p = state.profile, ctx = E.context(state), L = E.learned(state);
    var label = { new: 'New to it', some: 'Now and then', regular: 'Regularly' }[p.level] || 'Not set';
    var goal = p.goal ? p.goal.charAt(0).toUpperCase() + p.goal.slice(1) : 'Not set';
    var care = p.careDeclined ? 'Prefer not to say' : (p.care && p.care.length ? p.care.map(function (j) { return D.JOINTS[j]; }).join(', ') : 'None');
    var learnedTxt = (L.eased.length ? 'Easing off: ' + L.eased.map(function (a) { return E.FEEL_AREAS[a].label.toLowerCase(); }).join(', ') + '. ' : '') +
      (L.progressLevel ? 'Holds lengthened by ' + (L.progressLevel * 10) + '% because sessions have felt fine. ' : '') +
      (ctx.tightAreas.length ? 'Including more for: ' + ctx.tightAreas.map(function (a) { return D.AREAS[a].toLowerCase(); }).join(', ') + '. ' : '');
    var v = view(topbar('Settings') +
      '<section><div class="section-head"><h2>Your preferences</h2></div><div class="card">' +
      '<div class="switch" style="min-height:40px"><span>Level</span><span class="muted">' + label + '</span></div>' +
      '<div class="switch" style="min-height:40px"><span>Goal</span><span class="muted">' + goal + '</span></div>' +
      '<div class="switch" style="min-height:40px"><span>Usual length</span><span class="muted">' + (p.length || 10) + ' min</span></div>' +
      '<div class="switch" style="min-height:40px"><span>Careful with</span><span class="muted" style="text-align:right">' + esc(care) + '</span></div>' +
      '<div class="btn-row" style="margin-top:14px"><a class="btn" href="#/setup">Edit</a><button class="btn" id="clr">Clear</button></div></div></section>' +
      '<section><div class="section-head"><h2>Sessions</h2></div><div class="card">' + settingSegs() +
      '<div class="setting"><div class="switch"><span><h3>Weekly goal</h3><span class="muted small">Sessions per week. No pressure.</span></span><div class="stepper"><button id="gm" aria-label="Fewer">−</button><output>' + state.settings.weeklyGoal + '</output><button id="gp" aria-label="More">+</button></div></div></div>' +
      '<div class="setting"><label class="switch"><span><h3>Sound cues</h3><span class="muted small">A soft chime when each stretch starts and ends.</span></span><input type="checkbox" id="snd"' + (state.settings.sound ? ' checked' : '') + '></label></div>' +
      '</div></section>' +
      '<section><div class="section-head"><h2>What Limber has learned</h2></div><div class="card"><p class="small">' + (learnedTxt || 'Nothing yet. After each session you can say how it felt; Limber eases off areas that keep feeling sore and lengthens holds when everything feels fine.') + '</p>' +
      (learnedTxt ? '<button class="btn" style="margin-top:12px" id="forget">Reset what it has learned</button>' : '') + '</div></section>' +
      '<section><div class="section-head"><h2>Your data</h2></div><div class="card"><p class="small muted">Everything is stored in this browser only. There are no accounts and nothing is sent anywhere.</p>' +
      '<div class="btn-row" style="margin-top:12px"><button class="btn" id="exp">Export backup</button><button class="btn" id="imp">Import backup</button></div><input type="file" id="impf" accept="application/json,.json" hidden>' +
      '<button class="btn ghost block" style="margin-top:8px" id="wipe">' + icon('trash') + 'Delete all my data</button></div></section>' +
      '<section id="safety"><div class="section-head"><h2>Safety</h2></div><div class="card"><p>Limber is a general stretching guide, not medical advice. It does not diagnose, treat or cure anything.</p>' +
      '<ul style="margin:10px 0 0;padding-left:20px"><li>Stretch to mild tension, never to pain.</li><li>Stop straight away if anything causes sharp, shooting or worsening pain, numbness or tingling.</li><li>If you have an injury, recent surgery, a medical condition or ongoing pain, check with a doctor or physiotherapist first.</li><li>Breathe slowly and never bounce.</li></ul></div></section>' +
      '<p class="foot-note">Limber · works offline · no ads, no accounts</p>');
    bindSegs(v, route);
    $('#gm', v).onclick = function () { state.settings.weeklyGoal = Math.max(1, state.settings.weeklyGoal - 1); save(); route(); };
    $('#gp', v).onclick = function () { state.settings.weeklyGoal = Math.min(7, state.settings.weeklyGoal + 1); save(); route(); };
    $('#snd', v).onchange = function (e) { state.settings.sound = e.target.checked; save(); };
    $('#clr', v).onclick = function () {
      if (!confirm('Clear your level, goal, length and care areas? Your sessions and routines stay.')) return;
      state.profile = { setupDone: true, setupSkipped: true, level: null, goal: null, length: 10, care: [], careDeclined: false };
      state.settings.todayLength = null; save(); toast('Preferences cleared'); route();
    };
    if ($('#forget', v)) $('#forget', v).onclick = function () { state.learnedResetAt = new Date().toISOString(); save(); toast('Reset. Starting fresh.'); route(); };
    $('#exp', v).onclick = function () {
      var blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'limber-backup-' + E.dayKey() + '.json'; document.body.appendChild(a); a.click(); a.remove();
    };
    $('#imp', v).onclick = function () { $('#impf', v).click(); };
    $('#impf', v).onchange = function (e) {
      var file = e.target.files[0]; if (!file) return;
      var r = new FileReader();
      r.onload = function () {
        try {
          var d = JSON.parse(r.result);
          if (!d || !d.profile || !Array.isArray(d.sessions)) throw new Error('bad');
          if (!confirm('Replace everything on this device with this backup?')) return;
          localStorage.setItem('limber.v1', JSON.stringify(d)); state = E.load(); toast('Backup restored'); route();
        } catch (err) { toast('That file does not look like a Limber backup.'); }
      };
      r.readAsText(file);
    };
    $('#wipe', v).onclick = function () {
      if (!confirm('Delete all sessions, routines, check results and preferences from this device?')) return;
      try { localStorage.removeItem('limber.v1'); } catch (e2) { /* ignore */ }
      state = E.defaults(); save(); go('#/');
    };
  }

  /* ---------- sound ---------- */
  var actx = null;
  function chime(high) {
    if (!state.settings.sound) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      var o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime;
      o.type = 'sine'; o.frequency.value = high ? 784 : 587;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.18, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
      o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + 1.2);
    } catch (e) { /* no audio */ }
    if (navigator.vibrate) { try { navigator.vibrate(40); } catch (e) { /* ignore */ } }
  }

  /* ---------- player ---------- */
  var P = null;
  function startRoutine(r) {
    if (!r) return;
    var p = plan(r);
    if (!p.steps.length) return;
    if (actx && actx.state === 'suspended') actx.resume();
    if (state.settings.sound && !actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { /* ignore */ } }
    var el = document.createElement('div'); el.className = 'player'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', r.name);
    document.body.appendChild(el); document.body.style.overflow = 'hidden';
    P = { r: r, plan: p, steps: p.steps, i: 0, phase: 'ready', left: 5, total: 5, paused: false, el: el, fig: null, figKey: '', done: 0, startedAt: Date.now(), lastTick: Date.now(), activeSec: 0, wake: null };
    requestWake();
    enterRest(true);
    P.timer = setInterval(tick, 200);
    document.addEventListener('keydown', keyH);
    document.addEventListener('visibilitychange', visH);
  }
  function keyH(e) {
    if (!P || P.phase === 'done') return;
    if (e.key === ' ') { e.preventDefault(); togglePause(); }
    if (e.key === 'ArrowRight') skip();
    if (e.key === 'ArrowLeft') back();
    if (e.key === 'Escape') endEarly();
  }
  function visH() { if (document.visibilityState === 'visible' && P && !P.wake) requestWake(); }
  function requestWake() {
    try { if (navigator.wakeLock) navigator.wakeLock.request('screen').then(function (w) { if (P) P.wake = w; w.addEventListener('release', function () { if (P) P.wake = null; }); }).catch(function () { }); } catch (e) { /* ignore */ }
  }
  function restLen(first) {
    var rest = state.settings.rest;
    var step = P.steps[P.i];
    if (rest === 'tap') return null;
    if (first) return 5;
    if (step && step.side === 2) return Math.min(rest, 5);
    return rest;
  }
  function enterRest(first) {
    P.phase = 'rest'; P.first = !!first;
    var len = restLen(first);
    P.tapMode = len === null;
    P.left = P.total = len || 0;
    renderPlayer();
  }
  function enterHold() {
    P.phase = 'hold'; P.left = P.total = P.steps[P.i].hold;
    chime(true);
    renderPlayer();
  }
  function tick() {
    if (!P || P.phase === 'done') return;
    var now = Date.now(), dt = (now - P.lastTick) / 1000; P.lastTick = now;
    if (P.paused) return;
    if (P.phase === 'rest' && P.tapMode) return;
    if (P.phase === 'hold') P.activeSec += dt;
    P.left -= dt;
    if (P.left <= 0) {
      if (P.phase === 'rest') { enterHold(); return; }
      P.done = Math.max(P.done, P.i + 1);
      chime(false);
      if (P.i >= P.steps.length - 1) { finish(true); return; }
      P.i++; enterRest(false); return;
    }
    updateTimer();
  }
  function updateTimer() {
    var ring = $('.ring .fg', P.el), t = $('.ring .t b', P.el);
    if (!ring) return;
    var c = 2 * Math.PI * 58;
    var frac = P.total ? Math.max(0, P.left) / P.total : 0;
    ring.style.strokeDashoffset = (c * (1 - frac)).toFixed(1);
    if (t) t.textContent = fmtTime(P.left);
  }
  function togglePause() {
    P.paused = !P.paused; P.lastTick = Date.now();
    if (P.fig) P.fig.pause(P.paused);
    var b = $('[data-pp]', P.el);
    if (b) { b.innerHTML = icon(P.paused ? 'play' : 'pause'); b.setAttribute('aria-label', P.paused ? 'Resume' : 'Pause'); }
    var lab = $('.ring .t small', P.el); if (lab && P.phase === 'hold') lab.textContent = P.paused ? 'paused' : (P.steps[P.i].st.motion === 'hold' ? 'hold' : 'move');
  }
  function skip() {
    if (P.phase === 'rest') { enterHold(); return; }
    if (P.i >= P.steps.length - 1) { finish(true); return; }
    P.i++; enterRest(false);
  }
  function back() {
    if (P.phase === 'hold' && P.total - P.left > 3) { enterHold(); return; }
    if (P.i > 0) P.i--;
    enterRest(false);
  }
  function endEarly() {
    if (P.activeSec < 20 || confirm('End this session now? What you have done so far will still be saved.')) finish(false);
  }
  function stopFig() { if (P && P.fig) { P.fig.stop(); P.fig = null; P.figKey = ''; } }
  function closePlayer() {
    if (!P) return;
    clearInterval(P.timer); stopFig();
    try { if (P.wake) P.wake.release(); } catch (e) { /* ignore */ }
    document.removeEventListener('keydown', keyH); document.removeEventListener('visibilitychange', visH);
    P.el.remove(); document.body.style.overflow = ''; P = null; route();
  }

  function renderPlayer() {
    var step = P.steps[P.i], st = step.st, n = P.steps.length;
    var isRest = P.phase === 'rest';
    var sideTxt = step.side ? (step.side === 1 ? 'Side 1 of 2' : 'Side 2 of 2') : '';
    var restTitle = P.first ? 'Get ready' : (step.side === 2 ? 'Switch sides' : 'Rest');
    var c = 2 * Math.PI * 58;
    var ring = '<div class="ring"><svg viewBox="0 0 132 132"><circle class="bg" cx="66" cy="66" r="58"/><circle class="fg" cx="66" cy="66" r="58" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="0"/></svg><div class="t"><div><b>' + fmtTime(P.left) + '</b><small>' + (isRest ? (P.first ? 'starting' : 'rest') : (P.paused ? 'paused' : st.motion === 'hold' ? 'hold' : 'move')) + '</small></div></div></div>';
    var notes = step.item.notes.map(function (x) { return '<div class="card ' + (x.type === 'swap' ? 'soft' : 'care') + ' small" style="margin-top:12px">' + esc(x.text) + '</div>'; }).join('');
    var html = '<div class="in"><div class="p-top"><button class="icon-btn" data-end aria-label="End session">' + icon('x') + '</button><span class="p-count">' + (P.i + 1) + ' of ' + n + '</span><button class="icon-btn" data-set aria-label="Session settings">' + icon('sliders') + '</button></div>' +
      '<div class="p-bar"><b style="width:' + (100 * P.i / n) + '%"></b></div>' +
      '<div class="p-stage" id="pstage">' + (sideTxt ? '<span class="p-side">' + sideTxt + '</span>' : '') + '</div>';
    if (isRest) {
      html += '<div class="p-rest" style="margin-top:16px"><div class="label">' + restTitle + '</div><h2 style="font-size:1.45rem;margin-top:6px">' + (P.first || step.side === 2 ? '' : 'Up next: ') + esc(st.name) + '</h2>' +
        '<p class="muted" style="margin-top:4px">' + step.hold + 's' + (sideTxt ? ' · ' + sideTxt.toLowerCase() : '') + '</p></div>' +
        (P.tapMode ? '<div style="margin-top:18px"><button class="btn primary block" data-ready style="min-height:64px;font-size:1.1rem">I\'m ready</button></div>'
          : '<div class="p-mid">' + '<button class="ctrl" data-back aria-label="Previous stretch">' + icon('prev') + '</button>' + ring + '<button class="ctrl" data-skip aria-label="Start now">' + icon('next') + '</button></div>' +
          '<div style="text-align:center;margin-top:10px"><button class="btn ghost" data-pp-rest>' + (P.paused ? 'Resume' : 'Pause') + '</button></div>') +
        '<div class="card p-info"><p><strong>Getting into it:</strong> ' + esc(st.how) + '</p></div>' + notes;
    } else {
      html += '<div class="p-title"><h2>' + esc(st.name) + '</h2>' + (step.item.from ? '<p>Gentler option</p>' : '') + '</div>' +
        '<div class="p-mid"><button class="ctrl" data-back aria-label="Back">' + icon('prev') + '</button>' + ring + '<button class="ctrl" data-skip aria-label="Skip">' + icon('next') + '</button></div>' +
        '<div style="display:flex;justify-content:center;margin-top:12px"><button class="ctrl main" data-pp aria-label="' + (P.paused ? 'Resume' : 'Pause') + '">' + icon(P.paused ? 'play' : 'pause') + '</button></div>' +
        notes + '<div class="card p-info">' + infoBlock(st) + '</div>';
    }
    html += '<p class="foot-note" style="margin-top:16px">Ease off or stop if you feel sharp pain.</p></div>';
    // keep the figure animating across re-renders when the stretch hasn't changed
    var key = st.id + ':' + step.side;
    var oldStage = P.fig && P.figKey === key ? $('#pstage svg', P.el) : null;
    if (oldStage) oldStage.parentNode.removeChild(oldStage);
    P.el.innerHTML = html;
    var stage = $('#pstage', P.el);
    if (oldStage) stage.appendChild(oldStage);
    else { stopFig(); P.fig = F.mount(stage, st, { mirror: step.side === 2 }); P.figKey = key; if (sideTxt) { var s = document.createElement('span'); s.className = 'p-side'; s.textContent = sideTxt; stage.appendChild(s); } }
    if (P.paused && P.fig) P.fig.pause(true);
    P.el.scrollTop = 0;
    $('[data-end]', P.el).onclick = endEarly;
    $('[data-set]', P.el).onclick = playerSettings;
    var b;
    if ((b = $('[data-skip]', P.el))) b.onclick = skip;
    if ((b = $('[data-back]', P.el))) b.onclick = back;
    if ((b = $('[data-pp]', P.el))) b.onclick = togglePause;
    if ((b = $('[data-pp-rest]', P.el))) b.onclick = function () { togglePause(); b.textContent = P.paused ? 'Resume' : 'Pause'; };
    if ((b = $('[data-ready]', P.el))) b.onclick = enterHold;
    updateTimer();
  }

  function playerSettings() {
    var wasPaused = P.paused; if (!wasPaused) togglePause();
    var w = sheet('<div class="topbar"><h2>Session settings</h2><button class="icon-btn" data-close aria-label="Close">' + icon('x') + '</button></div><div class="card">' + settingSegs() + '</div><p class="small muted">Hold length applies from the next stretch.</p><button class="btn primary block" data-close>Done</button>');
    w.style.zIndex = 50;
    function close() {
      w.remove();
      if (!P) return;
      // re-plan remaining steps with the new hold length, keep position
      var np = plan(P.r);
      if (np.steps.length === P.steps.length) { for (var i = P.i + 1; i < np.steps.length; i++) P.steps[i] = np.steps[i]; }
      if (P.phase === 'rest') { var len = restLen(P.first); P.tapMode = len === null; if (!P.tapMode && P.left > len) P.left = P.total = len; if (!P.tapMode && !P.total) P.left = P.total = len; }
      if (!wasPaused) togglePause();
      renderPlayer();
    }
    function bind() {
      $$('[data-close]', w).forEach(function (b) { b.onclick = close; });
      bindSegs(w, function () { $('.card', w).innerHTML = settingSegs(); bind(); });
    }
    bind();
    w.addEventListener('click', function (e) { if (e.target === w) close(); });
  }

  function finish(completed) {
    clearInterval(P.timer); stopFig();
    var secs = Math.round(P.activeSec);
    var sess = null;
    if (secs >= 60 || completed) {
      sess = { id: 's-' + uid(), at: new Date().toISOString(), routineId: P.r.id, name: P.r.single ? P.r.name : P.r.name, seconds: Math.max(secs, 1), completed: completed, steps: P.done, total: P.steps.length, stretchIds: P.plan.adapted.map(function (a) { return a.id; }) };
      state.sessions.push(sess); save();
    }
    P.phase = 'done';
    var wk = E.weekSessions(state).length, goal = state.settings.weeklyGoal;
    var html = '<div class="in"><div class="p-top"><span></span><button class="icon-btn" data-close aria-label="Close">' + icon('x') + '</button></div><div class="p-done">' +
      (sess ? '<div class="big">' + mins(secs) + '</div><h1>' + (completed ? 'Nicely done.' : 'Good stopping point.') + '</h1><p class="muted">' + (wk >= goal ? 'That makes ' + wk + ' this week. Weekly goal reached.' : wk + ' of ' + goal + ' sessions this week.') + '</p>' +
        '<div class="card" style="text-align:left"><h2>How did that feel?</h2><p class="muted small" style="margin-top:4px">Optional. Limber uses this to adjust future sessions.</p><div class="feel-btns" style="margin-top:14px"><button data-feel="fine" aria-pressed="false">Fine</button><button data-feel="tight" aria-pressed="false">Tight</button><button data-feel="sore" aria-pressed="false">Sore</button></div>' +
        '<div id="where" hidden style="margin-top:16px"><p style="font-weight:600">Where? <span class="muted small" style="font-weight:400">(tap any)</span></p><div class="chips" style="margin-top:8px">' + Object.keys(E.FEEL_AREAS).map(function (a) { return '<button class="chip" data-area="' + a + '" aria-pressed="false">' + E.FEEL_AREAS[a].label + '</button>'; }).join('') + '</div>' +
        '<p class="small muted" id="soreNote" hidden style="margin-top:12px">If soreness is sharp, lasts, or worries you, rest and check with a doctor or physiotherapist.</p></div></div>' +
        '<div class="btn-row"><button class="btn primary" data-save>Done</button></div><button class="btn ghost" data-close>Skip</button>'
        : '<h1>No problem.</h1><p class="muted">Sessions under a minute are not saved. Come back whenever suits you.</p><button class="btn primary block" data-close>Close</button>') +
      '</div></div>';
    P.el.innerHTML = html; P.el.scrollTop = 0;
    var fb = { feel: null, areas: [] };
    $$('[data-close]', P.el).forEach(function (b) { b.onclick = closePlayer; });
    $$('[data-feel]', P.el).forEach(function (b) {
      b.onclick = function () {
        fb.feel = b.dataset.feel; $$('[data-feel]', P.el).forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
        $('#where', P.el).hidden = fb.feel === 'fine'; $('#soreNote', P.el).hidden = fb.feel !== 'sore';
      };
    });
    $$('[data-area]', P.el).forEach(function (b) {
      b.onclick = function () { var a = b.dataset.area, i = fb.areas.indexOf(a); if (i >= 0) fb.areas.splice(i, 1); else fb.areas.push(a); b.setAttribute('aria-pressed', i < 0); };
    });
    var sv = $('[data-save]', P.el);
    if (sv) sv.onclick = function () {
      if (fb.feel) { state.feedback.push({ at: new Date().toISOString(), sessionId: sess.id, feel: fb.feel, areas: fb.feel === 'fine' ? [] : fb.areas }); save(); toast('Thanks. Noted for next time.'); }
      closePlayer();
    };
  }

  /* ---------- boot ---------- */
  route();
  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () { }); });
  }
  window.LimberApp = { state: function () { return state; }, startRoutine: startRoutine, getRoutine: getRoutine };
})();
