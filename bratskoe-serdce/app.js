// Черновик «Братское сердце»: подбор секции в два вопроса, форма заявки, появление блоков
(function(){
  var tiho = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function mark(box, k){ box.querySelectorAll('button').forEach(function(b){ b.setAttribute('aria-pressed', b.dataset.k === k ? 'true' : 'false'); }); }

  // --- подбор секции: наша подсказка по описанию секций, не слова клуба ---
  var NAZV = {dzyudo:'Дзюдо', sambo:'Самбо', grepling:'Грэпплинг', rukopashnyj:'Рукопашный бой', mma:'ММА', pankration:'Панкратион', boks:'Бокс для женщин'};
  var KTO = [{k:'reb', t:'Ребёнок'}, {k:'pod', t:'Подросток'}, {k:'muzh', t:'Взрослый мужчина'}, {k:'zhen', t:'Девушка или женщина'}];
  var ZACHEM = [{k:'zashchita', t:'Уметь постоять за себя'}, {k:'sorev', t:'Выступать на соревнованиях'}, {k:'forma', t:'Сила и форма'}, {k:'harakter', t:'Дисциплина и характер'}];
  var KARTA = {
    reb:  {zashchita:['rukopashnyj','sambo'], sorev:['dzyudo','pankration'], forma:['sambo','dzyudo'], harakter:['dzyudo','sambo']},
    pod:  {zashchita:['rukopashnyj','mma'], sorev:['sambo','grepling'], forma:['grepling','mma'], harakter:['dzyudo','sambo']},
    muzh: {zashchita:['rukopashnyj','mma'], sorev:['mma','grepling'], forma:['mma','grepling'], harakter:['sambo','dzyudo']},
    zhen: {zashchita:['boks','rukopashnyj'], sorev:['grepling','boks'], forma:['boks','grepling'], harakter:['boks','sambo']}
  };
  var POCHEMU = {
    zashchita:'Здесь учат и бить, и бороться, а в реальной ситуации нужно и то, и другое.',
    sorev:'По этим видам клуб возит учеников на турниры.',
    forma:'Тренировки на всё тело: выносливость, сила, гибкость.',
    harakter:'Строгая борцовская школа: режим, уважение к тренеру и сопернику.'
  };
  var kto = document.getElementById('kto'), zachem = document.getElementById('zachem'), rez = document.getElementById('rez');
  var napr = document.getElementById('napr-sp');
  var otv = {kto:null, zachem:null};
  function knopki(box, spisok, pole){
    spisok.forEach(function(o){
      var b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.dataset.k = o.k; b.textContent = o.t; b.setAttribute('aria-pressed', 'false');
      b.onclick = function(){ otv[pole] = o.k; mark(box, o.k); pokazat(); };
      box.appendChild(b);
    });
  }
  knopki(kto, KTO, 'kto'); knopki(zachem, ZACHEM, 'zachem');
  function pokazat(){
    if (!otv.kto || !otv.zachem) return;
    var s = KARTA[otv.kto][otv.zachem];
    napr.querySelectorAll('li').forEach(function(li){ li.classList.toggle('da', s.indexOf(li.dataset.s) >= 0); });
    rez.innerHTML = '';
    var h = document.createElement('h3'); h.textContent = NAZV[s[0]] + ' или ' + NAZV[s[1]].toLowerCase();
    var p = document.createElement('p'); p.textContent = POCHEMU[otv.zachem] + ' Секции подсвечены в списке выше.';
    var p2 = document.createElement('p'); p2.textContent = 'На пробной тренировке тренер посмотрит подготовку и предложит группу.';
    var a = document.createElement('a'); a.className = 'btn'; a.href = '#zapis'; a.textContent = 'Записаться на пробную';
    a.onclick = function(){ vyb.cel = NAZV[s[0]]; mark(zcel, vyb.cel); var v = {reb:'ребёнок', pod:'подросток', muzh:'взрослый', zhen:'взрослый'}[otv.kto]; vyb.vr = v; mark(zvr, v); };
    rez.appendChild(h); rez.appendChild(p); rez.appendChild(p2); rez.appendChild(a);
  }

  // --- форма ---
  var ZCELI = ['Пробная тренировка', 'Дзюдо', 'Самбо', 'Грэпплинг', 'Рукопашный бой', 'ММА', 'Панкратион', 'Бокс для женщин', 'Персональная тренировка'];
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
    if (!vyb.cel){ zo.textContent = 'Выберите секцию или пробную тренировку.'; zcel.querySelector('button').focus(); return; }
    if (!vyb.vr){ zo.textContent = 'Выберите, кто будет заниматься.'; zvr.querySelector('button').focus(); return; }
    if (!n){ zo.textContent = 'Напишите, как к вам обращаться.'; zf.imya.focus(); return; }
    if (t.length < 10 || t.length > 11){ zo.textContent = 'Проверьте телефон: нужно 10 или 11 цифр.'; zf.tel.focus(); return; }
    if (!sogl.checked){ zo.textContent = 'Отметьте согласие на обработку персональных данных: без него клуб не сможет с вами связаться.'; sogl.focus(); return; }
    zo.textContent = '';
    document.getElementById('zg-t').textContent = n + ', ваша заявка: ' + vyb.cel.toLowerCase() + ', занимается ' + vyb.vr + '. Тренер напишет на номер ' + tel + ' и предложит время.';
    document.getElementById('zu').textContent = n + ', ' + tel + '. ' + vyb.cel + ', занимается ' + vyb.vr + '.' + (kom ? ' ' + kom : '') + ' Согласие на обработку данных: да.';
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
