/* The top of the fold, 10 ways: each scene says the problem in the first 7 seconds.
   Every figure is an estimate; invented examples say they are illustrative. */
(function () {
  'use strict';
  var V = window.V3, SC = V.scene, D = document, W = window;
  var REDUCE = !!(W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var PINK = '#FA1896', INK = '#1B2240';
  function wide() { return W.innerWidth >= 900; }
  function rng(seed) { var s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  function logos() { return (W.V3_LOGOS || []).slice(0, 50); }
  function svgEl(tag, at) { var e = D.createElementNS('http://www.w3.org/2000/svg', tag); for (var k in at) e.setAttribute(k, at[k]); return e; }

  /* 1 ---------------- Redline: the terms, edited while you watch ---------------- */
  SC.redline = {
    sets: [
      [['4.2', 'Points move to hotel partners at ', '1:1', '4:3', '.'], ['7.1', 'Award nights start at ', '25,000', '30,000', ' points.'], ['9.3', 'Points lapse after ', '24', '18', ' idle months.']],
      [['2.6', 'A transfer bonus stays open ', '30', '22', ' days.'], ['5.4', 'Lounge visits a year: ', '10', '6', '.'], ['8.1', 'The companion fare unlocks at ', '$20,000', '$30,000', ' in spend.']]
    ],
    build: function (el) {
      el.classList.add('vz', 'lab-vis', 'lv-red');
      el.innerHTML = '<div class="rd"><div class="rd-hd"><span>Program terms</span><em><i></i><b>0</b> edits</em></div><ol class="rd-cl"></ol>'
        + '<p class="rd-ft">Illustrative terms. Every bank, airline and hotel loyalty program edits its own. Nobody calls you.</p></div>';
      el._k = 0; this.fill(el, 0);
    },
    fill: function (el, k) {
      var set = this.sets[k % this.sets.length];
      el.querySelector('.rd-cl').innerHTML = set.map(function (c) { return '<li><span class="rd-s">§' + c[0] + '</span><span class="rd-t">' + c[1] + '<del>' + c[2] + '</del><ins>' + c[3] + '</ins>' + c[4] + '</span></li>'; }).join('');
      el.querySelector('.rd-hd b').textContent = '0';
    },
    play: function (el) {
      var self = this; if (el._run) return; el._run = 1;
      if (REDUCE) { el.querySelectorAll('.rd-cl li').forEach(function (li) { li.classList.add('on'); }); el.querySelector('.rd-hd b').textContent = '3'; return; }
      (function run() {
        var lis = el.querySelectorAll('.rd-cl li'), n = 0;
        lis.forEach(function (li, i) { setTimeout(function () { li.classList.add('on'); el.querySelector('.rd-hd b').textContent = ++n; }, 500 + i * 1250); });
        setTimeout(function () {
          var rd = el.querySelector('.rd'); rd.classList.add('swap');
          setTimeout(function () { el._k++; self.fill(el, el._k); rd.classList.remove('swap'); run(); }, 450);
        }, 500 + lis.length * 1250 + 3400);
      })();
    }
  };

  /* 2 ---------------- Surrounded: 96 stones around 1 ---------------- */
  SC.goboard = {
    build: function (el) {
      el.classList.add('vz', 'lab-vis', 'lv-go');
      el.innerHTML = '<div class="go-bd"><svg class="go" aria-hidden="true"></svg><span class="go-you">You</span></div><p class="lv-cap"><b>96</b> bank, airline and hotel loyalty programs. <b>1</b> of you.</p>';
      el.setAttribute('role', 'img'); el.setAttribute('aria-label', '96 pink stones on a board, around 1 navy stone marked You');
      var self = this; this.draw(el);
      var t; W.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(function () { self.draw(el); if (el._shown) self.reveal(el, true); }, 150); });
    },
    draw: function (el) {
      var svg = el.querySelector('.go'), w = svg.clientWidth || 353, h = svg.clientHeight || 132, s = wide() ? 22 : 14;
      var cols = Math.floor((w - s * .6) / s), rows = Math.floor((h - s * .6) / s); if (cols % 2 === 0) cols--; if (rows % 2 === 0) rows--;
      var ox = (w - (cols - 1) * s) / 2, oy = (h - (rows - 1) * s) / 2, cx = (cols - 1) / 2, cy = (rows - 1) / 2;
      svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h); svg.innerHTML = '';
      var defs = svgEl('defs', {});
      defs.innerHTML = '<radialGradient id="goP" cx="36%" cy="30%" r="72%"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".62" stop-color="#F5F1EA"/><stop offset="1" stop-color="#DCD5CA"/></radialGradient>'
        + '<radialGradient id="goN" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#55608F"/><stop offset=".6" stop-color="#1F2748"/><stop offset="1" stop-color="#0E1328"/></radialGradient>';
      svg.appendChild(defs);
      var g = svgEl('g', { stroke: 'rgba(27,34,64,.18)', 'stroke-width': 1 });
      for (var c = 0; c < cols; c++) g.appendChild(svgEl('line', { x1: ox + c * s, y1: oy, x2: ox + c * s, y2: oy + (rows - 1) * s }));
      for (var r = 0; r < rows; r++) g.appendChild(svgEl('line', { x1: ox, y1: oy + r * s, x2: ox + (cols - 1) * s, y2: oy + r * s }));
      svg.appendChild(g);
      /* the stones: the 8 around you first, then the rest, nearer ones likelier */
      var R = rng(7), pts = [];
      for (c = 0; c < cols; c++) for (r = 0; r < rows; r++) { if (c === cx && r === cy) continue; var dx = Math.abs(c - cx), dy = Math.abs(r - cy), d = Math.max(dx, dy); pts.push({ c: c, r: r, k: (dx + dy === 1) ? -1 : d * .42 + R() * 5.5 }); }
      pts.sort(function (a, b) { return a.k - b.k; });
      var st = svgEl('g', {});
      pts.slice(0, 96).sort(function (a, b) { return (Math.abs(a.c - cx) + Math.abs(a.r - cy)) - (Math.abs(b.c - cx) + Math.abs(b.r - cy)); }).forEach(function (p, i) { var e = svgEl('circle', { cx: ox + p.c * s, cy: oy + p.r * s, r: s * .45, fill: 'url(#goP)', stroke: 'rgba(27,34,64,.16)', 'stroke-width': .7, class: 'go-s', style: '--i:' + i }); st.appendChild(e); });
      st.appendChild(svgEl('circle', { cx: ox + cx * s, cy: oy + cy * s, r: s * .72, fill: 'none', stroke: PINK, 'stroke-width': 1.6, class: 'go-ring' }));
      st.appendChild(svgEl('circle', { cx: ox + cx * s, cy: oy + cy * s, r: s * .47, fill: 'url(#goN)', class: 'go-y' }));
      svg.appendChild(st);
      var lab = el.querySelector('.go-you'); lab.style.left = (ox + cx * s) + 'px'; lab.style.top = (oy + cy * s - s * .5) + 'px';
    },
    reveal: function (el, now) {
      el._shown = 1;
      el.querySelectorAll('.go-s').forEach(function (e, i) { if (now || REDUCE) e.classList.add('on'); else setTimeout(function () { e.classList.add('on'); }, 300 + i * 34); });
    },
    play: function (el) { this.reveal(el); }
  };

  /* 3 ---------------- The tape: what changed, from the desk's own feed ---------------- */
  SC.tape = {
    PIL: { E: 'Earn', B: 'Burn', R: 'Return', L: 'Learn' },
    build: function (el, v, A) {
      el.classList.add('vz', 'lab-vis', 'lv-tape');
      var F = W.X2_CHATTER || { lines: [], programs: {} }, P = F.programs || {}, self = this, seen = {};
      var L = (F.lines || []).slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; }).filter(function (l) { if (!P[l.program] || seen[l.program]) return false; seen[l.program] = 1; return true; });
      var dt = function (s) { var p = s.split('-'); return p[1] + '/' + p[2] + '/' + p[0]; };
      var item = function (l) { var p = P[l.program]; return '<span class="tp-it"><img src="img/hero/prog/' + p.f + '.jpg" alt="" width="22" height="22"><b>' + A.esc(p.n) + '</b><em class="tp-' + l.pillar + '">' + self.PIL[l.pillar] + '</em><span>' + A.esc(l.text) + '</span><i>' + dt(l.date) + '</i></span>'; };
      var rows = [0, 3, 5].map(function (off, ri) {
        var o = L.slice(off).concat(L.slice(0, off)), html = o.map(item).join('');
        return '<div class="tp-row"><div class="tp-trk" style="--d:' + [58, 72, 64][ri] + 's">' + html + html + '</div></div>';
      }).join('');
      var dates = L.map(function (l) { return l.date; }).sort();
      el.innerHTML = '<div class="tp"><div class="tp-hd"><span><i></i>Rule changes on the desk’s file</span><em>' + (dates.length ? dt(dates[0]) + ' to ' + dt(dates[dates.length - 1]) : '') + '</em></div>' + rows + '</div>'
        + '<p class="lv-cap">' + L.length + ' programs moved in a week. Each fact confirmed on the program’s own site.</p>';
    }
  };

  /* 4 ---------------- 11:04 PM: the alerts never stop, then 1 that helps ---------------- */
  SC.night = {
    notes: [['bed', '#7149C9', 'Hotel rewards', 'Your points expire in 30 days.'], ['plane', '#085884', 'Airline miles', 'Award prices change on 01/15/2027.'], ['star', '#BB4401', 'Card rewards', 'Your transfer bonus ends Friday.'],
      ['case', '#1B2240', 'Bank rewards', 'Updated terms for your rewards program.'], ['plane', '#107B49', 'Airline miles', '8 more flights to keep your status.'], ['bed', '#7149C9', 'Hotel rewards', 'Your free night expires 12/31/2026.']],
    build: function (el, v, A) {
      el.classList.add('vz', 'lab-vis', 'lv-night');
      el.innerHTML = '<div class="ng"><div class="ng-top"><b>11:04</b><span>Tuesday night</span></div><div class="ng-stk"></div></div><p class="lv-ill">Illustrative alerts</p>';
      el._v = v; el._i = 0;
    },
    update: function (el, v) { el._v = v; },
    note: function (el, A, fo) {
      var stk = el.querySelector('.ng-stk'), n, html;
      if (fo) {
        var v = el._v; html = '<span class="ng-ap fo"><img src="img/chev.png" alt=""></span><span class="ng-tx"><span class="ng-h"><b>First Officer</b><em>now</em></span><span>Your ' + A.esc(v.l1) + ' bill earns ' + v.g1t + ' today. A ' + v.g1r + ' card earns more on it. Want the math?</span></span>';
      } else {
        n = this.notes[el._i++ % this.notes.length];
        html = '<span class="ng-ap" style="background:' + n[1] + '">' + A.icon(n[0]) + '</span><span class="ng-tx"><span class="ng-h"><b>' + n[2] + '</b><em>now</em></span><span>' + n[3] + '</span></span>';
      }
      var c = D.createElement('div'); c.className = 'ng-n' + (fo ? ' fo' : ''); c.innerHTML = html;
      stk.insertBefore(c, stk.firstChild);
      requestAnimationFrame(function () { requestAnimationFrame(function () { c.classList.add('on'); }); });
      var all = stk.querySelectorAll('.ng-n'); for (var i = 4; i < all.length; i++) stk.removeChild(all[i]);
    },
    play: function (el, v, A) {
      var self = this; if (el._run) return; el._run = 1;
      if (REDUCE) { for (var i = 0; i < 2; i++) this.note(el, A); this.note(el, A, true); return; }
      var k = 0;
      (function tick() {
        if (el._vis !== false) {
          if (k < 5) self.note(el, A); else if (k === 5) self.note(el, A, true);
          k = (k + 1) % 9;
          if (k === 0) el.querySelector('.ng-stk').innerHTML = '';
        }
        setTimeout(tick, k === 6 ? 2600 : 950);
      })();
    }
  };

  /* 5 ---------------- The score: them 96, you 1 ---------------- */
  SC.score = {
    build: function (el) {
      el.classList.add('vz', 'lab-vis', 'lv-score');
      var flap = function (n) { var h = ''; for (var i = 0; i < n; i++) h += '<span class="sf"><b> </b></span>'; return h; };
      el.innerHTML = '<div class="sb"><div class="sb-hd"><span>The score</span><span>On the desk’s file</span></div>'
        + '<div class="sb-r"><div class="sb-t"><b>Banks, airlines and hotels</b><em>Every loyalty program, each with a team</em></div><div class="sb-n" data-to="96">' + flap(2) + '</div></div>'
        + '<div class="sb-r you"><div class="sb-t"><b>You</b><em>1 owner, after hours</em></div><div class="sb-n" data-to=" 1">' + flap(2) + '</div></div></div>';
    },
    play: function (el) {
      if (el._run) return; el._run = 1;
      el.querySelectorAll('.sb-n').forEach(function (n, row) {
        var to = n.getAttribute('data-to');
        n.querySelectorAll('.sf').forEach(function (f, i) {
          var target = to[i], spins = REDUCE ? 0 : 6 + i * 3 + row * 2, k = 0;
          (function tick() {
            var ch = k < spins ? String((k * 7 + i * 3) % 10) : target;
            f.classList.remove('fl'); void f.offsetWidth; f.classList.add('fl');
            setTimeout(function () { f.firstChild.textContent = ch; }, 55);
            if (k++ < spins) setTimeout(tick, 95);
          })();
        });
      });
    }
  };

  /* 6 ---------------- 96: the number, built from the programs themselves ---------------- */
  SC.mosaic = {
    build: function (el) {
      el.classList.add('vz', 'lab-vis', 'lv-mosaic');
      el.innerHTML = '<div class="ms"><canvas aria-hidden="true"></canvas><div class="ms-you"><b>1</b><em>you</em></div></div><p class="lv-cap">Every bank, airline and hotel loyalty program, <b>96</b> on the desk’s file. <b>1</b> of you.</p>';
      el.setAttribute('role', 'img'); el.setAttribute('aria-label', 'The number 96 made of program logos, next to a single tile marked 1, you');
      var self = this, ims = []; el._ims = ims;
      logos().forEach(function (src, i) { var im = new Image(); im.decoding = 'async'; im.src = src; ims[i] = im; });
      var t; W.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(function () { el._cells = null; self.paint(el, 1); }, 150); });
    },
    cells: function (el) {
      var cv = el.querySelector('canvas'), w = cv.clientWidth, h = cv.clientHeight, c = wide() ? 15 : 9;
      var m = D.createElement('canvas'); m.width = w; m.height = h; var x = m.getContext('2d'), F = function (z) { return '700 ' + z + 'px "DM Sans", system-ui, sans-serif'; };
      var fs = h * 1.3; x.font = F(fs); x.textBaseline = 'alphabetic'; x.fillStyle = '#000';
      var tw = x.measureText('96').width; if (tw > w * .98) { fs *= w * .98 / tw; x.font = F(fs); tw = x.measureText('96').width; }
      var bx = (w - tw) / 2, by = h * .95; x.fillText('96', bx, by); el._glyph = { f: F(fs), x: bx, y: by };
      var data = x.getImageData(0, 0, w, h).data, out = [];
      for (var y = c / 2; y < h; y += c) for (var xx = c / 2; xx < w; xx += c) { if (data[(Math.round(y) * w + Math.round(xx)) * 4 + 3] > 140) out.push([xx - c / 2, y - c / 2]); }
      return { list: out, c: c, w: w, h: h };
    },
    paint: function (el, k) {
      var cv = el.querySelector('canvas'), dpr = Math.min(W.devicePixelRatio || 1, 2);
      if (!el._cells) el._cells = this.cells(el);
      var C = el._cells; if (cv.width !== Math.round(C.w * dpr)) { cv.width = Math.round(C.w * dpr); cv.height = Math.round(C.h * dpr); }
      var x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, C.w, C.h);
      if (el._glyph) { x.font = el._glyph.f; x.fillStyle = 'rgba(250,24,150,.07)'; x.fillText('96', el._glyph.x, el._glyph.y); }
      var n = Math.floor(C.list.length * k), ims = el._ims, pad = C.c * .08;
      for (var i = 0; i < n; i++) {
        var p = C.list[i], im = ims[(i * 7) % ims.length], s = C.c - pad * 2;
        x.fillStyle = '#fff'; x.fillRect(p[0] + pad, p[1] + pad, s, s);
        if (im && im.complete && im.naturalWidth) x.drawImage(im, p[0] + pad, p[1] + pad, s, s);
        if (el._hot && el._hot[i]) { x.strokeStyle = PINK; x.lineWidth = 1.6; x.strokeRect(p[0] + pad + .8, p[1] + pad + .8, s - 1.6, s - 1.6); }
      }
    },
    play: function (el) {
      var self = this; if (el._run) return; el._run = 1;
      var go = function () {
        el._cells = null; var t0 = performance.now(), dur = REDUCE ? 1 : 1800;
        (function f(now) { var k = Math.min(1, (now - t0) / dur); self.paint(el, k); if (k < 1) requestAnimationFrame(f); else hot(); })(t0);
      };
      /* after it is built, a few tiles light up at a time: rules changing somewhere in the 96 */
      var hot = function () {
        if (REDUCE) return;
        setInterval(function () {
          if (el._vis === false || !el._cells) return;
          var L = el._cells.list.length, h = {}; for (var i = 0; i < 5; i++) h[(Math.random() * L) | 0] = 1;
          el._hot = h; self.paint(el, 1);
        }, 900);
      };
      (D.fonts && D.fonts.load ? D.fonts.load('700 40px "DM Sans"') : Promise.resolve()).then(go, go);
    }
  };

  /* 7 ---------------- Fine print: the lens finds what changed ---------------- */
  SC.fine = {
    TXT: 'Points have no cash value. Terms, benefits and partners may change at any time without notice. <mark>Transfer ratios may change</mark> and a completed transfer cannot be reversed. <mark>Award prices may change</mark> without notice and are subject to availability. Points may expire after 24 months without qualifying activity. <mark>Bonus offers end without notice</mark> and may be withdrawn at any time. Annual credits reset each calendar year and do not roll over. Blackout dates and capacity controls apply. <mark>Status requirements may change</mark> for the following year. Certificates expire 12 months after issue and cannot be extended. Companion benefits require qualifying spend posted to the account. Partner earning rates are set by each partner. <mark>Credits reset on their own clock</mark> and unused value is forfeited. The program may amend, suspend or end any benefit. ',
    build: function (el) {
      el.classList.add('vz', 'lab-vis', 'lv-fine');
      var t = this.TXT + this.TXT + this.TXT;
      el.innerHTML = '<div class="fp"><div class="fp-tx">' + t + '</div><div class="fp-lens"><div class="fp-tx fp-big">' + t + '</div></div></div><p class="lv-ill">Illustrative fine print</p>';
      el.setAttribute('role', 'img'); el.setAttribute('aria-label', 'A wall of fine print with a lens moving across it, finding clauses that change');
      this.move(el, 0);
    },
    move: function (el, t) {
      var fp = el.querySelector('.fp'), lens = el.querySelector('.fp-lens'), big = el.querySelector('.fp-big');
      var w = fp.clientWidth, h = fp.clientHeight, r = lens.offsetWidth / 2, s = 2.15;
      if (big._w !== w) { big.style.width = w + 'px'; big._w = w; }
      var x = w / 2 + (w / 2 - r - 6) * Math.sin(t * .00042), y = h / 2 + (h / 2 - r * .55) * Math.sin(t * .00071 + 1);
      lens.style.transform = 'translate(' + (x - r).toFixed(1) + 'px,' + (y - r).toFixed(1) + 'px)';
      big.style.transform = 'translate(' + (r - x * s).toFixed(1) + 'px,' + (r - y * s).toFixed(1) + 'px) scale(' + s + ')';
    },
    play: function (el) { var self = this; if (el._run || REDUCE) return; el._run = 1; (function f(now) { if (el._vis !== false) self.move(el, now); requestAnimationFrame(f); })(performance.now()); }
  };

  /* 8 ---------------- Your statement, marked up: your own bills, at your own spend ---------------- */
  SC.statement = {
    build: function (el, v, A) { el.classList.add('vz', 'lab-vis', 'lv-stmt'); this.update(el, v, A); },
    update: function (el, v, A) {
      var rows = A.bySize(A.named()).slice(0, wide() ? 3 : 2), c = A.cur(), on = el._on ? ' on' : '';
      el.innerHTML = '<div class="st' + on + '"><div class="st-hd"><span>Statement · this month</span><em>' + A.esc(v.TradeA) + '</em></div>'
        + rows.map(function (l, i) {
          return '<div class="st-r" style="--i:' + i + '"><span class="st-n">' + A.esc(l[0]) + '</span><span class="st-a">' + A.usd(l[1]) + '</span><span class="st-x">' + A.rx(l[2])
            + '<svg class="st-c" viewBox="0 0 44 26" aria-hidden="true"><path d="M30 3C18 .5 4 4 3 13s13 12 24 10 15-8 13-14C38 4 32 3 25 3"/></svg></span><span class="st-m">' + A.rx(l[3]) + ' on another card</span></div>';
        }).join('')
        + '<div class="st-t"><span>May be left on the table this month, est.</span><b>' + A.usd(c.found) + '</b></div></div>';
    },
    play: function (el) { el._on = 1; var s = el.querySelector('.st'); if (s) s.classList.add('on'); }
  };

  /* 9 ---------------- Org chart: their team, times every program; your team, you ---------------- */
  SC.org = {
    build: function (el) {
      el.classList.add('vz', 'lab-vis', 'lv-org');
      var kids = ['Pricing', 'Partners', 'Terms', 'Data'], dots = function (n) { var h = ''; for (var i = 0; i < n; i++) h += '<i></i>'; return h; };
      el.innerHTML = '<div class="og">'
        + '<div class="og-you"><span class="og-k">Your side</span><b>You</b><em>Owner, payroll, sales, ops</em></div>'
        + '<div class="og-them"><span class="og-k">Their side, at each program</span><div class="og-stack"><i></i><i></i><div class="og-card"><b class="og-root">Loyalty program</b><div class="og-kids">'
        + kids.map(function (k, i) { return '<span style="--i:' + i + '"><b>' + k + '</b><span class="og-dots">' + dots(3 + (i % 2)) + '</span></span>'; }).join('')
        + '</div></div><span class="og-x">× 96</span></div></div></div>'
        + '<p class="lv-cap">Every bank, airline and hotel loyalty program has a team.<b class="ln">On your side: you.</b></p>';
    },
    play: function (el) { el.classList.add('og-on'); }
  };

  /* 10 ---------------- You vs.: the programs, one after another ---------------- */
  SC.versus = {
    build: function (el) {
      el.classList.add('vz', 'lab-vis', 'lv-vs');
      var L = logos(), tiles = L.map(function (s) { return '<img src="' + s + '" alt="" width="64" height="64" decoding="async">'; }).join('') + '<span class="vs-more"><b>+46</b><em>more</em></span>';
      el.innerHTML = '<div class="vs"><div class="vs-l"><b>You</b><i>vs.</i></div><div class="vs-slot"><div class="vs-reel">' + tiles + '</div></div></div>'
        + '<div class="vs-bar"><i></i></div><p class="lv-cap vs-cap"><b class="vs-n">1</b> of 96 bank, airline and hotel loyalty programs</p>';
      el.setAttribute('role', 'img'); el.setAttribute('aria-label', 'You versus 96 bank, airline and hotel loyalty programs, shown one logo after another');
    },
    play: function (el) {
      if (el._run) return; el._run = 1;
      var reel = el.querySelector('.vs-reel'), n = reel.children.length, k = 0, bar = el.querySelector('.vs-bar i'), num = el.querySelector('.vs-n');
      var show = function (i) {
        reel.style.transform = 'translateY(' + (-i * 100 / n) + '%)';
        var c = i < n - 1 ? i + 1 : 96; num.textContent = c; bar.style.transform = 'scaleX(' + (c / 96) + ')';
      };
      if (REDUCE) { show(n - 1); return; }
      (function tick() {
        if (el._vis !== false) show(k);
        var last = k === n - 1; k = last ? 0 : k + 1;
        setTimeout(tick, last ? 2600 : (k < 6 ? 520 - k * 60 : 150));
      })();
    }
  };
})();
