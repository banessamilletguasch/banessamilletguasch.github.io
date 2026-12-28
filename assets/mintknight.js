/* Banessa Millet — Mintknight
   The visor: a wall of bars covers the knight as the page opens, then lifts by itself, one bar after another,
   and halfway up they are the brand's symbol: bars of different heights. The name turns purple as the knight appears. */
(function () {
  const { RM } = Site;
  const clamp = gsap.utils.clamp(0, 1);
  const hero = document.querySelector('.mt-hero'); if (!hero) return;
  const bars = [...hero.querySelectorAll('.mt-visor i')].filter((b) => b.offsetParent !== null);
  const knight = hero.querySelector('.mt-knight');
  const low = hero.querySelectorAll('.c-title, .c-sub, .c-scroll');
  const high = hero.querySelectorAll('.c-hero-top');
  const nav = document.querySelector('.nav');
  const PU = '#5a31f2', tint = gsap.utils.interpolate('#ffffff', PU);
  const ease = gsap.parseEase('power2.inOut');
  const n = bars.length, lead = 0.42;                    // how much later the last bar starts
  const paint = (open) => {
    bars.forEach((b, i) => {
      const d = (i / Math.max(1, n - 1)) * lead;
      b.style.transform = 'translate3d(0,' + (-ease(clamp((open - d) / (1 - lead))) * 100).toFixed(2) + '%,0)';
    });
    knight.style.transform = 'scale(' + (1.12 - 0.12 * open).toFixed(4) + ')';
    /* the bottom clears first, so the name changes colour before the labels at the top */
    const lo = tint(clamp((open - 0.2) / 0.3)), hi = tint(clamp((open - 0.62) / 0.3));
    low.forEach((el) => { el.style.color = lo; });
    high.forEach((el) => { el.style.color = hi; });
    if (nav && hero.getBoundingClientRect().bottom > 34) nav.style.color = hi;
  };
  const done = () => { hero.dataset.nav = PU; };
  if (RM) { paint(1); done(); return; }
  paint(0);
  gsap.from('.mt-hero .c-title .line > span', { yPercent: 108, duration: 1.25, ease: 'expo.out', delay: 0.3 });
  const lift = () => { const s = { v: 0 }; gsap.to(s, { v: 1, duration: 1.9, delay: 0.9, ease: 'none', onUpdate: () => paint(s.v), onComplete: done }); };
  knight.complete ? lift() : knight.addEventListener('load', lift, { once: true });
})();

/* The visor becomes the mark.
   Scrolling pushes the camera into the helmet. The render falls away and its four slits are left floating:
   two fold back into nothing, the other two straighten into the symbol's bars and turn pink,
   and the name writes itself beside them. The logo, taken out of the knight. */
