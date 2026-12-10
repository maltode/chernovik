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

  // ---------- Живое печатание: роль набирает ответ на глазах, с курсором ----------
  // Текст ответа уже лежит на странице целиком (его видят поиск и экранные дикторы).
  // Каждый кусок текста делим на «напечатано» и «хвост»: хвост прозрачный, но занимает место, поэтому строки не прыгают.
  var primery = document.querySelector('.primery');
  var SKOROST = 70;             // знаков в секунду
  var pechat = { raf: 0, otvet: null };
  var kursor = document.createElement('span');
  kursor.className = 'kursor';
  kursor.setAttribute('aria-hidden', 'true');
  var primeryVidno = false;     // блок примеров сейчас на экране
  var napechatano = {};         // какие ответы уже печатались на глазах (второй раз показываем сразу)

  function kuskiOtveta(otvet) {
    if (otvet._kuski) return otvet._kuski;
    var podpis = otvet.firstElementChild;   // «Роль «Посты»» не печатаем
    var uzly = [], obhod = document.createTreeWalker(otvet, NodeFilter.SHOW_TEXT, null), u;
    while ((u = obhod.nextNode())) if (!(podpis && podpis.contains(u)) && u.data.length) uzly.push(u);
    otvet._kuski = uzly.map(function (uzel) {
      var hvost = document.createElement('span');
      hvost.className = 'ostatok';
      uzel.parentNode.insertBefore(hvost, uzel.nextSibling);
      return { uzel: uzel, hvost: hvost, polnyj: uzel.data };
    });
    otvet._vsego = otvet._kuski.reduce(function (s, k) { return s + k.polnyj.length; }, 0);
    return otvet._kuski;
  }

  // показать первые n знаков ответа, курсор поставить за последним напечатанным
  function rasstavit(otvet, n) {
    var ostalos = n, kudaKursor = null;
    kuskiOtveta(otvet).forEach(function (k) {
      var dlina = k.polnyj.length, vidno = Math.max(0, Math.min(dlina, ostalos));
      ostalos -= dlina;
      if (k.uzel.data.length !== vidno) {
        k.uzel.data = k.polnyj.slice(0, vidno);
        k.hvost.textContent = k.polnyj.slice(vidno);
      }
      if (!kudaKursor && (vidno < dlina || ostalos === 0)) kudaKursor = k;
    });
    if (kudaKursor) kudaKursor.hvost.parentNode.insertBefore(kursor, kudaKursor.hvost);
  }

  function pechatStop() {
    cancelAnimationFrame(pechat.raf);
    pechat.raf = 0;
    clearTimeout(pechat.ubrat);
    if (pechat.otvet) rasstavit(pechat.otvet, pechat.otvet._vsego);   // недопечатанное сразу целиком
    pechat.otvet = null;
    if (kursor.parentNode) kursor.parentNode.removeChild(kursor);
  }

  function napechatat(panel, srazu) {
    pechatStop();
    var otvet = panel && panel.querySelector('.otvet');
    if (!otvet) return;
    kuskiOtveta(otvet);
    if (srazu || tikho.matches || napechatano[panel.id]) { rasstavit(otvet, otvet._vsego); if (kursor.parentNode) kursor.parentNode.removeChild(kursor); return; }
    napechatano[panel.id] = true;
    pechat.otvet = otvet;
    rasstavit(otvet, 0);
    var start = performance.now() + 350;   // короткая пауза: «роль думает»
    (function tik(t) {
      var n = Math.max(0, Math.floor((t - start) / 1000 * SKOROST));
      if (n >= otvet._vsego) {
        rasstavit(otvet, otvet._vsego);
        pechat.otvet = null; pechat.raf = 0;
        pechat.ubrat = setTimeout(function () { if (kursor.parentNode) kursor.parentNode.removeChild(kursor); }, 1600);
        return;
      }
      rasstavit(otvet, n);
      pechat.raf = requestAnimationFrame(tik);
    })(performance.now());
  }

  function vybrat(i, otkuda) {
    i = (i + vkladki.length) % vkladki.length;
    tekushaya = i;
    var nuzhnaya = null;
    vkladki.forEach(function (b, k) {
      var da = k === i;
      b.setAttribute('aria-selected', da ? 'true' : 'false');
      b.tabIndex = da ? 0 : -1;
      var panel = document.getElementById(b.getAttribute('aria-controls'));
      if (panel) panel.hidden = !da;
      if (da) nuzhnaya = panel;
    });
    // печатаем на глазах, только если примеры видно; иначе ответ сразу целиком
    napechatat(nuzhnaya, !primeryVidno || otkuda === 'adres');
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

  // Первый раз примеры показались на экране: текущий ответ печатается на глазах
  if ('IntersectionObserver' in window && primery) {
    new IntersectionObserver(function (z) {
      var bylo = primeryVidno;
      // видно хотя бы на треть: на выходе наблюдатель тоже срабатывает, поэтому смотрим долю, а не только факт пересечения
      primeryVidno = z[0].isIntersecting && z[0].intersectionRatio >= 0.3;
      if (primeryVidno && !bylo) {
        var panel = document.getElementById(vkladki[tekushaya].getAttribute('aria-controls'));
        if (panel && !napechatano[panel.id]) napechatat(panel, false);
      }
    }, { threshold: [0, 0.35] }).observe(primery);
  }

  // ?rol=N сразу открывает нужную роль (для скриншотов)
  var m = /[?&]rol=(\d+)/.exec(location.search);
  if (m) { avtoStop = true; vybrat(parseInt(m[1], 10) - 1, 'adres'); }
})();
