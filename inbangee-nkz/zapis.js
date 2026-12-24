/* Запись без сервера: человек выбирает, страница собирает готовое сообщение, он сам отправляет его студии.
   Zapis({koren, uslugi:[{k,c}], uslugi2:'Подпись группы', chasy:[[от,до]|null × 7, с понедельника, минуты], shag:60, osobye:['2026-12-31'], mastera:['Дарья'], dop:()=>'строка от живой вещи',
          wa:'7910…', tg:'https://t.me/…', tel:'+7…', komu:'Салону «…»', polya:[{k:'Машина',pl:'Марка и модель'}], zagolovok}) */
function Zapis(o){
  var K=document.querySelector(o.koren); if(!K) return;
  var DN=['вс','пн','вт','ср','чт','пт','сб'], MES=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
  var S={u:[],d:null,t:null,m:null};
  function E(t,c,x){var e=document.createElement(t); if(c)e.className=c; if(x!=null)e.textContent=x; return e}
  function gruppa(n,cls){var f=E('fieldset','z-gr '+(cls||'')), l=E('legend','',n); f.appendChild(l); var r=E('div','z-ryad'); f.appendChild(r); K0.appendChild(f); return r}
  function knopka(ryad,html,on,nazv){var b=E('button','z-kn'); b.type='button'; b.innerHTML=html; if(nazv)b.setAttribute('aria-label',nazv); b.setAttribute('aria-pressed','false'); b.onclick=function(){on(b)}; ryad.appendChild(b); return b}
  function odin(ryad,b){[].forEach.call(ryad.children,function(x){x.setAttribute('aria-pressed',x===b?'true':'false')})}
  function mm(m){return (m/60|0)+':'+('0'+m%60).slice(-2)}
  K.innerHTML=''; var K0=E('form','z'); K0.noValidate=true; K.appendChild(K0);
  var rU=gruppa(o.podpU||'Что делаем','z-usl');
  o.uslugi.forEach(function(u){var b=knopka(rU,'<span>'+u.k+'</span>'+(u.c?'<small>'+u.c+'</small>':''),function(b){var i=S.u.indexOf(u.k); if(i<0)S.u.push(u.k); else S.u.splice(i,1); b.setAttribute('aria-pressed',i<0?'true':'false'); obn()}); b.dataset.k=u.k});
  var rD=gruppa('День','z-dni'), rT=gruppa('Время','z-vr');
  var d0=new Date(); d0.setHours(0,0,0,0);
  for(var i=0,n=0;n<(o.dney||8)&&i<21;i++){(function(d){
    var ch=o.chasy[(d.getDay()+6)%7]; if(!ch) return; if(i===0&&new Date().getHours()*60+new Date().getMinutes()>ch[1]-120) return; n++;
    var iso=d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2), os=(o.osobye||[]).indexOf(iso)>=0;
    knopka(rD,'<small>'+(i===0?'сегодня':DN[d.getDay()])+'</small><b>'+d.getDate()+'</b><small>'+(os?'часы уточним':MES[d.getMonth()].slice(0,3))+'</small>',function(b){S.d=d;S.t=null;odin(rD,b);vremya(ch,i===0||d.getTime()===d0.getTime());obn()},d.getDate()+' '+MES[d.getMonth()]);
  })(new Date(d0.getTime()+i*864e5))}
  function vremya(ch,seg){rT.innerHTML=''; var s=new Date(), min=seg?s.getHours()*60+s.getMinutes()+60:0;
    for(var m=ch[0];m<=ch[1]-(o.zapas||60);m+=(o.shag||60)){(function(m){if(m<min)return; knopka(rT,mm(m),function(b){S.t=m;odin(rT,b);obn()})})(m)}}
  rT.innerHTML='<p class="z-pusto">Сначала выберите день</p>';
  if(o.mastera){var rM=gruppa('Мастер','z-mast'); ['Любой свободный'].concat(o.mastera).forEach(function(x,i){var b=knopka(rM,x,function(b){S.m=i?x:null;odin(rM,b);obn()}); if(!i)b.setAttribute('aria-pressed','true')})}
  var pol=E('div','z-polya'); K0.appendChild(pol); var P={};
  [{k:'Имя',pl:'Как к вам обращаться',ac:'given-name',ob:1}].concat(o.polya||[]).forEach(function(p,i){var l=E('label','',p.k), x=E('input'); x.type=p.tip||'text'; x.placeholder=p.pl||''; if(p.ac)x.autocomplete=p.ac; x.id='z-p'+i; x.maxLength=80; x.oninput=function(){x.removeAttribute('aria-invalid');obn()}; l.appendChild(x); pol.appendChild(l); P[p.k]={x:x,ob:p.ob}});
  var itog=E('div','z-itog'); itog.innerHTML='<p class="z-komu">Так сообщение придёт '+(o.komu||'студии')+'</p><p class="z-tekst" aria-live="polite"></p>'; K0.appendChild(itog);
  var osh=E('p','z-osh'); osh.setAttribute('role','alert'); K0.appendChild(osh);
  var kn=E('div','z-knopki'); K0.appendChild(kn);
  function otpr(cls,t,fn){var b=E('button','btn '+cls,t); b.type='button'; b.onclick=fn; kn.appendChild(b); return b}
  if(o.wa) otpr('','Отправить в WhatsApp',function(){if(prov())window.open('https://wa.me/'+o.wa+'?text='+encodeURIComponent(tekst()),'_blank','noopener')});
  if(o.tg) otpr(o.wa?'btn-2':'',o.wa?'В Telegram':'Отправить в Telegram',function(){if(prov()){kop();window.open(o.tg+'?text='+encodeURIComponent(tekst()),'_blank','noopener')}});
  otpr('btn-2 z-kop','Скопировать текст',function(){if(prov())kop()});
  var pod=E('p','z-pod',o.podpis||'Администратор ответит и подтвердит время. Имя остаётся у вас в телефоне, пока вы сами не отправите сообщение.'); K0.appendChild(pod);
  function kop(){var t=tekst(), ok=function(){osh.className='z-osh ok'; osh.textContent='Текст скопирован, осталось вставить в переписку.'};
    if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(t).then(ok,zap); else zap();
    function zap(){var a=E('textarea'); a.value=t; document.body.appendChild(a); a.select(); try{document.execCommand('copy')}catch(e){} a.remove(); ok()}}
  function tekst(){var s='Здравствуйте! '; var im=P['Имя'].x.value.trim(); if(im)s+='Меня зовут '+im+'. ';
    s+='Хочу записаться'+(S.u.length?': '+S.u.join(', ').toLowerCase():'')+'.'; var d=o.dop&&o.dop(); if(d&&(!o.dopPri||[].concat(o.dopPri).some(function(x){return S.u.indexOf(x)>=0})))s+=' '+d;
    if(S.d)s+=' Удобно '+DN[S.d.getDay()]+', '+S.d.getDate()+' '+MES[S.d.getMonth()]+(S.t!=null?' в '+mm(S.t):'')+'.'; if(S.m)s+=' К мастеру: '+S.m+'.';
    (o.polya||[]).forEach(function(p){var v=P[p.k].x.value.trim(); if(v)s+=' '+p.k+': '+v+'.'}); return s}
  function obn(){itog.querySelector('.z-tekst').textContent=tekst(); osh.textContent=''; osh.className='z-osh'}
  function prov(){var n=[]; if(!S.u.length)n.push('выберите, что делаем'); if(!S.d)n.push('день'); if(S.d&&S.t==null)n.push('время'); if(!P['Имя'].x.value.trim()){n.push('имя');P['Имя'].x.setAttribute('aria-invalid','true')}
    if(n.length){osh.className='z-osh'; osh.textContent='Не хватает: '+n.join(', ')+'.'; return false} return true}
  obn();
  return {vybrat:function(k,vkl){var b=[].filter.call(rU.children,function(x){return x.dataset.k===k})[0]; if(b&&(b.getAttribute('aria-pressed')==='true')!==(vkl!==false))b.click(); obn()}, obn:obn, tekst:tekst, sost:S};
}

