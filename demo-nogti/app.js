// «Мизинец»: лак ложится под пальцем на настоящее фото, дальше тот же выбор идёт в цену, сертификат и запись
(function(){
'use strict';
var $=function(q,r){return (r||document).querySelector(q)}, $$=function(q,r){return [].slice.call((r||document).querySelectorAll(q))};
var tiho=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
var rub=function(n){return String(n).replace(/\B(?=(\d{3})+$)/g,'\u00a0')+'\u00a0₽'};
var skl=function(n,a){var d=n%10,s=n%100;return a[s>10&&s<20?2:d===1?0:d>1&&d<5?1:2]};
var chas=function(m){var h=Math.floor(m/60),k=m%60;return (h?h+' ч':'')+(h&&k?' ':'')+(k?k+' мин':'')};

/* ---------- лаки: c цвет краски, остальное цвета страницы под него ---------- */
var LAKI=[
 {n:'Вишнёвый компот',c:[128,12,38],lak:'#8e1230',na:'#ffffff',tem:'#2a0b14',sv:'#f4aebc',ten:'#8e1230'},
 {n:'Красный, и\u00a0точка',c:[214,26,36],lak:'#c9202b',na:'#ffffff',tem:'#2a0d0e',sv:'#ffaaa2',ten:'#b01822'},
 {n:'Пудра',c:[230,152,138],lak:'#eaa99b',na:'#2a1511',tem:'#331e1a',sv:'#f4c1b4',ten:'#964535'},
 {n:'Сливочное масло',c:[248,220,128],lak:'#f5da7d',na:'#2b2408',tem:'#2a250f',sv:'#f5da7d',ten:'#735900'},
 {n:'Оливка',c:[104,108,52],lak:'#626832',na:'#ffffff',tem:'#1d2110',sv:'#cdd492',ten:'#545a27'},
 {n:'Незабудка',c:[130,170,214],lak:'#8fb6de',na:'#0f1d2e',tem:'#13202f',sv:'#a9cbee',ten:'#2a5c90'},
 {n:'Кофе навынос',c:[92,52,38],lak:'#6b3e2d',na:'#ffffff',tem:'#251611',sv:'#e3baa2',ten:'#6b3e2d'},
 {n:'Молоко',c:[250,236,224],lak:'#f7ece3',na:'#2a211d',tem:'#2b2421',sv:'#f7ece3',ten:'#6b5448'}
];
var sost={lak:5,top:'gl',nog:[null,null,null,5,5,5,5,null]}; // какой лак на каком ногте
var IM=['Указательный','Средний','Безымянный','Мизинец','Средний второй руки','Безымянный второй руки','Мизинец второй руки','Указательный второй руки'];

/* ---------- краска: свет и блик сняты с фото, меняется только цвет ---------- */
var LIN=new Float32Array(256),SRG=new Uint8ClampedArray(4097),i;
for(i=0;i<256;i++){var v=i/255;LIN[i]=v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)}
for(i=0;i<=4096;i++){var u=i/4096;SRG[i]=Math.round(255*(u<=.0031308?u*12.92:1.055*Math.pow(u,1/2.4)-.055))}
var plav=function(a,b,x){x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x)};

function Nogot(k,pol,bx,kisti){ // bx: [x,y,ш,в,строка карты]
 var w=this.w=bx[2],h=this.h=bx[3];this.x=bx[0];this.y=bx[1];
 var d=function(n){return k.getImageData(pol*n,bx[4],w,h).data},s=d(0),b=d(1),m=d(2),t=kisti?d(3):null,N=w*h;
 this.sh=new Float32Array(N);this.sp=new Float32Array(N);this.m=new Uint8Array(N);this.t=new Float32Array(N);
 for(var i=0;i<N;i++){this.sh[i]=LIN[s[i*4]];this.sp[i]=LIN[b[i*4]];this.m[i]=m[i*4]<4?0:m[i*4];this.t[i]=t?t[i*4]/255:0}
 this.byl=null;this.nov=null;this.cov=null;
}
function razmyt(a,w,h,r){ // простое размытие для матового слоя
 var o=a,k,p;for(p=0;p<2;p++){var b=new Float32Array(o.length),c=new Float32Array(o.length),x,y,s,n;
  for(y=0;y<h;y++){s=0;n=0;for(x=-r;x<w;x++){if(x+r<w){s+=o[y*w+x+r];n++}if(x-r-1>=0){s-=o[y*w+x-r-1];n--}if(x>=0)b[y*w+x]=s/n}}
  for(x=0;x<w;x++){s=0;n=0;for(y=-r;y<h;y++){if(y+r<h){s+=b[(y+r)*w+x];n++}if(y-r-1>=0){s-=b[(y-r-1)*w+x];n--}if(y>=0)c[y*w+x]=s/n}}o=c}
 return o}
