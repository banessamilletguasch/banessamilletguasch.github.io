/* Banessa Millet — Aquilea. Every spot is a poster until it is played; then the film loads in its place (YouTube, privacy mode).
   Opened from disk (file://) YouTube refuses to embed, so the spot opens on YouTube instead. */
(function () {
  /* Every film is a poster until it is played; then it opens in the screening room (YouTube, privacy mode).
     Opened from disk (file://) YouTube refuses to embed, so the film opens on YouTube instead. */
  var T = function (s) { return (window.I18N && window.I18N[s]) || s; };
  var local = location.protocol === 'file:', modal = null, stage, title, closeBtn, last = null;
  function lenis(on) { var l = window.Site && window.Site.lenis; if (l) { on ? l.start() : l.stop(); } }
  function close() {
    if (!modal || !modal.classList.contains('is-on')) return;
    modal.classList.remove('is-on'); stage.innerHTML = ''; lenis(true);
    document.documentElement.style.overflow = '';
    if (last) last.focus({ preventScroll: true });
  }
  function build() {
    modal = document.createElement('div'); modal.className = 'aq-modal'; modal.setAttribute('role', 'dialog'); modal.setAttribute('aria-modal', 'true'); modal.setAttribute('data-lenis-prevent', '');
    modal.innerHTML = '<div class="aq-modal-top mono"><span></span><button type="button">' + T('Close ✕') + '</button></div><div class="aq-stage"></div>';
    title = modal.querySelector('span'); closeBtn = modal.querySelector('button'); stage = modal.querySelector('.aq-stage');
    closeBtn.addEventListener('click', close);
    modal.addEventListener('click', function (e) { if (e.target === modal) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); if (e.key === 'Tab' && modal.classList.contains('is-on')) { e.preventDefault(); var fr = stage.querySelector('iframe'); (document.activeElement === closeBtn && fr ? fr : closeBtn).focus(); } });
    document.body.appendChild(modal);
  }
  var play = T('Play');
  [].forEach.call(document.querySelectorAll('.aq-spot > button[data-yt]'), function (b) {
    var name = (b.querySelector('.aq-pl') || b).textContent.trim();
    if (!b.hasAttribute('aria-label')) b.setAttribute('aria-label', play + ': Aquilea, ' + name);
    b.addEventListener('click', function () {
      var id = b.dataset.yt;
      if (local) { window.open('https://www.youtube.com/watch?v=' + id, '_blank', 'noopener'); return; }
      if (!modal) build();
      last = b; title.textContent = 'Aquilea · ' + name; modal.setAttribute('aria-label', 'Aquilea ' + name);
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0&modestbranding=1&playsinline=1';
      f.title = 'Aquilea ' + name; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true;
      stage.innerHTML = ''; stage.appendChild(f);
      lenis(false); document.documentElement.style.overflow = 'hidden';
      modal.classList.add('is-on'); closeBtn.focus({ preventScroll: true });
    });
  });
})();

/* The header: the films rise into the yellow one row after the other; the drift itself is CSS. */
(function () {
  if (!window.gsap) return;
  gsap.config({ nullTargetWarn: false });
  var rows = document.querySelectorAll('.aq-hero .aq-reel-row'); if (!rows.length) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  gsap.from(rows, { yPercent: 24, autoAlpha: 0, duration: 1.5, ease: 'expo.out', stagger: .14, delay: .4 });
})();
(function(){
  var vs=document.querySelectorAll('.aq-vids video');if(!vs.length)return;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){vs.forEach(function(v){v.controls=true});return}
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var p=e.target.play();if(p&&p.catch)p.catch(function(){})}else e.target.pause()})},{threshold:.35});
  vs.forEach(function(v){io.observe(v)});
})();

/* The code in motion: the petals (cut from the real artwork) leave the pack and land where they sit in the finished frame.
   Plays each time the frame comes into view. With reduced motion the finished frame is shown and nothing moves. */
(function () {
  var live = document.querySelector('.aq-live');
  if (!live) return;
  var end = live.querySelector('.aq-live-end'), ps = [].slice.call(live.querySelectorAll('.aq-petal'));
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !window.gsap || !('IntersectionObserver' in window)) { end.style.opacity = 1; return; }
  var ox = +live.dataset.ox, oy = +live.dataset.oy, tl = null, seen = false;
  function build() {
    var W = live.clientWidth, H = live.clientHeight, t = gsap.timeline({ paused: true });
    t.set(end, { opacity: 0 }, 0);
    ps.forEach(function (p, i) {
      var dx = (ox - +p.dataset.cx) / 100 * W, dy = (oy - +p.dataset.cy) / 100 * H;
      var at = 0.35 + i * 0.09, d = 1.25 + (i % 4) * 0.1, spin = (i % 2 ? -1 : 1) * (150 + i * 11);
      t.set(p, { x: dx, y: dy, scale: 0.1, rotation: spin, opacity: 0 }, 0)
        .to(p, { opacity: 1, duration: 0.16, ease: 'none' }, at)
        .to(p, { x: 0, duration: d, ease: 'power1.inOut' }, at)
        .to(p, { y: 0, duration: d, ease: 'power3.out' }, at)
        .to(p, { scale: 1, rotation: 0, duration: d, ease: 'power2.out' }, at);
    });
    t.to(end, { opacity: 1, duration: 0.8, ease: 'power1.inOut' }, t.duration() - 0.25);
    return t;
  }
  live._build = build;
  new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.intersectionRatio >= 0.55 && !seen) { seen = true; if (tl) tl.kill(); tl = build(); tl.play(0); }
      else if (e.intersectionRatio === 0 && seen) { seen = false; if (tl) tl.pause(0); }
    });
  }, { threshold: [0, 0.55] }).observe(live);
})();
