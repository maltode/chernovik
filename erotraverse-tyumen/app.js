// Черновик EroTraverse: карта тренировки, форма заявки, появление блоков
(function(){
  var tiho = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function mark(box, k){ box.querySelectorAll('button').forEach(function(b){ b.setAttribute('aria-pressed', b.dataset.k === k ? 'true' : 'false'); }); }

  // --- карта тренировки: цель -> какие практики на неё работают (наша подборка по описанию программы) ---
  var CELI = [
    {k:'tazovoe', t:'Тонус мышц тазового дна', p:['intim','bodi','yoga'], s:'Интимный фитнес, бодифлекс и йога: работа с мышцами тазового дна и дыханием.'},
    {k:'gibkost', t:'Гибкость и пластика', p:['streych','strip','yoga','tverk'], s:'Стрейчинг, стрип-пластика, йога и тверк: растяжка и красивое движение.'},
    {k:'sila', t:'Сила и выносливость', p:['kardio','sila','tverk'], s:'Кардио, силовой тренинг и тверк: сердце, мышцы и выносливость.'},
    {k:'rody', t:'Подготовка к родам и восстановление', p:['intim','sustav','bodi','cigun'], s:'Интимный фитнес, суставная гимнастика, бодифлекс и цигун: мягкая нагрузка и мышцы малого таза.'},
    {k:'golova', t:'Снять напряжение', p:['cigun','neyro','yoga','streych'], s:'Цигун, нейрогимнастика, йога и стрейчинг: спокойный темп и разгрузка для головы.'},
    {k:'uverennost', t:'Уверенность в своём теле', p:['strip','tverk','intim'], s:'Стрип-пластика, тверк и интимный фитнес: раскрепощение и чувство своего тела.'}
  ];
  var celi = document.getElementById('celi'), pr = document.getElementById('praktiki'), pod = document.getElementById('podskaz');
  CELI.forEach(function(c){
    var b = document.createElement('button'); b.type = 'button'; b.className = 'cel'; b.dataset.k = c.k; b.textContent = c.t; b.setAttribute('aria-pressed', 'false');
    b.onclick = function(){
      var on = b.getAttribute('aria-pressed') !== 'true';
      mark(celi, on ? c.k : null);
      pr.classList.toggle('vybor', on);
      pr.querySelectorAll('li').forEach(function(li){ li.classList.toggle('da', on && c.p.indexOf(li.dataset.p) >= 0); });
      pod.textContent = on ? c.s + ' Точнее подскажет тренер на пробном занятии.' : '';
    };
    celi.appendChild(b);
  });

  // --- форма ---
  var ZCELI = ['Пробное занятие', 'Групповые тренировки', 'Индивидуальное занятие', 'Тренировка в подарок'];
  var zf = document.getElementById('zf'), zo = document.getElementById('zo'), zg = document.getElementById('zg'), sogl = document.getElementById('zsogl');
  var zcel = document.getElementById('zcel'), zvr = document.getElementById('zvr');
  var vyb = {cel:null, vr:null};
  ZCELI.forEach(function(c){ var b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.dataset.k = c; b.textContent = c; zcel.appendChild(b); });
  zcel.querySelectorAll('button').forEach(function(b){ b.onclick = function(){ vyb.cel = b.dataset.k; mark(zcel, vyb.cel); zo.textContent = ''; }; });
  zvr.querySelectorAll('button').forEach(function(b){ b.onclick = function(){ vyb.vr = b.dataset.k; mark(zvr, vyb.vr); zo.textContent = ''; }; });
  document.querySelectorAll('[data-cel]').forEach(function(a){ a.addEventListener('click', function(){ vyb.cel = a.dataset.cel; mark(zcel, vyb.cel); }); });
  sogl.onchange = function(){ if (sogl.checked) zo.textContent = ''; };

  zf.onsubmit = function(e){
    e.preventDefault();
    var n = zf.imya.value.trim(), tel = zf.tel.value.trim(), t = tel.replace(/\D/g, ''), kom = zf.kom.value.trim();
    if (!vyb.cel){ zo.textContent = 'Выберите, что хотите: пробное, группу, индивидуально или подарок.'; zcel.querySelector('button').focus(); return; }
    if (!vyb.vr){ zo.textContent = 'Выберите, когда вам удобнее.'; zvr.querySelector('button').focus(); return; }
    if (!n){ zo.textContent = 'Напишите, как к вам обращаться.'; zf.imya.focus(); return; }
    if (t.length < 10 || t.length > 11){ zo.textContent = 'Проверьте телефон: нужно 10 или 11 цифр.'; zf.tel.focus(); return; }
    if (!sogl.checked){ zo.textContent = 'Отметьте согласие на обработку персональных данных: без него студия не сможет с вами связаться.'; sogl.focus(); return; }
    zo.textContent = '';
    document.getElementById('zg-t').textContent = n + ', ваша заявка: ' + vyb.cel.toLowerCase() + ', удобно ' + vyb.vr + '. Наталья ответит по номеру ' + tel + ' и предложит время.';
    document.getElementById('zu').textContent = n + ', ' + tel + '. ' + vyb.cel + ', удобно ' + vyb.vr + '.' + (kom ? ' ' + kom : '') + ' Согласие на обработку данных: да.';
    if (t.length === 10) t = '7' + t; if (t[0] === '8') t = '7' + t.slice(1);
    document.getElementById('zu-tg').href = 'https://t.me/+' + t;
    document.getElementById('zu-wa').href = 'https://wa.me/' + t;
    zf.hidden = true; zg.hidden = false; zg.focus();
  };
  document.getElementById('ztg').onclick = function(){ this.hidden = true; document.getElementById('ztg-ok').hidden = false; };
  document.getElementById('zsnova').onclick = function(){
    zf.reset(); vyb = {cel:null, vr:null}; mark(zcel, null); mark(zvr, null);
    zg.hidden = true; zf.hidden = false; document.getElementById('ztg').hidden = false; document.getElementById('ztg-ok').hidden = true;
  };

  // --- появление блоков ---
  var bl = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window && location.search.indexOf('vse') < 0 && !tiho){
    var io = new IntersectionObserver(function(z){ z.forEach(function(x){ if (x.isIntersecting){ x.target.classList.add('in'); io.unobserve(x.target); } }); }, {threshold:.1});
    bl.forEach(function(b){ io.observe(b); });
  } else bl.forEach(function(b){ b.classList.add('in'); });
})();
