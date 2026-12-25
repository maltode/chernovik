// InBangee Fitness (Новокузнецк): живая вещь «бирка на тросе» и запись сообщением.
// Расписание групп из канала студии (пост 6 октября 2026): пн–пт 10, 12, 13, 15; сб 11, 13, 14, 16, 17, 18; вс выходной.
// Часы работы из 2ГИС: пн–пт 10:00–16:00, сб 11:00–19:00.
(function () {
  'use strict';
  var tishe = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var RASP = { 1: [600, 720, 780, 900], 2: [600, 720, 780, 900], 3: [600, 720, 780, 900], 4: [600, 720, 780, 900], 5: [600, 720, 780, 900], 6: [660, 780, 840, 960, 1020, 1080] };
  var DNI = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'];
  var MES = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  var mm = function (m) { return (m / 60 | 0) + ':' + ('0' + m % 60).slice(-2); };

  // праздники: в эти дни расписание уточняют
  var OSOBYE = ['2026-12-31', '2027-01-01', '2027-01-02', '2027-01-03', '2027-01-04', '2027-01-05', '2027-01-06', '2027-01-07', '2027-01-08'];
  var isoDen = function (d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); };

  // --- запись (общая заготовка) ---
  var Z = Zapis({
    koren: '#forma',
    komu: 'в InBangee Fitness',
    podpU: 'Какое занятие',
    chasy: [[600, 960], [600, 960], [600, 960], [600, 960], [600, 960], [660, 1140], null],
    osobye: OSOBYE,
    uslugi: [
      { k: 'Пробное занятие', c: '600 ₽' },
      { k: 'Разовое занятие', c: '900 ₽' },
      { k: 'Абонемент (4 занятия)', c: '3 200 ₽' },
      { k: 'Абонемент (8 занятий)', c: '6 400 ₽' },
      { k: 'Индивидуальное занятие', c: '1 500 ₽' }
    ],
    wa: '79609155992',
    tg: 'https://t.me/Inna_ber',
    podpis: 'Студия ответит и подтвердит время. Имя остаётся у вас в телефоне, пока вы сами не отправите сообщение.'
  });
  lipkaya();

  // в записи оставить только время групп выбранного дня
  var dniRyad = document.querySelector('.z-dni .z-ryad');
  function tolkoGruppy(d) {
    var dop = RASP[d.getDay()]; if (!dop) return;
    var nado = dop.map(mm);
    [].slice.call(document.querySelectorAll('.z-vr .z-kn')).forEach(function (b) {
      if (nado.indexOf(b.textContent.trim()) < 0) b.remove();
    });
  }
  if (dniRyad) dniRyad.addEventListener('click', function () { if (Z && Z.sost.d) tolkoGruppy(Z.sost.d); });

  // выбрать в записи день и время (с бирки)
  function vZapis(d, m) {
    Z.vybrat('Пробное занятие');
    var dn = [].filter.call(document.querySelectorAll('.z-dni .z-kn'), function (b) { return b.getAttribute('aria-label') === d.getDate() + ' ' + MES[d.getMonth()]; })[0];
    if (dn) {
      dn.click();
      var t = [].filter.call(document.querySelectorAll('.z-vr .z-kn'), function (b) { return b.textContent.trim() === mm(m); })[0];
      if (t) t.click();
    }
    document.getElementById('zapis').scrollIntoView({ behavior: tishe ? 'auto' : 'smooth' });
  }

  // кнопки цен отмечают занятие и ведут к записи
  [].slice.call(document.querySelectorAll('[data-vybor]')).forEach(function (b) {
    b.addEventListener('click', function () {
      Z.vybrat(b.getAttribute('data-vybor'));
      document.getElementById('zapis').scrollIntoView({ behavior: tishe ? 'auto' : 'smooth' });
    });
  });

  // --- бирка: ближайший день с группами ---
  var sejchas = new Date(), min = sejchas.getHours() * 60 + sejchas.getMinutes() + 60, den = null, sloty = [];
  for (var i = 0; i < 30 && !den; i++) {
    var d = new Date(sejchas.getFullYear(), sejchas.getMonth(), sejchas.getDate() + i);
    var r = RASP[d.getDay()]; if (!r || OSOBYE.indexOf(isoDen(d)) >= 0) continue;
    var s = r.filter(function (m) { return i > 0 || m >= min; });
    if (s.length) { den = d; sloty = s; }
  }
  var kakDen = function (i) { return i === 0 ? 'сегодня' : i === 1 ? 'завтра' : DNI[den.getDay()]; };
  var raznica = Math.round((den - new Date(sejchas.getFullYear(), sejchas.getMonth(), sejchas.getDate())) / 864e5);
  document.getElementById('b-den').textContent = kakDen(raznica) + ', ' + den.getDate() + ' ' + MES[den.getMonth()];
  var vr = document.getElementById('b-vr');
  var kn = sloty.slice(0, 6).map(function (m) {
    var b = document.createElement('button'); b.type = 'button'; b.textContent = mm(m);
    b.setAttribute('aria-label', 'Записаться на ' + mm(m) + ', ' + kakDen(raznica));
    b.addEventListener('click', function () { stop(); vZapis(den, m); });
    vr.appendChild(b); return b;
  });

  // --- трос: пружина, бирка подпрыгивает сама, каждый прыжок подсвечивает следующее время ---
  var birka = document.getElementById('birka'), kol = birka.parentNode;
  var l1 = document.getElementById('tros-1'), l2 = document.getElementById('tros-2'), kr = document.getElementById('tros-k');
  var y = 0, v = 0, ugol = 0, vu = 0, nomer = -1, taimer = null, rabotaet = true, poslednee = 0;
  function dlina() { return Math.max(48, Math.min(150, kol.clientHeight * (innerWidth < 900 ? 0.12 : 0.22))); }
  function risovat() {
    var L = dlina(), niz = L + y;
    birka.style.transform = 'translateY(' + niz.toFixed(1) + 'px) rotate(' + ugol.toFixed(2) + 'deg)';
    [l1, l2].forEach(function (l) { l.setAttribute('y2', (niz + 16).toFixed(1)); });
    kr.setAttribute('cy', (niz + 16).toFixed(1));
    // спираль троса растягивается вместе с ним
    var k = (L + y) / L; l2.setAttribute('stroke-dasharray', (7 * k).toFixed(1) + ' ' + (6 * k).toFixed(1));
  }
  function podsvetit() {
    if (!kn.length) return;
    nomer = (nomer + 1) % kn.length;
    kn.forEach(function (b, j) { b.classList.toggle('seichas', j === nomer); });
  }
  function pryzhok() { v += 360 + Math.random() * 90; vu += (Math.random() - .5) * 18; podsvetit(); }
  function kadr(t) {
    if (!rabotaet) return;
    var dt = Math.min(0.032, (t - (poslednee || t)) / 1000); poslednee = t;
    // пружина с затуханием: трос тянет бирку обратно
    v += (-34 * y - 3.2 * v) * dt; y += v * dt;
    vu += (-26 * ugol - 2.6 * vu) * dt; ugol += vu * dt;
    risovat(); requestAnimationFrame(kadr);
  }
  function stop() { if (taimer) { clearInterval(taimer); taimer = null; } }
  risovat();
  if (tishe) { podsvetit(); }
  else {
    pryzhok(); requestAnimationFrame(kadr);
    taimer = setInterval(pryzhok, 2600);
    document.addEventListener('visibilitychange', function () { poslednee = 0; });
  }
  window.addEventListener('resize', risovat);
})();
