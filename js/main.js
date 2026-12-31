/* =====================================================
   Alvarez Junk Removal — motion & interactions
   GSAP 3 + ScrollTrigger + Lenis (loaded from CDN).
   Everything degrades gracefully if a lib fails to load.
   ===================================================== */
(function () {
  'use strict';

  var html = document.documentElement;
  var body = document.body;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasGsap = typeof window.gsap !== 'undefined';
  var hasST = hasGsap && typeof window.ScrollTrigger !== 'undefined';
  var hasLenis = typeof window.Lenis !== 'undefined';
  var motion = hasGsap && !reduce;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (!motion) html.classList.add('no-motion');
  if (hasST) gsap.registerPlugin(ScrollTrigger);

  /* ---------- i18n ---------- */
  var EN = {}; // snapshot of English markup, filled lazily
  var lang = 'en';
  function snapshotEN() {
    document.querySelectorAll('[data-i18n],[data-i18n-html]').forEach(function (el) {
      var key = el.getAttribute('data-i18n') || el.getAttribute('data-i18n-html');
      if (!(key in EN)) EN[key] = el.innerHTML;
    });
  }
  function applyLang(next) {
    lang = next;
    var dict = next === 'es' ? (window.I18N && window.I18N.es) || {} : EN;
    document.querySelectorAll('[data-i18n],[data-i18n-html]').forEach(function (el) {
      var key = el.getAttribute('data-i18n') || el.getAttribute('data-i18n-html');
      if (key in dict) el.innerHTML = dict[key];
    });
    html.lang = next;
    document.querySelectorAll('.lang span[data-lang]').forEach(function (s) {
      s.classList.toggle('is-active', s.getAttribute('data-lang') === next);
    });
    try { localStorage.setItem('alvarez-lang', next); } catch (e) {}
    // Re-split headings so the words animate correctly in the new language
    resplit();
    if (hasST) ScrollTrigger.refresh();
  }
  snapshotEN();

  var langToggle = document.getElementById('langToggle');
  if (langToggle) langToggle.addEventListener('click', function () { applyLang(lang === 'en' ? 'es' : 'en'); });

  /* ---------- Split text ---------- */
  var splitEls = [];
  function splitWords(el) {
    // Keep <em> accent intact: split each text node / em into words
    var raw = el.innerHTML;
    el.setAttribute('data-raw', raw);
    var tmp = document.createElement('div');
    tmp.innerHTML = raw;
    var out = '';
    tmp.childNodes.forEach(function (node) {
      if (node.nodeType === 3) {
        node.textContent.split(/(\s+)/).forEach(function (w) {
          if (!w) return;
          if (/^\s+$/.test(w)) { out += ' '; return; }
          out += '<span class="sw"><span>' + w + '</span></span>';
        });
      } else if (node.nodeType === 1) {
        var tag = node.tagName.toLowerCase();
        node.textContent.split(/(\s+)/).forEach(function (w) {
          if (!w) return;
          if (/^\s+$/.test(w)) { out += ' '; return; }
          out += '<span class="sw"><' + tag + '><span>' + w + '</span></' + tag + '></span>';
        });
      }
    });
    el.innerHTML = out;
  }
  function resplit() {
    if (!motion) return;
    splitEls.forEach(function (st) { if (st && st.kill) st.kill(); });
    splitEls = [];
    document.querySelectorAll('[data-split]').forEach(function (el) {
      splitWords(el);
      var inner = el.querySelectorAll('.sw > span, .sw > em > span');
      gsap.set(inner, { y: 0, yPercent: 110 }); // y:0 clears the CSS pre-hide offset GSAP parses in px
      var st = gsap.to(inner, {
        yPercent: 0, duration: 1.1, ease: 'power4.out', stagger: 0.05,
        scrollTrigger: { trigger: el, start: 'top 85%', once: true }
      });
      splitEls.push(st.scrollTrigger);
    });
  }

  /* ---------- Lenis smooth scroll ---------- */
  var lenis = null;
  if (hasLenis && !reduce) {
    lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1, smoothWheel: true });
    if (hasST) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
    } else {
      (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0);
    }
  }
  function scrollTo(target) {
    var el = typeof target === 'string' ? document.querySelector(target) : target;
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: -8, duration: 1.4 });
    else el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  }
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (id.length < 2) return;
      var el = document.querySelector(id);
      if (!el) return;
      e.preventDefault();
      closeMenu();
      scrollTo(el);
      history.replaceState(null, '', id);
    });
  });

  /* ---------- Preloader + hero intro ---------- */
  var pre = document.getElementById('preloader');
  body.classList.add('is-loading');
  function introHero() {
    if (!motion) {
      pre && pre.remove();
      body.classList.remove('is-loading');
      return;
    }
    var tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
    tl.to('.hero__title .word', { y: 0, duration: 1.1, stagger: 0.12 }, 0)
      .to('.hero__eyebrow', { opacity: 1, y: 0, duration: 0.8 }, 0.1)
      .to('.hero__sub', { opacity: 1, y: 0, duration: 0.9 }, 0.45)
      .to('.hero__cta', { opacity: 1, y: 0, duration: 0.9 }, 0.6)
      .to('.hero__chips', { opacity: 1, y: 0, duration: 0.9 }, 0.75)
      .to('.hero__scroll', { opacity: 1, duration: 0.8 }, 1.1)
      .fromTo('.hero__logo', { opacity: 0, y: 30, scale: 0.9, rotate: -5 }, { opacity: 1, y: 0, scale: 1, rotate: 0, duration: 1.4, ease: 'power4.out' }, 0.25)
      .fromTo('.hero__bg img', { scale: 1.25 }, { scale: 1.12, duration: 2.4, ease: 'power2.out' }, 0);
    // gentle float once it has landed
    gsap.to('.hero__logo img', { y: -12, duration: 2.8, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 1.6 });
  }
  function runPreloader() {
    if (!motion || !pre) { introHero(); return; }
    var tl = gsap.timeline({
      onComplete: function () {
        pre.remove();
        body.classList.remove('is-loading');
        introHero();
      }
    });
    tl.to('.preloader__bar i', { scaleX: 1, duration: 1.1, ease: 'power2.inOut' }, 0)
      .to('.preloader__logo', { opacity: 1, scale: 1, duration: 0.9, ease: 'power3.out' }, 0.05)
      .to('.preloader__inner', { y: -20, opacity: 0, duration: 0.5, ease: 'power2.in' }, 1.15)
      .to(pre, { yPercent: -100, duration: 0.8, ease: 'power4.inOut' }, 1.3);
  }
  // Start once hero image is in (or after a cap so slow networks don't stall)
  var heroImg = document.querySelector('.hero__bg img');
  var started = false;
  function start() { if (started) return; started = true; runPreloader(); }
  if (heroImg && heroImg.complete) start();
  else if (heroImg) { heroImg.addEventListener('load', start); heroImg.addEventListener('error', start); }
  setTimeout(start, 2500);

  /* ---------- Nav behaviour ---------- */
  var nav = document.getElementById('nav');
  var lastY = 0;
  function onScroll(y) {
    nav.classList.toggle('is-scrolled', y > 24);
    if (y > lastY + 6 && y > 200 && !menuOpen) nav.classList.add('is-hidden');
    else if (y < lastY - 6 || y < 200) nav.classList.remove('is-hidden');
    lastY = y;
    var sb = document.getElementById('stickybar');
    if (sb) sb.classList.toggle('is-visible', y > window.innerHeight * 0.6);
  }
  if (lenis) lenis.on('scroll', function (e) { onScroll(e.scroll); });
  else window.addEventListener('scroll', function () { onScroll(window.scrollY); }, { passive: true });

  // Nav colour follows the section under it
  if (hasST) {
    document.querySelectorAll('[data-theme]').forEach(function (sec) {
      ScrollTrigger.create({
        trigger: sec, start: 'top 60px', end: 'bottom 60px',
        onToggle: function (self) { if (self.isActive) body.classList.toggle('nav-light', sec.getAttribute('data-theme') === 'light'); }
      });
    });
  }

  /* ---------- Mobile menu ---------- */
  var burger = document.getElementById('burger');
  var menu = document.getElementById('menu');
  var menuOpen = false;
  function openMenu() {
    menuOpen = true;
    burger.classList.add('is-open'); burger.setAttribute('aria-expanded', 'true');
    menu.classList.add('is-open'); menu.setAttribute('aria-hidden', 'false');
    nav.classList.remove('is-hidden');
    if (lenis) lenis.stop(); else body.style.overflow = 'hidden';
  }
  function closeMenu() {
    if (!menuOpen) return;
    menuOpen = false;
    burger.classList.remove('is-open'); burger.setAttribute('aria-expanded', 'false');
    menu.classList.remove('is-open'); menu.setAttribute('aria-hidden', 'true');
    if (lenis) lenis.start(); else body.style.overflow = '';
  }
  if (burger) burger.addEventListener('click', function () { menuOpen ? closeMenu() : openMenu(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeMenu(); closeLightbox(); } });

  /* ---------- Marquee: duplicate for seamless loop ---------- */
  var track = document.getElementById('marqueeTrack');
  if (track) track.innerHTML += track.innerHTML;

  /* ---------- Scroll reveals ---------- */
  if (motion && hasST) {
    // Group reveals by their parent so siblings stagger together
    var groups = new Map();
    document.querySelectorAll('[data-reveal]').forEach(function (el) {
      var p = el.parentElement;
      if (!groups.has(p)) groups.set(p, []);
      groups.get(p).push(el);
    });
    groups.forEach(function (els) {
      els.forEach(function (el, i) {
        gsap.to(el, {
          opacity: 1, y: 0, duration: 1, ease: 'power3.out', delay: (i % 4) * 0.08,
          scrollTrigger: { trigger: el, start: 'top 88%', once: true }
        });
      });
    });

    // Hero image drift on scroll
    gsap.to('.hero__bg img', { yPercent: 14, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hero__content', { yPercent: -10, opacity: 0.2, ease: 'none', scrollTrigger: { trigger: '.hero', start: '40% top', end: 'bottom top', scrub: true } });
    // Badge: explicit start values + no immediateRender, otherwise the scrub tween captures the
    // pre-intro opacity (0) as its start and the badge never comes back after scrolling up.
    // No opacity fade here on purpose — the badge stays solid while the hero is on screen.
    gsap.fromTo('.hero__logo', { yPercent: 0, opacity: 1 }, { yPercent: -16, opacity: 1, ease: 'none', immediateRender: false, scrollTrigger: { trigger: '.hero', start: '30% top', end: 'bottom top', scrub: true } });

    // Parallax figures in the yard section (desktop only — on phones the collage is a short strip and the drift makes tiles collide)
    if (window.matchMedia('(min-width: 861px)').matches) document.querySelectorAll('[data-parallax]').forEach(function (el) {
      var amt = parseFloat(el.getAttribute('data-parallax')) || 0;
      gsap.fromTo(el, { yPercent: -amt }, { yPercent: amt, ease: 'none', scrollTrigger: { trigger: el.closest('.section') || el, start: 'top bottom', end: 'bottom top', scrub: 1.2 } });
    });

    // Steps connector draws itself
    var line = document.querySelector('.steps__line path');
    if (line) gsap.to(line, { strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut', scrollTrigger: { trigger: '.steps', start: 'top 75%', once: true } });

    // Gallery items scale in slightly
    gsap.utils.toArray('.gallery__item img').forEach(function (img) {
      gsap.fromTo(img, { scale: 1.18 }, { scale: 1, duration: 1.6, ease: 'power3.out', scrollTrigger: { trigger: img, start: 'top 92%', once: true } });
    });

    // Before/after auto-wipe (scroll-scrubbed)
    document.querySelectorAll('[data-wipe]').forEach(function (w) {
      var before = w.querySelector('.wipe__before');
      gsap.fromTo(before, { clipPath: 'inset(0 0 0 0)' }, {
        clipPath: 'inset(0 0 0 100%)', ease: 'none',
        scrollTrigger: { trigger: w, start: 'top 80%', end: 'bottom 35%', scrub: 0.6 }
      });
    });

    // Contact phone fills on scroll
    var fill = document.querySelector('.contact__phone-fill');
    if (fill) gsap.fromTo(fill, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 1.4, ease: 'power3.inOut', scrollTrigger: { trigger: '.contact__phone', start: 'top 80%', once: true } });

    resplit();
  }

  /* ---------- Drag compare sliders ---------- */
  document.querySelectorAll('[data-compare]').forEach(function (c) {
    var before = c.querySelector('.compare__before');
    var handle = c.querySelector('.compare__handle');
    var dragging = false;
    var pos = 50;
    function size() { before.style.setProperty('--w', c.offsetWidth + 'px'); }
    function set(p) {
      pos = Math.max(2, Math.min(98, p));
      before.style.width = pos + '%';
      handle.style.left = pos + '%';
    }
    function fromEvent(e) {
      var r = c.getBoundingClientRect();
      var x = (e.touches ? e.touches[0].clientX : e.clientX) - r.left;
      set((x / r.width) * 100);
    }
    size(); set(50);
    window.addEventListener('resize', size);
    c.addEventListener('pointerdown', function (e) { dragging = true; c.setPointerCapture(e.pointerId); fromEvent(e); });
    c.addEventListener('pointermove', function (e) { if (dragging) fromEvent(e); });
    c.addEventListener('pointerup', function () { dragging = false; });
    c.addEventListener('pointercancel', function () { dragging = false; });
    c.addEventListener('lostpointercapture', function () { dragging = false; });
    // Tease: nudge the handle once when it scrolls into view
    if (motion && hasST) {
      ScrollTrigger.create({
        trigger: c, start: 'top 75%', once: true,
        onEnter: function () {
          var o = { v: 50 };
          gsap.to(o, { v: 32, duration: 0.7, ease: 'power2.inOut', onUpdate: function () { if (!dragging) set(o.v); } })
            .then(function () { return gsap.to(o, { v: 62, duration: 0.9, ease: 'power2.inOut', onUpdate: function () { if (!dragging) set(o.v); } }); })
            .then(function () { return gsap.to(o, { v: 50, duration: 0.6, ease: 'power2.inOut', onUpdate: function () { if (!dragging) set(o.v); } }); });
        }
      });
    }
  });

  /* ---------- Magnetic buttons (desktop only) ---------- */
  if (motion && fine) {
    document.querySelectorAll('[data-magnetic]').forEach(function (btn) {
      var strength = 0.35;
      btn.addEventListener('mousemove', function (e) {
        var r = btn.getBoundingClientRect();
        var x = e.clientX - (r.left + r.width / 2);
        var y = e.clientY - (r.top + r.height / 2);
        gsap.to(btn, { x: x * strength, y: y * strength, duration: 0.5, ease: 'power3.out' });
      });
      btn.addEventListener('mouseleave', function () {
        gsap.to(btn, { x: 0, y: 0, duration: 0.8, ease: 'elastic.out(1, 0.4)' });
      });
    });
  }

  /* ---------- Card tilt (desktop only) ---------- */
  if (motion && fine) {
    document.querySelectorAll('.card--photo, .card--icon').forEach(function (card) {
      card.addEventListener('mousemove', function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        gsap.to(card, { rotateY: px * 6, rotateX: -py * 6, transformPerspective: 900, duration: 0.6, ease: 'power3.out' });
      });
      card.addEventListener('mouseleave', function () {
        gsap.to(card, { rotateY: 0, rotateX: 0, duration: 0.9, ease: 'power3.out' });
      });
    });
  }

  /* ---------- Lightbox ---------- */
  var lb = document.getElementById('lightbox');
  var lbImg = lb ? lb.querySelector('img') : null;
  function openLightbox(src, alt) {
    if (!lb) return;
    lbImg.src = src; lbImg.alt = alt || '';
    lb.classList.add('is-open'); lb.setAttribute('aria-hidden', 'false');
    if (lenis) lenis.stop(); else body.style.overflow = 'hidden';
    if (motion) gsap.fromTo(lbImg, { scale: 0.92, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, ease: 'power3.out' });
  }
  function closeLightbox() {
    if (!lb || !lb.classList.contains('is-open')) return;
    lb.classList.remove('is-open'); lb.setAttribute('aria-hidden', 'true');
    if (lenis) lenis.start(); else body.style.overflow = '';
  }
  document.querySelectorAll('.gallery__item img, .compare__after, .wipe__after').forEach(function (img) {
    if (img.closest('.compare') || img.closest('.wipe')) return; // sliders handle their own pointer events
    img.parentElement.addEventListener('click', function () { openLightbox(img.src, img.alt); });
  });
  if (lb) lb.addEventListener('click', closeLightbox);

  /* ---------- Misc ---------- */
  var yr = document.getElementById('year');
  if (yr) yr.textContent = new Date().getFullYear();

  // Restore language preference (after snapshot + initial split)
  try {
    var saved = localStorage.getItem('alvarez-lang');
    if (saved === 'es') applyLang('es');
  } catch (e) {}

  window.addEventListener('load', function () { if (hasST) ScrollTrigger.refresh(); });
})();
