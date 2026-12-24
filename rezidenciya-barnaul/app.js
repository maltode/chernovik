(function(){
  var tiho = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // --- «Сколько вас?»: цены за зал на 1,5 часа из прайса студии (декабрь 2026) ---
  var CENY = [
    {n:1, c:'1250', kto:'1 человек, зал ваш на 1,5 часа'},
    {n:2, c:'1850', kto:'2 человека, зал ваш на 1,5 часа'},
    {n:3, c:'2350', kto:'3 человека, зал ваш на 1,5 часа'},
    {n:4, c:'2650', kto:'4 человека, зал ваш на 1,5 часа'}
  ];
  var kol = document.getElementById('kol');
  var kn = kol.querySelectorAll('.kol-kn button'), tochki = kol.querySelectorAll('.kol-tochki i');
  var kto = document.getElementById('kol-kto'), cena = document.getElementById('kol-cena'), sn = document.getElementById('kol-sn');
  var snIsh = sn.innerHTML;
  function rub(x){ var d = x % 10, s = x % 100; return (d === 1 && s !== 11) ? 'рубль' : (d >= 2 && d <= 4 && (s < 12 || s > 14)) ? 'рубля' : 'рублей'; } // склонение слова «рубль»
  function pokazat(i){
    var p = CENY[i];
    kn.forEach(function(b, k){ b.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
    tochki.forEach(function(t, k){ t.classList.toggle('on', k <= i); });
    kto.textContent = p.kto;
    cena.textContent = p.c + ' ₽';
    // на каждого: просто делим цену зала на число людей
    var na = +p.c / p.n, r = Math.round(na);
    sn.innerHTML = p.n === 1 ? snIsh : 'Выходит ' + (na === r ? 'по ' : 'примерно по ') + r + ' ' + rub(r) + ' с каждого.';
  }
  // играет само, пока человек не нажал
  var shag = 0, tajmer = null;
  function sam(){ shag = (shag + 1) % CENY.length; pokazat(shag); }
  if (!tiho) tajmer = setInterval(sam, 2600);
  kn.forEach(function(b, k){
    b.onclick = function(){
      if (tajmer){ clearInterval(tajmer); tajmer = null; }
      shag = k; pokazat(k);
      vybrat('zn', String(k + 1));
    };
  });

  // --- запись: сайт собирает сообщение, человек сам отправляет его Алексею ---
  var vyb = {kto:'Клиент', cel:'', n:'1', vr:'', br:''};
  function vybrat(gr, k){
    var g = document.getElementById(gr);
    g.querySelectorAll('.chip').forEach(function(c){ c.setAttribute('aria-pressed', c.dataset.k === k ? 'true' : 'false'); });
    if (gr === 'zcel') vyb.cel = k; else if (gr === 'zn') vyb.n = k; else if (gr === 'zbr') vyb.br = k; else if (gr === 'zkto') kto2(k); else vyb.vr = k;
  }
  // два формата записи: клиент сам или тренер с подопечным
  function kto2(k){
    vyb.kto = k;
    var tr = k === 'Тренер';
    document.getElementById('dlya-tr').hidden = !tr;
    document.getElementById('p-cel').hidden = tr;
    document.getElementById('p-n').hidden = tr;
  }
  // код тренера: в черновике один пример. В готовом сайте коды и цены живут в боте, в коде страницы их нет
  var KODY = {'1234': 'тренер из примера'};
  // Enter в поле кода проверяет код, а не отправляет форму
  document.getElementById('kod').addEventListener('keydown', function(e){ if (e.key === 'Enter'){ e.preventDefault(); document.getElementById('kod-kn').click(); } });
  var kodOk = '';
  document.getElementById('kod-kn').onclick = function(){
    var v = document.getElementById('kod').value.replace(/\s+/g, ''), otv = document.getElementById('kod-otv');
    if (KODY[v]){ kodOk = v; otv.innerHTML = 'Код принят. Ваша цена за 1,5 часа: <span class="zagl">цену назовёт студия</span>'; }
    else { kodOk = ''; otv.textContent = v ? 'Такого кода нет. Уточните его у Алексея.' : 'Введите код, который дал Алексей.'; }
  };
  ['zkto','zbr','zcel','zn','zvr'].forEach(function(gr){
    document.getElementById(gr).querySelectorAll('.chip').forEach(function(c){
      c.onclick = function(){ vybrat(gr, c.dataset.k); document.getElementById('zo').textContent = ''; };
    });
  });
  // кнопки «Выбрать» у форматов сразу отмечают формат в записи
  document.querySelectorAll('[data-cel]').forEach(function(a){
    a.addEventListener('click', function(){ vybrat('zkto', 'Клиент'); vybrat('zcel', a.dataset.cel); });
  });

  var zf = document.getElementById('zf'), zg = document.getElementById('zg'), zo = document.getElementById('zo');
  var FRAZA = {
    'Самостоятельно':'Хочу забронировать зал для самостоятельной тренировки.',
    'Комфорт':'Хочу формат «Комфорт»: программа тренировок и питания.',
    'С тренером':'Хочу тренировку под контролем тренера.',
    'Консультация':'Хочу записаться на фитнес-консультацию.'
  };
  var SKOLKO = {'1':'', '2':' Нас будет двое.', '3':' Нас будет трое.', '4':' Нас будет четверо.'};
  function chist(s){ return s.replace(/\s+/g, ' ').trim().replace(/[\s.,;:]+$/, ''); } // комментарий без лишних пробелов и точек в конце
  zf.onsubmit = function(e){
    e.preventDefault();
    var trn = vyb.kto === 'Тренер';
    if (trn && !vyb.br){ zo.textContent = 'Выберите, что бронируете: одну тренировку или месяц.'; document.querySelector('#zbr .chip').focus(); return; }
    if (!trn && !vyb.cel){ zo.textContent = 'Выберите, что хотите: самостоятельно, «Комфорт», с тренером или консультацию.'; document.querySelector('#zcel .chip').focus(); return; }
    if (!vyb.vr){ zo.textContent = 'Выберите, когда вам удобнее.'; document.querySelector('#zvr .chip').focus(); return; }
    zo.textContent = '';
    var kom = chist(zf.kom.value); kom = kom.charAt(0).toUpperCase() + kom.slice(1); // с большой буквы
    var t = trn
      ? 'Здравствуйте, Алексей! Я тренер, хочу забронировать зал с подопечным' + (vyb.br === '12' ? ' на месяц: 12 тренировок в одни и те же часы.' : ' на одну тренировку.') + ' Удобнее ' + vyb.vr + '.' + (kodOk ? ' Мой код тренера: ' + kodOk + '.' : '')
      : 'Здравствуйте, Алексей! ' + FRAZA[vyb.cel] + SKOLKO[vyb.n] + ' Удобнее ' + vyb.vr + '.';
    if (kom) t += ' ' + kom + (/[!?)]$/.test(kom) ? '' : '.');
    document.getElementById('zu').textContent = t;
    document.getElementById('zu-tg').href = 'https://t.me/Aleks_man?text=' + encodeURIComponent(t);
    zf.hidden = true; zg.hidden = false; zg.focus();
  };
  document.getElementById('zkop').onclick = function(){
    var b = this, t = document.getElementById('zu').textContent;
    function ok(){ b.textContent = 'Скопировано'; setTimeout(function(){ b.textContent = 'Скопировать текст'; }, 2500); }
    function ruk(){ var a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;top:0;left:0;opacity:0'; document.body.appendChild(a); a.select(); try { if (document.execCommand('copy')) ok(); } catch(e){} a.remove(); b.focus(); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, ruk); else ruk();
  };
  document.getElementById('zsnova').onclick = function(){ zg.hidden = true; zf.hidden = false; };

  // --- появление блоков ---
  var bl = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window && location.search.indexOf('vse') < 0 && !tiho){
    var io = new IntersectionObserver(function(z){ z.forEach(function(x){ if (x.isIntersecting){ x.target.classList.add('in'); io.unobserve(x.target); } }); }, {threshold:.1});
    bl.forEach(function(b){ io.observe(b); });
  } else bl.forEach(function(b){ b.classList.add('in'); });
})();