Nogot.prototype.kraska=function(l,top){
 var N=this.w*this.h,o=new Uint8ClampedArray(N*4),C=LAKI[l].c.map(function(c){return LIN[c]*1.02}),sh=this.sh,sp=this.sp;
 if(top==='mat'){sh=this.shm||(this.shm=razmyt(this.sh,this.w,this.h,3));sp=this.spm||(this.spm=razmyt(this.sp,this.w,this.h,9))}
 for(var i=0;i<N;i++){var a=this.m[i];if(!a)continue;
  if(top==='fr')a*=plav(.68,.725,this.t[i]);
  var s=sh[i],q=top==='mat'?sp[i]*.32:sp[i],t=Math.min(1,s*1.35),j=i*4;
  o[j]=SRG[Math.min(4096,(s*C[0]+q)*4096|0)];
  o[j+1]=SRG[Math.min(4096,(s*C[1]*(.84+.16*t)+q*.98)*4096|0)];
  o[j+2]=SRG[Math.min(4096,(s*C[2]*(.72+.28*t)+q*.95)*4096|0)];
  o[j+3]=a}
 return o};
Nogot.prototype.pokaz=function(){ // смешать прежний и новый слой по покрытию
 var N=this.w*this.h,o=this.id.data,a=this.byl,b=this.nov,c=this.cov;
 for(var i=0;i<N;i++){var j=i*4,k=c?c[i]:1,A=a?a[j+3]*(1-k):0,B=b?b[j+3]*k:0,S=A+B;
  if(!S){o[j+3]=0;continue}
  var g=c?k*(1-k)*70:0; // мокрый край мазка чуть светлее
  o[j]=((a?a[j]*A:0)+(b?b[j]*B:0))/S+g;o[j+1]=((a?a[j+1]*A:0)+(b?b[j+1]*B:0))/S+g;o[j+2]=((a?a[j+2]*A:0)+(b?b[j+2]*B:0))/S+g;o[j+3]=S}
 this.x2.putImageData(this.id,0,0)};
Nogot.prototype.holst=function(){var c=document.createElement('canvas');c.width=this.w;c.height=this.h;this.c=c;this.x2=c.getContext('2d');this.id=this.x2.createImageData(this.w,this.h);return c};
Nogot.prototype.nachat=function(l){ // новый цвет поверх того, что есть
 this.dobit();if(this.nov)this.byl=new Uint8ClampedArray(this.id.data);this.l=l;this.nov=this.kraska(l,sost.top);this.cov=new Float32Array(this.w*this.h)};
Nogot.prototype.mazok=function(x,y,r){var w=this.w,h=this.h,c=this.cov,x0=Math.max(0,x-r|0),x1=Math.min(w,x+r+1|0),y0=Math.max(0,y-r|0),y1=Math.min(h,y+r+1|0);
 for(var j=y0;j<y1;j++)for(var i=x0;i<x1;i++){var d=Math.hypot(i-x,j-y);if(d<r){var k=1-plav(r*.72,r,d);if(k>c[j*w+i])c[j*w+i]=k}}};
Nogot.prototype.razlit=function(gotovo){ // лак сам растекается от мазка до краёв
 var w=this.w,h=this.h,N=w*h,D=new Float32Array(N),i,x,y,max=0,ya=this,c0=this.cov;
 for(i=0;i<N;i++)D[i]=c0[i]>.5?0:9999;
 for(y=0;y<h;y++)for(x=0;x<w;x++){i=y*w+x;if(x)D[i]=Math.min(D[i],D[i-1]+1);if(y){D[i]=Math.min(D[i],D[i-w]+1);if(x)D[i]=Math.min(D[i],D[i-w-1]+1.41);if(x<w-1)D[i]=Math.min(D[i],D[i-w+1]+1.41)}}
 for(y=h-1;y>=0;y--)for(x=w-1;x>=0;x--){i=y*w+x;if(x<w-1)D[i]=Math.min(D[i],D[i+1]+1);if(y<h-1){D[i]=Math.min(D[i],D[i+w]+1);if(x<w-1)D[i]=Math.min(D[i],D[i+w+1]+1.41);if(x)D[i]=Math.min(D[i],D[i+w-1]+1.41)}}
 for(i=0;i<N;i++)if(this.m[i]&&D[i]>max)max=D[i];
 if(tiho||max<1){this.cov=null;this.byl=null;this.pokaz();gotovo&&gotovo();return}
 var c=new Float32Array(N),t0=0,T=200+max*2.4;this.idet=requestAnimationFrame(function f(t){t0=t0||t;var p=Math.min(1,(t-t0)/T),R=(1-Math.pow(1-p,2.2))*(max+16);
  for(var i=0;i<N;i++)c[i]=Math.max(c0[i],1-plav(R-14,R,D[i]));
  if(p<1){ya.cov=c;ya.pokaz();ya.idet=requestAnimationFrame(f)}else{ya.idet=0;ya.cov=null;ya.byl=null;ya.pokaz();gotovo&&gotovo()}})};
Nogot.prototype.dobit=function(){if(this.idet){cancelAnimationFrame(this.idet);this.idet=0}if(this.cov){this.cov=null;this.byl=null;this.pokaz()}};
Nogot.prototype.srazu=function(l){this.dobit();this.byl=null;this.cov=null;this.l=l;this.nov=l===null?null:this.kraska(l,sost.top);this.pokaz()};

