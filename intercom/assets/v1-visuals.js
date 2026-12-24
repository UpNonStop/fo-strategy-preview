/* First Officer landing page visuals, v3. Each scene builds itself from the reader's numbers, plays when it comes on screen,
   rebuilds when the trade or spend changes, and pauses its loop off screen. Phone first: drawn for ~330px and scaled up. */
(function () {
  'use strict';
  var V = window.V3, SC = V.scene, D = document, W = window;
  function h(tag, cls, html) { var e = D.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function raf(f) { return requestAnimationFrame(f); }
  var PINK = '#FA1896', INK = '#1B2240';
  var REDUCE = !!(W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ---------------- the leak: where each bill's money goes today ---------------- */
  SC.flow = {
    build: function (el, v, A) { el.classList.add('vz', 'vz-flow'); this.update(el, v, A); },
    update: function (el, v, A) {
      var top = A.bySize(A.named()).slice(0, 4), rest = A.lanes().filter(function (l) { return l[0] === 'Everything else'; })[0];
      var items = top.concat(rest ? [rest] : []);
      var tot = items.reduce(function (s, l) { return s + l[1]; }, 0) || 1;
      var VW = 360, LW = 198, RX = 278, RW = 82, H0 = 318, gap = 10, MIN = 56, MAX = 112;
      /* bands stay proportional, with a floor so a 2-line label fits and a cap so one bill cannot become an empty slab */
      var hs = items.map(function (l) { return Math.max(MIN, Math.min(MAX, l[1] / tot * (H0 - gap * (items.length - 1)))); });
      var sum = hs.reduce(function (a, b) { return a + b; }, 0) + gap * (items.length - 1);
      var y = 0, L = items.map(function (l, i) { var o = { l: l, y: y, h: hs[i] }; y += hs[i] + gap; return o; });
      /* right: one bucket per earning rate today */
      var rates = {}; items.forEach(function (l, i) { var k = (+l[2]).toFixed(1); (rates[k] = rates[k] || []).push(L[i]); });
      var keys = Object.keys(rates).sort(function (a, b) { return b - a; });
      var bh = keys.map(function (k) { return rates[k].reduce(function (s, o) { return s + o.h; }, 0); });
      var bgap = 14, btot = bh.reduce(function (a, b) { return a + b; }, 0) + bgap * (keys.length - 1), by = Math.max(0, (sum - btot) / 2), H = Math.max(sum, btot) + 64;
      var B = keys.map(function (k, i) { var o = { k: +k, y: by, h: bh[i], fill: by }; by += bh[i] + bgap; return o; });
      function bcol(r) { return r < 1.25 ? '#9D96B4' : r < 1.75 ? '#F58CC0' : r < 2.5 ? '#F7489A' : PINK; }
      var defs = '', bands = '', flows = '', idx = 0;
      L.forEach(function (o) {
        var b = B[keys.indexOf((+o.l[2]).toFixed(1))], y0 = o.y, y1 = b.fill; b.fill += o.h;
        var id = 'fg' + (idx++) + Math.random().toString(36).slice(2, 6), c = bcol(+o.l[2]);
        defs += '<linearGradient id="' + id + '" x1="0" x2="1"><stop offset="0" stop-color="#ECE6F4" stop-opacity=".95"/><stop offset=".55" stop-color="' + c + '" stop-opacity=".55"/><stop offset="1" stop-color="' + c + '" stop-opacity=".9"/></linearGradient>';
        var mx = (LW + RX) / 2, d = 'M' + LW + ',' + y0 + 'C' + mx + ',' + y0 + ' ' + mx + ',' + y1 + ' ' + RX + ',' + y1 + 'L' + RX + ',' + (y1 + o.h) + 'C' + mx + ',' + (y1 + o.h) + ' ' + mx + ',' + (y0 + o.h) + ' ' + LW + ',' + (y0 + o.h) + 'Z';
        bands += '<path class="band" style="--d:' + (idx * 0.12).toFixed(2) + 's" d="' + d + '" fill="url(#' + id + ')"/>';
        var cy0 = y0 + o.h / 2, cy1 = y1 + o.h / 2;
        var nl = o.h > 70 ? 3 : o.h > 40 ? 2 : 1;
        for (var q = 0; q < nl; q++) { var off = (q - (nl - 1) / 2) * Math.min(14, o.h / (nl + 1)), a0 = cy0 + off, a1 = cy1 + off; flows += '<path class="cur" style="--d:' + (idx * 0.12 + .9 + q * .3).toFixed(2) + 's;animation-delay:-' + (q * .63).toFixed(2) + 's" d="M' + LW + ',' + a0.toFixed(1) + 'C' + mx + ',' + a0.toFixed(1) + ' ' + mx + ',' + a1.toFixed(1) + ' ' + RX + ',' + a1.toFixed(1) + '"/>'; }
      });
      var low = B[B.length - 1];
      var leak = '';
      for (var k = 0; k < 6; k++) leak += '<circle class="drip" style="--d:' + (k * .37).toFixed(2) + 's" cx="' + (RX + 12 + k * 12) + '" cy="' + (low.y + low.h + 5) + '" r="2.8"/>';
      var svg = '<svg viewBox="0 0 ' + VW + ' ' + H + '" role="img" aria-label="Where ' + A.esc(v.tradeA) + '’s card spend earns today, est."><defs>' + defs + '</defs>' +
        bands + '<g class="curs">' + flows + '</g>' +
        B.map(function (b) { return '<rect class="bk" x="' + RX + '" y="' + b.y + '" width="' + RW + '" height="' + b.h + '" rx="10" fill="' + bcol(b.k) + '"/>'; }).join('') +
        '<g class="drips">' + leak + '</g></svg>';
      var labs = L.map(function (o, i) {
        var cy = o.y + o.h / 2;
        return '<div class="fl-l" style="top:' + (cy / H * 100).toFixed(2) + '%;--d:' + (i * .12).toFixed(2) + 's">' + A.icon(o.l[0]) + '<span><b>' + A.esc(o.l[0]) + '</b><em>' + A.usd(o.l[1]) + '</em></span></div>';
      }).join('') + B.map(function (b) {
        return '<div class="fl-r' + (b.k < 1.25 ? ' low' : '') + (b.h < 40 ? ' sm' : '') + '" style="top:' + (b.y / H * 100).toFixed(2) + '%;height:' + (b.h / H * 100).toFixed(2) + '%"><b>' + A.rx(b.k) + '</b><em>today</em></div>';
      }).join('') + '<div class="fl-leak" style="top:' + ((low.y + low.h + 30) / H * 100).toFixed(2) + '%">left on the table</div>';
      el.innerHTML = '<div class="fl-box" style="aspect-ratio:' + VW + '/' + H + '">' + svg + labs + '</div><p class="vz-cap">Card spend for ' + A.esc(v.tradeA) + ' at <span class="nw">' + A.esc(v.sp) + ' a month</span>, by bill, and the points each earns <span class="nw">per $1 today, est.</span></p>';
    }
  };

  /* ---------------- the rules: a flip board ---------------- */
  var GLY = 'ABCDEFGHIJKLMNOPRSTUVWXYZ0123456789:';
  SC.flap = {
    /* a split-flap board: one rule at a time, every flap the same, pink only for the status light */
    msgs: [['HOTEL TRANSFER', 'FROM 1:1 TO 4:3', 'SINCE 10/01/2026'], ['TRANSFER BONUS', 'OPEN 22 DAYS', 'THEN IT CLOSES'], ['POINTS THAT SIT', 'BUY LESS', 'MONTH BY MONTH']],
    COLS: 16, ROWS: 5,
    grid: function (m) {
      var C = this.COLS, R = this.ROWS, out = [], top = Math.floor((R - m.length) / 2);
      for (var r = 0; r < R; r++) {
        var line = m[r - top] || '', pad = Math.floor((C - line.length) / 2);
        for (var c = 0; c < C; c++) out.push(line[c - pad] || ' ');
      }
      return out;
    },
    build: function (el) {
      el.classList.add('vz', 'vz-flap');
      var g = this.grid(this.msgs[0]), cells = g.map(function (ch) { return '<span class="vb"><b>' + (ch === ' ' ? '' : ch) + '</b></span>'; }).join('');
      var said = this.msgs.map(function (m) { return m.join(' ').toLowerCase().replace(/^./, function (x) { return x.toUpperCase(); }) + '.'; }).join(' ');
      el.innerHTML = '<div class="vb-head"><span>Rules on the desk’s file</span><span class="vb-st"><i></i><em>1 of ' + this.msgs.length + '</em></span></div>'
        + '<div class="vb-board" role="img" aria-label="' + said + '"><div class="vb-grid" aria-hidden="true">' + cells + '</div></div>'
        + '<p class="vz-cap">Programs move these without a call. The desk’s file keeps up.</p>';
      el._fb = { i: 0, cells: [].slice.call(el.querySelectorAll('.vb')), now: g };
    },
    show: function (el, k, A) {
      var self = this, fb = el._fb, to = this.grid(this.msgs[k]), C = this.COLS;
      fb.i = k; el.querySelector('.vb-st em').textContent = (k + 1) + ' of ' + this.msgs.length;
      var st = el.querySelector('.vb-st'); st.classList.remove('on'); void st.offsetWidth; st.classList.add('on');
      fb.cells.forEach(function (cell, n) {
        var target = to[n]; if (fb.now[n] === target) return;
        if (A && A.REDUCE) { cell.firstChild.textContent = target === ' ' ? '' : target; return; }
        var steps = 1 + ((n * 7) % 3), k2 = 0, delay = (n % C) * 32 + Math.floor(n / C) * 70;
        setTimeout(function tick() {
          var ch = k2 < steps ? GLY[(Math.random() * GLY.length) | 0] : target;
          cell.classList.remove('fl'); void cell.offsetWidth; cell.classList.add('fl');
          setTimeout(function () { cell.firstChild.textContent = ch === ' ' ? '' : ch; }, 60);
          if (k2++ < steps) setTimeout(tick, 110);
        }, delay);
      });
      fb.now = to;
    },
    play: function (el, v, A) {
      var self = this; if (el._t || (A && A.REDUCE)) return;
      el._t = setInterval(function () { if (el._vis === false) return; self.show(el, (el._fb.i + 1) % self.msgs.length, A); }, 4600);
    }
  };

  /* ---------------- the perks: rings running down ---------------- */
  SC.rings = {
    perks: [['plane', 'Travel credit', 'resets each year', 7.2], ['bed', 'Free night', 'expires unused', 9.5], ['receipt', 'Statement credit', 'resets each month', 4.6], ['pair', 'Companion fare', 'yearly, then gone', 8.4], ['cup', 'Lounge passes', 'by date', 6.1], ['star', 'Status credit', 'resets in January', 10.2]],
    build: function (el, v, A) {
      el.classList.add('vz', 'vz-rings');
      var html = '<div class="rg-top"><b class="cnt" data-final="$7,029">$7,029</b><span>in credits and perks at face value on 1 business card on the desk’s file. 13 credits, 30 reset dates.</span></div><div class="rg-grid">';
      this.perks.forEach(function (p, i) {
        html += '<div class="rg" style="--t:' + p[3] + 's;--d:-' + (i * 1.7).toFixed(1) + 's"><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="rg-tr" cx="50" cy="50" r="42"/><circle class="rg-pr" cx="50" cy="50" r="42" pathLength="100"/></svg>' + A.icon(p[0], 'rg-ic') + '<b>' + p[1] + '</b><em>' + p[2] + '</em></div>';
      });
      el.innerHTML = html + '</div>';
    }
  };

  /* ---------------- just you: a phone at 11:04 pm ---------------- */
  SC.phone = {
    notes: function (v) {
      return [['#1B2240', 'case', 'Bank', 'Supply houses invoice', 'Due Friday'], ['#107B49', 'people', 'Payroll', 'Payroll runs tomorrow', 'Review before 9 am'], ['#2E7CF6', 'phone', 'Messages', 'A customer', 'Quick question about the quote?'],
        ['#7149C9', 'receipt', 'Card', 'Statement ready', 'Your card statement is ready to view'], ['#BB4401', 'star', 'Rewards', 'Points expiring soon', 'Check your balance'], ['#085884', 'case', 'Email', 'Vendor', 'Updated price list attached']];
    },
    build: function (el, v, A) {
      el.classList.add('vz', 'vz-phone');
      el.innerHTML = '<div class="ph"><div class="ph-scr"><div class="ph-isl"></div><div class="ph-stat"><span>11:04</span><span class="ph-bat"></span></div><div class="ph-lock"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11V8a5 5 0 0110 0v3M5 11h14v10H5z"/></svg></div><div class="ph-time">11:04</div><div class="ph-date">Tuesday night</div><div class="ph-stack"></div></div></div>';
      el._i = 0;
    },
    add: function (el, A) {
      var N = this.notes(), n = N[el._i++ % N.length], st = el.querySelector('.ph-stack');
      var c = h('div', 'nt', '<span class="nt-ap" style="background:' + n[0] + '">' + A.icon(n[1]) + '</span><span class="nt-tx"><span class="nt-hd"><b>' + n[2] + '</b><em>now</em></span><strong>' + n[3] + '</strong><span>' + n[4] + '</span></span>');
      st.insertBefore(c, st.firstChild); raf(function () { raf(function () { c.classList.add('on'); }); });
      var all = st.querySelectorAll('.nt'); for (var i = 4; i < all.length; i++) { (function (x) { x.classList.add('off'); setTimeout(function () { if (x.parentNode) x.parentNode.removeChild(x); }, 600); })(all[i]); }
    },
    play: function (el, v, A) { var self = this; if (el._t) return; for (var i = 0; i < 2; i++) this.add(el, A); el._t = setInterval(function () { if (el._vis !== false) self.add(el, A); }, 1700); }
  };

  /* ---------------- outnumbered: 96 programs around you ---------------- */
  SC.swarm = {
    build: function (el, v, A) {
      el.classList.add('vz', 'vz-swarm');
      el.innerHTML = '<div class="sw-box"><canvas></canvas><span class="sw-you">You</span></div><div class="sw-legend"><span><i class="lg-l"></i>96 bank, airline and hotel loyalty programs on the desk’s file</span><span><i class="lg-y"></i>1 of you</span></div><p class="vz-tm">Not affiliated with, endorsed or sponsored by any bank, airline or hotel program. Program names and logos are trademarks of their owners, shown for identification only.</p>';
      var logos = (W.V3_LOGOS || []).slice(0, 50), sprites = [], n = 96, B = [];
      logos.forEach(function (src, i) {
        var im = new Image(); im.decoding = 'async'; im.src = src;
        im.onload = function () {
          var c = D.createElement('canvas'), s = 96; c.width = c.height = s; var x = c.getContext('2d');
          x.beginPath(); x.arc(s / 2, s / 2, s / 2 - 3, 0, 7); x.fillStyle = '#fff'; x.fill();
          x.save(); x.beginPath(); x.arc(s / 2, s / 2, s / 2 - 9, 0, 7); x.clip();
          var r = Math.min(im.width, im.height), k = (s - 18) / r; x.drawImage(im, (s - im.width * k) / 2, (s - im.height * k) / 2, im.width * k, im.height * k); x.restore();
          x.beginPath(); x.arc(s / 2, s / 2, s / 2 - 3, 0, 7); x.lineWidth = 3; x.strokeStyle = 'rgba(27,34,64,.10)'; x.stroke();
          sprites[i] = c;
        };
      });
      /* 3 tidy orbits around you: logos evenly spaced, the rest of the 96 as dots between them */
      var RINGS = [{ r: .235, L: 10, D: 14, w: .16 }, { r: .335, L: 16, D: 16, w: -.11 }, { r: .435, L: 20, D: 20, w: .075 }], li = 0;
      RINGS.forEach(function (R, ri) {
        var tot = R.L + R.D, off = ri * .37;
        for (var q = 0; q < tot; q++) {
          var isL = R.L && (q * R.L % tot) < R.L && li < logos.length && Math.floor(q * R.L / tot) !== Math.floor((q - 1) * R.L / tot);
          var lgI = isL ? li++ : -1;
          B.push({ i: lgI, lg: isL, ring: ri, r: R.r, w: R.w, p: off + q / tot * 6.2832, sz: isL ? .074 : .016 + (q % 3) * .004, c: q % 2 ? PINK : '#A19CB8', fx: (Math.random() - .5) * 2.4, fy: (Math.random() - .5) * 2.4 });
        }
      });
      el._sw = { B: B, sprites: sprites, t0: 0, entered: 0, rings: RINGS };
    },
    play: function (el) { el._sw.entered = performance.now(); this.resume(el); },
    pause: function (el) { el._run = false; },
    resume: function (el) {
      if (el._run || !el._sw.entered) return; el._run = true;
      var cv = el.querySelector('canvas'), ctx = cv.getContext('2d'), sw = el._sw, dpr = Math.min(W.devicePixelRatio || 1, 2), E = .58, TILT = -.16;
      var lastF = 0;
      function f(now) {
        if (!el._run) return;
        if (!REDUCE && now - lastF < 32) { raf(f); return; }   /* slow orbits: 30 frames a second is plenty */
        lastF = now;
        var s = cv.clientWidth, h = cv.clientHeight;
        if (cv.width !== Math.round(s * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(s * dpr); cv.height = Math.round(h * dpr); }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, s, h);
        var t = REDUCE ? 0 : now / 1000, cx = s / 2, cy = h / 2, k = REDUCE ? 1 : Math.min(1, (now - sw.entered) / 1800), ease = 1 - Math.pow(1 - k, 3), ct = Math.cos(TILT), st = Math.sin(TILT);
        /* the orbits themselves, faint */
        ctx.globalAlpha = .9 * ease; ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(27,34,64,.09)';
        sw.rings.forEach(function (R) { ctx.beginPath(); ctx.ellipse(cx, cy, R.r * s, R.r * s * E, TILT, 0, 6.2832); ctx.stroke(); });
        var P = sw.B.map(function (b) {
          var th = b.p + t * b.w, ca = Math.cos(th), sa = Math.sin(th);
          var x = ca * b.r, y = sa * b.r * E, xr = x * ct - y * st, yr = x * st + y * ct;
          return { b: b, X: cx + (xr + b.fx * (1 - ease)) * s, Y: cy + (yr + b.fy * (1 - ease)) * s, z: sa };
        }).sort(function (a, c) { return a.z - c.z; });
        var youDrawn = false;
        P.forEach(function (p) {
          if (!youDrawn && p.z > 0) { you(); youDrawn = true; }
          var sc = .8 + (p.z + 1) * .14, a = .5 + (p.z + 1) * .25;
          ctx.globalAlpha = a * ease;
          if (p.b.lg && sw.sprites[p.b.i]) { var d = p.b.sz * s * sc * 1.15; ctx.drawImage(sw.sprites[p.b.i], p.X - d / 2, p.Y - d / 2, d, d); }
          else if (!p.b.lg) { ctx.beginPath(); ctx.arc(p.X, p.Y, p.b.sz * s * sc * .5, 0, 7); ctx.fillStyle = p.b.c; ctx.fill(); }
        });
        if (!youDrawn) you();
        ctx.globalAlpha = 1;
        function you() {
          ctx.globalAlpha = 1; var ph = (t % 1.6) / 1.6;
          ctx.beginPath(); ctx.arc(cx, cy, 10 + ph * 22, 0, 7); ctx.strokeStyle = 'rgba(27,34,64,' + (1 - ph) * .35 + ')'; ctx.lineWidth = 1.5; ctx.stroke();
          ctx.beginPath(); ctx.arc(cx, cy, 9, 0, 7); ctx.fillStyle = INK; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#fff'; ctx.stroke();
        }
        if (!REDUCE) raf(f); else el._run = false;
      }
      raf(f);
    }
  };

  /* ---------------- the desk: a thread that answers ---------------- */
  SC.chat = {
    /* a WhatsApp thread on a phone, light mode: green for you, white for the desk, ticks and times as the app shows them */
    msgs: function (v) {
      return [['me', 'Is the ' + v.l1 + ' bill on the right card?', '11:06 PM'], ['fo', 'It earns ' + v.g1t + ' today on ' + v.g1 + '. The ' + v.g1r + ' card earns more on it, about ' + v.g1v + ' a year, est. Want the math?', '11:06 PM'], ['me', 'Yes', '11:07 PM'], ['fo', 'Sent. Nothing moves until you say yes.', '11:07 PM']];
    },
    TK: '<svg class="wa-tk" viewBox="0 0 18 11" aria-hidden="true"><path d="M1 6.2l3 3L11 1.6M7.4 8.6l.7.6L15.4 1.6"/></svg>',
    build: function (el, v) {
      el.classList.add('vz', 'vz-chat');
      var I = {
        back: '<svg viewBox="0 0 12 20"><path d="M10 2L2 10l8 8"/></svg>',
        vid: '<svg viewBox="0 0 26 18"><rect x="1.2" y="2.2" width="16" height="13.6" rx="3.4"/><path d="M17.6 7.4l6.6-3.6v10.4l-6.6-3.6"/></svg>',
        call: '<svg viewBox="0 0 22 22"><path d="M6.2 2.4l2.6 4.4-2 2.2c1.2 2.6 3.4 4.8 6 6l2.2-2 4.4 2.6-.8 3.4c-.3 1-1.2 1.6-2.2 1.5C8.6 19.8 2.2 13.4 1.5 5.6c-.1-1 .5-1.9 1.5-2.2z"/></svg>',
        plus: '<svg viewBox="0 0 22 22"><path d="M11 3v16M3 11h16"/></svg>',
        cam: '<svg viewBox="0 0 26 22"><path d="M3 6.6h4.2l2-3h7.6l2 3H23v12.6H3z"/><circle cx="13" cy="12.6" r="4.2"/></svg>',
        mic: '<svg viewBox="0 0 18 24"><rect x="5.4" y="1.6" width="7.2" height="13" rx="3.6"/><path d="M2 11.4a7 7 0 0014 0M9 18.4v4"/></svg>'
      };
      el.innerHTML = '<div class="wa-ph"><div class="wa-scr">'
        + '<div class="wa-sb"><b>11:07</b><span class="wa-isl"></span><span class="wa-sbi"><i class="s1"></i><i class="s2"></i><i class="s3"></i><i class="s4"></i><span class="wa-bat"></span></span></div>'
        + '<div class="wa-hd"><span class="wa-bk">' + I.back + '</span><span class="wa-av"><img src="img/chev.png" alt=""></span><span class="wa-who"><b>First Officer</b><em>online</em></span><span class="wa-ic">' + I.vid + I.call + '</span></div>'
        + '<div class="wa-ms"><div class="wa-day"><span>Today</span></div><div class="wa-list"></div></div>'
        + '<div class="wa-in"><span class="wa-i1">' + I.plus + '</span><span class="wa-fld">Message</span><span class="wa-i2">' + I.cam + '</span><span class="wa-i3">' + I.mic + '</span></div>'
        + '</div></div>';
      this.update(el, v);
    },
    update: function (el, v) { el._m = this.msgs(v); if (el._done) this.render(el, el._m.length); },
    render: function (el, n, typing) {
      var self = this, html = '';
      el._m.slice(0, n).forEach(function (m) {
        html += '<div class="wb ' + m[0] + ' on"><span>' + m[1].replace(/&/g, '&amp;').replace(/</g, '&lt;') + '<i class="wa-tm">' + m[2] + (m[0] === 'me' ? self.TK : '') + '</i></span></div>';
      });
      el.querySelector('.wa-list').innerHTML = html;
      var who = el.querySelector('.wa-who em'); who.textContent = typing ? 'typing…' : 'online'; who.classList.toggle('ty', !!typing);
    },
    play: function (el) {
      var self = this, i = 0;
      (function next() {
        if (i >= el._m.length) { el._done = 1; return; }
        var m = el._m[i];
        if (m[0] === 'fo') { self.render(el, i, true); setTimeout(function () { i++; self.render(el, i); setTimeout(next, 900); }, 1500); }
        else { setTimeout(function () { i++; self.render(el, i); setTimeout(next, 600); }, 700); }
      })();
    }
  };

  /* ---------------- earn: the dial ---------------- */
  SC.earn = {
    build: function (el, v, A) { el.classList.add('vz', 'vz-earn'); this.update(el, v, A); },
    update: function (el, v, A) {
      var c = A.cur(), lo = 1, hi = 3, R = 112, cx = 150, cy = 146;
      function ang(x) { var t = (Math.min(hi, Math.max(lo, x)) - lo) / (hi - lo); return Math.PI * (1 - t); }
      function pt(a, r) { return [cx + r * Math.cos(a), cy - r * Math.sin(a)]; }
      function arc(x0, x1, r) { var a0 = ang(x0), a1 = ang(x1), p0 = pt(a0, r), p1 = pt(a1, r); return 'M' + p0[0].toFixed(1) + ',' + p0[1].toFixed(1) + 'A' + r + ',' + r + ' 0 0 1 ' + p1[0].toFixed(1) + ',' + p1[1].toFixed(1); }
      var ticks = '';
      for (var x = 1; x <= 3.001; x += .25) { var a = ang(x), p = pt(a, R + 13), q = pt(a, R + (Math.abs(x % .5) < .01 ? 21 : 17)); ticks += '<line x1="' + p[0].toFixed(1) + '" y1="' + p[1].toFixed(1) + '" x2="' + q[0].toFixed(1) + '" y2="' + q[1].toFixed(1) + '"/>'; if (Math.abs(x % .5) < .01) { var l = pt(a, R + 31); ticks += '<text x="' + l[0].toFixed(1) + '" y="' + (l[1] + 4).toFixed(1) + '">' + A.rx(x) + '</text>'; } }
      var na = ang(c.tx) * 180 / Math.PI, nb = ang(c.dx) * 180 / Math.PI;
      var bars = A.bySize(A.named()).slice(0, 3).map(function (l, i) {
        return '<div class="eb" style="--a:' + (l[2] / 4 * 100).toFixed(1) + '%;--b:' + (l[3] / 4 * 100).toFixed(1) + '%;--d:' + (i * .15 + .6).toFixed(2) + 's">' + A.icon(l[0]) + '<span class="eb-n"><b>' + A.esc(l[0]) + '</b><em>from ' + A.rx(l[2]) + ' to ' + A.rx(l[3]) + '</em></span><span class="eb-bar"><i></i><i></i></span></div>';
      }).join('');
      el.innerHTML = '<div class="dial"><svg viewBox="0 0 300 160" role="img" aria-label="Points per $1, from ' + v.tx + ' today to ' + v.dx + ' with the desk, est."><defs><linearGradient id="eg" x1="0" x2="1"><stop offset="0" stop-color="#7FD3A6"/><stop offset="1" stop-color="#107B49"/></linearGradient></defs>' +
        '<path class="d-tr" d="' + arc(1, 3, R) + '"/><path class="d-td" d="' + arc(1, c.tx, R) + '"/><path class="d-dk" pathLength="100" d="' + arc(c.tx, c.dx, R) + '"/><g class="d-tk">' + ticks + '</g>' +
        '<g class="d-nd" style="--a:' + (-(na) + 90).toFixed(1) + 'deg;--b:' + (-(nb) + 90).toFixed(1) + 'deg"><line x1="150" y1="146" x2="150" y2="62"/><circle cx="150" cy="146" r="8"/></g></svg>' +
        '<div class="d-lb"><b>' + v.dx + '</b><span>per $1 with the desk, est.</span><em>from ' + v.tx + ' today</em></div></div><div class="ebs">' + bars + '</div>';
    }
  };

  /* ---------------- burn: the globe and the trip ---------------- */
  function v3(lon, lat) { var a = lon * Math.PI / 180, b = lat * Math.PI / 180; return [Math.cos(b) * Math.cos(a), Math.cos(b) * Math.sin(a), Math.sin(b)]; }
  function slerp(p, q, t) { var d = Math.acos(Math.max(-1, Math.min(1, p[0] * q[0] + p[1] * q[1] + p[2] * q[2]))), s = Math.sin(d) || 1, a = Math.sin((1 - t) * d) / s, b = Math.sin(t * d) / s; return [a * p[0] + b * q[0], a * p[1] + b * q[1], a * p[2] + b * q[2]]; }
  var CITY = { '04': ['Tokyo', 139.8, 35.6], '08': ['London', -0.45, 51.47], '10': ['Rome', 12.25, 41.8], '12': ['Lisbon', -9.13, 38.77], '16': ['Honolulu', -157.9, 21.3], '20': ['Cape Town', 18.6, -33.97], '24': ['Marrakech', -8.0, 31.6], '02': ['Buenos Aires', -58.5, -34.8] };
  SC.globe = {
    build: function (el, v, A) {
      el.classList.add('vz', 'vz-globe');
      var list = (el.getAttribute('data-routes') || '04').split(','), hero = !!el.getAttribute('data-routes');
      el.innerHTML = '<div class="gl-box"><canvas></canvas><img class="gl-stamp" src="img/stk/' + list[0] + '.webp" alt=""><span class="gl-tag">' + CITY[list[0]][0] + '</span></div>' + (hero ? '' :
        '<div class="bp"><div class="bp-l"><span class="bp-k">Boarding pass</span><b>Tokyo, business for 2</b><span class="bp-p">About 360,000 points, est.</span><div class="bp-r"><span class="bp-h">Time to pay for it</span><span class="bp-c"><em>On cash back</em><b data-v="tyoCashN">' + v.tyoCashN + '</b><i data-v="tyoCashU">' + v.tyoCashU + '</i></span><span class="bp-c bp-d"><em>With the desk</em><b data-v="tyoDeskN">' + v.tyoDeskN + '</b><i data-v="tyoDeskU">' + v.tyoDeskU + '</i></span></div></div><div class="bp-s"><b>TYO</b><i aria-hidden="true"></i></div></div>');
      var L = W.FO_LAND || [], P = [];
      for (var i = 0; i < L.length; i += 2) P.push(v3(L[i], L[i + 1]));
      var a = v3(-73.8, 40.6);
      var routes = list.map(function (id) {
        var c = CITY[id], b = v3(c[1], c[2]), R = [];
        for (var k = 0; k <= 90; k++) { var u = k / 90, p = slerp(a, b, u), lift = 1 + .2 * Math.sin(Math.PI * u); R.push([p[0] * lift, p[1] * lift, p[2] * lift]); }
        var m = slerp(a, b, .5); return { id: id, name: c[0], R: R, mlon: Math.atan2(m[1], m[0]) * 180 / Math.PI, mlat: Math.asin(m[2]) * 180 / Math.PI };
      });
      el._g = { P: P, routes: routes, hero: hero, t0: 0, vl: routes[0].mlon, vb: routes[0].mlat, cur: 0 };
    },
    play: function (el) { el._g.t0 = performance.now(); this.resume(el); },
    pause: function (el) { el._run = false; },
    resume: function (el) {
      if (el._run || !el._g.t0) return; el._run = true;
      var cv = el.querySelector('canvas'), ctx = cv.getContext('2d'), g = el._g, dpr = Math.min(W.devicePixelRatio || 1, 2), stamp = el.querySelector('.gl-stamp'), tag = el.querySelector('.gl-tag'), box = el.querySelector('.gl-box');
      var PER = 4.2;
      function f(now) {
        if (!el._run) return;
        var s = cv.clientWidth; if (cv.width !== Math.round(s * dpr)) { cv.width = cv.height = Math.round(s * dpr); }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, s, s);
        var t = (now - g.t0) / 1000, cx = s / 2, cy = s / 2, Rr = s * .38;
        var ri = g.hero ? Math.floor(t / PER) % g.routes.length : 0, rt = g.routes[ri], lt = g.hero ? t % PER : t;
        if (ri !== g.cur) { g.cur = ri; stamp.src = 'img/stk/' + rt.id + '.webp'; tag.textContent = rt.name; stamp.classList.remove('on'); tag.classList.remove('on'); }
        var tl = rt.mlon + Math.sin(t * .18) * (g.hero ? 6 : 14), tb = rt.mlat * .55 + 8;
        var dl = ((tl - g.vl + 540) % 360) - 180; g.vl += dl * .05; g.vb += (tb - g.vb) * .05;
        var lon0 = g.vl * Math.PI / 180, lat0 = g.vb * Math.PI / 180;
        var cl = Math.cos(-lon0), sl = Math.sin(-lon0), cb = Math.cos(lat0), sb = Math.sin(lat0);
        function rot(p) { var x = p[0] * cl - p[1] * sl, y = p[0] * sl + p[1] * cl, z = p[2]; var x2 = x * cb + z * sb, z2 = -x * sb + z * cb; return [y, z2, x2]; }
        var ag = ctx.createRadialGradient(cx, cy, Rr * .9, cx, cy, Rr * 1.28); ag.addColorStop(0, 'rgba(250,24,150,.10)'); ag.addColorStop(1, 'rgba(250,24,150,0)');
        ctx.beginPath(); ctx.arc(cx, cy, Rr * 1.28, 0, 7); ctx.fillStyle = ag; ctx.fill();
        var sh = ctx.createRadialGradient(cx, cy + Rr * 1.08, 0, cx, cy + Rr * 1.08, Rr * .9); sh.addColorStop(0, 'rgba(27,34,64,.16)'); sh.addColorStop(1, 'rgba(27,34,64,0)');
        ctx.save(); ctx.scale(1, .22); ctx.beginPath(); ctx.arc(cx, (cy + Rr * 1.1) / .22, Rr * .9, 0, 7); ctx.fillStyle = sh; ctx.fill(); ctx.restore();
        var sg = ctx.createRadialGradient(cx - Rr * .35, cy - Rr * .4, Rr * .1, cx, cy, Rr); sg.addColorStop(0, '#FFFFFF'); sg.addColorStop(.7, '#EEF3FA'); sg.addColorStop(1, '#D5E1EF');
        ctx.beginPath(); ctx.arc(cx, cy, Rr, 0, 7); ctx.fillStyle = sg; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(27,34,64,.10)'; ctx.stroke();
        var ds = Math.max(1.1, s / 260);
        ctx.fillStyle = INK;
        var bands = [[], [], [], []];
        for (var i = 0; i < g.P.length; i++) { var q = rot(g.P[i]); if (q[2] <= 0) continue; bands[Math.min(3, (q[2] * 4) | 0)].push(cx + q[0] * Rr, cy - q[1] * Rr); }
        for (var bi = 0; bi < 4; bi++) { var B2 = bands[bi], rd = ds * (.6 + bi * .1); if (!B2.length) continue; ctx.globalAlpha = .3 + bi * .2; ctx.beginPath(); for (var j0 = 0; j0 < B2.length; j0 += 2) { ctx.moveTo(B2[j0] + rd, B2[j0 + 1]); ctx.arc(B2[j0], B2[j0 + 1], rd, 0, 6.2832); } ctx.fill(); }
        ctx.globalAlpha = 1;
        var prog = Math.min(1, Math.max(0, (lt - .3) / 2.4)), n = Math.max(1, Math.round(prog * (rt.R.length - 1)));
        var pts = rt.R.map(function (p) { var q = rot(p); var vis = q[2] > 0 || (q[0] * q[0] + q[1] * q[1]) > 1; return [cx + q[0] * Rr, cy - q[1] * Rr, vis]; });
        ctx.lineCap = 'round';
        ctx.setLineDash([3, 6]); ctx.beginPath(); for (var j = 0; j < pts.length; j++) { if (!pts[j][2]) continue; j === 0 || !pts[j - 1][2] ? ctx.moveTo(pts[j][0], pts[j][1]) : ctx.lineTo(pts[j][0], pts[j][1]); } ctx.strokeStyle = 'rgba(250,24,150,.25)'; ctx.lineWidth = 1.6; ctx.stroke(); ctx.setLineDash([]);
        var lg = ctx.createLinearGradient(pts[0][0], pts[0][1], pts[pts.length - 1][0], pts[pts.length - 1][1]); lg.addColorStop(0, '#F7A1CB'); lg.addColorStop(1, PINK);
        ctx.beginPath(); for (var k = 0; k <= n; k++) { if (!pts[k][2]) continue; k === 0 || !pts[k - 1][2] ? ctx.moveTo(pts[k][0], pts[k][1]) : ctx.lineTo(pts[k][0], pts[k][1]); }
        ctx.strokeStyle = 'rgba(250,24,150,.16)'; ctx.lineWidth = Math.max(8, s / 40); ctx.stroke(); ctx.strokeStyle = lg; ctx.lineWidth = Math.max(2.8, s / 105); ctx.stroke();
        function dot(p, r, a) { ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, 7); ctx.fillStyle = 'rgba(250,24,150,' + a + ')'; ctx.fill(); }
        var ph = (t % 1.8) / 1.8; dot(pts[0], 4 + ph * 10, (1 - ph) * .3); dot(pts[0], 4, 1);
        var hd = pts[n];
        if (prog < 1) { var a2 = Math.atan2(pts[Math.min(n + 1, pts.length - 1)][1] - pts[Math.max(0, n - 1)][1], pts[Math.min(n + 1, pts.length - 1)][0] - pts[Math.max(0, n - 1)][0]); plane(hd[0], hd[1], a2); }
        else { var e = pts[pts.length - 1]; dot(e, 5 + ph * 14, (1 - ph) * .35); dot(e, 5, 1); }
        function plane(x, y, a) { ctx.save(); ctx.translate(x, y); ctx.rotate(a + Math.PI / 2); ctx.scale(s / 300, s / 300); ctx.fillStyle = PINK; ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(2, -3); ctx.lineTo(10, 2); ctx.lineTo(10, 4.5); ctx.lineTo(2, 2.5); ctx.lineTo(1.5, 7.5); ctx.lineTo(4, 9.5); ctx.lineTo(4, 11); ctx.lineTo(0, 10); ctx.lineTo(-4, 11); ctx.lineTo(-4, 9.5); ctx.lineTo(-1.5, 7.5); ctx.lineTo(-2, 2.5); ctx.lineTo(-10, 4.5); ctx.lineTo(-10, 2); ctx.lineTo(-2, -3); ctx.closePath(); ctx.fill(); ctx.restore(); }
        var end = pts[pts.length - 1], bw = box.clientWidth, on = prog >= 1 && (!g.hero || lt < PER - .35);
        var sx = Math.max(-bw * .02, Math.min(bw * .7, end[0] / s * bw - stamp.offsetWidth * .5)), sy = Math.max(0, end[1] / s * bw - stamp.offsetHeight * 1.15);
        stamp.style.transform = 'translate(' + sx.toFixed(1) + 'px,' + sy.toFixed(1) + 'px) rotate(-7deg) scale(' + (on ? 1 : .4) + ')';
        stamp.classList.toggle('on', on); tag.classList.toggle('on', on);
        tag.style.transform = 'translate(' + Math.min(bw - 90, end[0] / s * bw + 10).toFixed(1) + 'px,' + (end[1] / s * bw - 9).toFixed(1) + 'px)';
        raf(f);
      }
      raf(f);
    }
  };

  /* ---------------- the hero receipt: your month on cards ---------------- */
  SC.bill = {
    build: function (el, v, A) { el.classList.add('vz', 'vz-rcpt', 'vz-bill'); this.update(el, v, A); },
    update: function (el, v, A) {
      var top = A.bySize(A.named()).slice(0, 4), rest = A.lanes().filter(function (l) { return l[0] === 'Everything else'; })[0], items = top.concat(rest ? [rest] : []);
      var c = A.cur(), pts = items.reduce(function (s, l) { return s + l[1] * l[2]; }, 0);
      el.innerHTML = '<div class="rp"><div class="rp-slot"><i></i></div><div class="rp-paper"><div class="rp-in"><div class="rp-h"><b>Your month on cards</b><span>est.</span></div><div class="rp-sub">' + A.esc(v.TradeA) + '</div><div class="rp-dash"></div>' +
        items.map(function (l, i) { return '<div class="rp-r" style="--d:' + (i * .2 + .4).toFixed(2) + 's"><span>' + A.esc(l[0]) + '</span><span class="rp-a">' + A.usd(l[1]) + '</span><b class="rp-x' + (l[2] < 1.25 ? ' lo' : '') + '">' + A.rx(l[2]) + '</b></div>'; }).join('') +
        '<div class="rp-dash"></div><div class="rp-r tot"><span>Total spend</span><span class="rp-a">' + A.usd(c.sp) + '</span><b></b></div><div class="rp-r tot"><span>Points earned</span><span class="rp-a">' + A.fmt(pts) + '</span><b></b></div>' +
        '<div class="rp-t"><span>Earned per $1 today</span><b>' + v.tx + '</b></div><div class="rp-st">With the desk: ' + v.dx + ' per $1, est.</div><div class="rp-stamp">Ask the desk</div></div></div></div>';
    }
  };

  /* ---------------- the hero instruments ---------------- */
  SC.gauges = {
    build: function (el, v, A) { el.classList.add('vz', 'vz-gauges'); this.update(el, v, A); },
    update: function (el, v, A) {
      var c = A.cur(), td = +v.tripsD, tt = +v.tripsT, wk = c.found * 12 / 52;
      function g(lbl, a, b, lo, hi, txt, sub, col) {
        function ang(x) { return Math.PI * (1 - (Math.min(hi, Math.max(lo, x)) - lo) / (hi - lo)); }
        function pt(an, r) { return [50 + r * Math.cos(an), 52 - r * Math.sin(an)]; }
        var p0 = pt(ang(lo), 40), p1 = pt(ang(hi), 40), q0 = pt(ang(a), 40), q1 = pt(ang(b), 40);
        return '<div class="gg" style="--c:' + col + ';--a:' + (90 - ang(a) * 180 / Math.PI).toFixed(1) + 'deg;--b:' + (90 - ang(b) * 180 / Math.PI).toFixed(1) + 'deg"><svg viewBox="0 0 100 60" aria-hidden="true"><path class="g-tr" d="M' + p0[0] + ',' + p0[1] + 'A40,40 0 0 1 ' + p1[0] + ',' + p1[1] + '"/><path class="g-v" pathLength="100" d="M' + q0[0].toFixed(1) + ',' + q0[1].toFixed(1) + 'A40,40 0 0 1 ' + q1[0].toFixed(1) + ',' + q1[1].toFixed(1) + '"/><g class="g-n"><line x1="50" y1="52" x2="50" y2="20"/><circle cx="50" cy="52" r="4"/></g></svg><b>' + txt + '</b><span>' + lbl + '</span><em>' + sub + '</em></div>';
      }
      el.innerHTML = '<div class="ggs">' + g('Points per $1', c.tx, c.dx, 1, 3, v.dx, 'from ' + v.tx + ' today', '#107B49') + g('Tokyo trips a year', tt, td, 0, Math.max(8, Math.ceil(td * 1.25)), v.tripsD, 'from ' + v.tripsT + ' today', '#BB4401') +
        g('Found a week', 0, wk, 0, wk * 1.4 || 1, v.wk, 'counted once confirmed, est.', '#7149C9') + '</div>';
    }
  };

  /* ---------------- the hero passport: stamps land ---------------- */
  SC.passport = {
    list: ['04', '12', '14', '16', '10', '20'],
    build: function (el) {
      el.classList.add('vz', 'vz-pass');
      var slots = this.list.map(function (s, i) { return '<span class="pp-s" style="--r:' + ((i % 2 ? 1 : -1) * (4 + (i * 5) % 9)) + 'deg"><img src="img/stk/' + s + '.webp" alt=""></span>'; }).join('');
      el.innerHTML = '<div class="pp"><div class="pp-pg"><div class="pp-hd"><span>Passport</span><span>Pages 4 and 5</span></div><div class="pp-gr">' + slots + '</div><div class="pp-ft">Trips your spend already earns, est.</div></div></div>';
    },
    play: function (el) {
      var ss = el.querySelectorAll('.pp-s');
      function run() { ss.forEach(function (s, i) { s.classList.remove('on'); setTimeout(function () { s.classList.add('on'); }, 500 + i * 700); }); }
      run(); if (!el._t) el._t = setInterval(function () { if (el._vis !== false) run(); }, 9000);
    }
  };

  /* ---------------- return: the Friday receipt prints ---------------- */
  SC.receipt = {
    build: function (el, v, A) { el.classList.add('vz', 'vz-rcpt'); this.update(el, v, A); },
    update: function (el, v, A) {
      var g = A.byGain(A.named()).slice(0, 3), rows = g.map(function (l) { return [l[0] + ' on the ' + A.rx(l[3]) + ' card', A.gain(l) / 52]; });
      var shown = rows.reduce(function (s, r) { return s + r[1]; }, 0), tot = A.cur().found * 12 / 52; rows.push(['Every other bill', Math.max(0, tot - shown)]);
      el.innerHTML = '<div class="rp"><div class="rp-slot"><i></i></div><div class="rp-paper"><div class="rp-in"><div class="rp-h"><b>Friday report</b><span>This week, est.</span></div><div class="rp-dash"></div>' +
        rows.map(function (r, i) { return '<div class="rp-r" style="--d:' + (i * .22 + .5).toFixed(2) + 's"><span>' + A.esc(r[0]) + '</span><b>+' + A.usd(r[1]) + '</b></div>'; }).join('') +
        '<div class="rp-dash"></div><div class="rp-t"><span>Found this week</span><b class="cnt" data-final="' + v.wk + '">' + v.wk + '</b></div><div class="rp-st">Counted after your statements confirm it</div><div class="rp-stamp">Found</div></div></div></div>';
    }
  };

  /* ---------------- learn: a year compounding ---------------- */
  SC.growth = {
    build: function (el, v, A) { el.classList.add('vz', 'vz-growth'); this.update(el, v, A); },
    update: function (el, v, A) {
      var F = A.cur().found * 12, VW = 340, VH = 200, x0 = 8, x1 = 332, y0 = 176, y1 = 22, pts = [];
      for (var w = 0; w <= 52; w += 1) { var u = w / 52; pts.push([x0 + (x1 - x0) * u, y0 - (y0 - y1) * Math.pow(u, 1.35)]); }
      var d = 'M' + pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join('L');
      var ms = [[1, 'Week', 'Points that stop moving get flagged'], [4, 'Month', 'Spend that earns nothing, by bill'], [13, 'Quarter', 'Credits that reset'], [52, 'Year', 'Where the points went, and what they bought']];
      var marks = ms.map(function (m, i) { var p = pts[m[0]]; return '<circle class="gm" style="--d:' + (.5 + i * .45).toFixed(2) + 's" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="5"/>'; }).join('');
      var lab = ms.map(function (m, i) { return '<li style="--d:' + (.5 + i * .45).toFixed(2) + 's"><b>' + m[1] + '</b><span>' + m[2] + '</span></li>'; }).join('');
      el.innerHTML = '<div class="gr"><div class="gr-v"><b class="cnt" data-final="' + v.foundYr + '">' + v.foundYr + '</b><span>a year, found by the desk, est.</span></div><svg viewBox="0 0 ' + VW + ' ' + VH + '" aria-hidden="true"><defs><linearGradient id="ga" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#085884" stop-opacity=".28"/><stop offset="1" stop-color="#085884" stop-opacity="0"/></linearGradient><clipPath id="gc"><rect class="gcr" x="0" y="0" width="' + VW + '" height="' + VH + '"/></clipPath></defs>' +
        '<g class="g-ax"><line x1="' + x0 + '" y1="' + y0 + '" x2="' + x1 + '" y2="' + y0 + '"/></g><path class="g-ar" clip-path="url(#gc)" d="' + d + 'L' + x1 + ',' + y0 + 'L' + x0 + ',' + y0 + 'Z" fill="url(#ga)"/><path class="g-ln" pathLength="100" d="' + d + '"/>' + marks + '</svg><ol class="gr-l">' + lab + '</ol></div>';
    }
  };

  /* ---------------- the heart: the chevron and the agents around it ---------------- */
  SC.heart = {
    build: function (el, v, A) {
      el.classList.add('vz', 'vz-heart');
      var mode = el.getAttribute('data-mode') || 'both', logos = (W.V3_LOGOS || []), outer = '', inner = '';
      var nO = mode === 'specialists' ? 16 : 22;
      for (var i = 0; i < nO; i++) { var a = i / nO * 360; outer += '<span class="ag lg" style="--a:' + a.toFixed(1) + 'deg"><span class="u"><i><img src="' + logos[i % logos.length] + '" alt=""></i>' + (mode === 'specialists' ? '<em>specialist</em>' : '') + '</span></span>'; }
      [['Earn', '#107B49', 'coin'], ['Burn', '#BB4401', 'plane'], ['Return', '#7149C9', 'receipt'], ['Learn', '#085884', 'book']].forEach(function (p, i) { inner += '<span class="ag pl" style="--a:' + (i * 90 + 45) + 'deg;--c:' + p[1] + '"><span class="u"><i>' + A.icon(p[2]) + '</i><b>' + p[0] + '</b></span></span>'; });
      el.innerHTML = '<div class="hr" data-end><div class="hr-glow"></div><div class="hr-o">' + outer + '</div><div class="hr-i">' + (mode === 'logos' ? '' : inner) + '<svg class="hr-f" viewBox="0 0 100 100" aria-hidden="true">' + (mode === 'logos' ? '' : [45, 135, 225, 315].map(function (a) { var r = a * Math.PI / 180; return '<line x1="' + (50 + 33 * Math.cos(r)).toFixed(1) + '" y1="' + (50 + 33 * Math.sin(r)).toFixed(1) + '" x2="' + (50 + 12 * Math.cos(r)).toFixed(1) + '" y2="' + (50 + 12 * Math.sin(r)).toFixed(1) + '"/>'; }).join('')) + '</svg></div>' +
        '<div class="hr-rp"><i></i><i></i><i></i></div><div class="hr-c"><img src="img/chev.png" alt="First Officer"></div></div><p class="vz-tm">Not affiliated with, endorsed or sponsored by any bank, airline or hotel program. Program names and logos are trademarks of their owners, shown for identification only.</p>';
    }
  };

  /* ---------------- the top: every loyalty program on a sheet that never ends, and 1 of you ---------------- */
  var PERSON = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.2" r="4.2"/><path d="M3.8 21c.9-4.4 4.2-6.8 8.2-6.8s7.3 2.4 8.2 6.8"/></svg>';
  SC.progsheet = {
    build: function (el, v) {
      el.classList.add('vz', 'vz-ps');
      var strip = '<div class="ps-strip"><span class="ps-more"><b>+46</b><em>more</em></span></div>';
      el.innerHTML = '<div class="ps"><div class="ps-sheet" role="img" aria-label="Logos of bank, airline and hotel loyalty programs on a sheet that keeps coming"><div class="ps-track">' + strip + strip + '</div></div>'
        + '<div class="ps-you"><span class="ps-av">' + PERSON + '</span><b>You</b><em data-v="tradeA">' + v.tradeA + '</em></div></div>'
        + '<p class="ps-cap"><b>96</b> bank, airline and hotel loyalty programs. <b>1</b> of you.</p>';
      sheetSpeed(el, '.ps-strip', 26);
    }
  };
  /* endless right-to-left drift: one strip's width per loop, at a steady speed */
  function sheetSpeed(el, sel, pxs) {
    var set = function () { var st = el.querySelector(sel); if (!st) return; var w = st.offsetWidth; if (w) el.style.setProperty('--dur', (w / pxs).toFixed(1) + 's'); };
    set(); W.addEventListener('resize', set); if (D.fonts && D.fonts.ready) D.fonts.ready.then(set);
    var im = new Image(); im.onload = set; im.src = (getComputedStyle(el.querySelector(sel)).backgroundImage.match(/url\("?([^")]+)"?\)/) || [])[1] || '';
  }

  /* ---------------- the stamp variation: your trips on a sheet, re-stamped by rules you never see ---------------- */
  SC.postsheet = {
    marks: { 3: [[1, 0], [4, 1], [7, 0], [10, 1], [13, 0], [16, 1], [19, 0], [22, 1], [25, 0]], 6: [[1, 0], [3, 2], [6, 1], [8, 0], [10, 2], [13, 1], [15, 0], [16, 2]] },
    pm: function (k) {
      var id = 'pm' + k + '_' + Math.random().toString(36).slice(2, 7);
      return '<svg class="pm" viewBox="0 0 150 64" aria-hidden="true" style="--r:' + ((k * 37) % 25 - 12) + 'deg"><defs><path id="' + id + '" d="M10 32a22 22 0 1 1 44 0a22 22 0 1 1-44 0"/></defs>'
        + '<circle cx="32" cy="32" r="28"/><circle cx="32" cy="32" r="17.5" class="pm-in"/>'
        + '<text class="pm-t"><textPath href="#' + id + '" startOffset="2%">RULES CHANGED · RULES CHANGED ·</textPath></text>'
        + '<text x="32" y="35.5" text-anchor="middle" class="pm-c">AGAIN</text>'
        + '<path d="M66 14q9-7 18 0t18 0t18 0t18 0M66 26q9-7 18 0t18 0t18 0t18 0M66 38q9-7 18 0t18 0t18 0t18 0M66 50q9-7 18 0t18 0t18 0t18 0"/></svg>';
    },
    build: function (el) {
      el.classList.add('vz', 'vz-post');
      var self = this, mk = function (rows, cols) {
        return self.marks[rows === 2 ? 3 : 6].map(function (m, k) { return '<i class="pmw" style="left:' + ((m[0] + .55) / cols * 100).toFixed(2) + '%;top:' + (rows === 2 ? (m[1] === 0 ? 33 : 75) : [24, 52, 79][m[1]]) + '%">' + self.pm(k) + '</i>'; }).join('');
      };
      var strip = '<div class="pst-strip"><span class="pst-s2">' + mk(2, 27) + '</span><span class="pst-s3">' + mk(3, 18) + '</span></div>';
      el.innerHTML = '<div class="pst" role="img" aria-label="A sheet of First Officer destination stamps, postmarked rules changed"><div class="pst-track">' + strip + strip + '</div></div>'
        + '<p class="ps-cap">Your trips. <b>Their rules,</b> rewritten without you.</p>';
      sheetSpeed(el, '.pst-strip', 24);
    }
  };

  /* ---------------- stamps: a drifting band of trips ---------------- */
  SC.stamps = {
    build: function (el) {
      el.classList.add('vz', 'vz-stamps');
      var list = (el.getAttribute('data-list') || '04,12,14,10,16,08,20,24').split(','), row = '';
      list.forEach(function (s, i) { row += '<img src="img/stk/' + s + '.webp" alt="" style="--r:' + ((i % 2 ? 1 : -1) * (3 + (i * 7) % 6)) + 'deg;--y:' + ((i * 13) % 18 - 9) + 'px">'; });
      el.innerHTML = '<div class="st-tr"><div class="st-row">' + row + row + '</div></div>';
    }
  };
})();
