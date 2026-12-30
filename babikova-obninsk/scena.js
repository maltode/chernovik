// Первый экран: слой «Ты» лежит под делами, курсор сам выбирает «На передний план», фигура выпрямляется.
(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],zh=ms=>new Promise(r=>setTimeout(r,ms));
const tiho=matchMedia('(prefers-reduced-motion:reduce)').matches;
const sc=$('#scena'),pole=sc.querySelector('.pole'),h=$('#holst'),x=h.getContext('2d'),ram=$('#ram'),menu=$('#menu'),kur=$('#kur'),pult=$('#pult');
const K=RAM.map((_,i)=>{const im=new Image();im.src=`yu/${String(i).padStart(2,'0')}.webp`;return im});
let k=-1,hod=0,trogal=false;
function kadr(i){i=Math.max(0,Math.min(K.length-1,Math.round(i)));if(i===k||!K[i].naturalWidth)return;k=i;x.clearRect(0,0,h.width,h.height);x.drawImage(K[i],0,0,h.width,h.height);
 const[a,b,c,d]=RAM[i];ram.style.cssText=`left:${a*100-2}%;top:${b*100-1.5}%;width:${(c-a)*100+4}%;height:${(d-b)*100+3}%`}
// плавно ведёт фигуру от нынешнего кадра к нужному
function vesti(do_,ms){const n=++hod,ot=Math.max(k,0),t0=performance.now();if(tiho){kadr(do_);return}
 (function sh(t){if(n!==hod)return;const p=Math.min(1,Math.max(0,(t-t0)/ms)),e=p<.5?2*p*p:1-(2-2*p)**2/2;kadr(ot+(do_-ot)*e);if(p<1)requestAnimationFrame(sh)})(t0)}
function sostoyanie(v){sc.classList.toggle('vpered',v);sc.classList.add('vyb');pult.setAttribute('aria-pressed',v);pult.textContent=v?'На задний план':'На передний план';setTimeout(()=>vesti(v?K.length-1:0,v?1500:900),v&&!tiho?320:0)}
function ubrat(){menu.classList.remove('vid','nav');kur.style.opacity=0}
pult.onclick=()=>{trogal=true;ubrat();sostoyanie(!sc.classList.contains('vpered'))};
$$('.kr').forEach(e=>e.addEventListener('click',()=>{trogal=true;ubrat();sostoyanie(false)}));
$('#fig').addEventListener('click',()=>{trogal=true;ubrat();sostoyanie(true)});
const na=(e,dx,dy)=>{const a=pole.getBoundingClientRect(),b=e.getBoundingClientRect();kur.style.transform=`translate(${b.left-a.left+b.width*dx}px,${b.top-a.top+b.height*dy}px)`};
async function pokaz(){
 await Promise.all(K.map(i=>i.decode().catch(()=>{})));kadr(0);document.documentElement.classList.add('gotov');
 if(tiho)return sostoyanie(true);
 kur.style.transform=`translate(${pole.clientWidth*.9}px,${pole.clientHeight*.95}px)`;await zh(700);if(trogal)return;
 kur.style.opacity=1;na(menu,0,-.02);await zh(850);if(trogal)return;sc.classList.add('vyb');menu.classList.add('vid');await zh(450);if(trogal)return;
 na(menu.querySelector('.da'),.5,.4);await zh(700);if(trogal)return;menu.classList.add('nav');await zh(420);if(trogal)return;ubrat();sostoyanie(true)}
pokaz();

// появление по прокрутке
const io=new IntersectionObserver(z=>z.forEach(e=>e.isIntersecting&&e.target.classList.add('vid')),{threshold:.45});io.observe($('.cit'));
// три слоя: переключаются сами, пока блок виден; нажатие выбирает слой
const izo=$('.izo'),L=$$('#sp li');let s=0,ruka=false,vidno=false;
const sloj=n=>{s=n;izo.dataset.s=n;L.forEach(l=>l.classList.toggle('vid',+l.dataset.s===n))};sloj(1);
new IntersectionObserver(z=>vidno=z[0].isIntersecting).observe(izo);if(!tiho)setInterval(()=>vidno&&!ruka&&sloj(s%3+1),2400);
L.forEach(l=>l.addEventListener('click',()=>{ruka=true;sloj(+l.dataset.s)}));
// тона
const T=$$('.ton');function ton(t){T.forEach(e=>{const o=e===t;e.classList.toggle('otk',o);e.querySelector('.ton-kn').setAttribute('aria-expanded',o)});vys()}
function vys(){T.forEach(e=>e.style.setProperty('--h',e.querySelector('.ton-t').offsetHeight+18+'px'))}
T.forEach(e=>e.querySelector('.ton-kn').onclick=()=>ton(e));ton(T[1]);addEventListener('resize',vys);document.fonts.ready.then(vys);
// визитки
$('.v2').onclick=()=>$('#viz').classList.toggle('bylo');$('.v1').onclick=()=>$('#viz').classList.remove('bylo');
// запись: складывает готовое сообщение
const V={n:'',d:[],v:''},P=['пн','вт','ср','чт','пт','сб'];
function soob(){const d=P.filter(q=>V.d.includes(q)),dn=d.length>1?d.slice(0,-1).join(', ')+' и '+d.at(-1):d[0]||'',kogda=[dn,V.v].filter(Boolean).join(', ');
 const t=`Юлия, здравствуйте! Хочу ${V.n||'на тренировку'}.${kogda?` Удобно: ${kogda}.`:''} Есть место?`;$('#soob').textContent=t;$('#otpr').href='https://t.me/designby_yu?text='+encodeURIComponent(t)}
const odin=(q,p)=>$$(q+' button').forEach(b=>b.onclick=()=>{const b2=b.getAttribute('aria-pressed')!=='true';$$(q+' button').forEach(e=>e.setAttribute('aria-pressed',false));b.setAttribute('aria-pressed',b2);V[p]=b2?b.dataset.v:'';soob()});
odin('#vn','n');odin('#vv','v');$$('#vd button').forEach(b=>b.onclick=()=>{const v=b.dataset.v,e=!V.d.includes(v);V.d=e?[...V.d,v]:V.d.filter(q=>q!==v);b.setAttribute('aria-pressed',e);soob()});
$$('[data-nap]').forEach(a=>a.addEventListener('click',()=>{const b=$(`#vn [data-n=${a.dataset.nap}]`);if(b.getAttribute('aria-pressed')!=='true')b.click()}));soob();
})();
