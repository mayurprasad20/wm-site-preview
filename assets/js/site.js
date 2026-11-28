/* Watermelon site layer: mobile nav, collapsible act rail, scroll progress. */
(function () {
  function ready(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }

  ready(function () {
    /* ---- scroll progress bar (SOW 2.5) */
    var bar = document.createElement('div');
    bar.className = 'wm-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);
    var ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var h = document.documentElement;
        var max = h.scrollHeight - h.clientHeight;
        bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, h.scrollTop / max) : 0) + ')';
        ticking = false;
      });
    }
    document.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    /* ---- skip to content (a11y) */
    var skip = document.createElement('a');
    skip.className = 'wm-skip';
    skip.href = '#wm-main';
    skip.textContent = 'Skip to content';
    document.body.insertBefore(skip, document.body.firstChild);

    // The dc app renders after DOMContentLoaded; wait for the nav/screen.
    var tries = 0;
    var iv = setInterval(function () {
      tries += 1;
      var nav = document.querySelector('[data-wm-nav]');
      var screen = document.querySelector('[data-wm-screen]');
      if (nav && screen) {
        clearInterval(iv);
        enhance(nav, screen);
      } else if (tries > 60) clearInterval(iv);
    }, 250);

    function enhance(nav, screen) {
      screen.id = screen.id || 'wm-main';

      /* ---- hamburger + mobile panel (SOW 2.5/2.6) */
      var burger = document.createElement('button');
      burger.className = 'wm-burger';
      burger.setAttribute('aria-label', 'Open menu');
      burger.setAttribute('aria-expanded', 'false');
      burger.innerHTML = '<span></span><span></span><span></span>';
      nav.appendChild(burger);

      var panel = document.createElement('nav');
      panel.className = 'wm-mnav';
      panel.setAttribute('aria-label', 'Site');
      var desk = nav.querySelector('[data-desk-nav]');
      if (desk) {
        // clone top-level links (real hrefs after build linkify)
        var links = desk.querySelectorAll(':scope > a');
        links.forEach(function (a) {
          if (!a.getAttribute('href') || a.getAttribute('href') === '#') return;
          var c = a.cloneNode(true);
          c.removeAttribute('onclick'); c.removeAttribute('onClick');
          c.removeAttribute('style'); c.removeAttribute('style-hover'); c.removeAttribute('style-active');
          panel.appendChild(c);
        });
      }
      // full link map from the rendered footer columns (dropdown children included)
      var footer = document.querySelector('[data-wm-footer]');
      if (footer) {
        footer.querySelectorAll('div').forEach(function (col) {
          var head = col.querySelector('span, div');
          var colLinks = col.querySelectorAll('a[href^="/"]');
          if (!colLinks.length || !head) return;
          var label = head.textContent.trim();
          if (!label || label.length > 24) return;
          var lab = document.createElement('div');
          lab.className = 'wm-mnav-label';
          lab.textContent = label;
          var sub = document.createElement('div');
          sub.className = 'wm-mnav-sub';
          colLinks.forEach(function (a) {
            var c = a.cloneNode(true);
            c.removeAttribute('style'); c.removeAttribute('style-hover'); c.removeAttribute('style-active');
            sub.appendChild(c);
          });
          panel.appendChild(lab); panel.appendChild(sub);
        });
      }
      document.body.appendChild(panel);

      /* ---- social icons: header + footer (SOW 3.2). */
      var LI = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.47-.9 1.63-1.85 3.36-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45z"/></svg>';
      var YT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.5A3.02 3.02 0 0 0 .5 6.19C0 8.07 0 12 0 12s0 3.93.5 5.81a3.02 3.02 0 0 0 2.12 2.14c1.88.5 9.38.5 9.38.5s7.5 0 9.38-.5a3.02 3.02 0 0 0 2.12-2.14C24 15.93 24 12 24 12s0-3.93-.5-5.81zM9.55 15.57V8.43L15.82 12l-6.27 3.57z"/></svg>';
      var socialLinks = '<a href="https://www.linkedin.com/company/watermelon-software-inc" target="_blank" rel="noopener" aria-label="Watermelon Software on LinkedIn">' + LI + '</a>' +
        '<a href="https://www.youtube.com/@WatermelonSoftware" target="_blank" rel="noopener" aria-label="Watermelon Software on YouTube">' + YT + '</a>';
      var hs = document.createElement('span');
      hs.className = 'wm-social';
      hs.innerHTML = socialLinks;
      var reachOut = null;
      nav.querySelectorAll('a').forEach(function (a) { if (/reach out/i.test(a.textContent)) reachOut = a; });
      if (reachOut) reachOut.parentNode.insertBefore(hs, reachOut);
      else nav.appendChild(hs);
      if (footer) {
        var fs = document.createElement('div');
        fs.className = 'wm-social-footer';
        fs.innerHTML = socialLinks;
        var logoImg = footer.querySelector('img');
        if (logoImg) { var box = logoImg.closest('div'); box.parentNode.insertBefore(fs, box.nextSibling); }
        else footer.insertBefore(fs, footer.firstChild);
      }

      function closePanel() {
        panel.classList.remove('wm-mnav-open');
        burger.setAttribute('aria-expanded', 'false');
        burger.setAttribute('aria-label', 'Open menu');
      }
      burger.addEventListener('click', function (e) {
        e.stopPropagation();
        var open = panel.classList.toggle('wm-mnav-open');
        burger.setAttribute('aria-expanded', String(open));
        burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      });
      document.addEventListener('click', function (e) {
        if (!panel.contains(e.target) && e.target !== burger) closePanel();
      });
      panel.addEventListener('click', function (e) { if (e.target.closest('a')) closePanel(); });

      /* ---- collapsible act rail (SOW 2.5) */
      var rail = document.querySelector('[data-act-rail]');
      if (rail) {
        var tab = document.createElement('button');
        tab.className = 'wm-rail-tab';
        tab.textContent = 'ACTS';
        tab.setAttribute('aria-label', 'Toggle section navigation');
        rail.appendChild(tab);
        tab.addEventListener('click', function (e) {
          e.stopPropagation();
          rail.classList.toggle('wm-rail-open');
        });
        rail.addEventListener('click', function (e) {
          if (e.target.closest('a')) rail.classList.remove('wm-rail-open');
        });
      }
    }
  });
})();

