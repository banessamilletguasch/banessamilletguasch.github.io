/* Banessa Millet — playground: a wall of whole pieces and its lightbox (home shows a few, playground.html all) */
(function () {
  /* ── playground: a wall of whole pieces ── */
  const PLAY = 'iyvxT5iUhKpFTBqzVsv1wbogQ.png pEZtdYNaWNpPngP6o9YTs2bE.png e06uPsbEC9gUE3zHiM1XJf7glU.jpg dLHI0zmYvJlqgEnCxNOf4MEJQLQ.jpg F8WAcoi3nf7xX2pxXm7e7JsvY.gif r0RFL0C3Vo4ZDBNgkJrW72BYwoE.gif S4jYJCXwKVZ1askWAs4nkjnHu5Q.jpg u7XU3RkHhnGliafRJjlKP4UwCI.gif y3asDiu0gN4OfZs05PkbbuvCgU.jpg Gg3BaL9bNqD7gPgwjwO5hfJs.gif orD0Z9NsT2IJOFx9LSa07WzbfCk.gif 0HxVKzMC7p6PZFIkqxjR8WeoYgU.gif auxGxPE70qUOuJsOhKyoqEUcXIw.jpg rg9OvvfVnk1nd7IgYEsAjQw1s.jpg DTDD0kKl5dcwdU0kHrwn8xB6x0.jpg SxySN3pZw1dv1LKt1i3hl1p0I8.png UlJJoXwW53GJ5NdLs276FAZnc.jpg 3Qd1iqXrkwLtK4TFASgdR48BVG0.jpg z6PJduX9zsXzbLBSW5dJ9fcTMeU.jpg 2NC6NpTXZ3OkWzhJaTEA6IhCN4g.gif iAWLYr45FVsXkfhhCiGcbllsTg.jpg play/guerssen-vinyl.jpg xuEn00x2dRQhXIguNVlpGb3Obs.jpg ctoJOLe19cSBg6F4UMsAfI3dQ.jpg dN1VkkMK0saKwBPx4mxybc5m6lE.jpg hmKurk0DlItLEqmYiwlIaJ08VZA.jpg RJ2gW8gfytELDUG2bkm2NcD5I0.png play/tailorie-hello.jpg play/roche-discovery.jpg play/timeout-abacus.jpg play/jeanleon-window.jpg play/tailorie-enough.jpg play/guzzu-merch.jpg play/tailorie-blastoff.jpg play/roche-past.jpg play/jeanleon-tin.jpg play/tailorie-individual.jpg play/fuca-packs.jpg play/jeanleon-clandestino.jpg play/gs-3d.jpg'.split(' ');
  const PLAY_AR = [1.106,0.613,1.412,0.707,0.499,1,1.901,0.697,0.713,1.779,1.029,1.04,0.707,1,0.707,1.412,0.723,2.236,1.024,0.711,0.707,1.5,0.707,0.711,0.707,1.299,4.065,1.29,0.707,0.749,0.85,1.0,1.5,1.096,0.707,1.427,0.707,1.3,1.5,1.6];
  const PLAY_ALT = ["Hand-lettered wordmark", "Noto Project mobile website design", "Bayer Animal Health campaign: a child and a dog on a beach", "Jean Leon wine bottle with a New York skyline collage", "Jean Leon wine bottle animation", "Animated bottle character", "Typographic concert poster", "Utabon nasal spray packaging, animated", "Cap Butaca Buida theatre poster", "Spirits bottles in an illustrated setting", "Utabon packaging range in turquoise, blue and magenta", "Animated taco illustration on orange", "Fisiobcn campaign: a man tangled in a knot", "Illustrated musicians and instruments", "Pink illustrated poster for The Courtneys", "Website design shown on a laptop", "PortAventura Street Mission key visual", "Campaign banners outdoors", "Capsule illustration on a dark background", "Illustrated chair, summer holiday greeting", "Purple and orange music festival poster", "Guerssen Records vinyl: the label design on the record, the logo on a cream sleeve", "Illustrated concert poster for Klaus Johann Grobe", "Illustrated concert poster for Los Pirañas", "Illustrated market poster", "Black and white typographic print", "Colourful wordmark", "Tailorie app illustration: a crowd with a sign that reads We're happy you're here!", "Accu-Chek press ad: an archive photograph of a scientist above a phone with the app", "Time Out and Abacus landing page illustration: a Barcelona street full of shops and people", "Jean Leon shop window design", "Tailorie lettering: You are enough.", "Guzzu merch kit: hang tag, die-cut stickers and an enamel pin of the G", "Tailorie enamel pin illustration: a girl riding a rocket, Blast off", "Accu-Chek press ad: an archive photograph of a crowd on a wall above a phone with the app", "Jean Leon gift tin shaped like a boat, holding two bottles", "Tailorie T-shirt graphic: Celebrate the individual", "Fuca packaging in green", "Mockup: Jean Leon Clandestino gift pack, a stencilled pine crate, the vineyard map that wraps the bottle and two wrapped bottles", "Great Spirit Christmas card, live in 3D: the bottles round a campfire in a snowy forest"];
  /* ── home: the pieces on a helix ──
     One ribbon of cards, all the same height, wound three times round. It climbs slowly on its own,
     the page and a drag turn it, and the far side shows through the gaps, paler.
     Each card is two-sided: on the far half its image is mirrored back so it still reads. */
  const Helix = (wall, figs, RM) => {
    const hx = document.createElement('div'); hx.className = 'hx';
    figs.forEach((f) => hx.appendChild(f)); wall.insertBefore(hx, wall.firstChild);
    const N = figs.length, TAU = Math.PI * 2;
    const cards = figs.map((el) => ({ el, img: el.querySelector('img, video'), ar: parseFloat(el.style.getPropertyValue('--ar')) || 1, t: 0, k: 0, back: false }));
    const sumAr = cards.reduce((a, c) => a + c.ar, 0);
    const st = { s: 0, open: RM ? 1 : 0, wind: 0 };
    let R = 0, L = 0, pitch = 0, y0 = 0, y1 = 0, vel = 0, drift = 0, live = false, hover = 0, drag = null, moved = 0, lastY = window.scrollY, started = RM;
    const size = () => {
      const w = wall.clientWidth, m = w < 760, turns = m ? 4 : 3, gap = m ? 0.16 : 0.29, near = 4.4 / 3.4;   // near: how much bigger a card is drawn when it faces us
      R = m ? w * 0.42 : Math.min(450, Math.max(300, w * 0.28));
      L = turns * TAU * R;                                           // length of the ribbon; the cards and their gaps fill it exactly
      const h = (L - N * gap * R) / sumAr;
      pitch = h * (m ? 1.7 : 1.95);                                              // one turn climbs this much, so the far side shows between the near turns
      wall.style.perspective = (R * 4.4).toFixed(0) + 'px';
      y0 = (wall.clientHeight / 2 - near * h / 2 - 8) / near - R * 0.122;   // up to here a card is whole and inside the frame (0.122: the 7deg lean)
      y1 = y0 + h / 2;                                              // past it the card shrinks to nothing against that line: no fade over the pictures, no cut edge
      let x = 0;
      cards.forEach((c) => {
        const cw = h * c.ar; c.t = x + cw / 2; x += cw + gap * R;
        c.el.style.width = cw.toFixed(1) + 'px'; c.el.style.height = h.toFixed(1) + 'px';
        c.el.style.margin = (-h / 2).toFixed(1) + 'px 0 0 ' + (-cw / 2).toFixed(1) + 'px';
      });
    };
    const where = (c) => (((c.t + st.s + st.wind) % L) + L) % L - L / 2;   // place along the ribbon, 0 = facing us at mid height
    const draw = () => {
      const r = R * (0.35 + 0.65 * st.open);
      cards.forEach((c) => {
        const u = where(c), a = u / R, cos = Math.cos(a), d = (cos + 1) / 2, back = cos < 0;
        if (back !== c.back) { c.back = back; c.img.style.transform = back ? 'scaleX(-1)' : ''; }
        const y = u / (TAU * R) * pitch, q = Math.min(1, Math.max(0, (Math.abs(y) - y0) / (y1 - y0))), e = 1 - q;   // 1 in the frame, 0 at either end of the ribbon
        c.el.style.transform = 'translate3d(0,' + y.toFixed(1) + 'px,0) rotateY(' + (a * 180 / Math.PI).toFixed(2) + 'deg) translateZ(' + r.toFixed(1) + 'px) scale(' + ((1 + 0.05 * c.k) * e).toFixed(3) + ')';
        c.el.style.opacity = (Math.max(0.42 + 0.58 * Math.pow(d, 1.3), c.k) * st.open * Math.min(1, e * 3)).toFixed(3);
        c.el.style.pointerEvents = e < 0.4 ? 'none' : '';
      });
    };
    size(); if (!RM) st.wind = Math.PI * R; draw();
    window.addEventListener('resize', () => { size(); draw(); });

    gsap.ticker.add((t, dt) => {
      if (!live) return;
      const k = Math.min(dt, 50) / 1000, y = window.scrollY, dy = y - lastY; lastY = y;
      if (!drag) {
        st.s -= dy * 1.1;                                            // the page turns it
        vel *= Math.pow(0.04, k); st.s += vel * k;                   // a drag coasts to a stop
        drift += ((hover || RM ? 0 : -R * 0.11) - drift) * (1 - Math.pow(0.03, k));
        st.s += drift * k;                                           // and left alone, it keeps climbing
      }
      draw();
    });
    new IntersectionObserver((en) => {
      live = en[0].isIntersecting; lastY = window.scrollY;
      if (live && !started) {
        started = true;
        const ar = cards.find((c) => c.el.dataset.live);             // the AR piece faces us by the time the helix sits mid-screen
        if (ar) { const r = wall.getBoundingClientRect(), yc = window.scrollY + r.top + r.height / 2 - innerHeight / 2; st.s = L / 2 - ar.t + 1.1 * Math.max(0, yc - window.scrollY); }
        gsap.to(st, { open: 1, duration: 1.6, ease: 'expo.out' }); gsap.to(st, { wind: 0, duration: 2.6, ease: 'power3.out' }); }
    }, { rootMargin: '0px 0px -12% 0px' }).observe(wall);

    /* drag turns it; a drag is not a click */
    wall.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && e.button) return; drag = { x: e.clientX, t: performance.now(), id: e.pointerId }; moved = 0; vel = 0; });
    window.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x, now = performance.now(), ds = dx / 1.4;
      drag.x = e.clientX; moved += Math.abs(dx); st.s += ds;
      vel = Math.max(-2200, Math.min(2200, 0.6 * vel + 0.4 * (ds / Math.max(8, now - drag.t) * 1000))); drag.t = now;
      if (moved > 6) wall.classList.add('is-drag');
    });
    const up = (e) => { if (!drag || (e && e.pointerId !== drag.id)) return; drag = null; setTimeout(() => wall.classList.remove('is-drag'), 0); };
    window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    wall.addEventListener('click', (e) => { if (moved > 6) { e.stopPropagation(); e.preventDefault(); } }, true);

    cards.forEach((c) => {
      c.el.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'mouse' || drag) return; hover++; gsap.to(c, { k: 1, duration: 0.35, ease: 'power2.out' }); });
      c.el.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'mouse') return; hover = Math.max(0, hover - 1); gsap.to(c, { k: 0, duration: 0.5, ease: 'power2.out' }); });
      c.el.addEventListener('focus', () => {                           // a card reached by keyboard comes round to the front
        if (!c.el.matches(':focus-visible')) return;
        vel = 0; gsap.to(st, { s: st.s - where(c), duration: 0.9, ease: 'power3.out', overwrite: 'auto' });
      });
    });
  };

  window.Playground = function () {
    const RM = Site.RM;
    const base = 'https://framerusercontent.com/images/';
    const wall = document.querySelector('.wall');
    if (!wall) return;
    /* a page can show a few chosen pieces: data-pick="2,3,10" */
    const rows = wall.dataset.rows ? wall.dataset.rows.split('|').map((r) => r.split(',').map(Number)) : null;   /* home: data-rows="a,b|c,d" lays the pieces out in justified rows */
    const pick = rows ? rows.flat() : wall.dataset.pick ? wall.dataset.pick.split(',').map(Number) : PLAY.map((_, i) => i);
    const helix = wall.classList.contains('is-helix');
    const figs = [];
    const rowEls = rows ? rows.map(() => { const r = document.createElement('div'); r.className = 'wall-r'; wall.appendChild(r); return r; }) : null;
    const rowOf = rows ? rows.flatMap((r, k) => r.map(() => k)) : null;
    pick.forEach((i, n) => {
      const f = PLAY[i];
      const fig = document.createElement('figure');
      const wide = PLAY_AR[i] > 3;            /* tiny wide logo: sit it inside a calmer tile instead of blowing it up */
      fig.style.setProperty('--ar', wide ? 1.9 : PLAY_AR[i]);
      if (wide) fig.classList.add('is-contain');
      fig.dataset.i = n;
      fig.dataset.alt = PLAY_ALT[i];
      fig.tabIndex = 0;
      fig.setAttribute('role', 'button');
      fig.setAttribute('aria-label', rows ? PLAY_ALT[i] : TR('Open piece {n} of {total}: {alt}', { n: n + 1, total: pick.length, alt: PLAY_ALT[i] }));
      const gif = f.endsWith('.gif');
      const local = f.includes('/');          /* pieces kept with the site: assets/play/name.jpg and a smaller name-s.jpg for the wall */
      const src = local ? window.R + 'assets/' + (rows ? f : f.replace(/\.jpg$/, '-s.jpg')) : base + f + (gif ? '' : '?scale-down-to=' + (helix ? 512 : 1024));
      const full = local ? window.R + 'assets/' + f : base + f + (gif ? '' : '?scale-down-to=2048');
      if (helix) fig.dataset.cursor = TR('See all');
      if (f === 'play/gs-3d.jpg') { fig.dataset.live = window.R + 'assets/play/gs/index.html'; fig.dataset.cursor = TR('Open in 3D'); fig.classList.add('is-live'); }
      fig.innerHTML = `<img loading="lazy" decoding="async" alt="" draggable="false" src="${src}" data-full="${full}">`;
      if (fig.dataset.live) { const im = fig.querySelector('img'); const v = document.createElement('video'); v.src = window.R + 'assets/play/gs-3d.mp4?v=5'; v.poster = im.src; v.muted = true; v.loop = true; v.autoplay = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true'); v.className = im.className; v.style.cssText = 'display:block;width:100%;height:auto'; im.replaceWith(v); if (!matchMedia('(prefers-reduced-motion: reduce)').matches) v.play().catch(() => {}); else v.removeAttribute('autoplay'); }
      if (fig.dataset.live) fig.insertAdjacentHTML('beforeend', `<span class="live-tag mono"><i></i>${TR('AR · Play in 3D')}</span>`);
      (rowEls ? rowEls[rowOf[n]] : wall).appendChild(fig);
      figs.push(fig);
    });
    const end = document.createElement('i'); end.className = 'wall-end'; wall.appendChild(end);   /* keeps the last row from stretching */
    /* the last row: the row height moves within ±14% to the value that leaves it fullest, so one piece never sits alone */
    if (!helix && !rows) {
      const fit = () => {
        wall.style.removeProperty('--rh'); end.style.display = '';
        const cs = getComputedStyle(wall), raw = cs.getPropertyValue('--rh').trim();
        if (!raw || !figs.length) return;
        const W = wall.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), gap = parseFloat(cs.columnGap) || 8;
        let best = 1, bestFill = -1;
        for (const k of [1, 0.97, 1.03, 0.94, 1.06, 0.91, 1.09, 0.88, 1.12, 0.86, 1.14]) {
          wall.style.setProperty('--rh', 'calc(' + raw + ' * ' + k + ')');
          const top = figs[figs.length - 1].offsetTop;
          let w = 0, n = 0;
          for (let i = figs.length - 1; i >= 0 && figs[i].offsetTop === top; i--) { w += figs[i].offsetWidth; n++; }
          const fill = (w + (n - 1) * gap) / W;
          if (fill > bestFill + 0.02) { bestFill = fill; best = k; }
          if (fill > 0.9) break;
        }
        wall.style.setProperty('--rh', 'calc(' + raw + ' * ' + best + ')');
        if (bestFill > 0.86) end.style.display = 'none';
      };
      fit();
      let fitT = 0; window.addEventListener('resize', () => { clearTimeout(fitT); fitT = setTimeout(fit, 160); });
    }
    const pin = wall;
    /* pieces arrive row by row as the page reaches them */
    if (helix) Helix(wall, figs, RM);
    else if (!RM && window.ScrollTrigger && ScrollTrigger.batch) {
      gsap.set(figs, { autoAlpha: 0, y: 16 });
      ScrollTrigger.batch(figs, { start: 'top 94%', once: true, onEnter: (els) => gsap.to(els, { autoAlpha: 1, y: 0, duration: 0.7, ease: 'power2.out', stagger: 0.03, overwrite: true }) });
    }

    /* lightbox: one piece at a time, with its place in the set and a way on to the next */
    const lb = document.querySelector('.lightbox'), lbi = lb.querySelector('img'), count = lb.querySelector('.lb-count');
    const two = (n) => String(n).padStart(2, '0');
    let cur = -1, from = null;
    lb.setAttribute('data-lenis-prevent', '');
    lbi.addEventListener('load', () => { lb.classList.toggle('is-tall', lbi.naturalHeight > lbi.naturalWidth * 2.2); lb.scrollTop = 0; });   /* a very tall piece scrolls instead of shrinking */
    const show = (i) => {
      cur = (i + figs.length) % figs.length;
      lb.classList.remove('is-tall');
      lb.querySelectorAll('.lb-live').forEach((x) => x.remove());
      lbi.style.display = '';
      if (figs[cur].dataset.live) {
        lbi.removeAttribute('src'); lbi.style.display = 'none';
        const box = document.createElement('div'); box.className = 'lb-live';
        const fr = document.createElement('iframe'); fr.src = figs[cur].dataset.live; fr.title = figs[cur].dataset.alt; fr.allow = 'autoplay; fullscreen';
        const cap = document.createElement('p'); cap.className = 'lb-cap mono'; cap.textContent = TR('Christmas card for Great Spirit with an augmented reality experience: scan it with your phone and the illustration comes to life in 3D.');
        box.append(fr, cap); lbi.after(box);
      } else
      lbi.src = figs[cur].querySelector('img').dataset.full;
      lbi.alt = figs[cur].dataset.alt;
      count.textContent = two(cur + 1) + ' / ' + two(figs.length);
    };
    const open = (fig) => {
      from = fig; show(+fig.dataset.i); lb.hidden = false;
      Site.lenis && Site.lenis.stop();
      lb.querySelector('.lb-close').focus({ preventScroll: true });
    };
    const close = () => {
      lb.hidden = true; lb.classList.remove('is-tall'); lbi.removeAttribute('src'); cur = -1; lb.querySelectorAll('.lb-live').forEach((x) => x.remove());
      Site.lenis && Site.lenis.start();
      if (from) from.focus({ preventScroll: true });
    };
    /* on the home helix a card leads on to the whole Playground; only the AR piece opens where it is */
    const more = (helix || wall.dataset.more) && wall.closest('section') && wall.closest('section').querySelector('.play-more');
    const go = (fig) => { if (more && !fig.dataset.live) location.href = more.href; else open(fig); };
    pin.addEventListener('click', (e) => { const fig = e.target.closest('figure'); if (fig) go(fig); });
    pin.addEventListener('keydown', (e) => { const fig = e.target.closest('figure'); if (fig && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); go(fig); } });
    lb.addEventListener('click', (e) => {
      if (e.target.closest('.lb-prev')) show(cur - 1);
      else if (e.target.closest('.lb-next')) show(cur + 1);
      else close();
    });
    window.addEventListener('keydown', (e) => {
      if (lb.hidden) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') show(cur - 1);
      else if (e.key === 'ArrowRight') show(cur + 1);
      else if (e.key === 'Tab') {            /* keep focus inside while it is open */
        const f = [...lb.querySelectorAll('button')], first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  };
})();
