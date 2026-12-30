// Первый экран: Юлия лежит слоем под делами, курсор сам выбирает «На передний план», и дела уходят ей за спину.
(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],zh=ms=>new Promise(r=>setTimeout(r,ms));
const tiho=matchMedia('(prefers-reduced-motion:reduce)').matches;
const sc=$('#scena'),pole=sc.querySelector('.foto'),menu=$('#menu'),kur=$('#kur'),pult=$('#pult');let trogal=false;
function sostoyanie(v){sc.classList.toggle('vpered',v);sc.classList.add('vyb');pult.setAttribute('aria-pressed',v);pult.textContent=v?'На задний план':'На передний план'}
function ubrat(){menu.classList.remove('vid','nav');kur.style.opacity=0}
pult.onclick=()=>{trogal=true;ubrat();sostoyanie(!sc.classList.contains('vpered'))};
$$('.kr').forEach(e=>e.addEventListener('click',()=>{trogal=true;ubrat();sostoyanie(false)}));
$('#ya').addEventListener('click',()=>{trogal=true;ubrat();sostoyanie(true)});
const na=(e,dx,dy)=>{const a=pole.getBoundingClientRect(),b=e.getBoundingClientRect();kur.style.transform=`translate(${b.left-a.left+b.width*dx}px,${b.top-a.top+b.height*dy}px)`};
async function pokaz(){
 await Promise.all([$('.fon'),$('#ya')].map(i=>i.decode().catch(()=>{})));document.documentElement.classList.add('gotov');
 if(tiho)return sostoyanie(true);
 kur.style.transform=`translate(${pole.clientWidth*.8}px,${pole.clientHeight*.75}px)`;await zh(800);if(trogal)return;
 kur.style.opacity=1;na(menu,0,-.02);await zh(850);if(trogal)return;sc.classList.add('vyb');menu.classList.add('vid');await zh(450);if(trogal)return;
 na(menu.querySelector('.da'),.5,.4);await zh(700);if(trogal)return;menu.classList.add('nav');await zh(420);if(trogal)return;ubrat();sostoyanie(true)}
pokaz();
new IntersectionObserver(z=>z.forEach(e=>e.isIntersecting&&e.target.classList.add('vid')),{threshold:.4}).observe($('.cit'));
// последний экран: фигура выпрямляется, когда до неё долистали
const h=$('#holst'),x=h.getContext('2d'),ram=$('#ram2');let K=[],k=-1;
function kadr(i){i=Math.round(i);if(i===k||!K[i]||!K[i].naturalWidth)return;k=i;x.clearRect(0,0,h.width,h.height);x.drawImage(K[i],0,0,h.width,h.height);const[a,b,c,d]=RAM[i];ram.style.cssText=`left:${a*100-2}%;top:${b*100-1.5}%;width:${(c-a)*100+4}%;height:${(d-b)*100+3}%`}
async function gruz(){if(K.length)return;K=RAM.map((_,i)=>{const im=new Image();im.src=`yu/${String(i).padStart(2,'0')}.webp`;return im});await Promise.all(K.map(i=>i.decode().catch(()=>{})));kadr(tiho?K.length-1:0);$('#fig').dataset.gotov=1}
function vstat(){if(tiho)return;const t0=performance.now()+350;(function sh(t){const p=Math.min(1,Math.max(0,(t-t0)/1700)),e=p<.5?2*p*p:1-(2-2*p)**2/2;kadr(e*(K.length-1));if(p<1)requestAnimationFrame(sh)})(t0-350)}
new IntersectionObserver((z,o)=>{if(z[0].isIntersecting){o.disconnect();gruz()}},{rootMargin:'1200px'}).observe($('#fig'));
let stoit=false;new IntersectionObserver(async z=>{const v=z[0].isIntersecting;if(v&&!stoit){stoit=true;await gruz();vstat()}},{threshold:.5}).observe($('#fig'));$('#fig').onclick=()=>vstat();
// три слоя: переключаются сами, пока блок виден; нажатие выбирает слой
const izo=$('.izo'),L=$$('#sp li');let s=0,ruka=false,vidno=false;
const sloj=n=>{s=n;izo.dataset.s=n;L.forEach(l=>l.classList.toggle('vid',+l.dataset.s===n))};sloj(1);
new IntersectionObserver(z=>vidno=z[0].isIntersecting).observe(izo);if(!tiho)setInterval(()=>vidno&&!ruka&&sloj(s%3+1),2400);
L.forEach(l=>l.addEventListener('click',()=>{ruka=true;sloj(+l.dataset.s)}));
// прежняя визитка лежит сверху, потом нынешняя сама выходит вперёд
const viz=$('#viz');if(!tiho){viz.classList.add('bylo');new IntersectionObserver((z,o)=>{if(z[0].isIntersecting){o.disconnect();setTimeout(()=>viz.classList.remove('bylo'),1700)}},{threshold:.7}).observe(viz)}
$('.v2').onclick=()=>$('#viz').classList.toggle('bylo');$('.v1').onclick=()=>$('#viz').classList.remove('bylo');
// расписание складывает готовое сообщение
const ned=$('#ned'),B=$$('#ned button');let vyb=null;
function soob(){const t=vyb?`Юлия, здравствуйте! Хочу на бесплатную пробную: ${vyb.dataset.s}. Есть место?`:'Юлия, здравствуйте! Хочу на бесплатную пробную тренировку. Когда можно прийти?';$('#soob').textContent=t;$('#otpr').href='https://t.me/designby_yu?text='+encodeURIComponent(t)}
B.forEach(b=>b.onclick=()=>{vyb=vyb===b?null:b;ned.classList.remove('fil');B.forEach(e=>e.setAttribute('aria-pressed',e===vyb));soob()});
$$('[data-vid]').forEach(a=>a.addEventListener('click',()=>{ned.classList.add('fil');B.forEach(b=>b.classList.toggle('on',b.classList.contains(a.dataset.vid)));vyb=null;B.forEach(e=>e.setAttribute('aria-pressed',false));soob()}));soob();
})();
