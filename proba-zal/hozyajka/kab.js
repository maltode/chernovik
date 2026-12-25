// Страница хозяйки. Правила: один экран на одно дело, перед сохранением видно, что получится, любую правку можно вернуть.
// Разметку собираем только из текста, поэтому чужой код из любого поля здесь не сработает.
(function () {
  'use strict';
  const N = window.KAB_NASTROJKI, PAM = 'kabinet:' + N.studiya, $ = (i) => document.getElementById(i);
  const DNI = ['понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота', 'воскресенье'], VDNI = ['в понедельник', 'во вторник', 'в среду', 'в четверг', 'в пятницу', 'в субботу', 'в воскресенье'];
  const IOS = /iPhone|iPad/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), TELEFON = IOS || /Android/i.test(navigator.userAgent);
  const NA_EKRANE = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true, SHIROKO = matchMedia('(min-width:1180px)');
  let S = null, itog = null, chern = null, svyazi = true, ustanovka = null, pokolenie = 0;

  // ---------- мелочи ----------
  const pamyat = { get(k) { try { return localStorage.getItem(PAM + ':' + k); } catch { return null; } }, set(k, v) { try { v === null ? localStorage.removeItem(PAM + ':' + k) : localStorage.setItem(PAM + ':' + k, v); } catch { /* память закрыта */ } } };
  function h(teg, svo, ...deti) {
    const [t, ...kl] = teg.split('.'), e = document.createElement(t || 'div'); if (kl.length) e.className = kl.join(' ');
    for (const [k, v] of Object.entries(svo || {})) { if (v === undefined || v === null || v === false) continue; if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'value') e.value = v; else e.setAttribute(k, v === true ? '' : v); }
    e.append(...deti.flat(9).filter((x) => x !== null && x !== undefined && x !== false)); return e;
  }
  const knopka = (slovo, kl, f, dop) => h('button.' + kl, { type: 'button', onclick: f, ...dop }, slovo);
  const chislo = (n, a, b, c) => { const d = n % 10, e = n % 100; return d === 1 && e !== 11 ? a : d > 1 && d < 5 && (e < 12 || e > 14) ? b : c; };
  const skolko = (n, a, b, c) => `${n} ${chislo(n, a, b, c)}`;
  const s_bolshoj = (t) => t[0].toUpperCase() + t.slice(1);
  const den = (iso) => new Date(iso + 'T00:00Z').toLocaleDateString('ru', { day: 'numeric', month: 'long', timeZone: 'UTC' });
  const dn = (iso) => (new Date(iso + 'T00:00Z').getUTCDay() + 6) % 7;
  const mestnoe = (ts) => new Date(ts + S.studiya.poyas * 3600e3).toISOString();
  function kogda(ts) { const d = mestnoe(ts).slice(0, 10), t = mestnoe(ts).slice(11, 16), v = mestnoe(S.ts - 86400e3).slice(0, 10); return (d === S.segodnya ? 'сегодня' : d === v ? 'вчера' : den(d)) + ' в ' + t; }
  const uid = () => [...crypto.getRandomValues(new Uint8Array(12))].map((x) => x.toString(16).padStart(2, '0')).join('');
  const pauza = (ms) => new Promise((r) => setTimeout(r, ms));

  // ---------- связь ----------
  class Beda extends Error { constructor(t, o = {}) { super(t); Object.assign(this, o); } }
  // Связь оборвалась, и не ясно, дошло ли. Помним ключ этого дела: нажмут ещё раз то же самое, сервер узнает его и второй раз не спишет
  const NE_YASNO = new Map(), POMNIM = 30 * 60e3;
  async function zapros(put, telo0 = {}, zhdat = 25000) {
    const pov = put.startsWith('h/') && put !== 'h/foto' ? put + JSON.stringify(telo0) : '', bylo = pov && NE_YASNO.get(pov), povtor = bylo && Date.now() - bylo.ts < POMNIM ? bylo.kl : uid(), telo = pov ? { ...telo0, povtor } : telo0;
    const neYasno = (da) => { if (pov) da ? NE_YASNO.set(pov, { kl: povtor, ts: Date.now() }) : NE_YASNO.delete(pov); };
    const stop = new AbortController(), t = setTimeout(() => stop.abort(), zhdat), kl = pamyat.get('klyuch'); let r, o;
    try { r = await fetch(`${N.server}/${put}`, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(kl ? { Authorization: 'Bearer ' + kl } : {}) }, body: JSON.stringify(telo), signal: stop.signal, credentials: 'omit', cache: 'no-store' }); o = await r.json(); }
    catch { neYasno(true); throw new Beda('Нет связи. То, что вы ввели, не пропало. Нажмите ещё раз, когда появится интернет: дважды одно и то же не запишется.', { svyaz: true }); } finally { clearTimeout(t); }
    neYasno(r.status >= 500);
    if (r.status === 401 && put !== 'vhod') { pamyat.set('klyuch', null); pamyat.set('dannye', null); S = null; vhod('Войдите, пожалуйста, ещё раз.'); throw new Beda('Нужно войти ещё раз.', { vhod: true }); }
    if (!r.ok) throw new Beda(o.oshibka || 'Не получилось. Попробуйте ещё раз.', { kod: r.status, ...o });
    return o;
  }
  const sajtSejchas = async () => { const r = await fetch(N.server + '/sajt', { cache: 'no-store', credentials: 'omit', signal: AbortSignal.timeout(12000) }); if (!r.ok) throw new Error('sajt'); return r.json(); };
  // Пока идёт дело, кнопка говорит об этом, а второе нажатие ничего не делает
  async function delaem(b, slovo, f) {
    if (b.getAttribute('aria-disabled') === 'true') return; const bylo = b.textContent; b.setAttribute('aria-disabled', 'true'); b.textContent = slovo;
    const t = setTimeout(() => { b.textContent = 'Связь медленная, ещё немного…'; }, 5000);
    try { return await f(); } finally { clearTimeout(t); b.removeAttribute('aria-disabled'); b.textContent = bylo; }
  }
  async function obnovit() {
    try { S = await zapros('h/vse'); svyazi = true; pamyat.set('dannye', JSON.stringify(S)); }
    catch (e) { if (!e.svyaz) throw e; svyazi = false; if (!S) { try { S = JSON.parse(pamyat.get('dannye')); } catch { /* пусто */ } } if (!S) throw e; }
  }

  // ---------- экраны ----------
  const MARSHRUTY = {}, DVERI = [], EKRAN = $('ekran');
  const perejti = (put) => { if (location.hash === '#' + put || (!put && !location.hash.slice(1))) risovat(); else location.hash = put; };
  const nazadV = (put, slovo) => h('div.nazad', null, knopka(slovo || 'Назад', 'nazad-kn', () => { itog = null; perejti(put); }));
  const zagolovok = (x, pod) => [h('h1', null, x), pod && h('p.tih', null, pod)];
  function bezSvyazi() { return svyazi ? null : h('div.itog.beda', { role: 'status' }, h('b', null, 'Интернета сейчас нет'), `Показываю, как было ${kogda(S.ts)}. Поменять получится, когда связь вернётся.`, h('br'), knopka('Проверить связь', 'ss', (e) => delaem(e.currentTarget, 'Проверяю…', async () => { await obnovit(); risovat(); }))); }
  function plashka() {
    if (!itog) return null; const x = itog;
    return h('div.itog' + (x.beda ? '.beda' : ''), { role: 'status', id: 'itog' }, h('b', null, x.zag), x.tekst, x.pravka ? [h('br'), knopka(x.uverena ? 'Да, всё равно' : x.snova ? 'Сделать снова' : 'Вернуть как было', 'ss', (e) => vernut(e.currentTarget, x.pravka, x.snova, x.uverena))] : null);
  }
  function pokazat(...deti) { EKRAN.className = ''; EKRAN.replaceChildren(...deti.flat(9).filter(Boolean)); }
  async function risovat() {
    if (!S) return; const [imya, ...a] = decodeURIComponent(location.hash.slice(1)).split('/'), m = MARSHRUTY[imya] || MARSHRUTY['']; const moj = ++pokolenie; if (itog && itog.gde === undefined) itog.gde = imya || ''; if (itog && itog.gde !== (imya || '')) itog = null;   // сообщение живёт на том экране, где появилось
    if (imya !== 'prosmotr') { if (chern && SHIROKO.matches && !['cena', 'zanyatie', 'tekst', 'kontakt', 'foto', 'vyhodnoj', 'obyavlenie'].includes(imya)) chern = null; }
    ramkaSejchas(); scrollTo({ top: 0, behavior: 'instant' }); await m(...a); if (moj === pokolenie && !EKRAN.contains(document.activeElement)) EKRAN.focus({ preventScroll: true });
  }
  const cenyPoryadok = () => { const o = []; S.ceny.forEach((c) => { const b = o.find((x) => x.blok === c.blok); b ? b.sp.push(c) : o.push({ blok: c.blok, imya: (S.bloki || {})[c.blok] || '', sp: [c] }); }); return o; };

  // ---- главный экран
  function opisanie() {
    const ch = S.ceny.map((c) => +c.cena).filter((x) => x > 0), tel = S.kontakty.find((k) => k.tip === 'telefon'), v = S.vyhodnye[0], ob = S.obyavleniya[0];
    return [
      S.ceny.length && ['Цены', 'ceny', skolko(S.ceny.length, 'строка', 'строки', 'строк') + (ch.length ? `, от ${Math.min(...ch).toLocaleString('ru')} ₽` : '')],
      S.raspisanie.length || S.rezhimy.zapis ? ['Расписание', 'raspisanie', S.raspisanie.length ? skolko(S.raspisanie.length, 'занятие', 'занятия', 'занятий') + ' в неделю' : 'пока пусто'] : null,
      ['Выходные и праздники', 'vyhodnye', v ? 'закрыто ' + v.kogda : 'закрытых дней нет'],
      ['Объявление', 'obyavlenie', ob ? '«' + (ob.tekst.length > 50 ? ob.tekst.slice(0, 50) + '…' : ob.tekst) + '»' : 'на сайте сейчас нет'],
      S.teksty.length && ['Тексты', 'teksty', S.teksty.slice(0, 3).map((t) => t.imya).join(', ')],
      S.kontakty.length && [tel ? 'Телефон и адрес' : 'Адрес и часы', 'kontakty', tel ? tel.znach : S.kontakty[0].znach.split('\n')[0]],
      S.foto.length && ['Фото', 'foto', skolko(S.foto.length, 'снимок', 'снимка', 'снимков')],
    ].filter(Boolean);
  }
  const dver = (slovo, put, pod, kl = '') => h('button.dver' + kl, { type: 'button', onclick: () => { itog = null; perejti(put); } }, h('b', null, slovo), h('span', null, pod));
  MARSHRUTY[''] = () => {
    const p = S.pravki.find((x) => !x.vernuli);
    pokazat(h('div.verh', null, h('b', null, S.studiya.nazvanie), h('a', { href: '../', target: '_blank', rel: 'noopener' }, 'Мой сайт')), bezSvyazi(), plashka(),
      DVERI.map((f) => f(S)), S.rezhimy.pravki && [h(DVERI.length ? 'h1.razdel' : 'h1', null, DVERI.length ? 'Что меняем на сайте?' : 'Что меняем?'),
      h('ul.dveri', null, opisanie().map(([a, b, c]) => h('li', null, dver(a, b, c))))],
      S.rezhimy.pravki && p && !itog && h('div.kart', null, h('p.tih.mal', null, 'Последняя правка, ' + kogda(p.ts)), h('p', null, p.chto), knopka('Вернуть как было', 'kn.vtor', (e) => vernut(e.currentTarget, p.id))),
      h('div.konec', null, S.rezhimy.pravki && S.pravki.length > 0 && knopka('Все последние правки', 'ss', () => perejti('pravki')), !N.primer && !NA_EKRANE && TELEFON && knopka('Поставить значок на экран телефона', 'ss', () => perejti('znachok')), !N.primer && knopka('Вход и пароль', 'ss', () => perejti('vhod')), knopka('Помощь', 'ss', () => perejti('pomoshch'))));
  };

  // ---- списки
  const spisokStrok = (sp, f, put) => sp.map((x) => h('button.str' + (itog?.id === x.id ? '.novaya' : ''), { type: 'button', onclick: () => { itog = null; perejti(put + '/' + x.id); } }, f(x)));
  MARSHRUTY.ceny = () => { const g = cenyPoryadok(); pokazat(nazadV(''), bezSvyazi(), plashka(), zagolovok('Цены', 'Нажмите на строку, которую нужно поменять.'), h('div.spisok', null, g.map((b) => [b.imya && g.length > 1 && h('h2', null, b.imya), spisokStrok(b.sp, (c) => [h('span', null, c.nazvanie, c.poyasnenie && h('small', null, c.poyasnenie.split('\n')[0].slice(0, 90))), h('em' + (c.slovom.length > 14 ? '.dlin' : ''), null, c.slovom)], 'cena'), knopka(g.length > 1 && b.imya ? 'Добавить строку сюда' : 'Добавить строку', 'ss', () => perejti('cena/novaya/' + b.blok))]))); };
  MARSHRUTY.raspisanie = () => pokazat(nazadV(''), bezSvyazi(), plashka(), zagolovok('Расписание', 'Нажмите на занятие, чтобы поменять день, время или название.'),
    DNI.map((d, i) => { const z = S.raspisanie.filter((x) => x.den === i); return z.length ? [h('h2', null, s_bolshoj(d)), spisokStrok(z, (x) => [h('time', null, x.vremya), h('span', null, x.nazvanie, (x.poyasnenie || x.mest) && h('small', null, [x.poyasnenie, S.rezhimy.zapis && x.mest && 'мест ' + x.mest].filter(Boolean).join(', ')))], 'zanyatie')] : null; }),
    !S.raspisanie.length && h('p.pusto', null, 'Занятий пока нет. Добавьте первое, и оно сразу появится на сайте.'), h('div.niz', null, knopka('Добавить занятие', 'kn.vtor', () => perejti('zanyatie/novoe'))));
  MARSHRUTY.teksty = () => pokazat(nazadV(''), bezSvyazi(), plashka(), zagolovok('Тексты', 'Какой текст меняем?'), h('div', null, spisokStrok(S.teksty, (t) => [h('span', null, t.imya, h('small', null, t.tekst.replace(/\n/g, ' ').slice(0, 90) + (t.tekst.length > 90 ? '…' : '')))], 'tekst')));
  MARSHRUTY.kontakty = () => pokazat(nazadV(''), bezSvyazi(), plashka(), zagolovok('Телефон и адрес', 'Что меняем? На сайте поменяется везде сразу.'), h('div', null, spisokStrok(S.kontakty, (k) => [h('span', null, k.imya, h('small', null, k.znach.replace(/\n/g, ', ')))], 'kontakt')));
  const fotoAdres = (f) => (f.put ? `${N.server}/foto/${f.put}` : new URL(f.bylo || '', new URL('../' + (f.stranica || ''), location.href)).href);
  MARSHRUTY.foto = (id) => { if (id) return odnoFoto(id); pokazat(nazadV(''), bezSvyazi(), plashka(), zagolovok('Фото', 'Какой снимок меняем?'), h('div', null, spisokStrok(S.foto, (f) => [h('img', { src: fotoAdres(f), alt: '', loading: 'lazy' }), h('span', null, f.imya, h('small', null, f.put ? 'ваше фото' : 'фото, которое было сразу'))], 'foto'))); };
  MARSHRUTY.vyhodnye = () => pokazat(nazadV(''), bezSvyazi(), plashka(), zagolovok('Выходные и праздники', 'Закрываете студию на день или на каникулы? Вверху сайта появится строчка с датами. Когда дни пройдут, она уберётся сама.'),
    S.vyhodnye.length ? h('div', null, spisokStrok(S.vyhodnye, (v) => [h('span', null, 'Закрыто ' + v.kogda, v.tekst && h('small', null, v.tekst))], 'vyhodnoj')) : h('p.pusto', null, 'Сейчас закрытых дней нет.'), h('div.niz', null, knopka('Закрыть дни', 'kn', () => perejti('vyhodnoj/novyj'))));

  // ---- правка одного куска. polya: что спросить; sobrat: что отправить
  function polyaForm(sp) {
    const o = {}; sp.filter(Boolean).forEach(([imya, slovo, znach, dop = {}]) => {
      const { podskazka, varianty, dlinnyj, ...a } = dop, id = 'p-' + imya;
      const i = varianty ? h('select', { id, ...a }, varianty.map(([v, t]) => h('option', { value: v }, t))) : h(dlinnyj ? 'textarea' : 'input', { id, autocomplete: 'off', ...a }); i.value = znach ?? '';
      o[imya] = { i, el: h('div.pole', null, h('label', { for: id }, slovo), i, podskazka && h('p.tih', { id: id + '-p' }, podskazka)) };
    }); return o;
  }
  const ZHAL = { cena: 'ceny', zanyatie: 'raspisanie', tekst: 'teksty', kontakt: 'kontakty', foto: 'foto', vyhodnoj: 'vyhodnye', obyavlenie: '' };
  function pravka({ vid, x, zag, pod, polya, sobrat, ubrat, stranica, posle, sverhu }) {
    const kuda = ZHAL[vid], P = polyaForm(polya), kl = chern?.vid === vid && chern.id === (x?.id || null) ? chern.kl : uid();
    if (chern && chern.vid === vid && chern.id === (x?.id || null)) for (const [k, v] of Object.entries(chern.vvod)) if (P[k]) P[k].i.value = v;   // вернулись «Исправить»: ввод на месте
    let uverena = false; const osh = h('p.osh', { role: 'alert' }), telo = () => ({ vid, ...(uverena ? { uverena } : {}), ...(x?.id ? { id: x.id, ver: chern?.ver ?? x.ver } : { kl }), dannye: { ...(x || {}), ...sobrat(Object.fromEntries(Object.entries(P).map(([k, v]) => [k, v.i.value]))) } });
    const zapomnit = (ver) => { chern = { vid, id: x?.id || null, kl, ver, vvod: Object.fromEntries(Object.entries(P).map(([k, v]) => [k, v.i.value])), stranica: stranica ?? x?.stranica ?? '', kuda }; };
    const beda = (e, eshche) => {
      if (e.vhod) return; Object.values(P).forEach((p) => p.i.removeAttribute('aria-invalid')); osh.textContent = e.message; if (e.pole && P[e.pole]) { P[e.pole].i.setAttribute('aria-invalid', 'true'); P[e.pole].i.focus(); }
      osh.scrollIntoView({ block: 'center', behavior: 'instant' });
      f.classList.toggle('sporit', !!(e.sejchas || e.net || e.sprosit)); if (e.sprosit) osh.after(h('div', { id: 'spor' }, knopka('Оставить как есть', 'kn.vtor', () => { chern = null; perejti(kuda); }), knopka('Да, поменять', 'kn.kont', (ev) => { uverena = true; eshche(ev.currentTarget); }))); if (e.sejchas) osh.after(h('div', { id: 'spor' }, knopka('Оставить как на сайте', 'kn.vtor', async () => { chern = null; await obnovit(); perejti(kuda); }), knopka('Поставить моё', 'kn.kont', (ev) => { $('spor')?.remove(); zapomnit(e.sejchas.ver); x.ver = e.sejchas.ver; sohr(ev.currentTarget); })));
      if (e.net) osh.after(h('div', { id: 'spor' }, knopka('Понятно', 'kn.vtor', async () => { chern = null; await obnovit(); perejti(kuda); })));
    };
    const chisto = () => { osh.textContent = ''; $('spor')?.remove(); f.classList.remove('sporit'); };
    const sohr = (b) => delaem(b, 'Сохраняю…', async () => { chisto(); zapomnit(chern?.ver); try { await gotovo(await zapros('h/sohranit', telo()), kuda, posle); } catch (e) { beda(e, sohr); } });
    const pok = (b) => delaem(b, 'Готовлю…', async () => { chisto(); zapomnit(chern?.ver); try { const r = await zapros('h/kak_budet', telo()); chern.budet = r; chern.telo = telo(); chern.posle = posle; perejti('prosmotr'); } catch (e) { beda(e, pok); } });
    const ub = ubrat && x?.id && ((b) => delaem(b, 'Убираю…', async () => { chisto(); try { await gotovo(await zapros('h/sohranit', { vid, id: x.id, ver: x.ver, udalit: true, ...(uverena ? { uverena } : {}) }), kuda, posle); } catch (e) { beda(e, ub); } }));
    const f = h('form', { novalidate: true, onsubmit: (e) => { e.preventDefault(); const b = f.querySelector('.kn'); (SHIROKO.matches ? sohr : pok)(b); } }, sverhu, Object.values(P).map((p) => p.el), osh,
      h('div.niz', null, SHIROKO.matches ? [h('button.kn', { type: 'submit' }, 'Сохранить на сайт')] : [h('button.kn', { type: 'submit' }, 'Показать, как увидят люди'), knopka('Сохранить сразу', 'kn.kont', (e) => sohr(e.currentTarget))]));
    pokazat(nazadV(kuda), bezSvyazi(), h('h1', null, zag), pod && h('p.sejchas', null, pod), f, ub && knopka(ubrat, 'ss.ubrat', (e) => ub(e.currentTarget)));
    // Компьютер: сайт справа меняется, пока печатаете. Сохраняется он только кнопкой
    if (SHIROKO.matches) {
      ramkaMesto(vid, x?.id, stranica ?? x?.stranica); let t = 0;
      f.addEventListener('input', () => { clearTimeout(t); chisto(); const moj = pokolenie; t = setTimeout(async () => { try { const r = await zapros('h/kak_budet', telo()); if (moj === pokolenie) ramkaBudet(r, vid); } catch { if (moj === pokolenie) ramkaSejchas(); } }, 700); });
    }
    return P;
  }
  async function gotovo(r, kuda, posle) {
    chern = null; itog = { zag: 'Готово, сохранено', tekst: r.chto, pravka: r.pravka, id: r.id, gde: kuda }; if (r.uzhe) itog = { zag: r.chto, tekst: 'На сайте ничего не поменялось.', gde: kuda };
    await obnovit().catch(() => {}); if (posle) await posle(r); perejti(kuda); const moj = itog;
    // Не верим на слово: спрашиваем сам сайт, показывает ли он новое
    if (r.ver) { let vid = false; for (let i = 0; i < 3 && !vid; i++) { try { vid = (await sajtSejchas()).ver >= r.ver; } catch { /* ещё раз */ } if (!vid) await pauza(1500); } if (itog === moj) { itog.zag = vid ? 'Готово, на сайте уже новое' : 'Сохранено'; if (!vid) itog.tekst += '. Сайт покажет новое через минуту.'; const p = $('itog'); if (p) p.replaceWith(plashka()); } }
  }
  async function vernut(b, id, snova, uverena) {
    await delaem(b, 'Возвращаю…', async () => { try { const r = await zapros('h/vernut', { id, snova: !!snova, ...(uverena ? { uverena } : {}) }); itog = r.uzhe ? { zag: r.chto, tekst: '' } : { zag: snova ? 'Сделали снова' : 'Вернули как было', tekst: r.chto.replace(/^[^.]+\. /, 'Правка: '), pravka: id, snova: !snova }; } catch (e) { if (e.vhod) return; itog = e.sprosit ? { beda: true, zag: 'Подождите', tekst: e.message, pravka: id, snova, uverena: true } : { beda: true, zag: 'Не получилось', tekst: e.message }; } await obnovit().catch(() => {}); });
    risovat();
  }

  const netTakogo = (kuda) => { itog = { beda: true, zag: 'Этой строки уже нет', tekst: 'Её убрали на другом телефоне или вернули правку.', gde: kuda }; perejti(kuda); };
  MARSHRUTY.cena = (id, blok) => {
    const nov = id === 'novaya', x = nov ? null : S.ceny.find((c) => c.id === id); if (!nov && !x) return netTakogo('ceny');
    const P = pravka({ vid: 'cena', x, stranica: nov ? S.ceny[0]?.stranica : undefined, zag: nov ? 'Новая строка' : x.nazvanie, pod: nov ? null : `Сейчас на сайте: ${x.slovom}`,
      polya: [nov && ['nazvanie', 'За что цена', '', { maxlength: 100 }], ['cena', nov ? 'Цена, ₽' : 'Новая цена, ₽', nov ? '' : /^\d+$/.test(x.cena) ? (+x.cena).toLocaleString('ru') : x.cena, { class: 'cifra', inputmode: /^\D/.test(x?.cena || '') ? 'text' : 'numeric', maxlength: 40, enterkeyhint: 'done' }], !nov && ['nazvanie', 'Название', x.nazvanie, { maxlength: 100 }], ['poyasnenie', 'Пояснение, если нужно', x?.poyasnenie || '', { maxlength: 300 }]],
      sobrat: (v) => ({ ...v, ...(nov ? { blok: blok || '' } : {}) }), ubrat: 'Убрать эту строку с сайта' });
    if (!nov) { P.cena.i.focus({ preventScroll: true }); P.cena.i.select(); }
  };
  MARSHRUTY.zanyatie = (id) => {
    const nov = id === 'novoe', x = nov ? null : S.raspisanie.find((z) => z.id === id); if (!nov && !x) return netTakogo('raspisanie');
    const est = S.raspisanie.some((z) => z.minut), zap = S.rezhimy.zapis, ab = S.rezhimy.abonementy;
    pravka({ vid: 'zanyatie', x, stranica: nov ? S.raspisanie[0]?.stranica : undefined, zag: nov ? 'Новое занятие' : x.nazvanie, pod: nov ? null : `Сейчас на сайте: ${DNI[x.den]}, ${x.vremya}`,
      polya: [nov && ['nazvanie', 'Название', '', { maxlength: 80 }], ['den', 'День', x?.den ?? 0, { varianty: DNI.map((d, i) => [i, s_bolshoj(d)]) }], ['vremya', 'Начало', x?.vremya || '19:00', { type: 'time' }], !nov && ['nazvanie', 'Название', x.nazvanie, { maxlength: 80 }], ['poyasnenie', 'Подпись: для кого, кто ведёт', x?.poyasnenie || '', { maxlength: 120 }],
        zap && ['mest', 'Сколько мест', x?.mest ?? 8, { inputmode: 'numeric', maxlength: 3 }], (zap || est) && ['minut', 'Сколько минут идёт', x?.minut ?? 60, { inputmode: 'numeric', maxlength: 3 }],
        ab && ['trener', 'Кто ведёт', x?.trener || '', { maxlength: 40 }], ab && ['abon', 'Можно прийти по абонементу', x?.abon === 0 ? 0 : 1, { varianty: [[1, 'Да'], [0, 'Нет, только разовое']] }]],
      sobrat: (v) => ({ ...v, den: Number(v.den), ...(ab ? { abon: Number(v.abon) } : {}) }), ubrat: 'Убрать это занятие из расписания' });
  };
  MARSHRUTY.tekst = (id) => { const x = S.teksty.find((t) => t.id === id); if (!x) return netTakogo('teksty'); pravka({ vid: 'tekst', x, zag: x.imya, polya: [['tekst', 'Текст', x.tekst, { dlinnyj: true, maxlength: 3000 }]], sobrat: (v) => v }); };
  MARSHRUTY.kontakt = (id) => { const x = S.kontakty.find((t) => t.id === id); if (!x) return netTakogo('kontakty'); const t = x.tip === 'telefon', d = ['adres', 'chasy'].includes(x.tip); pravka({ vid: 'kontakt', x, zag: x.imya, pod: 'Сейчас на сайте: ' + x.znach.replace(/\n/g, ', '), polya: [['znach', t ? 'Новый номер' : 'Как должно быть', x.znach, t ? { type: 'tel', inputmode: 'tel', maxlength: 30 } : { dlinnyj: d, maxlength: 300 }]], sobrat: (v) => v }); };
  MARSHRUTY.vyhodnoj = (id) => {
    const nov = id === 'novyj', x = nov ? null : S.vyhodnye.find((v) => v.id === id); if (!nov && !x) return netTakogo('vyhodnye');
    const P = pravka({ vid: 'vyhodnoj', x, stranica: '', zag: nov ? 'Когда закрыто?' : 'Закрыто ' + x.kogda, pod: nov ? 'Один день? Поставьте одну и ту же дату.' : null,
      sverhu: nov && h('div.dve', null, knopka('Сегодня', 'kn.vtor', () => { P.s.i.value = P.po.i.value = S.segodnya; P.s.i.dispatchEvent(new Event('input', { bubbles: true })); }), knopka('Завтра', 'kn.vtor', () => { P.s.i.value = P.po.i.value = S.zavtra; P.s.i.dispatchEvent(new Event('input', { bubbles: true })); })),
      polya: [['s', 'Первый день', x?.s || '', { type: 'date', min: S.segodnya }], ['po', 'Последний день', x?.po || '', { type: 'date', min: S.segodnya }], ['tekst', 'Что написать рядом, если нужно', x?.tekst || '', { maxlength: 120, placeholder: 'Например: с Новым годом!' }]], sobrat: (v) => v, ubrat: 'Убрать, снова работаем' });
    P.s.i.addEventListener('change', () => { if (!P.po.i.value || P.po.i.value < P.s.i.value) P.po.i.value = P.s.i.value; });
  };
  MARSHRUTY.obyavlenie = () => { const x = S.obyavleniya.at(-1) || null; pravka({ vid: 'obyavlenie', x, stranica: '', zag: 'Объявление', pod: x ? 'Сейчас висит вверху сайта.' : 'Одна строка вверху сайта: новая группа, акция, перенос занятия.', polya: [['tekst', 'Текст', x?.tekst || '', { dlinnyj: true, maxlength: 300 }], ['do', 'До какого числа показывать', x?.do || '', { type: 'date', min: S.segodnya, podskazka: 'Можно не заполнять, тогда висит, пока не уберёте.' }]], sobrat: (v) => v, ubrat: 'Убрать объявление с сайта' }); };

  // ---- фото: сжимаем на телефоне, чтобы ушло и по слабой связи
  async function szhat(f) {
    const u = URL.createObjectURL(f);
    try {
      const i = new Image(); i.src = u; await i.decode(); const k = Math.min(1, 1600 / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(i.naturalWidth * k); c.height = Math.round(i.naturalHeight * k);
      const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(i, 0, 0, c.width, c.height);
      for (const q of [0.84, 0.72, 0.6]) { const b = await new Promise((r) => c.toBlob(r, 'image/jpeg', q)); if (b && (b.size < 700e3 || q === 0.6)) return b; }
    } catch { throw new Beda('Телефон не отдал этот снимок. Откройте его в галерее, сделайте скриншот и выберите скриншот.'); } finally { URL.revokeObjectURL(u); }
  }
  const vStroku = (b) => new Promise((r, x) => { const f = new FileReader(); f.onload = () => r(f.result.split(',')[1]); f.onerror = x; f.readAsDataURL(b); });
  function odnoFoto(id) {
    const x = S.foto.find((f) => f.id === id); if (!x) return netTakogo('foto');
    const osh = h('p.osh', { role: 'alert' }), vybor = h('input', { type: 'file', accept: 'image/*', id: 'fajl', hidden: true });
    const postavit = async (b, put) => { const telo = { vid: 'foto', id, ver: x.ver, dannye: { put } }; if (SHIROKO.matches) return gotovo(await zapros('h/sohranit', telo), 'foto'); const r = await zapros('h/kak_budet', telo); chern = { vid: 'foto', id, vvod: {}, stranica: x.stranica, kuda: 'foto', budet: r, telo }; perejti('prosmotr'); };
    const b = knopka('Выбрать другое фото', 'kn', () => vybor.click());
    vybor.onchange = () => { const f = vybor.files[0]; if (!f) return; delaem(b, 'Загружаю фото…', async () => { osh.textContent = ''; try { const { put } = await zapros('h/foto', { id, kartinka: await vStroku(await szhat(f)) }, 90000); await postavit(b, put); } catch (e) { osh.textContent = e.message; } vybor.value = ''; }); };
    pokazat(nazadV('foto'), bezSvyazi(), h('h1', null, x.imya), h('p.sejchas', null, 'Сейчас на сайте:'), h('img.foto-bolshoe', { src: fotoAdres(x), alt: 'Снимок, который сейчас на сайте' }), osh, vybor, h('div.niz', null, b, x.put && knopka('Поставить фото, которое было сразу', 'kn.kont', (e) => delaem(e.currentTarget, 'Готовлю…', () => postavit(null, '').catch((q) => { osh.textContent = q.message; })))));
    ramkaMesto('foto', id, x.stranica);
  }

  // ---------- «Так увидят люди» ----------
  // Внутри открыт настоящий сайт. Он слушает только эту страницу и показывает правку, которой ещё ни у кого нет
  function okno(stranica, gotov) {
    const f = h('iframe', { title: 'Ваш сайт', src: '../' + (stranica || '') + '#kak-budet', referrerpolicy: 'no-referrer' }); f.gotov = false;
    const slushat = (e) => { if (e.source !== f.contentWindow || e.origin !== location.origin || e.data?.tip !== 'kak-budet-gotov') return; f.gotov = true; gotov(f); };
    addEventListener('message', slushat); f.ubrat = () => { removeEventListener('message', slushat); f.remove(); }; return f;
  }
  const poslat = (f, sajt, vid, id) => f.contentWindow?.postMessage({ tip: 'kak-budet', sajt, vid, id }, location.origin);
  MARSHRUTY.prosmotr = () => {
    const c = chern; if (!c?.budet) return perejti(''); const r = c.budet, zh = h('p.zhdem', { role: 'status' }, 'Открываю ваш сайт…'), osh = h('p.osh', { role: 'alert' });
    const f = okno(c.stranica, (x) => { poslat(x, r.sajt, c.vid, r.id); setTimeout(() => { zh.hidden = true; }, 120); }); setTimeout(() => { if (!f.gotov) zh.textContent = 'Сайт открывается долго. Можно подождать или сохранить так.'; }, 9000);
    const nazad = { cena: 'cena/' + (c.id || 'novaya'), zanyatie: 'zanyatie/' + (c.id || 'novoe'), tekst: 'tekst/' + c.id, kontakt: 'kontakt/' + c.id, foto: 'foto/' + c.id, vyhodnoj: 'vyhodnoj/' + (c.id || 'novyj'), obyavlenie: 'obyavlenie' }[c.vid] + (c.vid === 'cena' && !c.id ? '/' + (c.telo.dannye.blok || '') : '');
    pokazat(nazadV(nazad, 'Исправить'), h('h1', null, 'Так увидят люди'), h('p.tih', null, r.chto + '. Пока это видите только вы.'), h('div.okno', null, zh, f), osh,
      h('div.niz', null, knopka('Сохранить на сайт', 'kn', (e) => delaem(e.currentTarget, 'Сохраняю…', async () => { osh.textContent = ''; try { await gotovo(await zapros('h/sohranit', c.telo), c.kuda, c.posle); } catch (q) { if (q.vhod) return; if (q.sejchas || q.net || q.pole) { perejti(nazad); setTimeout(() => { itog = null; const o = EKRAN.querySelector('.osh'); if (o) o.textContent = q.message; }, 80); if (q.sejchas) { c.ver = q.sejchas.ver; } } else osh.textContent = q.message; } }))));
    EKRAN.className = 'vesna';
  };
  // Разделам записи окно с сайтом рядом не нужно: там нужна ширина
  const BEZ_RAMKI = new Set(), bezRamki = () => { const x = !S?.rezhimy.pravki || BEZ_RAMKI.has(decodeURIComponent(location.hash.slice(1)).split('/')[0]); document.body.classList.toggle('bez-ramki', x); return x; };
  let ram = null, ramSajt = null, ramGde = null;
  function ramka(stranica = '') {
    if (!SHIROKO.matches || !S || bezRamki()) { if (ram) { ram.ubrat(); ram = null; } $('ramka').hidden = true; return null; }
    $('ramka').hidden = false; if (ram && ram.str === stranica) return ram; ram?.ubrat(); ram = okno(stranica, (f) => { if (ramSajt) poslat(f, ramSajt, ...(ramGde || [])); }); ram.str = stranica; $('ramka-mesto').replaceChildren(ram); return ram;
  }
  async function ramkaSejchas() { if (!ramka(ram?.str)) return; $('ramka').className = ''; $('ramka-slovo').textContent = 'Так сейчас видят ваш сайт'; ramGde = null; try { ramSajt = await sajtSejchas(); } catch { return; } if (ram?.gotov) poslat(ram, ramSajt, ...(ramGde || [])); }
  function ramkaMesto(vid, id, stranica) { const f = ramka(stranica || ''); ramGde = [vid, id || '']; if (f?.gotov && ramSajt) poslat(f, ramSajt, vid, id || ''); }
  function ramkaBudet(r, vid) { if (!ram) return; $('ramka').className = 'budet'; $('ramka-slovo').textContent = 'Так будет, когда сохраните'; ramSajt = r.sajt; ramGde = [vid, r.id]; if (ram.gotov) poslat(ram, r.sajt, vid, r.id); }
  SHIROKO.addEventListener('change', () => risovat());

  // ---------- правки, вход, значок, помощь ----------
  MARSHRUTY.pravki = () => pokazat(nazadV(''), bezSvyazi(), plashka(), zagolovok('Последние правки', 'Помним 20 последних. Вернуть можно любую, остальные при этом не тронутся.'), S.pravki.map((p) => h('div.kart', null, h('p.tih.mal', null, s_bolshoj(kogda(p.ts))), h('p', null, p.chto), p.vernuli && h('p', null, h('span.metka', null, 'вернули как было')), knopka(p.vernuli ? 'Сделать снова' : 'Вернуть как было', 'kn.vtor', (e) => vernut(e.currentTarget, p.id, p.vernuli)))), !S.pravki.length && h('p.pusto', null, 'Правок пока не было.'));
  MARSHRUTY.vhod = async () => {
    const osh = h('p.osh', { role: 'alert' }), P = polyaForm([['staryj', 'Старый пароль', '', { type: 'password', autocomplete: 'current-password' }], ['novyj', 'Новый пароль, от 8 знаков', '', { autocomplete: 'new-password', autocapitalize: 'off', spellcheck: 'false', podskazka: 'Удобно взять два слова и число, например: синий зонт 47.' }]]), sp = h('div', null, h('p.tih', null, 'Смотрю…'));
    pokazat(nazadV(''), bezSvyazi(), plashka(), zagolovok('Вход и пароль'), h('h2', null, 'Где вы вошли'), sp, knopka('Выйти на этом устройстве', 'kn.vtor', (e) => delaem(e.currentTarget, 'Выхожу…', () => vyjti(false))), knopka('Выйти везде', 'kn.kont', (e) => delaem(e.currentTarget, 'Выхожу…', () => vyjti(true))), h('p.tih.mal', { style: undefined }, 'Потеряли телефон? Нажмите «Выйти везде» и смените пароль.'),
      h('h2', null, 'Поменять пароль'), h('form', { novalidate: true, onsubmit: (e) => { e.preventDefault(); delaem(e.target.querySelector('.kn'), 'Меняю…', async () => { osh.textContent = ''; try { const r = await zapros('h/parol', { staryj: P.staryj.i.value, novyj: P.novyj.i.value, endpoint: await adresPodpiski() }); itog = { zag: r.chto, tekst: '' }; risovat(); } catch (x) { osh.textContent = x.message; } }); } }, P.staryj.el, P.novyj.el, osh, h('button.kn', { type: 'submit' }, 'Поменять пароль')));
    try { const r = await zapros('h/ustrojstva'); sp.replaceChildren(...r.spisok.map((u) => h('p', null, u.chto, h('span.tih', null, u.ya ? ', вы сейчас здесь' : ', ' + kogda(u.ts))))); } catch (e) { sp.replaceChildren(h('p.tih', null, e.message)); }
  };
  // Подписка этого телефона на уведомления: выходим, значит и уведомлений сюда больше не слать
  const adresPodpiski = async () => { try { return (await (await navigator.serviceWorker?.getRegistration())?.pushManager?.getSubscription())?.endpoint || ''; } catch { return ''; } };
  async function vyjti(vezde) { try { await zapros('h/vyhod', { vezde, endpoint: await adresPodpiski() }); } catch (e) { if (!e.svyaz) return; if (vezde) { itog = { beda: true, zag: 'Нет связи', tekst: 'Выйти везде получится, когда появится интернет.' }; return risovat(); } } pamyat.set('klyuch', null); pamyat.set('dannye', null); if (vezde) pamyat.set('ustrojstvo', null); S = null; ramka(); location.hash = ''; vhod(vezde ? 'Вышли на всех устройствах.' : ''); }
  MARSHRUTY.znachok = () => { const o = ustanovka && knopka('Поставить значок', 'kn', async () => { ustanovka.prompt(); await ustanovka.userChoice; ustanovka = null; perejti(''); }); pokazat(nazadV(''), zagolovok('Значок на экране', 'Чтобы открывать эту страницу одним нажатием, как приложение.'), o || h('ol.shagi', null, (IOS ? ['Откройте эту страницу в Safari.', 'Нажмите «Поделиться»: квадрат со стрелкой вверх.', 'Прокрутите и выберите «На экран „Домой“».', 'Нажмите «Добавить».'] : ['Откройте эту страницу в Chrome или Яндекс Браузере.', 'Нажмите меню: три точки.', 'Выберите «Добавить на главный экран».']).map((x) => h('li', null, x)))); };
  MARSHRUTY.pomoshch = () => pokazat(nazadV(''), zagolovok('Помощь'), h('h2', null, 'Поменять цену'), h('ol.shagi', null, ['Цены, потом нужная строка.', 'Впишите новую цену.', '«Показать, как увидят люди», потом «Сохранить на сайт».'].map((x) => h('li', null, x))), h('h2', null, 'Ошиблись'), h('p', null, 'Нажмите «Вернуть как было» под правкой. Помним 20 последних, испортить сайт насовсем нельзя.'), h('h2', null, 'Не сохраняется'), h('p', null, 'Чаще всего пропал интернет. Подождите и нажмите ещё раз: два раза одно и то же не добавится.'), S.studiya.nash_kontakt && [h('h2', null, 'Написать нам'), h('p', null, S.studiya.nash_kontakt)]);

  // ---------- вход ----------
  function vhod(slovo) {
    pokolenie++; ramka(); const osh = h('p.osh', { role: 'alert' }), par = h('input', { id: 'parol', type: 'password', autocomplete: 'current-password', autocapitalize: 'off', spellcheck: 'false' });
    pokazat(h('div.verh', null, h('b', null, N.nazvanie), h('a', { href: '../' }, 'На сайт')), slovo && h('div.itog.tiho', { role: 'status' }, slovo), zagolovok(N.tolko_zapis ? 'Моя запись' : 'Мой сайт', N.tolko_zapis ? 'Здесь видно, кто придёт, и можно записать самим.' : 'Здесь вы сами меняете то, что видят люди.'),
      h('form', { novalidate: true, onsubmit: (e) => { e.preventDefault(); if (!par.value.trim()) { osh.textContent = 'Введите пароль.'; par.focus(); return; } delaem(e.target.querySelector('.kn'), 'Вхожу…', async () => { osh.textContent = ''; try { vpustit(await zapros('vhod', { parol: par.value, ustrojstvo: pamyat.get('ustrojstvo') || '' })); await obnovit(); risovat(); } catch (x) { osh.textContent = x.message; } }); } },
        h('input', { type: 'text', autocomplete: 'username', value: N.nazvanie, hidden: true, tabindex: -1, 'aria-hidden': 'true' }), h('div.pole', null, h('label', { for: 'parol' }, 'Пароль'), par), h('label.gal', null, h('input', { type: 'checkbox', onchange: (e) => { par.type = e.target.checked ? 'text' : 'password'; } }), h('span', null, 'Показать, что я печатаю')), osh, h('button.kn', { type: 'submit' }, 'Войти')),
      h('p.tih.mal', null, h('br'), 'Войти нужно один раз, телефон вас запомнит. Забыли пароль? Напишите нам, пришлём ссылку, и вы придумаете новый.' + (N.nash_kontakt ? ' ' + N.nash_kontakt : '')));
  }
  const vpustit = (r) => { pamyat.set('klyuch', r.klyuch); pamyat.set('ustrojstvo', r.ustrojstvo); };
  async function novyjParol(kod) {
    try { await zapros('novyj-parol', { kod }); } catch (e) { history.replaceState(null, '', location.pathname); return vhod(e.message); }
    const osh = h('p.osh', { role: 'alert' }), P = polyaForm([['parol', 'Пароль, от 8 знаков', '', { autocomplete: 'new-password', autocapitalize: 'off', spellcheck: 'false', podskazka: 'Удобно взять два слова и число, например: синий зонт 47. Запишите его на бумаге.' }]]);
    pokazat(h('div.verh', null, h('b', null, N.nazvanie)), zagolovok('Придумайте пароль', (N.tolko_zapis ? 'По нему вы будете заходить и смотреть записи.' : 'По нему вы будете заходить и менять свой сайт.') + ' Мы его не видим.'), h('form', { novalidate: true, onsubmit: (e) => { e.preventDefault(); delaem(e.target.querySelector('.kn'), 'Сохраняю…', async () => { osh.textContent = ''; try { vpustit(await zapros('novyj-parol', { kod, parol: P.parol.i.value })); history.replaceState(null, '', location.pathname); await obnovit(); itog = { zag: 'Пароль сохранён', tekst: 'Дальше вас пустит без него, здесь вы уже вошли.' }; risovat(); } catch (x) { osh.textContent = x.message; } }); } }, h('input', { type: 'text', autocomplete: 'username', value: N.nazvanie, hidden: true, tabindex: -1 }), P.parol.el, osh, h('br'), h('button.kn', { type: 'submit' }, 'Сохранить и войти')));
  }

  async function start() {
    const m = /^#novyj=([\w-]{20,})$/.exec(location.hash); if (m) return novyjParol(m[1]);
    if (!pamyat.get('klyuch')) return vhod(); try { S = JSON.parse(pamyat.get('dannye')); } catch { S = null; }
    if (S && !location.hash.slice(1)) { svyazi = true; risovat(); }   // сразу показываем, что было в прошлый раз, потом обновляем
    try { await obnovit(); risovat(); } catch (e) { if (!e.vhod) pokazat(h('div.verh', null, h('b', null, N.nazvanie)), zagolovok('Нет связи'), h('p', null, 'Не получилось открыть вашу страницу. Проверьте интернет.'), h('br'), knopka('Попробовать ещё раз', 'kn', () => start())); }
  }
  const novoe = async () => { if (S && !EKRAN.querySelector('form')) { await obnovit().catch(() => {}); if (/^#?(zayavki|m-novoe|m-den.*)?$/.test(location.hash)) risovat(); } };
  navigator.serviceWorker?.addEventListener('message', (e) => { if (e.data === 'novoe') novoe(); }); document.addEventListener('kabinet-novoe', novoe);
  let zhdet = false;
  document.addEventListener('visibilitychange', async () => { if (document.hidden || !S || zhdet || !pamyat.get('klyuch')) return; if (EKRAN.querySelector('form') || location.hash.startsWith('#prosmotr')) return; zhdet = true; const ver = JSON.stringify([S.ver, S.zayavki, S.master]); try { await obnovit(); if (JSON.stringify([S.ver, S.zayavki, S.master]) !== ver || !svyazi) risovat(); } catch { /* в другой раз */ } zhdet = false; });
  addEventListener('hashchange', () => { if (/^#novyj=/.test(location.hash)) return start(); risovat(); });
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); ustanovka = e; });
  if ('serviceWorker' in navigator && window.isSecureContext && !N.primer) navigator.serviceWorker.register('sw.js', { scope: './' }).catch(() => {});

  window.KAB = { bezRamki: BEZ_RAMKI, h, knopka, zapros, delaem, perejti, risovat, obnovit, pokazat, nazadV, zagolovok, bezSvyazi, plashka, polyaForm, dver, marshruty: MARSHRUTY, dveri: DVERI, skolko, chislo, den, dn, kogda, uid, DNI, VDNI, IOS, TELEFON, NA_EKRANE, s_bolshoj, skazat: (x) => { itog = x; }, get chern() { return chern; }, get S() { return S; }, start };
  document.addEventListener('DOMContentLoaded', start);
})();
