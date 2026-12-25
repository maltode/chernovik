// Доска с гвоздями: следы стоп проступают сами, палец или мышь вдавливают гвозди там, где коснулись
(function () {
  'use strict';
  var c = document.getElementById('gvozdi'), x = c.getContext('2d'), tiho = matchMedia('(prefers-reduced-motion:reduce)').matches, W = 0, H = 0, G = [], telefon = false, vidno = true, palec = null, start = performance.now(), poslednij = 0;
  // Левая стопа в квадрате 0..1 по ширине и 0..2.4 по высоте: пятка, внешний край, подушечка, пять пальцев
  var KRUGI = [[.52, 2.02, .27], [.42, 1.72, .22], [.36, 1.42, .2], [.38, 1.12, .24], [.58, .92, .27], [.36, .88, .24], [.8, .4, .135], [.545, .24, .08], [.345, .275, .07], [.165, .39, .064], [.015, .55, .058]];
  function stopa(u, v) { var m = 0; for (var i = 0; i < KRUGI.length; i++) { var k = KRUGI[i], d = Math.hypot(u - k[0], v - k[1]) / k[2], kr = i > 5 ? 1.04 : 1.12; if (d < kr) m = Math.max(m, Math.min(1, (kr - d) * (i > 5 ? 6 : 3))); } return m; }
  function razmer() {
    var r = c.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; c.width = W * dpr; c.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); telefon = W <= 820; G = [];
    var niz = telefon ? document.querySelector('.slova').getBoundingClientRect().bottom - r.top + 20 : 0, shag = telefon ? 9.5 : 13, sh, y0, cx;
    if (telefon) { sh = Math.min(150, (H - niz - 44) / 2.4); y0 = niz + Math.max(0, (H - niz - 44 - sh * 2.4) / 2) - sh * .15; cx = W / 2; } else { sh = Math.min(270, H * .32); y0 = (H - sh * 2.4) / 2 + 12; cx = Math.max(W * .73, W / 2 + 330); }
    var zazor = sh * .16, lev = telefon ? 0 : W / 2 - 40;
    for (var y = (telefon ? niz : 0) + shag / 2, n = 0; y < H; y += shag, n++) for (var X = (n % 2 ? shag / 2 : 0) + (telefon ? 0 : lev); X < W; X += shag) {
      var v = (y - y0) / sh, l = stopa((X - (cx - zazor - sh)) / sh, v), p = stopa(1 - (X - (cx + zazor)) / sh, v), kraj = telefon ? 1 : Math.min(1, Math.max(0, (X - lev) / 220));
      G.push({ x: X, y: y, l: l, p: p, a: kraj, t: 0 });
    }
  }
  function plavno(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }
  function kadr(t) {
    if (vidno && t - poslednij > 30) {
      poslednij = t; var s = (t - start) / 1000, ves = Math.sin((s - 3) * .9) * (s > 3 ? .16 : 0), L = tiho ? .9 : plavno((s - .3) / 1.3) * (.84 + ves), P = tiho ? .9 : plavno((s - 1.3) / 1.3) * (.84 - ves); x.clearRect(0, 0, W, H);
      for (var i = 0; i < G.length; i++) {
        var g = G[i], d = Math.max(g.l * L, g.p * P); if (palec) { var q = Math.hypot(g.x - palec[0], g.y - palec[1]); if (q < 74) g.t = Math.max(g.t, 1 - q / 74); } d = Math.min(1, Math.max(d, g.t)); g.t *= .955;
        x.beginPath(); x.arc(g.x, g.y + d * 2.5, (telefon ? 1 : 1.3) + d * (telefon ? 2.7 : 3.6), 0, 6.2832); x.fillStyle = d > .04 ? 'rgba(' + Math.round(200 + 38 * d) + ',' + Math.round(190 - 36 * d) + ',' + Math.round(172 - 65 * d) + ',' + (.3 + .7 * d) * g.a + ')' : 'rgba(200,190,172,' + .3 * g.a + ')'; x.fill();
      }
    }
    if (!tiho || palec) requestAnimationFrame(kadr);
  }
  function gde(e) { var r = c.getBoundingClientRect(); palec = [e.clientX - r.left, e.clientY - r.top]; if (tiho) requestAnimationFrame(kadr); }
  var pole = c.parentNode; pole.addEventListener('pointermove', gde); pole.addEventListener('pointerdown', gde); ['pointerleave', 'pointerup', 'pointercancel'].forEach(function (s) { pole.addEventListener(s, function () { palec = null; }); });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (z) { vidno = z[0].isIntersecting; }).observe(c);
  razmer(); requestAnimationFrame(kadr); var shir = innerWidth; addEventListener('resize', function () { if (innerWidth !== shir || !telefon) { shir = innerWidth; razmer(); if (tiho) requestAnimationFrame(kadr); } }); if (document.fonts) document.fonts.ready.then(function () { razmer(); if (tiho) requestAnimationFrame(kadr); });
})();

