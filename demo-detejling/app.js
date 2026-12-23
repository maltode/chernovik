/* Под лампой: связывает капот, расчёт и запись */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, koren = document.documentElement;
  var tiho = matchMedia('(prefers-reduced-motion:reduce)').matches;

  // ---------- Капот ----------
  // краска в сцене, фон и буквы (те же, что в style.css) и сила царапин: на светлой их почти не видно
  function cv3(h) { return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16) / 255; }); }
  var KR = {
    murena: { rgb: [.025, .3, .325], fon: cv3('#04171A'), buk: cv3('#8DB5B1'), s: 1, t: 'На тёмно-зелёной видно почти каждую.' },
    pantera: { rgb: [.07, .077, .09], fon: cv3('#0A0C0F'), buk: cv3('#A3AFBA'), s: 1.05, t: 'На чёрной видно каждую.' },
    vishnya: { rgb: [.5, .05, .11], fon: cv3('#1A060B'), buk: cv3('#D09BA2'), s: .9, t: 'На вишнёвой видно хорошо, особенно на солнце.' },
    koroleva: { rgb: [.55, .61, .68], fon: cv3('#17202B'), buk: cv3('#B0C1D4'), s: .3, t: 'На серебристой царапины заметны меньше, а блеск пропадает так же.' }
  };
  var sek = $('osmotr'), kap = $('kapot'), cv = $('holst'), krug = $('krug'), slova = $('slova'), h1 = $('h1'), F = null, rezhim = 'fonar', trogal = false, konec = false, pokazal = 0, gruz = true;
  var DO = ['В тени все', 'машины', 'красивые'], PO = ['А эта', 'и на', 'свету'], snimok = /snimok/.test(location.search), shiroko = matchMedia('(min-width:1000px)'), mysh = matchMedia('(hover:hover) and (pointer:fine)').matches;
  function skazat(t) { if (slova.textContent !== t) slova.textContent = t; }
  function zagolovok(s) { [].forEach.call(h1.children, function (x, i) { x.textContent = s[i]; }); $('lidF').textContent = s === PO ? 'Паутинки нет, вывеска в лаке читается.' : 'А под лампой видно каждую царапину.'; if (F) { F.gotovo(s === PO); F.bukvy(); } }
  function mesto() { // где на экране лежит снимок капота, а где стена
    var s = sek.getBoundingClientRect(), z = kap.getBoundingClientRect(), Z = [z.left - s.left, z.top - s.top, z.width, z.height], w, y, v;
    if (shiroko.matches) { w = Z[2]; y = Z[1] - .16 * w * 1500 / 1080; v = s.height; return { P: [Z[0], y, w, w * 1500 / 1080], Z: Z, vys: v, fd: [-2, -1, Math.min(v, y + w * 1.389) - 170, Math.min(v, y + w * 1.389) - 10] }; }
    w = Z[2] / .87; y = Z[1] - .21 * w * 1500 / 1080; v = Z[1] + Z[3] + 110; return { P: [-.13 * w, y, w, w * 1500 / 1080], Z: Z, vys: v, fd: [Z[1] - 24, Z[1] + 56, Z[1] + Z[3] - 40, v - 16] };
  }
  function zapusk() {
    $('tyani').textContent = 'Капот загружается';
    var img = new Image(), sh = document.fonts && document.fonts.load ? document.fonts.load('40px Seymour', 'Под лампой') : Promise.resolve(); img.onload = function () {
      Promise.race([sh, new Promise(function (r) { setTimeout(r, 2500); })]).catch(function () { }).then(function () {
        if (F) return;
        window.Fonar(cv, { foto: img, h1: h1, sekciya: sek, mesto: mesto, shrift: 'Seymour, Golos, sans-serif', naPol: naPol, naSvet: function (x, y) { svetX = x; svetY = y; osvetit(); }, srazu: tiho, snimok: snimok, naUslugi: osvetit, propal: function () { sek.classList.remove('gotov'); F = null; } }, function (f) {
        F = window.__f = f; gruz = false; $('tyani').textContent = mysh ? 'Ведите мышкой по капоту' : 'Ведите пальцем по капоту';
        if (!F) { bezHolsta(); return; }
        cvet(false); if (rezhim === 'krug') vzyat('krug'); if (snimok) krug.hidden = $('tyani').hidden = true;
        sh.then(function () { if (F) F.bukvy(); }); setTimeout(function () { if (F) F.kadry([]); }, 1500); // шейдер услуг собираем заранее, пока смотрят капот
        requestAnimationFrame(function () { requestAnimationFrame(function () { sek.classList.add('gotov'); }); });
        });
      });
    };
    img.onerror = bezHolsta; img.src = matchMedia('(min-width:701px)').matches ? 'img/kapot-b.webp' : 'img/kapot.webp';
  }
  function bezHolsta() { // без WebGL: два готовых снимка, до и после
    gruz = false; $('tyani').hidden = true; cv.remove(); skazat('Так лак выглядит под лампой: кольца из мелких царапин. Нажмите «Полировать».');
  }
  function cvet(skaz) {
    var k = document.querySelector('[name=kr]:checked').value; koren.dataset.kraska = k;
    if (F) F.cvet(KR[k]);
    if (skaz && !konec) skazat(KR[k].t + (rezhim === 'fonar' ? ' Посветите.' : ''));
    var m = document.querySelector('meta[name=theme-color]'); if (m) m.content = getComputedStyle(koren).getPropertyValue('--fon').trim();
  }
  document.querySelectorAll('[name=kr]').forEach(function (r) { r.addEventListener('change', function () { cvet(true); }); });

  function vzyat(chto) {
    rezhim = chto; $('bFonar').setAttribute('aria-pressed', chto === 'fonar'); $('bKrug').setAttribute('aria-pressed', chto === 'krug');
    kap.classList.toggle('tret', chto === 'krug' && !!F);
    if (gruz) { skazat('Капот ещё загружается, секунду.'); return; }
    if (!F) { $('kapotFoto').src = chto === 'krug' ? 'img/posle.webp' : 'img/start.webp'; skazat(chto === 'krug' ? 'После полировки свет отражается ровно, колец нет.' : 'До полировки: вокруг света кольца из мелких царапин.'); if (chto === 'krug') finish(); return; }
    if (chto === 'krug') { postavitKrug(); if (!konec) skazat('Водите по капоту, пока паутинка не исчезнет и вывеска в лаке не станет чёткой.'); }
    else skazat(konec ? 'Посветите ещё раз: паутинки нет, свет ровный.' : 'Паутинка на лаке: от щёток на мойке и сухой тряпки. В тени не видно, на солнце сразу.');
  }
  $('bFonar').onclick = function () { vzyat('fonar'); }; $('bKrug').onclick = function () { vzyat('krug'); };
  // сразу после движения по капоту браузер может проглотить нажатие, поэтому слушаем и отпускание пальца
  [['bFonar', 'fonar'], ['bKrug', 'krug']].forEach(function (k) { $(k[0]).addEventListener('pointerup', function (e) { if (e.pointerType !== 'mouse' && rezhim !== k[1]) vzyat(k[1]); }); });
  $('bZanovo').onclick = function () { konec = false; $('posle').hidden = true; document.querySelector('.rezhim').hidden = false; zagolovok(DO); if (F) F.zanovo(); vzyat('fonar'); };

  var R = .105;
  function postavitKrug() { // кольцо круга стоит там, где работает машинка
    if (!F) return; var p = F.naEkran(), d = R * 2 / F.vKadr(0, 0)[2] * .86;
    krug.style.width = krug.style.height = d + 'px'; krug.style.transform = 'translate(' + (p[0] - d / 2) + 'px,' + (p[1] - d / 2) + 'px)';
  }
  function finish() { konec = true; $('posle').hidden = false; document.querySelector('.rezhim').hidden = true; zagolovok(PO); } // кнопка цены встаёт на место переключателя
  function naPol(d) {
    if (rezhim !== 'krug' || konec) return;
    var n = Math.round(d * 100); if (n > 2 && n < 72 && n !== pokazal) { pokazal = n; skazat('Убрано ' + n + ' % царапин. Полируйте дальше.'); }
    if (d >= .72) { // остаток снимает сам, свет встаёт на капот, в руке снова лампа
      finish(); F.vsyo(); pal = null; posl = null; vzyat('fonar'); F.svet(.7, .285);
      skazat('Готово, посветите ещё раз. Одна царапина осталась: она глубокая, о\u00a0такой предупреждаем заранее.');
    }
  }
  var pal = null, posl = null, start = null;
  function vesti(e, nazhat) {
    if (!F) return; var palec = e.pointerType !== 'mouse', p = F.vKadr(e.clientX, e.clientY - (palec ? 46 : 0)); // свет чуть выше пальца, чтобы палец его не закрывал
    F.svet(p[0], p[1]); if (rezhim === 'krug') postavitKrug();
    if (nazhat && rezhim === 'krug' && !konec) {
      var a = posl || p, dl = Math.hypot(p[0] - a[0], p[1] - a[1]), sh = Math.max(1, Math.ceil(dl / .03));
      for (var i = 1; i <= sh; i++) F.teret(a[0] + (p[0] - a[0]) * i / sh, a[1] + (p[1] - a[1]) * i / sh, R, .3); posl = p;
    }
    if (nazhat && !trogal) { trogal = true; kap.classList.add('trogal'); }
  }
  kap.addEventListener('pointerdown', function (e) { if (!F || e.button) return; pal = e.pointerId; posl = null; start = { x: e.clientX, y: e.clientY, t: e.timeStamp }; try { kap.setPointerCapture(pal); } catch (x) { } vesti(e, true); });
  kap.addEventListener('pointermove', function (e) { if (pal === e.pointerId) vesti(e, true); });
  sek.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse' && pal === null && (rezhim === 'fonar' || kap.contains(e.target))) vesti(e, false); }); // мышь водит лампу по всему боксу, и по буквам тоже
  function otpustil(e) {
    if (pal !== e.pointerId) return; pal = null; posl = null; if (!start) return;
    // быстрый смах вверх или вниз: человек листал страницу, помогаем ему
    var dx = e.clientX - start.x, dy = e.clientY - start.y, dt = e.timeStamp - start.t;
    if (e.type === 'pointerup' && e.pointerType !== 'mouse' && dt < 260 && Math.abs(dy) > 60 && Math.abs(dy) > 2 * Math.abs(dx)) scrollBy({ top: -dy * 3, behavior: tiho ? 'auto' : 'smooth' });
    else if (rezhim === 'fonar' && !konec && dt > 700) skazat('Куда ни посвети, везде царапины. Нажмите «Полировать» и уберите их.');
  }
  kap.addEventListener('pointerup', otpustil); kap.addEventListener('pointercancel', otpustil);
  kap.addEventListener('keydown', function (e) {
    var d = { ArrowLeft: [-.03, 0], ArrowRight: [.03, 0], ArrowUp: [0, -.03], ArrowDown: [0, .03] }[e.key]; if (!d || !F) return; e.preventDefault();
    F.svet(F.sost.cx + d[0], F.sost.cy + d[1]); if (rezhim === 'krug') { postavitKrug(); if (!konec) F.teret(F.sost.cx, F.sost.cy, R, .6); } kap.classList.add('trogal');
  });
  addEventListener('resize', function () { if (rezhim === 'krug') postavitKrug(); });

  // ---------- Та же лампа ниже по странице ----------
  // каждой надписи, фото и карточке говорим, где сейчас лампа; дальше светит CSS
  var svetX = null, svetY = 0, myX = null, myY = 0, vidno = [], ogon = 0, pyatno = $('svet');
  var predmety = [].slice.call(document.querySelectorAll('.b,.lit,[data-kadr]'));
  if ('IntersectionObserver' in window) { var io = new IntersectionObserver(function (z) { z.forEach(function (q) { var i = vidno.indexOf(q.target); if (q.isIntersecting && i < 0) vidno.push(q.target); else if (!q.isIntersecting && i >= 0) vidno.splice(i, 1); }); osvetit(); }, { rootMargin: '80px' }); predmety.forEach(function (p) { io.observe(p); }); } else vidno = predmety;
  function osvetit() { if (!ogon) ogon = requestAnimationFrame(function () {
    ogon = 0; var s = sek.getBoundingClientRect(), x, y;
    if (s.bottom > innerHeight * .55 && F && svetX !== null) { x = svetX + s.left; y = svetY + s.top; } // лампа над капотом
    else if (myX !== null) { x = myX; y = myY; } // на компьютере она в мышке
    else { x = innerWidth * .5; y = innerHeight * .42; } // на телефоне висит посередине, страница едет под ней
    pyatno.style.transform = 'translate(' + x + 'px,' + y + 'px)';
    var kd = [];
    vidno.map(function (p) { return p.getBoundingClientRect(); }).forEach(function (r, i) {
      var p = vidno[i]; if (p.dataset.kadr) { if (F && r.width > 1 && r.bottom > -40 && r.top < innerHeight + 40) kd.push(kadr(p, r, x, y)); return; }
      p.style.setProperty('--x', Math.round(x - r.left) + 'px'); p.style.setProperty('--y', Math.round(y - r.top) + 'px');
    });
    if (kd.length && F.kadry(kd)) kd.forEach(function (k) { k.cv.parentNode.classList.add('zhiv'); }); if (F && s.bottom > -40) F.vernut();
  }); }
  // услуги показаны на той же машине: холст поверх запасной картинки, лампа не выходит за край кадра
  function kadr(p, r, x, y) {
    if (!p.k) { var a = p.dataset.kadr.split(' ').map(Number); p.k = { rz: a[0], x: a[1], y: a[2], w: a[3], cv: document.createElement('canvas'), dol: p.classList.contains('konec') ? .3 : p.parentNode.tagName === 'FIGURE' ? .42 : .01 }; p.appendChild(p.k.cv); }
    var k = p.k; k.W = r.width; k.H = r.height; k.lx = Math.max(r.width * .16, Math.min(r.width * .84, x - r.left)); k.ly = Math.max(r.height * .16, Math.min(r.height * .6, y - r.top));
    return k;
  }
  addEventListener('scroll', osvetit, { passive: true }); addEventListener('resize', osvetit);
  if (mysh) document.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') { myX = e.clientX; myY = e.clientY; osvetit(); } }, { passive: true });
  osvetit();
  if (window.Fonar) zapusk(); else bezHolsta();

  // ---------- Расчёт ----------
  // часы: рабочее время; цены по трём размерам. Источники в отчёте 465
  var U = [
    { k: 'mojka', n: 'Мойка', p: 'кузов в три фазы и салон', c: [3000, 3500, 4500], d: 0, ch: 2 },
    { k: 'pol', n: 'Полировка', p: 'убираем паутинку и мелкие царапины', c: [18000, 21000, 24000], d: 2, vkl: 1 },
    { k: 'ker', n: 'Керамика', p: 'один слой на кузов', c: [12000, 15000, 17000], d: 1 },
    { k: 'pl', n: 'Плёнка', p: 'полиуретан на переднюю часть, фары, пороги', c: [60000, 65000, 70000], d: 2 },
    { k: 'him', n: 'Химчистка', p: 'весь салон, кресла снимаем', c: [14000, 17000, 20000], d: 2 }
  ];
  var RAZ = ['легковую', 'кроссовер', 'большую машину'];
  function rub(n) { return String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0') + '\u00a0₽'; }
  function dn(n) { return n + '\u00a0' + (n === 1 ? 'день' : n < 5 ? 'дня' : 'дней'); }
  $('uslugi').innerHTML = U.map(function (u) { return '<li><label><input type="checkbox" value="' + u.k + '"' + (u.vkl ? ' checked' : '') + '><i></i><span><b>' + u.n + '</b><small>' + u.p + ', ' + (u.d ? dn(u.d) : 'от 2\u00a0часов') + '</small></span><em></em></label></li>'; }).join('');
  var polya = [].slice.call($('uslugi').querySelectorAll('input')), rez = {};
  var tolko = false; // нажали на мойку, когда она уже входит
  polya[0].addEventListener('change', function () { tolko = false; if (polya.slice(1).some(function (x) { return x.checked; })) { this.checked = false; tolko = true; } });
  polya.slice(1).forEach(function (x) { x.addEventListener('change', function () { tolko = false; }); });
  var sam = false; // полировку к керамике поставили мы, а не человек
  polya[2].addEventListener('change', function () { if (this.checked && !polya[1].checked) polya[1].checked = sam = true; else if (!this.checked && sam) polya[1].checked = sam = false; });
  polya[1].addEventListener('change', function () { sam = false; });
  function schet() {
    var r = +document.querySelector('[name=raz]:checked').value, sum = 0, d = 0, im = [], vz = {};
    polya.forEach(function (x) { vz[x.value] = x.checked; });
    var bolshe = vz.pol || vz.ker || vz.pl || vz.him;
    U.forEach(function (u, i) {
      var em = polya[i].parentNode.querySelector('em'), dar = u.k === 'mojka' && bolshe;
      em.textContent = dar ? 'входит' : 'от ' + rub(u.c[r]);
      if (u.k === 'mojka') { polya[i].parentNode.classList.toggle('dar', !!bolshe); polya[i].parentNode.querySelector('small').textContent = dar ? 'кузов моем перед любой работой' : u.p + ', от 2\u00a0часов'; }
      if (vz[u.k] || dar) { if (!dar) sum += u.c[r]; im.push(dar ? 'мойка кузова' : u.n.toLowerCase()); }
      if (vz[u.k]) d += u.d;
    });
    if (vz.him && d > 2) d -= 1; // салон начинают, пока сохнет кузов
    rez = { sum: sum, d: d, im: im, r: r, est: !!im.length };
    $('summa').innerHTML = im.length ? 'от ' + rub(sum).replace('₽', '<small>₽</small>') : 'Выберите работу'; $('srok').textContent = !im.length ? '' : d ? dn(d) : 'от 2\u00a0часов, можно подождать';
    $('chto').textContent = im.length ? 'За ' + RAZ[r] + ': ' + im.join(', ') + '.' : 'Отметьте, что нужно сделать.';
    var s = $('sovet');
    if (tolko) {
      s.hidden = false; s.innerHTML = 'Мойка кузова уже входит. Нужна только мойка, с уборкой салона?<button type="button" class="tiho">Оставить только мойку, от ' + rub(U[0].c[r]) + '</button>';
      s.querySelector('button').onclick = function () { polya.forEach(function (x, i) { x.checked = !i; }); tolko = sam = false; schet(); };
    } else if (sam && vz.ker && vz.pol) {
      s.hidden = false; s.innerHTML = 'Полировку добавили сами: керамику кладут на отполированный лак, иначе царапины останутся под ней.<button type="button" class="tiho">Машина новая, решим на осмотре</button>';
      s.querySelector('button').onclick = function () { polya[1].checked = sam = false; schet(); };
    } else s.hidden = true;
    zabrat();
  }
  polya.concat([].slice.call(document.querySelectorAll('[name=raz]'))).forEach(function (x) { x.addEventListener('change', schet); });

  // ---------- Запись ----------
  var DN = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'], DP = ['воскресенье', 'понедельник', 'вторник', 'среду', 'четверг', 'пятницу', 'субботу'], MS = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  function den(i) { // i-й рабочий день от сегодня, 31 декабря, 1 и 2 января отдыхаем
    var t = new Date(); t.setHours(12, 0, 0, 0); while (i > 0) { t.setDate(t.getDate() + 1); var m = t.getMonth(), d = t.getDate(); if (!((m === 11 && d === 31) || (m === 0 && d < 3))) i--; } return t;
  }
  function vden(t) { return (t.getDay() === 2 ? 'во ' : 'в ') + slovo(t); }
  function slovo(t) { return DP[t.getDay()] + ', ' + t.getDate() + ' ' + MS[t.getMonth()]; }
  var h = ''; for (var i = 1; i <= 10; i++) { var t = den(i); h += '<label><input type="radio" name="den" value="' + i + '"' + (i === 1 ? ' checked' : '') + (i === 2 || i === 7 ? ' disabled' : '') + ' aria-label="' + slovo(t) + (i === 2 || i === 7 ? ', занято' : '') + '">' + (i === 2 || i === 7 ? 'занято' : DN[t.getDay()] + (t.getDate() === 3 && t.getMonth() === 0 ? ', янв' : '')) + '<b>' + t.getDate() + '</b></label>'; } $('dni').innerHTML = h;
  $('chasy').innerHTML = ['9:00', '11:00', '14:00', '17:00'].map(function (c, i) { return '<label><input type="radio" name="chas" value="' + c + '"' + (i ? '' : ' checked') + '>' + c + '</label>'; }).join('');
  function vybor() { return { d: +document.querySelector('[name=den]:checked').value, c: document.querySelector('[name=chas]:checked').value }; }
  function zabrat() {
    if (document.querySelector('[name=den]')) { $('zDen').textContent = den(vybor().d).getDate() + '-го'; }
    $('vybrano').textContent = rez.est ? rez.im.join(', ').replace(/^./, function (c) { return c.toUpperCase(); }) + ' за ' + RAZ[rez.r] + ': от ' + rub(rez.sum) : 'Осмотр под лампой: работу и цену решим на месте.';
    var el = $('zabrat'); if (!document.querySelector('[name=den]')) return; if (!rez.est) { el.textContent = 'Работу можно выбрать на месте, после осмотра.'; return; }
    var v = vybor(), pozdno = parseInt(v.c, 10) >= 14;
    if (!rez.d) { el.textContent = 'Заберёте в тот же день, после ' + (parseInt(v.c, 10) + 2) + ':00.'; return; }
    el.textContent = 'Заберёте ' + vden(den(v.d + rez.d - (pozdno ? 0 : 1))) + ', после ' + (pozdno ? '14:00' : '18:00') + '.';
  }
  function nadDnyom() { // лампа висит над выбранным днём
    var l = document.querySelector('[name=den]:checked').parentNode, g = $('dni').parentNode, n = $('nad'), a = l.getBoundingClientRect(), b = g.getBoundingClientRect(), v = $('dni').getBoundingClientRect().top;
    n.style.width = a.width + 'px'; n.style.top = v - b.top - 26 + 'px'; n.style.setProperty('--dl', a.top - v + 21 + 'px'); n.style.transform = 'translateX(' + (a.left - b.left) + 'px)';
  }
  $('forma').addEventListener('change', function (e) { if (/den|chas/.test(e.target.name)) { zabrat(); nadDnyom(); } });
  if ('ResizeObserver' in window) new ResizeObserver(nadDnyom).observe($('dni')); else nadDnyom();
  $('forma').addEventListener('submit', function (e) {
    e.preventDefault(); var tel = $('fTel'), o = $('oshibka'), cif = tel.value.replace(/\D/g, '');
    if (cif.length < 10) { o.textContent = 'Не хватает цифр в телефоне.'; o.hidden = false; tel.setAttribute('aria-invalid', 'true'); tel.focus(); return; }
    o.hidden = true; tel.removeAttribute('aria-invalid'); var v = vybor(), m = $('fMash').value.trim();
    $('gTekst').textContent = (m ? m + ': ждём ' : 'Ждём ') + vden(den(v.d)) + ', в ' + v.c + '.\n' + (rez.est ? rez.im.join(', ').replace(/^./, function (c) { return c.toUpperCase(); }) + ': от ' + rub(rez.sum) + '.\n' : '') + $('zabrat').textContent + '\nПозвоним и подтвердим день.';
    $('forma').hidden = true; $('gotovo').hidden = false; $('gotovo').focus({ preventScroll: true }); $('gotovo').scrollIntoView({ block: 'center', behavior: tiho ? 'auto' : 'smooth' });
  });
  $('bEshchyo').onclick = function () { $('gotovo').hidden = true; $('forma').hidden = false; };
  schet();

  document.querySelectorAll('[data-primer]').forEach(function (k) { k.onclick = function () { var p = k.closest('div').querySelector('[role=status]') || k.closest('div').nextElementSibling; p.textContent = k.dataset.primer; }; });
})();
