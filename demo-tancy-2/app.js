// Каблук и шпагат: подбор направления, расписание, запись на пробное (пример, данные вымышленные)
(function () {
  document.documentElement.classList.add('js');

  // Направления: название, цвет подписан словом, картинка
  var DIRS = {
    stretch: { name: 'Растяжка', img: 'rastyazhka.webp', w: 895, h: 1120 },
    heels: { name: 'Каблуки', img: 'kabluki.webp', w: 1100, h: 733 },
    jazz: { name: 'Джаз-фанк', img: 'dzhaz-fank.webp', w: 1100, h: 733 },
    kids: { name: 'Дети 5–9 лет', img: 'deti.webp', w: 1100, h: 733 }
  };

  // Расписание: [время, направление, группа, преподаватель, зал, минут, занято мест из 10]
  var DAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
  var DAY_FULL = ['понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота', 'воскресенье'];
  var WEEK = [
    [['08:00', 'stretch', 'Утренняя растяжка', 'Вера', 'Малый зал', 60, 4], ['19:00', 'heels', 'Каблуки с нуля', 'Алиса', 'Большой зал', 75, 7], ['19:30', 'stretch', 'Растяжка: шпагат', 'Вера', 'Малый зал', 60, 8], ['20:30', 'jazz', 'Джаз-фанк', 'Мира', 'Большой зал', 60, 6]],
    [['17:30', 'kids', 'Дети 5–7 лет', 'Ольга', 'Большой зал', 45, 6], ['18:30', 'kids', 'Дети 7–9 лет', 'Ольга', 'Большой зал', 60, 9], ['19:30', 'heels', 'Каблуки, продолжающие', 'Алиса', 'Большой зал', 75, 10], ['20:00', 'stretch', 'Растяжка всего тела', 'Вера', 'Малый зал', 60, 5]],
    [['08:00', 'stretch', 'Утренняя растяжка', 'Вера', 'Малый зал', 60, 3], ['19:00', 'jazz', 'Джаз-фанк с нуля', 'Мира', 'Большой зал', 60, 7], ['19:30', 'stretch', 'Растяжка: шпагат', 'Вера', 'Малый зал', 60, 6], ['20:30', 'heels', 'Каблуки с нуля', 'Алиса', 'Большой зал', 75, 8]],
    [['17:30', 'kids', 'Дети 5–7 лет', 'Ольга', 'Большой зал', 45, 7], ['18:30', 'kids', 'Дети 7–9 лет', 'Ольга', 'Большой зал', 60, 8], ['19:30', 'jazz', 'Джаз-фанк', 'Мира', 'Большой зал', 60, 9], ['20:00', 'stretch', 'Растяжка всего тела', 'Вера', 'Малый зал', 60, 4]],
    [['19:00', 'heels', 'Каблуки с нуля', 'Алиса', 'Большой зал', 75, 6], ['19:30', 'stretch', 'Растяжка: шпагат', 'Вера', 'Малый зал', 60, 7], ['20:30', 'jazz', 'Джаз-фанк', 'Мира', 'Большой зал', 60, 5]],
    [['11:00', 'kids', 'Дети 5–7 лет', 'Ольга', 'Большой зал', 45, 8], ['12:15', 'kids', 'Дети 7–9 лет', 'Ольга', 'Большой зал', 60, 6], ['13:00', 'stretch', 'Мягкая растяжка', 'Вера', 'Малый зал', 60, 5], ['14:30', 'heels', 'Каблуки: номер к концерту', 'Алиса', 'Большой зал', 90, 7]],
    [['12:00', 'stretch', 'Мягкая растяжка', 'Вера', 'Малый зал', 60, 6], ['13:30', 'jazz', 'Джаз-фанк с нуля', 'Мира', 'Большой зал', 60, 4], ['15:00', 'heels', 'Каблуки с нуля', 'Алиса', 'Большой зал', 75, 5]]
  ];

  // Цели для подбора
  var GOALS = {
    split: { dir: 'stretch', title: 'Вам в растяжку', why: 'Начните с вечерней растяжки два раза в неделю. Первые изменения обычно заметны через 6–8 занятий: легче наклоняться, уходит зажатость в спине.', price: 'Пробное 500 ₽ · дальше абонемент 8 занятий 5 600 ₽' },
    heels: { dir: 'heels', title: 'Вам в группу «Каблуки с нуля»', why: 'Первые два занятия учимся стоять, ходить и держать баланс, потом начинаем танцевать. Можно прийти в кроссовках, туфли на пробу дадим.', price: 'Пробное 500 ₽ · дальше абонемент 8 занятий 5 600 ₽' },
    party: { dir: 'jazz', title: 'Вам в джаз-фанк', why: 'Каждый месяц новая связка под трек из клипа. Через месяц у вас будет свой короткий танец, который не стыдно повторить на вечеринке.', price: 'Пробное 500 ₽ · дальше абонемент 8 занятий 5 600 ₽' },
    kid: { dir: 'kids', title: 'Детская хореография', why: 'Группы по возрасту: 5–7 и 7–9 лет. Классика у станка, гимнастика и танцы под знакомую музыку. Первое занятие родители могут посмотреть.', price: 'Пробное 500 ₽ · дальше 8 занятий 4 800 ₽' }
  };

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function word(n, a, b, c) {
    var m10 = n % 10, m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return a;
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return b;
    return c;
  }

  // ---------- расписание ----------
  var today = (new Date().getDay() + 6) % 7;
  var state = { day: today, filter: 'all' };
  var daysEl = $('#days');
  var listEl = $('#classes');

  function renderDays() {
    daysEl.innerHTML = DAYS.map(function (d, i) {
      var n = WEEK[i].filter(function (c) { return state.filter === 'all' || c[1] === state.filter; }).length;
      return '<button class="day' + (i === state.day ? ' is-on' : '') + '" type="button" role="tab" aria-selected="' + (i === state.day) + '" data-day="' + i + '" aria-label="' + DAY_FULL[i] + ', занятий: ' + n + '">' +
        '<b>' + d + '</b><span>' + (i === today ? 'сегодня' : n + ' ' + word(n, 'занятие', 'занятия', 'занятий')) + '</span></button>';
    }).join('');
  }

  function renderClasses() {
    var items = WEEK[state.day].filter(function (c) { return state.filter === 'all' || c[1] === state.filter; });
    if (!items.length) {
      listEl.innerHTML = '<li class="empty">В этот день этого направления нет. Выберите другой день или «Все».</li>';
      return;
    }
    listEl.innerHTML = items.map(function (c) {
      var left = 10 - c[6];
      var full = left <= 0;
      var seats = full ? 'Мест нет, можно в лист ожидания' : 'Свободно ' + left + ' ' + word(left, 'место', 'места', 'мест') + ' из 10';
      return '<li class="cls' + (full ? ' cls--full' : '') + '" style="--dot: var(--c-' + c[1] + ')">' +
        '<span class="cls__time">' + c[0] + '</span>' +
        '<div class="cls__info"><p class="cls__name">' + c[2] + '</p>' +
        '<p class="cls__meta"><span class="tag tag--' + c[1] + '">' + DIRS[c[1]].name + '</span><span>' + c[3] + '</span><span>' + c[4] + '</span><span>' + c[5] + ' мин</span></p></div>' +
        '<div class="cls__seats">' + seats + '<div class="bar"><i style="width:' + (c[6] * 10) + '%"></i></div></div>' +
        '<a class="btn" href="#zapis" data-dir="' + c[1] + '" data-slot="' + DAY_FULL[state.day] + ', ' + c[0] + ', ' + c[2] + '">' + (full ? 'В лист ожидания' : 'Записаться') + '</a>' +
        '</li>';
    }).join('');
  }

  daysEl.addEventListener('click', function (e) {
    var b = e.target.closest('.day');
    if (!b) return;
    state.day = +b.dataset.day;
    renderDays(); renderClasses();
  });

  function setFilter(f) {
    state.filter = f;
    $$('.filters .chip').forEach(function (c) { c.classList.toggle('is-on', c.dataset.f === f); });
    // если в выбранный день нет занятий этого направления, переходим на ближайший день, где есть
    if (f !== 'all' && !WEEK[state.day].some(function (c) { return c[1] === f; })) {
      for (var k = 1; k < 7; k++) {
        var d = (state.day + k) % 7;
        if (WEEK[d].some(function (c) { return c[1] === f; })) { state.day = d; break; }
      }
    }
    renderDays(); renderClasses();
  }
  $('.filters').addEventListener('click', function (e) {
    var c = e.target.closest('.chip');
    if (c) setFilter(c.dataset.f);
  });
  $$('[data-filter]').forEach(function (b) {
    b.addEventListener('click', function () {
      setFilter(b.dataset.filter);
      $('#raspisanie').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    });
  });

  renderDays(); renderClasses();

  // ---------- подбор по цели ----------
  function nextSlots(dir) {
    var out = [];
    for (var k = 0; k < 7 && out.length < 2; k++) {
      var d = (today + k) % 7;
      WEEK[d].forEach(function (c) {
        if (c[1] === dir && out.length < 2 && c[6] < 10) out.push({ day: k === 0 ? 'Сегодня' : k === 1 ? 'Завтра' : DAYS[d], c: c, d: d });
      });
    }
    return out;
  }

  function showGoal(key, animate) {
    var g = GOALS[key];
    var dir = DIRS[g.dir];
    var img = $('#resImg');
    var apply = function () {
      if (img) { img.src = dir.img; img.width = dir.w; img.height = dir.h; img.alt = dir.name + ': так выглядит занятие'; }
      $('#resTag').className = 'tag tag--' + g.dir;
      $('#resTag').textContent = dir.name;
      $('#resTitle').textContent = g.title;
      $('#resWhy').textContent = g.why;
      $('#resPrice').textContent = g.price;
      $('#resSlots').innerHTML = nextSlots(g.dir).map(function (s) {
        return '<li><span><b>' + s.day + ', ' + s.c[0] + '</b> · ' + s.c[2] + '</span><span>' + s.c[3] + '</span></li>';
      }).join('');
      var btn = $('#resBtn');
      btn.dataset.dir = g.dir;
      btn.innerHTML = 'Записаться на пробное <svg class="ic"><use href="#i-arrow"/></svg>';
      if (img) img.classList.remove('is-swap');
    };
    if (img && animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      img.classList.add('is-swap');
      setTimeout(apply, 200);
    } else apply();
  }

  $$('.goal').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('.goal').forEach(function (x) { x.classList.remove('is-on'); x.setAttribute('aria-checked', 'false'); });
      b.classList.add('is-on'); b.setAttribute('aria-checked', 'true');
      showGoal(b.dataset.goal, true);
    });
  });
  showGoal('split', false);

  // ---------- запись: подстановка направления из любой кнопки ----------
  var form = $('#form');
  function preselect(dir, slot) {
    if (dir) {
      var r = form.querySelector('input[name="dir"][value="' + dir + '"]');
      if (r) { r.checked = true; clearErr('dir'); }
    }
    var note = $('#slotNote');
    if (slot) {
      $('#fSlot').value = slot;
      note.textContent = 'Выбрано занятие: ' + slot;
      note.hidden = false;
    }
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href="#zapis"]');
    if (!a) return;
    preselect(a.dataset.dir, a.dataset.slot);
    // если запись уже отправлена, показываем форму заново
    if (!$('#done').hidden && a.dataset.dir) resetForm();
  });

  // ---------- проверка формы ----------
  var errs = { name: ['#fName', '#eName'], phone: ['#fPhone', '#ePhone'], dir: ['#pickDir', '#eDir'] };
  function setErr(k) { $(errs[k][1]).hidden = false; $(errs[k][0]).closest('.field').classList.add('has-err'); }
  function clearErr(k) { $(errs[k][1]).hidden = true; $(errs[k][0]).closest('.field').classList.remove('has-err'); }

  var phone = $('#fPhone');
  phone.addEventListener('input', function () {
    var d = phone.value.replace(/\D/g, '');
    if (d[0] === '8') d = '7' + d.slice(1);
    if (d && d[0] !== '7') d = '7' + d;
    d = d.slice(0, 11);
    var f = '';
    if (d.length) f = '+7';
    if (d.length > 1) f += ' ' + d.slice(1, 4);
    if (d.length > 4) f += ' ' + d.slice(4, 7);
    if (d.length > 7) f += '-' + d.slice(7, 9);
    if (d.length > 9) f += '-' + d.slice(9, 11);
    phone.value = f;
    if (d.length === 11) clearErr('phone');
  });
  $('#fName').addEventListener('input', function () { if (this.value.trim().length > 1) clearErr('name'); });
  form.addEventListener('change', function (e) { if (e.target.name === 'dir') clearErr('dir'); });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = $('#fName').value.trim();
    var digits = phone.value.replace(/\D/g, '');
    var dirEl = form.querySelector('input[name="dir"]:checked');
    var whenEl = form.querySelector('input[name="when"]:checked');
    var first = null;
    if (name.length < 2) { setErr('name'); first = first || $('#fName'); } else clearErr('name');
    if (digits.length !== 11) { setErr('phone'); first = first || phone; } else clearErr('phone');
    if (!dirEl) { setErr('dir'); first = first || form.querySelector('input[name="dir"]'); } else clearErr('dir');
    if (first) { first.focus(); return; }

    var dirName = DIRS[dirEl.value].name;
    var when = whenEl ? whenEl.value : '';
    var slot = $('#fSlot').value;
    var pretty = phone.value;

    $('#doneText').textContent = name + ', ждём вас: ' + dirName + (slot ? ' (' + slot + ')' : when ? ', ' + when.toLowerCase() : '') + '. Администратор напишет в течение 15 минут и подтвердит время. Оплата 500 ₽ на месте.';
    $('#nBody').innerHTML = 'Имя: ' + esc(name) + '<br>Телефон: ' + esc(pretty) + '<br>Направление: ' + esc(dirName) +
      (slot ? '<br>Занятие: ' + esc(slot) : '') + (when && !slot ? '<br>Удобно: ' + esc(when) : '');
    $('#nTg').href = 'https://t.me/+' + digits;
    $('#nWa').href = 'https://wa.me/' + digits;

    form.hidden = true;
    var done = $('#done');
    done.hidden = false;
    done.focus();
    done.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function resetForm() {
    form.reset();
    $('#fSlot').value = '';
    $('#slotNote').hidden = true;
    $('#tgNote').hidden = true;
    $('#done').hidden = true;
    form.hidden = false;
  }
  $('#again').addEventListener('click', function () { resetForm(); $('#fName').focus(); });
  $('#tgRemind').addEventListener('click', function (e) { e.preventDefault(); $('#tgNote').hidden = false; });

  // ---------- появление блоков ----------
  var rev = $$('.reveal');
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('is-in'); io.unobserve(x.target); } });
    }, { rootMargin: '0px 0px -40px 0px' });
    rev.forEach(function (r) { io.observe(r); });
  } else {
    rev.forEach(function (r) { r.classList.add('is-in'); });
  }
})();
