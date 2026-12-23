// Черновик «Здоровье в балансе»: тест у стены, форма записи
(function(){
  var tiho = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function mark(gr, k){ gr.querySelectorAll('button').forEach(function(b){ b.setAttribute('aria-pressed', b.dataset.k === k ? 'true' : 'false'); }); }

  // --- тест у стены: что касается стены и сколько места за поясницей ---
  var tkas = document.getElementById('tkas'), tpoy = document.getElementById('tpoy'), tkto = document.getElementById('tkto');
  var totv = document.getElementById('totv'), tz = document.getElementById('totv-z'), tt = document.getElementById('totv-t'), tb = document.getElementById('totv-b');
  var kas = {zat:false, lop:false, yag:false, pya:true}, poy = null, kto = null;

  tkas.querySelectorAll('button').forEach(function(b){
    b.onclick = function(){ kas[b.dataset.k] = !kas[b.dataset.k]; b.setAttribute('aria-pressed', kas[b.dataset.k] ? 'true' : 'false'); itog(); };
  });
  tpoy.querySelectorAll('button').forEach(function(b){ b.onclick = function(){ poy = b.dataset.k; mark(tpoy, poy); itog(); }; });
  tkto.querySelectorAll('button').forEach(function(b){ b.onclick = function(){ kto = b.dataset.k; mark(tkto, kto); itog(); }; });

  function itog(){
    if (!poy || !kto){ totv.hidden = true; return; }
    var zamech = [];
    if (!kas.zat) zamech.push('голова уходит вперёд: так часто бывает у тех, кто много сидит за телефоном и компьютером, и шея устаёт к вечеру');
    if (!kas.lop) zamech.push('плечи и верх спины тянутся вперёд, отсюда сутулость');
    if (!kas.yag) zamech.push('таз стоит непривычно, телу трудно держать ровную стойку');
    if (poy === 'kulak') zamech.push('прогиб в пояснице больше обычного, поясница может ныть после долгого стояния');
    if (poy === 'net') zamech.push('поясница почти плоская, спине не хватает естественного изгиба');
    var reb = kto === 'reb', cel;
    if (!zamech.length){
      tz.textContent = 'Похоже, стойка ровная';
      tt.textContent = (reb ? 'У ребёнка все точки на месте. ' : 'Все точки касаются стены, ладонь проходит свободно. ') +
        'Чтобы так и оставалось, мышцам спины и кора нужна регулярная мягкая нагрузка. ' + (reb ? 'Для детей есть группа «Здоровая осанка».' : 'Подойдёт функциональный тренинг для взрослых по вторникам и четвергам.');
      cel = reb ? 'Здоровая осанка, дети 6–17' : 'Функциональный тренинг';
      tb.textContent = reb ? 'Записать ребёнка в группу' : 'Записаться в группу';
    } else {
      tz.textContent = zamech.length === 1 ? 'Есть одна точка, на которую стоит посмотреть' : 'Есть ' + zamech.length + ' точки, на которые стоит посмотреть';
      tt.textContent = 'По тесту: ' + zamech.join('; ') + '. ' +
        (reb ? 'У детей осанка ещё формируется, и мягкие упражнения в этом возрасте особенно помогают. Ксения посмотрит ребёнка на диагностике и скажет, подойдёт ли группа «Здоровая осанка».'
             : 'На диагностике Ксения посмотрит, как вы стоите и двигаетесь, и подберёт упражнения именно под это.');
      cel = 'Диагностика осанки';
      tb.textContent = reb ? 'Записать ребёнка на диагностику' : 'Записаться на диагностику';
    }
    tb.dataset.cel = cel; tb.dataset.kto = reb ? 'ребёнок' : 'взрослый';
    totv.hidden = false;
    if (!tiho){ totv.classList.remove('mig'); void totv.offsetWidth; totv.classList.add('mig'); }
  }

  // --- форма ---
  var ZCELI = ['Диагностика осанки', 'Функциональный тренинг', 'Здоровая осанка, дети 6–17', 'Персональное ведение', 'Ведение по питанию', 'Пока не знаю'];
  var zf = document.getElementById('zf'), zo = document.getElementById('zo'), zg = document.getElementById('zg'), sogl = document.getElementById('zsogl');
  var zcel = document.getElementById('zcel'), zkto = document.getElementById('zkto');
  var vyb = {cel:null, kto:null};
  ZCELI.forEach(function(c){ var b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.dataset.k = c; b.textContent = c; zcel.appendChild(b); });
  zcel.querySelectorAll('button').forEach(function(b){ b.onclick = function(){ vyb.cel = b.dataset.k; mark(zcel, vyb.cel); zo.textContent = ''; }; });
  zkto.querySelectorAll('button').forEach(function(b){ b.onclick = function(){ vyb.kto = b.dataset.k; mark(zkto, vyb.kto); zo.textContent = ''; }; });
  document.querySelectorAll('[data-cel]').forEach(function(a){ a.addEventListener('click', function(){
    vyb.cel = a.dataset.cel; mark(zcel, vyb.cel);
    if (a.dataset.kto){ vyb.kto = a.dataset.kto; mark(zkto, vyb.kto); }
    else if (/дети/.test(vyb.cel)){ vyb.kto = 'ребёнок'; mark(zkto, vyb.kto); }
  }); });
  // кнопка под результатом теста: выбор появляется после теста, поэтому отдельно
  tb.addEventListener('click', function(){
    if (!tb.dataset.cel) return;
    vyb.cel = tb.dataset.cel; mark(zcel, vyb.cel); vyb.kto = tb.dataset.kto; mark(zkto, vyb.kto);
  });
  sogl.onchange = function(){ if (sogl.checked) zo.textContent = ''; };

  zf.onsubmit = function(e){
    e.preventDefault();
    var n = zf.imya.value.trim(), tel = zf.tel.value.trim(), t = tel.replace(/\D/g, ''), kom = zf.kom.value.trim();
    if (!vyb.cel){ zo.textContent = 'Выберите, что интересно, или «Пока не знаю».'; zcel.querySelector('button').focus(); return; }
    if (!vyb.kto){ zo.textContent = 'Отметьте, кто будет заниматься: взрослый или ребёнок.'; zkto.querySelector('button').focus(); return; }
    if (!n){ zo.textContent = 'Напишите, как к вам обращаться.'; zf.imya.focus(); return; }
    if (t.length < 10 || t.length > 11){ zo.textContent = 'Проверьте телефон: нужно 10 или 11 цифр.'; zf.tel.focus(); return; }
    if (!sogl.checked){ zo.textContent = 'Отметьте согласие на обработку персональных данных: без него студия не сможет с вами связаться.'; sogl.focus(); return; }
    zo.textContent = '';
    document.getElementById('zg-t').textContent = n + ', ваша заявка: ' + vyb.cel.toLowerCase() + ', занимается ' + vyb.kto + '. Ксения напишет на номер ' + tel + ' и предложит время.';
    document.getElementById('zu').textContent = n + ', ' + tel + '. ' + vyb.cel + ', занимается ' + vyb.kto + '.' + (kom ? ' Время: ' + kom + '.' : '') + ' Согласие на обработку данных: да.';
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

  // --- появление блоков ---
  var bl = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window && location.search.indexOf('vse') < 0 && !tiho){
    var io = new IntersectionObserver(function(z){ z.forEach(function(x){ if (x.isIntersecting){ x.target.classList.add('in'); io.unobserve(x.target); } }); }, {threshold:.1});
    bl.forEach(function(b){ io.observe(b); });
  } else bl.forEach(function(b){ b.classList.add('in'); });
})();
