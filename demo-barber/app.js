/* «Оброс». Печать двумя красками, голова по дням, запись. Всё считается на странице, наружу ничего не уходит. */
(function () {
  'use strict';
  var $ = function (q, k) { return (k || document).querySelector(q); }, $$ = function (q, k) { return [].slice.call((k || document).querySelectorAll(q)); };
  var tiho = matchMedia('(prefers-reduced-motion: reduce)').matches, SIN = [22, 34, 74], MOL = [241, 232, 210], KR = [240, 82, 61];

  /* ---------- растр: чем светлее место, тем крупнее точка светлой краски ---------- */
  var plitki = {};
  function plitka(S) { // узор порогов, повторяется через S точек экрана
    if (plitki[S]) return plitki[S];
    var t = new Float32Array(S * S);
    for (var y = 0; y < S; y++) for (var x = 0; x < S; x++) t[y * S + x] = (Math.cos(2 * Math.PI * x / S) * Math.cos(2 * Math.PI * y / S) / 2 + .5) * 255;
    return plitki[S] = t;
  }
  function kraski(a, b) { // 256 ступеней от тёмной краски к светлой
    var u = new Uint32Array(256), i, k;
    for (i = 0; i < 256; i++) { k = i / 255; u[i] = 255 << 24 | Math.round(a[2] + (b[2] - a[2]) * k) << 16 | Math.round(a[1] + (b[1] - a[1]) * k) << 8 | Math.round(a[0] + (b[0] - a[0]) * k); }
    return u;
  }
  function tochka() { return Math.min(2, window.devicePixelRatio || 1); }
  function ton(img, w, h, sx, sy, sw, sh) { // серый снимок в размере холста
    var c = document.createElement('canvas'); c.width = w; c.height = h; var g = c.getContext('2d', { willReadFrequently: true });
    g.imageSmoothingQuality = 'high'; g.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
    var d = g.getImageData(0, 0, w, h).data, o = new Uint8Array(w * h);
    for (var i = 0, j = 0; i < o.length; i++, j += 4) o[i] = d[j];
    return o;
  }

  /* фото разделов */
  function otpechatat(f) {
    var img = $('img', f); if (!img.naturalWidth) return;
    var r = f.getBoundingClientRect(), dpr = tochka(), w = Math.round(r.width * dpr), h = Math.round(r.height * dpr); if (!w || !h) return;
    var c = $('canvas', f); if (c && c.width === w && c.height === h) return;
    var op = getComputedStyle(img).objectPosition.split(' ').map(parseFloat), k = Math.max(w / img.naturalWidth, h / img.naturalHeight), sw = w / k, sh = h / k;
    try { var t = ton(img, w, h, (img.naturalWidth - sw) * op[0] / 100, (img.naturalHeight - sh) * op[1] / 100, sw, sh); } catch (e) { return; }
    if (!c) { c = document.createElement('canvas'); c.setAttribute('aria-hidden', 'true'); f.appendChild(c); }
    c.width = w; c.height = h;
    var g = c.getContext('2d'), id = g.createImageData(w, h), o = new Uint32Array(id.data.buffer), S = Math.max(5, Math.round((innerWidth < 1000 ? 3.6 : 4.4) * 1.414 * dpr)), T = plitka(S), P = kraski(SIN, f.dataset.sv === 'kr' ? KR : MOL), kr = Math.max(1.5, S * .3);
    for (var y = 0, i = 0; y < h; y++) for (var x = 0, ty = (y % S) * S; x < w; x++, i++) { var v = t[i] < 8 ? 0 : (t[i] - T[ty + x % S]) * kr + 128; o[i] = P[v < 0 ? 0 : v > 255 ? 255 : v | 0]; }
    g.putImageData(id, 0, 0);
  }
  var foto = $$('.ott');
  function gotovo(f) { var i = $('img', f); if (i.complete && i.naturalWidth) otpechatat(f); else i.addEventListener('load', function () { otpechatat(f); }, { once: true }); }
  if ('IntersectionObserver' in window) { var io = new IntersectionObserver(function (e) { e.forEach(function (x) { if (x.isIntersecting) { io.unobserve(x.target); x.target._v = 1; gotovo(x.target); } }); }, { rootMargin: '600px 0px' }); foto.forEach(function (f) { io.observe(f); }); }

  /* ---------- голова: семь отпечатков от 0 до 42 дней, между ними плавно ---------- */
  var DNI = [0, 7, 14, 21, 28, 35, 42], list = $('#list'), holst = $('#golova'), greb = $('#greb'), polz = $('#dni'), kadry = {}, maskaI, G = null, d = 24, cel = 24, trogal = false, _ = 0;
  function img(src) { return new Promise(function (ok, net) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = net; i.src = src; }); }
  var skala = 1, dolgo = 0; // слабый телефон печатает точками покрупнее
  function sobrat() { // размеры под экран
    var h = holst.offsetHeight, dpr = Math.max(1, tochka() * skala), H = Math.round(h * dpr), W = Math.round(H * 700 / 753);
    if (G && G.W === W && G.H === H) return; if (H < 20) return;
    holst.width = W; holst.height = H;
    var S = Math.max(5, Math.round((innerWidth < 1000 ? 3.3 : 4.6) * 1.414 * dpr)), T = plitka(S), kr = Math.round(Math.max(1.5, S * .3) * 256), x, y;
    G = { W: W, H: H, g: holst.getContext('2d'), S: S, kr: kr, ton: {}, dpr: dpr, por: new Int32Array(W * S), obl: new Uint16Array(W * H), sd: -1, M: ton(maskaI, W, H, 0, 0, 700, 753) };
    for (y = 0; y < S; y++) for (x = 0; x < W; x++) G.por[y * W + x] = Math.round(T[y * S + x % S] * kr) - 32768;
    G.id = G.g.createImageData(W, H); G.o = new Uint32Array(G.id.data.buffer);
  }
  var PAL = new Uint32Array(512); PAL.set(kraski(SIN, KR)); PAL.set(kraski(SIN, MOL), 256);
  function sloy(k) { if (!G.ton[k] && kadry[k]) G.ton[k] = ton(kadry[k], G.W, G.H, 0, 0, 700, 753); return G.ton[k]; }
  function oblast(sd) { // где молочная краска: маска головы, чуть сбитая с синей
    if (G.sd === sd) return; G.sd = sd; var W = G.W, H = G.H, M = G.M, r = G.obl, mx = Math.round((2 + 26 * sd) * G.dpr), my = Math.round((1.5 + 16 * sd) * G.dpr), x, y, i, j;
    r.fill(0); for (y = my; y < H; y++) for (x = mx, i = y * W + mx, j = (y - my) * W; x < W; x++, i++, j++) if (M[j] > 127) r[i] = 256;
  }
  function pechat() {
    if (!G) return; var t0 = performance.now(), n = 0; while (n < 5 && DNI[n + 1] <= d) n++;
    var a = sloy(DNI[n]), b = sloy(DNI[n + 1]), q = Math.round((d - DNI[n]) / 7 * 256), p = 256 - q; if (!a && !b) return; a = a || b; b = b || a;
    oblast(sdvigT);
    var W = G.W, H = G.H, S = G.S, por = G.por, kr = G.kr, r = G.obl, o = G.o, P = PAL, i = 0, y, x, j, t, v;
    for (y = 0; y < H; y++) for (x = 0, j = (y % S) * W; x < W; x++, i++, j++) {
      t = (a[i] * p + b[i] * q) >> 8; v = t < 9 ? 0 : t > 250 ? 255 : (t * kr - por[j]) >> 8; o[i] = P[(v < 0 ? 0 : v > 255 ? 255 : v) + r[i]];
    }
    G.g.putImageData(G.id, 0, 0);
    dolgo = dolgo * .8 + (performance.now() - t0) * .2; if (dolgo > 18 && tochka() * skala > 1.5) { skala *= .7; dolgo = 6; G = null; sobrat(); }
  }
  var sdvigT = tiho ? 0 : 1, idet = 0, b0 = 0;
  var ruchka = $('.ruchka'), spina = $('.spina');
  function hod() { var v = d.toFixed(2); ruchka.style.setProperty('--d', v); spina.style.setProperty('--d', v); }
  function kadr(n) {
    var dt = Math.min(.05, (n - b0) / 1000); b0 = n;
    if (!tyanut) { d += (cel - d) * (1 - Math.exp(-dt * 14)); if (Math.abs(cel - d) < .02) d = cel; } else d = cel;
    sdvigT = sdvigT < .004 ? 0 : sdvigT * Math.exp(-dt * 5);
    pechat(); hod();
    if (d !== cel || sdvigT) requestAnimationFrame(kadr); else idet = 0;
  }
  function poshli() { if (tiho) { d = cel; sdvigT = 0; pechat(); hod(); return; } if (!idet) { idet = 1; b0 = performance.now(); requestAnimationFrame(kadr); } }

  /* ---------- календарь: время вологодское, то есть московское ---------- */
  var DEN = 864e5, seychas = new Date(Date.now() + 3 * 36e5), segodnya = Date.UTC(seychas.getUTCFullYear(), seychas.getUTCMonth(), seychas.getUTCDate()), chas = seychas.getUTCHours() * 60 + seychas.getUTCMinutes();
  var MES = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'], KOR = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'], VDEN = ['в воскресенье', 'в понедельник', 'во вторник', 'в среду', 'в четверг', 'в пятницу', 'в субботу'];
  function data(i) { return new Date(segodnya + i * DEN); }
  function chislo(i) { var x = data(i); return x.getUTCDate() + '\u00a0' + MES[x.getUTCMonth()]; }
  function kogda(i) { return i === 0 ? 'сегодня' : i === 1 ? 'завтра' : VDEN[data(i).getUTCDay()] + ', ' + chislo(i); }
  function vyh(i) { var x = data(i), m = x.getUTCMonth(), n = x.getUTCDate(); return m === 11 && n === 31 || m === 0 && n < 3; }
  var USL = { fejd: { i: 'Фейд', c: 1800, m: 60, s: 21 }, klassika: { i: 'Классика', c: 1700, m: 60, s: 35 }, mashinka: { i: 'Под машинку', c: 1000, m: 30, s: 14 }, boroda: { i: 'Борода', c: 1100, m: 40, s: 14 }, vse: { i: 'Фейд и борода', c: 2600, m: 90, s: 21 }, kant: { i: 'Окантовка', c: 600, m: 20, s: 7 } };
  var KTO = { gleb: { i: 'Глеб', u: 'у Глеба', k: 'к Глебу', d: [1, 2, 3, 4] }, timur: { i: 'Тимур', u: 'у Тимура', k: 'к Тимуру', d: [4, 5, 6, 0] }, mark: { i: 'Марк', u: 'у Марка', k: 'к Марку', d: [6, 0, 1, 2] } };
  var VR = ['10:00', '11:10', '12:20', '13:30', '15:00', '16:10', '17:20', '18:30', '19:40'];
  function rub(n) { return String(n).replace(/(\d)(?=\d{3}$)/, '$1\u00a0') + '\u00a0₽'; }
  function hesh(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 1540483477); return (h ^ h >>> 15) >>> 0; }
  function rabotaet(k, i) { return !vyh(i) && KTO[k].d.indexOf(data(i).getUTCDay()) > -1; }
  function svoboden(k, i, t, min) {
    if (min > 70) { var n = VR[VR.indexOf(t) + 1]; if (!n || !svoboden(k, i, n)) return false; }
    // занятость придумана: пример сайта
    if (!rabotaet(k, i)) return false; var m = +t.slice(0, 2) * 60 + +t.slice(3); if (i === 0 && m < chas + 40) return false;
    var tesno = 30 + (m > 1000 ? 26 : m < 660 ? 34 : 0) + ([0, 6].indexOf(data(i).getUTCDay()) > -1 ? 14 : 0) - Math.min(20, i * 2); return hesh(k + data(i).toISOString().slice(0, 10) + t) % 100 >= tesno;
  }
  function kogoVzyat(k, i, t, min) { if (k !== 'lyuboj') return svoboden(k, i, t, min) ? k : null; for (var b in KTO) if (svoboden(b, i, t, min)) return b; return null; }
  var pam = {}; function blizh(k, ot, min) { var a = k + ot + (min > 70); return pam[a] || (pam[a] = blizh0(k, ot, min)); }
  function blizh0(k, ot, min) { for (var i = ot; i < ot + 40; i++) for (var j = 0; j < VR.length; j++) { var b = kogoVzyat(k, i, VR[j], min); if (b) return { i: i, t: VR[j], k: b }; } return null; }
  function sklon(n, a, b, c) { var x = n % 100, y = n % 10; return x > 10 && x < 20 ? c : y === 1 ? a : y > 1 && y < 5 ? b : c; }
  function mm(n) { var v = .5 + .35 * n; return n < 3 ? String(Math.round(v * 10) / 10).replace('.', ',') : String(Math.round(v)); }

  /* ---------- что сказать про такую голову ---------- */
  var sovet = {};
  function prigovor(n) {
    var z, p, k, u = 'fejd', b, zhd = USL.fejd.s - n;
    if (n < 11) { b = blizh('lyuboj', zhd); z = n < 3 ? 'Только из кресла' : 'Форма держится'; p = (n < 3 ? 'Фейд живёт три недели.' : 'Виски ' + mm(n) + ' мм, переход ещё виден.') + ' Пора будет ' + chislo(b.i) + ', место можно занять сейчас.'; k = 'Записаться на ' + chislo(b.i); }
    else if (n < 17) { u = 'kant'; b = blizh('lyuboj', 0); z = 'Кант поплыл'; p = 'Шея и виски заросли, верх ещё в форме. Окантовка ' + rub(600) + ', 20 минут.'; k = 'Окантовка ' + kogda(b.i) + ' в ' + b.t; }
    else if (n < 29) { b = blizh('lyuboj', 0); z = 'Перехода уже нет'; p = 'Виски ' + mm(n) + ' мм, а были полмиллиметра. Пора: фейд ' + rub(1800) + ', час в кресле.'; k = 'Записаться ' + (b.i < 2 ? 'на ' + kogda(b.i) : kogda(b.i)) + ', ' + b.t; }
    else { u = 'vse'; b = blizh('lyuboj', 0, 90); z = n > 38 ? 'Вот теперь оброс' : 'Пора было вчера'; p = 'Виски ' + mm(n) + ' мм, борода живёт сама. Фейд и борода ' + rub(2600) + ', полтора часа.'; k = 'Записаться ' + (b.i < 2 ? 'на ' + kogda(b.i) : kogda(b.i)) + ', ' + b.t; }
    sovet = { usl: u, i: b.i, t: b.t };
    $('#pZ').textContent = z; $('#pT').textContent = p; $('#pK').textContent = k;
    $('#den').textContent = n; $('#denS').textContent = n ? sklon(n, 'день', 'дня', 'дней') + ' назад' : 'сегодня';
    polz.value = n; polz.setAttribute('aria-valuetext', n + ' ' + sklon(n, 'день', 'дня', 'дней') + ' после стрижки. ' + z);
    holst.setAttribute('aria-label', 'Мужчина в профиль, ' + n + ' ' + sklon(n, 'день', 'дня', 'дней') + ' после стрижки: ' + z.toLowerCase());
  }
  var pokazan = -1;
  function stavit(v, srazu) { cel = Math.max(0, Math.min(42, v)); var n = Math.round(cel); if (!srazu) cel = n; if (n !== pokazan) { pokazan = n; prigovor(n); } poshli(); }
  function tronul() { if (!trogal) { trogal = true; greb.classList.add('byl'); vseKadry(); } }

  /* палец и мышь: вбок ведёт дни, вверх и вниз листает страницу */
  var tyanut = false;
  function vesti(el, otnos) {
    var x0, y0, v0, id = null, resh = 0;
    function poX(x) { var r = $('.telo', greb).getBoundingClientRect(), p = parseFloat(getComputedStyle(greb).getPropertyValue('--ruch')) / 2; return (x - r.left - p) / (r.width - 2 * p) * 42; }
    el.addEventListener('pointerdown', function (e) { if (e.button) return; id = e.pointerId; x0 = e.clientX; y0 = e.clientY; v0 = cel; resh = 0; if (!otnos && e.pointerType === 'mouse') { resh = 1; tyanut = true; el.setPointerCapture(id); tronul(); stavit(poX(x0), true); polz.focus({ preventScroll: true }); e.preventDefault(); } });
    el.addEventListener('pointermove', function (e) { if (e.pointerId !== id) return; var dx = e.clientX - x0, dy = e.clientY - y0;
      if (!resh) { if (Math.abs(dx) < 5 && Math.abs(dy) < 5) return; if (Math.abs(dy) > Math.abs(dx) * 1.2) { id = null; return; } resh = 1; tyanut = true; try { el.setPointerCapture(id); } catch (er) {} tronul(); if (!otnos) v0 = Math.abs(poX(x0) - cel) < 5 ? cel : poX(x0); }
      stavit(otnos ? v0 + dx / Math.min(520, list.clientWidth) * 42 : v0 + (poX(e.clientX) - poX(x0)), true); });
    function konec(e) { if (e.pointerId !== id) return; if (!resh && !otnos && e.type === 'pointerup') { tronul(); tyanut = false; stavit(poX(e.clientX)); } id = null; if (tyanut) { tyanut = false; stavit(Math.round(cel)); } }
    el.addEventListener('pointerup', konec); el.addEventListener('pointercancel', konec);
  }
  vesti(greb, false); vesti(list, true);
  polz.addEventListener('input', function () { tronul(); stavit(+polz.value); });

  /* загрузка кадров: сначала два соседних с 24-м днём, остальные следом */
  function vzyat(k) { return img('img/d' + k + '.webp').then(function (i) { kadry[k] = i; if (G) { sloy(k); poshli(); } }); }
  var vse = 0; function vseKadry() { if (vse) return; vse = 1; [14, 35, 7, 42, 0].reduce(function (p, k) { return p.then(function () { return vzyat(k); }).catch(function () {}); }, Promise.resolve()); }
  prigovor(24); pokazan = 24;
  if (location.protocol !== 'file:') Promise.all([img('img/maska.webp'), vzyat(21), vzyat(28)]).then(function (r) { maskaI = r[0]; sobrat(); pechat(); $('.poster').style.visibility = 'hidden'; poshli(); setTimeout(vseKadry, 700); }).catch(function () {});
  var shir = innerWidth, tR; addEventListener('resize', function () { clearTimeout(tR); tR = setTimeout(function () { if (Math.abs(innerWidth - shir) > 1 || G && Math.abs(holst.offsetHeight * G.dpr - G.H) > 40) { shir = innerWidth; if (maskaI) { G = null; sobrat(); pechat(); } foto.forEach(function (f) { if (f._v) gotovo(f); }); } }, 180); });

  /* ---------- запись ---------- */
  var z = { usl: 'fejd', kto: 'lyuboj', i: null, t: null, s0: 0 }, F = $('#forma'), dDni = $('#dniZ'), dVr = $('#vremyaZ');
  function dniEst(i) { for (var j = 0; j < VR.length; j++) if (kogoVzyat(z.kto, i, VR[j], USL[z.usl].m)) return true; return false; }
  function risDni() {
    var h = '', i; for (i = z.s0; i < z.s0 + 14; i++) { var e = dniEst(i), x = data(i); h += '<label class="ch"><input type="radio" name="den" value="' + i + '"' + (e ? '' : ' disabled') + (i === z.i ? ' checked' : '') + ' aria-label="' + kogda(i) + (e ? '' : ', мест нет') + '"><span><small>' + KOR[x.getUTCDay()] + '</small>' + x.getUTCDate() + '</span></label>'; }
    dDni.innerHTML = h; $('#mesyac').textContent = chislo(z.s0) + ' – ' + chislo(z.s0 + 13); $('#ranshe').disabled = z.s0 < 1; $('#pozzhe').disabled = z.s0 > 41;
  }
  function risVr() {
    if (z.i === null) { dVr.innerHTML = ''; return; }
    dVr.innerHTML = VR.map(function (t) { var k = kogoVzyat(z.kto, z.i, t, USL[z.usl].m); return '<label class="ch"><input type="radio" name="vremya" value="' + t + '"' + (k ? '' : ' disabled') + (t === z.t ? ' checked' : '') + '><span>' + t + '</span></label>'; }).join('');
  }
  function sleduyushchaya() { return z.i === null ? null : z.i + USL[z.usl].s; }
  function itog() {
    var u = USL[z.usl], k = z.t ? kogoVzyat(z.kto, z.i, z.t, USL[z.usl].m) : null;
    $('#tV').textContent = k ? z.t : ''; $('#tK').textContent = k ? (kogda(z.i) + ', ' + KTO[k].u).replace(/^./, function (c) { return c.toUpperCase(); }) : 'Выберите время'; $('#tU').textContent = u.i + ', ' + rub(u.c);
    $('#otpr').textContent = k ? 'Занять ' + (z.i < 2 ? kogda(z.i) : chislo(z.i)) + ', ' + z.t : 'Записаться';
    $('#napT').textContent = z.i === null ? 'Напомнить, когда снова обрасту' : 'Напомнить, когда снова обрасту: ' + chislo(sleduyushchaya());
    z.k = k; $('#napP').textContent = k ? 'Придёт одно сообщение: «' + klientu().t + '»' : '';
    $('#srokT').textContent = u.i + ': ' + u.m + ' минут, хватает на ' + ({ 7: 'неделю', 14: 'две недели', 21: 'три недели', 35: 'пять недель' })[u.s] + '.';
  }
  function vse2() { risDni(); risVr(); itog(); }
  function podstavit(o) { // пришли с кнопки: услуга, барбер, день и время уже стоят
    if (o.usl) z.usl = o.usl; if (o.kto) z.kto = o.kto; var min = USL[z.usl].m, b = o.i != null && o.t && kogoVzyat(z.kto, o.i, o.t, min) ? { i: o.i, t: o.t } : blizh(z.kto, o.i || 0, min); z.i = b.i; z.t = b.t; z.s0 = Math.floor(b.i / 14) * 14;
    var r = $('input[name=usl][value=' + z.usl + ']', F); if (r) r.checked = true; r = $('input[name=kto][value=' + z.kto + ']', F); if (r) r.checked = true; vse2(); pravit();
  }
  F.addEventListener('change', function (e) {
    // у имени и телефона нет name: их не пересчитываем. Иначе надпись кнопки меняется прямо под пальцем, и Safari теряет нажатие
    var n = e.target.name; if (!n) return; if (n === 'usl') z.usl = e.target.value; if (n === 'kto') z.kto = e.target.value; var min = USL[z.usl].m; if (n === 'usl' || n === 'kto') { if (!(z.t && kogoVzyat(z.kto, z.i, z.t, min))) { var b = blizh(z.kto, z.i || 0, min); z.i = b.i; z.t = b.t; z.s0 = Math.floor(b.i / 14) * 14; } vse2(); }
    if (n === 'den') { z.i = +e.target.value; if (!z.t || !kogoVzyat(z.kto, z.i, z.t, min)) z.t = null; risVr(); $('#oVr').hidden = true; } if (n === 'vremya') { z.t = e.target.value; $('#oVr').hidden = true; } itog();
  });
  $('#ranshe').addEventListener('click', function () { z.s0 = Math.max(0, z.s0 - 14); risDni(); }); $('#pozzhe').addEventListener('click', function () { z.s0 += 14; risDni(); });
  function pravit() { $('#got').hidden = true; F.hidden = false; }
  var tel = $('#tel'), imya = $('#imya');
  tel.addEventListener('input', function () { var c = tel.value.replace(/\D/g, ''); if (!c) return; if (c[0] === '8') c = '7' + c.slice(1); if (c[0] !== '7') c = '7' + c; c = c.slice(0, 11); if (tel.selectionStart < tel.value.length) return; tel.value = '+7' + (c.length > 1 ? ' ' + c.slice(1, 4) : '') + (c.length > 4 ? ' ' + c.slice(4, 7) : '') + (c.length > 7 ? '-' + c.slice(7, 9) : '') + (c.length > 9 ? '-' + c.slice(9, 11) : ''); });
  function osh(p, o, ploho) { $(o).hidden = !ploho; if (p) p.setAttribute('aria-invalid', ploho); return ploho; }
  [[imya, '#oIm'], [tel, '#oTel']].forEach(function (q) { q[0].addEventListener('input', function () { osh(q[0], q[1], false); }); });
  function str(dl, a, b) { var t = document.createElement('dt'), v = document.createElement('dd'); t.textContent = a; v.textContent = b; dl.appendChild(t); dl.appendChild(v); }
  function klientu() { // что придёт клиенту, когда пора
    var s = sleduyushchaya(), k = z.k || kogoVzyat(z.kto, z.i, z.t, USL[z.usl].m), b = blizh(k, s + 1, USL[z.usl].m);
    return { s: s, t: ({ 7: 'Прошла неделя', 14: 'Прошло две недели', 21: 'Прошло три недели', 35: 'Прошло пять недель' })[USL[z.usl].s] + (z.usl === 'fejd' || z.usl === 'vse' ? ', виски уже 8 мм' : '') + '. ' + KTO[b.k].i + ' свободен ' + kogda(b.i) + ' в\u00a0' + b.t + '. Занять?' };
  }
  F.addEventListener('submit', function (e) {
    e.preventDefault(); var a = osh(null, '#oVr', !(z.t && z.i !== null)), b = osh(imya, '#oIm', imya.value.trim().length < 2), c = osh(tel, '#oTel', tel.value.replace(/\D/g, '').length !== 11);
    if (a || b || c) { (a ? $('input:not(:disabled)', dVr) || $('input:not(:disabled)', dDni) : b ? imya : tel).focus(); return; }
    var u = USL[z.usl], k = kogoVzyat(z.kto, z.i, z.t, USL[z.usl].m); z.k = k; var dl = $('#hoz'), nap = $('#nap').checked; dl.textContent = '';
    $('#hozZ').textContent = chislo(z.i) + ', ' + z.t;
    str(dl, 'Что', u.i + ', ' + rub(u.c)); str(dl, 'Барбер', KTO[k].i); str(dl, 'Клиент', imya.value.trim()); str(dl, 'Телефон', tel.value); if (trogal) str(dl, 'Стригся', pokazan + ' ' + sklon(pokazan, 'день', 'дня', 'дней') + ' назад'); str(dl, 'Пора снова', chislo(sleduyushchaya()) + (nap ? ', напоминание стоит' : ', без напоминания'));
    var q = klientu(); $('#klZ').textContent = 'А это придёт вам ' + chislo(q.s); $('#klT').textContent = imya.value.trim() + ', ' + q.t.charAt(0).toLowerCase() + q.t.slice(1); $('#kl').hidden = !nap; $('#neNap').hidden = nap; $('#napK').textContent = 'Напомнить ' + chislo(q.s);
    F.hidden = true; var g = $('#got'); g.hidden = false; g.focus({ preventScroll: true }); g.scrollIntoView({ behavior: tiho ? 'auto' : 'smooth', block: 'start' });
  });
  $('#napK').addEventListener('click', function () { $('#nap').checked = true; F.requestSubmit ? F.requestSubmit() : F.dispatchEvent(new Event('submit', { cancelable: true })); });
  $('#popravit').addEventListener('click', function () { pravit(); $('#zapis').scrollIntoView(); });
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-z]'); if (!a) return; var v = a.dataset.z;
    if (v === 'sovet') podstavit(sovet); else if (USL[v]) podstavit({ usl: v, kto: 'lyuboj' }); else if (KTO[v]) podstavit({ kto: v }); else podstavit({});
  });
  Object.keys(KTO).forEach(function (k) { var b = blizh(k, 0); $('[data-z=' + k + ']').textContent = 'Записаться ' + KTO[k].k; $('#bl-' + k).textContent = 'Ближайшее: ' + kogda(b.i) + ' в\u00a0' + b.t; });
  (function () { var b = blizh('lyuboj', 0); z.i = b.i; z.t = b.t; z.s0 = Math.floor(b.i / 14) * 14; vse2(); })();

  if (innerWidth > 999) $('#v1').open = true;

  /* нижняя кнопка: после первого экрана и до записи */
  var niz = $('.niz'), vid = { verh: true, zapis: false, podval: false };
  if ('IntersectionObserver' in window) { var io2 = new IntersectionObserver(function (e) { e.forEach(function (x) { vid[x.target.id] = x.isIntersecting; }); niz.classList.toggle('net', vid.verh || vid.zapis || vid.podval); }); ['verh', 'zapis', 'podval'].forEach(function (i) { io2.observe(document.getElementById(i)); }); }
})();
