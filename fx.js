/* Motion layer: GSAP + ScrollTrigger + Lenis. Everything here is progressive:
   without the libraries, or with reduced motion, the site stays fully readable. */
(function () {
  var root = document.documentElement;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (reduce || !window.gsap || !window.ScrollTrigger) return;
  root.classList.add('fx');
  gsap.registerPlugin(ScrollTrigger);
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* Smooth scrolling */
  if (window.Lenis) {
    var lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    $$('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var t = document.querySelector(a.getAttribute('href'));
        if (t) { e.preventDefault(); lenis.scrollTo(t, { offset: -80 }); }
      });
    });
  }

  /* Reading progress bar */
  var bar = document.createElement('div');
  bar.className = 'fx-progress';
  document.body.appendChild(bar);
  gsap.to(bar, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });

  /* Header hides while scrolling down, comes back when scrolling up */
  var header = document.querySelector('.site-header');
  if (header) {
    ScrollTrigger.create({
      start: 120, end: 'max',
      onUpdate: function (s) { header.classList.toggle('is-hidden', s.direction === 1); },
      onLeaveBack: function () { header.classList.remove('is-hidden'); }
    });
  }

  /* Big titles: letters rise one after another */
  $$('.hero h1, .page-head h1').forEach(function (h) {
    var words = h.textContent.trim().split(/\s+/);
    h.setAttribute('aria-label', h.textContent.trim());
    h.innerHTML = words.map(function (w) {
      return '<span class="fx-w" aria-hidden="true">' + w.split('').map(function (c) {
        return '<span class="fx-ch">' + c + '</span>';
      }).join('') + '</span>';
    }).join(' ');
    gsap.from(h.querySelectorAll('.fx-ch'), { yPercent: 115, rotate: 8, duration: 0.95, ease: 'power4.out', stagger: 0.022, delay: 0.1 });
  });

  /* Hero parallax: the network drifts up, the text fades as you leave */
  if (document.querySelector('.hero')) {
    var st = { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true };
    gsap.to('.net', { yPercent: -14, rotate: -4, ease: 'none', scrollTrigger: st });
    gsap.to('.hero-text', { yPercent: 22, autoAlpha: 0.15, ease: 'none', scrollTrigger: st });
    if (fine) {
      var net = document.querySelector('.net');
      var qx = gsap.quickTo(net, 'x', { duration: 0.8, ease: 'power3' });
      var qy = gsap.quickTo(net, 'y', { duration: 0.8, ease: 'power3' });
      window.addEventListener('pointermove', function (e) {
        qx((e.clientX / innerWidth - 0.5) * 18);
        qy((e.clientY / innerHeight - 0.5) * 18);
      });
    }
  }

  /* Section headings wipe in from the left */
  $$('main h2').forEach(function (h) {
    if (h.closest('.hero')) return;
    gsap.from(h, { clipPath: 'inset(0 100% 0 0)', x: -24, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: h, start: 'top 90%', once: true } });
  });

  /* Project cards: cascade in, picture unveils from the bottom and settles */
  ScrollTrigger.batch('.work', {
    start: 'top 92%', once: true,
    onEnter: function (els) {
      gsap.from(els, { y: 70, autoAlpha: 0, duration: 1, ease: 'power3.out', stagger: 0.12 });
      els.forEach(function (el, i) {
        var m = el.querySelector('img, .tile');
        if (m) gsap.fromTo(m, { clipPath: 'inset(100% 0 0 0 round 10px)', scale: 1.25 }, { clipPath: 'inset(0% 0 0 0 round 10px)', scale: 1, duration: 1.3, ease: 'expo.out', delay: i * 0.12 });
      });
    }
  });

  /* Rows, blocks, facts and notes slide in */
  ScrollTrigger.batch('.rows > *', {
    start: 'top 92%', once: true,
    onEnter: function (els) { gsap.from(els, { x: -40, autoAlpha: 0, duration: 0.8, ease: 'power3.out', stagger: 0.07 }); }
  });
  $$('.block, .facts, .note, .gallery > *, .chips').forEach(function (el) {
    gsap.from(el, { y: 50, autoAlpha: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
  });
  $$('.chips').forEach(function (ul) {
    gsap.from(ul.children, { scale: 0.6, autoAlpha: 0, duration: 0.5, ease: 'back.out(2)', stagger: 0.05, scrollTrigger: { trigger: ul, start: 'top 92%', once: true } });
  });

  /* Pictures drift inside their frame while scrolling */
  $$('.block img, .shot img, .gallery img').forEach(function (img) {
    var frame = document.createElement('div');
    frame.className = 'fx-frame';
    img.parentNode.insertBefore(frame, img);
    frame.appendChild(img);
    gsap.fromTo(img, { yPercent: -7 }, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  /* Key figures count up */
  $$('.stat strong').forEach(function (s) {
    var end = parseFloat(s.textContent);
    if (isNaN(end)) return;
    var o = { v: 0 };
    gsap.to(o, { v: end, duration: 1.8, ease: 'power2.out', scrollTrigger: { trigger: s, start: 'top 90%', once: true },
      onUpdate: function () { s.textContent = Math.round(o.v); } });
  });

  /* Footer rises */
  gsap.from('.site-footer .wrap', { y: 30, autoAlpha: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: '.site-footer', start: 'top 98%', once: true } });

  if (!fine) return;

  /* 3D tilt on project cards */
  $$('.work').forEach(function (card) {
    var rx = gsap.quickTo(card, 'rotationX', { duration: 0.5, ease: 'power3' });
    var ry = gsap.quickTo(card, 'rotationY', { duration: 0.5, ease: 'power3' });
    gsap.set(card, { transformPerspective: 900 });
    card.addEventListener('pointermove', function (e) {
      var r = card.getBoundingClientRect();
      ry(((e.clientX - r.left) / r.width - 0.5) * 10);
      rx(-((e.clientY - r.top) / r.height - 0.5) * 10);
    });
    card.addEventListener('pointerleave', function () { rx(0); ry(0); });
  });

  /* Magnetic buttons */
  $$('.btn').forEach(function (b) {
    var mx = gsap.quickTo(b, 'x', { duration: 0.4, ease: 'power3' });
    var my = gsap.quickTo(b, 'y', { duration: 0.4, ease: 'power3' });
    b.addEventListener('pointermove', function (e) {
      var r = b.getBoundingClientRect();
      mx((e.clientX - r.left - r.width / 2) * 0.3);
      my((e.clientY - r.top - r.height / 2) * 0.4);
    });
    b.addEventListener('pointerleave', function () { mx(0); my(0); });
  });

  /* Cursor: a dot and a trailing ring that grows over anything clickable */
  var dot = document.createElement('div'), ring = document.createElement('div');
  dot.className = 'fx-dot'; ring.className = 'fx-ring';
  document.body.appendChild(ring); document.body.appendChild(dot);
  root.classList.add('fx-cursor');
  var dx = gsap.quickTo(dot, 'x', { duration: 0.08 }), dy = gsap.quickTo(dot, 'y', { duration: 0.08 });
  var rx2 = gsap.quickTo(ring, 'x', { duration: 0.45, ease: 'power3' }), ry2 = gsap.quickTo(ring, 'y', { duration: 0.45, ease: 'power3' });
  window.addEventListener('pointermove', function (e) { dx(e.clientX); dy(e.clientY); rx2(e.clientX); ry2(e.clientY); });
  document.addEventListener('pointerover', function (e) {
    ring.classList.toggle('is-link', !!e.target.closest('a, button, input, textarea, select, label'));
  });
  document.addEventListener('pointerleave', function () { gsap.to([dot, ring], { autoAlpha: 0, duration: 0.2 }); });
  document.addEventListener('pointerenter', function () { gsap.to([dot, ring], { autoAlpha: 1, duration: 0.2 }); });
})();
