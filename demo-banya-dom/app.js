// «Тёплый груз»: пример сайта. Производитель вымышленный, цены для примера.
(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const zazh=(v,a,b)=>Math.max(a,Math.min(b,v)),okr=(v,k)=>Math.round(v/k)*k;
const NB='\u00a0',rub=n=>Math.round(n).toLocaleString('ru-RU').replace(/\s/g,NB)+NB+'₽',m1=v=>v.toFixed(1).replace('.',',').replace(',0','');
const slovo=(n,a,b,c)=>{const d=n%10,h=n%100;return n+NB+(d===1&&h!==11?a:d>1&&d<5&&(h<12||h>14)?b:c)};

// ===== ЦЕНЫ: среднее открытых прайсов на 23.12.2026 (таблица в отчёте 480) =====
const FORMY={
  b:{imya:'бочка',min:200,max:600,cena:{2:207,3:252,4:300,5:355,6:409},stena:'стенка 45 мм'},
  k:{imya:'квадро',min:200,max:600,cena:{2:216,3:282,4:349,5:410,6:467},stena:'стенка 45 мм'},
  d:{imya:'с крышей',min:300,max:800,cena:{3:338,4:367,5:401,6:434,7:485,8:560},stena:'брус 90 на 140 мм'}};
const OKNA={m:['50 на 50 см',0],b:['80 на 100 см',15000],p:['150 на 70 см',40000]};
const PECHI={p:['дровяная стальная',0,92],s:['дровяная со стеклом и камнями',38000,190,'Доплата за печь со стеклом'],e:['электрическая',12000,70,'Доплата за электропечь']};
const DEREVO={el:['ель без краски','#ffffff'],med:['мёд','#f3b06a'],oreh:['орех','#b87446'],mor:['мореный дуб','#7d5a49'],grafit:['графит','#5f666e'],ajs:['айсберг','#c6d3da']};
const KROVLYA={zel:['зелёная','#4f7a5a'],kor:['коричневая','#8a5a43'],kra:['красная','#a8493a'],ser:['серая','#79828c']};
const DVOR=90000; // сборка на участке, если не проехать (sparom.ru)

const S={f:'k',L:550,m:1,o:1,ter:1,vhod:'t',okno:'b',pech:'p',cvet:'med',krov:'zel',par:null,mo:null,razrez:false,dvor:1,sbor:false};
let scena=null,ctx={};

// ===== геометрия снаружи: общая для сцены, схемы и веса =====
function razm(s){
  if(s.f==='d'){const y0=.36,yW=y0+14*.14,kon=.46;return{R:1.15,y0,yF:y0+.07,kon,sv:1.25,zM:1.2,zPoY:()=>1.15,yTr:yW+kon+.55,yKry:z=>yW+kon-kon*Math.abs(z)/1.15+.05}}
  const kv=s.f==='k',R=kv?1.13:1.1,n=kv?4.4:2,yc=(kv?.27:.30)+R,yF=yc-(kv?.98:.86);
  const zp=y=>{const q=Math.min(1,Math.abs(y-yc)/R);return R*Math.pow(1-Math.pow(q,n),1/n)};
  let per=0,pr=null;for(let i=0;i<=400;i++){const t=i/400*2*Math.PI,c=Math.cos(t),q=Math.sin(t),e=R/Math.pow(Math.pow(Math.abs(c),n)+Math.pow(Math.abs(q),n),1/n),p=[c*e,q*e];if(pr)per+=Math.hypot(p[0]-pr[0],p[1]-pr[1]);pr=p}
  return{R,n,yc,yF,per,zM:R,zPoY:zp,zT:zp(yF-.04)>R*.99?R-.05:R-.05,zF:zp(yF)-.05,yKr:yc+(kv?.62:.60),yBok:yc+(kv?.6:.48),yTr:yc+R+.62,yKry:z=>yc+R*Math.pow(1-Math.pow(Math.min(1,Math.abs(z)/R),n),1/n)}}

// ===== раскладка: комнаты появляются, когда хватает длины =====
const MIN={p:1.5,m:.9,o:1.2};
function rasklad(){
  const kr=S.f==='d',L=S.L/100;let ter=S.ter,m=S.m,o=S.o;
  const tep=()=>kr?L-(ter?1:0):L-.1-(ter?1:.12),nado=()=>MIN.p+(m?MIN.m:0)+(o?MIN.o:0);
  // уходят по очереди: сначала терраса, потом комната отдыха, потом моечная
  if(tep()<nado()&&ter)ter=0;if(tep()<nado()&&o)o=0;if(tep()<nado()&&m)m=0;
  const T=tep(),komn=[];
  if(!m&&!o)komn.push({t:'p',l:T});
  else{let p,q;const ost=(m?MIN.m:0)+(o?MIN.o:0);p=zazh(S.par??T*(m&&o?.5:.6),MIN.p,Math.min(T-ost,3.2));
    if(m&&o){q=zazh(S.mo??(T-p)*.42,MIN.m,Math.min(T-p-MIN.o,2.2));komn.push({t:'p',l:p},{t:'m',l:q},{t:'o',l:T-p-q})}else komn.push({t:'p',l:p},{t:m?'m':'o',l:T-p})}
  const lp=komn[0].l,lezh=lp<2.08?1:2,sid=lp<2.08?3:lp<2.75?4:6;
  return{f:S.f,L,ter:!!ter,komn,lezh,sid,vhod:komn.length>1?S.vhod:'t',okno:S.okno,pech:S.pech,razrez:S.razrez,maxL:FORMY[S.f].max/100,cv:DEREVO[S.cvet][1],kv:KROVLYA[S.krov][1],net:{m:S.m&&!m,o:S.o&&!o,t:S.ter&&!ter}}}
const KIM={p:'парная',m:'моечная',o:'отдых'},KIMP={p:'парная',m:'моечная',o:'комната отдыха'};

// ===== цена, срок, вес =====
function schet(r){
  const F=FORMY[r.f],c=F.cena,a=Math.floor(r.L),b=Math.min(a+1,F.max/100),baza=(c[a]+(c[b]-c[a])*(r.L-a))*1000,kr=r.f==='d',st=[];
  st.push([`Баня ${F.imya}, ${m1(r.L)} м`,okr(baza,1000),F.stena+', полки, печь с баком, вентиляция, свет, крыша']);
  const est=t=>r.komn.some(k=>k.t===t);
  if(est('m')&&!kr)st.push(['Моечная с поддоном и сливом',19000]);
  if(est('o')&&est('m')&&!kr)st.push(['Перегородка с дверью в комнату отдыха',7000]);
  if(r.ter)st.push(kr?['Терраса вместо тёплого метра',-12000]:['Терраса 1 м',15000]);
  if(r.vhod==='b')st.push(['Вход сбоку',10000]);
  if(OKNA[r.okno][1])st.push([`Окно ${OKNA[r.okno][0]}`,OKNA[r.okno][1]]);
  if(PECHI[r.pech][1])st.push([PECHI[r.pech][3],PECHI[r.pech][1]]);
  st.push(['Покраска и цвет крыши',0]);
  st.push(S.sbor?['Сборка на участке, без крана',DVOR]:['Доставка до 500 км и кран',0]);const iD=st.length-1;
  const cena=st.reduce((q,x)=>q+x[1],0),dnej=Math.round(8+r.L*1.4+(r.pech==='s'?1:0)+(r.vhod==='b'?1:0)+(kr?1:0)+(S.sbor?3:0));
  // вес: объём дерева × 480 кг/м³, плюс печь, крыша, камни
  const H=razm(r),v=kr?2*(r.L-(r.ter?1:0)+2.1)*1.96*.09+(r.komn.length-1)*2.1*2*.05+2*(r.L+2)*.1*.15+r.L*2.3*.047+r.L*2.7*.03+r.L*.09+.25:H.per*r.L*.045*(r.ter?.96:1)+(r.komn.length+1)*3.5*.045+r.L*1.6*.03+.16+.05*r.L;
  const ves=v*480*1.1+PECHI[r.pech][2]+r.L*(kr?2.7*12:3*9)+(kr?r.L*2.3*2*2.5:0);
  const w=okr(ves,50),tyazh=vylet(w)<r.L/2+.5; // с кузова баню снимают за её половину длины
  if(tyazh&&!S.sbor)st[iD]=['Доставка до 500 км',0,'большой кран отдельно, посчитаем по фото подъезда'];
  return{st,cena,dnej,ves:w,tyazh}}

// вылет крана по весу: KS1256N, 6600 кг на 2,5 м, 2000 на 6, 550 на 12, 300 на 16,2
const KRAN=[[2.5,6600],[6,2000],[12,550],[16.2,300]];
function vylet(kg){kg*=1.1;if(kg>=KRAN[0][1])return KRAN[0][0];for(let i=0;i<3;i++){const [r0,q0]=KRAN[i],[r1,q1]=KRAN[i+1];if(kg>=q1){const t=Math.log(q0/kg)/Math.log(q0/q1);return r0*Math.pow(r1/r0,t)}}return 16.2}

// ===== вид =====
const kom=$('#scena'),cv=$('#cv'),les=$('#les'),par=$('#par'),ruch=$('#ruch'),podp=$('#komnaty');
let W=0,H=0,shir=false;
function vidRazm(){const b=kom.getBoundingClientRect();W=b.width;H=b.height;shir=innerWidth>=900;
  if(scena){const p=shir?{l:36,r:$('#pult').offsetWidth+52,...pol()}:{l:S.razrez?12:16,r:S.razrez?34:16,...pol()};scena.razmer(W,H,p,Math.min(devicePixelRatio||1,shir?(ctx.slab?1:1.75):(ctx.slab?1.25:2)))}}
const pol=()=>shir?{t:S.razrez?90:Math.min(300,H*.27),b:S.razrez?104:84}:{t:S.razrez?150:128,b:S.razrez?(H<460?112:92):62};let posl={},rx0=0;const RD=()=>shir?34:S.razrez?32:24; // ручка стоит за концом рейки
function kadr(i){ // панорама, пар, ручки едут за камерой
  posl=i;const f=H/2/Math.tan(i.fov*Math.PI/360),p=pol(),yh=H/2+(p.t-p.b)/2-Math.tan(i.ug.n)*f,ph=Math.max(H*1.02,(yh/.70)*1.0,shir?700:520);
  les.style.backgroundSize=`auto ${Math.round(ph)}px`;les.style.backgroundPosition=`${(-i.ug.f*f*.62+W*.5).toFixed(1)}px ${Math.round(yh-.767*ph)}px`;
  const st=scena.st;if(st.dym){const q=scena.gde(st.dym);par.style.transform=`translate(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px)`;par.hidden=false;const m=Math.abs(scena.gde([0,1,0])[1]-scena.gde([0,0,0])[1]);par.style.setProperty('--m',(m/100).toFixed(3))}else par.hidden=true;
  const q=scena.gde([st.L/2,.2,st.zR]);ruch.style.transform=`translate(${(rx0=zazh(q[0]+RD(),34,W-32)).toFixed(1)}px,${Math.min(q[1],H-30).toFixed(1)}px)`;
  kom.classList.toggle('vnutri',i.e>.6);if(i.e>.6)podpisi(st)}
function podpisi(st){const vh=$('#vhodT'),vb=st.vhod==='b';vh.hidden=vb;if(!vb){const q=scena.gde([st.L/2-(st.ter?.98:-.04),st.razm.yF+1.02,0]);vh.style.transform=`translate(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px)`}const L=st.L,kr=st.f==='d',ks=[...st.komn];let x=kr?-L/2:-L/2+.1;const yF=st.razm.yF,z=st.razm.zPoY(yF)-.05;const xy=x=>scena.gde([x,.02,st.zR+.12]);
  const vse=[...ks.map(k=>[KIM[k.t],k.l]),...(st.ter?[['терраса',1]]:[])];
  vse.forEach(([im,l],j)=>{let e=podp.querySelector(`[data-j="${j}"]`);const a=xy(x),b=xy(x+l);e.hidden=false;e.style.transform=`translate(${a[0].toFixed(1)}px,${((a[1]+b[1])/2).toFixed(1)}px)`;e.style.width=(b[0]-a[0]).toFixed(1)+'px';e.firstChild.textContent=im==='моечная'&&b[0]-a[0]<58?'мойка':im;e.lastChild.textContent=m1(l)+NB+'м';x+=l;
    const s=podp.querySelector(`[data-s="${j}"]`);if(s){const T=ks.reduce((q,z)=>q+z.l,0),est=j<ks.length-1&&T-ks.reduce((q,z)=>q+MIN[z.t],0)>.12;s.hidden=!est;if(est){const q=scena.gde([x,yF+.02,z]);s.style.transform=`translate(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px)`;s.setAttribute('aria-valuenow',Math.round(ks[j].l*100));s.setAttribute('aria-valuetext',`${KIMP[ks[j].t]} ${m1(ks[j].l)} метра`)}}});
  for(let j=vse.length;j<4;j++)podp.querySelector(`[data-j="${j}"]`).hidden=true;for(let j=Math.max(0,ks.length-1);j<2;j++)podp.querySelector(`[data-s="${j}"]`).hidden=true}

// ===== обновить всё =====
function obnov(mgn){
  const r=rasklad(),c=schet(r),F=FORMY[r.f];r.tyanet=!!(tyanet||tyanS);ctx={...ctx,r,c};
  $('#cena').textContent=rub(c.cena);$('#srok').textContent=slovo(c.dnej,'день','дня','дней');$('#ves').textContent=m1(c.ves/1000)+NB+'т';
  $('#dl').textContent=m1(r.L);ruch.setAttribute('aria-valuemin',F.min);ruch.setAttribute('aria-valuemax',F.max);ruch.setAttribute('aria-valuenow',S.L);ruch.setAttribute('aria-valuetext',`длина ${m1(r.L)} метра`);
  $('#dl2').textContent=m1(r.L)+NB+'м';$('#lyudi').innerHTML=`<span>В парной ${['','ляжет один','лягут двое'][r.lezh]}, <i>сядут ${r.sid===3?'трое':r.sid===4?'четверо':'шестеро'}</i></span> <small>ширина ${r.f==='b'||r.f==='d'?'2,1':'2,2'} м, высота ${r.f==='k'?'2,1':'1,9'} м</small>`;
  $$('[data-k]').forEach(b=>{const [k,v]=b.dataset.k.split(':');const on=k==='m'||k==='o'||k==='ter'?!!S[k]:String(S[k])===v;b.setAttribute('aria-pressed',on);if(k in{m:1,o:1,ter:1})b.classList.toggle('netmesta',!!r.net[k==='ter'?'t':k])});
  const n=[];if(r.net.m)n.push('моечная');if(r.net.o)n.push('комната отдыха');if(r.net.t)n.push('терраса');
  $('#mesto').textContent=n.length?`${n.length>1?'не влезли ещё '+slovo(n.length,'комната','комнаты','комнат'):'не влезла '+n[0]}, тяните длиннее`:r.komn.length>1?'стены двигаются бесплатно':'одна комната';
  $('#derImya').textContent=DEREVO[S.cvet][0];$('#krImya').textContent=KROVLYA[S.krov][0];$('#pechImya').textContent=PECHI[S.pech][0];
  $('#vidKn').textContent=S.razrez?'Снаружи':'Заглянуть внутрь';$('#vidKn').setAttribute('aria-pressed',S.razrez);
  if(scena)scena.stav(r,mgn);
  if(!r.tyanet)nizhe()} // ниже по странице обновляем, когда палец отпущен
function nizhe(){const {r,c}=ctx;
  $('#spisok').innerHTML=c.st.map(([a,b,p])=>`<li><span>${a}${p?`<small>${p}</small>`:''}</span><b>${b?(b<0?'−'+NB+rub(-b):rub(b)):'входит'}</b></li>`).join('');
  $('#itogo').textContent=rub(c.cena);$('#nakVes').textContent=`${c.ves.toLocaleString('ru-RU')} кг`;$('#nakGab').textContent=`${m1(r.L)} × ${r.f==='d'?'2,3':'2,2'} м`;$('#nakDn').textContent=slovo(c.dnej,'день','дня','дней');
  $('#tekst').textContent=tekst(r,c);dvor()}
function tekst(r,c){const F=FORMY[r.f];return `Здравствуйте! Хочу баню «${F.imya}», ${m1(r.L)}${NB}м. Внутри: ${r.komn.map(k=>KIMP[k.t]+NB+m1(k.l)+NB+'м').join(', ')}${r.ter?', терраса'+NB+'1'+NB+'м':''}. Вход ${r.vhod==='b'?'сбоку':'с торца'}, окно ${OKNA[r.okno][0]}, печь ${PECHI[r.pech][0]}. Дерево: ${DEREVO[S.cvet][0]}, крыша ${KROVLYA[S.krov][0]}. На сайте вышло примерно ${rub(c.cena)}, ${slovo(c.dnej,'день','дня','дней')}, вес около ${m1(c.ves/1000)}${NB}т.${$('#kuda').value.trim()?' Везти: '+$('#kuda').value.trim()+'.':''} От забора до места ${m1(S.dvor)}${NB}м${S.sbor?', нужна сборка на участке':''}. Фото двора пришлю следом. Какая точная цена и когда сможете привезти?`}

// ===== двор в масштабе: машина спереди, баня с торца =====
const sh=$('#dvor'),ZAB=2.6; // от колонны крана до забора: лапа выносится на 2,2 м
let dvVid=false,dvKl='';
function dvor(){const {r,c}=ctx,sr=innerWidth>=900,K=sr?{w:1240,h:600,M:80}:{w:430,h:262,M:29},M=K.M,g=razm(r),R=vylet(c.ves),Y0=K.h-(sr?88:54),xk=(sr?2.6:2.05)*M,X=m=>xk+m*M,cen=ZAB+S.dvor+1.2,kr=r.f==='d';
  // с машины баню надо сперва снять: её середина стоит за колонной на половину длины
  const tyazh=c.tyazh,dost=!tyazh&&cen<=R,vpr=dost&&R-cen<.5,p=(o,k,v)=>{for(const q in v)$(o).setAttribute(q,v[q])},P=(o,d)=>$(o).setAttribute('d',d);
  sh.setAttribute('viewBox',`0 0 ${K.w} ${K.h}`);dvor.M=M;dvor.w=K.w;const mt=(o,x)=>$(o).setAttribute('transform',`translate(${x},${Y0}) scale(${M})`);mt('#dMash',xk);mt('#dZab',X(ZAB));mt('#dBan',X(cen));P('#dSneg',`M0,${Y0}H${K.w}V${K.h}H0Z`);
  const yw=kr?g.y0+1.96:0,top=kr?yw+g.kon:g.yc+g.R;
  if(dvVid){if(!$('#dGruz').hasAttribute('href'))$('#dGruz').setAttribute('href','img/gruz.webp');
    const kl=[r.f,r.ter,r.vhod,r.pech,r.komn.length,S.cvet,S.krov,r.okno].join();if(scena&&scena.kadrov&&kl!==dvKl){dvKl=kl;const q=sr?1.5:1;$('#dSnim').setAttribute('href',scena.tores(300*q,345*q));$('#dBanya').removeAttribute('d')}}
  if(!scena){const T=[];if(!kr)for(let i=0;i<72;i++){const t=i/72*2*Math.PI,co=Math.cos(t),si=Math.sin(t),e=g.R/Math.pow(Math.pow(Math.abs(co),g.n)+Math.pow(Math.abs(si),g.n),1/g.n);T.push((co*e).toFixed(3)+','+(-(si*e+g.yc)).toFixed(3))}P('#dBanya',kr?`M-1.15,-.2V${-yw}L0,${-top}L1.15,${-yw}V-.2Z`:'M'+T.join('L')+'Z')}
  // стрела, траверса над трубой, стропы под опоры
  const ys=Y0-5.62*M,xt=dost?X(cen):X(R)-.1*M,xs=(xk+xt)/2,yt=Y0-(g.yTr+.32)*M,sb=1.3*M;
  const d=`M${xk},${Y0-4.75*M}L${xk+.42*M},${ys}L${xs},${ys}`;P('#dStrelaT',d);P('#dStrela',d);P('#dStrelaB',`M${xk+.1*M},${Y0-4.75*M}L${xk+.47*M},${ys-.05*M}L${xs},${ys-.05*M}`);P('#dStrela2',`M${xs-2},${ys}H${xt}`);
  P('#dTros',dost?`M${xt},${ys}V${yt-.42*M}L${xt-sb},${yt}H${xt+sb}L${xt},${yt-.42*M}M${xt-sb},${yt}V${Y0-.22*M}L${xt-.8*M},${Y0-.1*M}M${xt+sb},${yt}V${Y0-.22*M}L${xt+.8*M},${Y0-.1*M}`:`M${xt},${ys}v${.9*M}`);
  const zy=sr?24:14;p('#dZona',0,{x:xk,y:zy,width:R*M,height:Y0-zy});P('#dKraj',`M${X(R)},${zy}V${Y0}`);
  const kt=$('#dKrajT'),pr=X(R)>K.w*.62;kt.textContent=`${dost?'достаёт до':'предел'} ${m1(R)} м`;p('#dKrajT',0,{x:X(R)+(pr?-10:10),y:pr?ys+(sr?52:28):ys+(sr?8:5),'text-anchor':pr?'end':'start'});
  const a=X(ZAB),b=X(ZAB+S.dvor),ym=Y0+(sr?34:20),q=sr?9:6,t=$('#dMeraT');P('#dMera',S.dvor?`M${a},${ym}H${b}M${a},${ym-q}v${2*q}M${b},${ym-q}v${2*q}`:'');p('#dMeraT',0,{x:b+(sr?14:9),y:ym+(sr?12:8)});t.textContent=S.dvor?m1(S.dvor)+' м':'вплотную';
  sh.classList.toggle('daleko',!dost);const sl=$('#dSl');sl.value=S.dvor;sl.setAttribute('aria-valuetext',`${m1(S.dvor)} метра от забора`);
  const max=Math.max(0,Math.floor((R-ZAB-1.2)*2)/2),vt=`${m1(c.ves/1000)}${NB}т`,sbor=`везём досками и собираем у вас, плюс ${rub(DVOR)} и три дня`;
  $('#dOtvet').innerHTML=S.sbor?`<b>Соберём на участке.</b> Привезём досками, кран не нужен. Это плюс ${rub(DVOR)} и три дня, цена уже пересчитана.`
   :tyazh?`<b>Нужен кран тяжелее.</b> Баня весит около ${vt}, обычный снимет такую только в ${m1(R)}${NB}м от себя. Закажем кран побольше, цену скажем по фото подъезда. Или ${sbor}.`
   :!dost?`<b>С дороги не дотянется.</b> Есть два пути. Машина заезжает во двор: ей нужно 2,5${NB}м в ширину и 9${NB}м в длину. Или ${sbor}.`
   :vpr?`<b>Впритык, проверим по фото.</b> Баня весит около ${vt}, такую кран держит за ${m1(R)}${NB}м от себя. Запаса почти нет.`
   :`<b>Кран поставит с дороги.</b> Баня весит около ${vt}, такую он держит за ${m1(R)}${NB}м от себя. ${max?`От забора можно отступить до ${m1(max)}${NB}м.`:'Ставим вплотную к забору.'}`;
  $('#sbor').hidden=dost&&!S.sbor;$('#sbor').setAttribute('aria-pressed',S.sbor);$('#sbor').textContent=S.sbor?'Вернуть доставку краном':'Посчитать сборку на участке'}
new IntersectionObserver((e,o)=>{if(e.some(x=>x.isIntersecting)){dvVid=true;o.disconnect();dvor()}},{rootMargin:'500px'}).observe(sh);

// ===== управление =====
let tyanet=null,tyanS=false;
function stavL(v){const F=FORMY[S.f];v=zazh(Math.round(v/10)*10,F.min,F.max);if(v!==S.L){S.L=v;obnov()}}
ruch.addEventListener('pointerdown',e=>{if(!scena)return;e.preventDefault();ruch.setPointerCapture(e.pointerId);const b=ruch.getBoundingClientRect(),k=kom.getBoundingClientRect();tyanet={dx:e.clientX-(b.left+b.width/2),l:k.left};kom.classList.add('tyanut','znaet')});
ruch.addEventListener('pointermove',e=>{if(!tyanet)return;const F=FORMY[S.f];stavL(scena.dlinaPod(e.clientX-tyanet.dx-tyanet.l-RD(),F.min/100,F.max/100)*100)});
const otp=()=>{if(!tyanet)return;tyanet=null;kom.classList.remove('tyanut');obnov()};ruch.addEventListener('pointerup',otp);ruch.addEventListener('pointercancel',otp);
ruch.addEventListener('keydown',e=>{const d={ArrowRight:10,ArrowUp:10,ArrowLeft:-10,ArrowDown:-10,PageUp:50,PageDown:-50,Home:-9999,End:9999}[e.key];if(d){e.preventDefault();stavL(S.L+d)}});
$$('[data-dl]').forEach(b=>b.onclick=()=>stavL(S.L+ +b.dataset.dl));

// перегородки внутри
$$('[data-s]').forEach(el=>{const j=+el.dataset.s;let t=null;
  const post=x=>{const st=scena.st,k=st.komn,kr=st.f==='d',x0=(kr?-st.L/2:-st.L/2+.1)+(j?k[0].l:0),l=x-x0;if(j===0){S.par=okr(l,.05);if(k.length>2)S.mo=S.mo??k[1].l}else S.mo=okr(l,.05);
    const T=k.reduce((q,z)=>q+z.l,0);if(j===0)S.par=zazh(S.par,MIN.p,Math.min(3.2,T-(k.length>2?MIN.m+MIN.o:MIN[k[1].t])));else{S.par=k[0].l;S.mo=zazh(S.mo,MIN.m,Math.min(2.2,T-k[0].l-MIN.o))}obnov()};
  el.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();el.setPointerCapture(e.pointerId);const b=el.getBoundingClientRect();t={dx:e.clientX-b.left-b.width/2,l:kom.getBoundingClientRect().left};tyanet=null;tyanS=true;kom.classList.add('znaet')});
  el.addEventListener('pointermove',e=>{if(!t)return;const xe=e.clientX-t.dx-t.l,st=scena.st,yF=st.razm.yF,z=st.razm.zPoY(yF)-.05;let lo=-st.L/2,hi=st.L/2;for(let i=0;i<14;i++){const m=(lo+hi)/2;if(scena.gde([m,yF+.02,z])[0]<xe)lo=m;else hi=m}post((lo+hi)/2)});
  const k=()=>{if(!t)return;t=null;tyanS=false;obnov()};el.addEventListener('pointerup',k);el.addEventListener('pointercancel',k);
  el.addEventListener('keydown',e=>{const d={ArrowRight:.1,ArrowLeft:-.1}[e.key];if(d){e.preventDefault();const st=scena.st,x0=st.f==='d'?-st.L/2:-st.L/2+.1;post(x0+st.komn.slice(0,j+1).reduce((q,z)=>q+z.l,0)+d)}})});

