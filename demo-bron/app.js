// Поляна: по настоящим броням зажигаем окна, у свободных домиков ставим цену. Нажатие ведёт в форму брони.
(function () {
  'use strict';
  const $ = (x) => document.querySelector(x), host = $('[data-bron]'), OGNI = {"shir": {"sloi": {"sosna": {"f": "shir-sosna.webp", "l": 0.0, "t": 32.0, "w": 54.208}, "kedr": {"f": "shir-kedr.webp", "l": 6.417, "t": 11.407, "w": 66.875}, "olha": {"f": "shir-olha.webp", "l": 38.208, "t": 51.037, "w": 61.083}, "ryabina.1": {"f": "shir-ryabina.1.webp", "l": 33.125, "t": 9.407, "w": 52.792}, "ryabina.2": {"f": "shir-ryabina.2.webp", "l": 50.833, "t": 10.222, "w": 44.708}, "banya": {"f": "shir-banya.webp", "l": 14.667, "t": 48.593, "w": 75.417}, "baken": {"f": "shir-baken.webp", "l": 34.375, "t": 47.481, "w": 64.833}}, "dym": {"sosna": [15.92, 57.9], "kedr": [44, 37.73], "olha": [76.99, 51.79], "ryabina": [62.35, 33.39], "banya": [51.28, 63.46]}, "ceny": {"sosna": [18.55, 60.11], "kedr": [43.27, 42.87], "olha": [75.45, 51.99], "ryabina": [64.91, 35.14], "banya": [53.52, 66.5]}}, "tel": {"sloi": {"sosna": {"f": "tel-sosna.webp", "l": 0.0, "t": 36.897, "w": 59.907}, "kedr": {"f": "tel-kedr.webp", "l": 0.0, "t": 21.793, "w": 91.574}, "olha": {"f": "tel-olha.webp", "l": 37.593, "t": 52.0, "w": 62.407}, "ryabina.1": {"f": "tel-ryabina.1.webp", "l": 27.685, "t": 20.414, "w": 72.315}, "ryabina.2": {"f": "tel-ryabina.2.webp", "l": 53.333, "t": 20.621, "w": 46.667}, "banya": {"f": "tel-banya.webp", "l": 6.296, "t": 48.276, "w": 93.704}, "baken": {"f": "tel-baken.webp", "l": 32.407, "t": 47.448, "w": 67.593}}, "dym": {"sosna": [6.09, 59.71], "kedr": [44.35, 41.51], "olha": [92.26, 52.95], "ryabina": [70.87, 36.83], "banya": [56.36, 63.21]}, "ceny": {"sosna": [13.5, 56.2], "kedr": [44, 40.6], "olha": [86.5, 48.4], "ryabina": [79, 38.4], "banya": [56, 61.2]}}}, TIHO = matchMedia('(prefers-reduced-motion:reduce)').matches, SHIR = matchMedia('(min-width:760px) and (min-aspect-ratio:1/1)'), RYADOM = matchMedia('(min-width:1100px)');
  const DN = ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'], DNI = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'], MES = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  const plus = (iso, n) => new Date(Date.parse(iso) + n * 864e5).toISOString().slice(0, 10), dn = (iso) => (new Date(iso).getUTCDay() + 6) % 7, rub = (n) => n.toLocaleString('ru-RU').replace(/\s/g, '\u00a0') + '\u00a0₽';
  const el = (t, k, ...d) => { const e = document.createElement(t); if (k) e.className = k; e.append(...d); return e; };
  // Комнаты поляны по порядку: в Рябине их две, у каждой своё окно
  const KOMN = [['sosna', 0, 'sosna'], ['kedr', 0, 'kedr'], ['olha', 0, 'olha'], ['ryabina', 0, 'ryabina.1'], ['ryabina', 1, 'ryabina.2']], SLOVOM = { sosna: 'Сосна', kedr: 'Кедр', olha: 'Ольха', ryabina: 'Рябина' };
  let D = null, den = -1, banya = {}, hod = 0, sam = !TIHO, vidno = true;
  const ogni = {}, dymy = {}, ceny = {};

  function sloi() {
    const V = OGNI[SHIR.matches ? 'shir' : 'tel'], O = $('#ogni'), C = $('#ceny'); O.replaceChildren(); C.replaceChildren();
    for (const [id, x] of Object.entries(V.sloi)) { const i = new Image(); i.src = `img/${x.f}`; i.alt = ''; i.decoding = 'async'; Object.assign(i.style, { left: x.l + '%', top: x.t + '%', width: x.w + '%' }); if (id === 'baken') i.className = 'mayak'; O.append(i); ogni[id] = i; }
    for (const [id, [x, y]] of Object.entries(V.dym)) { const d = el('div', 'dym', el('i'), el('i'), el('i')); d.style.left = x + '%'; d.style.top = y + '%'; O.append(d); dymy[id] = d; }
    for (const [id, [x, y]] of Object.entries(V.ceny)) { const b = el('button', 'cena'); b.type = 'button'; b.style.left = x + '%'; b.style.top = y + '%'; b.onclick = () => vybrat(id); C.append(b); ceny[id] = b; }
  }
  const zanyat = (id, i, d) => D.domiki.find((x) => x.id === id).nochi[i][d] !== '0';
  const nachalo = () => (D.segodnya_pozdno ? 1 : 0);
  function vecher(n, chelovek) {
    if (!D) return; den = n; const data = plus(D.segodnya, n), svob = [];
    for (const [id, i, okno] of KOMN) { const z = zanyat(id, i, n); ogni[okno]?.classList.toggle('gorit', z); if (i === 0) dymy[id]?.classList.toggle('gorit', z || (id === 'ryabina' && zanyat(id, 1, n))); }
    for (const d of D.domiki) { const est = d.nochi.some((x) => x[n] === '0'), b = ceny[d.id]; b.classList.toggle('est', est); if (est) { b.replaceChildren(d.imya, el('b', '', rub(d.ceny[n]))); b.setAttribute('aria-label', `${d.imya}, ${rub(d.ceny[n])} за ночь, выбрать`); svob.push(d.imya); } }
    const bz = banya[data]; ogni.banya.classList.toggle('gorit', !!bz?.zan); dymy.banya.classList.toggle('gorit', !!bz?.zan); const bb = ceny.banya; bb.classList.toggle('est', !!bz && !bz.zan); if (bz && !bz.zan) { bb.replaceChildren('Баня', el('b', '', `${rub(bz.c)}/час`)); bb.setAttribute('aria-label', `Баня, ${rub(bz.c)} за час, выбрать`); }
    document.querySelectorAll('#dni button').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.n === n)));
    const s = $('#slovo'); s.setAttribute('aria-live', chelovek ? 'polite' : 'off'); const kogda = `${DNI[dn(data)]}, ${+data.slice(8)} ${MES[+data.slice(5, 7) - 1]}: `;
    s.textContent = kogda + (!svob.length ? 'все домики заняты, посмотрите соседний вечер.' : svob.length === 1 ? `свободен один домик, ${svob[0]}.` : `свободны ${svob.slice(0, -1).join(', ')} и ${svob.at(-1)}.`); $('#k-datam').textContent = svob.length ? `Приехать ${+data.slice(8)} ${MES[+data.slice(5, 7) - 1]}` : 'Выбрать другие даты';
  }
  function risovat() {
    const O = $('#dni'), n0 = nachalo(); O.replaceChildren(...Array.from({ length: 14 }, (_, k) => { const n = n0 + k, data = plus(D.segodnya, n), z = KOMN.map(([id, i]) => zanyat(id, i, n)), sv = z.filter((x) => !x).length, b = el('button', dn(data) > 3 && dn(data) < 6 ? 'vyh' : '', el('small', '', DN[dn(data)]), el('b', '', String(+data.slice(8))), el('span', 'okna', ...z.map((x) => el('i', x ? 'g' : '')))); b.type = 'button'; b.dataset.n = n; b.setAttribute('aria-label', `${+data.slice(8)} ${MES[+data.slice(5, 7) - 1]}, ${DNI[dn(data)].toLowerCase()}: свободно ${sv} из 5`); b.onclick = () => { stop(); vecher(n, true); }; return b; }));
    if (den < n0) den = n0; vecher(den);
  }
  // Занята ли баня вечером: спрашиваем те же часы, что и форма
  async function bani() { try { const n0 = nachalo(), q = new URLSearchParams({ banya: 'banya', chasov: 2, gostej: 4, zhivut: 0, ot: plus(D.segodnya, 0), do: plus(D.segodnya, n0 + 14) }), r = await (await fetch(`${window.POKAZ_STUDIYA.server}/bron_chasy?${q}`)).json(); banya = Object.fromEntries((r.dni || []).map((x) => [x.data, (() => { const v = x.vremya.filter((y) => y.t >= 17 * 60 && y.t <= 21 * 60); return { zan: v.length < 3, c: Math.round((v[0]?.c || 0) / 2) }; })()])); vecher(den); } catch { /* без бани поляна тоже понятна */ } }
  // Сами листаем вечера, пока человек не тронул
  const stop = () => { sam = false; clearInterval(hod); };
  const listat = () => { clearInterval(hod); if (!sam) return; let shagov = 0; hod = setInterval(() => { if (!vidno || document.hidden) return; if (++shagov > 13) return stop(); const n0 = nachalo(); vecher(n0 + ((den - n0 + 1) % 14)); }, 2600); };
  function vybrat(id) { stop(); const data = plus(D.segodnya, den); if (id === 'banya') { const k = document.querySelector('[data-bron]').shadowRoot?.querySelectorAll('.rezh button')[1]; k?.click(); $('#bron').scrollIntoView(); return; } host.bron.vybrat({ dom: id, s: data }); }

  sloi(); SHIR.addEventListener('change', () => { sloi(); if (D) vecher(den); });
  $('#verh').addEventListener('pointerdown', stop); $('#verh').addEventListener('focusin', stop);
  if (window.IntersectionObserver) new IntersectionObserver(([e]) => { vidno = e.isIntersecting; $('#verh').classList.toggle('vidno', vidno); }, { threshold: 0.2 }).observe($('.kadr')); else $('#verh').classList.add('vidno');
  $('#k-datam').addEventListener('click', (e) => { if (!D) return; e.preventDefault(); stop(); const est = D.domiki.some((d) => d.nochi.some((x) => x[den] === '0')); host.bron.vybrat(est ? { s: plus(D.segodnya, den) } : {}); });
  document.querySelectorAll('[data-dom]').forEach((b) => b.addEventListener('click', () => { if (!D) return; if (b.dataset.dom === 'banya') vybrat('banya'); else host.bron.vybrat({ dom: b.dataset.dom }); }));
  host.addEventListener('bron', (e) => { const x = e.detail; if (x.tip === 'dannye') { const pervyj = !D; D = x.dannye; risovat(); bani(); if (pervyj) listat(); } if (x.tip === 'gotovo') prishla(); });
  document.addEventListener('pokaz-izmenilos', () => D && setTimeout(() => host.bron.obnovit(), 60));

  // ---------- телефон хозяина ----------
  const T = $('#telefon'), otkryt = () => { T.classList.add('otkryt'); document.documentElement.style.overflow = 'hidden'; history.pushState({ hozyain: 1 }, ''); $('#zakryt').focus(); }, zakryt = () => { if (!T.classList.contains('otkryt')) return; T.classList.remove('otkryt'); document.documentElement.style.overflow = ''; setTimeout(() => { const g = host.shadowRoot?.querySelector('.got h3'), p = $('.prishla p'); if (g && p && g.textContent !== 'Заявка у хозяина') p.textContent = 'Гость увидел ваш ответ. Экран хозяина можно открыть ещё раз.'; }, 1500); };
  addEventListener('message', (e) => { if (e.data?.pokaz !== 'sajt') return; if (T.classList.contains('otkryt')) $('#zakryt').click(); else $('#verh').scrollIntoView(); });
  $('#otkryt').addEventListener('click', otkryt); $('#zakryt').addEventListener('click', () => { zakryt(); if (history.state?.hozyain) history.back(); }); addEventListener('popstate', zakryt); RYADOM.addEventListener('change', zakryt);
  function prishla() {
    $('#slovo-h').textContent = 'Заявка уже здесь. Нажмите на неё, подтвердите, и посмотрите, что изменится у гостя.'; T.classList.add('novoe'); setTimeout(() => T.classList.remove('novoe'), 6000);
    if (!$('.prishla')) { const k = el('button', 'knopka', 'Посмотреть глазами хозяина'); k.type = 'button'; k.onclick = otkryt; host.after(el('div', 'prishla', el('p', '', 'Заявка уже в телефоне хозяина. Подтвердите её сами и вернитесь: здесь появится ответ.'), k)); }
  }
  $('#zanovo').addEventListener('click', () => window.POKAZ.zanovo());
})();