/* ---------- загрузка карт ---------- */
var KR={w:1200,h:1430,pol:190,n:[[918,618,117,203,0],[631,562,127,217,203],[435,734,118,200,420],[130,1142,103,149,620],[417,638,190,154,769],[201,704,190,162,923],[82,913,164,148,1085],[857,703,62,95,1233]]};
var KM={w:1200,h:1500,pol:329,n:[[224,795,329,343,0],[438,374,323,268,343],[693,916,321,191,611],[742,529,239,195,802],[832,690,303,218,997],[78,1188,318,199,1215]]};
var KUT=[[.52,.93],[.5,.93],[.5,.93],[.72,.86],[.88,.78],[.86,.8],[.86,.78],[.4,.85]]; // где у ногтя кутикула, доли рамки
function gruz(src,ok){var im=new Image();im.onload=function(){var c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;var k=c.getContext('2d',{willReadFrequently:true});k.drawImage(im,0,0);ok(k)};im.src=src}

var foto=$('#foto'),scena=$('#scena'),NG=[],MN=[],trogal=false,palka=null;

/* ---------- палитра: типсы сделаны из ногтя с этого же фото ---------- */
function palitra(gotovo){
 var f=$('#laki'),t=new Nogot(karta1,KR.pol,KR.n[2],true);
 ochered(LAKI.map(function(l,i){return function(){
  var lb=document.createElement('label'),inp=document.createElement('input'),c=t.holst();
  inp.type='radio';inp.name='lak';inp.value=i;inp.checked=i===sost.lak;inp.setAttribute('aria-label',l.n);
  t.nov=t.kraska(i,'gl');t.pokaz();c.setAttribute('aria-hidden','true');
  lb.append(inp,c,document.createElement('i'));f.append(lb);
  inp.addEventListener('change',function(){sost.lak=i;tema();svodka()});
 }}),gotovo)}
function tema(){var l=LAKI[sost.lak],s=document.documentElement.style;
 ['lak','na','tem','sv','ten'].forEach(function(k){s.setProperty('--'+k,l[k])});
 $('#nazv').textContent=l.n;
 if(matchMedia('(hover:hover) and (pointer:fine)').matches)scena.style.setProperty('--kur','url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40"><path d="M37 1.5 25 13.5l2 2L39 3.5z" fill="#1b1412" stroke="#fff"/><path d="M24.5 13 5 29q-3 4-3 9 5 0 9-3l16.5-19z" fill="'+l.lak+'" stroke="#fff" stroke-width="1.5"/></svg>')+'") 3 37,pointer');
 $$('.nog').forEach(function(b){b.style.cursor='var(--kur)'});
}

/* тяжёлое по кусочкам, чтобы телефон не замирал */
function ochered(d,konec){(function f(){var a=d.shift();if(!a){konec&&konec();return}a();setTimeout(f,0)})()}
function perekras(){ochered(NG.map(function(n,i){return function(){if(sost.nog[i]!==null)n.srazu(sost.nog[i])}}),pokrasitDalshe)}

/* ---------- рука ---------- */
function ruka(gotovo){
 ochered(KR.n.map(function(b,i){return function(){
  var n=new Nogot(karta1,KR.pol,b,true),el=document.createElement('button');el.type='button';el.className='nog';
  el.style.cssText='left:'+b[0]/KR.w*100+'%;top:'+b[1]/KR.h*100+'%;width:'+b[2]/KR.w*100+'%;height:'+b[3]/KR.h*100+'%;z-index:'+(i===2?2:1);
  el.append(n.holst());el.dataset.i=i;n.el=el;foto.append(el);NG.push(n);
  if(i===7){el.tabIndex=-1;el.setAttribute('aria-hidden','true')}
  if(sost.nog[i]!==null)n.srazu(sost.nog[i]);
  el.addEventListener('click',function(){if(NG.length<8||Date.now()-posl<600)return;tron();sam(i)});
 }}),function(){podpisi();gotovo()})}
function podpisi(){NG.forEach(function(n,i){n.el.setAttribute('aria-label',IM[i]+': '+(sost.nog[i]===null?'без лака':LAKI[sost.nog[i]].n)+'. Накрасить')})}
function polozhit(i,l){sost.nog[i]=l;if(i===0&&sost.nog[7]!==l){sost.nog[7]=l;var s=NG[7];s.nachat(l);s.mazok(s.w*.4,s.h*.85,24);s.razlit()}podpisi();svodka()}
function sam(i,ot){if(i===7)i=0;var n=NG[i],k=ot||[KUT[i][0]*n.w,KUT[i][1]*n.h];n.nachat(sost.lak);n.mazok(k[0],k[1],26);n.pokaz();n.razlit();polozhit(i,sost.lak)}

/* палец или мышь: ногти ловим по маске, красим все, по которым провели */
var vedet=null,posl=0,mazki={};
function tochka(e){var r=foto.getBoundingClientRect();return [(e.clientX-r.left)/r.width*KR.w,(e.clientY-r.top)/r.height*KR.h]}
function pod(x,y){for(var o=[2,0,1,3,4,5,6,7],q=0;q<8;q++){var n=NG[o[q]],a=Math.round(x-n.x),b=Math.round(y-n.y);if(a>=0&&b>=0&&a<n.w&&b<n.h&&n.m[b*n.w+a]>90)return o[q]}return -1}
function kapat(x,y){var i=pod(x,y);if(i<0)return;if(i===7)i=0;var n=NG[i];if(pod(x,y)===7)return;
 if(!mazki[i]){n.nachat(sost.lak);mazki[i]=true}
 n.mazok(x-n.x,y-n.y,n.w*.36);n.pokaz()}
