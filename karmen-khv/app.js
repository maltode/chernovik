// Бахрома шали: висит с края раздела, качается сама и от прокрутки
(function () {
  'use strict';
  var tiho = matchMedia('(prefers-reduced-motion:reduce)').matches, B = [], y0 = scrollY, sk = 0, was = 0;
  document.querySelectorAll('.bah').forEach(function (c) { B.push({ c: c, x: c.getContext('2d'), v: false, a: 0, s: 0 }); });
  function razmer() { var d = Math.min(2, devicePixelRatio || 1); B.forEach(function (b) { b.w = b.c.clientWidth; b.h = b.c.clientHeight; b.c.width = b.w * d; b.c.height = b.h * d; b.x.setTransform(d, 0, 0, d, 0, 0); ris(b, 0); }); }
  function ris(b, t) {
    var x = b.x, w = b.w, h = b.h, shag = w < 700 ? 3.6 : 5; x.clearRect(0, 0, w, h); x.fillStyle = x.strokeStyle = b.c.dataset.c; x.fillRect(0, 0, w, 4); x.lineCap = 'round'; x.lineWidth = w < 700 ? 1.1 : 1.5;
    // сетка узлов под краем, как у настоящего мантона, и длинные нити
    var u = h * .2; x.beginPath();
    for (var i = -shag * 4; i < w + shag * 4; i += shag * 4) { x.moveTo(i, 2); x.lineTo(i + shag * 2, u); x.lineTo(i + shag * 4, 2); }
    x.stroke(); x.beginPath();
    for (var k = 0, p = 0; p < w + shag; p += shag, k++) {
      var g = Math.round(p / (shag * 4)) * shag * 4, uz = g + shag * 2, L = h * (.82 + .1 * Math.sin(k * 1.7) + .05 * Math.sin(k * 5.3)), m = (Math.sin(t * 1.25 + p * .011) * 9 + Math.sin(t * 2.1 + p * .023) * 4) * h / 130 + b.a;
      x.moveTo(uz + (p - uz) * .3, u * .92); x.quadraticCurveTo(p, h * .5, p + m, L);
    }
    x.stroke();
  }
  function kadr(t) {
    var dt = Math.min(.05, (t - was) / 1000 || 0), y = scrollY; was = t; sk = sk * .8 + (y - y0) * .2; y0 = y;
    B.forEach(function (b) { b.s += ((Math.max(-60, Math.min(60, sk * 2.2)) - b.a) * 30 - b.s * 4) * dt; b.a += b.s * dt; if (b.v) ris(b, t / 1000); });
    requestAnimationFrame(kadr);
  }
  razmer(); addEventListener('resize', razmer);
  if (!tiho) { if ('IntersectionObserver' in window) { var o = new IntersectionObserver(function (z) { z.forEach(function (e) { B.forEach(function (b) { if (b.c === e.target) b.v = e.isIntersecting; }); }); }); B.forEach(function (b) { o.observe(b.c); }); } else B.forEach(function (b) { b.v = true; }); requestAnimationFrame(kadr); }

  var v = document.getElementById('vid'); if (v && !tiho) { v.muted = true; v.autoplay = true; var p = v.play(); if (p && p.catch) p.catch(function () {}); }

  // «Станцевали раз, два, три»: строки зажигаются по очереди
  var r = document.getElementById('raz'), P = r.children, n = 0;
  if (!tiho) { r.classList.add('zh'); P[0].classList.add('on'); setInterval(function () { n = (n + 1) % 4; for (var i = 0; i < 3; i++) P[i].classList.toggle('on', n === 3 || i === n); }, 1700); }

  var so = document.getElementById('soob'), a = document.getElementById('otpr'), f = document.querySelector('fieldset');
  function vyb(b) { f.querySelectorAll('button').forEach(function (y) { y.setAttribute('aria-pressed', y === b); }); var k = b.dataset.t, x = 'Здравствуйте, Марина! Хочу на бесплатный пробный урок фламенко.' + (k ? ' Мечтаю танцевать ' + k + '.' : '') + ' Когда можно прийти?'; so.textContent = x; a.href = 'https://t.me/Marisha_khv?text=' + encodeURIComponent(x); }
  document.addEventListener('click', function (e) { var b = e.target.closest('[data-v]'); if (b) vyb(f.querySelector('[data-v="' + b.dataset.v + '"]')); });
  vyb(f.querySelector('button'));
})();
