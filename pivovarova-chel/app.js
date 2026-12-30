// Доска с гвоздями показывает три слова из заголовка: шаги тренера, стойка на гвоздях, искры волшебницы.
// Играет сама один раз и остаётся на последнем. Нажатие на слово показывает его ещё раз, палец вдавливает гвозди
var STUPNYA = [[.52, 2.02, .27], [.42, 1.72, .22], [.36, 1.42, .2], [.38, 1.12, .24], [.58, .92, .27], [.36, .88, .24], [.8, .4, .135], [.545, .24, .08], [.345, .275, .07], [.165, .39, .064], [.015, .55, .058]];
(function () {
  'use strict';
  var c = document.getElementById('gvozdi'), x = c.getContext('2d'), tiho = matchMedia('(prefers-reduced-motion:reduce)').matches, W = 0, H = 0, G = [], ISKRY = [], NOGI = [], MIG = [], NIZ = 0, telefon = false, vidno = true, palec = null, byl = false, start = performance.now(), poslednij = 0;
  var slova = [].slice.call(document.querySelectorAll('#kto button')), vybor = -1, sost = -1, ves = [0, 0, 0];
  function stopa(u, v) { var m = 0; for (var i = 0; i < STUPNYA.length; i++) { var k = STUPNYA[i], d = Math.hypot(u - k[0], v - k[1]) / k[2], kr = i > 5 ? 1.04 : 1.12; if (d < kr) m = Math.max(m, Math.min(1, (kr - d) * (i > 5 ? 6 : 3))); } return m; }
  function razmer() {
    var r = c.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; c.width = W * dpr; c.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); telefon = W <= 820; G = []; NOGI = [];
    var niz = NIZ = telefon ? document.querySelector('.slova').getBoundingClientRect().bottom - r.top + 16 : 0, shag = telefon ? 9.5 : 13, sh, y0, cx;
    if (telefon) { sh = Math.min(150, (H - niz - 44) / 2.4); y0 = niz + Math.max(0, (H - niz - 44 - sh * 2.4) / 2) - sh * .12; cx = W / 2; } else { var kraya = Math.max(24, (W - 1200) / 2), kr = Math.min(W - 24, W / 2 + 640); sh = Math.min(270, H * .32, (kr - kraya - 570) / 2.36); y0 = (H - sh * 2.4) / 2 + 24; cx = Math.min(Math.max(W * .75, W / 2 + 350), kr - sh * 1.2); }
    var zazor = sh * .16, lev = telefon ? 0 : W / 2 - 40, sdvig = telefon ? .12 : .2;
    for (var y = (telefon ? niz : 0) + shag / 2, n = 0; y < H; y += shag, n++) for (var X = (n % 2 ? shag / 2 : 0) + (telefon ? 0 : lev); X < W; X += shag) {
      var v = (y - y0) / sh, ul = (X - (cx - zazor - sh)) / sh, up = 1 - (X - (cx + zazor)) / sh, kraj = telefon ? 1 : Math.min(1, Math.max(0, (X - lev) / 220));
      var g = { x: X, y: y, a: kraj, t: 0, l: stopa(ul, v), p: stopa(up, v), lv: stopa(ul, v + sdvig), ln: stopa(ul, v - sdvig), pv: stopa(up, v + sdvig), pn: stopa(up, v - sdvig) };
      G.push(g); if (g.l > .5 || g.p > .5) NOGI.push(g);
    }
    // Три звезды у самого слова «волшебница»
    var w = slova[2].getBoundingClientRect(), e = w.height / 52, X0 = w.right - r.left, Y0 = w.top - r.top; MIG = [[X0 + 20 * e, Y0 + 16 * e, 15 * e], [X0 + 42 * e, Y0 + 34 * e, 8 * e], [X0 + 46 * e, Y0 + 4 * e, 6 * e]];
  }
  function plavno(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }
  function zvezda(X, Y, R, a) { x.globalAlpha = a; x.beginPath(); x.moveTo(X, Y - R); x.quadraticCurveTo(X, Y, X + R * .72, Y); x.quadraticCurveTo(X, Y, X, Y + R); x.quadraticCurveTo(X, Y, X - R * .72, Y); x.quadraticCurveTo(X, Y, X, Y - R); x.fill(); x.globalAlpha = 1; }
  // Искра поднимается с гвоздя, качается и гаснет. shans: сколько новых за кадр
  function iskra(prog) { var g = NOGI[Math.floor(Math.random() * NOGI.length)]; if (!g) return; ISKRY.push({ x: g.x, y: g.y, v: (telefon ? 34 : 48) * (.6 + Math.random()), f: Math.random() * 6.3, r: Math.random() < .3 ? 11 + Math.random() * 11 : 4 + Math.random() * 5, zh: 5 + Math.random() * 4, t: prog || 0, s: Math.random() < .4 }); }
  function kadr(t) {
    if (vidno && t - poslednij > 30) {
      var dt = Math.min(.1, (t - poslednij) / 1000), s = (t - start) / 1000; poslednij = t;
      var teper = tiho ? 2 : vybor >= 0 ? vybor : s < .3 ? -1 : s < 3 ? 0 : s < 6 ? 1 : 2;
      if (teper !== sost) { sost = teper; slova.forEach(function (b, i) { b.className = i === sost ? 'gorit' : ''; }); }
      for (var k = 0; k < 3; k++) ves[k] = tiho ? +(k === 2) : ves[k] + ((k === sost ? 1 : 0) - ves[k]) * Math.min(1, dt * 5);
      // Шаги: левая вверх, правая вверх, левая вниз, правая вниз
      var b = (s - .3) / .42, f = Math.floor(b) % 4, q = 1 - Math.min(1, (b % 1) * .9), Lv = f === 0 || f === 1, Pv = f === 1 || f === 2, uL = f === 0 || f === 2 ? .55 + .45 * q : .55, uP = f === 1 || f === 3 ? .55 + .45 * q : .55;
      var kach = Math.sin(s * .9) * .22, stoit = .84 * ves[1], st2 = ves[2] * (.9 + .06 * Math.sin(s * 1.6)); x.clearRect(0, 0, W, H);
      for (var i = 0; i < G.length; i++) {
        var g = G[i], d = Math.max((Lv ? g.lv : g.ln) * uL * ves[0], (Pv ? g.pv : g.pn) * uP * ves[0], g.l * stoit * (1 + kach), g.p * stoit * (1 - kach), Math.max(g.l, g.p) * st2);
        if (palec) { var z = Math.hypot(g.x - palec[0], g.y - palec[1]); if (z < 74) g.t = Math.max(g.t, 1 - z / 74); } d = Math.min(1, Math.max(d, g.t)); g.t *= .955;
        x.beginPath(); x.arc(g.x, g.y + d * 2.5, (telefon ? 1 : 1.3) + d * (telefon ? 2.7 : 3.6), 0, 6.2832); x.fillStyle = d > .04 ? 'rgba(' + Math.round(222 + 25 * d) + ',' + Math.round(196 + 8 * d) + ',' + Math.round(180 + 36 * d) + ',' + (.3 + .7 * d) * g.a + ')' : 'rgba(222,196,180,' + .3 * g.a + ')'; x.fill();
      }
      if (sost === 2) { if (tiho) { if (!ISKRY.length) for (k = 0; k < 50; k++) iskra(Math.random() * 6); } else if (ISKRY.length < (telefon ? 56 : 90) && Math.random() < dt * 20) iskra(); }
      MIG.forEach(function (o, i) { x.fillStyle = i % 2 ? '#FFF1E2' : '#F7CCD8'; zvezda(o[0], o[1], o[2], ves[2] * (tiho ? 1 : .72 + .28 * Math.sin(s * 2 + i * 2.1))); });
      ISKRY = ISKRY.filter(function (o) { if (!tiho) o.t += dt; var p = o.t / o.zh; if (p >= 1) return false; var Y = o.y - o.v * o.t, X = o.x + Math.sin(o.f + o.t * 1.1) * 12, a = Math.min(1, p * 6) * (1 - plavno((p - .55) / .45)) * (.75 + .25 * Math.sin(o.f + o.t * 5)); x.fillStyle = o.s ? '#FFF1E2' : '#F7CCD8'; zvezda(X, Y, o.r, telefon && Y < NIZ ? a * .5 : a); return true; });
    }
    if (!tiho || palec) requestAnimationFrame(kadr);
  }
  slova.forEach(function (b, i) { b.addEventListener('click', function () { vybor = i; if (tiho) return; start = performance.now() - 300; }); });
  function gde(e) { var r = c.getBoundingClientRect(); palec = [e.clientX - r.left, e.clientY - r.top]; if (tiho) requestAnimationFrame(kadr); }
  var pole = c.parentNode; pole.addEventListener('pointermove', gde); pole.addEventListener('pointerdown', gde); ['pointerleave', 'pointerup', 'pointercancel'].forEach(function (s) { pole.addEventListener(s, function () { palec = null; }); });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (z) { var e = z[0].isIntersecting; if (e && !byl) { byl = true; start = performance.now(); } vidno = e; }, { threshold: .35 }).observe(c);
  razmer(); requestAnimationFrame(kadr); var shir = innerWidth; addEventListener('resize', function () { if (innerWidth !== shir || !telefon) { shir = innerWidth; ISKRY = []; razmer(); if (tiho) requestAnimationFrame(kadr); } }); if (document.fonts) document.fonts.ready.then(function () { razmer(); if (tiho) requestAnimationFrame(kadr); });
})();