foto.addEventListener('pointerdown',function(e){if(NG.length<8||e.button)return;var b=e.target.closest('.nog');if(!b)return;
 vedet=e.pointerId;mazki={};tron();var p=tochka(e);kapat(p[0],p[1]);if(!Object.keys(mazki).length){vedetB=+b.dataset.i}else vedetB=-1;vedet0=p;posl=Date.now();if(e.pointerType==='mouse')e.preventDefault()});
var vedetB=-1,vedet0=null;
foto.addEventListener('pointermove',function(e){if(e.pointerId!==vedet)return;var p=tochka(e),d=Math.hypot(p[0]-vedet0[0],p[1]-vedet0[1]),s=Math.max(1,Math.ceil(d/14));
 for(var j=1;j<=s;j++)kapat(vedet0[0]+(p[0]-vedet0[0])*j/s,vedet0[1]+(p[1]-vedet0[1])*j/s);vedet0=p});
function vse(e){if(e.pointerId!==vedet)return;vedet=null;posl=Date.now();var k=Object.keys(mazki);
 if(!k.length&&vedetB>=0&&e.type==='pointerup'){sam(vedetB);return}
 k.forEach(function(i){NG[i].razlit();polozhit(+i,sost.lak)});mazki={}}
addEventListener('pointerup',vse);addEventListener('pointercancel',vse);
// жест по ногтю целиком наш: иначе браузер принимает его за прокрутку и глотает следующее касание
foto.addEventListener('touchstart',function(e){if(e.target.closest('.nog'))e.preventDefault()},{passive:false});

/* ---------- подсказка: один ноготь красится сам, потом палец ждёт на соседнем ---------- */
function tron(){if(trogal)return;trogal=true;if(palka){var p=palka;p.style.opacity=0;setTimeout(function(){p.remove()},350)}clearTimeout(taim);cancelAnimationFrame(pok);if(NG[2].cov&&!NG[2].idet){NG[2].razlit();polozhit(2,NG[2].l)}}
var taim=0,pok=0;
function podskazka(){
 palka=document.createElement('i');palka.className='palka';palka.innerHTML='<b>теперь вы</b>';palka.setAttribute('aria-hidden','true');foto.append(palka);
 var stav=function(x,y){palka.style.left=x/KR.w*100+'%';palka.style.top=y/KR.h*100+'%'};
 var zhd=function(){var n=NG[1],x=n.x+n.w*.52;stav(x,n.y+n.h*.62);palka.classList.add('zhdet');if(tiho)return;var t0=0;pok=requestAnimationFrame(function f(t){t0=t0||t;var q=(t-t0)/1000;if(trogal||q>24)return;stav(x-6*Math.sin(q*2.2),n.y+n.h*(.55+.27*Math.cos(q*2.2)));pok=requestAnimationFrame(f)})};
 if(tiho){sam(2);zhd();return}
 var n=NG[2],P=[[.5,.86],[.42,.2],[.5,.12],[.62,.5],[.7,.82],[.3,.8],[.24,.45]];stav(n.x+n.w*.5,n.y+n.h*.86);
 taim=setTimeout(function(){if(trogal)return;n.nachat(sost.lak);var t0=0,L=0,T=1500;
  pok=requestAnimationFrame(function f(t){if(trogal)return;t0=t0||t;var p=Math.min(1,(t-t0)/T);
   for(;L<=p;L+=.008){var q=L*(P.length-1),a=Math.min(P.length-2,q|0),r=q-a,x=(P[a][0]+(P[a+1][0]-P[a][0])*r)*n.w,y=(P[a][1]+(P[a+1][1]-P[a][1])*r)*n.h;n.mazok(x,y,n.w*.3);stav(n.x+x,n.y+y)}
   n.pokaz();if(p<1)pok=requestAnimationFrame(f);else{n.razlit();polozhit(2,sost.lak);taim=setTimeout(function(){if(!trogal)zhd()},500)}})},900)}

