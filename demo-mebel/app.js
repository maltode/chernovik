// Вровень: рулетка, цена, срок, сообщение мастеру. Сцена грузится отдельно (scena.js).
(function(){
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const kom=$('#komnata'),cv=$('#cv'),lenta=$('#lenta'),rS=$('#rShir'),rV=$('#rVys');
// Цены для примера: ₽ за м² фасада, дни изготовления
const FAS={dub:['дуб, ЛДСП',3900,14,'плита с рисунком дерева'],belyj:['белый, плёнка',5900,17,'МДФ в матовой плёнке'],grafit:['графит, плёнка',5900,17,'МДФ в матовой плёнке'],tuman:['«туман», эмаль',12000,26,'красим в любой цвет'],kirpich:['«кирпич», эмаль',12000,26,'красим в любой цвет'],oreh:['орех, шпон',16000,30,'слой настоящего дерева']};
const TIP={shtanga:'штанга',polki:'полки',yash:'штанга и 3 ящика'};
let trogal=false;
const S={vid:'s',verh:1,ko:Array(40).fill(false),razm:{s:[240,250],k:[300,250]},W:240,H:250,G:60,kuh:'',fas:'dub',tipy:['shtanga','yash','polki','shtanga','polki'],otkr:[false,false,false,false,false],sec:0};
let scena=null,cw=0,ch=0,vid=null;
const tiho=matchMedia('(prefers-reduced-motion:reduce)').matches;
const rub=n=>String(n).replace(/\B(?=(\d{3})+$)/g,'\u00a0')+'\u00a0₽';
const slovo=(n,a,b,c)=>{const d=n%10,s=n%100;return n+'\u00a0'+(d===1&&s!==11?a:d>1&&d<5&&(s<12||s>14)?b:c)};

// Как шкаф делится: дверца до 50 см, дверцы парами; три дверцы только у узкого
function raskroj(){
  const W=S.W/100,x0=.02,sh=W-.04,n=(k=>k>3&&k%2?k+1:k)(Math.max(2,Math.ceil(sh/.5-1e-6))),w=sh/n,dveri=[],secs=[],centry=[];
  let i=0,k=0;while(i<n){const m=(n-i===3&&n%2)?2:Math.min(2,n-i);secs.push({w:w*m+(i===0?.02:0),t:S.tipy[k]});centry.push(x0+w*(i+m/2));
    for(let j=0;j<m;j++)dveri.push({a:x0+w*(i+j),b:x0+w*(i+j+1),petlya:m===1?'r':(j?'r':'l'),sec:k});i+=m;k++}
  return{W,H:S.H/100,G:S.G/100,n,w,dveri,secs,centry,antr:S.H>240?2.12:0}
}
function schet(r){
  const f=FAS[S.fas],m2=r.W*r.H;let nap=0;
  r.secs.forEach(s=>nap+=s.t==='yash'?3*3000+700+600:s.t==='polki'?6*600:700+1200);
  if(r.antr)nap+=r.secs.length*1500;
  const cena=Math.round((r.W*8500*r.H/2.5*(S.G<60?.88:1)+m2*f[1]+nap+r.W*3000+12000)/500)*500;
  const izg=f[2]+Math.max(0,Math.round((r.W-2)*1.5)),sb=r.W>3?2:1;
  return{cena,izg,sb,dnej:4+izg+sb}
}

// ===== Прямая кухня от стены до стены =====
// ₽ за метр: открытые прайсы мастерских 24 000–58 000 (Тюмень) и от 50 000 (bmf1.ru); эмаль и шпон прикинуты
const PM={dub:45000,belyj:52000,grafit:52000,tuman:72000,kirpich:72000,oreh:88000};
const IMK={hol:'холодильник',posuda:'посудомойка 60',mojka:'мойка',yash:'ящики',plita:'плита',shkaf:'шкаф'};
function kuhnya(){
  const W=S.W/100,H=S.H/100,ho=S.W>=230,x0=.04,mod=[],fronts=[],verh=[];let x=x0,id=0;
  let ost=W-.08-(ho?.65:0);const bol=ost-1.2>=.7,pos=ho&&ost-1.8>=.7,sm=bol?.6:.5,sp=bol?.6:.45;ost-=sm+sp+(pos?.6:0);
  const pr=Math.max(.25,Math.min(.6,ost*.4)),me=ost-pr,add=(t,q)=>{mod.push({t,a:x,b:x+q});x+=q};
  if(ho){add('hol',.63);x+=.02}const levo=x;
  if(pos)add('posuda',.6);add('mojka',sm);if(me>.9){add('yash',me/2);add('shkaf',me/2)}else add('yash',me);add('plita',sp);add('shkaf',pr);
  const top=S.verh?H-.02:Math.min(2.22,H-.02),holH=Math.min(2,H-.1);
  const F=(a,b,y0,y1,z,p,r,sec,v,niz)=>fronts.push({a,b,y0,y1,z,p,r,sec,v,niz});
  const dver=(a,b,y0,y1,z,sec,niz,kr)=>{if(b-a>.505){const c=(a+b)/2;F(a,c,y0,y1,z,'l','v',sec,0,niz);F(c,b,y0,y1,z,'r','v',sec,0,niz)}else F(a,b,y0,y1,z,kr||'l','v',sec,0,niz)};
  mod.forEach((m,i)=>{const {t,a,b}=m,z=-.04,kr=i===mod.length-1?'r':'l';
    if(t==='mojka')dver(a,b,.104,.858,z,id++,true,kr);
    if(t==='posuda')F(a,b,.104,.858,z,'x','h',39,0,true);
    if(t==='yash')[[.7,.858,.16],[.402,.7,.27],[.104,.402,.38]].forEach(([p,q,v])=>F(a,b,p,q,z,'n','h',id++,v));
    if(t==='plita')F(a,b,.104,.264,z,'n','h',id++,.3);
    if(t==='shkaf'){if(b-a<=.3)F(a,b,.104,.858,z,'n','h',id++,.38);else dver(a,b,.104,.858,z,id++,true,kr)}});
  const ryad=(m,y0,kr)=>{const r=top-1.5>.95?[[y0,2.2],[2.2,top]]:[[y0,top]];r.forEach(([p,q])=>{verh.push({a:m.a,b:m.b,y0:p,y1:q,vyt:m.t==='plita'});dver(m.a,m.b,p,q-.002,-.29,id++,false,kr)})};
  mod.forEach((m,i)=>{if(m.t==='hol'){if(top-holH>.17){verh.push({a:m.a,b:m.b,y0:holH+.05,y1:top,hol:true});dver(m.a,m.b,holH+.05,top-.002,-.04,id++,false)}}else ryad(m,m.t==='plita'?1.62:1.5,i===mod.length-1?'r':'l')});
  return{W,H,G:.6,mod,fronts,verh,top,holH,levo,ho,pos,me,pr,sp,n:id}
}
const ras=()=>S.vid==='k'?kuhnya():raskroj();
const zaMetr=r=>PM[S.fas]+Math.max(0,Math.round((r.top-2.22)*46))*500; // выше обычных 222 см: 230 ₽ за каждый сантиметр
function schetK(r){const izg=FAS[S.fas][2]+4+Math.max(0,Math.round((r.W-2)*1.5)),sb=r.W>2.4?2:1;return{cena:Math.round(r.W*zaMetr(r)/500)*500,izg,sb,dnej:4+izg+sb}}
const spisokK=r=>r.mod.map(m=>IMK[m.t]+(m.t==='hol'||m.t==='posuda'?'':'\u00a0'+Math.round((m.b-m.a)*100))).join(', ');
function sovetK(r){const t=[`Слева направо: ${spisokK(r)} см. Между мойкой и плитой ${Math.round(r.me*100)}\u00a0см стола.`];if(!r.ho)t.push('Холодильник встаёт отдельно, вместе с ним нужно от 230\u00a0см.');return t.join(' ')}
function ploskijK(c,r){
  const X=v=>px(vid,v),Y=v=>py(vid,v),R=(f,a,b,y0,y1)=>{c.fillStyle=f;c.fillRect(X(a),Y(y1),X(b)-X(a),Y(y0)-Y(y1))},sv=/belyj|dub|oreh/.test(S.fas)?'#33393a':'#e6e2d8';
  R('#dedbd1',r.levo,r.W,.9,1.62);R('#1b1e1f',r.levo,r.W-.02,0,.1);
  r.fronts.forEach((f,i)=>{const x=X(f.a)+.7,w=X(f.b)-X(f.a)-1.4,y=Y(f.y1)+.7,h=Y(f.y0)-Y(f.y1)-1.4;c.fillStyle='#15100b';c.fillRect(x-.7,y-.7,w+1.4,h+1.4);
    if(S.ko[f.sec]&&f.p!=='x'){c.fillStyle='#cfc2aa';c.fillRect(x,y,w,h);c.fillStyle='#8d7f66';c.fillRect(x,y+h/2,w,2);return}
    c.fillStyle=CV[S.fas];c.fillRect(x,y,w,h);const p=plitka[S.fas];if(p)c.drawImage(p,(i%3)*.12*p.width,0,p.width*.7,p.height*Math.min(1,(f.y1-f.y0)/2.5+.1),x,y,w,h);
    c.fillStyle=/oreh|kirpich|grafit/.test(S.fas)?'#c79a4b':'#1b1f20';if(f.r==='h')c.fillRect(x+w*.25,y+4,w*.5,2);else c.fillRect(f.p==='l'?x+w-5:x+3,f.niz?y+5:y+h-5-Math.min(26,h*.5),2,Math.min(26,h*.5))});
  R(sv,r.levo,r.W,.86,.9);const o=t=>r.mod.find(m=>m.t===t),p=o('plita'),m=o('mojka'),h=o('hol');
  R('#0f1112',p.a+.01,p.b-.01,.27,.85);R('#c3c9ca',p.a+.05,p.b-.05,.69,.71);R('#c3c9ca',p.a,p.b,1.57,1.62);R('#0f1112',p.a+.03,p.b-.03,.9,.915);
  const k=(m.a+m.b)/2;R('#aab1b2',k-.012,k+.012,.9,1.2);R('#aab1b2',k-.012,k+.12,1.18,1.2);if(h){R('#b9bfc0',h.a+.01,h.b-.01,.02,r.holH);R('#1b1e1f',h.a+.01,h.b-.01,.72,.73)}
}
// Вид на стену в метрах: левый край ниши стоит на месте, широкую нишу отодвигаем
function vidDlya(W){
  const tel=cw<1200,ml=tel?46:cw*.12,min=3.62*cw/ch,V=Math.max(min,tel?1.69+.86*W:4.15*cw/(cw-540-ml));
  const Vh=V*ch/cw,T=3.15+Math.max(0,Vh-3.62)*.35;return{L:-ml/cw*V,R:V-ml/cw*V,T,B:T-Vh,V}
}
const px=(v,x)=>(x-v.L)/v.V*cw,py=(v,y)=>(v.T-y)/(v.T-v.B)*ch;
function shirinaPoPx(x){let a=.8,b=4;for(let i=0;i<22;i++){const m=(a+b)/2;px(vidDlya(m),m)<x?a=m:b=m}return Math.round((a+b)*50)}

// Простой плоский шкаф: пока настоящий не загрузился или телефон не умеет 3D
const plitka={};['dub','oreh','pol'].forEach(k=>{const i=new Image;i.onload=()=>{plitka[k]=i;if(!vidno3d())plan()};i.src='tex/'+k+'.webp'});
const CV={belyj:'#dcd8cd',tuman:'#5c7b94',kirpich:'#96391f',grafit:'#2f3436',dub:'#a9865c',oreh:'#5a3a26'};
const vidno3d=()=>kom.classList.contains('est');
function ploskij(c,r){
  const X=v=>px(vid,v),Y=v=>py(vid,v),yP=Y(r.H),yN=Y(0);
  c.fillStyle='#e9ebe6';c.fillRect(0,0,cw,yP);c.fillStyle='#124e44';c.fillRect(0,yP,cw,yN-yP);c.fillStyle='#d8d6cc';c.fillRect(0,yN-7,cw,7);
  if(plitka.pol){c.save();c.beginPath();c.rect(0,yN,cw,ch-yN);c.clip();for(let x=0;x<cw;x+=260)c.drawImage(plitka.pol,x,yN,260,150),c.drawImage(plitka.pol,x,yN+150,260,150);c.restore()}else{c.fillStyle='#8f6f4b';c.fillRect(0,yN,cw,ch-yN)}
  if(S.vid==='k'){ploskijK(c,r);return}
  c.fillStyle='#15100b';c.fillRect(X(0),yP,X(r.W)-X(0),yN-yP);
  const V=r.antr?[[.08,2.1],[2.12,r.H-.02]]:[[.08,r.H-.02]];
  r.dveri.forEach((d,i)=>V.forEach(([a,b],e)=>{const x=X(d.a)+.8,w=X(d.b)-X(d.a)-1.6,y=Y(b),h=Y(a)-Y(b)-1.2;
    if(S.otkr[d.sec]){c.fillStyle='#cfc2aa';c.fillRect(x-1,y,w+2,h);c.fillStyle='#8d7f66';const t=r.secs[d.sec].t;if(!e)for(let k=1;k<7;k++)if(t==='polki'||(t==='yash'&&k>4))c.fillRect(x-1,y+h*k/7,w+2,2.5);if(!e&&t!=='polki'){c.fillStyle='#24282a';c.fillRect(x-1,y+10,w+2,3)}return}
    c.fillStyle=CV[S.fas];c.fillRect(x,y,w,h);const p=plitka[S.fas];if(p)c.drawImage(p,(i%3)*.12*p.width,0,p.width*.7,p.height*Math.min(1,(b-a)/2.5),x,y,w,h);
    const g=c.createLinearGradient(x,y,x,y+h);g.addColorStop(0,'rgba(10,8,4,.28)');g.addColorStop(.12,'rgba(10,8,4,.06)');g.addColorStop(1,'rgba(10,8,4,.16)');c.fillStyle=g;c.fillRect(x,y,w,h);
    const m=X(.014)-X(0);c.fillStyle=/oreh|kirpich|grafit/.test(S.fas)?'#c79a4b':'#1b1f20';c.fillRect(d.petlya==='l'?x+w-m*2.6:x+m*1.6,e?Y(a+.21):Y(1.52),Math.max(2,m),e?Y(0)-Y(.16):Y(0)-Y(.8))}));
}
function rulka(r){ // жёлтая лента поверх комнаты
  const d=Math.min(devicePixelRatio||1,2);if(lenta.width!==Math.round(cw*d)||lenta.height!==Math.round(ch*d)){lenta.width=Math.round(cw*d);lenta.height=Math.round(ch*d)}
  const c=lenta.getContext('2d');c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,cw,ch);
  if(!vidno3d()&&(trogal||kom.classList.contains('bez3d')))ploskij(c,r);
  const T=24,sm=px(vid,.01)-px(vid,0),x0=px(vid,0),x1=px(vid,r.W),y0=py(vid,0),yv=py(vid,r.H);
  const Y=Math.min(ch-46,y0+34),X=x0-26;
  const polosa=(len,shag)=>{ // рисуем вдоль оси x от 0
    c.save();c.shadowColor='rgba(6,14,13,.5)';c.shadowBlur=9;c.shadowOffsetY=5;const g=c.createLinearGradient(0,0,0,T);g.addColorStop(0,'#e3a900');g.addColorStop(.3,'#ffd34d');g.addColorStop(.7,'#ffc61a');g.addColorStop(1,'#cf9700');c.fillStyle=g;c.fillRect(0,0,len,T);c.restore();
    c.fillStyle='#14211f';const mel=shag>=2.2?1:shag>=1?2:5;
    for(let i=0;i*shag<=len+.1;i+=mel){const h=i%10===0?11:i%5===0?8:5;c.fillRect(i*shag-.5,0,i%10===0?1.4:.8,h)}
    c.font='700 12px Fin,sans-serif';c.textAlign='center';const cif=shag*10<26?(shag*10<14?50:20):10;
    for(let i=cif;i*shag<len-42;i+=cif)c.fillText(i,i*shag,T-3);
    c.fillStyle='#aeb7b4';c.fillRect(-3,-3,5,T+8)};
  c.save();c.translate(x0,Y);polosa(x1-x0,sm);c.restore();
  c.save();c.translate(X+T/2,y0);c.rotate(-Math.PI/2);c.translate(0,-T/2);polosa(y0-yv,sm);c.restore();
  // выноски к краям ниши
  c.strokeStyle='rgba(255,198,26,.95)';c.lineWidth=1.5;c.setLineDash([3,4]);c.beginPath();c.moveTo(x1,Y);c.lineTo(x1,y0-6);c.moveTo(X+T,yv+.5);c.lineTo(x0,yv+.5);c.stroke();c.setLineDash([]);
  rS.style.transform=`translate(${x1+4}px,${Y+T/2}px)`;rV.style.transform=`translate(${Math.max(34,X+T/2)}px,${Math.max(30,yv)}px)`;
}
let bylo={};
function sovet(r){
  const t=[`${slovo(r.n,'дверца','дверцы','дверец')} по\u00a0${Math.round(r.w*100)}\u00a0см, ${slovo(r.secs.length,'секция','секции','секций')}.`];
  if(r.antr)t.push('Выше 240\u00a0см делаем антресоль: слишком длинную дверцу может повести.');
  else if(r.w*2>.8)t.push('Полка длиннее 80\u00a0см: берём плиту толще, чтобы не прогнулась.');
  if(S.G<60)t.push('При глубине 45\u00a0см вешалки висят лицом к вам.');
  return t.join(' ')}
function vnutri(r){return r.secs.length>1?'Секции слева направо: '+r.secs.map(s=>TIP[s.t]).join('; '):'Внутри: '+TIP[r.secs[0].t]}
function obnov(){
  const kuh=S.vid==='k',r=ras(),c=kuh?schetK(r):schet(r);if(!kuh&&S.sec>=r.secs.length)S.sec=r.secs.length-1;vid=vidDlya(r.W);
  $('#chto').textContent=kuh?'Кухня':'Шкаф';$('#chto2').textContent=kuh?'Ваша кухня':'Ваш шкаф';$('#cenaPod').textContent=kuh?`примерно, ${rub(zaMetr(r))} за метр`:'примерно';
  $('#verhGr').hidden=$('#otdelno').hidden=$('#vCene').hidden=!kuh;$('#glub').hidden=$('#vnutri').hidden=kuh;$$('[data-vid]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.vid===S.vid));$$('#verhGr button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.v===S.verh));rS.setAttribute('aria-valuemin',kuh?160:80);
  $('#cena').textContent=rub(c.cena);$('#srok').textContent=slovo(c.dnej,'день','дня','дней');
  $('#fasImya').textContent=FAS[S.fas][0];$('#fasPoyas').textContent=FAS[S.fas][3];$$('#glub button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.g===S.G));$('#oW').textContent=S.W;$('#oH').textContent=S.H;
  rS.firstChild.textContent=S.W;rV.firstChild.textContent=S.H;rS.setAttribute('aria-valuenow',S.W);rV.setAttribute('aria-valuenow',S.H);
  $('#sovet').textContent=kuh?sovetK(r):sovet(r);
  if(!kuh)$('#vnutriZag').textContent=r.secs.length>1?`Что внутри ${S.sec+1}-й секции слева`:'Что внутри';if(!kuh)$$('#vnutri button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===r.secs[S.sec].t));
  const est=kuh?S.ko.slice(0,r.n).some(Boolean):S.otkr.slice(0,r.secs.length).some(Boolean);$('#otkr').textContent=est?'Закрыть дверцы':'Открыть дверцы';$('#otkr').setAttribute('aria-pressed',est);
  $('#tekst').textContent=S.kuh?`Здравствуйте! Хочу кухню, как на фото: ${S.kuh}. ${$('#svoe').hidden?'Размеры и фото комнаты пришлю следом.':'Фото комнаты прикладываю.'} Когда можно на замер?`:kuh?`Здравствуйте! Хочу прямую кухню ${S.W} см, потолок ${S.H} см, верхние шкафы ${S.verh?'до потолка':'обычные'}. Фасады: ${FAS[S.fas][0]}. Слева направо: ${spisokK(r)} см. На сайте вышло примерно ${rub(c.cena)} (${rub(zaMetr(r))} за метр, без техники и плитки) и ${slovo(c.dnej,'день','дня','дней')}. ${$('#svoe').hidden?'Фото комнаты пришлю следом.':'Фото комнаты прикладываю.'} Когда можно на замер?`:`Здравствуйте! Хочу шкаф в нишу ${S.W} на ${S.H} см, глубина ${S.G}. Фасады: ${FAS[S.fas][0]}. ${vnutri(r)}. На сайте вышло примерно ${rub(c.cena)} и ${slovo(c.dnej,'день','дня','дней')}. ${$('#svoe').hidden?'Фото комнаты пришлю следом.':'Фото комнаты прикладываю.'} Когда можно на замер?`;
  $('#dniVsego').textContent=slovo(c.dnej,'день','дня','дней');$('#dIzg').textContent=`Дни 5–${4+c.izg}`;$('#dSb').textContent=c.sb>1?`Дни ${5+c.izg}–${c.dnej}`:`День ${c.dnej}`;$('#dSb').parentNode.dataset.d=5+c.izg;
  $('#dSbT').textContent=(c.sb>1?'Собираем за два дня':'Собираем за день')+', пыль и коробки увозим. Вторая половина оплаты.';
  $('#dIzgT').textContent=(/эмаль/.test(FAS[S.fas][0])?'Пилим, красим в несколько слоёв, даём эмали высохнуть.':/шпон/.test(FAS[S.fas][0])?'Подбираем рисунок шпона, клеим, покрываем лаком.':'Пилим, клеим кромку, сверлим.')+' Раз в неделю присылаем фото из цеха.';
  if(cw){rulka(r);if(scena)scena.stav(kuh?{tip:'k',...r,fas:S.fas,otkr:S.ko,vid}:{tip:'s',W:r.W,H:r.H,G:r.G,secs:r.secs,dveri:r.dveri,centry:r.centry,antr:r.antr,fas:S.fas,otkr:S.otkr.slice(0,r.secs.length),vid})}
  posnim();return r}
let zh=0;const plan=()=>{if(!zh)zh=requestAnimationFrame(()=>{zh=0;obnov()})};
const zazh=(v,a,b)=>Math.max(a,Math.min(b,v));
function stav(k,v){S.kuh='';S[k]=zazh(Math.round(v),k==='W'?(S.vid==='k'?160:80):210,k==='W'?400:300);trogal=true;plan()}

// снимок для сообщения: когда рука отпустила
let ts=0;function posnim(){clearTimeout(ts);if(S.kuh)return;ts=setTimeout(()=>{if(tyanet||!cw)return;if(scena)scena.kadr();else if(!kom.classList.contains('bez3d'))return;const r=ras(),d=scena?cv.width/cw:lenta.width/cw,y0=Math.max(0,py(vid,r.H)-34),q=$('#snimok').getBoundingClientRect(),b=q.width/(q.height||280),sh=Math.min(cw,Math.max(px(vid,r.W)-px(vid,0)+90,(ch-y0)*b)),x0=Math.max(0,Math.min(cw-sh,(px(vid,0)+px(vid,r.W)-sh)/2)),x1=x0+sh,k=document.createElement('canvas');k.width=(x1-x0)*d;k.height=(ch-y0)*d;const c=k.getContext('2d');c.fillStyle='#e9ebe6';c.fillRect(0,0,k.width,k.height);const l=lenta.width/cw;if(scena)c.drawImage(cv,x0*d,y0*d,k.width,k.height,0,0,k.width,k.height);c.drawImage(lenta,x0*l,y0*l,(x1-x0)*l,(ch-y0)*l,0,0,k.width,k.height);$('#snimok').src=k.toDataURL('image/jpeg',.82)},700)}

// палец
let tyanet=null;
function ruchka(el,os){
  let sm=0;
  el.addEventListener('pointerdown',e=>{el.setPointerCapture(e.pointerId);const b=kom.getBoundingClientRect(),r=ras();tyanet=os;sm=os==='W'?e.clientX-b.left-px(vid,r.W):e.clientY-b.top-py(vid,r.H);e.preventDefault()});
  el.addEventListener('pointermove',e=>{if(tyanet!==os||!el.hasPointerCapture(e.pointerId))return;const b=kom.getBoundingClientRect();
    if(os==='W')stav('W',shirinaPoPx(e.clientX-b.left-sm));else{const y=e.clientY-b.top-sm;stav('H',(vid.T-y/ch*(vid.T-vid.B))*100)}});
  const k=()=>{if(tyanet){tyanet=null;posnim()}};el.addEventListener('pointerup',k);el.addEventListener('pointercancel',k);
  el.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1,PageUp:10,PageDown:-10}[e.key];if(d){e.preventDefault();stav(os,S[os]+d*(e.shiftKey?10:1))}else if(e.key==='Home'||e.key==='End'){e.preventDefault();stav(os,e.key==='Home'?0:999)}});
}
kom.classList.add('zhiv');ruchka(rS,'W');ruchka(rV,'H');
// нажатие на дверцу открывает секцию
kom.addEventListener('click',e=>{if(e.target.closest('button'))return;const b=kom.getBoundingClientRect(),x=vid.L+(e.clientX-b.left)/cw*vid.V,y=vid.T-(e.clientY-b.top)/ch*(vid.T-vid.B),r=ras();
  if(S.vid==='k'){const D=Math.max(4.2,vid.V*1.22),cx=vid.L+vid.V*.56,na=(v,c,z)=>c+(v-c)*(D-z)/D,f=r.fronts.find(f=>{const X=na(x,cx,f.z),Y=na(y,1.5,f.z);return f.p!=='x'&&X>=f.a&&X<=f.b&&Y>=f.y0&&Y<=f.y1});if(f){S.ko[f.sec]=!S.ko[f.sec];plan()}return}
  if(x<0||x>r.W||y<0||y>r.H)return;const d=r.dveri.find(d=>x<=d.b)||r.dveri[r.n-1];S.sec=d.sec;S.otkr[d.sec]=!S.otkr[d.sec];plan()});
$('#otkr').onclick=()=>{if(S.vid==='k'){const e=S.ko.some(Boolean);S.ko=S.ko.map(()=>!e);plan();return}const n=raskroj().secs.length,e=S.otkr.slice(0,n).some(Boolean);S.otkr=S.otkr.map(()=>!e);plan()};
$('#fasady').onchange=e=>{S.fas=e.target.value;S.kuh='';plan()};
// переключатель «Шкаф / Кухня»: у каждого свои размеры
function pokaz(v){if(v===S.vid)return;S.razm[S.vid]=[S.W,S.H];S.vid=v;[S.W,S.H]=S.razm[v];S.kuh='';trogal=true}
$$('[data-vid]').forEach(b=>b.onclick=()=>{pokaz(b.dataset.vid);obnov()});
$$('#verhGr button').forEach(b=>b.onclick=()=>{S.verh=+b.dataset.v;S.kuh='';plan()});
$$('#glub button').forEach(b=>b.onclick=()=>{S.G=+b.dataset.g;S.kuh='';plan()});
// «Хочу такую кухню»: в сообщение идёт фото кухни вместо шкафа
$$('.hochu').forEach(b=>b.onclick=()=>{S.kuh=b.dataset.k;$('#snimok').src=b.closest('figure').querySelector('img').src;obnov();$('#foto').scrollIntoView({behavior:tiho?'auto':'smooth'})});
$$('[data-p]').forEach(b=>b.onclick=()=>{$('#kontOtvet').textContent=b.dataset.p});
$('.pult .kn').onclick=()=>{S.kuh='';obnov()};
$$('[data-sh]').forEach(b=>b.onclick=()=>stav(b.dataset.sh,S[b.dataset.sh]+ +b.dataset.d));
$$('#vnutri button').forEach(b=>b.onclick=()=>{S.tipy[S.sec]=b.dataset.t;S.otkr[S.sec]=true;plan()});
$$('.tak[data-f]').forEach(b=>b.onclick=()=>{pokaz('s');S.kuh='';S.fas=b.dataset.f;S.W=+b.dataset.w;S.otkr=S.otkr.map(()=>!!+b.dataset.o);$(`#fasady [value=${S.fas}]`).checked=true;obnov();$('#verh').scrollIntoView({behavior:tiho?'auto':'smooth'})});
// сообщение: в примере никуда не уходит
$$('[data-m]').forEach(b=>b.onclick=()=>{$('#otvet').textContent=`Пример: сообщение не отправлено. На настоящем сайте откроется ${b.dataset.m} мастера с этим текстом, а снимок шкафа и фото комнаты придут ему через бота.`});
$('#fajl').onchange=e=>{const f=e.target.files[0];if(!f)return;const i=$('#svoe');if(i.src)URL.revokeObjectURL(i.src);i.src=URL.createObjectURL(f);i.hidden=false;$('#fajlT').textContent='Фото добавлено, заменить';obnov()};

function izmer(){const b=kom.getBoundingClientRect();if(!b.width)return;cw=b.width;ch=b.height;if(scena)scena.razmer(cw,ch,dpr);obnov()}
let dpr=Math.min(devicePixelRatio||1,2);
new ResizeObserver(izmer).observe(kom);izmer();
document.fonts&&document.fonts.ready.then(()=>obnov());

// сцена: после первого экрана
function est3d(){try{const c=document.createElement('canvas');return !!(c.getContext('webgl2'))}catch(e){return false}}
function gruzim(){
  if(!est3d()){kom.classList.add('bez3d');obnov();return}
  $('#gruz').hidden=false;const s=document.createElement('script');s.src='scena.js';
  s.onerror=()=>{$('#gruz').hidden=true;kom.classList.add('bez3d');obnov()};
  s.onload=()=>{try{const slab=(navigator.hardwareConcurrency||8)<=4||(navigator.deviceMemory||8)<=3;if(slab)dpr=Math.min(dpr,1.5);
    scena=window.Scena(cv,{put:'tex/',tiho,slab,shiroko:cw>=1200,gotovo(){$('#gruz').hidden=true;kom.classList.add('est');obnov()}});scena.razmer(cw,ch,dpr);obnov()}
    catch(e){scena=null;$('#gruz').hidden=true;kom.classList.add('bez3d');obnov();console.warn('3D нет: '+e.message)}};
  document.head.append(s)}
if(document.readyState==='complete')setTimeout(gruzim,60);else addEventListener('load',()=>setTimeout(gruzim,60));
window.__v={S,stav,pokaz,obnov,kuhnya,schetK,get scena(){return scena},raskroj,schet,px,py,get vid(){return vid}};
})();
