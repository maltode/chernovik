// Рамка показа: выбор студии, передача «что-то поменялось» между половинами, обрыв связи, начать сначала
(function () {
  'use strict';
  const $ = (x) => document.querySelector(x), vse = (x) => [...document.querySelectorAll(x)], R = { klient: $('#klient iframe'), hozyajka: $('#hozyajka iframe') }, NET = 'pokaz-zapis:net'; let st = location.hash === '#banya' ? 'banya' : 'barber';
  const pam = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { /* память закрыта */ } };
  // подсказка на телефоне: что нажать дальше
  let zapisan = false; const shag = () => { $('#shag').textContent = document.body.dataset.vid === 'hozyajka' ? (zapisan ? 'Запись уже здесь, нажмите «Новое»' : 'Так видит хозяйка, нажимайте строки') : (zapisan ? 'Записали! Теперь откройте «Хозяйка»' : 'Запишитесь, потом откройте «Хозяйка»'); };
  const vid = (v) => { document.body.dataset.vid = v; vse('nav button').forEach((b) => { b.setAttribute('aria-pressed', String(b.dataset.vid === v)); if (b.dataset.vid === v) b.classList.remove('est'); }); shag(); };
  // форма дорисовывается позже, поэтому к началу записи прокручиваем ещё раз, если человек сам не листал
  R.klient.addEventListener('load', () => { let tronul = false; try { const o = R.klient.contentWindow; ['touchstart', 'wheel', 'keydown', 'mousedown'].forEach((x) => o.addEventListener(x, () => { tronul = true; }, { once: true, passive: true })); [300, 900].forEach((t) => setTimeout(() => { const e = o.document.getElementById(st === 'banya' ? 'bron' : 'zapis'); if (e && !tronul) e.scrollIntoView(); }, t)); } catch { /* чужая рамка */ } });
  const pokazat = () => { zapisan = false; shag(); vse('[data-studiya]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.studiya === st))); const m = '?' + Date.now(); R.klient.src = `${st}/index.html${m}#${st === 'banya' ? 'bron' : 'zapis'}`; R.hozyajka.src = `${st}/hozyajka/index.html${m}`; };
  vse('nav button').forEach((b) => b.addEventListener('click', () => vid(b.dataset.vid)));
  vse('[data-studiya]').forEach((b) => b.addEventListener('click', () => { st = b.dataset.studiya; history.replaceState(null, '', '#' + st); pokazat(); if (document.body.dataset.vid === 'primer') vid('klient'); }));
  $('#net').addEventListener('change', (e) => { pam(NET, e.target.checked ? '1' : null); if (!e.target.checked) R.klient.contentWindow.postMessage({ pokaz: 'obnovi' }, '*'); });
  $('#zanovo').addEventListener('click', () => { try { Object.keys(localStorage).filter((k) => /^(pokaz-zapis:|kabinet:primer-|zapis-master:primer-)/.test(k)).forEach((k) => localStorage.removeItem(k)); } catch { /* память закрыта */ } $('#net').checked = false; pokazat(); });
  addEventListener('message', (e) => { if (e.data?.pokaz !== 'izmenilos') return; if (e.data.kto === 'klient') { zapisan = true; shag(); } const kuda = e.data.kto === 'klient' ? 'hozyajka' : 'klient'; R[kuda].contentWindow.postMessage({ pokaz: 'obnovi' }, '*'); if (document.body.dataset.vid !== kuda) $(`nav [data-vid=${kuda}]`).classList.add('est'); });
  pam(NET, null); vid('klient'); pokazat();
})();
