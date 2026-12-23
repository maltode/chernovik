/* Общее поведение: tyan() для «потяните» и форма заявки. Живая вещь дописывает заявку через Zayavka.dobavit('ключ','строка') */
function $(s,k){return (k||document).querySelector(s)}function $$(s,k){return [].slice.call((k||document).querySelectorAll(s))}
var spokojno=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function rub(n){return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,'\u00a0')+'\u00a0₽'}
function tyan(el,o){ // o: {start(x,y), hod(доляX,доляY,dx,dy), konec(), klav(шаг), os:'y'}; палец, мышь и стрелки одинаково
  var id=null,r,px,py;el.style.touchAction=o.os==='y'?'pan-x':'pan-y';
  function m(e){return [(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]}
  el.addEventListener('pointerdown',function(e){if(e.button)return;id=e.pointerId;r=el.getBoundingClientRect();px=e.clientX;py=e.clientY;try{el.setPointerCapture(id)}catch(q){}var p=m(e);if(o.start)o.start(p[0],p[1])});
  el.addEventListener('pointermove',function(e){if(e.pointerId!==id)return;var p=m(e);o.hod(p[0],p[1],(e.clientX-px)/r.width,(e.clientY-py)/r.height);px=e.clientX;py=e.clientY});
  ['pointerup','pointercancel','lostpointercapture'].forEach(function(n){el.addEventListener(n,function(){if(id!==null){id=null;if(o.konec)o.konec()}})});
  el.addEventListener('dragstart',function(e){e.preventDefault()});
  if(o.klav)el.addEventListener('keydown',function(e){var k={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key];if(k){e.preventDefault();o.klav(k)}});
}
var Zayavka=(function(){
  var d={},f=$('#forma'),box=$('#dobavka'),G=$('#gotovo');
  function tekst(){return Object.keys(d).map(function(k){return d[k]}).filter(Boolean).join('\n')}
  function dobavit(k,t){d[k]=t;if(box){var s=tekst();box.hidden=!s;box.textContent=s}}
  $$('[data-vybor]').forEach(function(a){a.addEventListener('click',function(){dobavit('vybor','Выбрано: '+a.dataset.vybor)})});
  if(!f)return{dobavit:dobavit,tekst:tekst};
  function osh(p,t){var o=$('#o-'+(p.name||p.id));p.setAttribute('aria-invalid',t?'true':'false');if(o){o.hidden=!t;o.textContent=t||'';if(t)p.setAttribute('aria-describedby',o.id);else p.removeAttribute('aria-describedby')}}
  function proverit(p){var v=(p.value||'').trim();
    if(p.type==='checkbox')return p.required&&!p.checked?'Поставьте отметку, без неё заявку принять нельзя':'';
    if(p.required&&!v)return p.type==='tel'?'Напишите телефон, чтобы мы могли ответить':'Заполните это поле';
    if(p.type==='tel'&&v){var n=v.replace(/\D/g,'').length;if(n<10||n>15)return 'Проверьте номер: в нём должно быть хотя бы 10 цифр'}
    if(p.type==='email'&&v&&!/^\S+@\S+\.\S+$/.test(v))return 'Проверьте почту: нужен вид имя@почта.рф';
    return ''}
  var P=$$('input:not(.lovushka),textarea',f);P.forEach(function(p){p.addEventListener('input',function(){if(p.getAttribute('aria-invalid')==='true')osh(p,proverit(p))});p.addEventListener('change',function(){if(p.getAttribute('aria-invalid')==='true')osh(p,proverit(p))})});
  function pokazat(t){f.hidden=true;G.hidden=false;G.innerHTML='';t.forEach(function(x){var e=document.createElement(x[0]);e.textContent=x[1];if(x[2])e.className=x[2];G.appendChild(e)});G.focus({preventScroll:true});G.scrollIntoView({block:'center',behavior:spokojno?'auto':'smooth'})}
  f.addEventListener('submit',function(e){e.preventDefault();var pervoe=null;P.forEach(function(p){var t=proverit(p);osh(p,t);if(t&&!pervoe)pervoe=p});if(pervoe){pervoe.focus();return}
    if($('.lovushka',f).value)return; // поле-ловушку заполняют только программы
    var s=[];P.forEach(function(p){if(p.type!=='checkbox'&&p.value.trim())s.push($('label[for="'+p.id+'"]').firstChild.textContent.trim()+': '+p.value.trim())});var t=s.concat(tekst()||[]).join('\n');
    if(f.dataset.kuda==='pokaz'){pokazat([['h3','Так выглядит заявка у владельца'],['p',t,'soobshchenie'],['p','Это пример сайта, поэтому сообщение никуда не ушло. На вашем сайте оно придёт на почту или в мессенджер сразу.']]);return}
    var k=$('.kn',f);k.disabled=true;
    fetch(f.dataset.kuda==='pochta'?'forma.php':f.dataset.adres,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({tekst:t,stranica:location.href})}).then(function(r){if(!r.ok)throw 0;pokazat([['h3','Заявка принята'],['p','Мы получили ваше сообщение и ответим в рабочее время.'],['p',t,'soobshchenie']])}).catch(function(){k.disabled=false;var o=$('.pod-knopkoj',f);o.textContent='Не получилось отправить. Проверьте связь и нажмите ещё раз или позвоните нам.';o.className='pod-knopkoj osh'})});
  return{dobavit:dobavit,tekst:tekst}})();

