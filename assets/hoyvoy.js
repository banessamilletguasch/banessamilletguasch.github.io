/* Banessa Millet — Hoy Voy
   The Oracle: the real deck lies on a reading table, seen in perspective. Scrolling places it, deals three cards and turns them one by one.
   Then the deck is yours: tap it, or a card, to draw again. */
(function () {
  const { RM } = Site;
  const root = document.querySelector('.hv-oracle'); if (!root) return;
  const first = root.querySelector('.hv-front img');
  const base = first ? first.src.replace(/[^/]+$/, '') : root.dataset.cards;
  const FACES = { '02': 'El semáforo verde', '03': 'El stop interno', '04': 'La emperatriz del volante', '05': 'El carro cósmico', '07': 'Las ruedas del destino', '08': 'El examen final', '09': 'La rotonda sagrada', '10': 'La L', '12': 'El intermitente interno', '13': 'La reina del embrague', '14': 'El GPS cósmico', '15': 'La sombra del miedo', '16': 'Las luces largas', '17': 'La zona 1 secreta', '18': 'La estrella del asfalto', '19': 'El sabio de las curvas', '20': 'La meta sagrada', '21': 'El freno de mano estabilizador', '22': 'El punto muerto', '23': 'El embragazo', '25': 'La marcha atrás mística' };
  const shown = ['10', '19', '18'];
  const deck = root.querySelector('.hv-deck');
  const cards = [...root.querySelectorAll('.hv-card')];
  const light = root.querySelector('.hv-light');
  const table = root.querySelector('.hv-table');
  const hint = root.querySelector('.hv-hint');
  const mobile = innerWidth < 760;

  /* where things rest, in card widths (x) and heights (y) */
  const S = mobile
    ? { deck: { x: 0, y: 0.74, s: 0.6, r: -3 }, c: [{ x: -1.07, y: -0.16, r: -5 }, { x: 0, y: -0.2, r: 0 }, { x: 1.07, y: -0.16, r: 5 }] }
    : { deck: { x: -1.68, y: 0.04, s: 0.78, r: -5 }, c: [{ x: -0.62, y: 0.03, r: -3 }, { x: 0.48, y: -0.03, r: 1.5 }, { x: 1.58, y: 0.04, r: 4 }] };

  const layers = deck.querySelectorAll('i');
  gsap.set(layers, { z: (i) => i * 0.9 });
  gsap.set(deck, { xPercent: 0, yPercent: 0, scale: 1.1, rotation: 7 });
  cards.forEach((c, i) => gsap.set(c, { zIndex: 3 - i, xPercent: 0, yPercent: 0, z: (layers.length + 2 - i) * 0.9, scale: 1.1, rotation: 7, rotationY: 180 }));
  gsap.set(hint, { autoAlpha: 0 });

  const tl = gsap.timeline({ paused: true, defaults: { ease: 'power3.inOut' } });
  /* the camera stays close so the cards fill the frame: it opens on the deck, travels right as each card is dealt,
     holds on the three cards while they turn, and only then opens on the whole table, where the deck is yours */
  if (mobile) tl.fromTo(table, { rotationX: 40, scale: 0.94, yPercent: 4 }, { rotationX: 18, scale: 1, yPercent: 0, duration: 10, ease: 'none' }, 0);
  else {
    const cw = table.offsetWidth || 1, ch = cw * 899 / 600;
    const Z0 = Math.max(1, Math.min(1.5, innerHeight * 0.8 / (ch * 1.1)));
    const ZC = Math.max(1, Math.min(1.45, innerWidth * 0.9 / (cw * 3.2), innerHeight * 0.84 / ch));
    const cam = { x: 0, s: Z0 };
    const aim = () => gsap.set(table, { scale: cam.s, xPercent: -cam.x * 100 * cam.s });
    const go = (x, s, at, d) => tl.to(cam, { x, s, duration: d, ease: 'sine.inOut', onUpdate: aim }, at);
    aim();
    tl.fromTo(table, { rotationX: 38 }, { rotationX: 18, duration: 10, ease: 'none' }, 0);
    go(S.deck.x + 0.3, Z0, 0.2, 1.7);
    go((S.deck.x + S.c[0].x) / 2, ZC, 1.9, 1.3);
    go(S.c[0].x, ZC, 3.2, 1);
    go(S.c[1].x, ZC, 4.2, 1.2);
    go(S.c[1].x, ZC * 1.03, 5.4, 3.5);
    go(0, 1, 8.95, 1);
  }
  /* 1. the deck is placed on the table */
  tl.to([deck, ...cards], { xPercent: S.deck.x * 100, yPercent: S.deck.y * 100, scale: S.deck.s, rotation: S.deck.r, duration: 1.6 }, 0.2);
  /* 2. three cards are dealt, each one lifted off the deck and laid in its place */
  cards.forEach((c, i) => {
    const t = 2 + i * 1.05, s = S.c[i];
    tl.to(c, { xPercent: s.x * 100, rotation: s.r, scale: 1, duration: 1.5 }, t)
      .to(c, { yPercent: -14, z: 90, duration: 0.75, ease: 'power2.out' }, t)
      .to(c, { yPercent: s.y * 100, z: 0, duration: 0.75, ease: 'power2.in' }, t + 0.75);
  });
  /* 3. and turned, one at a time: the light runs across each face as it lands */
  cards.forEach((c, i) => {
    const t = 5.5 + i * 1.15, sh = c.querySelector('.hv-sheen');
    tl.to(c, { rotationY: 0, duration: 1.2, ease: 'power2.inOut' }, t)
      .to(c, { z: 110, duration: 0.6, ease: 'power2.out' }, t)
      .to(c, { z: 0, duration: 0.6, ease: 'power2.in' }, t + 0.6)
      .fromTo(sh, { xPercent: -70 }, { xPercent: 70, duration: 0.9, ease: 'power1.inOut' }, t + 0.55);
  });
  tl.to(hint, { autoAlpha: 1, duration: 0.5, ease: 'power1.out' }, 9.5)
    .fromTo(light, { xPercent: -5, yPercent: -2 }, { xPercent: 5, yPercent: 2, duration: 10, ease: 'none' }, 0);
  window.HVOracle = tl;

  if (RM) tl.progress(1);
  else if (mobile) ScrollTrigger.create({ trigger: root, start: 'top 60%', once: true, onEnter: () => tl.timeScale(1.5).play() });
  else ScrollTrigger.create({ trigger: root, pin: root.querySelector('.hv-or-pin'), start: 'top top', end: '+=230%', scrub: 0.8, animation: tl });

  /* once the reading is laid out, the table leans a little towards the pointer, as if you bent over it */
  if (!RM && matchMedia('(hover: hover)').matches) {
    const tilt = document.createElement('div'); tilt.className = 'hv-tilt';
    table.parentNode.insertBefore(tilt, table); tilt.appendChild(table);
    const pin = root.querySelector('.hv-or-pin');
    const rx = gsap.quickTo(tilt, 'rotationX', { duration: 0.9, ease: 'power3.out' });
    const ry = gsap.quickTo(tilt, 'rotationY', { duration: 0.9, ease: 'power3.out' });
    pin.addEventListener('pointermove', (e) => {
      const r = pin.getBoundingClientRect(), k = tl.progress();
      ry(((e.clientX - r.left) / r.width - 0.5) * 10 * k);
      rx(-((e.clientY - r.top) / r.height - 0.5) * 7 * k);
    });
    pin.addEventListener('pointerleave', () => { rx(0); ry(0); });
  }

  /* drawing: the card turns away, changes, and turns back with a new face */
  const busy = [];
  let next = 0;
  const draw = (i) => {
    if (tl.progress() < 0.98 || busy[i]) return;
    busy[i] = true;
    const pool = Object.keys(FACES).filter((k) => !shown.includes(k));
    const k = pool[Math.floor(Math.random() * pool.length)];
    const img = cards[i].querySelector('.hv-front img');
    const pre = new Image(); pre.src = base + 'c' + k + '.jpg';
    const turn = () => {
      if (RM) { img.src = pre.src; img.alt = TR('Tarot card') + ': ' + FACES[k]; shown[i] = k; busy[i] = false; return; }
      gsap.timeline({ onComplete: () => { gsap.set(cards[i], { rotationY: 0 }); busy[i] = false; } })
        .to(cards[i], { rotationY: 90, z: 120, duration: 0.32, ease: 'power2.in' })
        .add(() => { img.src = pre.src; img.alt = TR('Tarot card') + ': ' + FACES[k]; shown[i] = k; })
        .set(cards[i], { rotationY: -90 })
        .to(cards[i], { rotationY: 0, z: 0, duration: 0.6, ease: 'back.out(1.6)' })
        .fromTo(cards[i].querySelector('.hv-sheen'), { xPercent: -70 }, { xPercent: 70, duration: 0.7, ease: 'power1.inOut' }, '-=0.55');
    };
    (pre.decode ? pre.decode() : Promise.resolve()).then(turn, turn);
  };
  deck.addEventListener('click', () => {
    if (!RM) gsap.fromTo(layers, { x: 0 }, { x: (j) => (j % 2 ? 3 : -3), duration: 0.08, repeat: 3, yoyo: true, ease: 'none', clearProps: 'x' });
    draw(next); next = (next + 1) % 3;
  });
  cards.forEach((c, i) => c.addEventListener('click', () => draw(i)));
})();

