(function(){
  var tiho = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // --- «Сколько вас?»: цены за зал на 1,5 часа из прайса студии (декабрь 2026) ---
  var CENY = [
    {n:1, c:'1250', kto:'1 человек, зал ваш на 1,5 часа'},
    {n:2, c:'1650', kto:'2 человека, зал ваш на 1,5 часа'},
    {n:3, c:'2100', kto:'3 человека, зал ваш на 1,5 часа'},
    {n:4, c:'2350', kto:'4 человека, зал ваш на 1,5 часа'}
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
    cena.textContent = p.c.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₽';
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

  // --- цены Алексея (таблица 24.12) ---
  var SAM = {'1.5':[1250,1650,2100,2350], '2':[1500,1850,2350,2650]}; // зал самостоятельно, 1–4 человека
  var TRN = {'1.5':2500, '2':null};                                    // с тренером студии; 2 часа: цену уточняем у Алексея
  var MESN = {m1:'месяц, 12 тренировок', m2:'2 месяца, по 12 тренировок в месяц', m3:'3 месяца, по 12 тренировок в месяц'};
  var PROG = {'Новичок':7000, 'Средний':9000, 'Продвинутый':12000};   // программа тренировок, цены Алексея 24.12
  var PROGD = {'Новичок':6000, 'Средний':8000, 'Продвинутый':10000};  // программа для девушек, три уровня
  var PIT = {plan:5000, ved:10000};                   // план питания; план с ведением и ежедневными ответами
  var PITT = {plan:'план питания', ved:'план питания с ведением'};
  function r(x){ return String(x).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₽'; }
  function dlT(dl){ return dl === '2' ? '2 часа' : '1,5 часа'; }

  // переключатель 1,5 / 2 часа в разделе цен
  function cenyNa(dl){
    document.querySelectorAll('.dl-pereq .chip').forEach(function(b){ b.setAttribute('aria-pressed', b.dataset.dl === dl ? 'true' : 'false'); });
    document.querySelectorAll('[data-c]').forEach(function(e){ var k = e.dataset.c; var c = k === 'tr' ? TRN[dl] : SAM[dl][+k.slice(1) - 1]; e.textContent = c === null ? 'цену уточняем' : r(c); });
    document.querySelectorAll('.dl-t').forEach(function(e){ e.textContent = dlT(dl); });
  }
  document.querySelectorAll('.dl-pereq .chip').forEach(function(b){ b.onclick = function(){ cenyNa(b.dataset.dl); vybrat('zdl', b.dataset.dl); }; });

  // --- запись: сайт показывает свободное время и цену, человек сам отправляет бронь Алексею ---
  var vyb = {kto:'Клиент', br:'1', cel:'Самостоятельно', dl:'1.5', n:'1', den:0, dni:[], sl:'', pr:'', pit:'', dev:false};
  function prNazv(){ return vyb.pr ? '«' + vyb.pr + '»' + (vyb.dev ? ' для девушек' : '') : ''; }
  // занятое время для примера, по дням недели (0 = понедельник), часы начала и конца
  var ZANYATO = [[[8,9.5],[18,20]], [[7,8.5],[12,13.5],[19,21]], [[9,10.5],[18.5,20]], [[7.5,9],[17,19]], [[10,11.5],[19,21]], [[10,12],[14,15.5]], [[11,12.5]]];
  var DN = ['пн','вт','ср','чт','пт','сб','вс'], DNP = ['понедельник','вторник','среду','четверг','пятницу','субботу','воскресенье'];
  var MES = ['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
  var dniData = [];
  for (var i = 0; i < 7; i++){ var dt = new Date(); dt.setHours(0,0,0,0); dt.setDate(dt.getDate() + i); dniData.push(dt); }
  function dnNed(dt){ return (dt.getDay() + 6) % 7; }
  function chch(x){ var h = Math.floor(x), m = Math.round((x - h) * 60); return (h % 24 < 10 ? '0' : '') + (h % 24) + ':' + (m < 10 ? '0' : '') + m; }
  function svobodno(nd, s, dl){ return ZANYATO[nd].every(function(z){ return s + dl <= z[0] || s >= z[1]; }); }

  function knopki(id, spisok, tek){
    document.getElementById(id).innerHTML = spisok.map(function(x){
      return '<button class="chip" type="button" data-k="' + x.k + '" aria-pressed="' + (tek(x.k) ? 'true' : 'false') + '"' + (x.zan ? ' disabled' : '') + '>' + x.t + '</button>';
    }).join('');
  }
  function risDni(){
    knopki('zden', dniData.map(function(dt, i){ return {k:String(i), t:(i === 0 ? 'Сегодня' : i === 1 ? 'Завтра' : DN[dnNed(dt)][0].toUpperCase() + DN[dnNed(dt)][1]) + ', ' + dt.getDate()}; }), function(k){ return +k === vyb.den; });
    knopki('zdni', DN.map(function(d, i){ return {k:String(i), t:d[0].toUpperCase() + d[1]}; }), function(k){ return vyb.dni.indexOf(+k) >= 0; });
  }
  function mesyac(){ return vyb.kto === 'Тренер' && vyb.br !== '1'; }
  function risSloty(){
    var dl = +vyb.dl, sp = [], sejchas = new Date(), seg = vyb.den === 0 && !mesyac();
    for (var s = 7; s + dl <= 24; s += 0.5){
      var nd = mesyac() ? vyb.dni : [dnNed(dniData[vyb.den])];
      var zan = !nd.length || nd.some(function(d){ return !svobodno(d, s, dl); }) || (seg && s < sejchas.getHours() + sejchas.getMinutes() / 60 + 1);
      sp.push({k:String(s), t:chch(s), zan:zan});
    }
    if (vyb.sl && sp.some(function(x){ return x.k === vyb.sl && x.zan; })) vyb.sl = '';
    knopki('zsl', sp, function(k){ return k === vyb.sl; });
    document.getElementById('sl-pod').textContent = mesyac() && vyb.dni.length < 3 ? 'Сначала выберите три дня недели.' : 'Зачёркнутое время занято. Ночью тоже можно: напишите в комментарии.';
  }
  function kogda(){
    if (!vyb.sl) return '';
    var s = +vyb.sl, v = chch(s) + '–' + chch(s + +vyb.dl);
    if (mesyac()) return 'по ' + vyb.dni.slice().sort().map(function(d){ return DN[d]; }).join(', ') + ' в ' + v;
    var dt = dniData[vyb.den];
    return 'в ' + DNP[dnNed(dt)] + ', ' + dt.getDate() + ' ' + MES[dt.getMonth()] + ', ' + v;
  }
  function summa(){
    var dop = (vyb.pr ? (vyb.dev ? PROGD : PROG)[vyb.pr] : 0) + (vyb.pit ? PIT[vyb.pit] : 0); // комплекта со скидкой нет
    if (vyb.kto === 'Тренер') return {zal:null, dop:dop};
    return {zal: vyb.cel === 'С тренером' ? TRN[vyb.dl] : SAM[vyb.dl][+vyb.n - 1], dop:dop};
  }
  function risItog(){
    var c = summa(), str = [];
    var chto = vyb.kto === 'Тренер' ? 'Зал для тренера с подопечным, ' + (mesyac() ? MESN[vyb.br] : 'одна тренировка')
      : (vyb.cel === 'С тренером' ? 'Тренировка с тренером' : 'Зал самостоятельно, ' + ['1 человек','2 человека','3 человека','4 человека'][+vyb.n - 1]);
    str.push(chto + ', ' + dlT(vyb.dl));
    str.push(kogda() || 'время пока не выбрано');
    if (vyb.dev && !vyb.pr) str.push('программа для девушек: выберите уровень');
    if (vyb.pr || vyb.pit) str.push((vyb.pr ? 'программа ' + prNazv() : '') + (vyb.pr && vyb.pit ? ' и ' : '') + (vyb.pit ? PITT[vyb.pit] : ''));
    var itog = vyb.kto === 'Тренер' ? 'Цена тренера по коду' : c.zal === null ? 'Цену 2 часов с тренером назовёт Алексей' + (c.dop ? ', остальное ' + r(c.dop) : '') : 'Итого ' + r(c.zal + c.dop);
    document.getElementById('zitog').innerHTML = str.join('<br>') + '<b>' + itog + '</b>';
  }
  function vse(){ risDni(); risSloty(); risItog(); }

  function vybrat(gr, k){
    if (gr === 'zdl'){ vyb.dl = k; }
    else if (gr === 'zn'){ vyb.n = k; }
    else if (gr === 'zcel'){ vyb.cel = k; }
    else if (gr === 'zbr'){ vyb.br = k; }
    else if (gr === 'zkto'){ vyb.kto = k; }
    else if (gr === 'zden'){ vyb.den = +k; }
    else if (gr === 'zsl'){ vyb.sl = k; }
    else if (gr === 'zpr'){ vyb.pr = vyb.pr === k ? '' : k; } // повторное нажатие снимает выбор
    else if (gr === 'zdni'){ var d = +k, p = vyb.dni.indexOf(d); if (p >= 0) vyb.dni.splice(p, 1); else if (vyb.dni.length < 3) vyb.dni.push(d); }
    if (vyb.kto === 'Тренер'){ vyb.pr = ''; vyb.pit = ''; vyb.dev = false; } // тренеру программы не предлагаем
    ['zkto','zbr','zcel','zdl','zn'].forEach(function(g){
      var v = {zkto:vyb.kto, zbr:vyb.br, zcel:vyb.cel, zdl:vyb.dl, zn:vyb.n}[g];
      document.querySelectorAll('#' + g + ' .chip').forEach(function(c){ c.setAttribute('aria-pressed', c.dataset.k === v ? 'true' : 'false'); });
    });
    document.querySelectorAll('#zpr .chip').forEach(function(c){ c.setAttribute('aria-pressed', c.dataset.k === vyb.pr ? 'true' : 'false'); });
    document.querySelectorAll('#zdev .chip').forEach(function(c){ c.setAttribute('aria-pressed', vyb.dev ? 'true' : 'false'); });
    document.querySelectorAll('#zpit .chip').forEach(function(c){ c.setAttribute('aria-pressed', c.dataset.k === vyb.pit ? 'true' : 'false'); });
    var tr = vyb.kto === 'Тренер';
    document.getElementById('dlya-tr').hidden = !tr;
    document.getElementById('p-cel').hidden = tr;
    document.getElementById('p-n').hidden = tr || vyb.cel === 'С тренером';
    document.getElementById('p-dop').hidden = tr;
    document.getElementById('p-den').hidden = mesyac();
    document.getElementById('p-dni').hidden = !mesyac();
    vse();
  }
  // нажатия по кнопкам записи (кнопки дней и времени перерисовываются, поэтому слушаем форму целиком)
  document.getElementById('zf').addEventListener('click', function(e){
    var c = e.target.closest('.chip'); if (!c || c.disabled || c.id === 'kod-kn') return;
    if (c.parentNode.id === 'zdev'){ vyb.dev = !vyb.dev; vybrat('', ''); }
    else if (c.parentNode.id === 'zpit'){ vyb.pit = vyb.pit === c.dataset.k ? '' : c.dataset.k; vybrat('', ''); } // повторное нажатие снимает
    else { var g = c.parentNode.id; if (g) vybrat(g, c.dataset.k); }
    document.getElementById('zo').textContent = '';
  });
  // код тренера: в черновике один пример. В готовом сайте коды и цены живут в боте, в коде страницы их нет
  var KODY = {'1234': 'тренер из примера'};
  document.getElementById('kod').addEventListener('keydown', function(e){ if (e.key === 'Enter'){ e.preventDefault(); document.getElementById('kod-kn').click(); } });
  var kodOk = '';
  document.getElementById('kod-kn').onclick = function(){
    var v = document.getElementById('kod').value.replace(/\s+/g, ''), otv = document.getElementById('kod-otv');
    if (KODY[v]){ kodOk = v; otv.innerHTML = 'Код принят. Ваша цена: <span class="zagl">цену назовёт студия</span>'; }
    else { kodOk = ''; otv.textContent = v ? 'Такого кода нет. Уточните его у Алексея.' : 'Введите код, который дал Алексей.'; }
  };
  // кнопки «Выбрать» и «Добавить к записи» сразу отмечают выбор в записи
  document.querySelectorAll('[data-cel]').forEach(function(a){ a.addEventListener('click', function(){ vyb.kto = 'Клиент'; vybrat('zcel', a.dataset.cel); }); });
  document.querySelectorAll('a[data-pr]').forEach(function(a){ a.addEventListener('click', function(){ vyb.kto = 'Клиент'; vyb.pr = ''; vyb.dev = false; vybrat('zpr', a.dataset.pr); }); });
  document.querySelectorAll('a[data-dev]').forEach(function(a){ a.addEventListener('click', function(){ vyb.kto = 'Клиент'; vyb.dev = true; vybrat('', ''); }); });
  document.querySelectorAll('a[data-pit]').forEach(function(a){ a.addEventListener('click', function(){ vyb.kto = 'Клиент'; vyb.pit = a.dataset.pit; vybrat('', ''); }); });

  var zf = document.getElementById('zf'), zg = document.getElementById('zg'), zo = document.getElementById('zo');
  var SKOLKO = {'1':'', '2':', нас двое', '3':', нас трое', '4':', нас четверо'};
  function chist(s){ return s.replace(/\s+/g, ' ').trim().replace(/[\s.,;:]+$/, ''); } // комментарий без лишних пробелов и точек в конце
  zf.onsubmit = function(e){
    e.preventDefault();
    if (mesyac() && vyb.dni.length < 3){ zo.textContent = 'Выберите три дня недели.'; document.querySelector('#zdni .chip').focus(); return; }
    if (!vyb.sl){ zo.textContent = 'Выберите время начала.'; var f = document.querySelector('#zsl .chip:not(:disabled)'); if (f) f.focus(); return; }
    if (!document.getElementById('zpr-ok').checked){ zo.textContent = 'Отметьте, что прочитали правила студии.'; document.getElementById('zpr-ok').focus(); return; }
    zo.textContent = '';
    var kom = chist(zf.kom.value); kom = kom.charAt(0).toUpperCase() + kom.slice(1); // с большой буквы
    var c = summa(), t;
    if (vyb.kto === 'Тренер'){
      t = 'Здравствуйте, Алексей! Я тренер, хочу забронировать зал с подопечным' + (mesyac() ? ' на ' + MESN[vyb.br] + ', ' : ' ') + kogda() + '.' + (kodOk ? ' Мой код тренера: ' + kodOk + '.' : '');
    } else {
      t = 'Здравствуйте, Алексей! Хочу забронировать ' + (vyb.cel === 'С тренером' ? 'тренировку с тренером' : 'зал для самостоятельной тренировки' + SKOLKO[vyb.n]) + ', ' + dlT(vyb.dl) + ', ' + kogda() + '.';
      if (vyb.pr || vyb.pit) t += ' Ещё хочу ' + (vyb.pr ? 'программу ' + prNazv() : '') + (vyb.pr && vyb.pit ? ' и ' : '') + (vyb.pit ? PITT[vyb.pit] : '') + '.';
      t += c.zal === null ? ' Подскажите цену 2 часов с тренером.' : ' По сайту выходит ' + r(c.zal + c.dop) + '.';
    }
    t += ' Правила студии прочитаны.';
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
  vse();

  // --- появление блоков ---
  var bl = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window && location.search.indexOf('vse') < 0 && !tiho){
    var io = new IntersectionObserver(function(z){ z.forEach(function(x){ if (x.isIntersecting){ x.target.classList.add('in'); io.unobserve(x.target); } }); }, {threshold:.1});
    bl.forEach(function(b){ io.observe(b); });
  } else bl.forEach(function(b){ b.classList.add('in'); });
})();
