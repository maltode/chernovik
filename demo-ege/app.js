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
    if(p.required&&!v)return p.type==='tel'?'Напишите телефон, чтобы я мог ответить':'Заполните это поле';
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

/* Задача на первом экране: выбор задания, ответ, шаг, на котором появилась ошибка */
(function(){
  var K={ // ответ: [верно ли, что сказать, на каком шаге разбора]
    6:{verno:'3','-5':[0,'Нет. Число −5 появилось, когда уравнение возвели в квадрат. Исходному оно не подходит.','r6-3','Ваш ответ −5 появился здесь'],'5':[0,'Нет. Пятёрка выходит, если перепутать знаки корней. Подстановка это сразу показывает.','r6-3','Ваш ответ 5 появился здесь'],'3':[1,'Верно, это 1 балл. Осталось сверить ход решения.','r6']},
    16:{verno:'840 000 ₽','720':[0,'Нет. Так выйдет, если взять 20 % один раз. А долг растёт каждый январь.','r16-2','Ваш ответ 720 000 появился здесь'],'960':[0,'Нет. Так выйдет, если каждый год брать 20 % от всей суммы. А банк берёт их с остатка.','r16-2','Ваш ответ 960 000 появился здесь'],'840':[1,'Верно. На экзамене 2 балла дадут, если записано и решение.','r16']},
    18:{verno:'[3; 5)','(3; 5)':[0,'Почти. Потеряна тройка: при ней корней тоже ровно два.','r18-4','Ваш ответ (3; 5) появился здесь'],'[3; 5]':[0,'Почти. Пятёрка лишняя: при ней корень один.','r18-4','Ваш ответ [3; 5] появился здесь'],'[3; 5)':[1,'Верно. На экзамене 4 балла дадут, если записано и решение.','r18']}};
  var itog=$('#itog'),prov=$('#prov'),kn=$('#k-shagu'),nach=itog.textContent,dano={};
  function metki(z){$$('#r'+z+' .metka').forEach(function(m){m.remove()});$$('#r'+z+' .tut').forEach(function(e){e.classList.remove('tut')})}
  function skazat(z){var o=dano[z];prov.hidden=!o;if(!o){itog.textContent=nach;kn.hidden=true;return}
    prov.innerHTML=$('#proverki [data-k="'+z+':'+o+'"]').innerHTML;
    var k=K[z][o];itog.textContent=k[1];kn.hidden=false;kn.href='#'+k[2];kn.textContent=k[0]?'Сверить решение':'Показать шаг с ошибкой'}
  function pokazat(z){$$('.vybor a').forEach(function(a){var t=a.dataset.z===z;a.classList.toggle('on',t);a.setAttribute('aria-pressed',t)});
    $$('.z').forEach(function(e){e.classList.toggle('on',e.id==='u'+z)});$$('.razbor article').forEach(function(e){e.classList.toggle('on',e.id==='r'+z)});skazat(z)}
  function otvetit(z,o){dano[z]=o;var k=K[z][o];
    $$('#u'+z+' .otvety button').forEach(function(b){var s=b.dataset.o===o;b.setAttribute('aria-pressed',s);b.classList.toggle('net',s&&!k[0]);b.classList.toggle('da',s&&!!k[0])});
    metki(z);if(!k[0]){var li=document.getElementById(k[2]),m=document.createElement('span');m.className='metka';m.textContent=k[3];li.classList.add('tut');$('aside',li).prepend(m)}
    skazat(z);var vid=$('#u'+z+' .otvety button[data-o="'+o+'"]').textContent;
    Zayavka.dobavit('z'+z,'Задание '+z+': ответ '+vid+(k[0]?', верно':', верный '+K[z].verno))}
  $$('.vybor a').forEach(function(a){a.setAttribute('role','button');a.addEventListener('click',function(e){e.preventDefault();pokazat(a.dataset.z)});a.addEventListener('keydown',function(e){if(e.key===' '){e.preventDefault();pokazat(a.dataset.z)}})});
  $$('.otvety button').forEach(function(b){b.addEventListener('click',function(){otvetit(b.closest('.z').id.slice(1),b.dataset.o)})});
  pokazat('6');
})();
