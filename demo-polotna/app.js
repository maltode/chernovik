/* Расписание, выбор занятия и запись. Это пример: заявка никуда не отправляется и не сохраняется. */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, D = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'], DP = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'],
    M = 'января февраля марта апреля мая июня июля августа сентября октября ноября декабря'.split(' '), MK = 'янв фев мар апр мая июн июл авг сен окт ноя дек'.split(' ');
  var N = { pol: ['Полотна', 'Вера'], ras: ['Растяжка', 'Соня'], tan: ['Танец', 'Алина'] }, U = ['с нуля', 'продолжаю', 'свой номер'],
    UT = ['Никогда не занимались или был большой перерыв.', 'Держитесь сами и знаете две-три фигуры.', 'Собираете номер под свою музыку. На занятии не больше четырёх человек.'];
  // день недели, время, направление, уровень, всего мест, свободно на этой неделе, на следующей
  var R = [[1, '18:30', 'pol', 0, 6, 2, 4], [1, '20:00', 'pol', 1, 6, 1, 3], [2, '10:00', 'ras', 0, 10, 6, 8], [2, '19:00', 'tan', 0, 10, 4, 7], [3, '18:30', 'ras', 1, 10, 3, 5], [3, '20:00', 'pol', 2, 4, 1, 2],
    [4, '19:00', 'pol', 0, 6, 3, 5], [4, '20:15', 'tan', 1, 10, 5, 6], [5, '18:30', 'ras', 0, 10, 5, 7], [5, '19:45', 'tan', 0, 10, 0, 6], [6, '11:00', 'pol', 0, 6, 1, 4], [6, '12:30', 'pol', 1, 6, 2, 3], [6, '14:00', 'tan', 2, 4, 2, 2], [0, '12:00', 'ras', 0, 10, 7, 8], [0, '13:30', 'ras', 1, 10, 4, 6]];
  var ur = 0, na = '', vse = false, sp = [], vyb = null, seychas = new Date();
  function vyhodnoj(d) { return d.getMonth() === 11 && d.getDate() === 31 || d.getMonth() === 0 && d.getDate() < 4; }
  for (var i = 0; i < 28; i++) { var d = new Date(seychas.getFullYear(), seychas.getMonth(), seychas.getDate() + i); if (vyhodnoj(d)) continue;
    R.forEach(function (r) { if (r[0] !== d.getDay()) return; var t = r[1].split(':'), k = new Date(d); k.setHours(+t[0], +t[1]); if (k - seychas < 36e5 * 2) return; sp.push({ d: k, t: r[1], n: r[2], u: r[3], v: r[4], s: i < 7 ? r[5] : Math.min(r[4], r[6]) }); }); }
  sp.sort(function (a, b) { return a.d - b.d; });
  function den(d, dlin) { var r = Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - new Date(seychas.getFullYear(), seychas.getMonth(), seychas.getDate())) / 864e5); return r === 0 ? 'сегодня' : r === 1 ? 'завтра' : (dlin ? DP : D)[d.getDay()]; }
  function mest(n) { var a = n % 10, b = n % 100; return n + (a === 1 && b !== 11 ? ' место' : a > 1 && a < 5 && (b < 12 || b > 14) ? ' места' : ' мест'); }
  function bol(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function nah(f) { for (var i = 0; i < sp.length; i++) if (sp[i].s > 0 && f(sp[i])) return sp[i]; return null; }

  function risuy() {
    var L = sp.filter(function (z) { return z.u === ur && (!na || z.n === na); }), lim = vse ? 12 : 5, box = $('ryady'); box.textContent = '';
    L.slice(0, lim).forEach(function (z) {
      var b = document.createElement(z.s ? 'button' : 'div'), kr = ''; b.className = 'ryad' + (z.s ? '' : ' net') + (z === vyb ? ' vz' : ''); if (z.s) b.type = 'button';
      for (var i = 0; i < z.v; i++) kr += '<i' + (i < z.s ? ' class="sv"' : '') + '></i>';
      b.innerHTML = '<span class="kogda"><b>' + z.t + '</b>' + den(z.d) + ', ' + z.d.getDate() + ' ' + MK[z.d.getMonth()] + '</span><span class="chto">' + N[z.n][0] + ' <small>ведёт ' + N[z.n][1] + '</small></span><span class="mesta">' + kr + '<span>' + (z.s ? mest(z.s) : 'мест нет') + '</span></span>';
      if (z.s) b.addEventListener('click', function () { vybrat(z); $('zapis').scrollIntoView(); }); box.appendChild(b);
    });
    if (!L.length) box.innerHTML = '<p class="pusto">На этом уровне такого направления пока нет. Посмотрите соседний уровень или начните с нуля.</p>';
    $('eshchyo').hidden = vse || L.length <= lim; $('ur-tekst').textContent = UT[ur];
  }
  function nazhat(gr, b) { [].forEach.call(gr.children, function (x) { x.setAttribute('aria-pressed', x === b); }); }
  function uroven(u) { ur = u; vse = false; nazhat(document.querySelector('.urovni'), document.querySelector('[data-ur="' + u + '"]')); risuy(); }
  function napr(n) { na = n; vse = false; nazhat(document.querySelector('.chipy'), document.querySelector('.chipy [data-n="' + n + '"]')); risuy(); }
  [].forEach.call(document.querySelectorAll('[data-ur]'), function (b) { b.addEventListener('click', function () { uroven(+b.getAttribute('data-ur')); }); });
  [].forEach.call(document.querySelectorAll('.chipy [data-n]'), function (b) { b.addEventListener('click', function () { napr(b.getAttribute('data-n')); }); });
  [].forEach.call(document.querySelectorAll('[data-napr]'), function (a) { a.addEventListener('click', function () { uroven(0); napr(a.getAttribute('data-napr')); }); });
  $('eshchyo').addEventListener('click', function () { vse = true; risuy(); });

  // цели в записи те же, что шаги на сцене
  var C = { pol: ['Оторваться от пола', 'Вниз головой', 'Подниматься самой', 'Свой номер'], ras: ['Размяться', 'Достать до стоп', 'Сложиться пополам', 'Сесть в шпагат'], tan: ['Начать с нуля', 'Не смотреть в пол', 'Танцевать связку', 'В первый ряд'] }, cn = 0, ctek = '';
  function celi(n) {
    if (ctek !== n) { ctek = n; $('celi').innerHTML = C[n].map(function (t, i) { return '<label><input type="radio" name="cel" value="' + t + '"' + (i === cn ? ' checked' : '') + '><span>' + t + '</span></label>'; }).join(''); }
    else document.getElementsByName('cel')[cn].checked = true;
  }
  function vybrat(z) {
    vyb = z; if (!z) return; $('v-den').textContent = bol(den(z.d, true)) + ', ' + z.d.getDate() + ' ' + M[z.d.getMonth()] + ', ' + z.t;
    $('v-chto').textContent = N[z.n][0] + ' ' + (z.u === 1 ? 'для продолжающих' : z.u === 2 ? ', свой номер' : 'с нуля') + ', ведёт ' + N[z.n][1] + '. ' + (z.u ? 'Разовое\u00a0900\u00a0₽' : 'Пробное\u00a0500\u00a0₽'); $('v-chto').textContent = $('v-chto').textContent.replace(' ,', ',');
    celi(z.n); $('otpr').textContent = z.u ? 'Записаться' : 'Записаться на пробное';
    $('o-imya').textContent = 'Напишите имя, чтобы ' + N[z.n][1] + ' знала, кого встречать'; risuy();
  }
  function naiti(n) { return nah(function (z) { return z.n === n && z.u === 0; }) || sp[0]; }
  var akt = 'pol', blizh = naiti('pol');
  [].forEach.call(document.querySelectorAll('[data-probnoe]'), function (a) { a.addEventListener('click', function () { vybrat(blizh); }); });

  // луч на сцене ведёт и дальше: срок, уровень в расписании, цель в записи
  var CH = [1, 3, 10, 30];
  document.addEventListener('shag', function (e) {
    var n = e.detail.n, s = $('srok'), u = $('umeyu');
    if (akt !== e.detail.na) { akt = e.detail.na; blizh = naiti(akt); vybrat(blizh); }
    if (n === 0) s.textContent = 'Ближайшее ' + (/я$/.test(den(blizh.d)) ? den(blizh.d) + ' ' : '') + blizh.d.getDate() + ' ' + M[blizh.d.getMonth()] + ' в ' + blizh.t + ', свободно ' + mest(blizh.s);
    else { var k = new Date(blizh.d), ost = Math.round((CH[n] - 1) * 3.5); while (ost > 0) { k.setDate(k.getDate() + 1); if (!vyhodnoj(k)) ost--; } s.textContent = 'Если начать ' + blizh.d.getDate() + ' ' + M[blizh.d.getMonth()] + ' и ходить дважды в неделю, примерно к ' + k.getDate() + ' ' + M[k.getMonth()] + '. Можно и медленнее.'; }
    u.textContent = n < 2 ? 'Всё расписание' : 'Уже так умею'; u.setAttribute('data-u', n < 2 ? 0 : n - 1);
    if (e.detail.sam) { cn = n; celi(vyb ? vyb.n : akt); }
  });
  $('umeyu').addEventListener('click', function () { var u = +($('umeyu').getAttribute('data-u') || 0); if (akt === 'ras') u = Math.min(u, 1); napr(u ? akt : ''); uroven(u); });

  // запись
  var f = $('forma'), im = $('imya'), tel = $('tel');
  function cifry() { var c = tel.value.replace(/\D/g, ''); if (c.length === 10) c = '7' + c; if (c.length === 11 && c[0] === '8') c = '7' + c.slice(1); return c; }
  function krasivo(c) { return '+7 ' + c.slice(1, 4) + ' ' + c.slice(4, 7) + '-' + c.slice(7, 9) + '-' + c.slice(9); }
  function osh(p, e, plh) { p.setAttribute('aria-invalid', plh); e.hidden = !plh; if (plh) p.setAttribute('aria-describedby', e.id); return plh; }
  im.addEventListener('input', function () { if (im.value.trim()) osh(im, $('o-imya'), false); }); tel.addEventListener('input', function () { if (/^7\d{10}$/.test(cifry())) osh(tel, $('o-tel'), false); });
  f.addEventListener('submit', function (e) {
    e.preventDefault(); var a = osh(im, $('o-imya'), !im.value.trim()), b = osh(tel, $('o-tel'), !/^7\d{10}$/.test(cifry())); if (a) return im.focus(); if (b) return tel.focus();
    var z = vyb || blizh, imya = bol(im.value.trim()), t = krasivo(cifry()), zn = [].filter.call(document.getElementsByName('znat'), function (x) { return x.checked; }).map(function (x) { return x.value; }), c = f.querySelector('[name=cel]:checked');
    var kog = den(z.d, true).replace(/^(сегодня|завтра)$/, function (x) { return x + ', ' + DP[z.d.getDay()]; }) + ' ' + z.d.getDate() + ' ' + M[z.d.getMonth()];
    $('g-zag').textContent = imya + ', ждём вас'; $('g-tekst').textContent = bol(kog) + ' в ' + z.t + ', Пермь, ул. Примерная, 7. Приходите на 10 минут раньше, ' + N[z.n][1] + ' встретит. Возьмите ' + (z.n === 'tan' ? 'удобные штаны, футболку и носки.' : 'лосины, футболку подлиннее и воду.');
    $('soob').textContent = (z.u ? 'Новая запись' : 'Новая запись на пробное') + '\n' + imya + ', ' + t + '\n\n' + bol(kog) + ', ' + z.t + '\n' + N[z.n][0] + ', ' + U[z.u] + ', ' + N[z.n][1] + '\n' + (c ? 'Хочет: ' + c.value.charAt(0).toLowerCase() + c.value.slice(1) + '\n' : '') + (zn.length ? 'Важно знать: ' + zn.join(', ') + '\n' : '') + '\nЗанято ' + (z.v - z.s + 1) + ' из ' + z.v + '. К оплате ' + (z.u ? '900' : '500') + ' ₽ на месте';
    f.hidden = true; $('gotovo').hidden = false; $('gotovo').focus({ preventScroll: true }); $('zapis').scrollIntoView();
  });
  $('zanovo').addEventListener('click', function () { $('gotovo').hidden = true; f.hidden = false; im.focus(); });
  vybrat(blizh); risuy();
})();
