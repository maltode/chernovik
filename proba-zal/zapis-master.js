// Запись к мастеру и бронь по часам для любого сайта. Подключение: <div data-zapis-k-masteru></div> там, где нужна форма, скрипт ставит команда sobrat.
// Форма живёт отдельно от стилей сайта (Shadow DOM): её не сломают и она никого не сломает. Шрифт, цвета, углы и кнопку берёт с сайта сама.
// Всё, что пришло с сервера, кладём текстом. Нет ответа: человек видит телефон, а запись не теряется и не двоится.
(function () {
  'use strict';
  const SK = document.currentScript, SERVER = SK.dataset.server, KOREN = new URL('./', SK.src).href, PAM = 'zapis:' + SERVER.split('/').pop() + ':', SUTKI = 1440;
  const DN = ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'], DNI = ['понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота', 'воскресенье'], MES = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  const S_DNYA = ['с понедельника', 'со вторника', 'со среды', 'с четверга', 'с пятницы', 'с субботы', 'с воскресенья'], NA_DEN = ['на понедельник', 'на вторник', 'на среду', 'на четверг', 'на пятницу', 'на субботу', 'на воскресенье'];
  const h = (teg, svo, ...deti) => { const [t, ...k] = teg.split('.'), e = document.createElement(t || 'div'); if (k.length) e.className = k.join(' '); for (const [a, v] of Object.entries(svo || {})) { if (v === undefined || v === null || v === false) continue; if (a.startsWith('on')) e.addEventListener(a.slice(2), v); else if (a === 'value') e.value = v; else e.setAttribute(a, v === true ? '' : v); } e.append(...deti.flat(9).filter((x) => x !== null && x !== undefined && x !== false && x !== '')); return e; };
  const postavit = (e, ...deti) => e.replaceChildren(...deti.flat(9).filter((x) => x !== null && x !== undefined && x !== false && x !== ''));
  const chislo = (n, a, b, c) => { const d = n % 10, e = n % 100; return d === 1 && e !== 11 ? a : d > 1 && d < 5 && (e < 12 || e > 14) ? b : c; };
  const rub = (n) => (n === 0 ? 'бесплатно' : String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0') + '\u00a0₽');
  const plus = (iso, n) => new Date(Date.parse(iso + 'T00:00Z') + n * 86400e3).toISOString().slice(0, 10), dn = (iso) => (new Date(iso + 'T00:00Z').getUTCDay() + 6) % 7, den = (iso) => `${+iso.slice(8)} ${MES[+iso.slice(5, 7) - 1]}`;
  const chch = (t) => `${String(Math.floor((t % SUTKI) / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`, dolgo = (m) => { const a = Math.floor(m / 60), b = m % 60; if (a && b === 30 && a < 10) return a === 1 ? 'полтора часа' : `${a},5 часа`; return [a && `${a} ${chislo(a, 'час', 'часа', 'часов')}`, b && `${b} мин`].filter(Boolean).join(' '); };
  const kogda = (data, t) => { const n = t >= SUTKI, d = n ? plus(data, 1) : data; return { den: DNI[dn(d)], chislo: den(d), vremya: chch(t), noch: n ? `ночь ${S_DNYA[dn(data)]} ${NA_DEN[dn(d)]}` : '' }; };
  const zagl = (t) => t[0].toUpperCase() + t.slice(1), uid = () => [...crypto.getRandomValues(new Uint8Array(12))].map((x) => x.toString(16).padStart(2, '0')).join(''), pauza = (ms) => new Promise((r) => setTimeout(r, ms));
  const pamyat = { get(k) { try { return JSON.parse(localStorage.getItem(PAM + k)); } catch { return null; } }, set(k, v) { try { v === null ? localStorage.removeItem(PAM + k) : localStorage.setItem(PAM + k, JSON.stringify(v)); } catch { /* память закрыта: обойдёмся */ } } };

  // ---------- вид: всё в долях от шрифта сайта ----------
  const CSS = `:host{display:block;color:var(--zm-tekst);--zm-ugol:0px;--zm-lin:color-mix(in srgb,var(--zm-tekst) 34%,var(--zm-fon));--zm-tih:color-mix(in srgb,var(--zm-tekst) 78%,var(--zm-fon));--zm-beda:color-mix(in srgb,#e0301e 72%,var(--zm-tekst));font-size:max(16px,1em);line-height:1.4;text-align:left;-webkit-text-size-adjust:100%}
*{box-sizing:border-box;margin:0}[hidden]{display:none!important}button,input{font:inherit;color:inherit;letter-spacing:inherit}button{cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}a{color:inherit;text-underline-offset:.22em}
:focus-visible{outline:3px solid var(--zm-tekst);outline-offset:3px}
fieldset,.chast{border:0;padding:0;margin:0 0 32px;min-width:0}legend,.zag{display:block;padding:0;margin:0 0 12px;font-weight:700;font-size:1.06em}.zag span,legend span{font-weight:400;color:var(--zm-tih);margin-left:.5em}
.pl{display:grid;gap:8px;grid-template-columns:repeat(2,minmax(0,1fr))}.pl.tri{grid-template-columns:repeat(auto-fit,minmax(min(100%,104px),1fr))}.pl.sem{grid-template-columns:repeat(7,minmax(0,1fr));gap:5px}.pl.chet{grid-template-columns:repeat(4,minmax(0,1fr))}.pl.odin{grid-template-columns:1fr}
.p{position:relative;display:flex;flex-direction:column;justify-content:center;min-height:52px;padding:8px 12px;border:2px solid var(--zm-lin);border-radius:var(--zm-ugol);cursor:pointer;line-height:1.25;overflow-wrap:anywhere;hyphens:auto}
.p input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer}.p b{font-weight:700}.p small{font-size:max(14px,.86em);color:var(--zm-tih);margin-top:2px}
.p:has(input:checked){background:var(--zm-tekst);border-color:var(--zm-tekst);color:var(--zm-fon)}.p:has(input:checked) small{color:inherit}.p:has(input:focus-visible){outline:3px solid var(--zm-tekst);outline-offset:3px}
@media(hover:hover){.p:not(:has(input:disabled)):hover{border-color:var(--zm-tekst)}}
.sem .p,.chet .p,.tri .p{text-align:center;align-items:center;padding:6px 2px}.sem .p{min-height:58px;font-size:max(15px,.94em)}.sem small{margin:0}.chet .p b,.sem .p b{font-variant-numeric:tabular-nums}
.p:has(input:disabled){border-color:transparent;color:var(--zm-tih);cursor:default}.p:has(input:disabled) b{text-decoration:line-through;font-weight:400}.p input:disabled{cursor:default}
.gr{font-size:max(15px,.92em);color:var(--zm-tih);margin:16px 0 8px}.gr:first-child{margin-top:0}.list{display:flex;justify-content:space-between;align-items:center;gap:16px;min-height:44px;margin:-8px 0 4px}.list span{color:var(--zm-tih)}
.ss{min-height:44px;padding:0;background:none;border:0;text-decoration:underline;text-underline-offset:.28em;text-align:left;font-weight:600}.ss:disabled{visibility:hidden}
.gal{display:flex;gap:14px;align-items:flex-start;padding:10px 0;min-height:48px;cursor:pointer}.gal input{flex:none;width:26px;height:26px;margin:0;accent-color:var(--zm-tekst)}.gal em{margin-left:auto;font-style:normal;white-space:nowrap}.dop{border-top:1px solid var(--zm-lin)}.dop:last-child{border-bottom:1px solid var(--zm-lin)}
.talon{padding:20px 0;margin:0 0 24px;border-top:2px solid var(--zm-tekst);border-bottom:2px solid var(--zm-tekst)}.talon b{display:block;font-size:1.5em;line-height:1.15;font-weight:700}.talon p{margin-top:6px}.talon .c{font-size:1.25em;font-weight:700}
.dve{display:grid;gap:16px}label.imya{display:block;font-weight:700;margin-bottom:8px}.pole{width:100%;min-height:56px;padding:12px 14px;background:color-mix(in srgb,var(--zm-fon) 90%,#fff);color:color-mix(in srgb,var(--zm-tekst) 100%,transparent);border:2px solid var(--zm-lin);border-radius:var(--zm-ugol);font-size:max(17px,1em)}.pole:focus{border-color:var(--zm-tekst);outline:none}.pole[aria-invalid=true]{border-color:var(--zm-beda)}.pole::placeholder{color:inherit;opacity:.55}
.kn{display:flex;align-items:center;justify-content:center;width:100%;min-height:60px;margin-top:16px;padding:12px 20px;border:var(--zm-kn-kant,0);border-radius:var(--zm-kn-ugol,var(--zm-ugol));background:var(--zm-knopka);color:var(--zm-na-knopke);font-weight:700;font-size:1.06em;line-height:1.2;text-align:center;text-decoration:none;text-transform:var(--zm-kn-registr,none);box-shadow:var(--zm-kn-ten,none)}.kn[aria-disabled=true]{opacity:.65;cursor:progress}.kn.vtor{background:none;color:inherit;border:2px solid var(--zm-tekst);box-shadow:none;border-radius:var(--zm-ugol)}
.osh,.bosh{color:var(--zm-beda);font-weight:700;margin:12px 0}.osh:empty,.bosh:empty{display:none}.tih{color:var(--zm-tih)}.mal{font-size:max(14px,.88em)}.nevidno{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}
.moi{margin:0 0 24px;padding:16px;border:2px solid var(--zm-tekst);border-radius:var(--zm-ugol)}.moi p+p{margin-top:4px}
.got{outline:none}.got h3{font-size:1.9em;line-height:1.05;margin-bottom:12px;font-weight:700}.got .kgd{font-size:1.5em;line-height:1.2;font-weight:700}.got p{margin-top:8px}.zhd{min-height:120px;color:var(--zm-tih)}
@media(min-width:560px){.dve{grid-template-columns:1fr 1fr}.pl.tri{grid-template-columns:repeat(auto-fit,minmax(150px,1fr))}}
@container(min-width:520px){.pl.chet{grid-template-columns:repeat(6,minmax(0,1fr))}.pl{grid-template-columns:repeat(3,minmax(0,1fr))}.pl.sem{grid-template-columns:repeat(7,minmax(0,1fr))}.pl.tri{grid-template-columns:repeat(auto-fit,minmax(130px,1fr))}}
.lst{display:flex;gap:16px;white-space:nowrap}
.daty{list-style:none;padding:0;margin:10px 0 4px;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,170px),1fr));gap:4px 16px;font-variant-numeric:tabular-nums}.kod{text-transform:uppercase;letter-spacing:.06em}
.kor{container-type:inline-size;position:relative}`;
  function stil(koren) { try { const c = new CSSStyleSheet(); c.replaceSync(CSS); koren.adoptedStyleSheets = [c]; } catch { koren.append(h('style', null, CSS)); } }

  // ---------- цвета и кнопка с сайта ----------
  const rgb = (c) => { const m = /rgba?\(([\d.]+)[, ]+([\d.]+)[, ]+([\d.]+)(?:[,/ ]+([\d.]+%?))?\)/.exec(c); return m ? [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : parseFloat(m[4])] : null; };
  const yark = (c) => { const f = (x) => { x /= 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); }, kontrast = (a, b) => { const [x, y] = [yark(a), yark(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  function cveta(host) {
    const s = getComputedStyle(host), svoj = (k) => s.getPropertyValue(k).trim(), st = (k, v) => { if (v && !svoj(k)) host.style.setProperty(k, v); }; let e = host, fon = '';
    while (e && !fon) { const c = getComputedStyle(e).backgroundColor, x = rgb(c); if (x ? x[3] > 0.9 : /^(oklch|oklab|color|lab|lch)\(/.test(c)) fon = c; e = e.parentElement || (e.getRootNode().host ?? null); }
    st('--zm-fon', fon || '#ffffff'); const tekst = s.color; st('--zm-tekst', tekst);
    // Берём первую кнопку сайта, которую видно на фоне этого раздела: у баннера она бывает цвета страницы
    const f = rgb(fon) || [255, 255, 255, 1], z = [...document.querySelectorAll(host.dataset.knopka || '.kn, .btn, .button, [class*="knopk"]')].slice(0, 40).map((x) => getComputedStyle(x)).find((y) => { const a = rgb(y.backgroundColor), b = rgb(y.color); return a && a[3] > 0.9 && b && kontrast(a, b) >= 3 && kontrast(a, f) >= 1.4; }), vidna = !!z;
    st('--zm-knopka', vidna ? z.backgroundColor : 'var(--zm-tekst)'); st('--zm-na-knopke', vidna ? z.color : 'var(--zm-fon)');
    if (vidna) { const u = parseFloat(z.borderTopLeftRadius) || 0; st('--zm-kn-ugol', z.borderTopLeftRadius); st('--zm-ugol', Math.min(u, 14) + 'px'); if (z.textTransform !== 'none') st('--zm-kn-registr', z.textTransform); if (z.boxShadow !== 'none') st('--zm-kn-ten', z.boxShadow); if (parseFloat(z.borderTopWidth)) st('--zm-kn-kant', `${z.borderTopWidth} ${z.borderTopStyle} ${z.borderTopColor}`); } else st('--zm-ugol', '8px');
  }

  // ---------- связь ----------
  class Beda extends Error { constructor(t, o = {}) { super(t); Object.assign(this, o); } }
  async function sprosit(put, telo, zhdat = 15000) {
    const stop = new AbortController(), t = setTimeout(() => stop.abort(), zhdat); let r, o;
    try { r = await fetch(`${SERVER}/${put}`, { ...(telo ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(telo) } : { cache: 'no-cache' }), signal: stop.signal, credentials: 'omit' }); o = await r.json(); } catch { throw new Beda('Нет связи.', { svyaz: true }); } finally { clearTimeout(t); }
    // Сервер на минуту захлебнулся: это тоже «повторить», а не отказ
    if (r.status >= 500) throw new Beda(o.oshibka || 'Сервер не отвечает.', { svyaz: true }); if (!r.ok) throw new Beda(o.oshibka || 'Не получилось. Попробуйте ещё раз.', { nomer: r.status, ...o }); return o;
  }

  // Файл для календаря: телефон человека сам напомнит за день и за два часа. Рассылок и чужих сервисов не нужно
  function kalendar(z) {
    const v = (abs) => new Date(abs * 60e3).toISOString().replace(/[-:]|\.\d+/g, ''), e = (t) => String(t).replace(/[\\;,]/g, '\\$&').replace(/\n/g, '\\n'), nazv = `${z.nazvanie}: ${z.chto}`;
    const str = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//zapis-k-masteru//RU', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'BEGIN:VEVENT', `UID:${(z.lichnyj || uid()).split('.')[0]}-${SERVER.split('/').pop()}@zapis`, `DTSTAMP:${v(Math.floor(Date.now() / 60e3))}`, `DTSTART:${v(z.nach)}`, `DTEND:${v(z.kon)}`, `SUMMARY:${e(nazv)}`, z.adres && `LOCATION:${e(z.adres)}`, `DESCRIPTION:${e([z.kto_imya, z.podrobno, z.telefon, z.ssylka && 'Перенести или отменить: ' + z.ssylka].filter(Boolean).join('\n'))}`, z.ssylka && `URL:${z.ssylka}`, ...['-P1D', '-PT2H'].flatMap((t) => ['BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${e(nazv)}`, `TRIGGER:${t}`, 'END:VALARM']), 'END:VEVENT', 'END:VCALENDAR'].filter(Boolean);
    const kod = new TextEncoder(), svernut = (s) => { let o = '', n = 0; for (const c of s) { const b = kod.encode(c).length; if (n + b > 73) { o += '\r\n '; n = 1; } o += c; n += b; } return o; }; return str.map(svernut).join('\r\n') + '\r\n';
  }

  function zapustit(host) {
    if (host.shadowRoot) return; const koren = host.attachShadow({ mode: 'open' }); stil(koren); cveta(host); const M = h('div.kor'); koren.append(M);
    let D = null, V = { usl: '', dopy: [], chasov: 0, gostej: 0, kto: '', data: '', t: null, imya: '', tel: '', soglasie: false, pravila: false, napominat: false }, dni = null, list = 0, kesh = {}, zapros = 0, kl = '', moya = null, bron = false, shlyom = false;
    // Код тренера живёт только в памяти этой страницы: в браузере его не сохраняем. Цену всё равно считает сервер
    let TR = null, rezhim = 'odna', B = { dni: [], t: null, s: '', plan: null, kl: '' }, klSut = '';
    const el = {}, $ = (s) => koren.querySelector(s), ssylka = (x) => new URL(x, KOREN).href, tel = (t = D?.telefon) => t && h('a', { href: 'tel:+' + t.replace(/\D/g, '').replace(/^8/, '7'), style: undefined }, t);
    const usl = () => D.uslugi.find((u) => u.id === V.usl), dopyEst = () => D.dopy.filter((d) => !d.uslugi || d.uslugi.includes(V.usl)), signal = (tip, x = {}) => { host.dispatchEvent(new CustomEvent('zapis', { bubbles: true, composed: true, detail: { tip, ...x } })); if (host.dataset.metrika && window.ym && tip === 'gotovo') window.ym(+host.dataset.metrika, 'reachGoal', 'zapis'); };
    // Таблица цен «длительность × число людей»: у тренера его клетки поверх обычных (пустая клетка значит обычная цена)
    const tablica = (u) => (u.tablica ? Object.fromEntries(Object.entries(u.tablica).map(([ch, r]) => [ch, r.map((c, i) => (Number.isInteger(TR?.kletki?.[ch]?.[i]) ? TR.kletki[ch][i] : c))])) : null);
    const kletka = (u, ch, g) => tablica(u)?.[String(ch)]?.[(g || 1) - 1] ?? null;
    const otTab = (u) => Math.min(...Object.values(tablica(u)).flat().filter(Number.isInteger));
    const plitka = (imya, v, vybran, f, slovo, pod, dop = {}) => h('label.p', { title: dop.title }, h('input', { type: 'radio', name: imya, value: v, checked: !!vybran, disabled: !!dop.net, 'aria-label': dop.slovo, onchange: f }), h('b', null, slovo), pod && h('small', null, pod));

    // ---------- выбор ----------
    function uslugi() {
      if (D.uslugi.length === 1) { V.usl = D.uslugi[0].id; return postavit(el.usl); } const gr = [...new Set(D.uslugi.map((u) => u.gruppa))];
      postavit(el.usl, h('fieldset', null, h('legend', null, D.slova.usluga), gr.map((g) => [g && h('p.gr', null, g), h('div.pl', null, D.uslugi.filter((u) => u.gruppa === g).map((u) => plitka('usl', u.id, V.usl === u.id, () => { V.usl = u.id; if (V.kto && !u.kto.includes(V.kto)) V.kto = ''; V.dopy = V.dopy.filter((x) => dopyEst().some((d) => d.id === x)); dalshe(); }, (TR && u.nazvanie_treneru) || u.nazvanie, [u.tablica ? 'от ' + rub(otTab(u)) : (TR ? rub(TR.cena) : (u.cena.raznye ? 'от ' : '') + rub(u.cena.ot)) + (u.chasov ? ' в час' : ''), u.minut && dolgo(u.minut)].filter(Boolean).join(', ') + (u.opisanie ? '. ' + u.opisanie : ''))))])));
    }
    function podrobnosti() {
      const u = usl(); if (!u) return postavit(el.podr); if (u.chasov && !(V.chasov >= u.chasov[0] && V.chasov <= u.chasov[1])) V.chasov = u.chasov[0]; if (!u.chasov) V.chasov = 0; if (u.gostej && !(V.gostej >= u.gostej[0] && V.gostej <= u.gostej[1])) V.gostej = Math.min(u.gostej[1], Math.max(u.gostej[0], u.vklyucheno || 2)); if (!u.gostej) V.gostej = 0;
      const ryad = (a, b, s) => Array.from({ length: Math.floor((b - a) / s) + 1 }, (_, i) => a + i * s);
      postavit(el.podr, u.chasov && h('fieldset', null, h('legend', null, 'На сколько часов'), h(u.tablica ? 'div.pl.chet' : 'div.pl.sem', null, ryad(u.chasov[0], u.chasov[1], u.shag_chasov).map((x) => plitka('chasov', x, V.chasov === x, () => { V.chasov = x; if (u.tablica) podrobnosti(); vremya(); }, String(x).replace('.', ','), u.tablica && kletka(u, x, V.gostej) !== null ? rub(kletka(u, x, V.gostej)) : null, { slovo: dolgo(x * 60) })))),
        u.gostej && h('fieldset', null, h('legend', null, TR && u.tablica ? 'Сколько подопечных' : 'Сколько вас', TR && u.tablica ? h('span', null, 'тренер не считается') : u.vklyucheno && u.doplata ? h('span', null, `до ${u.vklyucheno} в цене, дальше +${rub(u.doplata)}`) : null), h(u.tablica ? 'div.pl.chet' : 'div.pl.sem', null, ryad(u.gostej[0], u.gostej[1], 1).map((x) => plitka('gostej', x, V.gostej === x, () => { V.gostej = x; const m = D.mastera.find((y) => y.id === V.kto); if (m?.vmestimost && x > m.vmestimost) V.kto = ''; kto(); if (u.tablica) podrobnosti(); vremya(); }, String(x), u.tablica && kletka(u, V.chasov, x) !== null ? rub(kletka(u, V.chasov, x)) : null)))),
        dopyEst().length > 0 && h('div.chast', null, h('p.zag', null, 'Добавить'), dopyEst().map((d) => h('label.gal.dop', null, h('input', { type: 'checkbox', value: d.id, checked: V.dopy.includes(d.id), onchange: (e) => { V.dopy = e.target.checked ? [...V.dopy, d.id] : V.dopy.filter((x) => x !== d.id); d.minut || u.chasov ? vremya() : itog(); if (!d.minut && !u.chasov) vremya(true); } }), h('span', null, d.nazvanie), h('em', null, '+ ' + rub(d.cena))))));
    }
    function kto() {
      const u = usl(), sp = u ? D.mastera.filter((m) => u.kto.includes(m.id)) : []; if (sp.length < 2) { V.kto = ''; return postavit(el.kto, sp.length === 1 && D.mastera.length > 1 && h('p.chast', null, `${D.slova.kto}: ${sp[0].imya}`)); }
      postavit(el.kto, h('fieldset', null, h('legend', null, D.slova.kto), h('div.pl.tri', null, plitka('kto', '', !V.kto, () => { V.kto = ''; vremya(); }, D.slova.lyuboj), sp.map((m) => { const malo = m.vmestimost && V.gostej > m.vmestimost; return plitka('kto', m.id, V.kto === m.id, () => { V.kto = m.id; vremya(); }, m.imya, m.podpis || null, { net: malo }); }))));
    }
    // ---------- код тренера и бронь блоком (если зал их включил) ----------
    function trener(otkryt) {
      if (!D.trenery || moya) return postavit(el.trener);
      const nazad = () => { TR = null; rezhim = 'odna'; B.plan = null; kesh = {}; dni = null; trener(); uslugi(); dalshe(); };
      if (TR) return postavit(el.trener, h('div.moi', null, h('p', null, h('b', null, `Тренер ${TR.imya}`), D.uslugi.some((u) => u.tablica) ? (TR.kletki ? ': ваша цена аренды зала, от ' + rub(Math.min(...D.uslugi.filter((u) => u.tablica).map(otTab))) : ': обычная цена аренды зала') : `: ${rub(TR.cena)} в час`), h('button.ss', { type: 'button', onclick: nazad }, 'Убрать код')),
        TR.blok > 1 && h('fieldset', null, h('legend', null, 'Как бронируем'), h('div.pl', null, plitka('rezhim', 'odna', rezhim === 'odna', () => { rezhim = 'odna'; B.plan = null; pokazDni(); }, 'Одна тренировка'), plitka('rezhim', 'blok', rezhim === 'blok', () => { rezhim = 'blok'; B.plan = null; pokazDni(); }, `Блок: ${TR.blok} ${chislo(TR.blok, 'тренировка', 'тренировки', 'тренировок')}`, 'по дням недели'))));
      if (!otkryt) return postavit(el.trener, h('p.chast', null, h('button.ss', { type: 'button', onclick: () => trener(true) }, 'У меня есть код тренера')));
      const osh = h('p.bosh', { role: 'alert' }), vvod = h('input.pole.kod', { id: 'z-kod', name: 'kod_trenera', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', maxlength: 30, enterkeyhint: 'done', onkeydown: (e) => { if (e.key === 'Enter') primenit(); } }), kn = h('button.kn.vtor', { type: 'button', onclick: () => primenit() }, 'Применить код');
      async function primenit() {
        if (kn.getAttribute('aria-disabled')) return; const kod = vvod.value.trim(); if (kod.replace(/[\s-]/g, '').length < 6) { postavit(osh, 'Введите код целиком: его выдаёт зал.'); vvod.setAttribute('aria-invalid', 'true'); return vvod.focus(); }
        kn.setAttribute('aria-disabled', 'true'); kn.textContent = 'Проверяем…';
        try { const r = await sprosit('master_trener', { kod }); TR = { kod, ...r }; kesh = {}; dni = null; trener(); uslugi(); dalshe(); }
        catch (x) { kn.removeAttribute('aria-disabled'); kn.textContent = 'Применить код'; vvod.setAttribute('aria-invalid', 'true'); postavit(osh, x.svyaz ? 'Нет связи. Попробуйте ещё раз.' : x.message); }
      }
      postavit(el.trener, h('div.chast', null, h('label.imya', { for: 'z-kod' }, 'Код тренера'), vvod, osh, kn, h('button.ss', { type: 'button', onclick: () => trener(false) }, 'Записаться без кода'))); vvod.focus();
    }
    const vBloke = () => !!(TR && rezhim === 'blok' && !moya), slovoN = (n) => `${n} ${chislo(n, 'тренировку', 'тренировки', 'тренировок')}`, kratko = (data, t) => `${DN[dn(data)]}, ${den(data)}, ${chch(t)}`;
    const teloBloka = (x) => ({ kod_trenera: TR.kod, usl: V.usl, kto: V.kto, chasov: V.chasov, gostej: V.gostej, dopy: V.dopy, s: B.s, sloty: B.dni.map((d) => ({ den: d, t: B.t })), ...x });
    function pokazBlok() {
      const chasy = [...new Set(dni.flatMap((d) => d.vremya.map((x) => x.t)).filter((t) => t < SUTKI))].sort((a, b) => a - b), nachala = dni.filter((d) => d.data >= D.segodnya).slice(0, 14);
      if (!nachala.some((d) => d.data === B.s)) B.s = (nachala.find((d) => d.vremya.length) || nachala[0])?.data || ''; if (B.t !== null && !chasy.includes(B.t)) B.t = null;
      const snova = (imya, v) => { B.plan = null; pokazBlok(); fokus(imya, v); };
      postavit(el.dni, h('fieldset', null, h('legend', null, 'Дни недели', h('span', null, 'можно несколько')), h('div.pl.sem', null, DN.map((x, i) => h('label.p', null, h('input', { type: 'checkbox', name: 'bden', value: i, checked: B.dni.includes(i), 'aria-label': DNI[i], onchange: (e) => { B.dni = e.target.checked ? [...B.dni, i].sort() : B.dni.filter((y) => y !== i); snova('bden', i); } }), h('b', null, x))))),
        h('fieldset', null, h('legend', null, 'Время'), chasy.length ? h('div.pl.chet', null, chasy.map((t) => plitka('bt', t, B.t === t, () => { B.t = t; snova('bt', t); }, chch(t)))) : h('p', null, 'Свободного времени нет. ', D.telefon && ['Позвоните: ', tel()])),
        h('fieldset', null, h('legend', null, 'С какого дня'), h('div.pl.sem', null, nachala.map((x) => h('label.p', null, h('input', { type: 'radio', name: 'bs', value: x.data, checked: x.data === B.s, 'aria-label': `${DNI[dn(x.data)]}, ${den(x.data)}`, onchange: () => { B.s = x.data; snova('bs', x.data); } }), h('small', null, DN[dn(x.data)]), h('b', null, String(+x.data.slice(8))))))),
        h('p.bosh', { role: 'alert' }), !B.plan && h('button.kn.vtor', { type: 'button', onclick: (e) => planBloka(e.currentTarget) }, 'Показать даты'));
      itog();
    }
    async function planBloka(b) {
      const osh = el.dni.querySelector('.bosh'); postavit(osh, ''); if (!B.dni.length) return postavit(osh, 'Выберите дни недели.'); if (B.t === null) return postavit(osh, 'Выберите время.');
      if (b.getAttribute('aria-disabled')) return; b.setAttribute('aria-disabled', 'true'); b.textContent = 'Считаем…';
      try { B.plan = await sprosit('master_blok', teloBloka({ proverit: true })); B.kl = uid(); pokazBlok(); el.talon.scrollIntoView({ block: 'nearest' }); }
      catch (x) { B.plan = null; b.removeAttribute('aria-disabled'); b.textContent = 'Показать даты'; postavit(osh, x.svyaz ? 'Нет связи. Попробуйте ещё раз.' : x.message); }
    }
    async function otpravitBlok() {
      if (shlyom || !B.plan) return; postavit($('.osh') || h('p'), '');
      if (V.imya.trim().length < 2) return beda('Напишите, как вас зовут.', 'imya'); if (V.tel.replace(/\D/g, '').length < 10) return beda('Проверьте номер телефона: нужно 10 цифр после +7.', 'tel'); if (!V.soglasie) return beda('Поставьте галочку: без согласия мы не можем сохранить ваш телефон.', 'soglasie'); if (D.pravila && !V.pravila) return beda('Поставьте галочку: правила студии прочитаны.', 'pravila');
      shlyom = true; const b = $('.glav'), bylo = b?.textContent; if (b) { b.setAttribute('aria-disabled', 'true'); b.textContent = 'Бронируем…'; }
      try { const r = await uporno('master_blok', teloBloka({ kl: B.kl, summa: B.plan.summa, imya: V.imya, tel: V.tel, soglasie: true, pravila: V.pravila, napominat: V.napominat, familiya_otca: $('[name=familiya_otca]').value }), b); bron = true; gotovoBlok(r); signal('gotovo', { uslugaId: V.usl, blok: r.n }); }
      catch (e) {
        if (e.svyaz) beda(['Нет связи. Бронь могла и не дойти. Нажмите ещё раз, когда появится интернет: двойной брони не будет.', D.telefon && [' Или позвоните: ', tel()]]);
        else if (['imya', 'tel', 'soglasie', 'pravila'].includes(e.pole)) beda(e.message, e.pole);
        else { B.plan = null; if (e.obnovit) { kesh = {}; dni = null; await vremya(); } else pokazBlok(); postavit(el.dni.querySelector('.bosh'), e.message); el.dni.scrollIntoView({ block: 'nearest' }); }
      } finally { shlyom = false; if (b && b.isConnected) { b.removeAttribute('aria-disabled'); b.textContent = bylo; itog(); } }
    }
    // Оплата по ссылке студии: только если хозяин её включил (master.oplata), по умолчанию её нет
    const oplata = () => D.oplata && h('div.opl', null, h('p.tih', null, 'Оплатить можно сразу по ссылке студии.'), h('a.kn', { href: D.oplata.ssylka, target: '_blank', rel: 'noopener' }, 'Перейти к оплате'));
    function gotovoBlok(r) {
      if (r.robot) { postavit(M, h('div.got', { tabindex: -1 }, h('h3', null, 'Спасибо'))); return verh(); }
      postavit(M, h('div.got', { tabindex: -1, role: 'status' }, h('h3', null, r.uzhe ? 'Этот блок уже забронирован' : 'Забронировали блок'), h('p.kgd', null, `${slovoN(r.n)}, тренер ${r.trener}`), h('p', null, r.chto), h('ul.daty', null, r.zapisi.map((z) => h('li', null, kratko(z.data, z.t)))), h('p', null, 'Всего ', h('b', null, rub(r.summa))), oplata(), r.adres && h('p', null, r.adres),
        h('p.tih', null, 'Перенести или отменить тренировку из блока можно через зал', D.telefon ? [': ', tel()] : '.'), h('br'), h('button.ss', { type: 'button', onclick: () => { bron = false; B.plan = null; kesh = {}; dni = null; osnova(); verh(); } }, 'Забронировать ещё'))); verh();
    }

    const klyuchV = () => new URLSearchParams({ usl: V.usl, kto: V.kto, dopy: V.dopy.join(','), ...(V.chasov ? { chasov: V.chasov } : {}), ...(V.gostej ? { gostej: V.gostej } : {}) }).toString();
    async function vremya(tiho) {
      B.plan = null; const k = klyuchV() + (TR && !moya ? '&tr=1' : ''), moj = ++zapros, est = kesh[k]; if (est && Date.now() - est.ts < 60e3) { dni = est.dni; return pokazDni(); }
      if (!tiho || !dni) { dni = null; postavit(el.dni, h('p.zhd', { role: 'status' }, 'Смотрим свободное время…')); itog(); } const dolgoS = setTimeout(() => { if (moj === zapros && !dni) postavit(el.dni, h('p.zhd', { role: 'status' }, 'Связь медленная, ещё немного… ', D.telefon && ['Можно и позвонить: ', tel()])); }, 5000);
      try { const r = moya ? await sprosit('master_moya_vremya', { kod: moya.lichnyj, kto: V.kto }) : TR ? await sprosit('master_trener_vremya', { kod_trenera: TR.kod, usl: V.usl, kto: V.kto, dopy: V.dopy, chasov: V.chasov, gostej: V.gostej }) : await sprosit('master_vremya?' + k); if (moj !== zapros) return; dni = r.dni; kesh[k] = { ts: Date.now(), dni }; pokazDni(); }
      catch (e) { if (moj !== zapros) return; postavit(el.dni, h('div.chast', null, h('p', null, e.svyaz ? 'Свободное время не загрузилось: нет связи.' : e.message), D.telefon && h('p', null, 'Запишем по телефону: ', tel()), h('button.kn.vtor', { type: 'button', onclick: () => vremya() }, 'Попробовать ещё раз'))); } finally { clearTimeout(dolgoS); }
    }
    function pokazDni() {
      if (!dni) return; if (vBloke()) return pokazBlok(); const est = dni.filter((d) => d.vremya.length); if (!est.length) { V.t = null; postavit(el.dni, h('div.chast', null, h('p.zag', null, 'Свободного времени нет'), h('p', null, V.kto ? 'Попробуйте другого мастера' + (D.telefon ? ' или позвоните: ' : '.') : D.telefon ? 'Позвоните, что-нибудь придумаем: ' : 'Загляните позже.', D.telefon && tel()))); return itog(); }
      if (!est.some((d) => d.data === V.data)) { V.data = est[0].data; } const d = dni.find((x) => x.data === V.data); if (!d.vremya.some((x) => x.t === V.t)) V.t = null;
      const i = dni.indexOf(d); if (list < 0 || i < list * 14 || i >= (list + 1) * 14) list = Math.floor(i / 14); const vid = dni.slice(list * 14, list * 14 + 14), dl = Math.ceil(dni.length / 14), tseny = new Set(d.vremya.map((x) => x.c)), s_cenoj = usl()?.tablica ? tseny.size > 1 : !!usl()?.chasov || (tseny.size > 1 && !V.kto);   // с таблицей цен сумма у часов и людей, на плитке времени цена только если в этот день зависит от времени; у остальных как раньше   // цена на плитке времени, только если в этот день она от времени зависит
      const po = d.vremya.length > 8 ? [['Утро', (t) => t < 720], ['День', (t) => t >= 720 && t < 1020], ['Вечер', (t) => t >= 1020 && t < SUTKI], [`Ночь на ${den(plus(d.data, 1))}`, (t) => t >= SUTKI]] : [['', (t) => t < SUTKI], [`Ночь на ${den(plus(d.data, 1))}`, (t) => t >= SUTKI]], inoj = -new Date().getTimezoneOffset() / 60 !== D.poyas;
      postavit(el.dni, h('fieldset', null, h('legend', null, 'День'), h('div.list', null, h('span', null, `${den(vid[0].data)} – ${den(vid.at(-1).data)}`), h('span.lst', null, list > 0 && h('button.ss', { type: 'button', onclick: () => listat(-1) }, 'Раньше'), list < dl - 1 && h('button.ss', { type: 'button', onclick: () => listat(1) }, 'Позже'))),
        h('div.pl.sem', null, vid.map((x) => { const p = h('label.p', null, h('input', { type: 'radio', name: 'data', value: x.data, checked: x.data === V.data, disabled: !x.vremya.length, 'aria-label': `${DNI[dn(x.data)]}, ${den(x.data)}${x.vremya.length ? '' : ', записи нет'}`, onchange: () => { V.data = x.data; V.t = null; pokazDni(); fokus('data', x.data); } }), h('small', null, DN[dn(x.data)]), h('b', null, String(+x.data.slice(8)))); return p; }))),
        h('fieldset', null, h('legend', null, 'Время', h('span', null, `${DNI[dn(d.data)]}, ${den(d.data)}`)), po.map(([slovo, f]) => { const sp = d.vremya.filter((x) => f(x.t)); return sp.length ? [slovo && h('p.gr', null, slovo), h('div.pl.chet', null, sp.map((x) => plitka('t', x.t, V.t === x.t, () => { V.t = x.t; itog(); }, chch(x.t), s_cenoj && rub(x.c))))] : null; }), inoj && h('p.mal.tih', null, h('br'), 'Время указано по часам студии, а не вашего телефона.')));
      itog();
    }
    const fokus = (imya, v) => koren.querySelector(`input[name="${imya}"][value="${v}"]`)?.focus({ preventScroll: true });
    // Листаем дни, не меняя выбранный: он остаётся на своей странице
    function listat(k) { const nov = list + k, vid = dni.slice(nov * 14, nov * 14 + 14); const p = vid.find((x) => x.vremya.length); if (p) { V.data = p.data; V.t = null; } list = nov; pokazDni(); el.dni.scrollIntoView({ block: 'nearest' }); }
    const vybrano = () => dni?.find((d) => d.data === V.data)?.vremya.find((x) => x.t === V.t) || null;
    function itog() {
      const x = vybrano(), u = usl(); if (vBloke()) { const p = B.plan; el.talon.hidden = !p; if (p) postavit(el.talon, h('b', null, slovoN(p.n)), h('p', null, [p.chto, V.chasov ? dolgo(V.chasov * 60) : ''].filter(Boolean).join(', ')), h('ul.daty', null, p.plan.map((z) => h('li', null, kratko(z.data, z.t)))), h('p.c', null, rub(p.summa))); el.forma.hidden = !p; const g = $('.glav'); if (g && !shlyom && p) g.textContent = `Забронировать ${slovoN(p.n)}`; return; }
      if (moya) { const b = el.itog.querySelector('.kn'); if (b) b.textContent = x ? `Перенести на ${kogda(V.data, V.t).chislo}, ${chch(V.t)}` : 'Выберите время'; return; }
      if (!x || !u) { el.talon.hidden = true; } else { const k = kogda(V.data, V.t), m = D.mastera.find((y) => y.id === x.k); el.talon.hidden = false; postavit(el.talon, h('b', null, `${zagl(k.den)}, ${k.chislo}, ${k.vremya}`), k.noch && h('p', null, zagl(k.noch)), h('p', null, [(TR && u.nazvanie_treneru) || u.nazvanie, V.chasov ? dolgo(V.chasov * 60) : '', V.gostej ? `${V.gostej} ${TR ? chislo(V.gostej, 'подопечный', 'подопечных', 'подопечных') : u.tablica ? chislo(V.gostej, 'человек', 'человека', 'человек') : chislo(V.gostej, 'гость', 'гостя', 'гостей')}` : '', ...V.dopy.map((id) => D.dopy.find((d) => d.id === id)?.nazvanie.toLowerCase())].filter(Boolean).join(', ') + (m && D.mastera.length > 1 ? `. ${m.imya}` : '')), h('p.c', null, rub(x.c))); }
      el.forma.hidden = !u || !dni?.some((d) => d.vremya.length); const b = $('.glav'); if (b && !shlyom) b.textContent = D.slova.zapisatsya + (x ? ` на ${kogda(V.data, V.t).chislo}, ${chch(V.t)}` : '');
    }
    function dalshe() { podrobnosti(); kto(); vremya(); }

    // ---------- имя, телефон, отправка ----------
    function forma() {
      const pole = (imya, slovo, a) => h('div', null, h('label.imya', { for: 'z-' + imya }, slovo), h('input.pole', { id: 'z-' + imya, name: imya, value: V[imya], oninput: (e) => { V[imya] = e.target.value; }, ...a }));
      postavit(el.forma, h('div.dve', null, pole('imya', 'Как вас зовут', { autocomplete: 'given-name', maxlength: 60, enterkeyhint: 'next' }), pole('tel', 'Телефон', { type: 'tel', inputmode: 'tel', autocomplete: 'tel', maxlength: 25, placeholder: '+7' })),
        h('p.nevidno', { 'aria-hidden': 'true' }, h('label', null, 'Не заполняйте это поле', h('input', { name: 'familiya_otca', tabindex: -1, autocomplete: 'off' }))), h('br'),
        h('label.gal', null, h('input', { type: 'checkbox', name: 'soglasie', checked: V.soglasie, onchange: (e) => { V.soglasie = e.target.checked; } }), h('span', null, 'Даю ', h('a', { href: ssylka(D.soglasie), target: '_blank', rel: 'noopener' }, 'согласие на обработку персональных данных'), ': имя и телефон, чтобы записать меня. ', h('a', { href: ssylka(D.politika), target: '_blank', rel: 'noopener' }, 'Политика'))),
        D.pravila && h('label.gal', null, h('input', { type: 'checkbox', name: 'pravila', checked: V.pravila, onchange: (e) => { V.pravila = e.target.checked; } }), h('span', null, h('a', { href: ssylka(D.pravila), target: '_blank', rel: 'noopener' }, 'Правила студии'), ' прочитаны')),
        D.napominat && h('label.gal', null, h('input', { type: 'checkbox', name: 'napominat', checked: V.napominat, onchange: (e) => { V.napominat = e.target.checked; } }), h('span', null, D.napominat, h('span.tih', null, ', по желанию'))),
        h('p.osh', { role: 'alert' }), h('button.kn.glav', { type: 'button', onclick: () => otpravit() }, D.slova.zapisatsya), D.telefon && h('p.tih.mal', null, h('br'), 'Удобнее голосом? ', tel()));
    }
    function beda(slovo, pole) {
      const o = $('.osh'); if (!o) return; postavit(o, slovo); koren.querySelectorAll('[aria-invalid]').forEach((x) => x.removeAttribute('aria-invalid')); const p = pole && koren.querySelector(`[name="${pole}"]`), gde = p && (p.closest('.gal') || p.parentElement);
      if (p && ['imya', 'tel', 'soglasie', 'pravila'].includes(pole)) { p.setAttribute('aria-invalid', 'true'); gde.append(o); if (pole === 'soglasie' || pole === 'pravila') gde.after(o); p.focus({ preventScroll: true }); } else $('.glav')?.before(o); (pole === 'vremya' ? el.dni : o).scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth' });
    }
    // Слабая связь: повторяем сами с тем же номером заявки, сервер узнает повтор и второй записи не сделает
    async function uporno(put, telo, b) { const zhd = [0, 2000, 5000]; for (let i = 0; ; i++) { if (zhd[i]) { if (b) b.textContent = 'Связь оборвалась, пробуем ещё раз…'; await pauza(zhd[i]); } try { return await sprosit(put, telo); } catch (e) { if (!e.svyaz || i >= zhd.length - 1) throw e; } } }
    async function otpravit(gotovoe) {
      if (vBloke() && !gotovoe) return otpravitBlok(); if (shlyom) return; const x = vybrano(); let telo = gotovoe; postavit($('.osh') || h('p'), '');
      if (!telo) {
        if (!x) return beda('Выберите время.', 'vremya'); if (V.imya.trim().length < 2) return beda('Напишите, как вас зовут.', 'imya'); if (V.tel.replace(/\D/g, '').length < 10) return beda('Проверьте номер телефона: нужно 10 цифр после +7.', 'tel'); if (!V.soglasie) return beda('Поставьте галочку: без согласия мы не можем сохранить ваш телефон.', 'soglasie'); if (D.pravila && !V.pravila) return beda('Поставьте галочку: правила студии прочитаны.', 'pravila');
        telo = { ...(TR ? { kod_trenera: TR.kod } : {}), usl: V.usl, dopy: V.dopy, chasov: V.chasov, gostej: V.gostej, kto: V.kto, data: V.data, t: V.t, cena: x.c, imya: V.imya, tel: V.tel, soglasie: true, pravila: V.pravila, napominat: V.napominat, familiya_otca: $('[name=familiya_otca]').value }; const sut = JSON.stringify(telo), st = TR ? { sut: klSut, telo: { kl } } : pamyat.get('chernovik'); kl = st && st.sut === sut ? st.telo.kl : uid(); telo.kl = kl; klSut = sut; if (!TR) pamyat.set('chernovik', { sut, telo, ts: Date.now() });   // с кодом тренера черновик в памяти браузера не храним
      }
      shlyom = true; const b = $('.glav'), bylo = b?.textContent; if (b) { b.setAttribute('aria-disabled', 'true'); b.textContent = 'Отправляем…'; } const med = setTimeout(() => { if (b) b.textContent = 'Связь медленная, ещё немного…'; }, 5000);
      try { const r = await uporno('master_zapis', telo, b); pamyat.set('chernovik', null); if (r.lichnyj) zapomnit(r); bron = true; gotovo(r); signal('gotovo', { uslugaId: r.usl }); }
      catch (e) {
        if (e.svyaz) { nedoslano(); beda(['Нет связи. Запись могла и не дойти. Нажмите ещё раз, когда появится интернет: двойной записи не будет.', D.telefon && [' Или позвоните: ', tel()]]); }
        else { pamyat.set('chernovik', null); if (e.obnovit) { kesh = {}; dni = null; await vremya(); } if (!$('.glav')) return osnova(); beda(e.message, e.pole); }
      } finally { shlyom = false; clearTimeout(med); if (b && b.isConnected) { b.removeAttribute('aria-disabled'); b.textContent = bylo; itog(); } }
    }
    let zhdyomSet = false; function nedoslano() { if (zhdyomSet) return; zhdyomSet = true; addEventListener('online', () => { zhdyomSet = false; const st = pamyat.get('chernovik'); if (st && !bron) otpravit(st.telo); }, { once: true }); }
    const zapomnit = (r) => pamyat.set('moi', [...(pamyat.get('moi') || []).filter((x) => x.lichnyj !== r.lichnyj && x.kon > Date.now() / 60e3), ...(r.status === 'est' ? [{ lichnyj: r.lichnyj, kon: r.kon, slovo: `${r.kogda.chislo}, ${r.kogda.vremya}, ${r.chto}` }] : [])].slice(-6));

    // ---------- готово ----------
    const opis = (r) => [h('p.kgd', null, `${zagl(r.kogda.den)}, ${r.kogda.chislo}, ${r.kogda.vremya}`), r.kogda.noch && h('p', null, zagl(r.kogda.noch)), h('p', null, [r.chto, r.podrobno, r.podrobno.includes(r.dolgo) ? '' : r.dolgo].filter(Boolean).join(', ') + (D.mastera.length > 1 ? `. ${r.kto_imya}` : '')), h('p', null, rub(r.cena)), r.adres && h('p', null, r.adres)];
    async function kopirovat(t, b) { const bylo = b.textContent; try { await navigator.clipboard.writeText(t); } catch { const x = h('textarea', { value: t }); koren.append(x); x.select(); document.execCommand('copy'); x.remove(); } b.textContent = 'Скопировали'; setTimeout(() => { b.textContent = bylo; }, 2500); }
    const knCal = (r) => h('button.kn.vtor', { type: 'button', onclick: () => { const u = URL.createObjectURL(new Blob([kalendar(r)], { type: 'text/calendar;charset=utf-8' })), a = h('a', { href: u, download: 'zapis.ics' }); koren.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60e3); } }, 'Добавить в календарь телефона');
    const verh = () => { const y = host.getBoundingClientRect().top; if (y < 0 || y > innerHeight * 0.6) scrollBy({ top: y - 16, behavior: 'instant' }); M.querySelector('.got')?.focus({ preventScroll: true }); };
    function gotovo(r) {
      if (r.robot) { postavit(M, h('div.got', { tabindex: -1 }, h('h3', null, 'Спасибо'))); return verh(); }
      postavit(M, h('div.got', { tabindex: -1, role: 'status' }, h('h3', null, r.uzhe_zapisany ? 'Вы уже записаны' : D.slova.gotovo), opis(r), oplata(), knCal(r), h('p.tih.mal', null, 'Тогда телефон сам напомнит за день и за два часа.'), r.ssylka && [h('button.kn.vtor', { type: 'button', onclick: (e) => kopirovat(r.ssylka, e.currentTarget) }, 'Скопировать ссылку на запись'), h('p.tih.mal', null, `По этой ссылке можно перенести или отменить запись без звонка, не позже чем за ${r.za_chasov} ${chislo(r.za_chasov, 'час', 'часа', 'часов')}. Её помнит и этот телефон.`), h('button.ss', { type: 'button', onclick: () => otkrytMoyu(r.lichnyj) }, 'Перенести или отменить')], h('br'), h('button.ss', { type: 'button', onclick: () => { V.t = null; bron = false; kesh = {}; osnova(); verh(); } }, D.slova.eshchyo))); verh();
    }

    // ---------- личная ссылка ----------
    const kodIzAdresa = () => /^#moya=([\d]+\.[\w-]+)$/.exec(location.hash)?.[1] || '';
    async function otkrytMoyu(lichnyj) {
      postavit(M, h('p.zhd', { role: 'status' }, 'Открываем вашу запись…')); let r; try { r = await sprosit('master_moya', { kod: lichnyj }); } catch (e) { postavit(M, h('div.got', { tabindex: -1 }, h('h3', null, e.svyaz ? 'Нет связи' : 'Записи нет'), h('p', null, e.svyaz ? 'Запись на месте, её просто не видно без интернета.' : e.message), e.svyaz && h('button.kn', { type: 'button', onclick: () => otkrytMoyu(lichnyj) }, 'Попробовать ещё раз'), h('button.kn.vtor', { type: 'button', onclick: vyjti }, 'Выбрать время заново'), D.telefon && h('p', null, 'Телефон: ', tel()))); return; }
      zapomnit(r); pokazMoyu(r);
    }
    const vyjti = () => { moya = null; if (location.hash.startsWith('#moya=')) history.replaceState(null, '', location.pathname + location.search); kesh = {}; dni = null; V.t = null; V.data = ''; osnova(); verh(); };
    function pokazMoyu(r, slovo) {
      moya = null; const osh = h('p.osh', { role: 'alert' }), mesto = h('div'), otmena = r.status === 'otmena', zag = slovo || (otmena ? 'Запись отменена' : r.proshla ? 'Вы были записаны' : 'Ваша запись');
      const sprosim = () => { postavit(mesto, h('div.moi', null, h('p', null, h('b', null, 'Отменить запись?')), h('p', null, 'Это время сразу смогут занять другие.'), h('button.kn', { type: 'button', onclick: async (e) => { const b = e.currentTarget; if (b.getAttribute('aria-disabled')) return; b.setAttribute('aria-disabled', 'true'); b.textContent = 'Отменяем…'; try { const n = await uporno('master_moya_otmenit', { kod: r.lichnyj }, b); zapomnit(n); signal('otmena'); pokazMoyu(n, 'Запись отменили'); } catch (x) { postavit(osh, x.svyaz ? 'Нет связи, запись пока не отменена. Попробуйте ещё раз.' : x.message); postavit(mesto); } } }, 'Да, отменить'), h('button.kn.vtor', { type: 'button', onclick: () => postavit(mesto) }, 'Оставить'))); mesto.scrollIntoView({ block: 'center' }); };
      postavit(M, h('div.got', { tabindex: -1 }, h('h3', null, zag), opis(r), osh, mesto, r.mozhno && [h('button.kn', { type: 'button', onclick: () => perenos(r) }, 'Перенести'), knCal(r), h('button.ss', { type: 'button', onclick: sprosim }, 'Отменить запись')], !r.mozhno && !otmena && !r.proshla && h('p', null, `До начала меньше ${r.za_chasov} ${chislo(r.za_chasov, 'часа', 'часов', 'часов')}, поэтому поменять можно только по телефону: `, tel()), h('br'), h('button.ss', { type: 'button', onclick: vyjti }, otmena || r.proshla ? 'Записаться снова' : D.slova.eshchyo))); verh();
    }
    function perenos(r) {
      moya = r; V = { ...V, usl: r.usl, dopy: r.dopy, chasov: r.chasov, gostej: r.gostej, kto: r.kto, data: r.data, t: null }; kesh = {}; dni = null; list = 0; if (!usl()?.kto.includes(r.kto)) V.kto = '';
      el.kto = h('div'); el.dni = h('div'); el.itog = h('div', null, h('p.osh', { role: 'alert' }), h('button.kn', { type: 'button', onclick: async (e) => { const b = e.currentTarget, x = vybrano(); if (!x || b.getAttribute('aria-disabled')) return !x && beda2('Выберите время.'); b.setAttribute('aria-disabled', 'true'); b.textContent = 'Переносим…'; try { const n = await uporno('master_moya_perenesti', { kod: r.lichnyj, kto: V.kto, data: V.data, t: V.t }, b); zapomnit(n); signal('perenos'); pokazMoyu(n, 'Перенесли'); } catch (q) { b.removeAttribute('aria-disabled'); if (q.obnovit) { kesh = {}; await vremya(); } itog(); beda2(q.svyaz ? 'Нет связи. Пока действует прежнее время. Попробуйте ещё раз.' : q.message); } } }, 'Выберите время'), h('button.ss', { type: 'button', onclick: () => pokazMoyu(r) }, 'Оставить как было'));
      const beda2 = (t) => postavit(el.itog.querySelector('.osh'), t); postavit(M, h('div.got', { tabindex: -1 }, h('h3', null, 'Куда перенести?'), h('p', null, `Сейчас: ${r.kogda.den}, ${r.kogda.chislo}, ${r.kogda.vremya}`), h('br'), el.kto, el.dni, el.itog)); kto(); vremya(); verh();
    }

    // ---------- сборка ----------
    function osnova() {
      moya = null; for (const x of ['trener', 'usl', 'podr', 'kto', 'dni', 'talon', 'forma']) el[x] = h('div'); el.talon.className = 'talon'; el.talon.setAttribute('aria-live', 'polite'); el.talon.hidden = true; el.forma.hidden = true;
      const moi = (pamyat.get('moi') || []).filter((x) => x.kon > Date.now() / 60e3), ch = pamyat.get('chernovik'), st = ch && Date.now() - ch.ts < 2 * 3600e3 ? ch : null; if (ch && !st) pamyat.set('chernovik', null);
      postavit(M, st && h('div.moi', { role: 'status' }, h('p', null, h('b', null, 'Прошлая запись могла не дойти')), h('p', null, `${kogda(st.telo.data, st.telo.t).chislo}, ${chch(st.telo.t)}. Связь оборвалась. Отправить ещё раз? Двойной записи не будет.`), h('button.kn', { type: 'button', onclick: (e) => { e.currentTarget.textContent = 'Отправляем…'; otpravit(st.telo).then(() => { if (!bron) osnova(); }); } }, 'Отправить'), h('button.ss', { type: 'button', onclick: () => { pamyat.set('chernovik', null); osnova(); } }, 'Не нужно')),
        moi.map((x) => h('div.moi', null, h('p', null, h('b', null, 'Вы записаны: '), x.slovo), h('button.ss', { type: 'button', onclick: () => otkrytMoyu(x.lichnyj) }, 'Перенести или отменить'))), el.trener, el.usl, el.podr, el.kto, el.dni, el.talon, el.forma);
      trener(); uslugi(); forma(); if (V.usl) dalshe();
    }
    async function start() {
      const zapas = h('p.zhd', { role: 'status' }, 'Открываем запись…'); postavit(M, zapas); const t = setTimeout(() => { zapas.textContent = 'Связь медленная, запись ещё открывается…'; }, 5000);
      try { D = await sprosit('master'); pamyat.set('opisanie', { telefon: D.telefon }); } catch { const n = pamyat.get('opisanie')?.telefon || host.dataset.telefon; postavit(M, h('div', null, h('p', null, 'Запись сейчас не открылась: нет связи.'), n && h('p', null, 'Запишем по телефону: ', tel(n)), h('button.kn.vtor', { type: 'button', onclick: start }, 'Попробовать ещё раз'))); return; } finally { clearTimeout(t); }
      const k = kodIzAdresa(); V.usl = D.uslugi.some((u) => u.id === host.dataset.usluga) ? host.dataset.usluga : V.usl; if (k) otkrytMoyu(k); else osnova();
    }
    // Кнопки сайта «Записаться на фейд»: <a href="#zapis" data-zapis-usluga="fejd" data-zapis-master="kostya">
    document.addEventListener('click', (e) => { const a = e.target.closest?.('[data-zapis-usluga],[data-zapis-master]'); if (!a || !D) return; const u = a.dataset.zapisUsluga, m = a.dataset.zapisMaster; if (moya || bron || !el.usl?.isConnected) { bron = false; moya = null; osnova(); } if (u && D.uslugi.some((x) => x.id === u)) V.usl = u; if (m !== undefined && D.mastera.some((x) => x.id === m)) V.kto = m; if (V.kto && usl() && !usl().kto.includes(V.kto)) V.kto = ''; uslugi(); if (V.usl) dalshe(); });
    addEventListener('hashchange', () => { const k = kodIzAdresa(); if (k && D) otkrytMoyu(k); });
    // Вернулись на страницу через несколько минут: свободное время могло измениться
    const zanovo = () => { if (D && el.dni?.isConnected && !shlyom && V.usl) { kesh = {}; vremya(true); } }; document.addEventListener('kabinet-novoe', zanovo);
    let ushli = 0; document.addEventListener('visibilitychange', () => { if (document.hidden) ushli = Date.now(); else if (ushli && Date.now() - ushli > 120e3) zanovo(); });
    start();
  }
  const vse = () => document.querySelectorAll('[data-zapis-k-masteru]').forEach(zapustit);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', vse); else vse();
})();
