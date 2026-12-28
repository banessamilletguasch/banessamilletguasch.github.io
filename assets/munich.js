/* Banessa Millet — Munich
   An X-shaped window opens the page, and each campaign after it.
   The X is plain geometry (two crossed bars), drawn as a clip-path and scaled with the scroll
   until the bars are wider than the screen. */
(function () {
  const { RM } = Site;
  const clamp = gsap.utils.clamp(0, 1);
  const TH = (50 * Math.PI) / 180, C = Math.cos(TH), SN = Math.sin(TH);   // angle of the arms

  /* polygon of an X centred on (cx,cy): arms of half-length A and half-thickness T */
  const xPoly = (cx, cy, A, T) => {
    const p = [
      [0, -T / C],
      [A * C - T * SN, -A * SN - T * C], [A * C + T * SN, -A * SN + T * C],
      [T / SN, 0],
      [A * C + T * SN, A * SN - T * C], [A * C - T * SN, A * SN + T * C],
      [0, T / C],
      [-A * C + T * SN, A * SN + T * C], [-A * C - T * SN, A * SN - T * C],
      [-T / SN, 0],
      [-A * C - T * SN, -A * SN + T * C], [-A * C + T * SN, -A * SN - T * C],
    ];
    return 'polygon(' + p.map(([x, y]) => (cx + x).toFixed(1) + 'px ' + (cy + y).toFixed(1) + 'px').join(',') + ')';
  };

  const boot = () => {
    document.querySelectorAll('.x-sec').forEach((sec) => {
      const pin = sec.querySelector('.x-pin'), media = sec.querySelector('.x-media');
      if (!pin || !media) return;
      const hero = sec.classList.contains('x-hero');
      if (!hero) return;                                      // chapter openers are plain images now
      const from = parseFloat(sec.dataset.xFrom || 0);        // size of the X at rest, as a share of the short side
      const out = hero ? pin.querySelectorAll('.c-title, .c-sub, .c-scroll, .c-hero-top') : [];
      const label = pin.querySelector('.x-label');
      const S = { p: 0, i: hero && !RM ? 0 : 1 };
      const paint = () => {
        const vw = pin.clientWidth, vh = pin.clientHeight; if (!vw || !vh) return;
        const open = clamp(S.p / (hero ? 0.82 : 0.9));
        if (open >= 1) { media.style.clipPath = 'none'; }
        else {
          const m = Math.min(vw, vh);
          const A0 = Math.max(m * from, 1) * S.i, T0 = A0 * 0.2;
          const K = Math.max((vh * C) / 2, (vw * SN) / 2) * 1.08;          // thickness that clears the screen
          const T = T0 + (K - T0) * Math.pow(open, hero ? 2.4 : 1.7);
          const A = Math.max(A0, T * 5);
          media.style.clipPath = xPoly(vw / 2, vh / 2, A, T);
        }
        const o = clamp(1 - open * 3);
        out.forEach((el) => { el.style.opacity = o; });
        if (label) { label.style.opacity = clamp((S.p - 0.5) / 0.25); label.style.transform = 'translate3d(0,' + ((1 - clamp((S.p - 0.5) / 0.3)) * 5).toFixed(2) + 'vh,0)'; }
      };
      window.addEventListener('resize', paint);
      paint();
      if (!RM) ScrollTrigger.create({ trigger: sec, start: 'top top', end: 'bottom bottom', scrub: 0.6, onUpdate: (st) => { S.p = st.progress; paint(); } });
      if (hero && !RM) {
        gsap.timeline({ delay: 0.25 })
          .to(S, { i: 1, duration: 1.5, ease: 'expo.out', onUpdate: paint })
          .from('.x-hero .c-title .line > span', { yPercent: 108, duration: 1.25, ease: 'expo.out' }, 0.3);
      }
      const v = media.querySelector('video');
      if (v && RM) { v.autoplay = false; v.pause(); v.controls = true; }
      if (v && !RM) { v.muted = true; const go = () => { if (v.currentTime < 2) v.currentTime = 2.2; v.play().catch(() => {}); }; v.readyState > 0 ? go() : v.addEventListener('loadedmetadata', go, { once: true }); }
    });
    ScrollTrigger.refresh();
  };
  document.readyState === 'complete' ? boot() : window.addEventListener('load', boot);
})();

/* Moonix toy: loaded only when the reader gets near it, and it only runs while on screen */
(function () {
  const fig = document.querySelector('.mx-toy'), cv = fig && fig.querySelector('canvas');
  if (!cv || !('IntersectionObserver' in window)) return;
  const base = window.R + '../assets/work/munich/', v = '?v=20261214a';
  const load = (src) => new Promise((ok, no) => { const s = document.createElement('script'); s.src = base + src + v; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
  let toy = null, asked = false, seen = false;
  /* who's who: tapping a character on the Moon brings up its post underneath; the names do the same */
  const who = document.querySelector('.mx-who');
  const pick = (k) => {
    if (!who || who.dataset.k === k) return;
    who.dataset.k = k;
    who.querySelectorAll('[data-k]').forEach((e) => e.classList.toggle('is-on', e.dataset.k === k));
  };
  if (who) who.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => { pick(b.dataset.k); if (toy && toy.poke) toy.poke(b.dataset.n); }));
  const near = new IntersectionObserver((es) => {
    if (!es.some((e) => e.isIntersecting) || asked) return;
    asked = true; near.disconnect();
    load('moonix-toy-data.js').then(() => load('moonix-toy.js')).then(() => {
      toy = window.MoonixToy(cv);
      toy.onpick = (n) => { const b = who && who.querySelector('button[data-n="' + n + '"]'); if (b) pick(b.dataset.k); };
      fig.classList.add('ready');
      fig.addEventListener('pointerdown', () => fig.classList.add('poked'), { once: true });
      if (Site.RM) { toy.still(); return; }
      if (seen) toy.start();
    }).catch(() => { fig.style.display = 'none'; });
  }, { rootMargin: '150% 0px' });
  near.observe(fig);
  new IntersectionObserver((es) => { seen = es[es.length - 1].isIntersecting; if (toy && !Site.RM) seen ? toy.start() : toy.stop(); }, { threshold: 0.05 }).observe(fig);
})();

