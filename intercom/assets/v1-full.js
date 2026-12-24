/* Concept 1, the full-screen hero: You vs. 96.
   The face-off counts the programs, then they break out and frame the whole first screen,
   and the big You flies into the headline. Light only. Every figure on the page is an estimate. */
(function () {
  'use strict';
  var V = window.V3; if (!V || !V.scene) return;
  var SC = V.scene, D = document, W = window;
  var REDUCE = !!(W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var PINK = '#FA1896', HF = '"DM Serif Display", Georgia, serif', K = 1.6;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function eout(t) { return 1 - Math.pow(1 - t, 3); }
  function eout4(t) { return 1 - Math.pow(1 - t, 4); }
  function eback(t) { var c = 1.3; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }
  function smoother(t) { return t * t * t * (t * (t * 6 - 15) + 10); }
  function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function rr(x, X, Y, w, h, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
  function wide() { return W.innerWidth >= 900; }

  /* one tile, drawn 1.6 times its resting size so it is crisp when it bursts out big */
  function paint(t, s) {
    var dpr = Math.min(W.devicePixelRatio || 1, 2), z = s * K, pad = Math.ceil(z * .32), d = z + pad * 2;
    var cv = t.cv || (t.cv = D.createElement('canvas')), px = Math.ceil(d * dpr);
    if (cv.width !== px) cv.width = cv.height = px;
    var x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, d, d);
    x.save(); x.shadowColor = 'rgba(27,34,64,.17)'; x.shadowBlur = z * .2; x.shadowOffsetY = z * .07;
    rr(x, pad, pad, z, z, z * .24); x.fillStyle = t.more ? '#FFF1F8' : '#fff'; x.fill(); x.restore();
    rr(x, pad + .5, pad + .5, z - 1, z - 1, z * .24); x.strokeStyle = t.more ? 'rgba(250,24,150,.32)' : 'rgba(27,34,64,.08)'; x.lineWidth = 1; x.stroke();
    t.ok = false;
    if (t.more) {
      x.fillStyle = PINK; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
      if (s >= 40) { x.font = '400 ' + (z * .38).toFixed(1) + 'px ' + HF; x.fillText('+46', pad + z / 2, pad + z * .54); x.font = '400 ' + (z * .21).toFixed(1) + 'px ' + HF; x.fillText('more', pad + z / 2, pad + z * .8); }
      else { x.font = '400 ' + (z * .4).toFixed(1) + 'px ' + HF; x.fillText('+46', pad + z / 2, pad + z * .63); }
      t.ok = true;
    } else if (t.im && t.im.complete && t.im.naturalWidth) {
      var q = z * .15; x.drawImage(t.im, pad + q, pad + q, z - 2 * q, z - 2 * q); t.ok = true;
    }
    t.d = d; t.z = z; t.s = s;
    var d1 = Math.ceil(d / K * dpr), c1 = t.c1 || (t.c1 = D.createElement('canvas'));
    if (c1.width !== d1) c1.width = c1.height = d1;
    var y = c1.getContext('2d'); y.setTransform(1, 0, 0, 1, 0, 0); y.clearRect(0, 0, d1, d1); y.imageSmoothingQuality = 'high'; y.drawImage(cv, 0, 0, d1, d1);
  }

  /* the orbit the tiles ride: an ellipse around the copy, spaced by arc length */
  function track(w, h, wd, cb) {
    var F = { wd: wd }, cx = w / 2, cy, a, b;
    if (wd) { F.s = clamp(Math.round(Math.min(w / 28, h / 15)), 42, 54); var m = 22 + F.s / 2; a = w / 2 - m; b = h / 2 - m; cy = h / 2; }
    else { F.s = 30; var y0 = 22, y1 = h - 22; a = Math.max(w * 1.5, 520); b = (y1 - y0) / 2; cy = (y0 + y1) / 2; }
    var M = 960, X = [], Y = [], C = [0], P = 0, k;
    for (k = 0; k <= M; k++) { var t = -Math.PI / 2 + k / M * Math.PI * 2; X.push(cx + Math.cos(t) * a); Y.push(cy + Math.sin(t) * b); if (k) { P += Math.hypot(X[k] - X[k - 1], Y[k] - Y[k - 1]); C.push(P); } }
    var U = 1024, UX = new Float32Array(U + 1), UY = new Float32Array(U + 1), j = 0;
    for (k = 0; k <= U; k++) { var sv = k / U * P; while (j < M - 1 && C[j + 1] < sv) j++; var f = (sv - C[j]) / Math.max(1e-6, C[j + 1] - C[j]); UX[k] = lerp(X[j], X[j + 1], f); UY[k] = lerp(Y[j], Y[j + 1], f); }
    F.L = P; F.UX = UX; F.UY = UY; F.U = U; F.cx = cx; F.cy = cy; F.a = a; F.b = b;
    /* the +46 tile rests where it is seen: up on the right on a desktop, low on the right on a phone */
    F.home = (wd ? .09 : .455) * P;
    return F;
  }
  function at(F, s) {
    var L = F.L; s = ((s % L) + L) % L; var q = s / L * F.U, k = Math.floor(q), f = q - k;
    return [lerp(F.UX[k], F.UX[k + 1], f), lerp(F.UY[k], F.UY[k + 1], f)];
  }

  /* on every screen the count steps through 14 logos that each land and hold, instead of spinning through all 50:
     a bank, an airline, a hotel, and so on. Phones got the same pacing as desktops on 12/07/2026: the 50 went by too fast there */
  var DESK = [0, 16, 8, 1, 17, 9, 2, 18, 11, 3, 25, 12, 30, 37];
  var DH = [580, 380, 300, 240, 195, 160, 140, 130, 130, 130, 135, 150, 180, 200];
  var DC = [1, 2, 3, 4, 6, 9, 13, 18, 23, 29, 35, 41, 46, 50];
  var DS = []; (function () { var t = 320; for (var j = 0; j < DH.length; j++) { t += DH[j]; DS.push(t); } })();
  /* each dropdown as wide as the choice it shows, so the value sits in the middle of its line */
  var MC = null;
  function fitPick(root) {
    MC = MC || D.createElement('canvas').getContext('2d');
    root.querySelectorAll('.pk2 select').forEach(function (s) {
      var o = s.options[s.selectedIndex]; if (!o) return; var cs = getComputedStyle(s);
      MC.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
      var w = MC.measureText(o.text).width + parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) + parseFloat(cs.borderLeftWidth) + parseFloat(cs.borderRightWidth);
      s.style.width = Math.ceil(w + 3) + 'px';
    });
  }

  SC.fullvs = {
    build: function (el) {
      var L = (W.V3_LOGOS || []).slice(0, 50);
      if (L.length > DESK[DESK.length - 1]) L = DESK.map(function (i) { return L[i]; });
      var reel = L.map(function (s) { return '<img src="' + s + '" alt="" width="64" height="64" decoding="async">'; }).join('') + '<span class="fx-more"><b>+46</b><em>more</em></span>';
      el.innerHTML = '<canvas aria-hidden="true"></canvas>'
        + '<div class="fx-vs" aria-hidden="true"><div class="fx-row"><span class="fx-yw"><span class="fx-y">You</span></span><i class="fx-v">vs.</i>'
        + '<div class="fx-sw"><i class="fx-dk" style="--k:6"></i><i class="fx-dk" style="--k:5"></i><i class="fx-dk" style="--k:4"></i><i class="fx-dk" style="--k:3"></i><i class="fx-dk" style="--k:2"></i><i class="fx-dk" style="--k:1"></i>'
        + '<div class="fx-slot"><div class="fx-reel">' + reel + '</div></div></div></div>'
        + '<div class="fx-bar"><i></i></div><p class="fx-n"><b>1</b> of 96 bank, airline and hotel loyalty programs</p></div>';
      var hero = el.closest('.hero');
      if (hero && !REDUCE) hero.classList.add('fx-pre'); else el.classList.add('fx-done');
    },
    /* the first screen, whatever is above it */
    size: function (el) {
      var first = el.parentNode, top = first.getBoundingClientRect().top + (W.scrollY || W.pageYOffset || 0), vh = W.innerHeight;
      var fxh = Math.max(420, Math.round(vh - top)); first.style.setProperty('--fxh', fxh + 'px');
      el.style.setProperty('--fxc', Math.round(Math.min(first.offsetHeight || fxh, fxh) / 2) + 'px');
      el._w = W.innerWidth;
    },
    play: function (el) {
      if (el._run) return; el._run = 1;
      var hero = el.closest('.hero'), cv = el.querySelector('canvas'), x = cv.getContext('2d');
      var yEl = el.querySelector('.fx-y'), youH = hero.querySelector('.fx-you'), reel = el.querySelector('.fx-reel'), slot = el.querySelector('.fx-slot');
      var nEl = el.querySelector('.fx-n b'), bar = el.querySelector('.fx-bar i'), re = hero.querySelector('.fx-re');
      var L = (W.V3_LOGOS || []).slice(0, 50), R = rng(96), T = [], i;
      /* the frame's order: shuffled, so no two of a kind sit side by side */
      var order = L.map(function (s, k) { return k; });
      for (i = order.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), tmp = order[i]; order[i] = order[j]; order[j] = tmp; }
      order.forEach(function (k) { var im = new Image(); im.decoding = 'async'; im.src = L[k]; var t = { im: im }; im.onload = function () { t.dirty = 1; }; T.push(t); });
      T.push({ more: 1 });
      var N = T.length, MORE = N - 1;
      T.forEach(function (t, k) { t.ang = (R() - .5) * 1.1; t.bend = (R() - .5) * 2; t.del = 40 + k / N * 430; });
      T[MORE].del = 560;
      var F = null, w = 0, h = 0, dpr = 1, clk = 0, last = 0, off = 0, sp = 0, tB = -1, cx = 0, cy = 0, fired = {}, wave = -1, pings = [], flips = {}, nextPing = 0, shown = -1;
      el._t = function () { return clk; };
      var DK = reel.children.length === DESK.length + 1, OFF = DK ? 640 : 0, RN = reel.children.length;
      var pickRoot = hero.querySelector('.fx-ctl') || hero, refit = function () { fitPick(pickRoot); };
      refit(); D.addEventListener('v3:fill', refit); D.addEventListener('change', refit);
      if (D.fonts && D.fonts.ready) D.fonts.ready.then(refit);
      W.addEventListener('resize', refit);
      var STEP = REDUCE ? null : [
        [0, function () { el.classList.add('fx-s0'); }],
        [320, function () { el.classList.add('fx-s1'); }],
        [3060 + OFF, function () { el.classList.add('fx-96'); }],
        [3460 + OFF, burst],
        [3600 + OFF, flyYou],
        [4180 + OFF, function () { hero.classList.add('fx-h'); }],
        [4330 + OFF, function () { hero.classList.add('fx-land'); }],
        [4620 + OFF, function () { wave = clk; }],
        [4760 + OFF, function () { hero.classList.add('fx-rest'); }],
        [6000 + OFF, function () { hero.classList.remove('fx-pre', 'fx-h', 'fx-land', 'fx-rest'); el.classList.add('fx-done'); if (re) re.hidden = false; }]
      ];
      function rect(e) { var a = e.getBoundingClientRect(), b = el.getBoundingClientRect(); return { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height }; }
      function burst() {
        var r = rect(slot); cx = r.x + r.w / 2; cy = r.y + r.h / 2; tB = clk;
        el.classList.add('fx-s2');
      }
      function flyYou() {
        var a = yEl.getBoundingClientRect(), b = youH.getBoundingClientRect(), s = b.height / a.height;
        if (!(s > 0)) return;
        yEl.style.transition = 'transform .72s cubic-bezier(.65,0,.35,1)';
        yEl.style.transform = 'translate(' + (b.left - a.left).toFixed(1) + 'px,' + (b.top - a.top).toFixed(1) + 'px) scale(' + s.toFixed(4) + ')';
      }
      function reset() {
        hero.classList.add('fx-instant', 'fx-pre'); hero.classList.remove('fx-h', 'fx-land', 'fx-rest');
        el.classList.remove('fx-s0', 'fx-s1', 'fx-s2', 'fx-96', 'fx-done');
        yEl.style.transition = 'none'; yEl.style.transform = ''; reel.style.transform = ''; nEl.textContent = '1'; bar.style.transform = ''; shown = -1; el.style.setProperty('--dk', 0);
        void el.offsetWidth; hero.classList.remove('fx-instant');
        tB = -1; off = 0; sp = 0; wave = -1; pings = []; flips = {}; fired = {}; clk = 0; nextPing = 0;
      }
      if (re) re.addEventListener('click', function () { re.hidden = true; reset(); });
      /* tap a tile: it turns over and pings */
      cv.addEventListener('pointerdown', function (e) {
        if (tB < 0 || !F) return; var b = cv.getBoundingClientRect(), px = e.clientX - b.left, py = e.clientY - b.top, now = performance.now();
        for (var k = 0; k < N; k++) { var p = T[k].p; if (p && Math.abs(p[0] - px) < F.s * .62 && Math.abs(p[1] - py) < F.s * .62) { flips[k] = now; pings.push({ k: k, t: now }); break; } }
      });
      W.addEventListener('resize', function () { if (W.innerWidth !== el._w) SC.fullvs.size(el); });
      var copy = hero.querySelector('.fx-copy');
      function layout() {
        var cw = cv.clientWidth, ch = cv.clientHeight, d = Math.min(W.devicePixelRatio || 1, 2);
        var cb = rect(copy), cbb = Math.round(cb.y + cb.h);
        if (cw === w && ch === h && d === dpr && F && F.cb === cbb) return;
        w = cw; h = ch; dpr = d; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
        var s0 = F ? F.s : 0; F = track(w, h, wide(), cbb); F.cb = cbb;
        if (F.s !== s0) T.forEach(function (t) { paint(t, F.s); });
      }
      function frame(now) {
        layout();
        var dt = last ? Math.min(250, now - last) : 16; last = now; clk += dt; var t = REDUCE ? 1e6 : clk;
        if (STEP) for (var q = 0; q < STEP.length; q++) if (!fired[q] && t >= STEP[q][0]) { fired[q] = 1; STEP[q][1](); }
        /* the count: slow at first, a blur in the middle, then it settles on +46 */
        if (!REDUCE && DK && t >= 320 && t <= 3800 && !el.classList.contains('fx-s2')) {
          /* desktop: step j brings logo j in, a quick slide, then it holds while the count ticks on */
          var j = 0; while (j < DS.length && t >= DS[j]) j++;
          var pd = 0, nd = 1;
          if (j > 0) {
            var fin = j === DS.length, sd = fin ? 320 : Math.min(170, DH[j] * .7), uj = clamp((t - DS[j - 1]) / sd, 0, 1);
            pd = j - 1 + eout(uj);
            if (fin) nd = uj > .5 ? 96 : 50;
            else { var fj = clamp((t - DS[j - 1]) / DH[j], 0, 1); nd = Math.floor(DC[j] + ((j + 1 < DC.length ? DC[j + 1] : DC[j]) - DC[j]) * fj); }
          }
          reel.style.transform = 'translate3d(0,' + (-pd * 100 / RN).toFixed(4) + '%,0)';
          if (nd !== shown) { shown = nd; nEl.textContent = nd; bar.style.transform = 'scaleX(' + (nd / 96).toFixed(4) + ')'; el.style.setProperty('--dk', Math.min(6, Math.floor(nd / 8))); }
        }
        if (!REDUCE && !DK && t >= 760 && t <= 3200 && !el.classList.contains('fx-s2')) {
          /* slow steps snap, fast ones blur: each step moves in the last part of its own time */
          var u = clamp((t - 760) / 2240, 0, 1), q = 50 * smoother(u), v = 50 * 30 * u * u * (u - 1) * (u - 1) / 2.24, m = clamp(v * .11, .22, 1), fq = q - Math.floor(q);
          var p = Math.min(50, Math.floor(q) + smoother(clamp((fq - (1 - m)) / m, 0, 1))), idx = Math.round(p);
          /* a percentage of the reel itself, so fractional tile sizes never drift */
          reel.style.transform = 'translate3d(0,' + (-p * 100 / RN).toFixed(4) + '%,0)';
          if (idx !== shown) { shown = idx; var n = idx >= 50 ? 96 : idx + 1; nEl.textContent = n; bar.style.transform = 'scaleX(' + (n / 96).toFixed(4) + ')'; el.style.setProperty('--dk', Math.min(6, Math.floor(n / 8))); }
        }
        T.forEach(function (tt) { if (tt.dirty) { tt.dirty = 0; if (F) paint(tt, F.s); } });
        x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w, h);
        var bt = REDUCE ? 1e6 : (tB < 0 ? -1 : clk - tB);
        if (bt < 0) return;
        /* the frame starts to move once everyone has landed */
        var target = F.wd ? 20 : 15; sp = bt < 1500 ? 0 : Math.min(target, sp + target * dt / 1400);
        if (!REDUCE) off += sp * dt / 1000;
        if (!REDUCE && bt < 700) { var su = bt / 700, sr = (F.wd ? 90 : 52) + eout(su) * (F.wd ? 420 : 230); x.beginPath(); x.arc(cx, cy, sr, 0, Math.PI * 2); x.strokeStyle = 'rgba(250,24,150,' + (.5 * (1 - su)).toFixed(3) + ')'; x.lineWidth = 2.5; x.stroke(); }
        var pitch = F.L / N, ol = clamp((bt - 300) / 900, 0, 1);
        if (ol > 0) { x.beginPath(); x.ellipse(F.cx, F.cy, F.a, F.b, 0, 0, Math.PI * 2); x.strokeStyle = 'rgba(27,34,64,' + (.07 * ol).toFixed(3) + ')'; x.lineWidth = 1; x.stroke(); }
        for (var k = 0; k < N; k++) {
          var tt = T[k]; if (!tt.ok && !tt.more) continue;
          var home = at(F, F.home + (k - MORE) * pitch + off), u = clamp((bt - tt.del) / 900, 0, 1);
          if (u <= 0) { tt.p = null; continue; }
          var e = eout4(u), sx = cx, sy = cy, mx = (sx + home[0]) / 2, my = (sy + home[1]) / 2, dx = home[0] - sx, dy = home[1] - sy;
          var bend = tt.bend * .22, ctlx = mx - dy * bend, ctly = my + dx * bend;
          var px = (1 - e) * (1 - e) * sx + 2 * (1 - e) * e * ctlx + e * e * home[0], py = (1 - e) * (1 - e) * sy + 2 * (1 - e) * e * ctly + e * e * home[1];
          if (u >= 1) { px = home[0]; py = home[1]; }
          tt.p = [px, py];
          var sc = lerp(K, 1, eback(u)), rot = tt.ang * (1 - eout(u)), sxs = 1;
          if (wave > 0) { var wu = clamp((clk - wave - k / N * 650) / 420, 0, 1); if (wu > 0 && wu < 1) sc *= 1 + .16 * Math.sin(Math.PI * wu); }
          if (flips[k]) { var fu = clamp((now - flips[k]) / 560, 0, 1); sxs = Math.max(.04, Math.abs(Math.cos(Math.PI * fu))); if (fu >= 1) delete flips[k]; }
          for (var g = 0; g < pings.length; g++) if (pings[g].k === k) { var pu = clamp((now - pings[g].t) / 520, 0, 1); sc *= 1 + .1 * Math.sin(Math.PI * pu); }
          if (px < -tt.d || px > w + tt.d || py < -tt.d || py > h + tt.d) continue;
          var dd = tt.d / K * sc;
          if (u >= 1 && !rot && sxs === 1 && Math.abs(sc - 1) < .002) { x.drawImage(tt.c1, px - dd / 2, py - dd / 2, dd, dd); continue; }
          x.save(); x.translate(px, py); if (rot) x.rotate(rot); if (sxs !== 1) x.scale(sxs, 1);
          x.globalAlpha = Math.min(1, u * 4); x.drawImage(sc > 1.02 || u < 1 ? tt.cv : tt.c1, -dd / 2, -dd / 2, dd, dd); x.restore();
        }
        x.globalAlpha = 1;
        /* now and then one of them moves: a ping */
        if (!REDUCE && bt > 3000 && now > nextPing) {
          nextPing = now + 2100 + Math.random() * 900;
          var vis = []; for (k = 0; k < MORE; k++) { var pp = T[k].p; if (pp && pp[0] > F.s && pp[0] < w - F.s && pp[1] > 0 && pp[1] < h) vis.push(k); }
          if (vis.length) pings.push({ k: vis[(Math.random() * vis.length) | 0], t: now });
        }
        pings = pings.filter(function (g) { return now - g.t < 1200; });
        pings.forEach(function (g) {
          var pp = T[g.k].p; if (!pp) return; var pu = clamp((now - g.t) / 1200, 0, 1), r = F.s * .58 + eout(pu) * F.s * .55;
          rr(x, pp[0] - r, pp[1] - r, r * 2, r * 2, r * .42); x.strokeStyle = 'rgba(250,24,150,' + (.55 * (1 - pu)).toFixed(3) + ')'; x.lineWidth = 2; x.stroke();
        });
      }
      var scrollT = 0; W.addEventListener('scroll', function () { scrollT = performance.now(); }, { passive: true });
      function go() {
        if (REDUCE) { hero.classList.remove('fx-pre'); [0, 600, 1800].forEach(function (ms) { setTimeout(function () { last = 0; frame(performance.now()); }, ms); }); return; }
        (function f(now) {
          requestAnimationFrame(f);
          if (el._vis === false) { last = 0; return; }
          if (clk > 6500 && (now - scrollT < 180)) { last = 0; return; }
          if (clk > 6500 && last && now - last < 30) return;
          frame(now);
        })(performance.now());
      }
      var fonts = D.fonts && D.fonts.load ? Promise.all([D.fonts.load('400 40px "DM Serif Display"'), D.fonts.load('italic 400 40px "EB Garamond"'), D.fonts.load('400 16px "DM Sans"')]) : Promise.resolve();
      var started = false, waited = 0;
      function kick() {
        if (started) return; var hh = D.getElementById('fo-header');
        if (hh && !hh.offsetHeight && waited < 1500) { waited += 50; setTimeout(kick, 50); return; }
        started = true; SC.fullvs.size(el); go();
      }
      fonts.then(kick, kick); setTimeout(kick, 1600);
    }
  };
})();
