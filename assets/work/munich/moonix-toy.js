// Moonix cut-out animation engine: deterministic, Canvas 2D. Works in a browser and in the offline host.
(function (G) {
  'use strict';
  const D = G.MXDATA;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const TAU = Math.PI * 2, RAD = Math.PI / 180;
  const E = {
    lin: t => t,
    in2: t => t * t, out2: t => 1 - (1 - t) * (1 - t), io2: t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2,
    in3: t => t * t * t, out3: t => 1 - Math.pow(1 - t, 3), io3: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
    out4: t => 1 - Math.pow(1 - t, 4), in4: t => t * t * t * t,
    out5: t => 1 - Math.pow(1 - t, 5),
    outBack: t => { const s = 1.70158; return 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2); },
    outBack2: t => { const s = 2.9; return 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2); },
    inBack: t => { const s = 1.70158; return (s + 1) * t * t * t - s * t * t; },
    outElastic: t => t === 0 ? 0 : t === 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - .75) * TAU / 3) + 1,
    outBounce: t => { const n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + .75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + .9375; return n * (t -= 2.625 / d) * t + .984375; }
  };
  // tween 0..1 between t0 and t1
  const tw = (t, t0, t1, e = E.io3) => e(clamp((t - t0) / (t1 - t0)));
  // keyframes: [[time, value, easeIntoThisKey], ...]
  function kf(t, keys) {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      if (t <= keys[i][0]) return lerp(keys[i - 1][1], keys[i][1], (keys[i][2] || E.io3)((t - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0])));
    }
    return keys[keys.length - 1][1];
  }
  // a pulse 0 -> 1 -> 0
  const pulse = (t, t0, t1, eIn = E.out3, eOut = E.in2, mid = .5) => { const u = clamp((t - t0) / (t1 - t0)); return u < mid ? eIn(u / mid) : 1 - eOut((u - mid) / (1 - mid)); };
  // damped spring wobble after an impact at t0 (value starts at 1*amp, decays)
  const wob = (t, t0, freq = 3, damp = 5) => t < t0 ? 0 : Math.exp(-damp * (t - t0)) * Math.cos((t - t0) * freq * TAU);
  const swob = (t, t0, freq = 3, damp = 5) => t < t0 ? 0 : Math.exp(-damp * (t - t0)) * Math.sin((t - t0) * freq * TAU);
  function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const noise = (t, seed = 0) => { const i = Math.floor(t), f = t - i, u = f * f * (3 - 2 * f); return lerp(hash(i + seed * 57.3), hash(i + 1 + seed * 57.3), u) * 2 - 1; };
  // deterministic blink: returns 0..1 (1 = closed)
  function blink(t, seed = 0, every = 3.1) {
    const k = Math.floor(t / every), ph = hash(k * 3.7 + seed * 11.3) * (every - .5), u = (t - k * every - ph) / .18;
    if (u < 0 || u > 1) return 0; return u < .4 ? E.out2(u / .4) : 1 - E.in2((u - .4) / .6);
  }

  const col = f => 'rgb(' + f[0] + ',' + f[1] + ',' + f[2] + ')';
  const pathCache = new Map();
  const P = d => { let p = pathCache.get(d); if (!p) { p = new Path2D(d); pathCache.set(d, p); } return p; };
  function prep(items) {
    for (const it of items) {
      if (it.g) { prep(it.g); it.bb = bboxOf(it.g); continue; }
      if (it.img !== undefined) continue;
      it.p = P(it.d); it.c = col(it.f);
      if (it.clip) it.cp = it.clip.map(P);
      it.ck = it.clip ? it.clip.join('|').length + ':' + it.clip[0].slice(0, 40) : '';
    }
  }
  function bboxOf(items) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const it of items) { if (!it.d) continue; const v = it.d.match(/-?\d+\.?\d*/g); for (let i = 0; i + 1 < v.length; i += 2) { const x = +v[i], y = +v[i + 1]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } }
    return [x0, y0, x1, y1];
  }
  const mkCanvas = (w, h) => G.createCanvas ? G.createCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: Math.round(w), height: Math.round(h) });
  // draw a run of display-list items under the current transform
  function drawItems(ctx, items, i0 = 0, i1 = items.length, baseAlpha = 1) {
    let clipKey = '', clipped = false;
    for (let i = i0; i < i1; i++) {
      const it = items[i];
      if (it.img !== undefined) continue;
      if (it.g) {
        if (clipped) { ctx.restore(); clipped = false; clipKey = ''; }
        const ga = it.a === undefined ? 1 : it.a;
        if (ga > .995 || it.g.length < 2) { drawItems(ctx, it.g, 0, it.g.length, baseAlpha * ga); continue; }
        if (!it.cv) { const k = 5, b = it.bb, cv = mkCanvas((b[2] - b[0] + 4) * k, (b[3] - b[1] + 4) * k), c = cv.getContext('2d'); c.scale(k, k); c.translate(-b[0] + 2, -b[1] + 2); drawItems(c, it.g); it.cv = cv; }
        ctx.save(); ctx.globalAlpha = baseAlpha * ga; ctx.drawImage(it.cv, it.bb[0] - 2, it.bb[1] - 2, it.bb[2] - it.bb[0] + 4, it.bb[3] - it.bb[1] + 4); ctx.restore(); continue;
      }
      if (it.ck !== clipKey) {
        if (clipped) { ctx.restore(); clipped = false; }
        if (it.cp) { ctx.save(); for (const c of it.cp) ctx.clip(c); clipped = true; }
        clipKey = it.ck;
      }
      ctx.globalAlpha = baseAlpha * (it.a === undefined ? 1 : it.a);
      ctx.globalCompositeOperation = it.bm === 'multiply' ? 'multiply' : it.bm === 'screen' ? 'screen' : 'source-over';
      ctx.fillStyle = it.c;
      ctx.fill(it.p, it.eo ? 'evenodd' : 'nonzero');
    }
    if (clipped) ctx.restore();
    ctx.globalAlpha = baseAlpha; ctx.globalCompositeOperation = 'source-over';
  }

  // ---- cached bitmap sprite made from a display list
  class Sprite {
    constructor(items, bb, k = 4, pad = 4) {
      prep(items); this.items = items; this.bb = bb; this.k = k; this.pad = pad;
      this.w = bb[2] - bb[0]; this.h = bb[3] - bb[1]; this.cv = null;
    }
    bake() {
      const { bb, k, pad } = this; const cv = mkCanvas((this.w + pad * 2) * k, (this.h + pad * 2) * k); const c = cv.getContext('2d');
      c.save(); c.scale(k, k); c.translate(-bb[0] + pad, -bb[1] + pad); drawItems(c, this.items); c.restore(); this.cv = cv; return this;
    }
    // x,y: where the anchor goes; s: px per pt; ax,ay: anchor inside the sprite (0..1)
    draw(ctx, x, y, s, o = {}) {
      if (!this.cv) this.bake();
      const { w, h, pad, k } = this; const ax = o.ax === undefined ? .5 : o.ax, ay = o.ay === undefined ? .5 : o.ay;
      ctx.save(); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot);
      ctx.scale(s * (o.sx === undefined ? 1 : o.sx) * (o.flip ? -1 : 1), s * (o.sy === undefined ? 1 : o.sy));
      if (o.alpha !== undefined) ctx.globalAlpha = o.alpha;
      ctx.drawImage(this.cv, -ax * w - pad, -ay * h - pad, w + pad * 2, h + pad * 2); ctx.restore();
    }
    // vector draw (no bitmap), for extreme close-ups
    drawVec(ctx, x, y, s, o = {}) {
      const { w, h, bb } = this; const ax = o.ax === undefined ? .5 : o.ax, ay = o.ay === undefined ? .5 : o.ay;
      ctx.save(); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot);
      ctx.scale(s * (o.sx === undefined ? 1 : o.sx) * (o.flip ? -1 : 1), s * (o.sy === undefined ? 1 : o.sy));
      ctx.translate(-bb[0] - ax * w, -bb[1] - ay * h); drawItems(ctx, this.items, 0, this.items.length, o.alpha === undefined ? 1 : o.alpha); ctx.restore();
    }
  }

  // ---- rigged character
  // rig: { cx, gy, cy, shadow:[i], drop:[i], parts:{ name:{ idx:[i|[a,b]], piv:[x,y], parent } } }
  class Char {
    constructor(name, rig) {
      this.name = name; this.rig = rig; this.items = D.chars[rig.src || name]; prep(this.items);
      const n = this.items.length; this.partOf = new Array(n).fill('body'); this.skip = new Uint8Array(n);
      const each = (idx, fn) => { for (const v of idx) { if (Array.isArray(v)) for (let i = v[0]; i <= v[1]; i++) fn(i); else fn(v); } };
      for (const [pn, pd] of Object.entries(rig.parts)) each(pd.idx, i => { this.partOf[i] = pn; });
      each(rig.shadow || [], i => { this.skip[i] = 1; }); each(rig.drop || [], i => { this.skip[i] = 1; });
      this.shadowIdx = []; each(rig.shadow || [], i => this.shadowIdx.push(i));
      this.h = rig.gy - rig.top; this.w = rig.w;
    }
    // apply the local transform chain of a part (parents first)
    _xf(ctx, pn, pose) {
      const pd = this.rig.parts[pn]; if (!pd) return;
      if (pd.parent) this._xf(ctx, pd.parent, pose);
      const v = pose.parts && pose.parts[pn]; if (v === undefined || v === null) return;
      const o = typeof v === 'number' ? { r: v } : v;
      ctx.translate(pd.piv[0] + (o.dx || 0), pd.piv[1] + (o.dy || 0));
      if (o.r) ctx.rotate(o.r * RAD);
      if (o.sx !== undefined || o.sy !== undefined) ctx.scale(o.sx === undefined ? 1 : o.sx, o.sy === undefined ? 1 : o.sy);
      ctx.translate(-pd.piv[0], -pd.piv[1]);
    }
    // pose: {x,y,s, rot, sx, sy, skew, lift, flip, origin:'g'|'c', parts:{}, shadow:0..1, hide:[parts], only:[parts], alpha}
    draw(ctx, pose) {
      const r = this.rig, S = pose.s || 1, lift = pose.lift || 0;
      if (pose.shadow !== 0 && this.shadowIdx.length && pose.origin !== 'c') {
        const k = clamp(1 - lift / (S * 260), .35, 1);
        ctx.save(); ctx.translate(pose.x, pose.y); ctx.scale(S * k * (pose.shw || 1), S * k); ctx.translate(-r.cx, -r.gy);
        ctx.globalAlpha = (pose.shadow === undefined ? 1 : pose.shadow) * k * .2 * (pose.alpha === undefined ? 1 : pose.alpha); ctx.fillStyle = '#000207';
        for (const i of this.shadowIdx) ctx.fill(this.items[i].p); ctx.restore();
      }
      ctx.save();
      ctx.translate(pose.x, pose.y - lift);
      if (pose.rot) ctx.rotate(pose.rot * RAD);
      if (pose.skew) ctx.transform(1, 0, Math.tan(pose.skew * RAD), 1, 0, 0);
      ctx.scale(S * (pose.sx === undefined ? 1 : pose.sx) * (pose.flip ? -1 : 1), S * (pose.sy === undefined ? 1 : pose.sy));
      ctx.translate(-r.cx, -(pose.origin === 'c' ? r.cy : r.gy));
      const A = pose.alpha === undefined ? 1 : pose.alpha;
      const items = this.items, n = items.length; let i = 0;
      while (i < n) {
        if (this.skip[i]) { i++; continue; }
        const pn = this.partOf[i]; let j = i + 1;
        while (j < n && !this.skip[j] && this.partOf[j] === pn) j++;
        if ((pose.hide && pose.hide.indexOf(pn) >= 0) || (pose.only && pose.only.indexOf(pn) < 0)) { i = j; continue; }
        ctx.save(); this._xf(ctx, pn, pose); drawItems(ctx, items, i, j, A); ctx.restore();
        i = j;
      }
      ctx.restore();
    }
  }

  // ---- text
  let FONT = 'Impact';
  function setFont(ctx, size) { ctx.font = size + 'px ' + FONT; }
  function textW(ctx, str, size, ls = 0) { setFont(ctx, size); return ctx.measureText(str).width + ls * (str.length - 1); }
  // per-letter text. fn(i, n, ch) -> {dx, dy, rot, s, a} | null. y = baseline.
  function letters(ctx, str, cx, y, size, fn, o = {}) {
    setFont(ctx, size); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    const ls = o.ls || 0, ws = []; let total = 0;
    for (const ch of str) { const w = ctx.measureText(ch).width; ws.push(w); total += w + ls; } total -= ls;
    let x = cx - total / 2; const n = str.length; ctx.fillStyle = o.color || '#ffffff';
    for (let i = 0; i < n; i++) {
      const ch = str[i], w = ws[i];
      if (ch !== ' ') {
        const m = fn ? fn(i, n, ch) : null, a = m && m.a !== undefined ? m.a : 1;
        if (a > 0.003) {
          ctx.save(); ctx.globalAlpha = a * (o.alpha === undefined ? 1 : o.alpha);
          ctx.translate(x + w / 2 + (m && m.dx || 0), y + (m && m.dy || 0));
          if (m && m.rot) ctx.rotate(m.rot * RAD);
          if (m && (m.s !== undefined || m.sy !== undefined)) ctx.scale(m.s === undefined ? 1 : m.s, m.sy === undefined ? (m.s === undefined ? 1 : m.s) : m.sy);
          ctx.fillText(ch, -w / 2, 0); ctx.restore();
        }
      }
      x += w + ls;
    }
    return total;
  }
  const fit = (ctx, str, width, ls = 0) => { const w = textW(ctx, str, 100, ls); return 100 * width / w; };

  G.MX = { D, clamp, lerp, TAU, RAD, E, tw, kf, pulse, wob, swob, rng, hash, noise, blink, col, P, prep, mkCanvas, drawItems, Sprite, Char, letters, textW, fit, setFont };
})(typeof window !== 'undefined' ? window : this);

