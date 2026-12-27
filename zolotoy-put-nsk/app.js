// Первый экран: рассвет над горой играет сам, слои чуть расходятся при прокрутке и движении мыши
(function () {
  'use strict';
  var per = document.getElementById('per'), sl = [].slice.call(per.querySelectorAll('.sl')), tiho = matchMedia('(prefers-reduced-motion:reduce)').matches, mx = 0, my = 0, zh = 0;
  setTimeout(function () { per.classList.add('utro'); }, tiho ? 0 : 500);
  function stavit() { zh = 0; var y = Math.min(1, scrollY / innerHeight); if (scrollY > innerHeight * 1.1) return;
    sl.forEach(function (s) { var g = +s.dataset.g; s.style.transform = 'translate3d(' + (-mx * g).toFixed(1) + 'px,' + (y * (60 - g) * 2.2 - my * g * .4).toFixed(1) + 'px,0)'; }); }
  function plan() { if (!zh) zh = requestAnimationFrame(stavit); }
  if (!tiho) { addEventListener('scroll', plan, { passive: true }); if (matchMedia('(hover:hover)').matches) per.addEventListener('mousemove', function (e) { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; plan(); }); }

  // Полтора часа: день, свечи, звёзды сменяются по мере прокрутки
  var v = document.getElementById('vech'), bylo = 0;
  function faza() { var r = v.getBoundingClientRect(), n = 1 + Math.max(0, Math.min(2, Math.floor(-r.top / (r.height - innerHeight) * 3))); if (n === bylo) return; bylo = n;
    ['k', 'f'].forEach(function (b) { for (var i = 1; i < 4; i++) v.querySelector('.' + b + i).classList.toggle('vid', i === n); }); v.querySelectorAll('.tch li').forEach(function (t, i) { t.classList.toggle('vid', i === n - 1); }); v.classList.toggle('temno', n > 1); }
  addEventListener('scroll', faza, { passive: true }); addEventListener('resize', faza); faza();

  // Ближайшее занятие по времени Новосибирска
  var t = new Date(Date.now() + 7 * 36e5), d = t.getUTCDay() || 7, m = t.getUTCHours() * 60 + t.getUTCMinutes(), b = null;
  for (var k = 0; k < 8 && !b; k++) { var li = document.querySelector('#dni [data-n="' + ((d - 1 + k) % 7 + 1) + '"]'); [].some.call(li.querySelectorAll('button'), function (z) { var c = z.querySelector('b').textContent, p = c.split(':'); if (k || p[0] * 60 + +p[1] > m + 20) { b = [k === 0 ? 'сегодня' : k === 1 ? 'завтра' : z.dataset.kogda.split(' в ')[0], c, z.dataset.chto]; return true; } }); }
  if (b) document.getElementById('blizh').textContent = b[0] + ' в ' + b[1] + ', ' + b[2];

  // Карточка практики сразу выбирает её в записи
  document.querySelectorAll('.kt').forEach(function (a) { a.addEventListener('click', function () { var q = document.querySelector('#chto [data-v="' + a.dataset.v + '"]'); if (q && q.getAttribute('aria-pressed') !== 'true') q.click(); }); });
})();

// Неделя и запись: занятие из расписания встаёт в сообщение, человек сам отправляет его центру
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, dni = $('dni'), S = { chto: '', kogda: '', raz: '' };
  var VID = { 'йога': 'yoga', 'цигун': 'cigun', 'медитативная практика': 'medit' };
  var d = new Date(Date.now() + 7 * 36e5).getUTCDay() || 7, li = dni.querySelector('[data-n="' + d + '"]'); if (li) li.classList.add('seg');
  function nazh(g, b) { S[g] = b ? b.dataset.v : ''; g = $(g); g.querySelectorAll('button').forEach(function (k) { k.setAttribute('aria-pressed', k === b); }); }
  function vremya() {   // время занятий берётся из расписания на странице
    var v = VID[S.chto], k = $('kogda'); k.textContent = ''; S.kogda = ''; $('fk').hidden = !v; if (!v) return;
    dni.querySelectorAll('[data-vid="' + v + '"]').forEach(function (z) { var b = document.createElement('button'); b.type = 'button'; b.dataset.v = z.dataset.kogda; b.dataset.chto = z.dataset.chto; b.setAttribute('aria-pressed', 'false'); b.textContent = z.dataset.den; k.appendChild(b); });
  }
  function sobrat() {
    var s = 'Здравствуйте! Хочу записаться в «Золотой путь».';
    if (/^подск/.test(S.chto)) s = 'Здравствуйте! Хочу прийти в «Золотой путь», подскажите, с чего начать.'; else if (S.chto) s += ' ' + S.chto[0].toUpperCase() + S.chto.slice(1) + (S.kogda ? ', ' + S.kogda : '') + '.';
    if (S.raz) s += ' ' + S.raz; if ($('imya').value.trim()) s += ' Меня зовут ' + $('imya').value.trim() + '.';
    $('tekst').textContent = s; $('otpr').href = 'https://wa.me/79144045465?text=' + encodeURIComponent(s);
  }
  ['chto', 'kogda', 'raz'].forEach(function (g) { $(g).addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; nazh(g, b.getAttribute('aria-pressed') === 'true' ? null : b); if (g === 'chto') vremya(); sobrat(); }); });
  $('filtr').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; $('filtr').querySelectorAll('button').forEach(function (k) { k.setAttribute('aria-pressed', k === b); }); dni.querySelectorAll('button').forEach(function (z) { z.classList.toggle('net', !!b.dataset.f && z.dataset.vid !== b.dataset.f); }); });
  dni.addEventListener('click', function (e) {
    var z = e.target.closest('button'); if (!z) return; var imya = Object.keys(VID).filter(function (n) { return VID[n] === z.dataset.vid; })[0];
    nazh('chto', imya ? document.querySelector('#chto [data-v="' + imya + '"]') : null); vremya();
    if (imya) nazh('kogda', [].filter.call($('kogda').children, function (b) { return b.dataset.v === z.dataset.kogda; })[0]); else { S.chto = z.dataset.chto; S.kogda = z.dataset.kogda; }
    sobrat(); $('zapis').scrollIntoView();
  });
  $('imya').addEventListener('input', sobrat); $('forma').addEventListener('submit', function (e) { e.preventDefault(); }); sobrat();
})();
