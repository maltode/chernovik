// ФитТач (Астрахань): живая вещь «Сколько раз в неделю?» и запись сообщением в WhatsApp
(function () {
  'use strict';
  var tishe = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var r = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0'); };

  // --- полка с мячами: мячи скатываются на коврик по дням недели ---
  // Цены из карточки студии в 2ГИС: разово 400, 8 занятий 2500, безлимит 4400, 12 занятий без цены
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
      abEl.textContent = 'Абонемент на 12 занятий или безлимит 4 400 ₽';
      rEl.textContent = 'Цену абонемента на 12 занятий уточним. Разово вышло бы ' + r(razovo) + ' ₽.';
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
