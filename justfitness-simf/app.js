// Just fitness (Симферополь): живая вещь «эспандер» и запись сообщением в Telegram
(function () {
  'use strict';
  var tishe = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // --- эспандер: лента растягивается под выбранную нагрузку ---
  // ruka: на сколько ручки расходятся от центра, provis: насколько провисает лента, tol: толщина
  var UR = [
    { z: 'Мягко', n: 'Йога и стретчинг', t: 'Спина, гибкость и спокойное дыхание.', ruka: 70, provis: 46, tol: 22, sh: 2, napr: 0 },
    { z: 'Средне', n: 'Пилатес и танцевальные программы', t: 'Осанка, мышцы кора и кардио под музыку.', ruka: 118, provis: 20, tol: 15, sh: 4, napr: 1 },
    { z: 'В полную силу', n: 'Персонально с тренером', t: 'Коррекция фигуры: тренер подбирает нагрузку под цель и здоровье.', ruka: 162, provis: 4, tol: 9, sh: 6, napr: 3 }
  ];
  var lenta = document.getElementById('lenta');
  var rL = document.getElementById('ruka-l'), rP = document.getElementById('ruka-p');
  var knopki = [].slice.call(document.querySelectorAll('.urovni button'));
  var deleniya = [].slice.call(document.querySelectorAll('.shkala i'));
  var zEl = document.getElementById('esp-z'), nEl = document.getElementById('esp-n'), tEl = document.getElementById('esp-t');
  var sejchas = { ruka: UR[0].ruka, provis: UR[0].provis, tol: UR[0].tol }, kadr = null, metka = 0;

  function narisovat(s) {
    var l = 200 - s.ruka, p = 200 + s.ruka;
    lenta.setAttribute('d', 'M' + l + ' 100 Q200 ' + (100 + s.provis) + ' ' + p + ' 100');
    lenta.setAttribute('stroke-width', s.tol);
    rL.setAttribute('transform', 'translate(' + l + ' 0)');
    rP.setAttribute('transform', 'translate(' + p + ' 0)');
  }
  function k(a, b, t) { return a + (b - a) * t; }
  function pokazat(i) {
    var u = UR[i];
    knopki.forEach(function (b, j) { b.setAttribute('aria-pressed', j === i ? 'true' : 'false'); });
    deleniya.forEach(function (d, j) { d.classList.toggle('on', j < u.sh); });
    zEl.textContent = u.z; nEl.textContent = u.n; tEl.textContent = u.t;
    if (kadr) cancelAnimationFrame(kadr);
    if (tishe) { sejchas = { ruka: u.ruka, provis: u.provis, tol: u.tol }; narisovat(sejchas); return; }
    var ot = { ruka: sejchas.ruka, provis: sejchas.provis, tol: sejchas.tol }, start = null;
    function shag(ts) {
      if (!start) start = ts;
      var t = Math.min(1, (ts - start) / 650);
      var e = 1 - Math.pow(1 - t, 3); // плавно в конце
      // лёгкий отскок ленты при натяжении
      var otskok = t < 1 ? Math.sin(t * Math.PI * 2) * (1 - t) * 6 : 0;
      sejchas = { ruka: k(ot.ruka, u.ruka, e), provis: k(ot.provis, u.provis, e) + otskok, tol: k(ot.tol, u.tol, e) };
      narisovat(sejchas);
      if (t < 1) kadr = requestAnimationFrame(shag);
    }
    kadr = requestAnimationFrame(shag);
    // если вкладка в фоне и кадры не идут, ставим ленту в конечное положение
    var moj = ++metka;
    setTimeout(function () { if (moj === metka) { cancelAnimationFrame(kadr); sejchas = { ruka: u.ruka, provis: u.provis, tol: u.tol }; narisovat(sejchas); } }, 700);
  }

  // сама перебирает нагрузку, пока человек не нажмёт свой вариант
  var nomer = 0, taimer = null;
  narisovat(sejchas); pokazat(0);
  if (!tishe) taimer = setInterval(function () { nomer = (nomer + 1) % UR.length; pokazat(nomer); }, 2800);

  knopki.forEach(function (b, i) {
    b.addEventListener('click', function () {
      if (taimer) { clearInterval(taimer); taimer = null; }
      pokazat(i);
      vybrat('napr', UR[i].napr);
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

  // кнопки «Выбрать» в ценах: 0 разово, 1 абонемент, 2 персонально, 3 массаж
  [].slice.call(document.querySelectorAll('[data-vybor]')).forEach(function (b) {
    b.addEventListener('click', function () {
      var n = +b.getAttribute('data-vybor');
      vybrat('abon', n);
      if (n === 2) vybrat('napr', 3);
      if (n === 3) vybrat('napr', 4);
      document.getElementById('zapis').scrollIntoView({ behavior: tishe ? 'auto' : 'smooth' });
    });
  });

  var anketa = document.getElementById('anketa');
  var gotovo = document.getElementById('gotovo');
  var tekstEl = document.getElementById('tekst');
  var otpr = document.getElementById('otpr');
  var TG = 'HELENIK_17'; // Telegram, с которого студия ответила нам

  document.getElementById('sobrat').addEventListener('click', function () {
    var ok = true;
    ['napr', 'vremya'].forEach(function (g) {
      if (!vybor[g]) { document.getElementById('gr-' + g).classList.add('est-osh'); ok = false; }
    });
    if (!ok) { document.querySelector('.gr.est-osh').scrollIntoView({ behavior: tishe ? 'auto' : 'smooth', block: 'center' }); return; }
    var kom = document.getElementById('kom').value.trim();
    if (kom) kom = kom.charAt(0).toUpperCase() + kom.slice(1);
    var t = 'Здравствуйте! Хочу записаться в Just fitness.\n' +
      'Направление: ' + vybor.napr + '.\n' +
      (vybor.abon && vybor.abon !== vybor.napr ? 'Как заниматься: ' + vybor.abon + '.\n' : '') +
      'Удобно: ' + vybor.vremya + '.' +
      (kom ? '\n' + kom : '');
    tekstEl.textContent = t;
    otpr.href = 'https://t.me/' + TG + '?text=' + encodeURIComponent(t);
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
    // показ без анимации появления (для проверки и скриншотов)
    rv.forEach(function (e) { e.style.transition = 'none'; e.classList.add('vid'); });
  } else {
    var io = new IntersectionObserver(function (z) {
      z.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('vid'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    rv.forEach(function (e) { io.observe(e); });
  }
})();