/* Живая вещь: кружка крутится, красится и подписывается именем. 30 кадров оборота в одном листе, краска ложится умножением, имя рисует страница */
(function(){
  var C=[{n:'кирпич',k:'#b8472c',f:'#f3ab8c',t:'#35100a',g:'#fff4ea'},{n:'хвоя',k:'#2f6350',f:'#a9ccab',t:'#0f2a20',g:'#eef7ee'},{n:'ночь',k:'#2a4580',f:'#a9c2ea',t:'#0f1d3f',g:'#eef3ff'},{n:'сливки',k:'#f3e8d0',f:'#dfb263',t:'#33210a',g:'#6b4d1c'}],SUM={1:2490,2:4480,4:7960},SHT={1:'1 штука',2:'2 штуки',4:'4 штуки'};
  var c=$('#kr'),x=c.getContext('2d'),c2=$('#kr2'),cv=0,n=1,ug=24,tronuli=false,imya='',W=440,H=500,N=30,K=6,gotov=0,polno=false;
  var pr=new Image(),prm=new Image(),li=new Image(),lim=new Image(),kras=document.createElement('canvas');kras.width=W;kras.height=H;var kx=kras.getContext('2d');
  pr.onload=prm.onload=function(){if(++gotov===2){ris();ris2()}};pr.src='img/kr.webp';prm.src='img/kr-m.webp';
  // остальные кадры грузим после первого показа
  function vsyo(){var g=0;li.onload=lim.onload=function(){if(++g===2){polno=true;ris();podskazka()}};li.src='img/krug.webp';lim.src='img/krug-m.webp'}
  if(document.readyState==='complete')setTimeout(vsyo,60);else addEventListener('load',function(){setTimeout(vsyo,60)});
  function kadr(g,w,h,a,podpis){var i=polno?((Math.round(a/12)%N)+N)%N:2,M=w/W;
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h);kx.globalCompositeOperation='source-over';kx.clearRect(0,0,W,H);
    if(polno){g.drawImage(li,i%K*W,Math.floor(i/K)*H,W,H,0,0,w,h);kx.drawImage(lim,i%K*W/2,Math.floor(i/K)*H/2,W/2,H/2,0,0,W,H)}else{g.drawImage(pr,0,0,w,h);kx.drawImage(prm,0,0,W,H)}
    kx.globalCompositeOperation='source-in';kx.fillStyle=C[cv].k;kx.fillRect(0,0,W,H);g.globalCompositeOperation='multiply';g.drawImage(kras,0,0,w,h);g.globalCompositeOperation='source-over';
    if(podpis)nadpis(g,M,podpis,(polno?i*12:24)*Math.PI/180)}
  // имя обёрнуто вокруг цилиндра: режем надпись на столбики и раскладываем по дуге
  var lt=document.createElement('canvas'),lx=lt.getContext('2d'),lp=document.createElement('canvas'),px=lp.getContext('2d'),R=113;
  function nadpis(g,M,s,a){var P=2,rz=64;lx.font='400 '+rz*P+'px Zag,sans-serif';var sh=lx.measureText(s).width/P,mx=R*2.05;if(sh>mx){rz=rz*mx/sh;sh=mx}
    lt.width=Math.ceil(sh*P)+8;lt.height=Math.ceil(rz*1.5*P);lx.font='400 '+rz*P+'px Zag,sans-serif';lx.fillStyle=C[cv].g;lx.textBaseline='middle';lx.fillText(s,4,lt.height/2);
    lp.width=W*M;lp.height=H*M;var hh=lt.height/P,shag=1;for(var u=0;u<lt.width;u+=shag){var d=(u/P-lt.width/P/2)/R,q=a+d,co=Math.cos(q);if(co<.06)continue;var X=220+R*Math.sin(q),X2=220+R*Math.sin(q+shag/P/R),Y=236+22*co;px.drawImage(lt,u,0,shag,lt.height,X*M,(Y-hh/2)*M,(X2-X)*M+1,hh*M)}g.globalAlpha=.93;g.drawImage(lp,0,0);g.globalAlpha=1}
  function chto(){return imya||(trogalImya?'':'Аня')}var trogalImya=false;
  function ris(){if(gotov<2)return;kadr(x,c.width,c.height,ug,chto());var u=((Math.round(ug)%360)+360)%360;c.setAttribute('aria-valuenow',u);c.setAttribute('aria-valuetext',u<60||u>300?'Имя спереди':u<150?'Ручка сзади справа':u<210?'Видна обратная сторона':'Ручка спереди')}
  function ris2(){if(gotov>1)kadr(c2.getContext('2d'),c2.width,c2.height,24,imya)}
  function itog(){var s=rub(SUM[n]);$$('[data-summa]').forEach(function(a){a.textContent='Заказать за '+s});$('#forma .kn').textContent='Заказать за '+s;Zayavka.dobavit('tovar','Кружка «Печка», цвет '+C[cv].n+(imya?', имя «'+imya+'»':', без имени')+'\n'+SHT[n]+', '+s+(n>1?', доставка бесплатно':' и доставка 350\u00a0₽'))}
  function cvet(i){cv=i;var r=document.documentElement.style;r.setProperty('--cv',C[i].f);r.setProperty('--tem',C[i].t);r.setProperty('--kr',i===3?'#7a5420':i===0?'#a83d24':C[i].k);var m=$('meta[name=theme-color]');if(m)m.content=C[i].f;$$('.cveta button').forEach(function(b,j){b.setAttribute('aria-pressed',i===j)});ris();ris2();itog()}
  $$('.cveta button').forEach(function(b,i){b.addEventListener('click',function(){cvet(i)})});
  $$('.nabory button').forEach(function(b){b.addEventListener('click',function(){n=+b.dataset.n;$$('.nabory button').forEach(function(q){q.setAttribute('aria-pressed',q===b)});itog()})});
  var pole=$('#gravirovka');pole.addEventListener('input',function(){trogalImya=true;stop();imya=pole.value.replace(/[<>]/g,'').trim();k_uglu(0);ris();ris2();itog()});
  pole.addEventListener('keydown',function(e){if(e.key==='Enter')pole.blur()});
  // вращение: палец, мышь, стрелки, лёгкий докат
  var v=0,rt;function stop(){tronuli=true;$('#kruti').classList.add('net');cancelAnimationFrame(rt)}
  function k_uglu(z){cancelAnimationFrame(rt);var d=((z-ug+540)%360)-180;if(spokojno||Math.abs(d)<2){ug=z;ris();return}(function s(){d=((z-ug+540)%360)-180;ug+=d*.2;ris();if(Math.abs(d)>1)rt=requestAnimationFrame(s);else{ug=z;ris()}})()}
  tyan(c,{start:function(){stop();v=0},hod:function(X,Y,dx){v=dx*190;ug+=v;ris()},konec:function(){if(spokojno)return;(function s(){v*=.92;ug+=v;ris();if(Math.abs(v)>.4)rt=requestAnimationFrame(s)})()},klav:function(s){stop();ug+=s*12;ris()}});
  function podskazka(){if(spokojno||tronuli)return;var t0=0;rt=requestAnimationFrame(function s(t){if(tronuli)return;if(!t0)t0=t;var q=(t-t0)/1000;ug=24-46*Math.sin(q*1.1)*Math.min(1,q);ris();if(q<8.5)rt=requestAnimationFrame(s)})}
  itog();if(document.fonts&&document.fonts.ready)document.fonts.load('64px Zag','Аня').then(function(){ris();ris2()});
})();
