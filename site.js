(function () {
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.documentElement.classList.add('js-motion');
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  document.querySelectorAll('.works > *, .rows > *, .block, .gallery > *, .stats > *, .cols > *').forEach(function (el) {
    if (el.getBoundingClientRect().top < innerHeight * 0.92) return;
    var i = Array.prototype.indexOf.call(el.parentElement.children, el);
    el.style.setProperty('--d', Math.min(i, 4) * 0.08 + 's');
    el.classList.add('reveal'); io.observe(el);
  });
})();
