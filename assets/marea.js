/* Banessa Millet — Marea
   1. Hero: you fall slowly into the rings as you scroll.
   2. Posters: the gallery takes the colour of whichever poster is in front (sampled from the image itself).
   3. Films: click to play one with sound. The like button does what the campaign says. */
(function () {
  const { RM } = Site;
  const boot = () => {
    /* 1. hero */
    const hv = document.querySelector('.mr-rings');
    if (hv) {
      hv.muted = true;
      if (RM) { hv.autoplay = false; hv.pause(); hv.controls = true; }
      else hv.play().catch(() => {});
      if (!RM) gsap.fromTo(hv, { scale: 1.02 }, { scale: 1.55, ease: 'none', scrollTrigger: { trigger: '.mr-hero', start: 'top top', end: 'bottom top', scrub: true } });
    }

    /* 2. posters */
    const gal = document.querySelector('.mr-posters');
    if (gal) {
      const pin = gal.querySelector('.c-gal-pin'), track = gal.querySelector('.c-gal-track');
      const imgs = [...track.querySelectorAll('img')];
      const cols = imgs.map(() => [11, 13, 20]);
      const sample = (im, i) => {
        try {
          const c = document.createElement('canvas'); c.width = 24; c.height = 34;
          const x = c.getContext('2d'); x.drawImage(im, 0, 0, 24, 34);
          const d = x.getImageData(4, 6, 16, 22).data; let r = 0, g = 0, b = 0, n = 0;
          for (let k = 0; k < d.length; k += 4) { r += d[k]; g += d[k + 1]; b += d[k + 2]; n++; }
          const dim = 0.42;                                   // keep it dark enough for the white labels
          cols[i] = [r / n * dim, g / n * dim, b / n * dim];
        } catch (_) {}
      };
      imgs.forEach((im, i) => { im.loading = 'eager'; im.complete && im.naturalWidth ? sample(im, i) : im.addEventListener('load', () => { sample(im, i); paint(last); }, { once: true }); });
      let last = 0;
      const paint = (p) => {
        last = p;
        const f = p * (imgs.length - 1), a = Math.floor(f), b = Math.min(imgs.length - 1, a + 1), t = f - a;
        const c = cols[a].map((v, k) => Math.round(v + (cols[b][k] - v) * t));
        gal.style.setProperty('--pc', 'rgb(' + c.join(',') + ')');
      };
      paint(0);
      const dist = () => Math.max(0, track.scrollWidth - window.innerWidth);
      if (!RM) ScrollTrigger.create({ trigger: pin, start: 'top top', end: () => '+=' + dist(), scrub: true, onUpdate: (st) => paint(st.progress) });
    }

    /* Christmas films: click to play, one at a time */
    const xmas = document.querySelector('.mr-xmas');
    if (xmas) {
      const xs = [...xmas.querySelectorAll('figure')];
      const xstop = (f) => { const v = f.querySelector('video'); v.pause(); v.muted = true; f.classList.remove('on'); if (!RM) { f.dataset.cursor = TR('Play'); f.setAttribute('aria-pressed', 'false'); } };
      xs.forEach((f) => {
        const v = f.querySelector('video');
        if (RM) { v.controls = true; return; }
        f.dataset.cursor = TR('Play');
        f.setAttribute('role', 'button');
        f.tabIndex = 0;
        f.setAttribute('aria-label', v.getAttribute('aria-label'));
        f.setAttribute('aria-pressed', 'false');
        f.addEventListener('keydown', (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); f.click(); } });
        f.addEventListener('click', () => {
          const on = f.classList.contains('on');
          xs.forEach(xstop);
          if (!on) { f.classList.add('on'); v.muted = false; v.play().catch(() => { v.muted = true; v.play().catch(() => {}); }); f.dataset.cursor = TR('Pause'); f.setAttribute('aria-pressed', 'true'); }
          xmas.classList.toggle('has-on', !on);
          Site.cursorRefresh && Site.cursorRefresh();
        });
        v.addEventListener('ended', () => { xstop(f); xmas.classList.remove('has-on'); v.load(); });
      });
      new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) { xs.forEach(xstop); xmas.classList.remove('has-on'); } })).observe(xmas);
    }

    /* landing: the whole page scrolls inside its window while the block is pinned */
    const land = document.querySelector('.mr-landing');
    if (land && !RM) {
      const view = land.querySelector('.mr-page'), img = view.querySelector('img');
      const travel = () => Math.max(0, img.offsetHeight - view.offsetHeight);
      gsap.to(img, { y: () => -travel(), ease: 'none', scrollTrigger: { trigger: land, start: 'center center', end: () => '+=' + travel() * 0.7, pin: true, scrub: true, invalidateOnRefresh: true } });
    }

    /* 3. films */
    const films = document.querySelector('.mr-films');
    const toast = document.querySelector('.mr-toast');
    let tt;
    const say = (msg) => { if (!toast) return; toast.textContent = msg; toast.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('on'), 2600); };
    if (films) {
      const all = [...films.querySelectorAll('.mr-film')];
      const stop = (f) => { const v = f.querySelector('video'); v.pause(); v.muted = true; f.classList.remove('on'); const box = f.querySelector('div'); if (!RM) box.setAttribute('aria-pressed', 'false'); };
      all.forEach((f, index) => {
        const v = f.querySelector('video'), box = f.querySelector('div');
        box.dataset.cursor = TR('Play');
        if (RM) { v.controls = true; v.autoplay = false; v.pause(); }
        else {
        box.setAttribute('role', 'button');
        box.tabIndex = 0;
        box.setAttribute('aria-label', TR('Play or pause Marea film {n}', { n: index + 1 }));
        box.setAttribute('aria-pressed', 'false');
        box.addEventListener('keydown', (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); box.click(); } });
        box.addEventListener('click', () => {
          const on = f.classList.contains('on');
          all.forEach(stop);
          if (!on) { f.classList.add('on'); v.muted = false; v.play().catch(() => { v.muted = true; v.play().catch(() => {}); }); }
          films.classList.toggle('has-on', !on);
          box.setAttribute('aria-pressed', String(!on));
          box.dataset.cursor = TR(on ? 'Play' : 'Pause');
          Site.cursorRefresh && Site.cursorRefresh();
        });
        }
        v.addEventListener('ended', () => { stop(f); films.classList.remove('has-on'); box.dataset.cursor = TR('Play'); });
        f.querySelector('.mr-like').addEventListener('click', (e) => {
          const b = e.currentTarget; b.classList.remove('no'); void b.offsetWidth; b.classList.add('no');
          say('Desinfluénciate y date un like a ti mismo.');
        });
      });
      new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) { all.forEach(stop); films.classList.remove('has-on'); } }), { threshold: 0 }).observe(films);
    }
    ScrollTrigger.refresh();
  };
  document.readyState === 'complete' ? boot() : window.addEventListener('load', boot);
})();

