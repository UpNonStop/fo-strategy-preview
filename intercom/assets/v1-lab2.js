/* The top of the fold, 10 more ways: visual stories, each saying the problem in the first 7 seconds.
   Invented examples say they are illustrative; every figure is an estimate. */
(function () {
  'use strict';
  var V = window.V3, SC = V.scene, D = document, W = window;
  var REDUCE = !!(W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var PINK = '#FA1896', INK = '#1B2240';
  function wide() { return W.innerWidth >= 900; }
  function logos() { return (W.V3_LOGOS || []).slice(0, 50); }
  function cats() { var L = logos(); return { bank: L.slice(0, 8), hotel: L.slice(8, 16), air: L.slice(16, 50) }; }
  function imgs(list) { return list.map(function (s) { var im = new Image(); im.decoding = 'async'; im.src = s; return im; }); }
  function svgEl(tag, at) { var e = D.createElementNS('http://www.w3.org/2000/svg', tag); for (var k in at) e.setAttribute(k, at[k]); return e; }
  /* a frame loop that runs only while the scene is on screen, at a steady rate */
  function loop(el, fps, f) {
    var last = 0;
    (function t(now) {
      el._raf = requestAnimationFrame(t);
      if (el._vis === false) { last = 0; return; }
      if (last && now - last < 1000 / fps) return;
      var dt = last ? Math.min(100, now - last) : 16; last = now; f(now, dt);
    })(performance.now());
  }
  /* a timer that waits while the scene is off screen */
  function after(el, ms, f) { setTimeout(function w() { if (el._vis === false) { setTimeout(w, 250); return; } f(); }, ms); }
  function canvasFit(cv) {
    var dpr = Math.min(W.devicePixelRatio || 1, 2), w = cv.clientWidth, h = cv.clientHeight;
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    var x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); return { x: x, w: w, h: h };
  }
  function rr(x, X, Y, w, h, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
  function words(t) { return t.split(' ').map(function (w, i) { return '<span style="--w:' + i + '">' + w + '</span>'; }).join(' '); }

  /* 11 ---------------- Every one: the story told in 5 beats ---------------- */
  SC.every = {
    build: function (el) {
      el.classList.add('vz', 'lab-vis', 'lv-every');
      var C = cats(), strip = function (a) { return '<span class="ev-lg">' + a.map(function (s, i) { return '<img src="' + s + '" alt="" style="--i:' + i + '">'; }).join('') + '</span>'; };
      var air = C.air.filter(function (s, i) { return i % 4 === 0; }).slice(0, 8), shelf = '';
      for (var i = 0; i < 16; i++) shelf += '<i style="--i:' + i + ';--h:' + (62 + ((i * 37) % 38)) + '%"></i>';
      var L = [['Every bank.', strip(C.bank)], ['Every airline.', strip(air)], ['Every hotel.', strip(C.hotel)], ['96 rulebooks.', '<span class="ev-bk">' + shelf + '</span>'], ['1 of you.', '<span class="ev-you"></span>']];
      el.innerHTML = '<div class="ev">' + L.map(function (l, i) { return '<div class="ev-l ev-' + i + '"><b>' + words(l[0]) + '</b>' + l[1] + '</div>'; }).join('') + '</div><div class="ev-dots"><i></i><i></i><i></i><i></i><i></i></div>';
      el.setAttribute('role', 'img'); el.setAttribute('aria-label', 'Every bank. Every airline. Every hotel. 96 rulebooks. 1 of you.');
    },
    play: function (el) {
      if (el._run) return; el._run = 1;
      var L = el.querySelectorAll('.ev-l'), dots = el.querySelectorAll('.ev-dots i'), k = 0, T = [1300, 1300, 1300, 1800, 3200];
      var show = function (i) { L.forEach(function (x, j) { x.classList.toggle('on', j === i); x.classList.toggle('out', j !== i && j === (i + L.length - 1) % L.length); }); dots.forEach(function (d, j) { d.classList.toggle('on', j <= i); }); };
      if (REDUCE) { show(4); return; }
      show(0);
      (function tick() { after(el, T[k], function () { k = (k + 1) % L.length; show(k); tick(); }); })();
    }
  };

  /* 12 ---------------- Buried: the programs keep landing, 1 person underneath ---------------- */
  SC.buried = {
    build: function (el) {
      el.classList.add('vz', 'lab-vis', 'lv-buried');
      el.innerHTML = '<div class="bu"><canvas aria-hidden="true"></canvas><span class="bu-n"><b>0</b> of 96</span></div><p class="lv-cap">Every bank, airline and hotel loyalty program.<b class="ln">All of it lands on you.</b></p>';
      el.setAttribute('role', 'img'); el.setAttribute('aria-label', 'Program logos fall and pile up on a single tile marked You');
      el._ims = imgs(logos());
    },
    play: function (el) {
      if (el._run) return; el._run = 1;
      var cv = el.querySelector('canvas'), num = el.querySelector('.bu-n b'), S;
      var reset = function () {
        var c = canvasFit(cv), t = wide() ? 36 : 25, cols = Math.max(6, Math.floor(c.w / t));
        S = { t: t, cols: cols, off: (c.w - cols * t) / 2, h: c.h, hg: [], tiles: [], n: 0, acc: 0, done: 0, fade: 1 };
        for (var i = 0; i < cols; i++) S.hg.push(0);
        S.you = Math.floor(cols / 2); S.hg[S.you] = 1;
        num.textContent = '0';
      };
      var spawn = function () {
        if (S.n >= 96) return;
        var max = Math.floor(S.h / S.t) - 1, c, k = 0;
        do { c = Math.round(S.cols / 2 - .5 + (Math.random() + Math.random() + Math.random() - 1.5) * S.cols * .55); k++; } while ((c < 0 || c >= S.cols || S.hg[c] + S.tiles.filter(function (p) { return p.c === c && p.land == null; }).length >= max) && k < 40);
        if (c < 0 || c >= S.cols) return;
        S.tiles.push({ c: c, y: -S.t * (1 + Math.random()), vy: 0, im: el._ims[(S.n * 7) % el._ims.length], land: null, r: (Math.random() - .5) * .5 });
        S.n++; num.textContent = S.n;
      };
      var tile = function (x, X, Y, s, im, r) {
        x.save(); x.translate(X + s / 2, Y + s / 2); x.rotate(r); x.shadowColor = 'rgba(27,34,64,.22)'; x.shadowBlur = 5; x.shadowOffsetY = 2;
        rr(x, -s / 2 + 1, -s / 2 + 1, s - 2, s - 2, s * .18); x.fillStyle = '#fff'; x.fill(); x.shadowColor = 'transparent';
        x.save(); x.clip(); if (im && im.complete && im.naturalWidth) x.drawImage(im, -s / 2 + 3, -s / 2 + 3, s - 6, s - 6); x.restore(); x.restore();
      };
      reset();
      if (REDUCE) { for (var i = 0; i < 70; i++) { spawn(); var p = S.tiles[S.tiles.length - 1]; if (p) { p.land = S.hg[p.c]; S.hg[p.c]++; p.y = S.h - (p.land + 1) * S.t; p.r *= .2; } } }
      var t0 = performance.now();
      loop(el, 30, function (now, dt) {
        var c = canvasFit(cv), x = c.x;
        if (!REDUCE) {
          S.acc += dt; while (S.acc > 70) { S.acc -= 70; spawn(); }
          S.tiles.forEach(function (p) {
            if (p.land != null) return;
            p.vy += .0042 * dt; p.y += p.vy * dt;
            var floor = S.h - (S.hg[p.c] + 1) * S.t;
            if (p.y >= floor) { p.y = floor; p.land = S.hg[p.c]; S.hg[p.c]++; p.r *= .25; }
          });
          if (S.n >= 96 && S.tiles.every(function (p) { return p.land != null; })) { S.done += dt; if (S.done > 2200) { S.fade -= dt / 500; if (S.fade <= 0) reset(); } }
        }
        x.clearRect(0, 0, c.w, c.h); x.globalAlpha = Math.max(0, S.fade);
        var yx = S.off + S.you * S.t, yy = S.h - S.t, ph = ((now - t0) % 1600) / 1600;
        x.strokeStyle = 'rgba(250,24,150,' + (.55 * (1 - ph)) + ')'; x.lineWidth = 2; rr(x, yx - 4 * ph, yy - 4 * ph, S.t + 8 * ph, S.t + 8 * ph, 8); x.stroke();
        rr(x, yx + 1, yy + 1, S.t - 2, S.t - 2, S.t * .2); x.fillStyle = INK; x.fill();
        x.fillStyle = '#fff'; x.font = '700 ' + Math.round(S.t * .3) + 'px "JetBrains Mono", monospace'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('YOU', yx + S.t / 2, yy + S.t / 2 + 1);
        S.tiles.forEach(function (p) { tile(x, S.off + p.c * S.t, p.y, S.t, p.im, p.r); });
        x.globalAlpha = 1;
      });
    }
  };

  /* 13 ---------------- The maze: you plan a route, a wall moves ---------------- */
  SC.maze = {
    build: function (el) {
      el.classList.add('vz', 'lab-vis', 'lv-maze');
      el.innerHTML = '<div class="mz"><svg class="mz-s" aria-hidden="true"></svg><span class="mz-tag">Rule changed</span></div><p class="lv-cap">Every bank, airline and hotel can move a wall.<b class="ln">You find out mid-route.</b></p>';
      el.setAttribute('role', 'img'); el.setAttribute('aria-label', 'A dot marked You follows a route to a trip, and walls keep appearing in its way');
    },
    setup: function (el) {
      var svg = el.querySelector('.mz-s'), w = svg.clientWidth || 353, h = svg.clientHeight || 140, cs = wide() ? 30 : 22;
      var C = Math.floor(w / cs), R = Math.floor(h / cs), ox = (w - C * cs) / 2, oy = (h - R * cs) / 2;
      svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h); svg.innerHTML = '';
      var M = { C: C, R: R, cs: cs, ox: ox, oy: oy, b: {}, s: [0, Math.floor(R / 2)], g: [C - 1, Math.floor(R / 2)] }, i;
      var grid = svgEl('g', { class: 'mz-grid' });
      for (i = 0; i <= C; i++) grid.appendChild(svgEl('line', { x1: ox + i * cs, y1: oy, x2: ox + i * cs, y2: oy + R * cs }));
      for (i = 0; i <= R; i++) grid.appendChild(svgEl('line', { x1: ox, y1: oy + i * cs, x2: ox + C * cs, y2: oy + i * cs }));
      svg.appendChild(grid);
      M.blocks = svgEl('g', {}); svg.appendChild(M.blocks);
      M.route = svgEl('polyline', { class: 'mz-route', points: '' }); svg.appendChild(M.route);
      var gx = ox + M.g[0] * cs + cs / 2, gy = oy + M.g[1] * cs + cs / 2;
      var goal = svgEl('g', { class: 'mz-goal', transform: 'translate(' + gx + ' ' + gy + ')' });
      goal.innerHTML = '<circle r="' + (cs * .42) + '"/><path d="M-5 1.5L5-2.5 3.2 4.5 1 1.2-1.8 3.4V1z" transform="scale(' + (cs / 22) + ')"/><text y="' + (-cs * .62) + '">TRIP</text>';
      svg.appendChild(goal);
      M.me = svgEl('g', { class: 'mz-me' });
      M.me.innerHTML = '<circle class="mz-halo" r="' + (cs * .48) + '"/><circle class="mz-dot" r="' + (cs * .3) + '"/><text y="' + (-cs * .62) + '">YOU</text>';
      svg.appendChild(M.me);
      var seeds = Math.floor(C * R * .16), tries = 0;
      while (seeds > 0 && tries++ < 400) { var c = 1 + Math.floor(Math.random() * (C - 2)), r = Math.floor(Math.random() * R); var k = c + ',' + r; if (M.b[k]) continue; M.b[k] = 1; if (!this.path(M, M.s)) { delete M.b[k]; continue; } this.block(M, c, r, false); seeds--; }
      M.at = M.s.slice(); M.p = this.path(M, M.at); this.drawRoute(M); this.place(M, true);
      el._M = M;
    },
    place: function (M, now) {
      var x = M.ox + M.at[0] * M.cs + M.cs / 2, y = M.oy + M.at[1] * M.cs + M.cs / 2;
      M.me.style.transition = now ? 'none' : '';
      M.me.style.transform = 'translate(' + x + 'px,' + y + 'px)';
    },
    block: function (M, c, r, fresh) {
      var e = svgEl('rect', { x: M.ox + c * M.cs + 2, y: M.oy + r * M.cs + 2, width: M.cs - 4, height: M.cs - 4, rx: 4, class: 'mz-b' + (fresh ? ' new' : '') });
      M.blocks.appendChild(e); return e;
    },
    path: function (M, from) {
      var key = function (p) { return p[0] + ',' + p[1]; }, q = [from], prev = {}, seen = {}; seen[key(from)] = 1;
      while (q.length) {
        var p = q.shift(); if (p[0] === M.g[0] && p[1] === M.g[1]) { var out = [p]; while (prev[key(out[0])]) out.unshift(prev[key(out[0])]); return out; }
        [[1, 0], [0, 1], [0, -1], [-1, 0]].forEach(function (d) { var n = [p[0] + d[0], p[1] + d[1]], k = key(n); if (n[0] < 0 || n[1] < 0 || n[0] >= M.C || n[1] >= M.R || seen[k] || M.b[k]) return; seen[k] = 1; prev[k] = p; q.push(n); });
      }
      return null;
    },
    drawRoute: function (M) { M.route.setAttribute('points', (M.p || []).map(function (p) { return (M.ox + p[0] * M.cs + M.cs / 2) + ',' + (M.oy + p[1] * M.cs + M.cs / 2); }).join(' ')); },
    play: function (el) {
      var self = this; if (el._run) return; el._run = 1;
      this.setup(el);
      if (REDUCE) return;
      var tag = el.querySelector('.mz-tag'), steps = 0;
      (function tick() {
        after(el, 380, function () {
          tick();
          var M = el._M; if (!M) return;
          if (!M.p || M.p.length < 2) { self.setup(el); return; }
          /* every few steps, a wall lands on the planned route ahead */
          if (++steps % 4 === 0 && M.p.length > 4) {
            var j = 2 + Math.floor(Math.random() * Math.min(3, M.p.length - 3)), c = M.p[j], k = c[0] + ',' + c[1];
            if (!(c[0] === M.g[0] && c[1] === M.g[1])) {
              M.b[k] = 1; var np = self.path(M, M.at);
              if (!np) { delete M.b[k]; }
              else {
                var e = self.block(M, c[0], c[1], true); M.p = np; self.drawRoute(M);
                tag.style.left = (M.ox + c[0] * M.cs + M.cs / 2) + 'px'; tag.style.top = (M.oy + c[1] * M.cs) + 'px';
                tag.classList.remove('on'); void tag.offsetWidth; tag.classList.add('on');
                setTimeout(function () { e.classList.remove('new'); }, 900);
                return;
              }
            }
          }
          M.at = M.p[1]; M.p = M.p.slice(1); self.place(M); self.drawRoute(M);
          if (M.at[0] === M.g[0] && M.at[1] === M.g[1]) { var mz = el.querySelector('.mz'); mz.classList.add('won'); el._M = null; setTimeout(function () { mz.classList.remove('won'); self.setup(el); }, 1800); }
        });
      })();
    }
  };

  /* 14 ---------------- Dominoes: 1 change, and the rest falls ---------------- */
  SC.domino = {
    L: ['A rule changes', 'From 1:1 to 4:3', 'Awards cost more', 'Points fall short', 'The trip slips'],
    build: function (el) {
      el.classList.add('vz', 'lab-vis', 'lv-domino');
      var pip = function (n) { var P = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]] }[n]; return P.map(function (p) { return '<i style="--x:' + p[0] + ';--y:' + p[1] + '"></i>'; }).join(''); };
      el.innerHTML = '<div class="dm">' + this.L.map(function (t, i) {
        return '<div class="dm-c" style="--i:' + i + '">' + (i ? '' : '<span class="dm-ball"></span>') + '<div class="dm-d"><span class="dm-h">' + pip([3, 4, 2, 5, 1][i]) + '</span><span class="dm-h">' + pip([2, 1, 5, 3, 4][i]) + '</span></div><p>' + t + '</p></div>';
      }).join('') + '</div><p class="lv-cap">1 rule changes at 1 bank, airline or hotel.<b class="ln">Everything after it moves.</b></p><p class="lv-ill dm-il">Illustrative chain</p>';
      el.setAttribute('role', 'img'); el.setAttribute('aria-label', 'Five dominoes fall in turn: a rule changes, from 1:1 to 4:3, awards cost more, points fall short, the trip slips');
    },
    play: function (el) {
      if (el._run) return; el._run = 1;
      var dm = el.querySelector('.dm');
      if (REDUCE) { dm.classList.add('down'); return; }
      (function cyc() {
        after(el, 700, function () {
          dm.classList.add('down');
          after(el, 5200, function () {
            dm.classList.add('fade');
            setTimeout(function () { dm.classList.add('nt'); dm.classList.remove('down'); void dm.offsetWidth; dm.classList.remove('nt'); dm.classList.remove('fade'); cyc(); }, 450);
          });
        });
      })();
    }
  };

  /* 15 ---------------- The lock: your points inside, the combination keeps changing ---------------- */
  SC.lock = {
    build: function (el) {
      el.classList.add('vz', 'lab-vis', 'lv-lock');
      var ticks = '', nums = '';
      for (var i = 0; i < 40; i++) { var a = i * 9; ticks += '<line x1="0" y1="-62" x2="0" y2="' + (i % 5 ? -56 : -52) + '" transform="rotate(' + a + ')"/>'; if (i % 5 === 0) nums += '<text transform="rotate(' + a + ') translate(0 -42)">' + i + '</text>'; }
      el.innerHTML = '<div class="lk"><div class="lk-dial"><svg viewBox="-70 -70 140 140" aria-hidden="true"><circle class="lk-o" r="67"/><g class="lk-rot"><circle class="lk-f" r="64"/><g class="lk-t">' + ticks + '</g><g class="lk-nu">' + nums + '</g><circle class="lk-k" r="26"/><circle class="lk-k2" r="21"/></g><path class="lk-ptr" d="M-6-71h12l-6 9z"/></svg><span class="lk-c">Your<br>points</span></div>'
        + '<div class="lk-r"><span class="lk-k1">The combination</span><div class="lk-code"><b>26</b><i>·</i><b>8</b><i>·</i><b>31</b></div><span class="lk-st">Dialing in</span></div></div>'
        + '<p class="lv-cap">Every bank, airline and hotel sets its own code.<b class="ln">And changes it mid-turn.</b></p>';
      el.setAttribute('role', 'img'); el.setAttribute('aria-label', 'A combination dial labeled Your points; the combination changes before it can be dialed in');
    },
    play: function (el) {
      if (el._run) return; el._run = 1;
      var rot = el.querySelector('.lk-rot'), code = el.querySelectorAll('.lk-code b'), st = el.querySelector('.lk-st'), lk = el.querySelector('.lk');
      var pick = function () { return [1 + Math.floor(Math.random() * 38), 1 + Math.floor(Math.random() * 38), 1 + Math.floor(Math.random() * 38)]; };
      var cur = [26, 8, 31], spin = 0;
      /* each number is dialed with a full turn first, the way a real lock is worked */
      var set = function (n, dir) { spin += (dir || 1) * 360; rot.style.transform = 'rotate(' + (spin - n * 9) + 'deg)'; };
      if (REDUCE) { rot.style.transform = 'rotate(' + (-cur[0] * 9) + 'deg)'; return; }
      (function cyc() {
        st.textContent = 'Dialing in'; lk.classList.remove('chg');
        code.forEach(function (b, i) { b.classList.remove('hit'); b.textContent = cur[i]; });
        after(el, 400, function () { set(cur[0], 1); code[0].classList.add('hit'); });
        after(el, 1700, function () { set(cur[1], -1); code[1].classList.add('hit'); });
        after(el, 2900, function () {
          var nx = pick(); lk.classList.add('chg'); st.textContent = 'Combination changed';
          code.forEach(function (b, i) { b.classList.remove('hit'); b.classList.add('flip'); setTimeout(function () { b.textContent = nx[i]; b.classList.remove('flip'); }, 180 + i * 90); });
          cur = nx; set(0, 1);
          after(el, 2400, cyc);
        });
      })();
    }
  };

  /* 16 ---------------- Clocks: every credit on its own clock ---------------- */
  SC.clocks = {
    L: [['Travel credit', 9, 2.4], ['Free night', 31, 3.1], ['Dining credit', 44, 4], ['Companion fare', 23, 2.2], ['Lounge passes', 58, 5.5]],
    build: function (el) {
      el.classList.add('vz', 'lab-vis', 'lv-clocks');
      var rings = '', rows = '';
      this.L.forEach(function (c, i) {
        var r = 64 - i * 11;
        rings += '<circle class="ck-tr" r="' + r + '"/><circle class="ck-p ck-' + i + '" r="' + r + '" pathLength="100"/>';
        rows += '<li class="ck-' + i + '"><i></i><span>' + c[0] + '</span><b>' + c[1] + 'd</b></li>';
      });
      el.innerHTML = '<div class="ck"><svg viewBox="-72 -72 144 144" aria-hidden="true"><g transform="rotate(-90)">' + rings + '</g></svg><div class="ck-r"><b class="ck-hd">Every credit runs on its own clock.</b><ul>' + rows + '</ul></div></div><p class="lv-ill">Illustrative clocks</p>';
      el.setAttribute('role', 'img'); el.setAttribute('aria-label', 'Five credits, each on its own countdown ring; when a ring runs out, that credit is gone');
    },
    play: function (el) {
      if (el._run) return; el._run = 1;
      var P = el.querySelectorAll('.ck-p'), R = el.querySelectorAll('.ck-r li'), st = this.L.map(function (c) { return { full: 60, left: c[1], rate: c[2], gone: 0 }; });
      var draw = function () {
        st.forEach(function (s, i) {
          var v = R[i].querySelector('b'), g = s.left <= 0;
          R[i].classList.toggle('gone', g); P[i].classList.toggle('gone', g);
          v.textContent = g ? 'Gone' : (s.left >= 1 ? Math.ceil(s.left) + 'd' : Math.ceil(s.left * 24) + 'h');
          P[i].style.strokeDashoffset = (100 - Math.max(0, s.left) / s.full * 100).toFixed(2);
        });
      };
      draw(); if (REDUCE) return;
      loop(el, 15, function (now, dt) {
        st.forEach(function (s) {
          if (s.left <= 0) { s.gone += dt; if (s.gone > 1800) { s.left = 30 + Math.round(Math.random() * 30); s.gone = 0; } return; }
          s.left -= dt / 1000 * s.rate;
        });
        draw();
      });
    }
  };

  /* 17 ---------------- Particles: 96, vs., you ---------------- */
  SC.particles = {
    build: function (el) {
      el.classList.add('vz', 'lab-vis', 'lv-part');
      el.innerHTML = '<div class="pt"><canvas aria-hidden="true"></canvas></div><p class="lv-cap"><b>96</b> bank, airline and hotel loyalty programs. <b>1</b> of you.</p>';
      el.setAttribute('role', 'img'); el.setAttribute('aria-label', 'Points of color form the number 96, then the letters vs., then the word you');
    },
    targets: function (word, w, h, step) {
      var m = D.createElement('canvas'); m.width = w; m.height = h; var x = m.getContext('2d');
      var fs = h * (word === 'vs.' ? .78 : .98); x.font = '800 ' + fs + 'px "DM Sans", system-ui, sans-serif';
      var tw = x.measureText(word).width; if (tw > w * .92) { fs *= w * .92 / tw; x.font = '800 ' + fs + 'px "DM Sans", system-ui, sans-serif'; tw = x.measureText(word).width; }
      x.textBaseline = 'middle'; x.fillText(word, (w - tw) / 2, h * .54);
      var d = x.getImageData(0, 0, w, h).data, out = [];
      for (var y = 0; y < h; y += step) for (var xx = 0; xx < w; xx += step) if (d[(y * w + xx) * 4 + 3] > 128) out.push([xx, y]);
      for (var i = out.length - 1; i > 0; i--) { var j = (Math.random() * (i + 1)) | 0, t = out[i]; out[i] = out[j]; out[j] = t; }
      return out;
    },
    play: function (el) {
      var self = this; if (el._run) return; el._run = 1;
      var go = function () {
        var cv = el.querySelector('canvas'), c = canvasFit(cv), step = wide() ? 5 : 4, N = wide() ? 1800 : 1100;
        var words = ['96', 'vs.', 'you'], T = words.map(function (w) { return self.targets(w, Math.round(c.w), Math.round(c.h), step); });
        var COL = ['#FA1896', '#1B2240', '#7149C9', '#107B49', '#BB4401', '#085884', '#F06BB4', '#3B4057'];
        var P = []; for (var i = 0; i < N; i++) P.push({ x: Math.random() * c.w, y: Math.random() * c.h, vx: 0, vy: 0, c: COL[i % COL.length], col: '#D9D2E3', next: '#D9D2E3', tx: 0, ty: 0, r: 1 + Math.random() * .9, on: 0 });
        var stage = -1, t0 = 0, dur = [2800, 2000, 3200];
        var aim = function (s) {
          var tg = T[s];
          P.forEach(function (p, i) {
            if (i < tg.length) { p.tx = tg[i][0]; p.ty = tg[i][1]; p.on = 1; } else { p.tx = Math.random() * c.w; p.ty = Math.random() * c.h; p.on = 0; }
            p.next = !p.on ? '#D9D2E3' : s === 2 ? PINK : s === 1 ? INK : p.c;
          });
        };
        if (REDUCE) { aim(2); P.forEach(function (p) { p.x = p.tx; p.y = p.ty; p.col = p.next; }); }
        loop(el, 30, function (now, dt) {
          var k = canvasFit(cv), x = k.x;
          if (!REDUCE && (stage < 0 || now - t0 > dur[stage])) { stage = (stage + 1) % 3; t0 = now; aim(stage); P.forEach(function (p) { p.vx += (Math.random() - .5) * 5; p.vy += (Math.random() - .5) * 5; }); }
          x.clearRect(0, 0, k.w, k.h);
          P.forEach(function (p) {
            if (!REDUCE) {
              var ax = (p.tx - p.x) * .07, ay = (p.ty - p.y) * .07; p.vx = (p.vx + ax) * .78; p.vy = (p.vy + ay) * .78; p.x += p.vx; p.y += p.vy;
              /* each point takes its new color as it arrives */
              if (p.col !== p.next && Math.abs(p.tx - p.x) + Math.abs(p.ty - p.y) < 10) p.col = p.next;
            }
            x.globalAlpha = p.on ? 1 : .35; x.fillStyle = p.col; x.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
          });
          x.globalAlpha = 1;
        });
      };
      (D.fonts && D.fonts.load ? D.fonts.load('800 40px "DM Sans"') : Promise.resolve()).then(go, go);
    }
  };

  /* 18 ---------------- To do: tick 1, 2 more arrive ---------------- */
  SC.todo = {
    POOL: ['Use the hotel credit by 12/31', 'Read the new transfer terms', 'Activate this quarter’s bonus', 'Recheck award prices', 'Claim the companion fare', 'Check which card pays most on fuel',
      'Check when the transfer bonus ends', 'Confirm when lounge passes reset', 'Register for the status promo', 'Use the airline fee credit', 'Check the free night’s expiry', 'Compare the new award chart'],
    build: function (el) {
      el.classList.add('vz', 'lab-vis', 'lv-todo');
      el.innerHTML = '<div class="td"><div class="td-hd"><b>Your rewards to-do</b><span><em class="td-d">0</em> done · <em class="td-g">3</em> to go<i class="td-pl">+2</i></span></div><ul class="td-l"></ul></div><p class="lv-ill">Illustrative list</p>';
      el.setAttribute('role', 'img'); el.setAttribute('aria-label', 'A to-do list where each item ticked off brings 2 more');
      el._k = 0; el._done = 0; el._togo = 3;
      for (var i = 0; i < 3; i++) this.add(el, true);
    },
    add: function (el, now) {
      var li = D.createElement('li'); li.innerHTML = '<i></i><span>' + this.POOL[el._k++ % this.POOL.length] + '</span>';
      el.querySelector('.td-l').appendChild(li);
      if (now) { li.classList.add('in'); return; }
      li.classList.add('nw');
      requestAnimationFrame(function () { requestAnimationFrame(function () { li.classList.add('in'); }); });
      setTimeout(function () { li.classList.remove('nw'); }, 1400);
    },
    count: function (el) { el.querySelector('.td-d').textContent = el._done; el.querySelector('.td-g').textContent = el._togo; },
    play: function (el) {
      var self = this; if (el._run || REDUCE) return; el._run = 1;
      var pl = el.querySelector('.td-pl');
      (function tick() {
        after(el, 1500, function () {
          var ul = el.querySelector('.td-l'), first = ul.querySelector('li:not(.ok)');
          if (!first) { tick(); return; }
          first.classList.add('ok'); el._done++; el._togo--; self.count(el);
          setTimeout(function () {
            self.add(el); self.add(el); el._togo += 2; self.count(el);
            pl.classList.remove('on'); void pl.offsetWidth; pl.classList.add('on');
            var all = ul.querySelectorAll('li');
            for (var i = 0; i < all.length - 6; i++) { (function (gone) { gone.classList.add('out'); setTimeout(function () { if (gone.parentNode) gone.parentNode.removeChild(gone); }, 420); })(all[i]); }
            if (el._done >= 9) setTimeout(function () { ul.innerHTML = ''; el._done = 0; el._togo = 3; for (var j = 0; j < 3; j++) self.add(el, true); self.count(el); }, 1600);
            tick();
          }, 420);
        });
      })();
    }
  };

  /* 19 ---------------- Tug of war: 96 on one end of the rope, 1 on the other ---------------- */
  SC.tug = {
    build: function (el) {
      el.classList.add('vz', 'lab-vis', 'lv-tug');
      var L = logos(), n = wide() ? 8 : 6, them = '';
      for (var i = 0; i < n; i++) them += '<span class="tg-p" style="--i:' + i + '"><img src="' + L[(i * 7 + 3) % L.length] + '" alt=""></span>';
      el.innerHTML = '<div class="tg"><span class="tg-mid"></span><div class="tg-mv"><span class="tg-rope"></span><span class="tg-flag"></span>'
        + '<span class="tg-you"><b>You</b></span><em class="tg-n tg-n1">1</em><div class="tg-them">' + them + '<span class="tg-p tg-more">+' + (96 - n) + '</span><em class="tg-n">96</em></div></div><span class="tg-gr"></span></div>'
        + '<p class="lv-cap">96 bank, airline and hotel loyalty programs pull.<b class="ln">You hold the other end.</b></p>';
      el.setAttribute('role', 'img'); el.setAttribute('aria-label', 'A tug of war: one person marked You on one end of a rope, 96 program logos on the other, and the rope keeps moving their way');
    },
    play: function (el) {
      if (el._run) return; el._run = 1;
      var mv = el.querySelector('.tg-mv'), tg = el.querySelector('.tg'), x = 0;
      var put = function (v, fast) { x = v; mv.style.transition = fast ? 'none' : ''; mv.style.transform = 'translateX(' + x + 'px)'; };
      if (REDUCE) { put(wide() ? 40 : 26, true); return; }
      var lim = wide() ? 70 : 46;
      (function tick() {
        after(el, 650 + Math.random() * 350, function () {
          if (x >= lim) {
            tg.classList.add('lost');
            after(el, 1500, function () { tg.classList.add('fade'); setTimeout(function () { put(0, true); tg.classList.remove('lost'); void mv.offsetWidth; tg.classList.remove('fade'); tick(); }, 420); });
            return;
          }
          /* they pull most of the time; now and then you win a few px back */
          var pull = Math.random() < .78 ? 5 + Math.random() * 9 : -(3 + Math.random() * 4);
          tg.classList.toggle('yank', pull > 0); put(Math.max(-8, x + pull));
          tick();
        });
      })();
    }
  };

  /* 20 ---------------- X-ray: the rules inside your card ---------------- */
  SC.xray = {
    build: function (el) {
      el.classList.add('vz', 'lab-vis', 'lv-xray');
      var notes = [['xr-a', '1x on supplies'], ['xr-b', '4x on fuel, capped'], ['xr-c', 'Credit resets 01/01'], ['xr-d', 'Transfers from 1:1 to 4:3'], ['xr-e', 'Bonus ends 12/19']];
      el.innerHTML = '<div class="xr"><div class="xr-card"><div class="xr-face"><span class="xr-bz">Business</span><span class="xr-chip"></span><span class="xr-nfc"></span><span class="xr-num">•••• •••• •••• ••••</span><span class="xr-nm">Your business</span></div>'
        + '<div class="xr-ray"><svg viewBox="0 0 230 145" preserveAspectRatio="none" aria-hidden="true"><path d="M18 40H70V22H130M70 40V78H40M130 22V60H186M98 78H160V110M40 78V118H98M186 60V96H212"/><circle cx="70" cy="40" r="3"/><circle cx="130" cy="22" r="3"/><circle cx="40" cy="78" r="3"/><circle cx="160" cy="110" r="3"/><circle cx="186" cy="60" r="3"/></svg>'
        + notes.map(function (n) { return '<span class="xr-n ' + n[0] + '">' + n[1] + '</span>'; }).join('') + '</div><span class="xr-beam"></span></div></div><p class="lv-ill xr-il">Illustrative rules</p>'
        + '<p class="lv-cap">Every card has rules you can’t see from outside.<b class="ln">Each bank, airline and hotel writes its own.</b></p>';
      el.setAttribute('role', 'img'); el.setAttribute('aria-label', 'A business card under an x-ray beam shows the rules inside it: 1x on supplies, 4x on fuel with a cap, a credit that resets, transfers from 1:1 to 4:3, a bonus that ends');
    },
    play: function (el) { el.classList.add('scan'); }
  };
})();
