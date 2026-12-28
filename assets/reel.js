/* Banessa Millet — Reel
   Banessa's own edit, conformed frame for frame at 1920 px with one added Asirox shot (tools/reel/finish.swift),
   played straight through on a loop.
   REEL_CHAPTERS only names what is on screen: one chapter per project, in seconds of the file.
   `href` turns the chapter into a door to its case study. */

/* phones and slow lines get the same film, frame for frame, in a lighter file (1280 px, a third of the weight) */
const REEL_NET = navigator.connection || {};
const REEL_LIGHT = window.matchMedia('(max-width: 760px)').matches || !!REEL_NET.saveData || /2g|3g/.test(REEL_NET.effectiveType || '');
const REEL_SRC = window.R + (REEL_LIGHT ? 'assets/showreel-m.mp4?v=20261226' : 'assets/showreel.mp4?v=20261225a');
const REEL_AR = 1920 / 920;

const REEL_CHAPTERS = [
  { in: 0.0,   out: 1.75,  title: 'Munich',               href: 'work/munich.html' },
  { in: 1.75,  out: 2.96,  title: 'Marea',                href: 'work/marea.html' },
  { in: 2.96,  out: 4.15,  title: 'Bayer',                href: 'playground.html', play: true },
  { in: 4.15,  out: 6.1,   title: 'Danone Yogurterías',   href: 'work/danone.html' },
  { in: 6.1,   out: 10.42, title: 'Asirox',               href: 'work/asirox.html' },
  { in: 10.42, out: 12.3,  title: 'Munich',               href: 'work/munich.html' },
  { in: 12.3,  out: 14.15, title: 'Hysteria in Boothill', href: 'work/hysteria.html' },
  { in: 14.15, out: 17.19, title: 'Guzzu',                href: 'playground.html', play: true },
  { in: 17.19, out: 19.6,  title: 'Munich',               href: 'work/munich.html' },
  { in: 19.6,  out: 24.083, title: '' },
];

class Reel {
  /* frame: the element that holds video.rv · bar: the strip under it (chapters, current case, play/pause) */
  constructor(frame, bar) {
    this.frame = frame;
    this.v = frame.querySelector('.rv');
    this.bar = bar;
    this.i = -1;           // chapter on screen
    this.playing = false;  // user intent
    this.active = false;   // on screen
    const v = this.v;
    v.muted = true; v.loop = true; v.playsInline = true; v.src = REEL_SRC;
    /* the poster stays on top until frames are really moving */
    const live = () => { frame.classList.add('is-live'); frame.classList.remove('needs-tap'); this.needTap = false; };
    v.addEventListener('playing', live);
    v.addEventListener('timeupdate', () => { if (v.currentTime > 0.05 && !frame.classList.contains('is-live')) live(); });
    this.build();
    this.tick = this.tick.bind(this);
    requestAnimationFrame(this.tick);
  }
  build() {
    if (!this.bar) return;
    const segs = this.bar.querySelector('.reel-segs');
    this.segs = REEL_CHAPTERS.map((c, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'reel-seg';
      b.style.setProperty('--f', (c.out - c.in).toFixed(2));
      b.setAttribute('aria-label', c.title || TR('Closing shot'));
      b.innerHTML = '<i></i>';
      b.addEventListener('click', () => { this.go(i); this.play(); });
      segs.appendChild(b);
      return b;
    });
    this.elName = this.bar.querySelector('.reel-name');
    this.elLink = this.bar.querySelector('.reel-link');
    this.elState = this.bar.querySelector('.reel-state');
    this.elState.addEventListener('click', () => this.toggle());
  }
  syncState() { if (this.bar) this.elState.textContent = TR(this.playing ? 'Pause' : 'Play'); }
  toggle() { this.playing ? this.pause() : this.play(); }
  play() { this.playing = true; this.resume(); this.syncState(); }
  pause() { this.playing = false; this.v.pause(); this.syncState(); }
  resume() {
    if (!this.playing || !this.active) return;
    const p = this.v.play();
    if (p && p.catch) p.catch((e) => { if (e && e.name === 'NotAllowedError') this.blocked(); });
  }
  /* the phone refused to start it alone (Low Power Mode, data saver): show the play button and start on the first tap anywhere */
  blocked() {
    if (this.needTap) return;
    this.needTap = true; this.playing = false; this.syncState();
    this.frame.classList.add('needs-tap');
    const go = (e) => {
      document.removeEventListener('click', go, true); document.removeEventListener('touchend', go, true);
      if (e.target && e.target.closest && e.target.closest('.reel')) return;   /* the frame and the bar start it themselves */
      this.playing = true; this.syncState();
      const p = this.v.play();
      if (p && p.then) p.then(() => { if (!this.active) this.v.pause(); }).catch(() => {});
    };
    document.addEventListener('click', go, true); document.addEventListener('touchend', go, true);
  }
  setActive(on) {
    if (on === this.active) return;
    this.active = on;
    if (on) this.resume(); else this.v.pause();
  }
  go(i) {
    const n = REEL_CHAPTERS.length;
    i = ((i % n) + n) % n;
    try { this.v.currentTime = REEL_CHAPTERS[i].in + 0.001; } catch (_) {}
    this.paint(i);
  }
  paint(i) {
    this.i = i;
    if (!this.bar) return;
    const c = REEL_CHAPTERS[i];
    this.elName.textContent = c.title || '';
    this.elLink.hidden = !c.href;
    if (c.href) { this.elLink.href = c.href; this.elLink.lastChild.nodeValue = ' · ' + TR(c.play ? 'In the Playground' : 'View case') + ' ↗\uFE0E'; }
    this.segs.forEach((s, k) => { s.classList.toggle('done', k < i); if (k !== i) s.firstChild.style.transform = ''; });
  }
  tick() {
    requestAnimationFrame(this.tick);
    const v = this.v, t = v.currentTime || 0;
    let i = REEL_CHAPTERS.findIndex((c) => t < c.out);
    if (i < 0) i = REEL_CHAPTERS.length - 1;
    if (i !== this.i) this.paint(i);
    /* a stalled tab or a blocked autoplay should recover on its own */
    if (this.playing && this.active && v.paused && !v.seeking && v.readyState > 2) v.play().catch(() => {});
    if (!this.bar) return;
    const c = REEL_CHAPTERS[i], p = Math.max(0, Math.min(1, (t - c.in) / (c.out - c.in)));
    this.segs[i].firstChild.style.transform = 'scaleX(' + p.toFixed(4) + ')';
  }
}
window.Reel = Reel;
