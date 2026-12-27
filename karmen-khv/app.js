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

  var V = [].slice.call(document.querySelectorAll('video'));
  function igrat(v) { v.muted = v.id !== 'urok' || !zvukOn; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  var zvukOn = false, u = document.getElementById('urok'), kz = document.getElementById('zvuk');
  if (!tiho) { if ('IntersectionObserver' in window) { var ov = new IntersectionObserver(function (z) { z.forEach(function (e) { if (e.isIntersecting) igrat(e.target); else e.target.pause(); }); }, { threshold: .05 }); V.forEach(function (v) { ov.observe(v); }); } else V.forEach(igrat); }
  else V.forEach(function (v) { v.controls = true; });
  kz.addEventListener('click', function () { zvukOn = !zvukOn; kz.setAttribute('aria-pressed', zvukOn); kz.textContent = zvukOn ? 'Выключить звук' : 'Включить звук'; if (zvukOn) u.currentTime = 0; igrat(u); });

  // Горошины: моменты и сила ударов сняты с записи урока, волна идёт от туфель
  var UD = [[.2, .84], [.68, .63], [1.63, .73], [2.1, .89], [2.59, .86], [3.55, .82], [4.02, .84], [4.47, .75], [5.39, .44], [6.12, .72], [6.6, .72], [6.99, .74], [7.28, .65]];
  var g = document.getElementById('gor'), G = g.getContext('2d'), gw, gh, vid = false, ox, oy, pr = [];
  function rg() { var d = Math.min(2, devicePixelRatio || 1); gw = g.clientWidth; gh = g.clientHeight; g.width = gw * d; g.height = gh * d; G.setTransform(d, 0, 0, d, 0, 0); var a = g.getBoundingClientRect(), b = u.getBoundingClientRect(); ox = b.left - a.left + b.width / 2; oy = b.top - a.top + b.height * .85; pr = [].map.call(document.querySelectorAll('.rt h2,.rt p,.rt button'), function (e) { var q = document.createRange(); q.selectNodeContents(e); if (e.tagName === 'BUTTON') q.selectNode(e); q = q.getBoundingClientRect(); return [q.left - a.left - 20, q.top - a.top - 14, q.right - a.left + 20, q.bottom - a.top + 14]; }); rgor(); }
  function rgor() {
    var s = gw < 900 ? 58 : 92, t = u.currentTime, r0 = s * .2, y, x, k = 0; G.clearRect(0, 0, gw, gh); G.fillStyle = '#17181C'; G.beginPath();
    for (y = s * .4; y < gh + s; y += s * .62, k++) for (x = k % 2 ? 0 : s / 2; x < gw + s; x += s) {
      if (pr.some(function (q) { return x > q[0] - r0 && x < q[2] + r0 && y > q[1] - r0 && y < q[3] + r0; })) continue;
      var l = Math.sqrt((x - ox) * (x - ox) + (y - oy) * (y - oy)), e = 0;
      for (var i = 0; i < UD.length; i++) { var z = t - UD[i][0] - l / 4200; if (z > 0 && z < .6) e = Math.max(e, UD[i][1] * Math.exp(-z * 8)); }
      var r = r0 * (1 + e * 1.05); G.moveTo(x + r, y - e * 5); G.arc(x, y - e * 5, r, 0, 7);
    }
    G.fill();
  }
  function kg() { if (vid) rgor(); requestAnimationFrame(kg); }
  rg(); addEventListener('resize', rg); addEventListener('load', rg);
  if (!tiho) { if ('IntersectionObserver' in window) new IntersectionObserver(function (z) { vid = z[0].isIntersecting; if (vid) rg(); }).observe(g); else vid = true; requestAnimationFrame(kg); }

  // «Станцевали раз, два, три»: строки зажигаются по очереди
  var r = document.getElementById('raz'), P = r.children, n = 0;
  if (!tiho) { r.classList.add('zh'); P[0].classList.add('on'); setInterval(function () { n = (n + 1) % 4; for (var i = 0; i < 3; i++) P[i].classList.toggle('on', n === 3 || i === n); }, 1700); }

  var so = document.getElementById('soob'), a = document.getElementById('otpr'), f = document.querySelector('fieldset');
  function vyb(b) { f.querySelectorAll('button').forEach(function (y) { y.setAttribute('aria-pressed', y === b); }); var k = b.dataset.t, x = 'Здравствуйте, Марина! Хочу на бесплатный пробный урок фламенко.' + (k ? ' Мечтаю танцевать ' + k + '.' : '') + ' Когда можно прийти?'; so.textContent = x; a.href = 'https://t.me/Marisha_khv?text=' + encodeURIComponent(x); }
  document.addEventListener('click', function (e) { var b = e.target.closest('[data-v]'); if (b) vyb(f.querySelector('[data-v="' + b.dataset.v + '"]')); });
  vyb(f.querySelector('button'));
})();