// поворот бани пальцем
let kr=null;const UG=[innerWidth<900?.80:.66,.055],UV=[.12,.17];
cv.addEventListener('pointerdown',e=>{if(!scena)return;kr={x:e.clientX,f:scena.ugol.f};cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(!kr)return;let f=kr.f-(e.clientX-kr.x)*(shir?.006:.0085);if(S.razrez)f=zazh(f,-.42,.62);scena.povorot(f,S.razrez?UV[1]:UG[1],true);kom.classList.add('znaet')});
const kk=()=>kr=null;cv.addEventListener('pointerup',kk);cv.addEventListener('pointercancel',kk);
function razrez(v){S.razrez=v;const u=v?UV:UG,f=scena?Math.round((scena.ugol.f-u[0])/(2*Math.PI))*2*Math.PI:0;vidRazm();if(scena)scena.povorot(u[0]+f,u[1]);obnov()}
$('#vidKn').onclick=()=>razrez(!S.razrez);

$$('[data-k]').forEach(b=>b.onclick=()=>{const [k,v]=b.dataset.k.split(':');
  if(k==='m'||k==='o'||k==='ter'){S[k]=S[k]?0:1;S.par=S.mo=null;
    // включили, а места нет: подтягиваем длину сами
    if(S[k]){const F=FORMY[S.f];for(let i=0;i<60;i++){const r=rasklad();if(!r.net[k==='ter'?'t':k]||S.L>=F.max)break;S.L+=10}}
    if(k!=='ter'&&!S.razrez&&scena)return razrez(true)}
  else{S[k]=v;if(k==='f'){const F=FORMY[v];S.L=zazh(S.L,F.min,F.max);S.par=S.mo=null}
    if((k==='pech')&&!S.razrez&&scena)return razrez(true);
    if((k==='cvet'||k==='krov'||k==='okno'||k==='vhod')&&S.razrez&&scena)return razrez(false)}
  obnov()});