(function () {
  const { RM } = Site;
  const hero = document.querySelector('.mt-hero'); if (!hero || RM || !window.ScrollTrigger) return;
  const pin = hero.querySelector('.mt-pin'), cam = hero.querySelector('.mt-cam'), img = cam && cam.querySelector('img');
  const slits = [...hero.querySelectorAll('.mt-slits i')], mark = hero.querySelector('.mt-mark');
  if (!img || !mark || slits.length !== 4) return;
  const words = hero.querySelectorAll('.c-title, .c-sub, .c-scroll');
  const IW = 2489, IH = 1805;                                    // the render, in pixels
  const SL = [[1163, 898, 15, 51], [1210, 884, 23, 64], [1240, 897, 22, 52], [1276, 915, 23, 34]];   // its slits: x, y, w, h
  const A = [1198, 916];                                         // the middle of the first two slits
  const VB = [364.31, 197.09];                                   // the wordmark's own units
  const BAR = [[38.98, 107.46, 18.26, 41.56], [67, 89.2, 18.26, 59.82]];
  const PU = [65, 39, 157], PK = [237, 133, 202];
  const c01 = gsap.utils.clamp(0, 1), io = gsap.parseEase('power2.inOut'), out = gsap.parseEase('power3.out');
  const seg = (p, a, b) => c01((p - a) / (b - a)), lerp = (a, b, t) => a + (b - a) * t;
  const rgb = (t) => 'rgb(' + PU.map((v, i) => Math.round(lerp(v, PK[i], t))).join(',') + ')';
  const put = (el, x, y, w, h) => { el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)'; el.style.width = w.toFixed(1) + 'px'; el.style.height = h.toFixed(1) + 'px'; };
  hero.classList.add('is-seq');
  const render = (p) => {
    const W = pin.clientWidth, H = pin.clientHeight;
    const ew = img.offsetWidth, eh = img.offsetHeight;
    const s0 = Math.max(ew / IW, eh / IH), ox = (ew - IW * s0) / 2, oy = eh - IH * s0;   // object-fit: cover, held at the bottom
    let sa = 1, tx = 0, ty = 0;                                   // plus whatever the opening is still doing to the render
    const mt = getComputedStyle(img).transform;
    if (mt && mt !== 'none') { const v = mt.match(/-?[\d.]+(e-?\d+)?/g).map(Number); sa = v[0]; tx = v[4]; ty = v[5]; }
    const s = s0 * sa;
    const map = (x, y) => [ew / 2 + sa * (ox + x * s0 - ew / 2) + tx, eh / 2 + sa * (oy + y * s0 - eh / 2) + ty];
    /* where the mark lands */
    const LW = Math.min(W * (W < 760 ? 0.84 : 0.54), 760, H * 0.8 * VB[0] / VB[1]), k = LW / VB[0];
    const LX = (W - LW) / 2, LY = (H - VB[1] * k) / 2;
    const bars = BAR.map((b) => [LX + b[0] * k, LY + b[1] * k, b[2] * k, b[3] * k]);
    const B = [(bars[0][0] + bars[1][0] + bars[1][2]) / 2, bars[1][1] + bars[1][3] / 2];
    /* the camera: into the visor, until the tall slit is as tall as the mark's tall bar */
    const e = io(seg(p, 0.03, 0.46)), Z = lerp(1, bars[1][3] / (SL[1][3] * s), e);
    const a = map(A[0], A[1]), T = [lerp(a[0], B[0], e), lerp(a[1], B[1], e)];
    cam.style.transformOrigin = a[0].toFixed(1) + 'px ' + a[1].toFixed(1) + 'px';
    cam.style.transform = 'translate3d(' + (T[0] - a[0]).toFixed(1) + 'px,' + (T[1] - a[1]).toFixed(1) + 'px,0) scale(' + Z.toFixed(4) + ')';
    cam.style.opacity = (1 - seg(p, 0.3, 0.46)).toFixed(3);
    const wo = 1 - seg(p, 0.03, 0.14);
    words.forEach((el) => { el.style.opacity = wo.toFixed(3); el.style.transform = 'translate3d(0,' + ((1 - wo) * -24).toFixed(1) + 'px,0)'; });
    /* the slits: on the render first, then on their own */
    const so = seg(p, 0.22, 0.3), m = io(seg(p, 0.5, 0.78)), r = io(seg(p, 0.48, 0.62));
    SL.forEach((q, i) => {
      const o = map(q[0], q[1]);
      let x = T[0] + Z * (o[0] - a[0]), y = T[1] + Z * (o[1] - a[1]), w = q[2] * s * Z, h = q[3] * s * Z;
      const el = slits[i];
      if (i < 2) {
        const b = bars[i];
        x = lerp(x, b[0], m); y = lerp(y, b[1], m); w = lerp(w, b[2], m); h = lerp(h, b[3], m);
        el.style.background = rgb(m); el.style.opacity = so.toFixed(3);
      } else {
        const h2 = lerp(h, w, r); y += h - h2; h = h2;
        el.style.background = rgb(0); el.style.opacity = (so * (1 - seg(p, 0.6, 0.68))).toFixed(3);
      }
      put(el, x, y, w, h);
    });
    /* the name, written out from the bars */
    const n = out(seg(p, 0.74, 0.94));
    mark.style.transform = 'translate3d(' + LX.toFixed(1) + 'px,' + LY.toFixed(1) + 'px,0)';
    mark.style.width = LW.toFixed(1) + 'px';
    mark.style.opacity = seg(p, 0.74, 0.77).toFixed(3);
    mark.style.clipPath = 'inset(0 ' + ((1 - n) * 76).toFixed(2) + '% 0 0)';
  };
  hero._seq = render;
  render(0);
  ScrollTrigger.create({ trigger: hero, start: 'top top', end: 'bottom bottom', onUpdate: (st) => render(st.progress), onRefresh: (st) => render(st.progress) });
  ScrollTrigger.refresh();
})();