/* responsive: on phones, collapse grids whose auto/fixed columns starve the
   main content column (CSS attribute selectors cannot measure children) */
(function(){
  function fixGrids(){
    var mobile = matchMedia('(max-width:768px)').matches;
    document.querySelectorAll('[data-wm-screen] [style*="grid-template-columns"]').forEach(function(el){
      if (el.closest('[data-desk-nav]')) return;
      if (el.dataset.wmGridFixed && !mobile) { el.style.gridTemplateColumns = ''; delete el.dataset.wmGridFixed; return; }
      if (!mobile) return;
      var cols = getComputedStyle(el).gridTemplateColumns.split(' ').map(parseFloat);
      if (cols.length < 2) return;
      var biggest = Math.max.apply(null, cols);
      var nz = cols.filter(function(c){ return c > 0; });
      var smallest = Math.min.apply(null, nz);
      /* layout-sized grid with no real main column left -> stack.
         tiny widgets (button rows etc.) occupy little of the row: skip. */
      if (el.clientWidth < innerWidth*0.45) return;
      if (biggest < innerWidth*0.55 && (cols.length >= 3 || smallest < biggest*0.6)) {
        el.style.gridTemplateColumns = cols.length >= 4 ? '1fr 1fr' : '1fr';
        el.dataset.wmGridFixed = '1';
      }
    });
  }
  var t;
  addEventListener('resize', function(){ clearTimeout(t); t = setTimeout(fixGrids, 150); });
  new MutationObserver(function(){ if (matchMedia('(max-width:768px)').matches) fixGrids(); })
    .observe(document.documentElement, {childList:true, subtree:true, attributes:true, attributeFilter:['style']});
  fixGrids();
})();

/* center horizontally pannable diagrams on phones so nodes are visible at first paint;
   graphs mount after React renders, so observe until each one actually centers */
(function(){
  function centerPans(){
    if (!matchMedia('(max-width:900px)').matches) return false;
    var graphs = document.querySelectorAll('[data-wm-graph]');
    if (!graphs.length) return false;
    var pending = false;
    graphs.forEach(function(el){
      if (el.dataset.wmPanned) return;
      if (el.scrollWidth > el.clientWidth + 4) {
        el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
        if (el.scrollLeft > 0) el.dataset.wmPanned = '1'; else pending = true;
      } else if (!el.dataset.wmPanned && el.scrollWidth > 0) {
        el.dataset.wmPanned = '1';
      } else { pending = true; }
    });
    return !pending;
  }
  var obs = new MutationObserver(function(){ if (centerPans()) obs.disconnect(); });
  function arm(){
    if (!centerPans()) obs.observe(document.documentElement, {childList:true, subtree:true});
  }
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', arm); else arm();
  addEventListener('load', function(){ centerPans(); });
  /* if the user pans manually, stop re-centering that graph */
  document.addEventListener('scroll', function(e){
    var t = e.target;
    if (t && t.matches && t.matches('[data-wm-graph]') && !t.dataset.wmPanned) t.dataset.wmPanned = '1';
  }, true);
})();