$('#dSl').addEventListener('input',e=>{S.dvor=+e.target.value;$('#tekst').textContent=tekst(ctx.r,ctx.c);dvor()});
// баню на схеме тоже можно тащить
{let t=null;sh.addEventListener('pointerdown',e=>{const b=sh.getBoundingClientRect();t={k:dvor.w/b.width/dvor.M,x:e.clientX,d:S.dvor};sh.setPointerCapture(e.pointerId)});sh.addEventListener('pointermove',e=>{if(!t)return;S.dvor=zazh(okr(t.d+(e.clientX-t.x)*t.k,.5),0,7.5);$('#tekst').textContent=tekst(ctx.r,ctx.c);dvor()});const k=()=>t=null;sh.addEventListener('pointerup',k);sh.addEventListener('pointercancel',k)}
$('#kuda').addEventListener('input',()=>$('#tekst').textContent=tekst(ctx.r,ctx.c));
$('#sbor').onclick=()=>{S.sbor=!S.sbor;obnov()};

// сообщение
const T=()=>$('#tekst').textContent,otm=(b,t)=>{const s=b.textContent;b.textContent=t;setTimeout(()=>b.textContent=s,1800)};
$('#tg').onclick=()=>open('https://t.me/share/url?url='+encodeURIComponent(' ')+'&text='+encodeURIComponent(T()),'_blank','noopener');
$('#wa').onclick=()=>open('https://wa.me/?text='+encodeURIComponent(T()),'_blank','noopener');
$('#kop').onclick=async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText(T());otm(b,'Скопировано')}catch{const r=document.createRange();r.selectNodeContents($('#tekst'));const s=getSelection();s.removeAllRanges();s.addRange(r);otm(b,'Выделено, скопируйте')}};