/* Mini Track layout: the characters move over the still image; it only runs while on screen */
(function () {
  const box = document.querySelector('.mx-live'), cv = box && box.querySelector('canvas');
  if (!cv || Site.RM || !('IntersectionObserver' in window)) return;
  const base = window.R + '../assets/work/munich/', v = '?v=20261214b';
  let live = null, asked = false, seen = false;
  new IntersectionObserver((es, io) => {
    if (!es.some((e) => e.isIntersecting) || asked) return;
    asked = true; io.disconnect();
    const s = document.createElement('script'); s.src = base + 'moonix-layout.js' + v;
    s.onload = () => { live = window.MoonixLayout(cv, base + 'moonix-layout-atlas.webp' + v); if (live && seen) live.start(); };
    document.head.appendChild(s);
  }, { rootMargin: '120% 0px' }).observe(box);
  new IntersectionObserver((es) => { seen = es[es.length - 1].isIntersecting; if (live) seen ? live.start() : live.stop(); }, { threshold: 0.05 }).observe(box);
})();

/* Avant. The cross of light is drawn as you arrive: four beams shoot out from under the shoe, and only then does
   the city around it light up. The X again, this time as a laser. */
(function () {
  const { RM } = Site;
  const sec = document.querySelector('.mu-laser'); if (!sec || RM || !window.ScrollTrigger) return;
  const img = sec.querySelector('.x-media > img'), svg = sec.querySelector('.mu-x');
  if (!img || !svg) return;
  const beams = svg.querySelectorAll('path');
  const tl = gsap.timeline({ paused: true })
    .set(svg, { opacity: 1 }, 0)
    .fromTo(img, { filter: 'brightness(0.2) saturate(0.6)' }, { filter: 'brightness(1) saturate(1)', duration: 1.3, ease: 'power2.inOut' }, 0.55)
    .fromTo(beams, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.7, ease: 'expo.out', stagger: { each: 0.05, from: 'start' } }, 0.1)
    .to(svg, { opacity: 0, duration: 0.9, ease: 'power1.inOut' }, 1.25);
  tl.progress(0).pause();
  img.style.filter = 'brightness(0.2) saturate(0.6)';
  sec._seq = (p) => tl.progress(p).pause();
  ScrollTrigger.create({ trigger: sec, start: 'top 68%', onEnter: () => tl.restart(), onLeaveBack: () => tl.pause(0) });
})();

/* Versus film: vertical cut on phones, subtitles in the page language, the script follows the film */
(function () {
  const v = document.querySelector('.mu-film video');
  if (!v) return;
  if (window.matchMedia('(max-width:760px)').matches) {
    v.poster = v.poster.replace('versus-poster.jpg', 'versus-poster-m.jpg');
    v.src = v.getAttribute('src').replace('versus.mp4', 'versus-m.mp4');
  }
  const fig = v.closest('.mu-film'), btn = fig && fig.querySelector('.mu-play');
  if (btn) {
    fig.classList.add('has-play'); v.controls = false;
    btn.addEventListener('click', () => { v.muted = false; v.controls = true; v.play().catch(() => {}); });
    v.addEventListener('play', () => fig.classList.add('is-playing'));
    v.addEventListener('ended', () => { fig.classList.remove('is-playing'); v.controls = false; v.currentTime = 0; });
  }
  const lang = (document.documentElement.lang || 'en').slice(0, 2);
  const subs = () => { for (const t of v.textTracks) t.mode = t.language === lang ? 'showing' : 'disabled'; };
  subs();
  v.addEventListener('loadedmetadata', subs);
  const sc = document.querySelector('.mu-script');
  if (!sc) return;
  const lines = [...sc.querySelectorAll('li[data-t]')];
  const tick = () => {
    let on = null;
    lines.forEach((l) => { if (+l.dataset.t <= v.currentTime + 0.05) on = l; });
    lines.forEach((l) => l.classList.toggle('is-on', l === on));
  };
  v.addEventListener('timeupdate', tick);
  v.addEventListener('play', () => { sc.classList.add('is-live'); tick(); });
  ['pause', 'ended'].forEach((e) => v.addEventListener(e, () => sc.classList.remove('is-live')));
})();

/* Floating phones: the stage is drawn at 530 px and scaled to whatever width the figure gets */
(function () {
  const figs = document.querySelectorAll('.ig');
  if (!figs.length) return;
  const fit = (f) => f.style.setProperty('--s', (f.clientWidth / 530).toFixed(4));
  figs.forEach(fit);
  if ('ResizeObserver' in window) { const ro = new ResizeObserver((es) => es.forEach((e) => fit(e.target))); figs.forEach((f) => ro.observe(f)); }
  else window.addEventListener('resize', () => figs.forEach(fit));
})();
