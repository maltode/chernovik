// Две вишни на одной ветке: качаются сами, стукаются боками, от пальца или мыши отлетают
(function () {
  'use strict';
  var s = document.getElementById('vetka'), g = [document.getElementById('ya1'), document.getElementById('ya2')], u = [0, 0], v = [0, 0], viden = true, was = 0, t0 = 0, tiho = matchMedia('(prefers-reduced-motion:reduce)').matches;
  function tolk(i, sila) { v[i] += sila; }
  function kadr(t) {
    var dt = Math.min(.032, (t - was) / 1000 || 0); was = t;
    if (viden) {
      for (var i = 0; i < 2; i++) { v[i] += (-26 * u[i] - .55 * v[i]) * dt; u[i] += v[i] * dt; }
      // левая ушла вправо больше, чем правая: удар, меняются скоростями
      if (u[1] - u[0] > .6) { var c = v[0]; if (v[1] > v[0]) { v[0] = v[1] * .92; v[1] = c * .92; } var m = (u[0] + u[1]) / 2; u[0] = m - .3; u[1] = m + .3; }
      if (t - t0 > 4600) { t0 = t; tolk(0, 34); }
      g[0].setAttribute('transform', 'rotate(' + u[0].toFixed(2) + ' 505 24)'); g[1].setAttribute('transform', 'rotate(' + u[1].toFixed(2) + ' 505 24)');
    }
    requestAnimationFrame(kadr);
  }
  if (!tiho && s) {
    var x0 = null;
    s.addEventListener('pointermove', function (e) { var r = s.getBoundingClientRect(); if (x0 !== null) { var d = e.clientX - x0; tolk(e.clientX - r.left < r.width / 2 ? 0 : 1, Math.max(-7, Math.min(7, -d * .5))); } x0 = e.clientX; });
    s.addEventListener('pointerleave', function () { x0 = null; });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (z) { viden = z[0].isIntersecting; }).observe(s);
    requestAnimationFrame(function (t) { was = t; t0 = t - 3800; kadr(t); });
  }

  var so = document.getElementById('soob'), o = document.getElementById('otpr'), f = document.querySelector('fieldset');
  function sob(k) { var x = 'Здравствуйте! Хочу записаться в «Вишню», ' + k + '. Когда можно и сколько стоит занятие?'; so.textContent = x; o.href = 'https://t.me/Oksanacherry?text=' + encodeURIComponent(x); }
  f.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; f.querySelectorAll('button').forEach(function (y) { y.setAttribute('aria-pressed', y === b); }); sob(b.dataset.t); });
  sob('приду сама');
})();
