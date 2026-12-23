// «Третий пар»: шапка-градусник, макет в разрезе и запись. Без библиотек, данные никуда не уходят.
(() => {
  const $ = id => document.getElementById(id);
  const NB = '\u00a0';
  const rub = n => String(n).replace(/\B(?=(\d{3})+$)/g, NB) + NB + '₽';

  /* ---------- шапка: градусы и фон раздела ---------- */
  const shapka = document.querySelector('.shapka'), grad = $('sejchas'), podpis = $('podpis'), knNiz = $('knNiz'), knVerh = shapka.querySelector('.kn');
  const razdely = [...document.querySelectorAll('[data-fon]')].filter(e => e !== shapka);
  const pod = y => { let r = razdely[0]; for (const e of razdely) if (e.getBoundingClientRect().top <= y) r = e; return r; };
  // вложенный раздел (фото внутри раздела) главнее, пока линия внутри него
  const tochno = y => { const r = razdely.filter(e => { const q = e.getBoundingClientRect(); return q.top <= y && q.bottom > y; }); return r.at(-1) || pod(y); };
  const maket = $('dva'), zapis = $('zapis'), podval = document.querySelector('.podval');
  const h1 = document.querySelector('h1');
  let zhdem = false, seychasRazdel = null;
  const obnovit = () => {
    zhdem = false;
    const r = tochno(shapka.offsetHeight - 8), f = r.dataset.fon === 'maket' ? (r.classList.contains('maket--svetlo') ? 'den' : 'vecher') : r.dataset.fon;
    // заголовок двора доехал до шапки: даём ей фон снега, чтобы слова не слиплись
    shapka.dataset.fon = f === 'dvor' && h1.getBoundingClientRect().top < shapka.offsetHeight + 12 ? 'sneg' : f;
    seychasRazdel = tochno(innerHeight * .45); const g = seychasRazdel.dataset.g, vremya = !g; podpis.textContent = vremya ? 'свободно в ' : 'сейчас '; const gt = g || nachalo.c + ':00'; if (grad.textContent !== gt) grad.textContent = gt;
    const mv = maket.getBoundingClientRect(); shapka.classList.toggle('plotno', r === maket && mv.top < -6);
    const z = zapis.getBoundingClientRect();
    const mk = maket.getBoundingClientRect(), spryatat = (mk.top < innerHeight * .55 && mk.bottom > innerHeight * .45) || (z.top < innerHeight - 80 && z.bottom > 80) || podval.getBoundingClientRect().top < innerHeight - 80;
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
  let dvaChasa = null;                                   // управление макетом, см. ниже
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
    $('par').textContent = `Третий пар в${NB}${chm(v.c, 68)}, самовар в${NB}${chm(v.c, 74)}`;
    $('bron').textContent = `Забронировать за${NB}${rub(v.summa)}`;
  };
  let denVybran = false;
  // имя и телефон цену не меняют. Если пересчитать в миг, когда палец нажал кнопку, Safari теряет нажатие: надпись под пальцем сменилась
  forma.addEventListener('change', e => { if (e.target.name === 'imya' || e.target.name === 'tel') return; if (e.target.name === 'den') denVybran = true; pereschet(); const v = vybor(); dvaChasa?.zadat(v); });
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
    const plan = [[0, `Встречаем у${NB}ворот, переодеваетесь`, 22], [15, `Первый пар, нижняя полка, семь${NB}минут`, 55], [42, `Второй пар, средняя полка, шесть${NB}минут`, 70], [68, v.ban ? `Третий пар, верхняя полка, с${NB}банщиком` : `Третий пар, верхняя полка, пять${NB}минут`, 85], [73, 'Купель', 6], [74, v.pir ? `Самовар и${NB}пирог` : 'Самовар', 22], [120, `Выходите на${NB}мороз`, -12]];
    $('raspis').innerHTML = plan.map(([m, t, g]) => `<li${g > 50 ? ' class="zh"' : ''}><b>${chm(v.c, m)}</b><span>${t}</span><i>${String(g).replace('-', '−')}°</i></li>`).join('');
    forma.hidden = true; $('gotovo').hidden = false;
    $('gotovo').focus({ preventScroll: true }); zapis.scrollIntoView({ block: 'start' }); poprosit();
  });
  $('nazad').addEventListener('click', () => { $('gotovo').hidden = true; forma.hidden = false; pereschet(); zapis.scrollIntoView({ block: 'start' }); forma.querySelector('input:checked').focus({ preventScroll: true }); });

  /* ---------- два часа на макете ---------- */
  // Палец ведёт красную шапку, всё остальное (комната, свет, градусы, часы) считается от неё.
  (() => {
    const E = [[0, 15, 1.15, 22, 'Предбанник', 'Куртки на крючки, дальше налегке'], [15, 7, 1, 55, 'Первый пар', 'Нижняя полка, семь минут'], [22, 20, 1, 22, 'Отдых', 'Двадцать минут за столом'], [42, 6, 1, 70, 'Второй пар', 'Средняя полка, шесть минут'], [48, 20, 1, 22, 'Отдых', 'Ещё двадцать минут, не спешите'], [68, 5, 1.25, 85, 'Третий пар', 'Верхняя полка, пять минут, веники'], [73, 1, .85, 6, 'Купель', 'Пять секунд или минута, как пойдёт'], [74, 46, 1.3, 22, 'Самовар', 'За час всего этого не успеть']];
    let sum = 0; for (const e of E) { e.a = sum; sum += e[2]; e.b = sum; }
    const U = sum, holst = $('holst'), hod = $('hod'), ruch = $('hodRuch'), nachala = [...document.getElementsByName('nach')];
    $('hodLin').innerHTML = E.map(e => `<i style="flex-grow:${e[2]}"${e[3] > 50 ? ` class="zh" data-g="${e[3]}"` : e[3] < 10 ? ' class="vo"' : ''}></i>`).join('');
    const etap = u => E.find(e => u < e.b) || E[7], minuta = u => { const e = etap(u); return e[0] + e[1] * Math.min(1, (u - e.a) / e[2]); };
    const izMin = m => { const e = E.find(e => m < e[0] + e[1]) || E[7]; return e.a + e[2] * (m - e[0]) / e[1]; };
    const gladko = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
    const grad_ = u => { // градусы переходят вместе с прыжком фигурки
      if (u < .55) return -12 + 34 * gladko(.28, .5, u); if (u > U - .22) return 22 - 34 * gladko(U - .16, U - .02, u);
      let g = 22; for (let i = 1; i < 8; i++) g += (E[i][3] - g) * gladko(E[i].a + .02, E[i].a + .24, u); return g; };
    const tiho = matchMedia('(prefers-reduced-motion: reduce)');
    const s = { u: 0, cel: null, nach: 17, gosti: 4, sam: false, trogal: false, viden: false, scena: null, foto: false };
    const poster = $('mPoster'), mal = innerWidth <= 900 ? '-m' : '';

    // пишем в страницу только то, что изменилось: на среднем телефоне раскладка дороже самой сцены
    const bylo = {}, esli = (k, v, f) => { if (bylo[k] !== v) { bylo[k] = v; f(v); } }, slovo = (id, v) => esli(id, v, () => { $(id).textContent = v; });
    const nebo = $('mNebo'), dymka = [$('mDymV'), $('mDymN')], mGrad = $('mGrad');
    const pokazat = () => {
      const u = s.u, e = etap(u), m = Math.min(120, minuta(u)), g = Math.round(grad_(u)), t = chm(s.nach, Math.round(m)), dvor = u < .3 || u > U - .1, zn = String(g).replace('-', '−') + '°', imya = dvor ? (u < 1 ? 'Приехали' : 'Пора домой') : e[4];
      slovo('mGrad', zn); esli('w', Math.round((50 + 95 * gladko(6, 85, g)) / 4) * 4, v => mGrad.style.setProperty('--w', v));
      slovo('mChas', t); slovo('mEtap', imya); slovo('mTekst', dvor ? (u < 1 ? 'Топим с шести утра, вас уже ждут' : s.nach === 20 ? 'Вы сегодня последние, до встречи' : 'Через час приедут следующие') : e[5]);
      slovo('mNach', chm(s.nach, 0)); slovo('mKon', chm(s.nach, 120)); esli('kraj', u < .95 ? 1 : u > U - .95 ? 2 : 0, k => { $('mNach').classList.toggle('pod', k === 1); $('mKon').classList.toggle('pod', k === 2); });
      esli('aria', `${t}, ${dvor ? 'двор' : e[4].toLowerCase()}, ${g < 0 ? 'минус ' + -g : g} градусов`, v => { if (!s.sam) { hod.setAttribute('aria-valuenow', Math.round(m)); hod.setAttribute('aria-valuetext', v); } });
      knopka();
      ruch.style.transform = `translateX(${((s.shir ||= hod.clientWidth) * u / U).toFixed(1)}px)`;
      esli('g', zn, () => { maket.dataset.g = zn; if (seychasRazdel === maket) grad.textContent = zn; });
      if (s.foto) { const k = u < .3 || u > U - .15 ? 0 : [1, 2, 1, 3, 1, 4, 5, 1][E.indexOf(e)]; esli('foto', k, () => { poster.src = `img/maket-${k}${mal}.webp`; }); }
      if (s.scena) {
        s.scena.u = u; s.scena.nach = s.nach; const f = s.scena.fon(), M = window.Maket, kv = c => M.css(c.map(v => Math.round(v * 85) / 85));
        esli('nebo', kv(f.verh) + kv(f.niz), () => { const v = kv(f.verh), n = kv(f.niz), b = kv([0, 1, 2].map(i => f.verh[i] * .55 + f.niz[i] * .45)); nebo.style.background = `linear-gradient(${v},${n} 64%)`; maket.style.backgroundColor = n; dymka[0].style.color = innerWidth > 900 ? b : v; dymka[1].style.color = n; shapka.style.setProperty('--nebo', v); });
        esli('svetlo', f.svetlo, () => { maket.classList.toggle('maket--svetlo', f.svetlo); poprosit(); });
      }
    };
    const vesti = u => { s.u = Math.min(U, Math.max(0, u)); pokazat(); razbudit(); };
    const pojti = u => { s.cel = Math.min(U - .001, Math.max(0, u)); if (s.foto) { vesti(s.cel); s.cel = null; } razbudit(); };
    const tronul = () => { s.trogal = true; s.sam = false; s.cel = null; maket.classList.add('trogali'); knopka(); };

    /* палец: по линии и по самой картинке, вверх и вниз страница листается как обычно */
    const tyanut = (el, otn) => {
      let id = null, x0 = 0, y0 = 0, u0 = 0, dv = false;
      let nu = 0;
      el.addEventListener('pointerdown', e => { if (e.button) return; id = e.pointerId; x0 = e.clientX; y0 = e.clientY; u0 = s.u; dv = false; if (!otn) { tronul(); el.setPointerCapture(id); const r = hod.getBoundingClientRect(); nu = Math.min(U, Math.max(0, (e.clientX - r.left) / r.width * U)); if (Math.abs(nu - s.u) > .3) { pojti(nu); u0 = nu; } } });
      el.addEventListener('pointermove', e => { if (e.pointerId !== id) return; const dx = e.clientX - x0; if (!dv) { if (Math.abs(dx) < (otn ? 8 : 4) || (otn && Math.abs(dx) < Math.abs(e.clientY - y0))) return; dv = true; if (otn) { tronul(); u0 = s.u; x0 = e.clientX; try { el.setPointerCapture(id); } catch {} return; } } s.cel = null; const byl = etap(s.u); vesti(u0 + dx / hod.clientWidth * U * (otn ? .8 : 1)); if (etap(s.u) !== byl && e.pointerType === 'touch') navigator.userActivation?.hasBeenActive && navigator.vibrate?.(8); });
      for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, e => { if (e.pointerId !== id) return; id = null; if (!otn && !dv && n === 'pointerup') { const k = etap(nu); if (k !== etap(s.u) || s.cel !== null) pojti(k.a + k[2] * .6); } else if (dv && s.cel === null) { const k = etap(s.u); if (s.u > .5 && s.u < k.a + .28) pojti(k.a + .28); } });
    };
    tyanut(hod, false); tyanut(holst, true); tyanut(poster, true);
    hod.addEventListener('keydown', e => {
      const i = E.indexOf(etap(s.u)), k = { ArrowRight: () => vesti(izMin(minuta(s.u) + 1)), ArrowUp: () => vesti(izMin(minuta(s.u) + 1)), ArrowLeft: () => vesti(izMin(Math.max(0, minuta(s.u) - 1))), ArrowDown: () => vesti(izMin(Math.max(0, minuta(s.u) - 1))), PageDown: () => pojti(i < 7 ? E[i + 1].a + E[i + 1][2] * .5 : U), PageUp: () => pojti(i ? E[i - 1].a + E[i - 1][2] * .5 : 0), Home: () => pojti(0), End: () => pojti(U) }[e.key];
      if (k) { e.preventDefault(); tronul(); k(); }
    });
    nachala.forEach(r => r.addEventListener('change', () => { const c = +r.value; if (!denVybran || !svobodno(+forma.den.value, c)) forma.den.value = svobodno(0, c) ? '0' : '1'; forma.vremya.value = String(c); pereschet(); dvaChasa.zadat(vybor()); }));
    const peredat = () => { if (s.scena) Object.assign(s.scena, { gosti: s.gosti, pirog: s.pir, banshchik: s.ban }); };
    dvaChasa = { zadat(v) { s.nach = v.c; s.gosti = v.g; s.ban = v.ban; s.pir = v.pir; peredat(); nachala.forEach(r => { r.checked = +r.value === v.c; }); $('mGosti').textContent = v.g; $('mMenshe').disabled = v.g <= 2; $('mBolshe').disabled = v.g >= 8; $('mDen').textContent = v.i === 0 ? 'сегодня' : v.i === 1 ? 'завтра' : `${DNI[v.w]}, ${v.d.getUTCDate()}${NB}${MES[v.d.getUTCMonth()]}`; pokazat(); razbudit(); } };
    for (const [k, d] of [['mMenshe', -1], ['mBolshe', 1]]) $(k).addEventListener('click', () => { forma.gosti.value = String(Math.min(8, Math.max(2, vybor().g + d))); pereschet(); dvaChasa.zadat(vybor()); });

    /* кадры: рисуем, только пока макет на экране и вкладка открыта */
    let rab = false, pt = 0, prop = 0, sred = 16, nK = 0, maxD = Math.min(2, devicePixelRatio || 1);
    const mesto = () => { s.shir = hod.clientWidth; if (!s.scena) return; const r = maket.getBoundingClientRect(), v = maket.querySelector('.maket__verh').getBoundingClientRect(), n = maket.querySelector('.maket__niz').getBoundingClientRect(), shiroko = innerWidth > 900; s.scena.svob = shiroko ? [.10, (n.top - r.top) / r.height + .02] : [(v.bottom - r.top) / r.height - .02, (n.top - r.top) / r.height]; s.scena.vbok = shiroko ? -.32 : 0; s.scena.razmer(maxD); };
    const SKOR = [2.2, 3.2, 1.9, 3.0, 1.9, 4.6, 2.6, 3.6];                    // секунды этапа, когда макет идёт сам
    const kadr = t => {
      if (!s.viden || document.hidden || !s.scena) { rab = false; return; }
      const dt = Math.min(.05, (t - pt) / 1000 || .016); pt = t; let dvig = false;
      if (s.sam) { const e = etap(s.u); s.u = Math.min(U - .32, s.u + dt * e[2] / SKOR[E.indexOf(e)]); if (s.u >= U - .33) s.sam = false; pokazat(); dvig = true; }
      else if (s.cel !== null) { const d = s.cel - s.u, sh = Math.sign(d) * Math.min(Math.abs(d), dt * Math.max(.7, Math.min(3.4, Math.abs(d) * 1.6))); s.u += sh; if (Math.abs(s.cel - s.u) < .002) s.cel = null; pokazat(); dvig = true; }
      // в покое хватает 30 кадров: пар и огонь живут, батарея цела
      if (!dvig && t - s.poslShag > 1200 && (prop ^= 1)) { requestAnimationFrame(kadr); return; }
      const a = performance.now(); s.scena.kadr(t / 1000, dvig ? dt : Math.max(dt, .016), false);
      sred += ((t - (s.pk || t - 16)) - sred) * .06; s.pk = t; if (++nK > 50 && dvig && sred > 30 && maxD > 1.3) { maxD = Math.max(1.3, maxD * .85); nK = 0; s.scena.razmer(maxD); }
      requestAnimationFrame(kadr);
    };
    function razbudit() { s.poslShag = performance.now(); if (!rab && s.viden && s.scena) { rab = true; pt = performance.now(); requestAnimationFrame(kadr); } }

    let nachato = false, popytka = 0;
    const zagr = $('mZagr'), diag = /[?&]d=1/.test(location.search), sled = [];
    const zhurnal = t => { sled.push(t); if (diag) { zagr.hidden = false; zagr.style.setProperty('--d', 1); zagr.firstElementChild.textContent = sled.join(' · '); } };
    const podpis = (t, dolya = 0) => { if (diag && sled.length) return; zagr.hidden = !t; zagr.firstElementChild.textContent = t || ''; zagr.style.setProperty('--d', dolya); };
    // картинки по этапам: пока 3D качается и там, где его нет совсем
    const kartinki = da => { s.foto = da; bylo.foto = null; maket.classList.toggle('maket--foto', da); if (da) poster.loading = 'eager'; pokazat(); };
    let tik = 0;
    const nepodvizhno = pochemu => { // 3D не вышло: этапы листаются картинками, по кнопке или пальцем
      zhurnal('картинки: ' + pochemu); podpis(''); kartinki(true); for (let k = 0; k < 6; k++) new Image().src = `img/maket-${k}${mal}.webp`; listat();
    };
    const skript = () => window.Maket ? null : new Promise((ok, net) => { const x = document.createElement('script'); x.src = 'maket.js?v=4'; x.onload = ok; x.onerror = () => { x.remove(); net(new Error('скрипт не скачался')); }; document.head.append(x); });
    const zagruzit = async () => {
      if (nachato) return; nachato = true;
      if (!window.WebGL2RenderingContext) return nepodvizhno('нет WebGL2');
      const t0 = performance.now(); kartinki(true); podpis('Топим баню, сейчас оживёт', .03);
      try {
        await skript();
        const sc = await window.Maket.Scena.sozdat(holst, 'maket/', d => { if (!s.scena) podpis(`Топим баню, сейчас оживёт: ${Math.round(d * 100)} %`, d); });
        s.scena = sc; kartinki(false); peredat(); mesto(); pokazat(); sc.kadr(performance.now() / 1000, .016, true); maket.classList.add('gotov'); podpis(''); zhurnal(`3D за ${((performance.now() - t0) / 1000).toFixed(1)} с, ошибка GL ${sc.gl.getError()}`);
        if (!s.slushaem) {
          s.slushaem = true;
          holst.addEventListener('webglcontextlost', () => { s.scena = null; maket.classList.remove('gotov', 'maket--svetlo'); nebo.style.background = ''; dymka.forEach(d => { d.style.color = ''; }); nepodvizhno('телефон отключил 3D'); });
          new ResizeObserver(() => { mesto(); razbudit(); }).observe(maket);
        }
        mesto(); razbudit();
      } catch (e) {
        console.warn('макет показан картинкой:', e.message); zhurnal(e.message);
        if (++popytka < 2 && !/webgl|шейдер/i.test(e.message)) { nachato = false; setTimeout(zagruzit, 1500); } else nepodvizhno(e.message);
      }
    };
    /* кнопка: сама баня не идёт. Начать, пауза, дальше с того же места, а в конце заново */
    const igrat = $('mIgrat'), konec = () => s.u >= U - .4;
    function knopka() { const v = s.sam ? ['pauza', 'Пауза'] : konec() ? ['zanovo', 'Заново'] : s.u > .3 ? ['dalshe', 'Дальше'] : ['nachat', 'Начать']; esli('kn', v[0], () => { igrat.dataset.vid = v[0]; igrat.lastElementChild.textContent = v[1]; }); }
    const listat = () => { // пока 3D нет, идём по картинкам
      clearInterval(tik); if (s.scena || !s.sam) return;
      tik = setInterval(() => { if (s.scena || !s.sam) { clearInterval(tik); razbudit(); return; } if (document.hidden) return; const n = E.indexOf(etap(s.u)); if (n >= 7) { s.sam = false; vesti(U - .32); return clearInterval(tik); } vesti(E[n + 1].a + E[n + 1][2] * .5); }, 1500);
    };
    const pusk = () => { if (konec()) vesti(0); s.cel = null; s.trogal = true; s.sam = true; knopka(); zagruzit(); listat(); razbudit(); };
    igrat.addEventListener('click', () => { if (s.sam) { s.sam = false; clearInterval(tik); knopka(); } else pusk(); });
    new IntersectionObserver(z => { const q = z.at(-1); s.viden = q.isIntersecting; s.dolya = q.intersectionRatio * maket.offsetHeight / Math.min(innerHeight, maket.offsetHeight); razbudit(); }, { threshold: [0, .25, .5, .62, .75, .9] }).observe(maket);
    document.addEventListener('visibilitychange', razbudit);
    // тяжёлое качаем, как только нарисован первый экран: пока человек его читает, баня успевает загрузиться
    const pora = () => { removeEventListener('scroll', pora); zagruzit(); }; addEventListener('scroll', pora, { passive: true, once: true });
    const gl1 = document.querySelector('.kadr img'); (gl1?.decode ? gl1.decode().catch(() => {}) : Promise.resolve()).then(() => setTimeout(pora, 150));
    addEventListener('mousemove', e => { if (s.scena && s.viden && innerWidth > 900) s.scena.sdvig = [(e.clientX / innerWidth - .5) * 9, (e.clientY / innerHeight - .5) * -3]; }, { passive: true });
    { dvaChasa.zadat(vybor()); }
    $('naMaket').addEventListener('click', () => { s.sam = false; s.cel = null; vesti(0); setTimeout(pusk, 900); });
    s.vesti = vesti; window.__maket = s;
  })();
})();
