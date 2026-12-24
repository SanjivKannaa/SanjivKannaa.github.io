/* Sanjiv Kannaa portfolio: small vanilla JS, no dependencies. */
(function () {
  'use strict';

  var doc = document.documentElement;
  doc.classList.add('js');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $all(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }

  /* ---------- Theme ---------- */
  var themeBtn = $('#theme-toggle');
  function syncThemeLabel() {
    var light = doc.getAttribute('data-theme') === 'light';
    themeBtn.setAttribute('aria-label', light ? 'Switch to dark theme' : 'Switch to light theme');
    var meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', light ? '#f6f7fb' : '#07090d');
  }
  if (themeBtn) {
    syncThemeLabel();
    themeBtn.addEventListener('click', function () {
      var next = doc.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      doc.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) {}
      syncThemeLabel();
    });
  }

  /* ---------- Nav ---------- */
  var nav = $('.nav');
  var navToggle = $('#nav-toggle');
  var navLinks = $('#nav-links');
  function closeMenu() {
    navLinks.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Open menu');
  }
  navToggle.addEventListener('click', function () {
    var open = navLinks.classList.toggle('is-open');
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  $all('a', navLinks).forEach(function (a) { a.addEventListener('click', closeMenu); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && navLinks.classList.contains('is-open')) { closeMenu(); navToggle.focus(); }
  });

  function onScroll() { nav.classList.toggle('is-scrolled', window.scrollY > 12); }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* Active section highlighting */
  if ('IntersectionObserver' in window) {
    var linkFor = {};
    $all('a', navLinks).forEach(function (a) { linkFor[a.getAttribute('href').slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && linkFor[en.target.id]) {
          $all('a', navLinks).forEach(function (a) { a.classList.remove('is-active'); a.removeAttribute('aria-current'); });
          linkFor[en.target.id].classList.add('is-active');
          linkFor[en.target.id].setAttribute('aria-current', 'true');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $all('main section[id]').forEach(function (s) { spy.observe(s); });
  }

  /* ---------- Reveal on scroll ---------- */
  var reveals = $all('.reveal');
  // stagger siblings inside grids
  reveals.forEach(function (el) {
    var parent = el.parentElement;
    if (!parent) return;
    var sibs = $all(':scope > .reveal', parent);
    var i = sibs.indexOf(el);
    if (i > 0) el.style.setProperty('--d', Math.min(i, 6) * 70 + 'ms');
  });
  if (reduceMotion || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Counters ---------- */
  var counters = $all('.count');
  if (!reduceMotion && 'IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target, to = +el.getAttribute('data-to'), start = null, dur = 1400;
        function step(ts) {
          if (!start) start = ts;
          var p = Math.min((ts - start) / dur, 1);
          var eased = 1 - Math.pow(1 - p, 4);
          el.textContent = Math.round(to * eased);
          if (p < 1) requestAnimationFrame(step);
        }
        el.textContent = '0';
        requestAnimationFrame(step);
        cio.unobserve(el);
      });
    }, { threshold: 0.6 });
    counters.forEach(function (c) { cio.observe(c); });
  }

  /* ---------- Role rotator ---------- */
  var rotator = $('#rotator');
  var roles = ['Database Administrator', 'Database Automation', 'Database Reliability', 'CyberSecurity Enthusiast'];
  if (rotator && !reduceMotion) {
    var ri = 0, ci = roles[0].length, deleting = true;
    function tick() {
      var word = roles[ri];
      if (deleting) {
        ci--;
        rotator.textContent = word.slice(0, ci);
        if (ci <= 0) { deleting = false; ri = (ri + 1) % roles.length; }
        setTimeout(tick, 38);
      } else {
        word = roles[ri];
        ci++;
        rotator.textContent = word.slice(0, ci);
        if (ci >= word.length) { deleting = true; setTimeout(tick, 2200); }
        else setTimeout(tick, 70);
      }
    }
    setTimeout(tick, 2200);
  }

  /* ---------- Terminal typing ---------- */
  var term = $('#terminal code');
  if (term && !reduceMotion) {
    var finalHTML = term.innerHTML;
    var lines = finalHTML.split('\n');
    term.innerHTML = '';
    var li = 0;
    function textOf(html) { var d = document.createElement('div'); d.innerHTML = html; return d.textContent; }
    function nextLine() {
      if (li >= lines.length) return;
      var html = lines[li];
      var isCmd = html.indexOf('t-prompt') !== -1 && li < lines.length - 1;
      var prefix = term.innerHTML + (li ? '\n' : '');
      if (isCmd) {
        var cmd = textOf(html).replace(/^\$\s?/, '');
        var k = 0;
        (function type() {
          term.innerHTML = prefix + '<span class="t-prompt">$</span> ' + cmd.slice(0, k).replace(/&/g, '&amp;').replace(/</g, '&lt;') + '<span class="caret caret--block"></span>';
          if (k++ < cmd.length) setTimeout(type, 28 + Math.random() * 40);
          else { term.innerHTML = prefix + html; li++; setTimeout(nextLine, 380); }
        })();
      } else {
        term.innerHTML = prefix + html;
        li++;
        setTimeout(nextLine, 90);
      }
    }
    setTimeout(nextLine, 500);
  }

  /* ---------- Pointer glow on feature cards ---------- */
  if (!reduceMotion && window.matchMedia('(hover: hover)').matches) {
    $all('[data-tilt]').forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        card.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
  }

  /* ---------- Background topology (replica-set style nodes) ---------- */
  var canvas = $('#topology');
  if (canvas && !reduceMotion && canvas.getContext) {
    var ctx = canvas.getContext('2d');
    var nodes = [], W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2), running = true, packets = [];
    function accent() { return getComputedStyle(doc).getPropertyValue('--accent').trim() || '#5eead4'; }
    var color = accent();
    function resize() {
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.round(Math.min(56, (W * H) / 26000));
      nodes = [];
      for (var i = 0; i < count; i++) {
        nodes.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - 0.5) * 0.18, vy: (Math.random() - 0.5) * 0.18, r: Math.random() * 1.4 + 0.6 });
      }
    }
    function hexA(hex, a) {
      var m = hex.replace('#', '');
      if (m.length === 3) m = m.split('').map(function (c) { return c + c; }).join('');
      var n = parseInt(m, 16);
      return 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')';
    }
    var LINK = 140;
    function frame() {
      if (!running) return;
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < nodes.length; i++) {
        var a = nodes[i];
        a.x += a.vx; a.y += a.vy;
        if (a.x < 0 || a.x > W) a.vx *= -1;
        if (a.y < 0 || a.y > H) a.vy *= -1;
        for (var j = i + 1; j < nodes.length; j++) {
          var b = nodes[j], dx = a.x - b.x, dy = a.y - b.y, d = Math.sqrt(dx * dx + dy * dy);
          if (d < LINK) {
            ctx.strokeStyle = hexA(color, (1 - d / LINK) * 0.22);
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
            if (Math.random() < 0.0006 && packets.length < 6) packets.push({ a: a, b: b, t: 0 });
          }
        }
        ctx.fillStyle = hexA(color, 0.55);
        ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2); ctx.fill();
      }
      // packets travelling along links, like replication traffic
      for (var p = packets.length - 1; p >= 0; p--) {
        var pk = packets[p];
        pk.t += 0.012;
        if (pk.t >= 1) { packets.splice(p, 1); continue; }
        var px = pk.a.x + (pk.b.x - pk.a.x) * pk.t, py = pk.a.y + (pk.b.y - pk.a.y) * pk.t;
        ctx.fillStyle = hexA(color, 0.9);
        ctx.shadowColor = color; ctx.shadowBlur = 10;
        ctx.beginPath(); ctx.arc(px, py, 1.8, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
      }
      requestAnimationFrame(frame);
    }
    resize();
    var rt;
    window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(resize, 150); });
    document.addEventListener('visibilitychange', function () {
      var vis = document.visibilityState === 'visible';
      if (vis && !running) { running = true; requestAnimationFrame(frame); } else if (!vis) running = false;
    });
    if (themeBtn) themeBtn.addEventListener('click', function () { color = accent(); });
    requestAnimationFrame(frame);
  }

  /* ---------- Lightbox ---------- */
  var lb = $('#lightbox'), lbImg = $('#lightbox-img'), lbCap = $('#lightbox-cap');
  var shots = $all('.shot[data-full]');
  var current = 0, lastFocus = null;
  function show(i) {
    current = (i + shots.length) % shots.length;
    var s = shots[current], img = $('img', s);
    lbImg.src = s.getAttribute('data-full');
    lbImg.alt = img ? img.alt : '';
    lbCap.textContent = s.getAttribute('data-caption') + '  ·  ' + (current + 1) + ' / ' + shots.length;
  }
  function openLb(i) {
    lastFocus = document.activeElement;
    show(i);
    lb.hidden = false;
    document.body.style.overflow = 'hidden';
    $('.lightbox__close', lb).focus();
  }
  function closeLb() {
    lb.hidden = true;
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }
  shots.forEach(function (s, i) { s.addEventListener('click', function () { openLb(i); }); });
  $('.lightbox__close', lb).addEventListener('click', closeLb);
  $('.lightbox__nav--prev', lb).addEventListener('click', function () { show(current - 1); });
  $('.lightbox__nav--next', lb).addEventListener('click', function () { show(current + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb || e.target.classList.contains('lightbox__figure')) closeLb(); });
  document.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') closeLb();
    else if (e.key === 'ArrowLeft') show(current - 1);
    else if (e.key === 'ArrowRight') show(current + 1);
    else if (e.key === 'Tab') {
      var f = $all('button', lb), first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  // swipe on touch
  var sx = null;
  lb.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) {
    if (sx === null) return;
    var dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
    sx = null;
  });

  /* ---------- Copy email ---------- */
  var copyBtn = $('#copy-email'), status = $('#copy-status');
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var email = copyBtn.getAttribute('data-email');
      function done(ok) {
        status.textContent = ok ? '✓ copied to clipboard' : email;
        setTimeout(function () { status.textContent = ''; }, 2600);
      }
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(email).then(function () { done(true); }, function () { done(false); });
      } else { done(false); }
    });
  }

  /* ---------- Year ---------- */
  var y = $('#year');
  if (y) y.textContent = new Date().getFullYear();
})();