/* ---------- цена, время, слова ---------- */
function cveta(){var o={},p=[];sost.nog.forEach(function(l,i){if(l===null||i===7)return;if(!(l in o)){o[l]=0;p.push(l)}o[l]++});return {o:o,p:p}}
var IDEI={kosh:{n:'кошачий глаз',c:300,m:10},leo:{n:'леопард',c:400,m:15},gor:{n:'горошек',c:300,m:15}};
function schet(){var n=Math.max(1,cveta().p.length),d=Math.max(0,n-2),o=IDEI[sost.obraz]||{c:0,m:0};return {c:2200+d*100+(sost.top==='fr'?500:0)+o.c,m:100+d*5+(sost.top==='fr'?20:0)+o.m,n:n,d:d,o:o}}
var TOP={gl:'глянец',mat:'матовый топ',fr:'френч'};
function slova(){var q=cveta(),o=IDEI[sost.obraz],h=o?', образец «'+o.n+'»':'';if(!q.p.length)return (o?'образец «'+o.n+'», ':'')+'цвет выберете на месте';return q.p.map(function(l){return '«'+LAKI[l].n+'»'}).join(', ')+', '+TOP[sost.top]+h}
function svodka(){var s=schet();$('#cena').textContent=rub(s.c);
 $('#vrem').textContent=chas(s.m)+(s.d?', '+s.n+' '+skl(s.n,['цвет','цвета','цветов'])+' +'+s.d*100+'\u00a0₽':'')+(sost.top==='fr'?', френч +500\u00a0₽':'')+(s.o.n?', '+s.o.n+' +'+s.o.c+'\u00a0₽':'')+(!s.d&&sost.top!=='fr'&&!s.o.n?' со снятием':'');
 $('#k1 span').textContent=s.n>1?'Записаться с этими цветами':'Записаться с этим цветом';
 $('#pr-c').textContent=rub(s.c);$('#snyat').hidden=!sost.nog.some(function(l){return l!==null});
 zavtra(pereschet);pokrasitDalshe()}
function pereschet(){dni();vybor()}
$$('input[name=top]').forEach(function(r){r.addEventListener('change',function(){sost.top=r.value;perekras();svodka()})});
$('#snyat').addEventListener('click',function(){tron();sost.nog=sost.nog.map(function(){return null});NG.forEach(function(n){n.srazu(null)});podpisi();svodka()});

/* ---------- тот же лак ниже по странице: макро, сертификат, запись ---------- */
var karta1=null,karta2=null,vidno={},jd={};
function zavtra(f){clearTimeout(jd[f.name]);jd[f.name]=setTimeout(f,90)}
function pokrasitDalshe(){if(vidno.makro)zavtra(makro);if(vidno.karta)zavtra(serti);if(vidno.zapis)zavtra(mini)}
var POR=[1,2,4,5,6,3];
function makro(){if(!karta2){if(!jd.gr){jd.gr=1;gruz('img/karty-m.webp',function(k){karta2=k;ochered(KM.n.map(function(b){return function(){var n=new Nogot(k,KM.pol,b,false),c=n.holst();c.style.cssText='left:'+b[0]/KM.w*100+'%;top:'+b[1]/KM.h*100+'%;width:'+b[2]/KM.w*100+'%;height:'+b[3]/KM.h*100+'%';$('#makro').append(c);MN.push(n)}}),makro)})}return}
 var t=sost.top==='fr'?'gl':sost.top;if(MN.length<6)return;ochered(MN.map(function(n,i){return function(){var l=sost.nog[POR[i]];l=l===null?sost.lak:l;if(n.kl!==l+t){n.kl=l+t;var st=sost.top;sost.top=t;n.srazu(l);sost.top=st}}}))}
function snimok(x,W,H,sx,sy,sw){var im=$('#foto img');if(!im.complete||!im.naturalWidth)return;var k=W/sw;x.imageSmoothingQuality='high';x.clearRect(0,0,W,H);x.drawImage(im,-sx*k,-sy*k,KR.w*k,KR.h*k);[7,0,1,3,4,5,6,2].forEach(function(i){var n=NG[i];if(n&&sost.nog[i]!==null){n.idet||0;x.drawImage(n.c,(n.x-sx)*k,(n.y-sy)*k,n.w*k,n.h*k)}})}
var tips=null;
function serti(){if(znach('vid')==='lak'&&karta1){ // карта из настоящего ногтя: тот же блик, только крупно
  tips=tips||new Nogot(karta1,KR.pol,KR.n[2],true);if(!tips.c)tips.holst();var st=sost.top;tips.nov=tips.kraska(sost.lak,st==='mat'?'mat':'gl');tips.pokaz();var x=$('#kh').getContext('2d');x.save();x.imageSmoothingQuality='high';x.translate(1000,0);x.rotate(Math.PI/2);x.drawImage(tips.c,tips.w*.14,tips.h*.25,tips.w*.7,tips.h*.655,0,0,630,1000);x.restore();return}
 snimok($('#kh').getContext('2d'),1000,630,60,222,1090)}
function mini(){snimok($('#mini').getContext('2d'),360,360,170,520,700);if(innerWidth>=1000)snimok($('#mini2').getContext('2d'),720,900,60,340,850)}

/* ---------- сертификат ---------- */
var SUM={2200:'маникюр с покрытием',4900:'руки и ноги за вечер',3000:'на что захочет'};
function znach(n){var r=$('input[name='+n+']:checked');return r&&r.value}
function sertifikat(){var s=+znach('sum');$('#karta').dataset.vid=znach('vid');$('#k-sum').textContent=rub(s);$('#k-chto').textContent=SUM[s];$('#k-komu').textContent=$('#komu').value.trim()||'Маме';var o=$('#ot').value.trim();$('#k-ot').textContent=o?'от кого: '+o:'';$('#k2 span').textContent='Подарить за '+rub(s);vybor()}
$$('input[name=sum],input[name=vid]').forEach(function(r){r.addEventListener('change',function(){sertifikat();serti()})});['#komu','#ot'].forEach(function(q){$(q).addEventListener('input',sertifikat)});