// Круг: пары следов разного размера и ширины носками к середине. Нижнее место светлое, оно для той, кто читает
(function () {
  'use strict';
  var c = document.getElementById('sledy'), x = c.getContext('2d'), tiho = matchMedia('(prefers-reduced-motion:reduce)').matches, W, H, P = [], nachalo = 0, idyot = false;
  var ROST = [1, .86, 1.12, .94, 1.05, .82, 1.1, .9, 1.02, .88, 1.14, .96], SHIR = [1, 1.16, .92, 1.2, .86, 1, 1.12, .9, 1.22, .95, 1.05, .88];
  var TOCHKI = (function () { var T = [], n = 0; for (var v = .7; v < 2.32; v += .098, n++) for (var u = (n % 2 ? .057 : 0); u < 1; u += .114) for (var i = 0; i < 6; i++) { var k = STUPNYA[i]; if (Math.hypot(u - k[0], v - k[1]) < k[2] * 1.04) { T.push([u, v, .042]); break; } } for (var j = 6; j < STUPNYA.length; j++) T.push([STUPNYA[j][0], STUPNYA[j][1], STUPNYA[j][2] * .72]); return T; })();
  function razmer() {
    var r = c.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; c.width = W * dpr; c.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0);
    var tel = W <= 820, sh = tel ? Math.min(46, W * .098) : Math.min(62, H * .072), niz = tel ? 150 : 118, dl = sh * 1.2, rx = tel ? Math.min(W / 2 - dl - 10, 300) : Math.min(W / 2 - dl - 40, 600), cy = (H - niz + 16) / 2, ry = cy - 16 - dl, N = tel ? 10 : 12;
    // Равные промежутки по дуге, начиная снизу
    var D = [0], M = 720; for (var i = 1; i <= M; i++) { var a = i / M * 6.2832, b = (i - 1) / M * 6.2832; D.push(D[i - 1] + Math.hypot(rx * (Math.sin(a) - Math.sin(b)), ry * (Math.cos(a) - Math.cos(b)))); } P = [];
    for (var n = 0, q = 0; n < N; n++) { var cel = D[M] * n / N; while (D[q] < cel) q++; var u = q / M * 6.2832, X = W / 2 + rx * Math.sin(u), Y = cy + ry * Math.cos(u); P.push({ x: X, y: Y, ug: Math.atan2(cy - Y, W / 2 - X) + 1.5708, sh: sh * (n ? ROST[n] : 1.08), k: n ? SHIR[n] : 1 }); }
  }
  function ris(t) {
    x.clearRect(0, 0, W, H); var s = tiho ? 99 : (t - nachalo) / 1000;
    P.forEach(function (o, n) {
      var a = Math.max(0, Math.min(1, (s - (n ? .15 + n * .16 : .4 + P.length * .16)) / .5)); if (!a) return; x.save(); x.translate(o.x, o.y); x.rotate(o.ug); x.fillStyle = n ? '#F7CCD8' : '#FFF1E2'; x.globalAlpha = n ? a * (.62 + .38 * ((n * 5) % 7) / 6) : a * (tiho ? 1 : .82 + .18 * Math.sin(s * 2.4));
      [-1, 1].forEach(function (st) { TOCHKI.forEach(function (T) { var X = st * (o.sh * .1 + (1 - T[0]) * o.sh * o.k), Y = (T[1] - 1.25) * o.sh; x.beginPath(); x.arc(X, Y, T[2] * o.sh * (n ? 1 : 1.2), 0, 6.2832); x.fill(); }); }); x.restore();
    });
    if (!tiho && idyot) requestAnimationFrame(ris);
  }
  razmer(); addEventListener('resize', function () { razmer(); if (!idyot) ris(nachalo ? nachalo + 9e4 : 0); });
  if (tiho || !('IntersectionObserver' in window)) { tiho = true; ris(0); } else new IntersectionObserver(function (z) { var e = z[0].isIntersecting; if (e && !idyot) { idyot = true; if (!nachalo) nachalo = performance.now(); requestAnimationFrame(ris); } else if (!e) idyot = false; }, { threshold: .25 }).observe(c);
})();

