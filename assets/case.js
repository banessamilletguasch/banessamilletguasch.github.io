/* Banessa Millet — case pages */
(function () {
  const { RM } = Site;
  const boot = () => {
    Site.reveals();

    /* hero: image eases out of a slight push as the page opens, then drifts on scroll */
    const hero = document.querySelector('.c-hero');
    const himg = hero && hero.querySelector('.c-hero-media img');
    const tl = gsap.timeline({ delay: 0.15 });
    if (!RM && hero) {
      tl.fromTo(himg, { scale: 1.2 }, { scale: 1.04, duration: 2.2, ease: 'expo.out' }, 0)
        .from(hero.querySelectorAll('.c-title .line > span'), { yPercent: 108, duration: 1.25, stagger: 0.09 }, 0.35)
        .from(['.c-hero-top', '.c-sub', '.c-scroll'], { autoAlpha: 0, duration: 0.9, stagger: 0.06, ease: 'power2.out' }, 0.8);
      gsap.to(hero.querySelector('.c-hero-media'), { yPercent: 14, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to(hero.querySelectorAll('.c-title'), { yPercent: -30, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
    }
    Site.open();

    /* thesis: words light up as you read */
    const q = document.querySelector('.c-quote');
    if (q && !RM) {
      q.innerHTML = q.textContent.trim().split(/\s+/).map((w) => `<span class="w">${w}</span>`).join(' ');
      const ws = [...q.querySelectorAll('.w')];
      gsap.set(ws, { opacity: 0.16 });
      ScrollTrigger.create({
        trigger: q, start: 'top 80%', end: 'bottom 55%', scrub: true,
        onUpdate: (st) => { const k = st.progress * ws.length; ws.forEach((w, i) => (w.style.opacity = i < k ? 1 : 0.16)); },
      });
    }

    /* duo: the two frames travel at different speeds */
    document.querySelectorAll('.c-duo').forEach((d) => {
      const f = d.querySelectorAll('figure');
      if (RM || f.length < 2 || window.innerWidth < 760) return;
      gsap.to(f[1], { y: '-14vh', ease: 'none', scrollTrigger: { trigger: d, start: 'top bottom', end: 'bottom top', scrub: true } });
    });

    /* pinned horizontal gallery */
    document.querySelectorAll('.c-gal').forEach((g) => {
      const pin = g.querySelector('.c-gal-pin'), track = g.querySelector('.c-gal-track');
      const count = g.querySelector('.c-gal-count');
      const figs = track.querySelectorAll('figure');
      if (RM) {
        track.tabIndex = 0;
        track.setAttribute('role', 'region');
        track.setAttribute('aria-label', TR('Project image gallery. Scroll horizontally to explore.'));
        const update = () => {
          if (!count || !figs.length) return;
          const left = track.getBoundingClientRect().left;
          const index = [...figs].reduce((best, figure, i) => Math.abs(figure.getBoundingClientRect().left - left) < Math.abs(figs[best].getBoundingClientRect().left - left) ? i : best, 0);
          count.textContent = String(index + 1).padStart(2, '0') + ' / ' + String(figs.length).padStart(2, '0');
        };
        track.addEventListener('scroll', update, { passive: true });
        update();
        return;
      }
      const dist = () => Math.max(0, track.scrollWidth - window.innerWidth);
      gsap.to(track, {
        x: () => -dist(), ease: 'none',
        scrollTrigger: {
          trigger: pin, pin: true, start: 'top top', end: () => '+=' + dist(), scrub: RM ? true : 0.7, invalidateOnRefresh: true,
          onUpdate: (st) => { if (count) count.textContent = String(Math.min(figs.length, 1 + Math.floor(st.progress * figs.length))).padStart(2, '0') + ' / ' + String(figs.length).padStart(2, '0'); },
        },
      });
    });

    /* loop videos only while visible */
    const io = new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause())), { threshold: 0.15 });
    document.querySelectorAll('video[data-loop]').forEach((v) => {
      if (RM) { v.autoplay = false; v.pause(); v.controls = true; }
      else io.observe(v);
    });

    ScrollTrigger.refresh();
  };
  document.readyState === 'complete' ? boot() : window.addEventListener('load', boot);
})();