/* ---------- даты: считаем руками, без разбора строк браузером ---------- */
var MES=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'],DN=['вс','пн','вт','ср','чт','пт','сб'],DNV=['в воскресенье','в понедельник','во вторник','в среду','в четверг','в пятницу','в субботу'];
var teper=function(){return window.__teper?new Date(window.__teper):new Date()};
var den=function(d,n){return new Date(d.getFullYear(),d.getMonth(),d.getDate()+n)};
var raznica=function(a,b){return Math.round((Date.UTC(b.getFullYear(),b.getMonth(),b.getDate())-Date.UTC(a.getFullYear(),a.getMonth(),a.getDate()))/864e5)};
var klyuch=function(d){return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()};
var chislo=function(d){return d.getDate()+'\u00a0'+MES[d.getMonth()]};
var vyh=function(d){var m=d.getMonth(),n=d.getDate();return (m===11&&n===31)||(m===0&&n<3)};
var KTO={rita:{n:'Рита',d:[1,2,3,4]},inga:{n:'Инга',d:[4,5,6,0]},olya:{n:'Оля',d:[2,3,4,5,6]}},CH=[600,720,840,960,1080];
var USL={man:{n:'Маникюр с покрытием'},bez:{n:'Маникюр без покрытия',c:1200,m:50},ped:{n:'Педикюр с покрытием',c:2900,m:110},oba:{n:'Руки и ноги',c:4900,m:120},snyat:{n:'Снять покрытие',c:500,m:25}};
var vrs=function(m){return Math.floor(m/60)+':'+String(m%60).padStart(2,'0')};
function zanyato(k,d,j){var x=klyuch(d)*7+j*13+(k==='rita'?3:k==='inga'?5:11);x=(x*9301+49297)%233280;return x/233280<.38}
function masteraDnya(d,j,kto,u){var a=kto==='any'?['rita','inga','olya']:[kto],t=teper(),segodnya=klyuch(d)===klyuch(t);
 if(vyh(d)||(segodnya&&CH[j]<t.getHours()*60+t.getMinutes()+60))return [];
 var dolgo=(u==='man'||u==='oba')&&schet().m>120; // длиннее двух часов: нужно и следующее окно, а в 18:00 уже не успеть
 if(u==='oba')a=['rita','inga','olya'];
 a=a.filter(function(k){return KTO[k].d.indexOf(d.getDay())>=0&&!zanyato(k,d,j)&&!(dolgo&&(j===CH.length-1||zanyato(k,d,j+1)))});
 if(u==='oba'){if(a.length<2||(kto!=='any'&&a.indexOf(kto)<0))return [];if(kto!=='any')a=[kto].concat(a.filter(function(k){return k!==kto}))}return a}
var zp={sd:0,d:null,ch:null};
function est(d){var k=znach('kto'),u=znach('usl');return CH.map(function(_,j){return masteraDnya(d,j,k,u).length>0})}
function blizh(kto){var t=teper();for(var n=0;n<40;n++){var d=den(t,n);for(var j=0;j<CH.length;j++)if(masteraDnya(d,j,kto,'man').length)return {d:d,j:j}}}
function kogda(d){var r=raznica(teper(),d);return r===0?'сегодня':r===1?'завтра':DNV[d.getDay()]+', '+chislo(d)}
function dni(){
 var t=teper(),b=$('#dni'),pusto=true;b.textContent='';
 if(zp.d===null||!est(zp.d).some(Boolean)){var f=null;for(var n=0;n<42&&!f;n++){var q=den(t,n);if(est(q).some(Boolean))f=q}zp.d=f;zp.ch=null;zp.sd=f&&raznica(t,f)>=14?14*Math.floor(raznica(t,f)/14):zp.sd&&f&&raznica(t,f)<zp.sd?0:zp.sd}
 for(var i=0;i<14;i++){var d=den(t,zp.sd+i),l=document.createElement('label'),r=document.createElement('input'),s=document.createElement('span'),m=document.createElement('small');
  r.type='radio';r.name='den';r.value=klyuch(d);r.disabled=!est(d).some(Boolean);r.checked=!!zp.d&&klyuch(d)===klyuch(zp.d);
  r.setAttribute('aria-label',DN[d.getDay()]+', '+chislo(d)+(r.disabled?', мест нет':''));m.textContent=DN[d.getDay()];s.append(m,String(d.getDate()));l.append(r,s);b.append(l);
  (function(d){r.addEventListener('change',function(){zp.d=d;zp.ch=null;chasy();vybor()})})(d)}
 $('#pozzhe').textContent=zp.sd?'Вернуться к ближайшим':'Следующие две недели';
 var a=den(t,zp.sd),z=den(t,zp.sd+13);$('.dni legend').textContent='День, '+(a.getMonth()===z.getMonth()?a.getDate():chislo(a))+' – '+chislo(z);
 chasy()}