/* Phones, the sticker sheet and the two cut-out cars */
(function () {
  const { RM } = Site;
  /* phones: the stage is drawn at 530 px and scaled to whatever width the figure gets */
  const figs = document.querySelectorAll('.ig');
  const fit = (f) => f.style.setProperty('--s', (f.clientWidth / 530).toFixed(4));
  figs.forEach(fit);
  if ('ResizeObserver' in window) { const ro = new ResizeObserver((es) => es.forEach((e) => fit(e.target))); figs.forEach((f) => ro.observe(f)); }
  else window.addEventListener('resize', () => figs.forEach(fit));
  /* carousel slides wait off-screen inside the phone: fetch them as the phone comes near, so no slide arrives blank */
  if ('IntersectionObserver' in window) {
    const near = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.querySelectorAll('img').forEach((i) => { i.loading = 'eager'; });
      near.unobserve(e.target);
    }), { rootMargin: '100% 0px' });
    document.querySelectorAll('.ig-track').forEach((t) => near.observe(t));
  }
  if (RM || !window.gsap) return;
  const boot = () => {
    /* hero: the car drives in, then the stickers get slapped on around it */
    const car = document.querySelector('.hv-car');
    if (car) {
      gsap.from(car, { xPercent: 75, duration: 1.8, ease: 'expo.out', delay: 0.25 });
      gsap.from('.hv-hs', { scale: 0, duration: 0.55, ease: 'back.out(2.4)', stagger: 0.1, delay: 1.3 });
    }
    /* the livery sheet: every sticker lands on the page as it comes into view */
    document.querySelectorAll('.hv-stk').forEach((box) => {
      const ss = gsap.utils.shuffle(gsap.utils.toArray(box.querySelectorAll('.hv-s')));
      gsap.from(ss, { scale: 1.8, opacity: 0, rotation: () => gsap.utils.random(-26, 26), duration: 0.5, ease: 'back.out(1.7)', stagger: 0.04, scrollTrigger: { trigger: box, start: 'top 74%', once: true } });
    });
    /* closing: the car leaves the page */
    const out = document.querySelector('.hv-out img');
    if (out && innerWidth >= 760) gsap.fromTo(out, { xPercent: -22 }, { xPercent: 8, ease: 'none', scrollTrigger: { trigger: '.hv-out', start: 'top bottom', end: 'bottom top', scrub: true } });
  };
  document.readyState === 'complete' ? boot() : window.addEventListener('load', boot);
})();
