// «Хадзимэ», пример сайта. Возраст ребёнка управляет всей страницей. Данные клуба вымышлены, заявки никуда не уходят.
(function(){
'use strict';
var $=function(i){return document.getElementById(i)}, koren=document.documentElement, MIN=4, MAX=16;
koren.classList.add('js');
var tiho=matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- клуб (вымышлен) ----------
var DNI=['Понедельник','Вторник','Среда','Четверг','Пятница','Суббота','Воскресенье'], KOR=['пн','вт','ср','чт','пт','сб','вс'];
var GR=[
 {ot:4,do:6,imya:'Малыши',min:45,mest:10,dni:[[0,'17:00'],[2,'17:00']],p8:4200,p12:0,tr:'Ирина',trT:'Ведёт малышей 9 лет. Меняет игру каждые пять минут, чтобы никто не заскучал.',t:'Кувырки, равновесие и борьба в игре.'},
 {ot:7,do:10,imya:'Младшие',min:60,mest:12,dni:[[1,'17:30'],[3,'17:30'],[5,'11:00']],p8:4500,p12:5900,tr:'Руслан',trT:'11 лет учит детей. К броскам пускает только тех, кто умеет падать.',t:'Сначала падения, потом броски и удержания.'},
 {ot:11,do:13,imya:'Средние',min:75,mest:12,dni:[[0,'18:15'],[2,'18:15'],[4,'18:15']],p8:4500,p12:5900,tr:'Артём',trT:'КМС, 16 лет в дзюдо. Начинал в 7.',t:'Новичок первый месяц занимается отдельно, потом встаёт со всеми.'},
 {ot:14,do:16,imya:'Старшие',min:90,mest:12,dni:[[1,'19:00'],[3,'19:00'],[5,'12:30']],p8:4900,p12:6400,tr:'Артём',trT:'КМС, 16 лет в дзюдо. Начинал в 7.',t:'Новичок первый месяц занимается отдельно. Турниры по желанию.'}
];
// ---------- пояса: положение ФДР ПО-2025, п. 2.1 (возраст «не моложе») ----------
var PO=[
 {k:'w',ot:7,im:'Белый',c:'#F6F3EA',vin:'белый'},{k:'y',ot:8,im:'Жёлтый',c:'#EFA200',vin:'жёлтый'},{k:'o',ot:9,im:'Оранжевый',c:'#E2540A',vin:'оранжевый'},
 {k:'g',ot:10,im:'Зелёный',c:'#36A067',vin:'зелёный'},{k:'b',ot:11,im:'Синий',c:'#3D78EE',vin:'синий'},{k:'k',ot:13,im:'Коричневый',c:'#A2693D',vin:'коричневый'},{k:'c',ot:15,im:'Чёрный',c:'#141417',vin:'чёрный'}];
var FON={w:'#C3D08F',y:'#FFCF40',o:'#F68B3E',g:'#1F6B41',b:'#1B47A3',k:'#5C3720',c:'#3B3C44'}, TK={w:'#F3F0E6',y:'#EFA200',o:'#E2540A',g:'#36A067',b:'#3D78EE',k:'#A2693D',c:'#141417'};
var FOTO=[[6,'g4','Мальчик лет пяти в белом кимоно стоит в стойке'],[8,'g7','Четверо мальчиков в кимоно сидят на татами с закрытыми глазами, занятие начинается с поклона'],[10,'g9','Мальчик с жёлто-белым поясом и медалью читает свою грамоту, за спиной кто-то снимает на телефон'],[13,'g11','Две девочки в белом и синем кимоно берут захват'],[16,'g14','Подросток бросает соперника через спину на жёлтое татами']];

var let_=function(n){var d=n%10,s=n%100;return n+(d===1&&s!==11?' год':d>1&&d<5&&(s<12||s>14)?' года':' лет')};
var kLet=function(n){return n+(n%10===1&&n!==11?' года':' лет')};
var rub=function(n){return String(n).replace(/\B(?=(\d{3})+$)/g,'\u00a0')+'\u00a0₽'};
var gruppa=function(a){return GR.filter(function(g){return a>=g.ot&&a<=g.do})[0]};
var poyas=function(a){return PO.filter(function(p){return a>=p.ot}).pop()||PO[0]};
// дни коротко: «Вт и чт 17:30, сб 11:00»
function kogda(g){var m={},r=[];g.dni.forEach(function(d){(m[d[1]]=m[d[1]]||[]).push(KOR[d[0]])});for(var t in m){var a=m[t];r.push((a.length>2?a.slice(0,-1).join(', ')+' и '+a[a.length-1]:a.join(' и '))+'\u00a0'+t)}var s=r.join(', ');return s.charAt(0).toUpperCase()+s.slice(1)}
// путь: по одному поясу в год, не раньше возраста из положения
function put(a){var r=[],v=a;PO.forEach(function(p){v=Math.max(v,p.ot);r.push([p,v]);v++});return r}

var vozr=8, scena3=null, vItoge=false;

// ---------- вся страница из возраста ----------
function stav(a,otkuda){
  a=Math.min(MAX,Math.max(MIN,a));var novaya=a!==vozr||otkuda==='start';vozr=a;if(!novaya)return;
  var g=gruppa(a),p=poyas(a);
  koren.dataset.p=p.k;document.querySelector('meta[name=theme-color]').content=FON[p.k];
  document.querySelectorAll('[data-vozrast]').forEach(function(e){e.textContent=let_(a)});
  document.querySelectorAll('[data-cena]').forEach(function(e){e.textContent=rub(g.p8)});
  document.querySelectorAll('[data-shag]').forEach(function(e){e.disabled=+e.dataset.shag<0?a<=MIN:a>=MAX});
  $('poyasTekst').innerHTML=a<7?'<b>Белый пояс.</b> Первый экзамен будет в 7 лет':a===7?'<b>Белый пояс.</b> С него начинают все':'<b>'+p.im+' пояс</b> дают с '+kLet(p.ot)+'. <span>Новичок начнёт с белого</span>';
  $('otvetCena').innerHTML=g.p12?'В месяц 8 занятий <b>'+rub(g.p8)+'</b>, 12 за <b>'+rub(g.p12)+'</b>':'В месяц 8 занятий <b>'+rub(g.p8)+'</b>';
  if(byl)$('podsk').textContent='Группа «'+g.imya+'», '+g.ot+'–'+g.do+' лет, тренер '+g.tr;
  $('otvetKogda').textContent=kogda(g);
  if(scena3&&!vItoge){scena3.svet(FON[p.k]);scena3.smenit(a,TK[p.k])}else if(!scena3)kadr(a,p);
  polz.setAttribute('aria-valuenow',a);polz.setAttribute('aria-valuetext',let_(a)+', '+p.im.toLowerCase()+' пояс');
  if(!tyanut)polz.style.setProperty('--x',(a-MIN)/(MAX-MIN));
  chisla.forEach(function(e,i){e.classList.toggle('tut',i+MIN===a)});
  // то, что ниже первого экрана, дописываем, когда палец остановился
  clearTimeout(zhdem);if(tyanut)zhdem=setTimeout(function(){nizhe(a,g,p)},140);else nizhe(a,g,p);
}
var zhdem=0;
function nizhe(a,g,p){
  $('gruppaImya').textContent='Группа «'+g.imya+'»';
  $('gruppaTekst').textContent='От '+g.ot+' до '+g.do+' лет, не больше '+g.mest+' детей. '+g.t;
  $('dni').innerHTML=g.dni.map(function(d){return '<li>'+DNI[d[0]]+'<b>'+d[1]+'</b></li>'}).join('');
  $('cenaTekst').textContent='в месяц за 8 занятий по '+g.min+' минут.'+(g.p12?' За 12 занятий '+rub(g.p12)+'.':'')+' Брату или сестре скидка 15\u00a0%';
  $('trener').textContent=g.tr;$('trenerTekst').textContent=g.trT;
  // через год
  var um,zag,kg='Через год';
  if(a<6){zag='Уже не боится';um=['Мягко падает на бок и на спину','Кувыркается через плечо','Слушает тренера всё занятие'];}
  else if(a===6){zag='Белый пояс';um=['Завязывает его сам','Падает на бок, на спину и через плечо','Берёт захват и выводит из равновесия'];}
  else{zag='Жёлтый пояс';um=['6 бросков: подсечки, отхват, через бедро','4 удержания в борьбе лёжа','Уверенно падает и сразу встаёт'];}
  $('godKogda').textContent=kg+', в '+let_(a+1);$('godPoyas').textContent=zag;$('umeet').innerHTML=um.map(function(t){return '<li>'+t+'</li>'}).join('');
  var pt=put(a).slice(0,a<7?6:5);
  $('putZag').textContent=a<7?'С какого возраста дают пояса':'Начнёт с белого, дальше по поясу в год';
  $('put').innerHTML=pt.map(function(x){return '<li style="--c:'+x[0].c+'"><b>'+x[1]+'</b> лет</li>'}).join('').replace(/<b>(\d+)<\/b> лет/g,function(_,n){return '<b>'+n+'</b> '+let_(+n).split(' ')[1]});
  // фото
  var f=FOTO.filter(function(x){return a<=x[0]})[0],im=$('foto'),src='img/'+f[1]+'.webp';if(im.getAttribute('src')!==src)im.src=src;im.alt=f[2];
  // запись
  $('formaGruppa').textContent='«'+g.imya+'», '+g.tr;daty(g);
}
function kadr(a,p){var i=$('kadr'),s='cifry/'+a+'.webp';i.alt='Цифра '+a+' из белой ткани кимоно, подпоясана: '+p.vin+' пояс';if(i.getAttribute('src')===s)return;var n=new Image();n.onload=function(){if(vozr===a)i.src=s};n.src=s}

// ---------- ползунок ----------
var polz=$('polz'),tyanut=false,chisla=[],byl=false,ram=null;
for(var i=MIN;i<=MAX;i++){var e=document.createElement('span');e.textContent=i;e.style.setProperty('--i',i-MIN);$('chisla').append(e);chisla.push(e)}
function dolya(x){var r=ram,w=52;return Math.min(1,Math.max(0,(x-r.left-w/2)/(r.width-w)))}
function vedem(x){var d=dolya(x),t=MIN+d*(MAX-MIN),a=Math.round(t);polz.style.setProperty('--x',d);stav(a,'palec');if(scena3)scena3.naklon((t-a)*.5)}
function tronul(){if(byl)return;byl=true;polz.classList.remove('zovet')}
polz.addEventListener('pointerdown',function(e){if(e.button)return;tyanut=true;polz.classList.add('tyanut');koren.classList.add('vedut');polz.setPointerCapture(e.pointerId);ram=polz.getBoundingClientRect();tronul();vedem(e.clientX)});
polz.addEventListener('pointermove',function(e){if(tyanut)vedem(e.clientX)});
function otpustil(){if(!tyanut)return;tyanut=false;polz.classList.remove('tyanut');koren.classList.remove('vedut');polz.style.setProperty('--x',(vozr-MIN)/(MAX-MIN));if(scena3)scena3.naklon(0)}
['pointerup','pointercancel','lostpointercapture'].forEach(function(t){polz.addEventListener(t,otpustil)});
polz.addEventListener('keydown',function(e){var k={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1,PageUp:3,PageDown:-3}[e.key],a=e.key==='Home'?MIN:e.key==='End'?MAX:k?vozr+k:null;if(a===null)return;e.preventDefault();tronul();stav(a,'klav')});
document.addEventListener('click',function(e){var b=e.target.closest('[data-shag]');if(b){tronul();stav(vozr+ +b.dataset.shag,'shag')}});

// ---------- запись ----------
var MES=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'],vybor=null,spisok=[];
function daty(g){
  var s=new Date(),r=[];for(var d=0;d<40&&r.length<4;d++){var x=new Date(s.getFullYear(),s.getMonth(),s.getDate()+d),wd=(x.getDay()+6)%7,md=(x.getMonth()+1)*100+x.getDate();if(md>=1231||md<=108)continue; /* новогодние каникулы */g.dni.forEach(function(q){if(q[0]!==wd)return;var h=q[1].split(':'),t=new Date(x.getFullYear(),x.getMonth(),x.getDate(),+h[0],+h[1]);if(t-s>36e5&&r.length<4)r.push({t:t,v:q[1],g:g})})}
  spisok=r;vybor=null;$('daty').innerHTML=r.map(function(z,i){return '<button type="button" aria-pressed="false" data-i="'+i+'">'+slovo(z.t)+'<b>'+z.t.getDate()+' '+MES[z.t.getMonth()].slice(0,3)+', '+z.v+'</b></button>'}).join('');osh('Den','')}
function slovo(t){var s=new Date(),d=Math.round((new Date(t.getFullYear(),t.getMonth(),t.getDate())-new Date(s.getFullYear(),s.getMonth(),s.getDate()))/864e5);return d===0?'Сегодня':d===1?'Завтра':DNI[(t.getDay()+6)%7]}
$('daty').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;vybor=spisok[+b.dataset.i];[].forEach.call(this.children,function(x){x.setAttribute('aria-pressed',x===b)});osh('Den','')});
function osh(n,t){$('e'+n).textContent=t;var f=$('f'+n);if(f)f.setAttribute('aria-invalid',t?'true':'false')}
var tel=$('fTel');
function cif(v){var d=v.replace(/\D/g,'');if(d[0]==='8')d='7'+d.slice(1);if(d&&d[0]!=='7')d='7'+d;return d.slice(0,11)}
function vid(d){var r='+7';if(d.length>1)r+=' '+d.slice(1,4);if(d.length>4)r+=' '+d.slice(4,7);if(d.length>7)r+='-'+d.slice(7,9);if(d.length>9)r+='-'+d.slice(9,11);return r}
tel.addEventListener('input',function(e){var d=cif(tel.value);tel.value=d?(d==='7'&&e.inputType==='deleteContentBackward'?'':vid(d)):'';osh('Tel','')});
$('fRebenok').addEventListener('input',function(){osh('Rebenok','')});
$('forma').addEventListener('submit',function(e){
  e.preventDefault();var im=$('fRebenok').value.trim(),d=cif(tel.value),pl=[];
  if(!vybor){osh('Den','Выберите день');pl.push($('daty').firstChild)}
  if(im.length<2){osh('Rebenok','Напишите имя, чтобы тренер встретил по имени');pl.push($('fRebenok'))}
  if(d.length!==11){osh('Tel','Нужен номер целиком, 11 цифр');pl.push(tel)}
  if(pl.length){pl[0].focus();return}
  var t=vybor.t,g=vybor.g,den=t.getDate()+' '+MES[t.getMonth()];
  $('itogZag').textContent=im+', ждём '+den+' в '+vybor.v;
  $('itogTekst').textContent='Группа «'+g.imya+'», тренер '+g.tr+'. Ул. Примерная, 12, 2 этаж. Возьмите футболку, штаны без молний и воду.';
  $('klubTekst').textContent='Пробное: '+im+', '+let_(vozr)+'\n'+DNI[(t.getDay()+6)%7]+', '+den+', '+vybor.v+', «'+g.imya+'»\nТелефон '+vid(d);
  $('itogChislo').textContent=t.getDate();$('forma').hidden=true;$('itog').hidden=false;$('tgOtvet').hidden=true;$('tg').hidden=false;
  if(scena3){vItoge=true;perenos($('scenaItog'));scena3.uzel(t.getDate(),TK[poyas(vozr).k])}
  $('itog').focus({preventScroll:true});$('zapis').scrollIntoView({behavior:tiho?'auto':'smooth',block:'start'});if(innerWidth<760)setTimeout(function(){$('itog').scrollIntoView({behavior:tiho?'auto':'smooth',block:'start'})},30)});
