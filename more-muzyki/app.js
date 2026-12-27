// Черновик «Море музыки»: ксилофон на первом экране, подбор направления, расписание с фильтром, форма записи
(function(){
  var tiho = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function mark(gr, k){ gr.querySelectorAll('button').forEach(function(b){ b.setAttribute('aria-pressed', b.dataset.k === k ? 'true' : 'false'); }); }

  // --- ксилофон на первом экране: пластины как на столике малышей, песенка по светящимся ---
  (function(){
    var NOTY = [['до',523.25,'#D5363B','#FFF'],['ре',587.33,'#EF8432','#14295C'],['ми',659.25,'#F4C52B','#14295C'],['фа',698.46,'#63B65B','#14295C'],['соль',783.99,'#15809C','#FFF'],['ля',880,'#2566B3','#FFF'],['си',987.77,'#5D4299','#FFF'],['до',1046.5,'#A63C8F','#FFF']];
    // «Маленькая звёздочка», мелодия XVIII века: до до соль соль ля ля соль, фа фа ми ми ре ре до
    var PESNYA = [0,0,4,4,5,5,4,3,3,2,2,1,1,0], DLIN = [1,1,1,1,1,1,2,1,1,1,1,1,1,2];
    var kor = document.getElementById('ksil'), podsk = document.getElementById('podsk'), notki = document.getElementById('notki');
    var pl = [], toch = [], shag = 0, igral = false, zvuk = null, vyhod = null, sam = null, tolchok = 0;
    ['17.5%','82.5%'].forEach(function(v, i){ // две рейки сходятся вправо, как у настоящего
      var b = document.createElement('span'); b.className = 'brus'; b.style.top = v;
      b.style.transform = 'translateY(-50%) rotate(' + (i ? -1 : 1) * 1.2 + 'deg)'; kor.appendChild(b);
    });
    NOTY.forEach(function(n, i){
      var b = document.createElement('button'); b.type = 'button'; b.className = 'plast'; b.textContent = n[0]; b.setAttribute('aria-label', 'Нота ' + n[0] + (i === 7 ? ' высокая' : ''));
      b.style.setProperty('--c', n[2]); b.style.setProperty('--t', n[3]); b.style.setProperty('--h', (100 - i * 4.6) + '%');
      // телефон разрешает первый звук только на отпускание пальца, поэтому первая нота звучит по click, дальше сразу по касанию
      b.addEventListener('pointerdown', function(e){ if (e.button) return; b.dataset.pd = '1'; delete b.dataset.zhdet; if (e.pointerType === 'mouse' || (zvuk && zvuk.state === 'running')) nota(i); else b.dataset.zhdet = '1'; nazhal(i); });
      b.addEventListener('click', function(){ if (b.dataset.zhdet){ delete b.dataset.zhdet; nota(i); } if (b.dataset.pd){ delete b.dataset.pd; return; } nota(i); nazhal(i); }); // клавиатура
      b.addEventListener('pointercancel', function(){ delete b.dataset.pd; delete b.dataset.zhdet; });
      kor.appendChild(b); pl.push(b);
    });
    PESNYA.forEach(function(n){ var t = document.createElement('i'); t.style.setProperty('--v', n); t.style.setProperty('--c', NOTY[n][2]); notki.appendChild(t); toch.push(t); });

    function nota(i){
      try {
        if (!zvuk){ zvuk = new (window.AudioContext || window.webkitAudioContext)(); vyhod = zvuk.createDynamicsCompressor(); vyhod.connect(zvuk.destination); }
        if (zvuk.state !== 'running') zvuk.resume();
        var t = zvuk.currentTime + .01, f = NOTY[i][1];
        [[1,.34,1.1],[2.76,.1,.35],[5.4,.045,.14]].forEach(function(o){ // основной тон и два призвука удара
          var g = zvuk.createGain(), s = zvuk.createOscillator(); s.frequency.value = f * o[0];
          g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(o[1], t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + o[2]);
          s.connect(g); g.connect(vyhod); s.start(t); s.stop(t + o[2] + .05);
        });
      } catch(e){}
    }
    function udar(i){ var b = pl[i]; b.classList.add('udar'); setTimeout(function(){ b.classList.remove('udar'); }, 110); tolchok = Math.min(tolchok + 1, 2.2); }
    function svet(i){ pl.forEach(function(b, k){ b.classList.toggle('svet', k === i); }); }
    function snachala(){ shag = 0; toch.forEach(function(t){ t.classList.remove('da'); }); podsk.textContent = 'Нажмите, где светится. Это песенка'; svet(PESNYA[0]); }
    function nazhal(i){
      if (!igral){ igral = true; clearTimeout(sam); snachala(); }
      udar(i);
      if (shag >= PESNYA.length) return;
      if (i !== PESNYA[shag]){ if (shag) podsk.textContent = 'И так можно. Песенка там, где светится'; return; }
      toch[shag].classList.add('da'); shag++;
      if (shag === PESNYA.length){
        svet(-1); podsk.innerHTML = '<span>Песенка про звёздочку ваша. </span>';
        var r = document.createElement('button'); r.type = 'button'; r.textContent = '«А давайте ещё раз!»'; r.onclick = snachala; podsk.appendChild(r); return;
      }
      if (shag === 1) podsk.textContent = 'Звучит. Дальше та, что светится'; else if (shag === 7) podsk.textContent = 'Половина песенки уже есть';
      svet(-1); setTimeout(function(){ if (shag < PESNYA.length) svet(PESNYA[shag]); }, 90); // повтор той же ноты видно
    }
    // пока никто не трогает, пластины сами показывают мелодию, без звука
    var k = 0;
    function pokaz(){
      if (igral) return;
      if (k === PESNYA.length){ svet(-1); toch.forEach(function(t){ t.classList.remove('da'); }); k = 0; sam = setTimeout(pokaz, 1400); return; }
      svet(-1); toch[k].classList.add('da');
      var n = PESNYA[k], d = DLIN[k] * 430; k++; tolchok = Math.min(tolchok + .35, 1);
      sam = setTimeout(function(){ if (igral) return; svet(n); sam = setTimeout(pokaz, d); }, 70);
    }
    if (tiho) svet(PESNYA[0]); else sam = setTimeout(pokaz, 900);

    // нотный стан волной, как на логотипе: качается сам и сильнее от удара
    var stan = document.getElementById('stan'), lin = [], vidno = true;
    for (var q = 0; q < 5; q++){ var p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); stan.appendChild(p); lin.push(p); }
    function volna(t){
      lin.forEach(function(p, q){
        var s = '', y0 = 62 + q * 44, am = 20 + tolchok * 14;
        for (var x = 0; x <= 1200; x += 40){ var y = y0 + Math.sin(x / 190 + t / 1500 + q * .16) * am + Math.sin(x / 83 - t / 900) * (4 + tolchok * 5); s += (x ? 'L' : 'M') + x + ' ' + y.toFixed(1); }
        p.setAttribute('d', s);
      });
    }
    volna(0);
    if (!tiho){
      if ('IntersectionObserver' in window) new IntersectionObserver(function(z){ var bylo = vidno; vidno = z[0].isIntersecting; if (vidno && !bylo) requestAnimationFrame(kadr); }).observe(stan);
      var pred = 0;
      var kadr = function(t){ if (!vidno) return; if (t - pred > 30){ pred = t; tolchok *= .94; volna(t); } requestAnimationFrame(kadr); };
      requestAnimationFrame(kadr);
    }
  })();

  // --- направления (названия и цвета как на их картинке расписания) ---
  var N = {
    mal:  {n:'Музыкальные малыши, 3–5 лет', k:'Малыши 3–5', c:'--c-mal', forma:'Малыши 3–5'},
    gr:   {n:'Музыкальный класс, 5–7 лет', k:'Группа 5–7', c:'--c-gr', forma:'Группа 5–7'},
    fort: {n:'Фортепиано', k:'Фортепиано', c:'--c-fort', forma:'Фортепиано'},
    git:  {n:'Гитара и укулеле', k:'Гитара', c:'--c-git', forma:'Гитара или укулеле'},
    vokg: {n:'Вокальная группа, 4–10 лет', k:'Вокал группа', c:'--c-vok', forma:'Вокал'},
    vok:  {n:'Вокал индивидуально', k:'Вокал инд.', c:'--c-vok', forma:'Вокал'},
    fl:   {n:'Флейта', k:'Флейта', c:'--c-fl', forma:'Флейта'},
    skr:  {n:'Скрипка', k:'Скрипка', c:'--sur', forma:'Скрипка'}
  };

  // расписание с картинки поста от 24.09.2026: [день 1=пн, начало, конец, направление, педагог]
  var R = [
    [1,'17:30','18:20','vokg','Ольга'],
    [2,'10:30','11:20','mal','Наталья'],[2,'11:30','12:15','fort','Наталья'],[2,'15:00','15:45','fort','Наталья'],[2,'16:30','17:20','mal','Наталья'],[2,'17:30','18:20','mal','Наталья'],[2,'18:30','19:20','gr','Наталья'],
    [3,'10:00','10:45','fl','Мария'],[3,'17:30','18:20','vokg','Ольга'],
    [4,'10:30','11:20','mal','Наталья'],[4,'11:30','12:15','fort','Наталья'],[4,'15:00','15:45','fort','Наталья'],[4,'16:30','17:20','mal','Наталья'],[4,'17:30','18:20','mal','Наталья'],[4,'18:30','19:20','gr','Наталья'],
    [5,'10:30','11:20','mal','Наталья'],[5,'11:30','12:20','gr','Наталья'],[5,'17:30','18:20','vokg','Ольга'],
    [6,'10:00','10:45','fl','Мария']
  ];
  // свободное время по гитаре, укулеле и вокалу с их новогодней афиши (прислали 23.12)
  var SVOB = {1:['15:00','18:30'], 3:['15:00','16:00','17:00','18:00'], 4:['15:00','16:00','17:00','18:00','19:00'], 6:['11:30']};
  var DNI = ['', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'];
  var DNI_K = ['', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'];

  // сейчас во Владивостоке (UTC+10)
  function vlad(){ var d = new Date(); return new Date(d.getTime() + (d.getTimezoneOffset() + 600) * 60000); }
  function min(t){ var p = t.split(':'); return +p[0] * 60 + +p[1]; }
  var seichas = vlad(), segDen = seichas.getDay() || 7, segMin = seichas.getHours() * 60 + seichas.getMinutes();

  // ближайшие занятия направления: не раньше текущего времени, по кругу недели
  function blizhaishie(klyuch, skolko){
    var spisok = R.filter(function(r){ return r[3] === klyuch; }).map(function(r){
      var sdvig = (r[0] - segDen + 7) % 7; if (sdvig === 0 && min(r[1]) <= segMin) sdvig = 7;
      return {r:r, s:sdvig * 1440 + min(r[1])};
    });
    spisok.sort(function(a, b){ return a.s - b.s; });
    return spisok.slice(0, skolko).map(function(x){
      var d = Math.floor(x.s / 1440), kogda = d === 0 ? 'сегодня' : d === 1 ? 'завтра' : DNI_K[x.r[0]];
      return {kogda:kogda, vr:x.r[1] + '–' + x.r[2], ped:x.r[4]};
    });
  }

  // ближайшие свободные окна для гитары, укулеле и вокала
  function svobodnye(skolko){
    var sp = [];
    Object.keys(SVOB).forEach(function(d){ SVOB[d].forEach(function(t){
      var sdvig = (+d - segDen + 7) % 7; if (sdvig === 0 && min(t) <= segMin) sdvig = 7;
      sp.push({d:+d, t:t, s:sdvig * 1440 + min(t)});
    }); });
    sp.sort(function(a, b){ return a.s - b.s; });
    return sp.slice(0, skolko).map(function(x){ var dd = Math.floor(x.s / 1440); return {kogda:dd === 0 ? 'сегодня' : dd === 1 ? 'завтра' : DNI_K[x.d], vr:x.t, ped:'свободно'}; });
  }
  var svob = document.getElementById('svob');
  Object.keys(SVOB).forEach(function(d){
    var li = document.createElement('li');
    li.innerHTML = '<b>' + DNI[d] + '</b><span>' + SVOB[d].map(function(t){ return '<i>' + t + '</i>'; }).join('') + '</span>';
    svob.appendChild(li);
  });

  // --- расписание с фильтром ---
  var setka = document.getElementById('rsetka'), filtr = document.getElementById('rfiltr'), filtrK = 'vse';
  var FILTR = [['vse', 'Все', null], ['mal', 'Малыши 3–5', '--c-mal'], ['gr', 'Класс 5–7', '--c-gr'], ['fort', 'Фортепиано', '--c-fort'], ['vok', 'Вокал группа', '--c-vok'], ['fl', 'Флейта', '--c-fl']];
  FILTR.forEach(function(f){
    var b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.dataset.k = f[0];
    if (f[2]) { var i = document.createElement('i'); i.style.setProperty('--c', 'var(' + f[2] + ')'); b.appendChild(i); }
    b.appendChild(document.createTextNode(f[1])); filtr.appendChild(b);
    b.onclick = function(){ filtrK = f[0]; mark(filtr, filtrK); pokazat(); };
  });
  mark(filtr, 'vse');
  for (var d = 1; d <= 6; d++){
    var den = document.createElement('div'); den.className = 'den' + (d === segDen ? ' segodnya' : '');
    var h = document.createElement('h3'); h.textContent = DNI[d]; den.appendChild(h);
    var ul = document.createElement('ul');
    R.filter(function(r){ return r[0] === d; }).forEach(function(r){
      var li = document.createElement('li'); li.dataset.k = r[3]; li.style.setProperty('--c', 'var(' + N[r[3]].c + ')');
      li.innerHTML = '<b>' + r[1] + '–' + r[2] + '</b><span>' + N[r[3]].k + ', ' + r[4] + '</span>';
      ul.appendChild(li);
    });
    den.appendChild(ul);
    var net = document.createElement('p'); net.className = 'net'; net.hidden = true; net.style.margin = '0'; net.textContent = 'Нет занятий'; den.appendChild(net);
    setka.appendChild(den);
  }
  function pokazat(){
    setka.querySelectorAll('.den').forEach(function(den){
      var vid = 0;
      den.querySelectorAll('li').forEach(function(li){
        var da = filtrK === 'vse' || li.dataset.k === filtrK || (filtrK === 'vok' && li.dataset.k === 'vokg');
        li.classList.toggle('skr', !da); if (da) vid++;
      });
      den.querySelector('.net').hidden = vid > 0;
    });
  }

  // --- подбор: возраст, потом характер (по их посту «что выбрать») ---
  var VOZ = [['3-5', 'Малыш 3–5 лет'], ['5-7', 'Ребёнок 5–7 лет'], ['8-12', 'Ребёнок 8–12 лет'], ['13-16', 'Подросток 13–16'], ['vzr', 'Взрослый']];
  var HAR = [
    ['fort', 'Любит разбираться и собирать по кусочкам'],
    ['git', 'Хочет поскорее сыграть любимую песню'],
    ['vok', 'Постоянно поёт или хочет, но стесняется'],
    ['skr', 'Тонко слышит, замечает мелочи'],
    ['fl', 'Нравится звук флейты'],
    ['ne', 'Пока не знаем']
  ];
  var POCHEMU = {
    mal: 'Первое знакомство с музыкой через игру: поём, двигаемся, стучим на настоящих детских инструментах. Выбирать один инструмент ещё рано. Мама может быть рядом.',
    gr: 'Ритм, клавиши, ноты и слух в группе. Ребёнок пробует разное и понимает, что ему нравится, без выбора одного инструмента прямо сейчас.',
    fort: 'Подходит тем, кому нравится замечать закономерности и собирать мелодию по кусочкам. После фортепиано проще осваивать другие инструменты.',
    git: 'Для тех, кто хочет быстро услышать результат: знакомый мотив, первые аккорды, потом любимая песня.',
    vok: 'Для тех, кто поёт дома, и для тех, кто очень хочет, но стесняется. Голос тоже инструмент, просто он всегда с нами.',
    vokg: 'Для тех, кто поёт дома, и для тех, кто очень хочет, но стесняется. Голос тоже инструмент, просто он всегда с нами.',
    skr: 'Тонкий инструмент: особенно развиваются слух, координация и умение слышать мельчайшие изменения звука.',
    fl: 'Музыка начинается с дыхания: звук, слух, дыхание и постепенно первые мелодии.',
    fortNe: 'Не обязательно угадать инструмент с первого раза. Фортепиано даёт музыкальную базу, а на пробном можно попробовать и гитару, и вокал.'
  };
  var pvoz = document.getElementById('pvoz'), phar = document.getElementById('phar'), shag2 = document.getElementById('pshag2'), otv = document.getElementById('potv');
  var podb = {voz:null, har:null};
  VOZ.forEach(function(v){ var b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.dataset.k = v[0]; b.textContent = v[1]; pvoz.appendChild(b);
    b.onclick = function(){ podb.voz = v[0]; mark(pvoz, v[0]); if (v[0] === '3-5' || v[0] === '5-7'){ podb.har = null; mark(phar, null); shag2.hidden = true; } else shag2.hidden = false; reshit(); }; });
  HAR.forEach(function(v){ var b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.dataset.k = v[0]; b.textContent = v[1]; phar.appendChild(b);
    b.onclick = function(){ podb.har = v[0]; mark(phar, v[0]); reshit(); }; });

  function reshit(){
    var k = null, prim = '', poch;
    if (podb.voz === '3-5') k = 'mal';
    else if (podb.voz === '5-7'){ k = 'gr'; prim = 'Если ребёнок очень любит петь, есть ещё вокальная группа 4–10 лет.'; }
    else if (podb.har){
      k = podb.har === 'ne' ? 'fort' : podb.har;
      if (k === 'vok' && podb.voz === '8-12') k = 'vokg';
      
      if (podb.voz === 'vzr' && k === 'fort') prim = 'Взрослым на фортепиано учимся в том числе подбирать любимые мелодии на слух.';
    }
    if (!k){ otv.innerHTML = '<p class="pusto">' + (podb.voz ? 'Теперь выберите, что ему ближе.' : 'Выберите возраст, и здесь появится направление, педагог и ближайшее время.') + '</p>'; return; }
    poch = podb.har === 'ne' ? POCHEMU.fortNe : POCHEMU[k];
    var vr = k === 'skr' ? [] : (k === 'git' || k === 'vok') ? svobodnye(3) : blizhaishie(k, 3);
    var html = '<div class="nazv" style="--c:var(' + N[k].c + ')"><span class="kap" style="margin:0">Подойдёт</span></div><h3>' + N[k].n + '</h3><p class="pochemu">' + poch + '</p>';
    if (vr.length){
      html += '<ul class="vremya">' + vr.map(function(x){ return '<li><b>' + x.kogda + ', ' + x.vr + '</b><span>' + x.ped + '</span></li>'; }).join('') + '</ul>';
    } else html += '<p class="pochemu">Время подбираем индивидуально: напишите, когда удобно.</p>';
    if (prim) html += '<p class="pochemu">' + prim + '</p>';
    html += '<a class="btn" href="#zapis" id="pzap">Записаться на пробное</a>';
    otv.innerHTML = html;
    if (!tiho){ otv.classList.remove('mig'); void otv.offsetWidth; otv.classList.add('mig'); }
    document.getElementById('pzap').onclick = function(){
      vyb.cel = N[k].forma; mark(zcel, vyb.cel);
      vyb.kto = podb.voz === 'vzr' ? 'взрослый' : 'ребёнок'; mark(zkto, vyb.kto);
      var vozT = {'3-5':'ребёнку 3–5 лет', '5-7':'ребёнку 5–7 лет', '8-12':'ребёнку 8–12 лет', '13-16':'подростку 13–16 лет'}[podb.voz];
      if (vozT && !zf.kom.value) zf.kom.value = 'Возраст: ' + vozT.replace('ребёнку ', '').replace('подростку ', '') + '. ';
    };
  }

  // --- форма ---
  var ZCELI = ['Пока не знаем', 'Малыши 3–5', 'Группа 5–7', 'Фортепиано', 'Гитара или укулеле', 'Вокал', 'Скрипка', 'Флейта', 'Подарочный сертификат'];
  var zf = document.getElementById('zf'), zo = document.getElementById('zo'), zg = document.getElementById('zg'), sogl = document.getElementById('zsogl');
  var zcel = document.getElementById('zcel'), zkto = document.getElementById('zkto');
  var vyb = {cel:null, kto:null};
  ZCELI.forEach(function(c){ var b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.dataset.k = c; b.textContent = c; zcel.appendChild(b); });
  zcel.querySelectorAll('button').forEach(function(b){ b.onclick = function(){ vyb.cel = b.dataset.k; mark(zcel, vyb.cel); zo.textContent = ''; }; });
  zkto.querySelectorAll('button').forEach(function(b){ b.onclick = function(){ vyb.kto = b.dataset.k; mark(zkto, vyb.kto); zo.textContent = ''; }; });
  document.querySelectorAll('[data-cel]').forEach(function(a){ a.addEventListener('click', function(){ vyb.cel = a.dataset.cel; mark(zcel, vyb.cel); }); });
  sogl.onchange = function(){ if (sogl.checked) zo.textContent = ''; };

  zf.onsubmit = function(e){
    e.preventDefault();
    var n = zf.imya.value.trim(), tel = zf.tel.value.trim(), t = tel.replace(/\D/g, ''), kom = zf.kom.value.trim();
    if (!vyb.cel){ zo.textContent = 'Выберите направление или «Пока не знаем».'; zcel.querySelector('button').focus(); return; }
    if (!vyb.kto){ zo.textContent = 'Отметьте, кто будет заниматься: ребёнок или взрослый.'; zkto.querySelector('button').focus(); return; }
    if (!n){ zo.textContent = 'Напишите, как к вам обращаться.'; zf.imya.focus(); return; }
    if (t.length < 10 || t.length > 11){ zo.textContent = 'Проверьте телефон: нужно 10 или 11 цифр.'; zf.tel.focus(); return; }
    if (!sogl.checked){ zo.textContent = 'Отметьте согласие на обработку персональных данных: без него студия не сможет с вами связаться.'; sogl.focus(); return; }
    zo.textContent = '';
    // готовое сообщение студии: человек сам отправляет его в WhatsApp или копирует в Telegram
    var txt = 'Здравствуйте! Хочу записаться на пробное занятие. Направление: ' + vyb.cel.toLowerCase() + ', занимается ' + vyb.kto + '. ' + n + ', телефон ' + tel + '.' + (kom ? ' ' + kom : '') + ' Согласие на обработку персональных данных даю.';
    document.getElementById('zu').textContent = txt;
    document.getElementById('zwa').href = 'https://wa.me/79949954400?text=' + encodeURIComponent(txt);
    zf.hidden = true; zg.hidden = false; zg.focus();
  };
  document.getElementById('zkop').onclick = function(){
    var b = this, t = document.getElementById('zu').textContent;
    function ok(){ b.textContent = 'Скопировано'; setTimeout(function(){ b.textContent = 'Скопировать текст'; }, 2500); }
    function ruk(){ var x = document.createElement('textarea'); x.value = t; x.style.cssText = 'position:fixed;top:0;left:0;opacity:0'; document.body.appendChild(x); x.select(); try { if (document.execCommand('copy')) ok(); } catch(e){} x.remove(); b.focus(); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, ruk); else ruk();
  };
  document.getElementById('zsnova').onclick = function(){ zg.hidden = true; zf.hidden = false; zf.imya.focus(); };

  // --- появление блоков ---
  var bl = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window && location.search.indexOf('vse') < 0 && !tiho){
    var io = new IntersectionObserver(function(z){ z.forEach(function(x){ if (x.isIntersecting){ x.target.classList.add('in'); io.unobserve(x.target); } }); }, {threshold:.1});
    bl.forEach(function(b){ io.observe(b); });
  } else bl.forEach(function(b){ b.classList.add('in'); });
})();