// Rig definitions for the five Moonix (indices into the original vector artwork, nothing redrawn).
(function (G) {
  const R = {};
  R.blau = { cx: 428, gy: 447, cy: 290, top: 139, w: 204, shadow: [1], drop: [0], parts: {
    legR: { idx: [2, 3, [49, 56]], piv: [450, 384] },
    legL: { idx: [4, 5, 6, [57, 64]], piv: [404, 384] },
    armR: { idx: [7, 8], piv: [488, 302] },
    armL: { idx: [65, 66], piv: [339, 300] },
    eye: { idx: [14, 15, 36, 38, 39, 40], piv: [482, 263] },
    ant: { idx: [[17, 22], 42], piv: [428, 224] },
    mouth: { idx: [68], piv: [439, 307] } } };
  R.lila = { cx: 420, gy: 458, cy: 300, top: 116, w: 176, shadow: [1], drop: [0], parts: {
    legR: { idx: [2, 3, [88, 95]], piv: [434, 396] },
    legL: { idx: [6, 7, 8, [96, 103]], piv: [406, 396] },
    armR: { idx: [4, 5, 52], piv: [468, 376] },
    armL: { idx: [18, 19, 30, 31], piv: [363, 354] },
    eyeL: { idx: [12, 56, 57, 82, 83, 84], piv: [412, 268] },
    eyeR: { idx: [15, 54, 55, 85, 86, 87], piv: [453, 268] },
    cap: { idx: [[39, 44], [73, 81]], piv: [420, 232] },
    ant: { idx: [[45, 48], 53], piv: [430, 188], parent: 'cap' },
    mouth: { idx: [[49, 51], [58, 61]], piv: [430, 305] } } };
  R.rosa = { cx: 396, gy: 471, cy: 320, top: 161, w: 196, shadow: [55], drop: [], parts: {
    box: { idx: [[3, 52], [104, 109]], piv: [527, 427] },
    notes: { idx: [100, 101, 102], piv: [556, 240] },
    armR: { idx: [0, 1, 2], piv: [480, 296] },
    legR: { idx: [56, 57, [110, 117]], piv: [427, 402] },
    legL: { idx: [58, 59, 60, [118, 125]], piv: [381, 402] },
    armL: { idx: [73, 74], piv: [323, 338] },
    eyeL: { idx: [79, 80, 81], piv: [383, 265] },
    eyeR: { idx: [97, 98, 99], piv: [442, 265] },
    pupL: { idx: [81], piv: [384, 265], parent: 'eyeL' },
    pupR: { idx: [98], piv: [442, 265], parent: 'eyeR' },
    ant: { idx: [[90, 95], 103], piv: [408, 238] },
    mouth: { idx: [65, 66], piv: [413, 315] } } };
  R.taronja = { cx: 432, gy: 517, cy: 300, top: 62, w: 180, shadow: [0], drop: [], parts: {
    armR: { idx: [1, 2, 401], piv: [497, 264] },
    legL: { idx: [3, 4, 9, [426, 433]], piv: [404, 302] },
    legR: { idx: [5, 6, [418, 425]], piv: [466, 302] },
    armL: { idx: [295, 296], piv: [368, 268] },
    ball: { idx: [[352, 400], [409, 411]], piv: [360, 340], parent: 'armL' },
    eye: { idx: [[334, 338]], piv: [400, 184] },
    pup: { idx: [335, 336, 338], piv: [400, 186], parent: 'eye' },
    ant: { idx: [[320, 325], 408], piv: [438, 160] },
    mouth: { idx: [[300, 311]], piv: [441, 228] } } };
  R.verd = { cx: 422, gy: 510, cy: 300, top: 73, w: 222, shadow: [4], drop: [], parts: {
    armR: { idx: [2, 3], piv: [496, 352] },
    legL: { idx: [5, 6, 13, [91, 98]], piv: [387, 412] },
    legR: { idx: [7, 8, [83, 90]], piv: [457, 412] },
    armL: { idx: [22, 23, 39, 40], piv: [339, 298] },
    eyeL: { idx: [42, 43, 44, 47], piv: [397, 166] },
    eyeR: { idx: [41, 45, 46, 48], piv: [462, 166] },
    pupL: { idx: [43, 44], piv: [394, 168], parent: 'eyeL' },
    pupR: { idx: [45, 46], piv: [469, 168], parent: 'eyeR' },
    ant: { idx: [[16, 21], [29, 35]], piv: [428, 150] },
    mouth: { idx: [25, 26, 38], piv: [428, 195] } } };
  // the saucer: pilot (the green one) + glass dome + hull
  R.nau = { src: 'nau', cx: 405, gy: 508, cy: 330, top: 28, w: 560, shadow: [], drop: [], parts: {
    pilot: { idx: [[1, 10], [12, 62], [65, 75], [79, 82]], piv: [410, 380] },
    dome: { idx: [0, 76, 77, 78], piv: [410, 380] },
    hull: { idx: [11, 63, 64, [83, 89]], piv: [405, 410] } } };
  G.MXRIGS = R;
})(typeof window !== 'undefined' ? window : this);

