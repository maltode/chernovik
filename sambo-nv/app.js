// Первый экран: дни недели пробегают сами и останавливаются на завтрашнем по времени Нижневартовска
(function () {
  'use strict';
  var kn = [].slice.call(document.querySelectorAll('#dni button')), den = document.getElementById('den'), vr = document.getElementById('vr'), ruka = false, tiho = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var s = new Date(Date.now() + 5 * 36e5).getUTCDay() || 7, z = s % 7 + 1;
  function stavit(d, slovo) { kn.forEach(function (b) { b.setAttribute('aria-pressed', +b.dataset.d === d); }); var b = kn[d - 1]; den.textContent = slovo || (d === z ? 'Завтра' : d === s ? 'Сегодня' : b.dataset.v); vr.textContent = (d === z || d === s ? b.dataset.v + ', ' : '') + b.dataset.t + ', Нефтяников, 66а'; }
  stavit(z);
  if (!tiho) { var n = 1; setTimeout(function k() { if (ruka) return; if (n > 6) return stavit(z); stavit((z - 1 + n) % 7 + 1); n++; setTimeout(k, 850); }, 2200); }
  kn.forEach(function (b) { b.addEventListener('click', function () { ruka = true; stavit(+b.dataset.d); }); });
  document.querySelector('#ned [data-d="' + z + '"]').classList.add('zav');

  // Запись: две отметки собираются в сообщение тренеру
  var v = {}, so = document.getElementById('soob'), tg = document.getElementById('tg'), wa = document.getElementById('wa');
  function sob() { var t = 'Здравствуйте, Ровшан Рафатович! Хочу записаться на самбо.' + (v.kto ? ' Придёт ' + v.kto + '.' : '') + (v.gde ? ' Удобнее ' + v.gde + '.' : '') + ' Когда можно прийти на первую тренировку и сколько стоит?'; so.textContent = t; tg.href = 'https://t.me/Aliev0Rovshan?text=' + encodeURIComponent(t); wa.href = 'https://wa.me/79221029999?text=' + encodeURIComponent(t); }
  document.querySelectorAll('.zap fieldset').forEach(function (f) { f.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; f.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); v[f.dataset.k] = b.dataset.t; sob(); }); });
  sob();
})();