/* Общее поведение: tyan(элемент, что делать) для «потяните» и липкая кнопка. Одинаково для пальца, мыши и стрелок. */
function tyan(el,o){ // o: {start(x,y), hod(доляX,доляY,dx,dy), konec(), klav(шаг)}
  var id=null,r,x0,y0,px,py; el.style.touchAction=o.os==='y'?'pan-x':'pan-y';
  el.addEventListener('pointerdown',function(e){id=e.pointerId;r=el.getBoundingClientRect();px=x0=e.clientX;py=y0=e.clientY;el.setPointerCapture(id);o.start&&o.start((x0-r.left)/r.width,(y0-r.top)/r.height)});
  el.addEventListener('pointermove',function(e){if(e.pointerId!==id)return;(e.getCoalescedEvents&&e.getCoalescedEvents().length?e.getCoalescedEvents():[e]).forEach(function(q){o.hod((q.clientX-r.left)/r.width,(q.clientY-r.top)/r.height,(q.clientX-px)/r.width,(q.clientY-py)/r.height);px=q.clientX;py=q.clientY})});
  ['pointerup','pointercancel','lostpointercapture'].forEach(function(n){el.addEventListener(n,function(){if(id!==null){id=null;o.konec&&o.konec()}})});
  el.addEventListener('dragstart',function(e){e.preventDefault()});
  o.klav&&el.addEventListener('keydown',function(e){var k={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key];if(k){e.preventDefault();o.klav(k)}});
}
function lipkaya(){var L=document.querySelector('#lipkaya'),a=document.querySelector('#verh'),b=document.querySelector('#zapis'),v={};if(!L||!a||!b||!('IntersectionObserver' in window))return;
  var io=new IntersectionObserver(function(z){z.forEach(function(q){v[q.target.id]=q.isIntersecting});L.classList.toggle('vidna',!v.verh&&!v.zapis)});io.observe(a);io.observe(b)}
