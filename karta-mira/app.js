// Черновик «Карта Мира»: компас направлений на первом экране и форма записи с сообщением в WhatsApp
(function(){
  var tiho = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var TEL = '79181477132';
  function mark(gr, k){ gr.querySelectorAll('button').forEach(function(b){ b.setAttribute('aria-pressed', b.dataset.k === k ? 'true' : 'false'); }); }

  // --- шкала компаса: деление через каждые 10 градусов, длинные на сторонах света ---
  var shkala = document.getElementById('shkala'), NS = 'http://www.w3.org/2000/svg';
  for (var g = 0; g < 360; g += 10){
    var dl = g % 90 === 0, r1 = dl ? 80 : 86, r2 = 92, a = (g - 90) * Math.PI / 180;
    if (dl) continue; // на сторонах света вместо деления буква
    var l = document.createElementNS(NS, 'line');
    l.setAttribute('x1', 100 + r1 * Math.cos(a)); l.setAttribute('y1', 100 + r1 * Math.sin(a));
    l.setAttribute('x2', 100 + r2 * Math.cos(a)); l.setAttribute('y2', 100 + r2 * Math.sin(a));
    l.setAttribute('class', 'shk' + (g % 30 === 0 ? ' dl' : ''));
    shkala.appendChild(l);
  }

  // --- стороны света: цель занятий и направления студии из карточки 2ГИС ---
  var S = [
    {b:'С', n:'Тишина и баланс', ugol:0, forma:'Йога',
      p:'Йога у панорамных окон: хатха и аштанга на коврике, аэройога в гамаках.',
      d:['Аэройога', 'Хатха-йога', 'Аштанга-йога', 'Гвоздетерапия']},
    {b:'В', n:'Сила и тонус', ugol:90, forma:'TRX и силовые',
      p:'Тренировки с петлями и собственным весом, на любой уровень сложности.',
      d:['TRX', 'Силовые', 'Шейпинг', 'Пилатес']},
    {b:'Ю', n:'Танцевать', ugol:180, forma:'Танцы',
      p:'От зумбы до каблуков. Хип-хоп есть и для детей, в небольшой группе.',
      d:['Зумба', 'High heels', 'Контемп', 'Хип-хоп']},
    {b:'З', n:'Гибкость и спина', ugol:270, forma:'Растяжка и спина',
      p:'«Виден реальный прогресс в гибкости и снижении напряжения», из отзыва Светланы Поспеловой.',
      d:['Стретчинг', 'Здоровая спина', 'Пилатес']}
  ];
  var storony = document.getElementById('storony'), otvet = document.getElementById('otvet'), strelka = document.getElementById('strelka');
  var bukvy = document.querySelectorAll('.disk text');
  var tekUgol = 0, tek = 0, sam = true, tajmer = null;

  S.forEach(function(s, i){
    var b = document.createElement('button'); b.type = 'button'; b.className = 'storona'; b.dataset.k = String(i);
    b.innerHTML = '<i>' + s.b + '</i>' + s.n;
    b.onclick = function(){ sam = false; clearInterval(tajmer); pokazat(i); };
    storony.appendChild(b);
  });

  function pokazat(i){
    var s = S[i];
    // поворот по кратчайшему пути, чтобы стрелка не крутилась назад через весь круг
    var raz = ((s.ugol - tekUgol) % 360 + 540) % 360 - 180;
    tekUgol += raz; tek = i;
    strelka.style.transform = 'rotate(' + tekUgol + 'deg)';
    mark(storony, String(i));
    bukvy.forEach(function(t){ t.classList.toggle('akt', t.dataset.s === String(i)); });
    otvet.innerHTML = '<h3>' + s.n + '</h3><p>' + s.p + '</p><ul>' + s.d.map(function(x){ return '<li>' + x + '</li>'; }).join('') + '</ul>' +
      '<a class="btn" href="#zapis" id="kzap">Записаться на пробное</a>';
    if (!tiho){ otvet.classList.remove('smena'); void otvet.offsetWidth; otvet.classList.add('smena'); }
    document.getElementById('kzap').onclick = function(){ vyb.cel = s.forma; mark(zcel, vyb.cel); zo.textContent = ''; };
  }

  // стрелка сама обходит стороны, пока человек не выбрал; при «уменьшить движение» стоит на первой
  var kompas = document.getElementById('kompas'), vidno = true;
  if ('IntersectionObserver' in window){
    new IntersectionObserver(function(z){ vidno = z[0].isIntersecting; }, {threshold:.2}).observe(kompas);
  }
  setTimeout(function(){ pokazat(0); }, 0);
  if (!tiho){
    tajmer = setInterval(function(){
      if (!sam || !vidno || document.hidden) return;
      pokazat((tek + 1) % S.length);
    }, 3200);
  }

  // --- форма записи ---
  var ZCELI = ['Пока не знаю', 'Аэройога', 'Йога', 'Растяжка и спина', 'Пилатес', 'TRX и силовые', 'Танцы', 'Хип-хоп для ребёнка'];
  var zf = document.getElementById('zf'), zo = document.getElementById('zo'), zg = document.getElementById('zg'), sogl = document.getElementById('zsogl');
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
