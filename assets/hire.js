/* Banessa Millet — working hours: the visitor's day laid against hers.
   Her desk is in Barcelona (Europe/Madrid). Both lanes use the same office day, DAY.
   Everything is drawn on the visitor's clock, so the answer reads without arithmetic. */
(function () {
  const ME = 'Europe/Madrid';
  const DAY = [9, 18];                         // office hours, both lanes — change here if hers differ
  const CITIES = [
    ['London', 'Europe/London'], ['New York', 'America/New_York'], ['Los Angeles', 'America/Los_Angeles'],
    ['São Paulo', 'America/Sao_Paulo'], ['Dubai', 'Asia/Dubai'], ['Singapore', 'Asia/Singapore'], ['Sydney', 'Australia/Sydney'],
  ];
  const pad = (n) => String(n).padStart(2, '0');
  const hm = (min) => { const m = ((Math.round(min) % 1440) + 1440) % 1440; return pad(Math.floor(m / 60)) + ':' + pad(m % 60); };

  /* minutes east of UTC for a zone, right now (so daylight saving is always correct) */
  const offset = (tz) => {
    const d = new Date();
    const p = {};
    new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
      .formatToParts(d).forEach((x) => { p[x.type] = +x.value; });
    return Math.round((Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - d.getTime()) / 900000) * 15;
  };
  const nowIn = (tz) => {
    const p = {};
    new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', hour: '2-digit', minute: '2-digit' }).formatToParts(new Date()).forEach((x) => { p[x.type] = +x.value; });
    return p.hour * 60 + p.minute;
  };

  let local = ME;
  try { local = Intl.DateTimeFormat().resolvedOptions().timeZone || ME; } catch (e) { /* keep Barcelona */ }
  const cityOf = (tz) => { const c = CITIES.find((x) => x[1] === tz); return c ? c[0] : tz === ME ? 'Barcelona' : tz.split('/').pop().replace(/_/g, ' '); };

  document.querySelectorAll('[data-hours]').forEach((root) => {
    const say = root.querySelector('.hrs-say'), clock = root.querySelector('.hrs-clock');
    const [you, me] = root.querySelectorAll('.hrs-lane:not(.hrs-ticks) .hrs-track');
    const youName = root.querySelector('.hrs-you'), ticks = root.querySelector('.hrs-in');
    const list = root.querySelector('.hrs-cities');

    const places = [[TR('Where you are'), local]].concat(CITIES.filter((c) => c[1] !== local));
    list.innerHTML = places.map((c, i) => '<button type="button" class="pill' + (i ? '' : ' on') + '" data-tz="' + c[1] + '" aria-pressed="' + (!i) + '">' + c[0] + '</button>').join('');

    const seg = (cls, a, b) => '<i class="' + cls + '" style="left:' + ((a / 1440) * 100).toFixed(3) + '%;width:' + (((b - a) / 1440) * 100).toFixed(3) + '%"></i>';
    /* a span on a 24 h ring → one or two pieces inside 0–1440 */
    const pieces = (a, b) => { const len = b - a; a = ((a % 1440) + 1440) % 1440; b = a + len; return b <= 1440 ? [[a, b]] : [[a, 1440], [0, b - 1440]]; };

    const draw = (tz) => {
      const d = offset(tz) - offset(ME);                    // how far ahead of Barcelona this place is
      const y0 = DAY[0] * 60, y1 = DAY[1] * 60;             // their day, their clock
      const m0 = y0 + d, m1 = y1 + d;                       // her day, their clock
      let o0 = 0, o1 = 0;
      [-1440, 0, 1440].forEach((k) => { const a = Math.max(y0, m0 + k), b = Math.min(y1, m1 + k); if (b - a > o1 - o0) { o0 = a; o1 = b; } });
      const ov = Math.max(0, o1 - o0);

      you.innerHTML = seg('hrs-band', y0, y1) + (ov ? seg('hrs-ov', o0, o1) : '') + '<i class="hrs-now" style="left:' + ((nowIn(tz) / 1440) * 100).toFixed(3) + '%"></i>';
      me.innerHTML = pieces(m0, m1).map((p) => seg('hrs-band', p[0], p[1])).join('') + (ov ? seg('hrs-ov', o0, o1) : '') + '<i class="hrs-now" style="left:' + ((nowIn(tz) / 1440) * 100).toFixed(3) + '%"></i>';

      const city = cityOf(tz), here = tz === local;
      youName.textContent = here ? TR('You') : city;
      ticks.textContent = TR('{city} time', { city });
      const h = ov / 60, hours = (h % 1 ? h.toFixed(1) : h) + ' ' + TR(h === 1 ? 'hour' : 'hours');
      const who = here ? TR('you') : city;
      if (d === 0) say.textContent = TR('Same clock as {who}. At my desk {a} to {b}.', { who, a: hm(y0), b: hm(y1) });
      else if (ov > 0) say.textContent = TR('We share {hours} a day: {a} to {b} {where}, {c} to {d} in Barcelona.', { hours, a: hm(o0), b: hm(o1), where: here ? TR('your time') : TR('in {city}', { city }), c: hm(o0 - d), d: hm(o1 - d) });
      else say.textContent = TR('No office hours in common with {who}. My day ends at {t} {tail}', { who, t: hm(m1), tail: TR(here ? 'your time, so the work is waiting when yours starts.' : 'there, so the work is waiting when theirs starts.') });
      if (clock) clock.textContent = 'Barcelona ' + hm(nowIn(ME)) + (d ? ' · ' + city + ' ' + hm(nowIn(tz)) : '');
    };

    let cur = local;
    draw(cur);
    setInterval(() => draw(cur), 60000);
    list.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-tz]');
      if (!b) return;
      cur = b.dataset.tz;
      list.querySelectorAll('button').forEach((x) => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', String(on)); });
      draw(cur);
    });
  });

  /* profile page: nothing to stage, just open it */
  if (document.body.classList.contains('profile-page')) {
    const go = () => {
      const lines = document.querySelectorAll('.pf-h .line > span');
      if (!Site.RM && lines.length) gsap.from(lines, { yPercent: 108, duration: 1.2, stagger: 0.09, delay: 0.3 });
      Site.open();
    };
    document.readyState === 'complete' ? go() : window.addEventListener('load', go);
    const pr = document.querySelector('[data-print]');
    if (pr) pr.addEventListener('click', () => window.print());
  }
})();
