/* Banessa Millet — shared behaviour: smooth scroll, cursor, page curtain, reveals */
/* languages: TR() returns the string in the page's language (assets/i18n-*.js), R is the way back to the site root */
window.TR = (s, v) => { let r = (window.I18N && window.I18N[s]) || s; if (v) for (const k in v) r = r.split('{' + k + '}').join(v[k]); return r; };
window.R = document.documentElement.dataset.root || '';
(function () {
  const TR = window.TR;
  const motionReady = Boolean(window.gsap && window.ScrollTrigger);
  const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches || !motionReady;
  const S = (window.Site = { RM, lenis: null, motionReady });
  document.documentElement.classList.toggle('reduced-motion', RM);

  // Keep the readable, native page usable when an animation CDN is unavailable.
  // Case scripts share this small animation interface; the fallback never hides content.
  if (!motionReady) {
    document.documentElement.classList.add('no-motion-engine');
    const noop = () => {};
    const chain = { to() { return this; }, from() { return this; }, fromTo() { return this; }, set() { return this; } };
    window.gsap = { registerPlugin: noop, defaults: noop, set: noop, to: noop, from: noop, fromTo: noop,
      timeline: () => Object.create(chain), parseEase: () => (value) => value,
      quickTo: () => noop, ticker: { add: noop, lagSmoothing: noop },
      utils: { clamp: (min, max, value) => value == null ? (v) => Math.min(max, Math.max(min, v)) : Math.min(max, Math.max(min, value)) } };
    window.ScrollTrigger = { create: () => ({ kill: noop }), refresh: noop, update: noop };
  } else {
    gsap.registerPlugin(ScrollTrigger);
    gsap.defaults({ ease: 'expo.out', duration: 1 });
  }
  const unmodified = (event) => !event.defaultPrevented && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
  const main = document.querySelector('main');
  if (main) {
    if (!main.id) main.id = 'main-content';
    main.setAttribute('tabindex', '-1');
    const skip = document.createElement('a');
    skip.className = 'skip-link'; skip.href = '#' + main.id; skip.textContent = TR('Skip to content');
    document.body.prepend(skip);
  }

  /* smooth scroll */
  if (!RM && window.Lenis) {
    const lenis = (S.lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 1 }));
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  S.scrollTo = (target, opts) => {
    if (S.lenis) S.lenis.scrollTo(target, Object.assign({ duration: 1.6 }, opts));
    else {
      const element = typeof target === 'string' ? document.querySelector(target) : target;
      const top = typeof target === 'number' ? target : element ? element.getBoundingClientRect().top + window.scrollY + (opts?.offset || 0) : null;
      if (top != null) window.scrollTo({ top, behavior: RM ? 'instant' : 'smooth' });
    }
  };
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || !unmodified(e) || a.hasAttribute('download')) return;
    const id = a.getAttribute('href');
    if (id.length < 2) { e.preventDefault(); return; }
    const el = document.getElementById(decodeURIComponent(id.slice(1)));
    if (!el) return;
    e.preventDefault();
    S.scrollTo(id === '#top' ? 0 : el);
    if (location.hash !== id) history.pushState(null, '', id);
    if (a.classList.contains('skip-link')) el.focus({ preventScroll: true });
  });

  /* cursor */
  const cur = document.querySelector('.cursor');
  if (cur && motionReady && window.matchMedia('(hover:hover)').matches) {
    const label = cur.querySelector('span');
    const xTo = gsap.quickTo(cur, 'x', { duration: 0.35, ease: 'power3.out' });
    const yTo = gsap.quickTo(cur, 'y', { duration: 0.35, ease: 'power3.out' });
    window.addEventListener('pointermove', (e) => { xTo(e.clientX); yTo(e.clientY); }, { passive: true });
    const sync = (e) => {
      const t = e.target.closest && e.target.closest('[data-cursor]');
      cur.classList.toggle('is-label', !!t);
      if (t) label.textContent = t.dataset.cursor;
    };
    document.addEventListener('pointerover', sync);
    S.cursorRefresh = () => { const el = document.querySelector('[data-cursor]:hover'); if (el) label.textContent = el.dataset.cursor; };
  }

  /* curtain */
  const curtain = document.querySelector('.curtain');
  S.open = (cb) => {
    if (!curtain || !motionReady) { if (curtain) curtain.style.transform = 'scaleY(0)'; return cb && cb(); }
    gsap.to(curtain, { scaleY: 0, duration: RM ? 0 : 0.55, ease: 'power3.inOut', transformOrigin: 'top', onComplete: cb });
  };
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a || !unmodified(e) || a.hasAttribute('download') || (a.target && a.target !== '_self') || !motionReady || !curtain) return;
    const href = a.getAttribute('href');
    if (!href || href.startsWith('#')) return;
    const destination = new URL(href, location.href);
    if (!['http:', 'https:'].includes(destination.protocol) || destination.origin !== location.origin) return;
    e.preventDefault();
    gsap.set(curtain, { transformOrigin: 'bottom' });
    gsap.to(curtain, { scaleY: 1, duration: RM ? 0 : 0.35, ease: 'power3.inOut', onComplete: () => (window.location.href = href) });
  });
  window.addEventListener('pageshow', (e) => { if (e.persisted) gsap.set(curtain, { scaleY: 0 }); });

  /* copy e-mail */
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-copy]');
    if (!b) return;
    const out = document.querySelector('.end-copied, .copied');
    const done = (ok) => { if (out) { out.textContent = ok ? 'Copied!' : b.dataset.copy; setTimeout(() => (out.textContent = ''), 2200); } };
    navigator.clipboard ? navigator.clipboard.writeText(b.dataset.copy).then(() => done(true), () => done(false)) : done(false);
  });

  /* mailto links: open the mail app if there is one, and always copy the address, so the click never does nothing */
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="mailto:"]');
    if (!a || a.dataset.busy) return;
    const addr = a.getAttribute('href').slice(7).split('?')[0];
    const label = a.innerHTML;
    const show = (t) => { a.dataset.busy = 1; a.textContent = t; setTimeout(() => { a.innerHTML = label; delete a.dataset.busy; }, 2600); };
    navigator.clipboard ? navigator.clipboard.writeText(addr).then(() => show(TR('Email copied: {a}', { a: addr })), () => show(addr)) : show(addr);
  });

  /* split a block into masked lines (by <br> or .line already in markup) */
  S.lines = (root = document) => {
    root.querySelectorAll('[data-lines]').forEach((el) => {
      if (el.dataset.done) return;
      el.dataset.done = 1;
      const parts = el.innerHTML.split(/<br\s*\/?>/i);
      el.innerHTML = parts.map((p) => `<span class="line"><span>${p}</span></span>`).join('');
    });
  };

  /* generic scroll reveals */
  S.reveals = (root = document) => {
    S.lines(root);
    if (RM) return;
    root.querySelectorAll('[data-reveal]').forEach((el) => {
      const inner = el.querySelectorAll('.line > span');
      if (inner.length) {
        gsap.from(inner, { yPercent: 108, duration: 1.15, stagger: 0.08, scrollTrigger: { trigger: el, start: 'top 88%' } });
      } else {
        gsap.from(el, { y: 36, autoAlpha: 0, duration: 1.1, scrollTrigger: { trigger: el, start: 'top 90%' } });
      }
    });
    root.querySelectorAll('[data-clip]').forEach((el) => {
      const m = el.firstElementChild;
      if (el.closest('.case')) return; // handled by home.js
      gsap.fromTo(el, { clipPath: 'inset(12% 6% 12% 6%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 86%' } });
      if (m) gsap.fromTo(m, { scale: 1.18 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  };

  /* nav: blends by default; over saturated colour it takes a solid tone instead (no accidental hues) */
  const nav = document.querySelector('.nav');
  const tones = [...document.querySelectorAll('[data-nav]')];
  if (nav && tones.length) {
    let cur = null;
    const sync = () => {
      const y = 34; let hit = null;
      for (const el of tones) { const r = el.getBoundingClientRect(); if (r.top <= y && r.bottom > y) hit = el; }
      if (hit === cur) return; cur = hit;
      nav.style.mixBlendMode = hit ? 'normal' : '';
      nav.style.color = hit ? hit.dataset.nav : '';
    };
    window.addEventListener('scroll', sync, { passive: true }); window.addEventListener('resize', sync); sync();
  }

  /* live clock, Barcelona */
  const clock = document.querySelector('.clock');
  if (clock) {
    const f = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Madrid', timeZoneName: 'short' });
    const tick = () => (clock.textContent = f.format(new Date()));
    tick(); setInterval(tick, 20000);
  }

  /* ───────── orientation: nav behaviour, menu, works index, case dock ─────────
     One list of works feeds the menu, the index on the home and the "next" of every case. */
  const base = ((document.querySelector('.nav-brand') || {}).getAttribute ? document.querySelector('.nav-brand').getAttribute('href') : 'index.html').replace('index.html', '');
  const home = base + 'index.html';
  /* the page we are on, by name: works with work/x.html locally and /work/x on the host */
  const here = location.pathname.split('/').pop().replace(/\.html$/, '');
  const pad = (n) => String(n).padStart(2, '0');
  const mk = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  S.WORKS = [
    { t: 'Asirox', k: 'Rebrand', h: 'work/asirox.html' },
    { t: 'Hysteria in Boothill', k: 'PortAventura World · Launch identity', h: 'work/hysteria.html' },
    { t: 'Marea', k: 'Campaign', h: 'work/marea.html' },
    { t: 'Munich', k: 'Three campaigns', h: 'work/munich.html' },
    { t: 'Danone', k: 'Yogurterías · Four summer campaigns', h: 'work/danone.html' },
    { t: 'Mintknight', k: 'Brand identity', h: 'work/mintknight.html' },
  ];
  /* after the six: the cases listed under "More projects" on the home */
  S.MORE = [
    { t: 'Hoy Voy', h: 'work/hoyvoy.html' },
    { t: 'Aquilea', h: 'work/aquilea.html' },
  ];
  /* the way through the cases is one circle: the six, then the two, then back to the first */
  S.ROUTE = S.WORKS.concat(S.MORE);

  /* nav: out of the way while you read down, back on a solid bar the moment you scroll up */
  if (nav) {
    let ly = window.scrollY, acc = 0;
    window.addEventListener('scroll', () => {
      const y = window.scrollY, d = y - ly; ly = y;
      if (y < 80) { nav.classList.remove('is-hidden', 'is-solid'); acc = 0; return; }
      acc = (d > 0) === (acc > 0) ? acc + d : d;
      if (acc > 40) nav.classList.add('is-hidden');
      else if (acc < -24) { nav.classList.remove('is-hidden'); nav.classList.add('is-solid'); }
    }, { passive: true });

    /* menu (small screens): every destination on one screen */
    const btn = mk('button', 'nav-menu', TR('Menu')); btn.type = 'button'; btn.setAttribute('aria-expanded', 'false');
    nav.appendChild(btn);
    const menu = mk('div', 'menu');
    menu.id = 'site-menu';
    menu.setAttribute('role', 'dialog');
    menu.setAttribute('aria-modal', 'true');
    menu.setAttribute('aria-label', TR('Site navigation'));
    menu.setAttribute('aria-hidden', 'true');
    menu.inert = true;
    btn.setAttribute('aria-controls', menu.id);
    menu.setAttribute('data-lenis-prevent', '');
    menu.innerHTML =
      '<div class="menu-top mono"><a href="' + base + 'index.html"><b>Banessa Millet</b></a><button type="button" class="menu-close">' + TR('Close') + '</button></div>' +
      '<div class="menu-body"><p class="mono">' + TR('Works') + '</p><ol>' +
      S.WORKS.concat(S.MORE).map((w, i) => '<li><a href="' + base + w.h + '"' + (here && w.h === 'work/' + here + '.html' ? ' aria-current="page"' : '') + '><span class="mono">' + pad(i + 1) + '</span><b>' + w.t + '</b></a></li>').join('') +
      '</ol></div>' +
      '<div class="menu-foot mono"><a href="' + base + 'playground.html">Playground</a><a href="' + base + 'profile.html">' + TR('Profile') + '</a><a href="' + home + '#contact">' + TR('Contact') + '</a><a href="' + new URL('assets/BanessaMillet_CV_SeniorArtDirector.pdf', document.querySelector('script[src*="site.js"]').src.replace(/assets\/site\.js.*$/, '')).href + '" download>CV</a>' + (document.querySelector('.nav-lang') ? '<span class="menu-lang">' + document.querySelector('.nav-lang').innerHTML + '</span>' : '') + '</div>';
    document.body.appendChild(menu);
    let previousFocus = null, hiddenSiblings = [], previousOverflow = '', menuScrollY = 0;
    const setMenu = (on) => {
      if (menu.classList.contains('on') === on) return;
      menu.classList.toggle('on', on); btn.setAttribute('aria-expanded', String(on));
      menu.setAttribute('aria-hidden', String(!on)); menu.inert = !on;
      if (on) {
        previousFocus = document.activeElement;
        menuScrollY = window.scrollY;
        if (S.lenis) S.lenis.stop();
        previousOverflow = document.body.style.overflow;
        hiddenSiblings = [...document.body.children].filter((el) => el !== menu && el.tagName !== 'SCRIPT').map((el) => [el, el.inert]);
        hiddenSiblings.forEach(([el]) => { el.inert = true; });
        document.body.style.overflow = 'hidden';
        menu.getBoundingClientRect();
        menu.querySelector('.menu-close').focus({ preventScroll: true });
        requestAnimationFrame(() => { if (menu.classList.contains('on')) menu.querySelector('.menu-close').focus({ preventScroll: true }); });
      } else {
        hiddenSiblings.forEach(([el, wasInert]) => { el.inert = wasInert; });
        hiddenSiblings = [];
        document.body.style.overflow = previousOverflow;
        if (S.lenis) { S.lenis.start(); S.lenis.scrollTo(menuScrollY, { immediate: true, force: true }); }
        else window.scrollTo({ top: menuScrollY, behavior: 'instant' });
        const restore = previousFocus?.isConnected && previousFocus !== document.body ? previousFocus : btn;
        restore.focus({ preventScroll: true });
      }
    };
    btn.addEventListener('click', () => setMenu(true));
    menu.addEventListener('click', (e) => { if (e.target.closest('.menu-close, a')) setMenu(false); });
    window.addEventListener('keydown', (e) => {
      if (!menu.classList.contains('on')) return;
      if (e.key === 'Escape') { e.preventDefault(); setMenu(false); }
      if (e.key === 'Tab') {
        const focusable = [...menu.querySelectorAll('a[href], button:not([disabled])')];
        const first = focusable[0], last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    window.matchMedia('(min-width:761px)').addEventListener('change', (e) => { if (e.matches) setMenu(false); });
  }

  /* home: all the works on one screen before the full-screen panels */
  const wh = document.querySelector('.works-head');
  if (wh) {
    const ol = mk('ol', 'widx');
    ol.innerHTML = S.WORKS.map((w, i) => '<li><a href="' + w.h + '" data-cursor="' + TR('View case') + '"><span class="mono">' + pad(i + 1) + '</span><b>' + w.t + '</b><span class="mono">' + TR(w.k) + '</span><i>↗</i></a></li>').join('');
    wh.appendChild(ol);
  }

  /* case dock: where you are in the case, and the way out */
  if (document.body.classList.contains('case-page')) {
    const build = () => {
      const chapters = [];
      let k = 0;
      document.querySelectorAll('[data-chapter], .c-ch > .mono, .c-split-t .mono').forEach((e) => {
        let n = null, name = null, el = e;
        if (e.dataset.chapter) { name = e.dataset.chapter; n = e.dataset.n || null; }
        else {
          const m = e.textContent.match(/^\s*(\d\d)\s+—\s+(.+)$/);
          if (!m) return;
          n = m[1]; name = m[2].trim(); el = e.closest('.c-ch') || e.parentElement;
        }
        if (n && /^\d+$/.test(n)) k = +n; else if (!n) { k += 1; n = pad(k); }
        chapters.push({ el, name, n });
      });
      if (!chapters.length) return;
      const i0 = S.ROUTE.findIndex((w) => here && w.h === 'work/' + here + '.html');
      const next = S.ROUTE[(i0 + 1) % S.ROUTE.length];
      const dock = mk('nav', 'dock mono');
      dock.setAttribute('aria-label', TR('Case navigation'));
      dock.innerHTML =
        '<a class="dock-back" href="' + base + 'index.html#works" aria-label="' + TR('All works') + '">←<span>' + TR('Works') + '</span></a>' +
        '<button type="button" class="dock-now" aria-expanded="false"><span class="dock-n"></span><span class="dock-t"></span><i>▾</i></button>' +
        '<ol class="dock-list">' + chapters.map((c, i) => '<li><button type="button" data-i="' + i + '"><span>' + c.n + '</span>' + c.name + '</button></li>').join('') + '</ol>' +
        '<a class="dock-next" href="' + base + next.h + '"><span>' + TR('Next') + '</span>' + next.t + ' →</a><i class="dock-bar"></i>';
      document.body.appendChild(dock);
      const btns = [...dock.querySelectorAll('.dock-list button')], now = dock.querySelector('.dock-now');
      const nN = dock.querySelector('.dock-n'), nT = dock.querySelector('.dock-t'), bar = dock.querySelector('.dock-bar');
      const stop = document.querySelector('.c-next') || document.querySelector('.foot');
      let cur = -1, raf = 0;
      const sync = () => {
        raf = 0;
        const vh = window.innerHeight, y = window.scrollY, max = document.documentElement.scrollHeight - vh;
        bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0).toFixed(4) + ')';
        let a = 0;
        chapters.forEach((c, i) => { if (c.el.getBoundingClientRect().top <= vh * 0.5) a = i; });
        const show = y > vh * 0.5 && (!stop || stop.getBoundingClientRect().top > vh * 0.8);
        dock.classList.toggle('on', show);
        if (!show) dock.classList.remove('open');
        if (a !== cur) {
          cur = a;
          btns.forEach((b, i) => b.classList.toggle('on', i === a));
          nN.textContent = chapters[a].n; nT.textContent = chapters[a].name;
        }
      };
      const req = () => { if (!raf) raf = requestAnimationFrame(sync); };
      window.addEventListener('scroll', req, { passive: true }); window.addEventListener('resize', req); sync();
      /* wide screens: when the chapter names do not fit, fold them into the current chapter, as on a phone */
      const fit = () => {
        dock.classList.remove('is-tight'); now.style.minWidth = '';
        if (window.innerWidth <= 1180 || dock.scrollWidth <= dock.clientWidth + 1) return;
        dock.classList.add('is-tight');
        const kn = nN.textContent, kt = nT.textContent; let w = 0;
        chapters.forEach((c) => { nN.textContent = c.n; nT.textContent = c.name; w = Math.max(w, now.offsetWidth); });
        nN.textContent = kn; nT.textContent = kt; now.style.minWidth = w + 'px';
      };
      window.addEventListener('resize', fit); fit();
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
      dock.addEventListener('click', (e) => {
        const b = e.target.closest('.dock-list button');
        if (b) { dock.classList.remove('open'); now.setAttribute('aria-expanded', 'false'); S.scrollTo(chapters[+b.dataset.i].el, { offset: -90 }); return; }
        if (e.target.closest('.dock-now')) { const on = dock.classList.toggle('open'); now.setAttribute('aria-expanded', String(on)); }
      });
    };
    document.readyState === 'complete' ? setTimeout(build, 0) : window.addEventListener('load', () => setTimeout(build, 0));
  }
})();

/* arrows as text, never emoji: iOS draws ↗ as a blue emoji tile unless told otherwise */
(() => {
  const VS = '︎', RX = /([←-↙])(?!︎)/g;
  const fix = (root) => {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n; (n = w.nextNode());) if (/[←-↙]/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(RX, '$1' + VS);
  };
  const run = () => fix(document.body);
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', run) : run();
  new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((n) => { if (n.nodeType === 1) fix(n); else if (n.nodeType === 3 && RX.test(n.nodeValue)) { RX.lastIndex = 0; n.nodeValue = n.nodeValue.replace(RX, '$1' + VS); } RX.lastIndex = 0; }))).observe(document.body, { childList: true, subtree: true });
})();