// Подбор: занятие, потом формат, цена сразу. Пока человек не тронул, показывает сам. Цены: прайс Светланы 27.12.2026 и её сообщение 29.12
(function () {
  'use strict';
  var GR = [['Пробное', 500, 'пробное занятие в\u00a0группе'], ['Разовое', 800, 'разовое занятие в\u00a0группе'], ['Неделя безлимита', 1500, 'неделя безлимита в\u00a0группе'], ['4 занятия', 3000, '4\u00a0занятия в\u00a0группе', 4], ['8 занятий', 5200, '8\u00a0занятий в\u00a0группе', 8]], LI = [['Персонально', 3000, 'персональная тренировка'], ['Для пар', 4000, 'тренировка для пары']], RAZ = [['Разово', 1500, 'одно занятие']], VS = [['Разово', 1500, 'одна встреча']];
  var Z = [['Степ-аэробика', GR.concat(LI)], ['Пилатес', GR.concat(LI)], ['Силовой пилатес', GR.concat(LI)], ['Здоровая спина', GR.concat(LI)], ['Танец живота', GR.slice(3).concat(LI)], ['Программа «Опора»', RAZ], ['Медитация', RAZ], ['Практика на гвоздях', RAZ], ['Гвоздележание и SPA', RAZ], ['Саундхилинг', RAZ], ['Женская встреча', VS], ['Банная встреча', [['Разово', 6900, 'одна встреча']]]];
  var $ = function (i) { return document.getElementById(i); }, z = 1, f = 0, trogali = false;
  function rub(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0') + '\u00a0₽'; }
  var KZ = Z.map(function (o, i) { var b = document.createElement('button'), s = document.createElement('span'), c = document.createElement('b'), m = Math.min.apply(null, o[1].map(function (q) { return q[1]; })); b.type = 'button'; s.textContent = o[0]; c.textContent = (o[1].length > 1 ? 'от ' : '') + rub(m); b.append(s, c); b.addEventListener('click', function () { trogali = true; z = i; f = 0; risovat(); }); $('zan').append(b); return b; });
  function risovat() {
    var o = Z[z], v = o[1][f]; KZ.forEach(function (b, i) { b.className = i === z ? 'syuda' : ''; b.setAttribute('aria-pressed', String(i === z)); });
    $('format').textContent = ''; o[1].forEach(function (q, i) { var b = document.createElement('button'), c = document.createElement('b'); b.type = 'button'; b.append(q[0]); c.textContent = rub(q[1]); b.append(c); b.setAttribute('aria-pressed', String(i === f)); b.addEventListener('click', function () { trogali = true; f = i; risovat(); $('format').children[i].focus({ preventScroll: true }); }); $('format').append(b); });
    $('itog').textContent = o[0] + ': ' + v[2] + ', ' + rub(v[1]) + (v[3] ? ', по ' + rub(v[1] / v[3]) + ' за каждое' : '');
    $('melko').textContent = v[1] === 3000 && !v[3] || v[1] === 4000 ? 'Консультация и подбор программы бесплатно. Время подберёт Светлана.' : 'Время подберёт Светлана.';
    var im = o[0].charAt(0).toLowerCase() + o[0].slice(1); $('otpravit').href = 'https://wa.me/79193075626?text=' + encodeURIComponent('Здравствуйте, Светлана! Хочу записаться: ' + im + ', ' + v[2] + ', ' + rub(v[1]) + '. Когда можно прийти?').replace(/%C2%A0/g, '%20');
  }
  risovat();
  document.querySelector('[data-ned]').addEventListener('click', function () { trogali = true; z = 1; f = 2; risovat(); });
  var DEMO = [[1, 2], [5, 0], [7, 0], [1, 0]];
  function demo(i) { if (trogali || i >= DEMO.length) return; z = DEMO[i][0]; f = DEMO[i][1]; risovat(); setTimeout(demo, 1600, i + 1); }
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion:reduce)').matches) { var ob = new IntersectionObserver(function (q) { if (q[0].isIntersecting) { ob.disconnect(); setTimeout(demo, 900, 0); } }, { threshold: .3 }); ob.observe($('zan')); }
})();

