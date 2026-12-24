/* Our Desk Chatter: the header ticker's program news (assets/fo-chrome.js loads this file on every page).
   - The lines are data, data/desk-chatter.json, written each morning by the desk's daily task after every fact is
     confirmed on the program's own site and passes tools/desk_chatter.py. Nothing is typed into this file.
   - One pill per program, never the same program twice: the newest line each program has from the last 21 days,
     plus any line whose end date is today or later, skipping any whose end date has passed. The order mixes the days and the program groups.
   - If the feed can't be read, or fewer than 3 programs have news, the tips ticker stays as it is.
   - Light or dark by the device's theme. No logo in the strip: the nav's logo sits right above it.
   - The site's own pause button, hover hold, reduced motion and off-screen pause keep working. */
(function () {
"use strict";
var me = document.currentScript;
var BASE = me && me.src ? me.src.replace(/assets\/fo-chatter\.js(?:[?#].*)?$/, "") : "";
var SPEED = +window.FO_CHATTER_SPEED || 93;   /* px a second: 1.5x the tips ticker's 62 */
var WINDOW_DAYS = 21, MIN_PROGRAMS = 3, DAY = 864e5;
var PIL = {E: "Earn", B: "Burn", R: "Return", L: "Learn"};
var MONTH = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
var MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
var NOTE_L2 = "Point transfers are typically irreversible. Always confirm current rates and availability directly with the program before transferring.";
var NOTE_TM = "Not affiliated with, endorsed or sponsored by any bank, airline or hotel program. Program names and logos are trademarks of their owners, shown for identification only.";

/* the two themes. Light uses the site's own beige system (assets/fo-rules.css and the footer card in fo-chrome.js):
   a box is #F3ECDF, a chip on a box #F8F2E7, the warm hairline rgba(110,80,40,.15), small pink on beige #B80F68, the
   chrome's own ink, body and mute text colors, and the pillar colors the page uses on light grounds. Dark is the live
   ink strip, with the live ticker's colors. */
var LIGHT = {
  bg: "#F3ECDF", bg0: "rgba(243,236,223,0)", edge: "rgba(110,80,40,.15)",
  fg: "#4A4550", strong: "#141216", mute: "#6E6776", line: "#2A262E",
  pill: "#F8F2E7", "pill-ring": "rgba(110,80,40,.18)",
  accent: "#B80F68", e: "#107B49", b: "#BB4401", r: "#7149C9", l: "#085884",
  pip: "#141216", "pip-dot": "#DDD9E3", tag: "#6E6776", "tag-ring": "rgba(110,80,40,.36)"
};
var DARK = {
  bg: "#141216", bg0: "rgba(20,18,22,0)", edge: "rgba(20,18,22,0)",
  fg: "#CFCBD6", strong: "#FFFFFF", mute: "#8F8898", line: "#E9E6EE",
  pill: "rgba(255,255,255,.085)", "pill-ring": "rgba(255,255,255,0)",
  accent: "#FA1896", e: "#2EC27E", b: "#FF7A2F", r: "#F0A02C", l: "#37C3DC",
  pip: "#FFFFFF", "pip-dot": "#8B8492", tag: "#BDB7C5", "tag-ring": "rgba(255,255,255,.24)"
};
function decl(t) { return Object.keys(t).map(function (k) { return "--tk-" + k + ":" + t[k]; }).join(";"); }
window.FO_CHATTER_THEME = {light: LIGHT, dark: DARK};

var CSS = ":host{" + decl(LIGHT) + "}\n@media (prefers-color-scheme:dark){:host{" + decl(DARK) + "}}\n" + [
".tick.chat{container-type:inline-size;background:var(--tk-bg);color:var(--tk-fg);box-shadow:inset 0 1px 0 var(--tk-edge),inset 0 -1px 0 var(--tk-edge)}",
".tick.chat b{color:var(--tk-strong)}",
".tick.chat .E{color:var(--tk-e)}.tick.chat .B{color:var(--tk-b)}.tick.chat .R{color:var(--tk-r)}.tick.chat .L{color:var(--tk-l)}",
".tick.chat .tkp{background:linear-gradient(90deg,var(--tk-bg0) 0,var(--tk-bg) 42%);color:var(--tk-mute)}",
".tick.chat .tkp:hover{color:var(--tk-strong)}",
".tick.chat .tr{--capw:222px;gap:12px;padding-left:12px;margin-left:var(--capw);animation-duration:var(--dur,400s);animation-delay:0s;transition:opacity .25s ease}",
".tick.chat.go .tr{animation-duration:var(--dur,400s)}",
".tick.chat .tr.swap{opacity:0}",
/* each line is a message pill: the program's mark as its avatar, the program in the ticker's mono, the line in DM Sans */
".tick.chat span.it{gap:7px;height:24px;padding:0 13px 0 2px;border-radius:999px;background:var(--tk-pill);box-shadow:inset 0 0 0 1px var(--tk-pill-ring)}",
".tick.chat span.lg{display:block;position:relative;flex:none;width:20px;height:20px;border-radius:50%;background:#fff}",
".tick.chat span.lg img{display:block;width:100%;height:100%;border-radius:50%;object-fit:cover}",
".tick.chat span.pip{position:absolute;right:-6px;top:-4px;display:flex;gap:1.5px;align-items:center;padding:2px 2.5px;border-radius:999px;background:var(--tk-pip);box-shadow:0 0 0 1.5px var(--tk-bg)}",
".tick.chat .pip i{display:block;width:2.5px;height:2.5px;border-radius:50%;background:var(--tk-pip-dot)}",
".tick.chat .it.vis .pip i{animation:ckwk 1.25s ease-in-out infinite}",
".tick.chat .it.vis .pip i:nth-child(2){animation-delay:.16s}.tick.chat .it.vis .pip i:nth-child(3){animation-delay:.32s}",
".tick.chat.still .it.vis .pip i{animation-play-state:paused}",
"@keyframes ckwk{0%,60%,100%{transform:translateY(0);opacity:.45}30%{transform:translateY(-1.5px);opacity:1}}",
".tick.chat .it b{margin-left:2px}",
/* nothing in the strip is under the site's 11px floor */
".tick.chat .it em{font-weight:700}",
".tick.chat span.an{font-size:11px;font-weight:500;letter-spacing:.08em;line-height:1;color:var(--tk-tag);padding:3.5px 7px;border-radius:999px;box-shadow:inset 0 0 0 1px var(--tk-tag-ring)}",
".tick.chat span.ln{display:inline;font-family:var(--sans);font-size:12.5px;font-weight:500;letter-spacing:0;text-transform:none;color:var(--tk-line)}",
".tick.chat span.st{margin:0 12px 0 14px}",
".tick.chat .h b{color:var(--tk-accent)}",
".tick.chat .st span.ln{font-family:var(--mono);font-size:11px;font-weight:400;letter-spacing:.1em;text-transform:uppercase;color:var(--tk-fg)}",
".tick.chat .st i{color:var(--tk-mute)}",
".tick.chat .st b.w{color:var(--tk-strong)}",
".tick.chat span.nt{display:inline;margin:0 14px;color:var(--tk-mute);text-transform:none;letter-spacing:.01em;font-size:12px;font-family:'DM Sans Italic','DM Sans',system-ui,sans-serif;font-style:italic!important}",
/* the desk: every line lands here */
".tick.chat .dk{--capw:222px;position:absolute;left:0;top:0;bottom:0;z-index:3;width:var(--capw);display:flex;align-items:center;gap:9px;padding:0 36px 0 14px;background:linear-gradient(90deg,var(--tk-bg) 0,var(--tk-bg) calc(100% - 30px),var(--tk-bg0) 100%);pointer-events:none}",
".tick.chat span.dkl{display:grid;align-items:center;justify-items:start}",
/* the label and the date share one slot: the date shows 5s in every 15s */
".tick.chat .dkl>span.dkw,.tick.chat .dkl>i{grid-area:1/1;transition:opacity .4s ease}",
".tick.chat .dkl>i{opacity:0;white-space:nowrap}",
".tick.chat .dk.dt .dkl>span.dkw{opacity:0}",
".tick.chat .dk.dt .dkl>i{opacity:1}",
".tick.chat span.dkw{gap:.7em}",
".tick.chat .dkl b{color:var(--tk-accent)}",
".tick.chat .dkl i{color:var(--tk-mute)}",
".tick.chat span.dks{margin-left:auto;gap:0}",
".tick.chat .dks span.lg{width:16px;height:16px;margin-left:-5px;box-shadow:0 0 0 1.5px var(--tk-bg)}",
".tick.chat .dks span.lg:first-child{margin-left:0}",
".tick.chat .dks span.lg:nth-last-child(3){opacity:.5}",
".tick.chat .dks span.lg:nth-last-child(2){opacity:.75}",
".tick.chat .dks span.lg:last-child{box-shadow:0 0 0 1.5px #FA1896}",
".tick.chat .dks span.lg.in{animation:dkin .42s cubic-bezier(.2,.8,.2,1.2) both}",
"@keyframes dkin{from{opacity:0;transform:translateX(12px) scale(.6)}to{opacity:1;transform:none}}",
".tick.chat .dks span.ck{display:none;position:absolute;right:-5px;top:-4px;width:9px;height:9px;border-radius:50%;background:#FA1896;box-shadow:0 0 0 1.5px var(--tk-bg)}",
".tick.chat .dks span.lg:last-child span.ck{display:block}",
".tick.chat .dks span.ck::after{content:\"\";position:absolute;left:3.1px;top:1.4px;width:2px;height:4px;border:solid #fff;border-width:0 1.3px 1.3px 0;transform:rotate(45deg)}",
"@container (max-width:1000px){.tick.chat .tr{--capw:222px}.tick.chat .dk{--capw:222px}}",
/* phones: the name stacks in 2 lines (the site's 11px floor holds), so the lines keep most of the strip */
"@container (max-width:520px){.tick.chat .tr{--capw:152px}.tick.chat .dk{--capw:152px;padding:0 30px 0 12px}.tick.chat span.dkw{flex-direction:column;align-items:flex-start;gap:0;line-height:12px}.tick.chat .dkl>i{display:flex;flex-direction:column;align-items:flex-start;line-height:12px}.tick.chat .dkl>i .dsp{display:none}}",
"@media (prefers-reduced-motion:reduce){.tick.chat .it.vis .pip i,.tick.chat .dks span.lg.in{animation:none}.tick.chat .tr,.tick.chat .dkl>span.dkw,.tick.chat .dkl>i{transition:none}}"
].join("\n");

function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return {"&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;"}[c]; }); }
function day(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ""); return m ? new Date(+m[1], m[2] - 1, +m[3]).getTime() : NaN; }
function fmt(t, year) { var d = new Date(t); return MON[d.getMonth()] + " " + d.getDate() + (year ? ", " + d.getFullYear() : ""); }
function dash(t) { var d = new Date(t); return '<span>' + MONTH[d.getMonth()] + '</span><span class="dsp">-</span><span>' + d.getDate() + "-" + d.getFullYear() + "</span>"; }   /* the desk label: December-2-2026, two lines on phones */
function range(a, b) {
  if (a === b) return fmt(a, true);
  var ya = new Date(a).getFullYear(), yb = new Date(b).getFullYear();
  return fmt(a, ya !== yb) + " to " + fmt(b, true);
}

/* the newest live line for each program: one pill per program */
function pick(feed, today) {
  var oldest = today - (WINDOW_DAYS - 1) * DAY, best = {};
  (feed.lines || []).forEach(function (l) {
    var p = feed.programs && feed.programs[l.program], d = day(l.date), e = l.ends ? day(l.ends) : NaN;
    if (!p || !p.f || !PIL[l.pillar] || !l.text || isNaN(d) || d > today || e < today) return;
    if (d < oldest && !(l.ends && !isNaN(e) && e >= today)) return;
    var cur = best[l.program];
    if (!cur || l.date > cur.date) best[l.program] = l;
  });
  return Object.keys(best).map(function (k) { return best[k]; });
}
/* newest day first, taking one line from each day in turn so the week mixes, and never two neighbors from the same
   program group when another is waiting */
function order(lines, programs) {
  var groups = {}, out = [], prev = null;
  lines.forEach(function (l) { (groups[l.date] = groups[l.date] || []).push(l); });
  var dates = Object.keys(groups).sort().reverse();
  dates.forEach(function (d) { groups[d].sort(function (a, b) { return a.program - b.program; }); });
  while (out.length < lines.length) {
    dates.forEach(function (d) {
      var g = groups[d]; if (!g.length) return;
      var j = 0;
      for (var i = 0; i < g.length; i++) if (programs[g[i].program].c !== prev) { j = i; break; }
      var l = g.splice(j, 1)[0];
      out.push(l); prev = programs[l.program].c;
    });
  }
  return out;
}

function logo(p) { return BASE + "img/hero/prog/" + encodeURIComponent(p.f) + ".jpg"; }
function pill(l, p, dup) {
  return '<span class="it" data-id="' + esc(l.program) + '"' + (dup ? ' aria-hidden="true"' : "") + '>' +
    '<span class="lg"><img src="' + logo(p) + '" alt="" width="20" height="20" decoding="async"><span class="pip" aria-hidden="true"><i></i><i></i><i></i></span></span>' +
    '<b>' + esc(p.n) + '</b><em class="' + l.pillar + '">' + PIL[l.pillar] + '</em>' + (l.announced ? '<span class="an">Announced</span>' : "") +
    '<span class="ln">' + esc(l.text) + '</span></span>';
}
function sequence(lines, programs, stamp, dup) {
  var a = dup ? ' aria-hidden="true"' : "", at = Math.min(6, Math.ceil(lines.length / 2));
  var out = '<span class="h st"' + a + '><span class="ln">' + stamp + '</span></span>';
  lines.forEach(function (l, k) {
    out += pill(l, programs[l.program], dup);
    if (k === at - 1) out += '<span class="nt"' + a + '>' + NOTE_L2 + '</span>';
  });
  return out + '<span class="nt"' + a + '>' + NOTE_TM + '</span>';
}
function upper(arr, v) { var lo = 0, hi = arr.length; while (lo < hi) { var m = (lo + hi) >> 1; if (arr[m] <= v) lo = m + 1; else hi = m; } return lo; }

function mount(tick, sr, feed) {
  var today = new Date(); today = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
  var programs = feed.programs, lines = order(pick(feed, today), programs);
  if (lines.length < MIN_PROGRAMS) return;
  var days = lines.map(function (l) { return day(l.date); });
  var stamp = '<b class="w">' + lines.length + ' programs</b> <i>&middot;</i> ' + range(Math.min.apply(null, days), Math.max.apply(null, days));
  var tr = tick.querySelector(".tr");
  var st = document.createElement("style"); st.id = "fo-chatter"; st.textContent = CSS; sr.appendChild(st);
  tr.classList.add("swap");
  tick.classList.add("chat"); tick.setAttribute("aria-label", "Our Desk Chatter");
  var dk = document.createElement("div"); dk.className = "dk"; dk.setAttribute("aria-hidden", "true");
  dk.innerHTML = '<span class="dkl"><span class="dkw"><b>Our Desk</b><b>Chatter</b></span><i>' + dash(Math.max.apply(null, days)) + '</i></span><span class="dks"></span>';
  tick.insertBefore(dk, tr);
  (function rotate() { setTimeout(function () { dk.classList.add("dt"); setTimeout(function () { dk.classList.remove("dt"); rotate(); }, 5000); }, 10000); })();   /* label 10s, date 5s */
  tr.innerHTML = sequence(lines, programs, stamp, false) + sequence(lines, programs, stamp, true);
  var dks = dk.querySelector(".dks"), n = tr.children.length / 2, filers = [], both = [];
  for (var i = 0; i < tr.children.length; i++) { var el = tr.children[i]; if (el.dataset.id) { both.push(el); if (i < n) filers.push(el); } }
  var lefts = [], capEdge = 0, last = -2, raf = 0, inView = true;

  function push(pid, anim) {
    var c = document.createElement("span");
    c.className = "lg" + (anim ? " in" : "");
    c.innerHTML = '<img src="' + logo(programs[pid]) + '" alt=""><span class="ck"></span>';
    dks.appendChild(c);
    while (dks.children.length > 3) dks.removeChild(dks.firstChild);
  }
  /* the date takes exactly the width of "Our Desk Chatter", whatever the month: its letter spacing is set to fit */
  var dkw = dk.querySelector(".dkw"), dt = dk.querySelector(".dkl>i");
  function spread(el, want) {
    el.style.letterSpacing = "";
    var have = el.getBoundingClientRect().width, n = el.textContent.length;
    if (!want || !have || !n) return;
    el.style.letterSpacing = ((parseFloat(getComputedStyle(el).letterSpacing) || 0) + (want - have) / n).toFixed(2) + "px";
  }
  function fit() {
    var want = dkw.getBoundingClientRect().width, parts = dt.children;
    for (var k = 0; k < parts.length; k++) parts[k].style.letterSpacing = "";
    dt.style.letterSpacing = "";
    if (getComputedStyle(dkw).flexDirection === "column") { spread(parts[0], want); spread(parts[2], want); }   /* phones: each of the two lines */
    else spread(dt, want);
  }
  function measure() {
    var half = tr.offsetWidth / 2; if (!half) return;
    tr.style.setProperty("--dur", (half / SPEED).toFixed(2) + "s");
    var base = tr.getBoundingClientRect().left;
    lefts = both.map(function (el) { return el.getBoundingClientRect().left - base; });
    capEdge = dk.offsetWidth - 52;   /* where a pill's mark slides under the desk */
    fit();
  }
  function frame() {
    raf = requestAnimationFrame(frame);
    if (!lefts.length) return;
    var at = tr.getBoundingClientRect().left - tick.getBoundingClientRect().left;
    var c = upper(lefts, capEdge - at), cur = c === 0 ? -1 : (c - 1) % filers.length;
    if (cur !== last) { if (last !== -2 && cur >= 0) push(filers[cur].dataset.id, true); last = cur; }
  }
  function run() { cancelAnimationFrame(raf); if (inView) raf = requestAnimationFrame(frame); }

  filers.slice(-3).forEach(function (el) { push(el.dataset.id, false); });
  measure();
  window.FO_CHATTER_SPEED_SET = function (px) { SPEED = +px || SPEED; measure(); };   /* for a review page; the site never calls it */
  requestAnimationFrame(function () { tr.classList.remove("swap"); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  window.addEventListener("load", measure);
  window.addEventListener("resize", measure);
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle("vis", e.isIntersecting); }); }, {root: tick});
    both.forEach(function (el) { io.observe(el); });
    new IntersectionObserver(function (es) { inView = es[0].isIntersecting; run(); }).observe(tick);
  }
  run();
}

/* the header is drawn by fo-chrome.js; wait for its ticker, then for the feed */
var feedP = (window.fetch ? fetch(BASE + "data/desk-chatter.json", {cache: "no-cache"}).then(function (r) { return r.ok ? r.json() : null; }) : Promise.resolve(null))
  .catch(function () { return null; });
(function wait(n) {
  var host = document.getElementById("fo-header"), sr = host && host.shadowRoot, tick = sr && sr.querySelector(".tick");
  if (!tick || !tick.querySelector(".tr")) { if (n < 300) requestAnimationFrame(function () { wait(n + 1); }); return; }
  feedP.then(function (feed) {
    if (!feed || feed.schema !== 1 || !feed.programs || !Array.isArray(feed.lines) || tick.classList.contains("chat")) return;
    try { mount(tick, sr, feed); } catch (e) { /* the tips ticker stays */ }
  });
})(0);
})();