function chasy(){var b=$('#chasy');b.textContent='';if(!zp.d)return;var e=est(zp.d);if(zp.ch===null||!e[zp.ch])zp.ch=e.indexOf(true);
 CH.forEach(function(m,j){var l=document.createElement('label'),r=document.createElement('input'),s=document.createElement('span');r.type='radio';r.name='chas';r.value=j;r.disabled=!e[j];r.checked=j===zp.ch;s.textContent=vrs(m);l.append(r,s);b.append(l);r.addEventListener('change',function(){zp.ch=j;vybor()})})}
$('#pozzhe').addEventListener('click',function(){zp.sd=zp.sd?0:14;var t=teper();for(var i=0;i<14;i++){var d=den(t,zp.sd+i);if(est(d).some(Boolean)){zp.d=d;zp.ch=null;break}}dni();vybor()});

function dannye(){var u=znach('usl'),q=USL[u],s=schet(),c=u==='oba'?q.c+s.c-2200:q.c||s.c,m=u==='oba'?Math.max(q.m,s.m):q.m||s.m,k=znach('kto'),kt=zp.d&&zp.ch>=0?masteraDnya(zp.d,zp.ch,k,u):[];return {u:u,n:q.n,c:c,m:m,kto:u==='oba'&&kt.length>1?KTO[kt[0]].n+' и '+KTO[kt[1]].n:kt.length?KTO[kt[0]].n:'',s:zp.ch>=0?CH[zp.ch]:0}}
function vybor(){
 var dar=znach('rezh')==='dar',t=$('#vybor-t');t.textContent='';$('#ch-sebe').hidden=dar;
 var st=function(tg,tx,k){var e=document.createElement(tg);e.textContent=tx;if(k)e.className=k;t.append(e)};
 if(dar){var s=+znach('sum');st('b','Сертификат: '+SUM[s]);st('span',rub(s),'stoit');t.append(document.createElement('br'));st('span','Кому: '+($('#komu').value.trim()||'Маме'));$('#k3 span').textContent='Заказать за '+rub(s);$('#pr-t').textContent='Записаться';return}
 var d=dannye();st('b',d.n);st('span',rub(d.c),'stoit');t.append(document.createElement('br'));
 st('span',(d.u==='man'||d.u==='oba'?slova()+'. ':'')+(zp.d?kogda(zp.d).replace(/^./,function(a){return a.toUpperCase()})+' с '+vrs(d.s)+' до '+vrs(d.s+d.m)+', '+d.kto:''));
 $('#k3 span').textContent=zp.d?'Занять '+kogda(zp.d)+', '+vrs(d.s):'Записаться';
 if(zp.d)$('#napom-d').textContent=chislo(den(zp.d,21))+', одним сообщением';
}
$$('input[name=usl],input[name=kto]').forEach(function(r){r.addEventListener('change',function(){dni();vybor()})});
$$('input[name=rezh]').forEach(function(r){r.addEventListener('change',vybor)});
var otm=function(n,v){var r=$('input[name='+n+'][value='+v+']');if(r)r.checked=true};
$$('.lenta button').forEach(function(b){b.addEventListener('click',function(){sost.obraz=sost.obraz===b.dataset.o?null:b.dataset.o;$$('.lenta button').forEach(function(x){x.setAttribute('aria-pressed',x.dataset.o===sost.obraz)});otm('usl','man');svodka()})});
$$('#spisok a,.lenta a').forEach(function(a){a.addEventListener('click',function(){otm('rezh','sebe');if(a.dataset.u==='fr'){otm('usl','man');otm('top','fr');sost.top='fr';perekras();svodka()}else otm('usl',a.dataset.u);dni();vybor()})});
$$('.mastera a').forEach(function(a){a.addEventListener('click',function(){otm('rezh','sebe');otm('kto',a.dataset.m);dni();vybor()})});
$('#k1').addEventListener('click',function(){otm('rezh','sebe');otm('usl','man');dni();vybor()});
$('#k2').addEventListener('click',function(){otm('rezh','dar');vybor()});
$$('.v-zapis,.prilip').forEach(function(a){a.addEventListener('click',function(){otm('rezh','sebe');vybor()})});

/* телефон: +7 900 123-45-67 */
var tel=$('#tel');
function cifry(){var c=tel.value.replace(/\D/g,'');if(c[0]==='8')c='7'+c.slice(1);if(c&&c[0]!=='7')c='7'+c;return c.slice(0,11)}
tel.addEventListener('input',function(e){if(e.inputType&&e.inputType.indexOf('delete')===0)return;var c=cifry();if(!c)return;var o='+7';if(c.length>1)o+=' '+c.slice(1,4);if(c.length>4)o+=' '+c.slice(4,7);if(c.length>7)o+='-'+c.slice(7,9);if(c.length>9)o+='-'+c.slice(9,11);tel.value=o});
function oshibka(q,o,ploho){$(o).hidden=!ploho;if(ploho)$(q).setAttribute('aria-invalid','true');else $(q).removeAttribute('aria-invalid')}

