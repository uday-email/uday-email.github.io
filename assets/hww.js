(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* header border */
  var top = $('.top');
  var onScroll = function () { top.classList.toggle('scrolled', window.scrollY > 8); };
  onScroll(); window.addEventListener('scroll', onScroll, { passive: true });

  /* reveal on scroll */
  var targets = $$('.reveal, .final');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.18, rootMargin: '0px 0px -40px 0px' });
    targets.forEach(function (t) { io.observe(t); });
  } else { targets.forEach(function (t) { t.classList.add('in'); }); }

  /* promise meter count-up, timed with the bar */
  var cnt = $('.m-count');
  if (cnt && !reduce) {
    cnt.textContent = '0';
    var to = +cnt.getAttribute('data-to'), t0 = null, delay = 1100, dur = 1900;
    var ease = function (x) { return 1 - Math.pow(1 - x, 3); };
    var tick = function (ts) {
      if (!t0) t0 = ts;
      var k = Math.min(Math.max((ts - t0 - delay) / dur, 0), 1);
      cnt.textContent = Math.round(to * ease(k));
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  /* portal tabs */
  var tabs = $$('.places [role="tab"]');
  var navItems = $$('.ph-nav i');
  var current = 0, cycle = null, userTook = false;
  var show = function (i, focus) {
    current = (i + tabs.length) % tabs.length;
    tabs.forEach(function (t, j) {
      var on = j === current;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
      var p = document.getElementById(t.getAttribute('aria-controls'));
      if (p) p.hidden = !on;
    });
    var s = tabs[current].getAttribute('data-s');
    navItems.forEach(function (n) { n.classList.toggle('on', n.getAttribute('data-s') === s); });
    if (focus) tabs[current].focus();
  };
  var stopCycle = function () { userTook = true; if (cycle) { clearInterval(cycle); cycle = null; } };
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { stopCycle(); show(i); });
    t.addEventListener('keydown', function (e) {
      var k = e.key, n = null;
      if (k === 'ArrowDown' || k === 'ArrowRight') n = current + 1;
      else if (k === 'ArrowUp' || k === 'ArrowLeft') n = current - 1;
      else if (k === 'Home') n = 0; else if (k === 'End') n = tabs.length - 1;
      if (n !== null) { e.preventDefault(); stopCycle(); show(n, true); }
    });
  });
  if (tabs.length) {
    show(0);
    var phone = $('.phone');
    phone && phone.addEventListener('pointerdown', stopCycle);
    if (!reduce && 'IntersectionObserver' in window) {
      var pio = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting && !userTook && !cycle) cycle = setInterval(function () { show(current + 1); }, 3200);
          if (!e.isIntersecting && cycle) { clearInterval(cycle); cycle = null; }
        });
      }, { threshold: 0.45 });
      pio.observe($('.portal-grid'));
    }
  }

  /* one campaign: steps */
  var row = $('.flow-row');
  if (row) {
    var steps = $$('.steps li', row), stages = $$('.sg', row), bar = $('.sg-bar i', row);
    var si = 0, timer = null, stepTook = false, DUR = 4200;
    var go = function (i) {
      si = (i + steps.length) % steps.length;
      steps.forEach(function (s, j) { s.classList.toggle('is-on', j === si); });
      stages.forEach(function (s, j) { s.classList.toggle('is-on', j === si); });
      if (bar) { bar.classList.remove('run'); void bar.offsetWidth; if (!stepTook && !reduce) { bar.style.setProperty('--dur', DUR + 'ms'); bar.classList.add('run'); } else { bar.style.width = ((si + 1) / steps.length * 100) + '%'; } }
    };
    var play = function () { if (timer || stepTook || reduce) return; go(si); timer = setInterval(function () { go(si + 1); }, DUR); };
    var pause = function () { if (timer) { clearInterval(timer); timer = null; } };
    $$('.steps button', row).forEach(function (b) {
      b.addEventListener('click', function () { stepTook = true; pause(); go(+b.getAttribute('data-step')); });
    });
    if ('IntersectionObserver' in window) {
      var sio = new IntersectionObserver(function (es) { es.forEach(function (e) { e.isIntersecting ? play() : pause(); }); }, { threshold: 0.4 });
      sio.observe(row);
    }
    document.addEventListener('visibilitychange', function () { if (document.hidden) pause(); });
  }
})();
