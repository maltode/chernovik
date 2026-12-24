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
  var zf = document.getElementById('zf'), zo = document.getElementById('zo'), zg = document.getElementById('zg');
  var zcel = document.getElementById('zcel'), zkto = document.getElementById('zkto');
  var vyb = {cel:null, kto:null};
  var GR = {'Функциональный тренинг':'взрослый', 'Здоровая осанка, дети 6–17':'ребёнок'}; // для кого группа
  ZCELI.forEach(function(c){ var b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.dataset.k = c; b.textContent = c; zcel.appendChild(b); });
  zcel.querySelectorAll('button').forEach(function(b){ b.onclick = function(){ vyb.cel = b.dataset.k; mark(zcel, vyb.cel); if (GR[vyb.cel]){ vyb.kto = GR[vyb.cel]; mark(zkto, vyb.kto); } zo.textContent = ''; }; });
  zkto.querySelectorAll('button').forEach(function(b){ b.onclick = function(){ vyb.kto = b.dataset.k; mark(zkto, vyb.kto); zo.textContent = '';
    if (GR[vyb.cel] && GR[vyb.cel] !== vyb.kto){ zo.textContent = vyb.kto === 'ребёнок' ? 'Функциональный тренинг для взрослых. Для ребёнка выберите другое занятие.' : 'Группа «Здоровая осанка» для детей 6–17 лет. Для взрослого выберите другое занятие.'; vyb.cel = null; mark(zcel, null); }
  }; });
  document.querySelectorAll('[data-cel]').forEach(function(a){ a.addEventListener('click', function(){
    vyb.cel = a.dataset.cel; mark(zcel, vyb.cel);
    if (a.dataset.kto){ vyb.kto = a.dataset.kto; mark(zkto, vyb.kto); }
    else if (GR[vyb.cel]){ vyb.kto = GR[vyb.cel]; mark(zkto, vyb.kto); }
  }); });
  // кнопка под результатом теста: выбор появляется после теста, поэтому отдельно
  tb.addEventListener('click', function(){
    if (!tb.dataset.cel) return;
    vyb.cel = tb.dataset.cel; mark(zcel, vyb.cel); vyb.kto = tb.dataset.kto; mark(zkto, vyb.kto);
  });

  function chist(s){ return s.replace(/\s+/g, ' ').trim().replace(/[\s.,;:]+$/, ''); } // комментарий без лишних пробелов и точек в конце
  function fraza(c, reb){
    var dlya = reb ? ' для ребёнка' : ' для взрослого';
    if (c === 'Диагностика осанки') return 'Хочу записаться на диагностику осанки' + dlya + '.';
    if (c === 'Функциональный тренинг') return 'Хочу записаться в группу функционального тренинга для взрослых.';
    if (c === 'Здоровая осанка, дети 6–17') return 'Хочу записать ребёнка в группу «Здоровая осанка».';
    if (c === 'Персональное ведение') return 'Хочу записаться на персональное ведение' + dlya + '.';
    if (c === 'Ведение по питанию') return 'Интересует ведение по питанию' + dlya + '.';
    return 'Хочу записаться на занятие, подскажите, что подойдёт' + (reb ? ' ребёнку' : ' взрослому') + '.';
  }
  zf.onsubmit = function(e){
    e.preventDefault();
    if (!vyb.cel){ zo.textContent = 'Выберите, что интересно, или «Пока не знаю».'; zcel.querySelector('button').focus(); return; }
    if (!vyb.kto){ zo.textContent = 'Отметьте, кто будет заниматься: взрослый или ребёнок.'; zkto.querySelector('button').focus(); return; }
    zo.textContent = '';
    // сайт ничего не отправляет и не хранит: собирает текст, человек отправляет его сам
    var kom = chist(zf.kom.value), t = 'Здравствуйте, Ксения! ' + fraza(vyb.cel, vyb.kto === 'ребёнок');
    if (kom) t += ' Удобное время: ' + kom + (/[!?)]$/.test(kom) ? '' : '.');
    document.getElementById('zu').textContent = t;
    document.getElementById('zu-tg').href = 'https://t.me/kseniiabalancehealth?text=' + encodeURIComponent(t);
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
