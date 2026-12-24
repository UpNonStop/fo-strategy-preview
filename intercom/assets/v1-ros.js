/* Return on spend on the homepage, 12/07/2026. Ohad: "Return is points per dollar times cents per point, and credits
   don't count." The story is the return on spend when the desk earns high and redeems high, on spend already made.
   Two scenes, loaded after the others so they take their names:
   - ladder: the floor. One point, five prices, the same typical ranges as the Freebies field note (value.html), est.
   - receipt: Return. The reader's own rate today, taken as cash back at 1 cent a point (the page's Tokyo math uses the
     same cent), against the rate with the desk at 1.6 cents, First Officer's valuation, and a flat 2% card. */
(function () {
  'use strict';
  var V = window.V3, SC = V.scene;

  SC.ladder = {
    rungs: [['Cash back', 'about 1¢', 1], ['Travel portal', '1¢ to 1.5¢', 1.5], ['Economy flight or hotel night', '1.5¢ to 2¢', 2],
      ['Business class', '5¢ to 8¢', 8], ['First class', 'up to 12¢', 12]],
    build: function (el, v, A) {
      el.classList.add('vz', 'vz-ladder');
      var rows = this.rungs.map(function (r, i) {
        return '<div class="flr-r' + (i ? '' : ' flr-floor') + '" style="--b:' + (r[2] / 12 * 100).toFixed(1) + '%;--d:' + (i * .14 + .35).toFixed(2) + 's">' +
          (i ? '' : '<span class="flr-tag">Where most points go</span>') +
          '<span class="flr-n"><b>' + A.esc(r[0]) + '</b><em>' + r[1] + '</em></span><span class="flr-bar"><i></i></span></div>';
      }).join('');
      el.innerHTML = '<div class="flr"><div class="flr-top"><b>1¢ or 12¢</b><span>The same point, as cash back or in first class, est.</span></div>' +
        '<div class="flr-rows">' + rows + '</div><p class="flr-ft">Typical ranges for transferable bank points, est. Programs, routes, dates and award space set the real number, and award space is never guaranteed.</p></div>';
    }
  };

  SC.receipt = {
    build: function (el, v, A) { el.classList.add('vz', 'vz-rcpt', 'vz-ros'); this.update(el, v, A); },
    update: function (el, v, A) {
      var rows = [['Cash back today: ' + v.tx + ' × 1¢', v.rosT], ['With the desk: ' + v.dx + ' × 1.6¢', v.rosD], ['A flat 2% card', '2¢']];
      el.innerHTML = '<div class="rp"><div class="rp-slot"><i></i></div><div class="rp-paper"><div class="rp-in"><div class="rp-h"><b>Return on spend</b><span>per $1, est.</span></div>' +
        '<div class="rp-sub">' + A.esc(v.TradeA) + ' at <span class="nw">' + A.esc(v.sp) + ' a month</span></div><div class="rp-dash"></div>' +
        rows.map(function (r, i) { return '<div class="rp-r" style="--d:' + (i * .22 + .5).toFixed(2) + 's"><span>' + A.esc(r[0]) + '</span><b>' + r[1] + '</b></div>'; }).join('') +
        '<div class="rp-dash"></div><div class="rp-t"><span>Back in travel<br>for every <span class="nw">$1 spent</span></span><b>' + v.rosD + '</b></div>' +
        '<div class="rp-st">Points per dollar times cents per <span class="nw">point, est.</span></div><div class="rp-stamp">Tracked</div></div></div></div>';
    }
  };
})();