/* The Moonix, loose on the Moon. A small toy for the Munich Mini Track case.
   The characters are the original campaign vector artwork, cut into parts and rigged: nothing is redrawn.
   Tap a Moonix and it does its thing; tap the Moon and they get an X to adore; tap the sky for a shooting star. */
(function (G) {
  'use strict';
  const { Char, E, tw, kf, pulse, wob, swob, rng, hash, blink, clamp, lerp, TAU, RAD } = G.MX, R = G.MXRIGS;
  const PAL = { paint: '#f8d63b', paintD: '#e0b722', cream: '#fdfbde', cream2: '#f6eac2', crater: '#ebdcb6', crater2: '#dbcaa9', lime: '206,216,87' };
  const NAMES = ['verd', 'lila', 'taronja', 'rosa', 'blau'];
  const SEED = { blau: 1, lila: 2, rosa: 3, taronja: 4, verd: 5 };
  const EYES = { blau: ['eye'], lila: ['eyeL', 'eyeR'], rosa: ['eyeL', 'eyeR'], taronja: ['eye'], verd: ['eyeL', 'eyeR'] };
  const PUPS = { rosa: ['pupL', 'pupR'], taronja: ['pup'], verd: ['pupL', 'pupR'] };

  G.MoonixToy = function (canvas, opt) {
    opt = opt || {};
    const ctx = canvas.getContext('2d'), C = {};
    for (const n of NAMES.concat('nau')) C[n] = new Char(n, R[n]);
    let W = 1600, H = 900, K = 1, S = 1, top = 0, raf = 0, running = false, t = 0, t00 = 0, born = -1;
    const cast = NAMES.map((n, i) => ({ n, i, x: 0, gy: 0, s: 1, act: null, h: C[n].h, w: C[n].w }));
    const ptr = { on: false, x: 0, y: 0 }, marks = [], fx = [], stars = [], shoot = [];
    let dance = null, last = -10;
    { const r = rng(11); for (let i = 0; i < 150; i++) stars.push({ x: r(), y: r(), r: .8 + r() * r() * 2.4, p: r() * TAU, f: .6 + r() * 2.2 }); }
    const HCR = (() => { const r = rng(42), a = []; for (let i = 0; i < 12; i++) a.push({ x: r(), y: r(), rx: .03 + r() * .06 }); return a; })();

    function layout() {
      const bw = canvas.clientWidth || 1, bh = canvas.clientHeight || 1, dpr = Math.min(G.devicePixelRatio || 1, 2);
      canvas.width = Math.round(bw * dpr); canvas.height = Math.round(bh * dpr);
      W = bw < 700 ? 900 : 1600; K = canvas.width / W; H = canvas.height / K;
      S = Math.min(W * .19 / 200, H * .5 / 455);
      const base = H - 60 - 120 * S, gap = Math.min(W * .195, 330 * S), offs = [0, 58, 112, 58, 0];
      cast.forEach((c, i) => { c.s = S * (i === 2 ? 1.04 : 1); c.x = W / 2 + (i - 2) * gap; c.gy = base + offs[i] * S; });
      top = base - 185 * S;
    }
    const crater = (x, y, rx, ry) => { ctx.fillStyle = PAL.crater2; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.fill(); ctx.fillStyle = PAL.crater; ctx.beginPath(); ctx.ellipse(x + rx * .06, y + ry * .22, rx * .93, ry * .78, 0, 0, TAU); ctx.fill(); };
    function star4(x, y, r, rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8, q = i % 2 ? r * .22 : r; ctx.lineTo(Math.cos(a) * q, Math.sin(a) * q); } ctx.closePath(); ctx.fill(); ctx.restore(); }
    function burst(x, y, r, n) { fx.push({ k: 'burst', x, y, r, n: n || 8, t0: t, d: .3 }); }

    function scene() {
      const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#05031c'); g.addColorStop(.55, '#0a0b40'); g.addColorStop(1, '#11358a');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#fff';
      for (const s of stars) { ctx.globalAlpha = .4 + .6 * (.5 + .5 * Math.sin(t * s.f + s.p)); ctx.beginPath(); ctx.arc(s.x * W, s.y * (top + 60), s.r * S * 1.3, 0, TAU); ctx.fill(); }
      ctx.globalAlpha = 1;
      for (let i = shoot.length - 1; i >= 0; i--) { const s = shoot[i], u = (t - s.t0) / .7; if (u > 1) { shoot.splice(i, 1); continue; }
        const x = s.x + s.dx * E.out2(u), y = s.y + s.dy * E.out2(u), L = 260 * S * (1 - u); ctx.strokeStyle = '#fff'; ctx.lineCap = 'round'; ctx.lineWidth = 7 * S * (1 - u) + 1; ctx.globalAlpha = 1 - u * u;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - s.dx / 600 * L, y - s.dy / 600 * L); ctx.stroke(); ctx.fillStyle = PAL.paint; star4(x, y, 22 * S * (1 - u * .5), t * 9); ctx.globalAlpha = 1; }
      // the Moon as a horizon
      const Rm = W * 2.1, cx = W / 2, cy = top + Rm;
      const gl = ctx.createRadialGradient(cx, cy, Rm, cx, cy, Rm + 300 * S); gl.addColorStop(0, 'rgba(120,160,255,0.42)'); gl.addColorStop(1, 'rgba(120,160,255,0)');
      ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(cx, cy, Rm + 300 * S, 0, TAU); ctx.fill();
      ctx.fillStyle = PAL.cream; ctx.beginPath(); ctx.arc(cx, cy, Rm, 0, TAU); ctx.fill();
      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, Rm, 0, TAU); ctx.clip();
      ctx.fillStyle = PAL.cream2; ctx.beginPath(); ctx.arc(cx + Rm * .03, cy + Rm * .045, Rm, 0, TAU); ctx.fill();
      for (const c of HCR) crater(c.x * W, top + 40 * S + c.y * (H - top), c.rx * W * .5, c.rx * W * .13);
      // the X marks they adore
      for (let i = marks.length - 1; i >= 0; i--) { const m = marks[i], age = t - m.t0; if (age > 16) { marks.splice(i, 1); continue; }
        const a = 1 - tw(t, m.t0 + 13, m.t0 + 16, E.lin), L = 92 * S, w = 30 * S;
        ctx.save(); ctx.globalAlpha = a; ctx.translate(m.x, m.y); ctx.scale(1, .46); ctx.lineCap = 'round';
        const seg = (sx, u) => { if (u <= 0) return; for (const [col, lw, o] of [[PAL.paintD, w, 5 * S], [PAL.paint, w * .9, 0]]) { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(-sx * L, -L + o); ctx.lineTo(-sx * L + sx * 2 * L * u, -L + 2 * L * u + o); ctx.stroke(); } };
        seg(1, tw(t, m.t0, m.t0 + .16, E.io2)); seg(-1, tw(t, m.t0 + .18, m.t0 + .34, E.io2)); ctx.restore(); }
      for (const c of cast) crater(c.x, c.gy, 132 * c.s, 30 * c.s);
      ctx.restore();
    }

    function saucerAt(x, y, s, rot, pilot, lean) {
      C.nau.draw(ctx, { x, y, s, rot, origin: 'c', shadow: 0, parts: { pilot: { dy: 5 * Math.sin(t * 6), r: (lean || 0) + 3 * Math.sin(t * 4.3) } }, hide: pilot ? null : ['pilot'] });
    }
    function beam(x, y0, y1, on, w0, w1) {
      if (on <= 0) return; const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, 'rgba(' + PAL.lime + ',0.62)'); g.addColorStop(1, 'rgba(' + PAL.lime + ',0.12)');
      const yb = lerp(y0, y1, on), wb = lerp(w0, w1, on); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - w0 / 2, y0); ctx.lineTo(x + w0 / 2, y0); ctx.lineTo(x + wb / 2, yb); ctx.lineTo(x - wb / 2, yb); ctx.closePath(); ctx.fill();
    }

    function drawChar(c) {
      const n = c.n, r = R[n], sd = SEED[n], s = c.s, a = c.act, u = a ? clamp((t - a.t0) / a.d) : 0, v = a ? t - a.t0 : 0;
      let lift = 0, rot = 0, rotC = 0, sq = 1, armL = 0, armR = 0, ant = 0, bl, look = null, cap = null, ball, scl = 1, dx = 0, mouth = null, box = null, notes = null, dizzy = 0, legs = 0, hidden = false, clipG = false;
      // arriving: out of the crater
      const tp = born + .25 + c.i * .2, land = tp + .46;
      if (t < tp) return;
      if (t < land + .6) {
        lift = kf(t, [[tp, -c.h * s * 1.05], [tp + .24, 95 * s, E.out3], [land, 0, E.in2]]);
        sq = t < tp + .24 ? 1 + .22 * (1 - tw(t, tp, tp + .24, E.out2)) : 1 - .2 * wob(t, land, 3.4, 8);
        const p = pulse(t, tp, land + .25, E.out3, E.io2, .45); armL = 150 * p; armR = -150 * p; ant = -22 * swob(t, land, 2.6, 4.5); clipG = lift < 0; if (t < land) bl = 0;
      }
      // following the pointer
      if (ptr.on) { const ddx = ptr.x - c.x, ddy = ptr.y - (c.gy - c.h * s * .62), near = Math.abs(ddx) < c.w * s * .62 && ptr.y > c.gy - c.h * s - 20 * s && ptr.y < c.gy + 20 * s;
        look = [clamp(ddx / (50 * s), -5, 5), clamp(ddy / (50 * s), -4, 4)]; rot += clamp(ddx / W * 22, -6, 6);
        c.hot = lerp(c.hot || 0, near ? 1 : 0, .18); } else c.hot = lerp(c.hot || 0, 0, .1);
      if (c.hot > .01 && !a) { armL += 150 * c.hot + 14 * Math.sin(t * 13) * c.hot; armR -= 150 * c.hot + 14 * Math.sin(t * 13 + 1) * c.hot; lift += 16 * s * Math.abs(Math.sin(t * 7)) * c.hot; }
      // nobody is looking: now and then one of them shows off
      if (!ptr.on && !a && !dance && t > land + 1 && t - last > 2.5) { const sl = Math.floor(t / 3.1), who = Math.floor(hash(sl * 1.7) * 5), tu = (t - sl * 3.1) / .75; if (who === c.i && tu < 1) { const p = Math.sin(Math.PI * tu); lift += 54 * s * p; armR -= 150 * p; ant += 14 * Math.sin(tu * 20); } }
      // everybody dances while the boombox plays
      if (dance) { const dv = t - dance.t0, dk = clamp(dv / .2) * (1 - tw(t, dance.t0 + dance.d - .3, dance.t0 + dance.d, E.lin)), ph = dv / .42 + c.i * .5, b = Math.abs(Math.sin(ph * Math.PI)), s2 = Math.sin(ph * TAU);
        if (!a || a.k === 'boom') { lift += 38 * s * b * dk; armL += (70 + 60 * s2) * dk; armR += (-70 + 60 * s2) * dk; legs = 12 * s2 * dk; rot += 5 * s2 * dk; ant += 12 * s2 * dk; if (n === 'lila') cap = { dy: -14 * b * dk, r: -6 * s2 * dk }; } }
      if (a) {
        if (a.k === 'spin') { lift += 210 * s * Math.sin(Math.PI * u); rotC = 720 * E.io2(u); armL = 95; armR = -95; legs = 25; bl = 0; if (u >= 1) sq = 1; }
        else if (a.k === 'cap') { const f = Math.sin(Math.PI * clamp(u / .8)); cap = { dy: -330 * f, r: 720 * clamp(u / .8) }; armL = 160 * pulse(t, a.t0 + .5 * a.d, a.t0 + a.d, E.out3, E.in2, .5); armR = -armL; lift += 24 * s * pulse(t, a.t0, a.t0 + .3); bl = 0; mouth = { sy: 1 + .5 * f }; if (u > .8) sq = 1 - .12 * wob(t, a.t0 + .8 * a.d, 3.2, 7); }
        else if (a.k === 'boom') { const b = Math.pow(1 - ((v / .42) % 1), 3); box = { sx: 1 + .1 * b, sy: 1 + .1 * b }; notes = { dy: -40 * ((v / .84) % 1), r: 12 * Math.sin(t * 9), sx: 1 + .3 * b, sy: 1 + .3 * b }; mouth = { sy: 1 + .5 * b, sx: 1.1 }; }
        else if (a.k === 'swing') { const w = 720 * E.io2(u); armL = w; ball = -w * .15 - 30 * Math.sin(Math.PI * u); armR = -40 * Math.sin(Math.PI * u); rot += 8 * Math.sin(u * TAU); lift += 20 * s * Math.sin(Math.PI * u);
          if (!a.hit && u > .32) { a.hit = 1; for (const o of cast) if (Math.abs(o.i - c.i) === 1 && !o.act) { o.act = { k: 'bonk', t0: t, d: 2.3, dir: o.i < c.i ? -1 : 1 }; burst(lerp(c.x, o.x, .6), o.gy - o.h * o.s * .55, 80 * S, 9); } } }
        else if (a.k === 'bonk') { const f = clamp(v / .95); lift += 330 * s * Math.sin(Math.PI * f); rotC = a.dir * 360 * f; dx = a.dir * 46 * s * Math.sin(Math.PI * f); armL = 160 * (1 - f); armR = -160 * (1 - f); bl = f < 1 ? 0 : .6;
          if (f >= 1) { rotC = 0; sq = 1 - .3 * wob(t, a.t0 + .95, 3.2, 7); dizzy = 1 - tw(t, a.t0 + a.d - .3, a.t0 + a.d, E.lin); rot += 7 * swob(t, a.t0 + .95, 1.6, 2.2); } }
        else if (a.k === 'cheer') { const f = v < 0 ? 0 : Math.abs(Math.sin(v * 7.5)) * (1 - tw(t, a.t0 + a.d - .4, a.t0 + a.d, E.lin)), up = tw(t, a.t0, a.t0 + .22, E.outBack) * (1 - tw(t, a.t0 + a.d - .3, a.t0 + a.d, E.lin)); lift += 95 * s * f; armL = 150 * up; armR = -150 * up; ant += 14 * Math.sin(t * 22) * up; }
        else if (a.k === 'ufo') { // the saucer comes for him, takes him for a spin and drops him back
          const upT = tw(t, a.t0 + .7, a.t0 + 1.35, E.in2), dnT = tw(t, a.t0 + 2.3, a.t0 + 2.8, E.out2), g = upT * (1 - dnT);
          lift += (a.sy0 - 0) * g; scl = lerp(1, .22, g); rotC = 300 * upT * (1 - dnT) ; armL = 160 * clamp(g * 4); armR = -160 * clamp(g * 4); bl = g > 0 ? 0 : undefined; hidden = upT >= 1 && dnT <= 0;
          if (dnT >= 1) { rotC = 0; sq = 1 - .3 * wob(t, a.t0 + 2.8, 3.2, 7); } }
        if (u >= 1) c.act = null;
      }
      if (hidden) return;
      const p = {}, b0 = bl === undefined ? blink(t, sd, 2.7 + sd * .23) : bl;
      for (const e of EYES[n]) p[e] = { sy: 1 - .9 * b0 };
      if (look && PUPS[n]) for (const e of PUPS[n]) p[e] = { dx: look[0], dy: look[1] };
      p.ant = ant + 3.5 * Math.sin(t * 2.1 + sd * 1.7);
      p.armL = armL + 3 * Math.sin(t * 1.9 + sd); p.armR = armR - 3 * Math.sin(t * 1.9 + sd + 1);
      if (legs) { p.legL = legs; p.legR = -legs; }
      if (n === 'taronja') p.ball = (ball === undefined ? 5 * Math.sin(t * 2.3) : ball) - p.armL * .85;
      if (n === 'lila' && cap) p.cap = cap;
      if (mouth) p.mouth = mouth; if (box) p.box = box; if (notes) p.notes = notes;
      const br = 1 + .012 * Math.sin(t * 2.4 + sd * 2), x = c.x + dx;
      if (clipG) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, c.gy + 6 * s); ctx.clip(); }
      if (rotC || scl !== 1) {
        ctx.save(); ctx.globalAlpha = .2 * clamp(1 - lift / (s * 420), .25, 1) * scl; ctx.fillStyle = '#000207'; ctx.beginPath(); ctx.ellipse(c.x, c.gy, 95 * s, 15 * s, 0, 0, TAU); ctx.fill(); ctx.restore();
        C[n].draw(ctx, { x, y: c.gy - lift - (r.gy - r.cy) * s * scl, s: s * scl, rot: rotC + rot, origin: 'c', shadow: 0, parts: p });
      } else C[n].draw(ctx, { x, y: c.gy, s, lift, rot, sy: br * sq, sx: 1 / (br * Math.sqrt(sq)), parts: p, shadow: lift < 0 ? 0 : 1 });
      if (clipG) ctx.restore();
      if (t >= land && t < land + .35) { const q = (t - land) / .35; ctx.fillStyle = PAL.cream; for (const d of [-1, 1]) { ctx.globalAlpha = (1 - q) * .9; ctx.beginPath(); ctx.arc(c.x + d * (70 + 90 * E.out3(q)) * s, c.gy - 8 - 26 * E.out3(q), 22 * s * (1 - q * .5), 0, TAU); ctx.fill(); } ctx.globalAlpha = 1; }
      if (dizzy > 0) { ctx.fillStyle = PAL.paint; ctx.globalAlpha = dizzy; for (let i = 0; i < 3; i++) { const an = t * 7 + i * TAU / 3; star4(c.x + Math.cos(an) * 95 * s, c.gy - c.h * s - 14 * s + Math.sin(an) * 22 * s, 15 * s, an); } ctx.globalAlpha = 1; }
    }

    function frame(now) {
      if (!t00) t00 = now; t = (now - t00) / 1000; if (born < 0) born = t;
      if (dance && t > dance.t0 + dance.d) dance = null;
      ctx.setTransform(K, 0, 0, K, 0, 0);
      scene();
      const ufo = cast[0].act && cast[0].act.k === 'ufo' ? cast[0].act : null, c0 = cast[0];
      let ux = 0, uy = 0, us = .5 * S, hp = 0;
      if (ufo) { const v = t - ufo.t0, hy = c0.gy - c0.h * c0.s - 150 * S;
        ux = kf(t, [[ufo.t0, W + 400 * S], [ufo.t0 + .6, c0.x, E.outBack], [ufo.t0 + 1.4, c0.x], [ufo.t0 + 1.85, c0.x + 230 * S, E.io2], [ufo.t0 + 2.25, c0.x, E.io2], [ufo.t0 + 2.9, c0.x], [ufo.t0 + 3.4, -400 * S, E.in3]]);
        uy = kf(t, [[ufo.t0, hy - 200 * S], [ufo.t0 + .6, hy, E.outBack], [ufo.t0 + 1.4, hy], [ufo.t0 + 1.85, hy - 40 * S, E.io2], [ufo.t0 + 2.25, hy, E.io2]]) + 8 * S * Math.sin(t * 5);
        hp = uy + 150 * us; ufo.sy0 = c0.gy - c0.h * c0.s * .11 - hp - 20 * S;
        const on = tw(t, ufo.t0 + .6, ufo.t0 + .75, E.out2) * (1 - tw(t, ufo.t0 + 1.35, ufo.t0 + 1.45, E.lin)) + tw(t, ufo.t0 + 2.25, ufo.t0 + 2.35, E.lin) * (1 - tw(t, ufo.t0 + 2.8, ufo.t0 + 2.95, E.lin));
        beam(ux - 10 * S, hp, c0.gy, on, 90 * S, 330 * S); }
      for (const c of cast.slice().sort((a, b) => a.gy - b.gy)) drawChar(c);
      if (ufo) { const inside = t > ufo.t0 + 1.35 && t < ufo.t0 + 2.3; saucerAt(ux, uy, us, 4 * Math.sin(t * 3) + (inside ? 14 * Math.sin((t - ufo.t0) * 9) : 0), inside, 0); }
      for (let i = fx.length - 1; i >= 0; i--) { const f = fx[i], u = (t - f.t0) / f.d; if (u > 1) { fx.splice(i, 1); continue; }
        ctx.save(); ctx.strokeStyle = '#fff'; ctx.lineWidth = (7 * (1 - u) + 1) * S; ctx.lineCap = 'round'; ctx.globalAlpha = 1 - u * u;
        for (let j = 0; j < f.n; j++) { const an = j * TAU / f.n + .3, r0 = f.r * (.35 + .65 * E.out3(u)), r1 = f.r * (.6 + .9 * E.out3(u)); ctx.beginPath(); ctx.moveTo(f.x + Math.cos(an) * r0, f.y + Math.sin(an) * r0); ctx.lineTo(f.x + Math.cos(an) * r1, f.y + Math.sin(an) * r1); ctx.stroke(); } ctx.restore(); }
      if (running) raf = requestAnimationFrame(frame);
    }

    const ACTS = { blau: ['spin', 1.15], lila: ['cap', 1.5], rosa: ['boom', 3.0], taronja: ['swing', 1.3], verd: ['ufo', 3.45] };
    function local(e) { const b = canvas.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * W, (e.clientY - b.top) / b.height * H]; }
    function hit(x, y) { let best = null; for (const c of cast) { const hw = c.w * c.s * .6 + (c.n === 'rosa' ? 20 * c.s : 0); if (x > c.x - hw && x < c.x + hw + (c.n === 'rosa' ? 130 * c.s : 0) && y > c.gy - c.h * c.s - 30 * c.s && y < c.gy + 16 * c.s && (!best || c.gy > best.gy)) best = c; } return best; }
    function tap(x, y) {
      last = t; const c = hit(x, y);
      if (c && api.onpick) api.onpick(c.n);
      if (c) { if (c.act || t < born + 2.2) return; const [k, d] = ACTS[c.n]; c.act = { k, t0: t, d }; if (k === 'boom') dance = { t0: t, d }; return; }
      const Rm = W * 2.1, onMoon = Math.hypot(x - W / 2, y - (top + Rm)) < Rm - 30 * S;
      if (onMoon) { marks.push({ x, y, t0: t }); if (marks.length > 7) marks.shift(); for (const o of cast) if (!o.act && t > born + 2.2) o.act = { k: 'cheer', t0: t + .3 + Math.abs(o.x - x) / W * .5, d: 1.5 }; }
      else shoot.push({ x, y, dx: (x < W / 2 ? 1 : -1) * 600 * S, dy: 330 * S, t0: t });
    }
    canvas.addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; const [x, y] = local(e); ptr.on = true; ptr.x = x; ptr.y = y; canvas.style.cursor = hit(x, y) ? 'pointer' : 'crosshair'; });
    canvas.addEventListener('pointerleave', () => { ptr.on = false; });
    canvas.addEventListener('click', (e) => { const [x, y] = local(e); tap(x, y); });
    G.addEventListener('resize', () => { layout(); if (!running) frame(performance.now()); });
    layout();
    const api = {
      start() { if (running) return; running = true; raf = requestAnimationFrame(frame); },
      stop() { running = false; cancelAnimationFrame(raf); },
      still() { t00 = performance.now() - 4000; born = 0; frame(performance.now()); },   // one settled frame, for reduced motion
      poke(n) { const c = cast.find((o) => o.n === n); if (!c || c.act || t < born + 2.2) return; const [k, d] = ACTS[n]; last = t; c.act = { k, t0: t, d }; if (k === 'boom') dance = { t0: t, d }; },
      onpick: null,
      tap, cast, get t() { return t; }
    };
    return api;
  };
})(window);