// Своя неделя: выбираешь день, потом занятие. Пока человек не тронул, три занятия встают сами
(function () {
  'use strict';
  var DNI = [['Пн', 'понедельник'], ['Вт', 'вторник'], ['Ср', 'среда'], ['Чт', 'четверг'], ['Пт', 'пятница'], ['Сб', 'суббота'], ['Вс', 'воскресенье']], ZAN = ['Пилатес', 'МФР', 'Степ-аэробика', 'Танец живота и латина', 'Мягкая йога', 'Йога на бревне-балансе', 'Женские практики', 'Практики на гвоздях'], CENA = 1200;
  var est = [null, null, null, null, null, null, null], den = 0, trogali = false, $ = function (i) { return document.getElementById(i); }, dni = $('dni'), zan = $('zanyatiya');
  function rub(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0') + '\u00a0₽'; }
  function raz(n) { return n + '\u00a0' + (n === 1 ? 'занятие' : n < 5 ? 'занятия' : 'занятий'); }
  function svobodnyj(ot) { for (var i = 0; i < 7; i++) { var d = (ot + i) % 7; if (est[d] === null) return d; } return -1; }
  function knopka(t, f) { var b = document.createElement('button'); b.type = 'button'; b.addEventListener('click', function () { trogali = true; f(); }); return b; }
  var KD = DNI.map(function (d, i) { var b = knopka('', function () { if (est[i] !== null) est[i] = null; den = i; risovat(); }); b.innerHTML = '<i></i><span></span><b aria-hidden="true"></b>'; b.children[0].textContent = d[0]; dni.append(b); return b; });
  var KZ = ZAN.map(function (z) { var b = knopka('', function () { postavit(z); }); b.textContent = z; zan.append(b); return b; });
  function postavit(z) { if (den < 0) return; est[den] = z; den = svobodnyj(den); risovat(); }
  function risovat() {
    var n = est.filter(Boolean).length;
    KD.forEach(function (b, i) { var z = est[i], kl = z ? 'est' : i === den ? 'syuda' : '', t = z || (i === den ? 'сюда' : 'выбрать'); if (b.className !== kl) b.className = kl; if (b.children[1].textContent !== t) { var s = document.createElement('span'); s.textContent = t; b.replaceChild(s, b.children[1]); } b.children[2].textContent = z ? '×' : ''; b.setAttribute('aria-label', DNI[i][1] + ': ' + (z ? z + ', убрать' : i === den ? 'выбран, теперь нажмите занятие' : 'пусто, выбрать')); });
    KZ.forEach(function (b, i) { b.setAttribute('aria-pressed', String(est.indexOf(ZAN[i]) >= 0)); });
    $('itog').textContent = n ? raz(n) + ' за ' + rub(CENA) + (n > 1 ? ', выходит ' + (CENA % n ? 'около ' : 'по ') + rub(Math.round(CENA / n)) + ' за каждое' : '') : 'Неделя ещё пустая: нажмите занятие';
    var sp = est.map(function (z, i) { return z ? DNI[i][0].toLowerCase() + ' ' + z.toLowerCase().replace('мфр', 'МФР') : ''; }).filter(Boolean);
    $('otpravit').href = 'https://wa.me/79193075626?text=' + encodeURIComponent('Здравствуйте! Хочу неделю безлимита за 1 200 ₽.' + (sp.length ? ' Интересно: ' + sp.join(', ') + '. Подскажите время.' : ' Подскажите расписание.'));
  }
  risovat();
  var DEMO = [[0, 'Пилатес'], [2, 'Мягкая йога'], [4, 'Танец живота и латина']];
  function demo(i) { if (trogali || i >= DEMO.length) return; den = DEMO[i][0]; postavit(DEMO[i][1]); setTimeout(demo, 900, i + 1); }
  if ('IntersectionObserver' in window) { var o = new IntersectionObserver(function (z) { if (z[0].isIntersecting) { o.disconnect(); setTimeout(demo, 500, 0); } }, { threshold: .4 }); o.observe(dni); } else demo(0);
})();
