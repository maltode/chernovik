// Гриф со звуком: лады это записи ученика, струны дрожат от настоящей громкости
(function(){
var $=function(s){return document.querySelector(s)},tiho=matchMedia('(prefers-reduced-motion:reduce)').matches;
var Z=[['«Этот город»','Песня «Браво», февраль 2025. Первая запись Кирилла в канале школы.',124],['«Для меня нет тебя прекрасней»','Песня Юрия Антонова, март 2025. Уже на занятии в школе.',138],['Dreamer','Оззи Осборн, август 2025. Ритм-партия на электрогитаре.',184],['Seven Nation Army','The White Stripes, февраль 2026.',254],['Гран-при','20 декабря 2026, конкурс «Национальное наследие талантов» в Майкопе.',367]];
var zv=$('#zv'),pl=$('#pl'),lady=[].slice.call(document.querySelectorAll('#lady button')),n=0,ac,an,buf,sila=0;
function pokaz(i){n=i;lady.forEach(function(b,j){b.setAttribute('aria-pressed',j===i)});$('#pes').textContent=Z[i][0];$('#opi').textContent=Z[i][1];$('#vid').href='https://t.me/maykopguitar/'+Z[i][2]}
function igrat(){if(!ac){try{ac=new (window.AudioContext||window.webkitAudioContext)();an=ac.createAnalyser();an.fftSize=512;buf=new Uint8Array(512);ac.createMediaElementSource(zv).connect(an);an.connect(ac.destination)}catch(e){ac=null}}
 if(ac&&ac.state==='suspended')ac.resume();var f='k'+(n+1)+'.mp3';if(zv.getAttribute('src')!==f)zv.src=f;var p=zv.play();if(p)p.catch(function(){})}
function znak(){var i=!zv.paused;$('#pli').setAttribute('d',i?'M6 4h4v16H6zM14 4h4v16h-4z':'M7 4v16l13-8z');pl.setAttribute('aria-label',i?'Пауза':'Слушать запись')}
lady.forEach(function(b,i){b.addEventListener('click',function(){if(i===n&&!zv.paused){zv.pause();return}pokaz(i);udar(i);igrat()})});
pl.addEventListener('click',function(){zv.paused?igrat():zv.pause()});['play','pause','ended'].forEach(function(e){zv.addEventListener(e,znak)});
zv.addEventListener('ended',function(){if(n<4){pokaz(n+1);udar(n);igrat()}});
// струны
var c=$('#struny'),x=c.getContext('2d'),W,H,d,a=[0,0,0,0,0,0],vid=false,idet=false,sled=0;
function mera(){d=Math.min(2,devicePixelRatio||1);W=c.clientWidth;H=c.clientHeight;c.width=W*d;c.height=H*d;x.setTransform(d,0,0,d,0,0);ris(0)}
function udar(k){for(var i=0;i<6;i++)a[i]=Math.max(a[i],.5+.1*((i+k)%4))}
function ris(t){x.clearRect(0,0,W,H);for(var i=0;i<6;i++){var y=H*(.1+.132*i),A=Math.min(1,a[i])*H*.05;x.beginPath();
 for(var s=0;s<W+8;s+=8){var u=Math.min(1,s/W);x.lineTo(s,y+A*Math.sin(Math.PI*u)*Math.sin(t*(.021+.003*i)+u*(5+i)))}
 x.lineWidth=1.3+i*.55;x.strokeStyle=i>2?'#c89a5a':'#dcd6cf';x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=2;x.shadowOffsetY=3;x.stroke()}}
function kadr(t){if(!vid){idet=false;return}if(!zv.paused&&an){an.getByteTimeDomainData(buf);var m=0;for(var i=0;i<512;i++)m=Math.max(m,Math.abs(buf[i]-128));sila=m/128;for(i=0;i<6;i++)a[i]=Math.max(a[i]*.9,sila*(.7+.5*Math.abs(Math.sin(t*.002+i*1.7))))}
 else{for(i=0;i<6;i++)a[i]*=.975;if(t-sled>2600){sled=t;a[Math.floor(t/2600)%6]=.55}}ris(t);requestAnimationFrame(kadr)}
new IntersectionObserver(function(e){vid=e[0].isIntersecting;if(vid&&!idet&&!tiho){idet=true;requestAnimationFrame(kadr)}}).observe(c);
addEventListener('resize',mera);mera();pokaz(0);
// песни и сообщение
var P=[['Звезда по имени Солнце','Кино'],['Nothing Else Matters','Metallica'],['Лесник','Король и Шут'],['Smoke on the Water','Deep Purple'],['Прогулки по воде','Наутилус Помпилиус'],['Perfect','Ed Sheeran'],['Прости меня, моя любовь','Земфира'],['Drain You','Nirvana'],['Дорога в облака','Браво'],['Tears in Heaven','Eric Clapton'],['Раскачаем этот мир','Ария'],['Eye of the Tiger','Survivor'],['Принесу свою','другая песня']];
var box=$('#pesni'),pe=0;P.forEach(function(p,i){var b=document.createElement('button');b.type='button';b.setAttribute('aria-pressed',i===0);b.innerHTML=p[0]+'<small>'+p[1]+'</small>';b.onclick=function(){pe=i;[].forEach.call(box.children,function(q,j){q.setAttribute('aria-pressed',j===i)});pis()};box.appendChild(b)});
[].forEach.call(document.querySelectorAll('.ch'),function(g){g.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;[].forEach.call(g.children,function(q){q.setAttribute('aria-pressed',q===b)});pis()})});
function pis(){var k=$('[data-g=kto] [aria-pressed=true]').dataset.t,i=$('[data-g=ins] [aria-pressed=true]').dataset.t;
 var s='Здравствуйте! '+(k==='r'?'Хочу записать ребёнка на первое занятие.':k==='v'?'Хотим прийти на первое занятие вместе с ребёнком.':'Хочу прийти на первое занятие.')+(pe===12?' Песню '+(k==='v'?'принесём':'принесу')+' свою.':' Песня для начала: «'+P[pe][0]+'», '+P[pe][1]+'.')+(i?' Инструмент: '+i+'.':' Помогите выбрать инструмент.')+' Когда можно прийти?';
 $('#sob').textContent=s;$('#wa').href='https://wa.me/79649236203?text='+encodeURIComponent(s)}pis();
var ki=$('#kino');if(tiho){ki.removeAttribute('autoplay');ki.pause()}else new IntersectionObserver(function(e){e[0].isIntersecting?ki.play().catch(function(){}):ki.pause()}).observe(ki);
})();
