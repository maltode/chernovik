// Первый экран: пилон стоит в одной точке, новая сцена открывается от него в обе стороны
(function () {
  'use strict';
  var per = document.getElementById('per'), k = [].slice.call(document.querySelectorAll('#sk button')), n = 0, ruka = false, viden = true, t = 0, tiho = matchMedia('(prefers-reduced-motion:reduce)').matches;
  function im(i) { return per.querySelector('.scena [data-s="' + k[i].dataset.s + '"]'); }
  function scena(i) { if (i === n) return; per.querySelectorAll('.scena img').forEach(function (x) { x.classList.remove('byl', 'otkr'); }); im(n).classList.remove('vid'); im(n).classList.add('byl'); im(i).classList.add('vid', 'otkr'); k[n].setAttribute('aria-pressed', 'false'); k[i].setAttribute('aria-pressed', 'true'); per.dataset.s = k[i].dataset.s; n = i; }
  function dalshe() { clearTimeout(t); if (!ruka && viden && !tiho) t = setTimeout(function () { var i = (n + 1) % k.length; if (im(i).complete) scena(i); dalshe(); }, 3400); }
  k.forEach(function (b, i) { b.addEventListener('click', function () { ruka = true; clearTimeout(t); scena(i); }); });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (z) { viden = z[0].isIntersecting; dalshe(); }, { threshold: .3 }).observe(per); else dalshe();

  // Подробнее: текст открывается под направлением, «Свернуть» возвращает к кнопке
  document.querySelectorAll('[data-p]').forEach(function (b) { b.addEventListener('click', function () {
    var p = document.getElementById('p-' + b.dataset.p), g = document.querySelector('[data-p="' + b.dataset.p + '"][aria-expanded]'), o = p.hidden; p.hidden = !o; g.setAttribute('aria-expanded', o); g.textContent = o ? 'Свернуть' : 'Подробнее';
    if (o) { if (p.getBoundingClientRect().top > innerHeight * .6) p.scrollIntoView({ behavior: tiho ? 'auto' : 'smooth', block: 'start' }); } else { g.focus({ preventScroll: true }); var y = g.getBoundingClientRect().top; if (y < 60 || y > innerHeight - 60) g.scrollIntoView({ behavior: 'auto', block: 'center' }); }
  }); });

  // Расписание: сегодня по Хабаровску и выбор направления
  var d = new Date(Date.now() + 10 * 36e5).getUTCDay() || 7; document.querySelector('.ned [data-d="' + d + '"]').classList.add('seg');
  document.getElementById('fned').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; this.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); document.querySelectorAll('.ned a').forEach(function (a) { a.classList.toggle('net', !!b.dataset.n && a.dataset.n !== b.dataset.n); }); });

  // Запись: две отметки собираются в сообщение
  var v = {}, so = document.getElementById('soob'), o = document.getElementById('otpr');
  function sob() { var s = 'Здравствуйте! Хочу записаться на занятие.' + (v.chto ? ' Интересует: ' + v.chto + '.' : '') + (v.opyt ? ' ' + v.opyt : '') + ' Когда можно прийти и сколько стоит?'; so.textContent = s; o.href = 'https://wa.me/79144004997?text=' + encodeURIComponent(s); }
  document.querySelectorAll('fieldset').forEach(function (f) { f.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; f.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); v[f.dataset.k] = b.dataset.t; sob(); }); });
  sob();
})();
