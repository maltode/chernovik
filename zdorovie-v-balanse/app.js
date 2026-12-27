// Черновик «Здоровье в балансе»: «скажите как есть» на первом экране, тест у стены, форма записи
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
  zcel.querySelectorAll('button').forEach(function(b){ b.onclick = function(){ vyb.cel = b.dataset.k; mark(zcel, vyb.cel); if (GR[vyb.cel]){ vyb.kto = GR[vyb.cel]; mark(zkto, vyb.kto); } if (vyb.kto === 'взрослый' && skazal === 'reb') skazat(null); zo.textContent = ''; }; });
  zkto.querySelectorAll('button').forEach(function(b){ b.onclick = function(){ vyb.kto = b.dataset.k; mark(zkto, vyb.kto); if (vyb.kto === 'взрослый' && skazal === 'reb') skazat(null); zo.textContent = '';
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

  // --- «скажите как есть»: фразы и ответы Ксении с её же слайдов (ВК, 20 и 23.12.2026), пятый ответ из отзыва 2ГИС ---
  var KS = 'Ксения, тренер-реабилитолог';
  var FRAZY = [
    {k:'tyazh', h:'«Мне пока<br>тяжело»', ch:'Мне пока тяжело', msg:'Мне пока тяжело.', o:'«Если тяжело, подберём упражнение, с которого тебе по силам начать»', kto:KS},
    {k:'boyus', h:'«Я боюсь, что<br>не получится»', ch:'Боюсь, что не получится', msg:'Боюсь, что не получится.', o:'«Мне можно так сказать. На первом занятии я смотрю, как тебе даются простые движения, и спрашиваю об ощущениях»', kto:KS},
    {k:'spina', h:'«Болит спина<br>после работы»', ch:'Болит спина', msg:'Болит спина после работы.', o:'«Мне важно, чтобы тело училось двигаться свободнее, а не просто выполняло нужное количество повторений»', kto:KS},
    {k:'malo', h:'«Сегодня<br>сил мало»', ch:'Сил мало', msg:'Сил сейчас мало.', o:'«Что мне сегодня по силам? Спроси себя об этом перед тренировкой, особенно в день, когда сил мало»', kto:KS},
    {k:'reb', h:'«Ребёнок<br>сутулится»', ch:'Ребёнок сутулится', msg:'Ребёнок сутулится.', o:'«Ксения прекрасно ладит с детьми, находит к ним подход!»', kto:'Александра, мама ученицы, отзыв в 2ГИС, 5 октября 2026'}
  ];
  var fr = document.getElementById('fraza'), otv = document.getElementById('otv'), gchip = document.getElementById('gchip'), zkak = document.getElementById('zkak');
  var tek = 'tyazh', skazal = null, listaet = null;
  function po(k){ return FRAZY.filter(function(f){ return f.k === k; })[0]; }
  FRAZY.forEach(function(f, i){
    if (i){ var s = document.createElement('span'); s.dataset.k = f.k; s.innerHTML = f.h; s.setAttribute('aria-hidden', 'true'); fr.appendChild(s); }
    [gchip, zkak].forEach(function(g){ var b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.dataset.k = f.k; b.textContent = f.ch; b.setAttribute('aria-pressed', 'false'); g.appendChild(b); });
  });
  function pokazat(k){
    if (k === tek) return; tek = k; var f = po(k);
    fr.querySelectorAll('span').forEach(function(s){ var da = s.dataset.k === k; s.classList.toggle('da', da); if (da) s.removeAttribute('aria-hidden'); else s.setAttribute('aria-hidden', 'true'); });
    document.getElementById('otv-t').textContent = f.o; document.getElementById('otv-k').textContent = f.kto;
    if (!tiho){ otv.classList.remove('mig'); void otv.offsetWidth; otv.classList.add('mig'); }
  }
  // выбранная фраза встаёт первой строкой в сообщение; повторное нажатие в форме убирает её
  function skazat(k){
    var byl = skazal; skazal = k; mark(gchip, k); mark(zkak, k);
    if (k === 'reb'){ vyb.kto = 'ребёнок'; mark(zkto, vyb.kto); if (GR[vyb.cel] === 'взрослый'){ vyb.cel = null; mark(zcel, null); } }
    else if (k && byl === 'reb'){ vyb.kto = null; mark(zkto, null); if (GR[vyb.cel] === 'ребёнок'){ vyb.cel = null; mark(zcel, null); } }
  }
  function stop(){ clearInterval(listaet); listaet = null; }
  gchip.querySelectorAll('button').forEach(function(b){ b.onclick = function(){ stop(); otv.setAttribute('aria-live', 'polite'); pokazat(b.dataset.k); skazat(b.dataset.k); }; });
  zkak.querySelectorAll('button').forEach(function(b){ b.onclick = function(){ stop(); skazat(skazal === b.dataset.k ? null : b.dataset.k); if (skazal) pokazat(skazal); }; });
  // пока никто не нажал, фразы один раз сменяются сами и возвращаются к первой
  if (!tiho){ var kr = 0; listaet = setInterval(function(){ if (document.hidden || scrollY > innerHeight * .8) return; kr++; pokazat(FRAZY[kr % FRAZY.length].k); if (kr >= FRAZY.length) stop(); }, 5200); }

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
    var kom = chist(zf.kom.value), t = 'Здравствуйте, Ксения! ' + (skazal ? po(skazal).msg + ' ' : '') + fraza(vyb.cel, vyb.kto === 'ребёнок');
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
