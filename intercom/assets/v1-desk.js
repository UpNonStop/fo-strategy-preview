/* The desk, wherever the owner reaches it: the First Officer app, email, iMessage and WhatsApp.
   One phone, the live site's own iPhone bezel (product.html), opens on the app and stays there, turning the app's screens
   on its own until the reader taps; a channel opens only when the reader taps it, and then it stays where they tapped.
   The App is the product page's own phone: its three screens (Found money, Ahead, Milestone) with their pills, count-ups
   and confetti, told with the reader's own numbers, as the landing page refresh told them. The threads ask and answer
   with the same numbers, and every figure is an estimate. No example owner appears: this page talks to the reader.
   First Officer shows once per screen: the lockup in the app, and in a thread the silver chevron in its own pink bubble
   (the white chevron tile Ohad supplied). The app and iMessage are coming soon; email and WhatsApp are open today.
   Nothing plays off screen or under reduced motion. */
(function () {
  'use strict';
  var V = window.V3; if (!V || !V.scene) return;
  var SC = V.scene, D = document, W = window;
  var RM = !!(W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function $$(s, r) { return [].slice.call((r || D).querySelectorAll(s)); }
  function esc(t) { return String(t).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }
  var SIG = '<svg viewBox="0 0 17 11"><rect x="0" y="7" width="3" height="4" rx="1"/><rect x="4.5" y="5" width="3" height="6" rx="1"/><rect x="9" y="2.5" width="3" height="8.5" rx="1"/><rect x="13.5" y="0" width="3" height="11" rx="1"/></svg>';
  var UP = '<svg viewBox="0 0 24 24"><path d="M12 19V5M6.5 10.5L12 5l5.5 5.5"/></svg>';
  var VID = '<svg viewBox="0 0 24 24"><rect x="2.5" y="6" width="13" height="12" rx="3"/><path d="M15.5 10.5l6-3.5v10l-6-3.5"/></svg>';
  var CALL = '<svg viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>';
  var BACK = '<svg viewBox="0 0 24 24"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>';
  var ARCH = '<svg viewBox="0 0 24 24"><rect x="3.5" y="4.5" width="17" height="4.5" rx="1"/><path d="M5 9v9.5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9M10 13h4"/></svg>';
  var TRASH = '<svg viewBox="0 0 24 24"><path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/></svg>';
  var MAIL = '<svg viewBox="0 0 24 24"><rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="M4.2 7l7.8 6 7.8-6"/></svg>';
  var MORE = '<svg viewBox="0 0 24 24"><path d="M12 5.5v.01M12 12v.01M12 18.5v.01" stroke-width="3"/></svg>';
  var RPL = '<svg viewBox="0 0 24 24"><path d="M10 8L5 12.5l5 4.5M5.5 12.5H14a5 5 0 0 1 5 5V19"/></svg>';
  var FWD = '<svg viewBox="0 0 24 24"><path d="M14 8l5 4.5-5 4.5M18.5 12.5H10a5 5 0 0 0-5 5V19"/></svg>';
  /* First Officer, once per screen: the supplied tile, padded with its own pink so it fills a round bubble */
  var AV = '<span class="dk-av" aria-hidden="true"><img src="img/fo-av.png" alt=""></span>';
  /* the channel tiles: our app's own icon, and the Gmail, Messages and WhatsApp logo files Ohad supplied on 12/07/2026 */
  var CH = [
    { k: 'ap', n: 'App', soon: 1, ic: '<img src="img/app-icon-192.png" alt="">', cap: 'The app is coming soon. Example screens, figures est.' },
    { k: 'gm', n: 'Email', ic: '<img src="img/ch/gmail.png" alt="">', cap: 'Email is open today. Example thread, figures est.' },
    { k: 'im', n: 'iMessage', soon: 1, ic: '<img src="img/ch/imessage.png" alt="">', cap: 'iMessage is coming soon. Example thread, figures est.' },
    { k: 'wa', n: 'WhatsApp', ic: '<img src="img/ch/whatsapp.png" alt="">', cap: 'WhatsApp is open today. Example thread, figures est.' }
  ];
  /* the app: the product page's own phone screens (Found money, Ahead, Milestone), told with the reader's numbers */
  var SCR = ['Found money', 'Ahead', 'Milestone'];
  var SHARE = '<svg viewBox="0 0 24 24"><path d="M12 15V4.5M8 8l4-4 4 4M5.5 12.5v6.5h13v-6.5"/></svg>';
  function money(n) { return '$' + Math.round(n).toLocaleString('en-US'); }
  function appScreens(a) {
    var sb = '<div class="q-sb"><span>9:41</span><i>' + SIG + '<u></u></i></div>';
    var hd = '<div class="q-hd"><div class="q-lk"><img src="img/rec/chev.png" alt=""><span><b>First Officer</b><small>by UpNonStop™</small></span></div><span class="q-ex">Estimate</span></div>';
    var nm = function (b, sm, v, ok) { return '<div class="q-nm"><div class="q-nmk">Next mission</div><div class="q-nmr"><div><b>' + esc(b) + '</b><small>' + esc(sm) + '</small></div><span class="q-nmv">' + v + '</span></div><div class="q-nmb"><span class="q-ok">' + ok + '</span><span class="q-sh">' + SHARE + 'Share</span></div></div>'; };
    var go = a.pct >= 100;
    return '<div class="cs" data-confetti="1">' + sb + hd + '<div class="q-bd">&#10003; It\'s confirmed</div><div class="q-lb">Found money</div>'
      + '<div class="q-bg" data-to="' + a.conf + '" data-pre="+$">+' + money(a.conf) + '</div><div class="q-sub">a year, once confirmed, <em>est.</em></div>'
      + '<p class="q-p">' + esc(a.m12) + ' run on better-earning cards. Your statements confirm it, so it counts as found money.</p>'
      + '<div class="q-mini"><div><small>Biggest bill</small><b>' + a.big + '</b></div><div><small>Points a month</small><b>' + a.ptsMs + '</b></div><div><small>All moves, est.</small><b>' + a.f12 + '</b></div></div>'
      + '<div class="q-by"><i>&#10003;</i>Checked by the desk against the statement</div>' + nm(a.m3, 'Waiting for your OK', a.m3v + ' <em>est.</em>', 'Approve')
      + '<div class="q-cta">See it on my ledger</div><div class="q-home"></div></div>'
      + '<div class="cs">' + sb + hd + '<div class="q-bd">Monthly scorecard</div><div class="q-lb">' + (a.up ? 'Ahead of flat cash back by' : 'Behind flat cash back by') + '</div>'
      + '<div class="q-bg" data-to="' + a.ahead + '" data-pre="$">' + money(a.ahead) + '</div><div class="q-sub">a month, after UpNonStop\'s $550 fee, <em>est.</em></div>'
      + '<div class="q-cmp"><div><div class="q-r"><span>Flat 2% cash back</span><b>' + a.flat + '</b></div><div class="q-t"><i style="--w:' + a.flatW + '%"></i></div></div>'
      + '<div><div class="q-r"><span>First Officer, after fee</span><b>' + a.desk + '</b></div><div class="q-t"><i class="q-g" style="--w:' + a.deskW + '%"></i></div></div></div>'
      + '<p class="q-p">' + (a.up ? 'Same ' + a.sp + ' of spend, with the same costs taken out of both columns.' : 'At ' + a.sp + ' a month a flat 2% card comes out ahead. The free Found Money Call says so.') + '</p>'
      + '<div class="q-by"><i>&#10003;</i>Checked by the desk</div>' + nm('Next month\'s scorecard', 'Same ' + a.sp + ' spend', (a.up ? '+' : '&#8722;') + money(a.ahead) + ' <em>est.</em>', 'Remind me')
      + '<div class="q-cta">See the full month</div><div class="q-home"></div></div>'
      + '<div class="cs" data-confetti="1">' + sb + hd + '<div class="q-bd q-pkb">Milestone &#183; Tokyo</div><div class="q-lb">Points toward Tokyo</div>'
      + '<div class="q-bg q-pk" data-to="' + a.ptsM + '">' + a.ptsMs + '</div><div class="q-sub">a month. The trip takes about 360,000, <em>est.</em></div>'
      + '<div class="q-goal"><div class="q-im" style="background-image:url(img/tokyo.jpg)"></div><div class="q-gb"><b>Tokyo, when you say</b><small>Business for 2, round trip, est.</small><div class="q-tr"><i style="--w:' + a.pct + '%"></i></div>'
      + '<div class="q-ax"><span>Start</span><span>' + (go ? 'Covered in a month' : a.pct + '% after a month') + '</span><span>Month ' + a.mon + '</span></div></div></div>'
      + '<p class="q-p">The desk vets the requirements. A person handles the booking once you say yes.</p>' + nm('Pick the Tokyo dates', 'Business for 2, when you say', go ? 'Ready' : (100 - a.pct) + '% to go', 'Pick dates')
      + '<div class="q-cta q-gd">See my strategy</div><div class="q-home"></div></div>';
  }
  /* the product page's own count-up and confetti */
  function countTo(el, to, ms, delay) {
    var pre = el.getAttribute('data-pre') || '', f = function (n) { return pre + Math.round(n).toLocaleString('en-US'); };
    if (RM) { el.textContent = f(to); el.classList.add('q-landed'); return; }
    el.classList.remove('q-landed'); el.textContent = f(0);
    setTimeout(function () { var t0 = performance.now(); (function s(t) { var p = Math.max(0, Math.min((t - t0) / ms, 1)); el.textContent = f(to * (1 - Math.pow(1 - p, 4))); if (p < 1) requestAnimationFrame(s); else el.classList.add('q-landed'); })(t0); }, delay || 0);
  }
  var PAL = [['#FA1896', 6], ['#E60F86', 4], ['#FBD3EA', 5], ['#FBF4E6', 3], ['#FFF8E1', 2]], BAG = [], CREAM = { '#FBF4E6': 1, '#FFF8E1': 1 };
  PAL.forEach(function (p) { for (var i = 0; i < p[1]; i++) BAG.push(p[0]); });
  function confetti(host) {
    if (RM || !host || !host.clientWidth) return;
    var o = { x: .5, y: .3, count: 70, spread: 70, speed: 10, rain: 28 }, c = D.createElement('canvas'); c.className = 'fx'; host.appendChild(c);
    var Wd = host.clientWidth, H = host.clientHeight, d = Math.min(W.devicePixelRatio || 1, 2); c.width = Wd * d; c.height = H * d;
    var g = c.getContext('2d'); g.scale(d, d); var ox = o.x * Wd, oy = o.y * H, P = [], sc = Wd / 300;
    function add(n, t0, pow) { for (var i = 0; i < n; i++) { var a = (-90 + (Math.random() * 2 - 1) * o.spread) * Math.PI / 180, s = o.speed * sc * pow * (.55 + Math.random() * .6), r = Math.random();
      P.push({ x: ox + (Math.random() - .5) * 30, y: oy, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t0: t0, life: 1500 + Math.random() * 700, rot: Math.random() * 6.28, vr: (Math.random() - .5) * .18, flip: Math.random() * 6.28, vf: .08 + Math.random() * .1, shape: r < .6 ? 'r' : r < .84 ? 'd' : 's', w: (7 + Math.random() * 4) * sc, h: (2.6 + Math.random() * 1.6) * sc, col: BAG[(Math.random() * BAG.length) | 0], gr: .2 * sc }); } }
    function rain(n, t0) { for (var i = 0; i < n; i++) P.push({ x: Math.random() * Wd, y: -12 - Math.random() * 60, vx: (Math.random() - .5), vy: (1.4 + Math.random() * 1.4) * sc, t0: t0 + Math.random() * 320, life: 1900 + Math.random() * 500, rot: Math.random() * 6.28, vr: (Math.random() - .5) * .08, flip: Math.random() * 6.28, vf: .05 + Math.random() * .07, shape: Math.random() < .7 ? 'r' : 's', w: (8 + Math.random() * 4) * sc, h: (3 + Math.random() * 1.4) * sc, col: BAG[(Math.random() * BAG.length) | 0], gr: .035 * sc }); }
    rain(o.rain, 120); add(o.count, 0, 1); add(Math.round(o.count * .4), 260, .8); var st = performance.now();
    (function tk(now) {
      var t = now - st, alive = 0; g.clearRect(0, 0, Wd, H);
      P.forEach(function (p) { var age = t - p.t0; if (age < 0) { alive++; return; } if (age > p.life) return; alive++;
        p.vx *= .982; p.vy = p.vy * .982 + p.gr; p.x += p.vx + Math.sin(age / 180 + p.flip) * .35; p.y += p.vy; p.rot += p.vr; p.flip += p.vf; var k = age / p.life;
        g.save(); g.globalAlpha = k < .65 ? 1 : 1 - (k - .65) / .35; g.translate(p.x, p.y); g.rotate(p.rot); g.fillStyle = p.col;
        if (p.shape === 'r') { g.scale(1, Math.cos(p.flip)); g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); }
        else if (p.shape === 'd') { g.beginPath(); g.arc(0, 0, p.h * .85, 0, 6.283); g.fill(); }
        else { var z = p.h * 1.5; g.beginPath(); g.moveTo(0, -z); g.quadraticCurveTo(0, 0, z, 0); g.quadraticCurveTo(0, 0, 0, z); g.quadraticCurveTo(0, 0, -z, 0); g.quadraticCurveTo(0, 0, 0, -z); g.fill(); }
        if (CREAM[p.col]) { g.strokeStyle = '#E3C877'; g.lineWidth = .8; g.stroke(); } g.restore(); });
      if (alive && t < 3400 && D.body.contains(c)) requestAnimationFrame(tk); else c.remove();
    })(st);
  }
  var KEEP = { gm: 2, im: 4, wa: 4 }, SHOT = 4200;
  function QA(v) {
    return {
      Q: ['Is the ' + v.l1 + ' bill on the right card?', 'What could my year look like?', 'Who handles the booking?'],
      A: ['It earns ' + v.g1t + ' today on ' + v.g1 + '. The ' + v.g1r + ' card earns more on it, about ' + v.g1v + ' a year, est. Want the math?',
        'About ' + v.foundYr + ' in travel spend a year, found for ' + v.tradeA + ' spending ' + v.sp + ' a month (est., on average). The Found Money Call runs it with your numbers.',
        'A person handles every award booking, and nothing moves until you say yes.']
    };
  }
  function tm(n) { return '9:3' + (7 + n) + ' AM'; }

  function app(v) {
    return '<div class="dk-app" id="dk-p-ap" role="tabpanel" aria-labelledby="dk-t-ap" aria-label="Screens from the First Officer app, coming soon, with estimated figures for the trade and spend picked. Tap to see the next screen.">'
      + '<div class="dk-cs" aria-hidden="true">' + appScreens(v.app) + '</div></div>';
  }
  function screen(c, q) {
    var k = c.k, hd, inp, dt = '';
    var sb = '<div class="cv-sb" aria-hidden="true"><span class="cv-clk">9:41</span><span></span><span class="sig">' + SIG + '<u></u></span></div>';
    if (k === 'gm') {
      hd = '<div class="gm-bar" aria-hidden="true"><span>' + BACK + '</span><span class="gm-ics">' + ARCH + TRASH + MAIL + MORE + '</span></div>'
        + '<div class="gm-sj" aria-hidden="true"><b>' + esc(q.Q[0]) + '</b><span>Inbox</span></div>';
      inp = '<div class="gm-act" aria-hidden="true"><span>' + RPL + 'Reply</span><span>' + FWD + 'Forward</span></div>';
    } else if (k === 'im') {
      hd = '<div class="cv-hd" aria-hidden="true"><span class="cv-bk">&#8249;</span>' + AV + '<span class="cv-nm"><b>First Officer</b></span></div>';
      inp = '<div class="cv-in" aria-hidden="true"><span>iMessage</span><i>' + UP + '</i></div>'; dt = '<span class="cv-dt">iMessage &#183; <b>Today</b> 9:37 AM</span>';
    } else {
      hd = '<div class="cv-hd" aria-hidden="true"><span class="cv-bk">&#8249;</span>' + AV + '<span class="cv-nm"><b>First Officer</b><small>online</small></span><span class="cv-ic">' + VID + CALL + '</span></div>';
      inp = '<div class="cv-in" aria-hidden="true"><span>Message</span><i>' + UP + '</i></div>'; dt = '<span class="cv-dt">Today</span>';
    }
    var qs = '<div class="cv-qs" role="group" aria-label="Try a question">' + q.Q.map(function (t, i) { return '<button type="button" class="cv-q" data-i="' + i + '">' + esc(t) + '</button>'; }).join('') + '</div>';
    return '<div class="cv c-' + k + '" data-ch="' + k + '" id="dk-p-' + k + '" role="tabpanel" aria-labelledby="dk-t-' + k + '" aria-label="Example thread with First Officer, ' + c.n + (c.soon ? ', coming soon' : '') + '. Tap a question to try it.">'
      + sb + hd + '<div class="cv-th" aria-hidden="true">' + dt + '</div><div class="cv-co">' + qs + inp + '</div><div class="cv-hb" aria-hidden="true"></div><p class="cv-sr" aria-live="polite"></p></div>';
  }
  function bubble(k, who, text, n) {
    if (k === 'gm') {
      if (who === 'me') return '<div class="gm-h"><span class="gm-y">Y</span><span class="gm-n"><b>You</b><small>' + esc(text) + '</small></span><i class="gm-t">' + tm(n) + '</i></div>';
      return '<div class="gm-h">' + AV + '<span class="gm-n"><b>First Officer</b><small>to me</small></span><i class="gm-t">' + tm(n) + '</i></div><div class="gm-x">' + esc(text) + '</div>';
    }
    return esc(text) + (k === 'wa' ? '<i class="cv-t">' + tm(n) + '</i>' : '');
  }

  SC.chat = {
    build: function (el, v) {
      el.classList.add('vz', 'vz-chat');
      var q = QA(v), self = this;
      el.innerHTML = '<div class="dsw' + (RM ? '' : ' auto') + '" data-ch="ap"><div class="dk-tabs" role="tablist" aria-label="Where the desk answers">'
        + CH.map(function (c, i) {
          return '<button type="button" role="tab" class="dk-t" data-ch="' + c.k + '" id="dk-t-' + c.k + '" aria-controls="dk-p-' + c.k + '" aria-selected="' + (i === 0) + '" tabindex="' + (i === 0 ? 0 : -1) + '">'
            + '<span class="dk-ic c-' + c.k + '" aria-hidden="true">' + c.ic + '</span><b>' + c.n + '</b>' + (c.soon ? '<span class="cv-sr">, coming soon</span>' : '') + '</button>';
        }).join('')
        + '</div><div class="dk-phone">' + app(v) + '<div class="dk-scr">' + CH.slice(1).map(function (c) { return screen(c, q); }).join('') + '</div>'
        + '<img class="dk-bz" src="img/rec/app/bezel.webp" alt="" aria-hidden="true" draggable="false"></div>'
        + '<div class="dk-pills" role="group" aria-label="App screens">' + SCR.map(function (n, i) { return '<button type="button" data-s="' + i + '" aria-pressed="' + (i === 0) + '">' + n + '</button>'; }).join('') + '</div>'
        + '<p class="dk-cap">' + CH[0].cap + '</p>'
        + '<p class="dk-tm">Not affiliated with, endorsed or sponsored by Google, Apple or WhatsApp. Gmail, iMessage and WhatsApp names and logos are trademarks of their owners, shown for identification only.</p></div>';
      var st = el._dk = { cur: 0, s: 0, run: 0, q: q, ex: { gm: [], im: [], wa: [] }, timers: [], held: !!RM, vis: false, busy: false, played: false, n: 0 };
      st.box = el.querySelector('.dsw'); st.tabs = $$('.dk-t', el); st.cap = el.querySelector('.dk-cap');
      st.pan = CH.map(function (c) { return el.querySelector('#dk-p-' + c.k); });
      st.pills = $$('.dk-pills button', el);
      st.tabsEl = el.querySelector('.dk-tabs'); st.pillsEl = el.querySelector('.dk-pills');
      st.tm = el.querySelector('.dk-tm');
      /* desktop: park the channel tabs, app screens and notes in the unused left column under the copy */
      this.place = function () {
        var desk = W.matchMedia && W.matchMedia('(min-width:900px)').matches;
        var sec = el.closest('#turn'), tx = sec && sec.querySelector('.tx');
        if (!tx) return;
        var slot = tx.querySelector('.dk-ctl');
        if (desk) {
          if (!slot) { slot = D.createElement('div'); slot.className = 'dk-ctl'; tx.appendChild(slot); }
          slot.appendChild(st.tabsEl); slot.appendChild(st.pillsEl); slot.appendChild(st.cap); slot.appendChild(st.tm);
        } else {
          if (st.tabsEl.parentNode !== st.box) st.box.insertBefore(st.tabsEl, st.box.firstChild);
          var phone = st.box.querySelector('.dk-phone');
          if (st.pillsEl.parentNode !== st.box) st.box.insertBefore(st.pillsEl, phone.nextSibling);
          if (st.cap.parentNode !== st.box) st.box.appendChild(st.cap);
          if (st.tm.parentNode !== st.box) st.box.appendChild(st.tm);
          if (slot && !slot.childNodes.length) slot.parentNode.removeChild(slot);
        }
      };
      this.place();
      W.addEventListener('resize', this.place);
      st.tabs.forEach(function (t, i) {
        t.addEventListener('click', function () {
          self.take(el); self.show(el, i);
          var k = CH[i].k; if (k !== 'ap' && !st.ex[k].length) self.exchange(el, k, 0, false);
        });
        t.addEventListener('keydown', function (e) {
          var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return;
          e.preventDefault(); var j = (i + d + CH.length) % CH.length; st.tabs[j].focus(); st.tabs[j].click();
        });
      });
      /* the app's screens: a pill picks one, a tap on the phone steps to the next, as on the product page */
      st.pills.forEach(function (b) { b.addEventListener('click', function () { self.take(el); self.shot(el, +b.getAttribute('data-s')); }); });
      st.pan[0].addEventListener('click', function () { self.take(el); self.shot(el, st.s + 1); });
      $$('.cv', el).forEach(function (s) {
        $$('.cv-q', s).forEach(function (b) {
          b.addEventListener('click', function () { self.take(el); b.classList.add('pr'); setTimeout(function () { b.classList.remove('pr'); }, 260); self.exchange(el, s.getAttribute('data-ch'), +b.getAttribute('data-i'), true); });
        });
      });
      D.addEventListener('visibilitychange', function () { if (D.hidden) { self.cancel(st); self.settle(el); } else if (st.vis && st.played) { self.show(el, st.cur); self.go(el); } });
      this.show(el, 0); this.shot(el, 0);
      if (RM) ['gm', 'im', 'wa'].forEach(function (k) { st.ex[k] = [0]; self.render(el, k); });
    },
    /* the reader picked a trade or a spend: every thread says it with the new numbers */
    update: function (el, v) {
      var st = el._dk; if (!st) return; var self = this;
      this.cancel(st); this.settle(el); st.q = QA(v);
      $$('.cv', el).forEach(function (s) { $$('.cv-q', s).forEach(function (b, i) { b.textContent = st.q.Q[i]; }); });
      ['gm', 'im', 'wa'].forEach(function (k) { self.render(el, k); });
      el.querySelector('.dk-cs').innerHTML = appScreens(v.app); this.shot(el, st.s);
      if (st.vis) this.go(el);
    },
    play: function (el) { var st = el._dk; if (!st) return; st.played = true; st.vis = true; this.show(el, st.cur, true); this.go(el); },
    pause: function (el) { var st = el._dk; if (!st) return; st.vis = false; this.cancel(st); this.settle(el); },
    resume: function (el) { var st = el._dk; if (!st || !st.played) return; st.vis = true; this.show(el, st.cur); this.go(el); },
    /* the reader took over: no more switching on its own */
    take: function (el) { var st = el._dk; st.held = true; st.box.classList.remove('auto'); this.cancel(st); this.settle(el); },
    later: function (st, fn, ms) { var t = setTimeout(function () { st.timers = st.timers.filter(function (x) { return x !== t; }); fn(); }, ms); st.timers.push(t); },
    cancel: function (st) { st.timers.forEach(clearTimeout); st.timers = []; st.busy = false; },
    /* one of the app's three screens: its figure counts up, and a find gets the product page's confetti */
    shot: function (el, j) {
      var st = el._dk, cs = $$('.dk-cs .cs', el); st.s = (j + cs.length) % cs.length;
      cs.forEach(function (c, k) { c.classList.toggle('on', k === st.s); });
      st.pills.forEach(function (b, k) { var on = k === st.s; b.classList.remove('on'); b.setAttribute('aria-pressed', on ? 'true' : 'false'); if (on) { void b.offsetWidth; b.classList.add('on'); } });
      var c = cs[st.s]; if (!c || !st.vis || D.hidden) return;
      $$('[data-to]', c).forEach(function (n) { countTo(n, +n.getAttribute('data-to'), 700, 120); });
      if (c.getAttribute('data-confetti')) setTimeout(function () { if (c.classList.contains('on') && st.box.getAttribute('data-ch') === 'ap') confetti(st.pan[0]); }, 380);
    },
    show: function (el, i, force) {
      var st = el._dk, k = CH[i].k, fresh = st.cur !== i || !!force; st.cur = i;
      st.box.setAttribute('data-ch', k);
      var turn = el.closest('#turn'); if (turn) turn.setAttribute('data-ch', k);
      st.tabs.forEach(function (t, j) { var on = j === i; t.setAttribute('aria-selected', on ? 'true' : 'false'); t.tabIndex = on ? 0 : -1; });
      st.pan.forEach(function (p, j) { p.classList.toggle('on', j === i); });
      if (st.cap.textContent !== CH[i].cap) st.cap.textContent = CH[i].cap;
      if (k === 'ap' && fresh) this.shot(el, st.s);
    },
    /* on its own the phone stays on the app and turns its three screens, as the product page does;
       the other channels open only when the reader taps them */
    go: function (el) {
      var st = el._dk, self = this;
      if (!st.vis || st.held || RM || D.hidden || st.busy || st.timers.length || CH[st.cur].k !== 'ap') return;
      this.later(st, function () { self.shot(el, st.s + 1); self.go(el); }, SHOT);
    },
    exchange: function (el, k, i, user, done) {
      var st = el._dk, self = this, s = el.querySelector('.cv.c-' + k), th = s.querySelector('.cv-th'), sr = s.querySelector('.cv-sr'), n = st.n++ % 3;
      st.busy = true;
      if (k === 'gm') { $$('.cv-b', th).forEach(function (b) { b.parentNode.removeChild(b); }); s.querySelector('.gm-sj b').textContent = st.q.Q[i]; }
      var me = this.add(s, k, 'me', st.q.Q[i], n); me.dataset.i = i; me.dataset.n = n;
      var answer = function () {
        var ty = th.querySelector('.cv-b.ty'); if (ty) ty.parentNode.removeChild(ty);
        delete me.dataset.i; self.add(s, k, 'fo', st.q.A[i], n); st.ex[k].push(i);
        var who = s.querySelector('.cv-nm small'); if (who && k === 'wa') { who.textContent = 'online'; who.classList.remove('ty'); }
        if (user && sr) sr.textContent = st.q.A[i];
        st.busy = false; if (done) done();
      };
      if (RM) { answer(); return; }
      this.later(st, function () {
        var ty = D.createElement('div'); ty.className = 'cv-b fo ty'; ty.innerHTML = '<u></u><u></u><u></u>'; th.appendChild(ty);
        var who = s.querySelector('.cv-nm small'); if (who && k === 'wa') { who.textContent = 'typing…'; who.classList.add('ty'); }
      }, 520);
      this.later(st, answer, 1600);
    },
    add: function (s, k, who, text, n) {
      var th = s.querySelector('.cv-th'), b = D.createElement('div'), dl = th.querySelector('.cv-dl');
      if (dl) dl.parentNode.removeChild(dl);
      b.className = 'cv-b ' + who; b.innerHTML = bubble(k, who, text, n); th.appendChild(b);
      if (k === 'im' && who === 'me') { var d = D.createElement('span'); d.className = 'cv-dl'; d.textContent = 'Delivered'; th.appendChild(d); }
      var all = $$('.cv-b:not(.ty)', th); for (var j = 0; j < all.length - KEEP[k]; j++) all[j].parentNode.removeChild(all[j]);
      return b;
    },
    /* a question left waiting gets its answer at once, so a thread never stops on a question */
    settle: function (el) {
      var st = el._dk, self = this;
      $$('.cv', el).forEach(function (s) {
        var k = s.getAttribute('data-ch'), th = s.querySelector('.cv-th'), ty = th.querySelector('.cv-b.ty'); if (ty) ty.parentNode.removeChild(ty);
        var who = s.querySelector('.cv-nm small'); if (who && k === 'wa') { who.textContent = 'online'; who.classList.remove('ty'); }
        var last = $$('.cv-b', th).pop();
        if (last && last.classList.contains('me') && last.dataset.i) { var i = +last.dataset.i; delete last.dataset.i; self.add(s, k, 'fo', st.q.A[i], +last.dataset.n || 0); st.ex[k].push(i); }
      });
      st.busy = false;
    },
    /* draw a thread again from what it has said, with today's numbers */
    render: function (el, k) {
      var st = el._dk, s = el.querySelector('.cv.c-' + k), th = s.querySelector('.cv-th'), self = this, ex = st.ex[k];
      $$('.cv-b,.cv-dl', th).forEach(function (b) { b.parentNode.removeChild(b); });
      if (k === 'gm') s.querySelector('.gm-sj b').textContent = st.q.Q[ex.length ? ex[ex.length - 1] : 0];
      ex.slice(-Math.ceil(KEEP[k] / 2)).forEach(function (i, j) { self.add(s, k, 'me', st.q.Q[i], j); self.add(s, k, 'fo', st.q.A[i], j); });
    }
  };
})();
