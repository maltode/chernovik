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

/* Живая вещь: точка на графике. Касательная поворачивается за пальцем, три места с нулевой производной надо найти самому */
(function(){
  var c=$('#gr'),x=c.getContext('2d'),W,H,D,K=.3,EX=[-2,.6,3],X0=-3.25,X1=4.15,Y0=-1.75,Y1=3.75;
  function f(t){return -K*(t*t*t*t/4-1.6*t*t*t/3-2.7*t*t+3.6*t)}
  function p(t){return -K*(t+2)*(t-.6)*(t-3)}
  var t=-2.75,najdeno=[],nachalo=0,trogal=false,sek=0,metka=$('#tyani'),slovo=$('#slovo'),ruka=$('.ruka');
  function sx(a){return (a-X0)/(X1-X0)*W}function sy(b){return H-(b-Y0)/(Y1-Y0)*H}
  function razmer(){var r=c.getBoundingClientRect();if(!r.width)return;D=Math.min(2.5,window.devicePixelRatio||1);W=r.width;H=r.height;c.width=Math.round(W*D);c.height=Math.round(H*D);ris()}
  // линия «от руки»: лёгкая неровность, одинаковая при каждой перерисовке
  function liniya(a,b,cv,w,g){g.beginPath();for(var i=0;i<=90;i++){var q=a+(b-a)*i/90,X=sx(q),Y=sy(f(q))+Math.sin(q*9)*.5;i?g.lineTo(X,Y):g.moveTo(X,Y)}g.strokeStyle=cv;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.stroke()}
  function osi(g){g.strokeStyle='#50546b';g.lineWidth=1.5;g.beginPath();g.moveTo(8,sy(0));g.lineTo(W-10,sy(0));g.moveTo(sx(0),H-6);g.lineTo(sx(0),10);g.moveTo(W-18,sy(0)-5);g.lineTo(W-9,sy(0));g.lineTo(W-18,sy(0)+5);g.moveTo(sx(0)-5,19);g.lineTo(sx(0),9);g.lineTo(sx(0)+5,19);g.stroke()}
  function galka(g,X,Y){g.strokeStyle='#c0241b';g.lineWidth=3;g.beginPath();g.ellipse(X,Y,19,16,-.25,.4,6.5);g.stroke()}
  function ris(){if(!W)return;x.setTransform(D,0,0,D,0,0);x.clearRect(0,0,W,H);osi(x);liniya(X0+.05,X1-.05,'#1c2f86',W>700?5:4,x);
    x.font='italic 20px Zag,Georgia,serif';x.fillStyle='#50546b';x.fillText('x',W-20,sy(0)+22);x.fillText('y',sx(0)+10,22);
    najdeno.forEach(function(q){galka(x,sx(q),sy(f(q)));x.font='600 24px Ruka,cursive';x.fillStyle='#c0241b';x.textAlign=q>2?'right':'left';x.fillText('f′ = 0',sx(q)+(q===.6?-24:q>2?-20:20),sy(f(q))+(q===.6?42:-16));x.textAlign='left'});
    // касательная: наклон в пикселях, длина одинаковая
    var X=sx(t),Y=sy(f(t)),k=-p(t)*(H/(Y1-Y0))/(W/(X1-X0)),L=Math.min(W*.3,230),u=1/Math.sqrt(1+k*k);
    x.strokeStyle='#c0241b';x.lineWidth=3;x.beginPath();x.moveTo(X-L*u,Y-L*u*k);x.lineTo(X+L*u,Y+L*u*k);x.stroke();
    x.fillStyle='#fff';x.strokeStyle='#c0241b';x.lineWidth=4;x.beginPath();x.arc(X,Y,13,0,7);x.fill();x.stroke();x.fillStyle='#c0241b';x.beginPath();x.arc(X,Y,5,0,7);x.fill();
    var mw=metka.offsetWidth,mx=Math.max(8,Math.min(W-mw-8,X-mw/2));metka.style.transform='translate('+mx+'px,'+Math.min(H-44,Y+30)+'px)'}
  function skazat(){var q=p(t),nol=Math.abs(q)<.012,s;
    if(nol)s=Math.abs(t-.6)<.1?'Дно ямы. Касательная лежит ровно: ноль':'Вершина. Касательная лежит ровно: ноль';else s=q>0?'График идёт вверх, производная больше нуля':'График идёт вниз, производная меньше нуля';
    if(slovo.textContent!==s)slovo.textContent=s;ruka.classList.toggle('nol',nol);c.setAttribute('aria-valuenow',Math.round(t*10));c.setAttribute('aria-valuetext',s)}
  function postavit(q){t=Math.max(X0+.12,Math.min(X1-.12,q));
    EX.forEach(function(e){if(Math.abs(t-e)<.095){t=e; /* меньше шага стрелки (0,1), иначе с клавиатуры не выйти из ямы */ if(trogal&&najdeno.indexOf(e)<0){najdeno.push(e);$('#n').textContent=najdeno.length;if(navigator.vibrate&&navigator.userActivation&&navigator.userActivation.hasBeenActive)try{navigator.vibrate(12)}catch(z){}if(najdeno.length===3)gotovo()}}});skazat();ris()}
  function nachat(){if(!trogal){trogal=true;nachalo=Date.now();metka.classList.add('net')}}
  function gotovo(){sek=Math.max(1,Math.round((Date.now()-nachalo)/1000));var d=sek%10,h=sek%100,s=sek+' '+(d===1&&h!==11?'секунду':d>1&&d<5&&(h<12||h>14)?'секунды':'секунд');
    $('#itog').textContent=(sek<=120?'Все три за '+s+'. ':'Все три найдены. ')+'Похожие задания бывают в первой части ЕГЭ.';$('#posle').hidden=false;Zayavka.dobavit('graf','Задание с графиком решено'+(sek<=120?' за '+s:''))}
  $('#zanovo').addEventListener('click',function(){najdeno=[];trogal=false;$('#n').textContent='0';$('#posle').hidden=true;metka.classList.remove('net');postavit(-2.75);c.focus({preventScroll:true})});
  function k_pal(dx){nachat();postavit(X0+dx*(X1-X0))}
  tyan(c,{start:k_pal,hod:k_pal,klav:function(s){nachat();postavit(Math.round((t+s*.1)*10)/10)}});
  // подсказка: точка сама чуть едет туда и обратно, пока её не тронули
  if(!spokojno){var t0=0;requestAnimationFrame(function shag(v){if(trogal)return;if(!t0)t0=v;var q=(v-t0)/1000;if(q<9){t=-2.75+.42*(1-Math.cos(q*1.4))/2;skazat();ris()}if(q<9)requestAnimationFrame(shag);else{t=-2.75;skazat();ris()}})}
  // набросок в тетради
  function konspekt(){var k=$('#konspekt'),r=k.getBoundingClientRect(),g=k.getContext('2d'),a=[W,H,D];D=Math.min(2,window.devicePixelRatio||1);W=r.width||320;H=W*300/640;k.width=W*D;k.height=H*D;g.setTransform(D,0,0,D,0,0);osi(g);liniya(X0+.1,X1-.1,'#1c2f86',3.5,g);g.strokeStyle='#c0241b';g.lineWidth=2.5;EX.forEach(function(e){g.beginPath();g.moveTo(sx(e)-W*.09,sy(f(e))+1);g.lineTo(sx(e)+W*.09,sy(f(e))-1);g.stroke()});W=a[0];H=a[1];D=a[2]}
  function vse(){razmer();konspekt();razmer()}
  vse();skazat();var shir=innerWidth;addEventListener('resize',function(){if(innerWidth!==shir||innerWidth>900){shir=innerWidth;vse()}});if(document.fonts&&document.fonts.ready)document.fonts.ready.then(vse);
})();
