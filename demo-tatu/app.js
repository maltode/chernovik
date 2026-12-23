// «Зелёное мыло»: примерка эскиза на руке, цена и запись. Без библиотек, данные и фото никуда не уходят.
(() => {
  const $ = id => document.getElementById(id), NB = '\u00a0';
  const cl = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, gl = x => (x = cl(x, 0, 1), x * x * (3 - 2 * x));
  const rub = n => String(n).replace(/\B(?=(\d{3})+$)/g, NB) + NB + '₽', ch = n => String(n).replace('.', ',');
  const chasov = n => { const c = n % 1 ? 'часа' : n % 10 === 1 && n % 100 !== 11 ? 'час' : n % 10 > 1 && n % 10 < 5 && (n < 10 || n > 20) ? 'часа' : 'часов'; return ch(n) + NB + c; };
  const tiho = matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- эскизы и мастера: всё, что студия поменяет под себя ---------- */
  const CHAS = 3500, MINIMUM = 4000;
  // a: ширина к высоте, k: часов на см², min: с какого размера рисунок не слипнется, d: размер при выборе
  const E = {
    zmeya: { n: 'Змея', a: .476, k: .032, min: 10, d: 11, m: 'gosha', melko: 'чешуя сольётся', krupno: 'рисунок всё ещё читается' },
    motylyok: { n: 'Мотылёк', a: 1.404, k: .046, min: 7, d: 8.5, m: 'taya', melko: 'точки сольются', krupno: 'узор на крыльях останется' },
    buket: { n: 'Букет', a: .531, k: .026, min: 9, d: 11, m: 'nika', melko: 'лепестки сольются', krupno: 'лепестки не слипнутся' },
    gory: { n: 'Горы', a: 1, k: .042, min: 6.5, d: 8, m: 'taya', melko: 'ёлки сольются', krupno: 'ёлки останутся ёлками' },
    slovo: { n: 'Надпись', a: 2.6, k: .03, min: 4, d: 8, m: 'nika', melko: 'буквы сольются', krupno: 'буквы прочитает любой' }
  };
  const M = { gosha: 'Гоша', nika: 'Ника', taya: 'Тая' };
  // где на руке и насколько больно: s сантиметры от запястья, t вбок (к сгибу плюс)
  const mesto = (s, t) => s < 3.5 ? ['Запястье', 4] : s < 22 ? ['Предплечье', 2] : s < 25.5 ? ['Ближе к локтю', 3] : s < 33 ? (t > -.6 ? ['Сгиб локтя', 5, 1] : ['Локоть', 5, 1]) : s < 43 ? ['Плечо изнутри', 3] : ['У подмышки', 4];
  const BOL = ['', 'почти не больно', 'терпимо', 'побольнее', 'больно', 'очень больно'];

  const POLOSA = {L:[[331.9,784.3],[335.5,812.1],[341.3,850.2],[344.8,891.3],[342.1,933.6],[333.4,976.9],[321.1,1020.6],[307.7,1064.4],[294.6,1108.2],[282.2,1152.2],[270.6,1196.2],[259.9,1240.4],[249.4,1284.6],[238.8,1328.8],[228.1,1373.0],[217.5,1417.3],[207.0,1461.5],[196.5,1505.7],[186.4,1550.0],[176.8,1594.4],[167.6,1638.8],[158.4,1683.5],[148.3,1731.0],[135.0,1791.5],[119.8,1871.9],[113.8,1956.9],[128.5,2027.3],[165.8,2081.5],[222.3,2131.7],[304.8,2196.5],[401.4,2269.2],[469.3,2316.7],[508.7,2340.5],[541.0,2357.9],[572.8,2374.5],[604.6,2391.2],[636.3,2408.0],[668.2,2424.5],[700.4,2440.1],[732.7,2455.4],[764.9,2470.9],[797.3,2486.0],[830.2,2500.0],[863.4,2513.2],[896.9,2525.6],[930.6,2537.3],[962.6,2548.0],[986.5,2555.6]],R:[[625.1,788.2],[608.8,823.0],[594.2,869.9],[585.8,919.0],[579.2,967.0],[571.4,1012.9],[563.0,1057.7],[554.1,1102.2],[544.5,1146.5],[533.8,1190.7],[522.7,1234.8],[512.4,1279.1],[503.8,1323.6],[496.8,1368.4],[491.2,1413.4],[487.0,1458.6],[485.2,1504.1],[485.6,1550.0],[486.8,1596.0],[488.6,1642.1],[490.9,1688.3],[493.0,1734.5],[494.9,1781.4],[497.0,1830.5],[500.0,1878.0],[505.5,1912.4],[514.9,1931.0],[529.8,1942.9],[550.6,1954.7],[572.8,1965.4],[594.1,1973.8],[620.7,1983.5],[652.3,1996.2],[685.1,2010.1],[717.8,2024.6],[750.1,2039.9],[782.3,2055.6],[814.6,2070.9],[847.2,2085.6],[879.9,2100.0],[912.8,2113.9],[946.3,2126.3],[980.8,2136.3],[1016.4,2143.9],[1052.7,2149.5],[1089.5,2153.6],[1124.5,2157.1],[1150.3,2160.0]],s:[0.0,0.74,1.74,2.79,3.84,4.9,5.95,7.01,8.07,9.13,10.19,11.25,12.3,13.36,14.41,15.46,16.52,17.57,18.63,19.68,20.74,21.8,22.9,24.18,25.68,27.07,28.14,29.12,30.27,31.77,33.43,34.72,35.65,36.49,37.32,38.15,38.99,39.82,40.65,41.48,42.31,43.14,43.98,44.81,45.65,46.49,47.29,47.88],w:[6.82,6.36,5.9,5.64,5.57,5.6,5.69,5.8,5.88,5.92,5.93,5.94,5.99,6.07,6.19,6.34,6.55,6.8,7.07,7.34,7.61,7.87,8.15,8.47,8.84,9.17,9.26,9.06,8.67,8.23,8.2,8.51,8.67,8.76,8.81,8.84,8.87,8.9,8.92,8.95,8.99,9.05,9.16,9.29,9.47,9.66,9.84,9.96]};
  const ruka = new Telo(POLOSA, 1687, 3025);
  const st = { e: 'zmeya', a: E.zmeya.a, s: 12.4, t: .1, ug: 0, dl: 11, slovo: 'Соня', foto: null, T: 2, cel: null, igra: false, telo: ruka, risunok: null, viden: true, p: 0 };
  const razm = () => st.a > 1 ? { w: st.dl, h: st.dl / st.a } : { w: st.dl * st.a, h: st.dl };
  const minR = () => st.e === 'slovo' ? Math.max(3, Math.round([...st.slovo].length * 1.7) / 2) : E[st.e].min;
  const raschyot = () => { const r = razm(), c = Math.max(1, Math.round((.5 + r.w * r.h * E[st.e].k) * 2) / 2), cena = Math.max(MINIMUM, c * CHAS); return { c, cena, seans: c > 9 ? 3 : c > 5 ? 2 : 1, m: M[E[st.e].m] }; };
  const gde = () => st.foto ? ['На вашем фото', 0] : mesto(st.s, st.t);
  const cm = () => ch(Math.round(st.dl * 2) / 2) + NB + 'см';
  const imya = () => st.e === 'slovo' ? `Надпись «${st.slovo}»` : E[st.e].n;

  /* ---------- страница: цена, место, советы ---------- */
  const bylo = {}, pisat = (id, v) => { if (bylo[id] !== v) { bylo[id] = v; $(id).textContent = v; } };
  const tochki = [...$('bolT').children];
  let klyuch = '';
  const tablo = () => {
    const g = gde(), kl = [st.e, st.a.toFixed(3), st.dl, g[0], !!st.foto, st.slovo].join(); snimokNado = true; if (kl === klyuch) return; klyuch = kl;   // при ведении пальцем пишем в страницу, только когда что-то поменялось
    const r = raschyot(), malo = st.dl < minR() - .01, ot = st.foto ? '≈' + NB : '';
    pisat('cena', ot + rub(r.cena)); pisat('chasy', chasov(r.c) + (r.seans > 1 ? `, ${r.seans} сеанса` : ', один сеанс')); pisat('master', `Мастер ${r.m}`); pisat('cm', cm()); pisat('razmerCm', cm());
    pisat('bol', g[1] ? `${g[0]}: ${BOL[g[1]]}, ${g[1]}${NB}из${NB}5` : 'Больно ли, зависит от места. Мастер подскажет'); $('bolT').hidden = !g[1]; tochki.forEach((e, i) => e.classList.toggle('da', i < g[1]));
    const s = malo ? `Мелко: ${E[st.e].melko}. Нужно от ${ch(minR())}${NB}см` : g[2] ? 'На сгибе рисунок стирается, сдвиньте' : st.foto ? 'Фото остаётся в телефоне, мы его не видим' : r.seans > 1 ? 'Между сеансами три недели' : 'Точную цену назовёт мастер';
    pisat('sovet', s); $('sovet').classList.toggle('vazhno', malo || !!g[2]); $('lotok1').classList.toggle('malo', malo);
    pisat('shCena', rub(r.cena)); $('razmer').value = st.dl;
    pisat('bIm', `${imya()}, ${cm()}`); pisat('bGde', g[0]); pisat('bKak', `${chasov(r.c)}, мастер ${r.m}`); pisat('bCena', ot + rub(r.cena)); pisat('otpr', r.seans > 1 ? 'Записаться на первый сеанс' : 'Записаться');
    $('ramka').setAttribute('aria-label', `${imya()}, ${cm()}, ${g[0]}. Стрелки двигают, плюс и минус меняют размер, скобки поворачивают`);
    stadiya();
  };
  const hodKn = [...$('hod').children], ZN = { igr: 'M7 4l13 8-13 8z', pau: 'M6 4h4v16H6zM14 4h4v16h-4z', zan: 'M12 5V1L6 6l6 5V7a6 6 0 1 1-6 6H4a8 8 0 1 0 8-8z' };
  const stadiya = () => {
    const T = st.T, malo = st.dl < minR() - .01, r = raschyot();
    const [a, b] = !st.smotrel && T === 2 ? ['От трафарета до 10 лет'.replace('10 ', '10' + NB), 'С' + NB + 'годами линии толстеют, проверьте размер'] : T < .02 ? ['Трафарет', 'Лёг криво? Сотрём и переведём ещё раз'] : T < .999 ? ['Сеанс', `Работает ${r.m}, ${chasov(r.c)} с перерывами`] : T < 1.15 ? ['Готово', 'Краснота пройдёт за пару дней'] : T < 1.95 ? ['Заживает', 'Две недели мыть и мазать'] : T < 2.05 ? ['Зажила', malo ? `Пока всё чётко, но при ${cm()} линиям тесно` : 'Такой она станет через месяц'] : T < 2.98 ? ['Идут годы', 'Линии понемногу становятся толще'] : ['Через 10 лет', malo ? `При ${cm()} ${E[st.e].melko.replace('сольётся', 'слилась').replace('сольются', 'слились')}. Нужно от ${ch(minR())}${NB}см` : `При ${cm()} ${E[st.e].krupno}`];
    pisat('stIm', a); pisat('stTekst', b);
    const z = [1, cl(T, 0, 1), cl(T - 1, 0, 1), cl(T - 2, 0, 1)]; const shag = T < .02 ? 0 : T < 1.15 ? 1 : T < 2.05 ? 2 : 3; const s0 = !st.smotrel && T === 2; hodKn.forEach((k, i) => { const tut = !s0 && shag === i; k.firstChild.style.setProperty('--z', s0 ? 0 : z[i].toFixed(3)); k.classList.toggle('tut', tut); k.setAttribute('aria-pressed', tut); });
    const kon = T > 2.99, s = st.igra ? 'Пауза' : st.pauza ? 'Дальше' : kon ? 'Заново' : 'Начать'; pisat('igraT', s); $('igraZn').setAttribute('d', st.igra ? ZN.pau : kon && !st.pauza ? ZN.zan : ZN.igr);
  };

  /* ---------- камера: где стоит рука на экране ---------- */
  const stol = $('stol'), prim = $('primerka'), ek2 = $('ekran2'), ramka = $('ramka'), svet = $('svet'), ten = $('ten'), eskiz = $('eskiz'), rImg = $('rukaImg');
  // лампа: пятно света на стене и тень вокруг эскиза. Рисуем один раз в маленький холст, дальше только двигаем
  const pyatno = (h, f) => { const g = h.getContext('2d'), n = h.width, d = g.createImageData(n, n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const r = Math.hypot(x + .5 - n / 2, y + .5 - n / 2) / (n / 2), c = f(r); d.data.set([c[0], c[1], c[2], c[3] + Math.random()], (y * n + x) * 4); } g.putImageData(d, 0, 0); };
  pyatno(svet, r => [150, 190, 168, 44 * (1 - gl(r)) ** 2]); pyatno(ten, r => [7, 11, 9, 128 * gl((r - .13) / .42)]);
  const kam = { x: 0, y: 0, z: 1, cx: 0, cy: 0 }, fok = { x: 0, y: 0 }; let W = 0, H = 0, A = null, B = null, shir = false;
  const mesta = () => { // свободное место на обоих экранах, без прокрутки
    W = stol.clientWidth; H = stol.clientHeight; shir = innerWidth >= 900; const o = prim.getBoundingClientRect(), r = id => { const q = $(id).getBoundingClientRect(); return { t: q.top - o.top, b: q.bottom - o.top, r: q.right }; }, h2 = ek2.offsetTop;
    if (shir) { const x0 = r('lotok1').r + 24, zg = id => st.foto ? Math.max(x0, $(id).firstElementChild.getBoundingClientRect().right + 32) : x0; A = { x0: zg('vstup'), x1: W, y0: 40, y1: innerHeight - 24 }; B = { x0: zg('vstup2'), x1: W, y0: 88, y1: innerHeight - 40 }; }   // своё фото может быть светлым: не заходит под заголовок
    else { A = { x0: 0, x1: W, y0: r('vstup').b + (st.foto ? 10 : W < 600 ? -14 : 8), y1: r('lotok1').t - 20 }; B = { x0: 0, x1: W, y0: r('vstup2').b - h2 + 20, y1: r('lotok2').t - h2 }; }
  };
  const masA = () => { const w = A.x1 - A.x0, h = A.y1 - A.y0; if (st.foto) return Math.max(w / st.telo.W, h / st.telo.H); return (shir ? h * .24 : Math.min(w * .47 / 344, Math.max(.3, (h - 26) / 473)) * 344) / 344; };
  const kamera = () => {
    const p = gl(st.p), T = st.telo, tz = T.vXY(st.s, st.t), a = { cx: lerp(A.x0, A.x1, st.foto ? .5 : shir ? .36 : W < 600 ? .55 : .5), cy: (A.y0 + A.y1) / 2, z: masA(), x: fok.x, y: fok.y };
    if (st.p < .3) st.baza = st.dl; const kr = Math.max(1, (st.baza || st.dl) / st.dl), r = razm(), u = T.ugol(st.s) + st.ug, m = T.masht(st.s) * kr, c = Math.abs(Math.cos(u)), s = Math.abs(Math.sin(u)), bw = (r.w * c + r.h * s) * m, bh = (r.w * s + r.h * c) * m;
    const b = { cx: (B.x0 + B.x1) / 2, cy: (B.y0 + B.y1) / 2, z: Math.min((B.x1 - B.x0) * .84 / bw, (B.y1 - B.y0) * .94 / bh, 3), x: tz[0], y: tz[1] };
    kam.z = Math.exp(lerp(Math.log(a.z), Math.log(b.z), p)); for (const k of ['cx', 'cy', 'x', 'y']) kam[k] = lerp(a[k], b[k], p);
    if (st.foto) { const w = (A.x1 - A.x0) / 2 / kam.z, h = (A.y1 - A.y0) / 2 / kam.z; if (p < .5) { kam.x = T.W < 2 * w ? T.W / 2 : cl(kam.x, w, T.W - w); kam.y = T.H < 2 * h ? T.H / 2 : cl(kam.y, h, T.H - h); } }
    else { kam.x = Math.min(kam.x, T.W - (W - kam.cx) / kam.z); kam.y = Math.min(kam.y, T.H - (H - kam.cy) / kam.z); }
  };
  const naEkran = (x, y) => [(x - kam.x) * kam.z + kam.cx, (y - kam.y) * kam.z + kam.cy], naList = (x, y) => [(x - kam.cx) / kam.z + kam.x, (y - kam.cy) / kam.z + kam.y];
  const sledit = dt => { // камера подъезжает, когда эскиз уходит от середины
    const q = st.telo.vXY(st.s, st.t), z = masA(), mx = (A.x1 - A.x0) * (shir ? .26 : tyan ? .1 : .04) / z, my = (A.y1 - A.y0) * (shir ? .3 : tyan ? .15 : .04) / z, k = 1 - Math.exp(-dt * (tyan ? 3.2 : 7)); let d = 0;
    for (const [c, i, m] of [['x', 0, mx], ['y', 1, my]]) { const v = q[i] - fok[c], l = Math.abs(v) - m; if (l > .5) { const s = Math.sign(v) * l * k; fok[c] += s; d += Math.abs(s); } } return d > .05;
  };

  /* ---------- рисуем ---------- */
  let R = null, dpr = 1, nado = true, rab = false, pt = 0, snimokNado = true, sred = 16;
  const stil = (k, v, f) => { if (bylo['~' + k] !== v) { bylo['~' + k] = v; f(v); } };
  const mestoRamki = () => {
    const r = razm(), m = st.telo.masht(st.s) * kam.z, q = naEkran(...st.telo.vXY(st.s, st.t)), u = st.telo.ugol(st.s) + st.ug, w = r.w * m, h = r.h * m, tr = `translate(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px) rotate(${u.toFixed(4)}rad) translate(-50%,-50%)`;
    const lam = `translate(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px) translate(-50%,-50%) scale(${(1 + gl(st.p) * .5).toFixed(3)})`; svet.style.transform = ten.style.transform = lam; ten.style.opacity = st.foto ? 0 : 1;
    const vid = st.p < .3; ramka.classList.toggle('net', !vid); if (vid) { ramka.classList.toggle('mal', h < 120 || w < 60); stil('w', Math.round(w) + 'px', v => ramka.style.width = v); stil('h', Math.round(h) + 'px', v => ramka.style.height = v); ramka.style.transform = tr; stil('u', u.toFixed(2) + 'rad', v => ramka.style.setProperty('--u', v));
      const mal = h < 120 || w < 60, X = w / 2 + (mal ? 34 : 0), Y = h / 2 + (mal ? 22 : 0), c = Math.cos(u), s = Math.sin(u), ux = q[0] + X * c - Y * s, uy = q[1] + X * s + Y * c;   // уголок с размером не уходит за край экрана
      stil('px', Math.round(cl(ux, 56, W - 56) - ux) + 'px', v => ramka.style.setProperty('--px', v)); stil('py', Math.round(cl(uy, 90, A.y1 + (shir ? 0 : -6)) - uy) + 'px', v => ramka.style.setProperty('--py', v)); }
    if (R) return;                                    // без WebGL то же самое делают обычные картинки
    const k = st.telo.masht(st.s), v = st.telo.vXY(st.s, st.t), T = st.T, g = gl(T - 2), e = eskiz.style; e.width = (r.w * k).toFixed(1) + 'px'; e.height = (r.h * k).toFixed(1) + 'px'; e.transform = `translate(${v[0].toFixed(1)}px,${v[1].toFixed(1)}px) rotate(${u.toFixed(4)}rad) translate(-50%,-50%)`;
    e.setProperty('--nab', cl(T, 0, 1).toFixed(3)); e.setProperty('--t1', T < 1.5 ? '#0C0C10' : T < 2.5 ? '#22242C' : '#3C4B50'); e.setProperty('--t2', T < 1 ? '#4A37C4' : T < 1.5 ? '#0C0C10' : T < 2.5 ? '#22242C' : '#3C4B50'); e.filter = g > .02 ? `blur(${(g * .055 * k).toFixed(1)}px)` : ''; e.opacity = T < .5 ? .9 : 1 - .16 * g;
    const o = naEkran(0, 0); $('kozha').style.transform = `translate(${o[0].toFixed(1)}px,${o[1].toFixed(1)}px) scale(${kam.z.toFixed(4)})`;
  };
  const narisovat = () => {
    kamera(); mestoRamki(); vestiIglu(); if (!R) return; const r = razm(); const g = R.gl;
    if (st.foto) { const p = gl(st.p), x0 = lerp(A.x0, B.x0, p), y0 = lerp(A.y0, B.y0, p), y1 = lerp(A.y1, B.y1, p) + 40; g.enable(g.SCISSOR_TEST); g.scissor(x0 * dpr, (H - y1) * dpr, (W - x0) * dpr, (y1 - y0) * dpr); } else g.disable(g.SCISSOR_TEST);
    R.kadr(W, H, dpr, kam, st.gotovEsk ? { s: st.s, t: st.t, ug: st.ug, w: r.w, h: r.h, del: st.del } : null, st.T, .12 + .3 * Math.sin(st.T * 9));
  };
  const SKOR = [6.4, 2.6, 3.4], STOIT = [.9, .7]; let zhdat = 0;
  const kadr = t => {
    const dt = Math.min(.05, (t - pt) / 1000 || .016); pt = t; let dal = false;
    if (!st.viden || document.hidden) { rab = false; return; }
    if (tyan) { tashchit(); dal = true; }
    if (st.igra) { dal = true; if (zhdat > 0) zhdat -= dt; else { const i = Math.min(2, Math.floor(st.T + 1e-6)), n = Math.min(i + 1, st.T + dt / SKOR[i]); if (n >= i + 1 && i < 2) zhdat = STOIT[i]; st.T = n; if (st.T >= 3) { st.T = 3; st.igra = false; } } stadiya(); }
    else if (st.cel !== null) { const d = st.cel - st.T, s = Math.sign(d) * Math.min(Math.abs(d), dt * Math.max(1.1, Math.abs(d) * 2)); st.T += s; if (Math.abs(st.cel - st.T) < .002) { st.T = st.cel; st.cel = null; } stadiya(); dal = true; }
    if (sledit(dt)) dal = true;
    narisovat(); nado = false;
    if (dal) { sred = lerp(sred, Math.min(80, dt * 1000), .06); if (R && sred > 42 && dpr > 1.3) { dpr = Math.max(1.25, dpr * .8); sred = 18; } requestAnimationFrame(kadr); } else rab = false;
  };
  const risovat = () => { nado = true; if (!rab) { rab = true; pt = performance.now(); requestAnimationFrame(kadr); } };

  /* ---------- палец ---------- */
  let tyan = null; const pal = new Map();
  const tochka = e => { const q = stol.getBoundingClientRect(); return [e.clientX - q.left, e.clientY - q.top]; };
  const zazhat = () => { const w = st.telo.sech(st.s).w, L = st.telo.dl; st.s = cl(st.s, st.foto ? 1 : 1.2, L - (st.foto ? 1 : 1.5)); st.t = st.foto ? cl(st.t, -w / 2 + 1, w / 2 - 1) : cl(st.t, -w * .2, w * .26); };
  const tronul = () => { stol.classList.add('trogali'); st.trogal = true; };
  const nachat = () => { const p = [...pal.values()]; if (!p.length) { tyan = null; return; }
    if (p.length > 1) { const [a, b] = p; tyan = { v: 'dva', d: Math.hypot(b[0] - a[0], b[1] - a[1]), u: Math.atan2(b[1] - a[1], b[0] - a[0]), dl: st.dl, ug: st.ug }; }
    else if (tyan?.ugol || pal.ugol) { const c = naEkran(...st.telo.vXY(st.s, st.t)), v = [p[0][0] - c[0], p[0][1] - c[1]]; tyan = { v: 'ugol', ugol: true, d: Math.hypot(...v) || 1, u: Math.atan2(v[1], v[0]), dl: st.dl, ug: st.ug }; }
    else { const q = st.telo.vST(...naList(...p[0])); tyan = { v: 'odin', s: st.s - q.s, t: st.t - q.t }; } };
  const krug = u => { u = Math.atan2(Math.sin(u), Math.cos(u)); return Math.abs(u) < .07 ? 0 : u; };
  const zadatR = v => { st.svoj = true; st.dl = cl(Math.round(v * 2) / 2, 3, 22); };
  const tashchit = () => { const p = [...pal.values()]; if (!p.length || !tyan) return;
    if (tyan.v === 'odin') { const q = st.telo.vST(...naList(...p[0])); st.s = q.s + tyan.s; st.t = q.t + tyan.t; zazhat(); }
    else { let d, u; if (tyan.v === 'dva') { if (p.length < 2) return; d = Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]); u = Math.atan2(p[1][1] - p[0][1], p[1][0] - p[0][0]); } else { const c = naEkran(...st.telo.vXY(st.s, st.t)); d = Math.hypot(p[0][0] - c[0], p[0][1] - c[1]); u = Math.atan2(p[0][1] - c[1], p[0][0] - c[0]); } zadatR(tyan.dl * d / tyan.d); st.ug = krug(tyan.ug + u - tyan.u); }
    tablo(); };
  ramka.addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); ramka.focus({ preventScroll: true }); pal.ugol = !!e.target.closest('#ugol'); ramka.setPointerCapture(e.pointerId); pal.set(e.pointerId, tochka(e)); tronul(); nachat(); risovat(); });
  ramka.addEventListener('pointermove', e => { if (pal.has(e.pointerId)) pal.set(e.pointerId, tochka(e)); });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) ramka.addEventListener(n, e => { if (!pal.delete(e.pointerId)) return; pal.ugol = false; tyan = null; nachat(); tablo(); risovat(); });
  // тронули руку мимо эскиза: эскиз приходит туда
  $('holst').addEventListener('click', e => { if (st.p > .3) return; const q = st.telo.vST(...naList(...tochka(e))); if (Math.abs(q.x) > 1.15) return; st.s = q.s; st.t = q.t; zazhat(); tronul(); tablo(); risovat(); });
  ramka.addEventListener('keydown', e => { const k = { ArrowUp: () => st.s -= .5, ArrowDown: () => st.s += .5, ArrowLeft: () => st.t -= .3, ArrowRight: () => st.t += .3, '+': () => zadatR(st.dl + .5), '=': () => zadatR(st.dl + .5), '-': () => zadatR(st.dl - .5), '[': () => st.ug = krug(st.ug - .12), ']': () => st.ug = krug(st.ug + .12) }[e.key]; if (!k) return; e.preventDefault(); k(); zazhat(); tronul(); tablo(); risovat(); });

  /* ---------- загрузка с процентами ---------- */
  const zagr = $('zagr'), kesh = {};
  const poloska = (d, slovo) => { zagr.hidden = d >= 1; if (d < 1) { $('zagrSlovo').textContent = slovo; $('zagrPr').textContent = Math.round(d * 100) + ' %'; $('zagrPol').style.transform = `scaleX(${d})`; zagr.style.top = st.p > .3 ? '64px' : ''; } };
  const kartinka = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  const skachat = async (urls, slovo) => { // несколько файлов, один общий процент
    const got = urls.map(() => 0), vse = urls.map(() => 0); let zhivo = true; const t0 = performance.now(); const pok = () => { if (zhivo && performance.now() - t0 > 350) { const v = vse.reduce((a, b) => a + b, 0); poloska(v ? Math.min(.99, got.reduce((a, b) => a + b, 0) / v) : 0, slovo); } }; const tm = setInterval(pok, 120);
    try { return await Promise.all(urls.map(async (u, i) => { const r = await fetch(u); if (!r.ok) throw Error(u); vse[i] = +r.headers.get('content-length') || 60000; if (!r.body?.getReader) return kartinka(URL.createObjectURL(await r.blob())); const c = r.body.getReader(), ch = []; for (;;) { const { done, value } = await c.read(); if (done) break; ch.push(value); got[i] += value.length; } return kartinka(URL.createObjectURL(new Blob(ch, { type: 'image/webp' }))); })); }
    finally { zhivo = false; clearInterval(tm); poloska(1); }
  };
  const holst2 = (w, h, f) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); f(c.getContext('2d', { willReadFrequently: w < 80 }), c.width, c.height); return c; };
  const oreol = src => holst2(st.a > 1 ? 56 : 56 * st.a, st.a > 1 ? 56 / st.a : 56, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.imageSmoothingQuality = 'high'; g.drawImage(src, 0, 0, w, h); const d = g.getImageData(0, 0, w, h), a = d.data; let s = Array.from({ length: w * h }, (_, i) => a[i * 4]);
    for (let n = 0; n < 3; n++) { const o = s.slice(); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let c = 0, k = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const X = x + i, Y = y + j; c += X < 0 || Y < 0 || X >= w || Y >= h ? 255 : s[Y * w + X]; k++; } o[y * w + x] = c / k; } s = o; } s.forEach((v, i) => { const x = i % w, y = i / w | 0, kr = x < 1 || y < 1 || x > w - 2 || y > h - 2; a[i * 4] = a[i * 4 + 1] = a[i * 4 + 2] = kr ? 255 : v; }); g.putImageData(d, 0, 0); });
  let put_ = null; const igla = $('igla');
  // порядок работы: сначала весь контур, потом заливка (если она в эскизе есть)
  const poPoryadku = (ink, por) => { const w = 48, h = Math.max(8, Math.round(48 / st.a)), ch = s => holst2(w, h, (g, W, H) => { g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.imageSmoothingQuality = 'high'; g.drawImage(s, 0, 0, W, H); }).getContext('2d').getImageData(0, 0, w, h).data, a = ch(ink), b = ch(por), p = [], q = [];
    for (let i = 0; i < w * h; i++) if (a[i * 4] < 205) { const v = [b[i * 4] / 255, (i % w + .5) / w, ((i / w | 0) + .5) / h]; p.push(v); if (a[i * 4] < 95) q.push(v); }
    st.del = q.length > p.length * .05 ? .6 : 1; put_ = p.length > 20 ? [...p.map(v => [v[0] * st.del, v[1], v[2]]), ...(st.del < 1 ? q.map(v => [st.del + v[0] * (1 - st.del), v[1], v[2]]) : [])].sort((x, y) => x[0] - y[0]) : null; };
  const vestiIglu = () => { const T = st.T, vid = st.igra && T > .004 && T < .996 && st.p > .5 && put_ && !tiho.matches; igla.toggleAttribute('hidden', !vid); if (!vid) { igla.q = null; return; }
    let i = 0, n = null, d0 = 9; const t = T * 1.05 - .02; while (i < put_.length && put_[i][0] < t) i++; for (let k = Math.max(0, i - 7); k < Math.min(put_.length, i + 1); k++) { const v = put_[k], d = igla.q ? Math.hypot(v[1] - igla.q[0], (v[2] - igla.q[1]) / st.a) : 0; if (d < d0) { d0 = d; n = v; } }
    igla.q = igla.q ? [lerp(igla.q[0], n[1], .38), lerp(igla.q[1], n[2], .38)] : [n[1], n[2]];
    const r = razm(), X = (igla.q[0] - .5) * r.w, Y = (igla.q[1] - .5) * r.h, c = Math.cos(st.ug), s = Math.sin(st.ug), q = naEkran(...st.telo.vXY(st.s + X * s + Y * c, st.t + X * c - Y * s)); igla.style.transform = `translate(${q[0].toFixed(1)}px,${(q[1] + Math.sin(T * 900) * .8).toFixed(1)}px) rotate(-34deg)`; };
  const naKozhu = (ink, por) => { try { poPoryadku(ink, por); } catch { put_ = null; } st.risunok = ink; st.gotovEsk = true; if (R) { R.tekst('esk', ink, true); R.tekst('por', por); R.tekst('oreol', oreol(ink)); } else $('eskizImg').src = ink.src || ink.toDataURL(); tablo(); risovat(); };
  const seryj = g => holst2(4, 4, (c, w, h) => { c.fillStyle = `rgb(${g},${g},${g})`; c.fillRect(0, 0, w, h); });
  const beloe = i => holst2(i.naturalWidth, i.naturalHeight, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.drawImage(i, 0, 0); });
  const nadpis = async () => { try { await document.fonts.load('120px Vibes', 'Соня'); } catch {} if (st.e !== 'slovo') return; const F = 150, t = st.slovo || ' ', mk = document.createElement('canvas').getContext('2d'); mk.font = `${F}px Vibes, cursive`; const m = mk.measureText(t), l = m.actualBoundingBoxLeft, r = m.actualBoundingBoxRight, u = m.actualBoundingBoxAscent, d = m.actualBoundingBoxDescent, p = 34, w = l + r + p * 2, h = u + d + p * 2;
    if (!st.svoj) { const n = [...t].length; st.dl = Math.max(minR(), Math.min(6.5, Math.max(4, n))); st.ug = n > 7 ? -Math.PI / 2 : 0; }   // длинное слово ложится вдоль руки
    st.a = w / h; const ink = holst2(w, h, (g, W, H) => { g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.fillStyle = g.strokeStyle = '#000'; g.font = mk.font; g.lineWidth = 2.4; g.fillText(t, p + l, p + u); g.strokeText(t, p + l, p + u); });
    naKozhu(ink, holst2(128, 8, (g, W, H) => { const q = g.createLinearGradient(6, 0, W - 6, 0); q.addColorStop(0, '#000'); q.addColorStop(1, '#fff'); g.fillStyle = q; g.fillRect(0, 0, W, H); })); };
  const vybrat = async (k, pokazat) => {
    const novyj = st.e !== k; st.e = k; if (novyj) { stol.classList.add('trogali'); st.svoj = false; st.dl = E[k].d; st.ug = 0; st.T = 2; st.igra = st.pauza = false; st.cel = null; }
    document.querySelectorAll('#eskizy button').forEach(b => b.setAttribute('aria-pressed', b.dataset.e === k)); const bylPole = $('slovoPole').hidden; $('slovoPole').hidden = k !== 'slovo'; if (bylPole !== $('slovoPole').hidden) mesta();
    if (k === 'slovo') return nadpis(); st.a = E[k].a;
    if (kesh[k]) return naKozhu(...kesh[k]);
    const mal = document.querySelector(`#eskizy [data-e=${k}] img`); if (mal.complete && mal.naturalWidth) naKozhu(beloe(mal), seryj(0)); else tablo();     // пока качается, на коже миниатюра
    try { kesh[k] = await skachat([`eskizy/${k}.webp`, `eskizy/${k}-p.webp`], E[k].n + ' грузится'); if (st.e === k) naKozhu(...kesh[k]); } catch {}
  };
  $('eskizy').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { vybrat(b.dataset.e); } });
  document.querySelector('.mastera__ryad').addEventListener('click', e => { const b = e.target.closest('[data-prim]'); if (!b) return; vybrat(b.dataset.prim); prim.scrollIntoView(); });
  let tmS; $('slovo').addEventListener('input', e => { st.slovo = e.target.value.trim() || 'Слово'; clearTimeout(tmS); tmS = setTimeout(nadpis, 120); });
  $('slovo').value = st.slovo;

  /* ---------- своё фото: остаётся в телефоне ---------- */
  const svoyo = $('svoyo'), foto = $('foto');
  svoyo.addEventListener('click', e => { if (st.foto) { e.preventDefault(); st.foto = null; st.telo = ruka; Object.assign(st, { s: 12.4, t: .1, ug: 0 }); if (R) { R.telo(ruka); R.tekst('foto', rukaFoto, true); } rImg.src = 'img/ruka.webp'; list_(); $('svoyoT').textContent = 'Примерить на' + NB + 'себе'; srazu(); } });
  foto.addEventListener('change', async () => { const f = foto.files[0]; foto.value = ''; if (!f) return; try { const u = URL.createObjectURL(f), i = await kartinka(u), k = Math.min(1, 1600 / Math.max(i.naturalWidth, i.naturalHeight)), c = holst2(i.naturalWidth * k, i.naturalHeight * k, (g, w, h) => g.drawImage(i, 0, 0, w, h));
      st.foto = c; st.telo = Telo.ploskoe(c.width, c.height, 20); Object.assign(st, { s: st.telo.dl / 2, t: 0, ug: 0 }); if (R) { R.telo(st.telo); R.tekst('foto', c, true); } rImg.src = u; list_(); $('svoyoT').textContent = 'Вернуть руку'; tronul(); srazu(); } catch { pisat('sovet', 'Это фото не открылось, попробуйте другое'); } });
  const list_ = () => { const k = $('kozha'); k.classList.toggle('svoyo', !!st.foto); k.style.width = st.telo.W + 'px'; k.style.height = st.telo.H + 'px'; };
  const srazu = () => { mesta(); [fok.x, fok.y] = st.telo.vXY(st.s, st.t); if (shir && !st.foto) fok.y += 170; tablo(); risovat(); };

  /* ---------- показ: трафарет, сеанс, заживление, годы ---------- */
  $('igra').addEventListener('click', () => { st.smotrel = true; st.cel = null; if (st.igra) { st.igra = false; st.pauza = true; } else if (st.pauza) { st.igra = true; st.pauza = false; } else { st.T = 0; zhdat = .6; st.igra = true; } if (tiho.matches && st.igra) { st.igra = false; st.pauza = st.T < 2; st.T = Math.min(3, Math.floor(st.T) + (zhdat > .5 ? 0 : 1)); zhdat = 0; if (st.T >= 3) st.pauza = false; else st.pauza = true; } stadiya(); risovat(); });
  $('hod').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; st.igra = st.pauza = false; st.smotrel = true; const t = +b.dataset.t; if (tiho.matches) { st.T = t; st.cel = null; } else st.cel = t; stadiya(); risovat(); });
  $('razmer').addEventListener('input', e => { st.svoj = st.smotrel = true; st.igra = st.pauza = false; if (tiho.matches) st.T = 3; else st.cel = 3; st.dl = +e.target.value; tablo(); risovat(); });   // размер меняют, чтобы увидеть, что будет через 10 лет

  /* ---------- прокрутка ---------- */
  const shapka = $('shapka'), zapis = $('zapis');
  const prokrutka = () => {
    const r = prim.getBoundingClientRect(), p = cl(-r.top / ek2.offsetTop, 0, 1); st.viden = r.bottom > 0;
    if (p !== st.p) { st.p = p; if (p < .15 && (st.T !== 2 || st.igra || st.smotrel)) { st.T = 2; st.smotrel = false; st.igra = st.pauza = false; st.cel = null; stadiya(); } risovat(); }
    const l1 = $('lotok1').getBoundingClientRect(), z = zapis.getBoundingClientRect(); shapka.classList.toggle('vniz', l1.bottom < 90 && !(z.top < innerHeight * .5 && z.bottom > 200)); const pv = document.querySelector('.podval').getBoundingClientRect().top, vs = shir ? 72 : 56; shapka.classList.toggle('temno', pv < 30);
    shapka.classList.toggle('plotno', (r.bottom <= vs && pv >= 30) || (!shir && r.top < -8 && r.bottom > vs));
    shapka.classList.toggle('pryachu', shir && r.bottom > vs && ['vstup', 'lotok1', 'vstup2', 'lotok2'].some(id => { const q = $(id).getBoundingClientRect(); return q.top < 60 && q.bottom > 10; }));   // название не спорит с текстом, который едет под ним
    if (snimokNado && z.top < innerHeight * 1.6) snimok();
  };
  addEventListener('scroll', prokrutka, { passive: true });

  /* ---------- снимок примерки для записи ---------- */
  const sn = $('snimok'); let tmSn;
  const snimok = () => { snimokNado = false; const g = sn.getContext('2d'), w = sn.width, h = sn.height; $('snimokImg').hidden = !!R; sn.hidden = !R; if (!R) { $('snimokImg').src = st.e === 'slovo' ? st.risunok?.toDataURL?.() || '' : `eskizy/${st.e}-m.webp`; return; }
    const r = razm(), m = st.telo.masht(st.s), u = st.telo.ugol(st.s) + st.ug, c = Math.abs(Math.cos(u)), s = Math.abs(Math.sin(u)), q = st.telo.vXY(st.s, st.t), niz = shir ? .24 : 0, z = Math.min(w * .8 / ((r.w * c + r.h * s) * m), h * .84 * (1 - niz) / ((r.w * s + r.h * c) * m), 1.6);   // на компьютере снизу снимка подпись и цена
    R.gl.disable(R.gl.SCISSOR_TEST); R.kadr(w, h, 1, { x: q[0], y: q[1], z, cx: w / 2, cy: h * (1 - niz) / 2 + (niz ? 14 : 0) }, { s: st.s, t: st.t, ug: st.ug, w: r.w, h: r.h }, 2); g.clearRect(0, 0, w, h); const sf = g.createRadialGradient(w / 2, h * .45, 0, w / 2, h * .45, h * .75); sf.addColorStop(0, '#26332C'); sf.addColorStop(1, '#0D1210'); g.fillStyle = sf; g.fillRect(0, 0, w, h); g.drawImage(R.h, 0, 0); narisovat(); };

  /* ---------- запись ---------- */
  const forma = $('forma'), KOR = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'], DNI = ['в воскресенье', 'в понедельник', 'во вторник', 'в среду', 'в четверг', 'в пятницу', 'в субботу'], MES = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  const [gg, mm, dd] = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Kaliningrad', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()).split('-').map(Number), den = i => new Date(Date.UTC(gg, mm - 1, dd + i));
  const zakryto = d => d.getUTCDay() === 1 || (d.getUTCMonth() === 11 && d.getUTCDate() === 31) || (d.getUTCMonth() === 0 && d.getUTCDate() < 3); let pervyj = -1;
  let zanyat = 0; const metka = (v, o, t, m, b) => `<label><input type="radio" name="den" value="${v}"${o} aria-label="${t}"><small>${m}</small><b>${b}</b></label>`;
  $('dni').innerHTML = Array.from({ length: 6 }, (_, j) => { const i = j + 1, d = den(i), z = zakryto(d), w = !z && !zanyat && d.getUTCDay() === 6 && (zanyat = 1); if (!z && !w && pervyj < 0) pervyj = i; return metka(i, z || w ? ' disabled' : i === pervyj ? ' checked' : '', `${DNI[d.getUTCDay()].split(' ')[1]}, ${d.getUTCDate()} ${MES[d.getUTCMonth()]}${z ? ', выходной' : w ? ', занято' : ''}`, KOR[d.getUTCDay()], d.getUTCDate()); }).join('') + metka(0, pervyj < 0 ? ' checked' : '', 'позже, день выберем в переписке', '', 'позже');
  const osh = (pole, id, t) => { const o = $(id); o.textContent = t; o.hidden = !t; t ? pole.setAttribute('aria-invalid', 'true') : pole.removeAttribute('aria-invalid'); return !t; };
  const prov = { imya: () => osh($('imya'), 'oImya', $('imya').value.trim().length > 1 ? '' : 'Напишите, как к вам обращаться'),
    svyaz: () => { const v = $('svyaz').value.trim(), n = v.replace(/\D/g, '').length, tg = /^(@|https?:\/\/t\.me\/|t\.me\/)?[a-z][a-z0-9_]{4,31}$/i.test(v); return osh($('svyaz'), 'oSvyaz', tg || (/^[\d\s()+-]+$/.test(v) && (n === 11 || (n === 10 && !/^\s*(\+7|8|7)/.test(v)))) ? '' : !v ? 'Куда прислать ответ мастера?' : n && !/[a-z@]/i.test(v) ? `В номере нужно 11 цифр вместе с +7, сейчас ${n}` : 'Ник латиницей, например @sonya_k'); },
    let18: () => osh($('let18'), 'oLet', $('let18').checked ? '' : 'Татуировки делаем только с 18 лет') };
  for (const k in prov) $(k).addEventListener(k === 'let18' ? 'change' : 'input', () => { if ($(k).hasAttribute('aria-invalid')) prov[k](); });
  forma.addEventListener('submit', e => { e.preventDefault(); const p = Object.keys(prov).filter(k => !prov[k]()); if (p.length) return $(p[0]).focus();
    const d = den(+forma.den.value), r = raschyot(); snimok(); $('gFoto').src = R ? sn.toDataURL('image/jpeg', .86) : $('snimokImg').src;
    $('gZag').textContent = `${$('imya').value.trim()}, ${+forma.den.value ? 'ждём вас ' + DNI[d.getUTCDay()] : 'подберём день'}`; $('gIm').textContent = `${imya()}, ${cm()}`; $('gGde').textContent = `${gde()[0]}, ${chasov(r.c)}`; $('gKogda').textContent = `${+forma.den.value ? d.getUTCDate() + ' ' + MES[d.getUTCMonth()] : 'День выберем в переписке'}, ${forma.vremya.value}, мастер ${r.m}`; $('gCena').textContent = (st.foto ? '≈' + NB : '') + rub(r.cena);
    $('gIdeya').hidden = !$('ideya').checked; forma.hidden = true; $('gotovo').hidden = false; $('gotovo').focus({ preventScroll: true }); zapis.scrollIntoView(); });
  $('nazad').addEventListener('click', () => { $('gotovo').hidden = true; forma.hidden = false; zapis.scrollIntoView(); });

  /* ---------- пуск ---------- */
  let rukaFoto = null;
  const razmer_ = () => { mesta(); prokrutka(); risovat(); };
  mesta(); [fok.x, fok.y] = ruka.vXY(st.s, st.t); if (shir) fok.y += 170; st.gotovEsk = true; tablo(); prokrutka(); risovat();
  document.fonts?.ready.then(razmer_); addEventListener('resize', razmer_); new ResizeObserver(razmer_).observe($('lotok1')); document.addEventListener('visibilitychange', risovat);
  let RR = null; try { RR = new Risovalka($('holst')); } catch {}
  dpr = Math.min(2.5, devicePixelRatio || 1);
  (async () => { try {
      const [f, i, p] = await skachat(['img/ruka.webp', 'eskizy/zmeya.webp', 'eskizy/zmeya-p.webp'], 'Рука грузится'); kesh.zmeya = [i, p]; rukaFoto = f;
      if (!RR) { if (!st.foto) rImg.src = f.src; if (st.e === 'zmeya') naKozhu(i, p); return; }
      RR.telo(st.telo); RR.tekst('foto', st.foto || f, true); R = RR; if (st.e === 'zmeya') naKozhu(i, p); else if (st.e === 'slovo') nadpis(); else if (st.risunok) naKozhu(st.risunok, seryj(0));
      kamera(); narisovat(); document.documentElement.classList.add('gl');
      $('holst').addEventListener('webglcontextlost', e => { e.preventDefault(); R = null; document.documentElement.classList.remove('gl'); rImg.src = f.src; if (st.risunok) $('eskizImg').src = st.risunok.src || st.risunok.toDataURL(); risovat(); });
    } catch (e) { poloska(1); } finally { document.documentElement.classList.add('dal'); } })();
  window.__tatu = { st, kam, get R() { return R; }, raschyot, naEkran, tablo, risovat, vybrat };
})();
