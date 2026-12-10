// Появление заголовков по словам и блоков снизу вверх, когда они доходят до экрана.
// Заголовок первого экрана не прячем: на телефоне сборка шейдера фигуры может занять секунду, и он бы висел пустым.
// Только прозрачность и сдвиг. Класс anim на <html> ставит строка в <head>, если человек не просил «уменьшить движение».
// Без этого скрипта всё просто видно сразу: прятать начинаем только здесь.
(function () {
  'use strict';
  var html = document.documentElement;
  if (!html.classList.contains('anim')) return;

  // Делим текст заголовка на слова, не трогая вложенные теги (курсив, мазок).
  // Делим только по обычным пробелам: слова, склеенные неразрывным пробелом, остаются вместе.
  function razbit(el, schet) {
    Array.prototype.slice.call(el.childNodes).forEach(function (u) {
      if (u.nodeType === 1) { razbit(u, schet); return; }
      if (u.nodeType !== 3 || !u.data.trim()) return;
      var kuski = u.data.split(/([ \t\r\n]+)/), frag = document.createDocumentFragment();
      kuski.forEach(function (k) {
        if (!k) return;
        if (/^[ \t\r\n]+$/.test(k)) { frag.appendChild(document.createTextNode(k)); return; }
        var s = document.createElement('span');
        s.className = 'slovo';
        s.style.setProperty('--i', schet.n++);
        s.textContent = k;
        frag.appendChild(s);
      });
      u.parentNode.replaceChild(frag, u);
    });
  }

  var zagolovki = document.querySelectorAll('[data-slova]');
  var bloki = document.querySelectorAll('[data-pokaz]');
  var vysota = window.innerHeight || 800;

  var nablyudatel = new IntersectionObserver(function (zapisi) {
    zapisi.forEach(function (z) {
      if (!z.isIntersecting) return;
      z.target.classList.add('vidno');
      z.target.classList.remove('pokaz-skryt');
      nablyudatel.unobserve(z.target);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });

  Array.prototype.forEach.call(zagolovki, function (el) {
    razbit(el, { n: 0 });
    nablyudatel.observe(el);
  });
  // блоки, которые уже на первом экране, не прячем: им незачем появляться
  Array.prototype.forEach.call(bloki, function (el) {
    if (el.getBoundingClientRect().top < vysota * 0.9) return;
    el.classList.add('pokaz-skryt');
    nablyudatel.observe(el);
  });
})();
