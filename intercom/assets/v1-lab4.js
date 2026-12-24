/* The top of the fold, 31 to 40: ten named web effects, each one carrying the problem.
   Exploded view, before/after, liquid distortion, venom button, spiral gallery, particle portrait,
   image accordion, ASCII animation, 3D parallax, dither explosion. Light only.
   Invented examples say they are illustrative; every figure is an estimate. */
(function () {
  'use strict';
  var V = window.V3, SC = V.scene, D = document, W = window;
  var REDUCE = !!(W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var PINK = '#FA1896', INK = '#1B2240', BG = '#FBF5EE', DPR = Math.min(W.devicePixelRatio || 1, 2);
  function wide() { return W.innerWidth >= 900; }
  function logos() { return (W.V3_LOGOS || []).slice(0, 50); }
  function svgEl(tag, at) { var e = D.createElementNS('http://www.w3.org/2000/svg', tag); for (var k in at) e.setAttribute(k, at[k]); return e; }
  function loop(el, fps, f) {
    var last = 0;
    (function t(now) {
      el._raf = requestAnimationFrame(t);
      if (el._vis === false) { last = 0; return; }
      if (last && now - last < 1000 / fps - 2) return;
      var dt = last ? Math.min(100, now - last) : 16; last = now; f(now, dt);
    })(performance.now());
  }
  function after(el, ms, f) { setTimeout(function w() { if (el._vis === false) { setTimeout(w, 250); return; } f(); }, ms); }
  function canvasFit(cv, s) {
    var k = s || DPR, w = cv.clientWidth, h = cv.clientHeight;
    if (cv.width !== Math.round(w * k) || cv.height !== Math.round(h * k)) { cv.width = Math.round(w * k); cv.height = Math.round(h * k); }
    var x = cv.getContext('2d'); x.setTransform(k, 0, 0, k, 0, 0); return { x: x, w: w, h: h };
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function eio(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function eout(t) { return 1 - Math.pow(1 - t, 3); }
  function hintOff(el) { var h = el.querySelector('.l3-hint'); if (h) h.classList.add('off'); }
  function mono(x, px, weight) { x.font = (weight || 700) + ' ' + px + 'px "JetBrains Mono", ui-monospace, monospace'; }
  function rrect(x, X, Y, w, h, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
  function sprites(list, r) {
    return list.map(function (src) {
      var pad = 3, d = r * 2 + pad * 2, cv = D.createElement('canvas'), x = cv.getContext('2d'), im = new Image();
      cv.width = cv.height = Math.ceil(d * DPR);
      var paint = function () {
        x.setTransform(DPR, 0, 0, DPR, 0, 0); x.clearRect(0, 0, d, d);
        x.save(); x.shadowColor = 'rgba(27,34,64,.25)'; x.shadowBlur = 3; x.shadowOffsetY = 1;
        x.beginPath(); x.arc(d / 2, d / 2, r, 0, 6.2832); x.fillStyle = '#fff'; x.fill(); x.restore();
        if (im.complete && im.naturalWidth) { x.save(); x.beginPath(); x.arc(d / 2, d / 2, r - 1, 0, 6.2832); x.clip(); x.drawImage(im, d / 2 - r + 1.4, d / 2 - r + 1.4, (r - 1.4) * 2, (r - 1.4) * 2); x.restore(); }
        x.beginPath(); x.arc(d / 2, d / 2, r - .5, 0, 6.2832); x.strokeStyle = 'rgba(27,34,64,.14)'; x.lineWidth = 1; x.stroke();
      };
      im.decoding = 'async'; im.onload = paint; im.src = src; paint();
      return { c: cv, d: d, h: d / 2, im: im };
    });
  }
  function fontsReady(f) { (D.fonts && D.fonts.ready ? D.fonts.ready : Promise.resolve()).then(f, f); }

  /* 31 ---------------- Exploded view: one card, five layers of rules ---------------- */
  SC.explode = {
    L: ['The card you see', 'Earn rates and caps', 'Transfer ratios', 'Credits and dates', 'Terms behind it all'],
    build: function (el) {
      el.classList.add('vz', 'lab-vis', 'lv-big', 'lv-bleed', 'lv-exp');
      el.innerHTML = '<div class="l3-st ex"><svg aria-hidden="true"></svg></div>'
        + '<p class="lv-cap">Every card is layers of rules.<b class="ln">Any layer can change.</b></p><p class="lv-ill">Illustrative</p>';
      el.setAttribute('role', 'img'); el.setAttribute('aria-label', 'A card comes apart into five layers: the card you see, earn rates and caps, transfer ratios, credits and dates, and the terms behind it all; the transfer ratio layer changes');
    },
    setup: function (el) {
      var self = this, st = el.querySelector('.ex'), svg = st.querySelector('svg'), w = st.clientWidth || 393, h = st.clientHeight || 144;
      svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h); svg.innerHTML = '';
      var s = wide() ? 1.55 : 1, cw = 96 * s, ch = 60 * s, isoH = (cw + ch) * .5, gap = Math.max(8, Math.min(18 * s, (h - isoH - 12) / 4));
      var ox = Math.max(14, w * .06) + ch * .866, oy = h / 2 + 2 * gap - isoH / 2 + 2, M = 'matrix(.866 .5 -.866 .5 0 0)';
      var E = { s: s, cw: cw, ch: ch, gap: gap, ox: ox, oy: oy, G: [], T: [], Ln: [] };
      for (var i = 4; i >= 0; i--) {
        var g = svgEl('g', { class: 'ex-l ex-' + i }), m = svgEl('g', { transform: M });
        m.appendChild(svgEl('rect', { class: 'ex-b', x: 0, y: 0, width: cw, height: ch, rx: 6 * s }));
        var add = function (tag, at) { m.appendChild(svgEl(tag, at)); };
        if (i === 0) { add('rect', { class: 'ex-chip', x: 9 * s, y: 20 * s, width: 14 * s, height: 11 * s, rx: 2 * s }); for (var q = 0; q < 4; q++) add('rect', { class: 'ex-d', x: (9 + q * 18) * s, y: 40 * s, width: 13 * s, height: 3.4 * s, rx: 1.7 * s }); add('rect', { class: 'ex-d', x: 9 * s, y: 9 * s, width: 28 * s, height: 3.6 * s, rx: 1.8 * s }); }
        if (i === 1) { [26, 40, 18, 32].forEach(function (b, q) { add('rect', { class: 'ex-bar', x: 10 * s, y: (10 + q * 11) * s, width: b * 1.6 * s, height: 6 * s, rx: 3 * s }); }); }
        if (i === 2) { [[18, 18], [48, 30], [78, 18]].forEach(function (p) { add('circle', { class: 'ex-n', cx: p[0] * s, cy: p[1] * s, r: 7 * s }); }); add('path', { class: 'ex-ar', d: 'M' + 25 * s + ' ' + 21 * s + 'L' + 41 * s + ' ' + 27 * s + 'M' + 55 * s + ' ' + 27 * s + 'L' + 71 * s + ' ' + 21 * s }); }
        if (i === 3) { for (var r = 0; r < 3; r++) for (var c = 0; c < 6; c++) add('rect', { class: (r * 6 + c) % 5 === 2 ? 'ex-cal on' : 'ex-cal', x: (10 + c * 13) * s, y: (10 + r * 14) * s, width: 10 * s, height: 10 * s, rx: 2 * s }); }
        if (i === 4) { for (var k = 0; k < 6; k++) add('rect', { class: 'ex-d', x: 10 * s, y: (8 + k * 8) * s, width: (k % 2 ? 58 : 72) * s, height: 3 * s, rx: 1.5 * s }); }
        g.appendChild(m); svg.appendChild(g); E.G[i] = g;
      }
      this.L.forEach(function (t, i) {
        var ln = svgEl('path', { class: 'ex-ln' }), tx = svgEl('text', { class: 'ex-t' });
        tx.textContent = t; svg.appendChild(ln); svg.appendChild(tx); E.Ln[i] = ln; E.T[i] = tx;
      });
      E.chg = svgEl('text', { class: 'ex-chg' }); E.chg.textContent = 'from 1:1 to 4:3'; svg.appendChild(E.chg);
      E.place = function (open, hot) {
        for (var i = 0; i < 5; i++) {
          var z = (4 - i) * lerp(2.2, E.gap, open), y = E.oy - z;
          E.G[i].setAttribute('transform', 'translate(' + E.ox.toFixed(1) + ' ' + y.toFixed(1) + ')');
          var rx = E.ox + E.cw * .866, ry = y + E.cw * .5, lx = rx + 16;
          E.Ln[i].setAttribute('d', 'M' + (rx + 3).toFixed(1) + ' ' + ry.toFixed(1) + 'H' + (lx - 2).toFixed(1));
          E.T[i].setAttribute('x', lx.toFixed(1)); E.T[i].setAttribute('y', (ry + 3.5).toFixed(1));
          var a = clamp((open - .55) / .45, 0, 1); E.T[i].style.opacity = a; E.Ln[i].style.opacity = a;
          if (i === 2) { var lw = 0; try { lw = E.T[2].getComputedTextLength(); } catch (_) { lw = 96; } E.chg.setAttribute('x', (lx + lw + 6).toFixed(1)); E.chg.setAttribute('y', (ry + 3.5).toFixed(1)); E.chg.style.opacity = a * hot; }
        }
        st.classList.toggle('hot', hot > .5);
      };
      return E;
    },
    play: function (el) {
      if (el._run) return; el._run = 1;
      var E = this.setup(el), t0 = performance.now();
      if (REDUCE) { E.place(1, 1); return; }
      loop(el, 60, function (now) {
        var t = (now - t0) % 7600, open, hot = 0;
        if (t < 700) open = 0; else if (t < 1600) open = eio((t - 700) / 900); else if (t < 6000) open = 1; else if (t < 6900) open = 1 - eio((t - 6000) / 900); else open = 0;
        if (t > 3000 && t < 6000) hot = 1;
        E.place(open, hot);
      });
    }
  };

  /* 32 ---------------- Before/after: the rules you signed up for vs the rules you have ---------------- */
  SC.beforeafter = {
    ROWS: [['Transfers to hotel partners', '1:1', '4:3'], ['Award flights from', '25,000 miles', '30,000 miles'], ['Free nights expire in', '12 months', '6 months'], ['Lounge visits', 'Unlimited', '10 a year']],
    build: function (el) {
      var R = this.ROWS, card = function (cls, i) { return '<div class="ba-c ' + cls + '"><b class="ba-ti">Your card terms</b><ul>' + R.map(function (r) { return '<li><span>' + r[0] + '</span><b>' + r[i] + '</b></li>'; }).join('') + '</ul></div>'; };
      el.classList.add('vz', 'lab-vis', 'lv-big', 'lv-ba');
      el.innerHTML = '<div class="l3-st ba">' + card('ba-after', 2) + card('ba-before', 1)
        + '<span class="ba-k ba-kl">When you signed up</span><span class="ba-k ba-kr">Today</span>'
        + '<div class="ba-hd"><i></i><span><svg viewBox="0 0 24 12" aria-hidden="true"><path d="M7 2L2 6l5 4M17 2l5 4-5 4"/></svg></span></div></div>'
        + '<p class="lv-cap">The rules you signed up for<b class="ln">aren’t the rules you have.</b></p><p class="lv-ill">Illustrative terms</p>';
      el.setAttribute('role', 'img'); el.setAttribute('aria-label', 'Before and after: card terms when you signed up next to the same terms today; transfers from 1:1 to 4:3, award flights from 25,000 to 30,000 miles, free nights from 12 to 6 months, lounge visits from unlimited to 10 a year');
    },
    play: function (el) {
      if (el._run) return; el._run = 1;
      var st = el.querySelector('.ba'), x = .82, drag = false, hold = 0, t0 = performance.now();
      var set = function (v) { x = clamp(v, .04, .96); st.style.setProperty('--x', (x * 100).toFixed(2) + '%'); };
      set(.82);
      if (REDUCE) { set(.5); return; }
      var at = function (e) { var r = st.getBoundingClientRect(); return (e.clientX - r.left) / r.width; };
      st.addEventListener('pointerdown', function (e) { drag = true; hintOff(el); set(at(e)); try { st.setPointerCapture(e.pointerId); } catch (_) { } });
      st.addEventListener('pointermove', function (e) { if (drag) set(at(e)); });
      var up = function () { if (drag) { drag = false; hold = performance.now() + 3500; } };
      st.addEventListener('pointerup', up); st.addEventListener('pointercancel', up);
      loop(el, 60, function (now) {
        if (drag || now < hold) { if (!drag && hold && now >= hold - 20) t0 = now - 1000; return; }
        var c = ((now - t0) % 6400) / 6400, v;
        if (c < .12) v = .82; else if (c < .42) v = lerp(.82, .2, eio((c - .12) / .3)); else if (c < .62) v = .2; else if (c < .92) v = lerp(.2, .82, eio((c - .62) / .3)); else v = .82;
        set(v);
      });
    }
  };

  /* 33 ---------------- Liquid distortion: award prices that won't hold still ---------------- */
  SC.liquid = {
    P: ['110,000', '132,000', '95,000', '140,000', '118,000'],
    build: function (el) {
      el.classList.add('vz', 'lab-vis', 'lv-big', 'lv-bleed', 'lv-lq');
      el.innerHTML = '<div class="l3-st lq"><canvas aria-hidden="true"></canvas><span class="l3-hint">Tap the price</span></div>'
        + '<p class="lv-cap">Award prices don’t hold still.<b class="ln">96 programs set their own tides.</b></p><p class="lv-ill">Illustrative price</p>';
      el.setAttribute('role', 'img'); el.setAttribute('aria-label', 'An award seat from New York to Tokyo; ripples pass through the card and the price in miles keeps changing');
    },
    play: function (el) {
      var self = this; if (el._run) return; el._run = 1;
      var st = el.querySelector('.lq'), cv = st.querySelector('canvas'), src = D.createElement('canvas'), out = D.createElement('canvas'), S = Math.min(DPR, 1.5);
      var pi = 0, fresh = 0, R = [], box = null, sd = null, od = null, W0 = 0, H0 = 0;
      var render = function (w, h) {
        W0 = Math.round(w * S); H0 = Math.round(h * S); src.width = out.width = W0; src.height = out.height = H0;
        var x = src.getContext('2d'); x.setTransform(S, 0, 0, S, 0, 0);
        x.fillStyle = BG; x.fillRect(0, 0, w, h);
        var cw = Math.min(w - 36, wide() ? 420 : 340), chh = h - 18, cx = (w - cw) / 2, cy = 9, sc = wide() ? 1.35 : 1;
        x.save(); x.shadowColor = 'rgba(27,34,64,.18)'; x.shadowBlur = 18; x.shadowOffsetY = 8; rrect(x, cx, cy, cw, chh, 14); x.fillStyle = '#fff'; x.fill(); x.restore();
        rrect(x, cx + .5, cy + .5, cw - 1, chh - 1, 14); x.strokeStyle = '#EFE6DA'; x.lineWidth = 1; x.stroke();
        x.textBaseline = 'alphabetic'; x.textAlign = 'left';
        mono(x, 10.5 * sc, 700); x.fillStyle = PINK; x.fillText('AWARD SEAT', cx + 18, cy + 24 * sc);
        x.font = '400 ' + (21 * sc) + 'px "DM Serif Display", Georgia, serif'; x.fillStyle = INK; x.fillText('New York to Tokyo', cx + 18, cy + 50 * sc);
        x.font = '500 ' + (12.5 * sc) + 'px "DM Sans", system-ui, sans-serif'; x.fillStyle = '#3B4057'; x.fillText('Business class, round trip', cx + 18, cy + 68 * sc);
        var py = cy + chh - 16 * sc;
        x.font = '400 ' + (34 * sc) + 'px "DM Serif Display", Georgia, serif'; x.fillStyle = fresh > performance.now() ? PINK : INK;
        var p = self.P[pi], pw = x.measureText(p).width; x.fillText(p, cx + 18, py);
        x.font = '600 ' + (13 * sc) + 'px "DM Sans", system-ui, sans-serif'; x.fillStyle = '#686D84'; x.fillText('miles', cx + 24 + pw, py);
        /* a small plane, drawn */
        var px = cx + cw - 40 * sc, pyy = cy + 34 * sc; x.save(); x.translate(px, pyy); x.rotate(-.35); x.scale(sc, sc); x.fillStyle = INK;
        x.beginPath(); x.moveTo(-16, 0); x.lineTo(14, -2); x.quadraticCurveTo(20, 0, 14, 2); x.closePath(); x.fill();
        x.beginPath(); x.moveTo(-2, -1); x.lineTo(-9, -13); x.lineTo(-4, -13); x.lineTo(7, -1); x.closePath(); x.fill();
        x.beginPath(); x.moveTo(-2, 1); x.lineTo(-9, 13); x.lineTo(-4, 13); x.lineTo(7, 1); x.closePath(); x.fill();
        x.beginPath(); x.moveTo(-15, 0); x.lineTo(-19, -6); x.lineTo(-16, -6); x.lineTo(-11, 0); x.closePath(); x.fill(); x.restore();
        box = { x: cx + 10, y: py - 36 * sc, w: pw + 70, h: 46 * sc, cx: cx + 18 + pw / 2, cy: py - 12 * sc };
        sd = x.getImageData(0, 0, W0, H0); od = out.getContext('2d').createImageData(W0, H0);
      };
      var ripple = function (x, y, change) {
        R.push({ x: x, y: y, t: performance.now() });
        if (change) after(el, 260, function () { pi = (pi + 1) % self.P.length; fresh = performance.now() + 1400; var k = canvasFit(cv); render(k.w, k.h); });
      };
      st.addEventListener('click', function (e) {
        var r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; hintOff(el);
        ripple(x, y, box && x > box.x && x < box.x + box.w && y > box.y && y < box.y + box.h);
      });
      var k0 = canvasFit(cv); fontsReady(function () { render(k0.w, k0.h); });
      render(k0.w, k0.h);
      if (REDUCE) { setTimeout(function () { var k = canvasFit(cv); render(k.w, k.h); k.x.drawImage(src, 0, 0, k.w, k.h); }, 400); return; }
      var nextAuto = performance.now() + 900, redFresh = 0;
      loop(el, 30, function (now) {
        var k = canvasFit(cv), x = k.x, w = k.w, h = k.h;
        if (!sd || Math.round(w * S) !== W0 || Math.round(h * S) !== H0) render(w, h);
        if (fresh && now > fresh && now - redFresh > 500) { redFresh = now; fresh = 0; render(w, h); }
        if (now > nextAuto && box) { nextAuto = now + 2700; ripple(box.cx, box.cy, true); }
        R = R.filter(function (r) { return now - r.t < 1700; });
        var s = sd.data, o = od.data, i, px, py, n = R.length, life, front, A;
        var t = now * .003;
        for (py = 0; py < H0; py++) {
          var wy = 1.1 * S * Math.sin(py * .03 / S + t);
          for (px = 0; px < W0; px++) {
            var dx = wy * .6, dy = 1.3 * S * Math.sin(px * .028 / S + t * 1.3);
            for (var q = 0; q < n; q++) {
              var rr = R[q], ex = px - rr.x * S, ey = py - rr.y * S, d2 = ex * ex + ey * ey;
              life = (now - rr.t) / 1700; front = (now - rr.t) * .16 * S; A = 9 * S * (1 - life);
              var lo = front - 30 * S, hi = front + 30 * S;
              if (d2 < hi * hi && d2 > (lo > 0 ? lo * lo : 0)) { var d = Math.sqrt(d2) || 1, df = d - front, amp = A * (1 - Math.abs(df) / (30 * S)) * Math.sin(df / (30 * S) * 6.2832); dx += ex / d * amp; dy += ey / d * amp; }
            }
            var sx = (px - dx) | 0, sy = (py - dy) | 0;
            if (sx < 0) sx = 0; else if (sx >= W0) sx = W0 - 1; if (sy < 0) sy = 0; else if (sy >= H0) sy = H0 - 1;
            var a = (py * W0 + px) * 4, b = (sy * W0 + sx) * 4;
            o[a] = s[b]; o[a + 1] = s[b + 1]; o[a + 2] = s[b + 2]; o[a + 3] = 255;
          }
        }
        out.getContext('2d').putImageData(od, 0, 0);
        x.clearRect(0, 0, w, h); x.drawImage(out, 0, 0, w, h);
      });
    }
  };

  /* 34 ---------------- Venom button: your points, with strings attached ---------------- */
  SC.venom = {
    build: function (el) {
      el.classList.add('vz', 'lab-vis', 'lv-big', 'lv-bleed', 'lv-vn');
      el.innerHTML = '<div class="l3-st vn"><svg aria-hidden="true"></svg><span class="vn-n">Strings attached: <b>0</b></span><span class="l3-hint">Tap your points</span></div>'
        + '<p class="lv-cap">Every point comes with strings attached.<b class="ln">96 sets of them.</b></p>';
      el.setAttribute('role', 'img'); el.setAttribute('aria-label', 'A pink button marked Your points sprouts dark gooey strings that reach out to eight program logos');
    },
    play: function (el) {
      if (el._run) return; el._run = 1;
      var st = el.querySelector('.vn'), svg = st.querySelector('svg'), num = el.querySelector('.vn-n b'), w = st.clientWidth || 393, h = st.clientHeight || 144, L = logos();
      var id = 'vg' + Math.random().toString(36).slice(2, 7), sc = wide() ? 1.4 : 1, bw = 128 * sc, bh = 38 * sc, cx = w / 2, cy = h / 2 + 4;
      svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
      svg.innerHTML = '<defs><filter id="' + id + '" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur in="SourceGraphic" stdDeviation="' + (4.5 * sc) + '" result="b"/><feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -8"/></filter></defs>'
        + '<g class="vn-goo" filter="url(#' + id + ')"></g><g class="vn-lg"></g>'
        + '<g class="vn-btn"><rect x="' + (cx - bw / 2) + '" y="' + (cy - bh / 2) + '" width="' + bw + '" height="' + bh + '" rx="' + bh / 2 + '"/><text x="' + cx + '" y="' + (cy + 5 * sc) + '">Your points</text></g>';
      var goo = svg.querySelector('.vn-goo'), lg = svg.querySelector('.vn-lg'), N = 8, K = 10, T = [];
      goo.appendChild(svgEl('rect', { x: cx - bw / 2 - 3, y: cy - bh / 2 - 3, width: bw + 6, height: bh + 6, rx: bh / 2 + 3 }));
      for (var i = 0; i < N; i++) {
        var a = -Math.PI / 2 + (i + .5) / N * 6.2832, nx = cx + Math.cos(a) * (w * .43), ny = cy + Math.sin(a) * (h * .4);
        var sx = cx + Math.cos(a) * bw * .42, sy = cy + Math.sin(a) * bh * .5, tr = { sx: sx, sy: sy, nx: nx, ny: ny, c: [], k: i };
        for (var q = 0; q < K; q++) { var c = svgEl('circle', { r: 0 }); goo.appendChild(c); tr.c.push(c); }
        tr.node = svgEl('circle', { r: 0 }); goo.appendChild(tr.node);
        var im = svgEl('image', { x: nx - 9 * sc, y: ny - 9 * sc, width: 18 * sc, height: 18 * sc, class: 'vn-im' }), src = L[(i * 6 + 4) % L.length];
        im.setAttribute('href', src); im.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', src);
        var ring = svgEl('circle', { cx: nx, cy: ny, r: 11 * sc, class: 'vn-ring' });
        lg.appendChild(ring); lg.appendChild(im); tr.ring = ring; tr.im = im; T.push(tr);
      }
      var t0 = performance.now(), back = -1;
      var draw = function (now, grow) {
        var on = 0;
        T.forEach(function (tr) {
          var p = clamp((grow - tr.k * 170) / 760, 0, 1), e = eout(p);
          for (var q = 0; q < K; q++) {
            var f = (q + 1) / (K + 1) * e, dx = tr.nx - tr.sx, dy = tr.ny - tr.sy, L2 = Math.sqrt(dx * dx + dy * dy) || 1, wob = Math.sin(now * .004 + q * .9 + tr.k) * 4.5 * sc * Math.sin(Math.PI * f);
            var x = tr.sx + dx * f - dy / L2 * wob, y = tr.sy + dy * f + dx / L2 * wob;
            tr.c[q].setAttribute('cx', x.toFixed(1)); tr.c[q].setAttribute('cy', y.toFixed(1)); tr.c[q].setAttribute('r', (p > 0 ? lerp(6.5, 3.6, f) * sc : 0).toFixed(2));
          }
          var nr = p >= 1 ? 13 * sc + Math.sin(now * .005 + tr.k) * 1.2 : 0;
          tr.node.setAttribute('cx', tr.nx); tr.node.setAttribute('cy', tr.ny); tr.node.setAttribute('r', nr.toFixed(2));
          tr.im.style.opacity = p >= 1 ? 1 : .25; tr.ring.style.opacity = p >= 1 ? 1 : .4;
          if (p >= 1) on++;
        });
        num.textContent = on >= N ? '96' : String(on);
      };
      st.addEventListener('click', function () { hintOff(el); back = performance.now(); });
      if (REDUCE) { draw(t0, 99999); return; }
      loop(el, 30, function (now) {
        var g = now - t0;
        if (back > 0) { var b = (now - back) / 420; if (b >= 1) { back = -1; t0 = now; g = 0; } else g = Math.max(0, 2200 * (1 - b)); }
        else if (g > 8200) { back = now; }
        draw(now, g);
      });
    }
  };

  /* 35 ---------------- Spiral gallery: a coil of changes winding toward you ---------------- */
  SC.spiral = {
    T: ['Ratio changed', 'Prices up', 'Bonus ended', 'Credit moved', 'New award chart', 'Partner added', 'Partner dropped', 'Dates moved', 'Cap lowered', 'Terms updated'],
    build: function (el) {
      el.classList.add('vz', 'lab-vis', 'lv-big', 'lv-bleed', 'lv-sp');
      el.innerHTML = '<div class="l3-st spg"><canvas aria-hidden="true"></canvas><span class="sp-n">Changes landed: <b>0</b></span></div>'
        + '<p class="lv-cap">Every bank, airline and hotel sends changes.<b class="ln">They all spiral toward you.</b></p><p class="lv-ill">Illustrative</p>';
      el.setAttribute('role', 'img'); el.setAttribute('aria-label', 'Cards with program logos and changes such as ratio changed, prices up and bonus ended coil along a spiral toward a pink dot marked You');
    },
    play: function (el) {
      var self = this; if (el._run) return; el._run = 1;
      var cv = el.querySelector('canvas'), num = el.querySelector('.sp-n b'), L = logos(), sc = wide() ? 1.3 : 1, LS = sprites(L, 8 * sc), landed = 0, pulse = 0;
      var card = function (i) {
        var label = self.T[i % self.T.length], c = D.createElement('canvas'), x = c.getContext('2d');
        mono(x, 10.5 * sc, 700); var tw = x.measureText(label).width, cw = tw + 40 * sc, chh = 26 * sc;
        c.width = Math.ceil((cw + 8) * DPR); c.height = Math.ceil((chh + 10) * DPR);
        var paint = function () {
          x.setTransform(DPR, 0, 0, DPR, 0, 0); x.clearRect(0, 0, cw + 8, chh + 10);
          x.save(); x.shadowColor = 'rgba(27,34,64,.2)'; x.shadowBlur = 6; x.shadowOffsetY = 2; rrect(x, 4, 3, cw, chh, 8 * sc); x.fillStyle = '#fff'; x.fill(); x.restore();
          var s2 = LS[(i * 7) % LS.length]; x.drawImage(s2.c, 4 + 4 * sc, 3 + chh / 2 - s2.h, s2.d, s2.d);
          mono(x, 10.5 * sc, 700); x.fillStyle = INK; x.textBaseline = 'middle'; x.fillText(label, 4 + 30 * sc, 3 + chh / 2 + .5);
        };
        paint(); setTimeout(paint, 900); setTimeout(paint, 2400);
        return { c: c, w: cw + 8, h: chh + 10 };
      };
      var N = 12, C = [], i;
      for (i = 0; i < N; i++) C.push({ s: (i + .5) / N, k: i, img: card(i) });
      var nextK = N;
      var frame = function (now, dt) {
        var k = canvasFit(cv), x = k.x, w = k.w, h = k.h, yx = w * .1 + 14, cy = h * .54, Ry = h * .33, x1 = w + 40, turns = 1.6, tt = now * .0012;
        x.clearRect(0, 0, w, h);
        var pos = function (u) { var ph = u * turns * 6.2832 - tt, rad = lerp(.15, 1, Math.pow(u, .8)); return { x: lerp(yx, x1, u), y: cy + Math.sin(ph) * Ry * rad, d: Math.cos(ph) }; };
        /* the coil itself, faint */
        x.lineWidth = 1.2;
        for (i = 0; i < 160; i++) { var a = pos(i / 160), b = pos((i + 1) / 160); x.strokeStyle = 'rgba(250,24,150,' + (.06 + .16 * (a.d + 1) / 2).toFixed(3) + ')'; x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.stroke(); }
        if (!REDUCE) C.forEach(function (c) { c.s -= (dt || 16) / 11000; if (c.s <= 0) { c.s += 1; c.k = nextK++; c.img = card(c.k); landed++; num.textContent = landed; pulse = now; } });
        var order = C.map(function (c) { var p = pos(c.s); return { c: c, p: p }; }).sort(function (a, b) { return a.p.d - b.p.d; });
        var ph = pulse ? clamp((now - pulse) / 650, 0, 1) : 1;
        x.beginPath(); x.arc(yx, cy, 13 * sc + ph * 24, 0, 6.2832); x.fillStyle = 'rgba(250,24,150,' + (.22 * (1 - ph)).toFixed(3) + ')'; x.fill();
        order.forEach(function (o) {
          var c = o.c, p = o.p, depth = (p.d + 1) / 2, s2 = (.55 + .45 * depth) * clamp(c.s * 4, .25, 1), a2 = (.35 + .65 * depth) * clamp(c.s / .06, 0, 1) * clamp((1 - c.s) / .06, 0, 1);
          x.globalAlpha = a2; x.drawImage(c.img.c, p.x - c.img.w * s2 / 2, p.y - c.img.h * s2 / 2, c.img.w * s2, c.img.h * s2);
        });
        x.globalAlpha = 1;
        x.save(); x.shadowColor = 'rgba(250,24,150,.5)'; x.shadowBlur = 12; x.beginPath(); x.arc(yx, cy, 14 * sc, 0, 6.2832); x.fillStyle = PINK; x.fill(); x.restore();
        x.fillStyle = '#fff'; mono(x, 8.5 * sc); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('YOU', yx, cy + .5); x.textAlign = 'left';
      };
      if (REDUCE) { [0, 900, 2400].forEach(function (ms) { setTimeout(function () { frame(performance.now(), 0); }, ms); }); return; }
      loop(el, 30, frame);
    }
  };

  /* 36 ---------------- Particle portrait: you, bag packed ---------------- */
  SC.portrait = {
    SRC: 'img/ind/consulting-2-800.webp', CROP: [226, 222, 484, 500],
    build: function (el) {
      el.classList.add('vz', 'lab-vis', 'lv-big', 'lv-bleed', 'lv-pt2');
      el.innerHTML = '<div class="l3-st pp"><canvas aria-hidden="true"></canvas><span class="l3-hint">Tap the picture</span></div>'
        + '<p class="lv-cap">You’re the one with the bag packed.<b class="ln">96 programs decide what your points buy.</b></p>';
      el.setAttribute('role', 'img'); el.setAttribute('aria-label', 'A traveler with a carry-on at an airport window, drawn in pink and navy points that scatter and come back together');
    },
    play: function (el) {
      var self = this; if (el._run) return; el._run = 1;
      var st = el.querySelector('.pp'), cv = st.querySelector('canvas'), P = [], ready = false, kick = null, t0 = performance.now(), F = [];
      var im = new Image(); im.decoding = 'async';
      var make = function () {
        var k = canvasFit(cv), w = k.w, h = k.h, cr = self.CROP, th = h - 6, tw = th * cr[2] / cr[3], ox = (w - tw) / 2, oy = 3, g = wide() ? 3.2 : 2.6;
        var off = D.createElement('canvas'); off.width = Math.ceil(tw); off.height = Math.ceil(th); var o = off.getContext('2d');
        o.drawImage(im, cr[0], cr[1], cr[2], cr[3], 0, 0, off.width, off.height);
        var d = o.getImageData(0, 0, off.width, off.height).data;
        P = [];
        for (var y = 0; y < off.height; y += g) for (var x = 0; x < off.width; x += g) {
          var a = ((y | 0) * off.width + (x | 0)) * 4, lum = (d[a] * .299 + d[a + 1] * .587 + d[a + 2] * .114) / 255;
          if (lum > .42) continue;
          var ix = cr[0] + x / tw * cr[2], iy = cr[1] + y / th * cr[3], me = ix > 300 && ix < 522 && iy > 326 && iy < 706 && !(ix > 420 && iy < 400);
          P.push({ tx: ox + x, ty: oy + y, x: Math.random() * w, y: Math.random() * h, vx: 0, vy: 0, c: me ? PINK : 'rgba(27,34,64,' + (.35 + (.42 - lum) * 1.4).toFixed(2) + ')', r: me ? 1.25 : 1.05 });
        }
        F = []; for (var q = 0; q < 96; q++) F.push({ a: Math.random() * 6.2832, r: .55 + Math.random() * .4, s: (Math.random() < .5 ? -1 : 1) * (.00008 + Math.random() * .00012) });
        ready = true;
      };
      im.onload = make; im.src = this.SRC;
      st.addEventListener('click', function (e) { var r = cv.getBoundingClientRect(); kick = { x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now() }; hintOff(el); });
      var frame = function (now, dt) {
        var k = canvasFit(cv), x = k.x, w = k.w, h = k.h, f = Math.min(2, (dt || 16) / 16);
        x.clearRect(0, 0, w, h); if (!ready) return;
        if (!REDUCE && !kick && (now - t0) % 7000 < 30 && now - t0 > 1000) kick = { x: w + 40, y: h / 2, t: now, soft: true };
        if (kick) {
          var age = now - kick.t;
          if (age < 40) P.forEach(function (p) { var dx = p.x - kick.x, dy = p.y - kick.y, d = Math.sqrt(dx * dx + dy * dy) || 1, s = (kick.soft ? 260 : 120) / (d + 30) * (kick.soft ? 1.4 : 3.2); p.vx += dx / d * s; p.vy += dy / d * s; });
          if (age > 60) kick = null;
        }
        /* the 96, drifting around the edges */
        x.fillStyle = 'rgba(27,34,64,.5)';
        F.forEach(function (q) { if (!REDUCE) q.a += q.s * (dt || 16); var px = w / 2 + Math.cos(q.a) * w * .48 * q.r, py = h / 2 + Math.sin(q.a) * h * .46 * q.r; x.beginPath(); x.arc(px, py, 1.7, 0, 6.2832); x.fill(); });
        for (var i = 0; i < P.length; i++) {
          var p = P[i];
          if (REDUCE) { p.x = p.tx; p.y = p.ty; }
          else { p.vx = (p.vx + (p.tx - p.x) * .045 * f) * .86; p.vy = (p.vy + (p.ty - p.y) * .045 * f) * .86; p.x += p.vx * f; p.y += p.vy * f; }
          x.fillStyle = p.c; x.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
        }
      };
      if (REDUCE) { im.addEventListener('load', function () { frame(performance.now(), 16); }); return; }
      loop(el, 30, frame);
    }
  };

  /* 37 ---------------- Image accordion: whatever you run ---------------- */
  SC.accordion = {
    P: [['Restaurants', 'restaurants', 'Food, payroll, card fees.'], ['Contractors', 'contractors-3', 'Fuel, materials, subs.'], ['Salons', 'salons', 'Product, rent, software.'], ['Auto repair', 'auto-repair-shop', 'Parts, tools, shop rent.'],
      ['Landscaping', 'landscaping-3', 'Fuel, equipment, plants.'], ['E-commerce', 'ecommerce', 'Ads, inventory, shipping.'], ['Dental', 'dental', 'Supplies, lab fees, software.'], ['Trucking', 'trucking-2', 'Fuel, tolls, repairs.']],
    build: function (el) {
      var n = wide() ? 8 : 6;
      el.classList.add('vz', 'lab-vis', 'lv-big', 'lv-acc');
      el.innerHTML = '<div class="l3-st ac" role="group" aria-label="Businesses like yours">' + this.P.slice(0, n).map(function (p, i) {
        return '<button type="button" class="ac-p' + (i ? '' : ' on') + '" data-t="' + p[0] + '" style="background-image:url(img/ind/' + p[1] + '-800.webp)" aria-label="' + p[0] + '"><span class="ac-tab">' + p[0] + '</span>'
          + '<span class="ac-card"><b>' + p[0] + '</b><em>' + p[2] + '</em><i>96 programs decide what that spend earns.</i></span></button>';
      }).join('') + '</div><p class="lv-cap">Whatever you run,<b class="ln">96 programs set the rules on your spend.</b></p>';
    },
    play: function (el) {
      if (el._run) return; el._run = 1;
      var B = [].slice.call(el.querySelectorAll('.ac-p')), k = 0, hold = 0;
      var open = function (i) { k = i; B.forEach(function (b, j) { b.classList.toggle('on', j === i); }); };
      B.forEach(function (b, i) { b.addEventListener('click', function () { open(i); hold = performance.now() + 7000; }); });
      D.addEventListener('change', function (e) {
        var t = e.target; if (!t.matches || !t.matches('select.v3-trade')) return;
        B.forEach(function (b, i) { if (b.getAttribute('data-t') === t.value) { open(i); hold = performance.now() + 9000; } });
      });
      if (REDUCE) return;
      (function tick() { after(el, 2300, function () { if (performance.now() > hold) open((k + 1) % B.length); tick(); }); })();
    }
  };

  /* 38 ---------------- ASCII animation: a card made of rules ---------------- */
  SC.ascii = {
    FRONT: (function () { var B = '+' + new Array(31).join('-') + '+', r = function (t) { return '|' + (t + new Array(31).join(' ')).slice(0, 30) + '|'; }, E = r('');
      return [B, r(' BUSINESS                  )))'), E, r(' [@@@]'), r(' [@@@]'), r(' 4X 1:1 CAP 12/31 4:3 2X %'), E, r(' **** **** **** ****'), E, r(' YOUR BUSINESS          12/31'), B]; })(),
    BACK: (function () { var B = '+' + new Array(31).join('-') + '+', r = function (t) { return '|' + (t + new Array(31).join(' ')).slice(0, 30) + '|'; }, E = r(''), Z = '|' + new Array(31).join('=') + '|';
      return [B, E, Z, Z, E, r(' TERMS APPLY. TERMS CHANGE.'), E, r(' SUBJECT TO CHANGE.'), r(' 96 PROGRAMS. 96 RULEBOOKS.'), E, B]; })(),
    build: function (el) {
      el.classList.add('vz', 'lab-vis', 'lv-big', 'lv-bleed', 'lv-as');
      el.innerHTML = '<div class="l3-st asc"><canvas aria-hidden="true"></canvas></div>'
        + '<p class="lv-cap">Every card is made of rules.<b class="ln">96 programs keep rewriting them.</b></p>';
      el.setAttribute('role', 'img'); el.setAttribute('aria-label', 'A card drawn in text characters turns and flips; its face reads business and a line of rules, its back reads terms apply, terms change, and a pink band rewrites the characters as it passes');
    },
    play: function (el) {
      var self = this; if (el._run) return; el._run = 1;
      var cv = el.querySelector('canvas'), t0 = performance.now(), GL = '0123456789:X%', TC = this.FRONT[0].length, TR = this.FRONT.length;
      var frame = function (now) {
        var k = canvasFit(cv), x = k.x, w = k.w, h = k.h, fs = wide() ? 16 : 9.5;
        mono(x, fs, 700); var cw = x.measureText('M').width, chh = fs * 1.12, cols = Math.floor(w / cw), rows = Math.floor(h / chh), ox = (w - cols * cw) / 2, oy = (h - rows * chh) / 2;
        var t = REDUCE ? 0 : now - t0, cyc = t % 9000, flip = cyc < 4000 ? 0 : cyc < 4900 ? eio((cyc - 4000) / 900) : cyc < 8100 ? 1 : 1 - eio((cyc - 8100) / 900);
        /* the card is sized so each template letter lands in one cell when it faces you */
        var yaw = Math.sin(t * .0011) * .38 + flip * Math.PI, pitch = .1 + Math.sin(t * .0007) * .05, A = 1, B = A * (TR * chh) / (TC * cw), D3 = 3.6;
        var F = Math.min((TC * cw / 2) * D3 / A, h * .49 * D3 / B);
        var cy2 = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
        /* card axes after turning: e1 along the width, e2 along the height */
        var e1 = [cy2, sy * sp, -sy * cp], e2 = [0, cp, sp], n;
        n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
        var front = n[2] > 0, br = Math.abs(n[0] * -.35 + n[1] * -.45 + n[2] * .82), band = ((t % 3600) / 1600) * 1.6 - .3;
        x.clearRect(0, 0, w, h); x.textBaseline = 'top';
        for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
          var a = (ox + (c + .5) * cw - w / 2) / F, b = (oy + (r + .5) * chh - h / 2) / F, den = n[0] * a + n[1] * b - n[2];
          if (Math.abs(den) < 1e-6) continue;
          var lam = -n[2] * D3 / den; if (lam <= 0) continue;
          var P = [lam * a, lam * b, D3 - lam], u = P[0] * e1[0] + P[1] * e1[1] + P[2] * e1[2], v = P[0] * e2[0] + P[1] * e2[1] + P[2] * e2[2];
          if (u < -A || u > A || v < -B || v > B) continue;
          var U = (u + A) / (2 * A), Vv = (v + B) / (2 * B); if (!front) U = 1 - U;
          var tc = Math.min(TC - 1, Math.floor(U * TC)), tr = Math.min(TR - 1, Math.floor(Vv * TR)), ch = (front ? self.FRONT : self.BACK)[tr].charAt(tc), hot = Math.abs(U - band) < .06;
          if (ch === ' ') { ch = br > .75 ? ':' : '.'; x.fillStyle = hot ? 'rgba(250,24,150,.55)' : 'rgba(27,34,64,.28)'; }
          else { if (hot && /[A-Z0-9:%]/.test(ch)) ch = GL.charAt((Math.random() * GL.length) | 0); x.fillStyle = hot ? PINK : INK; }
          x.fillText(ch, ox + c * cw, oy + r * chh);
        }
      };
      fontsReady(function () { frame(performance.now()); });
      if (REDUCE) return;
      loop(el, 24, frame);
    }
  };

  /* 39 ---------------- 3D parallax: 96 rulebooks deep ---------------- */
  SC.parallax = {
    build: function (el) {
      el.classList.add('vz', 'lab-vis', 'lv-big', 'lv-bleed', 'lv-px');
      el.innerHTML = '<div class="l3-st plx"><canvas aria-hidden="true"></canvas><span class="l3-hint">Move to look around</span></div>'
        + '<p class="lv-cap">96 rulebooks deep.<b class="ln">You’re on page 1.</b></p>';
      el.setAttribute('role', 'img'); el.setAttribute('aria-label', 'A stack of program rulebooks recedes into the distance behind a pink card that reads page 1 of 96');
    },
    play: function (el) {
      if (el._run) return; el._run = 1;
      var st = el.querySelector('.plx'), cv = st.querySelector('canvas'), sc = wide() ? 1.75 : 1, LS = sprites(logos(), 9 * sc), N = 26, C = [], i, tgt = { x: 0, y: 0 }, cam = { x: 0, y: 0 }, upd = { i: -1, t: 0 }, moved = 0;
      for (i = 0; i < N; i++) C.push({ z: 1 + i * .5, x: Math.sin(i * .7) * 62 * sc + i * 3.2 * sc, y: Math.cos(i * .53) * 10 * sc - i * 1.8 * sc, s: LS[(i * 7 + 1) % LS.length] });
      var move = function (e) { var r = st.getBoundingClientRect(); tgt.x = ((e.clientX - r.left) / r.width - .5) * 2; tgt.y = ((e.clientY - r.top) / r.height - .5) * 2; moved = performance.now(); hintOff(el); };
      st.addEventListener('pointermove', move); st.addEventListener('pointerdown', move);
      var frame = function (now) {
        var k = canvasFit(cv), x = k.x, w = k.w, h = k.h, cx = w * .5, cy = h * .52, cw = 116 * sc, chh = 70 * sc;
        if (now - moved > 2500 && !REDUCE) { tgt.x = Math.sin(now * .0005) * .8; tgt.y = Math.cos(now * .0004) * .35; }
        cam.x += (tgt.x * 46 * sc - cam.x) * .06; cam.y += (tgt.y * 16 * sc - cam.y) * .06;
        if (!REDUCE && now - upd.t > 2600) { upd = { i: 3 + ((Math.random() * (N - 6)) | 0), t: now }; }
        x.clearRect(0, 0, w, h);
        for (i = N - 1; i >= 0; i--) {
          var c = C[i], q2 = i / (N - 1), e2 = eout(q2), s = lerp(1, .2, Math.pow(e2, .85)), near = 1 - q2;
          var px = lerp(w * .27, w * .93, e2) + cam.x * near * 1.1 + Math.sin(now * .0011 + i) * 1.5 * near, py = lerp(cy + 8, h * .2, e2) + cam.y * near * .9;
          var ww = cw * s * (i ? .92 : 1.05), hh = chh * s * (i ? .92 : 1.05), fog = clamp(q2 * 1.1, 0, .92);
          x.globalAlpha = 1 - fog * .85;
          x.save(); if (i < 8) { x.shadowColor = 'rgba(27,34,64,.16)'; x.shadowBlur = 10 * s; x.shadowOffsetY = 4 * s; }
          rrect(x, px - ww / 2, py - hh / 2, ww, hh, 9 * s); x.fillStyle = '#fff'; x.fill(); x.restore();
          var hotc = i === upd.i && now - upd.t < 1600;
          rrect(x, px - ww / 2 + .5, py - hh / 2 + .5, ww - 1, hh - 1, 9 * s); x.strokeStyle = i === 0 || hotc ? PINK : 'rgba(27,34,64,.16)'; x.lineWidth = i === 0 ? 2 : hotc ? 1.6 : 1; x.stroke();
          if (i === 0) {
            mono(x, 10.5 * sc, 700); x.fillStyle = PINK; x.textBaseline = 'alphabetic'; x.textAlign = 'left'; x.fillText('PAGE 1 OF 96', px - ww / 2 + 12, py - hh / 2 + 20 * sc);
            x.fillStyle = 'rgba(27,34,64,.14)'; for (var q = 0; q < 3; q++) { rrect(x, px - ww / 2 + 12, py - hh / 2 + (31 + q * 11) * sc, (q === 2 ? 56 : 86) * sc, 4 * sc, 2 * sc); x.fill(); }
          } else {
            var ls = c.s; x.drawImage(ls.c, px - ww / 2 + 7 * s, py - hh / 2 + 7 * s, ls.d * s * 1.1, ls.d * s * 1.1);
            x.fillStyle = 'rgba(27,34,64,.12)'; for (var r = 0; r < 3; r++) { rrect(x, px - ww / 2 + 10 * s, py - hh / 2 + (32 + r * 11) * s, (r === 2 ? 50 : 82) * s, 4 * s, 2 * s); x.fill(); }
            if (hotc) { mono(x, Math.max(7, 9.5 * s), 700); x.fillStyle = PINK; x.fillText('UPDATED', px - ww / 2 + 34 * s, py - hh / 2 + 18 * s); }
          }
        }
        x.globalAlpha = 1;
      };
      if (REDUCE) { [0, 900, 2400].forEach(function (ms) { setTimeout(function () { frame(performance.now()); }, ms); }); return; }
      loop(el, 30, frame);
    }
  };

  /* 40 ---------------- Dither explosion: one rule change, and the picture rearranges ---------------- */
  SC.dither = {
    S: ['1:1', '4:3', '3:2'],
    build: function (el) {
      el.classList.add('vz', 'lab-vis', 'lv-big', 'lv-bleed', 'lv-dt');
      el.innerHTML = '<div class="l3-st dth"><canvas aria-hidden="true"></canvas><span class="dt-k">Transfer ratio</span><span class="l3-hint">Tap to change it</span></div>'
        + '<p class="lv-cap">One rule change and the picture rearranges.<b class="ln">96 programs can set it off.</b></p><p class="lv-ill">Illustrative ratio</p>';
      el.setAttribute('role', 'img'); el.setAttribute('aria-label', 'A dithered transfer ratio of 1:1 inside a pink halo of dots bursts apart and comes back together as 4:3, then 3:2');
    },
    play: function (el) {
      var self = this; if (el._run) return; el._run = 1;
      var st = el.querySelector('.dth'), cv = st.querySelector('canvas'), P = [], T = [], si = 0, phase = 'hold', pt = performance.now(), sized = '';
      var BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
      var dots = function (txt, w, h, g) {
        var o = D.createElement('canvas'); o.width = Math.ceil(w); o.height = Math.ceil(h); var x = o.getContext('2d');
        var cx = w / 2, cy = h / 2, R = Math.min(h * .42, w * .3), ex = Math.max(1, Math.min(1.9, w / h * .62));
        x.fillStyle = '#000'; x.textAlign = 'center'; x.textBaseline = 'middle';
        x.font = '400 ' + Math.round(h * .74) + 'px "DM Serif Display", Georgia, serif'; x.fillText(txt, cx, cy + h * .03);
        var gl = x.getImageData(0, 0, o.width, o.height).data, out = [];
        for (var y = 0, gy = 0; y < h; y += g, gy++) for (var xx = 0, gx = 0; xx < w; xx += g, gx++) {
          var a = ((y | 0) * o.width + (xx | 0)) * 4 + 3, ig = gl[a] / 255, ex2 = (xx - cx) / ex, dd = Math.sqrt(ex2 * ex2 + (y - cy) * (y - cy)) / R;
          if (ig > .5) out.push([xx, y, INK]);
          else { var ring = Math.pow(clamp(1 - Math.abs(dd - .8) / .32, 0, 1), 1.2) * .95; if (ring > (BAY[(gy % 4) * 4 + (gx % 4)] + .5) / 16) out.push([xx, y, PINK]); }
        }
        return out;
      };
      var prep = function (w, h) {
        var g = wide() ? 3.6 : 3; T = self.S.map(function (s) { return dots(s, w, h, g); });
        var m = Math.max.apply(null, T.map(function (t) { return t.length; }));
        P = []; for (var i = 0; i < m; i++) P.push({ x: w / 2, y: h / 2, vx: 0, vy: 0, a: 0, c: INK });
        aim(si, true); sized = w + 'x' + h;
      };
      var aim = function (s, snap) {
        var tg = T[s], idx = tg.map(function (_, i) { return i; });
        for (var i = idx.length - 1; i > 0; i--) { var j = (Math.random() * (i + 1)) | 0, q = idx[i]; idx[i] = idx[j]; idx[j] = q; }
        P.forEach(function (p, i) { if (i < tg.length) { var d = tg[idx[i]]; p.tx = d[0]; p.ty = d[1]; p.c = d[2]; p.on = 1; } else { p.on = 0; } if (snap && p.on) { p.x = p.tx; p.y = p.ty; p.a = 1; } });
      };
      var boom = function (now, bx, by) {
        if (phase !== 'hold') return; phase = 'out'; pt = now;
        var k = canvasFit(cv), cx = bx == null ? k.w / 2 : bx, cy = by == null ? k.h / 2 : by;
        P.forEach(function (p) { var dx = p.x - cx, dy = p.y - cy, d = Math.sqrt(dx * dx + dy * dy) || 1, s = 5 + Math.random() * 7; p.vx = dx / d * s + (Math.random() - .5) * 3; p.vy = dy / d * s + (Math.random() - .5) * 3; });
      };
      st.addEventListener('click', function (e) { var r = cv.getBoundingClientRect(); hintOff(el); boom(performance.now(), e.clientX - r.left, e.clientY - r.top); });
      var frame = function (now, dt) {
        var k = canvasFit(cv), x = k.x, w = k.w, h = k.h, f = Math.min(2, (dt || 16) / 16);
        if (sized !== w + 'x' + h) prep(w, h);
        if (!REDUCE) {
          if (phase === 'hold' && now - pt > 2600) boom(now);
          if (phase === 'out' && now - pt > 650) { phase = 'in'; pt = now; si = (si + 1) % self.S.length; aim(si); }
          if (phase === 'in' && now - pt > 1500) { phase = 'hold'; pt = now; }
        }
        x.clearRect(0, 0, w, h);
        for (var i = 0; i < P.length; i++) {
          var p = P[i];
          if (phase === 'out') { p.x += p.vx * f; p.y += p.vy * f; p.vx *= .94; p.vy *= .94; }
          else if (p.on) { p.vx = (p.vx + (p.tx - p.x) * .06 * f) * .82; p.vy = (p.vy + (p.ty - p.y) * .06 * f) * .82; p.x += p.vx * f; p.y += p.vy * f; p.a = Math.min(1, p.a + .05 * f); }
          else p.a = Math.max(0, p.a - .06 * f);
          if (p.a <= 0) continue;
          x.globalAlpha = p.a; x.fillStyle = p.c; x.fillRect(p.x - 1.1, p.y - 1.1, 2.2, 2.2);
        }
        x.globalAlpha = 1;
      };
      fontsReady(function () { sized = ''; frame(performance.now(), 16); });
      if (REDUCE) return;
      loop(el, 30, frame);
    }
  };
})();
