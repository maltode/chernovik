// Гусеница ползёт по шкале на настоящей доске; посетитель стучит 1-2-3-4, темп пишется маркером рядом со шкалой
(()=>{const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],N='http://www.w3.org/2000/svg';
// Отметки шкалы на снимке: темп, x, y
const S=[[0,1177,1402],[60,1180,1245],[100,1181,1051],[220,1183,836],[280,1187,683],[340,1190,560],[400,1203,470]];
const gde=t=>{t=Math.max(0,Math.min(400,t));let i=1;while(S[i][0]<t)i++;const a=S[i-1],b=S[i],k=(t-a[0])/(b[0]-a[0]);return[a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k]};
// Итоги конкурса 16 ноября 2026
const R=[340,261,260,260,255,241,240,217,185,180,160,155,145,135,125,120,115,115,105,85,70];
const g=$('#gus'),el=(n,a)=>{const e=document.createElementNS(N,n);for(const k in a)e.setAttribute(k,a[k]);g.append(e);return e};
const CV='#0B7F63',tela=[4,3,2,1,0].map(i=>({i,n:el('path',{stroke:CV,'stroke-width':7,'stroke-linecap':'round',fill:'none'}),k:el('circle',{r:i?25:31,fill:i?'#A8E3CF':'#BFEFDE',stroke:CV,'stroke-width':7})}));
const lico=el('path',{stroke:CV,'stroke-width':6,'stroke-linecap':'round',fill:'none'}),glaz=[el('circle',{r:5,fill:CV}),el('circle',{r:5,fill:CV})];
function ris(t,f){// t: где голова по темпу, f: фаза шага 0..1
 const sj=Math.sin(f*Math.PI),[hx,hy]=gde(t),sh=40-sj*11;
 tela.forEach(({i,k,n})=>{const y=hy+i*sh,x=hx-46-(i===2?sj*40:i===1||i===3?sj*26:0);k.setAttribute('cx',x);k.setAttribute('cy',y);n.setAttribute('d',i?`M${x+22} ${y-8}l20 -5M${x+22} ${y+10}l20 4`:'')});
 const x=hx-46;lico.setAttribute('d',`M${x-14} ${hy-27}q-14 -18 -26 -20M${x+6} ${hy-31}q-2 -20 -12 -30M${x-9} ${hy+10}q9 9 19 1`);glaz[0].setAttribute('cx',x-9);glaz[1].setAttribute('cx',x+10);glaz.forEach(e=>e.setAttribute('cy',hy-6))}
const tiho=matchMedia('(prefers-reduced-motion:reduce)').matches,rek=$('#rek');let igra=0,pozT=48,faza=0,pred=0,cel=0,zhd=0,vidno=true;
new IntersectionObserver(e=>{vidno=e[0].isIntersecting}).observe($('#doska'));
function kadr(m){requestAnimationFrame(kadr);const d=Math.min(.05,(m-pred)/1000);pred=m;if(!vidno)return;
 if(igra){pozT+=(cel-pozT)*Math.min(1,d*9);faza=Math.max(0,faza-d*5);ris(pozT,faza);return}
 if(zhd>0){zhd-=d;if(zhd<=0){pozT=48;rek.classList.remove('vid')}ris(pozT,0);return}
 // сама: чем выше по шкале, тем чаще шаг, как под метроном
 const udar=(60+pozT*.8)/60;faza+=d*udar;if(faza>=1)faza-=1;pozT+=d*udar*13*(.35+Math.sin(faza*Math.PI));if(pozT>=340){pozT=340;zhd=4.5;rek.classList.add('vid')}ris(pozT,faza)}
if(tiho){ris(340,0);rek.classList.add('vid')}else{ris(48,0);requestAnimationFrame(kadr)}
// Звук щипка струны считается на месте, без файлов
let A;const nota=h=>{try{A=A||new(window.AudioContext||window.webkitAudioContext)();A.resume();const sr=A.sampleRate,n=sr*.9|0,b=A.createBuffer(1,n,sr),o=b.getChannelData(0),p=Math.round(sr/h),z=new Float32Array(p);let s=0;for(let i=0;i<p;i++){s=s*.45+(Math.random()*2-1)*.55;z[i]=s}for(let i=0,j=0;i<n;i++){const k=(j+1)%p;o[i]=z[j];z[j]=(z[j]+z[k])*.4985;j=k}const q=A.createBufferSource(),v=A.createGain();q.buffer=b;v.gain.setValueAtTime(.75,A.currentTime);v.gain.linearRampToValueAtTime(0,A.currentTime+.88);q.connect(v).connect(A.destination);q.start()}catch(e){}};
const STR=[82.41,110,146.83,196];// открытые струны 6, 5, 4, 3
const L=$$('#lady button'),it=$('#itog'),vy=$('#vy');let sh=0,vr=[],tajm,moj=0;
const zhdu=i=>L.forEach((b,k)=>b.classList.toggle('zh',k===i));
function sbros(t){igra=0;sh=0;vr=[];zhdu(0);clearTimeout(tajm);if(t)it.innerHTML=t}
function udar(l){if(l!==sh%4+1){if(sh)it.textContent=`Теперь ${sh%4+1}. По порядку: 1, 2, 3, 4.`;return}
 if(!sh){igra=1;zhd=0;pozT=48;cel=48;vy.textContent='';rek.classList.remove('vid')}
 const m=performance.now();vr.push(m);nota(STR[sh>>2]*2**(l/12));sh++;faza=.5;zhdu(sh%4);
 if(vr.length>1){const p=vr.slice(-5);cel=Math.max(48,Math.min(395,(p.length-1)*6e4/(p[p.length-1]-p[0])))}
 it.textContent=sh<16?`Струна ${6-((sh-1)>>2)}. Осталось ${16-sh}`:'';clearTimeout(tajm);tajm=setTimeout(()=>sbros('Гусеница заждалась. Начните снова с&nbsp;1.'),3500);
 if(sh===16)konec()}
function konec(){clearTimeout(tajm);moj=Math.round(15*6e4/(vr[15]-vr[0]));cel=Math.max(48,Math.min(395,moj));const[x,y]=gde(cel),t=document.createElementNS(N,'text');t.setAttribute('x',x-98);t.setAttribute('y',y+14);t.setAttribute('text-anchor','end');t.textContent='вы '+moj;vy.replaceChildren(t);
 const o=R.filter(r=>r>moj).length;it.innerHTML=`<b>${moj}</b> в&nbsp;минуту. `+(o?o===21?'На&nbsp;конкурсе все начинали с&nbsp;малого, попробуйте ещё раз.':`Из&nbsp;21&nbsp;гитариста вас обогнали бы ${o}. По&nbsp;струнам труднее, покажут на&nbsp;пробном.`:'Быстрее рекорда студии! Теперь то&nbsp;же самое на&nbsp;струнах.');sh=0;vr=[];zhdu(0);soob();tajm=setTimeout(()=>{igra=0;zhd=6;},9e3)}
L.forEach(b=>{b.addEventListener('pointerdown',e=>{e.preventDefault();udar(+b.dataset.l)});b.addEventListener('click',e=>{if(!e.detail)udar(+b.dataset.l)})});
addEventListener('keydown',e=>{if(!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&'1234'.includes(e.key)&&e.key)udar(+e.key)});
new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){e[0].target.classList.add('vid');o.disconnect()}},{threshold:.4}).observe($('#shk'));
// Инструменты: запись, где сыграна, запись на урок
const I={balalajka:['Ансамбль народных инструментов студии. Новогодний концерт, центр «Садко», 13&nbsp;декабря 2025.','балалайку'],gitara:['Дуэт на&nbsp;новогоднем концерте, центр «Садко», 13&nbsp;декабря 2025. Гитаристы и&nbsp;гоняют гусениц.','гитару'],elektro:['Соло в&nbsp;мантии на&nbsp;новогоднем концерте, центр «Садко», 13&nbsp;декабря 2025.','электрогитару'],ukulele:['Квартирник в&nbsp;«КотоЧердаке», 14&nbsp;февраля 2026. Екатерина пишет в&nbsp;2ГИС про укулеле: «ребёнок бежит на&nbsp;занятия с&nbsp;большим удовольствием».','укулеле'],pianino:['Отчётный концерт в&nbsp;библиотеке «Смена», 19&nbsp;апреля 2026. Учатся и&nbsp;взрослые: «Я&nbsp;лично выбрала пианино!!!», пишет Лилия в&nbsp;2ГИС.','фортепиано'],vokal:['Поют преподаватели студии, 13&nbsp;декабря 2025. Для детей есть ансамбль «ГолосОК»: от&nbsp;4&nbsp;до&nbsp;6 и&nbsp;от&nbsp;7&nbsp;до&nbsp;17&nbsp;лет, по&nbsp;субботам.','вокал']};
const v=$('#vi'),z=$('#zvuk'),pish=k=>{$('#ot').innerHTML=I[k][0];$('#oz').innerHTML='Записаться на&nbsp;'+I[k][1]};let tek='balalajka';pish(tek);
const kn=()=>{z.textContent=v.muted?'Включить звук':'Выключить звук'};
$$('#sp button').forEach(b=>b.onclick=()=>{$$('#sp button').forEach(x=>x.setAttribute('aria-pressed',x===b));tek=b.dataset.i;pish(tek);v.poster=tek+'.webp';v.src=tek+'.mp4';v.muted=false;v.play().catch(()=>{v.muted=true;v.play().catch(()=>{});kn()});kn()});
z.onclick=()=>{v.muted=!v.muted;v.play().catch(()=>{});kn()};
new IntersectionObserver(e=>{if(e[0].isIntersecting)v.play().catch(()=>{});else{v.pause();v.muted=true;kn()}},{threshold:.35}).observe(v);
$('#oz').onclick=()=>vybr('ins','на '+I[tek][1]);
// Сообщение
function vybr(gr,t){$$(`[data-g=${gr}] button`).forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===t));soob()}
function soob(){const q=k=>$(`[data-g=${k}] [aria-pressed=true]`).dataset.t,i=q('ins'),k=q('kog');const s=`Здравствуйте! ${q('kto')} на пробное занятие${i?' '+i:''}.`+(i?'':' Помогите выбрать инструмент.')+(k?` Удобно ${k}.`:'')+(moj?` Моя гусеница на сайте: ${moj} ударов в минуту.`:'');$('#so').textContent=s;$('#wa').href='https://wa.me/79320996132?text='+encodeURIComponent(s);$('#tg').href='https://t.me/VladaVladimirovnaBalalaika?text='+encodeURIComponent(s)}
$$('.ch').forEach(c=>c.onclick=e=>{const b=e.target.closest('button');if(b)vybr(c.dataset.g,b.dataset.t)});soob()})();
