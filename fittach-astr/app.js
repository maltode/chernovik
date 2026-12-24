// ФитТач (Астрахань): живая вещь «Сколько раз в неделю?» и запись сообщением в WhatsApp
(function () {
  'use strict';
  var tishe = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var r = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0'); };

  // --- полка с мячами: мячи скатываются на коврик по дням недели ---
  // Цены студии на декабрь (прислала 24.12): разово 400, 8 занятий 2500, 12 занятий 3300, безлимит 4400
  var DNI = { 1: [2], 2: [1, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 3, 4] };
  var SLOVO = { 1: '1 раз в неделю', 2: '2 раза в неделю', 3: '3 раза в неделю', 4: '4 раза в неделю', 5: '5 раз в неделю и чаще' };
  var ABON = { 1: 0, 2: 1, 3: 2, 4: 3, 5: 3 }; // какой вариант отметить в записи
  var myachi = [].slice.call(document.querySelectorAll('.m'));
  var knopki = [].slice.call(document.querySelectorAll('.razy button'));
  var zEl = document.getElementById('itog-z'), tEl = document.getElementById('itog-t');
  var abEl = document.getElementById('itog-ab'), rEl = document.getElementById('itog-r');

  function pokazat(k) {
    var zan = k * 4, razovo = zan * 400;
    myachi.forEach(function (m, i) { m.classList.toggle('vniz', DNI[k].indexOf(i) >= 0); });
    knopki.forEach(function (b) { b.setAttribute('aria-pressed', +b.getAttribute('data-k') === k ? 'true' : 'false'); });
    zEl.textContent = SLOVO[k];
    tEl.textContent = 'Около ' + zan + (k === 5 ? '+' : '') + ' занятий в месяц.';
    if (k === 1) {
      abEl.textContent = 'Выгоднее разово: 400 ₽ за занятие';
      rEl.textContent = 'Выйдет около ' + r(razovo) + ' ₽ в месяц, абонемент на 8 занятий стоит 2 500 ₽.';
    } else if (k === 2) {
      abEl.textContent = 'Абонемент на 8 занятий, 2 500 ₽';
      rEl.textContent = 'Около ' + Math.round(2500 / 8) + ' ₽ за занятие. Разово вышло бы ' + r(razovo) + ' ₽.';
    } else if (k === 3) {
      abEl.textContent = 'Абонемент на 12 занятий, 3 300 ₽';
      rEl.textContent = 'Около ' + Math.round(3300 / 12) + ' ₽ за занятие. Разово вышло бы ' + r(razovo) + ' ₽.';
    } else {
      abEl.textContent = 'Безлимитный абонемент, 4 400 ₽';
      rEl.textContent = 'Около ' + Math.round(4400 / zan) + ' ₽ за занятие' + (k === 5 ? ' и дешевле' : '') + '. Разово вышло бы ' + r(razovo) + (k === 5 ? '+' : '') + ' ₽.';
    }
  }

  // сама перебирает 2, 1, 3, 4, 5, пока человек не нажмёт своё число
  var poryadok = [2, 3, 4, 5, 1], shag = 0, taimer = null;
  pokazat(2);
  if (!tishe) taimer = setInterval(function () { shag = (shag + 1) % poryadok.length; pokazat(poryadok[shag]); }, 2800);

  knopki.forEach(function (b) {
    b.addEventListener('click', function () {
      if (taimer) { clearInterval(taimer); taimer = null; }
      var k = +b.getAttribute('data-k');
      pokazat(k);
      vybrat('abon', ABON[k]);
    });
  });

  // --- запись ---
  var vybor = { napr: null, abon: null, vremya: null };
  function vybrat(gr, n) {
    var blok = document.querySelector('.chipy[data-gr="' + gr + '"]');
    var kn = [].slice.call(blok.querySelectorAll('button'));
    kn.forEach(function (b, j) { b.setAttribute('aria-pressed', j === n ? 'true' : 'false'); });
    vybor[gr] = kn[n].getAttribute('data-v');
    var f = document.getElementById('gr-' + gr);
    if (f) f.classList.remove('est-osh');
  }
  [].slice.call(document.querySelectorAll('.chipy')).forEach(function (blok) {
    var gr = blok.getAttribute('data-gr');
    [].slice.call(blok.querySelectorAll('button')).forEach(function (b, j) {
      b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', function () { vybrat(gr, j); });
    });
  });

  // кнопки «Выбрать» в ценах отмечают абонемент и ведут к записи
  [].slice.call(document.querySelectorAll('[data-vybor]')).forEach(function (b) {
    b.addEventListener('click', function () {
      vybrat('abon', +b.getAttribute('data-vybor'));
      document.getElementById('zapis').scrollIntoView({ behavior: tishe ? 'auto' : 'smooth' });
    });
  });

  // --- расписание на декабрь (фото расписания от студии, 24.12) ---
  // n: какое направление отметить в записи (0 мягкие, 1 силовые, 2 танцы, 3 детская)
  var RASP = [
    [['10:00', 'Пилатес + МФР', 'Татьяна', 0], ['18:00', 'Калланетика', 'Кэт', 0], ['19:00', 'Табата', 'Кэт', 1], ['20:00', 'Хай-Хилс', 'Алина', 2]],
    [['12:00', 'Скульптор тела', 'Татьяна', 1], ['12:00', 'Зумба', 'Оксана', 2], ['17:30', 'Жиро-транжира', 'Татьяна', 1], ['18:30', 'Йога', 'Екатерина', 0], ['19:30', 'Бразильские ягодицы', 'Юля', 1]],
    [['10:00', 'Бразильские ягодицы', 'Татьяна', 1], ['11:00', 'Стрейчинг', 'Лейла', 0], ['17:00', 'Детская группа', 'Полина', 3], ['18:00', 'Пилатес + МФР', 'Татьяна', 0], ['19:00', 'Зумба', 'Оксана', 2], ['20:00', 'Хай-Хилс', 'Алина', 2]],
    [['11:00', 'Степ', 'Татьяна', 2], ['12:00', 'Круговая', 'Татьяна', 1], ['17:30', 'Жиро-транжира', 'Татьяна', 1], ['18:30', 'Силовая', 'Кэт', 1], ['19:30', 'Йога', 'Екатерина', 0]],
    [['11:00', 'Body Sculpt', 'Лейла', 1], ['12:00', 'Стрейчинг', 'Лейла', 0], ['18:00', 'Детская группа', 'Полина', 3], ['19:00', 'Pro тело', 'Юля', 1]],
    [['10:00', 'Здоровая спина', 'Виктория', 0], ['15:00', 'Круговая', 'Оксана', 1]],
    [['10:00', 'Йога', 'Екатерина', 0], ['14:00', 'Степ', 'Оксана', 2]]
  ];
  var DEN = ['в понедельник', 'во вторник', 'в среду', 'в четверг', 'в пятницу', 'в субботу', 'в воскресенье'];
  var dniKn = [].slice.call(document.querySelectorAll('#dni button'));
  var spisok = document.getElementById('rasp-sp');
  function den(d) {
    dniKn.forEach(function (b, i) { b.setAttribute('aria-pressed', i === d ? 'true' : 'false'); });
    spisok.innerHTML = '';
    RASP[d].forEach(function (z) {
      var li = document.createElement('li');
      li.innerHTML = '<span class="t">' + z[0] + '</span><div><b>' + z[1] + '</b><span>тренер ' + z[2] + '</span></div>';
      var kn = document.createElement('button');
      kn.type = 'button'; kn.className = 'btn vtor'; kn.textContent = 'Записаться';
      kn.addEventListener('click', function () {
        vybrat('napr', z[3]);
        var chas = parseInt(z[0], 10);
        vybrat('vremya', d > 4 ? 3 : chas < 13 ? 0 : chas < 17 ? 1 : 2);
        document.getElementById('kom').value = 'Хочу на тренировку «' + z[1] + '» ' + DEN[d] + ' в ' + z[0] + ', тренер ' + z[2] + '.';
        document.getElementById('zapis').scrollIntoView({ behavior: tishe ? 'auto' : 'smooth' });
      });
      li.appendChild(kn);
      spisok.appendChild(li);
    });
  }
  dniKn.forEach(function (b, i) { b.addEventListener('click', function () { den(i); }); });
  den((new Date().getDay() + 6) % 7); // сегодняшний день

  var anketa = document.getElementById('anketa');
  var gotovo = document.getElementById('gotovo');
  var tekstEl = document.getElementById('tekst');
  var otpr = document.getElementById('otpr');
  var NOMER = '79654537863'; // WhatsApp студии из карточки 2ГИС

  document.getElementById('sobrat').addEventListener('click', function () {
    var ok = true;
    ['napr', 'vremya'].forEach(function (g) {
      if (!vybor[g]) { document.getElementById('gr-' + g).classList.add('est-osh'); ok = false; }
    });
    if (!ok) { document.querySelector('.gr.est-osh').scrollIntoView({ behavior: tishe ? 'auto' : 'smooth', block: 'center' }); return; }
    var kom = document.getElementById('kom').value.trim();
    if (kom) kom = kom.charAt(0).toUpperCase() + kom.slice(1);
    var t = 'Здравствуйте! Хочу записаться в «ФитТач».\n' +
      'Направление: ' + vybor.napr + '.\n' +
      (vybor.abon ? 'Как заниматься: ' + vybor.abon + '.\n' : '') +
      'Удобно: ' + vybor.vremya + '.' +
      (kom ? '\n' + kom : '');
    tekstEl.textContent = t;
    otpr.href = 'https://wa.me/' + NOMER + '?text=' + encodeURIComponent(t);
    anketa.style.display = 'none';
    gotovo.classList.add('vid');
    gotovo.scrollIntoView({ behavior: tishe ? 'auto' : 'smooth', block: 'center' });
  });
  document.getElementById('izm').addEventListener('click', function () {
    gotovo.classList.remove('vid');
    anketa.style.display = '';
  });
  document.getElementById('kopir').addEventListener('click', function () {
    var b = this;
    function gotovoKop() { b.textContent = 'Скопировано'; setTimeout(function () { b.textContent = 'Скопировать текст'; }, 2000); }
    if (navigator.clipboard) navigator.clipboard.writeText(tekstEl.textContent).then(gotovoKop, gotovoKop);
  });

  // --- появление блоков при прокрутке ---
  var rv = [].slice.call(document.querySelectorAll('.rv'));
  if (tishe || !('IntersectionObserver' in window) || /[?&]vse=1/.test(location.search)) {
    rv.forEach(function (e) { e.classList.add('vid'); });
  } else {
    var io = new IntersectionObserver(function (z) {
      z.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('vid'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    rv.forEach(function (e) { io.observe(e); });
  }
})();
