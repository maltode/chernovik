/* Прожектор: ищет заголовок один раз при входе, дальше слушается мыши, пальца и прокрутки. Гимнастка чуть качается. */
(function () {
  var v = document.getElementById('verh'), tiho = matchMedia('(prefers-reduced-motion: reduce)').matches; if (tiho) return;
  var x = -18, cel = 50, sk = 0, k = 0, ks = 0, idet = 0, bylo = 0;
  function kadr(n) { var dt = Math.min(.04, (n - bylo) / 1000); bylo = n; sk += ((cel - x) * 16 - sk * 5.4) * dt; x += sk * dt; ks += (-k * 9 - ks * .7) * dt; k += ks * dt;
    v.style.setProperty('--x', x.toFixed(2) + '%'); v.style.setProperty('--k', k.toFixed(3) + 'deg');
    if (Math.abs(cel - x) < .05 && Math.abs(sk) < .05 && Math.abs(k) < .03 && Math.abs(ks) < .05) { idet = 0; return; } requestAnimationFrame(kadr); }
  function poshli() { if (!idet) { idet = 1; bylo = performance.now(); requestAnimationFrame(kadr); } }
  v.style.setProperty('--x', '-18%'); setTimeout(function () { ks = 5; poshli(); }, 450);
  function kuda(e) { var r = v.getBoundingClientRect(); cel = Math.max(12, Math.min(88, (e.clientX - r.left) / r.width * 100)); poshli(); }
  v.addEventListener('pointermove', kuda); v.addEventListener('pointerdown', kuda); v.addEventListener('pointerleave', function () { cel = 50; poshli(); });
  var py = scrollY; addEventListener('scroll', function () { if (scrollY > innerHeight) return; ks += Math.max(-2, Math.min(2, (scrollY - py) * .02)); py = scrollY; poshli(); }, { passive: true });
})();
