/* Banessa Millet — home: the reel in its frame (the playground wall lives in play.js) */
(function () {
  const { RM } = Site;
  const frame = document.querySelector('.reel-frame');
  const reel = new Reel(frame, document.querySelector('.reel-bar'));
  window.__reel = reel;
  frame.addEventListener('click', () => reel.toggle());

  /* the reel only runs while it can be seen */
  let seen = false;
  const sync = () => reel.setActive(seen && !document.hidden);
  if ('IntersectionObserver' in window) new IntersectionObserver((es) => { seen = es[es.length - 1].isIntersecting; sync(); }, { threshold: 0.12 }).observe(frame);
  else seen = true;
  document.addEventListener('visibilitychange', sync);

  /* works: hovering a card runs through the case. A burst of hard cuts on the way in,
     then the pointer scrubs the frames left to right while the other cards step back. */
  const hoverCards = () => {
    if (RM || !window.matchMedia('(hover:hover) and (pointer:fine)').matches) return;
    const grid = document.querySelector('.grid'); if (!grid) return;
    const cards = [...grid.querySelectorAll('.card[data-hv]')];
    let hot = null, cool = 0;
    const set = cards.map((card) => {
      const box = card.querySelector('.card-img'), n = +card.dataset.hv;
      const slug = (card.getAttribute('href').match(/work\/([^/.?#]+)/) || [])[1];
      const tops = (card.dataset.hvTop || '').split(',');
      const big = box.clientWidth > 900 ? (card.dataset.hvBig || '').split(',') : [];   /* a wide box takes the larger file of these frames */
      const stack = document.createElement('div'); stack.className = 'card-stack';
      const frames = [box.querySelector('img')]; stack.appendChild(frames[0]); box.appendChild(stack);
      const ticks = document.createElement('div'); ticks.className = 'card-ticks'; ticks.setAttribute('aria-hidden', 'true');
      ticks.innerHTML = '<i class="is-on"></i>' + '<i></i>'.repeat(n); box.appendChild(ticks);
      const tk = [...ticks.children];
      const toX = gsap.quickTo(stack, 'xPercent', { duration: 0.6, ease: 'power3.out' });
      const toY = gsap.quickTo(stack, 'yPercent', { duration: 0.6, ease: 'power3.out' });
      let ready = false, asked = false, cur = 0, inside = false, timer = 0, px = 0;
      const load = () => {
        if (asked) return; asked = true; let left = n;
        for (let i = 1; i <= n; i++) {
          const im = new Image(); im.alt = ''; im.className = 'card-hv'; im.decoding = 'async';
          if (tops.includes('' + i)) im.style.objectPosition = '50% 0';   /* a frame with its logo or its headline at the top keeps it in a wider box */
          im.onload = im.onerror = () => { if (!--left) { ready = true; if (inside) burst(); } };
          im.src = window.R + 'assets/work/' + slug + '/hv/' + i + (big.includes('' + i) ? '-big' : '') + '.jpg'; stack.appendChild(im); frames.push(im);
        }
      };
      const show = (i) => {
        if (i === cur) return;
        if (cur) frames[cur].classList.remove('is-on'); if (i) frames[i].classList.add('is-on');
        tk[cur].classList.remove('is-on'); tk[i].classList.add('is-on'); cur = i;
      };
      const at = () => Math.min(n, Math.max(0, Math.floor(px * (n + 1))));
      const burst = () => {
        clearInterval(timer); let i = 0;
        gsap.fromTo(stack, { scale: 1.12 }, { scale: 1.05, duration: 0.9, ease: 'power3.out', overwrite: 'auto' });
        timer = setInterval(() => { i++; if (i > n) { clearInterval(timer); timer = 0; show(at()); } else show(i); }, 85);
      };
      const move = (e) => {
        const r = box.getBoundingClientRect(); px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        toX((0.5 - px) * 3); toY((0.5 - py) * 3);
        if (!timer && ready) show(at());
      };
      const enter = (e) => {
        inside = true; clearTimeout(cool); if (hot && hot !== card) hot.classList.remove('is-hot');
        hot = card; card.classList.add('is-hot'); grid.classList.add('is-hov');
        if (e && e.clientX !== undefined) move(e);
        load(); if (ready) burst();
      };
      const leave = () => {
        inside = false; clearInterval(timer); timer = 0; show(0);
        toX(0); toY(0); gsap.to(stack, { scale: 1, duration: 0.7, ease: 'power3.out', overwrite: 'auto' });
        card.classList.remove('is-hot');
        cool = setTimeout(() => { if (hot === card) { hot = null; grid.classList.remove('is-hov'); } }, 90);
      };
      card.addEventListener('pointerenter', enter); card.addEventListener('pointermove', move); card.addEventListener('pointerleave', leave);
      card.addEventListener('focus', () => { if (card.matches(':focus-visible')) { px = 0; enter(); } });
      card.addEventListener('blur', () => { if (inside) leave(); });
      return load;
    });
    /* fetch the frames once the grid is near, so the first hover does not wait */
    new IntersectionObserver((en, io) => { if (en.some((x) => x.isIntersecting)) { io.disconnect(); set.forEach((load) => load()); } }, { rootMargin: '80% 0px' }).observe(grid);
  };

  /* works with no pointer (phones, tablets): the card nearest the middle of the screen runs through its case
     by itself, in hard cuts, and rests on its cover between rounds. One row at a time; the others wait on their cover. */
  const autoCards = () => {
    if (RM || !('IntersectionObserver' in window) || window.matchMedia('(hover:hover) and (pointer:fine)').matches) return;
    if ((navigator.connection || {}).saveData) return;
    const grid = document.querySelector('.grid'); if (!grid) return;
    const HOLD = 700, REST = 1500, FIRST = 300;
    const set = [...grid.querySelectorAll('.card[data-hv]')].map((card) => {
      const box = card.querySelector('.card-img'), n = +card.dataset.hv;
      const slug = (card.getAttribute('href').match(/work\/([^/.?#]+)/) || [])[1];
      const tops = (card.dataset.hvTop || '').split(',');
      const big = box.clientWidth > 900 ? (card.dataset.hvBig || '').split(',') : [];   /* a wide box takes the larger file of these frames */
      const stack = document.createElement('div'); stack.className = 'card-stack';
      const frames = [box.querySelector('img')]; stack.appendChild(frames[0]); box.appendChild(stack);
      for (let i = 1; i <= n; i++) frames.push(undefined);   /* undefined: on its way; null: it did not arrive */
      const ticks = document.createElement('div'); ticks.className = 'card-ticks'; ticks.setAttribute('aria-hidden', 'true'); box.appendChild(ticks);
      let tk = [], asked = false, left = n, after = [], cur = 0, on = false, timer = 0;
      /* one tick for the cover and one for each frame, less the ones that did not arrive */
      const draw = () => {
        const live = []; frames.forEach((f, i) => { if (f !== null) live.push(i); });
        ticks.innerHTML = live.map((i) => (i === cur ? '<i class="is-on"></i>' : '<i></i>')).join('');
        tk = []; live.forEach((i, k) => { tk[i] = ticks.children[k]; });
      };
      const show = (i) => {
        if (i === cur) return;
        if (cur) frames[cur].classList.remove('is-on'); if (i) frames[i].classList.add('is-on');
        if (tk[cur]) tk[cur].classList.remove('is-on'); if (tk[i]) tk[i].classList.add('is-on'); cur = i;
      };
      const stop = () => { clearTimeout(timer); timer = 0; };
      const step = () => {
        let i = cur; do { i = (i + 1) % frames.length; } while (frames[i] === null && i !== cur);
        if (i === cur) { timer = 0; return; }   /* nothing else to show */
        if (!frames[i]) { timer = setTimeout(step, 120); return; }   /* the next one is still on its way: this one holds */
        show(i); timer = setTimeout(step, i ? HOLD : REST);
      };
      /* each frame joins the round as it lands, in its order: the card starts with the first one, it does not wait for all */
      const load = (then) => {
        if (then) { if (left) after.push(then); else then(); }
        if (asked) return; asked = true;
        for (let i = 1; i <= n; i++) {
          const im = new Image(); im.alt = ''; im.className = 'card-hv'; im.decoding = 'sync';   /* sync: the cut lands whole, no blank frame */
          im.fetchPriority = 'low';
          if (tops.includes('' + i)) im.style.objectPosition = '50% 0';
          const end = (ok) => {
            frames[i] = ok ? im : null;
            if (ok) stack.appendChild(im);
            if (ok ? !tk.length : tk.length) draw();
            if (!--left) { after.forEach((f) => f()); after = []; }
          };
          im.onload = () => end(true); im.onerror = () => end(false);
          im.src = window.R + 'assets/work/' + slug + '/hv/' + i + (big.includes('' + i) ? '-big' : '') + '.jpg';
        }
      };
      const run = (wait) => { if (on && !timer && !document.hidden) { load(); timer = setTimeout(step, wait); } };   /* the card in view asks for its frames at once */
      return {
        box, load,
        focus: (v, wait) => { if (v === on) return; on = v; card.classList.toggle('is-hot', v); if (v) run(wait); else { stop(); show(0); } },
        sleep: stop, wake: () => run(FIRST),
      };
    });
    let lead = null, raf = 0;
    const pick = () => {
      raf = 0;
      const H = window.innerHeight, mid = H / 2, g = grid.getBoundingClientRect();
      if (g.bottom < 0 || g.top > H) { if (lead) { lead = null; set.forEach((c) => c.focus(false)); } return; }
      const pos = set.map((c) => { const r = c.box.getBoundingClientRect(); return { c, top: r.top, left: r.left, d: Math.abs(r.top + r.height / 2 - mid) }; });
      const ok = (p) => p.d < H * 0.38;   /* most of the picture is on screen */
      let best = null;
      pos.forEach((p) => { if (ok(p) && (!best || p.d < best.d)) best = p; });
      const was = lead && pos.find((p) => p.c === lead);
      if (best && was && ok(was) && Math.abs(was.top - best.top) > 4 && was.d - best.d < 30) best = was;   /* two rows as near: the one running keeps the turn */
      const row = best ? pos.filter((p) => Math.abs(p.top - best.top) <= 4).sort((a, b) => a.left - b.left) : [];
      lead = row.length ? row[0].c : null;
      pos.forEach((p) => { const k = row.indexOf(p); p.c.focus(k > -1, FIRST + (k > 0 ? (k * HOLD) / row.length : 0)); });   /* side by side, they cut in turns */
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(pick); };
    window.addEventListener('scroll', ask, { passive: true });
    window.addEventListener('resize', ask);
    window.addEventListener('pageshow', ask);
    ask();
    document.addEventListener('visibilitychange', () => set.forEach((c) => (document.hidden ? c.sleep() : c.wake())));
    /* frames are fetched a screen ahead, one card at a time and the nearest to the middle of the screen first,
       so the card in view never waits for the rest. None before the first scroll: the reel loads first. */
    const want = new Set(); let busy = false;
    const feed = () => {
      if (busy || !want.size) return;
      const mid = window.innerHeight / 2; let c = null, d = Infinity;
      want.forEach((x) => { const r = x.box.getBoundingClientRect(), k = Math.abs(r.top + r.height / 2 - mid); if (k < d) { d = k; c = x; } });
      want.delete(c); busy = true; c.load(() => { busy = false; feed(); });
    };
    const near = new IntersectionObserver((en) => {
      en.forEach((e) => { if (e.isIntersecting) { near.unobserve(e.target); want.add(set.find((c) => c.box === e.target)); } });
      feed();
    }, { rootMargin: '100% 0px' });
    const arm = () => set.forEach((c) => near.observe(c.box));
    if (window.scrollY > 40) arm(); else window.addEventListener('scroll', arm, { once: true, passive: true });
  };

  /* more projects: the index opens under its button and stays open when you come back from a case */
  const more = () => {
    const d = document.querySelector('.more'); if (!d) return;
    const btn = d.querySelector('summary'), panel = d.querySelector('.more-panel'), rows = d.querySelectorAll('.more-row');
    const KEY = 'bm-more'; let busy = false;
    const mem = (v) => { try { v ? sessionStorage.setItem(KEY, '1') : sessionStorage.removeItem(KEY); } catch (e) {} };
    const fit = () => { if (Site.lenis && Site.lenis.resize) Site.lenis.resize(); ScrollTrigger.refresh(); };
    try { if (sessionStorage.getItem(KEY) || location.hash === '#more') d.open = true; } catch (e) {}
    d.addEventListener('toggle', () => { mem(d.open); if (!busy) fit(); });
    if (RM) return;
    btn.addEventListener('click', (e) => {
      e.preventDefault(); if (busy) return; busy = true;
      if (!d.open) {
        d.open = true;
        gsap.fromTo(panel, { height: 0 }, { height: 'auto', duration: 0.9, ease: 'expo.out', onComplete: () => { panel.style.height = ''; busy = false; fit(); } });
        gsap.fromTo(rows, { y: 26, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8, ease: 'power3.out', stagger: 0.08, delay: 0.05, clearProps: 'transform,opacity,visibility' });
      } else {
        d.classList.add('is-closing');
        gsap.to(panel, { height: 0, duration: 0.55, ease: 'power3.inOut', onComplete: () => { d.open = false; d.classList.remove('is-closing'); panel.style.height = ''; busy = false; } });
      }
    });
  };

  const boot = () => {
    Playground();
    hoverCards();
    autoCards();
    more();
    reel.play(); sync();
    Site.open();
    if (!RM) {
      gsap.from('.intro-h .line > span', { yPercent: 108, duration: 1.15, ease: 'expo.out', stagger: 0.09, delay: 0.2 });
      /* on a phone the reel comes right after the line, so it enters first and sooner */
      const phone = window.matchMedia('(max-width: 760px)').matches;
      gsap.from(phone ? ['.reel', '.intro-row'] : ['.intro-row', '.reel'], { y: 18, autoAlpha: 0, duration: phone ? 0.7 : 0.9, ease: 'power2.out', stagger: 0.08, delay: phone ? 0.3 : 0.55 });
    }
    ScrollTrigger.refresh();
  };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', boot) : boot();
})();
