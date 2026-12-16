(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;

  /* nav border on scroll (same as the home page) */
  var nav = $('.nav');
  var onScroll = function () { nav.classList.toggle('scrolled', window.scrollY > 8); };
  onScroll(); window.addEventListener('scroll', onScroll, { passive: true });

  /* reveal: cards, rows, and highlighter marks in section heads */
  var targets = $$('.reveal, .sec-head');
  if (hasIO && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.2, rootMargin: '0px 0px -40px 0px' });
    targets.forEach(function (t) { io.observe(t); });
  } else { targets.forEach(function (t) { t.classList.add('in'); }); }

  /* promise slip: count to 150 with the bar */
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

  /* generic tabs helper */
  var tabs = function (list, onChange) {
    var current = 0;
    var show = function (i, focus) {
      current = (i + list.length) % list.length;
      list.forEach(function (t, j) {
        var on = j === current;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        var p = document.getElementById(t.getAttribute('aria-controls'));
        if (p) p.hidden = !on;
      });
      if (focus) list[current].focus();
      if (onChange) onChange(current);
    };
    return { show: show, get: function () { return current; } };
  };
  var keys = function (list, ctl, stop) {
    list.forEach(function (t, i) {
      t.addEventListener('click', function () { stop(); ctl.show(i); });
      t.addEventListener('keydown', function (e) {
        var k = e.key, n = null, c = ctl.get();
        if (k === 'ArrowDown' || k === 'ArrowRight') n = c + 1;
        else if (k === 'ArrowUp' || k === 'ArrowLeft') n = c - 1;
        else if (k === 'Home') n = 0; else if (k === 'End') n = list.length - 1;
        if (n !== null) { e.preventDefault(); stop(); ctl.show(n, true); }
      });
    });
  };

  /* portal places */
  var places = $$('.places [role="tab"]');
  if (places.length) {
    var pc = tabs(places, function (i) {
      var img = document.getElementById(places[i].getAttribute('aria-controls'));
      if (img && img.loading === 'lazy') img.loading = 'eager';
    });
    var cyc = null, took = false;
    var stopP = function () { took = true; if (cyc) { clearInterval(cyc); cyc = null; } };
    keys(places, pc, stopP);
    pc.show(0);
    // load the other screens once the portal is close, so switching never shows a blank phone
    var warm = function () { $$('.ph-screen img').forEach(function (im) { im.loading = 'eager'; if (im.hidden) { var x = new Image(); x.src = im.currentSrc || im.src; } }); };
    if (hasIO) { var wio = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { warm(); wio.disconnect(); } }, { rootMargin: '600px 0px' }); wio.observe($('.portal-body')); } else warm();
    var phone = $('.phone'); if (phone) phone.addEventListener('pointerdown', stopP);
    if (hasIO && !reduce) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting && !took && !cyc) cyc = setInterval(function () { pc.show(pc.get() + 1); }, 3400);
          if (!e.isIntersecting && cyc) { clearInterval(cyc); cyc = null; }
        });
      }, { threshold: 0.45 }).observe($('.portal-body'));
    }
  }

  /* one campaign: four stops, auto-advancing until someone picks one */
  var stops = $$('.c-stop');
  if (stops.length) {
    var bar = $('.c-bar i'), DUR = 4500, timer = null, cTook = false;
    var runBar = function () {
      if (!bar) return;
      bar.classList.remove('run'); void bar.offsetWidth;
      if (!cTook && !reduce) { bar.style.width = ''; bar.style.setProperty('--dur', DUR + 'ms'); bar.classList.add('run'); }
    };
    var cc = tabs(stops, function (i) {
      runBar();
      if (cTook && bar) bar.style.width = ((i + 1) / stops.length * 100) + '%';
      var trk = $('.c-track'); var s = stops[i];
      if (trk && trk.scrollWidth > trk.clientWidth) trk.scrollTo({ left: s.offsetLeft - 24, behavior: reduce ? 'auto' : 'smooth' });
    });
    var pause = function () { if (timer) { clearInterval(timer); timer = null; } };
    var stopC = function () { cTook = true; pause(); };
    keys(stops, cc, stopC);
    cc.show(0);
    if (bar) bar.classList.remove('run');
    var play = function () { if (timer || cTook || reduce) return; cc.show(cc.get()); timer = setInterval(function () { cc.show(cc.get() + 1); }, DUR); };
    if (hasIO) {
      new IntersectionObserver(function (es) { es.forEach(function (e) { e.isIntersecting ? play() : pause(); }); }, { threshold: 0.4 }).observe($('.c-flow'));
    }
    document.addEventListener('visibilitychange', function () { if (document.hidden) pause(); });
  }
})();
