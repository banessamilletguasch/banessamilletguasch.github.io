/* Asirox — scroll turns the old logo into the new one.
   The new letters start tight and heavy, then open up and thin out: the two changes of the redesign. */
(function () {
  const { RM } = Site;
  const boot = () => {
    const sec = document.querySelector('.ax-mark');
    if (!sec || RM) return;
    sec.classList.add('is-live');
    const before = sec.querySelector('.ax-before'), after = sec.querySelector('.ax-after');
    const ls = [...after.querySelectorAll('.ax-l')], notes = [...sec.querySelectorAll('.ax-notes li')];
    const count = sec.querySelector('.ax-count');
    const mid = 383;
    const heavy = ls.filter((l) => !l.classList.contains('is-reg'));
    gsap.set(ls, { x: (i, el) => (mid - +el.dataset.c) * 0.075 });
    gsap.set(heavy, { stroke: 'currentColor', strokeWidth: 5, strokeLinejoin: 'round' });
    gsap.set(after, { autoAlpha: 0 });
    const tl = gsap.timeline({ defaults: { ease: 'none' } })
      .to(after, { autoAlpha: 1, duration: 0.8 }, 0.5)
      .to(before, { opacity: 0.28, duration: 0.8 }, 0.5)
      .to(ls, { x: 0, duration: 0.7, ease: 'power2.inOut' }, 1.35)
      .to(heavy, { strokeWidth: 0, duration: 0.7, ease: 'power2.inOut' }, 1.95)
      .to(before, { opacity: 0, duration: 0.5 }, 1.95)
      .to({}, { duration: 0.6 }, 2.65);
    const marks = [1.35, 1.95, 2.3, 2.6];   /* when each note lights up, on the timeline */
    ScrollTrigger.create({
      trigger: sec, start: 'top top', end: 'bottom bottom', scrub: 0.6, animation: tl,
      onUpdate: () => {
        const t = tl.time();
        sec.classList.toggle('is-after', t > 1.1);
        if (count) count.textContent = t > 1.1 ? '02 / 02' : '01 / 02';
        notes.forEach((n, i) => n.classList.toggle('is-on', t >= marks[i]));
      },
    });
    ScrollTrigger.refresh();
  };
  document.readyState === 'complete' ? boot() : window.addEventListener('load', boot);
})();

/* Sales deck and web: the lead slide and the browser tip up towards the reader, and the wall of slides drifts as the page scrolls. */
(function () {
  const { RM } = Site;
  const boot = () => {
    if (RM || !document.querySelector('.ax-web')) return;
    document.querySelectorAll('.ax-tilt').forEach((el) => {
      gsap.fromTo(el, { rotateX: 26, scale: 0.84, y: 40 }, {
        rotateX: 0, scale: 1, y: 0, ease: 'none',
        scrollTrigger: { trigger: el, start: 'top 96%', end: 'top 18%', scrub: 0.5 },
      });
    });
    const wall = document.querySelector('.ax-wall');
    if (wall) {
      const drift = [];
      wall.querySelectorAll('.ax-wall-col').forEach((col, i) => {
        const d = i % 2 ? 1 : -1;
        // scroll moves each column against its neighbour
        gsap.fromTo(col, { yPercent: -16 * d }, {
          yPercent: 16 * d, ease: 'none',
          scrollTrigger: { trigger: wall, start: 'top bottom', end: 'bottom top', scrub: 0.6 },
        });
        // and the wall keeps drifting on its own while it is on screen
        drift.push(gsap.fromTo(col, { y: -3.2 * d + 'vw' }, {
          y: 3.2 * d + 'vw', duration: 9 + i * 1.3, ease: 'sine.inOut', yoyo: true, repeat: -1, paused: true,
        }));
      });
      ScrollTrigger.create({
        trigger: wall, start: 'top bottom', end: 'bottom top',
        onToggle: (self) => drift.forEach((t) => (self.isActive ? t.play() : t.pause())),
      });
    }
    document.querySelectorAll('.ax-row').forEach((row) => {
      gsap.from(row.children, {
        y: 40, autoAlpha: 0, duration: 0.9, ease: 'power3.out', stagger: 0.1,
        scrollTrigger: { trigger: row, start: 'top 86%' },
      });
    });
    ScrollTrigger.refresh();
    // images above load late; measure again once they have their height
    let t; document.querySelectorAll('img[loading="lazy"]').forEach((im) => {
      if (!im.complete) im.addEventListener('load', () => { clearTimeout(t); t = setTimeout(() => ScrollTrigger.refresh(), 200); }, { once: true });
    });
  };
  document.readyState === 'complete' ? boot() : window.addEventListener('load', boot);
})();

/* The launches index: the name of the launch whose pieces are on screen lights up. */
(function () {
  const ix = document.querySelectorAll('.ax-launch-ix li'), gs = document.querySelectorAll('.ax-launch [data-launch]');
  if (!ix.length || !gs.length || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    const n = +e.target.dataset.launch; ix.forEach((li, i) => li.classList.toggle('is-on', i === n));
  }), { rootMargin: '-42% 0px -42% 0px' });
  gs.forEach((g) => io.observe(g));
})();
