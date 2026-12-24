// Бронь по датам для любого сайта. Подключение: <div data-bron></div> там, где нужна форма, скрипт ставит команда sobrat.
// Форма живёт отдельно от стилей сайта (Shadow DOM). Шрифт, цвета, углы и кнопку берёт с сайта сама. Всё, что пришло с сервера, кладём текстом.
// Другим частям страницы (план базы, карточки домиков): host.bron.vybrat({ dom, s, po }), события «bron» на самом блоке.
(function () {
  'use strict';
  const SK = document.currentScript, SERVER = SK.dataset.server, KOREN = new URL('./', SK.src).href, PAM = 'bron:' + SERVER.split('/').pop() + ':', SUTKI = 1440;
  const DN = ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'], DNI = ['понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота', 'воскресенье'], MES = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'], MESI = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
  const h = (teg, svo, ...deti) => { const [t, ...k] = teg.split('.'), e = document.createElement(t || 'div'); if (k.length) e.className = k.join(' '); for (const [a, v] of Object.entries(svo || {})) { if (v === undefined || v === null || v === false) continue; if (a.startsWith('on')) e.addEventListener(a.slice(2), v); else if (a === 'value') e.value = v; else e.setAttribute(a, v === true ? '' : v); } e.append(...deti.flat(9).filter((x) => x !== null && x !== undefined && x !== false && x !== '')); return e; };
  const postavit = (e, ...deti) => e.replaceChildren(...deti.flat(9).filter((x) => x !== null && x !== undefined && x !== false && x !== ''));
  const uid = () => [...crypto.getRandomValues(new Uint8Array(12))].map((x) => x.toString(16).padStart(2, '0')).join(''), pauza = (ms) => new Promise((r) => setTimeout(r, ms));
  const pamyat = { get(k) { try { return JSON.parse(localStorage.getItem(PAM + k)); } catch { return null; } }, set(k, v) { try { v === null ? localStorage.removeItem(PAM + k) : localStorage.setItem(PAM + k, JSON.stringify(v)); } catch { /* память закрыта: обойдёмся */ } } };

  /*schyot*/ // Тот же счёт, что на сервере, чтобы цена и свободные даты менялись сразу, без ожидания. Последнее слово всё равно за сервером
  const chislo = (n, a, b, c) => { const d = n % 10, e = n % 100; return d === 1 && e !== 11 ? a : d > 1 && d < 5 && (e < 12 || e > 14) ? b : c; };
  const cifry = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0'), rub = (n) => (n === 0 ? 'бесплатно' : cifry(n) + '\u00a0₽'), nochej = (n) => `${n} ${chislo(n, 'ночь', 'ночи', 'ночей')}`, gostej = (n) => `${n} ${chislo(n, 'гость', 'гостя', 'гостей')}`;
  const plus = (iso, n) => new Date(Date.parse(iso + 'T00:00Z') + n * 86400e3).toISOString().slice(0, 10), mezhdu = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86400e3), dn = (iso) => (new Date(iso + 'T00:00Z').getUTCDay() + 6) % 7;
  function schyot(D) {
    const n = D.dnej, ind = (iso) => mezhdu(D.segodnya, iso), dom = (id) => D.domiki.find((d) => d.id === id), t0 = D.segodnya_pozdno ? 1 : 0;
    // Ночь у домика: 0 свободна хоть в одном номере, 2 ждёт ответа, 1 занята
    const noch = (d, i) => { let o = '1'; for (const x of d.nochi) { if (x[i] === '0') return '0'; if (x[i] === '2') o = '2'; } return o; };
    // Свободный номер на весь срок. celikom: гость забирает целиком дырку между двумя бронями, тогда минимум ночей не мешает
    function mesto(d, a, b) { if (a < t0 || b > n || b <= a) return null; let l = null; for (const x of d.nochi) { if (/[12]/.test(x.slice(a, b))) continue; const celikom = (a === 0 || x[a - 1] !== '0') && b < n && x[b] !== '0'; if (!l || celikom) l = { celikom }; } return l; }
    const nado = (d, a, b) => Math.max(...d.ot.slice(a, b));
    const godno = (d, a, b) => { const m = mesto(d, a, b); if (!m) return { net: 'zanyato' }; const k = nado(d, a, b); return b - a >= k || (D.dyrki && m.celikom) ? { da: true } : { net: 'malo', nado: k }; };
    // Самый короткий срок, на который пускают с этого дня
    const korotko = (d, a) => { for (let b = a + 1; b <= Math.min(n, a + 31); b++) { const g = godno(d, a, b); if (g.da) return b; if (g.net === 'zanyato') return 0; } return 0; };
    const RAZ = { raz: () => 1, noch: (k) => k, gost: (k, g) => g, gost_noch: (k, g) => k * g };
    function raschet(z) {
      const o = [], d = z.dom ? dom(z.dom) : null, a = d ? ind(z.s) : 0, b = d ? ind(z.po) : 0, k = b - a;
      if (d) { const m = new Map(); for (let i = a; i < b; i++) m.set(d.ceny[i], (m.get(d.ceny[i]) || 0) + 1); for (const [c, q] of m) o.push({ chto: `${d.imya}, ${nochej(q)} по ${rub(c)}`, summa: c * q }); const l = Math.max(0, z.gostej - d.vklyucheno); if (l && d.doplata) o.push({ chto: `Ещё ${gostej(l)}, ${rub(d.doplata)} за ночь с каждого`, summa: l * d.doplata * k }); }
      for (const x of z.banya || []) o.push({ chto: x.slovo, summa: x.c });
      for (const u of D.uslugi) { const q = z.uslugi?.[u.id] || 0; if (q) o.push({ chto: u.imya + (q > 1 ? `, ${q}` : ''), summa: u.cena * q * RAZ[u.za](k || 1, z.gostej) }); }
      return { stroki: o, vsego: o.reduce((q, x) => q + x.summa, 0) };
    }
    // Ближайшие свободные даты той же длины: рядом и в те же дни недели
    function blizhe(d, a, b) { const o = []; for (const shag of [1, 7]) sdvig: for (let i = shag; i <= 35; i += shag) for (const w of [i, -i]) if (!o.includes(a + w) && a + w >= t0 && godno(d, a + w, b + w).da) { o.push(a + w); break sdvig; } return o; }
    return { ind, dom, noch, mesto, godno, korotko, raschet, blizhe, t0 };
  }
  /*schyot-konec*/
  const den = (iso) => `${+iso.slice(8)} ${MES[+iso.slice(5, 7) - 1]}`, srok = (s, po) => (s.slice(0, 7) === po.slice(0, 7) ? `${+s.slice(8)}–${den(po)}` : `${den(s)} – ${den(po)}`), chch = (t) => `${String(Math.floor((t % SUTKI) / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`, chasa = (n) => `${n} ${chislo(n, 'час', 'часа', 'часов')}`;
  const ZA = { raz: '', noch: ' за ночь', gost: ' с человека', gost_noch: ' с человека за ночь' }, TISHE = matchMedia('(prefers-reduced-motion:reduce)');

  // ---------- вид: всё в долях от шрифта сайта ----------
  const CSS = `:host{display:block;color:var(--zm-tekst);--zm-lin:color-mix(in srgb,var(--zm-tekst) 30%,var(--zm-fon));--zm-tih:color-mix(in srgb,var(--zm-tekst) 76%,var(--zm-fon));--zm-beda:color-mix(in srgb,#d02b18 74%,var(--zm-tekst));--zm-tut:color-mix(in srgb,var(--zm-knopka) 20%,var(--zm-fon));font-size:max(17px,1em);line-height:1.4;text-align:left;-webkit-text-size-adjust:100%}
*{box-sizing:border-box;margin:0}[hidden]{display:none!important}button,input,textarea{font:inherit;color:inherit;letter-spacing:inherit}button{cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}a{color:inherit;text-underline-offset:.22em}
:focus-visible{outline:3px solid var(--zm-tekst);outline-offset:2px}
.kor{container-type:inline-size;position:relative}.chast{margin:0 0 40px}.chast>h3{font-size:1.36em;line-height:1.15;font-weight:700;margin:0 0 16px;text-wrap:balance;scroll-margin-top:80px}.chast>h3:focus{outline:none}
.tih{color:var(--zm-tih)}.mal{font-size:max(15px,.88em)}.chast>.mal{margin-top:12px}
.shapka{margin-bottom:36px}.verh{display:flex;flex-wrap:wrap;gap:8px 24px;align-items:center}.verh+p{margin-top:12px;max-width:36em}.schet{display:flex;align-items:center;gap:4px}.schet>span{min-width:6.2em;text-align:center;font-weight:700;font-variant-numeric:tabular-nums}.schet button,.kr{width:48px;height:48px;flex:none;border:2px solid var(--zm-lin);border-radius:var(--zm-ugol);background:none;font-size:24px;line-height:1;padding:0;display:grid;place-items:center}.schet button:disabled,.kr:disabled{opacity:.35;cursor:default}
.chipy{display:flex;flex-wrap:wrap;gap:8px}.chip{min-height:48px;padding:8px 16px;border:2px solid var(--zm-lin);border-radius:var(--zm-ugol);background:none;font-weight:600;line-height:1.2}.chip[aria-pressed=true]{background:var(--zm-tekst);border-color:var(--zm-tekst);color:var(--zm-fon)}.chip small{display:block;font-weight:400;font-size:max(14px,.82em)}.chip:disabled{border-style:dashed;color:var(--zm-tih);cursor:default}
@media(hover:hover){.chip:not(:disabled,[aria-pressed=true]):hover,.dom:not(.net):hover,.schet button:not(:disabled):hover,.kr:not(:disabled):hover{border-color:var(--zm-tekst)}.d:not(:disabled,.vyb):hover{background:var(--zm-tut)}}
.rezh{display:grid;grid-template-columns:1fr 1fr;margin:0 0 32px;border:2px solid var(--zm-tekst);border-radius:var(--zm-ugol);overflow:hidden}.rezh button{min-height:52px;border:0;background:none;font-weight:700}.rezh button[aria-pressed=true]{background:var(--zm-tekst);color:var(--zm-fon)}
.lis{display:flex;justify-content:space-between;align-items:center;gap:8px}.lis b{font-size:1.12em}.mesyacy{display:grid;gap:40px}.mes2{display:none}.kr0{width:48px}
.set{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));row-gap:4px;margin-top:8px}.set i{font-style:normal;text-align:center;font-size:max(14px,.82em);color:var(--zm-tih);padding:4px 0}
.d{position:relative;min-height:54px;padding:6px 0 5px;border:0;background:none;border-radius:var(--zm-ugol);display:flex;flex-direction:column;align-items:center;justify-content:center;font-weight:700;line-height:1.1;font-variant-numeric:tabular-nums}.d small{font-size:12px;font-weight:400;color:var(--zm-tih);margin-top:4px;letter-spacing:-.02em}
.d:disabled{color:var(--zm-tih);font-weight:400;cursor:default}.d.zan b,.d.zhd b{font-weight:400;text-decoration:line-through;text-decoration-thickness:2px;opacity:.75}.d.zhd{outline:1.5px dashed var(--zm-lin);outline-offset:-3px}.d b{font-weight:inherit}.d.vyh:not(:disabled) b{color:inherit}
.d.mezh{background:var(--zm-tut);border-radius:0}.d.vyb{background:var(--zm-knopka);color:var(--zm-na-knopke)}.d.vyb small{color:inherit}.d.s1{border-radius:var(--zm-ugol) 0 0 var(--zm-ugol)}.d.s2{border-radius:0 var(--zm-ugol) var(--zm-ugol) 0}.d.primern{background:var(--zm-tut);color:inherit;box-shadow:inset 0 0 0 2px var(--zm-knopka)}.d.primern small{color:var(--zm-tih)}
.skaz{min-height:3em;margin-top:16px;font-weight:700}.skaz span{font-weight:400}
.domiki{display:grid;gap:12px}.dom{display:grid;grid-template-columns:1fr auto;gap:4px 16px;align-items:start;width:100%;padding:16px;border:2px solid var(--zm-lin);border-radius:var(--zm-ugol);background:none;text-align:left;line-height:1.3}.dom>b{font-size:1.12em}.dom>em{font-style:normal;font-weight:700;font-size:1.12em;white-space:nowrap;text-align:right}.dom small{font-size:max(15px,.88em);color:var(--zm-tih);grid-column:1/-1}.dom[aria-pressed=true]{border-color:var(--zm-knopka);box-shadow:inset 0 0 0 2px var(--zm-knopka);background:var(--zm-tut)}.dom.net{border-style:dashed}.dom.net>b,.dom.net>em{color:var(--zm-tih);font-weight:600}.dom .zam{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.dom img{grid-column:1/-1;width:100%;height:auto;aspect-ratio:16/9;object-fit:cover;border-radius:calc(var(--zm-ugol)*.6);margin-bottom:8px;display:block}
.gal{display:flex;gap:14px;align-items:flex-start;padding:12px 0;min-height:48px;cursor:pointer}.gal input{flex:none;width:26px;height:26px;margin:0;accent-color:var(--zm-knopka)}.usl{display:flex;align-items:center;gap:16px;border-top:1px solid var(--zm-lin);min-height:64px;padding:4px 0}.usl:last-of-type{border-bottom:1px solid var(--zm-lin)}.usl .gal{flex:1;min-width:0}.usl>em,.gal em{margin-left:auto;font-style:normal;font-weight:600;white-space:nowrap}.usl small{display:block;color:var(--zm-tih);font-size:max(15px,.88em)}.usl .schet>span{min-width:2.2em}
.ban{margin-top:24px;padding:16px;border:2px solid var(--zm-lin);border-radius:var(--zm-ugol)}.ban>*+*{margin-top:16px}.ban h4{font-size:1.06em}
.chasy{display:grid;grid-template-columns:repeat(auto-fill,minmax(86px,1fr));gap:8px}.chasy .chip{padding:8px 4px;text-align:center;font-variant-numeric:tabular-nums}
label.imya{display:block;font-weight:700;margin-bottom:8px}.dve{display:grid;gap:16px;margin-bottom:16px}.pole{display:block;width:100%;min-height:56px;padding:12px 14px;background:color-mix(in srgb,var(--zm-fon) 88%,#fff);border:2px solid var(--zm-lin);border-radius:var(--zm-ugol);font-size:max(17px,1em);line-height:1.4}textarea.pole{min-height:88px;resize:vertical}.pole:focus{border-color:var(--zm-tekst);outline:none}[aria-invalid=true]{border-color:var(--zm-beda)!important}.pole::placeholder{color:inherit;opacity:.5}
.talon{margin:0 0 24px;border-top:2px solid var(--zm-tekst);border-bottom:2px solid var(--zm-tekst);padding:16px 0}.talon>b{display:block;font-size:1.36em;line-height:1.2}.talon dl{display:grid;grid-template-columns:1fr auto;gap:8px 16px;margin-top:12px}.talon dd{text-align:right;white-space:nowrap;margin:0;font-variant-numeric:tabular-nums}.talon .vs{font-size:1.24em;font-weight:700}
.kn{display:flex;align-items:center;justify-content:center;width:100%;min-height:60px;margin-top:16px;padding:12px 20px;border:var(--zm-kn-kant,0);border-radius:var(--zm-kn-ugol,var(--zm-ugol));background:var(--zm-knopka);color:var(--zm-na-knopke);font-weight:700;font-size:1.06em;line-height:1.2;text-align:center;text-decoration:none;text-transform:var(--zm-kn-registr,none);box-shadow:var(--zm-kn-ten,none)}.kn[aria-disabled=true]{opacity:.65;cursor:progress}.kn.vtor{background:none;color:inherit;border:2px solid var(--zm-tekst);box-shadow:none;border-radius:var(--zm-ugol)}
.ss{min-height:48px;padding:0;background:none;border:0;text-decoration:underline;text-underline-offset:.28em;text-align:left;font-weight:600}
.pod{margin-top:16px}.chast>.chipy{margin-bottom:24px}.osh{color:var(--zm-beda);font-weight:700;margin:12px 0}.osh:empty{display:none}.osh a{white-space:nowrap}.nevidno{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}
.nizhe{position:sticky;bottom:0;z-index:5;height:0}.nizhe>div{position:absolute;inset:auto 0 0;display:flex;align-items:center;justify-content:space-between;gap:16px;margin:0 -8px;padding:10px 8px calc(10px + env(safe-area-inset-bottom));background:var(--zm-fon);border-top:2px solid var(--zm-tekst)}.nizhe p{min-width:0;line-height:1.25}.nizhe p b{display:block;font-size:1.12em}.nizhe .kn{width:auto;margin:0;min-height:52px;flex:none}
.est{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 16px;margin:0 0 24px;padding:12px 16px;border:2px solid var(--zm-tekst);border-radius:var(--zm-ugol)}
.got{outline:none}.got>h3{font-size:1.8em;line-height:1.08;font-weight:700;margin-bottom:12px;text-wrap:balance}.got>p{margin-top:8px;max-width:38em}.got .srokb{font-size:1.24em;font-weight:700}.got>.talon{margin:24px 0}.zhd0{min-height:160px;color:var(--zm-tih)}
@container(min-width:660px){.mesyacy{grid-template-columns:1fr 1fr;gap:32px}.mes2{display:block}.uzk{visibility:hidden}.domiki.dva .dom{align-content:start}.dve{grid-template-columns:1fr 1fr}.dve>.vsyu{grid-column:1/-1}.d{min-height:58px}.domiki.dva{grid-template-columns:1fr 1fr}.nizhe .kn{min-width:220px}}
@media(prefers-reduced-motion:no-preference){.d,.chip,.dom{transition:background-color .15s,border-color .15s}}`;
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

  function zapustit(host) {
    if (host.shadowRoot) return; const koren = host.attachShadow({ mode: 'open' }); stil(koren); cveta(host); const M = h('div.kor'); koren.append(M);
    let D = null, C = null, brali = 0, mes = '', shlyom = false, ekran = 'forma', opros = 0, banDni = null, banZapros = 0;
    const CHIST = { rezhim: 'dom', filtr: '', dom: '', gostej: 2, s: '', po: '', vyezd: false, uslugi: {}, banya: null, imya: '', tel: '', slova: '', soglasie: false }; let V = { ...CHIST };
    const el = {}, $ = (s) => koren.querySelector(s), ssylka = (x) => new URL(x, KOREN).href, tel = (t = D?.telefon) => t && h('a', { href: 'tel:+' + t.replace(/\D/g, '').replace(/^8/, '7') }, t);
    const signal = (tip, x = {}) => { host.dispatchEvent(new CustomEvent('bron', { bubbles: true, composed: true, detail: { tip, ...x } })); if (host.dataset.metrika && window.ym && tip === 'gotovo') window.ym(+host.dataset.metrika, 'reachGoal', 'bron'); };
    const vlez = () => D.domiki.filter((d) => d.mest >= V.gostej), kruga = () => (V.filtr ? D.domiki.filter((d) => d.id === V.filtr) : vlez()), maks = () => Math.max(...(V.rezhim === 'dom' ? D.domiki.map((d) => d.mest) : [D.bani[0]?.gostej?.[1] || 20]));
    const kPoyavlenie = (e, blok = 'start') => e?.scrollIntoView({ block: blok, behavior: TISHE.matches ? 'instant' : 'smooth' });
    const schetchik = (n, ot, doo, slovo, f, chto) => h('div.schet', null, h('button', { type: 'button', 'aria-label': 'Меньше: ' + chto, disabled: n <= ot, onclick: () => f(n - 1) }, '−'), h('span', { 'aria-live': 'polite' }, slovo(n)), h('button', { type: 'button', 'aria-label': 'Больше: ' + chto, disabled: n >= doo, onclick: () => f(n + 1) }, '+'));
    const zapomnitVvod = () => { try { sessionStorage.setItem(PAM + 'vvod', JSON.stringify({ ...V, soglasie: false })); } catch { /* обойдёмся */ } };

    // ---------- форма ----------
    function forma() {
      ekran = 'forma'; clearTimeout(opros); for (const x of ['est', 'verh', 'daty', 'domiki', 'dop', 'kto', 'itog', 'nizhe']) el[x] = h('div'); el.nizhe.className = 'nizhe'; el.nizhe.hidden = true;
      postavit(M, el.est, D.domiki.length > 0 && D.bani.some((b) => b.otdelno) && h('div.rezh', { role: 'group', 'aria-label': 'Что бронируем' }, [['dom', 'С ночёвкой'], ['banya', 'Только баня']].map(([r, t]) => h('button', { type: 'button', 'aria-pressed': String(V.rezhim === r), onclick: () => { V = { ...V, rezhim: r, banya: null, uslugi: {}, gostej: Math.min(V.gostej, 8) }; banDni = null; forma(); } }, t))), el.verh, el.daty, el.domiki, el.dop, el.kto, el.itog, D.domiki.length > 0 && D.reestr?.nomer && h('p.mal.tih.reestr', null, 'Номер в реестре средств размещения: ', D.reestr.ssylka ? h('a', { href: D.reestr.ssylka, target: '_blank', rel: 'noopener' }, D.reestr.nomer) : D.reestr.nomer), el.nizhe);
      el.verh.className = 'shapka'; est(); verh(); V.rezhim === 'dom' ? (kalendar(), domiki()) : null; dop(); kto(); itog(); sledit();
    }
    function vsyo() { if (ekran !== 'forma') return; verh(); if (V.rezhim === 'dom') { kalendar(); domiki(); } dop(); itog(); zapomnitVvod(); signal('vybor', { dom: V.dom || V.filtr, s: V.s, po: V.po, gostej: V.gostej }); }
    function est() { const m = (pamyat.get('moi') || []).filter((x) => x.po >= D.segodnya); postavit(el.est, m.slice(-3).map((x) => h('div.est', null, h('span', null, 'Ваша заявка: ', h('b', null, x.slovo)), h('button.ss', { type: 'button', onclick: () => otkrytMoyu(x.lichnyj) }, 'Посмотреть ответ')))); }
    function verh() {
      const m = maks(); if (V.gostej > m) V.gostej = m;
      postavit(el.verh, h('div.verh', null, h('b', null, 'Сколько вас?'), schetchik(V.gostej, 1, m, gostej, (n) => { V.gostej = n; if (V.filtr && C.dom(V.filtr).mest < n) V.filtr = ''; if (V.dom && C.dom(V.dom).mest < n) V.dom = ''; if (V.banya) V.banya.t = null; banDni = null; vsyo(); }, 'гости'), V.gostej === m && V.rezhim === 'dom' && D.domiki.length > 1 && h('span.mal.tih', null, `В один домик помещается до ${m}. Вас больше? Возьмите два: сначала один, потом второй.`)), V.rezhim === 'dom' && D.deti && h('p.mal.tih', null, D.deti));
    }

    // ---------- календарь ----------
    function kalendar() {
      const k = kruga(), n = D.dnej, a = V.s ? C.ind(V.s) : -1, b = V.po ? C.ind(V.po) : -1; mes ||= (V.s || D.segodnya).slice(0, 7); const posl = plus(D.segodnya, n).slice(0, 7), sled = (m, q) => plus(m + '-01', q > 0 ? 32 : -1).slice(0, 7);
      // Куда можно выехать, если заезд выбран: хотя бы один домик свободен на весь срок
      const mozhnoDo = (i) => k.some((d) => C.mesto(d, a, i)); let zhdyot = false;
      const nazhali = (i) => {
        const iso = plus(D.segodnya, i);
        if (V.vyezd && i > a && mozhnoDo(i)) { V.po = iso; const g = k.map((d) => C.godno(d, a, i)); if (!g.some((x) => x.da)) { const nado = Math.min(...g.filter((x) => x.nado).map((x) => x.nado)); V.po = ''; V.skaz = `На эти даты бронь от ${nado} ${chislo(nado, 'ночи', 'ночей', 'ночей')}. Выберите день выезда позже.`; } else { V.vyezd = false; V.skaz = ''; } }
        else { const kor = k.map((d) => C.korotko(d, i)).filter(Boolean); V.s = iso; V.skaz = ''; if (kor.length) { V.po = plus(D.segodnya, Math.min(...kor)); V.vyezd = true; } else { V.po = ''; V.vyezd = true; const m = Math.min(...k.map((d) => d.ot[i])); V.skaz = `С ${den(iso)} свободно меньше, чем ${nochej(m)} подряд, а бронь в эти дни от ${m} ${chislo(m, 'ночи', 'ночей', 'ночей')}. Выберите другой день.`; } }
        if (V.dom && V.po && !C.godno(C.dom(V.dom), C.ind(V.s), C.ind(V.po)).da) V.dom = ''; if (V.banya) { V.banya.t = null; V.banya.data = ''; } banDni = null; vsyo(); $(`[data-i="${i}"]`)?.focus({ preventScroll: true });
      };
      const setka = (m) => {
        const nach = m + '-01', kl = []; for (let i = 0; i < dn(nach); i++) kl.push(h('span'));
        for (let x = nach; x.slice(0, 7) === m; x = plus(x, 1)) {
          const i = C.ind(x), vne = i < 0 || i > n; if (vne) { kl.push(h('button.d', { type: 'button', disabled: true, 'aria-label': den(x) }, h('b', null, +x.slice(8)))); continue; }
          const sv = i >= C.t0 && i < n ? k.filter((d) => C.noch(d, i) === '0') : [], zhd = !sv.length && i < n && i >= C.t0 && k.some((d) => C.noch(d, i) === '2'), vyezd = V.vyezd && i > a && mozhnoDo(i), mozhno = sv.length > 0 || vyezd, cena = sv.length ? Math.min(...sv.map((d) => d.ceny[i])) : 0; zhdyot ||= zhd;
          const vybran = i === a || (i === b && !V.vyezd), kl2 = [vybran && 'vyb', i === a && b > a && 's1', i === b && 's2', i > a && i < b && 'mezh', i === b && V.vyezd && 'primern', !sv.length && !vyezd && (zhd ? 'zhd' : 'zan'), dn(x) > 4 && 'vyh'].filter(Boolean);
          kl.push(h('button.d' + kl2.map((y) => '.' + y).join(''), { type: 'button', 'data-i': i, disabled: !mozhno, 'aria-pressed': String(vybran), 'aria-label': `${den(x)}, ${DNI[dn(x)]}: ${sv.length ? `${V.filtr ? '' : 'от '}${rub(cena)} за ночь` : vyezd ? 'можно выехать' : zhd ? 'ждёт ответа хозяина' : 'занято'}`, onclick: () => nazhali(i) }, h('b', null, +x.slice(8)), h('small', null, sv.length ? cifry(cena) : vyezd ? 'выезд' : '\u00a0')));
        }
        return h('div.set', { role: 'group', 'aria-label': `${MESI[+m.slice(5) - 1]} ${m.slice(0, 4)}` }, DN.map((x) => h('i', { 'aria-hidden': 'true' }, x)), kl);
      };
      const zag = (m) => h('b', null, `${MESI[+m.slice(5) - 1]} ${m.slice(0, 4)}`), kr = (q) => h('button.kr', { type: 'button', 'aria-label': q > 0 ? 'Следующий месяц' : 'Предыдущий месяц', disabled: q > 0 ? mes >= posl : mes <= D.segodnya.slice(0, 7), onclick: () => { mes = sled(mes, q); kalendar(); for (const x of M.querySelectorAll(`.kr[aria-label^="${q > 0 ? 'След' : 'Пред'}"]`)) x.focus({ preventScroll: true }); } }, q > 0 ? '›' : '‹'), m2 = sled(mes, 1), mn = V.s && V.po ? b - a : 0;
      postavit(el.daty, h('div.chast', null, h('h3', { tabindex: -1 }, 'Когда приедете?'), D.domiki.length > 1 && h('div.chipy', { role: 'group', 'aria-label': 'Чей календарь показать' }, [{ id: '', imya: 'Любой домик' }, ...D.domiki].map((d) => h('button.chip', { type: 'button', 'aria-pressed': String(V.filtr === d.id), disabled: d.mest < V.gostej, onclick: () => { V.filtr = d.id; if (d.id) { V.dom = d.id; if (V.s && V.po && !C.godno(d, C.ind(V.s), C.ind(V.po)).da) { V.s = V.po = ''; V.vyezd = false; V.skaz = 'На прежние даты этот домик занят. Выберите другие.'; } } vsyo(); } }, d.imya, d.mest < V.gostej && h('small', null, `до ${d.mest} гостей`)))),
        h('div.mesyacy', null, h('div', null, h('div.lis', null, kr(-1), zag(mes), h(m2 <= posl ? 'span.uzk' : 'span', null, kr(1))), setka(mes)), h('div.mes2', null, m2 <= posl && [h('div.lis', null, h('span.kr0'), zag(m2), kr(1)), setka(m2)])),
        h('p.skaz', { role: 'status' }, V.skaz ? V.skaz : !V.s ? h('span', null, `Нажмите на день заезда. Под числом цена за ночь${V.filtr ? '' : ', от самого недорогого домика'}, зачёркнутое занято.`) : V.po ? [`${srok(V.s, V.po)}, ${nochej(mn)}. `, h('span', null, V.vyezd ? 'Хотите дольше? Нажмите на день выезда.' : `Заезд с\u00a0${D.zaezd}, выезд до\u00a0${D.vyezd}.`)] : ''), zhdyot && h('p.mal.tih', null, 'В пунктире: заявку уже отправили, хозяин ещё не ответил. Могут освободиться.')));
    }

    // ---------- домик ----------
    function domiki() {
      if (!V.s || !V.po) return postavit(el.domiki); const a = C.ind(V.s), b = C.ind(V.po);
      const sp = D.domiki.map((d) => { const mal = d.mest < V.gostej, g = mal ? { net: 'tesno' } : C.godno(d, a, b); return { d, g, c: g.da ? C.raschet({ dom: d.id, s: V.s, po: V.po, gostej: V.gostej }).vsego : 0 }; }).sort((x, y) => (y.d.id === V.filtr) - (x.d.id === V.filtr) || !!y.g.da - !!x.g.da || (x.g.net === 'tesno') - (y.g.net === 'tesno')), da = sp.filter((x) => x.g.da);
      if (V.dom && !da.some((x) => x.d.id === V.dom)) V.dom = ''; if (!V.dom && da.length === 1) V.dom = da[0].d.id;
      const vzyat = (id, s, po) => { V.dom = id; if (s !== undefined) { V.s = plus(D.segodnya, s); V.po = plus(D.segodnya, po); V.vyezd = false; mes = V.s.slice(0, 7); if (V.banya) { V.banya.t = null; V.banya.data = ''; } banDni = null; } V.vyezd = false; V.skaz = ''; vsyo(); };
      const kart = ({ d, g, c }) => {
        const pod = [d.podpis, `до ${d.mest} ${chislo(d.mest, 'гостя', 'гостей', 'гостей')}`].filter(Boolean).join(', '), foto = d.foto && h('img', { src: ssylka(d.foto), alt: d.imya, loading: 'lazy', width: 640, height: 360 });
        if (g.da) return h('button.dom', { type: 'button', 'aria-pressed': String(V.dom === d.id), onclick: () => vzyat(d.id) }, foto, h('b', null, d.imya), h('em', null, rub(c)), h('small', null, pod), d.opisanie && h('small', null, d.opisanie));
        const bl = g.net === 'zanyato' ? C.blizhe(d, a, b) : [], dolshe = g.net === 'malo' && C.godno(d, a, a + g.nado).da ? a + g.nado : 0;
        return h('div.dom.net', null, h('b', null, d.imya), h('em', null, g.net === 'tesno' ? `до ${d.mest} ${chislo(d.mest, 'гостя', 'гостей', 'гостей')}` : g.net === 'malo' ? `от ${g.nado} ${chislo(g.nado, 'ночи', 'ночей', 'ночей')}` : 'занят'), (bl.length > 0 || dolshe > 0) && h('div.zam', null, bl.map((x) => h('button.chip', { type: 'button', onclick: () => vzyat(d.id, x, x + b - a) }, srok(plus(D.segodnya, x), plus(D.segodnya, x + b - a)), h('small', null, 'свободно'))), dolshe > 0 && h('button.chip', { type: 'button', onclick: () => vzyat(d.id, a, dolshe) }, `Взять ${srok(V.s, plus(D.segodnya, dolshe))}`)));
      };
      postavit(el.domiki, h('div.chast', null, h('h3', { tabindex: -1 }, da.length ? `Свободно ${srok(V.s, V.po)}` : `На ${srok(V.s, V.po)} всё занято`), h('div.domiki' + (sp.length > 3 ? '.dva' : ''), null, sp.map(kart))));
    }

    // ---------- услуги и баня ----------
    function dop() {
      const zhiv = V.rezhim === 'dom'; if (zhiv && (!V.s || !V.po || !V.dom)) return postavit(el.dop); const sp = D.uslugi.filter((u) => zhiv || !['noch', 'gost_noch'].includes(u.za)), noch = zhiv ? C.ind(V.po) - C.ind(V.s) : 1, zaVse = (u, q) => C.raschet({ dom: '', s: '', po: '', gostej: V.gostej, uslugi: {} }).vsego + u.cena * q * ({ raz: 1, noch, gost: V.gostej, gost_noch: noch * V.gostej }[u.za]);
      const uslugi = sp.map((u) => { const q = V.uslugi[u.id] || 0, stavim = (x) => { V.uslugi = { ...V.uslugi, [u.id]: x }; dop(); itog(); zapomnitVvod(); }, pod = [u.podpis, u.za !== 'raz' || u.skolko > 1 ? `${rub(u.cena)}${ZA[u.za]}${u.skolko > 1 ? ' за штуку' : ''}` : ''].filter(Boolean).join(', '); return h('div.usl', null, u.skolko > 1 ? [h('div', null, u.imya, pod && h('small', null, pod)), h('em', null, q ? rub(zaVse(u, q)) : ''), schetchik(q, 0, u.skolko, String, stavim, u.imya)] : h('label.gal', null, h('input', { type: 'checkbox', name: 'u-' + u.id, checked: q > 0, onchange: (e) => stavim(e.target.checked ? 1 : 0) }), h('span', null, u.imya, pod && h('small', null, pod)), h('em', null, rub(zaVse(u, 1))))); });
      const ban = D.bani.map((b) => { const vk = V.banya?.id === b.id; if (!zhiv && D.bani.length === 1 && !vk) { V.banya = { id: b.id, chasov: b.chasov[0], data: '', t: null }; return banya(b); } return vk ? banya(b) : h('button.kn.vtor', { type: 'button', onclick: () => { V.banya = { id: b.id, chasov: b.chasov[0], data: '', t: null }; banDni = null; dop(); itog(); } }, `Добавить: ${b.imya}, от ${rub(b.cena_ot)} за час`); });
      postavit(el.dop, (ban.length > 0 || uslugi.length > 0) && h('div.chast', null, h('h3', { tabindex: -1 }, zhiv ? 'Что добавить?' : 'Когда придёте?'), zhiv ? [uslugi, ban] : [ban, V.banya?.t !== null && V.banya && uslugi.length > 0 && [h('h3', null, 'Что добавить?'), uslugi]]));
    }
    function banya(b) {
      const B = V.banya, zhiv = V.rezhim === 'dom', ot = zhiv ? V.s : D.segodnya, doo = zhiv ? V.po : plus(D.segodnya, Math.min(D.banya_vperyod, 30));
      if (!banDni) { const moj = ++banZapros; banDni = 'zhdu'; sprosit(`bron_chasy?banya=${b.id}&chasov=${B.chasov}&gostej=${Math.min(V.gostej, b.gostej?.[1] || 200)}&zhivut=${zhiv ? 1 : 0}&ot=${ot}&do=${doo}`).then((r) => { if (moj !== banZapros) return; banDni = r.dni; if (!r.dni.some((d) => d.data === B.data && d.vremya.length)) { B.data = r.dni.find((d) => d.vremya.length)?.data || ''; B.t = null; } dop(); itog(); }).catch(() => { if (moj === banZapros) { banDni = 'net'; dop(); } }); }
      const den1 = Array.isArray(banDni) ? banDni.find((d) => d.data === B.data) : null, menyat = (x) => { Object.assign(B, x); if (x.chasov) { B.t = null; banDni = null; } dop(); itog(); }, mnogo = b.gostej && V.gostej > b.gostej[1];
      return h('div' + (zhiv ? '.ban' : ''), null, zhiv && h('h4', null, b.imya), b.podpis && h('p.tih', null, b.podpis), mnogo && h('p.mal.tih', null, `В баню помещается ${b.gostej[1]}, остальным придётся по очереди.`), h('div', null, h('p', null, h('b', null, 'Сколько часов?')), schetchik(B.chasov, b.chasov[0], b.chasov[1], chasa, (x) => menyat({ chasov: x }), 'часы')),
        banDni === 'zhdu' || !banDni ? h('p.tih', { role: 'status' }, 'Смотрим свободные часы…') : banDni === 'net' ? h('p', null, 'Нет связи, часы не загрузились. ', h('button.ss', { type: 'button', onclick: () => { banDni = null; dop(); } }, 'Попробовать ещё раз')) : [h('p', null, h('b', null, 'День')), h('div.chipy', { role: 'group', 'aria-label': 'День' }, banDni.slice(0, zhiv ? 31 : B.vse ? 31 : 10).map((d) => h('button.chip', { type: 'button', disabled: !d.vremya.length, 'aria-pressed': String(B.data === d.data), onclick: () => menyat({ data: d.data, t: null }) }, `${DN[dn(d.data)]} ${den(d.data).slice(0, -1).replace(/^(\d+ \S{3}).*/, '$1')}`))), !zhiv && !B.vse && banDni.length > 10 && h('button.ss', { type: 'button', onclick: () => menyat({ vse: true }) }, 'Показать дни дальше'), den1 && [h('p', null, h('b', null, 'Во сколько начать?')), h('div.chasy', { role: 'group', 'aria-label': 'Во сколько начать' }, den1.vremya.map((x) => h('button.chip', { type: 'button', 'aria-pressed': String(B.t === x.t), onclick: () => menyat({ t: x.t, c: x.c }) }, chch(x.t), x.t >= SUTKI && h('small', null, 'ночью'), h('small', null, rub(x.c)))))]],
        zhiv && h('button.ss', { type: 'button', onclick: () => { V.banya = null; dop(); itog(); } }, 'Без бани'));
    }

    // ---------- заявка ----------
    const banyaVybor = () => { const B = V.banya; if (!B || B.t === null || !B.data) return []; const b = D.bani.find((x) => x.id === B.id), d = B.t >= SUTKI ? plus(B.data, 1) : B.data; return [{ id: B.id, data: B.data, t: B.t, chasov: B.chasov, gostej: Math.min(V.gostej, b.gostej?.[1] || 200), c: B.c, slovo: `${b.imya}, ${den(d)}, ${chch(B.t)}, ${chasa(B.chasov)}` }]; };
    const schitat = () => { const ban = banyaVybor(), dom = V.rezhim === 'dom' && V.dom && V.s && V.po ? V.dom : ''; if (V.rezhim === 'dom' ? !dom : !ban.length) return null; const zhivut = V.rezhim === 'dom', usl = Object.fromEntries(Object.entries(V.uslugi).filter(([id, q]) => q && D.uslugi.some((u) => u.id === id && (zhivut || !['noch', 'gost_noch'].includes(u.za))))); return { dom, s: dom ? V.s : '', po: dom ? V.po : '', gostej: V.gostej, uslugi: usl, banya: ban, ...C.raschet({ dom, s: V.s, po: V.po, gostej: V.gostej, uslugi: usl, banya: ban }) }; };
    const zagTalona = (x) => (x.dom ? `${C.dom(x.dom).imya}, ${srok(x.s, x.po)}` : x.banya[0].slovo);
    function kto() {
      const pole = (imya, slovo, dop, teg = 'input') => { const i = h(teg + '.pole', { name: imya, id: 'b-' + imya, ...dop, oninput: (e) => { V[imya] = e.target.value; e.target.removeAttribute('aria-invalid'); zapomnitVvod(); } }); i.value = V[imya]; return h('div' + (dop.vsyu ? '.vsyu' : ''), null, h('label.imya', { for: 'b-' + imya }, slovo), i); };
      postavit(el.kto, h('div.chast.kontakty', { hidden: true }, h('h3', { tabindex: -1 }, 'Кому ответить?'), h('div.dve', null, pole('imya', 'Имя', { autocomplete: 'name', maxlength: 60 }), pole('tel', 'Телефон', { type: 'tel', inputmode: 'tel', autocomplete: 'tel', placeholder: '+7', maxlength: 24 }), pole('slova', 'Пожелания, если есть', { vsyu: true, maxlength: 500, rows: 2 }, 'textarea')),
        h('p.nevidno', { 'aria-hidden': 'true' }, h('label', null, 'Не заполняйте это поле', h('input', { name: 'familiya_otca', tabindex: -1, autocomplete: 'off' })))));
    }
    function itog() {
      const x = schitat(), k = el.kto.firstChild; if (!k) return; k.hidden = !x; niz(x); if (!x) return postavit(el.itog); const bylo = $('.osh')?.textContent;
      const osh = h('p.osh', { role: 'alert' }, bylo || '');
      postavit(el.itog, h('div.talon', null, h('b', null, zagTalona(x)), x.dom && h('p.tih', null, `${nochej(C.ind(x.po) - C.ind(x.s))}, ${gostej(x.gostej)}. Заезд с\u00a0${D.zaezd}, выезд до\u00a0${D.vyezd}`), h('dl', null, x.stroki.map((q) => [h('dt', null, q.chto), h('dd', null, rub(q.summa))]), h('dt.vs', null, 'Всего'), h('dd.vs', null, rub(x.vsego)))),
        h('label.gal', null, h('input', { type: 'checkbox', name: 'soglasie', checked: V.soglasie, onchange: (e) => { V.soglasie = e.target.checked; } }), h('span', null, 'Даю ', h('a', { href: ssylka(D.soglasie), target: '_blank', rel: 'noopener' }, 'согласие на обработку персональных данных'), ': имя и телефон, чтобы ответить на заявку. ', h('a', { href: ssylka(D.politika), target: '_blank', rel: 'noopener' }, 'Политика'))), osh,
        h('button.kn.glav', { type: 'button', onclick: () => otpravit() }, 'Отправить заявку'), h('p.mal.tih.pod', null, `Сейчас ничего платить не нужно. Хозяин подтвердит даты${D.predoplata ? ` и скажет, как внести предоплату ${D.predoplata} %` : ''}. Пока ждём ответа, эти даты никто не займёт.`, D.telefon && [' Удобнее голосом? ', tel()]));
    }
    function niz(x) { postavit(el.nizhe, x && h('div', null, h('p', null, h('b', null, rub(x.vsego)), h('span.mal', null, zagTalona(x))), h('button.kn', { type: 'button', onclick: () => kPoyavlenie(el.kto.querySelector('h3')) }, 'К заявке'))); el.nizhe.dataset.est = x ? '1' : ''; pokazNiz(); }
    // Полоска с ценой внизу, пока кнопки отправки не видно
    let vidnoKn = false, vidnoVsyo = false, nab = null; const pokazNiz = () => { el.nizhe.hidden = !(el.nizhe.dataset.est && vidnoVsyo && !vidnoKn); };
    function sledit() { nab?.disconnect(); if (!window.IntersectionObserver) return; nab = new IntersectionObserver((sp) => { for (const e of sp) { if (e.target === el.kto || e.target === el.itog) { e.target.vid = e.isIntersecting; vidnoKn = !!(el.kto.vid || el.itog.vid); } else vidnoVsyo = e.isIntersecting; } pokazNiz(); }); nab.observe(el.kto); nab.observe(el.itog); nab.observe(host); }
    function beda(slovo, pole) {
      const o = $('.osh'); if (!o) return; postavit(o, slovo); const p = pole && $(`[name="${pole}"]`); koren.querySelectorAll('[aria-invalid]').forEach((q) => q.removeAttribute('aria-invalid'));
      if (p && ['imya', 'tel', 'soglasie'].includes(pole)) { p.setAttribute('aria-invalid', 'true'); if (pole !== 'soglasie') { p.after(o); } p.focus({ preventScroll: true }); kPoyavlenie(p, 'center'); } else { const g = $('.glav'); if (g && o.nextElementSibling !== g) g.before(o); kPoyavlenie(o, 'center'); }
    }
    // Слабая связь: повторяем сами с тем же номером заявки, сервер узнает повтор и второй брони не сделает
    async function uporno(put, telo, b) { const zhd = [0, 2000, 5000]; for (let i = 0; ; i++) { if (zhd[i]) { if (b) b.textContent = 'Связь оборвалась, пробуем ещё раз…'; await pauza(zhd[i]); } try { return await sprosit(put, telo); } catch (e) { if (!e.svyaz || i >= zhd.length - 1) throw e; } } }
    async function otpravit(gotovoe) {
      if (shlyom) return; let telo = gotovoe; const x = schitat(); postavit($('.osh') || h('p'), '');
      if (!telo) {
        if (!x) return; if (V.imya.trim().length < 2) return beda('Напишите, как вас зовут.', 'imya'); if (V.tel.replace(/\D/g, '').length < 10) return beda('Проверьте номер телефона: нужно 10 цифр после +7.', 'tel'); if (!V.soglasie) return beda('Поставьте галочку: без согласия мы не можем сохранить ваш телефон.', 'soglasie');
        telo = { dom: x.dom, s: x.s, po: x.po, gostej: x.gostej, uslugi: x.uslugi, banya: x.banya.map(({ id, data, t, chasov, gostej: g }) => ({ id, data, t, chasov, gostej: g })), cena: x.vsego, imya: V.imya, tel: V.tel, slova: V.slova, soglasie: true, familiya_otca: $('[name=familiya_otca]')?.value || '' };
        const sut = JSON.stringify(telo), st = pamyat.get('chernovik'), svezh = st && Date.now() - st.ts < 2 * 3600e3; telo.kl = svezh && st.sut === sut ? st.telo.kl : uid(); if (svezh && st.sut !== sut) telo.vmesto = st.telo.kl; pamyat.set('chernovik', { sut, telo, ts: Date.now() });
      }
      shlyom = true; const b = $('.glav'), bylo = 'Отправить заявку'; if (b) { b.setAttribute('aria-disabled', 'true'); b.textContent = 'Отправляем…'; } const med = setTimeout(() => { if (b) b.textContent = 'Связь медленная, ещё немного…'; }, 5000);
      try { const r = await uporno('bron_zayavka', telo, b); pamyat.set('chernovik', null); if (r.lichnyj) zapomnit(r); V = { ...V, dom: '', filtr: '', banya: null, uslugi: {}, soglasie: false }; moya(r, true); signal('gotovo', { nomer: r.nomer }); vzyatSvezhee().catch(() => {}); }
      catch (e) {
        if (e.svyaz) { nedoslano(); beda(['Нет связи. Заявка могла и не дойти. Нажмите ещё раз, когда появится интернет: второй брони не получится.', D.telefon && [' Или позвоните: ', tel()]]); }
        else { pamyat.set('chernovik', null); if (e.obnovit) { await vzyatSvezhee().catch(() => {}); if (V.banya && e.pole === 'banya') { V.banya.t = null; banDni = null; } vsyo(); } if (e.zanyato) { kPoyavlenie(el.domiki.querySelector('h3') || el.daty.querySelector('h3')); const s = el.domiki.querySelector('.chast') || el.daty.querySelector('.chast'); s?.querySelector('.osh')?.remove(); s?.querySelector('h3')?.after(h('p.osh', { role: 'alert' }, e.message + ' Выберите другой домик или даты, имя и телефон вводить заново не придётся.')); } else beda(e.message, e.pole); }
      } finally { shlyom = false; clearTimeout(med); if (b && b.isConnected) { b.removeAttribute('aria-disabled'); b.textContent = bylo; } }
    }
    let zhdyomSet = false; function nedoslano() { if (zhdyomSet) return; zhdyomSet = true; addEventListener('online', () => { zhdyomSet = false; const st = pamyat.get('chernovik'); if (st && ekran === 'forma') otpravit(st.telo); }, { once: true }); }
    const zapomnit = (r) => { const po = r.po || (r.banya[0] ? plus(r.banya[0].data, 1) : ''), zhiv = r.status === 'zhdyot' || r.status === 'da'; pamyat.set('moi', [...(pamyat.get('moi') || []).filter((x) => x.lichnyj !== r.lichnyj), ...(zhiv ? [{ lichnyj: r.lichnyj, po, slovo: r.dom ? `${r.dom_imya}, ${r.srok}` : r.banya[0] ? `${r.banya[0].imya}, ${r.banya[0].slovom}` : '' }] : [])].slice(-6)); };

    // ---------- заявка отправлена, ответ хозяина ----------
    async function kopirovat(t, b) { const bylo = b.textContent; try { await navigator.clipboard.writeText(t); } catch { const x = h('textarea', { value: t }); koren.append(x); x.select(); document.execCommand('copy'); x.remove(); } b.textContent = 'Скопировали'; setTimeout(() => { b.textContent = bylo; }, 2500); }
    const naverh = () => { const y = host.getBoundingClientRect().top; if (y < 0 || y > innerHeight * 0.6) scrollBy({ top: y - 24, behavior: 'instant' }); M.querySelector('.got')?.focus({ preventScroll: true }); };
    function moya(r, sejchas, slovo) {
      ekran = 'moya'; clearTimeout(opros); nab?.disconnect(); if (r.robot) { postavit(M, h('div.got', { tabindex: -1 }, h('h3', null, 'Спасибо'))); return naverh(); }
      const nazadK = () => { if (location.hash.startsWith('#moya=')) history.replaceState(null, '', location.pathname + location.search); V.s = V.po = ''; V.vyezd = false; V.dom = V.filtr = ''; forma(); naverh(); }, snova = (t) => h('button.ss', { type: 'button', onclick: nazadK }, t);
      if (r.uzhe_est) { postavit(M, h('div.got', { tabindex: -1, role: 'status' }, h('h3', null, r.status === 'da' ? 'Эта бронь уже подтверждена' : 'Такая заявка уже есть'), h('p.srokb', null, `${r.dom_imya}, ${r.srok}`), h('p', null, 'С этого номера её уже отправляли, вторую не создаём. Хозяин ответит по телефону.', D.telefon && [' Вопрос? ', tel()]), snova('Выбрать другие даты'))); return naverh(); }
      const dom = r.dom ? `${r.dom_imya}, ${r.srok}` : r.banya[0] ? `${r.banya[0].imya}, ${r.banya[0].slovom}` : '', [dDen, dChas] = r.derzhim_slovom.split(' в '), prod = Math.max(0, r.derzhim - Date.now()), T = {
        zhdyot: [slovo || (sejchas ? 'Заявка у хозяина' : 'Хозяин ещё не ответил'), [h('p', null, 'Держим за вами до ', h('b', null, `${dChas}${/^\d/.test(dDen) ? ',' : ''} ${dDen}`), `. До этого часа ${r.dom ? 'даты' : 'время'} никто не займёт.`), h('p', null, 'Хозяин позвонит или напишет. Ответ появится и здесь: страницу можно закрыть и открыть снова.')]],
        da: ['Бронь подтверждена', [r.zhdyom_predoplatu > 0 && h('p', null, `Хозяин ждёт предоплату ${rub(r.zhdyom_predoplatu)}. Как перевести, он скажет сам: на сайте денег не берём.`), r.adres && h('p', null, r.adres), r.kak_doehat && h('p.tih', null, r.kak_doehat)]],
        net: ['На эти даты не получится', [h('p', null, 'Хозяин не смог подтвердить. Выберите другие даты, их видно в календаре.')]], istekla: ['Хозяин не успел ответить', [h('p', null, 'Даты снова свободны для всех. Позвоните, чтобы не ждать, или отправьте заявку ещё раз.', D.telefon && [' ', tel()])]], otmena: [slovo || 'Бронь отменена', [h('p', null, 'Даты освободили.')]] }[r.status];
      const mesto = h('div'), osh = h('p.osh', { role: 'alert' }), sprosim = () => { postavit(mesto, h('div.ban', null, h('p', null, h('b', null, r.status === 'zhdyot' ? 'Отозвать заявку?' : 'Отменить бронь?'), ' Эти даты сразу смогут занять другие.'), h('button.kn', { type: 'button', onclick: async (e) => { const b = e.currentTarget; if (b.getAttribute('aria-disabled')) return; b.setAttribute('aria-disabled', 'true'); b.textContent = 'Отменяем…'; try { const n = await uporno('bron_moya_otmenit', { kod: r.lichnyj }, b); zapomnit(n); signal('otmena'); vzyatSvezhee().catch(() => {}); moya(n, false, r.status === 'zhdyot' ? 'Заявку отозвали' : 'Бронь отменили'); } catch (x) { postavit(osh, x.svyaz ? 'Нет связи, пока ничего не отменили. Попробуйте ещё раз.' : x.message); postavit(mesto); } } }, 'Да, отменить'), h('button.kn.vtor', { type: 'button', onclick: () => postavit(mesto) }, 'Оставить'))); kPoyavlenie(mesto, 'center'); };
      const zhiv = ['zhdyot', 'da'].includes(r.status) && !r.proshla;
      postavit(M, h('div.got', { tabindex: -1, role: 'status' }, h('h3', null, T[0]), h('p.srokb', null, dom), r.dom && h('p.tih', null, `${nochej(r.nochej)}, ${gostej(r.gostej)}. Заезд с\u00a0${r.zaezd}, выезд до\u00a0${r.vyezd}`), T[1], ['zhdyot', 'da'].includes(r.status) && h('div.talon', null, h('dl', null, r.raschet.map((q) => [h('dt', null, q.chto), h('dd', null, rub(q.summa))]), h('dt.vs', null, 'Всего'), h('dd.vs', null, rub(r.cena)))), osh, zhiv && h('button.kn.vtor', { type: 'button', onclick: (e) => kopirovat(r.ssylka, e.currentTarget) }, 'Скопировать ссылку на бронь'), mesto,
        h('div.chipy', null, zhiv && r.mozhno_otmenit && h('button.ss', { type: 'button', onclick: sprosim }, r.status === 'zhdyot' ? 'Отозвать заявку' : 'Отменить бронь'), zhiv && r.dom && D?.domiki.length > 1 && h('button.ss', { type: 'button', onclick: () => { V = { ...V, rezhim: 'dom', s: r.s, po: r.po, vyezd: false, dom: '', filtr: '' }; vzyatSvezhee().catch(() => {}).then(() => { mes = r.s.slice(0, 7); forma(); kPoyavlenie(el.domiki.querySelector('h3')); }); } }, 'Взять ещё один домик на эти же даты'), snova(zhiv ? 'Новая заявка' : 'Выбрать другие даты')),
        zhiv && r.status === 'da' && !r.mozhno_otmenit && h('p.mal.tih', null, `До заезда меньше ${r.otmena_za_dnej} ${chislo(r.otmena_za_dnej, 'дня', 'дней', 'дней')}, поэтому поменять бронь можно только по телефону.`), r.telefon && r.status !== 'istekla' && h('p.mal.tih', null, 'Вопрос? ', tel(r.telefon))));
      if (!slovo || sejchas) naverh();
      // Ждём ответа: сами спрашиваем раз в 20 секунд, пока страница на виду
      if (r.status === 'zhdyot') { const eshchyo = () => { opros = setTimeout(async () => { if (ekran !== 'moya') return; if (document.hidden) return eshchyo(); try { const n = await sprosit('bron_moya', { kod: r.lichnyj }); if (ekran !== 'moya') return; if (n.status !== r.status) { zapomnit(n); moya(n); return; } } catch { /* связи нет, спросим позже */ } eshchyo(); }, Math.min(20000, Math.max(1500, prod + 500))); }; eshchyo(); el.sejchas = async () => { try { const n = await sprosit('bron_moya', { kod: r.lichnyj }); if (ekran === 'moya' && n.status !== r.status) { zapomnit(n); moya(n); } } catch { /* позже */ } }; } else el.sejchas = null;
    }
    async function otkrytMoyu(lichnyj) {
      ekran = 'zhdu'; nab?.disconnect(); postavit(M, h('p.zhd0', { role: 'status' }, 'Открываем вашу бронь…')); let r; try { r = await sprosit('bron_moya', { kod: lichnyj }); } catch (e) { const nazad = h('button.kn.vtor', { type: 'button', onclick: () => { if (!e.svyaz) pamyat.set('moi', (pamyat.get('moi') || []).filter((x) => x.lichnyj !== lichnyj)); history.replaceState(null, '', location.pathname + location.search); D ? forma() : nachat(); } }, 'Выбрать даты'); postavit(M, h('div.got', { tabindex: -1 }, h('h3', null, e.svyaz ? 'Нет связи' : 'Брони нет'), h('p', null, e.svyaz ? 'Бронь на месте, её просто не видно без интернета.' : e.message), e.svyaz && h('button.kn', { type: 'button', onclick: () => otkrytMoyu(lichnyj) }, 'Попробовать ещё раз'), nazad)); return; }
      zapomnit(r); moya(r);
    }

    // ---------- сборка ----------
    async function vzyatSvezhee() { const d = await sprosit('bron'); D = d; C = schyot(D); brali = Date.now(); if (V.s && V.s < D.segodnya) { V.s = V.po = ''; } signal('dannye', { dannye: D }); return D; }
    const svezhee = async () => { if (el.sejchas && ekran === 'moya') el.sejchas(); if (Date.now() - brali < 1000) return; try { await vzyatSvezhee(); } catch { return; } if (ekran === 'forma' && !shlyom) { const f = koren.activeElement?.name; if (V.banya) banDni = null; est(); vsyo(); if (f) $(`[name="${f}"]`)?.focus({ preventScroll: true }); } };
    async function nachat() {
      postavit(M, h('p.zhd0', { role: 'status' }, 'Смотрим свободные даты…'));
      try { await vzyatSvezhee(); } catch { const t = host.dataset.telefon; postavit(M, h('div.got', { role: 'status' }, h('h3', null, 'Календарь не загрузился'), h('p', null, 'Похоже, пропал интернет.', t && [' Можно позвонить, подскажем даты: ', tel(t)]), h('button.kn', { type: 'button', onclick: nachat }, 'Попробовать ещё раз'))); addEventListener('online', nachat, { once: true }); return; }
      let v = null; try { v = JSON.parse(sessionStorage.getItem(PAM + 'vvod')); } catch { /* пусто */ } V = { ...CHIST, rezhim: D.domiki.length ? 'dom' : 'banya', ...(v ? { imya: v.imya || '', tel: v.tel || '', slova: v.slova || '', gostej: v.gostej || 2 } : {}), gostej: Math.min(v?.gostej || 2, 200) };
      const kod = /^#moya=([\d]+\.[\w-]+)$/.exec(location.hash)?.[1]; if (kod) return otkrytMoyu(kod); forma(); if (zhdut) { host.bron.vybrat(zhdut); zhdut = null; }
    }
    let zhdut = null; host.bron = {
      dannye: () => D, obnovit: svezhee,
      // Выбрать домик и даты снаружи: из плана базы или карточки домика
      vybrat({ dom, s, po, gostej: g, pokazat = true } = {}) { if (!D) { zhdut = { dom, s, po, gostej: g, pokazat }; return; } V.rezhim = 'dom'; if (g) V.gostej = g; if (dom && C.dom(dom)) { V.filtr = V.dom = dom; if (C.dom(dom).mest < V.gostej) V.gostej = C.dom(dom).mest; } V.s = V.po = ''; V.vyezd = false; V.skaz = ''; if (s) { const a = C.ind(s), kr = kruga(), b = po ? C.ind(po) : Math.min(...kr.map((d) => C.korotko(d, a)).filter(Boolean)); if (Number.isFinite(b) && kr.some((d) => C.godno(d, a, b).da)) { V.s = s; V.po = plus(D.segodnya, b); V.vyezd = !po; } mes = s.slice(0, 7); } forma(); vsyo(); if (pokazat) kPoyavlenie(V.s ? el.domiki.querySelector('h3') : el.daty.querySelector('h3')); },
    };
    addEventListener('hashchange', () => { const kod = /^#moya=([\d]+\.[\w-]+)$/.exec(location.hash)?.[1]; if (kod) otkrytMoyu(kod); });
    document.addEventListener('visibilitychange', () => { if (!document.hidden && D && (Date.now() - brali > 60e3 || ekran === 'moya')) svezhee(); }); document.addEventListener('kabinet-novoe', () => { if (D) { brali = 0; svezhee(); } });
    nachat();
  }
  const vse = () => document.querySelectorAll('[data-bron]').forEach(zapustit); document.readyState === 'loading' ? addEventListener('DOMContentLoaded', vse) : vse();
})();
