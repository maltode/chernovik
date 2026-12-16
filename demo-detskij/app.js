/* «Переменка»: неделя ребёнка, запись на пробное, появление блоков */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var rub = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0') + '\u00a0₽'; };

  /* ---------- данные расписания (вымышленные) ---------- */
  var DAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт'];
  var START = 15 * 60; // сетка начинается с 15:00, у школьников с 13:00
  var ROWS = 5;        // до 20:00
  var AGES = { a45: '4–5 лет', a56: '5–6 лет', a67: '6–7 лет', a710: 'школьник' };
  var PROGS = {
    shkola: {
      name: 'Подготовка к школе', short: 'Школа', price: 5600, per: 'месяц, 8 занятий', who: 'Марина',
      slots: {
        a45: [[1, '17:30', 45], [3, '17:30', 45]],
        a56: [[0, '17:00', 60], [2, '17:00', 60]],
        a67: [[1, '18:00', 60], [4, '17:00', 60]]
      },
      no: 'Школьникам вместо неё продлёнка с уроками'
    },
    logoped: {
      name: 'Логопед', short: 'Логопед', price: 5600, per: '4 занятия по 1 400 ₽', who: 'Елена',
      slots: {
        a45: [[2, '16:00', 30]], a56: [[3, '16:00', 30]], a67: [[0, '16:00', 30]], a710: [[2, '15:00', 30]]
      }
    },
    english: {
      name: 'Английский', short: 'Английский', price: 4800, per: 'месяц, 8 занятий', who: 'Анна',
      slots: {
        a45: [[0, '17:00', 45], [2, '17:00', 45]],
        a56: [[1, '17:00', 45], [3, '17:00', 45]],
        a67: [[0, '17:15', 45], [2, '17:15', 45]],
        a710: [[1, '16:00', 45], [3, '16:00', 45]]
      }
    },
    prodlenka: {
      name: 'Продлёнка', short: 'Продлёнка', price: 16500, per: 'месяц, пн–пт', who: 'Светлана',
      slots: { a710: [[0, '13:00', 360], [1, '13:00', 360], [2, '13:00', 360], [3, '13:00', 360], [4, '13:00', 360]] },
      no: 'Только для 1–4 классов'
    }
  };
  var ORDER = ['shkola', 'logoped', 'english', 'prodlenka'];
  var state = { age: 'a56', on: { shkola: true, english: true } };

  var toMin = function (t) { var p = t.split(':'); return +p[0] * 60 + +p[1]; };
  var fmt = function (m) { var h = Math.floor(m / 60), mm = m % 60; return h + ':' + (mm < 10 ? '0' : '') + mm; };
  var slotsText = function (s) {
    if (s.length === 5) return 'пн–пт ' + s[0][1] + '–' + fmt(toMin(s[0][1]) + s[0][2]);
    return s.map(function (x) { return DAYS[x[0]].toLowerCase(); }).join(', ') + ' ' + s[0][1];
  };

  function renderProgs() {
    var box = $('wkProgs'); if (!box) return;
    box.innerHTML = '';
    ORDER.forEach(function (k) {
      var p = PROGS[k], s = p.slots[state.age];
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'prog'; b.dataset.k = k;
      var on = !!(s && state.on[k]);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      if (!s) b.disabled = true;
      b.innerHTML = '<span class="prog__box"><svg class="ic"><use href="#i-check"/></svg></span><span><b>' + p.name + '</b><small>' +
        (s ? slotsText(s) + ' · ' + rub(p.price) + ' в месяц' : p.no) + '</small></span>';
      b.addEventListener('click', function () { state.on[k] = !state.on[k]; renderProgs(); renderWeek(); });
      box.appendChild(b);
    });
  }

  function renderWeek() {
    var g = $('wkGrid'); if (!g) return;
    g.innerHTML = '';
    var first = state.age === 'a710' ? 13 : 15;
    START = first * 60; ROWS = 20 - first;
    g.style.setProperty('--rows', ROWS);
    var hours = document.createElement('div'); hours.className = 'wk__hours'; hours.setAttribute('aria-hidden', 'true');
    for (var h = 0; h <= ROWS; h++) {
      var sp = document.createElement('span'); sp.style.top = (h * 48) + 'px'; sp.textContent = (first + h) + ':00';
      hours.appendChild(sp);
    }
    g.appendChild(hours);
    var any = false, perWeek = 0;
    var cols = DAYS.map(function (d) {
      var day = document.createElement('div'); day.className = 'wk__day';
      day.innerHTML = '<p class="wk__dname">' + d + '</p>';
      var col = document.createElement('div'); col.className = 'wk__col';
      day.appendChild(col); g.appendChild(day);
      return col;
    });
    var items = [];
    ORDER.forEach(function (k) {
      if (!state.on[k]) return;
      var s = PROGS[k].slots[state.age]; if (!s) return;
      s.forEach(function (x) { items.push({ k: k, d: x[0], t: x[1], dur: x[2] }); });
    });
    items.sort(function (a, b) { return toMin(a.t) - toMin(b.t); });
    items.forEach(function (it) {
      any = true;
      if (it.k !== 'prodlenka') perWeek++;
      var ev = document.createElement('div');
      ev.className = 'ev ev--' + it.k;
      var st = toMin(it.t);
      ev.style.setProperty('--t', st - START);
      ev.style.setProperty('--d', it.dur);
      var p = PROGS[it.k];
      ev.innerHTML = '<b>' + (it.k === 'prodlenka' ? 'Продлёнка: обед, уроки, прогулка' : p.short) + '</b><span>' + it.t + '–' + fmt(st + it.dur) + '</span>';
      cols[it.d].appendChild(ev);
    });
    if (!any) {
      var e = document.createElement('p'); e.className = 'wk__empty';
      e.textContent = 'Отметьте занятия слева, и здесь появится неделя ребёнка';
      g.appendChild(e);
    }
    renderSum(perWeek, !!(state.on.prodlenka && state.age === 'a710'));
  }

  function renderSum(perWeek, prod) {
    var lines = $('wkLines'); if (!lines) return;
    var sum = 0, groups = 0, html = '';
    ORDER.forEach(function (k) {
      if (!state.on[k] || !PROGS[k].slots[state.age]) return;
      var p = PROGS[k]; sum += p.price; if (k !== 'prodlenka') groups++;
      html += '<p><span>' + p.name + ' <span class="hint">· ' + p.per + '</span></span><span>' + rub(p.price) + '</span></p>';
    });
    var disc = 0;
    var chosen = ORDER.filter(function (k) { return state.on[k] && PROGS[k].slots[state.age]; });
    if (chosen.length >= 2) {
      chosen.forEach(function (k) { if (k !== 'prodlenka') disc += Math.round(PROGS[k].price * 0.1); });
      if (disc) html += '<p class="disc"><span>Скидка 10 % за два направления</span><span>−' + rub(disc) + '</span></p>';
    } else if (chosen.length === 1 && chosen[0] !== 'prodlenka') {
      html += '<p class="hint"><span>Добавьте второе направление: скидка 10 %</span></p>';
    }
    lines.innerHTML = html || '<p class="hint"><span>Пока ничего не выбрано</span></p>';
    var total = sum - disc;
    $('wkTotal').textContent = rub(total);
    var w = perWeek;
    $('wkCount').textContent = w + ' ' + (w % 10 === 1 && w % 100 !== 11 ? 'занятие' : (w % 10 >= 2 && w % 10 <= 4 && (w % 100 < 10 || w % 100 >= 20) ? 'занятия' : 'занятий')) + ' в неделю' + (prod ? ' + продлёнка пн–пт' : '') + ' · ' + AGES[state.age];
    $('wkGo').disabled = !chosen.length;
  }

  var seg = $('wkAge');
  if (seg) {
    seg.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      state.age = b.dataset.age;
      seg.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-checked', x === b ? 'true' : 'false'); });
      if (state.age === 'a710' && !state.on.prodlenka && !state.touchedProd) { state.on.prodlenka = true; state.touchedProd = true; }
      renderProgs(); renderWeek();
    });
    renderProgs(); renderWeek();
  }

  /* из недели в форму */
  var ageToYears = { a45: '5', a56: '6', a67: '7', a710: '8' };
  function preselect(progs, age) {
    var pg = $('zProg');
    if (pg && progs) pg.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', progs.indexOf(b.dataset.v) >= 0 ? 'true' : 'false'); });
    var ag = $('zAge');
    if (ag && age) ag.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-checked', b.dataset.v === age ? 'true' : 'false'); });
  }
  var go = $('wkGo');
  if (go) go.addEventListener('click', function () {
    var chosen = ORDER.filter(function (k) { return state.on[k] && PROGS[k].slots[state.age]; });
    preselect(chosen, ageToYears[state.age]);
    $('zapis').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });
  document.querySelectorAll('[data-pick]').forEach(function (a) {
    a.addEventListener('click', function () { preselect([a.dataset.pick], null); });
  });

  /* ---------- запись ---------- */
  var form = $('zForm');
  if (form) {
    var ageBox = $('zAge'), progBox = $('zProg');
    ageBox.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      ageBox.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-checked', x === b ? 'true' : 'false'); });
      $('zAgeErr').hidden = true;
    });
    progBox.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
      $('zProgErr').hidden = true;
    });
    var setErr = function (inp, errId, bad) {
      $(errId).hidden = !bad;
      if (inp) inp.setAttribute('aria-invalid', bad ? 'true' : 'false');
      return bad;
    };
    ['zName', 'zTel', 'zChild'].forEach(function (id) {
      $(id).addEventListener('input', function () { $(id + 'Err').hidden = true; $(id).removeAttribute('aria-invalid'); });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = $('zName').value.trim(), tel = $('zTel').value.trim(), child = $('zChild').value.trim();
      var digits = tel.replace(/\D/g, '');
      var age = ageBox.querySelector('[aria-checked="true"]');
      var progs = Array.prototype.slice.call(progBox.querySelectorAll('[aria-pressed="true"]'));
      var bad = [];
      if (setErr($('zName'), 'zNameErr', name.length < 2)) bad.push($('zName'));
      if (setErr($('zTel'), 'zTelErr', digits.length < 10 || digits.length > 11)) bad.push($('zTel'));
      if (setErr($('zChild'), 'zChildErr', child.length < 2)) bad.push($('zChild'));
      if (setErr(null, 'zAgeErr', !age)) bad.push(ageBox.querySelector('button'));
      if (setErr(null, 'zProgErr', !progs.length)) bad.push(progBox.querySelector('button'));
      if (bad.length) { bad[0].focus(); return; }
      var num = digits.length === 10 ? '7' + digits : digits.replace(/^8/, '7');
      var names = progs.map(function (b) { return b.textContent.trim(); });
      $('zDoneH').textContent = name + ', вы записаны';
      $('zDoneText').textContent = 'Администратор Ольга напишет вам в течение 15 минут (с 8:30 до 19:30) и предложит время пробного для ' + child + '. Возьмите сменную обувь.';
      $('zNotif').textContent = 'Родитель: ' + name + '\nТелефон: +' + num + '\nРебёнок: ' + child + ', ' + age.dataset.v + ' лет\nЗанятие: ' + names.join(', ') + '\nИсточник: сайт';
      $('zNTg').href = 'https://t.me/+' + num;
      $('zNWa').href = 'https://wa.me/' + num;
      form.hidden = true;
      var done = $('zDone'); done.hidden = false; done.focus();
      done.scrollIntoView({ block: 'start', behavior: 'auto' });
    });
    $('zTg').addEventListener('click', function () { $('zTgOk').hidden = false; });
    $('zAgain').addEventListener('click', function () {
      ageBox.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-checked', 'false'); });
      $('zChild').value = '';
      $('zDone').hidden = true; $('zTgOk').hidden = true; form.hidden = false;
      $('zChild').focus();
    });
  }

  /* ---------- появление блоков ---------- */
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var els = document.querySelectorAll('.sec__head, .spread, .report, .teacher, .quote, .steps li, .fact, .kont__fig, .znakomo__fig, .pervoe__fig');
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('on'); io.unobserve(x.target); } });
    }, { rootMargin: '0px 0px -40px 0px' });
    els.forEach(function (el) { el.classList.add('rv'); io.observe(el); });
  }
})();
