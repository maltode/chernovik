/* Пример сайта клуба дзюдо: подбор группы по возрасту и запись на пробное.
   Это демо: заявка никуда не отправляется, места в группах придуманы. */
(function () {
  'use strict';

  // Группы клуба: дни недели (0 = вс, 1 = пн ...) и время, длительность, тренер, цвет пояса для метки
  var GR = {
    mal: { name: 'Малыши', age: '4–6 лет', min: 4, max: 6, slots: [[1, '17:00'], [3, '17:00']], dur: 45, coach: 'Ирина', belt: 'var(--b2)',
      about: 'Игровое дзюдо: кувырки, равновесие, борьба в игре. Учимся слушать тренера и падать без страха.', price: '8 занятий за 4 500 ₽' },
    ml: { name: 'Младшие', age: '7–10 лет', min: 7, max: 10, slots: [[2, '17:30'], [4, '17:30'], [6, '11:00']], dur: 60, coach: 'Руслан', belt: 'var(--b3)',
      about: 'Страховка, первые броски и удержания. С 8 лет турниры внутри клуба, чтобы первый выход на ковёр был среди своих.', price: '8 или 12 занятий в месяц' },
    st: { name: 'Старшие', age: '11–14 лет', min: 11, max: 14, slots: [[1, '19:00'], [3, '19:00'], [5, '19:00']], dur: 90, coach: 'Артём', belt: 'var(--b5)',
      about: 'Техника и тактика схватки, общая физподготовка, подготовка к соревнованиям и аттестации на пояс.', price: '12 занятий за 5 900 ₽' }
  };
  var PORYADOK = ['mal', 'ml', 'st'];
  var DN = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];
  var DNI = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'];
  var MES = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];

  var IC = {
    clock: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>',
    user: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
    cal: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/></svg>'
  };

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // «пн, ср 17:00» или «вт, чт 17:30 · сб 11:00»
  function dniTekst(g) {
    var poVremeni = {}, ochered = [];
    g.slots.forEach(function (s) {
      if (!poVremeni[s[1]]) { poVremeni[s[1]] = []; ochered.push(s[1]); }
      poVremeni[s[1]].push(DN[s[0]]);
    });
    return ochered.map(function (t) { return poVremeni[t].join(', ') + ' ' + t; }).join(' · ');
  }

  // Ближайшие тренировки группы на 2 недели вперёд, начиная с завтра
  function blizhajshie(kod, skolko) {
    var g = GR[kod], out = [];
    for (var i = 1; i <= 14 && out.length < skolko; i++) {
      var d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + i);
      g.slots.forEach(function (s) { if (s[0] === d.getDay() && out.length < skolko) out.push({ d: d, t: s[1] }); });
    }
    return out;
  }
  // Придуманная заполненность: 0 значит мест нет
  function mesta(d, kod) {
    var x = (d.getDate() * 5 + PORYADOK.indexOf(kod) * 3) % 7;
    return x === 0 ? 0 : Math.min(x, 5);
  }
  function mestaTekst(n) {
    if (n === 0) return 'мест нет';
    if (n === 1) return 'осталось 1 место';
    if (n < 5) return 'осталось ' + n + ' места';
    return 'свободно 5 мест';
  }

  var st = { gr: 'ml', slot: -1 };
  var sloty = [];

  // ---------- подбор по возрасту ----------
  var nums = $('vozrastNums'), res = $('vozrastRes');
  for (var v = 4; v <= 14; v++) {
    var b = document.createElement('button');
    b.type = 'button'; b.textContent = v; b.dataset.v = v;
    b.setAttribute('aria-label', v + ' лет');
    b.setAttribute('aria-pressed', 'false');
    nums.appendChild(b);
  }
  function grDlyaVozrasta(v) {
    for (var i = 0; i < PORYADOK.length; i++) { var g = GR[PORYADOK[i]]; if (v >= g.min && v <= g.max) return PORYADOK[i]; }
    return 'ml';
  }
  function let_(v) { return (v % 10 === 1 && v !== 11) ? 'год' : (v % 10 >= 2 && v % 10 <= 4 && (v < 12 || v > 14)) ? 'года' : 'лет'; }
  function pokazatVozrast(v) {
    nums.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(+x.dataset.v === v)); });
    var kod = grDlyaVozrasta(v), g = GR[kod];
    res.innerHTML =
      '<div class="res__grp"><i class="res__belt" style="background:' + g.belt + '"></i><div><span>' + v + ' ' + let_(v) + ': группа</span><h3>' + g.name + ', ' + g.age + '</h3></div></div>' +
      '<ul class="res__list"><li>' + IC.cal + dniTekst(g) + '</li><li>' + IC.clock + g.dur + ' минут</li><li>' + IC.user + 'Тренер ' + g.coach + '</li></ul>' +
      '<p class="res__about">' + g.about + '</p>' +
      '<a class="btn btn--line" href="#zapis" data-gruppa="' + kod + '">Записать в эту группу</a>';
  }
  nums.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    pokazatVozrast(+b.dataset.v);
  });
  pokazatVozrast(7);

  // ---------- карточки групп ----------
  var list = $('gruppyList');
  list.innerHTML = PORYADOK.map(function (kod) {
    var g = GR[kod];
    var rasp = g.slots.map(function (s) { return '<li><span>' + DNI[s[0]] + '</span><b>' + s[1] + '</b></li>'; }).join('');
    return '<article class="gruppa"><i class="gruppa__belt" style="background:' + g.belt + '"></i>' +
      '<p class="gruppa__age">' + g.age.replace(' лет', '') + '</p><h3>' + g.name + '</h3>' +
      '<ul class="gruppa__rasp">' + rasp + '</ul>' +
      '<p>' + g.about + '</p>' +
      '<p class="gruppa__meta">' + g.dur + ' минут · тренер ' + g.coach + ' · ' + g.price + '</p>' +
      '<a class="btn btn--blue" href="#zapis" data-gruppa="' + kod + '">Записаться на пробное</a></article>';
  }).join('');
  // Любая кнопка с data-gruppa выбирает группу в записи
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-gruppa]'); if (!a) return;
    vybratGruppu(a.dataset.gruppa);
  });

  // ---------- запись ----------
  var zGr = $('zGr'), zSl = $('zSl'), zItog = $('zItog');
  zGr.innerHTML = PORYADOK.map(function (kod) {
    return '<button type="button" data-k="' + kod + '" aria-pressed="false">' + GR[kod].name + '<span>' + GR[kod].age + '</span></button>';
  }).join('');
  zGr.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    vybratGruppu(b.dataset.k);
  });
  zSl.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || b.disabled) return;
    st.slot = +b.dataset.i; $('zSlErr').hidden = true; risovat();
  });

  function kogda(s) { return DN[s.d.getDay()] + ', ' + s.d.getDate() + ' ' + MES[s.d.getMonth()] + ' в ' + s.t; }

  function vybratGruppu(kod) {
    if (!GR[kod]) return;
    st.gr = kod; st.slot = -1;
    sloty = blizhajshie(kod, 4);
    // первая свободная тренировка выбрана заранее, чтобы запись была в 3 нажатия
    for (var i = 0; i < sloty.length; i++) { if (mesta(sloty[i].d, kod) > 0) { st.slot = i; break; } }
    risovat();
  }

  function risovat() {
    zGr.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.k === st.gr)); });
    zSl.innerHTML = sloty.map(function (s, i) {
      var m = mesta(s.d, st.gr);
      return '<button type="button" data-i="' + i + '" aria-pressed="' + (i === st.slot) + '"' + (m === 0 ? ' disabled' : '') + '>' +
        '<b>' + DN[s.d.getDay()] + ', ' + s.d.getDate() + ' ' + MES[s.d.getMonth()] + ' · ' + s.t + '</b><span>' + mestaTekst(m) + '</span></button>';
    }).join('');
    var g = GR[st.gr];
    zItog.textContent = st.slot >= 0 ? 'Пробное: ' + g.name + ' (' + g.age + '), ' + kogda(sloty[st.slot]) : 'Выберите тренировку';
  }
  vybratGruppu('ml');

  // ---------- отправка ----------
  var zf = $('zf'), zg = $('zg');
  function oshibka(pole, id, est) {
    $(id).hidden = !est;
    if (pole) pole.setAttribute('aria-invalid', est ? 'true' : 'false');
  }
  zf.addEventListener('submit', function (e) {
    e.preventDefault();
    var imya = zf.name.value.trim(), tel = zf.tel.value.trim(), cifry = tel.replace(/\D/g, '');
    var bezSlota = st.slot < 0, bezImeni = !imya, plohojTel = cifry.length < 10 || cifry.length > 11;
    oshibka(null, 'zSlErr', bezSlota);
    oshibka(zf.name, 'zNameErr', bezImeni);
    oshibka(zf.tel, 'zTelErr', plohojTel);
    if (bezSlota) { zSl.scrollIntoView({ block: 'center' }); return; }
    if (bezImeni) { zf.name.focus(); return; }
    if (plohojTel) { zf.tel.focus(); return; }

    var g = GR[st.gr], s = sloty[st.slot];
    $('zgText').textContent = imya + ', ждём вас на пробном: ' + g.name + ' (' + g.age + '), ' + kogda(s) + ', тренер ' + g.coach + '. Администратор подтвердит запись по номеру ' + tel + '.';
    $('zuText').textContent = 'Группа: ' + g.name + ', ' + g.age + '\nКогда: ' + kogda(s) + '\nИмя: ' + imya + '\nТелефон: ' + tel;
    var num = cifry; if (num.length === 10) num = '7' + num; if (num[0] === '8') num = '7' + num.slice(1);
    $('zuTg').href = 'https://t.me/+' + num;
    $('zuWa').href = 'https://wa.me/' + num;
    zf.hidden = true; zg.hidden = false; zg.focus({ preventScroll: true });
    zg.scrollIntoView({ block: 'start' });
  });
  $('zTg').addEventListener('click', function () { this.hidden = true; $('zTgOk').hidden = false; });
  $('zAgain').addEventListener('click', function () {
    zf.reset(); ['zName', 'zTel'].forEach(function (id) { $(id).setAttribute('aria-invalid', 'false'); });
    zg.hidden = true; zf.hidden = false; $('zTg').hidden = false; $('zTgOk').hidden = true;
    vybratGruppu(st.gr);
  });
})();