// ===== запуск сцены =====
obnov();
const webgl=(()=>{try{const c=document.createElement('canvas');return !!(c.getContext('webgl2'))}catch{return false}})();
function pusk(){if(!window.Banya)return bez();
  ctx.slab=(navigator.hardwareConcurrency||4)<=4&&innerWidth<900;
  try{scena=window.Banya(cv,{put:'tex/',slab:ctx.slab,razm,kadr,gotovo(){scena.risuj();requestAnimationFrame(()=>requestAnimationFrame(()=>{kom.classList.add('zhiv');document.documentElement.classList.add('est')}))}})}catch(e){console.info('без 3D: '+e.message);return bez()}
  vidRazm();scena.povorot(UG[0],UG[1],true);obnov(true);window.__b={S,scena,obnov,rasklad,schet,stavL,razrez,vylet,get ctx(){return ctx}};
  addEventListener('resize',()=>dvor());new ResizeObserver(()=>{const b=kom.getBoundingClientRect();if(Math.abs(b.width-W)>1||Math.abs(b.height-H)>1){vidRazm();obnov()}}).observe(kom)}
function bez(){$('#dl2').nextSibling.textContent='';kom.classList.add('bez3d');document.documentElement.classList.add('bez3d')}
if(webgl){const s=document.createElement('script');s.src='scena.js?v=1';s.onload=pusk;s.onerror=bez;const im=$('.poster'),go=()=>s.isConnected||document.body.append(s);if(im.complete)go();else{im.addEventListener('load',go);im.addEventListener('error',go);setTimeout(go,6000)}}else bez();
})();
