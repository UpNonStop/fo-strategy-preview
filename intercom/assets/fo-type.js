/* Keep hyphenated compounds whole, and keep a new sentence from starting as a 1-3 word stub at the end of a line. */
(function(){
  if (window.FO_TYPE) return;
  window.FO_TYPE = true;

  var SKIP = 'script,style,noscript,textarea,code,pre,svg,.nw,.phr,.nwp,[contenteditable="true"]';
  var COMPOUND = /\b[A-Za-z0-9]+(?:-[A-Za-z0-9]+)+\b/g;
  var OPENER = /([.!?])(["')\]]?)\s+/g;

  function skipEl(el){
    return !el || el.closest(SKIP);
  }

  function wrapCompounds(root){
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function(n){
        if (!n.nodeValue || n.nodeValue.indexOf('-') < 0) return NodeFilter.FILTER_REJECT;
        if (skipEl(n.parentElement)) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (var i = 0; i < nodes.length; i++){
      var node = nodes[i];
      var text = node.nodeValue;
      COMPOUND.lastIndex = 0;
      if (!COMPOUND.test(text)) continue;
      COMPOUND.lastIndex = 0;
      var frag = document.createDocumentFragment();
      var last = 0, m;
      while ((m = COMPOUND.exec(text))){
        if (m.index > last) frag.appendChild(document.createTextNode(text.slice(last, m.index)));
        var span = document.createElement('span');
        span.className = 'nw';
        span.textContent = m[0];
        frag.appendChild(span);
        last = m.index + m[0].length;
      }
      if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
      if (node.parentNode) node.parentNode.replaceChild(frag, node);
    }
  }

  function lineTops(el){
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
      acceptNode: function(n){
        if (!n.nodeValue || !/\S/.test(n.nodeValue)) return NodeFilter.FILTER_REJECT;
        if (skipEl(n.parentElement) && !(n.parentElement && n.parentElement.classList.contains('nw'))) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var chars = [];
    while (walker.nextNode()){
      var node = walker.currentNode, t = node.nodeValue;
      for (var i = 0; i < t.length; i++){
        var r = document.createRange();
        r.setStart(node, i); r.setEnd(node, i + 1);
        var rects = r.getClientRects();
        if (!rects.length) continue;
        chars.push({ ch: t[i], top: rects[0].top, left: rects[0].left });
      }
    }
    chars.sort(function(a,b){ return a.top - b.top || a.left - b.left; });
    var lines = [];
    for (var c = 0; c < chars.length; c++){
      var ch = chars[c], line = null;
      for (var L = 0; L < lines.length; L++) if (Math.abs(lines[L].top - ch.top) < 4) { line = lines[L]; break; }
      if (!line){ line = { top: ch.top, chars: [] }; lines.push(line); }
      line.chars.push(ch);
    }
    lines.sort(function(a,b){ return a.top - b.top; });
    return lines.map(function(Ln){
      Ln.chars.sort(function(a,b){ return a.left - b.left; });
      return Ln.chars.map(function(x){ return x.ch; }).join('').replace(/\s+/g, ' ').trim();
    }).filter(Boolean);
  }

  function dangling(lines){
    if (lines.length < 2) return false;
    var re = /[.!?]["')\]]?\s+(\S+(?:\s+\S+){0,2})$/;
    for (var i = 0; i < lines.length - 1; i++){
      if (re.test(lines[i])) return true;
    }
    return false;
  }

  function markSentenceStarts(el){
    if (el.dataset.foSent === '1') return;
    var html = el.innerHTML;
    if (html.indexOf('fo-ss') >= 0) { el.dataset.foSent = '1'; return; }
    if (!/[.!?]\s+\S/.test(el.textContent || '')) return;
    el.innerHTML = html.replace(/([.!?])(["')\]]?)((?:<\/[^>]+>)*)\s+(?=[A-Z])/g, '$1$2$3 <span class="fo-ss"></span>');
    el.dataset.foSent = '1';
  }

  function fixDangling(root){
    var blocks = root.querySelectorAll('p, dd, .sub, .lede, .lead, .msub, .copy, li, figcaption, .fine, .vz-cap, .vz-tm');
    for (var i = 0; i < blocks.length; i++){
      var el = blocks[i];
      if (skipEl(el) && !el.classList.contains('nw')) continue;
      var st = getComputedStyle(el);
      if (st.display === 'none' || st.visibility === 'hidden') continue;
      var lines = lineTops(el);
      if (!dangling(lines)) continue;
      markSentenceStarts(el);
      el.querySelectorAll('.fo-ss').forEach(function(s){ s.classList.add('fo-ss-br'); });
    }
  }

  var busy = false;
  function run(root){
    root = root || document.body;
    if (!root || busy) return;
    busy = true;
    try {
      wrapCompounds(root);
      wrapShadow();
      fixDangling(root);
    } finally {
      busy = false;
    }
  }

  function wrapShadow(){
    ['fo-header','fo-footer'].forEach(function(id){
      var host = document.getElementById(id);
      if (host && host.shadowRoot) wrapCompounds(host.shadowRoot);
    });
  }

  function boot(){
    run(document.body);
    var t = 0;
    function later(){ clearTimeout(t); t = setTimeout(function(){ run(document.body); }, 80); }
    window.addEventListener('resize', later);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(later);
    var mo = new MutationObserver(function(muts){
      for (var i = 0; i < muts.length; i++){
        if (muts[i].addedNodes && muts[i].addedNodes.length){ later(); return; }
      }
    });
    mo.observe(document.body, { childList: true, subtree: true });
    requestAnimationFrame(function(){ requestAnimationFrame(later); });
    setTimeout(later, 200);
    setTimeout(later, 800);
    setTimeout(later, 1600);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
