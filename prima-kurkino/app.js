// Черновик «Прима»: ближайшая тренировка, подбор абонемента, форма заявки, появление блоков
(function(){
  var tiho = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function mark(box, k){ box.querySelectorAll('button').forEach(function(b){ b.setAttribute('aria-pressed', b.dataset.k === k ? 'true' : 'false'); }); }
  function rub(n){ return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0') + '\u00a0₽'; }

  // --- ближайшая тренировка по московскому времени ---
  var DNI = ['воскресенье','понедельник','вторник','среду','четверг','пятницу','субботу'];
  var sejchas = new Date(Date.now() + (new Date().getTimezoneOffset() + 180) * 60000); // время в Москве
  var d0 = sejchas.getDay(), m0 = sejchas.getHours() * 60 + sejchas.getMinutes();
  var rasp = document.getElementById('raspisanie');
  var den0 = rasp.querySelector('.den[data-d="' + d0 + '"]');
  // перерыв назвала сама школа 26.12: занимаемся до 29 декабря включительно и с 4 января
  var PERERYV = {s:'2026-12-30', po:'2027-01-03', posle:'4 января'};
  function vPereryve(x){ return x >= PERERYV.s && x <= PERERYV.po; }
  function dataNa(i){ var x = new Date(sejchas.getFullYear(), sejchas.getMonth(), sejchas.getDate() + i); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); }
  if (den0 && !vPereryve(dataNa(0))) den0.classList.add('segodnya');
  var najdeno = null, zhdem = false; // zhdem: до перерыва тренировок уже не осталось
  for (var i = 0; i < 14 && !najdeno; i++){
    if (vPereryve(dataNa(i))){ zhdem = true; continue; }
    var d = (d0 + i) % 7, den = rasp.querySelector('.den[data-d="' + d + '"]');
    den.querySelectorAll('li').forEach(function(li){
      if (najdeno) return;
      var p = li.dataset.t.split(':'), m = +p[0] * 60 + +p[1];
      if (i > 0 || m > m0 + 15) najdeno = {li:li, i:i, d:d};
    });
  }
  if (najdeno){
    najdeno.li.classList.add('blizh-z');
    var kogda = zhdem ? PERERYV.posle : najdeno.i === 0 ? 'сегодня' : najdeno.i === 1 ? 'завтра' : 'в ' + DNI[najdeno.d];
    document.getElementById('blizh-t').textContent = kogda + ' в ' + najdeno.li.dataset.t + ', ' + najdeno.li.querySelector('span').textContent.toLowerCase().replace('офп', 'ОФП');
  }
  var perRasp = document.getElementById('per-rasp'), perZap = document.getElementById('per-zap');
  if (dataNa(0) > PERERYV.po){ perRasp.remove(); perZap.remove(); } // перерыв прошёл, объявления убираем
  else if (zhdem){
    perRasp.innerHTML = '<b>Сейчас перерыв, по 3 января.</b> С ' + PERERYV.posle.replace(' ', '\u00a0') + ' занимаемся по расписанию.';
    perZap.textContent = 'Сейчас перерыв. На занятия ждём с ' + PERERYV.posle.replace(' ', '\u00a0') + ', написать можно уже сейчас.';
    document.getElementById('kn-prob').textContent = 'Пробное с ' + PERERYV.posle.replace(' ', '\u00a0') + ', 1\u00a0000\u00a0₽';
    document.getElementById('pl-dni').innerHTML = '<b>Занятия с ' + PERERYV.posle.replace(' ', '\u00a0') + '</b>, сейчас перерыв';
  }

  // --- подбор абонемента: цены школы из переписки 23.12 ---
  var AB = [
    {k:'raz', t:'Разовые занятия', za:1500, raz:true},
    {k:'4', t:'4 занятия', c:4400, n:4},
    {k:'8', t:'8 занятий', c:7600, n:8},
    {k:'12', t:'12 занятий', c:10200, n:12},
    {k:'16', t:'16 занятий', c:12000, n:16},
    {k:'20', t:'20 занятий', c:14000, n:20},
    {k:'bez', t:'Безлимит на месяц', c:14000, n:99},
    {k:'bez3', t:'Безлимит на 3 месяца', c:36000, n:99, mes:3}
  ];
  var razBox = document.getElementById('raz'), sravn = document.getElementById('sravn');
  [1,2,3,4,5].forEach(function(r){
    var b = document.createElement('button'); b.type = 'button'; b.dataset.k = String(r); b.textContent = r;
    b.setAttribute('aria-label', r + ' ' + (r === 1 || r === 5 ? 'раз' : 'раза') + ' в неделю');
    b.onclick = function(){ podobrat(r); };
    razBox.appendChild(b);
  });
  function podobrat(r){
    mark(razBox, String(r));
    var N = r * 4; // примерно 4 недели в месяце
    var var_ = AB.map(function(a){
      var vMes;
      if (a.raz) vMes = N * a.za;
      else if (a.n < N) vMes = null; // занятий в абонементе не хватит
      else vMes = a.c / (a.mes || 1);
      return {a:a, vMes:vMes};
    });
    var luch = null;
    var_.forEach(function(v){ if (v.vMes !== null && (!luch || v.vMes < luch.vMes - 0.5)) luch = v; });
    sravn.innerHTML = '';
    var_.forEach(function(v){
      var li = document.createElement('li'), s1 = document.createElement('span'), s2 = document.createElement('span'), s3 = document.createElement('span');
      s1.textContent = v.a.t;
      // справа всегда цена как в прайсе, ниже пояснение под выбранное число занятий
      s3.className = 'summa'; s3.textContent = v.a.raz ? rub(v.a.za) : rub(v.a.c);
      if (v.vMes === null){ li.className = 'mimo'; s2.textContent = 'на ' + N + ' занятий в месяц не хватит'; }
      else if (v.a.n && v.a.n < 99 && v.a.n > N){ li.className = 'mimo'; s2.textContent = 'больше, чем успеете за месяц'; }
      else {
        if (v.a.raz) s2.textContent = 'за ' + N + ' занятий выйдет ' + rub(v.vMes);
        else if (v.a.mes) s2.textContent = rub(v.vMes) + ' в месяц, около ' + rub(v.vMes / N) + ' за занятие';
        else if (v.a.n === 99) s2.textContent = 'около ' + rub(v.vMes / N) + ' за занятие при ' + N + ' в месяц';
        else s2.textContent = rub(v.a.c / v.a.n) + ' за занятие';
        if (v === luch) li.className = 'luchshe';
      }
      if (li.className === 'mimo') return; // лишние абонементы не показываем: полный прайс ниже
      li.appendChild(s1); li.appendChild(s2); li.appendChild(s3); sravn.appendChild(li);
    });
    document.getElementById('it-nazv').textContent = luch.a.t;
    document.getElementById('it-sum').textContent = rub(luch.vMes) + (luch.a.mes ? ' в месяц' : '');
    document.getElementById('it-pod').textContent = 'Около ' + N + ' занятий в месяц, выходит ' + rub(luch.vMes / N) + ' за занятие' +
      (luch.a.mes ? '. Оплата сразу за 3 месяца, безлимит не замораживается.' : (luch.a.raz ? '.' : ' вместо 1\u00a0500\u00a0₽ разово.'));
  }
  podobrat(2);

  // --- форма ---
  var ZCELI = ['Пробное в группу', 'Абонемент в группу', 'Индивидуальное занятие'];
  var zf = document.getElementById('zf'), zo = document.getElementById('zo'), zg = document.getElementById('zg');
  var zcel = document.getElementById('zcel'), zvr = document.getElementById('zvr');
  var vyb = {cel:null, vr:null};
  ZCELI.forEach(function(c){ var b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.dataset.k = c; b.textContent = c; zcel.appendChild(b); });
  zcel.querySelectorAll('button').forEach(function(b){ b.onclick = function(){ vyb.cel = b.dataset.k; mark(zcel, vyb.cel); zo.textContent = ''; }; });
  zvr.querySelectorAll('button').forEach(function(b){ b.onclick = function(){ vyb.vr = b.dataset.k; mark(zvr, vyb.vr); zo.textContent = ''; }; });
  document.querySelectorAll('[data-cel]').forEach(function(a){ a.addEventListener('click', function(){ vyb.cel = a.dataset.cel; mark(zcel, vyb.cel); }); });

  var FRAZA = {'Пробное в группу':'Хочу записать ребёнка на пробное занятие в группу.', 'Абонемент в группу':'Хочу купить абонемент в детскую группу.', 'Индивидуальное занятие':'Хочу записаться на индивидуальное занятие.'};
  var KOGDA = {'в будни':'Удобно в будни.', 'в выходные':'Удобно в выходные.', 'как получится':'День не важен.'};
  function chist(s){ return s.replace(/\s+/g, ' ').trim().replace(/[\s.,;:]+$/, ''); } // комментарий без лишних пробелов и точек в конце
  zf.onsubmit = function(e){
    e.preventDefault();
    if (!vyb.cel){ zo.textContent = 'Выберите, что хотите: пробное, абонемент или индивидуальное занятие.'; zcel.querySelector('button').focus(); return; }
    if (!vyb.vr){ zo.textContent = 'Выберите, когда вам удобнее.'; zvr.querySelector('button').focus(); return; }
    zo.textContent = '';
    // сайт ничего не отправляет и не хранит: собирает текст, человек отправляет его сам
    var kom = chist(zf.kom.value), t = 'Здравствуйте! ' + FRAZA[vyb.cel] + ' ' + KOGDA[vyb.vr] + (zhdem ? ' Смогу с ' + PERERYV.posle + '.' : '');
    if (kom) t += (/^\d{1,2}( ?(лет|года|год))?$/i.test(kom) ? ' Возраст: ' : ' Подробнее: ') + kom + (/[!?)]$/.test(kom) ? '' : '.');
    document.getElementById('zu').textContent = t;
    document.getElementById('zu-wa').href = 'https://wa.me/79265792348?text=' + encodeURIComponent(t);
    document.getElementById('zu-tg').href = 'https://t.me/+79265792348?text=' + encodeURIComponent(t);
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
