/* Пример сайта студии танца: афиша с ближайшими занятиями, расписание с фильтром и запись на пробное.
   Это демо: заявка никуда не отправляется, места придуманы. */
(function () {
  'use strict';

  // Направления: дни недели (0 = вс, 1 = пн ...), время, подпись группы
  var NAPR = {
    rast: { n: '01', name: 'Растяжка', kto: 'vz', who: 'взрослые', dur: 60, coach: 'Алина',
      slots: [[1, '19:00'], [2, '9:00'], [3, '19:00'], [4, '9:00'], [6, '11:00']] },
    hils: { n: '02', name: 'Хай-хилс', kto: 'vz', who: 'от 18 лет', dur: 75, coach: 'Вероника',
      slots: [[2, '20:00'], [4, '20:00'], [0, '13:00']] },
    jazz: { n: '03', name: 'Джаз-фанк', kto: 'vz', who: 'с 14 лет', dur: 60, coach: 'Дарина',
      slots: [[1, '20:15'], [3, '20:15'], [6, '13:00']] },
    deti: { n: '04', name: 'Детская хореография', kto: 'det', who: 'дети 5–11 лет', dur: 45, coach: 'Ольга',
      slots: [[2, '17:00', '5–7 лет'], [4, '17:00', '5–7 лет'], [1, '17:30', '8–11 лет'], [3, '17:30', '8–11 лет'], [6, '10:00', '5–7 лет']] }
  };
  var PORYADOK = ['rast', 'hils', 'jazz', 'deti'];
  var DN = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];
  var DNI = ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'];
  var MES = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];

  function $(id) { return document.getElementById(id); }
  function minuty(t) { var p = t.split(':'); return +p[0] * 60 + +p[1]; }

  // ---------- афиша: ближайшее занятие каждого направления ----------
  function blizhajshee(kod) {
    var now = new Date(), luchshee = null;
    for (var i = 0; i <= 7 && !luchshee; i++) {
      var d = new Date(now); d.setDate(now.getDate() + i);
      NAPR[kod].slots.forEach(function (s) {
        if (s[0] !== d.getDay()) return;
        if (i === 0 && minuty(s[1]) <= now.getHours() * 60 + now.getMinutes()) return;
        if (!luchshee || minuty(s[1]) < minuty(luchshee.t)) luchshee = { i: i, d: d, t: s[1] };
      });
    }
    if (!luchshee) return '';
    var kogda = luchshee.i === 0 ? 'сегодня' : luchshee.i === 1 ? 'завтра' : DN[luchshee.d.getDay()];
    return 'ближайшее ' + kogda + ' в ' + luchshee.t;
  }
  $('afisha').innerHTML = PORYADOK.map(function (kod) {
    var g = NAPR[kod];
    return '<li><a href="#zapis" data-napr="' + kod + '"><span class="afisha__n">' + g.n + '</span>' +
      '<span class="afisha__name">' + g.name + '</span>' +
      '<span class="afisha__meta"><span>' + g.who + ' · ' + g.dur + ' мин</span><span class="afisha__next">' + blizhajshee(kod) + '</span></span></a></li>';
  }).join('');

  // ---------- расписание недели с фильтром ----------
  var filtr = { vremya: 'vse', kto: 'vse' };
  function podhodit(kod, s) {
    var m = minuty(s[1]);
    if (filtr.kto !== 'vse' && NAPR[kod].kto !== filtr.kto) return false;
    if (filtr.vremya === 'utro') return m < 12 * 60;
    if (filtr.vremya === 'den') return m >= 12 * 60 && m < 18 * 60;
    if (filtr.vremya === 'vecher') return m >= 18 * 60;
    if (filtr.vremya === 'vyh') return s[0] === 6 || s[0] === 0;
    return true;
  }
  // есть ли в этот день хоть одно занятие без учёта фильтра
  function estZanyatiya(den) {
    return PORYADOK.some(function (kod) { return NAPR[kod].slots.some(function (s) { return s[0] === den; }); });
  }
  function risovatNedelyu() {
    var html = '', vsego = 0;
    [1, 2, 3, 4, 5, 6, 0].forEach(function (den) {
      var zan = [];
      PORYADOK.forEach(function (kod) {
        NAPR[kod].slots.forEach(function (s) { if (s[0] === den && podhodit(kod, s)) zan.push({ kod: kod, s: s }); });
      });
      zan.sort(function (a, b) { return minuty(a.s[1]) - minuty(b.s[1]); });
      vsego += zan.length;
      html += '<div class="den"><p class="den__h">' + DN[den] + ' <span>' + DNI[den].toLowerCase() + '</span></p>' +
        (zan.length ? zan.map(function (z) {
          var g = NAPR[z.kod];
          return '<button type="button" class="zan" data-napr="' + z.kod + '" data-den="' + den + '" data-t="' + z.s[1] + '" aria-label="' + g.name + ', ' + DNI[den].toLowerCase() + ' в ' + z.s[1] + ', записаться">' +
            '<b>' + z.s[1] + '</b><span>' + g.name + (z.s[2] ? ', ' + z.s[2] : '') + '</span><small>' + g.coach + ' · ' + g.dur + ' мин</small></button>';
        }).join('') : '<p class="den__pusto">' + (estZanyatiya(den) ? 'нет подходящих' : 'свободный день') + '</p>') + '</div>';
    });
    $('nedelya').innerHTML = html;
    $('fItog').textContent = vsego ? 'Подходит ' + vsego + ' ' + (vsego % 10 === 1 && vsego !== 11 ? 'занятие' : (vsego % 10 >= 2 && vsego % 10 <= 4 && (vsego < 12 || vsego > 14)) ? 'занятия' : 'занятий') + ' в неделю' : 'Ничего не нашлось. Попробуйте другое время.';
  }
  function filtrKnopki(id, pole) {
    $(id).addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      filtr[pole] = b.dataset.v;
      $(id).querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      risovatNedelyu();
    });
  }
  filtrKnopki('fVremya', 'vremya');
  filtrKnopki('fKto', 'kto');
  risovatNedelyu();

  // ---------- запись ----------
  var st = { napr: 'rast', slot: -1 };
  var sloty = [];
  function blizhajshie(kod, skolko) {
    var out = [];
    for (var i = 1; i <= 14 && out.length < skolko; i++) {
      var d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + i);
      NAPR[kod].slots.slice().sort(function (a, b) { return minuty(a[1]) - minuty(b[1]); }).forEach(function (s) {
        if (s[0] === d.getDay() && out.length < skolko) out.push({ d: d, t: s[1], gr: s[2] || '' });
      });
    }
    return out;
  }
  function mesta(d, t, kod) {
    var x = (d.getDate() * 3 + minuty(t) / 15 + PORYADOK.indexOf(kod) * 5) % 9;
    return x === 0 ? 0 : Math.min(x, 6);
  }
  function mestaTekst(n) {
    if (n === 0) return 'мест нет';
    if (n === 1) return 'осталось 1 место';
    if (n < 5) return 'осталось ' + n + ' места';
    return 'осталось ' + n + ' мест';
  }
  function kogda(s) { return DN[s.d.getDay()] + ', ' + s.d.getDate() + ' ' + MES[s.d.getMonth()] + ' в ' + s.t; }

  var zNapr = $('zNapr'), zSl = $('zSl'), zItog = $('zItog');
  zNapr.innerHTML = PORYADOK.map(function (kod) {
    return '<button type="button" data-k="' + kod + '" aria-pressed="false">' + NAPR[kod].name + '</button>';
  }).join('');
  zNapr.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    vybrat(b.dataset.k);
  });
  zSl.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || b.disabled) return;
    st.slot = +b.dataset.i; $('zSlErr').hidden = true; risovat();
  });

  // den и t: выбрать конкретное занятие из расписания
  function vybrat(kod, den, t) {
    if (!NAPR[kod]) return;
    st.napr = kod; st.slot = -1;
    sloty = blizhajshie(kod, 6);
    for (var i = 0; i < sloty.length; i++) {
      var s = sloty[i];
      if (mesta(s.d, s.t, kod) === 0) continue;
      if (den === undefined || (s.d.getDay() === den && s.t === t)) { st.slot = i; break; }
    }
    risovat();
  }
  function risovat() {
    zNapr.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.k === st.napr)); });
    zSl.innerHTML = sloty.map(function (s, i) {
      var m = mesta(s.d, s.t, st.napr);
      return '<button type="button" data-i="' + i + '" aria-pressed="' + (i === st.slot) + '"' + (m === 0 ? ' disabled' : '') + '>' +
        '<b>' + DN[s.d.getDay()] + ', ' + s.d.getDate() + ' ' + MES[s.d.getMonth()] + ' · ' + s.t + '</b><span>' + (s.gr ? s.gr + ' · ' : '') + mestaTekst(m) + '</span></button>';
    }).join('');
    var g = NAPR[st.napr];
    zItog.textContent = st.slot >= 0 ? 'Пробное: ' + g.name + (sloty[st.slot].gr ? ' (' + sloty[st.slot].gr + ')' : '') + ', ' + kogda(sloty[st.slot]) : 'Выберите занятие';
  }
  vybrat('rast');

  // Нажатие на направление в афише или на занятие в расписании ставит его в запись
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-napr]'); if (!el) return;
    if (el.dataset.den !== undefined) {
      vybrat(el.dataset.napr, +el.dataset.den, el.dataset.t);
      $('zapis').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    } else {
      vybrat(el.dataset.napr);
    }
  });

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

    var g = NAPR[st.napr], s = sloty[st.slot], gr = s.gr ? ' (' + s.gr + ')' : '';
    $('zgText').textContent = imya + ', ждём вас на пробном: ' + g.name + gr + ', ' + kogda(s) + ', ведёт ' + g.coach + '. Администратор подтвердит запись по номеру ' + tel + '.';
    $('zuText').textContent = 'Направление: ' + g.name + gr + '\nКогда: ' + kogda(s) + '\nИмя: ' + imya + '\nТелефон: ' + tel;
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
    vybrat(st.napr);
  });
})();
