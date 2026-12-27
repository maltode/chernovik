// Карта абонемента: штампы ставятся сами, нажатие отмечает занятие. Это образец, никуда ничего не отправляет
(()=>{const k=document.getElementById('kl'),o=document.getElementById('ost'),s=document.getElementById('osl'),p=document.getElementById('prish'),kn=[...document.querySelectorAll('.kv button')];let n=8,b=0,ruka=false,vid=false;
const sl=x=>x%10===1&&x%100!==11?'занятие осталось':x%10>1&&x%10<5&&(x%100<12||x%100>14)?'занятия осталось':'занятий осталось';
const pok=()=>{[...k.children].forEach((e,i)=>e.classList.toggle('bylo',i<b));o.textContent=n-b;s.textContent=sl(n-b);p.textContent=b<n?'Пришли на занятие':'Показать сначала'};
const nov=x=>{n=x;b=0;k.innerHTML='<li></li>'.repeat(n);kn.forEach(e=>e.setAttribute('aria-pressed',+e.dataset.n===n));pok()};
kn.forEach(e=>e.onclick=()=>{ruka=true;nov(+e.dataset.n)});p.onclick=()=>{ruka=true;b=b<n?b+1:0;pok()};nov(8);
if(matchMedia('(prefers-reduced-motion:reduce)').matches||!('IntersectionObserver'in window)){b=3;pok();return}
new IntersectionObserver(e=>vid=e[0].isIntersecting,{threshold:.5}).observe(k);setInterval(()=>{if(vid&&!ruka&&b<3){b++;pok()}},1100)})();
