/* Banessa Millet — Hysteria in Boothill
   1. The portal: the key visual sits behind a dark sheet with one hole, exactly over the light.
      Scroll opens the hole until Boothill fills the frame, then the logo lands.
   2. Anatomy of the teaser: light → kid → banner → date.
   3. While the page moves, the big type slips out of register (red/cyan), and settles when you stop. */
(function () {
  const { RM } = Site;
  const clamp = gsap.utils.clamp(0, 1);

  /* where the light sits in each master (fractions of the image) and how wide it is */
  const PORTAL = {
    h: { w: 8853, h: 6030, x: 0.497, y: 0.625, d: 0.148 },
    v: { w: 5318, h: 7522, x: 0.482, y: 0.628, d: 0.23 },
  };

  const boot = () => {
    const pin = document.querySelector('.h-pin');
    if (!pin) return;
    const hero = pin.parentElement;
    const kv = pin.querySelector('.h-kv');
    const dark = pin.querySelector('.h-dark');
    const logo = pin.querySelector('.h-logo');
    const out = pin.querySelectorAll('.c-title, .c-sub, .c-scroll');
    const top = pin.querySelector('.c-hero-top');
    const S = { p: 0, i: RM ? 1 : 0, a: RM ? 1 : 0 };   // scroll progress, intro factor, intro alpha
    let G = null;

    const layout = () => {
      const vw = pin.clientWidth, vh = pin.clientHeight;
      if (!vw || !vh) return;
      const k = /kv-v/.test(kv.currentSrc || kv.src) ? PORTAL.v : PORTAL.h;
      const s = Math.max(vw / k.w, vh / k.h);
      const x = vw * k.x, y = vh * k.y;
      G = { x, y, r: (k.d * k.w * s) / 2, max: Math.hypot(Math.max(x, vw - x), Math.max(y, vh - y)) };
      kv.style.objectPosition = (k.x * 100).toFixed(2) + '% ' + (k.y * 100).toFixed(2) + '%';
      kv.style.transformOrigin = x.toFixed(1) + 'px ' + y.toFixed(1) + 'px';
      pin.style.setProperty('--x', x.toFixed(1) + 'px');
      pin.style.setProperty('--y', y.toFixed(1) + 'px');
      paint();
    };

    const paint = () => {
      if (!G) return;
      const open = clamp(S.p / 0.74);                    // the hole
      const z = 1.16 - 0.16 * (1 - Math.pow(1 - open, 3)); // slow pull-back as it opens
      const r0 = G.r * 1.24 * z * S.i;
      const r = r0 + (G.max * 1.35 - r0) * Math.pow(open, 2.3);
      pin.style.setProperty('--r', r.toFixed(1) + 'px');
      pin.style.setProperty('--split', (2 + open * 22).toFixed(1) + 'px');
      pin.style.setProperty('--ro', (Math.sin(Math.PI * open) * 0.85).toFixed(3));
      kv.style.transform = 'scale(' + z.toFixed(4) + ')';
      dark.style.opacity = open >= 1 ? 0 : 1;
      const o = clamp(1 - open * 3.2) * S.a;
      out.forEach((el) => { el.style.opacity = o; el.style.transform = 'translate3d(0,' + (open * -9).toFixed(2) + 'vh,0)'; });
      logo.style.opacity = clamp((S.p - 0.7) / 0.18).toFixed(3);
      top.style.opacity = (S.a * clamp(1 - (S.p - 0.56) / 0.1)).toFixed(3);   // the labels step aside for the logo
    };

    kv.addEventListener('load', layout);
    window.addEventListener('resize', layout);
    layout();

    if (!RM) ScrollTrigger.create({
      trigger: hero, start: 'top top', end: 'bottom bottom', scrub: 0.6,
      onUpdate: (st) => { S.p = st.progress; paint(); },
    });

    /* intro: the light switches on */
    if (!RM) {
      const tl = gsap.timeline({ delay: 0.25 });
      tl.to(S, { i: 0.55, duration: 0.09, ease: 'none', onUpdate: paint })
        .to(S, { i: 0.1, duration: 0.07, ease: 'none', onUpdate: paint })
        .to(S, { i: 1, duration: 1.5, ease: 'expo.out', onUpdate: paint }, '+=0.12')
        .from('.h-pin .c-title .line > span', { yPercent: 108, duration: 1.25, ease: 'expo.out' }, 0.45)
        .to(S, { a: 1, duration: 0.9, ease: 'power2.out', onUpdate: paint }, 0.9);
    }

    /* anatomy of the teaser */
    const an = document.querySelector('.hy-anat');
    if (an) {
      const src = an.querySelector('.l-src'), kid = an.querySelector('.l-kid');
      const soon = an.querySelector('.l-soon'), date = an.querySelector('.l-date');
      const steps = [...an.querySelectorAll('.hy-anat-steps li')];
      const frame = an.querySelector('.hy-anat-frame');
      let wasDated = false;
      const seg = (p, a, b) => clamp((p - a) / (b - a));
      const ease = gsap.parseEase('power2.inOut');
      const draw = (p) => {
        kid.style.opacity = seg(p, 0.14, 0.3).toFixed(3);
        const zoom = ease(seg(p, 0.36, 0.6));
        src.style.transform = 'scale(' + (1 + 0.763 * zoom).toFixed(4) + ')';
        soon.style.opacity = seg(p, 0.5, 0.62).toFixed(3);
        const dated = p > 0.8;                             // a cut, not a dissolve: the banner glitches into its date
        date.style.opacity = dated ? 1 : 0;
        if (dated !== wasDated) { wasDated = dated; if (!RM) { frame.classList.remove('cut'); void frame.offsetWidth; frame.classList.add('cut'); } }
        const n = p < 0.14 ? 0 : p < 0.46 ? 1 : p < 0.8 ? 2 : 3;
        steps.forEach((li, i) => li.classList.toggle('on', i === n));
      };
      draw(RM ? 1 : 0);
      if (!RM) ScrollTrigger.create({ trigger: an, start: 'top top', end: 'bottom bottom', scrub: 0.5, onUpdate: (st) => draw(st.progress) });
    }

    /* campaign mock-ups: the real artwork placed on a real scene with a four-point perspective map.
       quad = the panel's corners in the photo (fractions, clockwise from top-left). */
    const A = window.R + '../assets/work/hysteria/';
    const SCENES = {
      shelter:   { id: '1635873432087-50eba4c4392d', size: [1400, 1867], x0: 0.04, x1: 0.96, y0: 0.31, ar: 16 / 9, pa: 0.677, fx: 'lit', art: A + 'poster-v.jpg',
                   quad: [[0.3757, 0.3669], [0.6207, 0.3669], [0.6171, 0.6315], [0.3843, 0.6315]] },
      teaser:    { id: '1788462448177-1d8f7f396a77', size: [1400, 1750], x0: 0.36, x1: 1, y0: 0.19, ar: 4 / 5, pa: 0.677, fx: 'lit', art: A + 'ad-teaser-mupi.jpg',
                   quad: [[0.6671, 0.3377], [0.8807, 0.3103], [0.88, 0.7051], [0.6679, 0.6743]] },
      tower:     { id: '1793343088429-bf6d82887dc9', size: [1400, 1980], x0: 0.05, x1: 0.8, y0: 0.16, ar: 4 / 5, pa: 2.3, fx: 'lit', fit: 'contain', art: A + 'logo-neg.jpg',
                   quad: [[0.2729, 0.4626], [0.5671, 0.4045], [0.5664, 0.5308], [0.2536, 0.5712]] },
      billboard: { id: '1699480114704-ac153307d2a0', size: [1400, 1912], x0: 0.1, x1: 0.78, y0: 0.25, ar: 16 / 9, pa: 2.5, fx: 'print', art: A + 'ad-billboard.jpg',
                   quad: [[0.3421, 0.34], [0.7021, 0.3368], [0.7029, 0.4435], [0.3421, 0.4456]] },
    };
    const warp = (w, h, q) => {                         // rect (0,0,w,h) → quad, as a CSS matrix3d
      const s = [[0, 0], [w, 0], [w, h], [0, h]], M = [];
      for (let i = 0; i < 4; i++) {
        const [x, y] = s[i], [X, Y] = q[i];
        M.push([x, y, 1, 0, 0, 0, -x * X, -y * X, X], [0, 0, 0, x, y, 1, -x * Y, -y * Y, Y]);
      }
      for (let c = 0; c < 8; c++) {                     // Gauss-Jordan
        let p = c; for (let r = c + 1; r < 8; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
        [M[c], M[p]] = [M[p], M[c]];
        const d = M[c][c]; for (let k = c; k < 9; k++) M[c][k] /= d;
        for (let r = 0; r < 8; r++) if (r !== c) { const f = M[r][c]; if (f) for (let k = c; k < 9; k++) M[r][k] -= f * M[c][k]; }
      }
      const [a, b, c2, d, e, f, g, hh] = M.map((r) => r[8]);
      return 'matrix3d(' + [a, d, 0, g, b, e, 0, hh, 0, 0, 1, 0, c2, f, 0, 1].join(',') + ')';
    };
    document.querySelectorAll('.mk[data-mk]').forEach((fig) => {
      const c = SCENES[fig.dataset.mk], inn = fig.querySelector('.mk-in');
      if (!c || !inn) return;
      fig.style.aspectRatio = c.ar;
      const photo = new Image();
      photo.className = 'mk-photo'; photo.alt = ''; photo.decoding = 'async';
      photo.src = A + 'scene-' + c.id + '.jpg';
      const BW = 1000, BH = BW / c.pa;
      const mk = (cls) => { const d = document.createElement('div'); d.className = cls; d.style.cssText = 'width:' + BW + 'px;height:' + BH + 'px;background-image:url(' + c.art + ')' + (c.fit ? ';background-size:' + c.fit : ''); return d; };
      const art = mk('mk-art mk-' + c.fx), bloom = mk('mk-bloom');
      inn.append(photo, art, bloom);
      const place = () => {
        const fw = fig.clientWidth; if (!fw) return;
        const k = fw / ((c.x1 - c.x0) * c.size[0]), W = c.size[0] * k, H = c.size[1] * k;
        photo.style.width = W + 'px'; photo.style.height = H + 'px';
        photo.style.transform = 'translate(' + (-c.x0 * W) + 'px,' + (-c.y0 * H) + 'px)';
        art.style.transform = bloom.style.transform = warp(BW, BH, c.quad.map(([x, y]) => [(x - c.x0) * W, (y - c.y0) * H]));
      };
      new ResizeObserver(place).observe(fig); place();
    });

    /* type out of register while scrolling */
    if (!RM && Site.lenis) {
      const root = document.body;
      let v = 0, last = -1;
      gsap.ticker.add(() => {
        const target = Math.min(16, Math.abs(Site.lenis.velocity || 0) * 0.3);
        v += (target - v) * 0.14;
        const out = v < 0.08 ? 0 : Math.round(v * 10) / 10;
        if (out !== last) { last = out; root.style.setProperty('--sv', out + 'px'); }
      });
    }

    ScrollTrigger.refresh();
  };
  document.readyState === 'complete' ? boot() : window.addEventListener('load', boot);
})();

/* The key visual, close up. The camera goes into the poster and stops on the three things it is built from:
   the kid and the light, the house, the well and the church. At each stop the finished detail comes into focus. */
(function () {
  const { RM } = Site;
  const box = document.querySelector('.hy-zoom'); if (!box || RM || !window.ScrollTrigger) return;
  if (window.innerWidth < 760) return;                            // on a phone the landscape poster would sit small in a dark screen for five screens: show it and its details stacked
  const pin = box.querySelector('.hy-pin'), cv = box.querySelector('.hy-cv');
  const det = [...box.querySelectorAll('.hy-crops figure')];
  if (!pin || !cv || det.length !== 3) return;
  box.classList.add('is-seq');
  box.querySelectorAll('img').forEach((i) => { i.loading = 'eager'; });
  const KW = 2880, KH = 1620;
  const R = [[1194, 836, 494, 565], [488, 374, 659, 748], [1784, 620, 588, 642]];   // the details, in the poster's pixels
  /* the route: the whole poster, each detail, the whole poster again. Each leg: [from, to, start, end] */
  const LEG = [[-1, 0, 0.08, 0.24], [0, 1, 0.34, 0.5], [1, 2, 0.6, 0.76], [2, -1, 0.86, 0.98]];
  const c01 = gsap.utils.clamp(0, 1), io = gsap.parseEase('power2.inOut'), lerp = (a, b, t) => a + (b - a) * t;
  const render = (p) => {
    const W = pin.clientWidth, H = pin.clientHeight, m = W < 760 ? 12 : 24;
    const sw = Math.min(W - 2 * m, (H - 2 * m) * KW / KH), sh = sw * KH / KW, k = sw / KW;
    cv.style.width = sw.toFixed(1) + 'px'; cv.style.height = sh.toFixed(1) + 'px';
    const view = (i) => {
      if (i < 0) return [KW / 2, KH / 2, 1];
      const r = R[i];
      return [r[0] + r[2] / 2, r[1] + r[3] / 2, Math.min(W * 0.92 / (r[2] * k), H * 0.86 / (r[3] * k))];
    };
    let at = view(-1);
    for (const [a, b, s, e] of LEG) {
      if (p < s) break;
      const t = io(c01((p - s) / (e - s))), A = view(a), B = view(b);
      const dip = a >= 0 && b >= 0 ? 0.45 * Math.sin(Math.PI * t) : 0;     // between two details, pull back a little
      at = [lerp(A[0], B[0], t), lerp(A[1], B[1], t), Math.exp(lerp(Math.log(A[2]), Math.log(B[2]), t) - dip)];
    }
    const [cx, cy, z] = at;
    cv.style.transform = 'translate3d(' + (W / 2 - cx * k * z).toFixed(1) + 'px,' + (H / 2 - cy * k * z).toFixed(1) + 'px,0) scale(' + z.toFixed(4) + ')';
    det.forEach((f, i) => {
      const inn = LEG[i], out = LEG[i + 1];
      const o = c01((p - (inn[2] + (inn[3] - inn[2]) * 0.6)) / ((inn[3] - inn[2]) * 0.4)) * (1 - c01((p - out[2]) / ((out[3] - out[2]) * 0.3)));
      f.style.opacity = o.toFixed(3);
    });
  };
  box._seq = render;
  render(0);
  ScrollTrigger.create({ trigger: box, start: 'top top', end: 'bottom bottom', onUpdate: (st) => render(st.progress), onRefresh: (st) => render(st.progress) });
  ScrollTrigger.refresh();
})();
