// Черновик «Zumba class»: «что останавливает» с ответами из отзывов, форма записи
(function(){
  var tiho = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function mark(gr, k){ gr.querySelectorAll('button').forEach(function(b){ b.setAttribute('aria-pressed', b.dataset.k === k ? 'true' : 'false'); }); }

  // --- что останавливает: цитата из отзыва 2ГИС + короткий ответ студии ---
  var SV = {
    ritm:  {c:'До начала тренировки я думала, что у меня нет чувства ритма, но благодаря вашему профессионализму, я с удовольствием потанцевала и мне очень понравилось', a:'Галина, отзыв в 2ГИС, 29 октября 2025',
            t:'Ритм приходит на самом классе: движения показывают по ходу, и через пару песен тело само ловит музыку.', b:'Записаться на пробное', cel:'Пробное занятие'},
    boyus: {c:'1 час пролетает мгновенно. Кто хочет и боится что не получится и т.д. такие мысли в сторону.', a:'Диана, отзыв в 2ГИС, 2 мая 2026',
            t:'Никто не ждёт, что вы повторите всё с первого раза. Можно встать сзади и просто двигаться под музыку.', b:'Прийти на пробное', cel:'Пробное занятие'},
    pervyj:{c:'Сегодня впервые в жизни попробовала зумбу и абсолютно влюбилась!', a:'Саргылана, отзыв в 2ГИС, 29 октября 2025',
            t:'Многие приходят на зумбу без опыта в спорте и танцах. Для первого раза хватит удобной одежды и кроссовок.', b:'Записаться на первый класс', cel:'Пробное занятие'},
    beg:   {c:'не люблю бегать и хотела чем -то заменить… Зумба оказалась идеальным кардио, выхожу из зала уставшая, но счастливая', a:'Наталья, отзыв в 2ГИС, 14 декабря 2026',
            t:'Сердце и мышцы работают, как на кардио, только вместо дорожки музыка и танец.', b:'Попробовать вместо бега', cel:'Пробное занятие'},
    nagr:  {c:'После танцев было ощущение что работали все мышцы, при этом не было сильной усталости', a:'Майя, отзыв в 2ГИС, 24 мая 2026',
            t:'Темп каждая берёт по себе: устали, двигайтесь мягче, отдохнули, снова в полную силу.', b:'Прийти в своём темпе', cel:'Пробное занятие'},
    byla:  {c:'Я посещала многие классы по зумбе в других фитнес-центрах , но это были механические движения с целью именно похудения.', a:'Света, отзыв в 2ГИС, 24 сентября 2025',
            t:'Здесь классы строят как танец под музыку, с настроением. Сравните сами на одном занятии.', b:'Сравнить на разовом классе', cel:'Разовое посещение'}
  };
  var sv = document.getElementById('sv'), so = document.getElementById('so');
  var soC = document.getElementById('so-c'), soA = document.getElementById('so-a'), soT = document.getElementById('so-t'), soB = document.getElementById('so-b');
  sv.querySelectorAll('button').forEach(function(b){ b.onclick = function(){
    var d = SV[b.dataset.k]; mark(sv, b.dataset.k);
    soC.textContent = d.c; soA.textContent = d.a; soT.textContent = d.t; soB.textContent = d.b; soB.dataset.cel = d.cel;
    if (!tiho){ so.classList.remove('mig'); void so.offsetWidth; so.classList.add('mig'); }
  }; });

  // --- форма ---
  var ZCELI = ['Пробное занятие', 'Разовое посещение', 'Абонемент', 'Бачата', 'Пока не знаю'];
  var zf = document.getElementById('zf'), zo = document.getElementById('zo'), zg = document.getElementById('zg'), sogl = document.getElementById('zsogl');
  var zcel = document.getElementById('zcel'), zvr = document.getElementById('zvr');
  var vyb = {cel:null, vr:null};
  ZCELI.forEach(function(c){ var b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.dataset.k = c; b.textContent = c; zcel.appendChild(b); });
  zcel.querySelectorAll('button').forEach(function(b){ b.onclick = function(){ vyb.cel = b.dataset.k; mark(zcel, vyb.cel); zo.textContent = ''; }; });
  zvr.querySelectorAll('button').forEach(function(b){ b.onclick = function(){ vyb.vr = b.dataset.k; mark(zvr, vyb.vr); zo.textContent = ''; }; });
  // любая кнопка с data-cel заранее отмечает выбор в форме (dataset читаем в момент нажатия)
  document.querySelectorAll('[data-cel]').forEach(function(a){ a.addEventListener('click', function(){ vyb.cel = a.dataset.cel; mark(zcel, vyb.cel); }); });
  sogl.onchange = function(){ if (sogl.checked) zo.textContent = ''; };

  zf.onsubmit = function(e){
    e.preventDefault();
    var n = zf.imya.value.trim(), tel = zf.tel.value.trim(), t = tel.replace(/\D/g, ''), kom = zf.kom.value.trim();
    if (!vyb.cel){ zo.textContent = 'Выберите, что хотите, или «Пока не знаю».'; zcel.querySelector('button').focus(); return; }
    if (!vyb.vr){ zo.textContent = 'Отметьте, какой класс удобнее: днём или вечером.'; zvr.querySelector('button').focus(); return; }
    if (!n){ zo.textContent = 'Напишите, как к вам обращаться.'; zf.imya.focus(); return; }
    if (t.length < 10 || t.length > 11){ zo.textContent = 'Проверьте телефон: нужно 10 или 11 цифр.'; zf.tel.focus(); return; }
    if (!sogl.checked){ zo.textContent = 'Отметьте согласие на обработку персональных данных: без него студия не сможет с вами связаться.'; sogl.focus(); return; }
    zo.textContent = '';
    document.getElementById('zg-t').textContent = n + ', ваша заявка: ' + vyb.cel.toLowerCase() + ', ' + vyb.vr + '. Студия напишет на номер ' + tel + ' и подтвердит время.';
    document.getElementById('zu').textContent = n + ', ' + tel + '. ' + vyb.cel + ', ' + vyb.vr + '.' + (kom ? ' Вопрос: ' + kom + '.' : '') + ' Согласие на обработку данных: да.';
    if (t.length === 10) t = '7' + t; if (t[0] === '8') t = '7' + t.slice(1);
    document.getElementById('zu-tg').href = 'https://t.me/+' + t;
    document.getElementById('zu-wa').href = 'https://wa.me/' + t;
    // в черновике заявка не уходит: даём готовое сообщение студии в WhatsApp
    var soob = 'Здравствуйте! Меня зовут ' + n + '. Хочу ' + ({'Пробное занятие':'на пробное занятие','Разовое посещение':'прийти на разовое занятие','Абонемент':'взять абонемент','Бачата':'на класс бачаты','Пока не знаю':'на зумбу, подскажите, с чего начать'}[vyb.cel] || vyb.cel) + ', удобнее ' + vyb.vr + '.' + (kom ? ' ' + kom : '');
    document.getElementById('zwa').href = 'https://wa.me/79142891192?text=' + encodeURIComponent(soob);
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
