// Первый экран: дверь открывается сама, потом заходим в зал
(function () {
  'use strict';
  var per = document.getElementById('per'), zal = document.getElementById('zal'), dv = document.getElementById('dv'), kn = document.getElementById('knd'), T = [];
  var tiho = matchMedia('(prefers-reduced-motion:reduce)').matches;
  function mera() {   // проём двери: через него виден зал, пока не вошли
    var p = per.getBoundingClientRect(), d = dv.getBoundingClientRect();
    [['--a', d.top - p.top], ['--b', p.right - d.right], ['--c', p.bottom - d.bottom], ['--d', d.left - p.left]].forEach(function (x) { zal.style.setProperty(x[0], Math.max(0, x[1]) + 'px'); });
  }
  function otkryt() { stop(); per.classList.add('ot'); T.push(setTimeout(function () { per.classList.add('vnutri'); }, tiho ? 0 : 1250)); kn.textContent = 'Закрыть дверь'; }
  function zakryt() { stop(); per.classList.remove('vnutri'); T.push(setTimeout(function () { per.classList.remove('ot'); }, tiho ? 0 : 1100)); kn.textContent = 'Открыть дверь'; }
  function stop() { T.forEach(clearTimeout); T = []; }
  function nazhat() { per.classList.contains('ot') ? zakryt() : otkryt(); }
  kn.addEventListener('click', nazhat); document.getElementById('dvk').addEventListener('click', nazhat);
  mera(); addEventListener('resize', mera); addEventListener('load', mera);
  T.push(setTimeout(otkryt, tiho ? 0 : 1900));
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
