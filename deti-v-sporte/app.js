/* 1. Лента на ковре. 2. Готовое сообщение клубу. Данные никуда не уходят: человек отправляет сообщение сам. */
(function(){
'use strict';
var tiho=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Лента ---------- */
var kov=document.getElementById('kovyor'), cv=document.getElementById('lenta'), g=cv.getContext('2d'),
    sch=document.getElementById('schyot'), sama=document.getElementById('sama');
var W=0,H=0,D=1, T=[], hx=0,hy=0, tx=0,ty=0, t=0, figura='zmejka', figT=0, vedyot=false, dlina=1200, shir=22, vidno=true, posl=0, cvet=0;
var CVETA=[['#74CA09','#0249C5','#1C9FE0'],['#FF7BA8','#7A2BC4','#E8447E'],['#FFC629','#0B8F6A','#74CA09']];
var SHAG=4;

function razmer(){
  var r=kov.getBoundingClientRect(); if(!r.width) return;
  D=Math.min(devicePixelRatio||1,2); W=r.width; H=r.height; cv.width=Math.round(W*D); cv.height=Math.round(H*D);
  dlina=Math.min(2300,Math.max(1150,(W+H)*1.75)); shir=Math.max(17,Math.min(30,W*.038));
}
/* Куда идёт палочка: змейка слева направо, спираль обратно, снова змейка */
function put(f,s){
  var pr=s*s*(3-2*s), a=H*.25, l=W*.13, p=W*.80;
  if(f==='zmejka') return [l+(p-l)*s, H*.39+Math.sin(s*Math.PI*2*5)*a*(.75+.25*Math.sin(s*Math.PI)), 3.6];
  if(f==='spiral'){var u=s*Math.PI*2*5, R=Math.min(H*.25,W*.2); return [p-(p-l-R)*s*.92-Math.cos(u)*R*.55+R*.2, H*.4+Math.sin(u)*R, 3.9]}
  return [l+(p-l)*pr,H*.45,2];
}
function shag(dt){
  if(!vedyot){
    var L=put(figura,0)[2]; figT+=dt/L;
    if(figT>=1){figT=0; figura=figura==='zmejka'?'spiral':'zmejka'}
    var q=put(figura,figT); tx=q[0]; ty=q[1];
  }
  var k=1-Math.pow(vedyot?.000002:.00002,dt); hx+=(tx-hx)*k; hy+=(ty-hy)*k;
  var z=T[0], d=z?Math.hypot(hx-z.x,hy-z.y):99;
  if(d>=SHAG){var n=Math.min(60,Math.floor(d/SHAG)), x0=z?z.x:hx, y0=z?z.y:hy; if(!z) n=1;
    for(var i=1;i<=n;i++) T.unshift({x:x0+(hx-x0)*i/n,y:y0+(hy-y0)*i/n,v:0,t:0});
  }
  /* лента не висит на месте: медленно опускается и чуть плывёт */
  for(var j=0;j<T.length;j++){var o=T[j]; o.t+=dt; o.v+=(H*.055-o.v)*dt*.9; o.y+=o.v*dt; o.x+=Math.sin(o.y*.012+t*.9+j*.01)*dt*5}
  var s=0,m=1; for(;m<T.length;m++){s+=Math.hypot(T[m].x-T[m-1].x,T[m].y-T[m-1].y); if(s>dlina) break}
  T.length=Math.min(T.length,m); t+=dt;
}
function smes(a,b,k){k=Math.max(0,Math.min(1,k)); var f=function(h,i){return parseInt(h.substr(i,2),16)};
  return 'rgb('+[1,3,5].map(function(i){return Math.round(f(a,i)*(1-k)+f(b,i)*k)}).join(',')+')'}
function risuj(){
  g.setTransform(D,0,0,D,0,0); g.clearRect(0,0,W,H);
  var n=T.length; if(n<8) return;
  var C=CVETA[cvet], P=[{x:hx,y:hy}], i;
  for(i=0;i<n;i++) P.push(T[i]);
  /* сглаживание, чтобы не было углов от пальца */
  for(var r=0;r<5;r++) for(i=1;i<P.length-1;i++) P[i]={x:(P[i-1].x+P[i].x*2+P[i+1].x)/4,y:(P[i-1].y+P[i].y*2+P[i+1].y)/4};
  n=P.length; var A=[];
  for(i=0;i<n;i++){
    var u=-1.02+Math.sin(i*.008-t*.35)*.38, w=shir*.5*(i>n-26?.55+.45*(n-i)/26:1), ux=Math.cos(u)*w, uy=Math.sin(u)*w;
    A.push([P[i].x-ux,P[i].y-uy,P[i].x+ux,P[i].y+uy,u]);
  }
  /* тень на ковре */
  g.fillStyle='rgba(13,27,62,.075)'; var dx=shir*.7, dy=shir*1.5;
  for(i=0;i<n-1;i++){var a=A[i],b=A[i+1]; g.beginPath(); g.moveTo(a[0]+dx,a[1]+dy); g.lineTo(a[2]+dx,a[3]+dy); g.lineTo(b[2]+dx,b[3]+dy); g.lineTo(b[0]+dx,b[1]+dy); g.fill()}
  /* сама лента: лицо и изнанка разного цвета, на сгибах видна вторая сторона */
  for(i=n-2;i>=0;i--){
    a=A[i]; b=A[i+1]; var ax=P[i+1].x-P[i].x, ay=P[i+1].y-P[i].y, l=Math.hypot(ax,ay)||1, sn=(ax*Math.sin(a[4])-ay*Math.cos(a[4]))/l, s=Math.abs(sn), k=i/n;
    var c=sn>0?smes(C[2],C[0],.15+s*.95-k*.25):smes(C[1],C[2],(s-.45)*.55+k*.2);
    g.fillStyle=c; g.strokeStyle=c; g.lineWidth=.9; g.lineJoin='round';
    g.beginPath(); g.moveTo(a[0],a[1]); g.lineTo(a[2],a[3]); g.lineTo(b[2],b[3]); g.lineTo(b[0],b[1]); g.closePath(); g.fill(); g.stroke();
  }
  /* палочка */
  var vx=T[9]?hx-T[9].x:0, ug=1.05-Math.max(-.5,Math.min(.5,vx*.012)), Lp=Math.max(58,W*.1);
  g.lineCap='round'; g.strokeStyle='#0D1B3E'; g.lineWidth=5; g.beginPath(); g.moveTo(hx,hy); g.lineTo(hx+Math.cos(ug)*Lp,hy+Math.sin(ug)*Lp); g.stroke();
  g.strokeStyle=C[0]; g.lineWidth=7; g.beginPath(); g.moveTo(hx+Math.cos(ug)*Lp*.72,hy+Math.sin(ug)*Lp*.72); g.lineTo(hx+Math.cos(ug)*Lp,hy+Math.sin(ug)*Lp); g.stroke();
}
function kadr(ts){
  if(!vidno||document.hidden||(tiho&&!vedyot)){posl=0; requestAnimationFrame(kadr); return}
  var dt=posl?Math.min(.04,(ts-posl)/1000):.016; posl=ts; shag(dt); risuj(); requestAnimationFrame(kadr);
}
function progon(sek){for(var i=0;i<sek*60;i++) shag(1/60)}
function nachalo(f,s){T=[]; figura=f; figT=0; var q=put(f,0); hx=tx=q[0]; hy=ty=q[1]; progon(s)}

/* Счёт волн и кругов, как в правилах: змейка от 4 волн, спираль от 4 кругов */
var ekz=null, volny=0, povorot=0, uP=null, pX=0,pY=0, gotovo=false, itogT=0;
function sbros(){ekz=null; volny=0; povorot=0; uP=null; gotovo=false; nadpis('Ведите вверх и вниз','Нужно 4 волны, как на соревнованиях. Счёт пойдёт сам.')}
function nadpis(a,b){sch.firstElementChild.textContent=a; sch.lastElementChild.textContent=b}
function slovo(n){return n===1?'волна':n<5?'волны':'волн'}
function schitat(x,y){
  if(ekz===null){ekz={y:y,n:0}; pX=x; pY=y; return}
  var dx=x-pX, dy=y-pY; if(Math.hypot(dx,dy)<7) return;
  var u=Math.atan2(dy,dx); if(uP!==null){var d=u-uP; while(d>Math.PI)d-=2*Math.PI; while(d<-Math.PI)d+=2*Math.PI; if(Math.abs(d)<2.4) povorot+=d} uP=u; pX=x; pY=y;
  var por=Math.max(22,H*.07);
  if(ekz.n>0&&y>ekz.y)ekz.y=y; if(ekz.n<0&&y<ekz.y)ekz.y=y;
  if(ekz.n>=0&&ekz.y-y>por){if(ekz.n>0)volny+=.5; ekz={y:y,n:-1}} else if(ekz.n<=0&&y-ekz.y>por){if(ekz.n<0)volny+=.5; ekz={y:y,n:1}}
  if(gotovo) return;
  var kr=Math.floor(Math.abs(povorot)/6.283), v=Math.floor(volny+.5);
  if(kr>=2){ if(kr>=4) zachyot('Спираль засчитана','Четыре круга подряд. И новый цвет ленты за это.'); else nadpis('Спираль: '+kr+' из 4','Продолжайте круги, не останавливайтесь.') }
  else if(v>=4&&Math.abs(povorot)<9) zachyot('Змейка засчитана','Четыре волны подряд. И новый цвет ленты за это.');
  else if(v>=1) nadpis(v+' '+slovo(v)+' из 4','Ещё: вверх и вниз, ровно и не останавливаясь.');
}
function zachyot(a,b){gotovo=true; itogT=Date.now(); nadpis(a,b); cvet=(cvet+1)%CVETA.length}
function kuda(e){var r=cv.getBoundingClientRect(), pal=e.pointerType!=='mouse'; tx=Math.max(0,Math.min(W,e.clientX-r.left-(pal?22:0))); ty=Math.max(0,Math.min(H,e.clientY-r.top-(pal?46:0)))}
var pauza;
function vzyat(e){clearTimeout(pauza); if(!vedyot){vedyot=true; sbros()} else if(gotovo&&Date.now()-itogT>4500) sbros(); kuda(e); schitat(tx,ty)}
function moya(){return sama.getAttribute('aria-pressed')==='true'}
var mysh=matchMedia('(hover: hover) and (pointer: fine)').matches;
function obychno(){if(mysh) nadpis('Проведите мышкой по ковру','Лента пойдёт за вами. Змейку на соревнованиях засчитывают от 4\u00a0волн.'); else nadpis('Дайте телефон дочке','Пусть нарисует лентой змейку: на соревнованиях её засчитывают от 4\u00a0волн.')}
function otpustit(){clearTimeout(pauza); pauza=setTimeout(function(){if(!vedyot)return; vedyot=false; figT=0; figura='zmejka'; if(!moya()) obychno()},2600)}
kov.addEventListener('pointermove',function(e){if(e.pointerType==='mouse'){vzyat(e); otpustit()} else if(moya()) vzyat(e)});
kov.addEventListener('pointerdown',function(e){if(e.pointerType!=='mouse'&&moya()){vedyot=true; sbros(); vzyat(e)}});
kov.addEventListener('click',function(){if(!mysh&&!moya()) sama.click()});
['pointerup','pointercancel','pointerleave'].forEach(function(n){kov.addEventListener(n,otpustit)});
sama.addEventListener('click',function(){
  var on=sama.getAttribute('aria-pressed')!=='true'; sama.setAttribute('aria-pressed',on); kov.classList.toggle('moya',on);
  if(on){sbros(); kov.scrollIntoView({block:'center',behavior:tiho?'auto':'smooth'})} else {obychno(); vedyot=false}
});
[].forEach.call(document.querySelectorAll('[data-figura]'),function(b){b.addEventListener('click',function(){
  var f=b.dataset.figura; vedyot=false; clearTimeout(pauza); figura=f; figT=0;
  nadpis(f==='zmejka'?'Это змейка':'Это спираль',f==='zmejka'?'Палочка ходит вверх и вниз, волны одной высоты и близко друг к другу.':'Палочка рисует круги одного размера, один за другим, не меньше четырёх.');
  if(tiho){nachalo(f,put(f,0)[2]*.93); risuj()}
  if(innerWidth<=860) kov.scrollIntoView({block:'center',behavior:tiho?'auto':'smooth'});
})});
function start(){razmer(); if(!W) return; kov.classList.add('zhivo'); nachalo('zmejka',3.35); risuj();
  if('IntersectionObserver' in window) new IntersectionObserver(function(z){vidno=z[0].isIntersecting; if(!vidno&&moya()) sama.click()}).observe(kov); obychno(); requestAnimationFrame(kadr)}
var staraya=0; addEventListener('resize',function(){var r=kov.getBoundingClientRect(); if(Math.abs(r.width-W)<2&&Math.abs(r.height-H)<90) return; razmer(); nachalo('zmejka',3.35); risuj()});
start();

/* ---------- Готовое сообщение ---------- */
var S={vozrast:'',rajon:'',opyt:''}, elT=document.getElementById('tekst'), tg=document.getElementById('v-tg'), vk=document.getElementById('v-vk'), posle=document.getElementById('posle'), or=document.getElementById('orientir');
var ORI={3:'Берём с\u00a03\u00a0лет. Официальные соревнования по правилам начинаются с\u00a06, так что время спокойно начать есть.',4:'До официальных соревнований ещё два года: по правилам они начинаются с 6 лет.',5:'Через год можно будет выйти на официальные соревнования: по правилам они начинаются с 6 лет.',
  6:'На соревнованиях это самая младшая группа: девочки 6–7 лет.',7:'На соревнованиях это самая младшая группа: девочки 6–7 лет.',8:'На соревнованиях у восьмилетних своя отдельная группа.',9:'На соревнованиях у девятилетних своя отдельная группа.',10:'Напишите, занималась ли дочка раньше: тренер подскажет, в какую группу прийти.'};
function let_(n){return n==='10'?'10 лет или больше':n+(n<5?' года':' лет')}
function tekst(){
  var s='Здравствуйте! Хотим на художественную гимнастику.';
  if(S.vozrast) s+=' Дочке '+let_(S.vozrast)+'.';
  if(S.opyt) s+=' '+S.opyt;
  if(S.rajon) s+=' Удобнее всего '+(S.rajon==='Центр'?'в центре':S.rajon==='Эжва'?'в Эжве':'на Орбите')+'.';
  return s+' Подскажите, пожалуйста, адрес зала, дни занятий и когда можно прийти в первый раз?';
}
function obnovit(){var s=tekst(); elT.textContent=s; tg.href='https://t.me/nataly_u16?text='+encodeURIComponent(s); posle.classList.remove('gotovo'); posle.textContent='Сообщение отправляете вы сами из своей переписки. Страница ничего не сохраняет.'}
['vozrast','rajon','opyt'].forEach(function(k){
  var R=document.getElementById(k); R.addEventListener('click',function(e){
    var b=e.target.closest('button'); if(!b) return; var on=b.getAttribute('aria-pressed')!=='true';
    [].forEach.call(R.children,function(x){x.setAttribute('aria-pressed',on&&x===b)}); S[k]=on?b.dataset.v:'';
    if(k==='vozrast') or.textContent=ORI[S.vozrast||3]; obnovit();
  });
});
vk.addEventListener('click',function(){
  var s=tekst(), ok=function(){posle.classList.add('gotovo'); posle.textContent='Текст скопирован. В переписке с клубом вставьте его и отправьте.'};
  function zap(){var a=document.createElement('textarea'); a.value=s; a.style.position='fixed'; a.style.opacity=0; document.body.appendChild(a); a.select(); try{if(document.execCommand('copy'))ok()}catch(e){} a.remove()}
  if(navigator.clipboard&&isSecureContext) navigator.clipboard.writeText(s).then(ok,zap); else zap();
});
obnovit();

/* Кнопка внизу телефона: видна между первым экраном и подвалом, но не над формой */
var lip=document.getElementById('lipkaya');
if('IntersectionObserver' in window){var vid={}, io=new IntersectionObserver(function(z){z.forEach(function(x){vid[x.target.id||x.target.className]=x.isIntersecting}); lip.classList.toggle('vidna',!vid.geroj&&!vid.zapis&&!vid.podval)},{rootMargin:'-72px 0px -72px 0px'});
  ['.geroj','.zapis','.podval'].forEach(function(q){io.observe(document.querySelector(q))})}
/* для снимка картинки-превью */
window.__lenta=function(f,s){tiho=true; vidno=false; razmer(); nachalo(f,s); risuj()};
})();
