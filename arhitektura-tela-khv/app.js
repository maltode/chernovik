// «Архитектура тела»: башенка из брусков, цены разово и абонементом, сообщение Алине
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)],tiho=matchMedia('(prefers-reduced-motion:reduce)').matches;
let vybrat=()=>{};

// башенка: один брусок сдвинули, остальные подстраиваются пружиной
{const box=$('#bash'),B=$$('.br',box),tab=$('#tab'),n=B.length,p=Array(n).fill(0),v=Array(n).fill(0),c=Array(n).fill(0);let ruka=false,vid=true,zhd=0,t0=0,tyn=null,u=1,akt=-1;
const mer=()=>{u=box.clientHeight/4.55};mer();
const ris=()=>B.forEach((b,i)=>{b.style.transform=`translate(${(p[i]*.9135*u).toFixed(2)}px,${(p[i]*.105*u).toFixed(2)}px) rotate(${(Math.max(-3,Math.min(3,v[i]*1.1))).toFixed(2)}deg)`});
const cikl=t=>{zhd=0;const d=Math.min(.03,(t-t0)/1000||.016);t0=t;let e=0;for(let i=0;i<n;i++){const zh=tyn===i?420:70-i*6,z=tyn===i?34:7;v[i]+=((c[i]-p[i])*zh-v[i]*z)*d;p[i]+=v[i]*d;e+=Math.abs(v[i])+Math.abs(c[i]-p[i])}ris();if(e>.004&&vid)pusk();else if(vid){p.forEach((_,i)=>{p[i]=c[i];v[i]=0});ris()}};
const pusk=()=>{if(!zhd)zhd=requestAnimationFrame(cikl)};
const sdvig=(j,d)=>{for(let i=0;i<n;i++){const r=Math.abs(i-j);c[i]=i===j?d:d*(r%2?-.62:.42)/(1+(r-1)*.35)*(i<j?.55:1)}t0=performance.now();pusk()};
const rovno=()=>{c.fill(0);t0=performance.now();pusk()};
const pokaz=j=>{if(j===akt)return;akt=j;B.forEach((b,i)=>b.setAttribute('aria-pressed',i===j));const b=B[j].dataset;$('.q',tab).textContent=b.q;$('.n b',tab).textContent=b.n;$('.n span',tab).textContent=b.c;$('.ss',tab).onclick=()=>vybrat(b.us)};
new ResizeObserver(()=>{mer();ris()}).observe(box);
// играет само, пока не тронули
const por=[1,3,0,4,2];let k=0,tm;const shag=()=>{if(ruka)return;if(vid&&!document.hidden){const j=por[k%5];pokaz(j);if(!tiho){sdvig(j,k%2?-.55:.55);setTimeout(()=>{if(!ruka)rovno()},1900);}k++}tm=setTimeout(shag,4200)};pokaz(1);setTimeout(shag,700);
new IntersectionObserver(z=>{vid=z[0].isIntersecting;if(vid){t0=performance.now();pusk()}}).observe(box);
B.forEach((b,j)=>{let x0=0,ved=false,dv=0;
 b.addEventListener('pointerdown',e=>{ruka=true;clearTimeout(tm);x0=e.clientX;dv=0;ved=true;b.setPointerCapture(e.pointerId);pokaz(j)});
 b.addEventListener('pointermove',e=>{if(!ved)return;dv=(e.clientX-x0)/u/.9135;if(Math.abs(dv)>.04){tyn=j;sdvig(j,Math.max(-.75,Math.min(.75,dv)))}});
 const kon=()=>{if(!ved)return;ved=false;tyn=null;if(Math.abs(dv)<.05){sdvig(j,.4);setTimeout(()=>{if(tyn===null)rovno()},900)}else rovno()};
 b.addEventListener('pointerup',kon);b.addEventListener('pointercancel',kon);
 b.addEventListener('click',e=>{if(e.detail===0){ruka=true;clearTimeout(tm);pokaz(j);sdvig(j,.4);setTimeout(rovno,900)}})});
box.dataset.zhiva='da'}

// цены: один сеанс или абонемент
$$('.per-k button').forEach(b=>b.onclick=()=>{const a=b.dataset.v==='a';$$('.per-k button').forEach(x=>x.setAttribute('aria-pressed',x===b));
 $$('.ce').forEach(c=>{const d=c.dataset;if(!a){c.textContent=d.r;return}if(d.a){c.textContent=d.a;const s=document.createElement('small');s.textContent='по '+d.s+' за сеанс';c.append(s)}else c.textContent=d.r});
 $$('#pr li').forEach(l=>l.hidden=a&&!$('.ce',l).dataset.a);
 $('#vv').textContent=a?'Пять сеансов на месяц. Абонемент есть на четыре процедуры.':'Нажмите на строку: там коротко, что это и кому нельзя.'});

// запись: отметки собираются в сообщение
{const vyb={},puz=$('#puz'),F=$$('.zap fieldset');let ruka=false;
const kus=(t,s)=>{if(!s){puz.append(t);return}const m=document.createElement('mark');m.textContent=t;puz.append(m)};
const sob=()=>{puz.textContent='';kus('Здравствуйте, Алина! Хочу записаться');if(vyb.chto){kus(' на ');kus(vyb.chto,1)}kus('.');
 if(vyb.den||vyb.chas){kus(' Удобно ');kus([vyb.den,vyb.chas].filter(Boolean).join(' '),1);kus('.')}
 kus(' Есть свободное время?');const t=encodeURIComponent(puz.textContent);$('#wa').href='https://wa.me/79242143591?text='+t;$('#tg').href='https://t.me/architektura_tela?text='+t};
const otm=b=>{const f=b.parentElement;$$('button',f).forEach(x=>x.setAttribute('aria-pressed',x===b));vyb[f.dataset.k]=b.dataset.t;sob()};
F.forEach(f=>$$('button',f).forEach(b=>{b.setAttribute('aria-pressed','false');b.onclick=()=>{ruka=true;otm(b)}}));sob();
vybrat=id=>{const b=$(`[data-k=chto] [data-id=${id}]`);if(b){ruka=true;otm(b)}};
$$('a[data-u]').forEach(a=>a.addEventListener('click',()=>vybrat(a.dataset.u)));
new IntersectionObserver((z,o)=>{if(!z[0].isIntersecting)return;o.disconnect();[[0,0],[1,1],[2,2]].forEach(([i,j],k)=>setTimeout(()=>{if(!ruka)otm($$('button',F[i])[j])},tiho?0:600+k*800))},{threshold:.4}).observe(F[1])}
