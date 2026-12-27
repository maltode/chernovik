// Черновик «Карта Мира»: расписание закатов на первом экране и форма записи с сообщением в WhatsApp
(function(){
  var TEL = '79181477132';
  function mark(gr, k){ gr.querySelectorAll('button').forEach(function(b){ b.setAttribute('aria-pressed', b.dataset.k === k ? 'true' : 'false'); }); }

  // --- закат в Краснодаре: минуты от полуночи по московскому времени (формула NOAA, сверено с sunrise-sunset.org до минуты) ---
  function zakat(y, m, d){
    var R = Math.PI / 180, g = 2 * Math.PI / 365 * (Math.floor((Date.UTC(y, m, d) - Date.UTC(y, 0, 0)) / 864e5) - .75);
    var eq = 229.18 * (.000075 + .001868 * Math.cos(g) - .032077 * Math.sin(g) - .014615 * Math.cos(2 * g) - .040849 * Math.sin(2 * g));
    var dl = .006918 - .399912 * Math.cos(g) + .070257 * Math.sin(g) - .006758 * Math.cos(2 * g) + .000907 * Math.sin(2 * g) - .002697 * Math.cos(3 * g) + .00148 * Math.sin(3 * g);
    var ha = Math.acos(Math.cos(90.833 * R) / (Math.cos(45.07 * R) * Math.cos(dl)) - Math.tan(45.07 * R) * Math.tan(dl)) / R;
    return Math.round(900 - 4 * (39.02 - ha) - eq);
  }
  function chas(x){ return Math.floor(x / 60) + ':' + ('0' + x % 60).slice(-2); }
  function minut(n){ var a = n % 10, b = n % 100; return n + ' ' + (a === 1 && b !== 11 ? 'минуту' : a > 1 && a < 5 && (b < 12 || b > 14) ? 'минуты' : 'минут'); }
  var KR = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];
  var NA = ['воскресенье', 'понедельник', 'вторник', 'среду', 'четверг', 'пятницу', 'субботу'];
  var MES = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  var DEN = 864e5, tut = new Date(Date.now() + 108e5); // часы Краснодара, где бы ни открыли страницу
  var polnoch = Date.UTC(tut.getUTCFullYear(), tut.getUTCMonth(), tut.getUTCDate()), sejchas = tut.getUTCHours() * 60 + tut.getUTCMinutes();
  function den(sdvig){ var u = new Date(polnoch + sdvig * DEN); return {s:sdvig, n:u.getUTCDay(), c:u.getUTCDate(), m:u.getUTCMonth(), t:zakat(u.getUTCFullYear(), u.getUTCMonth(), u.getUTCDate())}; }
  var nach = den(0).t > sejchas ? 0 : 1, D = [];
  for (var i = 0; i < 7; i++) D.push(den(nach + i));
  function kogda(x){ return (x.s === 0 ? 'сегодня' : x.s === 1 ? 'завтра' : (x.n === 2 ? 'во ' : 'в ') + NA[x.n]) + ' в\u00a0' + chas(x.t); }

  var zk = document.getElementById('zakaty'), h1i = document.getElementById('kogda'), zn = document.getElementById('zn'), kz = document.getElementById('kz'), solnce = document.getElementById('solnce');
  var zf = document.getElementById('zf'), svoyo = '';
  // поле «Когда удобно»: подставляем, только если человек сам туда ничего не писал
  function vremya(t){ if (!zf.vremya.value || zf.vremya.value === svoyo){ svoyo = t; zf.vremya.value = t; } }
  D.forEach(function(x, i){
    var b = document.createElement('button'); b.type = 'button'; b.dataset.k = String(i); b.setAttribute('aria-pressed', i ? 'false' : 'true');
    b.setAttribute('aria-label', NA[x.n] + ', ' + x.c + ' ' + MES[x.m] + ', закат в ' + chas(x.t));
    b.innerHTML = '<span>' + KR[x.n] + ' ' + x.c + '</span><b>' + chas(x.t) + '</b>';
    b.onclick = function(){
      mark(zk, String(i)); solnce.style.setProperty('--d', i); h1i.textContent = kogda(x);
      kz.textContent = x.s === 0 ? 'Прийти сегодня к закату' : x.s === 1 ? 'Прийти завтра к закату' : 'Прийти ' + (x.n === 2 ? 'во ' : 'в ') + NA[x.n] + ' к закату';
      zn.textContent = 'Нажмите кнопку: день и время заката попадут в сообщение студии.';
      kz.onclick = function(){ vremya((x.n === 2 ? 'во ' : 'в ') + NA[x.n] + ', ' + x.c + ' ' + MES[x.m] + ', к закату (' + chas(x.t) + ')'); };
    };
    zk.appendChild(b);
  });
  zk.hidden = false;
  h1i.textContent = kogda(D[0]);
  var raz = den(nach + 7).t - D[0].t;
  zn.textContent = Math.abs(raz) < 2 ? 'Выберите день, занятие на этот час подскажет студия.' : 'Через неделю солнце сядет на ' + minut(Math.abs(raz)) + (raz > 0 ? ' позже' : ' раньше') + '. Выберите день, занятие подскажет студия.';
  document.getElementById('zkogda').textContent = 'Солнце садится ' + kogda(D[0]) + '. ';
  document.querySelectorAll('[data-vr]').forEach(function(a){ a.addEventListener('click', function(){ vremya(a.dataset.vr); }); });

  // --- форма записи ---
  var ZCELI = ['Пока не знаю', 'Аэройога', 'Йога', 'Растяжка и спина', 'Пилатес', 'TRX и силовые', 'Танцы', 'Хип-хоп для ребёнка'];
  var zo = document.getElementById('zo'), zg = document.getElementById('zg'), sogl = document.getElementById('zsogl');
  var zcel = document.getElementById('zcel'), telO = document.getElementById('tel-o');
  var vyb = {cel:null};
  ZCELI.forEach(function(c){
    var b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.dataset.k = c; b.textContent = c;
    b.onclick = function(){ vyb.cel = c; mark(zcel, c); zo.textContent = ''; };
    zcel.appendChild(b);
  });
  document.querySelectorAll('[data-cel]').forEach(function(a){ a.addEventListener('click', function(){ if (!vyb.cel){ vyb.cel = a.dataset.cel; mark(zcel, vyb.cel); } }); });
  sogl.onchange = function(){ if (sogl.checked) zo.textContent = ''; };
  zf.tel.addEventListener('input', function(){ if (telO.textContent){ telO.textContent = ''; zf.tel.removeAttribute('aria-invalid'); } });

  zf.onsubmit = function(e){
    e.preventDefault();
    var n = zf.imya.value.trim(), tel = zf.tel.value.trim(), t = tel.replace(/\D/g, ''), vr = zf.vremya.value.trim();
    zo.textContent = ''; telO.textContent = ''; zf.tel.removeAttribute('aria-invalid');
    if (!vyb.cel){ zo.textContent = 'Выберите направление или «Пока не знаю».'; zcel.querySelector('button').focus(); return; }
    if (!n){ zo.textContent = 'Напишите, как к вам обращаться.'; zf.imya.focus(); return; }
    if (t.length < 10 || t.length > 11){
      telO.textContent = t.length ? 'Проверьте номер: нужно 10 или 11 цифр.' : 'Укажите телефон, чтобы студия могла ответить.';
      zf.tel.setAttribute('aria-invalid', 'true'); zf.tel.focus(); return;
    }
    if (!sogl.checked){ zo.textContent = 'Отметьте согласие на обработку персональных данных: без него студия не сможет с вами связаться.'; sogl.focus(); return; }
    // готовое сообщение: человек сам отправляет его в WhatsApp студии
    var txt = 'Здравствуйте! Хочу записаться на пробное занятие в «Карте Мира». Направление: ' + vyb.cel.toLowerCase() + '. ' + n + ', телефон ' + tel + '.' + (vr ? ' Удобно: ' + vr + '.' : '') + ' Согласие на обработку персональных данных даю.';
    document.getElementById('zu').textContent = txt;
    document.getElementById('zwa').href = 'https://wa.me/' + TEL + '?text=' + encodeURIComponent(txt);
    zf.hidden = true; zg.hidden = false; zg.focus();
  };
  document.getElementById('zkop').onclick = function(){
    var b = this, t = document.getElementById('zu').textContent;
    function ok(){ b.textContent = 'Скопировано'; setTimeout(function(){ b.textContent = 'Скопировать текст'; }, 2500); }
    function ruk(){ var x = document.createElement('textarea'); x.value = t; x.style.cssText = 'position:fixed;top:0;left:0;opacity:0'; document.body.appendChild(x); x.select(); try { if (document.execCommand('copy')) ok(); } catch(er){} x.remove(); b.focus(); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, ruk); else ruk();
  };
  document.getElementById('zsnova').onclick = function(){ zg.hidden = true; zf.hidden = false; zf.imya.focus(); };
})();
