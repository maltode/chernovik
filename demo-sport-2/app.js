// Хадзимэ — пример сайта. Все данные вымышленные, заявки никуда не отправляются.
(function () {
  'use strict';

  // ---------- данные клуба ----------
  var DAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
  var GROUPS = [
    {
      id: 1, name: 'Малыши', from: 4, to: 6, img: 'little.webp', pos: '35% 50%',
      alt: 'Малыши делают кувырки и ползают по татами, тренер сидит рядом',
      text: 'Игровое дзюдо: кувырки, равновесие, борьба в игре. Учимся слушать тренера и падать без страха.',
      coach: 'Ирина', dur: 45, size: 10,
      slots: [[0, '17:00'], [2, '17:00']],
      p8: 4200, p12: null, freqNote: '2 раза в неделю'
    },
    {
      id: 2, name: 'Младшие', from: 7, to: 10, img: 'training.webp', pos: '78% 50%',
      alt: 'Младшая группа отрабатывает страховку на спину, тренер смотрит',
      text: 'Страховка, первые броски и удержания. С 8 лет турниры внутри клуба, чтобы первый выход на ковёр был среди своих.',
      coach: 'Руслан', dur: 60, size: 12,
      slots: [[1, '17:30'], [3, '17:30'], [5, '11:00']],
      p8: 4500, p12: 5900, freqNote: '2 или 3 раза в неделю'
    },
    {
      id: 3, name: 'Старшие', from: 11, to: 14, img: 'hero.webp', pos: '72% 45%',
      alt: 'Мальчик с оранжевым поясом делает бросок через бедро',
      text: 'Техника и тактика схватки, общая физподготовка, подготовка к соревнованиям и аттестации на пояс.',
      coach: 'Артём', dur: 90, size: 12,
      slots: [[0, '19:00'], [2, '19:00'], [4, '19:00']],
      p8: 4500, p12: 5900, freqNote: '2 или 3 раза в неделю'
    }
  ];
  var BELTS = [
    { c: 'b0', name: 'Белый', kyu: '6 кю', when: 'С первого занятия. Пояс выдаём в конце первого месяца.',
      skills: ['Страховка на спину, на бок и вперёд', 'Завязывает пояс и складывает кимоно сам', 'Два удержания и уход из них'] },
    { c: 'b1', name: 'Жёлтый', kyu: '5 кю', when: 'Обычно через 6–8 месяцев занятий.',
      skills: ['Первые броски: подсечки, задняя подножка, бросок через бедро', 'Удержание сбоку и поперёк', 'Борьба в партере по правилам'] },
    { c: 'b2', name: 'Оранжевый', kyu: '4 кю', when: 'Примерно через год после жёлтого.',
      skills: ['Связки из двух бросков', 'Уходы с удержаний и переходы', 'Первые турниры внутри клуба и города'] },
    { c: 'b3', name: 'Зелёный', kyu: '3 кю', when: 'Через 1–1,5 года после оранжевого.',
      skills: ['Броски в движении и с разворота', 'Контрприёмы на атаку соперника', 'Своя тактика схватки'] },
    { c: 'b4', name: 'Синий', kyu: '2 кю', when: 'Обычно к 12–13 годам у тех, кто ходит регулярно.',
      skills: ['Любимый бросок с нескольких захватов', 'Борьба с соперником выше и тяжелее', 'Турниры области'] },
    { c: 'b5', name: 'Коричневый', kyu: '1 кю', when: 'Последняя ступень перед мастерским поясом.',
      skills: ['Вся программа ученических поясов', 'Помогает тренеру с младшими', 'Готовится к экзамену на чёрный пояс'] },
    { c: 'b6', name: 'Чёрный', kyu: '1 дан', when: 'Мастерский пояс, сдают уже после детских групп.',
      skills: ['Показывает технику по программе федерации', 'Может судить и помогать тренировать', 'Дальше: 2, 3 дан и выше'] }
  ];

  var MONTHS = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  var WD = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];

  function $(id) { return document.getElementById(id); }
  function rub(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₽'; }
  function round10(n) { return Math.round(n / 10) * 10; }
  function groupByAge(a) { for (var i = 0; i < GROUPS.length; i++) { if (a >= GROUPS[i].from && a <= GROUPS[i].to) return GROUPS[i]; } return GROUPS[1]; }
  function years(a) { return a + (a % 10 === 1 && a !== 11 ? ' год' : (a % 10 >= 2 && a % 10 <= 4 && (a < 12 || a > 14) ? ' года' : ' лет')); }
  function icon(name) { return '<svg class="i"><use href="#i-' + name + '"/></svg>'; }

  // ближайшие тренировки группы (или всех групп) от текущего момента
  function upcoming(groups, count, days) {
    var now = new Date(), out = [];
    for (var d = 0; d < days; d++) {
      var day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + d);
      var idx = (day.getDay() + 6) % 7; // 0 = понедельник
      groups.forEach(function (g) {
        g.slots.forEach(function (s) {
          if (s[0] !== idx) return;
          var hm = s[1].split(':');
          var t = new Date(day.getFullYear(), day.getMonth(), day.getDate(), +hm[0], +hm[1]);
          if (t > now) out.push({ g: g, t: t, time: s[1] });
        });
      });
    }
    out.sort(function (a, b) { return a.t - b.t; });
    return out.slice(0, count);
  }
  function dayWord(t) {
    var now = new Date();
    var a = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    var b = new Date(t.getFullYear(), t.getMonth(), t.getDate());
    var diff = Math.round((b - a) / 86400000);
    if (diff === 0) return 'Сегодня';
    if (diff === 1) return 'Завтра';
    return WD[t.getDay()].charAt(0).toUpperCase() + WD[t.getDay()].slice(1);
  }
  function fullDate(t) { return WD[t.getDay()] + ', ' + t.getDate() + ' ' + MONTHS[t.getMonth()]; }

  // ---------- табло: ближайшая тренировка ----------
  var next = upcoming(GROUPS, 1, 8)[0];
  if (next) {
    $('nextTime').textContent = dayWord(next.t) + ' ' + next.time;
    $('nextGroup').textContent = next.g.name + ', ' + next.g.from + '\u2060–\u2060' + next.g.to + ' лет · можно прийти на пробное';
  }

  // ---------- подбор группы по возрасту ----------
  var state = { age: 7 };
  var ruler = $('ruler');
  for (var a = 4; a <= 14; a++) {
    var b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('role', 'radio');
    b.dataset.age = a;
    b.innerHTML = a + '<span>' + years(a).split(' ')[1] + '</span>';
    b.setAttribute('aria-label', years(a));
    ruler.appendChild(b);
  }
  ruler.addEventListener('click', function (e) {
    var btn = e.target.closest('button');
    if (btn) setAge(+btn.dataset.age, true);
  });
  ruler.addEventListener('keydown', function (e) {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    var n = Math.min(14, Math.max(4, state.age + (e.key === 'ArrowRight' ? 1 : -1)));
    setAge(n, true);
    ruler.querySelector('[data-age="' + n + '"]').focus();
  });

  function setAge(age, fromRuler) {
    state.age = age;
    var g = groupByAge(age);
    ruler.querySelectorAll('button').forEach(function (x) {
      var on = +x.dataset.age === age;
      x.setAttribute('aria-checked', on ? 'true' : 'false');
      x.tabIndex = on ? 0 : -1;
    });
    var img = $('pickImg');
    if (!fromRuler) { img.src = g.img; img.alt = g.alt; img.style.objectPosition = g.pos; }
    if (img.getAttribute('src') !== g.img) {
      img.style.opacity = 0;
      setTimeout(function () { img.src = g.img; img.alt = g.alt; img.style.objectPosition = g.pos; img.style.opacity = 1; }, 200);
    }
    $('pickAge').textContent = years(age) + ': ваша группа';
    $('pickName').textContent = g.name + ', ' + g.from + '\u2060–\u2060' + g.to + ' лет';
    $('pickText').textContent = g.text;
    $('pickFacts').innerHTML =
      '<li>' + icon('clock') + g.dur + ' минут</li>' +
      '<li>' + icon('user') + 'Тренер ' + g.coach + '</li>' +
      '<li>' + icon('users') + 'До ' + g.size + ' детей</li>' +
      '<li>' + icon('cal') + g.freqNote + '</li>';
    $('pickDays').innerHTML = DAYS.map(function (d, i) {
      var s = g.slots.filter(function (x) { return x[0] === i; })[0];
      return '<div class="pday' + (s ? ' pday--on' : '') + '"><b>' + d + '</b>' + (s ? s[1] : 'нет') + '</div>';
    }).join('');
    $('pickPrice').textContent = rub(g.p8);
    $('pickPriceNote').textContent = 'в месяц за 8 занятий' + (g.p12 ? ', 12 занятий ' + rub(g.p12) : '');
    if (fromRuler) { setFilter(g.id); setCalcGroup(g.id); }
  }
  $('pickBtn').addEventListener('click', function () { chooseFormAge(state.age); });

  // ---------- расписание на неделю ----------
  var week = $('week'), legend = $('legend'), filter = 0;
  week.innerHTML = DAYS.map(function (d, i) {
    var items = [];
    GROUPS.forEach(function (g) {
      g.slots.forEach(function (s) { if (s[0] === i) items.push({ g: g, time: s[1] }); });
    });
    items.sort(function (x, y) { return x.time < y.time ? -1 : 1; });
    return '<div class="wday"><p class="wday__n">' + d + '<small>' + items.length + ' трен.</small></p>' +
      (items.length ? items.map(function (it) {
        return '<div class="slot slot--' + it.g.id + '" data-g="' + it.g.id + '"><b>' + it.time + '</b><span>' + it.g.name + ', ' + it.g.from + '\u2060–\u2060' + it.g.to + '</span><span>' + it.g.dur + ' мин · ' + it.g.coach + '</span></div>';
      }).join('') : '<p class="wday--empty">Отдых</p>') + '</div>';
  }).join('');
  legend.innerHTML = GROUPS.map(function (g) {
    return '<button type="button" data-g="' + g.id + '" aria-pressed="false"><i style="background:var(--g' + g.id + ')"></i>' + g.name + ' ' + g.from + '\u2060–\u2060' + g.to + '</button>';
  }).join('');
  legend.addEventListener('click', function (e) {
    var btn = e.target.closest('button');
    if (!btn) return;
    var id = +btn.dataset.g;
    setFilter(filter === id ? 0 : id);
  });
  function setFilter(id) {
    filter = id;
    week.classList.toggle('is-filtered', id > 0);
    week.querySelectorAll('.slot').forEach(function (s) { s.classList.toggle('is-on', +s.dataset.g === id); });
    legend.querySelectorAll('button').forEach(function (bt) { bt.setAttribute('aria-pressed', +bt.dataset.g === id ? 'true' : 'false'); });
  }

  // ---------- пояса ----------
  var beltList = $('beltList');
  beltList.innerHTML = BELTS.map(function (bl, i) {
    return '<button type="button" role="tab" class="belt belt--' + bl.c + '" data-i="' + i + '" aria-selected="false" aria-controls="beltPanel"><span>' + bl.name + '</span><small>' + bl.kyu + '</small></button>';
  }).join('');
  function setBelt(i) {
    var bl = BELTS[i];
    beltList.querySelectorAll('.belt').forEach(function (x) {
      var on = +x.dataset.i === i;
      x.setAttribute('aria-selected', on ? 'true' : 'false');
      x.tabIndex = on ? 0 : -1;
    });
    $('beltKyu').textContent = bl.kyu;
    $('beltName').textContent = bl.name + ' пояс';
    $('beltWhen').textContent = bl.when;
    $('beltSkills').innerHTML = bl.skills.map(function (s) { return '<li>' + s + '</li>'; }).join('');
  }
  beltList.addEventListener('click', function (e) {
    var btn = e.target.closest('.belt');
    if (btn) setBelt(+btn.dataset.i);
  });
  beltList.addEventListener('keydown', function (e) {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    var cur = +beltList.querySelector('[aria-selected="true"]').dataset.i;
    var n = Math.min(BELTS.length - 1, Math.max(0, cur + (e.key === 'ArrowDown' ? 1 : -1)));
    setBelt(n);
    beltList.querySelector('[data-i="' + n + '"]').focus();
  });
  setBelt(0);

  // ---------- калькулятор абонемента ----------
  var calc = { g: 2, f: 2, t: 1 };
  function seg(el, items, key) {
    el.innerHTML = items.map(function (it) {
      return '<button type="button" role="radio" data-v="' + it[0] + '" aria-checked="false">' + it[1] + '</button>';
    }).join('');
    el.addEventListener('click', function (e) {
      var btn = e.target.closest('button');
      if (!btn || btn.disabled) return;
      calc[key] = +btn.dataset.v;
      renderCalc();
    });
  }
  seg($('cGroup'), GROUPS.map(function (g) { return [g.id, g.name + ' ' + g.from + '\u2060–\u2060' + g.to]; }), 'g');
  seg($('cFreq'), [[2, '2 раза · 8 занятий'], [3, '3 раза · 12 занятий']], 'f');
  seg($('cTerm'), [[1, 'Помесячно'], [3, 'Сразу 3 месяца, −10 %']], 't');
  $('cSib').addEventListener('change', renderCalc);
  function setCalcGroup(id) { calc.g = id; renderCalc(); }
  function mark(el, v) { el.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-checked', +x.dataset.v === v ? 'true' : 'false'); }); }
  function renderCalc() {
    var g = GROUPS[calc.g - 1];
    var f3 = $('cFreq').querySelector('[data-v="3"]');
    f3.disabled = !g.p12;
    f3.title = g.p12 ? '' : 'Малыши занимаются 2 раза в неделю';
    if (!g.p12) calc.f = 2;
    mark($('cGroup'), calc.g); mark($('cFreq'), calc.f); mark($('cTerm'), calc.t);
    var base = calc.f === 3 ? g.p12 : g.p8;
    var lessons = calc.f === 3 ? 12 : 8;
    var one = round10(base * (calc.t === 3 ? 0.9 : 1));
    var sib = $('cSib').checked;
    var month = sib ? one + round10(one * 0.85) : one;
    $('cSum').textContent = rub(month);
    $('cPer').textContent = sib ? 'в месяц за двоих детей' : 'в месяц';
    var det = lessons + ' занятий в месяц · ' + rub(round10(one / lessons)) + ' за тренировку';
    if (calc.t === 3) det += ' · к оплате сразу ' + rub(month * 3);
    $('cDet').textContent = det;
  }
  renderCalc();

  // ---------- форма записи ----------
  var form = $('form'), fAge = $('fAge'), fDay = $('fDay');
  var fstate = { age: 0, slot: null, slots: [] };
  for (var k = 4; k <= 14; k++) {
    var c = document.createElement('button');
    c.type = 'button'; c.setAttribute('role', 'radio'); c.setAttribute('aria-checked', 'false');
    c.dataset.age = k; c.textContent = k; c.setAttribute('aria-label', years(k));
    fAge.appendChild(c);
  }
  fAge.addEventListener('click', function (e) {
    var btn = e.target.closest('button');
    if (btn) chooseFormAge(+btn.dataset.age, true);
  });
  function chooseFormAge(age, noScroll) {
    fstate.age = age;
    fAge.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-checked', +x.dataset.age === age ? 'true' : 'false'); });
    var g = groupByAge(age);
    fstate.slots = upcoming([g], 4, 15);
    fstate.slot = null;
    $('dayGroup').textContent = g.name + ', ' + g.from + '\u2060–\u2060' + g.to + ' лет';
    fDay.innerHTML = fstate.slots.map(function (s, i) {
      return '<button type="button" role="radio" aria-checked="false" data-i="' + i + '">' + dayWord(s.t) + ', ' + s.time + '<small>' + fullDate(s.t) + ' · ' + g.dur + ' мин</small></button>';
    }).join('');
    $('dayField').hidden = false;
    clearErr('Age');
    if (!noScroll) {
      var top = form.getBoundingClientRect().top + window.scrollY - 96;
      window.scrollTo({ top: top, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
  }
  fDay.addEventListener('click', function (e) {
    var btn = e.target.closest('button');
    if (!btn) return;
    fstate.slot = fstate.slots[+btn.dataset.i];
    fDay.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-checked', x === btn ? 'true' : 'false'); });
    clearErr('Day');
  });

  // маска телефона +7 (XXX) XXX-XX-XX
  var phone = $('fPhone');
  function digits(v) {
    var d = v.replace(/\D/g, '');
    if (d.charAt(0) === '8') d = '7' + d.slice(1);
    if (d && d.charAt(0) !== '7') d = '7' + d;
    return d.slice(0, 11);
  }
  phone.addEventListener('input', function () {
    var d = digits(phone.value);
    if (!d) { phone.value = ''; return; }
    var r = '+7';
    if (d.length > 1) r += ' (' + d.slice(1, 4);
    if (d.length >= 4) r += ')';
    if (d.length > 4) r += ' ' + d.slice(4, 7);
    if (d.length > 7) r += '-' + d.slice(7, 9);
    if (d.length > 9) r += '-' + d.slice(9, 11);
    phone.value = r;
  });

  function setErr(name, msg) {
    $('e' + name).textContent = msg;
    $('e' + name).parentNode.classList.add('is-bad');
  }
  function clearErr(name) {
    $('e' + name).textContent = '';
    $('e' + name).parentNode.classList.remove('is-bad');
  }
  ['Parent', 'Phone', 'Child'].forEach(function (n) { $('f' + n).addEventListener('input', function () { clearErr(n); }); });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = [];
    var parent = $('fParent').value.trim(), child = $('fChild').value.trim(), d = digits(phone.value);
    if (parent.length < 2) { setErr('Parent', 'Напишите, как к вам обращаться'); bad.push('fParent'); } else clearErr('Parent');
    if (d.length !== 11) { setErr('Phone', 'Нужен номер из 11 цифр, например +7 900 000-00-00'); bad.push('fPhone'); } else clearErr('Phone');
    if (child.length < 2) { setErr('Child', 'Напишите имя ребёнка'); bad.push('fChild'); } else clearErr('Child');
    if (!fstate.age) { setErr('Age', 'Выберите возраст: от него зависит группа'); bad.push('fAge'); } else clearErr('Age');
    if (fstate.age && !fstate.slot) { setErr('Day', 'Выберите день пробного'); bad.push('fDay'); } else if (fstate.age) clearErr('Day');
    if (bad.length) {
      var first = $(bad[0]);
      var t = first.querySelector ? (first.querySelector('button') || first) : first;
      t.focus();
      return;
    }
    var g = fstate.slot.g, when = fullDate(fstate.slot.t) + ', ' + fstate.slot.time;
    $('doneTitle').textContent = child + ', пробное ' + when;
    $('doneText').textContent = g.name + ', ' + g.from + '\u2060–\u2060' + g.to + ' лет, тренер ' + g.coach + '. Приходите за 10 минут: футболка, штаны без молний и бутылка воды. ' + g.coach + ' напишет вам накануне.';
    $('nChild').textContent = child + ', ' + years(fstate.age);
    $('nGroup').textContent = g.name + ', ' + g.from + '\u2060–\u2060' + g.to;
    $('nWhen').textContent = when;
    $('nParent').textContent = parent;
    $('nPhone').textContent = '+' + d.charAt(0) + ' ' + d.slice(1, 4) + ' ' + d.slice(4, 7) + '-' + d.slice(7, 9) + '-' + d.slice(9, 11);
    $('nTg').href = 'https://t.me/+' + d;
    $('nWa').href = 'https://wa.me/' + d;
    var now = new Date();
    $('nTime').textContent = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
    form.hidden = true;
    $('done').hidden = false;
    $('tgNote').hidden = true;
    $('done').focus();
  });
  $('tgBtn').addEventListener('click', function () { $('tgNote').hidden = false; });
  $('again').addEventListener('click', function () {
    $('fChild').value = '';
    fstate.age = 0; fstate.slot = null;
    fAge.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-checked', 'false'); });
    $('dayField').hidden = true;
    $('done').hidden = true;
    form.hidden = false;
    $('fChild').focus();
  });

  // на телефоне кнопка в шапке прячется, пока видна главная: одна красная кнопка на экране
  var heroBtn = $('heroBtn'), topBar = $('top');
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (e) {
      topBar.classList.toggle('top--tiho', e[e.length - 1].isIntersecting);
    }, { threshold: .9 }).observe(heroBtn);
  }

  // старт
  setAge(7, false);
})();
