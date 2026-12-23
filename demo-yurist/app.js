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

/* Живая вещь: три вопроса, последний день и список бумаг. Срок считается по ст. 1154, 192 и 193 ГК: полгода, выходной и праздник переносят на ближайший рабочий день */
(function(){
  var M=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'],D=$('#den'),S=$('#mes'),G=$('#god'),o={zav:'net',chto:['kv']},segodnya=new Date();segodnya.setHours(12,0,0,0);
  function opt(s,v,t){var e=document.createElement('option');e.value=v;e.textContent=t;s.appendChild(e)}
  for(var i=1;i<32;i++)opt(D,i,i);M.forEach(function(m,j){opt(S,j,m)});for(i=0;i<4;i++)opt(G,segodnya.getFullYear()-i,segodnya.getFullYear()-i);
  var n=new Date(segodnya);n.setDate(n.getDate()-61);D.value=n.getDate();S.value=n.getMonth();G.value=n.getFullYear();
  function slovo(k){var a=k%10,b=k%100;return a===1&&b!==11?'день':a>1&&a<5&&(b<12||b>14)?'дня':'дней'}
  function data(d){return d.getDate()+'\u00a0'+M[d.getMonth()]+'\u00a0'+d.getFullYear()}
  function dnej(g,m){return new Date(g,m+1,0).getDate()}
  /* суббота, воскресенье и праздники из ст. 112 ТК; переносы выходных правительство решает каждый год, их здесь нет */
  function nerab(d){var k=(d.getMonth()+1)*100+d.getDate();return d.getDay()%6===0||k<109||[223,308,501,509,612,1104].indexOf(k)>=0}
  function srok(a){var g=a.getFullYear(),m=a.getMonth()+6;g+=Math.floor(m/12);m%=12;var d=new Date(g,m,Math.min(a.getDate(),dnej(g,m)),12);while(nerab(d))d.setDate(d.getDate()+1);return d}
  var staryj=[];
  function schitat(udar){var g=+G.value,m=+S.value,d=Math.min(+D.value,dnej(g,m));if(d!==+D.value)D.value=d;var a=new Date(g,m,d,12),bud=a>segodnya;if(bud){a=new Date(segodnya);D.value=a.getDate();S.value=a.getMonth();G.value=a.getFullYear()}
    var k=srok(a),ost=Math.round((k-segodnya)/864e5),pozdno=ost<0,B=$('#shtamp');
    $('#ostalos').textContent=pozdno?'Срок вышел':ost===0?'Сегодня':ost+'\u00a0'+slovo(ost);$('#srok').textContent=pozdno?data(k)+', но это не конец':ost===0?'последний день для заявления':'подать заявление до '+data(k);B.classList.toggle('pozdno',pozdno);
    $('.lenta').style.setProperty('--h',Math.max(2,Math.min(100,(segodnya-a)/(k-a)*100))+'%');
    var L=['Ваш паспорт','Свидетельство о смерти','Справка, где человек был прописан в последний день'];
    if(o.zav!=='net')L.push(o.zav==='da'?'Оригинал завещания':'Завещание не ищите: нотариус проверит по общей базе');if(o.zav!=='da')L.push('Бумаги о родстве: свидетельства о рождении и браке');
    if(o.chto.indexOf('kv')>=0)L.push('Документ, по которому досталась квартира: договор, приватизация, решение суда');if(o.chto.indexOf('av')>=0)L.push('Паспорт и свидетельство на машину, отчёт об оценке');if(o.chto.indexOf('de')>=0)L.push('Договор вклада или карта, если нашли. Остальные счета нотариус запросит сам');
    if(pozdno)L.push('Всё, что объясняет задержку: больничный, билеты, письма');
    var U=$('#spisok');U.innerHTML='';L.forEach(function(t){var e=document.createElement('li');e.textContent=t;if(udar&&staryj.indexOf(t)<0)e.className='nov';U.appendChild(e)});staryj=L;
    $('#zametka').textContent=pozdno?'Срок возвращают через суд или с согласия остальных наследников. Если вы живёте в квартире и платите за неё, возможно, наследство уже принято.':ost<31?'Времени мало, но хватит: заявление можно отправить и почтой, подпись на нём заверит любой нотариус.':'';
    $('.dela .kn').textContent=pozdno?'Разобрать мой случай':'Обсудить с юристом';
    if(udar&&!spokojno){B.classList.add('udar');setTimeout(function(){B.classList.remove('udar')},180)}
    var z={net:'нет',da:'есть',hz:'не знаю'},c={kv:'квартира или дом',av:'машина',de:'деньги в банке'};Zayavka.dobavit('delo',(pozdno?'Срок вышел ':'Срок подачи: до ')+data(k)+'\nЗавещание: '+z[o.zav]+'\nОсталось: '+(o.chto.map(function(q){return c[q]}).join(', ')||'не указано'))}
  [D,S,G].forEach(function(s){s.addEventListener('change',function(){schitat(true)})});
  $$('.kn3').forEach(function(r){r.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;if(r.dataset.vopros==='zav'){o.zav=b.dataset.z;$$('button',r).forEach(function(q){q.setAttribute('aria-pressed',q===b)})}else{var on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',on);o.chto=$$('[aria-pressed=true]',r).map(function(q){return q.dataset.z})}schitat(true)})});
  $('#kopiya').addEventListener('click',function(){var b=this,t='К нотариусу: '+$('#srok').textContent+'\n'+staryj.map(function(x){return '- '+x}).join('\n');function ok(){b.textContent='Скопировано';setTimeout(function(){b.textContent='Скопировать список'},2000)}
    function po(){var a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.appendChild(a);a.select();try{document.execCommand('copy');ok()}catch(e){}a.remove();b.focus()}
    if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(t).then(ok,po);else po()});
  schitat(false);
})();
