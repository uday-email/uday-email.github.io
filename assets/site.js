(function () {
  'use strict';
  var C = window.CONCEPTS || [];
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var el = function (tag, attrs, html) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    if (html != null) n.innerHTML = html;
    return n;
  };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var thumb = function (c) { return '/thumbs/' + c.slug + '.webp'; };

  /* counts */
  $$('[data-count]').forEach(function (n) { n.textContent = C.length; });
  $$('[data-next]').forEach(function (n) { n.textContent = C.length + 1; });

  /* nav border on scroll */
  var nav = $('.nav');
  var onScroll = function () { nav.classList.toggle('scrolled', window.scrollY > 8); };
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- hero wall ---------- */
  (function () {
    var wall = $('#wall'); if (!wall) return;
    var tilt = el('div', { class: 'wall-tilt' });
    var picks = C.slice(0, 15), cols = 5, durs = [96, 112, 88, 120, 104];
    for (var i = 0; i < cols; i++) {
      var col = el('div', { class: 'wall-col' + (i % 2 ? ' down' : '') });
      col.style.setProperty('--dur', durs[i] + 's');
      var items = picks.filter(function (_, k) { return k % cols === i; });
      items.concat(items).forEach(function (c, k) {
        var b = el('button', { type: 'button', class: 'wall-item', 'data-slug': c.slug, 'aria-label': 'Open the ' + c.brand + ' concept' });
        if (k >= items.length) { b.setAttribute('tabindex', '-1'); b.setAttribute('aria-hidden', 'true'); }
        var img = el('img', { src: '/thumbs/wall/' + c.slug + '.webp', alt: '', width: 460, height: Math.round(c.h * 460 / 600), decoding: 'async' });
        b.appendChild(img); col.appendChild(b);
      });
      tilt.appendChild(col);
    }
    wall.appendChild(tilt);
    wall.addEventListener('click', function (e) { var b = e.target.closest('.wall-item'); if (b) openViewer(b.getAttribute('data-slug')); });
  })();

  /* ---------- emails that move ---------- */
  (function () {
    var row = $('#motion-row'); if (!row) return;
    C.filter(function (c) { return c.motion; }).forEach(function (c, i) {
      var b = el('button', { type: 'button', class: 'mtile', 'data-slug': c.slug, 'aria-label': c.brand + ': ' + c.head + '. Open the animated email.' });
      var base = c.motion.replace(/\.gif$/, '');
      b.innerHTML = '<span class="mt-win"><video muted loop playsinline preload="none" width="360" poster="' + base + '.jpg" data-src="' + base + '.mp4" aria-hidden="true"></video></span>' +
        '<span class="c-brand">' + esc(c.brand) + '</span>' +
        '<span class="c-head">' + esc(c.head) + '</span>' +
        '<span class="mt-moves">' + esc(c.moves) + '</span>';
      row.appendChild(b);
    });
    row.addEventListener('click', function (e) { var b = e.target.closest('.mtile'); if (b) openViewer(b.getAttribute('data-slug')); });
    /* load and play each tile video only when it scrolls into view */
    var vids = [].slice.call(row.querySelectorAll('video[data-src]'));
    function start(v) { if (!v.src) { v.src = v.getAttribute('data-src'); } var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) start(e.target); else if (e.target.src) e.target.pause(); });
      }, { rootMargin: '200px 0px' });
      vids.forEach(function (v) { io.observe(v); });
    } else { vids.forEach(start); }
  })();

  /* ---------- gallery ---------- */
  var grid = $('#grid'), filters = $('#filters');
  var visible = C.slice();
  (function () {
    var cats = {}; C.forEach(function (c) { cats[c.cat] = (cats[c.cat] || 0) + 1; });
    var order = Object.keys(cats).sort(function (a, b) { return cats[b] - cats[a]; });
    var mk = function (label, n, val, on) {
      var b = el('button', { type: 'button', class: 'chip', 'aria-pressed': on ? 'true' : 'false', 'data-cat': val }, esc(label) + '<small>' + n + '</small>');
      filters.appendChild(b);
    };
    mk('All', C.length, '', true);
    var nm = C.filter(function (c) { return c.motion; }).length;
    if (nm) mk('Emails that move', nm, '__motion', false);
    order.forEach(function (k) { mk(k, cats[k], k, false); });
    filters.addEventListener('click', function (e) {
      var b = e.target.closest('.chip'); if (!b) return;
      $$('.chip', filters).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      var cat = b.getAttribute('data-cat');
      var keep = function (c) { return !cat || (cat === '__motion' ? !!c.motion : c.cat === cat); };
      visible = C.filter(keep);
      $$('.card', grid).forEach(function (card) { card.hidden = !keep(byslug(card.getAttribute('data-slug'))); });
      requestAnimationFrame(measureAll);
    });

    C.forEach(function (c) {
      var card = el('button', { type: 'button', class: 'card', 'data-slug': c.slug, 'data-cat': c.cat, 'aria-label': c.brand + ': ' + c.head + '. Open the concept.' });
      card.innerHTML =
        '<span class="win"><img src="' + thumb(c) + '" alt="" loading="lazy" decoding="async" width="600" height="' + Math.round(c.h) + '">' + (c.motion ? '<span class="mv">it moves</span>' : '') + '<span class="open">open the email</span></span>' +
        '<span class="c-brand">' + esc(c.brand) + '</span>' +
        '<span class="c-head">' + esc(c.head) + '</span>' +
        '<span class="c-type">' + esc(c.type.toLowerCase()) + '</span>';
      grid.appendChild(card);
    });
    grid.addEventListener('click', function (e) { var b = e.target.closest('.card'); if (b) openViewer(b.getAttribute('data-slug')); });
  })();

  function measure(card) {
    var win = card.querySelector('.win'), img = win.querySelector('img');
    var wh = win.clientHeight, ww = win.clientWidth; if (!wh || !ww) return;
    var c = byslug(card.getAttribute('data-slug'));
    var ih = ww * (c.h / 600);
    var dist = Math.max(0, ih - wh);
    img.style.setProperty('--shift', (-dist) + 'px');
    img.style.setProperty('--t', Math.min(16, Math.max(3, dist / 260)).toFixed(1) + 's');
  }
  function measureAll() { $$('.card', grid).forEach(function (c) { if (!c.hidden) measure(c); }); }
  window.addEventListener('resize', debounce(measureAll, 150)); measureAll();

  /* ---------- viewer ---------- */
  var dlg = $('#viewer'), frame = $('#v-frame'), ph = $('#v-ph'), mail = $('#v-mail'), stage = $('#v-stage');
  var cur = -1, list = C;
  function byslug(s) { for (var i = 0; i < C.length; i++) if (C[i].slug === s) return C[i]; return null; }
  function fit() {
    if (cur < 0) return;
    var avail = stage.clientWidth - (window.innerWidth > 900 ? 48 : 0);
    var s = Math.min(1, avail / 600);
    mail.style.zoom = s < 1 ? s : '';
  }
  function show(c) {
    list = visible.indexOf(c) > -1 ? visible : C;
    cur = list.indexOf(c);
    mail.classList.remove('loaded');
    mail.style.height = c.h + 'px';
    ph.src = thumb(c); ph.style.height = c.h + 'px';
    frame.style.height = c.h + 'px';
    frame.title = c.brand + ' email concept';
    frame.src = '/concepts/' + c.slug + '/';
    $('#v-type').textContent = c.type + ' · ' + c.cat + (c.motion ? ' · animated' : '');
    $('#v-bbrand').textContent = c.brand;
    $('#v-btype').textContent = c.type + (c.motion ? ' · animated' : '');
    setInfo(false);
    $('#v-brand').textContent = c.brand;
    $('#v-head').textContent = c.head;
    $('#v-idea').textContent = c.idea;
    $('#v-fonts').textContent = c.fonts;
    var site = $('#v-site'); site.textContent = c.site; site.href = 'https://' + c.site;
    $('#v-open').href = '/concepts/' + c.slug + '/';
    var sw = $('#v-sw'); sw.innerHTML = '';
    (c.pal || []).forEach(function (h) { sw.appendChild(el('span', null, '<i style="background:' + h + '"></i>' + h.toUpperCase())); });
    $('.v-pal').style.display = (c.pal && c.pal.length) ? '' : 'none';
    stage.scrollTop = 0;
    fit();
    if (location.hash !== '#/c/' + c.slug) history.replaceState(null, '', '#/c/' + c.slug);
  }
  frame.addEventListener('load', function () {
    try {
      var d = frame.contentDocument, m = d && d.getElementById('mail');
      if (m) { var h = Math.ceil(m.getBoundingClientRect().height); frame.style.height = h + 'px'; mail.style.height = h + 'px'; }
    } catch (e) {}
    mail.classList.add('loaded');
  });
  function small() { return window.matchMedia('(max-width: 900px)').matches; }
  function setInfo(on) {
    dlg.classList.toggle('info', on);
    $('#v-info').setAttribute('aria-expanded', on ? 'true' : 'false');
    if (on) $('#v-side').scrollTop = 0;
  }
  $('#v-info').addEventListener('click', function () { setInfo(!dlg.classList.contains('info')); });
  $('#v-hide').addEventListener('click', function () { setInfo(false); $('#v-info').focus({ preventScroll: true }); });
  $('#v-scrim').addEventListener('click', function () { setInfo(false); });
  $('#v-x').addEventListener('click', function () { dlg.close(); });
  $('#v-bprev').addEventListener('click', function () { step(-1); });
  $('#v-bnext').addEventListener('click', function () { step(1); });
  dlg.addEventListener('cancel', function (e) { if (dlg.classList.contains('info')) { e.preventDefault(); setInfo(false); } });
  function openViewer(slug) {
    var c = byslug(slug); if (!c) return;
    if (!dlg.open) { dlg.showModal(); document.documentElement.style.overflow = 'hidden'; }
    show(c);
    if (small()) { dlg.setAttribute('tabindex', '-1'); dlg.focus({ preventScroll: true }); } else $('#v-close').focus({ preventScroll: true });
  }
  function step(d) { if (cur < 0) return; show(list[(cur + d + list.length) % list.length]); }
  $('#v-prev').addEventListener('click', function () { step(-1); });
  $('#v-next').addEventListener('click', function () { step(1); });
  $('#v-close').addEventListener('click', function () { dlg.close(); });
  $('#v-cta').addEventListener('click', function (e) { e.preventDefault(); dlg.close(); setTimeout(function () { $('#write').scrollIntoView({ behavior: 'smooth' }); $('#lead input[name=name]').focus({ preventScroll: true }); }, 60); });
  dlg.addEventListener('close', function () {
    document.documentElement.style.overflow = '';
    setInfo(false);
    frame.src = 'about:blank'; cur = -1;
    if (location.hash.indexOf('#/c/') === 0) history.replaceState(null, '', location.pathname + location.search);
  });
  dlg.addEventListener('click', function (e) { if (e.target === stage) dlg.close(); });
  dlg.addEventListener('keydown', function (e) {
    if (e.target.tagName === 'INPUT') return;
    if (e.key === 'ArrowRight') { step(1); e.preventDefault(); }
    if (e.key === 'ArrowLeft') { step(-1); e.preventDefault(); }
  });
  window.addEventListener('resize', debounce(fit, 100));
  var m0 = location.hash.match(/^#\/c\/([a-z0-9-]+)/); if (m0) openViewer(m0[1]);

  /* ---------- lead form ---------- */
  (function () {
    var form = $('#lead'); if (!form) return;
    var inputs = $$('.blank input', form);
    var size = function (i) { var n = Math.max((i.value || '').length, (i.placeholder || '').length) + 2; i.style.width = Math.min(n, 34) + 'ch'; };
    inputs.forEach(function (i) { size(i); i.addEventListener('input', function () { size(i); }); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var w = form.elements.website; if (w.value && !/^https?:\/\//i.test(w.value.trim())) w.value = w.value.trim();
      if (!form.reportValidity()) return;
      form.classList.add('sending'); $('.form-error', form).hidden = true;
      if (form.elements['bot-field'] && form.elements['bot-field'].value) { return; }
      var body = new URLSearchParams(new FormData(form)).toString();
      fetch('https://uday-gurram.netlify.app/__forms.html', { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: body })
        .then(function () {
          var f = form.elements;
          $$('[data-f]').forEach(function (n) { var v = f[n.getAttribute('data-f')]; if (v && v.value) n.textContent = v.value.trim().split(n.getAttribute('data-f') === 'name' ? ' ' : '\u0000')[0]; });
          form.hidden = true; $('#letter .letter-lede').hidden = true;
          var s = $('#sent'); s.hidden = false; $('#letter').classList.add('is-sent'); s.focus();
        })
        .catch(function () { $('.form-error', form).hidden = false; })
        .then(function () { form.classList.remove('sending'); });
    });
  })();

  /* ---------- flows ---------- */
  var FLOWS = [
    { n: 'Welcome', name: 'Welcome series', goal: 'Turns a new subscriber into a first order.', trig: 'Someone joins your list from a pop-up, a footer form or a quiz.', seq: [['Straight away', 'The offer they signed up for, delivered fast'], ['Day 2', 'Your story: who is behind the brand, and why'], ['Day 4', 'Best sellers, and how to choose between them'], ['Day 7', 'Reviews that answer the doubts stopping a first order']], watch: 'Signup to first-order rate' },
    { n: 'Browse', name: 'Browse abandonment', goal: 'Brings back people who looked but never added to cart.', trig: 'A known visitor views a product and leaves.', seq: [['2 hours', 'The product they looked at, with its best review'], ['Day 1', 'Similar picks, in case it wasn’t quite right']], watch: 'Orders per email sent' },
    { n: 'Cart', name: 'Cart abandonment', goal: 'Recovers carts left behind.', trig: 'Added to cart, never started checkout.', seq: [['1 hour', 'A plain reminder, with the cart'], ['Day 1', 'Answer the objection: shipping, returns, how it works'], ['Day 3', 'A last nudge, with an incentive only if your margins allow']], watch: 'Recovered revenue per email' },
    { n: 'Checkout', name: 'Checkout abandonment', goal: 'Saves the customers who were closest to buying.', trig: 'Started checkout, didn’t pay.', seq: [['30 minutes', 'Your order is saved, one click back to it'], ['Day 1', 'Reassurance: secure payment, delivery dates, guarantees'], ['Day 2', 'Need a hand? Reply and a person answers']], watch: 'Checkout recovery rate' },
    { n: 'Post-purchase', name: 'Post-purchase', goal: 'Makes the first order feel good and sets up the second.', trig: 'A first order is placed.', seq: [['Straight away', 'Thank you, and what happens next'], ['On delivery', 'How to use it and get the most out of it'], ['Day 7', 'The story behind what they bought'], ['Day 14', 'One product that goes with it']], watch: 'Second-order rate within 60 days' },
    { n: 'Review ask', name: 'Review and photo request', goal: 'Turns happy customers into proof.', trig: 'An order is delivered and has had time to be used.', seq: [['Day 7 after delivery', 'A one-click star rating'], ['Day 14', 'Ask for a photo or a story, with points for it']], watch: 'Review rate' },
    { n: 'Replenish', name: 'Replenishment', goal: 'Reminds people before they run out.', trig: 'Timed to how long the product lasts.', seq: [['A week before it runs out', 'Running low? Reorder in one click'], ['When it runs out', 'Switch to subscribe and save']], watch: 'Reorder rate' },
    { n: 'Back in stock', name: 'Back in stock and price drop', goal: 'Catches demand you would otherwise lose.', trig: 'A customer asked to be told, or something they viewed drops in price.', seq: [['The moment it’s back', 'It’s back, in their size or flavour'], ['Day 1', 'Last call before it sells out again']], watch: 'Notify-to-order rate' },
    { n: 'VIP', name: 'VIP and milestones', goal: 'Thanks your best customers out loud.', trig: 'A third order, a spend milestone, a birthday or an anniversary.', seq: [['On the milestone', 'A thank-you that isn’t a discount: early access, a gift, a note from the founder']], watch: 'Repeat rate of your top customers' },
    { n: 'Win-back', name: 'Win-back', goal: 'Wakes up customers who have gone quiet.', trig: 'No order in about twice their usual time between orders.', seq: [['Day 0', 'What’s new since they last ordered'], ['Day 7', 'The best seller they haven’t tried yet'], ['Day 14', 'A real reason to come back, then let them be']], watch: 'Reactivation rate' },
    { n: 'Sunset', name: 'Sunset', goal: 'Protects your sender reputation, so every other email lands.', trig: 'No opens or clicks for 90 to 180 days.', seq: [['Day 0', 'Still want to hear from us? One click to stay'], ['Day 5', 'A last email, then they’re quietly removed']], watch: 'Inbox placement' }
  ];
  (function () {
    var track = $('#track'), panel = $('#flow-panel'); if (!track) return;
    [['before the first order', 0], ['after the first order', 4], ['keeping them', 8]].forEach(function (p) {
      var s = el('span', { class: 'phase', 'aria-hidden': 'true' }, p[0]); s.style.left = (p[1] / FLOWS.length * 100) + '%'; track.appendChild(s);
    });
    FLOWS.forEach(function (f, i) {
      var b = el('button', { type: 'button', class: 'stop', role: 'tab', id: 'flow-' + i, 'aria-selected': i === 0 ? 'true' : 'false', 'aria-controls': 'flow-panel' }, '<span class="dot"></span><span class="s-name">' + esc(f.n) + '</span>');
      track.appendChild(b);
    });
    var render = function (i) {
      var f = FLOWS[i];
      $$('.stop', track).forEach(function (b, k) { b.setAttribute('aria-selected', k === i ? 'true' : 'false'); b.tabIndex = k === i ? 0 : -1; });
      panel.setAttribute('aria-labelledby', 'flow-' + i);
      panel.innerHTML = '<div class="fade-in"><p class="fp-name">' + esc(f.name) + ' · ' + f.seq.length + (f.seq.length > 1 ? ' emails' : ' email') + '</p><h3 class="fp-goal">' + esc(f.goal) + '</h3><p class="fp-trig"><b>What sets it off:</b> ' + esc(f.trig) + '</p><p class="fp-watch"><b>The number to watch:</b> ' + esc(f.watch) + '</p></div>' +
        '<ul class="seq fade-in">' + f.seq.map(function (s) { return '<li><span class="when">' + esc(s[0]) + '</span>' + esc(s[1]) + '</li>'; }).join('') + '</ul>';
    };
    track.addEventListener('click', function (e) { var b = e.target.closest('.stop'); if (b) render($$('.stop', track).indexOf(b)); });
    track.addEventListener('keydown', function (e) {
      var bs = $$('.stop', track), i = bs.indexOf(document.activeElement); if (i < 0) return;
      var j = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : -1;
      if (j >= 0 && j < bs.length) { render(j); bs[j].focus(); e.preventDefault(); }
    });
    render(0);
  })();

  /* ---------- subscriptions ---------- */
  var SUBS = [
    { t: 'Subscribe & save', best: 'Anything that runs out on a schedule: coffee, tea, pet food, skincare.', how: 'A small discount and free shipping for a regular delivery. Customers pick the cadence and can skip, swap or pause any time.', mails: ['A heads-up a few days before each order ships', 'Skip, swap or change the date in one click', 'Failed payment recovery', 'A save offer before they cancel', 'Thank-yous at milestones'] },
    { t: 'A curated club', best: 'Discovery categories: tea, spices, pasta, snacks.', how: 'A themed box every month or quarter, picked by the brand, with something new each time.', mails: ['What’s coming this month, to build anticipation', 'An unboxing guide, recipe or ritual', 'Rate this box'], seen: 'see it at Sfoglini’s Pasta Club and Burlap & Barrel’s Spice Club' },
    { t: 'Build your own box', best: 'Brands with lots of products and loyal regulars.', how: 'Customers choose what goes in each delivery, within a set size and price.', mails: ['Time to pick your box, with a deadline', 'We chose for you (default picks if they don’t)', 'New products to add this time'] },
    { t: 'Prepaid gift subscription', best: 'Gifting season, and products people love to give.', how: 'Three, six or twelve months paid upfront, with no auto-renew. The gift keeps arriving long after the holidays.', mails: ['A gift note to the person receiving it', 'One email with each delivery', 'A keep-it-going offer when it ends'], seen: 'see it in Sfoglini’s year of pasta and Burlap & Barrel’s Spice Club gift' },
    { t: 'Refills', best: 'Products in a jar or bottle worth keeping.', how: 'Buy the vessel once, then cheaper refills on a schedule. Better margins, less packaging.', mails: ['Refill reminder, timed to use', 'How to refill', 'The packaging they’ve saved so far'], seen: 'see it at Shelter Skin, with refills for their body butter' },
    { t: 'Membership', best: 'Brands whose customers buy often.', how: 'A perk that comes with subscribing or a yearly fee: free shipping, member prices, early access, or something for life.', mails: ['Welcome to membership', 'This month’s perks', 'Renewal reminder', 'What you’ve saved this year'], seen: 'see it at Wildgrain, where subscribers get free croissants for life' }
  ];
  (function () {
    var list = $('#subs-list'), card = $('#subs-card'); if (!list) return;
    SUBS.forEach(function (s, i) { list.appendChild(el('button', { type: 'button', class: 'sub-btn', role: 'tab', id: 'sub-' + i, 'aria-controls': 'subs-card', 'aria-selected': i === 0 ? 'true' : 'false' }, esc(s.t))); });
    var render = function (i) {
      var s = SUBS[i];
      $$('.sub-btn', list).forEach(function (b, k) { b.setAttribute('aria-selected', k === i ? 'true' : 'false'); b.tabIndex = k === i ? 0 : -1; });
      card.setAttribute('aria-labelledby', 'sub-' + i);
      card.innerHTML = '<div class="fade-in"><p class="mono">Subscription model</p><h3>' + esc(s.t) + '</h3>' +
        '<div class="row"><p class="mono">Best for</p><p>' + esc(s.best) + '</p></div>' +
        '<div class="row"><p class="mono">How it works</p><p>' + esc(s.how) + '</p></div>' +
        '<div class="row"><p class="mono">The emails it needs</p><ul>' + s.mails.map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('') + '</ul></div>' +
        (s.seen ? '<p class="seen">' + esc(s.seen) + '</p>' : '') + '</div>';
    };
    list.addEventListener('click', function (e) { var b = e.target.closest('.sub-btn'); if (b) render($$('.sub-btn', list).indexOf(b)); });
    list.addEventListener('keydown', function (e) {
      var bs = $$('.sub-btn', list), i = bs.indexOf(document.activeElement); if (i < 0) return;
      var j = e.key === 'ArrowDown' ? i + 1 : e.key === 'ArrowUp' ? i - 1 : -1;
      if (j >= 0 && j < bs.length) { render(j); bs[j].focus(); e.preventDefault(); }
    });
    render(0);
  })();

  /* ---------- loyalty ---------- */
  (function () {
    var r = $('#spend'); if (!r) return;
    var T = [
      { n: 'Member', at: 0, perks: ['1 point for every $1', 'A birthday gift', 'Points for reviews and referrals'], mails: ['Welcome to the club', 'Your points balance, every month', 'Your birthday treat'] },
      { n: 'Insider', at: 250, perks: ['Free shipping on every order', 'Early access to new drops', 'Everything Members get'], mails: ['You’re in: free shipping unlocked', 'You get first look at the new drop', 'Your points expire soon', 'Give $10, get $10'] },
      { n: 'Family', at: 600, perks: ['Double points weekends', 'A surprise gift in an order', 'A note from the founder'], mails: ['A thank-you from the founder', 'Double points this weekend', 'Something extra is in your box', 'A gentle nudge if their tier is at risk'] }
    ];
    var rungs = $$('.rung');
    var up = function () {
      var v = +r.value, t = v >= 600 ? 2 : v >= 250 ? 1 : 0, nx = T[t + 1];
      $('#spend-v').textContent = '$' + v; $('#tier-n').textContent = T[t].n;
      rungs.forEach(function (g, k) { g.classList.toggle('on', k === t); g.classList.toggle('past', k < t); });
      $('#tier-next').textContent = nx ? '$' + (nx.at - v) + ' more and they’re ' + nx.n + '. that email writes itself.' : 'top tier. now make them feel it.';
      $('#perks').innerHTML = T[t].perks.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('');
      $('#mails').innerHTML = T[t].mails.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('');
      r.setAttribute('aria-valuetext', '$' + v + ', ' + T[t].n + ' tier');
    };
    r.addEventListener('input', up); up();
  })();

  function debounce(fn, ms) { var t; return function () { clearTimeout(t); t = setTimeout(fn, ms); }; }
})();
