/* First Officer landing page engine, v3.
   The reader's numbers (trade and spend), the reveal, the count-up, and the line:
   a canvas line drawn by scroll in page-tall tiles, routed through anchors that the layout places in each section. */
(function () {
  'use strict';
  var D = document, W = window;
  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  var SP = [25000, 35000, 50000, 75000, 100000, 150000, 200000];
  var VAL = 0.016, TOKYO = 360000;
  var TA = { 'Agencies': 'an agency', 'Auto repair': 'an auto repair shop', 'Cleaning': 'a cleaning company', 'Consulting': 'a consulting firm', 'Contractors': 'a contracting business', 'CPA firms': 'a CPA firm', 'Dental': 'a dental practice', 'E-commerce': 'an e-commerce store', 'Fitness': 'a fitness studio', 'HVAC': 'an HVAC company', 'IT services': 'an IT services firm', 'Landscaping': 'a landscaping company', 'Law firms': 'a law firm', 'Medical': 'a medical practice', 'Property management': 'a property management company', 'Real estate': 'a real estate business', 'Restaurants': 'a restaurant', 'Salons': 'a salon', 'Trucking': 'a trucking company', 'Veterinary': 'a veterinary practice', 'Other': 'a business' };
  var PL = { 'Agencies': 'agencies', 'Auto repair': 'auto repair shops', 'Cleaning': 'cleaning companies', 'Consulting': 'consulting firms', 'Contractors': 'contractors', 'CPA firms': 'CPA firms', 'Dental': 'dental practices', 'E-commerce': 'e-commerce stores', 'Fitness': 'fitness studios', 'HVAC': 'HVAC companies', 'IT services': 'IT services firms', 'Landscaping': 'landscaping companies', 'Law firms': 'law firms', 'Medical': 'medical practices', 'Property management': 'property managers', 'Real estate': 'real estate businesses', 'Restaurants': 'restaurants', 'Salons': 'salons', 'Trucking': 'trucking companies', 'Veterinary': 'veterinary practices', 'Other': 'businesses on this mix' };
  var S = { trade: '', i: 3 };
  var REDUCE = !!(W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function usd(n) { return (n < 0 ? '−' : '') + '$' + Math.abs(Math.round(n)).toLocaleString('en-US'); }
  function fmt(n) { return Math.round(n).toLocaleString('en-US'); }
  function rx(n) { return (+n).toFixed(1).replace(/\.0$/, '') + 'x'; }
  /* cents back per $1, from a rate as the page shows it (12/07/2026: return on spend is points per dollar times cents per point) */
  function ros(n) { return (Math.round(n * 10) / 10).toFixed(1).replace(/\.0$/, '') + '\u00a2'; }
  function pk(n) { return n >= 1e6 ? (n / 1e6).toFixed(2).replace(/0$/, '').replace(/\.0$/, '') + 'M' : Math.round(n / 1000) + 'k'; }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function low(n) { return /^[A-Z]{2}/.test(n) ? n : n.charAt(0).toLowerCase() + n.slice(1); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function T() { return S.trade || 'Contractors'; }
  function cur() { var t = T(), h = W.X2_HERO[t][S.i], sp = SP[S.i]; return { t: t, sp: sp, found: h[0], kept: h[1], tx: h[2], dx: h[3], ptsT: sp * 12 * h[2], ptsD: sp * 12 * h[3] }; }
  function lanes() { return W.X2_LANES[T()][S.i].slice(); }
  function named() { return lanes().filter(function (l) { return l[0] !== 'Everything else'; }); }
  function gain(l) { return l[1] * (l[3] - l[2]) * VAL * 12; }
  function bySize(a) { return a.slice().sort(function (x, y) { return y[1] - x[1]; }); }
  function byGain(a) { return a.slice().sort(function (x, y) { return gain(y) - gain(x); }); }

  /* months, or weeks under a month, or years past two */
  function dur(mo) {
    if (mo < 1) { var w = Math.max(1, Math.round(mo * 52 / 12)); return [String(w), w === 1 ? 'week' : 'weeks']; }
    if (mo < 24) { var m = mo < 10 ? Math.round(mo * 10) / 10 : Math.round(mo); return [String(m), m === 1 ? 'month' : 'months']; }
    return [String(Math.round(mo / 12 * 10) / 10), 'years'];
  }
  function vals() {
    var c = cur(), nm = named(), s = bySize(nm), g = byGain(nm), l1 = s[0], l2 = s[1] || s[0], g1 = g[0];
    var same = Math.abs(l1[2] - l2[2]) < 0.01;
    return {
      trade: T(), tradeA: TA[c.t], TradeA: cap(TA[c.t]), tradeN: TA[c.t].replace(/^an? /, ''), tradePl: PL[c.t], TradePl: cap(PL[c.t]),
      sp: usd(c.sp), spK: '$' + (c.sp / 1000) + 'K', spYr: usd(c.sp * 12),
      L1: l1[0], l1: low(l1[0]), L2: l2[0], l2: low(l2[0]), amt1: usd(l1[1]), amt2: usd(l2[1]), amt12: usd(l1[1] + l2[1]),
      r1: rx(l1[2]), r12: same ? rx(l1[2]) : rx(l1[2]) + ' and ' + rx(l2[2]), d1: rx(l1[3]), g1l: usd(gain(l1)),
      G1: g1[0], g1: low(g1[0]), g1v: usd(gain(g1)), g1r: rx(g1[3]), g1t: rx(g1[2]),
      tx: rx(c.tx), dx: rx(c.dx), txn: (+c.tx).toFixed(1), dxn: (+c.dx).toFixed(1),
      /* return on spend: today's rate taken as cash back, a cent a point, and the desk's rate at First Officer's 1.6 cents */
      rosT: ros(parseFloat(rx(c.tx)) * 1), rosD: ros(parseFloat(rx(c.dx)) * 1.6),
      found: usd(c.found), foundYr: usd(c.found * 12), kept: usd(c.kept), keptYr: usd(c.kept * 12), wk: usd(c.found * 12 / 52),
      ptsT: pk(c.ptsT), ptsD: pk(c.ptsD), tripsT: (c.ptsT / TOKYO).toFixed(1), tripsD: (c.ptsD / TOKYO).toFixed(1),
      tripsMore: (Math.max(0, c.ptsD - c.ptsT) / TOKYO).toFixed(1),
      /* the same trip paid two ways: today's earn taken as cash back, a cent a point, saved up to the trip's value at
         First Officer's valuation; or the points earned with the desk */
      tyoCashN: dur(TOKYO * VAL / (c.sp * c.tx * 0.01))[0], tyoCashU: dur(TOKYO * VAL / (c.sp * c.tx * 0.01))[1] + ', est.',
      tyoDeskN: dur(TOKYO / (c.sp * c.dx))[0], tyoDeskU: dur(TOKYO / (c.sp * c.dx))[1] + ', est.',
      pickNote: S.trade ? 'Drawn for ' + TA[c.t] + ' at ' + usd(c.sp) + ' a month, est.' : 'Drawn for a contracting business at $75,000 a month until you pick yours.',
      fit: c.kept > 0,
      /* the app's three screens in the Desk phone (the product page's, told with the reader's numbers) */
      app: appVals(c, g)
    };
  }
  function appVals(c, g) {
    var g1 = g[0], g2 = g[1] || g[0], g3 = g[2] || g[1] || g[0], two = g2 !== g1;
    var conf = gain(g1) + (two ? gain(g2) : 0), cf = c.found - c.kept - 550, desk = c.dx * c.sp * VAL - 550 - cf, flat = c.sp * 0.02, ahead = desk - flat, top = Math.max(flat, desk, 1);
    var mD = Math.round(c.ptsD / 12 / 100) * 100, pct = Math.max(1, Math.min(100, Math.round(mD / TOKYO * 100)));
    return {
      conf: Math.round(conf), m12: two ? g1[0] + ' and ' + low(g2[0]) : g1[0], big: usd(bySize(named())[0][1]), ptsM: mD, ptsMs: fmt(mD), f12: usd(c.found * 12),
      m3: g3[0] + ' to the ' + rx(g3[3]) + ' card', m3v: '+' + usd(gain(g3)),
      ahead: Math.round(Math.abs(ahead)), up: ahead >= 0, flat: usd(flat), desk: usd(desk), flatW: Math.round(flat / top * 100), deskW: Math.round(Math.max(0, desk) / top * 100), sp: usd(c.sp),
      pct: pct, mon: Math.max(1, Math.ceil(TOKYO / Math.max(1, mD)))
    };
  }

  /* ---------- icons (24px, stroke) ---------- */
  var IC = {
    ads: 'M3 10v4h3l7 4V6L6 10H3zM16 9a3 3 0 010 6M18.5 6.5a7 7 0 010 11', app: 'M3 5h18v14H3zM3 9h18M6 7h.01M8.5 7h.01', box: 'M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10',
    people: 'M9 11a3 3 0 100-6 3 3 0 000 6zM3 20a6 6 0 0112 0M17 11a2.5 2.5 0 100-5M16 14.3a5 5 0 015 4.7', fuel: 'M4 21V5a2 2 0 012-2h6a2 2 0 012 2v16M3 21h12M6 8h6M14 9h2a2 2 0 012 2v6a1.5 1.5 0 003 0V8l-3-3',
    plane: 'M21 15l-8-4V5.5a1.5 1.5 0 00-3 0V11l-8 4v2l8-2v4l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-4l8 2z', brick: 'M3 5h18v14H3zM3 9.7h18M3 14.3h18M9 5v4.7M15 9.7v4.6M9 14.3V19',
    phone: 'M7 2h10v20H7zM11 18h2', bed: 'M3 18V6M3 14h18v4M21 18v-1M3 10h7a2 2 0 012 2v2M15 10h3a3 3 0 013 3v1', flask: 'M9 3h6M10 3v6L4.5 19A1.5 1.5 0 006 21h12a1.5 1.5 0 001.5-2L14 9V3M7 15h10',
    cart: 'M3 4h2l2.5 11h11L21 7H6.2M9 20a1 1 0 100-2 1 1 0 000 2zM18 20a1 1 0 100-2 1 1 0 000 2z', bolt: 'M13 2L4 14h7l-1 8 9-12h-7z',
    gear: 'M12 15a3 3 0 100-6 3 3 0 000 6zM12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9L7 7M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1', tv: 'M3 7h18v12H3zM8 3l4 4 4-4M8 22h8',
    truck: 'M2 6h12v10H2zM14 10h4l3 3v3h-7M6 19a2 2 0 100-4 2 2 0 000 4zM17 19a2 2 0 100-4 2 2 0 000 4z', chair: 'M6 3h12v9H6zM5 12h14v3H5zM7 15v6M17 15v6',
    chip: 'M7 7h10v10H7zM10 10h4v4h-4zM9 3v4M15 3v4M9 17v4M15 17v4M3 9h4M3 15h4M17 9h4M17 15h4', cloud: 'M7 18a4 4 0 01-.5-8 6 6 0 0111.5 1.5A3.5 3.5 0 0117.5 18z',
    case: 'M3 8h18v12H3zM8 8V5h8v3M3 13h18', wrench: 'M15 4a5 5 0 00-4.5 7L3 18.5 5.5 21l7.5-7.5A5 5 0 0020 9l-3 3-3-1-1-3z', sign: 'M3 4h18v10H3zM8 14v7M16 14v7M6 8h12M6 11h7',
    car: 'M3 16v-4l2-5h14l2 5v4H3zM3 12h18M7 19a2 2 0 100-4 2 2 0 000 4zM17 19a2 2 0 100-4 2 2 0 000 4z', tire: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 16a4 4 0 100-8 4 4 0 000 8zM12 3v5M12 16v5M3 12h5M16 12h5',
    bus: 'M5 3h14v15H5zM5 11h14M8 21v-3M16 21v-3M8 15h.01M16 15h.01', dots: 'M6 12h.01M12 12h.01M18 12h.01',
    star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z', receipt: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6M9 16h3',
    cup: 'M4 8h13v5a6 6 0 01-6 6h-1a6 6 0 01-6-6zM17 10h1.5a2.5 2.5 0 010 5H17M7 3v2M10.5 3v2M14 3v2', pair: 'M8 11a3 3 0 100-6 3 3 0 000 6zM16 11a3 3 0 100-6 3 3 0 000 6zM2 20a6 6 0 0112 0M10 20a6 6 0 0112 0',
    bell: 'M6 16V11a6 6 0 0112 0v5l2 2H4zM10 20a2 2 0 004 0', clock: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 2', check: 'M5 12.5l4.5 4.5L19 7.5',
    book: 'M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2zM4 19V5M8 7h7', flag: 'M5 21V4M5 4h11l-2 4 2 4H5', spark: 'M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6',
    arrowd: 'M12 4v15M6 13l6 6 6-6', coin: 'M12 21a9 9 0 100-18 9 9 0 000 18zM14.5 8.5c-.6-.9-1.5-1.3-2.6-1.3-1.5 0-2.6.8-2.6 2 0 2.9 5.4 1.7 5.4 4.7 0 1.3-1.2 2.2-2.8 2.2-1.2 0-2.3-.5-2.9-1.5M12 5.5v13'
  };
  var LANE_IC = { 'Online ads': 'ads', 'Software': 'app', 'Supply houses': 'box', 'Contractors and freelancers': 'people', 'Fuel': 'fuel', 'Flights': 'plane', 'Building and trade supply': 'brick', 'Mobile phones': 'phone', 'Hotels': 'bed', 'Labs': 'flask', 'Wholesale clubs': 'cart', 'Utilities': 'bolt', 'Equipment rental': 'gear', 'TV, radio and streaming ads': 'tv', 'Shipping': 'truck', 'Furniture': 'chair', 'Electronics': 'chip', 'Cloud and hosting': 'cloud', 'Professional services': 'case', 'Maintenance': 'wrench', 'Print and outdoor ads': 'sign', 'Rental cars': 'car', 'Repairs, tires and parts': 'tire', 'Rides and transit': 'bus', 'Everything else': 'dots' };
  function icon(name, cls) { var k = LANE_IC[name] || name; return '<svg class="ic ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true"><path d="' + (IC[k] || IC.dots) + '"/></svg>'; }

  /* ---------- scenes: registered by visuals.js ---------- */
  var SC = {}, built = [];
  function buildScenes() {
    var v = vals();
    $$('[data-scene]').forEach(function (el) {
      var f = SC[el.getAttribute('data-scene')]; if (!f) return;
      if (!el._sc) { el._sc = f; f.build(el, v, api); built.push(el); }
      else if (f.update) f.update(el, v, api);
    });
  }

  /* ---------- filling the page ---------- */
  function fill() {
    var v = vals();
    $$('[data-v]').forEach(function (el) { var k = el.getAttribute('data-v'); if (v[k] != null) { el.textContent = v[k]; el.setAttribute('data-final', v[k]); } });
    $$('[data-when]').forEach(function (el) { var w = el.getAttribute('data-when'); el.hidden = (w === 'picked' && !S.trade) || (w === 'unpicked' && !!S.trade) || (w === 'fit' && !v.fit) || (w === 'nofit' && v.fit); });
    buildScenes();
    D.body.classList.toggle('picked', !!S.trade);
    if (line) line.soon();
    try { D.dispatchEvent(new CustomEvent('v3:fill', { detail: v })); } catch (e) { }
  }
  function bindPick() {
    $$('select.v3-trade').forEach(function (s) {
      if (s.options.length < 3) s.innerHTML = '<option value="">your trade</option>' + Object.keys(W.X2_LANES).map(function (t) { return '<option value="' + esc(t) + '">' + esc(t) + '</option>'; }).join('');
      s.value = S.trade;
    });
    $$('select.v3-spend').forEach(function (s) {
      if (!s.options.length) s.innerHTML = SP.map(function (n, i) { return '<option value="' + i + '">$' + (n / 1000) + 'K</option>'; }).join('');
      s.value = String(S.i);
    });
    D.addEventListener('change', function (e) {
      var t = e.target;
      if (t.matches && t.matches('select.v3-trade')) S.trade = t.value; else if (t.matches && t.matches('select.v3-spend')) S.i = +t.value; else return;
      $$('select.v3-trade').forEach(function (s) { if (s !== t) s.value = S.trade; });
      $$('select.v3-spend').forEach(function (s) { if (s !== t) s.value = String(S.i); });
      $$('select.x2-trade').forEach(function (s) { if (s.value !== S.trade) { s.value = S.trade; s.dispatchEvent(new Event('change', { bubbles: true })); } });
      $$('select.x2-spend').forEach(function (s) { if (s.value !== String(S.i)) { s.value = String(S.i); s.dispatchEvent(new Event('change', { bubbles: true })); } });
      fill(); $$('.in .cnt, .cnt.in').forEach(function (el) { countUp(el, 700); });
    });
  }

  /* ---------- reveal and count ---------- */
  function countUp(el, dur) {
    /* counts up to the number the element holds now; a newer count replaces an older one */
    var f = el.getAttribute('data-final') || el.textContent, m = f.match(/^([^\d\u2212-]*)([\d,.]+)(.*)$/);
    if (!m || REDUCE) { el.textContent = f; return; }
    el.setAttribute('data-final', f); var id = (el._cid = (el._cid || 0) + 1);
    var n = parseFloat(m[2].replace(/,/g, '')), dec = (m[2].split('.')[1] || '').length, t0 = performance.now(); dur = dur || 1300;
    (function step(t) {
      if (el._cid !== id) return;
      var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 4), x = n * e;
      el.textContent = m[1] + (dec ? x.toFixed(dec) : Math.round(x).toLocaleString('en-US')) + m[3];
      if (p < 1) requestAnimationFrame(step); else el.textContent = el.getAttribute('data-final') || f;
    })(t0);
  }
  function show(el) {
    if (el.classList.contains('in')) return;
    el.classList.add('in');
    if (el._sc && el._sc.play) el._sc.play(el, vals(), api);
    $$('.cnt', el).concat(el.classList.contains('cnt') ? [el] : []).forEach(function (c) { countUp(c); });
  }
  function reveal() {
    var els = $$('[data-rv], [data-scene], .cnt');
    if (!('IntersectionObserver' in W) || REDUCE) { els.forEach(show); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); try { show(e.target); } catch (x) { } } }); }, { rootMargin: '0px 0px -10% 0px', threshold: 0.15 });
    els.forEach(function (e) { io.observe(e); });
    /* a fast fling can skip past a block between two frames: anything already above the fold shows too */
    var pend = els.slice(), tk = 0;
    function sweep() { tk = 0; var lim = W.innerHeight * .92; pend = pend.filter(function (e) { if (e.classList.contains('in')) return false; var r = e.getBoundingClientRect(); if (r.top < lim) { io.unobserve(e); try { show(e); } catch (x) { } return false; } return true; }); }
    W.addEventListener('scroll', function () { if (!tk) tk = setTimeout(sweep, 160); }, { passive: true });
    /* scenes with a loop run only while on screen */
    var vis = new IntersectionObserver(function (es) { es.forEach(function (e) { var el = e.target; if (!el._sc) return; el._vis = e.isIntersecting; if (e.isIntersecting && el._sc.resume) el._sc.resume(el); if (!e.isIntersecting && el._sc.pause) el._sc.pause(el); }); }, { rootMargin: '120px 0px 120px 0px' });
    $$('[data-scene]').forEach(function (e) { vis.observe(e); });
  }

  /* ================= the line ================= */
  var STY = {
    /* w: phone width, wd: desktop width */
    pulse: { w: 6, wd: 10, glow: [[3.4, .10], [2, .2]], core: 1, hi: .45, track: .09, pulse: 1, head: 'orb', beat: 1 },
    ribbon: { w: 10, wd: 16, glow: [], core: 1, hi: .0, track: .07, pulse: 0, head: 'cap', beat: 0, hard: 1 },
    coin: { w: 5, wd: 8, glow: [[3, .12]], core: 1, hi: .35, track: .16, trackDash: [2, 9], pulse: 0, head: 'coin', beat: 0, sparks: 1 },
    flight: { w: 4.5, wd: 6, dash: [0.1, 11], glow: [[4.5, .07]], core: 1, hi: 0, track: .0, pulse: 0, head: 'plane', beat: 0, fade: 1 },
    gel: { w: 7, wd: 10, glow: [[1.9, .16]], core: 1, hi: .35, track: .08, pulse: 1, head: 'orb', beat: 0 },
    brush: { w: 14, wd: 30, brush: 1, glow: [], core: 1, track: 0, pulse: 0, head: 'none', beat: 0 },
    marker: { w: 11, wd: 18, marker: 1, glow: [], core: 1, track: 0, pulse: 0, head: 'none', beat: 0 },
    trace: { w: 3, wd: 4, glow: [[3, .14]], core: 1, hi: 0, track: .14, pulse: 0, packets: 1, head: 'via', beat: 0, double: 1 },
    thread: { w: 3, wd: 3.6, dash: [8, 6], shadow: 1, glow: [], core: 1, track: .06, trackDash: [8, 6], pulse: 0, head: 'needle', beat: 0 },
    river: { w: 20, wd: 34, glow: [[1.7, .14]], core: .92, hi: 0, track: .05, pulse: 0, flow: 1, head: 'none', beat: 0 }
  };
  function hexRgb(c) { c = (c || '#FA1896').trim(); if (c[0] === '#') { if (c.length === 4) c = '#' + c[1] + c[1] + c[2] + c[2] + c[3] + c[3]; var n = parseInt(c.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; } var m = c.match(/\d+(\.\d+)?/g); return m ? [+m[0], +m[1], +m[2]] : [250, 24, 150]; }
  function rgba(a, al) { return 'rgba(' + a[0] + ',' + a[1] + ',' + a[2] + ',' + al + ')'; }
  function mix(a, b, t) { return [Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t)]; }

  function Line(o) {
    this.o = o = Object.assign({ style: 'pulse', K: 0.62, Kd: 0.58, geom: 'curve', corner: 26, turns: 1.2, spiralQ: 320, beats: 0, track: null, trackColor: '#1B2240' }, o || {});
    this.st = Object.assign({}, STY[o.style] || STY.pulse, o.sty || {});
    this.main = $('#v3');
    this.layer = D.createElement('div'); this.layer.className = 'ln-layer'; this.layer.setAttribute('aria-hidden', 'true');
    this.main.insertBefore(this.layer, this.main.firstChild);
    this.nodesEl = D.createElement('div'); this.nodesEl.className = 'ln-nodes'; this.nodesEl.setAttribute('aria-hidden', 'true');
    this.main.appendChild(this.nodesEl);
    /* short bands: only the band with the head redraws as you scroll, so a band is kept small */
    this.TH = 400; this.tiles = [];
    var nT = Math.min(8, Math.ceil(Math.max(W.innerHeight, 900) / this.TH) + 2);
    for (var i = 0; i < nT; i++) { var c = D.createElement('canvas'); c.className = 'ln-tile'; this.layer.appendChild(c); this.tiles.push({ c: c, ctx: c.getContext('2d'), k: -1 }); }
    this.headS = 0; this.targetS = 0; this.n = 0; this.lastScroll = 0; this.landed = false;
    var self = this;
    this._soon = 0;
    this.build();
    W.addEventListener('scroll', function () { self.lastScroll = performance.now(); self.aim(); }, { passive: true });
    W.addEventListener('resize', function () { self.soon(); });
    if ('ResizeObserver' in W) new ResizeObserver(function () { self.soon(); }).observe(this.main);
    if (D.fonts && D.fonts.ready) D.fonts.ready.then(function () { self.soon(); });
    W.addEventListener('load', function () { self.soon(); });
    D.addEventListener('visibilitychange', function () { if (!D.hidden) self.loop(); });
    this.loop();
  }
  Line.prototype.soon = function () { var self = this; clearTimeout(this._soon); this._soon = setTimeout(function () { self.build(); }, 90); };

  Line.prototype.build = function () {
    var main = this.main, mr = main.getBoundingClientRect(), mx = mr.left, my = mr.top;
    this.vw = Math.round(mr.width); this.mob = W.innerWidth < 900;
    this.dpr = Math.min(W.devicePixelRatio || 1, this.mob ? 1.5 : 2);
    this.w = this.mob ? this.st.w : this.st.wd;
    var A = [], cols = [];
    $$('#v3 > .s').forEach(function (s) {
      var col = s.getAttribute('data-col');
      var sr = s.getBoundingClientRect();
      if (col) cols.push({ y: sr.top - my, c: hexRgb(col) });
      $$(':scope > .a', s).forEach(function (a) {
        var r = a.getBoundingClientRect();
        if (!r.width && !r.height && r.top === 0 && r.left === 0 && a.offsetParent === null) return; /* hidden */
        A.push({ x: r.left - mx, y: r.top - my, node: a.getAttribute('data-node'), icon: a.getAttribute('data-icon'), ecg: a.hasAttribute('data-ecg'), col: col, sec: s });
      });
    });
    var end = $('#v3 [data-end]');
    this.cols = cols.length ? cols : [{ y: 0, c: hexRgb('#FA1896') }];
    var X = [], Y = [], Q = [], self = this;
    function push(x, y, q) { var n = X.length; if (n && Math.abs(X[n - 1] - x) < 0.01 && Math.abs(Y[n - 1] - y) < 0.01) return; var qq = q == null ? y : q; if (n && qq < Q[n - 1]) qq = Q[n - 1]; X.push(x); Y.push(y); Q.push(qq); }
    function cubic(x0, y0, x1, y1, x2, y2, x3, y3) {
      var len = Math.hypot(x3 - x0, y3 - y0) + Math.abs(x1 - x0) + Math.abs(x2 - x3), n = Math.max(6, Math.ceil(len / 5));
      for (var i = 1; i <= n; i++) { var t = i / n, u = 1 - t; push(u * u * u * x0 + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3, u * u * u * y0 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3); }
    }
    function straight(x0, y0, x1, y1) { var n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 6)); for (var i = 1; i <= n; i++) push(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n); }
    function ecg(x, y) {
      /* a heartbeat drawn on a downward run, ending at (x, y) */
      var a = self.mob ? 9 : 13, pts = [[0, -64], [0, -40], [-a * .5, -36], [a * 1.6, -28], [-a * 1.1, -19], [a * .45, -13], [0, -9]];
      var lx = X[X.length - 1], ly = Y[Y.length - 1];
      if (ly > y - 66) return;
      straight(lx, ly, x, y - 64);
      for (var i = 1; i < pts.length; i++) straight(x + pts[i - 1][0], y + pts[i - 1][1], x + pts[i][0], y + pts[i][1]);
    }
    function link(p, q) {
      var x0 = p.x, y0 = p.y, x1 = q.x, y1 = q.y, dy = y1 - y0;
      if (dy <= 0) { straight(x0, y0, x1, y1); return; }
      if (Math.abs(x1 - x0) < 0.5) { if (q.ecg && self.o.beats) ecg(x1, y1); straight(X[X.length - 1], Y[Y.length - 1], x1, y1); return; }
      if (self.o.geom === 'ecg') {
        /* a heart monitor: down, a rounded turn, across with one heartbeat, a rounded turn, down */
        var sx2 = x1 > x0 ? 1 : -1, adx = Math.abs(x1 - x0), rr = Math.min(self.mob ? 46 : 64, adx / 4, dy / 2.2), ym2 = y0 + dy * .5, j2;
        straight(x0, y0, x0, ym2 - rr);
        for (j2 = 1; j2 <= 10; j2++) { var t3 = j2 / 10 * Math.PI / 2; push(x0 + sx2 * rr * (1 - Math.cos(t3)), ym2 - rr + rr * Math.sin(t3)); }
        var A2 = self.mob ? 1 : 1.35, xc = (x0 + x1) / 2, W2 = (self.mob ? 1 : 1.3);
        var E = [[-58, 0], [-46, 0], [-40, -5], [-33, -7], [-26, -4], [-21, 0], [-13, 0], [-9, 6], [-3, -40], [3, 15], [8, 0], [17, 0], [24, -6], [31, -10], [38, -6], [44, 0], [58, 0]];
        straight(X[X.length - 1], Y[Y.length - 1], xc + sx2 * E[0][0] * W2, ym2);
        for (j2 = 1; j2 < E.length; j2++) straight(X[X.length - 1], Y[Y.length - 1], xc + sx2 * E[j2][0] * W2, ym2 + E[j2][1] * A2);
        straight(X[X.length - 1], Y[Y.length - 1], x1 - sx2 * rr, ym2);
        for (j2 = 1; j2 <= 10; j2++) { var t4 = j2 / 10 * Math.PI / 2; push(x1 - sx2 * rr + sx2 * rr * Math.sin(t4), ym2 + rr - rr * Math.cos(t4)); }
        straight(x1, ym2 + rr, x1, y1); return;
      }
      if (self.o.geom === 'corner') {
        var r = Math.min(self.o.corner, Math.abs(x1 - x0) / 2, dy / 4), ym = y0 + dy / 2, sx = x1 > x0 ? 1 : -1, k = 0.5523, j;
        straight(x0, y0, x0, ym - r);
        for (j = 1; j <= 8; j++) { var t = j / 8 * Math.PI / 2; push(x0 + sx * r * (1 - Math.cos(t)), ym - r + r * Math.sin(t)); }
        straight(x0 + sx * r, ym, x1 - sx * r, ym);
        for (j = 1; j <= 8; j++) { var t2 = j / 8 * Math.PI / 2; push(x1 - sx * r + sx * r * Math.sin(t2), ym + r - r * Math.cos(t2)); }
        straight(x1, ym + r, x1, y1); return;
      }
      var k = Math.min(0.55, 0.5 + 0.0 * dy);
      cubic(x0, y0, x0, y0 + dy * k, x1, y1 - dy * k, x1, y1);
    }
    if (A.length) {
      push(A[0].x, A[0].y);
      for (var i = 1; i < A.length; i++) link(A[i - 1], A[i]);
    }
    /* the end: down to the ring, then a spiral into the core */
    this.endXY = null;
    if (end && A.length) {
      var er = end.getBoundingClientRect(), cx = er.left - mx + er.width / 2, cy = er.top - my + er.height / 2, R = Math.max(40, er.width / 2 * (this.o.ringK || +end.getAttribute('data-ring') || 0.5));
      var lx = X[X.length - 1], ly = Y[Y.length - 1];
      if (ly < cy - R - 10) link({ x: lx, y: ly }, { x: cx, y: cy - R });
      var q0 = Q[Q.length - 1], th0 = -Math.PI / 2, turns = this.o.turns, N = Math.ceil(turns * 90), sLen = 0, px = cx, py = cy - R;
      var sp = [];
      for (var j2 = 1; j2 <= N; j2++) { var u = j2 / N, th = th0 + u * turns * Math.PI * 2, rr = R * Math.pow(1 - u, 0.85); var x2 = cx + rr * Math.cos(th), y2 = cy + rr * Math.sin(th); sLen += Math.hypot(x2 - px, y2 - py); sp.push([x2, y2, sLen]); px = x2; py = y2; }
      for (var j3 = 0; j3 < sp.length; j3++) push(sp[j3][0], sp[j3][1], q0 + (sp[j3][2] / sLen) * this.o.spiralQ);
      this.endXY = [cx, cy];
    }
    /* lengths, normals, chunks */
    var n = X.length, Sx = new Float32Array(n), NX = new Float32Array(n), NY = new Float32Array(n);
    for (var a = 1; a < n; a++) Sx[a] = Sx[a - 1] + Math.hypot(X[a] - X[a - 1], Y[a] - Y[a - 1]);
    for (var b = 0; b < n; b++) { var p0 = Math.max(0, b - 1), p1 = Math.min(n - 1, b + 1), dx = X[p1] - X[p0], dyy = Y[p1] - Y[p0], l = Math.hypot(dx, dyy) || 1; NX[b] = -dyy / l; NY[b] = dx / l; }
    this.X = X; this.Y = Y; this.Q = Q; this.S = Sx; this.NX = NX; this.NY = NY; this.n = n; this.L = n ? Sx[n - 1] : 0;
    var CH = 24, ch = [];
    for (var c0 = 0; c0 < n; c0 += CH) { var c1 = Math.min(n - 1, c0 + CH), mn = 1e9, mxv = -1e9; for (var c = c0; c <= c1; c++) { if (Y[c] < mn) mn = Y[c]; if (Y[c] > mxv) mxv = Y[c]; } ch.push([c0, c1, mn, mxv]); }
    this.chunks = ch;
    /* nodes */
    var html = '', nodes = [];
    A.forEach(function (p) {
      if (!p.node) return;
      var idx = self.nearest(p.x, p.y);
      nodes.push({ s: Sx[idx] || 0 });
      html += '<span class="ln-node' + (p.icon ? ' has-ic' : '') + '" style="left:' + p.x.toFixed(1) + 'px;top:' + p.y.toFixed(1) + 'px;--nc:' + (p.col || 'var(--pink)') + '">' + (p.icon ? icon(p.icon) : '<b>' + esc(p.node) + '</b>') + '</span>';
    });
    this.nodesEl.innerHTML = html; this.nodes = nodes; this.nodeEls = $$('.ln-node', this.nodesEl);
    /* tiles */
    var self2 = this;
    this.gen = (this.gen || 0) + 1;
    this.tiles.forEach(function (t) { t.k = -1; t.c.width = Math.round(self2.vw * self2.dpr); t.c.height = Math.round(self2.TH * self2.dpr); t.c.style.width = self2.vw + 'px'; t.c.style.height = self2.TH + 'px'; });
    this.aim(true);
    if (REDUCE) this.headS = this.L;
  };
  Line.prototype.nearest = function (x, y) { var best = 0, bd = 1e18, X = this.X, Y = this.Y; for (var i = 0; i < this.n; i++) { var d = (X[i] - x) * (X[i] - x) + (Y[i] - y) * (Y[i] - y); if (d < bd) { bd = d; best = i; } } return best; };
  Line.prototype.sAtQ = function (q) {
    var Q = this.Q, lo = 0, hi = this.n - 1;
    if (!this.n) return 0; if (q <= Q[0]) return 0; if (q >= Q[hi]) return this.L;
    while (hi - lo > 1) { var m = (lo + hi) >> 1; if (Q[m] < q) lo = m; else hi = m; }
    var t = (q - Q[lo]) / ((Q[hi] - Q[lo]) || 1); return this.S[lo] + (this.S[hi] - this.S[lo]) * t;
  };
  Line.prototype.aim = function (now) {
    if (!this.n) return;
    var mr = this.main.getBoundingClientRect(), vh = W.innerHeight, top = -mr.top, K = this.mob ? this.o.K : this.o.Kd;
    var de = D.documentElement, atEnd = W.scrollY + vh >= de.scrollHeight - 6;
    this.targetS = atEnd ? this.L : this.sAtQ(top + vh * K);
    if (now || REDUCE) this.headS = REDUCE ? this.L : this.targetS;
  };
  Line.prototype.idxAtS = function (s) {
    var S2 = this.S, lo = 0, hi = this.n - 1; if (s <= 0) return 0; if (s >= this.L) return hi;
    while (hi - lo > 1) { var m = (lo + hi) >> 1; if (S2[m] < s) lo = m; else hi = m; } return lo;
  };
  Line.prototype.ptAtS = function (s) {
    var i = this.idxAtS(s), j = Math.min(this.n - 1, i + 1), d = (this.S[j] - this.S[i]) || 1, t = Math.max(0, Math.min(1, (s - this.S[i]) / d));
    return [this.X[i] + (this.X[j] - this.X[i]) * t, this.Y[i] + (this.Y[j] - this.Y[i]) * t, Math.atan2(this.Y[j] - this.Y[i], this.X[j] - this.X[i])];
  };
  Line.prototype.loop = function () {
    if (this._looping) return; this._looping = true;
    var self = this;
    function f(t) {
      if (D.hidden) { self._looping = false; return; }
      self.frame(t); requestAnimationFrame(f);
    }
    requestAnimationFrame(f);
  };
  Line.prototype.frame = function (now) {
    if (!this.n) return;
    var d = this.targetS - this.headS;
    if (Math.abs(d) > 0.3) this.headS += d * (Math.abs(d) > 2400 ? 0.35 : 0.14); else this.headS = this.targetS;
    if (REDUCE) this.headS = this.L;
    /* nodes light up as the head passes */
    for (var i = 0; i < this.nodes.length; i++) { var on = this.headS >= this.nodes[i].s - 2; if (this.nodeEls[i] && this.nodeEls[i]._on !== on) { this.nodeEls[i]._on = on; this.nodeEls[i].classList.toggle('on', on); } }
    var landed = this.headS >= this.L - 1.5;
    if (landed !== this.landed) { this.landed = landed; D.body.classList.toggle('landed', landed); try { D.dispatchEvent(new CustomEvent(landed ? 'v3:landed' : 'v3:unlanded')); } catch (e) { } }
    /* idle frames run at half rate */
    this._fc = (this._fc || 0) + 1;
    if (now - this.lastScroll > 1500 && Math.abs(d) < 0.3 && (this._fc & 1)) return;
    var mr = this.main.getBoundingClientRect(), vh = W.innerHeight, top = -mr.top, TH = this.TH;
    var k0 = Math.max(0, Math.floor(top / TH)), k1 = Math.floor((top + vh) / TH), used = {}, self = this;
    for (var k = k0; k <= k1; k++) used[k] = 1;
    /* release tiles no longer on screen, then give every visible band a tile */
    this.tiles.forEach(function (t) { if (!used[t.k]) t.k = -1; });
    this.viewTop = top;
    var hp = this.ptAtS(this.headS), anim = !REDUCE && (this.st.pulse || this.st.beat || this.st.packets || this.st.flow || this.st.sparks || this.st.head === 'coin');
    for (var k2 = k0; k2 <= k1; k2++) {
      var tile = null, fresh = false;
      for (var a = 0; a < this.tiles.length; a++) if (this.tiles[a].k === k2) tile = this.tiles[a];
      if (!tile) for (var b = 0; b < this.tiles.length; b++) if (this.tiles[b].k === -1) { tile = this.tiles[b]; tile.k = k2; tile.c.style.transform = 'translate3d(0,' + (k2 * TH) + 'px,0)'; fresh = true; break; }
      if (!tile) continue;
      /* redraw a band only when the drawn line changed inside it, or it holds something that moves */
      var tt = k2 * TH - 70, tb = (k2 + 1) * TH + 70, dirty = fresh || tile.hs == null || tile.gen !== this.gen;
      if (!dirty && Math.abs(tile.hs - this.headS) > 0.25) { var pa = this.ptAtS(tile.hs); if (Math.max(pa[1], hp[1]) >= tt && Math.min(pa[1], hp[1]) <= tb) dirty = true; else tile.hs = this.headS; }
      var here = anim && (this.st.packets || this.st.flow ? true : (hp[1] >= tt && hp[1] <= tb));
      if (here || (tile.wasAnim && !here)) dirty = true;
      if (!dirty && this.landed && this.endXY && this.endXY[1] >= tt && this.endXY[1] <= tb) dirty = true;
      if (dirty) { this.draw(tile, now, here); tile.hs = this.headS; tile.gen = this.gen; tile.wasAnim = here; }
    }
    this.tiles.forEach(function (t) { t.c.style.visibility = t.k < 0 ? 'hidden' : 'visible'; });
  };

  /* collect sample ranges that fall in [y0, y1] */
  Line.prototype.ranges = function (y0, y1, upto) {
    var out = [], cur = null, ch = this.chunks;
    for (var i = 0; i < ch.length; i++) {
      var c = ch[i]; if (c[3] < y0 || c[2] > y1) { cur = null; continue; }
      var a = c[0], b = Math.min(c[1], upto);
      if (b < a) break;
      if (cur && cur[1] >= a - 1) cur[1] = b; else { cur = [Math.max(0, a - 1), b]; out.push(cur); }
    }
    return out;
  };
  Line.prototype.trace = function (ctx, rg, hs, off, jit) {
    var X = this.X, Y = this.Y, NX = this.NX, NY = this.NY, S2 = this.S;
    ctx.beginPath();
    for (var r = 0; r < rg.length; r++) {
      var a = rg[r][0], b = rg[r][1];
      for (var i = a; i <= b; i++) {
        var o = (off || 0) + (jit ? jit(S2[i]) : 0), x = X[i] + NX[i] * o, y = Y[i] + NY[i] * o;
        if (i === a) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      if (hs != null && b === this.hi && hs > S2[b]) { var p = this.ptAtS(hs); ctx.lineTo(p[0], p[1]); }
    }
  };
  Line.prototype.grad = function (ctx, y0, y1, alpha) {
    var g = ctx.createLinearGradient(0, y0, 0, y1), cols = this.cols, bl = this.st.hard ? 10 : 140, a = alpha == null ? 1 : alpha;
    function at(y) { var c = cols[0].c; for (var i = 0; i < cols.length; i++) if (cols[i].y <= y) c = cols[i].c; return c; }
    g.addColorStop(0, rgba(at(y0), a));
    for (var i = 1; i < cols.length; i++) {
      var yb = cols[i].y; if (yb + bl < y0 || yb - bl > y1) continue;
      var t0 = (yb - bl - y0) / (y1 - y0), t1 = (yb + bl - y0) / (y1 - y0);
      if (t0 > 0 && t0 < 1) g.addColorStop(t0, rgba(cols[i - 1].c, a));
      if (t1 > 0 && t1 < 1) g.addColorStop(t1, rgba(cols[i].c, a));
    }
    g.addColorStop(1, rgba(at(y1), a));
    return g;
  };
  Line.prototype.colAt = function (y) { var c = this.cols[0].c; for (var i = 0; i < this.cols.length; i++) if (this.cols[i].y <= y) c = this.cols[i].c; return c; };

  Line.prototype.draw = function (tile, now, here) {
    var ctx = tile.ctx, st = this.st, TH = this.TH, top = tile.k * TH, y0 = top - 80, y1 = top + TH + 80, w = this.w, self = this;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); ctx.clearRect(0, 0, this.vw, TH); ctx.translate(0, -top);
    ctx.lineCap = st.dash && st.dash[0] < 1 ? 'round' : 'round'; ctx.lineJoin = 'round';
    var hs = this.headS, hi = this.idxAtS(hs); this.hi = hi;
    var all = this.ranges(y0, y1, this.n - 1), drawn = this.ranges(y0, y1, hi);
    var g = this.grad(ctx, y0, y1, 1);
    /* the track: the whole route, faint */
    var trA = this.o.track != null ? this.o.track : st.track;
    if (trA > 0 && all.length) {
      ctx.save(); if (st.trackDash) ctx.setLineDash(st.trackDash);
      this.trace(ctx, all); ctx.strokeStyle = rgba(hexRgb(this.o.trackColor), trA); ctx.lineWidth = Math.max(1.5, w * (st.trackW || 0.55)); ctx.stroke(); ctx.restore();
    }
    if (!drawn.length) return;
    var jit = null;
    if (st.marker) jit = function (s) { return Math.sin(s * 0.045) * 1.3 + Math.sin(s * 0.011 + 1.3) * 2.2; };
    if (st.brush) { this.brush(ctx, drawn, hs, g, w); }
    else {
      /* glow: one soft pass on phones, two on larger screens */
      var gl = this.mob && st.glow.length > 1 ? [[st.glow[0][0] * .8, st.glow[0][1] + st.glow[1][1] * .6]] : st.glow;
      for (var i = 0; i < gl.length; i++) { this.trace(ctx, drawn, hs); ctx.strokeStyle = this.grad(ctx, y0, y1, gl[i][1]); ctx.lineWidth = w * gl[i][0]; ctx.stroke(); }
      if (st.shadow) { ctx.save(); ctx.translate(1.2, 1.6); if (st.dash) ctx.setLineDash(st.dash); this.trace(ctx, drawn, hs); ctx.strokeStyle = 'rgba(27,34,64,.28)'; ctx.lineWidth = w; ctx.stroke(); ctx.restore(); }
      if (st.double) { this.trace(ctx, drawn, hs, w * 2.4); ctx.strokeStyle = this.grad(ctx, y0, y1, .35); ctx.lineWidth = Math.max(1, w * .45); ctx.stroke(); }
      ctx.save();
      if (st.dash) ctx.setLineDash(st.dash);
      if (st.marker) { ctx.globalAlpha = .82; }
      if (st.fade) {
        /* a contrail: soft far behind, crisp near the plane */
        var self3 = this;
        [[1e9, .32], [900, .5], [280, .75]].forEach(function (f) {
          var a0 = self3.idxAtS(Math.max(0, hs - f[0])), rr = self3.ranges(y0, y1, hi).map(function (r) { return [Math.max(r[0], a0), r[1]]; }).filter(function (r) { return r[1] >= r[0]; });
          if (!rr.length) return; self3.trace(ctx, rr, hs); ctx.strokeStyle = self3.grad(ctx, y0, y1, f[1]); ctx.lineWidth = w; ctx.stroke();
        });
      } else { this.trace(ctx, drawn, hs, 0, jit); ctx.strokeStyle = st.core < 1 ? this.grad(ctx, y0, y1, st.core) : g; ctx.lineWidth = w; ctx.stroke(); }
      if (st.marker) { this.trace(ctx, drawn, hs, w * .18, function (s) { return Math.sin(s * 0.03 + 2) * 1.6; }); ctx.globalAlpha = .35; ctx.lineWidth = w * .55; ctx.stroke(); }
      ctx.restore();
      if (st.hi > 0) { this.trace(ctx, drawn, hs, -w * .12); ctx.strokeStyle = 'rgba(255,255,255,' + st.hi + ')'; ctx.lineWidth = Math.max(1, w * .28); ctx.stroke(); }
      if (st.flow) this.flow(ctx, drawn, hs, w, now);
      if (st.packets) this.packets(ctx, hs, y0, y1, now, w);
    }
    if (st.pulse && !REDUCE && here) this.pulseRun(ctx, hs, y0, y1, now, w);
    if (st.sparks && !REDUCE && here) this.sparks(ctx, hs, y0, y1, now, w);
    /* the head */
    if (hs < this.L - 1) {
      var p = this.ptAtS(hs); if (p[1] > y0 - 40 && p[1] < y1 + 40) this.head(ctx, p, now, w);
    } else if (this.endXY) { var e = this.endXY; if (e[1] > y0 && e[1] < y1) this.landGlow(ctx, e, now, w); }
  };
  Line.prototype.brush = function (ctx, rg, hs, g, w) {
    /* a calligraphic ribbon: thick on the downstrokes, thin across, tapered at both ends */
    var X = this.X, Y = this.Y, NX = this.NX, NY = this.NY, S2 = this.S, L = hs;
    function wid(i) { var dy = Math.abs(NX[i]); var t = 0.38 + 0.62 * dy; var s = S2[i]; var ta = Math.min(1, s / 140, Math.max(0, L - s) / 90 + 0.12); return w * t * ta; }
    ctx.fillStyle = g;
    for (var r = 0; r < rg.length; r++) {
      var a = rg[r][0], b = rg[r][1]; if (b - a < 1) continue;
      ctx.beginPath();
      for (var i = a; i <= b; i++) { var h = wid(i) / 2; ctx.lineTo(X[i] + NX[i] * h, Y[i] + NY[i] * h); }
      for (var j = b; j >= a; j--) { var h2 = wid(j) / 2; ctx.lineTo(X[j] - NX[j] * h2, Y[j] - NY[j] * h2); }
      ctx.closePath(); ctx.fill();
    }
  };
  Line.prototype.flow = function (ctx, rg, hs, w, now) {
    /* currents moving downstream inside a wide river */
    var t = (now || 0) / 1000;
    ctx.save(); ctx.lineCap = 'round';
    [[-.26, 1.2, .55, [14, 30]], [.18, 1.0, .45, [8, 26]], [.02, .7, .35, [22, 44]]].forEach(function (f, k) {
      ctx.setLineDash(f[3]); ctx.lineDashOffset = -t * (60 + k * 22);
      this.trace(ctx, rg, hs, w * f[0]); ctx.strokeStyle = 'rgba(255,255,255,' + f[2] + ')'; ctx.lineWidth = Math.max(1.2, w * .09 * f[1]); ctx.stroke();
    }, this);
    ctx.restore();
  };
  Line.prototype.packets = function (ctx, hs, y0, y1, now, w) {
    var t = (now || 0) / 1000, gap = 140, sp = 110, off = (t * sp) % gap;
    for (var s = off; s < hs; s += gap) {
      var p = this.ptAtS(s); if (p[1] < y0 || p[1] > y1) continue;
      var c = this.colAt(p[1]);
      ctx.beginPath(); ctx.arc(p[0], p[1], w * 2.2, 0, 7); ctx.fillStyle = rgba(c, .18); ctx.fill();
      ctx.beginPath(); ctx.arc(p[0], p[1], w * .95, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 1.4; ctx.strokeStyle = rgba(c, 1); ctx.stroke();
    }
  };
  Line.prototype.pulseRun = function (ctx, hs, y0, y1, now, w) {
    /* a heartbeat of light that runs down the line into the head */
    var T2 = 2600, t = ((now || 0) % T2) / T2, s0 = this.sAtQ(Math.max(y0, (this.viewTop || 0) - 20)), span = hs - s0; if (span < 60) return;
    var e = t < .82 ? t / .82 : 1, sp = s0 + span * (1 - Math.pow(1 - e, 2.2)), len = 110;
    if (t >= .82) return;
    var a = this.idxAtS(Math.max(0, sp - len)), b = this.idxAtS(sp);
    if (b - a < 2) return;
    var rg = [[a, b]], hiS = this.hi; this.hi = -1;
    var p0 = this.ptAtS(Math.max(0, sp - len)), p1 = this.ptAtS(sp), lg = ctx.createLinearGradient(p0[0], p0[1], p1[0], p1[1]);
    lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(1, 'rgba(255,255,255,.95)');
    this.trace(ctx, rg); ctx.strokeStyle = lg; ctx.lineWidth = w * .7; ctx.stroke();
    this.hi = hiS;
  };
  Line.prototype.sparks = function (ctx, hs, y0, y1, now, w) {
    var t = (now || 0) / 1000;
    for (var k = 0; k < 9; k++) {
      var age = (t * 1.4 + k / 9) % 1, s = hs - 12 - age * 120; if (s < 0) continue;
      var p = this.ptAtS(s); if (p[1] < y0 || p[1] > y1) continue;
      var sx = p[0] + Math.sin(k * 7.3 + t * 3) * (6 + age * 16), sy = p[1] + Math.cos(k * 3.1) * 4;
      ctx.beginPath(); ctx.arc(sx, sy, (1 - age) * w * .55 + .6, 0, 7); ctx.fillStyle = 'rgba(245,190,40,' + (0.9 - age * .9).toFixed(2) + ')'; ctx.fill();
    }
  };
  Line.prototype.head = function (ctx, p, now, w) {
    var st = this.st, t = (now || 0) / 1000, c = this.colAt(p[1]);
    var b = 0; if (st.beat && !REDUCE) { var ph = t % 1.15; b = Math.exp(-Math.pow((ph - .08) / .045, 2)) + .62 * Math.exp(-Math.pow((ph - .27) / .05, 2)); }
    if (st.head === 'orb' || st.head === 'cap') {
      var R = w * (st.head === 'cap' ? .9 : 3.2) * (1 + b * .35);
      if (st.head === 'orb') {
        var rg = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], R * 2.2); rg.addColorStop(0, rgba(c, .42)); rg.addColorStop(1, rgba(c, 0));
        ctx.beginPath(); ctx.arc(p[0], p[1], R * 2.2, 0, 7); ctx.fillStyle = rg; ctx.fill();
        if (st.beat && !REDUCE) { var ring = (t % 1.15) / 1.15; ctx.beginPath(); ctx.arc(p[0], p[1], w * (1.4 + ring * 4.5), 0, 7); ctx.strokeStyle = rgba(c, (1 - ring) * .55); ctx.lineWidth = 1.6; ctx.stroke(); }
        ctx.beginPath(); ctx.arc(p[0], p[1], w * 1.05 * (1 + b * .25), 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = w * .55; ctx.strokeStyle = rgba(c, 1); ctx.stroke();
      }
    } else if (st.head === 'coin') {
      var spin = Math.cos(t * 4.2), r2 = w * 2.6;
      ctx.save(); ctx.translate(p[0], p[1]); ctx.scale(Math.max(.18, Math.abs(spin)), 1);
      var cg = ctx.createLinearGradient(-r2, -r2, r2, r2); cg.addColorStop(0, '#FFE08A'); cg.addColorStop(.5, '#F2B530'); cg.addColorStop(1, '#D9891A');
      ctx.beginPath(); ctx.arc(0, 0, r2, 0, 7); ctx.fillStyle = cg; ctx.fill(); ctx.lineWidth = 1.6; ctx.strokeStyle = '#B86E10'; ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, r2 * .72, 0, 7); ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1.2; ctx.stroke();
      if (Math.abs(spin) > .45) { ctx.fillStyle = '#8A4C06'; ctx.font = '700 ' + Math.round(r2 * 1.15) + 'px DM Sans, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('$', 0, 1); }
      ctx.restore();
    } else if (st.head === 'plane') {
      ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(p[2] + Math.PI / 2);
      var s2 = w * 3.4; ctx.scale(s2 / 12, s2 / 12);
      ctx.beginPath(); ctx.arc(0, 0, 20, 0, 7); ctx.fillStyle = rgba(c, .12); ctx.fill();
      ctx.fillStyle = rgba(c, 1);
      ctx.beginPath(); ctx.moveTo(0, -11); ctx.bezierCurveTo(1.6, -11, 1.8, -8, 1.8, -6); ctx.lineTo(1.8, -2); ctx.lineTo(10, 3); ctx.lineTo(10, 5.5); ctx.lineTo(1.8, 3); ctx.lineTo(1.6, 8); ctx.lineTo(4, 10); ctx.lineTo(4, 11.5); ctx.lineTo(0, 10.6); ctx.lineTo(-4, 11.5); ctx.lineTo(-4, 10); ctx.lineTo(-1.6, 8); ctx.lineTo(-1.8, 3); ctx.lineTo(-10, 5.5); ctx.lineTo(-10, 3); ctx.lineTo(-1.8, -2); ctx.lineTo(-1.8, -6); ctx.bezierCurveTo(-1.8, -8, -1.6, -11, 0, -11); ctx.closePath(); ctx.fill();
      ctx.restore();
    } else if (st.head === 'via') {
      ctx.beginPath(); ctx.arc(p[0], p[1], w * 3.2, 0, 7); ctx.fillStyle = rgba(c, .16); ctx.fill();
      ctx.beginPath(); ctx.arc(p[0], p[1], w * 1.6, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = w * .9; ctx.strokeStyle = rgba(c, 1); ctx.stroke();
    } else if (st.head === 'needle') {
      ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(p[2] + Math.PI / 2);
      ctx.fillStyle = '#9AA0B5'; ctx.beginPath(); ctx.moveTo(0, -2); ctx.lineTo(1.6, 6); ctx.lineTo(1.1, 22); ctx.lineTo(0, 25); ctx.lineTo(-1.1, 22); ctx.lineTo(-1.6, 6); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(0, 18, .6, 2.2, 0, 0, 7); ctx.fill();
      ctx.restore();
    }
  };
  Line.prototype.landGlow = function (ctx, e, now, w) {
    var t = (now || 0) / 1000, c = this.colAt(e[1]), ph = (t % 1.6) / 1.6;
    for (var k = 0; k < 2; k++) { var q = (ph + k * .5) % 1; ctx.beginPath(); ctx.arc(e[0], e[1], 30 + q * 120, 0, 7); ctx.strokeStyle = rgba(c, (1 - q) * .35); ctx.lineWidth = 2; ctx.stroke(); }
  };

  var line = null;
  var api = { $: $, $$: $$, vals: vals, lanes: lanes, named: named, gain: gain, bySize: bySize, byGain: byGain, cur: cur, usd: usd, fmt: fmt, rx: rx, esc: esc, icon: icon, IC: IC, REDUCE: REDUCE, VAL: VAL, TOKYO: TOKYO, countUp: countUp, state: S };

  function init(o) {
    o = o || {};
    bindPick();
    fill();
    reveal();
    if (o.line !== false && $('#v3')) line = new Line(o.line || {});
    api.line = line;
    D.documentElement.classList.add('v3-ready');
  }
  W.V3 = { init: init, scene: SC, api: api, vals: vals, state: S, line: function () { return line; } };
})();
