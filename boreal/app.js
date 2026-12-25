// Черновик Boreal: перо на первом экране само перебирает направления, форма записи открывает готовое сообщение в WhatsApp
(function(){
  var tiho = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var TEL = '79021950154';
  function mark(gr, k){ gr.querySelectorAll('button').forEach(function(b){ b.setAttribute('aria-pressed', b.dataset.k === k ? 'true' : 'false'); }); }

  // --- форма записи (объявлена первой: перо ставит направление в неё) ---
  var ZCELI = ['Йога в группе', 'Йога для беременных', 'Йога для детей', 'Танец', 'Пока не знаю'];
  var zf = document.getElementById('zf'), zo = document.getElementById('zo'), zg = document.getElementById('zg'), sogl = document.getElementById('zsogl');
  var zcel = document.getElementById('zcel'), telO = document.getElementById('tel-o');
  var vyb = {cel:null};
  function vybrat(c){ vyb.cel = c; mark(zcel, c); zo.textContent = ''; }
  ZCELI.forEach(function(c){
    var b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.dataset.k = c; b.textContent = c;
    b.onclick = function(){ vybrat(c); };
    zcel.appendChild(b);
  });
  document.querySelectorAll('[data-cel]').forEach(function(a){ a.addEventListener('click', function(){ vybrat(a.dataset.cel); }); });

  // --- перо и сияние: три направления из карточки студии ---
  var N = [
    {k:'Группы', forma:'Йога в группе', z:'Групповые занятия йогой',
      p:'Студия открыта каждый день с 12:00 до 21:00. Время групп: <span class="zagl">[расписание]</span>'},
    {k:'Для беременных', forma:'Йога для беременных', z:'Йога для беременных',
      p:'Отдельное направление для будущих мам. С какого срока: <span class="zagl">[уточнить у студии]</span>'},
    {k:'Для детей', forma:'Йога для детей', z:'Йога для детей',
      p:'Детские занятия йогой. Возраст и время: <span class="zagl">[возраст и расписание]</span>'}
  ];
  var vkladki = document.getElementById('vkladki'), otvet = document.getElementById('otvet'), vybrano = document.getElementById('vybrano');
  var hod = document.getElementById('hod'), hodI = hod.querySelector('i');
  var sloi = document.querySelectorAll('#siyanie [data-i]');
  var tek = 0, sam = true, tajmer = null;

  N.forEach(function(n, i){
    var b = document.createElement('button'); b.type = 'button'; b.className = 'vkl'; b.dataset.k = String(i); b.textContent = n.k;
    b.onclick = function(){
      sam = false; clearInterval(tajmer); hod.classList.add('stop');
      pokazat(i);
      vybrat(n.forma);
      vybrano.innerHTML = 'Стоит в записи: ' + n.forma.toLowerCase() + '. <a href="#zapis">К форме</a>';
    };
    vkladki.appendChild(b);
  });

  function pokazat(i){
    var n = N[i]; tek = i;
    mark(vkladki, String(i));
    sloi.forEach(function(s){ s.classList.toggle('akt', s.dataset.i === String(i)); });
    otvet.innerHTML = '<h3>' + n.z + '</h3><p>' + n.p + '</p>';
    if (!tiho){
      otvet.classList.remove('smena'); void otvet.offsetWidth; otvet.classList.add('smena');
      if (sam){ hodI.classList.remove('idyot'); void hodI.offsetWidth; hodI.classList.add('idyot'); }
    }
  }

  // само перебирает, пока человек не выбрал и пока блок на экране; при «уменьшить движение» стоит на первом
  var siyanie = document.getElementById('siyanie'), vidno = true;
  if ('IntersectionObserver' in window){
    new IntersectionObserver(function(z){ vidno = z[0].isIntersecting; }, {threshold:.2}).observe(siyanie);
  }
  pokazat(0);
  if (tiho){ hod.classList.add('stop'); }
  else {
    tajmer = setInterval(function(){
      if (!sam || !vidno || document.hidden) return;
      pokazat((tek + 1) % N.length);
    }, 3600);
  }

  // --- отправка формы ---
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
    var txt = 'Здравствуйте! Хочу записаться на занятие в Boreal. Направление: ' + vyb.cel.toLowerCase() + '. ' + n + ', телефон ' + tel + '.' + (vr ? ' Удобно: ' + vr + '.' : '') + ' Согласие на обработку персональных данных даю.';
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
