/* Munich Mini Track × The Moonix — the layout, alive.
   The original artwork is cut into layers (nothing redrawn) and bent with a small mesh, like a paper puppet:
   two of them fight over the laces while the third one dances on top. Texts, logos and the QR stay in the image underneath. */
(function (G) {
  'use strict';
  var LW = 2400, LH = 1350, T = 8, CELL = 8;
  var AT = { w: 2048, h: 2048, L: {
    pA: [625, 433, 503, 642, 527, 8], pB: [1180, 215, 434, 513, 529, 666], pC: [1380, 609, 513, 533, 8, 666],
    A: [621, 429, 511, 650, 8, 8], box: [1176, 312, 242, 175, 1310, 666], rosa: [1287, 344, 331, 388, 971, 666],
    C: [1376, 605, 521, 541, 1038, 8], n0: [1247, 221, 37, 30, 1617, 666], n1: [1222, 255, 49, 61, 1560, 666], n2: [1262, 255, 33, 28, 1662, 666],
    occ: [1294, 511, 123, 162, 8, 1300] } };  /* the shoe strap in front of the dancer's belly, so the cut never shows */

  /* ---------- small maths ---------- */
  var PI = Math.PI, D2R = PI / 180;
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function ss(a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function dseg(x, y, ax, ay, bx, by) { var vx = bx - ax, vy = by - ay, l = vx * vx + vy * vy, t = l ? clamp(((x - ax) * vx + (y - ay) * vy) / l, 0, 1) : 0, dx = x - ax - t * vx, dy = y - ay - t * vy; return Math.sqrt(dx * dx + dy * dy); }
  function dpoly(p, x, y) { var d = 1e9; for (var i = 0; i + 3 < p.length; i += 2) { var e = dseg(x, y, p[i], p[i + 1], p[i + 2], p[i + 3]); if (e < d) d = e; } return d; }
  function cap(p, r0, r1) { return function (x, y) { return 1 - ss(r0, r1, dpoly(p, x, y)); }; }
  var ease = {
    io: function (t) { return t * t * (3 - 2 * t); },
    o: function (t) { return 1 - Math.pow(1 - t, 3); },
    i: function (t) { return t * t * t; },
    back: function (t) { var c = 2.2; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },
    snap: function (t) { return 1 - Math.pow(1 - t, 5); } };
  /* periodic keyframes: [[time, value, ease-into-this-key], ...], first key at 0, loops at T */
  function kf(keys) {
    return function (t) {
      t = ((t % T) + T) % T;
      for (var i = keys.length - 1; i >= 0; i--) if (t >= keys[i][0]) {
        var a = keys[i], b = keys[i + 1] || [T, keys[0][1], 'io'], u = (t - a[0]) / (b[0] - a[0]);
        return a[1] + (b[1] - a[1]) * ease[b[2] || 'io'](u);
      }
      return keys[0][1];
    };
  }

  /* ---------- the performance ---------- */
  var lean = kf([[0, 0], [0.28, 1.6, 'io'], [0.72, -7.2, 'back'], [1.0, -5.6, 'io'], [1.32, -7.8, 'o'], [1.7, -6.2, 'io'], [2.3, -6.8, 'io'],
    [2.62, 2.4, 'snap'], [3.0, 0.4, 'io'], [3.5, 0, 'io'], [4.0, 0, 'io'], [4.3, 1.8, 'io'], [4.8, -8.8, 'back'], [5.2, -7.6, 'io'], [5.6, -9.4, 'o'], [6.3, -8.6, 'io'],
    [6.62, 3.4, 'snap'], [7.0, 1.2, 'io'], [7.5, 0, 'io']]);
  var slide = kf([[0, 0], [2.3, 0, 'io'], [2.62, 10, 'snap'], [3.1, 8, 'io'], [3.9, 0, 'io'], [6.3, 0, 'io'], [6.62, 14, 'snap'], [7.1, 11, 'io'], [7.9, 0, 'io']]);
  var hold = kf([[0, 0], [0.72, 0, 'io'], [0.9, 1, 'io'], [2.2, 1, 'io'], [2.35, 0, 'io'], [4.8, 0, 'io'], [5.0, 1, 'io'], [6.2, 1, 'io'], [6.35, 0, 'io']]);
  var tilt = kf([[0, 0], [0.3, 0.6, 'io'], [0.74, -2.8, 'o'], [1.34, -3.6, 'o'], [2.3, -3.0, 'io'], [2.6, 4.6, 'back'], [3.0, 2.6, 'io'], [3.6, 0.4, 'io'], [4.0, 0, 'io'],
    [4.32, 0.8, 'io'], [4.82, -3.8, 'o'], [5.62, -4.6, 'o'], [6.3, -4.0, 'io'], [6.6, 6.0, 'back'], [7.05, 3.4, 'io'], [7.6, 0.4, 'io']]);
  var reach = kf([[0, 0], [0.74, -7, 'o'], [1.34, -10, 'o'], [2.3, -8, 'io'], [2.6, 11, 'back'], [3.1, 6, 'io'], [3.8, 0, 'io'], [4.0, 0, 'io'],
    [4.82, -9, 'o'], [5.62, -12, 'o'], [6.3, -10, 'io'], [6.6, 14, 'back'], [7.1, 8, 'io'], [7.8, 0, 'io']]);
  function beat(t) { var b = (t % 0.5) / 0.5; return b < 0 ? b + 1 : b; }
  function kick(t) { return Math.exp(-7 * beat(t)); }

  function pose(t) {
    var P = {}, th = lean(t), h = hold(t);
    th += h * 0.45 * Math.sin(t * 2 * PI * 11);
    P.lean = th; P.slide = slide(t);
    var v = lean(t) - lean(t - 0.09), v2 = lean(t) - lean(t - 0.16);
    P.lAnt = clamp(-2.2 * v, -20, 20) + 1.5 * Math.sin(t * 2 * PI * 0.75);
    P.lHair = clamp(-1.5 * v2, -14, 14);
    P.lSq = 1 + clamp(-0.004 * th, -0.02, 0.04) - 0.03 * clamp(slide(t) - slide(t - 0.06), 0, 3) / 3;
    var ti = tilt(t) + h * 0.3 * Math.sin(t * 2 * PI * 11 + 1);
    P.tilt = ti; P.reach = reach(t) + h * 0.8 * Math.sin(t * 2 * PI * 11 + 2);
    P.cHead = -0.9 * (tilt(t) - tilt(t - 0.12)) * 2.2 + 2.2 * Math.sin(t * 2 * PI) ;
    P.cAnt = clamp(-2.4 * (tilt(t) - tilt(t - 0.1)), -18, 18) + 3 * Math.sin(t * 2 * PI + 0.8);
    /* the dancer: on the beat, all the time */
    var b = beat(t), dip = 0.5 * (1 + Math.cos(2 * PI * b)), w = 2 * PI * t;
    P.rSway = 3.2 * Math.sin(w) + 0.8 * Math.sin(w * 0.25);
    P.rSy = 1 - 0.045 * dip; P.rSx = 1 + 0.028 * dip;
    var up = 0.5 + 0.5 * Math.sin(w * 0.25 - 1.2);                       // every four bars both arms go up
    P.rArmL = 11 * Math.sin(w + 0.7) + 7 * up; P.rArmR = -11 * Math.sin(w + 0.7) - 7 * up;
    P.rLeg = 8 * Math.sin(w + 1.9);
    P.rAnt = 7 * Math.sin(2 * w + 1.1);
    var k = kick(t);
    P.bSy = 1 + 0.04 * k; P.bSx = 1 - 0.018 * k; P.bRot = 1.1 * Math.sin(w * 0.5); P.bCone = 1 + 0.11 * k; P.k = k;
    return P;
  }

  /* ---------- deformers: weight(x,y) in the still image, transform from the pose ---------- */
  function rot(px, py, key, sign) { return function (P, m) { var a = P[key] * (sign || 1) * D2R, c = Math.cos(a), s = Math.sin(a); m[0] = c; m[1] = -s; m[2] = s; m[3] = c; m[4] = px; m[5] = py; m[6] = 0; m[7] = 0; }; }
  var lace1 = [748, 797, 730, 803, 697, 808, 663, 823, 647, 840, 642, 860, 645, 883, 653, 913, 663, 940, 677, 973, 690, 1007, 702, 1040, 708, 1058];
  var lace2 = [1400, 906, 1450, 900, 1500, 897, 1533, 895, 1567, 895, 1587, 897, 1607, 903, 1630, 913, 1638, 923, 1642, 937, 1638, 960, 1630, 983, 1613, 1007, 1587, 1037, 1557, 1063, 1527, 1087, 1497, 1107, 1467, 1122];
  var wL2 = cap(lace2, 11, 26);
  function wArm(x, y) {
    var claw = (1 - ss(1672, 1748, x)) * ss(852, 868, y) * (1 - ss(1006, 1020, y)) * ss(1500, 1522, x);
    var along = y > 946 && x < 1650 ? 1 - ss(950, 1112, y) : ss(1425, 1548, x);
    return Math.max(claw, wL2(x, y) * along);
  }
  var DEF = {
    A: [
      { w: function (x, y) { return cap([790, 528, 865, 460], 15, 30)(x, y) * ss(546, 520, y) + cap([812, 447, 860, 532], 15, 30)(x, y) * ss(546, 520, y); }, f: rot(828, 536, 'lAnt') },
      { w: function (x, y) { var dx = x - 712, dy = y - 606; return (1 - ss(22, 42, Math.sqrt(dx * dx + dy * dy))) * ss(750, 734, x); }, f: rot(740, 612, 'lHair') },
      { w: function (x, y) { var w = 1 - ss(930, 1108, x); if (x < 708 && y > 806) w *= 1 - ss(812, 1012, y); return w; },
        f: function (P, m) { var a = P.lean * D2R, c = Math.cos(a), s = Math.sin(a), q = P.lSq; m[0] = c / q; m[1] = -s * q; m[2] = s / q; m[3] = c * q; m[4] = 752; m[5] = 893; m[6] = P.slide; m[7] = -P.slide * 0.18; } }
    ],
    box: [
      { w: function (x, y) { var dx = x - 1227, dy = y - 427; return 1 - ss(19, 31, Math.sqrt(dx * dx + dy * dy)); }, f: function (P, m) { m[0] = P.bCone; m[1] = 0; m[2] = 0; m[3] = P.bCone; m[4] = 1227; m[5] = 427; m[6] = 0; m[7] = 0; } },
      { w: function (x, y) { var dx = x - 1371, dy = y - 427; return 1 - ss(19, 31, Math.sqrt(dx * dx + dy * dy)); }, f: function (P, m) { m[0] = P.bCone; m[1] = 0; m[2] = 0; m[3] = P.bCone; m[4] = 1371; m[5] = 427; m[6] = 0; m[7] = 0; } },
      { w: function () { return 1; }, f: function (P, m) { var a = P.bRot * D2R, c = Math.cos(a), s = Math.sin(a); m[0] = c * P.bSx; m[1] = -s * P.bSy; m[2] = s * P.bSx; m[3] = c * P.bSy; m[4] = 1297; m[5] = 472; m[6] = 0; m[7] = 0; } }
    ],
    rosa: [
      { w: function (x, y) { return Math.min(1, cap([1387, 367, 1462, 422], 14, 28)(x, y) + cap([1462, 363, 1408, 437], 14, 28)(x, y)) * ss(452, 428, y); }, f: rot(1440, 434, 'rAnt') },
      { w: cap([1368, 546, 1312, 482], 17, 36), f: rot(1382, 560, 'rArmL') },
      { w: cap([1562, 544, 1594, 508], 17, 36), f: rot(1552, 556, 'rArmR') },
      { w: cap([1468, 652, 1428, 692], 30, 44), f: rot(1482, 638, 'rLeg') },
      { w: function (x, y) { return 1 - ss(640, 704, y); },
        f: function (P, m) { var a = P.rSway * D2R, c = Math.cos(a), s = Math.sin(a); m[0] = c * P.rSx; m[1] = -s * P.rSy; m[2] = s * P.rSx; m[3] = c * P.rSy; m[4] = 1490; m[5] = 692; m[6] = 0; m[7] = 0; } }
    ],
    C: [
      { w: function (x, y) { return Math.min(1, cap([1725, 627, 1800, 697], 14, 28)(x, y) + cap([1807, 625, 1745, 692], 14, 28)(x, y)) * ss(712, 690, y); }, f: rot(1772, 692, 'cAnt') },
      { w: function (x, y) { return ss(862, 832, y) * ss(1628, 1640, x); }, f: rot(1765, 852, 'cHead') },
      { w: wArm, f: function (P, m) { m[0] = 1; m[1] = 0; m[2] = 0; m[3] = 1; m[4] = 0; m[5] = 0; m[6] = P.reach; m[7] = -P.reach * 0.1; } },
      { w: function (x, y) { return Math.max((1 - ss(960, 1000, y)) * ss(1640, 1668, x), wArm(x, y)); }, f: rot(1768, 990, 'tilt') }
    ]
  };

  /* ---------- WebGL ---------- */
  function Player(cv, url) {
    var gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
    if (!gl) return null;
    var VS = 'attribute vec2 p;attribute vec2 uv;varying vec2 v;void main(){v=uv/vec2(' + AT.w + '.,' + AT.h + '.);gl_Position=vec4(p.x/' + (LW / 2) + '.-1.,1.-p.y/' + (LH / 2) + '.,0.,1.);}';
    var FS = 'precision mediump float;varying vec2 v;uniform sampler2D t;uniform float a;void main(){gl_FragColor=texture2D(t,v)*a;}';
    function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
    var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
    gl.useProgram(pr);
    var aP = gl.getAttribLocation(pr, 'p'), aUV = gl.getAttribLocation(pr, 'uv'), uA = gl.getUniformLocation(pr, 'a');
    gl.enableVertexAttribArray(aP); gl.enableVertexAttribArray(aUV);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0);

    function mesh(name, cell) {
      var r = AT.L[name], nx = Math.max(1, Math.ceil(r[2] / cell)), ny = Math.max(1, Math.ceil(r[3] / cell)), n = (nx + 1) * (ny + 1);
      var rest = new Float32Array(n * 2), uv = new Float32Array(n * 2), k = 0, i, j;
      for (j = 0; j <= ny; j++) for (i = 0; i <= nx; i++) {
        var x = Math.min(i * cell, r[2]), y = Math.min(j * cell, r[3]);
        rest[k] = r[0] + x; rest[k + 1] = r[1] + y; uv[k] = r[4] + x; uv[k + 1] = r[5] + y; k += 2;
      }
      var idx = new Uint16Array(nx * ny * 6); k = 0;
      for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) { var a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; idx[k++] = a; idx[k++] = b; idx[k++] = c; idx[k++] = b; idx[k++] = d; idx[k++] = c; }
      var M = { n: n, rest: rest, pos: new Float32Array(rest), cnt: idx.length, def: DEF[name] || [], wts: [] };
      M.def.forEach(function (d) { var w = new Float32Array(n); for (var q = 0; q < n; q++) w[q] = clamp(d.w(rest[q * 2], rest[q * 2 + 1]), 0, 1); M.wts.push(w); });
      M.bp = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, M.bp); gl.bufferData(gl.ARRAY_BUFFER, M.pos, gl.DYNAMIC_DRAW);
      M.bu = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, M.bu); gl.bufferData(gl.ARRAY_BUFFER, uv, gl.STATIC_DRAW);
      M.bi = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, M.bi); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
      return M;
    }
    var plates = ['pA', 'pB', 'pC'].map(function (n) { return mesh(n, 4096); });
    var LAY = { A: mesh('A', CELL), box: mesh('box', CELL), rosa: mesh('rosa', CELL), C: mesh('C', CELL) };
    var notes = ['n0', 'n1', 'n2'].map(function (n) { return mesh(n, 4096); });
    var occ = mesh('occ', 4096);
    var m8 = new Float32Array(8);

    function deform(M, P) {
      var pos = M.pos, rest = M.rest, n = M.n, i, d;
      pos.set(rest);
      for (d = 0; d < M.def.length; d++) {
        M.def[d].f(P, m8);
        var w = M.wts[d], a = m8[0], b = m8[1], c = m8[2], e = m8[3], px = m8[4], py = m8[5], tx = m8[6], ty = m8[7];
        for (i = 0; i < n; i++) {
          var wi = w[i]; if (wi === 0) continue;
          var x = pos[i * 2], y = pos[i * 2 + 1], dx = x - px, dy = y - py;
          pos[i * 2] = x + wi * (px + a * dx + b * dy + tx - x);
          pos[i * 2 + 1] = y + wi * (py + c * dx + e * dy + ty - y);
        }
      }
    }
    function draw(M, alpha, upload) {
      gl.bindBuffer(gl.ARRAY_BUFFER, M.bp); if (upload) gl.bufferSubData(gl.ARRAY_BUFFER, 0, M.pos);
      gl.vertexAttribPointer(aP, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, M.bu); gl.vertexAttribPointer(aUV, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, M.bi); gl.uniform1f(uA, alpha);
      gl.drawElements(gl.TRIANGLES, M.cnt, gl.UNSIGNED_SHORT, 0);
    }
    /* the three notes leave the radio, pass through the place they have in the layout and fade above it */
    function note(M, i, t, P) {
      var r = M.rest, cx = (r[0] + r[2]) / 2, cy = (r[1] + r[5]) / 2;
      var u = ((t / 4 + i / 3 + 0.4) % 1 + 1) % 1, rise = u < 0.4 ? (0.4 - u) * 80 : (0.4 - u) * 125;
      var al = ss(0.02, 0.2, u) * (1 - ss(0.7, 1, u)), sc = (0.35 + 0.65 * ss(0, 0.4, u) + 0.12 * ss(0.4, 1, u)) * (1 + 0.1 * P.k);
      var a = 13 * Math.sin(2 * PI * (u * 2 + i / 3)) * D2R, c = Math.cos(a) * sc, s = Math.sin(a) * sc;
      var ox = 9 * Math.sin(2 * PI * (u * 1.5 + i / 3)) * ss(0, 0.4, u) + (0.4 - u) * (i === 1 ? 22 : -10), oy = rise;
      for (var q = 0; q < 4; q++) { var dx = r[q * 2] - cx, dy = r[q * 2 + 1] - cy; M.pos[q * 2] = cx + ox + c * dx - s * dy; M.pos[q * 2 + 1] = cy + oy + s * dx + c * dy; }
      return al;
    }
    var tex = gl.createTexture(), ready = false, self = this, raf = 0, t0 = 0, tNow = 0;
    function frame(t) {
      tNow = t;
      var w = cv.clientWidth, dpr = Math.min(G.devicePixelRatio || 1, 2), bw = Math.min(LW, Math.max(2, Math.round(w * dpr))), bh = Math.round(bw * LH / LW);
      if (cv.width !== bw || cv.height !== bh) { cv.width = bw; cv.height = bh; }
      gl.viewport(0, 0, bw, bh); gl.clear(gl.COLOR_BUFFER_BIT);
      if (!ready) return;
      var P = pose(t), k;
      for (k = 0; k < 3; k++) draw(plates[k], 1, false);
      for (k = 0; k < 3; k++) { var al = note(notes[k], k, t, P); draw(notes[k], al, true); }
      deform(LAY.A, P); draw(LAY.A, 1, true);
      deform(LAY.box, P); draw(LAY.box, 1, true);
      deform(LAY.rosa, P); draw(LAY.rosa, 1, true); draw(occ, 1, false);
      deform(LAY.C, P); draw(LAY.C, 1, true);
    }
    function loop(now) { raf = requestAnimationFrame(loop); frame((now - t0) / 1000); }
    this.start = function () { if (raf || !ready) { self.want = true; return; } t0 = performance.now() - tNow * 1000; raf = requestAnimationFrame(loop); };
    this.stop = function () { self.want = false; if (raf) cancelAnimationFrame(raf); raf = 0; };
    this.seek = function (t) { self.stop(); frame(t); };
    this.ready = new Promise(function (ok, no) {
      var im = new Image();
      im.onload = function () {
        gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        ready = true; frame(0); cv.classList.add('on'); if (self.want) self.start(); ok(self);
      };
      im.onerror = no; im.src = url;
    });
    cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); self.stop(); ready = false; cv.classList.remove('on'); });
  }
  G.MoonixLayout = function (cv, url) { try { var p = new Player(cv, url); return p && p.start ? p : null; } catch (e) { return null; } };
})(window);