/* The tide. The nine posters share one frame. Each new one opens from the watch outwards, the way its rings repeat,
   and the ring that opens it keeps going past the poster, across the page. */
(function () {
  const { RM } = Site;
  const box = document.querySelector('.mr-six'); if (!box || RM || !window.ScrollTrigger) return;
  const figs = [...box.querySelectorAll('figure')], N = figs.length;
  const pin = box.querySelector('.mr-pin'), frame = box.querySelector('.mr-frame');
  const rings = [...box.querySelectorAll('.mr-ripple')], num = box.querySelector('.mr-count b');
  if (N < 2 || !pin || !frame) return;
  box.classList.add('is-seq');
  figs.forEach((f) => { const i = f.querySelector('img'); if (i) i.loading = 'eager'; });
  const c01 = gsap.utils.clamp(0, 1), io = gsap.parseEase('power2.inOut');
  const CX = 0.5, CY = 0.55;                                    // the watch, as a share of the poster
  const OPEN = 0.55, LAG = 0.3;                                 // how long an opening takes, and the pause before it
  let shown = -1;
  const render = (p) => {
    const f = p * (N - 1);
    const fw = frame.offsetWidth, fh = frame.offsetHeight;
    const R = Math.hypot(Math.max(CX, 1 - CX) * fw, Math.max(CY, 1 - CY) * fh);   // enough to cover the poster
    const cx = (pin.clientWidth - fw) / 2 + CX * fw, cy = (pin.clientHeight - fh) / 2 + CY * fh;
    let k = -1, open = 0;
    figs.forEach((fg, i) => {
      if (!i) return;
      const u = (f - (i - 1) - LAG) / OPEN, t = c01(u);
      fg.style.visibility = t > 0 ? 'visible' : 'hidden';
      fg.style.clipPath = t >= 1 ? 'none' : 'circle(' + (io(t) * R).toFixed(1) + 'px at ' + CX * 100 + '% ' + CY * 100 + '%)';
      if (u > 0) k = u;
      if (t >= 0.5) open = i;
    });
    rings.forEach((el, j) => {
      const u = k - j * 0.16;
      if (k < 0 || u <= 0) { el.style.opacity = 0; return; }
      const r = u <= 1 ? io(u) * R : R * (1 + (u - 1) * 1.7);
      const o = (0.55 - j * 0.15) * (u <= 1 ? Math.min(1, u * 4) : c01(1 - (u - 1) / 0.7));
      el.style.width = el.style.height = (2 * r).toFixed(1) + 'px';
      el.style.transform = 'translate3d(' + (cx - r).toFixed(1) + 'px,' + (cy - r).toFixed(1) + 'px,0)';
      el.style.opacity = o.toFixed(3);
    });
    if (num && open !== shown) { shown = open; num.textContent = String(open + 1).padStart(2, '0'); }
  };
  box._seq = render;
  render(0);
  ScrollTrigger.create({ trigger: box, start: 'top top', end: 'bottom bottom', onUpdate: (st) => render(st.progress), onRefresh: (st) => render(st.progress) });
  ScrollTrigger.refresh();
})();
