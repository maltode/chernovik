// Черновик «Малина»: расчёт праздника, форма заявки, появление блоков
(function(){
  // прайс на дни рождения: канал студии и прайс от Галины в чате 23.12.2026, за 1 человека
  var TEH = [
    {k:'Акрил и холст', c:'1 500 ₽', v:1500},
    {k:'Пастель А3 в рамке', c:'1 300 ₽', v:1300},
    {k:'Акварель А4 в рамке', c:'800 ₽', v:800},
    {k:'Нейрографика', c:'800 ₽', v:800},
    {k:'Холст, акрил и паста', c:'2 000 ₽', v:2000},
    {k:'Роспись шопера', c:'1 200 ₽', v:1200},
    {k:'Бутылочка-ночник', c:'1 200 ₽', v:1200},
    {k:'Роспись своей футболки', c:'800 ₽', v:800}
  ];
  var CELI = ['Пробное групповое занятие', 'Абонемент на воскресенья', 'Мастер-класс', 'Праздник', 'Аренда под мастер-класс'];
  var tiho = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function rub(n){ return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0') + '\u00a0₽'; }
  function slovo(n){ var a = n % 10, b = n % 100; return (a === 1 && b !== 11) ? 'гость' : (a >= 2 && a <= 4 && (b < 12 || b > 14)) ? 'гостя' : 'гостей'; }
  function mark(box, k){ box.querySelectorAll('button').forEach(function(b){ b.setAttribute('aria-pressed', b.dataset.k === k ? 'true' : 'false'); }); }

  // --- расчёт праздника ---
  var th = document.querySelector('.tehniki'), rg = document.getElementById('gosti'), rgn = document.getElementById('gosti-n');
  var stol = document.getElementById('stol'), it = document.getElementById('itog-t'), is = document.getElementById('itog-s');
  var vybT = null;
  TEH.forEach(function(t, i){
    var b = document.createElement('button'); b.type = 'button'; b.className = 'teh'; b.dataset.k = String(i);
    b.innerHTML = '<b></b><span></span>'; b.firstChild.textContent = t.k; b.lastChild.textContent = t.c + ' с гостя';
    b.onclick = function(){ vybT = i; mark(th, String(i)); schet(); };
    th.appendChild(b);
  });
  function stolik(n){
    // холсты на столе: по одному на гостя
    while (stol.children.length > n) stol.removeChild(stol.lastChild);
    while (stol.children.length < n){
      var c = document.createElement('i'); if (!tiho) c.className = 'nov'; stol.appendChild(c);
      if (!tiho) (function(x){ requestAnimationFrame(function(){ requestAnimationFrame(function(){ x.className = ''; }); }); })(c);
    }
  }
  function schet(){
    var n = +rg.value; rgn.textContent = n; stolik(n);
    if (vybT === null){ it.textContent = 'Выберите технику'; is.textContent = '—'; return; }
    var t = TEH[vybT];
    it.textContent = t.k + ': ' + n + ' ' + slovo(n) + ' по ' + t.c.replace(' ₽', '\u00a0₽');
    is.textContent = rub(t.v * n);
  }
  rg.oninput = schet; schet();
  vybT = 0; mark(th, '0'); schet();

  // --- форма ---
  var zf = document.getElementById('zf'), zo = document.getElementById('zo'), zg = document.getElementById('zg'), sogl = document.getElementById('zsogl');
  var zcel = document.getElementById('zcel'), zkto = document.getElementById('zkto');
  var vyb = {cel:null, kto:null};
  CELI.forEach(function(c){ var b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.dataset.k = c; b.textContent = c; zcel.appendChild(b); });
  zcel.querySelectorAll('button').forEach(function(b){ b.onclick = function(){ vyb.cel = b.dataset.k; mark(zcel, vyb.cel); zo.textContent = ''; }; });
  zkto.querySelectorAll('button').forEach(function(b){ b.onclick = function(){ vyb.kto = b.dataset.k; mark(zkto, vyb.kto); zo.textContent = ''; }; });
  function kForme(){ document.getElementById('zapis').scrollIntoView({behavior: tiho ? 'auto' : 'smooth'}); }
  document.querySelectorAll('[data-cel]').forEach(function(a){ a.addEventListener('click', function(){ vyb.cel = a.dataset.cel; mark(zcel, vyb.cel); }); });
  document.getElementById('k-bron').onclick = function(){
    vyb.cel = 'Праздник'; mark(zcel, vyb.cel); vyb.kto = 'компания'; mark(zkto, vyb.kto);
    if (vybT !== null && !zf.kom.value.trim()) zf.kom.value = 'Праздник: ' + TEH[vybT].k.toLowerCase() + ', гостей: ' + rg.value + '.';
    kForme();
  };
  sogl.onchange = function(){ if (sogl.checked) zo.textContent = ''; };

  zf.onsubmit = function(e){
    e.preventDefault();
    var n = zf.imya.value.trim(), tel = zf.tel.value.trim(), t = tel.replace(/\D/g, ''), kom = zf.kom.value.trim();
    if (!vyb.cel){ zo.textContent = 'Выберите, что вас интересует: занятие, мастер-класс или праздник.'; zcel.querySelector('button').focus(); return; }
    if (!vyb.kto){ zo.textContent = 'Выберите, кто придёт.'; zkto.querySelector('button').focus(); return; }
    if (!n){ zo.textContent = 'Напишите, как к вам обращаться.'; zf.imya.focus(); return; }
    if (t.length < 10 || t.length > 11){ zo.textContent = 'Проверьте телефон: нужно 10 или 11 цифр.'; zf.tel.focus(); return; }
    if (!sogl.checked){ zo.textContent = 'Отметьте согласие на обработку персональных данных: без него студия не сможет с вами связаться.'; sogl.focus(); return; }
    zo.textContent = '';
    document.getElementById('zg-t').textContent = n + ', ваша заявка: ' + vyb.cel.toLowerCase() + ', придёт ' + vyb.kto + '. Галина ответит по номеру ' + tel + ' и подтвердит время.';
    document.getElementById('zu').textContent = n + ', ' + tel + '. ' + vyb.cel + ', придёт: ' + vyb.kto + '.' + (kom ? ' ' + kom : '') + ' Согласие на обработку данных: да.';
    if (t.length === 10) t = '7' + t; if (t[0] === '8') t = '7' + t.slice(1);
    document.getElementById('zu-tg').href = 'https://t.me/+' + t;
    document.getElementById('zu-wa').href = 'https://wa.me/' + t;
    zf.hidden = true; zg.hidden = false; zg.focus();
  };
  document.getElementById('ztg').onclick = function(){ this.hidden = true; document.getElementById('ztg-ok').hidden = false; };
  document.getElementById('zsnova').onclick = function(){
    zf.reset(); vyb = {cel:null, kto:null}; mark(zcel, null); mark(zkto, null);
    zg.hidden = true; zf.hidden = false; document.getElementById('ztg').hidden = false; document.getElementById('ztg-ok').hidden = true;
  };

  // новогодние мастер-классы сами исчезнут 1 января
  if (Date.now() > Date.parse('2027-01-01T00:00+04:00')) document.querySelectorAll('.ng').forEach(function(x){ x.hidden = true; x.style.display = 'none'; });

  // --- появление блоков ---
  var bl = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window && location.search.indexOf('vse') < 0 && !tiho){
    var io = new IntersectionObserver(function(z){ z.forEach(function(x){ if (x.isIntersecting){ x.target.classList.add('in'); io.unobserve(x.target); } }); }, {threshold:.1});
    bl.forEach(function(b){ io.observe(b); });
  } else bl.forEach(function(b){ b.classList.add('in'); });
})();
