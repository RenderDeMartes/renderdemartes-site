/* Meta Mutant tutorial, /meta-mutant/ only: reading progress, reveal on scroll,
   the Wrap / TopoTransfer tabs, copy buttons and the pose slider. No dependencies.
   Its classes are mm- prefixed so they never meet site.js's own .reveal. */
(function () {
  'use strict';

  var MEDIA = '/assets/img/tut/meta-mutant/';
  var PREFIX = 'I am building a MetaHuman face rig on my own head with Meta Mutant in Maya 2026. ';

  /* ---- progress bar and reveal on scroll ---- */
  document.documentElement.classList.add('js');
  var bar = document.createElement('div'); bar.className = 'tut-progress'; document.body.appendChild(bar);
  function progress() {
    var h = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (h > 0 ? Math.min(100, window.scrollY / h * 100) : 0) + '%';
  }
  window.addEventListener('scroll', progress, { passive: true }); progress();
  var targets = document.querySelectorAll('.mmt .step-head, .mmt .mm-step figure, .mmt .short, .mmt .do, .mmt .check, .mmt .tip, .mmt .warn, .mmt .gifrow, .mmt .codeblock, .mmt .more, .mmt .hero-split, .mmt .tabs');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('mm-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    Array.prototype.forEach.call(targets, function (t) {
      t.classList.add('mm-reveal');
      if (t.classList.contains('baked') || t.querySelector('.baked')) t.classList.add('mm-reveal-o');
      io.observe(t);
    });
  }

  /* ---- tabs (Wrap / TopoTransfer), with #wrap and #topotransfer in the address ---- */
  var tabs = document.getElementById('fit-tabs');
  function showTab(name, focus) {
    if (!tabs) return;
    var btns = tabs.querySelectorAll('[role=tab]');
    Array.prototype.forEach.call(btns, function (b) {
      var on = b.getAttribute('data-tab') === name;
      b.setAttribute('aria-selected', on ? 'true' : 'false');
      b.tabIndex = on ? 0 : -1;
      var p = document.getElementById(b.getAttribute('aria-controls'));
      if (p) p.hidden = !on;
      if (on && focus) b.focus();
    });
  }
  if (tabs) {
    tabs.addEventListener('click', function (e) {
      var b = e.target.closest('[data-tab]');
      if (!b) return;
      e.preventDefault();
      showTab(b.getAttribute('data-tab'));
      if (history.replaceState) history.replaceState(null, '', '#' + b.getAttribute('data-tab'));
    });
    tabs.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      var cur = tabs.querySelector('[role=tab][aria-selected=true]');
      if (!cur) return;
      showTab(cur.getAttribute('data-tab') === 'wrap' ? 'topotransfer' : 'wrap', true);
    });
    var h = (location.hash || '').replace('#', '');
    if (h === 'wrap' || h === 'topotransfer') {
      showTab(h);
      setTimeout(function () { var s = document.getElementById('step-3'); if (s) s.scrollIntoView(); }, 0);
    } else {
      showTab('wrap');
    }
    window.addEventListener('hashchange', function () {
      var n = (location.hash || '').replace('#', '');
      if (n === 'wrap' || n === 'topotransfer') showTab(n);
    });
  }

  /* ---- copy prompt / copy code ---- */
  document.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('.mmt .copy') : null;
    if (!b) return;
    var text = (b.hasAttribute('data-raw') ? '' : PREFIX) + b.getAttribute('data-copy');
    var done = function () {
      var old = b.textContent;
      b.textContent = 'Copied';
      b.classList.add('done');
      setTimeout(function () { b.textContent = old; b.classList.remove('done'); }, 1600);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallback(text); done(); });
    } else { fallback(text); done(); }
  });
  function fallback(text) {
    var ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (err) { /* nothing more to do */ }
    document.body.removeChild(ta);
  }

  /* ---- pose slider ---- */
  var pose = document.getElementById('pose');
  if (pose) {
    var view = pose.querySelector('.pose-view img');
    var range = document.getElementById('pose-range');
    var which = 'jaw';
    var cache = {};
    function src(k, i) { return MEDIA + 'pose_' + k + '_' + i + '.webp'; }
    function show() {
      var i = parseInt(range.value, 10);
      view.src = src(which, i);
      var label = pose.querySelector('[data-pose="' + which + '"]').textContent;
      view.alt = 'Rigged head, ' + label.toLowerCase() + ', step ' + i + ' of 6';
    }
    function warm(k) {
      if (cache[k]) return;
      cache[k] = true;
      for (var i = 0; i <= 6; i++) { var im = new Image(); im.src = src(k, i); }
    }
    pose.addEventListener('click', function (e) {
      var b = e.target.closest('[data-pose]');
      if (!b) return;
      which = b.getAttribute('data-pose');
      Array.prototype.forEach.call(pose.querySelectorAll('[data-pose]'), function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      warm(which);
      show();
    });
    range.addEventListener('input', show);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en, io) { if (en[0].isIntersecting) { warm(which); io.disconnect(); } }, { rootMargin: '200px' }).observe(pose);
    } else { warm(which); }
  }
})();
