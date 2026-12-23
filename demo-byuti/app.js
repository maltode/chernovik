// Страница студии: одна схема ресниц на всё. Меняем её пальцем, а цена, мастер, носка, курс и заявка берут её отсюда.
(() => {
const $ = i => document.getElementById(i), spokojno = matchMedia('(prefers-reduced-motion: reduce)').matches, shir = matchMedia('(min-width:900px)');
const st = {vid: 'obychnyj', dl: 10, pik: .74, izgib: 'D', gust: 2, den: 21, uslug: 'resnicy', data: null, vremya: null};
const GUST = {1: {im: 'классика', cena: 2200, dolgo: '1 час 45 минут', kor: '1 ч 45 мин', chto: 'классика, на свою одна'}, 2: {im: '2D', cena: 2700, dolgo: 'два часа', kor: '2 часа', chto: '2D, на свою две'}, 3: {im: '3D', cena: 3100, dolgo: 'два с половиной часа', kor: '2,5 часа', chto: '3D, на свою три'}};
const VID = {obychnyj: 'складка видна', navisshee: 'веко нависает', ugolok: 'уголок вниз'};
const rub = n => n.toLocaleString('ru-RU').replace(/\s/g, '\u00a0') + '\u00a0₽', NB = '\u00a0';

// ---------- глаза на странице ----------
const KADR = {x0: -23.654, x1: 25.5, y0: 34.615, y1: -19.231}, okna = [];   // какую часть лица накрывает снимок, мм
// телефон: задана ширина в мм и нижний край; компьютер: снимок накрывает блок целиком, задан его центр
function okno(el, [levo, pravo, niz], [maxW, maxH, cx, cy]) {
  const b = el.getBoundingClientRect(), w = b.width, h = b.height; if (!shir.matches) { const k = w / (pravo - levo); return [levo, pravo, niz + h / k, niz]; }
  const k = Math.max(w / maxW, h / maxH), W = w / k / 2, H = h / k / 2, x = Math.min(KADR.x1 - W, Math.max(KADR.x0 + W, cx)), y = Math.min(KADR.y0 - H, Math.max(KADR.y1 + H, cy)); return [x - W, x + W, y + H, y - H];
}
const RAZM = {glaz: [[-17.9, 24.9, -11], [44, 50, 2.5, 7.5]], glaz2: [[-3.2, 24.2, -5.8], [26, 23, 10.9, 4.6]], glaz3: [[-17.7, 24.3, -6], [44, 50, 2.5, 6]]};
function sozdat(id, kadry, holst, nastr) {
  const el = $(id), r = RAZM[id], {posle, ...prost} = nastr, g = new Glaz($(holst), okno(el, ...r), prost); g.el = el; g.kadry = $(kadry); g.n.posle = posle; okna.push(g); podognat(g); return g;
}
function podognat(g) { g.okno = okno(g.el, ...RAZM[g.el.id]); g.razmer(); if (g.im) mesto(g, g.im); if (g.zona) g.zona(); }
function mesto(g, im) { const k = g.k; im.style.width = (KADR.x1 - KADR.x0) * k + 'px'; im.style.left = (KADR.x0 - g.okno[0]) * k + 'px'; const nad = shir.matches || g.el.id !== 'glaz' ? 0 : Math.max(0, Math.min(104, (KADR.y0 - g.okno[2]) * k)); g.kadry.style.setProperty('--nad', nad + 'px'); im.style.top = (g.okno[2] - KADR.y0) * k + nad + 'px'; }

// ---------- загрузка снимка с процентами ----------
const fajl = {}, gotovo = {}, MUTNO = 'data:image/webp;base64,UklGRl4BAABXRUJQVlA4IFIBAAAwCgCdASowADgAPtFao0yoJSMiKrQO+QAaCWUAuzPpCHj6rdvfWWc3NzEXyxWcvXTXmon2Y/vvkoAUjSghSlLOp3SzYCxRbwUl0oljRkdo71sBLNCHlbztoAAA/vNzDybhzsUF6RiS27AkVKqzevu/Ktq39eSXqHN3J0Ta46pRNpScTIwtxbNES6N5sWZjx9MT6xtZw1TyUa7yXnnL0/XUbFPMM2hXFoq/R/ht+2K1sWku7CRkiL7ZiiRbZOgBny8WCjnjbmYq71stTRYwsvWnafkeONUxLPJrfut6cFjtKvF3xQW3yMDYcCHRE2bms03/Yryw9QOoDN46kdz2ieEcj9pWJT8ubkxW6AY4AnVRFUDpXpvOhGFa2/O7F4xTBL+xnuU9AWkZmcHMfDrCDUeupRCr9sqKy+lZgjIRIYH4UtHOoX/Pof7XNKfnoDwSZYAAAA==';
let ssylka = null, dolya = 0;
const procent = p => { dolya = p; $('zagrT').textContent = `Снимок загружается, ${p}${NB}%`; $('zagrP').style.transform = `scaleX(${p / 100})`; };
async function gruzit() {
  const u = 'img/glaz.webp'; ssylka = u; $('zagr').hidden = false; procent(0);
  try {
    try {
      const o = await fetch(u); if (!o.ok) throw 0; const vsego = +o.headers.get('content-length') || 70000, r = o.body.getReader(), kuski = []; let est = 0;
      for (;;) { const {done, value} = await r.read(); if (done) break; kuski.push(value); est += value.length; procent(Math.min(99, Math.round(est / vsego * 100))); }
      ssylka = URL.createObjectURL(new Blob(kuski, {type: 'image/webp'}));
    } catch { /* старый браузер: просто картинкой */ }
    await Promise.all(okna.map(postavit)); $('zagr').hidden = true;
  } catch { $('zagrT').textContent = 'Снимок не загрузился, ресницы работают'; $('zagrP').parentNode.hidden = true; }
}
async function postavit(g) { const im = new Image; im.alt = ''; im.decoding = 'async'; im.src = ssylka; await im.decode().catch(() => {}); if (!im.naturalWidth) throw 0; mesto(g, im); g.kadry.append(im); const st = g.im; g.im = im; requestAnimationFrame(() => { im.style.opacity = 1; }); setTimeout(() => st?.remove(), 300); }

// ---------- цифры схемы вокруг ресниц ----------
function cifry(g, mimo) {
  const c = g.c, s = g.s, S = shemaResnic(s.dl, s.pik); if (s.est < .5) return; c.textAlign = 'center'; c.textBaseline = 'middle'; const f = Math.max(14, Math.min(22, g.k * 1.45)); c.font = `600 ${f}px Kom, sans-serif`; c.fillStyle = '#3B0A19'; c.strokeStyle = 'rgba(255,250,247,.92)'; c.lineWidth = 4; c.lineJoin = 'round'; c.globalAlpha = Math.min(1, (s.est - .5) * 2);
  let bylo = [-99, 0]; SEKT.forEach((u, i) => { const p = g.konchik(u), l = Math.hypot(p[2], p[3]) || 1, x = p[0] + p[2] / l * f * .95, y = p[1] + p[3] / l * f * .95; const X = Math.min(g.w - f * .8, Math.max(f * .8, x)); if (Math.abs(X - x) > f * 1.6 || Math.hypot(X - bylo[0], y - bylo[1]) < f * 1.35) return; if (mimo && Math.hypot(X - mimo[0], y - mimo[1]) < (S[i] === Math.round(g.s.dl) ? 104 : 44 + f * .6)) return; bylo = [X, y]; c.strokeText(S[i], X, y); c.fillText(S[i], X, y); }); c.globalAlpha = 1;
}

// ---------- 1. главный глаз ----------
const g1 = sozdat('glaz', 'kadry', 'holst', {posle(g) {
  const p = g.kruzhok(g.s.pik), x = Math.min(g.w - 32, Math.max(32, p[0])), y = p[1] - 38, r = $('ruchka'); r.style.transform = `translate(${x}px,${y}px)`; $('ruchkaMm').textContent = Math.round(g.s.dl); r.style.opacity = g.s.est; g.rx = x; g.ry = y; if (st.trogal) cifry(g, [x, y]);
}});
g1.zona = () => { const v = g1.konchik(.5, 16, .5)[1], n = g1.koren(.5), y = g1.px(...n)[1]; $('zona').style.top = v - 40 + 'px'; $('zona').style.height = y - v + 40 + 'px'; };
g1.zona();

const forma = p => p < .59 ? ['Кукольный эффект', 'Самые длинные посередине, глаз круглее'] : p < .8 ? ['Беличий эффект', 'Самые длинные чуть не доходя до уголка'] : ['Лисий эффект', 'Длиннее к уголку, глаз вытягивается'];
function chestno() {
  const L = Math.round(st.dl); if (st.vid === 'ugolok' && st.pik > .78) return 'Лисий эффект опустит уголок ещё ниже. Сдвиньте кружок левее'; if (st.vid === 'navisshee' && st.izgib === 'C') return 'С изгибом C ресницы спрячутся под веко. Возьмите D';
  if (st.vid === 'navisshee' && L > 13) return 'Такие длинные упрутся в складку. Хватит двенадцати'; if (L >= 14) return `${L}${NB}мм уже сверхдлинные. Мастер посмотрит, выдержат ли свои`; return '';
}
const SOVET = {obychnyj: 'Видна, когда смотрите прямо? Подойдёт и кукольная форма, и лисья', navisshee: 'Нужен изгиб покруче, чтобы веко не прятало ресницы. На месте Аля примерит D и L', ugolok: 'Самые длинные ставим раньше уголка, тогда взгляд поднимается'};
const master = () => st.master || (st.vid !== 'obychnyj' ? 'Аля' : st.gust === 3 || Math.round(st.dl) >= 14 ? 'Соня' : 'Вера');
const shemaT = () => shemaResnic(st.dl, st.pik).join(' ');
const uKogo = {'Вера': `у${NB}Веры`, 'Соня': `у${NB}Сони`, 'Аля': `у${NB}Али`};

// ---------- дни записи ----------
const den0 = new Date(); den0.setHours(0, 0, 0, 0); const plus = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const DN = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'], DNP = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'], ME = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const vyhod = d => (d.getMonth() === 11 && d.getDate() === 31) || (d.getMonth() === 0 && d.getDate() < 4), chislo = d => `${d.getDate()}${NB}${ME[d.getMonth()]}`;
const DNI = []; for (let i = 1; DNI.length < 8; i++) { const d = plus(den0, i); if (!vyhod(d)) DNI.push(d); }
const CHASY = ['10:00', '12:30', '15:00', '18:00'], zanyato = (d, m, i) => (d.getDate() * 7 + m.charCodeAt(0) * 3 + i * 5) % 4 === 0 || (d.getDate() + i + m.charCodeAt(1)) % 5 === 0;
const svobodno = (d, m) => CHASY.findIndex((_, i) => !zanyato(d, m, i));
function blizh(m) { for (const d of DNI) { const i = svobodno(d, m); if (i >= 0) return [d, i]; } return [DNI[0], 0]; }
const kogda = d => +d === +plus(den0, 1) ? 'завтра' : `${['в воскресенье', 'в понедельник', 'во вторник', 'в среду', 'в четверг', 'в пятницу', 'в субботу'][d.getDay()]}, ${chislo(d)}`, denKak = d => { const s = +d === +plus(den0, 1) ? 'завтра, ' + chislo(d) : `${DNP[d.getDay()]}, ${chislo(d)}`; return s[0].toUpperCase() + s.slice(1); };
// курс: третий понедельник месяца, не раньше чем через две недели
const potok = (() => { for (let m = 0; ; m++) { const p = new Date(den0.getFullYear(), den0.getMonth() + m, 1), s = plus(p, (8 - p.getDay()) % 7 + 14); if (s >= plus(den0, 14)) return s; } })();
const potokT = (() => { const a = [0, 1, 2].map(n => plus(potok, n)); return a[0].getMonth() === a[2].getMonth() ? `${a[0].getDate()}, ${a[1].getDate()} и${NB}${chislo(a[2])}` : `с ${chislo(a[0])} по ${chislo(a[2])}`; })();

// ---------- всё, что зависит от схемы ----------
let lipka = () => {};
function obnovit(chto = {}) {
  const G = GUST[st.gust], L = Math.round(st.dl), [n, o] = forma(st.pik), m = master(), pr = chestno(); $('effekt').textContent = n; $('effektOp').textContent = o; $('effektC').textContent = `${rub(G.cena)} за любую длину`; $('effektOp').hidden = !!pr; if (st.est0) { $('effekt').textContent = 'Свои ресницы'; $('effektC').textContent = 'до наращивания'; $('effektOp').textContent = 'Фото без нарощенных ресниц'; $('effektOp').hidden = false; } $('chestno').textContent = pr; $('chestno').hidden = !pr || st.est0; $('podskazka').hidden = !!pr || st.trogal; $('ruchka').classList.toggle('zhdet', !st.trogal);
  $('ruchka').setAttribute('aria-valuenow', L); $('ruchka').setAttribute('aria-valuetext', `${L} мм, ${n.toLowerCase()}`); $('sovet').textContent = SOVET[st.vid]; document.documentElement.style.setProperty('--ves', {1: 500, 2: 700, 3: 880}[st.gust]);
  document.querySelectorAll('[data-cena]').forEach(q => { q.textContent = st.trogal || !q.closest('.lipkaya') ? rub(G.cena) : 'от ' + rub(2200); });
  const [d, i] = blizh(m); $('vyshlo1').textContent = `${L}${NB}мм, изгиб ${st.izgib}, ${G.im}: ${G.dolgo} ${uKogo[m]}`; $('vyshlo2').textContent = `Ближайшее окно ${kogda(d)} в${NB}${CHASY[i]}`;
  document.querySelectorAll('#spisok li').forEach(q => q.classList.toggle('ona', q.dataset.m === m)); $('mpod').textContent = `Вашу схему возьмёт ${m}, свободно ${kogda(d)} в${NB}${CHASY[i]}`;
  g1.k_({dl: st.dl, pik: st.pik, ug: UGOL[st.izgib], ob: st.gust}, chto.srazu); for (const g of [g2, g3]) if (g) g.k_({dl: L, pik: st.pik, ug: UGOL[st.izgib], ob: st.gust}, chto.srazu || !g.viden);
  lipka(); patch(); kartochka(); if (st.masterBylo !== m) { st.masterBylo = m; risujChasy(); } knopkaFormy();
}

// ---------- 2. носка ----------
const DNEJ = 56, ostat = d => Math.max(0, 1 - d / DNEJ), g2 = sozdat('glaz2', 'kadry2', 'holst2', {ushlo: d => Math.round((1 - ostat(d)) * VSEGO)});
const dnej = n => n % 10 === 1 && n % 100 !== 11 ? 'день' : n % 10 > 1 && n % 10 < 5 && (n % 100 < 10 || n % 100 > 20) ? 'дня' : 'дней';
function noska(srazu) {
  const d = st.den, p = Math.round(ostat(d) * 20) * 5, z = st.data || blizh(master())[0]; $('dni').style.setProperty('--p', d / 35 * 100 + '%'); $('denT').textContent = d ? `Через ${d}${NB}${dnej(d)}` : 'В первый день'; $('ostalos').textContent = p + NB + '%';
  $('dni').setAttribute('aria-valuetext', `${d} ${dnej(d)}, на месте ${p} процентов`);
  const [a, b] = !d ? ['на месте', 'Сутки не мочите, дальше умывайтесь как обычно, только без масла'] : d < 14 ? ['на месте', 'Заметите одну-две на подушке. Это выпадают свои, отжившие, и нарощенная уходит вместе с ними'] : d < 27 ? ['на месте, пора на коррекцию', `Добавим выпавшие и уберём отросшие: 1${NB}800${NB}₽, чуть больше часа. Придёте ${chislo(z)}, коррекция выпадет на ${chislo(plus(z, d))}`] : ['на месте, уже реденько', `Коррекция здесь выйдет как новая работа. Честнее снять за 300${NB}₽ и сделать заново`];
  $('ostalosT').textContent = a; $('noskaP').textContent = b; g2.k_({den: d}, srazu);
}
$('dni').addEventListener('input', e => { st.den = +e.target.value; noska(); });

// ---------- 5. схема на патче ----------
function patch() {
  const S = shemaResnic(st.dl, st.pik), n = S.length, mx = Math.max(...S), K = t => { const q = 1 - t; return [q * q * 26 + 2 * q * t * 180 + t * t * 334, q * q * 34 + 2 * q * t * 116 + t * t * 34]; };
  let o = '<path d="M8 30C70 96 290 96 352 30c10-8 6 20-2 48C326 158 262 190 180 190S34 158 10 78C2 50-2 22 8 30Z" fill="#FFE9E2"/><path d="M26 34Q180 116 334 34" fill="none" stroke="#3B0A19" stroke-width="4" stroke-linecap="round"/>';
  for (let i = 0; i < n; i++) {
    const u = (i + .5) / n, p = K(u), nx = (u - .5) * .82, L = S[i] * 3.5;
    for (let k = -4; k <= 4; k++) { const uu = u + k * .0135, q = K(uu), d = (uu - .5) * .9, l = L * (1 - Math.abs(k) * .012); o += `<path d="M${q[0].toFixed(1)} ${q[1].toFixed(1)}q${(d * l * .3).toFixed(1)} ${(l * .62).toFixed(1)} ${(d * l).toFixed(1)} ${(l * .96).toFixed(1)}" fill="none" stroke="#3B0A19" stroke-width="1.5" stroke-linecap="round"/>`; }
    o += `<text x="${Math.min(317, Math.max(43, p[0] + nx * (L + 17))).toFixed(1)}" y="${(p[1] + L + 23).toFixed(1)}" text-anchor="middle" font-family="Kom" font-weight="${S[i] === mx ? 900 : 600}" font-size="19" fill="#3B0A19">${S[i]}</text>`;
  }
  $('patch').innerHTML = o; $('patch').setAttribute('aria-label', 'Схема длин на патче, мм: ' + S.join(', ')); veko(S);
}
// начало раздела «Что спрашивают»: закрытое веко во всю ширину, ресницы той же схемы, что выбрали наверху
let vekoBylo = '';
function veko(S) {
  const el = $('veko'), W = el.clientWidth, H = el.clientHeight, kl = [W, H, S, st.gust].join(); if (!W || kl === vekoBylo) return; vekoBylo = kl;
  const D = H * .46, st1 = shir.matches ? W / 78 : 9.2, n = Math.round(W * .97 / st1), w = (shir.matches ? 5 : 2.4) / 2 * (1 - st.gust * .08), sl = q => { const s = Math.sin(q * 12.9898) * 43758.5453; return s - Math.floor(s); }; let d = '';
  for (let i = 0; i < n; i++) for (let j = 0; j < st.gust; j++) {   // на одну свою: одна, две или три, веером, как в выбранной густоте
    const t = .015 + .97 * (i + .5 + (sl(i + 7) - .5) * .3) / n, r = sl(i * 3 + j + 1), x = t * W, y = 4 * D * t * (1 - t) - 1;
    const u = Math.min(7, Math.max(0, t * 8 - .5)), a = Math.floor(u), mm = S[a] + (S[Math.min(7, a + 1)] - S[a]) * (u - a), L = mm / 16 * (H - D) * (1 + r * .26), g = (t - .5) * 1.5 + (j - (st.gust - 1) / 2) * .3 + (r - .5) * .12;
    const kx = x + Math.sin(g * .3) * L * .62, ky = y + Math.cos(g * .3) * L * .62, tx = x + Math.sin(g) * L * 1.08, ty = y + Math.cos(g) * L * .92;
    d += `M${(x - w).toFixed(1)} ${y.toFixed(1)}Q${(kx - w * .6).toFixed(1)} ${ky.toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)}Q${(kx + w * .6).toFixed(1)} ${ky.toFixed(1)} ${(x + w).toFixed(1)} ${y.toFixed(1)}Z`;
  }
  el.setAttribute('viewBox', `0 0 ${W} ${H}`); el.innerHTML = `<path d="${d}" fill="#3B0A19"/><path d="M0 -1Q${W / 2} ${2 * D} ${W} -1Z" fill="#FBF7F5"/>`;
}
$('potok').textContent = potokT;

// ---------- 6. запись ----------
const g3 = sozdat('glaz3', 'kadry3', 'holst3', {posle(g) { cifry(g); }});
function kartochka() { const G = GUST[st.gust]; $('kartaT').textContent = `${forma(st.pik)[0]}, ${Math.round(st.dl)}${NB}мм, изгиб ${st.izgib}, ${G.im}. ${G.dolgo[0].toUpperCase() + G.dolgo.slice(1)} ${uKogo[master()]}`; }
function risujDni() { $('dniZ').innerHTML = DNI.map((d, i) => `<label><input type="radio" name="den" value="${i}" ${svobodno(d, master()) < 0 ? 'disabled' : ''} ${st.data && +st.data === +d ? 'checked' : ''}><small>${DN[d.getDay()]}</small><b>${d.getDate()}</b></label>`).join(''); }
function risujChasy() {
  const m = master(); if (!st.sam || svobodno(st.data, m) < 0) [st.data, st.vremya] = blizh(m); risujDni(); const d = st.data; if (zanyato(d, m, st.vremya)) st.vremya = svobodno(d, m); $('uKogo').textContent = `${uKogo[m]}, ${chislo(d)}`;
  $('vremya').innerHTML = CHASY.map((c, i) => `<label><input type="radio" name="vr" value="${i}" ${zanyato(d, m, i) ? 'disabled' : ''} ${st.vremya === i ? 'checked' : ''}>${c}</label>`).join(''); $('korrT').textContent = `Сразу записать на коррекцию, ${chislo(plus(d, 21))}. Отменить можно в любой день`; if (g2) noska();
}
$('dniZ').addEventListener('change', e => { st.sam = true; st.data = DNI[+e.target.value]; risujChasy(); $('dniZ').querySelector(':checked')?.focus(); }); $('vremya').addEventListener('change', e => { st.sam = true; st.vremya = +e.target.value; });
function knopkaFormy() { const k = st.uslug === 'kurs'; $('otpravit').textContent = k ? 'Занять место на курсе' : `Записаться за ${rub(GUST[st.gust].cena)}`; $('formaZ').textContent = k ? 'Место на курсе' : 'Когда вас ждать?'; $('blokDni').hidden = k; $('kursStr').hidden = !k; $('kursStr').textContent = `${potokT}, с${NB}10 до${NB}18. 24${NB}000${NB}₽, платите в первый день`; }
function uslug(u) { st.uslug = u; document.querySelector(`[name=uslug][value=${u}]`).checked = true; knopkaFormy(); }
document.querySelectorAll('[name=uslug]').forEach(q => q.onchange = () => uslug(q.value)); document.querySelectorAll('[data-uslug]').forEach(q => q.addEventListener('click', () => { if (!$('gotovo').hidden) nazad(); uslug(q.dataset.uslug); }));
const tel = $('fTel'); tel.addEventListener('input', () => { let c = tel.value.replace(/\D/g, ''); if (!c) return; if (c[0] === '8') c = '7' + c.slice(1); if (c[0] === '9') c = '7' + c; if (c[0] !== '7') { tel.value = '+' + c.slice(0, 15); return; } c = c.slice(0, 11); tel.value = '+7' + (c.length > 1 ? ' ' + c.slice(1, 4) : '') + (c.length > 4 ? ' ' + c.slice(4, 7) : '') + (c.length > 7 ? '-' + c.slice(7, 9) : '') + (c.length > 9 ? '-' + c.slice(9, 11) : ''); });
const osh = (pole, m, ploho) => { $(m).hidden = !ploho; $(pole).parentNode.classList.toggle('oshibka', ploho); $(pole).setAttribute('aria-invalid', ploho); return ploho; };
$('fImya').addEventListener('input', () => osh('fImya', 'oImya', false)); tel.addEventListener('input', () => osh('fTel', 'oTel', false));
$('forma').addEventListener('submit', e => {
  e.preventDefault(); const im = $('fImya').value.trim(), a = osh('fImya', 'oImya', im.length < 2), b = osh('fTel', 'oTel', tel.value.replace(/\D/g, '').length < 11); if (a || b) { $(a ? 'fImya' : 'fTel').focus(); return; }
  const G = GUST[st.gust], k = st.uslug === 'kurs', d = st.data, m = master(); $('gotovoZ').textContent = k ? `${im}, место ваше` : `${im}, ждём вас ${kogda(d)}`; $('tgFoto').hidden = k;
  $('tgT').textContent = k ? `Курс для мастеров: ${potokT}\n24${NB}000${NB}₽, оплата в первый день\n\n${im}, ${tel.value}` : `${denKak(d)}, ${CHASY[st.vremya]}, ${m}\n${G.chto}, изгиб ${st.izgib}\nСхема: ${shemaT()}\nГлаз: ${VID[st.vid]}\n${rub(G.cena)}, ${G.dolgo}${$('proba').checked ? '\nСначала проба клея, время согласовать' : ''}${$('korr').checked ? `\nКоррекция: ${chislo(plus(d, 21))}` : ''}\n\n${im}, ${tel.value}`;
  $('tgV').textContent = new Date().toLocaleTimeString('ru-RU', {hour: '2-digit', minute: '2-digit'}); if (!k) snimok(); $('forma').hidden = true; $('gotovo').hidden = false; $('gotovo').focus({preventScroll: true}); $('gotovo').scrollIntoView({block: shir.matches ? 'center' : 'start'});
});
function snimok() {   // картинка для сообщения: тот же глаз, рисуем в один холст
  const h = document.createElement('canvas'); h.width = h.height = 1; h.style.cssText = 'position:absolute;left:-9999px;width:640px;height:360px'; document.body.append(h); const g = new Glaz(h, [-18, 24.5, 17.4, -6.5], {bezVideokarty: true, posle: q => cifry(q)}); g.k_({dl: st.dl, pik: st.pik, ug: UGOL[st.izgib], ob: st.gust}, true);
  const t = $('tgFoto'), c = t.getContext('2d'), k = 640 / 42.5; c.fillStyle = '#E6D6C4'; c.fillRect(0, 0, 640, 360); if (g3.im) c.drawImage(g3.im, (KADR.x0 + 18) * k, (17.4 - KADR.y0) * k, (KADR.x1 - KADR.x0) * k, (KADR.y0 - KADR.y1) * k); c.drawImage(h, 0, 0, 640, 360); h.remove();
}
const nazad = () => { $('forma').hidden = false; $('gotovo').hidden = true; }; $('eshche').onclick = () => { nazad(); $('zapis').scrollIntoView(); };

// ---------- палец ----------
(() => {
  const r = $('ruchka'), z = $('zona'), el = $('glaz'); let id = null, dx = 0, dy = 0, y0 = 0, prok = 0;
  const vesti = e => {
    const b = el.getBoundingClientRect(), x = e.clientX - b.left - dx, y = e.clientY - b.top - dy, q = g1.poTochke(x, y + 38, 8, 16); st.pik = Math.min(.93, Math.max(.32, q.pik)); st.dl = Math.min(16, Math.max(8, q.dl)); st.trogal = true;
    // дальше длины нет: пусть палец крутит страницу, а не упирается
    const lish = q.dl > 19.5 ? -1 : 0; if (lish && prok) scrollBy(0, prok - e.clientY); prok = lish ? e.clientY : 0; if (st.est0) svoi(false); obnovit();
  };
  const nach = e => { if (id !== null || e.button > 0) return; id = e.pointerId; const b = el.getBoundingClientRect(); dx = e.target.closest('#ruchka') ? e.clientX - b.left - g1.rx : 0; dy = e.target.closest('#ruchka') ? e.clientY - b.top - g1.ry : 0; g1.palec = true; r.classList.add('tyanut'); e.currentTarget.setPointerCapture(id); e.preventDefault(); vesti(e); };
  const kon = e => { if (e.pointerId !== id) return; id = null; g1.palec = false; r.classList.remove('tyanut'); prok = 0; st.dl = Math.round(st.dl); obnovit(); };
  for (const q of [r, z]) { q.addEventListener('pointerdown', nach); q.addEventListener('pointermove', e => { if (e.pointerId === id) vesti(e); }); q.addEventListener('pointerup', kon); q.addEventListener('pointercancel', kon); q.addEventListener('lostpointercapture', kon); }
  r.addEventListener('keydown', e => { const k = {ArrowUp: [1, 0], ArrowDown: [-1, 0], ArrowLeft: [0, -.06], ArrowRight: [0, .06]}[e.key]; if (!k) return; e.preventDefault(); st.dl = Math.min(16, Math.max(8, Math.round(st.dl) + k[0])); st.pik = Math.min(.93, Math.max(.32, st.pik + k[1])); st.trogal = true; obnovit(); });
})();
function svoi(da) { st.est0 = da; $('svoi').setAttribute('aria-pressed', da); $('svoi').textContent = da ? 'Как станет' : 'Как было'; g1.k_({est: da ? 0 : 1}); obnovit(); }
$('svoi').onclick = () => svoi(!st.est0);
$('fGlaz').addEventListener('change', e => { st.vid = e.target.value; st.trogal = true; const p = {obychnyj: [10, .74, 'D'], navisshee: [12, .5, 'D'], ugolok: [12, .64, 'D']}[st.vid]; [st.dl, st.pik, st.izgib] = p; document.querySelector(`[name=izgib][value=${st.izgib}]`).checked = true; if (st.est0) svoi(false); obnovit(); });
$('fIzgib').addEventListener('change', e => { st.izgib = e.target.value; st.trogal = true; if (st.est0) svoi(false); obnovit(); }); $('fGust').addEventListener('change', e => { st.gust = +e.target.value; st.trogal = true; if (st.est0) svoi(false); obnovit(); });

document.querySelectorAll('[data-primer]').forEach(b => b.onclick = () => { const [dl, pik, iz, gu] = b.dataset.primer.split(' '); Object.assign(st, {vid: 'obychnyj', dl: +dl, pik: +pik, izgib: iz, gust: +gu, trogal: true}); for (const [n, v] of [['vid', st.vid], ['izgib', iz], ['gust', gu]]) document.querySelector(`[name=${n}][value="${v}"]`).checked = true; if (st.est0) svoi(false); scrollTo({top: 0, behavior: spokojno ? 'auto' : 'smooth'}); setTimeout(obnovit, spokojno ? 0 : 450); });
// ---------- старт ----------
document.querySelectorAll('.vybory input').forEach(q => { q.checked = q.defaultChecked; }); $('dni').value = 21;
okna.forEach(g => { const im = new Image; im.alt = ''; im.src = MUTNO; im.style.opacity = 1; im.style.filter = 'blur(9px)'; g.im = im; mesto(g, im); g.kadry.append(im); });
risujChasy(); obnovit({srazu: true}); noska(true); knopkaFormy(); document.fonts?.ready.then(() => okna.forEach(g => g.risuj()));
// фото ниже ждут, пока догрузится глаз: на медленной сети он важнее
const foto = () => document.querySelectorAll('img[data-src]').forEach(i => { i.src = i.dataset.src; i.removeAttribute('data-src'); });
addEventListener('scroll', () => { if (scrollY > innerHeight) foto(); }, {passive: true});
gruzit().then(foto);
let shirina = innerWidth, zh; addEventListener('resize', () => { clearTimeout(zh); zh = setTimeout(() => { if (innerWidth === shirina && !shir.matches && Math.abs($('glaz').clientHeight - g1.v) < 2) return; shirina = innerWidth; okna.forEach(podognat); veko(shemaResnic(st.dl, st.pik)); }, 120); });
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(E => E.forEach(e => { const g = okna.find(q => q.el === e.target); if (g) g.viden = e.isIntersecting; })); okna.forEach(g => io.observe(g.el));
  const L = $('lipkaya'), poKursu = new IntersectionObserver(([e]) => { const k = e.isIntersecting; L.classList.toggle('temno', k); L.dataset.uslug = k ? 'kurs' : 'resnicy'; L.firstElementChild.textContent = k ? 'Место на курсе' : 'Записаться'; const c = L.querySelector('b'); if (k) { delete c.dataset.cena; c.textContent = rub(24000); } else { c.dataset.cena = ''; c.textContent = st.trogal ? rub(GUST[st.gust].cena) : 'от ' + rub(2200); } }, {rootMargin: '-85% 0px 0px'}); poKursu.observe($('kurs'));
  const vidno = new Set, fG = $('fGlaz'), naStr = document.querySelector('.vyshlo .knopka'); let proshla = false, vidPodbor = true;
  lipka = () => L.classList.toggle('spryat', vidno.size > 0 || !(proshla || (st.trogal && (scrollY > 24 || fG.getBoundingClientRect().bottom < innerHeight - 84))) || (shir.matches && !vidPodbor));
  new IntersectionObserver(([e]) => { vidPodbor = e.isIntersecting; lipka(); }, {rootMargin: '0px 0px -60%'}).observe($('podbor'));
  addEventListener('scroll', () => lipka(), {passive: true});
  const io2 = new IntersectionObserver(E => { E.forEach(e => { e.isIntersecting ? vidno.add(e.target) : vidno.delete(e.target); if (e.target === naStr) proshla = !e.isIntersecting && e.boundingClientRect.top < 0; }); lipka(); }, {rootMargin: '0px 0px -40px'}); [$('zapis'), $('podval'), document.querySelector('.kursC .knopka'), naStr].forEach(q => io2.observe(q));
}
window.__byuti = {st, g1, g2, g3, obnovit};
})();
