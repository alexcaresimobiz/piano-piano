/* Limber — illustration engine.
   Draws a flat, illustrated person on a mat from a pose made of joint angles.
   Angles are absolute, in degrees: 0 = up, 90 = forward (right), 180 = down, 270 = back (left).
   Views: 'side' (person faces right), 'front' (facing the viewer), 'top' (lying, seen from above). */
(function () {
  'use strict';

  var L = { torso: 62, neck: 8, headR: 13, ua: 36, la: 32, hand: 8, th: 52, sh: 50, ft: 17 };

  var C = {
    skin: '#E2AD8E', skinFar: '#C9917A',
    hair: '#3B2F2C',
    top: '#86AE9E', topFar: '#6E9686',
    legs: '#4A5660', legsFar: '#3A444C',
    mat: '#E9E2D6', matEdge: '#DCD2C3',
    prop: '#C9B8A2', propDark: '#B5A38C', wall: '#EFEAE1', wallEdge: '#DED6C9'
  };

  function dir(a) { var r = a * Math.PI / 180; return [Math.sin(r), -Math.cos(r)]; }
  function add(p, v, s) { return [p[0] + v[0] * s, p[1] + v[1] * s]; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function f(n) { return Math.round(n * 10) / 10; }

  /* ---------- pose interpolation ---------- */
  function lerpVal(a, b, t) {
    if (Array.isArray(a)) { return a.map(function (v, i) { return lerpVal(v, b ? b[i] : v, t); }); }
    if (a && typeof a === 'object') {
      var o = {};
      Object.keys(a).forEach(function (k) { o[k] = lerpVal(a[k], b ? b[k] : a[k], t); });
      return o;
    }
    if (typeof a === 'number') { return lerp(a, (typeof b === 'number' ? b : a), t); }
    return a;
  }

  /* ---------- forward kinematics ---------- */
  function computeSide(p, breath) {
    var b = breath || 0;
    var H = [0, 0];
    var td = dir(p.torso);
    var T = L.torso * (1 + 0.014 * b);
    var N = add(H, td, T);
    var S = add(H, td, T * 0.86);
    var hd = dir(p.head == null ? p.torso : p.head);
    var Cc = add(N, hd, L.neck + L.headR);
    var back = dir(p.torso - 90);
    var ctrl = add(add(H, td, T * 0.5), back, p.bend || 0);
    var pts = { H: H, N: N, S: S, C: Cc, ctrl: ctrl, head: p.head == null ? p.torso : p.head };
    ['n', 'f'].forEach(function (k) {
      var a = p.arms[k];
      var E = add(S, dir(a[0]), L.ua);
      var W = add(E, dir(a[1]), L.la);
      var Hd = add(W, dir(a[2] == null ? a[1] : a[2]), L.hand * 0.55);
      pts['E' + k] = E; pts['W' + k] = W; pts['Hd' + k] = Hd;
      var g = p.legs[k];
      var K = add(H, dir(g[0]), L.th);
      var A = add(K, dir(g[1]), L.sh);
      var fa = g[2] == null ? 90 : g[2];
      var Toe = add(A, dir(fa), L.ft);
      var Heel = add(add(A, dir(fa), -4), dir(g[1]), 3);
      pts['K' + k] = K; pts['A' + k] = A; pts['T' + k] = Toe; pts['Hl' + k] = Heel;
    });
    var R = [[H, 15], [S, 13], [Cc, 14], [N, 6]];
    ['n', 'f'].forEach(function (k) {
      R.push([pts['E' + k], 5], [pts['W' + k], 4.5], [pts['Hd' + k], 4.5], [pts['K' + k], 7],
        [pts['A' + k], 5], [pts['T' + k], 3], [pts['Hl' + k], 4]);
    });
    pts.R = R;
    return pts;
  }

  function computeFront(p, breath, top) {
    var b = breath || 0;
    var H = [0, 0];
    var pel = p.pelvis == null ? (top ? p.torso : 0) : p.pelvis;
    var pp = dir(pel + 90);
    var hipL = add(H, pp, -10), hipR = add(H, pp, 10);
    var td = dir(p.torso);
    var T = L.torso * (1 + 0.01 * b);
    var N = add(H, td, T);
    var ps = dir(p.torso + 90);
    var bendV = dir(p.torso + 90);
    var bend = p.bend || 0;
    var Sc = add(add(H, td, T * 0.88 + 0.8 * b), bendV, bend * 0.6);
    var SL = add(Sc, ps, -(17.5 + 0.3 * b)), SR = add(Sc, ps, 17.5 + 0.3 * b);
    var Wc = add(add(H, td, T * 0.45), bendV, bend);
    var WL = add(Wc, ps, -13), WR = add(Wc, ps, 13);
    var Nn = add(N, bendV, bend * 0.6);
    var headA = p.head == null ? p.torso : p.head;
    var Cc = add(Nn, dir(headA), 3 + L.headR);
    var pts = { seated: !!p.seated, armTop: p.armTop, behind: p.behind || [], H: H, N: Nn, SL: SL, SR: SR, WL: WL, WR: WR, hipL: hipL, hipR: hipR, C: Cc, head: headA, pel: pel, torsoA: p.torso };
    [['l', SL, hipL], ['r', SR, hipR]].forEach(function (s) {
      var k = s[0];
      var a = p.arms[k];
      var E = add(s[1], dir(a[0]), L.ua);
      var W = add(E, dir(a[1]), L.la);
      var Hd = add(W, dir(a[2] == null ? a[1] : a[2]), L.hand * 0.55);
      pts['S' + k] = s[1]; pts['E' + k] = E; pts['W' + k] = W; pts['Hd' + k] = Hd;
      var g = p.legs[k];
      var sc = g[2] == null ? 1 : g[2];
      var K = add(s[2], dir(g[0]), L.th * sc);
      var A = add(K, dir(g[1]), L.sh);
      var Ft = add(A, dir(g[3] == null ? g[1] : g[3]), 5);
      pts['P' + k] = s[2]; pts['K' + k] = K; pts['A' + k] = A; pts['F' + k] = Ft;
    });
    var R = [[H, 16], [SL, 7], [SR, 7], [Cc, 14]];
    ['l', 'r'].forEach(function (k) {
      R.push([pts['E' + k], 5], [pts['W' + k], 4.5], [pts['Hd' + k], 4.5], [pts['K' + k], 7], [pts['A' + k], 5], [pts['F' + k], 5.5]);
    });
    pts.R = R;
    return pts;
  }

  function compute(pose, view, breath) {
    return view === 'side' ? computeSide(pose, breath) : computeFront(pose, breath, view === 'top');
  }

  function shiftPts(pts, dx, dy) {
    var o = {};
    Object.keys(pts).forEach(function (k) {
      var v = pts[k];
      if (k === 'R') { o.R = v.map(function (r) { return [[r[0][0] + dx, r[0][1] + dy], r[1]]; }); }
      else if (Array.isArray(v) && v.length === 2 && typeof v[0] === 'number') { o[k] = [v[0] + dx, v[1] + dy]; }
      else { o[k] = v; }
    });
    return o;
  }

  function extents(pts) {
    var e = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity };
    pts.R.forEach(function (r) {
      e.x0 = Math.min(e.x0, r[0][0] - r[1]); e.x1 = Math.max(e.x1, r[0][0] + r[1]);
      e.y0 = Math.min(e.y0, r[0][1] - r[1]); e.y1 = Math.max(e.y1, r[0][1] + r[1]);
    });
    return e;
  }

  /* ---------- drawing primitives ---------- */
  function limb(p1, p2, w1, w2, col) {
    var dx = p2[0] - p1[0], dy = p2[1] - p1[1];
    var len = Math.sqrt(dx * dx + dy * dy) || 0.001;
    var nx = -dy / len, ny = dx / len;
    var a = [p1[0] + nx * w1 / 2, p1[1] + ny * w1 / 2], b = [p2[0] + nx * w2 / 2, p2[1] + ny * w2 / 2];
    var c = [p2[0] - nx * w2 / 2, p2[1] - ny * w2 / 2], d = [p1[0] - nx * w1 / 2, p1[1] - ny * w1 / 2];
    return '<g fill="' + col + '"><path d="M' + f(a[0]) + ' ' + f(a[1]) + 'L' + f(b[0]) + ' ' + f(b[1]) + 'L' + f(c[0]) + ' ' + f(c[1]) + 'L' + f(d[0]) + ' ' + f(d[1]) + 'Z"/>' +
      '<circle cx="' + f(p1[0]) + '" cy="' + f(p1[1]) + '" r="' + f(w1 / 2) + '"/><circle cx="' + f(p2[0]) + '" cy="' + f(p2[1]) + '" r="' + f(w2 / 2) + '"/></g>';
  }
  function circle(p, r, col) { return '<circle cx="' + f(p[0]) + '" cy="' + f(p[1]) + '" r="' + f(r) + '" fill="' + col + '"/>'; }
  function mid(a, b, t) { return [lerp(a[0], b[0], t), lerp(a[1], b[1], t)]; }
  function bez(a, c, b, t) {
    var u = 1 - t;
    return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]];
  }

  /* ---------- side view ---------- */
  function drawArmSide(P, k, far) {
    var skin = far ? C.skinFar : C.skin, top = far ? C.topFar : C.top;
    var s = '';
    s += limb(P.S, P['E' + k], 11.5, 9, skin);
    s += limb(P['E' + k], P['W' + k], 9, 7, skin);
    s += circle(P['Hd' + k], 4.6, skin);
    s += limb(P.S, mid(P.S, P['E' + k], 0.42), 14, 12.5, top);
    return s;
  }
  function drawLegSide(P, k, far) {
    var lg = far ? C.legsFar : C.legs, skin = far ? C.skinFar : C.skin;
    var s = '';
    s += limb(P.H, P['K' + k], 18, 12.5, lg);
    s += limb(P['K' + k], P['A' + k], 12.5, 8.5, lg);
    s += limb(P['Hl' + k], P['T' + k], 8.5, 5.5, skin);
    return s;
  }
  function drawHeadSide(P) {
    var u = dir(P.head), fd = dir(P.head + 90);
    var s = '';
    s += circle(add(add(P.C, fd, -11.5), u, 6.5), 6.2, C.hair);
    s += circle(add(add(P.C, fd, -2.2), u, 1.6), 13.4, C.hair);
    s += circle(add(add(P.C, fd, 1.8), u, -0.8), 11.8, C.skin);
    s += circle(add(add(P.C, fd, -1.5), u, -1.5), 2.6, C.skinFar);
    return s;
  }
  function drawSide(P) {
    var s = '';
    s += drawLegSide(P, 'f', true);
    s += drawArmSide(P, 'f', true);
    // pelvis / leggings
    var waist = bez(P.H, P.ctrl, P.S, 0.36);
    s += limb(P.H, waist, 30, 27, C.legs);
    // neck
    s += limb(add(P.N, dir(P.head), -6), add(P.C, dir(P.head), -6), 9.5, 9.5, C.skin);
    // torso as a curved thick stroke
    var d = '';
    for (var i = 0; i <= 8; i++) {
      var t = 0.3 + 0.7 * (i / 8);
      var q = bez(P.H, P.ctrl, P.S, t);
      d += (i ? 'L' : 'M') + f(q[0]) + ' ' + f(q[1]);
    }
    s += '<path d="' + d + '" fill="none" stroke="' + C.top + '" stroke-width="27" stroke-linecap="round" stroke-linejoin="round"/>';
    s += drawHeadSide(P);
    s += drawLegSide(P, 'n', false);
    s += drawArmSide(P, 'n', false);
    return s;
  }

  /* ---------- front / top view ---------- */
  function frontArm(P, k) {
    return limb(P['S' + k], P['E' + k], 11.5, 9, C.skin) +
      limb(P['E' + k], P['W' + k], 9, 7, C.skin) +
      circle(P['Hd' + k], 4.6, C.skin) +
      limb(P['S' + k], mid(P['S' + k], P['E' + k], 0.4), 14, 12.5, C.top);
  }
  function frontLegs(P) {
    var s = '';
    ['l', 'r'].forEach(function (k) {
      s += limb(P['P' + k], P['K' + k], 18, 14, C.legs);
      s += limb(P['K' + k], P['A' + k], 13, 8.5, C.legs);
      s += limb(P['A' + k], P['F' + k], 8, 9, C.skin);
    });
    return s;
  }
  function drawFront(P, seatFront) {
    var s = '';
    if (!P.seated) s += frontLegs(P);
    // neck + head
    var hu = dir(P.head);
    s += limb(add(P.N, hu, -6), add(P.C, hu, -4), 10, 10, C.skinFar);
    s += circle(add(P.C, hu, 13.5), 6.4, C.hair);
    s += circle(add(P.C, hu, 2), 13.6, C.hair);
    s += circle(add(P.C, hu, -1.6), 11.9, C.skin);
    // pelvis/shorts
    var pp = dir(P.pel + 90), pu = dir(P.pel);
    var hl = add(P.H, pp, -15), hr = add(P.H, pp, 15);
    var wl = mid(P.WL, P.H, 0.25), wr = mid(P.WR, P.H, 0.25);
    var crotch = add(P.H, pu, -10);
    s += '<path d="M' + f(wl[0]) + ' ' + f(wl[1]) + 'L' + f(wr[0]) + ' ' + f(wr[1]) + 'L' + f(hr[0]) + ' ' + f(hr[1]) +
      'L' + f(crotch[0]) + ' ' + f(crotch[1]) + 'L' + f(hl[0]) + ' ' + f(hl[1]) + 'Z" fill="' + C.legs + '" stroke="' + C.legs + '" stroke-width="7" stroke-linejoin="round"/>';
    // torso (top)
    var sl = P.SL, sr = P.SR;
    var tw = mid(P.WL, P.H, 0.12), twr = mid(P.WR, P.H, 0.12);
    s += '<path d="M' + f(sl[0]) + ' ' + f(sl[1]) + 'L' + f(sr[0]) + ' ' + f(sr[1]) + 'L' + f(P.WR[0]) + ' ' + f(P.WR[1]) +
      'L' + f(twr[0]) + ' ' + f(twr[1]) + 'L' + f(tw[0]) + ' ' + f(tw[1]) + 'L' + f(P.WL[0]) + ' ' + f(P.WL[1]) + 'Z" fill="' + C.top + '" stroke="' + C.top + '" stroke-width="9" stroke-linejoin="round"/>';
    if (P.seated) { s += seatFront || ''; s += frontLegs(P); }
    // arms (some poses tuck an arm behind the head, or bring one arm over the other)
    var order = P.armTop === 'l' ? ['r', 'l'] : ['l', 'r'];
    order.forEach(function (k) {
      if (P.behind.indexOf(k) >= 0) return;
      s += frontArm(P, k);
    });
    var behind = '';
    P.behind.forEach(function (k) { behind += frontArm(P, k); });
    return behind + s;
  }

  /* ---------- props ---------- */
  function chairSide(P) {
    var y = P.H[1] + 13, x0 = P.H[0] - 20, x1 = P.H[0] + 22;
    var s = '<g fill="' + C.prop + '">';
    s += '<rect x="' + f(x0 - 2) + '" y="' + f(y - 62) + '" width="6" height="64" rx="3" fill="' + C.propDark + '"/>';
    s += '<rect x="' + f(x0 - 2) + '" y="' + f(y) + '" width="' + f(x1 - x0 + 4) + '" height="7" rx="3"/>';
    s += '<rect x="' + f(x0) + '" y="' + f(y + 5) + '" width="5" height="' + f(-y - 5) + '" rx="2" fill="' + C.propDark + '"/>';
    s += '<rect x="' + f(x1 - 5) + '" y="' + f(y + 5) + '" width="5" height="' + f(-y - 5) + '" rx="2"/>';
    return s + '</g>';
  }
  function chairFront(P) {
    var y = P.H[1] + 9, x0 = P.H[0] - 32, x1 = P.H[0] + 32;
    var s = '<g fill="' + C.prop + '">';
    s += '<rect x="' + f(x0 + 4) + '" y="' + f(y - 66) + '" width="' + f(x1 - x0 - 8) + '" height="10" rx="4" fill="' + C.propDark + '"/>';
    s += '<rect x="' + f(x0 + 6) + '" y="' + f(y - 60) + '" width="5" height="60" fill="' + C.propDark + '"/>';
    s += '<rect x="' + f(x1 - 11) + '" y="' + f(y - 60) + '" width="5" height="60" fill="' + C.propDark + '"/>';
    s += '<rect x="' + f(x0 + 3) + '" y="' + f(y + 6) + '" width="5" height="' + f(-y - 6) + '" rx="2"/>';
    s += '<rect x="' + f(x1 - 8) + '" y="' + f(y + 6) + '" width="5" height="' + f(-y - 6) + '" rx="2"/>';
    return s + '</g>';
  }
  function chairFrontSeat(P) {
    var y = P.H[1] + 9, x0 = P.H[0] - 34, x1 = P.H[0] + 34;
    return '<rect x="' + f(x0) + '" y="' + f(y) + '" width="' + f(x1 - x0) + '" height="10" rx="4" fill="' + C.prop + '"/>';
  }

  /* ---------- frame + layout ---------- */
  function rawPose(st, t) {
    var poses = st.poses;
    if (poses.length === 1 || st.motion === 'hold') return poses[0];
    var e = st.motion === 'loop' ? t : (1 - Math.cos(2 * Math.PI * t)) / 2;
    return lerpVal(poses[0], poses[1], e);
  }

  function framePts(st, t, breath) {
    var view = st.view || 'side';
    var pose = rawPose(st, t);
    var P = compute(pose, view, breath);
    return P;
  }

  // Precompute layout: union bounds over the movement, anchor + grounding offsets.
  var layoutCache = {};
  function layout(st) {
    if (layoutCache[st.id]) return layoutCache[st.id];
    var view = st.view || 'side';
    var anchor = st.anchor || 'H';
    var samples = st.motion === 'hold' || st.poses.length === 1 ? [0] : [0, .08, .16, .25, .33, .42, .5, .58, .67, .75, .83, .92];
    var ax0 = null;
    var box = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity };
    samples.forEach(function (t) {
      [-1, 1].forEach(function (br) {
        var P = framePts(st, t, br);
        var e = extents(P);
        var ax = P[anchor] ? P[anchor][0] : 0;
        if (ax0 === null) ax0 = ax;
        var dx = ax0 - ax, dy = view === 'top' ? 0 : -e.y1;
        box.x0 = Math.min(box.x0, e.x0 + dx); box.x1 = Math.max(box.x1, e.x1 + dx);
        box.y0 = Math.min(box.y0, e.y0 + dy); box.y1 = Math.max(box.y1, e.y1 + dy);
      });
    });
    var props = st.props || [];
    var wallX = null, wallLX = null;
    if (props.indexOf('wall') >= 0) { wallX = box.x1 + 1; box.x1 += 16; }
    if (props.indexOf('wallLeft') >= 0) { wallLX = box.x0 - 1; box.x0 -= 16; }
    if (props.indexOf('chair') >= 0 || props.indexOf('chairFront') >= 0) { box.y0 = Math.min(box.y0, -150); box.x0 -= 8; box.x1 += 8; }
    var pad = 22;
    var x0 = box.x0 - pad, x1 = box.x1 + pad, y0 = box.y0 - pad, y1 = view === 'top' ? box.y1 + pad : 26;
    var w = Math.max(x1 - x0, 250), h = y1 - y0;
    // 4:3 frame
    if (w / h > 4 / 3) { var nh = w * 3 / 4; if (view === 'top') { y0 -= (nh - h) / 2; } else { y0 -= (nh - h); } h = nh; }
    else { var nw = h * 4 / 3; x0 -= (nw - (x1 - x0)) / 2; w = nw; }
    if (w > x1 - x0) { x0 -= (w - (x1 - x0)) / 2; }
    var lay = { vb: [x0, y0, w, h], ax0: ax0, anchor: anchor, wallX: wallX, wallLX: wallLX, box: box, view: view };
    layoutCache[st.id] = lay;
    return lay;
  }

  function render(st, opts) {
    opts = opts || {};
    var t = opts.t || 0, breath = opts.breath || 0;
    var lay = layout(st);
    var view = lay.view;
    var P = framePts(st, t, breath);
    var e = extents(P);
    var ax = P[lay.anchor] ? P[lay.anchor][0] : 0;
    P = shiftPts(P, lay.ax0 - ax, view === 'top' ? 0 : -e.y1);
    var vb = lay.vb;
    var cx = vb[0] + vb[2] / 2;
    var s = '';
    var props = st.props || [];
    // floor/mat
    if (view === 'top') {
      var b = lay.box;
      s += '<rect x="' + f(b.x0 - 14) + '" y="' + f(b.y0 - 14) + '" width="' + f(b.x1 - b.x0 + 28) + '" height="' + f(b.y1 - b.y0 + 28) + '" rx="10" fill="' + C.mat + '" stroke="' + C.matEdge + '" stroke-width="2"/>';
    } else {
      if (lay.wallX !== null) s += '<rect x="' + f(lay.wallX) + '" y="' + f(vb[1] - 2) + '" width="' + f(vb[0] + vb[2] - lay.wallX + 4) + '" height="' + f(-vb[1] + 2) + '" fill="' + C.wall + '" stroke="' + C.wallEdge + '" stroke-width="2"/>';
      if (lay.wallLX !== null) s += '<rect x="' + f(vb[0] - 4) + '" y="' + f(vb[1] - 2) + '" width="' + f(lay.wallLX - vb[0] + 4) + '" height="' + f(-vb[1] + 2) + '" fill="' + C.wall + '" stroke="' + C.wallEdge + '" stroke-width="2"/>';
      s += '<rect x="' + f(vb[0] - 4) + '" y="7" width="' + f(vb[2] + 8) + '" height="' + f(vb[1] + vb[3] - 7 + 4) + '" fill="#F1ECE3"/>';
      var mx0 = lay.box.x0 - 16, mx1 = lay.box.x1 + 16;
      if (lay.wallX !== null) mx1 = Math.min(mx1, lay.wallX - 2);
      if (lay.wallLX !== null) mx0 = Math.max(mx0, lay.wallLX + 2);
      s += '<rect x="' + f(mx0) + '" y="0" width="' + f(mx1 - mx0) + '" height="7" rx="3.5" fill="' + C.mat + '" stroke="' + C.matEdge + '" stroke-width="1.5"/>';
      if (props.indexOf('chair') >= 0) s += chairSide(P);
      if (props.indexOf('chairFront') >= 0) s += chairFront(P);
    }
    s += view === 'side' ? drawSide(P) : drawFront(P, props.indexOf('chairFront') >= 0 ? chairFrontSeat(P) : '');
    if (opts.mirror) s = '<g transform="translate(' + f(2 * cx) + ',0) scale(-1,1)">' + s + '</g>';
    return s;
  }

  function svg(st, opts) {
    var lay = layout(st);
    var vb = lay.vb;
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb.map(f).join(' ') + '" role="img" aria-label="' + (st.name || 'Stretch') + ' illustration" preserveAspectRatio="xMidYMid meet">' +
      render(st, opts) + '</svg>';
  }

  function thumbT(st) { return st.motion === 'flow' ? 0.5 : st.motion === 'loop' ? 0.3 : 0; }

  // Animate into an element. Returns {stop, setMirror, pause}
  function mount(el, st, opts) {
    opts = opts || {};
    var lay = layout(st);
    var vb = lay.vb;
    el.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb.map(f).join(' ') + '" role="img" aria-label="' + st.name + ' illustration" preserveAspectRatio="xMidYMid meet"><g></g></svg>';
    var g = el.querySelector('g');
    var mirror = !!opts.mirror;
    var running = true, paused = false;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var period = (st.period || 5) * 1000;
    var t0 = performance.now(), pausedAt = 0;
    function draw(now) {
      if (!running) return;
      var el2 = paused ? pausedAt : now - t0;
      var t = st.motion === 'hold' ? 0 : (el2 % period) / period;
      if (reduce && st.motion !== 'hold') t = thumbT(st);
      var breath = reduce ? 0 : Math.sin(el2 / 5200 * 2 * Math.PI);
      g.innerHTML = render(st, { t: t, breath: breath, mirror: mirror });
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
    return {
      stop: function () { running = false; },
      setMirror: function (m) { mirror = m; },
      pause: function (p) {
        if (p && !paused) { paused = true; pausedAt = performance.now() - t0; }
        else if (!p && paused) { paused = false; t0 = performance.now() - pausedAt; }
      }
    };
  }

  window.Figure = { svg: svg, mount: mount, thumbT: thumbT, colors: C };
})();
