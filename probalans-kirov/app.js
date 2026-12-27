// Про баланс (Киров): коврики «Сколько ковриков раскатать?» и запись сообщением в WhatsApp
(function () {
  'use strict';
  var tishe = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // --- «Сколько ковриков раскатать?»: сначала показывает сам, потом слушает палец ---
  var KTO = [
    { kn: 'Приду одна', t: '«Пришла на пробное занятие и сразу поняла, что останусь»', k: 'Алена, отзыв в Яндексе, 10 декабря 2026' },
    { kn: 'Придём вдвоём', t: '«Даже с мужем на парную тренировку на реформере сходила»', k: 'Екатерина, отзыв в Яндексе, 22 декабря 2026' },
    { kn: 'Придём втроём', t: '«группы небольшие, толкучки нет, поэтому внимания хватает всем»', k: 'Ксения, отзыв в 2ГИС, 3 ноября 2026' },
    { kn: 'Придём вчетвером', t: '«после тренировки можно посидеть попить чай»', k: 'Екатерина, отзыв в 2ГИС, 23 декабря 2026' }
  ];
  var kov = document.getElementById('kov'), kk = [].slice.call(kov.querySelectorAll('button'));
  var kovT = document.getElementById('kov-t'), kovK = document.getElementById('kov-k'), kovB = document.getElementById('kov-b');
  var skolko = 1, kom = document.getElementById('kom'), svoyo = '', pokaz = [];
  function raskatat(n) {
    skolko = n; var x = KTO[n - 1];
    kk.forEach(function (b, i) { b.setAttribute('aria-pressed', i < n ? 'true' : 'false'); });
    kovT.textContent = x.t; kovK.textContent = x.k; kovB.textContent = x.kn;
  }
  kk.forEach(function (b, i) {
    b.addEventListener('click', function () { pokaz.forEach(clearTimeout); raskatat(i + 1 === skolko && i ? i : i + 1); });
  });
  // комментарий в записи: подставляем, только если человек сам ничего не написал
  kovB.addEventListener('click', function () {
    pokaz.forEach(clearTimeout);
    if (!kom.value || kom.value === svoyo) { svoyo = KTO[skolko - 1].kn + '.'; kom.value = svoyo; }
  });
  if (!tishe && 'IntersectionObserver' in window) {
    var ik = new IntersectionObserver(function (z) {
      if (!z[0].isIntersecting) return; ik.disconnect();
      pokaz = [2, 3, 4, 1].map(function (n, i) { return setTimeout(function () { raskatat(n); }, 900 + i * 1500); });
    }, { threshold: .6 });
    ik.observe(kov);
  }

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
    var slova = kom.value.trim();
    if (slova) slova = slova.charAt(0).toUpperCase() + slova.slice(1);
    var t = 'Здравствуйте! Хочу записаться в «Про баланс».\n' +
      'Направление: ' + vybor.napr + '.\n' +
      (vybor.abon ? 'Как заниматься: ' + vybor.abon + '.\n' : '') +
      'Удобно: ' + vybor.vremya + '.' +
      (slova ? '\n' + slova : '');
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
