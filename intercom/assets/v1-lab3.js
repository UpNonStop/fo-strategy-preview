/* The top of the fold, 21 to 30: bigger stages, real motion, a few you can touch.
   Invented examples say they are illustrative; every figure is an estimate. */
(function () {
  'use strict';
  var V = window.V3, SC = V.scene, D = document, W = window;
  var REDUCE = !!(W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var PINK = '#FA1896', INK = '#1B2240', BLUE = '#085884', PURPLE = '#7149C9', DPR = Math.min(W.devicePixelRatio || 1, 2);
  function wide() { return W.innerWidth >= 900; }
  function logos() { return (W.V3_LOGOS || []).slice(0, 50); }
  function svgEl(tag, at) { var e = D.createElementNS('http://www.w3.org/2000/svg', tag); for (var k in at) e.setAttribute(k, at[k]); return e; }
  /* a frame loop that runs only while the scene is on screen, at a steady rate */
  function loop(el, fps, f) {
    var last = 0;
    (function t(now) {
      el._raf = requestAnimationFrame(t);
      if (el._vis === false) { last = 0; return; }
      if (last && now - last < 1000 / fps - 2) return;
      var dt = last ? Math.min(100, now - last) : 16; last = now; f(now, dt);
    })(performance.now());
  }
  /* a timer that waits while the scene is off screen */
  function after(el, ms, f) { setTimeout(function w() { if (el._vis === false) { setTimeout(w, 250); return; } f(); }, ms); }
  function canvasFit(cv) {
    var w = cv.clientWidth, h = cv.clientHeight;
    if (cv.width !== Math.round(w * DPR) || cv.height !== Math.round(h * DPR)) { cv.width = Math.round(w * DPR); cv.height = Math.round(h * DPR); }
    var x = cv.getContext('2d'); x.setTransform(DPR, 0, 0, DPR, 0, 0); return { x: x, w: w, h: h };
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function eio(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function eout(t) { return 1 - Math.pow(1 - t, 3); }
  function back(t) { var c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }
  function rng(seed) { return function () { seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function hintOff(el) { var h = el.querySelector('.l3-hint'); if (h) h.classList.add('off'); }
  function mono(x, px, weight) { x.font = (weight || 700) + ' ' + px + 'px "JetBrains Mono", ui-monospace, monospace'; }
  /* each logo, drawn once as a small disc, so a frame only copies pictures */
  function sprites(list, r) {
    return list.map(function (src) {
      var pad = 3, d = r * 2 + pad * 2, cv = D.createElement('canvas'), x = cv.getContext('2d'), im = new Image();
      cv.width = cv.height = Math.ceil(d * DPR);
      var paint = function () {
        x.setTransform(DPR, 0, 0, DPR, 0, 0); x.clearRect(0, 0, d, d);
        x.save(); x.shadowColor = 'rgba(27,34,64,.28)'; x.shadowBlur = 3; x.shadowOffsetY = 1;
        x.beginPath(); x.arc(d / 2, d / 2, r, 0, 6.2832); x.fillStyle = '#fff'; x.fill(); x.restore();
        if (im.complete && im.naturalWidth) { x.save(); x.beginPath(); x.arc(d / 2, d / 2, r - 1, 0, 6.2832); x.clip(); x.drawImage(im, d / 2 - r + 1.4, d / 2 - r + 1.4, (r - 1.4) * 2, (r - 1.4) * 2); x.restore(); }
        x.beginPath(); x.arc(d / 2, d / 2, r - .5, 0, 6.2832); x.strokeStyle = 'rgba(27,34,64,.14)'; x.lineWidth = 1; x.stroke();
      };
      im.decoding = 'async'; im.onload = paint; im.src = src; paint();
      return { c: cv, d: d, h: d / 2 };
    });
  }
  function youDot(x, px, py, r, label) {
    x.save(); x.shadowColor = 'rgba(250,24,150,.5)'; x.shadowBlur = 12;
    x.beginPath(); x.arc(px, py, r, 0, 6.2832); x.fillStyle = PINK; x.fill(); x.restore();
    if (label) { x.fillStyle = '#fff'; mono(x, Math.max(7.5, r * .62)); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('YOU', px, py + .5); }
  }

  /* 21 ---------------- Murmuration: 96 logos flock around 1 of you ---------------- */
  SC.murm = {
    build: function (el) {
      el.classList.add('vz', 'lab-vis', 'lv-big', 'lv-bleed', 'lv-murm');
      el.innerHTML = '<div class="l3-st mu"><canvas aria-hidden="true"></canvas><span class="l3-hint">Tap to move you</span></div>'
        + '<p class="lv-cap">96 bank, airline and hotel loyalty programs.<b class="ln">All circling 1 of you.</b></p>';
      el.setAttribute('role', 'img'); el.setAttribute('aria-label', '96 program logos flock like starlings around one pink dot marked You');
    },
    play: function (el) {
      if (el._run) return; el._run = 1;
      var cv = el.querySelector('canvas'), c = canvasFit(cv), R = wide() ? 9 : 7, SP = sprites(logos(), R), N = 96, B = [], i, t0 = performance.now();
      var you = { x: c.w * .5, y: c.h * .52, tx: c.w * .5, ty: c.h * .52 }, moved = t0 + 1500;
      for (i = 0; i < N; i++) B.push({ x: c.w + 12 + Math.random() * c.w * .7, y: c.h * (.12 + Math.random() * .76), vx: -2.6 - Math.random(), vy: (Math.random() - .5) * .6, s: SP.length ? SP[(i * 7) % SP.length] : null, k: .72 + ((i * 37) % 50) / 100 });
      el.querySelector('.mu').addEventListener('click', function (e) {
        var r = cv.getBoundingClientRect(); you.tx = clamp(e.clientX - r.left, 26, r.width - 26); you.ty = clamp(e.clientY - r.top, 26, r.height - 26);
        moved = performance.now() + 2600; hintOff(el);
      });
      var paint = function (x, w, h, now) {
        x.clearRect(0, 0, w, h);
        var ph = ((now - t0) % 1800) / 1800;
        x.beginPath(); x.arc(you.x, you.y, R + 8 + ph * 18, 0, 6.2832); x.fillStyle = 'rgba(250,24,150,' + (.16 * (1 - ph)).toFixed(3) + ')'; x.fill();
        for (var q = 0; q < N; q++) { var b = B[q]; if (b.s) x.drawImage(b.s.c, b.x - b.s.h, b.y - b.s.h, b.s.d, b.s.d); }
        youDot(x, you.x, you.y, R + 6, true);
      };
      if (REDUCE) {
        var ring = Math.min(c.h * .34, 56);
        B.forEach(function (b, q) { var a = q / N * 6.2832; b.x = you.x + Math.cos(a) * ring * b.k * 1.7; b.y = you.y + Math.sin(a) * ring * b.k; });
        [0, 700, 1800].forEach(function (ms) { setTimeout(function () { var k = canvasFit(cv); paint(k.x, k.w, k.h, t0); }, ms); }); return;
      }
      loop(el, 30, function (now, dt) {
        var k = canvasFit(cv), x = k.x, w = k.w, h = k.h, f = Math.min(2, dt / 33), ring = Math.min(h * .34, wide() ? 96 : 56), ex = wide() ? 1.35 : 1.7;
        if (now > moved + 3600) { moved = now; you.tx = w * (.24 + Math.random() * .52); you.ty = h * (.4 + Math.random() * .2); }
        you.x += (you.tx - you.x) * .045 * f; you.y += (you.ty - you.y) * .045 * f;
        for (var a = 0; a < N; a++) {
          var b = B[a], ax = 0, ay = 0, cx = 0, cy = 0, vx = 0, vy = 0, n = 0;
          for (var j = 0; j < N; j++) {
            if (j === a) continue;
            var o = B[j], dx = o.x - b.x, dy = o.y - b.y, d2 = dx * dx + dy * dy;
            if (d2 < 1800) { n++; cx += o.x; cy += o.y; vx += o.vx; vy += o.vy; if (d2 < R * R * 5.5) { var dd = Math.sqrt(d2) || 1; ax -= dx / dd * .55; ay -= dy / dd * .55; } }
          }
          if (n) { ax += (vx / n - b.vx) * .025; ay += (vy / n - b.vy) * .025; }
          /* each one keeps a ring around you, and swirls */
          var ux = (b.x - you.x) / ex, uy = b.y - you.y, ud = Math.sqrt(ux * ux + uy * uy) || 1, want = ring * b.k;
          ax -= ux / ud * (ud - want) * .03 * ex; ay -= uy / ud * (ud - want) * .03;
          ax += -uy / ud * .24 * ex; ay += ux / ud * .24;
          if (b.y < 10) ay += .5; if (b.y > h - 10) ay -= .5; if (b.x < 10) ax += .5; if (b.x > w - 10 && now - t0 > 2200) ax -= .5;
          b.vx = (b.vx + ax * f) * .955; b.vy = (b.vy + ay * f) * .955;
          var sp = Math.sqrt(b.vx * b.vx + b.vy * b.vy); if (sp > 3.6) { b.vx *= 3.6 / sp; b.vy *= 3.6 / sp; }
          b.x += b.vx * f; b.y += b.vy * f;
        }
        paint(x, w, h, now);
      });
    }
  };

  /* 22 ---------------- Goalposts: they move while the ball is in the air ---------------- */
  SC.goal = {
    TAGS: ['Award prices up', 'From 1:1 to 4:3', 'New bonus terms', 'Credit dates moved'],
    build: function (el) {
      el.classList.add('vz', 'lab-vis', 'lv-big', 'lv-bleed', 'lv-goal');
      el.innerHTML = '<div class="l3-st gl"><svg aria-hidden="true"></svg><div class="gl-sb"><span>You <b class="gl-y">0</b></span><span>Goalposts moved <b class="gl-m">0</b></span></div><span class="l3-hint">Tap to shoot</span></div>'
        + '<p class="lv-cap">Every bank, airline and hotel can move the goalposts.<b class="ln">Usually with the ball in the air.</b></p><p class="lv-ill">Illustrative</p>';
      el.setAttribute('role', 'img'); el.setAttribute('aria-label', 'A pink ball is kicked at a goal, and the goal slides away while the ball is in the air');
    },
    setup: function (el) {
      var st = el.querySelector('.gl'), svg = st.querySelector('svg'), w = st.clientWidth || 393, h = st.clientHeight || 160;
      var VW = 400, VH = Math.max(150, Math.round(VW * h / w)), gy = VH - 26, gh = VH * .46, gw = gh * 1.25, G = { VW: VW, VH: VH, gy: gy, bx0: 42 }, i;
      svg.setAttribute('viewBox', '0 0 ' + VW + ' ' + VH); svg.innerHTML = '';
      var pitch = svgEl('g', { class: 'gl-pitch' });
      pitch.appendChild(svgEl('rect', { x: 0, y: gy, width: VW, height: VH - gy, class: 'a' }));
      for (i = 1; i < 8; i++) pitch.appendChild(svgEl('line', { x1: i * 52 - 6, y1: gy + 2, x2: i * 52 - 18, y2: VH, class: 'b' }));
      pitch.appendChild(svgEl('line', { x1: 0, y1: gy, x2: VW, y2: gy, class: 'gl-line' }));
      svg.appendChild(pitch);
      G.goal = svgEl('g', {});
      var net = svgEl('g', { class: 'gl-net' }), m = Math.max(6, gh / 9);
      for (var nx = -gw / 2 + m; nx < gw / 2 - 1; nx += m) net.appendChild(svgEl('line', { x1: nx, y1: gy - gh, x2: nx, y2: gy }));
      for (var ny = gy - gh + m; ny < gy - 1; ny += m) net.appendChild(svgEl('line', { x1: -gw / 2, y1: ny, x2: gw / 2, y2: ny }));
      G.goal.appendChild(net);
      G.goal.appendChild(svgEl('rect', { x: -gw / 2 - 2, y: gy - gh - 2, width: 4, height: gh + 2, rx: 2, class: 'gl-post' }));
      G.goal.appendChild(svgEl('rect', { x: gw / 2 - 2, y: gy - gh - 2, width: 4, height: gh + 2, rx: 2, class: 'gl-post' }));
      G.goal.appendChild(svgEl('rect', { x: -gw / 2 - 2, y: gy - gh - 2, width: gw + 4, height: 4, rx: 2, class: 'gl-post' }));
      G.tag = svgEl('g', { class: 'gl-tag', transform: 'translate(0 ' + (gy - gh - 15).toFixed(1) + ')' });
      G.tagR = svgEl('rect', { x: -40, y: -9, width: 80, height: 18, rx: 9 }); G.tagT = svgEl('text', { x: 0, y: 3.6 });
      G.tag.appendChild(G.tagR); G.tag.appendChild(G.tagT); G.goal.appendChild(G.tag);
      svg.appendChild(G.goal);
      G.sh = svgEl('ellipse', { class: 'gl-sh', cx: G.bx0, cy: gy + 1.5, rx: 8, ry: 2.4 }); svg.appendChild(G.sh);
      G.tr = [0, 1, 2].map(function (q) { var e = svgEl('circle', { r: 6.5 - q * 1.4, class: 'gl-tr' }); svg.appendChild(e); return e; });
      G.ball = svgEl('g', { class: 'gl-ball' });
      G.ball.innerHTML = '<circle r="7.5"/><path class="gl-hi" d="M-3.6-3.8a5 5 0 0 1 5.8.4"/><circle class="gl-dot" r="1.7" cx="2.2" cy="2"/>';
      svg.appendChild(G.ball);
      var you = svgEl('text', { x: G.bx0, y: gy + 20, class: 'gl-you' }); you.textContent = 'YOU'; svg.appendChild(you);
      G.spots = [VW * .7, VW * .52, VW * .84, VW * .6];
      G.apex = Math.min(VH * .4, 110);
      return G;
    },
    play: function (el) {
      var self = this; if (el._run) return; el._run = 1;
      var G = this.setup(el), st = el.querySelector('.gl'), mb = el.querySelector('.gl-m');
      var spot = 0, gx = G.spots[0], gFrom = gx, gTo = gx, gT = -1, moves = 0, tag = 0;
      var S = { mode: 'rest', t: performance.now(), x: G.bx0, y: G.gy - 7.5, a: 0, op: 1, tx: gx, x0: 0, moved: false };
      var setGoal = function (v) { G.goal.setAttribute('transform', 'translate(' + v.toFixed(1) + ' 0)'); };
      var setTag = function (txt) { G.tagT.textContent = txt; var wd = Math.max(56, txt.length * 5.9 + 20); G.tagR.setAttribute('x', (-wd / 2).toFixed(1)); G.tagR.setAttribute('width', wd.toFixed(1)); };
      var hist = [];
      var draw = function () {
        hist.unshift([S.x, S.y]); if (hist.length > 10) hist.pop();
        G.tr.forEach(function (e, q) { var p = hist[(q + 1) * 3]; var on = S.mode === 'fly' && p; e.style.opacity = on ? (.32 - q * .09).toFixed(2) : 0; if (p) { e.setAttribute('cx', p[0].toFixed(1)); e.setAttribute('cy', p[1].toFixed(1)); } });
        G.ball.setAttribute('transform', 'translate(' + S.x.toFixed(1) + ' ' + S.y.toFixed(1) + ') rotate(' + S.a.toFixed(0) + ')'); G.ball.style.opacity = S.op;
        var ht = clamp((G.gy - 7.5 - S.y) / G.apex, 0, 1);
        G.sh.setAttribute('cx', S.x.toFixed(1)); G.sh.setAttribute('rx', (8 - ht * 4).toFixed(1)); G.sh.style.opacity = (S.op * .3 * (1 - ht * .7)).toFixed(2);
      };
      setGoal(gx); setTag(this.TAGS[0]); G.tag.style.opacity = 0; draw();
      var kick = function (now) { if (S.mode !== 'rest') return; S.mode = 'fly'; S.t = now; S.tx = gx; S.moved = false; };
      st.addEventListener('click', function () { hintOff(el); kick(performance.now()); });
      if (REDUCE) { G.tag.style.opacity = 1; setGoal(G.spots[1]); S.x = gx; draw(); return; }
      loop(el, 60, function (now) {
        var u;
        if (S.mode === 'rest' && now - S.t > 1200) kick(now);
        if (S.mode === 'fly') {
          u = Math.min(1, (now - S.t) / 1150);
          S.x = lerp(G.bx0, S.tx, u); S.y = G.gy - 7.5 - G.apex * 4 * u * (1 - u); S.a = u * 540;
          if (u > .5 && !S.moved) {
            S.moved = true; spot = (spot + 1) % G.spots.length; gFrom = gx; gTo = G.spots[spot]; gT = now;
            tag = (tag + 1) % self.TAGS.length; setTag(self.TAGS[tag]); G.tag.style.opacity = 1; moves++; mb.textContent = moves;
          }
          if (u >= 1) { S.mode = 'bounce'; S.t = now; S.x0 = S.x; }
        } else if (S.mode === 'bounce') {
          u = Math.min(1, (now - S.t) / 950);
          var bx, by, q;
          if (u < .45) { q = u / .45; bx = S.x0 + 28 * q; by = 20 * 4 * q * (1 - q); }
          else if (u < .75) { q = (u - .45) / .3; bx = S.x0 + 28 + 13 * q; by = 7 * 4 * q * (1 - q); }
          else { q = eout((u - .75) / .25); bx = S.x0 + 41 + 8 * q; by = 0; }
          S.x = bx; S.y = G.gy - 7.5 - by; S.a = 540 + (bx - S.x0) * 6;
          if (u >= 1) { S.mode = 'gone'; S.t = now; }
        } else if (S.mode === 'gone') {
          u = (now - S.t) / 600; S.op = Math.max(0, 1 - u * 1.6);
          if (u >= 1) { S.mode = 'rest'; S.t = now; S.x = G.bx0; S.y = G.gy - 7.5; S.a = 0; S.op = 1; G.tag.style.opacity = 0; }
        }
        if (gT >= 0) { var gu = Math.min(1, (now - gT) / 560); setGoal(lerp(gFrom, gTo, back(gu))); if (gu >= 1) { gT = -1; gx = gTo; } }
        draw();
      });
    }
  };

  /* 23 ---------------- Service change: your transfer line gets rerouted ---------------- */
  SC.metro = {
    build: function (el) {
      el.classList.add('vz', 'lab-vis', 'lv-big', 'lv-bleed', 'lv-metro');
      el.innerHTML = '<div class="l3-st mt"><svg aria-hidden="true"></svg><div class="mt-ntc"><b>Service change</b><span>Airline miles: transfers from 1:1 to 4:3</span></div></div>'
        + '<p class="lv-cap">Every bank, airline and hotel runs its own line.<b class="ln">Service changes keep coming.</b></p><p class="lv-ill">Illustrative map</p>';
      el.setAttribute('role', 'img'); el.setAttribute('aria-label', 'A transit map from Your points to Your trip; a service change at Airline miles reroutes your train through Hotel points');
    },
    setup: function (el) {
      var st = el.querySelector('.mt'), svg = st.querySelector('svg'), w = st.clientWidth || 393, h = st.clientHeight || 160;
      var VH = Math.max(178, Math.round(400 * h / w)), oy = (VH - 178) / 2;
      svg.setAttribute('viewBox', '0 ' + (-oy - 2).toFixed(1) + ' 400 ' + VH);
      svg.innerHTML = '<g class="mt-ln"><path class="mt-bank" d="M118 44V176"/><path class="mt-air" d="M218 44V100"/><path class="mt-hotel" d="M262 122V178"/>'
        + '<path class="mt-p0" d="M30 110H118"/><path class="mt-p1" d="M118 110L156 72H330L368 110H370"/><path class="mt-p2" d="M118 110L158 150H330L370 110"/></g>'
        + '<g class="mt-st"><circle class="mt-term" cx="30" cy="110" r="7"/><circle class="mt-ix mt-b" cx="118" cy="110" r="6"/><circle class="mt-ix mt-c" cx="218" cy="72" r="6"/><circle class="mt-ix" cx="262" cy="150" r="6"/>'
        + '<circle class="mt-stop" cx="300" cy="150" r="4"/><circle class="mt-term mt-e" cx="370" cy="110" r="8"/></g>'
        + '<g class="mt-x" transform="translate(218 72)"><circle r="9.5"/><path d="M-3.6-3.6L3.6 3.6M3.6-3.6L-3.6 3.6"/></g>'
        + '<g class="mt-tx"><text x="8" y="131" class="mt-me">Your points</text><text x="110" y="98" text-anchor="end">Bank points</text><text x="228" y="62">Airline miles</text>'
        + '<text x="271" y="171">Hotel points</text><text x="368" y="131" text-anchor="middle" class="mt-me">Your trip</text><text x="396" y="146" text-anchor="end" class="mt-late">1 more stop</text></g>'
        + '<g class="mt-train"><rect x="-10" y="-5" width="20" height="10" rx="5"/><rect class="w" x="-6" y="-2" width="3.4" height="4" rx="1"/><rect class="w" x="-1.7" y="-2" width="3.4" height="4" rx="1"/><rect class="w" x="2.6" y="-2" width="3.4" height="4" rx="1"/></g>';
      return {
        st: st, legs: [svg.querySelector('.mt-p0'), svg.querySelector('.mt-p1'), svg.querySelector('.mt-p2')], p2: svg.querySelector('.mt-p2'), train: svg.querySelector('.mt-train')
      };
    },
    at: function (M, path, u) {
      var L = path.getTotalLength(), p = path.getPointAtLength(L * u), q = path.getPointAtLength(Math.min(L, L * u + 1)), r = path.getPointAtLength(Math.max(0, L * u - 1));
      var ang = Math.atan2(q.y - r.y, q.x - r.x) * 180 / Math.PI;
      M.train.setAttribute('transform', 'translate(' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ') rotate(' + ang.toFixed(1) + ')');
    },
    play: function (el) {
      var self = this; if (el._run) return; el._run = 1;
      var M = this.setup(el), st = M.st, L2 = M.p2.getTotalLength();
      M.p2.style.strokeDasharray = L2 + ' ' + L2;
      var set = function (cls, on) { st.classList.toggle(cls, on); };
      if (REDUCE) { set('chg', true); set('re', true); M.p2.style.strokeDashoffset = 0; set('in', true); self.at(M, M.legs[2], 1); return; }
      var t0 = 0;
      loop(el, 60, function (now) {
        if (!t0) t0 = now;
        var t = now - t0, u;
        if (t < 300) { self.at(M, M.legs[0], 0); }
        else if (t < 1500) { u = eio((t - 300) / 1200); self.at(M, M.legs[0], u); }
        else if (t < 3000) { self.at(M, M.legs[0], 1); }
        else if (t < 5600) { u = eio((t - 3000) / 2600); self.at(M, M.legs[2], u); }
        else self.at(M, M.legs[2], 1);
        set('dwell', t > 1500 && t < 3000);
        set('chg', t > 1900 && t < 7600);
        set('re', t > 2300 && t < 7600);
        M.p2.style.strokeDashoffset = t > 2300 && t < 7600 ? Math.max(0, L2 * (1 - eio(clamp((t - 2300) / 700, 0, 1)))).toFixed(1) : L2;
        set('in', t > 5600 && t < 7600);
        set('fade', t > 7600);
        if (t > 8100) { t0 = now; set('fade', false); }
      });
    }
  };

  /* 24 ---------------- Pendulums: each one on its own schedule ---------------- */
  SC.pend = {
    build: function (el) {
      el.classList.add('vz', 'lab-vis', 'lv-big', 'lv-bleed', 'lv-pend');
      el.innerHTML = '<div class="l3-st pd"><canvas aria-hidden="true"></canvas><span class="pd-n">Lined up: <b>0</b> of <b>0</b></span><span class="l3-hint">Tap to line them up</span></div>'
        + '<p class="lv-cap">Each one runs on its own schedule.<b class="ln">You’re expected to keep time with all 96.</b></p>';
      el.setAttribute('role', 'img'); el.setAttribute('aria-label', 'A row of program logos swing up and down, each at its own pace, drifting out of line while a pink ring marked You hops from one to the next');
    },
    play: function (el) {
      if (el._run) return; el._run = 1;
      var cv = el.querySelector('canvas'), N = wide() ? 28 : 22, R = wide() ? 8 : 6.5, SP = sprites(logos(), R), t0 = performance.now(), nb = el.querySelectorAll('.pd-n b'), you = 0, hop = t0;
      nb[1].textContent = N;
      el.querySelector('.pd').addEventListener('click', function () { t0 = performance.now(); hintOff(el); });
      var frame = function (now) {
        var k = canvasFit(cv), x = k.x, w = k.w, h = k.h, cy = h * .53, A = h * .34, gap = w / (N + 1), t = (now - t0) / 1000, ys = [], i, lined = 0;
        x.clearRect(0, 0, w, h);
        for (i = 0; i < N; i++) ys.push(cy - A * Math.cos(6.2832 * (14 + i) / 24 * t));
        x.strokeStyle = 'rgba(27,34,64,.07)'; x.lineWidth = 1;
        for (i = 0; i < N; i++) { x.beginPath(); x.moveTo(gap * (i + 1), cy - A); x.lineTo(gap * (i + 1), cy + A); x.stroke(); }
        x.beginPath(); x.moveTo(gap, ys[0]);
        for (i = 1; i < N - 1; i++) x.quadraticCurveTo(gap * (i + 1), ys[i], gap * (i + 1.5), (ys[i] + ys[i + 1]) / 2);
        x.lineTo(gap * N, ys[N - 1]); x.strokeStyle = 'rgba(250,24,150,.4)'; x.lineWidth = 1.6; x.stroke();
        for (i = 0; i < N; i++) {
          var s = SP[(i * 7 + 2) % SP.length]; if (s) x.drawImage(s.c, gap * (i + 1) - s.h, ys[i] - s.h, s.d, s.d);
          if (Math.abs(ys[i] - ys[0]) < A * .16) lined++;
        }
        if (!REDUCE && now - hop > 190) { hop = now; you = (you + 1) % N; }
        var yx = gap * (you + 1), yy = ys[you];
        x.beginPath(); x.arc(yx, yy, R + 5, 0, 6.2832); x.strokeStyle = PINK; x.lineWidth = 2.4; x.stroke();
        x.fillStyle = PINK; mono(x, wide() ? 10 : 9); x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillText('YOU', yx, yy - R - 9);
        nb[0].textContent = lined;
      };
      if (REDUCE) { t0 = performance.now() - 7400; [0, 700, 1800].forEach(function (ms) { setTimeout(function () { frame(t0 + 7400); }, ms); }); return; }
      loop(el, 30, frame);
    }
  };

  /* 25 ---------------- Skyline: 96 towers rise around 1 business ---------------- */
  SC.sky = {
    build: function (el) {
      el.classList.add('vz', 'lab-vis', 'lv-big', 'lv-bleed', 'lv-sky');
      el.innerHTML = '<div class="l3-st sk"><canvas aria-hidden="true"></canvas></div>'
        + '<p class="lv-cap">Each one has a tower of people on the rules.<b class="ln">Then there’s your business.</b></p>';
      el.setAttribute('role', 'img'); el.setAttribute('aria-label', '96 towers, one for each bank, airline and hotel, rise behind a small storefront marked You');
    },
    lay: function (w, h, SP) {
      var r = rng(11), gy = h - 14, T = [];
      var add = function (layer, cnt, x0, x1, wmin, wmax, hmin, hmax) {
        for (var i = 0; i < cnt; i++) {
          var tw = wmin + r() * (wmax - wmin), x = x0 + (x1 - x0) * (i + r() * .7) / cnt - tw / 2;
          T.push({ l: layer, x: x, w: tw, h: (hmin + r() * (hmax - hmin)) * (gy - 26), d: layer * 380 + r() * 1100 });
        }
      };
      add(0, 40, w * .06, w * 1.02, 8, 15, .52, 1);
      add(1, 32, w * .16, w * 1.02, 9, 17, .38, .8);
      add(2, 24, w * .3, w * 1.01, 12, 21, .26, .62);
      T.forEach(function (t) {
        if (t.l !== 2) return; t.win = [];
        for (var yy = 7; yy < t.h - 6; yy += 6) for (var xx = 3; xx < t.w - 4; xx += 5) t.win.push({ x: xx, y: yy, on: r() < .4, p: r() < .05 });
      });
      var fr = T.filter(function (t) { return t.l === 2; });
      for (var i = 0; i < 6 && SP.length; i++) fr[(i * 4 + 1) % fr.length].logo = SP[(i * 9) % SP.length];
      return { T: T, gy: gy, w: w, h: h };
    },
    shop: function (x, gy, s, t) {
      var sx = 14, sw = 64 * s, sh = 42 * s, top = gy - sh, i;
      x.fillStyle = '#fff'; x.fillRect(sx, top, sw, sh);
      x.strokeStyle = INK; x.lineWidth = 1.4; x.strokeRect(sx + .7, top + .7, sw - 1.4, sh - 1.3);
      x.fillStyle = '#EAF3FD'; x.fillRect(sx + sw * .1, gy - sh * .5, sw * .4, sh * .32); x.lineWidth = 1; x.strokeRect(sx + sw * .1 + .5, gy - sh * .5 + .5, sw * .4 - 1, sh * .32 - 1);
      x.fillStyle = INK; x.fillRect(sx + sw * .62, gy - sh * .56, sw * .22, sh * .56);
      var aw = top + 5 * s, ah = 9 * s, n = 6, stw = (sw + 8) / n;
      for (i = 0; i < n; i++) { x.fillStyle = i % 2 ? '#fff' : PINK; x.fillRect(sx - 4 + i * stw, aw, stw, ah); }
      for (i = 0; i < n; i++) { x.beginPath(); x.arc(sx - 4 + i * stw + stw / 2, aw + ah, stw / 2, 0, Math.PI); x.fillStyle = i % 2 ? '#fff' : PINK; x.fill(); }
      x.strokeStyle = 'rgba(27,34,64,.35)'; x.lineWidth = 1; x.strokeRect(sx - 3.5, aw + .5, sw + 7, ah);
      var by = top - 16 - Math.sin(t / 380) * 2.5;
      x.fillStyle = PINK; x.beginPath(); x.moveTo(sx + sw / 2 - 18, by - 8); x.arcTo(sx + sw / 2 + 18, by - 8, sx + sw / 2 + 18, by + 8, 8); x.arcTo(sx + sw / 2 + 18, by + 8, sx + sw / 2 - 18, by + 8, 8); x.arcTo(sx + sw / 2 - 18, by + 8, sx + sw / 2 - 18, by - 8, 8); x.arcTo(sx + sw / 2 - 18, by - 8, sx + sw / 2 + 18, by - 8, 8); x.closePath(); x.fill();
      x.beginPath(); x.moveTo(sx + sw / 2 - 4, by + 7.5); x.lineTo(sx + sw / 2, by + 12); x.lineTo(sx + sw / 2 + 4, by + 7.5); x.fill();
      x.fillStyle = '#fff'; mono(x, 9); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('YOU', sx + sw / 2, by + .5);
    },
    play: function (el) {
      var self = this; if (el._run) return; el._run = 1;
      var cv = el.querySelector('canvas'), SP = sprites(logos(), wide() ? 8.5 : 6.5), L = null, t0 = performance.now(), cyc = 12500, COL = ['#EFE8F1', '#D9D1E2', INK];
      var frame = function (now) {
        var k = canvasFit(cv), x = k.x, w = k.w, h = k.h;
        if (!L || L.w !== w || L.h !== h) L = self.lay(w, h, SP);
        var t = REDUCE ? 9000 : (now - t0) % cyc, sink = t > cyc - 700 ? eio((t - (cyc - 700)) / 700) : 0;
        x.clearRect(0, 0, w, h);
        x.fillStyle = '#E9E1D6'; x.fillRect(0, L.gy, w, 2);
        L.T.forEach(function (tw) {
          var g = clamp((t - tw.d) / 700, 0, 1), hh = tw.h * (g <= 0 ? 0 : back(g)) * (1 - sink);
          if (hh < 1) return;
          x.fillStyle = COL[tw.l]; x.fillRect(tw.x, L.gy - hh, tw.w, hh);
          if (tw.l === 2 && g >= 1 && !sink) {
            tw.win.forEach(function (wi) { if (wi.on) { x.fillStyle = wi.p ? PINK : '#FFF3D6'; x.fillRect(tw.x + wi.x, L.gy - hh + wi.y, 2, 3); } });
            if (tw.logo) { var mx = tw.x + tw.w / 2; x.strokeStyle = INK; x.lineWidth = 1; x.beginPath(); x.moveTo(mx, L.gy - hh); x.lineTo(mx, L.gy - hh - 5); x.stroke(); x.drawImage(tw.logo.c, mx - tw.logo.h, L.gy - hh - 4 - tw.logo.d, tw.logo.d, tw.logo.d); }
          }
        });
        if (!REDUCE) for (var q = 0; q < 3; q++) { var ft = L.T[(Math.random() * L.T.length) | 0]; if (ft.win && ft.win.length) { var wi = ft.win[(Math.random() * ft.win.length) | 0]; wi.on = !wi.on; wi.p = Math.random() < .1; } }
        /* the bracket over the towers */
        var a = Math.max(0, Math.min(1, (t - 1600) / 500)) * (1 - sink), x0 = w * .3, x1 = w - 10, y0 = 10;
        if (a > 0) {
          x.globalAlpha = a; x.strokeStyle = '#A4A0B2'; x.lineWidth = 1; x.beginPath(); x.moveTo(x0, y0 + 5); x.lineTo(x0, y0); x.lineTo(x1, y0); x.lineTo(x1, y0 + 5); x.stroke();
          var lab = '96 banks, airlines and hotels'; mono(x, wide() ? 11 : 10, 600); var tw2 = x.measureText(lab).width + 12;
          x.fillStyle = '#FBF5EE'; x.fillRect((x0 + x1) / 2 - tw2 / 2, y0 - 7, tw2, 14);
          x.fillStyle = '#686D84'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(lab, (x0 + x1) / 2, y0 + .5); x.globalAlpha = 1;
        }
        self.shop(x, L.gy, wide() ? 1.3 : 1, now);
      };
      if (REDUCE) { [0, 700, 1800].forEach(function (ms) { setTimeout(function () { frame(performance.now()); }, ms); }); return; }
      loop(el, 30, frame);
    }
  };

  /* 26 ---------------- Live edits: a team in the doc for every program ---------------- */
  SC.live = {
    V: [['1:1', '4:3', '5:4'], ['25,000', '30,000', '35,000'], ['12 months', '6 months', '9 months'], ['01/01', '07/01', '10/01']],
    build: function (el) {
      el.classList.add('vz', 'lab-vis', 'lv-big', 'lv-live');
      var L = logos(), av = [3, 12, 21, 30, 40].map(function (i) { return '<img src="' + L[i % L.length] + '" alt="">'; }).join('');
      var arrow = '<svg viewBox="0 0 12 17" aria-hidden="true"><path d="M1 1v13.2l3.5-3.3 2.5 5.2 2.3-1.1-2.5-5.1H11z"/></svg>';
      el.innerHTML = '<div class="ld"><div class="ld-hd"><b class="ld-t">Program terms</b><span class="ld-av">' + av + '<em>+91</em></span><span class="ld-n"><i></i>96 editing</span></div><div class="ld-bd">'
        + '<p>Points move to hotel partners at <span class="ld-v">1:1</span>.</p><p>Award flights start at <span class="ld-v">25,000</span> miles.</p>'
        + '<p>Free nights expire in <span class="ld-v">12 months</span>.</p><p>The travel credit resets every <span class="ld-v">01/01</span>.</p></div>'
        + '<span class="ld-c ld-bank">' + arrow + '<b>Bank team</b></span><span class="ld-c ld-air">' + arrow + '<b>Airline team</b></span><span class="ld-c ld-hotel">' + arrow + '<b>Hotel team</b></span>'
        + '<span class="ld-c ld-you">' + arrow + '<b>You</b><em>Changed just now</em></span></div>'
        + '<p class="lv-cap">Every bank, airline and hotel has a team in the doc.<b class="ln">You’re the only one reading.</b></p><p class="lv-ill">Illustrative doc</p>';
      el.setAttribute('role', 'img'); el.setAttribute('aria-label', 'A shared document of program terms with cursors from a bank team, an airline team and a hotel team rewriting the numbers while one pink cursor marked You reads');
    },
    play: function (el) {
      var self = this; if (el._run) return; el._run = 1;
      var doc = el.querySelector('.ld'), vals = el.querySelectorAll('.ld-v'), ps = el.querySelectorAll('.ld-bd p'), idx = [0, 0, 0, 0], busy = [0, 0, 0, 0], changed = [0, 0, 0, 0];
      var cur = function (c) { return el.querySelector('.ld-' + c); };
      var rel = function (n) { var a = n.getBoundingClientRect(), b = doc.getBoundingClientRect(); return { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height, W: b.width, H: b.height }; };
      var put = function (c, x, y) { c.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)'; };
      var teams = [{ n: 'bank', c: cur('bank'), L: [0, 3] }, { n: 'air', c: cur('air'), L: [1] }, { n: 'hotel', c: cur('hotel'), L: [2] }], me = cur('you');
      var d0 = rel(doc), park = function (tm, q) { var dd = rel(doc); tm.c.classList.add('idle'); put(tm.c, dd.W - 22 - (q % 2) * 10, dd.H * (.34 + q * .2)); };
      teams.forEach(park); put(me, 10, 40);
      if (REDUCE) { var v0 = rel(vals[0]); put(me, v0.x + v0.w + 2, v0.y + v0.h * .55); return; }
      var edit = function (tm) {
        var li = tm.L[(Math.random() * tm.L.length) | 0]; if (busy[li]) return;
        busy[li] = 1; tm.busy = 1; tm.c.classList.remove('idle');
        var sp = vals[li], r = rel(sp); put(tm.c, r.x + r.w - 3, r.y + r.h * .55);
        after(el, 800, function () {
          sp.classList.add('sel', 'sel-' + tm.n);
          after(el, 500, function () {
            var next = self.V[li][(idx[li] + 1) % self.V[li].length];
            (function del() {
              if (sp.textContent.length) { sp.textContent = sp.textContent.slice(0, -1); setTimeout(del, 50); return; }
              sp.classList.remove('sel', 'sel-' + tm.n);
              var q = 0;
              (function typ() {
                if (q < next.length) { sp.textContent += next.charAt(q++); var r2 = rel(sp); put(tm.c, r2.x + r2.w - 1, r2.y + r2.h * .55); setTimeout(typ, 85); return; }
                idx[li] = (idx[li] + 1) % self.V[li].length; changed[li] = performance.now(); busy[li] = 0;
                sp.classList.add('fresh'); setTimeout(function () { sp.classList.remove('fresh'); }, 1500);
                after(el, 500, function () { park(tm, teams.indexOf(tm)); tm.busy = 0; });
              })();
            })();
          });
        });
      };
      (function sched() { after(el, 1000, function () { var idle = teams.filter(function (t) { return !t.busy; }); if (idle.length) edit(idle[(Math.random() * idle.length) | 0]); sched(); }); })();
      var line = 0;
      (function read() {
        var p = ps[line], r = rel(p), v = rel(vals[line]);
        me.classList.remove('note'); put(me, r.x + 2, r.y + r.h * .55);
        after(el, 900, function () {
          put(me, v.x + v.w + 2, v.y + v.h * .55);
          after(el, 900, function () {
            if (performance.now() - changed[line] < 3200) me.classList.add('note');
            after(el, 1100, function () { line = (line + 1) % ps.length; read(); });
          });
        });
      })();
    }
  };

  /* 27 ---------------- Juggling: a business, then 96 programs ---------------- */
  SC.juggle = {
    BUS: ['Payroll', 'Clients', 'Invoices'],
    build: function (el) {
      el.classList.add('vz', 'lab-vis', 'lv-big', 'lv-bleed', 'lv-jug');
      el.innerHTML = '<div class="l3-st jg"><canvas aria-hidden="true"></canvas><span class="jg-n">In the air: <b>3</b></span></div>'
        + '<p class="lv-cap">You already juggle a business.<b class="ln">Then come 96 programs.</b></p>';
      el.setAttribute('role', 'img'); el.setAttribute('aria-label', 'Three balls marked payroll, clients and invoices are juggled, then 96 program logos are thrown in one after another');
    },
    play: function (el) {
      var self = this; if (el._run) return; el._run = 1;
      var cv = el.querySelector('canvas'), num = el.querySelector('.jg-n b'), R = wide() ? 8 : 6.5, SP = sprites(logos(), R), P = 2300, t0 = 0, balls, nextAt, gap;
      var reset = function (now) { t0 = now; balls = self.BUS.map(function (n, i) { return { ph: i / 3, hk: .9 + i * .05, lab: n, born: 0 }; }); nextAt = now + 2000; gap = 260; num.textContent = 3; };
      var pos = function (b, t, g) {
        var u = (t / P + b.ph) % 1, H = g.H * b.hk, s;
        if (u < .8) { s = u / .8; return [lerp(g.Rout, g.Lout, s), g.base - H * 4 * s * (1 - s)]; }
        s = (u - .8) / .2; return [lerp(g.Lout, g.Rout, s), g.base - 12 * 4 * s * (1 - s)];
      };
      var frame = function (now) {
        if (!t0) reset(now);
        var k = canvasFit(cv), x = k.x, w = k.w, h = k.h, cx = w / 2, sc = wide() ? 1.6 : 1, t = now - t0;
        var g = { base: h - 30, H: h - 62, Lout: cx - 92 * sc, Rout: cx + 92 * sc };
        if (!REDUCE && balls.length < 99 && now >= nextAt) {
          balls.push({ ph: (balls.length * .618034) % 1, hk: .82 + Math.random() * .22, s: SP[(balls.length * 7) % SP.length], born: now, sx: w + 14, sy: h * .12 });
          nextAt = now + gap; gap = Math.max(24, gap * .9); num.textContent = balls.length;
        }
        var out = t > 11000 ? eio(clamp((t - 11000) / 800, 0, 1)) : 0;
        if (out >= 1) { reset(now); return; }
        x.clearRect(0, 0, w, h);
        var hand = function (hx, dy) { x.beginPath(); x.moveTo(hx - 11, g.base + 9 + dy); x.lineTo(hx + 11, g.base + 9 + dy); x.strokeStyle = PINK; x.lineWidth = 6; x.lineCap = 'round'; x.stroke(); };
        var bob = Math.sin(t / 260) * 2.5;
        hand(g.Lout, bob); hand(g.Rout, -bob);
        x.fillStyle = PINK; mono(x, wide() ? 10.5 : 9.5); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('YOU', cx, g.base + 22);
        var la = REDUCE ? 0 : 1 - clamp((t - 2100) / 600, 0, 1);
        for (var i = 0; i < balls.length; i++) {
          var b = balls[i], p = REDUCE ? pos(b, 600, g) : pos(b, t, g);
          if (b.born) { var e = eout(clamp((now - b.born) / 650, 0, 1)); p = [lerp(b.sx, p[0], e), lerp(b.sy, p[1], e)]; }
          if (out) { p[1] -= out * (h + 40) * (.6 + b.ph * .6); p[0] += out * (b.ph - .5) * 80; }
          if (b.s) x.drawImage(b.s.c, p[0] - b.s.h, p[1] - b.s.h, b.s.d, b.s.d);
          else {
            x.beginPath(); x.arc(p[0], p[1], R + 2, 0, 6.2832); x.fillStyle = INK; x.fill();
            if (la > 0) { x.globalAlpha = la; x.fillStyle = INK; mono(x, wide() ? 11 : 10, 600); x.fillText(b.lab, p[0], p[1] - R - 10); x.globalAlpha = 1; }
          }
        }
      };
      if (REDUCE) { reset(performance.now()); for (var q = 0; q < 96; q++) balls.push({ ph: (balls.length * .618034) % 1, hk: .82 + Math.random() * .22, s: SP[(balls.length * 7) % SP.length], born: 0 }); num.textContent = balls.length; [0, 700, 1800].forEach(function (ms) { setTimeout(function () { frame(t0 + 4000); }, ms); }); return; }
      loop(el, 30, frame);
    }
  };

  /* 28 ---------------- 98%: never quite all the way ---------------- */
  SC.almost = {
    DROPS: [[71, 'An airline changed its award chart', 'Rereading 6 programs'], [64, 'A bank changed a transfer ratio', 'Rereading 9 programs'], [76, 'A hotel changed its free night rules', 'Rereading 4 programs']],
    READ: ['Reading hotel terms, page 41', 'Reading an airline award chart', 'Reading transfer partners', 'Reading card benefit guides', 'Reading bonus fine print'],
    build: function (el) {
      el.classList.add('vz', 'lab-vis', 'lv-big', 'lv-al');
      var strip = function () { var s = ''; for (var i = 0; i < 10; i++) s += '<i>' + i + '</i>'; return '<span class="al-d"><span>' + s + '</span></span>'; };
      el.innerHTML = '<div class="al"><span class="al-k">Learning every bank, airline and hotel loyalty program</span>'
        + '<div class="al-row"><div class="al-num">' + strip() + strip() + '<em>%</em></div><span class="al-st">Reading the terms</span></div>'
        + '<div class="al-bar"><i></i></div><div class="al-toast"><b>Update</b><span></span></div></div>'
        + '<p class="lv-cap">Somewhere near 100%,<b class="ln">the terms change again.</b></p><p class="lv-ill">Illustrative</p>';
      el.setAttribute('role', 'img'); el.setAttribute('aria-label', 'A progress bar learning every bank, airline and hotel loyalty program climbs to 98 percent, then falls back each time a program changes its terms');
    },
    play: function (el) {
      var self = this; if (el._run) return; el._run = 1;
      var al = el.querySelector('.al'), ds = el.querySelectorAll('.al-d>span'), bar = el.querySelector('.al-bar i'), stt = el.querySelector('.al-st'), toast = el.querySelector('.al-toast'), tx = toast.querySelector('span');
      var v = 34, di = 0, ri = 0;
      var set = function (n, slow) {
        al.style.setProperty('--ad', slow ? '.75s' : '.14s');
        ds[0].style.transform = 'translateY(' + (-Math.floor(n / 10) * 10) + '%)'; ds[1].style.transform = 'translateY(' + (-(n % 10) * 10) + '%)';
        bar.style.transform = 'scaleX(' + (n / 100).toFixed(3) + ')';
      };
      set(v);
      if (REDUCE) { v = 98; set(v); return; }
      var climb = function () {
        after(el, v < 88 ? 48 : v < 96 ? 150 : 460, function () {
          v++; set(v); al.classList.remove('snap');
          if (v % 9 === 0) stt.textContent = self.READ[ri++ % self.READ.length];
          if (v >= 98) { after(el, 650, drop); return; }
          climb();
        });
      };
      var drop = function () {
        var d = self.DROPS[di++ % self.DROPS.length];
        tx.textContent = d[1]; toast.classList.add('on'); al.classList.add('snap');
        v = d[0]; set(v, true); stt.textContent = d[2];
        after(el, 1700, function () { toast.classList.remove('on'); climb(); });
      };
      after(el, 400, climb);
    }
  };

  /* 29 ---------------- Forecast: every program makes its own weather ---------------- */
  SC.fcst = {
    build: function (el) {
      el.classList.add('vz', 'lab-vis', 'lv-big', 'lv-bleed', 'lv-fc');
      el.innerHTML = '<div class="l3-st fc"><canvas aria-hidden="true"></canvas><div class="fc-card"><span>Rewards forecast</span><b>Scattered rule changes</b><em>Then more of the same</em></div><span class="fc-chip">Rules changed</span></div>'
        + '<p class="lv-cap">Every bank, airline and hotel makes its own weather.<b class="ln">You get all of it.</b></p><p class="lv-ill">Illustrative forecast</p>';
      el.setAttribute('role', 'img'); el.setAttribute('aria-label', 'A weather map where fronts named for rule changes keep sweeping across a pink pin marked You');
    },
    play: function (el) {
      if (el._run) return; el._run = 1;
      var cv = el.querySelector('canvas'), chip = el.querySelector('.fc-chip'), t0 = performance.now(), side = [0, 0], bump = 0;
      var F = [{ col: BLUE, kind: 'cold', off: .34, ph: 0, lab: 'Ratio change front' }, { col: PINK, kind: 'warm', off: .86, ph: 2.1, lab: 'Award price front' }];
      var iso = function (x, cx, cy, n, t, col, step) {
        x.strokeStyle = col; x.lineWidth = 1;
        for (var i = 1; i <= n; i++) {
          x.beginPath();
          for (var a = 0; a <= 64; a++) { var th = a / 64 * 6.2832, rr = i * step + 3 * Math.sin(th * 3 + t * .6 + i), px = cx + Math.cos(th) * rr * 1.5, py = cy + Math.sin(th) * rr; if (a) x.lineTo(px, py); else x.moveTo(px, py); }
          x.closePath(); x.stroke();
        }
      };
      var frontX = function (f, y, t, w) { var span = w + 160, base = ((t * 34 + f.off * span) % span) - 80; return base + 14 * Math.sin(y / 24 + t * .7 + f.ph); };
      var frame = function (now) {
        var k = canvasFit(cv), x = k.x, w = k.w, h = k.h, t = REDUCE ? 3.2 : (now - t0) / 1000, i;
        x.clearRect(0, 0, w, h);
        x.strokeStyle = 'rgba(27,34,64,.05)'; x.lineWidth = 1;
        for (i = -1; i < w / 34 + 1; i++) { x.beginPath(); x.moveTo(i * 34 + 10, 0); x.lineTo(i * 34 - 10, h); x.stroke(); }
        for (i = 1; i < h / 30; i++) { x.beginPath(); x.moveTo(0, i * 30); x.quadraticCurveTo(w / 2, i * 30 - 7, w, i * 30); x.stroke(); }
        /* an illustrative coast */
        x.beginPath();
        for (i = 0; i <= 80; i++) { var a = i / 80 * 6.2832, rr = h * .62 + h * .08 * Math.sin(a * 3 + 1) + h * .05 * Math.sin(a * 7 + 2), px = w * .56 + Math.cos(a) * rr * 1.7, py = h * .66 + Math.sin(a) * rr * .8; if (i) x.lineTo(px, py); else x.moveTo(px, py); }
        x.closePath(); x.fillStyle = '#F3ECE2'; x.fill(); x.strokeStyle = '#E4D9CB'; x.stroke();
        iso(x, w * .3 + Math.sin(t * .2) * 12, h * .56, 4, t, '#E4DAEC', Math.min(14, h * .09));
        iso(x, w * .8, h * .32, 3, t, '#E7DED2', Math.min(12, h * .08));
        x.textAlign = 'center'; x.textBaseline = 'middle'; mono(x, wide() ? 17 : 14, 800);
        x.fillStyle = PINK; x.fillText('L', w * .3 + Math.sin(t * .2) * 12, h * .56); x.fillStyle = INK; x.fillText('H', w * .8, h * .32);
        var py = h * .5, px = w * .6;
        F.forEach(function (f, fi) {
          var pts = [];
          for (var y = -8; y <= h + 8; y += 3) pts.push([frontX(f, y, t, w), y]);
          x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); for (var q = 1; q < pts.length; q++) x.lineTo(pts[q][0], pts[q][1]);
          x.strokeStyle = f.col; x.lineWidth = 2.4; x.stroke(); x.fillStyle = f.col;
          for (q = 3; q < pts.length - 2; q += 7) {
            var p = pts[q], n2 = pts[q + 1], dx = n2[0] - p[0], dy = n2[1] - p[1], L = Math.sqrt(dx * dx + dy * dy) || 1, tx = dx / L, ty = dy / L, nx = ty, ny = -tx;
            if (f.kind === 'cold') { x.beginPath(); x.moveTo(p[0] - tx * 5, p[1] - ty * 5); x.lineTo(p[0] - nx * 7, p[1] - ny * 7); x.lineTo(p[0] + tx * 5, p[1] + ty * 5); x.closePath(); x.fill(); }
            else { var ang = Math.atan2(ty, tx); x.beginPath(); x.arc(p[0], p[1], 5, ang, ang + Math.PI); x.closePath(); x.fill(); }
          }
          var top = pts[Math.min(pts.length - 1, 9)];
          mono(x, wide() ? 11 : 10, 700); x.textAlign = 'left'; x.fillStyle = f.col; x.fillText(f.lab, top[0] + 10, Math.max(12, top[1] - 4));
          var fx = frontX(f, py, t, w), sd = fx > px ? 1 : -1;
          if (side[fi] === -1 && sd === 1 && !REDUCE) { bump = now; chip.classList.remove('on'); void chip.offsetWidth; chip.classList.add('on'); }
          side[fi] = sd;
        });
        var jump = bump && now - bump < 500 ? Math.sin((now - bump) / 500 * Math.PI) * 6 : 0;
        x.fillStyle = 'rgba(27,34,64,.18)'; x.beginPath(); x.ellipse(px, py + 2, 6, 2, 0, 0, 6.2832); x.fill();
        x.fillStyle = PINK; x.beginPath(); x.arc(px, py - 15 - jump, 8, Math.PI * .78, Math.PI * 2.22); x.lineTo(px, py - jump); x.closePath(); x.fill();
        x.fillStyle = '#fff'; x.beginPath(); x.arc(px, py - 15 - jump, 3, 0, 6.2832); x.fill();
        x.fillStyle = PINK; mono(x, wide() ? 10.5 : 9.5); x.textAlign = 'center'; x.fillText('YOU', px, py + 12);
        chip.style.left = px + 'px'; chip.style.top = (py - 30) + 'px';
      };
      if (REDUCE) { frame(performance.now()); return; }
      loop(el, 30, frame);
    }
  };

  /* 30 ---------------- The puzzle: it all fits, then a piece changes shape ---------------- */
  SC.jig = {
    build: function (el) {
      el.classList.add('vz', 'lab-vis', 'lv-big', 'lv-bleed', 'lv-jig');
      el.innerHTML = '<div class="l3-st jz"><svg aria-hidden="true"></svg><span class="jz-tag">Rule changed: from 1:1 to 4:3</span><span class="jz-ok">All pieces fit</span></div>'
        + '<p class="lv-cap">You finally make every piece fit.<b class="ln">Then a bank, airline or hotel changes a shape.</b></p><p class="lv-ill">Illustrative</p>';
      el.setAttribute('role', 'img'); el.setAttribute('aria-label', 'Puzzle pieces with program logos snap together around a pink piece marked You, then one piece changes shape and no longer fits');
    },
    edge: function (A, B, sg) {
      if (!sg) return ' L' + B[0].toFixed(1) + ' ' + B[1].toFixed(1);
      var dx = B[0] - A[0], dy = B[1] - A[1], L = Math.sqrt(dx * dx + dy * dy), nx = dy / L, ny = -dx / L;
      var P = function (u, v) { return (A[0] + dx * u + nx * v * L * sg).toFixed(1) + ' ' + (A[1] + dy * u + ny * v * L * sg).toFixed(1); };
      return ' L' + P(.36, 0) + ' C' + P(.40, 0) + ' ' + P(.43, .04) + ' ' + P(.40, .10) + ' C' + P(.36, .20) + ' ' + P(.44, .27) + ' ' + P(.50, .27)
        + ' C' + P(.56, .27) + ' ' + P(.64, .20) + ' ' + P(.60, .10) + ' C' + P(.57, .04) + ' ' + P(.60, 0) + ' ' + P(.64, 0) + ' L' + B[0].toFixed(1) + ' ' + B[1].toFixed(1);
    },
    path: function (J, r, c) {
      var s = J.s, x0 = J.ox + c * s, y0 = J.oy + r * s, o = J.ov[r + ',' + c] || {};
      var top = r > 0 ? -J.H[r - 1][c] : 0, right = c < J.C - 1 ? J.V[r][c] : 0, bottom = r < J.R - 1 ? J.H[r][c] : 0, left = c > 0 ? -J.V[r][c - 1] : 0;
      if (o.right != null) right = o.right;
      var a = [x0, y0], b = [x0 + s, y0], cc = [x0 + s, y0 + s], d = [x0, y0 + s];
      return 'M' + x0.toFixed(1) + ' ' + y0.toFixed(1) + this.edge(a, b, top) + this.edge(b, cc, right) + this.edge(cc, d, bottom) + this.edge(d, a, left) + 'Z';
    },
    setup: function (el) {
      var st = el.querySelector('.jz'), svg = st.querySelector('svg'), w = st.clientWidth || 393, h = st.clientHeight || 158, L = logos();
      var J = { R: 2, C: 4, ov: {}, st: st }, s = Math.min((w - 48) / 4, (h - 30) / 2);
      J.s = s; J.ox = (w - s * 4) / 2; J.oy = (h - s * 2) / 2 + 6;
      J.H = [[1, -1, 1, -1]]; J.V = [[-1, 1, -1], [1, -1, 1]];
      svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h); svg.innerHTML = '';
      svg.appendChild(svgEl('rect', { x: J.ox - 6, y: J.oy - 6, width: s * 4 + 12, height: s * 2 + 12, rx: 10, class: 'jz-bd' }));
      J.P = [];
      for (var r = 0; r < 2; r++) for (var c = 0; c < 4; c++) {
        var you = r === 1 && c === 3, g = svgEl('g', { class: 'jz-p' + (you ? ' jz-you' : '') }), p = svgEl('path', { d: this.path(J, r, c) });
        g.appendChild(p);
        if (you) { var t = svgEl('text', { x: J.ox + (c + .5) * s, y: J.oy + (r + .5) * s + 4 }); t.textContent = 'YOU'; g.appendChild(t); }
        else {
          var im = svgEl('image', { x: J.ox + (c + .5) * s - s * .22, y: J.oy + (r + .5) * s - s * .22, width: s * .44, height: s * .44 }), src = L[(r * 4 + c) * 6 % L.length];
          im.setAttribute('href', src); im.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', src); g.appendChild(im);
        }
        svg.appendChild(g); J.P.push({ r: r, c: c, g: g, p: p });
      }
      return J;
    },
    play: function (el) {
      var self = this; if (el._run) return; el._run = 1;
      var J = this.setup(el), st = J.st, P = J.P, nb = P[6], me = P[7];
      var scatter = function (now) {
        P.forEach(function (q, i) {
          var a = (i * 2.4) % 6.2832, d = 60 + (i * 23) % 50;
          q.g.style.transition = now ? 'none' : ''; q.g.style.opacity = 0;
          q.g.style.transform = 'translate(' + (Math.cos(a) * d).toFixed(0) + 'px,' + (Math.sin(a) * d * .5).toFixed(0) + 'px) rotate(' + (((i * 47) % 70) - 35) + 'deg)';
        });
      };
      var redraw = function () { nb.p.setAttribute('d', self.path(J, 1, 2)); me.p.setAttribute('d', self.path(J, 1, 3)); };
      if (REDUCE) { J.ov['1,2'] = { right: -1 }; redraw(); nb.g.style.transform = 'translate(0,-10px) rotate(-6deg)'; st.classList.add('chg'); return; }
      var cycle = function () {
        st.classList.remove('ok', 'chg', 'fade'); delete J.ov['1,2']; redraw(); nb.g.classList.remove('lift'); me.g.classList.remove('shake');
        scatter(true); void st.offsetWidth;
        P.forEach(function (q, i) { after(el, 120 + i * 150, function () { q.g.style.transition = ''; q.g.style.opacity = 1; q.g.style.transform = 'none'; }); });
        after(el, 1600, function () { st.classList.add('ok'); });
        after(el, 3000, function () {
          var t0 = performance.now();
          (function morph(now) {
            var u = clamp((now - t0) / 600, 0, 1); J.ov['1,2'] = { right: lerp(1, -1, eio(u)) }; redraw();
            if (u < 1) { requestAnimationFrame(morph); return; }
            st.classList.remove('ok'); st.classList.add('chg'); nb.g.classList.add('lift'); me.g.classList.add('shake');
          })(t0);
        });
        after(el, 6600, function () { st.classList.add('fade'); });
        after(el, 7100, cycle);
      };
      cycle();
    }
  };
})();