// Пылинки в солнечном свете на первом экране, как блёстки на обложке группы
(function () {
  'use strict';
  var c = document.getElementById('pylinki'), x = c.getContext('2d'), tiho = matchMedia('(prefers-reduced-motion:reduce)').matches, W, H, P = [], vidno = true, bylo = 0;
  function razmer() { var r = c.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; c.width = W * d; c.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); P = []; for (var i = 0, n = W < 820 ? 26 : 54; i < n; i++) P.push([Math.random() * W, Math.random() * H, Math.random() < .2 ? 5 + Math.random() * 5 : 1 + Math.random() * 1.6, Math.random() * 6.3, 5 + Math.random() * 12]); }
  function kadr(t) {
    if (vidno && t - bylo > 32) { var dt = Math.min(.1, (t - bylo) / 1000); bylo = t; x.clearRect(0, 0, W, H); x.fillStyle = '#FFEBD2';
      P.forEach(function (p) { p[1] -= p[4] * dt; p[0] += Math.sin(t / 1700 + p[3]) * .22; if (p[1] < -12) { p[1] = H + 10; p[0] = Math.random() * W; } var a = .5 + .5 * Math.sin(t / 900 + p[3] * 3), R = p[2]; x.globalAlpha = (R > 4 ? .75 : .5) * a; x.beginPath(); if (R > 4) { x.moveTo(p[0], p[1] - R); x.quadraticCurveTo(p[0], p[1], p[0] + R * .8, p[1]); x.quadraticCurveTo(p[0], p[1], p[0], p[1] + R); x.quadraticCurveTo(p[0], p[1], p[0] - R * .8, p[1]); x.quadraticCurveTo(p[0], p[1], p[0], p[1] - R); } else x.arc(p[0], p[1], R, 0, 6.2832); x.fill(); }); }
    if (!tiho) requestAnimationFrame(kadr);
  }
  if ('IntersectionObserver' in window) new IntersectionObserver(function (z) { vidno = z[0].isIntersecting; }).observe(c); razmer(); requestAnimationFrame(kadr); var s = innerWidth; addEventListener('resize', function () { if (innerWidth !== s) { s = innerWidth; razmer(); } });
})();
