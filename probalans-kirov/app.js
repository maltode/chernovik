// Про баланс (Киров): живая вещь «Чего хочется сегодня?» и запись сообщением в WhatsApp
(function () {
  'use strict';
  var tishe = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // --- «Чего хочется сегодня?»: балка качается сама, точка едет к настроению ---
  // Направления из карточки студии в Яндексе
  var nastr = [
    { imya: 'Хочется энергии', spis: 'ZUMBA, танцевальный фитнес, степ, силовая аэробика', napr: 0 },
    { imya: 'Хочется силы и формы', spis: 'interval, функциональный тренинг, TRX, боди-памп', napr: 1 },
    { imya: 'Ровно посередине', spis: 'пилатес на реформере, пилатес, калланетика, фитбол', napr: 2 },
    { imya: 'Хочется лёгкой спины', spis: 'здоровая спина, йогатерапия, стретчинг', napr: 3 },
    { imya: 'Хочется выдохнуть', spis: 'хатха и женская йога, нидра, аэройога', napr: 4 }
  ];
  var balka = document.getElementById('balka-l');
  var tochka = document.getElementById('balka-t');
  var imya = document.getElementById('ves-imya');
  var spis = document.getElementById('ves-spis');
  var knopki = [].slice.call(document.querySelectorAll('.ves-kn button'));
  var tek = 2, taimer = null;

  function pokazat(i) {
    tek = i;
    var p = nastr[i];
    // левый край тяжелее у «энергии», правый у «выдохнуть»
    balka.style.transform = 'rotate(' + ((i - 2) * 1.5) + 'deg)';
    tochka.style.left = (i * 25) + '%';
    imya.textContent = p.imya;
    spis.textContent = p.spis;
    knopki.forEach(function (k, n) { k.setAttribute('aria-pressed', n === i ? 'true' : 'false'); });
  }
  // порядок показа: середина, энергия, сила, спина, выдохнуть
  var poryadok = [2, 0, 1, 3, 4], shag = 0;
  function dalshe() { shag = (shag + 1) % poryadok.length; pokazat(poryadok[shag]); }
  pokazat(2);
  taimer = setInterval(dalshe, 2600);

  knopki.forEach(function (k) {
    k.addEventListener('click', function () {
      clearInterval(taimer); taimer = null;
      var i = +k.getAttribute('data-i');
      pokazat(i);
      vybrat('napr', nastr[i].napr);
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

  // кнопки в ценах отмечают вариант абонемента и ведут к записи
  var abonN = { razovoe: 0, mesyac: 1, kombo: 2 };
  [].slice.call(document.querySelectorAll('[data-vybor]')).forEach(function (b) {
    b.addEventListener('click', function () {
      vybrat('abon', abonN[b.getAttribute('data-vybor')]);
      document.getElementById('zapis').scrollIntoView({ behavior: tishe ? 'auto' : 'smooth' });
    });
  });

  var anketa = document.getElementById('anketa');
  var gotovo = document.getElementById('gotovo');
  var tekstEl = document.getElementById('tekst');
  var otpr = document.getElementById('otpr');
  var NOMER = '79091380888'; // номер студии с таблички на двери

  document.getElementById('sobrat').addEventListener('click', function () {
    var ok = true;
    ['napr', 'vremya'].forEach(function (g) {
      if (!vybor[g]) { document.getElementById('gr-' + g).classList.add('est-osh'); ok = false; }
    });
    if (!ok) { document.querySelector('.gr.est-osh').scrollIntoView({ behavior: tishe ? 'auto' : 'smooth', block: 'center' }); return; }
    var kom = document.getElementById('kom').value.trim();
    if (kom) kom = kom.charAt(0).toUpperCase() + kom.slice(1);
    var t = 'Здравствуйте! Хочу записаться в «Про баланс».\n' +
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