$('tg').addEventListener('click',function(){this.hidden=true;$('tgOtvet').hidden=false});
$('eshche').addEventListener('click',function(){$('itog').hidden=true;$('forma').hidden=false;$('fRebenok').value='';vybor=null;daty(gruppa(vozr));if(scena3){vItoge=false;perenos($('scena'));scena3.ustanovit(vozr,TK[poyas(vozr).k])}$('forma').scrollIntoView({block:'start'})});

// ---------- полоса с возрастом после первого экрана ----------
// в записи возраст меняют в самой форме, поэтому там полоса уходит
if('IntersectionObserver' in window){var vV=true,vZ=false,po=function(){$('polosa').classList.toggle('vidno',!vV&&!vZ)};
  new IntersectionObserver(function(z){vV=z[z.length-1].isIntersecting;po()},{rootMargin:'-72px 0px 0px'}).observe($('vhod'));
  new IntersectionObserver(function(z){vZ=z[z.length-1].isIntersecting;po()},{rootMargin:'-10% 0px -55%'}).observe($('zapis'))}

// ---------- 3D: после текста, если телефон тянет и движение не выключено ----------
var holst,mesto,smotrim;
function perenos(k){if(mesto)mesto.classList.remove('zhivaya');mesto=k;k.append(holst);razmer();k.classList.add('zhivaya');if(smotrim){smotrim.disconnect();smotrim.observe(k)}}
function razmer(){var r=mesto.getBoundingClientRect();if(r.width)scena3.razmer(r.width,r.height,Math.min(devicePixelRatio||1,2))}
function webgl(){try{var c=document.createElement('canvas');return !!(c.getContext('webgl2'))}catch(e){return false}}
function zapusk(){
  var s=navigator.connection&&navigator.connection.saveData;
  if(tiho||s||!webgl()||/[?&]bez3d/.test(location.search))return;
  Promise.all([import('./scena.js?v=1'),fetch('dannye.json?v=1').then(function(r){if(!r.ok)throw 0;return r.json()})]).then(function(m){
    holst=document.createElement('canvas');holst.setAttribute('aria-hidden','true');
    var z=m[0].scena(holst,m[1]);scena3=z;window.__scena=z;mesto=$('scena');mesto.append(holst);razmer();var p=poyas(vozr);z.svet(FON[p.k]);z.ustanovit(vozr,TK[p.k]);mesto.classList.add('zhivaya');
    smotrim=new IntersectionObserver(function(q){z.pauza(!q[q.length-1].isIntersecting)},{rootMargin:'40px'});smotrim.observe(mesto);
    document.addEventListener('visibilitychange',function(){z.pauza(document.hidden)});
    var w=innerWidth;addEventListener('resize',function(){if(innerWidth!==w||innerWidth>760){w=innerWidth;razmer()}});
    holst.addEventListener('webglcontextlost',function(){mesto.classList.remove('zhivaya');scena3=null;kadr(vozr,poyas(vozr))});
    if(!byl)polz.classList.add('zovet');
    var pokoj=window.requestIdleCallback||function(f){return setTimeout(f,120)};(function eshche(){pokoj(function(){if(scena3&&z.zaranee())eshche()})})();
  }).catch(function(){scena3=null});
}
stav(8,'start');
if(document.readyState==='complete')zapusk();else addEventListener('load',function(){('requestIdleCallback' in window?requestIdleCallback:setTimeout)(zapusk,{timeout:600})});
})();
