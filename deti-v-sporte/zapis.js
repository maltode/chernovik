// Запись: из двух нажатий собирается готовое сообщение. Отправляет его сам человек.
(() => {
  const $ = (i) => document.getElementById(i), t = $('tekst'), v = { let: '', opyt: '' };
  const sobrat = () => {
    const pro = v.let ? v.let + (v.opyt ? ', ' + v.opyt : '') + '. ' : v.opyt ? 'Дочка ' + v.opyt + '. ' : '';
    t.textContent = 'Здравствуйте, Наталья! ' + pro + 'Хотим на пробное занятие по художественной гимнастике. Когда можно прийти и что взять с собой?';
    $('tg').href = 'https://t.me/nataly_u16?text=' + encodeURIComponent(t.textContent);
  };
  for (const g of ['let', 'opyt']) $(g).addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const byl = b.getAttribute('aria-pressed') === 'true';
    for (const x of $(g).children) x.setAttribute('aria-pressed', 'false');
    b.setAttribute('aria-pressed', String(!byl)); v[g] = byl ? '' : b.dataset.v; sobrat();
  });
  for (const x of document.querySelectorAll('.vyb button')) x.setAttribute('aria-pressed', 'false');
  // запасной способ для старых телефонов, где буфер обмена закрыт
  const staro = () => { const a = document.createElement('textarea'); a.value = t.textContent; a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select(); let ok = false; try { ok = document.execCommand('copy'); } catch { /* не вышло */ } a.remove(); return ok; };
  $('vk').addEventListener('click', () => {
    const gotovo = (ok) => { $('kak').textContent = ok ? 'Текст скопирован. В окне ВК вставьте его и нажмите «Отправить».' : 'Телефон не дал скопировать сам. Выделите текст пальцем, скопируйте и вставьте в ВК.'; };
    if (navigator.clipboard && isSecureContext) navigator.clipboard.writeText(t.textContent).then(() => gotovo(true), () => gotovo(staro())); else gotovo(staro());
  });
  sobrat();
})();
