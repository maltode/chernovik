// Пример записи: ученик записался, студия отметила приход, занятие списалось. Никуда ничего не отправляет и не хранит
(()=>{const $=i=>document.getElementById(i),k=$('kl'),z=$('zapb'),p=$('prish'),kn=[...document.querySelectorAll('.kv button')];let n=8,b=0,zap=false,ruka=false,vid=false,kon='';
const sl=x=>x%10===1&&x%100!==11?'занятие осталось':x%10>1&&x%10<5&&(x%100<12||x%100>14)?'занятия осталось':'занятий осталось';
const pok=()=>{[...k.children].forEach((e,i)=>e.classList.toggle('bylo',i<b));$('ost').textContent=n-b;$('osl').textContent=sl(n-b);z.disabled=zap;z.textContent=zap?'Вы записаны':b<n?'Записаться на занятие':'Показать сначала';$('str').hidden=!zap;$('pus').hidden=zap||!!kon;$('kost').textContent='Осталось '+(n-b)+' из '+n;$('itog').textContent=zap?'':kon};
const nov=x=>{n=x;b=0;zap=false;kon='';k.innerHTML='<li></li>'.repeat(n);kn.forEach(e=>e.setAttribute('aria-pressed',+e.dataset.n===n));pok()};
const zapis=()=>{if(b>=n)return nov(n);zap=true;kon='';pok()},prishel=()=>{b++;zap=false;kon='Отмечено, занятие списалось. Осталось '+(n-b)+' из '+n;pok()};
kn.forEach(e=>e.onclick=()=>{ruka=true;nov(+e.dataset.n)});z.onclick=()=>{ruka=true;zapis()};p.onclick=()=>{ruka=true;prishel()};nov(8);
if(matchMedia('(prefers-reduced-motion:reduce)').matches||!('IntersectionObserver'in window)){b=2;zapis();return}
new IntersectionObserver(e=>vid=e[0].isIntersecting,{threshold:.5}).observe(k);setInterval(()=>{if(!vid||ruka||(b>=3&&!zap))return;zap?prishel():zapis()},1700)})();
