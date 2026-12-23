/* Сцена «А я смогу?»: луч ведут по занятиям 1, 3, 10, 30.
   Два холста: сзади занавес, пол и мат, спереди фигуры. Между ними обычный заголовок страницы.
   Фигуры стоят в метрах, камера едет вбок и вверх. Рисуем, только когда что-то движется. */
(function () {
  'use strict';
  var S = document.getElementById('scena'), Z = document.getElementById('zad'), P = document.getElementById('pered');
  if (!S || !Z.getContext) return;
  var zona = S.querySelector('.zona'), metr = S.querySelector('.metr'), zag = document.getElementById('zag'),
    pol = document.getElementById('luch'), otv = [].slice.call(S.querySelectorAll('.otvet')), met = [].slice.call(S.querySelectorAll('.stup button')),
    tiho = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var zc = Z.getContext('2d'), pc = P.getContext('2d');
  // фигуры по направлениям: k кадры, cy точка света (м от пола), r радиус круга (м), mat [сдвиг, ширина], ten тень на полу
  var A = {
    pol: { f: [{ k: ['f1'], cy: .86, r: 1.13, mat: [-.24, 1.75] }, { k: ['f3'], cy: .66, r: 1.13, mat: [-.3, 1.95] }, { k: ['f10t', 'f10'], cy: 1.74, r: 1.24, mat: [.25, 2] }, { k: ['f30'], cy: 3.42, r: 1.2, mat: [0, 2.2] }],
      t: [['На&nbsp;первом занятии оторвётесь от&nbsp;пола', 'Сядете в&nbsp;петлю из&nbsp;полотна. Тренер держит за&nbsp;руку.'], ['На&nbsp;третьем повиснете вниз головой', 'Петля в&nbsp;метре от&nbsp;пола, волосы касаются мата. Тренер рядом.'], ['На&nbsp;десятом заберётесь сами', 'Два метра над&nbsp;полом. Тренер стоит внизу и&nbsp;подсказывает.'], ['На&nbsp;тридцатом соберёте свой номер', 'Под вашу музыку. Шпагат, как на&nbsp;фото, необязателен.']] },
    ras: { f: [{ k: ['fr1'], cy: .7, r: 1.2, ten: [.0, 1.1] }, { k: ['fr3'], cy: .56, r: 1.2, ten: [.05, 1.5] }, { k: ['fr10'], cy: .58, r: 1.2, ten: [.05, 1.1] }, { k: ['fr30'], cy: .5, r: 1.2, ten: [0, 1.8] }],
      t: [['На&nbsp;первом узнаете, где тянет', 'Ладони не&nbsp;достают до&nbsp;пола? Начинаем с&nbsp;того, что&nbsp;есть.'], ['На&nbsp;третьем обхватите стопу', 'Без рывков. Соня следит за&nbsp;коленями и&nbsp;спиной.'], ['На&nbsp;десятом сложитесь пополам', 'Ноги прямые, руки за&nbsp;стопами, и&nbsp;вы при этом дышите.'], ['На&nbsp;тридцатом сядете ниже, чем думали', 'Кто-то уже в&nbsp;шпагате, кому-то ещё ладонь до&nbsp;пола. Не&nbsp;торопим.']] },
    tan: { f: [{ k: ['ft1'], cy: .83, r: 1.1, ten: [.0, 1.0] }, { k: ['ft3'], cy: .83, r: 1.1, ten: [0, .6] }, { k: ['ft10'], cy: .86, r: 1.22, ten: [0, 1.0] }, { k: ['ft30'], cy: .86, r: 1.22, ten: [0, 1.3] }],
      t: [['На&nbsp;первом встанете в&nbsp;последний ряд', 'Там удобнее подглядывать. Учим восемь счётов, медленно.'], ['На&nbsp;третьем перестанете смотреть в&nbsp;пол', 'Ноги уже помнят начало связки, можно поднять голову.'], ['На&nbsp;десятом станцуете связку целиком', 'Под музыку и&nbsp;без&nbsp;подсказок. В&nbsp;конце месяца снимаем видео.'], ['На&nbsp;тридцатом перейдёте в&nbsp;первый ряд', 'Теперь подглядывают за&nbsp;вами.']] } };
  var na = 'pol', F = A.pol.f, tm0 = 0, tmc = 0; // tm0: насколько закрыт круг света (0 открыт, 1 темно)
  // размер кадра: сколько точек в метре, где середина фигуры, где пол
  var R = { t: { m: 430, f1: [380.6, 1225.2], f3: [376.2, 1179.2], f10: [111.0, 1506.4], f10t: [419.4, 723.1], f30: [433.6, 2078.3], fr1: [283.6, 591.9], fr3: [292.4, 418.2], fr10: [187.1, 441.9], fr30: [399.8, 292.3], ft1: [152.8, 790.1], ft3: [136.4, 777.1], ft10: [169.3, 912.7], ft30: [215.0, 886.9] },
    k: { m: 700, f1: [619.6, 1994.5], f3: [612.5, 1919.6], f10: [180.6, 2452.3], f10t: [682.8, 1177.2], f30: [705.8, 3383.3], fr1: [461.7, 963.6], fr3: [476.0, 680.9], fr10: [304.6, 719.4], fr30: [650.8, 475.8], ft1: [248.8, 1286.1], ft3: [222.1, 1265.1], ft10: [275.6, 1485.7], ft30: [350.0, 1443.8] } };
  var im = {}, sz, W, H, d, m, gap, X0, polY, Yc, uzko, zagR;
  var p = 0, cel = 0, sk = 0, lx = 0, lsk = 0, ug = 0, usk = 0, bylo = 0, idet = 0, vid = true, est = false, shag = -1, vruchnuyu = false, tyanut = false, kach = 1, medl = 0;

  function gruz(n) { return new Promise(function (r) { if (im[n]) return r(); var i = new Image(); i.decoding = 'async'; i.onload = function () { im[n] = i; r(); }; i.onerror = r; i.src = 'img/' + n + '.webp'; }); }
  function razmer() {
    var k = S.getBoundingClientRect(), z = zona.getBoundingClientRect(), h = zag.getBoundingClientRect();
    W = Math.round(k.width); H = Math.round(k.height); d = Math.min(window.devicePixelRatio || 1, W > 1000 ? 1.5 : 2) * (idet ? kach : 1); m = metr.offsetHeight; uzko = W < 900;
    [Z, P].forEach(function (c) { c.width = Math.round(W * d); c.height = Math.round(H * d); });
    X0 = z.left - k.left + z.width * .5; polY = z.bottom - k.top - (uzko ? 10 : 14); gap = uzko ? 2.3 : 2.45; Yc = polY - .86 * m;
    zagR = { x: h.left - k.left, y: h.top - k.top }; risuy();
  }
  function mezhdu(f) { var a = Math.max(0, Math.min(3, p)), i = Math.min(2, Math.floor(a)), t = a - i; t = t * t * (3 - 2 * t); return F[i][f] + (F[i + 1][f] - F[i][f]) * t; }
  function tma(c, x, y, r, sila, cvet) { // тьма вокруг круга света
    var g = c.createRadialGradient(x, y, 0, x, y, r * 2.1); g.addColorStop(0, 'rgba(' + cvet + ',0)'); g.addColorStop(.43, 'rgba(' + cvet + ',0)'); g.addColorStop(.475, 'rgba(' + cvet + ',' + sila * .55 + ')'); g.addColorStop(.54, 'rgba(' + cvet + ',' + sila + ')'); g.addColorStop(1, 'rgba(' + cvet + ',' + sila + ')');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
  }
  function risuy() {
    if (!est || !W) return;
    var cy = mezhdu('cy'), r = Math.max(.5, mezhdu('r') * m * (1 - tm0)), x = X0 + lx, y = Yc, fl = Yc + cy * m, cam = p * gap, i, j;
    // сзади: занавес, пол, мат, отметки высоты
    zc.setTransform(d, 0, 0, d, 0, 0); zc.globalAlpha = 1; zc.fillStyle = '#0c161c'; zc.fillRect(0, 0, W, H);
    var gor = fl - .3 * m, zw = m * 5.2, sdv = -((cam * m * .55) % zw), zh = zw * .5;
    if (im.zanaves) for (i = sdv - zw; i < W + zw; i += zw - .5) zc.drawImage(im.zanaves, i, gor - zh, zw, zh); // занавес висит до пола
    if (gor - zh > 0 && im.zanaves) for (i = sdv - zw; i < W + zw; i += zw - .5) zc.drawImage(im.zanaves, 0, 0, 1200, 8, i, 0, zw, gor - zh + 1);
    if (gor < H) { if (im.pol) { var pw = Math.max(Math.max(X0, W - X0) * 2.3 + Math.abs(lx) * 2, m * 6); zc.drawImage(im.pol, x - pw / 2, gor, pw, pw * .32); zc.fillStyle = '#0c161c'; zc.globalAlpha = .9; zc.fillRect(0, gor + pw * .32, W, H); zc.globalAlpha = 1; }
      var tg = zc.createLinearGradient(0, gor - .12 * m, 0, gor + .08 * m); tg.addColorStop(0, 'rgba(6,12,16,0)'); tg.addColorStop(.6, 'rgba(6,12,16,.75)'); tg.addColorStop(1, 'rgba(6,12,16,0)'); zc.fillStyle = tg; zc.fillRect(0, gor - .12 * m, W, .2 * m); }
    for (i = 0; i < 4; i++) { if (F[i].ten) { var tx = X0 + (i * gap - cam + F[i].ten[0]) * m, tw0 = F[i].ten[1] * m * .62; zc.save(); zc.translate(tx, fl - m * .02); zc.scale(1, .16); var tn = zc.createRadialGradient(0, 0, 0, 0, 0, tw0); tn.addColorStop(0, 'rgba(4,8,11,.85)'); tn.addColorStop(.6, 'rgba(4,8,11,.5)'); tn.addColorStop(1, 'rgba(4,8,11,0)'); zc.fillStyle = tn; zc.fillRect(-tw0, -tw0, tw0 * 2, tw0 * 2); zc.restore(); continue; } if (!im.mat) continue; var mw = F[i].mat[1] * m, mx = X0 + (i * gap - cam + F[i].mat[0]) * m; if (mx + mw > 0 && mx - mw < W) zc.drawImage(im.mat, mx - mw / 2, fl - mw * .17, mw, mw * .3); }
    tma(zc, x, y, r, .8, '10,18,24');
    // лужа света на полу
    if (gor < H) { zc.save(); zc.translate(x, fl); zc.scale(1, .2); var q = zc.createRadialGradient(0, 0, 0, 0, 0, r * 1.15); q.addColorStop(0, 'rgba(255,238,205,' + .30 * (1 - tm0) + ')'); q.addColorStop(.8, 'rgba(255,238,205,' + .16 * (1 - tm0) + ')'); q.addColorStop(1, 'rgba(255,238,205,0)'); zc.fillStyle = q; zc.fillRect(-r * 1.2, -r * 1.2, r * 2.4, r * 2.4); zc.restore(); }
    if (uzko) [zc].forEach(function (c) { var n = c.createLinearGradient(0, polY + 30, 0, polY + 120); n.addColorStop(0, 'rgba(12,22,28,0)'); n.addColorStop(1, 'rgba(12,22,28,.94)'); c.fillStyle = n; c.fillRect(0, polY + 30, W, H); });
    // отметки высоты
    zc.font = '600 13px Tekst,sans-serif'; zc.textBaseline = 'middle';
    var ox = uzko ? 0 : W - 74;
    for (i = 1; na === 'pol' && i < 6; i++) { var oy = fl - i * m; if (oy < zagR.y + (uzko ? zag.offsetHeight + 10 : zag.offsetHeight) || oy > polY) continue; zc.fillStyle = 'rgba(176,205,214,.55)'; zc.fillRect(ox, oy, uzko ? 12 : 22, 1.5); zc.fillStyle = '#9fbcc6'; zc.fillText(i + ' м', ox + (uzko ? 17 : 28), oy); }
    // спереди: фигуры
    pc.setTransform(d, 0, 0, d, 0, 0); pc.clearRect(0, 0, W, H);
    var s = m / R[sz].m;
    for (i = 0; i < 4; i++) { if (Math.abs(i - p) * gap * m > W * .5 + X0 * .6 + m * 1.2) continue;
      for (j = 0; j < F[i].k.length; j++) { var n = F[i].k[j], g = im[n + '-' + sz]; if (!g) continue; var o = R[sz][n], fx = X0 + (i * gap - cam) * m, w = g.naturalWidth * s, h = g.naturalHeight * s;
        pc.save(); if ((n === 'f10' || n === 'f30') && ug) { var ty = fl - (o[1]) * s; pc.translate(fx, ty); pc.rotate(ug); pc.translate(-fx, -ty); } pc.drawImage(g, fx - o[0] * s, fl - o[1] * s, w, h); pc.restore(); } }
    // тьма и тёплый свет ложатся только на сами фигуры
    pc.globalCompositeOperation = 'source-atop'; tma(pc, x, y, r, .8, '10,18,24');
    var tw = pc.createRadialGradient(x, y - r * .5, 0, x, y, r); tw.addColorStop(0, 'rgba(255,226,170,.13)'); tw.addColorStop(1, 'rgba(255,226,170,0)'); pc.fillStyle = tw; pc.fillRect(0, 0, W, H);
    pc.globalCompositeOperation = 'source-over';
    if (!uzko) { pc.globalCompositeOperation = 'destination-out'; var lg = pc.createLinearGradient(0, 0, X0 - m * 1.15, 0); lg.addColorStop(0, 'rgba(0,0,0,.72)'); lg.addColorStop(.75, 'rgba(0,0,0,.62)'); lg.addColorStop(1, 'rgba(0,0,0,0)'); pc.fillStyle = lg; pc.fillRect(0, 0, X0 - m * 1.15, H); pc.globalCompositeOperation = 'source-over'; }
    pc.globalCompositeOperation = 'destination-out'; var ng = pc.createLinearGradient(0, polY - 4, 0, polY + 34); ng.addColorStop(0, 'rgba(0,0,0,0)'); ng.addColorStop(1, 'rgba(0,0,0,1)'); pc.fillStyle = ng; pc.fillRect(0, polY - 4, W, H); pc.globalCompositeOperation = 'source-over';
    // сам луч: конус от фонаря
    var lampX = X0 + (x - X0) * .3 - (uzko ? W * .22 : W * .1), lampY = -30, a = Math.atan2(y - lampY, x - lampX), nx = -Math.sin(a), ny = Math.cos(a), b = pc.createLinearGradient(lampX, lampY, x, y);
    b.addColorStop(0, 'rgba(255,240,208,' + .36 * (1 - tm0) + ')'); b.addColorStop(.45, 'rgba(255,240,208,' + .10 * (1 - tm0) + ')'); b.addColorStop(.82, 'rgba(255,240,208,0)'); pc.fillStyle = b; pc.beginPath(); pc.moveTo(lampX - nx * 5, lampY - ny * 5); pc.lineTo(x - nx * r, y - ny * r); pc.lineTo(x + nx * r, y + ny * r); pc.lineTo(lampX + nx * 5, lampY + ny * 5); pc.closePath(); pc.fill();
    zag.style.setProperty('--lx', (x - zagR.x).toFixed(1) + 'px'); zag.style.setProperty('--ly', (y - zagR.y).toFixed(1) + 'px'); zag.style.setProperty('--lr', r.toFixed(1) + 'px');
  }
  function podpis() { // какой шаг сейчас в круге
    var n = Math.max(0, Math.min(3, Math.round(p))); if (n === shag) return; shag = n;
    otv.forEach(function (e, i) { e.classList.toggle('on', i === n); }); met.forEach(function (b, i) { b.setAttribute('aria-pressed', i === n); });
    pol.setAttribute('aria-valuetext', otv[n].getAttribute('data-gol')); S.setAttribute('data-shag', n); document.dispatchEvent(new CustomEvent('shag', { detail: { n: n, sam: vruchnuyu, na: na } }));
  }
  function kadr(t) {
    if (!vid || document.hidden) { idet = 0; return; }
    var real = (t - bylo) / 1000 || .016, ost = Math.min(.12, real), dt; bylo = t;
    // слабый телефон: если кадры идут медленно, рисуем мельче, движение остаётся той же скорости
    if (real > .045 && real < .6) { if (++medl > 4 && kach > .5) { kach -= .25; medl = 0; razmer(); } } else if (medl) medl--;
    if (tiho) { p = cel; lx = 0; ug = 0; sk = lsk = usk = 0; tm0 = tmc; }
    else while (ost > .0005) { dt = Math.min(.017, ost); ost -= dt;
      if (tm0 !== tmc) { tm0 += (tmc > tm0 ? 1 : -1) * dt / .24; if (Math.abs(tmc - tm0) < dt / .24) tm0 = tmc; }
      sk += ((cel - p) * 90 - sk * 17) * dt; p += sk * dt;
      var lc = Math.max(-.32 * W, Math.min(.32 * W, sk * m * .22)); lsk += ((lc - lx) * 60 - lsk * 13) * dt; lx += lsk * dt;
      usk += (-ug * 26 - usk * 2.4 - sk * .035 * 60 * .12) * dt; ug += usk * dt; ug = Math.max(-.05, Math.min(.05, ug));
    }
    podpis(); if (!tyanut) pol.value = p; risuy(); polzok();
    if (tm0 === tmc && Math.abs(cel - p) + Math.abs(sk) * .05 < .0006 && Math.abs(lx) + Math.abs(lsk) < .25 && Math.abs(ug) + Math.abs(usk) < .0012 && !tyanut) { p = cel; lx = lsk = ug = usk = sk = 0; pol.value = p; polzok(); idet = 0; if (kach < 1) razmer(); else risuy(); return; } // остановились: снова в полную чёткость
    requestAnimationFrame(kadr);
  }
  function polzok() { S.style.setProperty('--p', (p / 3).toFixed(4)); }
  function poshli() { if (!idet && est && W) { idet = 1; if (kach < 1) razmer(); bylo = performance.now(); requestAnimationFrame(kadr); } }
  function k(n, sam) { if (sam) { vruchnuyu = true; S.classList.add('tronuli'); } cel = Math.max(0, Math.min(3, n)); poshli(); }
  // другое направление: круг света закрывается, меняем фигуры и слова, круг открывается
  var knN = [].slice.call(S.querySelectorAll('.akty button')), ochered = 0;
  function napravlenie(n) {
    if (n === na && tmc === 0) return; var svoj = ++ochered; vruchnuyu = true; knN.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-akt') === n); });
    var gr = []; A[n].f.forEach(function (x) { x.k.forEach(function (q) { gr.push(gruz(q + '-' + sz)); }); });
    tmc = 1; poshli(); Promise.all([Promise.all(gr), new Promise(function (r) { setTimeout(r, tiho ? 0 : 260); })]).then(function () { if (svoj !== ochered) return;
      na = n; F = A[n].f; A[n].t.forEach(function (x, i) { otv[i].innerHTML = '<h2>' + x[0] + '</h2><p>' + x[1] + '</p>'; otv[i].setAttribute('data-gol', otv[i].textContent.replace(/\u00a0/g, ' ')); }); S.setAttribute('data-akt', n); shag = -1; podpis(); tm0 = 1; tmc = 0; poshli(); });
  }
  knN.forEach(function (b) { b.addEventListener('click', function () { napravlenie(b.getAttribute('data-akt')); }); });
  window.LUCH = { akt: napravlenie, k: function (n) { k(n, true); }, shag: function () { return shag; } };

  // ползунок: палец, мышь, стрелки
  pol.step = 'any';
  pol.addEventListener('input', function () { tyanut = true; k(+pol.value, true); });
  function otpustil() { if (!tyanut) return; tyanut = false; k(Math.round(+pol.value), true); }
  pol.addEventListener('change', otpustil); pol.addEventListener('pointerup', otpustil); pol.addEventListener('touchend', otpustil);
  pol.addEventListener('keydown', function (e) { var n = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 1, PageDown: -1 }[e.key], c = Math.round(cel); if (e.key === 'Home') c = 0; else if (e.key === 'End') c = 3; else if (n) c += n; else return; e.preventDefault(); k(c, true); });
  met.forEach(function (b, i) { b.addEventListener('click', function () { k(i, true); }); });
  // по самой сцене можно вести вбок, вверх и вниз страница листается как обычно
  var st = null;
  zona.addEventListener('pointerdown', function (e) { if (e.button) return; st = { x: e.clientX, y: e.clientY, p: cel, on: false, id: e.pointerId, t: performance.now() }; });
  zona.addEventListener('pointermove', function (e) { if (!st || e.pointerId !== st.id) return; var dx = e.clientX - st.x; if (!st.on) { if (Math.abs(dx) < 7) return; st.on = true; try { zona.setPointerCapture(e.pointerId); } catch (x) { } S.classList.add('vedut'); } tyanut = true; k(st.p - dx / (gap * m * .55), true); });
  function konec(e) { if (!st) return; var o = st; st = null; S.classList.remove('vedut'); tyanut = false; if (o.on) { var v = (o.x - e.clientX) / (gap * m * .55); var c = Math.abs(v) > .18 && Math.abs(v) < .55 ? o.p + (v > 0 ? 1 : -1) : cel; k(Math.round(c), true); }
    else if (e.type === 'pointerup') { var q = zona.getBoundingClientRect(), u = (e.clientX - q.left - q.width / 2) / m; if (Math.abs(u) > gap * .45) k(Math.round(cel) + (u > 0 ? 1 : -1), true); else if (uzko && Math.abs(u) > .55) k(Math.round(cel) + (u > 0 ? 1 : -1), true); } }
  zona.addEventListener('pointerup', konec); zona.addEventListener('pointercancel', konec);

  sz = (window.innerWidth < 900 && window.innerWidth * Math.min(devicePixelRatio || 1, 2) < 1000) ? 't' : 'k';
  Promise.all([gruz('zanaves'), gruz('pol'), gruz('mat'), gruz('f1-' + sz), document.fonts && document.fonts.load ? document.fonts.load('900 60px Afisha', 'А') : 0]).then(function () {
    est = true; razmer(); podpis(); S.classList.add('gotova'); risuy();
    Promise.all(['f3', 'f10', 'f10t', 'f30'].map(function (n) { return gruz(n + '-' + sz); })).then(function () {
      risuy(); if (tiho) return;
      // один раз показать, что луч ведут: туда и обратно, если человек сам ещё ничего не тронул
      setTimeout(function () { if (vruchnuyu || scrollY > 60) return; cel = 1; poshli(); setTimeout(function () { if (!vruchnuyu) { cel = 0; poshli(); } }, 1900); }, 900);
    });
    if (!tiho) { lx = -W * .42; poshli(); }
  });
  var tm; new ResizeObserver(function () { clearTimeout(tm); tm = setTimeout(razmer, 80); }).observe(S);
  new IntersectionObserver(function (e) { vid = e[0].isIntersecting; if (vid) { risuy(); poshli(); } }).observe(S);
})();
