/* Под лампой: связывает капот, расчёт и запись */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, koren = document.documentElement;
  var tiho = matchMedia('(prefers-reduced-motion:reduce)').matches;

  // ---------- Капот ----------
  var KR = { // краска в сцене и сила царапин: на светлой их почти не видно
    murena: { rgb: [.03, .275, .3], s: 1, t: 'На тёмно-зелёной видно почти каждую.' },
    asfalt: { rgb: [.2, .235, .275], s: .95, t: 'На тёмно-серой видно почти каждую.' },
    vishnya: { rgb: [.5, .045, .1], s: .9, t: 'На вишнёвой видно хорошо, особенно на солнце.' },
    koroleva: { rgb: [.5, .55, .6], s: .17, t: 'На серебристой царапины заметны меньше, а блеск пропадает так же.' }
  };
  var kap = $('kapot'), cv = $('holst'), krug = $('krug'), slova = $('slova'), F = null, rezhim = 'fonar', trogal = false, konec = false, pokazal = 0, gruz = true;
  function skazat(t) { if (slova.textContent !== t) slova.textContent = t; }
  function zapusk() {
    $('tyani').textContent = 'Капот загружается';
    var img = new Image(); img.onload = function () {
      if (F) return;
      F = window.Fonar(cv, { foto: img, naPol: naPol, srazu: tiho, snimok: /snimok/.test(location.search), propal: function () { kap.classList.remove('gotov'); F = null; } });
      window.__f = F; gruz = false; $('tyani').textContent = matchMedia('(hover:hover) and (pointer:fine)').matches ? 'Ведите мышкой' : 'Ведите пальцем';
      if (!F) { bezHolsta(); return; }
      cvet(false); if (rezhim === 'krug') vzyat('krug'); if (/snimok/.test(location.search)) krug.hidden = $('tyani').hidden = true;
      requestAnimationFrame(function () { requestAnimationFrame(function () { kap.classList.add('gotov'); }); });
    };
    img.onerror = bezHolsta; img.src = 'img/kapot.webp';
  }
  function bezHolsta() { // без WebGL: два готовых снимка, до и после
    gruz = false;     $('tyani').hidden = true; cv.remove(); skazat('Так лак выглядит под лампой: кольца из мелких царапин. Нажмите «Полировать».');
  }
  function cvet(skaz) {
    var k = document.querySelector('[name=kr]:checked').value; koren.dataset.kraska = k;
    if (F) F.cvet(KR[k].rgb, KR[k].s);
    if (skaz && !konec) skazat(KR[k].t + (rezhim === 'fonar' ? ' Проведите фонарём.' : ''));
    var m = document.querySelector('meta[name=theme-color]'); if (m) m.content = getComputedStyle(koren).getPropertyValue('--fon').trim();
  }
  document.querySelectorAll('[name=kr]').forEach(function (r) { r.addEventListener('change', function () { cvet(true); }); });

  function vzyat(chto) {
    rezhim = chto; $('bFonar').setAttribute('aria-pressed', chto === 'fonar'); $('bKrug').setAttribute('aria-pressed', chto === 'krug');
    kap.classList.toggle('tret', chto === 'krug' && !!F);
    if (gruz) { skazat('Капот ещё загружается, секунду.'); return; }
    if (!F) { $('kapotFoto').src = chto === 'krug' ? 'img/posle.webp' : 'img/start.webp'; skazat(chto === 'krug' ? 'После полировки свет отражается ровно, колец нет.' : 'До полировки: вокруг света кольца из мелких царапин.'); if (chto === 'krug') finish(); return; }
    if (chto === 'krug') { postavitKrug(); if (!konec) skazat('Водите пальцем по капоту, пока паутинка не исчезнет.'); }
    else skazat(konec ? 'Проведите ещё раз: паутинки нет, свет ровный.' : 'Паутинка на лаке: от щёток на мойке и сухой тряпки. В тени не видно, на солнце сразу.');
  }
  $('bFonar').onclick = function () { vzyat('fonar'); }; $('bKrug').onclick = function () { vzyat('krug'); };
  // сразу после движения по капоту браузер может проглотить нажатие, поэтому слушаем и отпускание пальца
  [['bFonar', 'fonar'], ['bKrug', 'krug']].forEach(function (k) { $(k[0]).addEventListener('pointerup', function (e) { if (e.pointerType !== 'mouse' && rezhim !== k[1]) vzyat(k[1]); }); });
  $('bZanovo').onclick = function () { konec = false; $('posle').hidden = true; if (F) F.zanovo(); vzyat('fonar'); };

  var R = .115;
  function postavitKrug() { // кольцо круга стоит там, где работает машинка
    if (!F) return; var p = F.naEkran(), r = cv.getBoundingClientRect(), d = R * 2 / F.vKadr(0, 0)[2] * .86;
    krug.style.width = krug.style.height = d + 'px'; krug.style.transform = 'translate(' + (p[0] - d / 2) + 'px,' + (p[1] - d / 2) + 'px)';
  }
  function finish() { konec = true; $('posle').hidden = false; }
  function naPol(d) {
    if (rezhim !== 'krug' || konec) return;
    var n = Math.round(d * 100); if (n > 2 && n < 72 && n !== pokazal) { pokazal = n; skazat('Убрано ' + n + ' % царапин. Полируйте дальше.'); }
    if (d >= .72) { // остаток снимает сам, свет встаёт на капот, в руке снова фонарь
      finish(); F.vsyo(); pal = null; posl = null; vzyat('fonar'); F.svet(.36, .6);
      skazat('Готово, проведите фонарём ещё раз. Одна царапина осталась: она глубокая, о\u00a0такой предупреждаем заранее.');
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
  kap.addEventListener('pointermove', function (e) { if (pal === e.pointerId) vesti(e, true); else if (e.pointerType === 'mouse' && pal === null) vesti(e, false); });
  function otpustil(e) {
    if (pal !== e.pointerId) return; pal = null; posl = null; if (!start) return;
    // быстрый смах вверх или вниз: человек листал страницу, помогаем ему
    var dx = e.clientX - start.x, dy = e.clientY - start.y, dt = e.timeStamp - start.t;
    if (e.type === 'pointerup' && e.pointerType !== 'mouse' && dt < 260 && Math.abs(dy) > 60 && Math.abs(dy) > 2 * Math.abs(dx)) scrollBy({ top: -dy * 3, behavior: tiho ? 'auto' : 'smooth' });
    else if (rezhim === 'fonar' && !konec && dt > 700) skazat('Куда ни посвети, везде царапины. Нажмите «Полировать» и уберите их.');
  }
  kap.addEventListener('pointerup', otpustil); kap.addEventListener('pointercancel', otpustil);
  cv.addEventListener('keydown', function (e) {
    var d = { ArrowLeft: [-.03, 0], ArrowRight: [.03, 0], ArrowUp: [0, -.03], ArrowDown: [0, .03] }[e.key]; if (!d || !F) return; e.preventDefault();
    F.svet(F.sost.cx + d[0], F.sost.cy + d[1]); if (rezhim === 'krug') { postavitKrug(); if (!konec) F.teret(F.sost.cx, F.sost.cy, R, .6); } kap.classList.add('trogal');
  });
  addEventListener('resize', function () { if (rezhim === 'krug') postavitKrug(); });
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
    $('summa').textContent = im.length ? 'от ' + rub(sum) : 'Выберите работу'; $('srok').textContent = !im.length ? '' : d ? dn(d) : 'от 2\u00a0часов, можно подождать';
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
  var h = ''; for (var i = 1; i <= 10; i++) { var t = den(i); h += '<label><input type="radio" name="den" value="' + i + '"' + (i === 1 ? ' checked' : '') + (i === 2 || i === 7 ? ' disabled' : '') + ' aria-label="' + slovo(t) + (i === 2 || i === 7 ? ', занято' : '') + '">' + (i === 2 || i === 7 ? 'занято' : DN[t.getDay()]) + '<b>' + t.getDate() + '</b></label>'; } $('dni').innerHTML = h;
  $('chasy').innerHTML = ['9:00', '11:00', '14:00', '17:00'].map(function (c, i) { return '<label><input type="radio" name="chas" value="' + c + '"' + (i ? '' : ' checked') + '>' + c + '</label>'; }).join('');
  function vybor() { return { d: +document.querySelector('[name=den]:checked').value, c: document.querySelector('[name=chas]:checked').value }; }
  function zabrat() {
    var el = $('zabrat'); if (!document.querySelector('[name=den]')) return; if (!rez.est) { el.textContent = 'Работу можно выбрать на месте, после осмотра.'; return; }
    var v = vybor(), pozdno = parseInt(v.c, 10) >= 14;
    if (!rez.d) { el.textContent = 'Заберёте в тот же день, после ' + (parseInt(v.c, 10) + 2) + ':00.'; return; }
    el.textContent = 'Заберёте ' + vden(den(v.d + rez.d - (pozdno ? 0 : 1))) + ', после ' + (pozdno ? '14:00' : '18:00') + '.';
  }
  $('forma').addEventListener('change', function (e) { if (/den|chas/.test(e.target.name)) zabrat(); });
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
