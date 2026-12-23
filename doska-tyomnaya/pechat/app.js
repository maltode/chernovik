/* Приводка: красная краска съезжает с молочной и садится на место. Палец чуть сбивает её снова. */
(function () {
  var v = document.getElementById('verh'), tiho = matchMedia('(prefers-reduced-motion: reduce)').matches, x = 7, y = 5, cx = 7, cy = 5, vx = 0, vy = 0, idet = 0, b0 = 0;
  function kadr(n) { var dt = Math.min(.04, (n - b0) / 1000); b0 = n; vx += ((cx - x) * 90 - vx * 11) * dt; vy += ((cy - y) * 90 - vy * 11) * dt; x += vx * dt; y += vy * dt; v.style.setProperty('--px', x.toFixed(2) + 'px'); v.style.setProperty('--py', y.toFixed(2) + 'px');
    if (Math.abs(cx - x) + Math.abs(cy - y) < .05 && Math.abs(vx) + Math.abs(vy) < .1) { idet = 0; return; } requestAnimationFrame(kadr); }
  function poshli() { if (!tiho && !idet) { idet = 1; b0 = performance.now(); requestAnimationFrame(kadr); } }
  if (!tiho) { x = 34; y = 22; v.style.setProperty('--px', '34px'); v.style.setProperty('--py', '22px'); setTimeout(poshli, 500); }
  v.addEventListener('pointermove', function (e) { cx = 7 + (e.clientX / innerWidth - .5) * 12; cy = 5 + (e.clientY / innerHeight - .5) * 9; poshli(); });
  v.addEventListener('pointerdown', function () { vx += 160; vy -= 90; poshli(); }); v.addEventListener('pointerleave', function () { cx = 7; cy = 5; poshli(); });
  var b = [].slice.call(document.querySelectorAll('#uslugi button')), $ = function (i) { return document.getElementById(i); }, S = { 60: ['Сегодня в 18:40', 'Стрижка займёт час, свободно второе кресло.'], 40: ['Сегодня в 17:20', 'Борода займёт сорок минут, с горячим полотенцем.'], 25: ['Сегодня в 13:10', 'Двадцать пять минут, успеете в обед.'], 30: ['Завтра в 11:00', 'Полчаса, бритву точим при вас.'] };
  b.forEach(function (q) { q.addEventListener('click', function () { b.forEach(function (z) { z.setAttribute('aria-pressed', z === q); }); $('i2').textContent = S[q.dataset.m][0]; $('i3').textContent = S[q.dataset.m][1]; }); });
})();
