/* Banessa Millet — Danone
   Three of the four summers kept their pencil layout. Those posters start as the sketch
   and wipe to the final image while they cross the screen. */
(function () {
  const { RM } = Site;
  const boot = () => {
    document.querySelectorAll('.dn-wipe').forEach((w) => {
      if (RM) return;                                   // reduced motion: the final poster, still
      const set = (p) => { w.style.setProperty('--p', (p * 100).toFixed(2) + '%'); w.style.setProperty('--o', p > 0.005 && p < 0.995 ? 1 : 0); };
      set(0);
      const pair = w.parentNode, stuck = getComputedStyle(w).position === 'sticky';
      /* desktop: the sketch arrives, holds a moment and wipes to the poster while it stays pinned.
         The hold is a fifth of the screen, so the reading never stalls. */
      if (stuck) {
        const hold = () => { pair.style.minHeight = getComputedStyle(w).position === 'sticky' ? (w.offsetHeight + Math.round(innerHeight * 0.2)) + 'px' : ''; };
        hold(); ScrollTrigger.addEventListener('refreshInit', hold);
        ScrollTrigger.create({ trigger: pair, start: 'top 38%', end: () => 'bottom ' + Math.round(parseFloat(getComputedStyle(w).top) + w.offsetHeight + 60) + 'px', scrub: 0.6, invalidateOnRefresh: true, onUpdate: (st) => set(st.progress) });
      }
      else ScrollTrigger.create({ trigger: w, start: 'top 40%', end: 'bottom 45%', scrub: 0.5, onUpdate: (st) => set(st.progress) });
    });
    ScrollTrigger.refresh();
  };
  document.readyState === 'complete' ? boot() : window.addEventListener('load', boot);
})();
