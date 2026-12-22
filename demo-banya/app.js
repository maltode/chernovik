// «Третий пар»: шапка-градусник и запись. Без библиотек, данные никуда не уходят.
(() => {
  const $ = id => document.getElementById(id);
  const NB = '\u00a0';
  const rub = n => String(n).replace(/\B(?=(\d{3})+$)/g, NB) + NB + '₽';

  /* ---------- шапка: градусы и фон раздела ---------- */
  const shapka = document.querySelector('.shapka'), grad = $('sejchas'), knNiz = $('knNiz'), knVerh = shapka.querySelector('.kn');
  const razdely = [...document.querySelectorAll('[data-fon][data-g]')].filter(e => e !== shapka);
  const pod = y => { let r = razdely[0]; for (const e of razdely) if (e.getBoundingClientRect().top <= y) r = e; return r; };
  // вложенный раздел (фото внутри раздела) главнее, пока линия внутри него
  const tochno = y => { const r = razdely.filter(e => { const q = e.getBoundingClientRect(); return q.top <= y && q.bottom > y; }); return r.at(-1) || pod(y); };
  const zapis = $('zapis'), podval = document.querySelector('.podval');
  const h1 = document.querySelector('h1');
  let zhdem = false;
  const obnovit = () => {
    zhdem = false;
    const f = tochno(shapka.offsetHeight - 8).dataset.fon;
    // заголовок двора доехал до шапки: даём ей фон снега, чтобы слова не слиплись
    shapka.dataset.fon = f === 'dvor' && h1.getBoundingClientRect().top < shapka.offsetHeight + 12 ? 'sneg' : f;
    const g = tochno(innerHeight * .45).dataset.g;
    if (grad.textContent !== g) grad.textContent = g;
    const z = zapis.getBoundingClientRect();
    const spryatat = (z.top < innerHeight - 80 && z.bottom > 80) || podval.getBoundingClientRect().top < innerHeight - 80;
    knNiz.classList.toggle('net', spryatat);
    knNiz.tabIndex = spryatat ? -1 : 0;
    knNiz.dataset.fon = tochno(innerHeight - 46).dataset.fon;
    knVerh.classList.toggle('net', z.top < innerHeight * .4 && z.bottom > innerHeight * .4);
  };
  const poprosit = () => { if (!zhdem) { zhdem = true; requestAnimationFrame(obnovit); } };
  addEventListener('scroll', poprosit, { passive: true });
  addEventListener('resize', poprosit);
  obnovit();

  /* ---------- время по Ярославлю (московское) ---------- */
  const seychas = () => {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Moscow', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
      .formatToParts(new Date(Date.now())).map(x => [x.type, +x.value]));
    return p;
  };
  const CHASY = [11, 14, 17, 20];
  const DNI = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'];
  const KOR = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];
  const MES = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  const LYUDI = { 2: 'двое', 3: 'трое', 4: 'четверо', 5: 'пятеро', 6: 'шестеро', 7: 'семеро', 8: 'восьмеро' };
  const cena = (den, chas) => (den === 0 || den === 6 || chas >= 17) ? 9000 : 7000;

  const t0 = seychas();
  const den = i => new Date(Date.UTC(t0.year, t0.month - 1, t0.day + i));
  const svobodno = (i, chas) => i > 0 || chas > seychas().hour;
  const pervyj = CHASY.find(c => svobodno(0, c));
  const nachalo = pervyj ? { d: 0, c: pervyj } : { d: 1, c: 11 };
  $('blizhajshee').textContent = `${nachalo.d ? 'Завтра' : 'Сегодня'} свободно в${NB}${nachalo.c}:00`;

  /* ---------- запись ---------- */
  const forma = $('forma'), dni = $('dni');
  dni.innerHTML = Array.from({ length: 7 }, (_, i) => {
    const d = den(i), w = d.getUTCDay(), est = CHASY.some(c => svobodno(i, c));
    return `<label class="kl"><input type="radio" name="den" value="${i}"${i === nachalo.d ? ' checked' : ''}${est ? '' : ' disabled'} aria-label="${DNI[w]}, ${d.getUTCDate()} ${MES[d.getUTCMonth()]}"><small>${KOR[w]}</small><b>${d.getUTCDate()}</b></label>`;
  }).join('');
  forma.vremya.value = String(nachalo.c);

  const vybor = () => {
    const i = +forma.den.value, d = den(i), w = d.getUTCDay(), c = +forma.vremya.value, g = +forma.gosti.value;
    const dob = (forma.banshchik.checked ? 3500 : 0) + (forma.pirog.checked ? 1200 : 0);
    return { i, d, w, c, g, ban: forma.banshchik.checked, pir: forma.pirog.checked, summa: cena(w, c) + dob };
  };
  const chm = (c, m) => `${c + Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;

  const pereschet = () => {
    // время, которое сегодня прошло, выбрать нельзя
    const i = +forma.den.value, w = den(i).getUTCDay();
    let vybrano = null;
    for (const r of forma.vremya) {
      const c = +r.value, ok = svobodno(i, c);
      r.disabled = !ok;
      r.parentElement.querySelector('small').textContent = ok ? rub(cena(w, c)) : 'прошло';
      if (r.checked && ok) vybrano = r;
    }
    if (!vybrano) [...forma.vremya].find(r => !r.disabled).checked = true;
    const v = vybor();
    $('vDen').textContent = `${v.i === 0 ? 'сегодня, ' : v.i === 1 ? 'завтра, ' : ''}${DNI[v.w]}, ${v.d.getUTCDate()}${NB}${MES[v.d.getUTCMonth()]}`;
    $('vVremya').textContent = `с${NB}${v.c}:00 до${NB}${v.c + 2}:00`;
    $('vGosti').textContent = LYUDI[v.g];
    $('summa').textContent = rub(v.summa);
    $('chto').textContent = `${DNI[v.w][0].toUpperCase() + DNI[v.w].slice(1)}, ${v.c}:00, ${LYUDI[v.g]}${NB}гостей`;
    $('par').textContent = `Третий пар в${NB}${chm(v.c, 69)}, чай с${NB}${chm(v.c, 80)}`;
    $('bron').textContent = `Забронировать за${NB}${rub(v.summa)}`;
  };
  forma.addEventListener('change', pereschet);
  pereschet();

  const oshibka = (pole, kuda, tekst) => { kuda.textContent = tekst; kuda.hidden = !tekst; pole.toggleAttribute('aria-invalid', !!tekst); if (tekst) pole.setAttribute('aria-invalid', 'true'); return !tekst; };
  const proverit = {
    imya: () => oshibka(forma.imya, $('oImya'), forma.imya.value.trim().length > 1 ? '' : 'Напишите, как к вам обращаться'),
    tel: () => {
      const n = forma.tel.value.replace(/\D/g, '').length;
      return oshibka(forma.tel, $('oTel'), n === 11 || (n === 10 && !/^\s*(\+7|8|7)/.test(forma.tel.value)) ? '' : n ? `Нужно 11 цифр вместе с +7, сейчас ${n}` : 'Нужен номер, чтобы прислать адрес');
    }
  };
  for (const k of ['imya', 'tel']) forma[k].addEventListener('input', () => { if (forma[k].hasAttribute('aria-invalid')) proverit[k](); });

  forma.addEventListener('submit', e => {
    e.preventDefault();
    const a = proverit.imya(), b = proverit.tel();
    if (!a) return forma.imya.focus();
    if (!b) return forma.tel.focus();
    if (!svobodno(+forma.den.value, +forma.vremya.value)) return pereschet();
    const v = vybor();
    $('gZag').textContent = `Баня ваша: ${DNI[v.w]}, ${v.c}:00, ${LYUDI[v.g]} гостей`;
    const plan = [[0, `Встречаем у${NB}ворот, переодеваетесь`, 22], [15, `Первый пар, шесть${NB}минут`, 65], [41, `Второй пар, восемь${NB}минут`, 65], [69, v.ban ? `Третий пар, с${NB}банщиком` : `Третий пар, десять${NB}минут`, 65], [79, 'Купель', 6], [80, v.pir ? `Самовар и${NB}пирог` : 'Самовар', 22], [120, `Выходите на${NB}мороз`, -12]];
    $('raspis').innerHTML = plan.map(([m, t, g]) => `<li${g === 65 ? ' class="zh"' : ''}><b>${chm(v.c, m)}</b><span>${t}</span><i>${String(g).replace('-', '−')}°</i></li>`).join('');
    forma.hidden = true; $('gotovo').hidden = false;
    $('gotovo').focus({ preventScroll: true }); zapis.scrollIntoView({ block: 'start' }); poprosit();
  });
  $('nazad').addEventListener('click', () => { $('gotovo').hidden = true; forma.hidden = false; pereschet(); zapis.scrollIntoView({ block: 'start' }); forma.querySelector('input:checked').focus({ preventScroll: true }); });
})();
