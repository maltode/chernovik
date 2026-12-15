/* Пример сайта детского центра: дневник на сегодня и завтра, «соберите неделю» с суммой за месяц, запись на пробное.
   Это демо: заявка никуда не отправляется, места придуманы. */
(function () {
  'use strict';

  // Занятия: дни недели (0 = вс, 1 = пн ...), время, подпись группы; month = примерная сумма за месяц
  var PROG = {
    shkola: { name: 'Подготовка к школе', age: '5–7 лет', min: 5, max: 7, teacher: 'Марина', dur: '60 мин', month: 4800, perWeek: 2,
      slots: [[1, '16:00', 'группа пн, ср'], [3, '16:00', 'группа пн, ср'], [2, '18:00', 'группа вт, чт'], [4, '18:00', 'группа вт, чт']] },
    logoped: { name: 'Логопед', age: '4–10 лет', min: 4, max: 10, teacher: 'Елена', dur: '30 мин', month: 10400, perWeek: 2,
      slots: [[2, '15:00'], [2, '15:40'], [2, '16:20'], [2, '17:00'], [4, '15:00'], [4, '15:40'], [4, '16:20'], [4, '17:00'], [6, '10:00'], [6, '10:40']] },
    angl: { name: 'Английский', age: '4–10 лет', min: 4, max: 10, teacher: 'Анна', dur: '45 мин', month: 4400, perWeek: 2,
      slots: [[2, '17:00', '4–6 лет'], [4, '17:00', '4–6 лет'], [1, '17:15', '7–10 лет'], [3, '17:15', '7–10 лет']] },
    prodl: { name: 'Группа продлённого дня', age: '1–4 класс', min: 7, max: 10, teacher: 'Светлана', dur: 'до 19:00', month: 14000, perWeek: 5,
      slots: [[1, '13:00', 'пробный день'], [2, '13:00', 'пробный день'], [3, '13:00', 'пробный день'], [4, '13:00', 'пробный день'], [5, '13:00', 'пробный день']] }
  };
  var PORYADOK = ['shkola', 'logoped', 'angl', 'prodl'];

  // Расписание центра по дням для дневника: начало, конец, занятие, подпись
  var RASP = {
    1: [['13:00', '19:00', 'Продлёнка', '1–4 класс · Светлана'], ['16:00', '17:00', 'Подготовка к школе', '5–7 лет · Марина'], ['17:15', '18:00', 'Английский', '7–10 лет · Анна']],
    2: [['13:00', '19:00', 'Продлёнка', '1–4 класс · Светлана'], ['15:00', '17:30', 'Логопед', 'по записи · Елена'], ['17:00', '17:45', 'Английский', '4–6 лет · Анна'], ['18:00', '19:00', 'Подготовка к школе', '5–7 лет · Марина']],
    3: [['13:00', '19:00', 'Продлёнка', '1–4 класс · Светлана'], ['16:00', '17:00', 'Подготовка к школе', '5–7 лет · Марина'], ['17:15', '18:00', 'Английский', '7–10 лет · Анна']],
    4: [['13:00', '19:00', 'Продлёнка', '1–4 класс · Светлана'], ['15:00', '17:30', 'Логопед', 'по записи · Елена'], ['17:00', '17:45', 'Английский', '4–6 лет · Анна'], ['18:00', '19:00', 'Подготовка к школе', '5–7 лет · Марина']],
    5: [['13:00', '19:00', 'Продлёнка', '1–4 класс · Светлана']],
    6: [['10:00', '11:10', 'Логопед', 'по записи · Елена']],
    0: []
  };

  var DN = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];
  var DNI = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'];
  var MES = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];

  function $(id) { return document.getElementById(id); }
  function minuty(t) { var p = t.split(':'); return +p[0] * 60 + +p[1]; }
  function rub(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₽'; }

  // ---------- дневник на первом экране: два ближайших учебных дня ----------
  // Если сегодня всё уже закончилось или выходной, показываем следующие дни
  function denNazvanie(smeshchenie, d) {
    if (smeshchenie === 0) return 'Сегодня';
    if (smeshchenie === 1) return 'Завтра';
    return DNI[d.getDay()].charAt(0).toUpperCase() + DNI[d.getDay()].slice(1);
  }
  function dnevnik() {
    var seichas = new Date(), minNow = seichas.getHours() * 60 + seichas.getMinutes();
    var dni = [];
    for (var i = 0; i < 7 && dni.length < 2; i++) {
      var d = new Date(); d.setDate(d.getDate() + i);
      var spisok = RASP[d.getDay()];
      if (!spisok.length) continue;
      if (i === 0 && spisok.every(function (z) { return minuty(z[1]) <= minNow; })) continue;
      dni.push({ i: i, d: d, spisok: spisok });
    }
    [$('dnSegodnya'), $('dnZavtra')].forEach(function (el, n) {
      var x = dni[n]; if (!x) { el.innerHTML = ''; return; }
      el.innerHTML = '<p class="dn__h">' + denNazvanie(x.i, x.d) + '<span>' + DNI[x.d.getDay()] + ', ' + x.d.getDate() + ' ' + MES[x.d.getMonth()] + '</span></p>' +
        '<ul class="dn__spisok">' + x.spisok.map(function (z) {
          var proshlo = x.i === 0 && minuty(z[1]) <= minNow;
          return '<li' + (proshlo ? ' class="proshlo"' : '') + '><span>' + z[0] + '</span><span><b>' + z[2] + '</b><small>' + z[3] + (proshlo ? ' · уже закончилось' : '') + '</small></span></li>';
        }).join('') + '</ul>';
    });
  }
  dnevnik();

  // ---------- соберите неделю ----------
  var ned = { vozrast: 6, vybor: { shkola: true, angl: true } };
  var vozrastEl = $('vozrast'), progiEl = $('progi');
  for (var v = 4; v <= 10; v++) {
    vozrastEl.insertAdjacentHTML('beforeend', '<button type="button" data-v="' + v + '" aria-pressed="false" aria-label="' + v + ' лет">' + v + '</button>');
  }
  vozrastEl.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    ned.vozrast = +b.dataset.v; risovatNedelyu();
  });
  progiEl.addEventListener('change', function (e) {
    var c = e.target.closest('input'); if (!c) return;
    ned.vybor[c.value] = c.checked; risovatNedelyu();
  });

  // Когда занятие стоит в неделе ребёнка (по одной группе на занятие)
  function vNedele(kod, vozrast) {
    if (kod === 'shkola') return [[1, '16:00'], [3, '16:00']];
    if (kod === 'logoped') return [[2, '16:20'], [4, '16:20']];
    if (kod === 'angl') return vozrast <= 6 ? [[2, '17:00'], [4, '17:00']] : [[1, '17:15'], [3, '17:15']];
    if (kod === 'prodl') return [[1, '13:00'], [2, '13:00'], [3, '13:00'], [4, '13:00'], [5, '13:00']];
    return [];
  }
  function podhodit(kod, vozrast) { return vozrast >= PROG[kod].min && vozrast <= PROG[kod].max; }
  function pochemuNet(kod) {
    var g = PROG[kod];
    return kod === 'prodl' ? 'для школьников 7–10 лет' : 'с ' + g.min + ' до ' + g.max + ' лет';
  }

  function risovatNedelyu() {
    vozrastEl.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(+b.dataset.v === ned.vozrast)); });
    progiEl.innerHTML = PORYADOK.map(function (kod) {
      var g = PROG[kod], mozhno = podhodit(kod, ned.vozrast);
      if (!mozhno) ned.vybor[kod] = false;
      var podpis = mozhno ? (kod === 'prodl' ? 'пн–пт 13:00–19:00 · ' : g.perWeek + ' раза в неделю · ') + 'около ' + rub(g.month) + ' в месяц' : 'не подходит по возрасту: ' + pochemuNet(kod);
      return '<label class="prog' + (mozhno ? '' : ' prog--net') + '"><input type="checkbox" value="' + kod + '"' + (ned.vybor[kod] ? ' checked' : '') + (mozhno ? '' : ' disabled') + '>' +
        '<span><b>' + g.name + '</b><small>' + podpis + '</small></span></label>';
    }).join('');

    var dni = { 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] }, zanyatij = 0, summa = 0, pervoe = '';
    PORYADOK.forEach(function (kod) {
      if (!ned.vybor[kod]) return;
      if (!pervoe) pervoe = kod;
      summa += PROG[kod].month;
      vNedele(kod, ned.vozrast).forEach(function (s) {
        dni[s[0]].push({ t: s[1], kod: kod });
        if (kod !== 'prodl') zanyatij++;
      });
    });
    $('nedelyaDni').innerHTML = [1, 2, 3, 4, 5, 6].map(function (d) {
      var spisok = dni[d].sort(function (a, b) { return minuty(a.t) - minuty(b.t); });
      return '<div class="ned"><p class="ned__h">' + DN[d] + '</p><div>' + (spisok.length ? spisok.map(function (z) {
        var g = PROG[z.kod];
        var vremya = z.kod === 'prodl' ? '13:00–19:00' : z.t;
        return '<p class="ned__z"><b>' + vremya + '</b><span>' + (z.kod === 'prodl' ? 'Продлёнка' : g.name) + '</span></p>';
      }).join('') : '<p class="ned__pusto">свободно</p>') + '</div></div>';
    }).join('');
    var btn = $('nedelyaBtn');
    if (summa) {
      // продлёнку считаем днями, а не занятиями
      var chto = [];
      if (zanyatij) chto.push(zanyatij + ' ' + slovo(zanyatij, 'занятие', 'занятия', 'занятий'));
      if (ned.vybor.prodl) chto.push('продлёнка пн–пт');
      $('nedelyaItog').innerHTML = 'В неделю ' + chto.join(' и ') + ', в месяц около <b>' + rub(summa) + '</b>';
      btn.hidden = false; btn.dataset.prog = pervoe;
    } else {
      $('nedelyaItog').textContent = 'Отметьте хотя бы одно занятие';
      btn.hidden = true;
    }
  }
  function slovo(n, a, b, c) { var x = n % 100, y = n % 10; if (x > 10 && x < 20) return c; if (y === 1) return a; if (y >= 2 && y <= 4) return b; return c; }
  risovatNedelyu();

  // ---------- запись ----------
  var st = { prog: 'shkola', slot: -1 };
  var sloty = [];
  function blizhajshie(kod, skolko) {
    var out = [];
    for (var i = 1; i <= 14 && out.length < skolko; i++) {
      var d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + i);
      PROG[kod].slots.slice().sort(function (a, b) { return minuty(a[1]) - minuty(b[1]); }).forEach(function (s) {
        if (s[0] === d.getDay() && out.length < skolko) out.push({ d: d, t: s[1], gr: s[2] || '' });
      });
    }
    return out;
  }
  function mesta(d, t, kod) {
    var x = (d.getDate() * 7 + minuty(t) / 20 + PORYADOK.indexOf(kod) * 3) % 8;
    return x === 0 ? 0 : Math.min(x, 4);
  }
  function mestaTekst(n, kod) {
    if (n === 0) return kod === 'logoped' ? 'занято' : 'мест нет';
    if (kod === 'logoped') return 'свободно';
    return n === 1 ? 'осталось 1 место' : 'осталось ' + n + ' места';
  }
  function kogda(s, kod) { return DN[s.d.getDay()] + ', ' + s.d.getDate() + ' ' + MES[s.d.getMonth()] + (kod === 'prodl' ? ', 13:00–19:00' : ' в ' + s.t); }

  var zProg = $('zProg'), zSl = $('zSl'), zItog = $('zItog');
  zProg.innerHTML = PORYADOK.map(function (kod) {
    return '<button type="button" data-k="' + kod + '" aria-pressed="false">' + PROG[kod].name + '<span>' + PROG[kod].age + '</span></button>';
  }).join('');
  zProg.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    vybrat(b.dataset.k);
  });
  zSl.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || b.disabled) return;
    st.slot = +b.dataset.i; $('zSlErr').hidden = true; risovat();
  });
  function vybrat(kod) {
    if (!PROG[kod]) return;
    st.prog = kod; st.slot = -1;
    sloty = blizhajshie(kod, 6);
    for (var i = 0; i < sloty.length; i++) { if (mesta(sloty[i].d, sloty[i].t, kod) > 0) { st.slot = i; break; } }
    risovat();
  }
  function risovat() {
    zProg.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.k === st.prog)); });
    zSl.innerHTML = sloty.map(function (s, i) {
      var m = mesta(s.d, s.t, st.prog);
      var vremya = st.prog === 'prodl' ? '13:00–19:00' : s.t;
      return '<button type="button" data-i="' + i + '" aria-pressed="' + (i === st.slot) + '"' + (m === 0 ? ' disabled' : '') + '>' +
        '<b>' + DN[s.d.getDay()] + ', ' + s.d.getDate() + ' ' + MES[s.d.getMonth()] + ' · ' + vremya + '</b><span>' + (s.gr ? s.gr + ' · ' : '') + mestaTekst(m, st.prog) + '</span></button>';
    }).join('');
    var g = PROG[st.prog], s = sloty[st.slot];
    zItog.textContent = s ? 'Пробное: ' + g.name + (s.gr && st.prog !== 'prodl' ? ' (' + s.gr + ')' : '') + ', ' + kogda(s, st.prog) : 'Выберите день и время';
  }
  vybrat('shkola');

  // Кнопки с data-prog (карточки, «соберите неделю») ставят занятие в запись
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-prog]'); if (!a) return;
    vybrat(a.dataset.prog);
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

    var g = PROG[st.prog], s = sloty[st.slot], gr = s.gr && st.prog !== 'prodl' ? ' (' + s.gr + ')' : '';
    $('zgText').textContent = imya + ', ждём вас на пробном: ' + g.name + gr + ', ' + kogda(s, st.prog) + ', ведёт ' + g.teacher + '. Администратор подтвердит запись по номеру ' + tel + '.';
    $('zuText').textContent = 'Занятие: ' + g.name + gr + '\nКогда: ' + kogda(s, st.prog) + '\nИмя: ' + imya + '\nТелефон: ' + tel;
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
    vybrat(st.prog);
  });
})();
