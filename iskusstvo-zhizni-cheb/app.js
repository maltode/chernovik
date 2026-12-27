// Солнце с логотипа дышит само: вдох 4 секунды, выдох 6
(function () {
  'use strict';
  var d = document.getElementById('disk'), l = document.getElementById('luchi'), v = document.getElementById('vd'), t0 = 0, faza = '';
  function plavno(x) { return (1 - Math.cos(Math.PI * x)) / 2; }
  function kadr(t) {
    if (!t0) t0 = t;
    var s = ((t - t0) / 1000) % 10, vdoh = s < 4, k = vdoh ? plavno(s / 4) : 1 - plavno((s - 4) / 6), f = vdoh ? 'вдох' : 'выдох';
    d.style.transform = 'scale(' + (.8 + .24 * k).toFixed(4) + ')'; l.style.transform = 'scale(' + (.84 + .2 * k).toFixed(4) + ')'; l.style.opacity = (.35 + .65 * k).toFixed(3);
    if (f !== faza) { faza = f; v.textContent = f; }
    requestAnimationFrame(kadr);
  }
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) v.textContent = 'вдох, выдох'; else requestAnimationFrame(kadr);

  var so = document.getElementById('soob'), o = document.getElementById('otpr'), f = document.querySelector('fieldset');
  function sob(k) { var x = 'Здравствуйте, Елена! Хочу прийти на бесплатное занятие «Первый шаг». ' + k + '. Когда ближайшее?'; so.textContent = x; o.href = 'https://t.me/ElenaBlinova?text=' + encodeURIComponent(x); }
  f.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; f.querySelectorAll('button').forEach(function (y) { y.setAttribute('aria-pressed', y === b); }); sob(b.dataset.t); });
  sob(f.querySelector('button').dataset.t);
})();
