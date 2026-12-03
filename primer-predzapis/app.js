// Пример страницы для студии: январская предзапись и подарочный абонемент.
// Всё работает в браузере, данные никуда не отправляются (это демо для показа владельцам).
(function () {
  'use strict';

  // ---------- данные вымышленной студии ----------
  var YEAR = 2027, MONTH = 0; // январь 2027
  var PRICE_FIRST = 500, PRICE_OLD = 900;
  var GROUPS = [
    { id: 'stretch', name: 'Растяжка с нуля', tag: 'Без подготовки', days: [1, 3], time: '19:00', dur: 60, coach: 'Алина', start: 11, total: 8, free: 5 },
    { id: 'heels', name: 'High heels', tag: 'Начинающие', days: [2, 4], time: '20:00', dur: 60, coach: 'Вика', start: 12, total: 8, free: 3 },
    { id: 'pole', name: 'Пилон: первый уровень', tag: 'Начинающие', days: [2, 4], time: '18:30', dur: 75, coach: 'Дарья', start: 12, total: 8, free: 2 },
    { id: 'kids', name: 'Детская хореография', tag: '5–7 лет', days: [6], time: '11:00', dur: 45, coach: 'Марина', start: 16, total: 8, free: 6 }
  ];
  var TIERS = [
    { name: 'Пробное занятие', price: 900 },
    { name: '4 занятия', price: 3200 },
    { name: '8 занятий', price: 5600 }
  ];
  var THEMES = {
    tangerine: { label: 'Мандарин', stub: '--accent', ink: '--on-accent' },
    pine: { label: 'Хвоя', stub: '--pine', ink: '--paper' },
    night: { label: 'Ночь', stub: '--night', ink: '--paper' }
  };

  var WD = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];
  var WD_HEAD = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
  var MONTHS_GEN = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];

  var $ = function (s, el) { return (el || document).querySelector(s); };
  var NB = ' ';
  function rub(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, NB) + NB + '₽'; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function dayOf(d) { return new Date(YEAR, MONTH, d).getDay(); }
  function fmtDay(d) { return WD[dayOf(d)] + ', ' + d + ' ' + MONTHS_GEN[MONTH]; }
  function daysText(days) {
    if (days.length === 1 && days[0] === 6) return 'По субботам';
    var t = days.map(function (x) { return WD[x]; }).join(' и ');
    return t.charAt(0).toUpperCase() + t.slice(1);
  }
  function seatsWord(n) {
    var m10 = n % 10, m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return 'место';
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return 'места';
    return 'мест';
  }
  // первые n занятий группы, начиная со старта
  function lessons(g, n) {
    var out = [];
    for (var d = g.start; d <= 31 && out.length < n; d++) if (g.days.indexOf(dayOf(d)) !== -1) out.push(d);
    return out;
  }
  function nowTime() { var t = new Date(); return ('0' + t.getHours()).slice(-2) + ':' + ('0' + t.getMinutes()).slice(-2); }
  var ICON = {
    clock: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>',
    check: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>',
    left: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>',
    down: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/></svg>'
  };

  // ---------- календарь стартов ----------
  function renderCalendar() {
    var cal = $('#cal'), html = '';
    WD_HEAD.forEach(function (w) { html += '<span class="cal__wd" role="columnheader">' + w + '</span>'; });
    var offset = (dayOf(1) + 6) % 7;
    for (var i = 0; i < offset; i++) html += '<span></span>';
    for (var d = 1; d <= 31; d++) {
      var starts = GROUPS.filter(function (g) { return g.start === d; });
      var wd = dayOf(d), we = (wd === 0 || wd === 6) ? ' cal__day--we' : '';
      if (starts.length) {
        var names = starts.map(function (g) { return g.name; }).join(', ');
        html += '<button type="button" class="cal__day cal__day--start" data-day="' + d + '" aria-label="' + d + ' января, старт: ' + esc(names) + '">' + d + '</button>';
      } else {
        html += '<span class="cal__day' + we + '">' + d + '</span>';
      }
    }
    cal.innerHTML = html;

    var byDay = {};
    GROUPS.forEach(function (g) { (byDay[g.start] = byDay[g.start] || []).push(g.name); });
    $('#calList').innerHTML = Object.keys(byDay).map(function (d) {
      return '<li><b>' + WD[dayOf(+d)] + ' ' + d + ' янв</b>' + esc(byDay[d].join(', ')) + '</li>';
    }).join('');

    cal.addEventListener('click', function (e) {
      var b = e.target.closest('[data-day]');
      if (!b) return;
      var d = +b.dataset.day;
      document.getElementById('gruppy').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      document.querySelectorAll('.group').forEach(function (el) {
        var hit = +el.dataset.start === d;
        el.classList.toggle('is-hl', hit);
        if (hit) setTimeout(function () { el.classList.remove('is-hl'); }, 2400);
      });
    });
  }

  // ---------- карточки групп ----------
  function renderGroups() {
    $('#groups').innerHTML = GROUPS.map(function (g) {
      var dots = '';
      for (var i = 0; i < g.total; i++) dots += '<i class="' + (i < g.total - g.free ? 'taken' : '') + '"></i>';
      return '<article class="group" data-id="' + g.id + '" data-start="' + g.start + '">' +
        '<div class="group__top"><span class="tag">' + esc(g.tag) + '</span>' +
        '<span class="group__start">' + ICON.clock + 'Старт ' + fmtDay(g.start) + '</span></div>' +
        '<h3>' + esc(g.name) + '</h3>' +
        '<p class="group__sched">' + daysText(g.days) + ', ' + g.time + ' · ' + g.dur + ' минут · тренер ' + esc(g.coach) + '</p>' +
        '<div class="seats"><span class="seats__dots" aria-hidden="true">' + dots + '</span>' +
        '<span class="seats__txt">Свободно <b>' + g.free + ' из ' + g.total + '</b></span></div>' +
        '<p class="group__price"><b>' + rub(PRICE_FIRST) + '</b><s>' + rub(PRICE_OLD) + '</s>первое занятие при брони</p>' +
        '<button type="button" class="btn btn--line" data-book="' + g.id + '">Забронировать место</button>' +
        '</article>';
    }).join('');
    $('#groups').addEventListener('click', function (e) {
      var b = e.target.closest('[data-book]');
      if (b) startBooking(b.dataset.book);
    });
  }

  // ---------- нижний лист ----------
  var sheet = $('#sheet');
  var lastFocus = null;
  function openSheet() {
    lastFocus = document.activeElement;
    if (!sheet.open) {
      if (sheet.showModal) sheet.showModal(); else sheet.setAttribute('open', '');
    }
  }
  function closeSheet() {
    if (sheet.close) sheet.close(); else sheet.removeAttribute('open');
  }
  sheet.addEventListener('close', function () { if (lastFocus) lastFocus.focus(); });
  $('#sheetClose').addEventListener('click', closeSheet);
  sheet.addEventListener('click', function (e) { if (e.target === sheet) closeSheet(); });
  function setSheet(step, title, progress, body, foot) {
    $('#sheetStep').textContent = step;
    $('#sheetTitle').textContent = title;
    var bar = $('#sheetBar');
    bar.hidden = progress == null;
    if (progress != null) bar.firstElementChild.style.width = progress + '%';
    $('#sheetBody').innerHTML = body;
    $('#sheetFoot').innerHTML = foot;
    $('#sheetBody').scrollTop = 0;
  }

  // ---------- бронь: группа → дата → контакты → готово ----------
  var booking = { group: null, day: null, name: '', phone: '' };

  function startBooking(id) {
    booking.group = id; booking.day = null;
    openSheet();
    bookStep1();
  }
  function groupById(id) { return GROUPS.filter(function (g) { return g.id === id; })[0]; }

  function bookStep1() {
    var body = '<div class="opts" role="radiogroup" aria-label="Группа">' + GROUPS.map(function (g) {
      var low = g.free <= 3 ? ' class="low"' : '';
      return '<label class="opt"><input type="radio" name="bg" value="' + g.id + '"' + (g.id === booking.group ? ' checked' : '') + '>' +
        '<span>' + esc(g.name) + '<br><small>' + daysText(g.days) + ', ' + g.time + ', старт ' + g.start + ' янв</small></span>' +
        '<small' + low + '>' + g.free + ' ' + seatsWord(g.free) + '</small></label>';
    }).join('') + '</div>';
    setSheet('Шаг 1 из 3', 'Выберите группу', 33, body,
      '<button type="button" class="btn" data-act="next1">Дальше</button>');
  }

  function bookStep2() {
    var g = groupById(booking.group);
    var days = lessons(g, 3);
    if (days.indexOf(booking.day) === -1) booking.day = days[0];
    var body = '<div class="chips" role="radiogroup" aria-label="Первое занятие">' + days.map(function (d) {
      return '<label class="chip"><input type="radio" name="bd" value="' + d + '"' + (d === booking.day ? ' checked' : '') + '>' +
        '<span>' + fmtDay(d) + '</span><small>' + g.time + '</small></label>';
    }).join('') + '</div>' +
      '<p class="consent">Первое занятие ' + rub(PRICE_FIRST) + ' вместо ' + rub(PRICE_OLD) + ', оплата в студии.</p>';
    setSheet('Шаг 2 из 3', 'Когда придёте первый раз', 66, body,
      '<button type="button" class="btn btn--ghost" data-act="back1">' + ICON.left + 'Назад</button>' +
      '<button type="button" class="btn" data-act="next2">Дальше</button>');
  }

  function bookStep3() {
    var g = groupById(booking.group);
    var body =
      '<div class="summary"><span><b>' + esc(g.name) + '</b></span><span>' + fmtDay(booking.day) + ', ' + g.time + '</span></div>' +
      '<div class="field"><label for="bName">Имя</label><input id="bName" type="text" autocomplete="given-name" maxlength="30" value="' + esc(booking.name) + '"><p class="err" id="bNameErr" hidden>Напишите, как к вам обращаться</p></div>' +
      '<div class="field"><label for="bPhone">Телефон</label><input id="bPhone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+7 (900) 000-00-00" value="' + esc(booking.phone) + '"><p class="err" id="bPhoneErr" hidden>Нужно 10 цифр после +7</p></div>' +
      '<p class="consent">Нажимая «Забронировать», вы соглашаетесь, что студия свяжется с вами по этому номеру.</p>';
    setSheet('Шаг 3 из 3', 'Куда написать', 100, body,
      '<button type="button" class="btn btn--ghost" data-act="back2">' + ICON.left + 'Назад</button>' +
      '<button type="button" class="btn" data-act="book">Забронировать</button>');
    var ph = $('#bPhone');
    ph.addEventListener('input', function () { ph.value = maskPhone(ph.value); });
    $('#bName').focus();
  }

  function maskPhone(v) {
    var d = v.replace(/\D/g, '');
    if (d.charAt(0) === '7' || d.charAt(0) === '8') d = d.slice(1);
    d = d.slice(0, 10);
    var out = '+7';
    if (d.length) out += ' (' + d.slice(0, 3);
    if (d.length >= 3) out += ')';
    if (d.length > 3) out += ' ' + d.slice(3, 6);
    if (d.length > 6) out += '-' + d.slice(6, 8);
    if (d.length > 8) out += '-' + d.slice(8, 10);
    return out;
  }
  function phoneDigits(v) { var d = v.replace(/\D/g, ''); if (d.charAt(0) === '7' || d.charAt(0) === '8') d = d.slice(1); return d; }

  function setErr(inputId, errId, on) {
    var f = $('#' + inputId).closest('.field');
    f.classList.toggle('has-err', on);
    $('#' + errId).hidden = !on;
  }

  function bookDone() {
    var g = groupById(booking.group);
    var body =
      '<div class="done"><span class="done__ic">' + ICON.check + '</span><div><h3>Место за вами</h3>' +
      '<p>' + esc(g.name) + ', ' + fmtDay(booking.day) + ', ' + g.time + '. Студия напишет, чтобы подтвердить.</p></div></div>' +
      '<div class="tg"><span class="tg__label">Так бронь придёт студии в Telegram:</span>' +
      '<div class="tg__msg"><b>Новая бронь</b>' +
      '<span>' + esc(g.name) + '</span>' +
      '<span>Первое занятие: ' + fmtDay(booking.day) + ', ' + g.time + '</span>' +
      '<span>' + esc(booking.name) + ', ' + esc(booking.phone) + '</span>' +
      '<span class="muted">Цена брони ' + rub(PRICE_FIRST) + ' · в группе осталось ' + Math.max(g.free - 1, 0) + ' ' + seatsWord(Math.max(g.free - 1, 0)) + '</span>' +
      '<span class="tg__time">' + nowTime() + '</span></div></div>' +
      '<p class="demo-note">Это пример: бронь никуда не ушла, телефон не сохранён.</p>';
    setSheet('Готово', 'Бронь принята', null, body,
      '<button type="button" class="btn" data-act="close">Готово</button>');
  }

  // ---------- подарок ----------
  var gift = { tier: 1, dir: 0, to: '', from: '', msg: '', theme: 'tangerine' };
  var CODE = '8С-' + String(Math.floor(1000 + Math.random() * 9000));
  var validTill = (function () {
    var t = new Date(); t.setMonth(t.getMonth() + 3);
    return 'до ' + t.getDate() + ' ' + MONTHS_GEN[t.getMonth()] + ' ' + t.getFullYear();
  })();
  var DIRS = ['Любое направление на выбор'].concat(GROUPS.map(function (g) { return g.name; }));

  function fromText(v) {
    v = v.trim();
    if (!v) return '';
    if (/^от\s/i.test(v)) return 'О' + v.slice(1);
    return 'От: ' + v;
  }
  function dirText() { return gift.dir === 0 ? DIRS[0] : 'Направление: ' + DIRS[gift.dir]; }

  function updateCert() {
    $('#cTier').textContent = TIERS[gift.tier].name;
    $('#cDir').textContent = dirText();
    $('#cTo').textContent = 'Для: ' + (gift.to.trim() || '…');
    $('#cMsg').textContent = gift.msg.trim() ? '«' + gift.msg.trim().replace(/^[«"]|[»"]$/g, '') + '»' : '';
    $('#cFrom').textContent = fromText(gift.from);
    $('#cCode').textContent = CODE;
    $('#cValid').textContent = 'Действует ' + validTill;
    $('#cert').dataset.theme = gift.theme;
    $('#payBtn').textContent = 'Оплатить ' + rub(TIERS[gift.tier].price);
    $('#gMsgCount').textContent = gift.msg.length + ' из 90';
  }

  function initGift() {
    var sel = $('#gDir');
    sel.innerHTML = DIRS.map(function (d, i) { return '<option value="' + i + '">' + esc(d) + '</option>'; }).join('');
    var form = $('#giftForm');
    form.addEventListener('input', function (e) {
      var t = e.target;
      if (t.name === 'tier') gift.tier = +t.value;
      if (t.name === 'dir') gift.dir = +t.value;
      if (t.name === 'to') { gift.to = t.value; if (t.value.trim()) setErr('gTo', 'gToErr', false); }
      if (t.name === 'from') gift.from = t.value;
      if (t.name === 'msg') gift.msg = t.value;
      updateCert();
    });
    form.addEventListener('change', function (e) {
      if (e.target.name === 'tier') { gift.tier = +e.target.value; updateCert(); }
      if (e.target.name === 'dir') { gift.dir = +e.target.value; updateCert(); }
    });
    document.querySelectorAll('.sw').forEach(function (b) {
      b.addEventListener('click', function () {
        gift.theme = b.dataset.theme;
        document.querySelectorAll('.sw').forEach(function (x) {
          var on = x === b;
          x.classList.toggle('is-on', on);
          x.setAttribute('aria-checked', on ? 'true' : 'false');
        });
        $('#swLabel').textContent = THEMES[gift.theme].label;
        updateCert();
      });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!gift.to.trim()) {
        setErr('gTo', 'gToErr', true);
        $('#gTo').focus();
        return;
      }
      openSheet();
      payStep();
    });
    updateCert();
  }

  function payStep() {
    var t = TIERS[gift.tier];
    var body =
      '<div class="summary"><span><b>' + esc(t.name) + '</b>, ' + esc(dirText().toLowerCase()) + '</span>' +
      '<span>Для: ' + esc(gift.to.trim()) + (gift.from.trim() ? ' · ' + esc(fromText(gift.from)) : '') + '</span>' +
      '<span>К оплате: <b>' + rub(t.price) + '</b></span></div>' +
      '<p>На настоящей странице здесь кнопка оплаты по QR банка студии: деньги сразу приходят на её счёт, сертификат открывается после оплаты.</p>' +
      '<p class="demo-note">В примере оплата выключена, можно сразу посмотреть, что получит покупатель.</p>';
    setSheet('Оплата', 'Подарочный абонемент', null, body,
      '<button type="button" class="btn" data-act="paid">Показать, что придёт после оплаты</button>');
  }

  function giftDone() {
    var t = TIERS[gift.tier];
    setSheet('Готово', 'Сертификат готов', null,
      '<p class="demo-note">Собираю картинку…</p>', '');
    drawCert().then(function (url) {
      var body =
        '<img class="cert-img" src="' + url + '" alt="Подарочный абонемент: ' + esc(t.name) + ', для ' + esc(gift.to.trim()) + '" width="1200" height="750">' +
        '<div class="tg"><span class="tg__label">Так покупка придёт студии в Telegram:</span>' +
        '<div class="tg__msg"><b>Куплен сертификат</b>' +
        '<span>' + esc(t.name) + ', ' + rub(t.price) + '</span>' +
        '<span>Для: ' + esc(gift.to.trim()) + (gift.from.trim() ? ', ' + esc(fromText(gift.from).replace(/^От: /, 'от ')) : '') + '</span>' +
        '<span>Код ' + CODE + ', действует ' + validTill + '</span>' +
        '<span class="tg__time">' + nowTime() + '</span></div></div>';
      var foot =
        '<a class="btn btn--ghost" href="' + url + '" download="podarok-' + CODE.replace(/\D/g, '') + '.png">' + ICON.down + 'Скачать</a>' +
        '<button type="button" class="btn" data-act="close">Готово</button>';
      setSheet('Готово', 'Сертификат готов', null, body, foot);
    });
  }

  // рисуем сертификат картинкой 1200×750 (то, что получит покупатель)
  function drawCert() {
    var W = 1200, H = 750, STUB = 336, R = 32;
    var th = THEMES[gift.theme], t = TIERS[gift.tier];
    var fontsReady = (document.fonts && document.fonts.load) ?
      Promise.all([document.fonts.load('600 64px Unbounded'), document.fonts.load('400 30px Manrope')]).catch(function () {}) :
      Promise.resolve();
    return fontsReady.then(function () {
      var c = document.createElement('canvas');
      c.width = W; c.height = H;
      var x = c.getContext('2d');
      // цвета берём из переменных CSS, чтобы картинка совпадала со страницей
      var css = getComputedStyle(document.documentElement);
      function v(n) { return css.getPropertyValue(n).trim(); }
      var PAPER = v('--paper'), INK = v('--paper-ink'), MUTED = v('--paper-muted');
      function rr(px, py, w, h, r) {
        x.beginPath();
        x.moveTo(px + r, py); x.arcTo(px + w, py, px + w, py + h, r); x.arcTo(px + w, py + h, px, py + h, r);
        x.arcTo(px, py + h, px, py, r); x.arcTo(px, py, px + w, py, r); x.closePath();
      }
      x.save();
      rr(0, 0, W, H, R); x.clip();
      x.fillStyle = PAPER; x.fillRect(0, 0, W, H);
      x.fillStyle = v(th.stub); x.fillRect(0, 0, STUB, H);
      x.strokeStyle = 'rgba(42,33,24,.35)'; x.lineWidth = 3; x.setLineDash([14, 12]);
      x.beginPath(); x.moveTo(STUB, 0); x.lineTo(STUB, H); x.stroke(); x.setLineDash([]);
      x.globalCompositeOperation = 'destination-out';
      x.beginPath(); x.arc(STUB, 0, 24, 0, Math.PI * 2); x.arc(STUB, H, 24, 0, Math.PI * 2); x.fill();
      x.globalCompositeOperation = 'source-over';

      // корешок
      x.fillStyle = v(th.ink); x.textBaseline = 'alphabetic';
      x.font = '600 200px Unbounded'; x.fillText('8', 40, 220);
      x.save(); x.translate(84, H - 48); x.rotate(-Math.PI / 2);
      x.font = '600 32px Unbounded'; x.fillText('Восемь счётов', 0, 0); x.restore();

      // основная часть
      var X = STUB + 56, MAXW = W - X - 56, y = 116;
      function wrap(text, font, color, lh, maxLines) {
        x.font = font; x.fillStyle = color;
        var words = text.split(/\s+/), line = '', lines = [];
        words.forEach(function (w) {
          var test = line ? line + ' ' + w : w;
          if (x.measureText(test).width > MAXW && line) { lines.push(line); line = w; } else line = test;
        });
        if (line) lines.push(line);
        lines.slice(0, maxLines).forEach(function (l) { x.fillText(l, X, y); y += lh; });
      }
      wrap('Подарочный абонемент', '400 30px Manrope', MUTED, 40, 1);
      y += 40;
      wrap(t.name, '600 64px Unbounded', INK, 72, 1);
      y -= 8;
      wrap(dirText(), '400 30px Manrope', MUTED, 40, 2);
      y += 32;
      wrap('Для: ' + gift.to.trim(), '600 40px Unbounded', INK, 52, 2);
      var m = gift.msg.trim().replace(/^[«"]|[»"]$/g, '');
      if (m) wrap('«' + m + '»', 'italic 400 32px Manrope', INK, 44, 3);
      var f = fromText(gift.from);
      if (f) wrap(f, '400 30px Manrope', MUTED, 40, 1);

      // низ: код и срок
      x.strokeStyle = 'rgba(42,33,24,.18)'; x.lineWidth = 2;
      x.beginPath(); x.moveTo(X, H - 112); x.lineTo(W - 56, H - 112); x.stroke();
      x.fillStyle = INK; x.font = '600 30px Unbounded'; x.textAlign = 'left';
      x.fillText(CODE, X, H - 56);
      x.fillStyle = MUTED; x.font = '400 28px Manrope'; x.textAlign = 'right';
      x.fillText('Действует ' + validTill, W - 56, H - 56);
      x.restore();
      return c.toDataURL('image/png');
    });
  }

  // ---------- кнопки внутри листа ----------
  $('#sheetFoot').addEventListener('click', onAct);
  $('#sheetBody').addEventListener('click', onAct);
  function onAct(e) {
    var b = e.target.closest('[data-act]');
    if (!b) return;
    var a = b.dataset.act;
    if (a === 'close') return closeSheet();
    if (a === 'next1') {
      var r = document.querySelector('input[name="bg"]:checked');
      if (r) booking.group = r.value;
      return bookStep2();
    }
    if (a === 'back1') { saveDay(); return bookStep1(); }
    if (a === 'next2') { saveDay(); return bookStep3(); }
    if (a === 'back2') { saveContacts(); return bookStep2(); }
    if (a === 'book') {
      saveContacts();
      var okName = booking.name.trim().length >= 2;
      var okPhone = phoneDigits(booking.phone).length === 10;
      setErr('bName', 'bNameErr', !okName);
      setErr('bPhone', 'bPhoneErr', !okPhone);
      if (!okName) return $('#bName').focus();
      if (!okPhone) return $('#bPhone').focus();
      return bookDone();
    }
    if (a === 'paid') return giftDone();
  }
  function saveDay() { var r = document.querySelector('input[name="bd"]:checked'); if (r) booking.day = +r.value; }
  function saveContacts() {
    var n = $('#bName'), p = $('#bPhone');
    if (n) booking.name = n.value;
    if (p) booking.phone = p.value;
  }

  // ---------- счёт «на восемь» в первом экране ----------
  function initCount() {
    var cells = document.querySelectorAll('#count span');
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { cells[0].classList.add('on'); return; }
    var i = -1, timer = null;
    function tick() { if (i >= 0) cells[i].classList.remove('on'); i = (i + 1) % 8; cells[i].classList.add('on'); }
    function run(on) { if (on && !timer) timer = setInterval(tick, 500); if (!on && timer) { clearInterval(timer); timer = null; } }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { run(es[0].isIntersecting); }).observe($('#count'));
    } else run(true);
  }

  renderCalendar();
  renderGroups();
  initGift();
  initCount();
})();
