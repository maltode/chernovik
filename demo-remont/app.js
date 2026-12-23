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

/* Живая вещь: граница ремонта. Тянешь скотч, видно сделанное и сколько за него заплачено. Доли этапов взяты из той же сметы */
(function(){
  var R=[['Электрика и трубы',2300,'Сейчас тянем проводку и трубы'],['Штукатурка стен',2600,'Сейчас штукатурим стены'],['Стяжка пола',1900,'Сейчас заливаем стяжку'],['Плитка',3100,'Сейчас кладём плитку'],['Покраска или обои',1900,'Сейчас красим стены'],['Полы',1700,'Сейчас укладываем паркет'],['Плинтусы, двери, уборка',1000,'Сейчас ставим плинтусы и моем окна']],M=14500;
  var k=$('#komnata'),s=$('#skotch'),d=40,m=28,imya='Студия 28\u00a0м²',nado=true,rt;
  function chislo(n){return rub(n).replace(/\u00a0₽$/,'')}
  function pokaz(q,bez){d=Math.max(0,Math.min(100,q));k.style.setProperty('--d',d+'%');var z=d/100*M,sum=0,i=0,t,vs=M*m;for(;i<R.length;i++){if(z<sum+R[i][1]-1)break;sum+=R[i][1]}
    t=d<1?'Ещё не начали, и вы ничего не должны':i>=R.length?'Готово. Ключи ваши':R[i][2];$('#etap').textContent=t;
    var zap=sum*m; /* платят только за закрытые этапы, поэтому сумма растёт ступенями */$('#zaplacheno').textContent=rub(zap);$('#iz').textContent='из\u00a0'+rub(vs);s.setAttribute('aria-valuenow',Math.round(d));s.setAttribute('aria-valuetext','Готово '+Math.round(d)+' процентов, заплачено '+rub(zap)+'. '+t);
    $$('#stroki tr').forEach(function(tr,j){tr.classList.toggle('oplachen',j<i)})}
  function smeta(){$$('#stroki tr').forEach(function(tr,j){tr.children[2].textContent=chislo(R[j][1]*m)});$('#vsego').textContent=chislo(M*m);$('#cap').textContent=imya;Zayavka.dobavit('komnata',imya+', ориентир '+rub(M*m)+' за работу')}
  function stop(){nado=false;cancelAnimationFrame(rt)}
  tyan(k,{start:function(x){stop();pokaz(x*100)},hod:function(x){pokaz(x*100)},klav:null});
  s.addEventListener('keydown',function(e){var q={ArrowRight:2,ArrowUp:2,ArrowLeft:-2,ArrowDown:-2,PageUp:10,PageDown:-10}[e.key];if(q||e.key==='Home'||e.key==='End'){e.preventDefault();stop();pokaz(q?Math.round(d)+q:e.key==='Home'?0:100)}});
  $$('.komnaty button').forEach(function(b){b.addEventListener('click',function(){m=+b.dataset.m;imya=b.textContent.trim();$$('.komnaty button').forEach(function(q){q.setAttribute('aria-pressed',q===b)});smeta();pokaz(d)})});
  smeta();pokaz(40);
  // подсказка: скотч один раз сам проезжает и возвращается, пока его не тронули
  if(!spokojno){var t0=0;setTimeout(function(){rt=requestAnimationFrame(function g(t){if(!nado)return;if(!t0)t0=t;var q=(t-t0)/3200;pokaz(40+26*Math.sin(Math.min(1,q)*Math.PI*2)*(1-Math.min(1,q)*.4));if(q<1)rt=requestAnimationFrame(g);else pokaz(40)})},900)}
})();