/* The knight at work.
   Her vector, split into the parts it was already drawn in (horse, tail, ear, eye, rider, plume, helmet, slits, reins)
   and moved as rigid pieces: nothing is redrawn. Four product states play in a loop: idle, loading, success, error.
   The slits only ever change length, so the visor can be a loader and a pair of sleepy eyes. */
(function () {
  const stage = document.querySelector('.mk-stage'); if (!stage || !window.gsap) return;
  const svg = stage.querySelector('.mk-svg');
  const q = (s) => svg.querySelector(s);
  const mobile = window.matchMedia('(max-width:760px)');
  const fit = () => svg.setAttribute('viewBox', mobile.matches ? '110 50 900 750' : '0 50 1400 750');
  fit(); mobile.addEventListener('change', fit);

  const NS = 'http://www.w3.org/2000/svg';
  const hop = q('#mk-hop'), rock = q('#mk-rock'), brake = q('#mk-brake'), rear = q('#mk-rear');
  const riders = [...svg.querySelectorAll('.mk-rider')], head = q('#mk-head'), plume = q('#mk-plume');
  const tail = q('#mk-tail'), ear = q('#mk-ear'), eye = q('#mk-eye'), pupil = q('#mk-pupil');
  const reins = q('#mk-reins'), hand = q('#mk-hand'), shW = q('#mk-shadow-w'), sh = q('#mk-shadow');
  const barsG = q('#mk-bars'), confG = q('#mk-conf');

  /* the landscape is the symbol: bars */
  const TOPS = [560, 430, 610, 330, 500, 650, 390, 580, 270, 470, 620, 360, 540, 440];
  const PITCH = 116, P = TOPS.length * PITCH;
  for (let i = 0; i < TOPS.length * 2; i++) {
    const r = document.createElementNS(NS, 'rect');
    r.setAttribute('x', i * PITCH + 20); r.setAttribute('y', TOPS[i % TOPS.length]); r.setAttribute('width', 70); r.setAttribute('height', 700); r.setAttribute('rx', 35);
    r.setAttribute('fill', '#efeefb'); barsG.appendChild(r);
  }
  const W = { v: 0, off: 0 };                                   // how fast the world goes by

  if (Site.RM) { barsG.setAttribute('transform', 'translate(-60 0)'); return; }

  gsap.set([hop, rock], { svgOrigin: '290 613' });
  gsap.set(brake, { svgOrigin: '185 613' });                   // front hooves
  gsap.set(rear, { svgOrigin: '396 613' });                    // hind hooves
  gsap.set(riders, { svgOrigin: '300 380' });
  gsap.set(head, { svgOrigin: '300 348' });
  gsap.set(plume, { svgOrigin: '293 196' });
  gsap.set(tail, { svgOrigin: '392 438' });
  gsap.set(ear, { svgOrigin: '160 290' });
  gsap.set(eye, { svgOrigin: '195.07 351.59' });
  gsap.set(sh, { svgOrigin: '289.12 609.67' });

  /* slits: 1 is the length she drew, 0 is a dot. Caps are hers, only the straight part changes. */
  const R = 288.34, f = (n) => +n.toFixed(2);
  const SL = [
    { k: 'a', id: 's1', x: 220.63, r: 269.66, b: (d) => `M230.41,${f(263.24 + d)}a6.91,6.91,0,0,0-5.46,0l.09,0a7,7,0,0,1,4.22,6.42v${f(18.68 - d)}a7,7,0,0,1-4.32,6.46,7.09,7.09,0,0,0,2.69.54,7,7,0,0,0,7-7V${f(269.66 + d)}A7,7,0,0,0,230.41,${f(263.24 + d)}Z` },
    { k: 'b', id: 's2', x: 259.61, r: 258.46, b: (d) => `M269.39,${f(252 + d)}a6.92,6.92,0,0,0-6,.24,7,7,0,0,1,3.76,6.18v${f(29.88 - d)}a7,7,0,0,1-3.75,6.16,6.86,6.86,0,0,0,3.25.84,7,7,0,0,0,7-7V${f(258.46 + d)}A7,7,0,0,0,269.39,${f(252 + d)}Z` },
    { k: 'c', id: 's3', x: 285.47, r: 269.66, b: (d) => `M295.26,${f(263.24 + d)}a7,7,0,0,0-6.05.24,7,7,0,0,1,3.76,6.18v${f(18.68 - d)}a7,7,0,0,1-3.75,6.16,6.89,6.89,0,0,0,3.25.84,7,7,0,0,0,7-7V${f(269.66 + d)}A7,7,0,0,0,295.26,${f(263.24 + d)}Z` },
    { k: 'd', id: 's4', x: 311.34, r: 280.86, b: (d) => `M321.12,${f(274.44 + d)}a6.93,6.93,0,0,0-5.88.15,7,7,0,0,1,3.93,6.27v${f(7.48 - d)}a7,7,0,0,1-3.91,6.25,6.94,6.94,0,0,0,10.08-6.25V${f(280.86 + d)}A7,7,0,0,0,321.12,${f(274.44 + d)}Z` },
  ];
  SL.forEach((s) => { s.el = q('#mk-' + s.id); s.sh = q('#mk-' + s.id + 'b'); s.last = 1; });
  const TOP = [1.45, 1.2, 1.45, 2.3];                           // as tall as the visor lets each one go
  const H = { a: 1, b: 1, c: 1, d: 1 };
  const drawSlits = () => SL.forEach((s) => {
    const h = H[s.k]; if (Math.abs(h - s.last) < 0.004) return; s.last = h;
    const T = R - h * (R - s.r);
    s.el.setAttribute('d', `M${s.x},${f(T)}v${f(R - T)}a7,7,0,0,0,7,7h0a7,7,0,0,0,7-7V${f(T)}a7,7,0,0,0-4.22-6.42h0A7,7,0,0,0,${s.x},${f(T)}Z`);
    s.sh.setAttribute('d', s.b(T - s.r));
  });

  /* reins: he never lets go. The curve she drew, turned and stretched from the horse's jaw to wherever his hand is. */
  const REST = reins.getAttribute('d'), E = [108.26, 428.75], H0 = [276.16, 381];
  const RP = [[223.5, 421.1], [175.81, 442], [128.12, 462.9]];
  let reinsRest = true;
  const drawReins = () => {
    const a = reins.getScreenCTM(), b = hand.getScreenCTM(); if (!a || !b) return;
    const m = a.inverse().multiply(b), hx = m.e, hy = m.f;
    if (Math.abs(hx - H0[0]) + Math.abs(hy - H0[1]) < 0.06) { if (!reinsRest) { reins.setAttribute('d', REST); reinsRest = true; } return; }
    reinsRest = false;
    const ux = H0[0] - E[0], uy = H0[1] - E[1], vx = hx - E[0], vy = hy - E[1], den = ux * ux + uy * uy;
    const re = (vx * ux + vy * uy) / den, im = (vy * ux - vx * uy) / den;               // v / u as a complex number
    const p = RP.map(([x, y]) => { const dx = x - E[0], dy = y - E[1]; return f(E[0] + dx * re - dy * im) + ',' + f(E[1] + dx * im + dy * re); });
    reins.setAttribute('d', `M${f(hx)},${f(hy)}C${f(hx)},${f(hy)},${p[0]},${p[1]}C${p[2]},${E[0]},${E[1]},${E[0]},${E[1]}L70.84,375.4`);
  };

  let live = false;
  gsap.ticker.add((time, dt) => {
    if (!live) return;
    if (W.v) { W.off = (W.off + W.v * dt / 1000) % P; }
    barsG.setAttribute('transform', 'translate(' + f(W.off - P - 60) + ' 0)');
    drawSlits(); drawReins();
  });

  /* small verbs */
  const blink = (t, at) => t.to(eye, { scaleY: 0.08, duration: 0.07, ease: 'power1.in' }, at).to(eye, { scaleY: 1, duration: 0.13, ease: 'power2.out' }, at + 0.07);
  const slits = (t, at, v, d, ease) => t.to(H, { a: v[0], b: v[1], c: v[2], d: v[3], duration: d, ease: ease || 'power2.out' }, at);
  const loader = (t, at, plays) => SL.forEach((s, i) => {            // the visor as a loader: a wave, left to right
    t.to(H, { [s.k]: 0.12, duration: 0.14, ease: 'power2.out' }, at);
    t.to(H, { [s.k]: TOP[i], duration: 0.21, ease: 'sine.inOut', yoyo: true, repeat: plays - 1 }, at + 0.14 + i * 0.085);
  });
  const gallop = (t, at, plays, d) => {
    t.fromTo(rock, { rotation: 5 }, { rotation: -6, duration: d, ease: 'sine.inOut', yoyo: true, repeat: plays - 1, immediateRender: false }, at);
    t.to(hop, { y: -22, duration: d / 2, ease: 'sine.out', yoyo: true, repeat: plays * 2 - 1 }, at);
    t.to(sh, { scaleX: 0.9, duration: d / 2, ease: 'sine.out', yoyo: true, repeat: plays * 2 - 1 }, at);
    t.to(riders, { y: -7, rotation: 2.5, duration: d / 2, ease: 'sine.inOut', yoyo: true, repeat: plays * 2 - 1 }, at + 0.05);
    t.to(plume, { rotation: 22, duration: 0.3, ease: 'power2.out' }, at).to(plume, { rotation: 12, duration: d / 2, ease: 'sine.inOut', yoyo: true, repeat: plays * 2 - 3 }, at + 0.3);
    t.to(tail, { rotation: -32, duration: 0.3, ease: 'power2.out' }, at).to(tail, { rotation: -18, duration: d / 2, ease: 'sine.inOut', yoyo: true, repeat: plays * 2 - 3 }, at + 0.3);
    t.to(head, { rotation: -5, duration: 0.3, ease: 'power2.out' }, at);
  };
  const COLS = ['#ed85ca', '#d3e73f', '#8280df'];
  const burst = () => {
    const t = gsap.timeline(); confG.textContent = '';
    for (let i = 0; i < 20; i++) {
      const r = document.createElementNS(NS, 'rect');
      r.setAttribute('width', 13); r.setAttribute('height', 13 + (i % 3) * 13); r.setAttribute('rx', 6.5); r.setAttribute('fill', COLS[i % 3]); confG.appendChild(r);
      const a = (-158 + (i / 19) * 136 + gsap.utils.random(-9, 9)) * Math.PI / 180, dist = gsap.utils.random(230, 430);
      const x = 290 + Math.cos(a) * dist, y = 330 + Math.sin(a) * dist, up = gsap.utils.random(0.42, 0.6);
      gsap.set(r, { x: 290, y: 330, rotation: gsap.utils.random(-60, 60), transformOrigin: '50% 50%', opacity: 1 });
      t.to(r, { x: x, rotation: '+=' + gsap.utils.random(-260, 260), duration: 1.5, ease: 'power2.out' }, 0);
      t.to(r, { y: y, duration: up, ease: 'power2.out' }, 0).to(r, { y: y + gsap.utils.random(240, 380), duration: 1.5 - up, ease: 'power1.in' }, up);
      t.to(r, { opacity: 0, duration: 0.3 }, 1.2);
    }
    return t;
  };

  const ST = {};

  /* idle: he nods off, and the horse wakes him */
  ST.idle = () => {
    const t = gsap.timeline();
    t.to(hop, { scaleY: 1.014, duration: 1.5, ease: 'sine.inOut', yoyo: true, repeat: 3 }, 0);
    t.to(tail, { rotation: 7, duration: 1, ease: 'sine.inOut', yoyo: true, repeat: 3 }, 0);
    blink(t, 0.5);
    t.to(head, { rotation: -14, duration: 2.3, ease: 'power1.in' }, 0.7);
    t.to(plume, { rotation: -20, duration: 2.5, ease: 'power1.in' }, 0.75);
    slits(t, 0.9, [0.14, 0.1, 0.14, 0.25], 2, 'power1.inOut');
    t.to(head, { rotation: -18, duration: 0.35, ease: 'sine.inOut', yoyo: true, repeat: 1 }, 3.1);
    t.to(pupil, { x: 6, y: -5, duration: 0.25, ease: 'power2.out' }, 3.5);
    t.to(ear, { rotation: 16, duration: 0.09, ease: 'power1.out', yoyo: true, repeat: 3 }, 3.62);
    t.to(tail, { rotation: -28, duration: 0.16, ease: 'power2.out' }, 4).to(tail, { rotation: 0, duration: 0.8, ease: 'elastic.out(1,0.4)' }, 4.16);
    t.to(hop, { y: -18, duration: 0.13, ease: 'power2.out' }, 4).to(hop, { y: 0, duration: 0.14, ease: 'power2.in' }, 4.13);
    t.to(rock, { rotation: -4, duration: 0.13, ease: 'power2.out' }, 4).to(rock, { rotation: 0, duration: 0.6, ease: 'elastic.out(1,0.45)' }, 4.13);
    t.to(head, { rotation: 8, duration: 0.16, ease: 'power3.out' }, 4.08).to(head, { rotation: 0, duration: 0.8, ease: 'elastic.out(1,0.35)' }, 4.24);
    t.to(plume, { rotation: 18, duration: 0.2, ease: 'power3.out' }, 4.1).to(plume, { rotation: 0, duration: 1.2, ease: 'elastic.out(1,0.3)' }, 4.3);
    slits(t, 4.08, TOP, 0.12, 'power3.out'); slits(t, 4.6, [1, 1, 1, 1], 0.5, 'power2.inOut');
    t.to(head, { rotation: -5, duration: 0.3, ease: 'power2.inOut' }, 5.2).to(head, { rotation: 4, duration: 0.4, ease: 'power2.inOut' }, 5.65).to(head, { rotation: 0, duration: 0.35, ease: 'power2.inOut' }, 6.2);
    t.to(pupil, { x: 0, y: 0, duration: 0.3 }, 5.2); blink(t, 5.6);
    t.to({}, { duration: 0.5 }, 6.55);
    return t;
  };

  /* loading: a rocking-horse gallop through the bars, the visor counting */
  ST.loading = () => {
    const t = gsap.timeline();
    t.to(rock, { rotation: 5, duration: 0.2, ease: 'power2.out' }, 0);
    t.to(W, { v: 640, duration: 0.7, ease: 'power2.in' }, 0.1);
    gallop(t, 0.2, 12, 0.27);
    loader(t, 0.2, 14);
    return t;
  };

  /* success: up on the hind legs */
  ST.success = () => {
    const t = gsap.timeline();
    t.to(hop, { scaleY: 0.9, scaleX: 1.05, duration: 0.16, ease: 'power2.out' }, 0);
    t.to(hop, { scaleY: 1, scaleX: 1, duration: 0.5, ease: 'elastic.out(1,0.5)' }, 0.16);
    t.to(rear, { rotation: 25, duration: 0.55, ease: 'back.out(2.2)' }, 0.16);
    t.to(sh, { scaleX: 0.72, duration: 0.4, ease: 'power2.out' }, 0.16);
    t.to(riders, { rotation: -7, duration: 0.4, ease: 'power2.out' }, 0.2);
    t.to(head, { rotation: -6, duration: 0.3, ease: 'power2.out' }, 0.22);
    t.to(plume, { rotation: 20, duration: 0.2, ease: 'power2.out' }, 0.18).to(plume, { rotation: -10, duration: 0.16, ease: 'sine.inOut', yoyo: true, repeat: 5 }, 0.38).to(plume, { rotation: 0, duration: 0.6, ease: 'elastic.out(1,0.3)' }, 1.36);
    t.to(tail, { rotation: -22, duration: 0.11, ease: 'sine.inOut', yoyo: true, repeat: 9 }, 0.3);
    t.to(eye, { scaleY: 0.12, duration: 0.1 }, 0.42).to(eye, { scaleY: 1, duration: 0.14 }, 1.3);
    SL.forEach((s, i) => { t.to(H, { [s.k]: TOP[i], duration: 0.14, ease: 'power3.out', yoyo: true, repeat: 3 }, 0.3 + i * 0.07); });
    t.add(burst(), 0.34);
    t.to(rear, { rotation: 0, duration: 0.26, ease: 'power2.in' }, 1.5);
    t.to(riders, { rotation: 0, duration: 0.26 }, 1.5); t.to(head, { rotation: 0, duration: 0.5, ease: 'elastic.out(1,0.4)' }, 1.76);
    t.to(sh, { scaleX: 1, duration: 0.26, ease: 'power2.in' }, 1.5);
    t.to(hop, { scaleY: 0.92, scaleX: 1.04, duration: 0.08 }, 1.76).to(hop, { scaleY: 1, scaleX: 1, duration: 0.6, ease: 'elastic.out(1,0.4)' }, 1.84);
    t.to(plume, { rotation: -16, duration: 0.1 }, 1.76).to(plume, { rotation: 0, duration: 0.9, ease: 'elastic.out(1,0.3)' }, 1.86);
    [2.3, 2.72].forEach((at) => {                                   // two small hops, because it worked
      t.to(hop, { y: -42, duration: 0.2, ease: 'power2.out' }, at).to(hop, { y: 0, duration: 0.18, ease: 'power2.in' }, at + 0.2);
      t.to(sh, { scaleX: 0.84, duration: 0.2, ease: 'power2.out' }, at).to(sh, { scaleX: 1, duration: 0.18, ease: 'power2.in' }, at + 0.2);
      t.to(plume, { rotation: 14, duration: 0.2 }, at).to(plume, { rotation: 0, duration: 0.5, ease: 'elastic.out(1,0.35)' }, at + 0.38);
      t.to(hop, { scaleY: 0.95, duration: 0.06 }, at + 0.38).to(hop, { scaleY: 1, duration: 0.3, ease: 'elastic.out(1,0.5)' }, at + 0.44);
    });
    slits(t, 2.3, [1, 1, 1, 1], 0.3);
    t.to({}, { duration: 0.5 }, 3.4);
    return t;
  };

  /* error: the horse stops. He does not. */
  ST.error = () => {
    const t = gsap.timeline();
    t.to(W, { v: 700, duration: 0.3, ease: 'power2.in' }, 0);
    gallop(t, 0, 4, 0.24); loader(t, 0, 4);
    const B = 0.96;
    t.to(W, { v: 0, duration: 0.22, ease: 'power3.out' }, B);
    t.to(rock, { rotation: 0, duration: 0.1 }, B);
    t.to(brake, { rotation: -17, duration: 0.17, ease: 'power3.out' }, B);
    t.to([hop, shW], { x: -40, duration: 0.42, ease: 'power3.out' }, B);
    t.to(hop, { y: 0, duration: 0.08 }, B);
    slits(t, B, [0, 0, 0, 0], 0.08);
    t.to(tail, { rotation: -48, duration: 0.15, ease: 'power2.out' }, B).to(tail, { rotation: 0, duration: 1.2, ease: 'elastic.out(1,0.35)' }, B + 0.5);
    t.to(eye, { scale: 1.2, duration: 0.1 }, B).to(eye, { scale: 1, duration: 0.3 }, B + 0.9);
    t.to(head, { rotation: 0, duration: 0.15 }, B);
    const L = B + 0.05, air = 0.76, T0 = L + air;
    t.to(riders, { x: -215, duration: air, ease: 'none' }, L);
    t.to(riders, { y: -150, duration: air * 0.42, ease: 'power2.out' }, L).to(riders, { y: 150, duration: air * 0.58, ease: 'power2.in' }, L + air * 0.42);
    t.to(riders, { rotation: -450, duration: air, ease: 'power1.in' }, L);
    t.to(plume, { rotation: 34, duration: 0.2 }, L).to(plume, { rotation: -26, duration: 0.1, ease: 'power2.in' }, T0 - 0.02).to(plume, { rotation: 8, duration: 1, ease: 'elastic.out(1,0.3)' }, T0 + 0.1);
    t.to(brake, { rotation: 0, duration: 0.5, ease: 'bounce.out' }, B + 0.42);
    t.to(riders, { y: 134, duration: 0.1, ease: 'power2.out' }, T0).to(riders, { y: 150, duration: 0.12, ease: 'power2.in' }, T0 + 0.1);
    /* the horse looks down at him */
    t.to(pupil, { x: -7, y: 6, duration: 0.25, ease: 'power2.out' }, T0 + 0.35);
    t.to(ear, { rotation: 16, duration: 0.09, ease: 'power1.out', yoyo: true, repeat: 3 }, T0 + 0.6);
    blink(t, T0 + 0.85); blink(t, T0 + 1.1);
    t.to(H, { b: 0.7, duration: 0.18, ease: 'back.out(2)' }, T0 + 1.0).to(H, { b: 0, duration: 0.12 }, T0 + 1.35);
    slits(t, T0 + 1.6, [0.55, 0.45, 0.55, 0.9], 0.3);
    t.to(head, { rotation: 8, duration: 0.09, ease: 'sine.inOut', yoyo: true, repeat: 5 }, T0 + 1.62);
    /* and back up as if nothing */
    const J = T0 + 2.3;
    t.to(riders, { y: 158, duration: 0.12, ease: 'power2.out' }, J);
    t.to(riders, { x: 0, duration: 0.6, ease: 'power1.inOut' }, J + 0.12);
    t.to(riders, { y: -165, duration: 0.3, ease: 'power2.out' }, J + 0.12).to(riders, { y: 0, duration: 0.3, ease: 'power2.in' }, J + 0.42);
    t.to(riders, { rotation: -360, duration: 0.6, ease: 'power1.out' }, J + 0.12).set(riders, { rotation: 0 }, J + 0.73);
    t.to(plume, { rotation: 30, duration: 0.25 }, J + 0.12).to(plume, { rotation: -18, duration: 0.1 }, J + 0.72).to(plume, { rotation: 0, duration: 1, ease: 'elastic.out(1,0.3)' }, J + 0.82);
    t.to(hop, { scaleY: 0.92, scaleX: 1.04, duration: 0.08 }, J + 0.72).to(hop, { scaleY: 1, scaleX: 1, duration: 0.6, ease: 'elastic.out(1,0.4)' }, J + 0.8);
    slits(t, J + 0.72, TOP, 0.1, 'power3.out'); slits(t, J + 1.0, [1, 1, 1, 1], 0.4, 'power2.inOut');
    t.to(pupil, { x: 0, y: 0, duration: 0.3 }, J + 0.8); blink(t, J + 1.1);
    [J + 1.3, J + 1.62].forEach((at) => {                            // two steps back to the mark
      t.to([hop, shW], { x: '+=20', duration: 0.3, ease: 'sine.inOut' }, at);
      t.to(hop, { y: -12, duration: 0.15, ease: 'power2.out' }, at).to(hop, { y: 0, duration: 0.15, ease: 'power2.in' }, at + 0.15);
    });
    t.to({}, { duration: 0.6 }, J + 1.95);
    return t;
  };

  /* the loop a product goes through: wait, load, done. Wait, load, oops. A chip jumps to that point. */
  const SEQ = ['idle', 'loading', 'success', 'idle', 'loading', 'error'];
  const chips = [...stage.querySelectorAll('.mk-chips button')];
  const parts = [hop, rock, brake, rear, head, plume, tail, ear, eye, pupil, shW, sh].concat(riders);
  let si = 0, tl = null;
  const reset = (d) => {
    const t = gsap.timeline();
    t.to([hop, rock, brake, rear, head, plume, tail, ear, eye, pupil, shW, sh], { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1, duration: d, ease: 'power2.out' }, 0);
    t.to(riders, { x: 0, y: 0, rotation: '0_short', duration: d, ease: 'power2.out' }, 0);
    t.to(H, { a: 1, b: 1, c: 1, d: 1, duration: d }, 0);
    return t;
  };
  const go = (i) => {
    si = i; const name = SEQ[si];
    if (tl) tl.kill(); gsap.killTweensOf(parts); gsap.killTweensOf(H); gsap.killTweensOf(W); gsap.killTweensOf(confG.children);
    if (name !== 'success') confG.textContent = '';
    if (name !== 'loading' && name !== 'error') gsap.to(W, { v: 0, duration: 0.5, ease: 'power2.out' });
    stage.dataset.state = name;
    chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.go === name)));
    tl = gsap.timeline({ onComplete: () => go((si + 1) % SEQ.length) });
    tl.add(reset(0.3)).add(ST[name]());
  };
  chips.forEach((c) => c.addEventListener('click', () => { const n = c.dataset.go; go(n === 'error' ? 5 : SEQ.indexOf(n)); }));

  /* plays only while it is on screen (an observer, so late images moving the page cannot leave it asleep) */
  new IntersectionObserver((en) => {
    live = en[0].isIntersecting;
    if (!tl) { if (live) go(0); } else if (live) tl.resume(); else tl.pause();
  }, { threshold: 0.15 }).observe(stage);
  stage.mk = { go: go, tl: () => tl };
})();