$('#forma').addEventListener('submit',function(e){e.preventDefault();
 var im=$('#imya').value.trim(),p1=!im,p2=cifry().length!==11,p3=!$('#sogl').checked;
 oshibka('#imya','#o-imya',p1);oshibka('#tel','#o-tel',p2);oshibka('#sogl','#o-sogl',p3);
 if(p1||p2||p3){$(p1?'#imya':p2?'#tel':'#sogl').focus();return}
 var dar=znach('rezh')==='dar',s=[],g=$('#g-tekst');
 if(dar){var c=+znach('sum');$('#g-zag').textContent=im+', подарок почти готов';g.textContent='Пришлём сертификат картинкой на этот номер, как только он оплачен. Останется не проболтаться.';
  s=['Новый сертификат',rub(c)+', '+SUM[c],'','Кому: '+($('#komu').value.trim()||'Маме'),$('#ot').value.trim()?'От кого: '+$('#ot').value.trim():null,'Вид: '+{ruka:'рука',lak:'лак',vosem:'восьмёрка'}[znach('vid')]+', цвет «'+LAKI[sost.lak].n+'»','','Покупает: '+im+', '+tel.value]}
 else{var d=dannye();$('#g-zag').textContent=im+', ждём вас '+kogda(zp.d);g.textContent='С '+vrs(d.s)+' до '+vrs(d.s+d.m)+', угол Крестовой и Стоялой, вторая дверь во дворе. Нужный лак уже будет стоять на столе.';
  s=['Новая запись',im+', '+tel.value,'',DN[zp.d.getDay()]+', '+chislo(zp.d)+', '+vrs(d.s)+' – '+vrs(d.s+d.m)+', '+d.kto,d.n+', '+rub(d.c)];
  if(d.u==='man'||d.u==='oba'){var q=cveta();if(q.p.length){s.push('Лак: '+q.p.map(function(l){return '«'+LAKI[l].n+'»'}).join(', ')+', '+TOP[sost.top]);if(q.p.length>1)s.push('По пальцам, как на картинке')}else s.push('Цвет выберет на месте');if(IDEI[sost.obraz])s.push('Образец с фото: '+IDEI[sost.obraz].n)}
  if($('#molcha').checked)s.push('Просит: посидеть молча');if($('#napom').checked)s.push('Напомнить '+chislo(den(zp.d,21)))}
 $('#g-soob').textContent=s.filter(function(x){return x!==null}).filter(function(x,i,a){return x||(a[i-1]&&i<a.length-1)}).join('\n');
 snimok($('#g-foto').getContext('2d'),720,480,90,470,1000);$('#g-foto').hidden=dar||!sost.nog.some(function(l){return l!==null})||(znach('usl')!=='man'&&znach('usl')!=='oba');
 $('#forma').hidden=true;$('#gotovo').hidden=false;$('#gotovo').focus({preventScroll:true});$('#zapis').scrollIntoView({behavior:tiho?'auto':'smooth'});$('#prilip').classList.add('net')});
$('#zanovo').addEventListener('click',function(){$('#gotovo').hidden=true;$('#forma').hidden=false;$('#zapis').scrollIntoView()});

/* ---------- живые мелочи: дата на пакете, до 8 Марта, ближайшее окно мастера ---------- */
(function(){var t=teper(),v=t.getHours()<11?den(t,-1):t,d2=function(n){return String(n).padStart(2,'0')};while(vyh(v))v=den(v,-1);
 $('#data-paketa').textContent=d2(v.getDate())+'.'+d2(v.getMonth()+1)+'.'+String(v.getFullYear()).slice(2);
 var g=new Date(t.getFullYear(),2,8);if(raznica(t,g)<0)g=new Date(t.getFullYear()+1,2,8);var n=raznica(t,g);
 $('#do8').textContent=n===0?' Сегодня ещё успеете.':n<100?' Осталось '+n+' '+skl(n,['день','дня','дней'])+'.':'';
 $$('.kogda').forEach(function(p){var b=blizh(p.dataset.m);if(b)p.textContent='Свободна '+kogda(b.d)+' в\u00a0'+vrs(CH[b.j])})})();

/* нижняя кнопка: появляется после первого экрана, прячется у записи и подвала */
var pr=$('#prilip');pr.hidden=false;pr.classList.add('net');
if('IntersectionObserver' in window){
 var vk={verh:1};var ob=new IntersectionObserver(function(a){a.forEach(function(e){vk[e.target.id||e.target.className]=e.isIntersecting});pr.classList.toggle('net',!!(vk.verh||vk.zapis||vk.podval))},{rootMargin:'0px 0px -10% 0px'});
 [$('#verh'),$('#zapis'),$('.podval')].forEach(function(x){ob.observe(x)});
 var ob2=new IntersectionObserver(function(a){a.forEach(function(e){if(e.isIntersecting){vidno[e.target.id]=true;({makro:makro,karta:serti,zapis:mini})[e.target.id]();ob2.unobserve(e.target)}})},{rootMargin:'1100px'});
 ob2.observe($('#makro'));ob2.observe($('#karta'));ob2.observe($('#zapis'));
}else{vidno={makro:1,karta:1,zapis:1};pokrasitDalshe()}

$('#k3').type='submit';dni();sertifikat();vybor();
gruz('img/karty.webp',function(k){karta1=k;tema();
 palitra(function(){ruka(function(){svodka();var im=$('#foto img'),go=function(){pokrasitDalshe();podskazka()};if(im.complete)go();else im.addEventListener('load',go)})})});
})();
