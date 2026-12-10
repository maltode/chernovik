// Переключатель ролей: вкладки слева, пример справа (или ниже на телефоне).
// Связь с фигурой через события: 'rol:vybor' уходит в scena.js, 'scena:vybor' приходит из неё (нажали на часть фигуры).
(function () {
  'use strict';
  var spisok = document.querySelector('.roli');
  if (!spisok) return;
  var vkladki = Array.prototype.slice.call(spisok.querySelectorAll('[role=tab]'));
  var blok = document.querySelector('[data-roli]');
  var tikho = window.matchMedia('(prefers-reduced-motion: reduce)');
  var AVTO_MS = 8000;           // пока человек ничего не трогал, роли листаются сами раз в 8 секунд
  var tekushaya = 0;
  var avtoTajmer = null;
  var avtoStop = false;         // после первого действия человека больше не листаем
  var vidno = false;

  function vybrat(i, otkuda) {
    i = (i + vkladki.length) % vkladki.length;
    tekushaya = i;
    vkladki.forEach(function (b, k) {
      var da = k === i;
      b.setAttribute('aria-selected', da ? 'true' : 'false');
      b.tabIndex = da ? 0 : -1;
      var panel = document.getElementById(b.getAttribute('aria-controls'));
      if (panel) panel.hidden = !da;
    });
    document.dispatchEvent(new CustomEvent('rol:vybor', { detail: { i: i, otkuda: otkuda || 'knopka' } }));
    if (otkuda === 'avto') perezapustitPolosu();
  }

  // Полоска времени на выбранной вкладке: перезапуск CSS-анимации
  function perezapustitPolosu() {
    spisok.classList.remove('avto');
    void spisok.offsetWidth;
    if (!avtoStop) spisok.classList.add('avto');
  }

  function avtoPusk() {
    if (avtoStop || tikho.matches || !vidno || avtoTajmer) return;
    spisok.style.setProperty('--avto-ms', AVTO_MS + 'ms');
    perezapustitPolosu();
    avtoTajmer = setInterval(function () {
      if (document.hidden) return;
      vybrat(tekushaya + 1, 'avto');
    }, AVTO_MS);
  }
  function avtoPauza() {
    clearInterval(avtoTajmer);
    avtoTajmer = null;
    spisok.classList.remove('avto');
  }
  function avtoKonec() {
    avtoStop = true;
    avtoPauza();
  }

  vkladki.forEach(function (b, k) {
    b.addEventListener('click', function () { avtoKonec(); vybrat(k, 'knopka'); });
    b.addEventListener('keydown', function (e) {
      var sdvig = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (e.key === 'Home') sdvig = -k;
      if (e.key === 'End') sdvig = vkladki.length - 1 - k;
      if (sdvig === undefined) return;
      e.preventDefault();
      avtoKonec();
      vybrat(k + sdvig, 'knopka');
      vkladki[tekushaya].focus();
    });
  });

  // Нажали на часть фигуры
  document.addEventListener('scena:vybor', function (e) {
    avtoKonec();
    vybrat(e.detail.i, 'figura');
    // пример не виден целиком: докручиваем. На телефоне сверху держится фигура, поэтому считаем от её низа:
    // сначала пробуем показать список ролей и пример целиком, не влезает, тогда низ примера к низу экрана
    var primer = document.getElementById('primer-' + (e.detail.i + 1));
    var ryad = document.querySelector('.roli-ryad');
    if (!primer || !ryad) return;
    var r = primer.getBoundingClientRect();
    var telefon = window.innerWidth < 1024;
    var scena = document.querySelector('.scena');
    var verh = telefon ? Math.max(0, scena.getBoundingClientRect().bottom) : 0;
    if (r.bottom <= window.innerHeight && r.top >= verh) return;
    var zazor = 16, y = window.scrollY, kuda;
    if (telefon) {
      var H = scena.offsetHeight;   // после прокрутки фигура прилипнет к верху и займёт столько
      var vRyad = y + ryad.getBoundingClientRect().top - H - zazor;   // список ролей сразу под фигурой
      var vNiz = y + r.bottom - window.innerHeight + zazor;           // низ примера у низа экрана
      var vVerh = y + r.top - H - zazor;                              // верх примера сразу под фигурой
      kuda = vRyad >= vNiz ? vRyad : Math.min(vNiz, vVerh);
    } else {
      kuda = y + blok.getBoundingClientRect().top - zazor * 2;
    }
    window.scrollTo({ top: kuda, behavior: tikho.matches ? 'auto' : 'smooth' });
  });
  // Покрутили фигуру пальцем или мышью: тоже считаем, что человек сам смотрит
  document.addEventListener('scena:trogali', avtoKonec);

  // Пока курсор над ролями, не листаем
  if (blok) {
    blok.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') avtoPauza(); });
    blok.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') avtoPusk(); });
    blok.addEventListener('focusin', avtoPauza);
  }

  // Листаем, только когда блок ролей на экране
  if ('IntersectionObserver' in window && blok) {
    new IntersectionObserver(function (z) {
      vidno = z[0].isIntersecting;
      if (vidno) avtoPusk(); else avtoPauza();
    }, { threshold: 0.45 }).observe(blok);
  }

  // ?rol=N сразу открывает нужную роль (для скриншотов)
  var m = /[?&]rol=(\d+)/.exec(location.search);
  if (m) { avtoStop = true; vybrat(parseInt(m[1], 10) - 1, 'adres'); }
})();
