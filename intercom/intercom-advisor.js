/* Intercom Website Advisor — Interactive Prototype (Directions A, B, C)
   Design review only · Synthetic scenarios · Zero network sends or lead capture */
(function () {
  "use strict";

  var NBH = "\u2011"; // non-breaking hyphen for short compound words
  var SUB_FEE = 550;

  var URLS = {
    calc: "https://firstofficer.upnonstop.com/calculator.html",
    how: "https://firstofficer.upnonstop.com/product.html#how",
    book: "https://firstofficer.upnonstop.com/book.html"
  };

  function fmtUSD(n) {
    return "$" + Math.round(n).toLocaleString("en-US");
  }
  function fmtPct(n) {
    return (Math.round(n * 100) / 100).toFixed(2).replace(/\.00$/, "") + "%";
  }
  function esc(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function readHomepageContext() {
    var tradeEl = document.querySelector('[data-v="tradeA"]');
    var spEl = document.querySelector('[data-v="sp"]');
    var tradeText = tradeEl ? tradeEl.textContent.trim() : "a contracting business";
    var spText = spEl ? spEl.textContent.trim() : "$75,000";
    var spNum = parseInt(spText.replace(/[^0-9]/g, ""), 10) || 75000;
    return { tradeText: tradeText, spText: spText, spNum: spNum };
  }

  var state = {
    dir: "A", // A | B | C
    open: false,
    reviewHidden: false,
    whyOpen: false,
    step: "launcher", // launcher | m1 | m2 | m3 | m4 | m5
    // Live session numbers
    confirmedExample: false,
    tradeLabel: "Contracting (page example)",
    totalSpend: 75000,
    cardSpend: 75000,
    hasSplitSpend: false,
    ratePct: 2.0,
    supplierInvoice: 20000,
    supplierFeePct: 3.0,
    hasSupplierFee: false,
    hasJapan: false,
    japanFlex: "",
    hasDiy: false,
    goals: [],
    goalsSkipped: false,
    summaryShown: false,
    followupChecked: false,
    emailSentSynthetic: false,
    copiedSummary: false,
    ribbonExpanded: false,
    whisperKicker: "On this page",
    whisperText: "Page shows contracting at $75,000/mo. Check your break" + NBH + "even?",
    messages: []
  };

  function calcMetrics() {
    var card = state.cardSpend;
    var rate = state.ratePct / 100;
    var current = card * rate;
    var needed = current + SUB_FEE;
    var breakevenPct = card > 0 ? (needed / card) * 100 : 0;
    var invFee = state.supplierInvoice * (state.supplierFeePct / 100);
    var invBack = state.supplierInvoice * rate;
    var invDiff = invFee - invBack;
    return {
      card: card,
      current: current,
      needed: needed,
      breakevenPct: breakevenPct,
      invFee: invFee,
      invBack: invBack,
      invDiff: invDiff
    };
  }

  /* ==================== DOM BUILD ==================== */
  function buildUI() {
    var params = new URLSearchParams(window.location.search);
    if (params.get("review") === "0") state.reviewHidden = true;
    var dirParam = (params.get("dir") || "").toUpperCase();
    if (dirParam === "A" || dirParam === "B" || dirParam === "C") state.dir = dirParam;

    // 1. Collapsible Light-Mode Review Bar (inserted at very top of body, in-flow)
    var bar = document.createElement("aside");
    bar.className = "ic-review-bar";
    bar.id = "ic-review-bar";
    bar.setAttribute("aria-label", "Intercom design review controls");
    bar.hidden = state.reviewHidden;
    bar.innerHTML =
      '<div class="ic-review-inner">' +
        '<span class="ic-review-tag"><span class="ic-review-dot"></span>Intercom Design Preview · Synthetic Only</span>' +
        '<span class="ic-review-sep" aria-hidden="true"></span>' +
        '<div class="ic-review-group" role="group" aria-label="Design direction">' +
          '<button type="button" class="ic-rbtn" data-dir="A">A · Quiet Desk Rail (Rec.)</button>' +
          '<button type="button" class="ic-rbtn" data-dir="B">B · Live Ledger Split</button>' +
          '<button type="button" class="ic-rbtn" data-dir="C">C · Context Whisper Dock</button>' +
        '</div>' +
        '<span class="ic-review-sep" aria-hidden="true"></span>' +
        '<div class="ic-review-group" role="group" aria-label="Walkthrough moments">' +
          '<button type="button" class="ic-rbtn" data-jump="launcher">Launcher</button>' +
          '<button type="button" class="ic-rbtn" data-jump="m1">1. Worth it?</button>' +
          '<button type="button" class="ic-rbtn" data-jump="m2">2. HVAC + 3% fee</button>' +
          '<button type="button" class="ic-rbtn" data-jump="m3">3. Japan seats</button>' +
          '<button type="button" class="ic-rbtn" data-jump="m4">4. Why not DIY?</button>' +
          '<button type="button" class="ic-rbtn" data-jump="m5">5. Summary + Follow' + NBH + 'up</button>' +
          '<button type="button" class="ic-rbtn ic-rbtn-ghost" data-action="reset">Reset</button>' +
        '</div>' +
        '<div class="ic-review-actions">' +
          '<button type="button" class="ic-rbtn" data-action="toggle-why" aria-expanded="false">Why Direction A</button>' +
          '<button type="button" class="ic-rbtn ic-rbtn-ghost" data-action="hide-review">Hide review bar</button>' +
        '</div>' +
      '</div>' +
      '<div class="ic-why-drawer" id="ic-why-drawer" hidden>' +
        '<div class="ic-why-grid">' +
          '<div class="ic-why-card is-rec">' +
            '<span class="ic-why-badge">Recommended · Direction A</span>' +
            '<h4>Quiet Desk Rail</h4>' +
            '<p>Judged by whether an SMB owner can explain the value and make a decision without founder help. A single warm' + NBH + 'white 376px rail keeps the math inside the conversation with inline rate pills, preserves full homepage visibility on desktop and mobile, and reads like a calm desk note rather than a dashboard.</p>' +
          '</div>' +
          '<div class="ic-why-card">' +
            '<h4>Direction B · Live Ledger Split</h4>' +
            '<p>Great for analytical owners who want a pinned running scratchpad beside the thread on desktop (collapsing into a compact numbers ribbon on mobile). Slightly wider footprint (612px desktop), so it works best as an optional expanded view rather than the default first impression.</p>' +
          '</div>' +
          '<div class="ic-why-card">' +
            '<h4>Direction C · Context Whisper Dock</h4>' +
            '<p>Lightest visual footprint while scrolling, pairing a section' + NBH + 'aware whisper pill with the stationary logo mark and collapsible math accordions inside chat. High discovery, though folding numbers into accordions adds one extra tap when comparing break' + NBH + 'even math.</p>' +
          '</div>' +
          '<div class="ic-why-card">' +
            '<h4>Decision Standard</h4>' +
            '<p>All three directions enforce 100% light surfaces, plain' + NBH + 'English automation disclosure, exact break' + NBH + 'even and 3% fee math, separate itinerary/subscription disclosures, honest DIY guidance, an unchecked one' + NBH + 'time follow' + NBH + 'up, and a no' + NBH + 'email path.</p>' +
          '</div>' +
        '</div>' +
      '</div>';

    document.body.insertBefore(bar, document.body.firstChild);

    // Restore review bar chip
    var restore = document.createElement("button");
    restore.type = "button";
    restore.className = "ic-review-restore";
    restore.id = "ic-review-restore";
    restore.textContent = "Show review bar";
    restore.hidden = !state.reviewHidden;
    document.body.appendChild(restore);

    // 2. Floating Intercom Root
    var root = document.createElement("div");
    root.className = "ic-root";
    root.id = "ic-root";
    root.setAttribute("data-ic-dir", state.dir);
    root.innerHTML =
      '<div class="ic-launcher-wrap" id="ic-launcher-wrap">' +
        '<button type="button" class="ic-resume-pill" id="ic-resume-pill" hidden>' +
          '<span class="ic-resume-dot"></span><span>Resume desk chat</span>' +
        '</button>' +
        '<button type="button" class="ic-whisper" id="ic-whisper" aria-label="Open First Officer advisor">' +
          '<span>' +
            '<span class="ic-whisper-kicker" id="ic-whisper-kicker">On this page</span>' +
            '<span class="ic-whisper-text" id="ic-whisper-text">' + esc(state.whisperText) + '</span>' +
          '</span>' +
        '</button>' +
        '<button type="button" class="ic-launcher" id="ic-launcher" aria-label="Open First Officer rewards desk">' +
          '<span class="ic-launcher-ring" aria-hidden="true"></span>' +
          '<span class="ic-launcher-plate" aria-hidden="true"></span>' +
          '<img class="ic-launcher-mark" src="img/fo-av.png" alt="First Officer" width="30" height="40">' +
          '<span class="ic-launcher-dots" aria-hidden="true"><span></span><span></span><span></span></span>' +
        '</button>' +
      '</div>' +
      '<section class="ic-panel" id="ic-panel" role="dialog" aria-modal="false" aria-label="First Officer — Your business’s rewards desk" hidden>' +
        '<header class="ic-head">' +
          '<div class="ic-head-brand">' +
            '<img class="ic-head-av" src="img/fo-av.png" alt="" width="26" height="35">' +
            '<div class="ic-head-titles">' +
              '<span class="ic-head-title">First Officer</span>' +
              '<span class="ic-head-sub">Your business’s rewards desk</span>' +
            '</div>' +
          '</div>' +
          '<div class="ic-head-btns">' +
            '<button type="button" class="ic-icon-btn" id="ic-btn-reset" title="Start over" aria-label="Start over">' +
              '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>' +
            '</button>' +
            '<button type="button" class="ic-icon-btn" id="ic-btn-min" title="Minimize chat (keeps history)" aria-label="Minimize chat">' +
              '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M5 12h14"/></svg>' +
            '</button>' +
          '</div>' +
        '</header>' +
        '<div class="ic-body-wrap">' +
          '<div class="ic-main-col">' +
            '<div class="ic-ledger-ribbon" id="ic-ledger-ribbon">' +
              '<button type="button" class="ic-ribbon-toggle" id="ic-ribbon-toggle" aria-expanded="false">' +
                '<span>Live Ledger</span>' +
                '<span class="ic-ribbon-pill" id="ic-ribbon-summary">$75K · $1,500 vs $2,050</span>' +
              '</button>' +
              '<div class="ic-ribbon-body" id="ic-ribbon-body" hidden></div>' +
            '</div>' +
            '<div class="ic-thread" id="ic-thread" aria-live="polite"></div>' +
            '<form class="ic-composer" id="ic-composer" autocomplete="off">' +
              '<input type="text" id="ic-input" placeholder="Ask about your spend, fees, or trips..." aria-label="Type your question">' +
              '<button type="submit" class="ic-send-btn">Ask</button>' +
            '</form>' +
          '</div>' +
          '<aside class="ic-ledger-col" id="ic-ledger-col" aria-label="Live math ledger"></aside>' +
        '</div>' +
      '</section>';

    document.body.appendChild(root);

    bindEvents();
    observeHomepageSections();
    bindVisualViewport();
    seedWelcome();
    syncUI();
  }

  /* ==================== MESSAGES & MOMENTS ==================== */
  function seedWelcome() {
    var ctx = readHomepageContext();
    state.totalSpend = ctx.spNum;
    state.cardSpend = ctx.spNum;
    state.tradeLabel = ctx.tradeText + " (page example)";
    state.hasSplitSpend = false;
    state.confirmedExample = false;
    state.ratePct = 2.0;
    state.hasSupplierFee = false;
    state.hasJapan = false;
    state.japanFlex = "";
    state.hasDiy = false;
    state.goals = [];
    state.goalsSkipped = false;
    state.summaryShown = false;
    state.followupChecked = false;
    state.emailSentSynthetic = false;
    state.copiedSummary = false;
    state.messages = [
      {
        id: "welcome",
        role: "bot",
        type: "welcome",
        ctx: ctx
      }
    ];
  }

  function pushUser(text) {
    state.messages.push({ id: "u-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6), role: "user", text: text });
  }

  function pushBot(msg) {
    msg.id = msg.id || ("b-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6));
    msg.role = "bot";
    state.messages.push(msg);
  }

  function runMoment1(skipUser) {
    var ctx = readHomepageContext();
    if (!state.hasSplitSpend && !state.confirmedExample) {
      state.totalSpend = ctx.spNum;
      state.cardSpend = ctx.spNum;
      state.tradeLabel = ctx.tradeText + " (page example)";
    }
    if (!skipUser) pushUser("Is this worth it for my shop?");
    pushBot({ type: "moment1", ctx: ctx });
    state.step = "m1";
    renderThread(true);
    syncUI();
  }

  function runMoment2a(skipUser) {
    state.tradeLabel = "HVAC";
    state.totalSpend = 80000;
    state.cardSpend = 42000;
    state.hasSplitSpend = true;
    state.confirmedExample = true;
    if (!skipUser) pushUser("I run HVAC. We spend $80K but only $42K goes on cards.");
    pushBot({ type: "moment2a" });
    state.step = "m2";
    renderThread(true);
    syncUI();
  }

  function runMoment2b(skipUser) {
    state.hasSupplierFee = true;
    state.supplierInvoice = 20000;
    state.supplierFeePct = 3.0;
    if (!skipUser) pushUser("My supplier charges 3%.");
    pushBot({ type: "moment2b" });
    state.step = "m2";
    renderThread(true);
    syncUI();
  }

  function runMoment3(skipUser) {
    state.hasJapan = true;
    if (!skipUser) pushUser("Four of us want Japan next summer. What if the seats never open?");
    pushBot({ type: "moment3" });
    state.step = "m3";
    renderThread(true);
    syncUI();
  }

  function runMoment4(skipUser) {
    state.hasDiy = true;
    if (!skipUser) pushUser("Why not pay once and let my office manager handle it?");
    pushBot({ type: "moment4" });
    state.step = "m4";
    renderThread(true);
    syncUI();
  }

  function runMoment5(skipUser) {
    state.summaryShown = true;
    if (!skipUser) pushUser("Show my summary and options.");
    pushBot({ type: "moment5" });
    state.step = "m5";
    renderThread(true);
    syncUI();
  }

  function jumpToStep(target) {
    if (target === "launcher") {
      state.open = false;
      state.step = "launcher";
      syncUI();
      return;
    }
    seedWelcome();
    state.open = true;
    if (target === "m1") {
      runMoment1(false);
    } else if (target === "m2") {
      runMoment1(false);
      runMoment2a(false);
      runMoment2b(false);
    } else if (target === "m3") {
      runMoment2a(false);
      runMoment3(false);
    } else if (target === "m4") {
      runMoment2a(false);
      runMoment4(false);
    } else if (target === "m5") {
      runMoment2a(false);
      runMoment2b(false);
      runMoment3(false);
      runMoment5(false);
    }
  }

  /* ==================== FREE-TEXT HANDLER ==================== */
  function handleFreeText(raw) {
    var text = raw.trim();
    if (!text) return;
    var low = text.toLowerCase();
    pushUser(text);

    // Match core moments if typed naturally
    if (/worth it|break.?even|75k|75,000/.test(low) && !/hvac|80k|42k/.test(low)) {
      runMoment1(true);
      return;
    }
    if (/hvac|80k|80,000/.test(low) && /42k|42,000/.test(low)) {
      runMoment2a(true);
      return;
    }
    if (/supplier|3%|surcharge|processing fee/.test(low)) {
      runMoment2b(true);
      return;
    }
    if (/japan|tokyo|seats|summer|award/.test(low)) {
      runMoment3(true);
      return;
    }
    if (/office manager|pay once|diy|myself|ourselves/.test(low)) {
      runMoment4(true);
      return;
    }
    if (/summary|recap|email|book|copy/.test(low)) {
      runMoment5(true);
      return;
    }

    // Parse custom spend or rate from free text (e.g., "$60k on cards at 2.5%")
    var rateMatch = text.match(/(\d+(?:\.\d+)?)\s*%/);
    var spendMatches = [...text.matchAll(/\$?\s*(\d{1,3}(?:,\d{3})+|\d+(?:\.\d+)?)\s*(k)?\b/gi)];
    var parsedSpends = spendMatches
      .map(function (m) {
        var val = parseFloat(m[1].replace(/,/g, ""));
        if (m[2]) val *= 1000;
        return val;
      })
      .filter(function (v) { return v >= 5000 && v <= 5000000; });

    if (parsedSpends.length > 0 || rateMatch) {
      if (parsedSpends.length >= 2) {
        state.totalSpend = Math.max(parsedSpends[0], parsedSpends[1]);
        state.cardSpend = Math.min(parsedSpends[0], parsedSpends[1]);
        state.hasSplitSpend = true;
        state.confirmedExample = true;
        state.tradeLabel = "Your shop (custom)";
      } else if (parsedSpends.length === 1) {
        state.totalSpend = parsedSpends[0];
        state.cardSpend = parsedSpends[0];
        state.hasSplitSpend = false;
        state.confirmedExample = true;
        state.tradeLabel = "Your shop (custom)";
      }
      if (rateMatch) {
        var r = parseFloat(rateMatch[1]);
        if (r > 0 && r <= 10) state.ratePct = r;
      }
      pushBot({ type: "customMath" });
      renderThread(true);
      syncUI();
      return;
    }

    // General helpful plain-English answer
    pushBot({
      type: "general",
      text:
        "Good question. Everything here comes back to your real card" + NBH + "eligible spend and whether the incremental return clears " +
        fmtUSD(SUB_FEE) + "/month before other costs. You can type your monthly card spend (like “$60k on cards at 2%”), check a supplier fee, or jump to your summary below."
    });
    renderThread(true);
    syncUI();
  }

  /* ==================== RENDERING ==================== */
  function wrapMathCard(title, tagText, tagClass, innerHtml) {
    if (state.dir === "C") {
      return (
        '<details class="ic-details" open>' +
          '<summary><span>' + esc(title) + '</span><span class="ic-card-tag ' + (tagClass || "") + '">' + esc(tagText) + '</span></summary>' +
          innerHtml +
        '</details>'
      );
    }
    return (
      '<div class="ic-card">' +
        '<div class="ic-card-head">' +
          '<span class="ic-card-title">' + esc(title) + '</span>' +
          '<span class="ic-card-tag ' + (tagClass || "") + '">' + esc(tagText) + '</span>' +
        '</div>' +
        innerHtml +
      '</div>'
    );
  }

  function renderRateControls() {
    var presets = [1.5, 2, 2.5, 3];
    var pills = presets
      .map(function (r) {
        var on = Math.abs(state.ratePct - r) < 0.01 ? " is-on" : "";
        return '<button type="button" class="ic-pill' + on + '" data-rate="' + r + '">' + r + '%</button>';
      })
      .join("");
    return (
      '<div class="ic-controls">' +
        '<span class="ic-ctrl-label">Test your current return rate (live math):</span>' +
        '<div class="ic-pills">' +
          pills +
          '<label class="ic-custom-rate" aria-label="Custom return rate percent">' +
            '<input type="number" step="0.1" min="0.5" max="8" value="' + state.ratePct + '" data-custom-rate>' +
            '<span>%</span>' +
          '</label>' +
        '</div>' +
      '</div>'
    );
  }

  function renderBotMessage(m) {
    var met = calcMetrics();

    if (m.type === "welcome") {
      var ctx = m.ctx || readHomepageContext();
      return (
        '<div class="ic-bubble">' +
          '<p>Welcome to the desk. Want to check whether First Officer clears its ' + fmtUSD(SUB_FEE) + '/month flat fee on your real numbers?</p>' +
          '<p>The page behind us is currently showing <strong>' + esc(ctx.tradeText) + '</strong> at <strong>' + esc(ctx.spText) + '/month</strong> as an example — we never assume that’s your shop.</p>' +
          '<span class="ic-disclosure">Automated desk guide: I run transparent break' + NBH + 'even math, flag when DIY or cash' + NBH + 'back wins, and never collect real leads in this preview.</span>' +
        '</div>' +
        '<div class="ic-chips">' +
          '<button type="button" class="ic-chip" data-moment="m1">Is this worth it for my shop?</button>' +
          '<button type="button" class="ic-chip" data-moment="m2a">I run HVAC. We spend $80K but only $42K goes on cards.</button>' +
          '<button type="button" class="ic-chip" data-moment="m3">Four of us want Japan next summer. What if the seats never open?</button>' +
          '<button type="button" class="ic-chip" data-moment="m4">Why not pay once and let my office manager handle it?</button>' +
        '</div>'
      );
    }

    if (m.type === "moment1") {
      var cardBody =
        '<div class="ic-kv"><span>Example card spend</span><strong>' + fmtUSD(state.cardSpend) + '/month</strong></div>' +
        '<div class="ic-kv"><span>Current return at ' + fmtPct(state.ratePct) + '</span><strong>' + fmtUSD(met.current) + '/month</strong></div>' +
        '<div class="ic-kv is-hi"><span>Total value needed to cover $550 monthly</span><strong>' + fmtUSD(met.needed) + '/month</strong></div>' +
        '<div class="ic-kv is-hi"><span>Effective rate needed (before other costs)</span><strong>about ' + fmtPct(met.breakevenPct) + '</strong></div>' +
        renderRateControls();

      return (
        '<div class="ic-bubble">' +
          '<p>First, let’s confirm your numbers rather than assuming the page example. The homepage currently shows <strong>contracting at $75,000/month</strong> — want to use that example or edit it to your own card spend?</p>' +
          '<div class="ic-inline-edit">' +
            '<button type="button" class="ic-btn-sm' + (state.confirmedExample ? " is-primary" : "") + '" data-confirm-75k>' +
              (state.confirmedExample ? "Confirmed: " + fmtUSD(state.cardSpend) + "/mo" : "Use $75,000 example") +
            '</button>' +
            '<input type="number" class="ic-inline-input" step="1000" min="5000" max="500000" value="' + state.cardSpend + '" data-edit-spend aria-label="Edit monthly card spend">' +
            '<button type="button" class="ic-btn-sm" data-apply-spend>Update spend</button>' +
          '</div>' +
          wrapMathCard("Break" + NBH + "even math", "Before other costs", "", cardBody) +
        '</div>' +
        '<div class="ic-chips">' +
          '<button type="button" class="ic-chip" data-moment="m2a">I run HVAC. We spend $80K but only $42K goes on cards.</button>' +
          '<button type="button" class="ic-chip" data-moment="m5">Build my summary</button>' +
        '</div>'
      );
    }

    if (m.type === "moment2a") {
      var hvacCard =
        '<div class="ic-kv"><span>Total monthly spend (kept separate)</span><strong>' + fmtUSD(state.totalSpend) + '/month</strong></div>' +
        '<div class="ic-kv"><span>Card' + NBH + 'eligible monthly spend</span><strong>' + fmtUSD(state.cardSpend) + '/month</strong></div>' +
        '<div class="ic-kv"><span>Current return at ' + fmtPct(state.ratePct) + '</span><strong>' + fmtUSD(met.current) + '/month</strong></div>' +
        '<div class="ic-kv is-hi"><span>Monthly break' + NBH + 'even (+$550 fee)</span><strong>' + fmtUSD(met.needed) + '/month (' + fmtPct(met.breakevenPct) + ')</strong></div>' +
        renderRateControls();

      return (
        '<div class="ic-bubble">' +
          '<p>Got it — we keep <strong>both numbers separate</strong>: <strong>$80,000</strong> total monthly spend, and <strong>$42,000</strong> that actually goes on cards. We never inflate break' + NBH + 'even math with the $38,000 that stays off cards.</p>' +
          wrapMathCard("HVAC split" + NBH + "spend math", "Card spend only", "", hvacCard) +
          '<p style="margin-top:7px;">Do any of your HVAC distributors or suppliers charge a card processing fee?</p>' +
        '</div>' +
        '<div class="ic-chips">' +
          '<button type="button" class="ic-chip" data-moment="m2b">My supplier charges 3%.</button>' +
          '<button type="button" class="ic-chip" data-moment="m3">Four of us want Japan next summer. What if the seats never open?</button>' +
        '</div>'
      );
    }

    if (m.type === "moment2b") {
      var feeBody =
        '<div class="ic-kv"><span>Sample supplier invoice</span><strong>$20,000</strong></div>' +
        '<div class="ic-kv"><span>3% processing fee</span><strong>$600 fee</strong></div>' +
        '<div class="ic-kv"><span>Return on principal at ' + fmtPct(state.ratePct) + '</span><strong>' + fmtUSD(met.invBack) + ' back on principal</strong></div>' +
        '<div class="ic-kv is-win"><span>Free transfer (ACH / check) wins by</span><strong>' + fmtUSD(Math.max(0, met.invDiff)) + ' on equal terms</strong></div>';

      return (
        '<div class="ic-bubble">' +
          '<p>At a 3% supplier surcharge, paying by card for a standard ' + fmtPct(state.ratePct) + ' return loses money immediately. On a <strong>$20,000</strong> invoice, you pay a <strong>$600 fee</strong> to earn <strong>' + fmtUSD(met.invBack) + ' back on principal</strong> — so a <strong>free transfer wins by ' + fmtUSD(Math.max(0, met.invDiff)) + ' on equal terms</strong>.</p>' +
          wrapMathCard("3% Supplier Fee Check", "Free transfer wins", "is-green", feeBody) +
          '<div class="ic-callout">Honesty check: Do not count that ' + fmtUSD(Math.max(0, met.invDiff)) + ' as subscription savings. Skipping a losing surcharge is basic hygiene, not incremental return paying for First Officer.</div>' +
        '</div>' +
        '<div class="ic-chips">' +
          '<button type="button" class="ic-chip" data-moment="m3">Four of us want Japan next summer. What if the seats never open?</button>' +
          '<button type="button" class="ic-chip" data-moment="m4">Why not pay once and let my office manager handle it?</button>' +
        '</div>'
      );
    }

    if (m.type === "moment3") {
      var flexNote = "";
      if (state.japanFlex === "fixed") {
        flexNote = '<div class="ic-callout">Fixed school' + NBH + 'break dates are the tightest window for 4 seats together — we’d plan a cash' + NBH + 'fare fallback and watch alternate gateways early.</div>';
      } else if (state.japanFlex === "flex") {
        flexNote = '<div class="ic-callout is-green">±3–5 days of flexibility meaningfully improves 4' + NBH + 'seat partner release odds while keeping your points unmoved until seats are confirmed.</div>';
      } else if (state.japanFlex === "split") {
        flexNote = '<div class="ic-callout is-green">Splitting 2+2 across adjacent flights or positioning to a West Coast gateway gives the highest odds for 4 business or economy award seats.</div>';
      }

      var jpBody =
        '<div class="ic-kv"><span>Cash fare comparison</span><strong>$3,200 cash</strong></div>' +
        '<div class="ic-kv"><span>Points alternative</span><strong>200K points + $200 taxes</strong></div>' +
        '<div class="ic-kv is-hi"><span>Implied redemption value</span><strong>1.5¢ per point before fees</strong></div>' +
        '<div class="ic-kv"><span>Optional itinerary service</span><strong>$500 (disclosed separately)</strong></div>' +
        '<div class="ic-kv"><span>Monthly desk subscription</span><strong>$550/mo (disclosed separately)</strong></div>';

      return (
        '<div class="ic-bubble">' +
          '<p>Four summer seats to Japan are genuinely competitive. Before running numbers, how flexible are your dates and routing?</p>' +
          '<div class="ic-pills" style="margin:6px 0 8px;">' +
            '<button type="button" class="ic-pill' + (state.japanFlex === "fixed" ? " is-on" : "") + '" data-japan-flex="fixed">Fixed summer dates</button>' +
            '<button type="button" class="ic-pill' + (state.japanFlex === "flex" ? " is-on" : "") + '" data-japan-flex="flex">±3–5 days flexible</button>' +
            '<button type="button" class="ic-pill' + (state.japanFlex === "split" ? " is-on" : "") + '" data-japan-flex="split">Open to 2+2 split</button>' +
          '</div>' +
          flexNote +
          wrapMathCard("Japan Award Comparison", "Before fees", "is-amber", jpBody) +
          '<div class="ic-callout is-neutral"><strong>Straight answer on availability:</strong> There is <strong>no availability promise</strong>, and <strong>no points transfer ever happens without your approval</strong>. If 4 seats do not open on dates you like, your points stay untouched in flexible bank currencies.</div>' +
        '</div>' +
        '<div class="ic-chips">' +
          '<button type="button" class="ic-chip" data-moment="m4">Why not pay once and let my office manager handle it?</button>' +
          '<button type="button" class="ic-chip" data-moment="m5">Show my summary and next steps</button>' +
        '</div>'
      );
    }

    if (m.type === "moment4") {
      var diyBody =
        '<div class="ic-kv is-stack"><span>Month' + NBH + 'seven example</span><strong>Distributor adds 2.9% fee or partner chart shifts</strong></div>' +
        '<div class="ic-kv is-stack"><span>Office' + NBH + 'manager reality</span><strong>Closing payroll &amp; AP, not tracking bank rule changes</strong></div>' +
        '<div class="ic-kv is-stack is-win"><span>When DIY wins</span><strong>Stable vendors, lower card spend, simple cash' + NBH + 'back</strong></div>';

      return (
        '<div class="ic-bubble">' +
          '<p>A one' + NBH + 'time setup works on day one, then drifts by <strong>month' + NBH + 'seven</strong>: a major HVAC distributor changes its card fee, a bonus cap resets, or a 4' + NBH + 'seat Japan award window opens for 48 hours while your office manager is closing payroll. The desk handles those live routing and redemption calls with you before anything moves.</p>' +
          wrapMathCard("Ongoing Desk vs. DIY", "Honest threshold", "", diyBody) +
          '<div class="ic-callout is-green"><strong>When DIY wins:</strong> If your card' + NBH + 'eligible spend is modest, your vendors rarely change, or you prefer simple cash' + NBH + 'back without award trips, <strong>DIY wins</strong>. If the incremental value above your current return is too small to clear $550/month, <strong>we recommend keeping your current setup</strong>.</div>' +
        '</div>' +
        '<div class="ic-chips">' +
          '<button type="button" class="ic-chip" data-moment="m5">Build my summary &amp; follow' + NBH + 'up options</button>' +
        '</div>'
      );
    }

    if (m.type === "moment5") {
      var goalList = [
        { id: "japan", label: "Plan 4 summer seats to Japan (no transfer without approval)" },
        { id: "fees", label: "Audit 3% supplier surcharges vs. free ACH transfers" },
        { id: "lift", label: "Lift return on " + fmtUSD(state.cardSpend) + "/mo card spend past " + fmtPct(met.breakevenPct) },
        { id: "diy", label: "Compare ongoing desk vs. office" + NBH + "manager DIY" }
      ];
      var checksHtml = goalList
        .map(function (g) {
          var checked = state.goals.indexOf(g.id) !== -1 ? " checked" : "";
          return (
            '<label class="ic-check-row">' +
              '<input type="checkbox" data-goal="' + g.id + '"' + checked + '>' +
              '<span>' + esc(g.label) + '</span>' +
            '</label>'
          );
        })
        .join("");

      var sumBody =
        '<div class="ic-kv"><span>Business profile</span><strong>' + esc(state.tradeLabel) + '</strong></div>' +
        (state.hasSplitSpend
          ? '<div class="ic-kv"><span>Total vs. card spend</span><strong>' + fmtUSD(state.totalSpend) + ' total / ' + fmtUSD(state.cardSpend) + ' cards</strong></div>'
          : '<div class="ic-kv"><span>Monthly card spend</span><strong>' + fmtUSD(state.cardSpend) + '/month</strong></div>') +
        '<div class="ic-kv"><span>Current (' + fmtPct(state.ratePct) + ') vs. break' + NBH + 'even</span><strong>' + fmtUSD(met.current) + ' vs. ' + fmtUSD(met.needed) + '/mo (' + fmtPct(met.breakevenPct) + ')</strong></div>' +
        (state.hasSupplierFee
          ? '<div class="ic-kv is-stack"><span>$20K supplier invoice at 3% fee</span><strong>$600 fee vs. ' + fmtUSD(met.invBack) + ' back (free transfer wins by ' + fmtUSD(Math.max(0, met.invDiff)) + ')</strong></div>'
          : "") +
        (state.hasJapan
          ? '<div class="ic-kv is-stack"><span>Japan 4' + NBH + 'seat benchmark</span><strong>$3,200 cash vs. 200K pts + $200 taxes (1.5¢/pt before fees)</strong></div>'
          : "");

      return (
        '<div class="ic-bubble">' +
          '<p>Here is your working summary right in chat — tick any goals you want noted, skip them, or revise your numbers anytime.</p>' +
          '<div class="ic-checklist">' + checksHtml + '</div>' +
          '<div class="ic-inline-edit" style="margin-top:6px;">' +
            '<button type="button" class="ic-btn-sm" data-skip-goals>' + (state.goalsSkipped ? "Goals skipped" : "Skip goals") + '</button>' +
            '<button type="button" class="ic-btn-sm" data-moment="m1">Revise numbers</button>' +
          '</div>' +
          wrapMathCard("Your Desk Summary", "No email required", "is-green", sumBody) +
          '<div class="ic-links">' +
            '<a class="ic-link" href="' + URLS.calc + '" target="_blank" rel="noopener">Full Calculator</a>' +
            '<a class="ic-link" href="' + URLS.how + '" target="_blank" rel="noopener">How the Desk Works</a>' +
            '<a class="ic-link" href="#earn" data-scroll="#earn">Earn section</a>' +
            '<a class="ic-link" href="#burn" data-scroll="#burn">Burn section</a>' +
          '</div>' +
          '<div class="ic-followup-box">' +
            '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">' +
              '<strong style="font-size:12.5px;">Take this summary with you</strong>' +
              '<button type="button" class="ic-btn-sm is-primary" data-copy-summary>' +
                (state.copiedSummary ? "Copied (no" + NBH + "email path)" : "Copy summary right here (no email)") +
              '</button>' +
            '</div>' +
            '<div class="ic-email-row">' +
              '<input type="email" id="ic-summary-email" placeholder="Optional: email for a synthetic copy" aria-label="Optional email for synthetic summary copy">' +
              '<button type="button" class="ic-btn-sm" data-send-synthetic>Preview copy</button>' +
            '</div>' +
            '<label class="ic-check-row" style="padding:6px 8px;">' +
              '<input type="checkbox" id="ic-followup-check"' + (state.followupChecked ? " checked" : "") + '>' +
              '<span>Optional: send a one' + NBH + 'time follow' + NBH + 'up note (unchecked by default)</span>' +
            '</label>' +
            (state.emailSentSynthetic
              ? '<div class="ic-status-msg">Synthetic preview only — nothing was sent or stored. One' + NBH + 'time follow' + NBH + 'up: ' + (state.followupChecked ? "opted in" : "unchecked") + '.</div>'
              : "") +
            '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:12px;color:var(--ic-mute);">' +
              '<span>Prefer a quick live walkthrough?</span>' +
              '<a class="ic-link" href="' + URLS.book + '" target="_blank" rel="noopener">Book a call (optional)</a>' +
            '</div>' +
          '</div>' +
        '</div>'
      );
    }

    if (m.type === "customMath") {
      var cBody =
        (state.hasSplitSpend
          ? '<div class="ic-kv"><span>Total vs. card spend</span><strong>' + fmtUSD(state.totalSpend) + ' / ' + fmtUSD(state.cardSpend) + ' cards</strong></div>'
          : '<div class="ic-kv"><span>Monthly card spend</span><strong>' + fmtUSD(state.cardSpend) + '/month</strong></div>') +
        '<div class="ic-kv"><span>Current return at ' + fmtPct(state.ratePct) + '</span><strong>' + fmtUSD(met.current) + '/month</strong></div>' +
        '<div class="ic-kv is-hi"><span>Monthly break' + NBH + 'even (+$550 fee)</span><strong>' + fmtUSD(met.needed) + '/month (' + fmtPct(met.breakevenPct) + ')</strong></div>' +
        renderRateControls();

      return (
        '<div class="ic-bubble">' +
          '<p>Updated with your numbers. Before other costs, you need <strong>' + fmtUSD(met.needed) + '/month</strong> (about <strong>' + fmtPct(met.breakevenPct) + '</strong> on your card spend) to clear the $550 monthly subscription.</p>' +
          wrapMathCard("Updated Break" + NBH + "even", "Live calculation", "", cBody) +
        '</div>' +
        '<div class="ic-chips">' +
          '<button type="button" class="ic-chip" data-moment="m5">Show my summary</button>' +
        '</div>'
      );
    }

    return '<div class="ic-bubble"><p>' + esc(m.text || "") + '</p></div>';
  }

  function renderThread(scrollToEnd) {
    var thread = document.getElementById("ic-thread");
    if (!thread) return;
    thread.innerHTML = state.messages
      .map(function (m) {
        if (m.role === "user") {
          return '<div class="ic-msg is-user"><div class="ic-bubble">' + esc(m.text) + '</div></div>';
        }
        return '<div class="ic-msg is-bot">' + renderBotMessage(m) + '</div>';
      })
      .join("");
    if (scrollToEnd) {
      thread.scrollTop = thread.scrollHeight;
    }
    renderLedger();
  }

  function renderLedger() {
    var met = calcMetrics();
    var col = document.getElementById("ic-ledger-col");
    var ribSum = document.getElementById("ic-ribbon-summary");
    var ribBody = document.getElementById("ic-ribbon-body");

    if (ribSum) {
      ribSum.textContent =
        fmtUSD(state.cardSpend) + " cards · " + fmtUSD(met.current) + " vs " + fmtUSD(met.needed);
    }
    if (ribBody) {
      ribBody.innerHTML =
        '<div><span class="ic-ledger-k">Spend</span><br><strong>' +
          (state.hasSplitSpend ? fmtUSD(state.totalSpend) + " / " + fmtUSD(state.cardSpend) + " cards" : fmtUSD(state.cardSpend) + "/mo") +
        '</strong></div>' +
        '<div><span class="ic-ledger-k">Break' + NBH + 'even</span><br><strong style="color:var(--ic-pink-dark)">' +
          fmtUSD(met.needed) + " (" + fmtPct(met.breakevenPct) + ")" +
        '</strong></div>' +
        (state.hasSupplierFee
          ? '<div><span class="ic-ledger-k">3% Fee ($20K)</span><br><strong style="color:var(--ic-green)">ACH wins by ' + fmtUSD(Math.max(0, met.invDiff)) + '</strong></div>'
          : "") +
        (state.hasJapan
          ? '<div><span class="ic-ledger-k">Japan 4 seats</span><br><strong>1.5¢/pt before fees</strong></div>'
          : "");
    }

    if (!col) return;
    col.innerHTML =
      '<p class="ic-ledger-h">Live Math Ledger</p>' +
      '<div class="ic-ledger-box">' +
        '<div class="ic-ledger-row"><span class="ic-ledger-k">Profile</span><span class="ic-ledger-v">' + esc(state.tradeLabel.replace(" (page example)", "")) + '</span></div>' +
        (state.hasSplitSpend
          ? '<div class="ic-ledger-row"><span class="ic-ledger-k">Total spend</span><span class="ic-ledger-v">' + fmtUSD(state.totalSpend) + '</span></div>'
          : "") +
        '<div class="ic-ledger-row"><span class="ic-ledger-k">Card spend</span><span class="ic-ledger-v">' + fmtUSD(state.cardSpend) + '</span></div>' +
        '<div class="ic-ledger-row"><span class="ic-ledger-k">Current (' + fmtPct(state.ratePct) + ')</span><span class="ic-ledger-v">' + fmtUSD(met.current) + '/mo</span></div>' +
        '<div class="ic-ledger-row"><span class="ic-ledger-k">Break' + NBH + 'even</span><span class="ic-ledger-v is-pink">' + fmtUSD(met.needed) + '/mo</span></div>' +
        '<div class="ic-ledger-row"><span class="ic-ledger-k">Rate needed</span><span class="ic-ledger-v is-pink">' + fmtPct(met.breakevenPct) + '</span></div>' +
        '<p class="ic-ledger-note">Before other costs. Flat $550/mo desk fee.</p>' +
      '</div>' +
      (state.hasSupplierFee
        ? '<div class="ic-ledger-box">' +
            '<p class="ic-ledger-h" style="margin-bottom:4px;">3% Supplier Fee ($20K)</p>' +
            '<div class="ic-ledger-row"><span class="ic-ledger-k">3% fee</span><span class="ic-ledger-v">$600</span></div>' +
            '<div class="ic-ledger-row"><span class="ic-ledger-k">Card back</span><span class="ic-ledger-v">' + fmtUSD(met.invBack) + '</span></div>' +
            '<div class="ic-ledger-row"><span class="ic-ledger-k">Free transfer</span><span class="ic-ledger-v is-green">+' + fmtUSD(Math.max(0, met.invDiff)) + '</span></div>' +
            '<p class="ic-ledger-note">Not counted as subscription savings.</p>' +
          '</div>'
        : "") +
      (state.hasJapan
        ? '<div class="ic-ledger-box">' +
            '<p class="ic-ledger-h" style="margin-bottom:4px;">Japan Benchmark</p>' +
            '<div class="ic-ledger-row"><span class="ic-ledger-k">Cash</span><span class="ic-ledger-v">$3,200</span></div>' +
            '<div class="ic-ledger-row"><span class="ic-ledger-k">Points</span><span class="ic-ledger-v">200K + $200</span></div>' +
            '<div class="ic-ledger-row"><span class="ic-ledger-k">Value</span><span class="ic-ledger-v is-pink">1.5¢/pt</span></div>' +
            '<p class="ic-ledger-note">$500 itinerary &amp; $550/mo separate. No transfer without approval.</p>' +
          '</div>'
        : "");
  }

  function syncUI() {
    var root = document.getElementById("ic-root");
    var panel = document.getElementById("ic-panel");
    var wrap = document.getElementById("ic-launcher-wrap");
    var resumePill = document.getElementById("ic-resume-pill");
    var bar = document.getElementById("ic-review-bar");
    var restore = document.getElementById("ic-review-restore");
    var whyDrawer = document.getElementById("ic-why-drawer");

    if (root) {
      root.setAttribute("data-ic-dir", state.dir);
      root.classList.toggle("is-open", state.open);
    }
    if (panel) panel.hidden = !state.open;
    if (wrap) wrap.hidden = state.open;
    if (resumePill) {
      var hasHistory = state.messages.length > 1;
      resumePill.hidden = !hasHistory || state.dir === "C";
    }
    if (bar) bar.hidden = state.reviewHidden;
    if (restore) restore.hidden = !state.reviewHidden;
    if (whyDrawer) whyDrawer.hidden = !state.whyOpen;

    // Highlight active direction and step buttons in Review Bar
    document.querySelectorAll("[data-dir]").forEach(function (b) {
      var active = b.getAttribute("data-dir") === state.dir;
      b.setAttribute("aria-pressed", active ? "true" : "false");
      b.classList.toggle("is-active", active);
    });
    document.querySelectorAll("[data-jump]").forEach(function (b) {
      var active = b.getAttribute("data-jump") === state.step;
      b.setAttribute("aria-pressed", active ? "true" : "false");
      b.classList.toggle("is-active", active);
    });

    renderLedger();
  }

  /* ==================== EVENTS & OBSERVERS ==================== */
  function bindEvents() {
    // Review Bar actions
    var bar = document.getElementById("ic-review-bar");
    if (bar) {
      bar.addEventListener("click", function (e) {
        var btn = e.target.closest("button");
        if (!btn) return;
        var dir = btn.getAttribute("data-dir");
        var jump = btn.getAttribute("data-jump");
        var act = btn.getAttribute("data-action");
        if (dir) {
          state.dir = dir;
          renderThread(false);
          syncUI();
        } else if (jump) {
          jumpToStep(jump);
        } else if (act === "reset") {
          seedWelcome();
          state.open = true;
          state.step = "launcher";
          renderThread(true);
          syncUI();
        } else if (act === "toggle-why") {
          state.whyOpen = !state.whyOpen;
          btn.setAttribute("aria-expanded", state.whyOpen ? "true" : "false");
          syncUI();
        } else if (act === "hide-review") {
          state.reviewHidden = true;
          state.whyOpen = false;
          syncUI();
        }
      });
    }

    var restore = document.getElementById("ic-review-restore");
    if (restore) {
      restore.addEventListener("click", function () {
        state.reviewHidden = false;
        syncUI();
      });
    }

    // Launcher & whisper open
    function openChat() {
      state.open = true;
      if (state.messages.length === 0) seedWelcome();
      renderThread(false);
      syncUI();
    }
    ["ic-launcher", "ic-whisper", "ic-resume-pill"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener("click", openChat);
    });

    // Header minimize & reset
    var minBtn = document.getElementById("ic-btn-min");
    if (minBtn) {
      minBtn.addEventListener("click", function () {
        state.open = false;
        syncUI();
      });
    }
    var resetBtn = document.getElementById("ic-btn-reset");
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        seedWelcome();
        state.step = "launcher";
        renderThread(true);
        syncUI();
      });
    }

    // Direction B mobile ribbon toggle
    var ribToggle = document.getElementById("ic-ribbon-toggle");
    if (ribToggle) {
      ribToggle.addEventListener("click", function () {
        state.ribbonExpanded = !state.ribbonExpanded;
        ribToggle.setAttribute("aria-expanded", state.ribbonExpanded ? "true" : "false");
        var body = document.getElementById("ic-ribbon-body");
        if (body) body.hidden = !state.ribbonExpanded;
      });
    }

    // Thread delegated events
    var thread = document.getElementById("ic-thread");
    if (thread) {
      thread.addEventListener("click", function (e) {
        var target = e.target;

        // Smooth scroll anchor links (#earn, #burn)
        var scrollLink = target.closest("[data-scroll]");
        if (scrollLink) {
          e.preventDefault();
          var sel = scrollLink.getAttribute("data-scroll");
          var sec = document.querySelector(sel);
          if (sec) sec.scrollIntoView({ behavior: "smooth", block: "start" });
          return;
        }

        // Moment chips
        var mom = target.closest("[data-moment]");
        if (mom) {
          var m = mom.getAttribute("data-moment");
          if (m === "m1") runMoment1(false);
          else if (m === "m2a") runMoment2a(false);
          else if (m === "m2b") runMoment2b(false);
          else if (m === "m3") runMoment3(false);
          else if (m === "m4") runMoment4(false);
          else if (m === "m5") runMoment5(false);
          return;
        }

        // Rate pills
        var rateBtn = target.closest("[data-rate]");
        if (rateBtn) {
          state.ratePct = parseFloat(rateBtn.getAttribute("data-rate")) || 2.0;
          renderThread(false);
          return;
        }

        // Confirm $75K example
        if (target.closest("[data-confirm-75k]")) {
          var ctx = readHomepageContext();
          state.totalSpend = ctx.spNum;
          state.cardSpend = ctx.spNum;
          state.hasSplitSpend = false;
          state.confirmedExample = true;
          state.tradeLabel = ctx.tradeText + " (confirmed)";
          renderThread(false);
          return;
        }

        // Apply edited spend
        if (target.closest("[data-apply-spend]")) {
          var inp = thread.querySelector("[data-edit-spend]");
          var val = inp ? parseInt(inp.value, 10) : 0;
          if (val >= 5000) {
            state.totalSpend = val;
            state.cardSpend = val;
            state.hasSplitSpend = false;
            state.confirmedExample = true;
            state.tradeLabel = "Your shop (edited)";
            renderThread(false);
          }
          return;
        }

        // Japan flexibility pills
        var flexBtn = target.closest("[data-japan-flex]");
        if (flexBtn) {
          state.japanFlex = flexBtn.getAttribute("data-japan-flex");
          renderThread(false);
          return;
        }

        // Skip goals
        if (target.closest("[data-skip-goals]")) {
          state.goals = [];
          state.goalsSkipped = true;
          renderThread(false);
          return;
        }

        // Copy summary (no-email path)
        if (target.closest("[data-copy-summary]")) {
          var met = calcMetrics();
          var summaryText =
            "First Officer Desk Summary (Synthetic Preview)\n" +
            "Profile: " + state.tradeLabel + "\n" +
            "Spend: " + (state.hasSplitSpend ? fmtUSD(state.totalSpend) + " total / " + fmtUSD(state.cardSpend) + " on cards" : fmtUSD(state.cardSpend) + "/mo on cards") + "\n" +
            "Current (" + fmtPct(state.ratePct) + "): " + fmtUSD(met.current) + "/mo vs Break-even: " + fmtUSD(met.needed) + "/mo (" + fmtPct(met.breakevenPct) + " before other costs)\n" +
            "3% Supplier Fee ($20K): $600 fee vs " + fmtUSD(met.invBack) + " back; free transfer wins by " + fmtUSD(Math.max(0, met.invDiff)) + " (not subscription savings)\n" +
            "Japan 4 seats: $3,200 cash vs 200K pts + $200 taxes (1.5c/pt before fees; $500 itinerary & $550/mo separate; no transfer without approval)";
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(summaryText).catch(function () {});
          }
          state.copiedSummary = true;
          renderThread(false);
          return;
        }

        // Synthetic email preview copy (sends nothing)
        if (target.closest("[data-send-synthetic]")) {
          state.emailSentSynthetic = true;
          renderThread(false);
          return;
        }
      });

      thread.addEventListener("input", function (e) {
        if (e.target.matches("[data-custom-rate]")) {
          var v = parseFloat(e.target.value);
          if (!isNaN(v) && v >= 0.5 && v <= 8) {
            state.ratePct = v;
            renderThread(false);
            // Restore focus to custom rate input
            var nextInp = thread.querySelector("[data-custom-rate]");
            if (nextInp) nextInp.focus();
          }
        }
      });

      thread.addEventListener("change", function (e) {
        if (e.target.matches("[data-goal]")) {
          var gid = e.target.getAttribute("data-goal");
          state.goalsSkipped = false;
          if (e.target.checked) {
            if (state.goals.indexOf(gid) === -1) state.goals.push(gid);
          } else {
            state.goals = state.goals.filter(function (x) { return x !== gid; });
          }
        }
        if (e.target.id === "ic-followup-check") {
          state.followupChecked = !!e.target.checked;
        }
      });
    }

    // Composer form
    var form = document.getElementById("ic-composer");
    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var inp = document.getElementById("ic-input");
        if (!inp || !inp.value.trim()) return;
        var val = inp.value;
        inp.value = "";
        handleFreeText(val);
      });
    }
  }

  function observeHomepageSections() {
    if (!("IntersectionObserver" in window)) return;
    var map = {
      top: ["On this page", "Page shows contracting at $75,000/mo. Check your break" + NBH + "even?"],
      leak: ["The Leak", "See how card" + NBH + "only spend changes your break" + NBH + "even?"],
      rules: ["The Rules", "Supplier charges 3%? Run the $20K fee math."],
      earn: ["Earn", "Compare your current rate against the $550/mo fee."],
      burn: ["Burn", "Four seats to Japan? Check 1.5¢/pt math & availability."],
      turn: ["The Turn", "Wondering when DIY wins over the desk?"]
    };
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (ent) {
          if (ent.isIntersecting && map[ent.target.id]) {
            var k = document.getElementById("ic-whisper-kicker");
            var t = document.getElementById("ic-whisper-text");
            if (k) k.textContent = map[ent.target.id][0];
            if (t) t.textContent = map[ent.target.id][1];
          }
        });
      },
      { threshold: 0.35 }
    );
    Object.keys(map).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) io.observe(el);
    });
  }

  function bindVisualViewport() {
    if (!window.visualViewport) return;
    var update = function () {
      var panel = document.getElementById("ic-panel");
      if (!panel || window.innerWidth > 900) return;
      var vh = window.visualViewport.height;
      var kbOpen = window.innerHeight - vh > 120;
      var root = document.getElementById("ic-root");
      if (root) {
        root.style.bottom = kbOpen ? "12px" : "";
      }
      panel.style.maxHeight = Math.max(240, Math.min(520, vh - (kbOpen ? 36 : 166))) + "px";
    };
    window.visualViewport.addEventListener("resize", update);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", buildUI);
  } else {
    buildUI();
  }
})();
