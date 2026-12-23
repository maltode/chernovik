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

/* ===== МОДЕЛЬ. Товар строится прямо в браузере: круглые части точатся по профилю, ручка вытягивается по линии. Библиотек нет.
   Единица = 10 см, ось Y вверх, начало координат в середине кружки (вокруг неё и крутится) ===== */
function Model(holst){
  var gl=null,op={alpha:true,antialias:true,premultipliedAlpha:true,depth:true};try{gl=holst.getContext('webgl',op)||holst.getContext('experimental-webgl',op)}catch(e){}if(!gl)return null;
  var P=[],N=[],U=[],I=[],SER=.806; // вершины, нормали, материал, треугольники; SER: высота середины
  function vershina(x,y,z,a,b,c,m){P.push(x,y-SER,z);var l=Math.sqrt(a*a+b*b+c*c)||1;N.push(a/l,b/l,c/l);U.push(m);return P.length/3-1}
  // ломаная [радиус, высота, скругление] -> плавная линия с нормалями
  function liniya(t){var r=[],i,j;function d(a,b){var x=b[0]-a[0],y=b[1]-a[1],l=Math.sqrt(x*x+y*y)||1;return[x/l,y/l,l]}
    for(i=0;i<t.length;i++){var p=t[i],a=i?d(t[i-1],p):null,b=i<t.length-1?d(p,t[i+1]):null;
      if(!a||!b){var q=a||b;r.push([p[0],p[1],q[0],q[1]]);continue}
      if(!p[2]){r.push([p[0],p[1],a[0],a[1]]);r.push([p[0],p[1],b[0],b[1]]);continue}
      var R=Math.min(p[2],a[2]*.49,b[2]*.49),A=[p[0]-a[0]*R,p[1]-a[1]*R],B=[p[0]+b[0]*R,p[1]+b[1]*R];
      for(j=0;j<=6;j++){var s=j/6,k=1-s,X=k*k*A[0]+2*k*s*p[0]+s*s*B[0],Y=k*k*A[1]+2*k*s*p[1]+s*s*B[1],tx=k*a[0]+s*b[0],ty=k*a[1]+s*b[1],l=Math.sqrt(tx*tx+ty*ty)||1;r.push([X,Y,tx/l,ty/l])}}
    return r}
  function setka(st,n,zamk){for(var i=0;i<st-1;i++)for(var j=0;j<n-(zamk?0:1);j++){var a=nach+i*n+j,b=nach+i*n+(j+1)%n;I.push(a,b,a+n,b,b+n,a+n)}}var nach=0;
  // выточить деталь вращения: профиль ведём от середины дна наружу, вверх и к середине крышки
  function tochit(prof,m){var L=liniya(prof),n=112;nach=P.length/3;L.forEach(function(q){for(var j=0;j<n;j++){var f=j/n*2*Math.PI,s=Math.sin(f),c=Math.cos(f);vershina(q[0]*s,q[1],q[0]*c,q[3]*s,-q[2],q[3]*c,m)}});setka(L.length,n,true)}
  // плашка со скруглёнными углами и снятой кромкой (задвижка)
  function plashka(w,l,R,y,h,b,cz,m){var K=[],n=48,i;for(i=0;i<n;i++){var f=(i+.5)/n*2*Math.PI,c=Math.cos(f),s=Math.sin(f);K.push([(c>0?1:-1)*(w/2-R),(s>0?1:-1)*(l/2-R),c,s])}
    var Y=[[0,0,1,0],[0,h-b,1,0],[.3*b,h-.3*b,.7,.7],[b,h,0,1]];nach=P.length/3;Y.forEach(function(q){K.forEach(function(k){vershina(k[0]+k[2]*(R-q[0]),y+q[1],cz+k[1]+k[3]*(R-q[0]),k[2]*q[2],q[3],k[3]*q[2],m)})});setka(Y.length,n,true);
    var z=nach+(Y.length-1)*n,o=vershina(0,y+h,cz,0,1,0,m);for(i=0;i<n;i++)I.push(z+i,z+(i+1)%n,o)}
  // ручка: ремень со скруглёнными краями по плавной линии, у корпуса чуть шире
  var RUCH=[[.29,.42],[.60,.445],[.675,.60],[.69,.82],[.675,1.03],[.60,1.175],[.34,1.21]];
  function ruchka(m){var T=RUCH,L=[],i,j;for(i=0;i<T.length-1;i++)for(j=0;j<12;j++){var a=T[Math.max(0,i-1)],b=T[i],c=T[i+1],d=T[Math.min(T.length-1,i+2)],t=j/12,t2=t*t,t3=t2*t,f=function(k){return .5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t2+(3*b[k]-a[k]-3*c[k]+d[k])*t3)};L.push([f(0),f(1)])}L.push(T[T.length-1]);
    for(var g=0;g<5;g++)L=L.map(function(p,i){return i&&i<L.length-1?[(L[i-1][0]+2*p[0]+L[i+1][0])/4,(L[i-1][1]+2*p[1]+L[i+1][1])/4]:p});
    var n=30,S=L.length;nach=P.length/3;L.forEach(function(p,i){var a=L[Math.max(0,i-1)],b=L[Math.min(S-1,i+1)],tx=b[0]-a[0],ty=b[1]-a[1],l=Math.sqrt(tx*tx+ty*ty);tx/=l;ty/=l;var e=Math.min(i,S-1-i)/9,u=e<1?1+.32*(1-e)*(1-e):1;
      for(j=0;j<n;j++){var f=j/n*2*Math.PI,c=Math.cos(f),s=Math.sin(f),q=.72,x=.036*u*Math.sign(c)*Math.pow(Math.abs(c),q),z=.083*u*Math.sign(s)*Math.pow(Math.abs(s),q),nx=Math.sign(c)*Math.pow(Math.abs(c),2-q)/.036,nz=Math.sign(s)*Math.pow(Math.abs(s),2-q)/.083;vershina(p[0]+ty*x,p[1]-tx*x,z,ty*nx,-tx*nx,nz,m)}});setka(S,n,true)}
  // детали: 0 краска, 1 ручка, 2 сталь, 3 пластик крышки, 4 резина, 5 задвижка
  tochit([[0,.012],[.228,.012,.008],[.238,-.004,.008],[.288,-.004,.012],[.297,.016]],4);
  tochit([[.293,.014],[.349,.014,.05],[.449,1.426,.012],[.436,1.434]],0);
  tochit([[.436,1.432],[.4535,1.436,.007],[.4535,1.474,.007],[.436,1.480]],2);
  tochit([[.430,1.478],[.4475,1.484,.008],[.4475,1.542,.014],[.426,1.553,.01],[.420,1.606,.022],[.382,1.612,.012],[.366,1.574,.014],[0,1.574]],3);
  plashka(.25,.60,.05,1.574,.012,.006,0,3);plashka(.17,.19,.035,1.586,.034,.010,-.17,5);ruchka(1);

  var VS='attribute vec3 aP,aN;attribute float aU;uniform mat3 uM;uniform vec2 uK;varying vec3 vP,vN,vO;varying float vU;void main(){vec3 p=uM*aP;vP=p;vN=aN;vO=aP;vU=aU;float w=uK.y-p.z;gl_Position=vec4(p.xy*uK.x,(w-uK.y)/1.3*w,w);}';
  var KAP=RUCH.map(function(p){return 'vec3('+p[0].toFixed(3)+','+(p[1]-SER).toFixed(3)+',0.)'});
  var FS=['#extension GL_OES_standard_derivatives:enable\nprecision highp float;varying vec3 vP,vN,vO;varying float vU;uniform mat3 uM;uniform vec2 uK;uniform vec3 uC,uG,uF;uniform sampler2D tI,tD,tV,tZ;',
  // софтбокс: светлый прямоугольник, край тем мягче, чем матовее поверхность
  'float s(float x){return x/sqrt(1.+x*x);}float box(vec3 d,vec3 L,vec3 A,vec3 B,float a,float b,float k){float t=dot(d,L);if(t<.01)return 0.;vec2 p=vec2(dot(d,A),dot(d,B))/t;return .25*(s((p.x+a)*k)-s((p.x-a)*k))*(s((p.y+b)*k)-s((p.y-b)*k))*smoothstep(0.,.3,t);}',
  'const vec3 L1=vec3(-.6712,.4027,.6225),A1=vec3(.6800,0.,.7332),B1=vec3(.2953,.9154,-.2738);const vec3 L2=vec3(.9634,.1187,-.2402),A2=vec3(.2419,0.,.9703),B2=vec3(-.1152,.9929,.0287);const vec3 L3=vec3(-.6172,.2058,-.7594),A3=vec3(-.7760,0.,.6307),B3=vec3(.1298,.9786,.1597);const vec3 L4=vec3(0.,.9806,.1961),A4=vec3(1.,0.,0.),B4=vec3(0.,.1961,-.9806);',
  'vec3 okr(vec3 d,float r){float k=1./(r*r*1.7+.018);float up=d.y*.5+.5;vec3 c=mix(uF*.20,vec3(.13,.135,.145),smoothstep(.2,.9,up));c*=mix(1.,.45,smoothstep(-.3,.8,d.z)*(1.-r));c+=vec3(1.,.97,.92)*5.2*box(d,L1,A1,B1,.36,.82,k);c+=vec3(.93,.97,1.)*3.6*box(d,L2,A2,B2,.10,1.1,k);c+=vec3(1.)*2.4*box(d,L3,A3,B3,.22,1.0,k);c+=vec3(1.)*1.7*box(d,L4,A4,B4,.75,.35,k);c+=vec3(1.,.98,.95)*1.1*pow(max(dot(d,vec3(-.26,.36,.896)),0.),9.);return c;}',
  // тень и потемнение от ручки: она собрана из отрезков
  'float okl(vec3 p,vec3 n,vec3 a,vec3 b,float r){vec3 ba=b-a,q=p-a;float h=clamp(dot(q,ba)/dot(ba,ba),0.,1.);vec3 d=q-h*ba;float l=length(d);float o=1.-max(0.,dot(-d,n))*r/(l*l+.0006);return clamp(o,0.,1.);}',
  'float ten(vec3 o,vec3 d,vec3 a,vec3 b,float r){vec3 ba=b-a,oa=o-a;float oad=dot(oa,d),dba=dot(d,ba),baba=dot(ba,ba),oaba=dot(oa,ba);vec2 th=vec2(-oad*baba+dba*oaba,oaba-oad*dba)/(baba-dba*dba+1e-4);th.x=max(th.x,.0001);th.y=clamp(th.y,0.,1.);vec3 p=a+ba*th.y,q=o+d*th.x;float e=clamp(2.1*(length(p-q)-r)/th.x+.5,0.,1.);return e*e*(3.-2.*e);}',
  'void main(){vec3 n=normalize(vN),o=vO;float m=floor(vU+.5),y=o.y+'+SER.toFixed(3)+',rad=length(o.xz);vec3 V=normalize(vec3(0.,0.,uK.y)-vP);',
  'vec3 T=abs(n.y)>.95?vec3(1.,0.,0.):normalize(cross(vec3(0.,1.,0.),n)),B=cross(n,T);vec3 alb=uC;float r=.52,ao=1.,sh=1.,met=0.;vec3 f0=vec3(.04);',
  'if(m<1.5){vec2 g=m<.5?vec2(atan(o.x,o.z)*3.2,y*6.5):vec2(o.z*7.,(o.x+o.y)*6.);vec2 z=(texture2D(tZ,g).xy-.5)*.36*smoothstep(.6,.2,m<.5?abs(n.y):0.);',
  ' if(m<.5){float th=atan(o.x,o.z);vec2 q=vec2(th/2.2+.5,(y-.86)/.456+.5);if(q.x>.005&&q.x<.995&&q.y>.01&&q.y<.99){float w=texture2D(tI,q).a,e=.0022;vec2 gr=vec2(texture2D(tI,q+vec2(e,0.)).a-texture2D(tI,q-vec2(e,0.)).a,texture2D(tI,q+vec2(0.,e*2.)).a-texture2D(tI,q-vec2(0.,e*2.)).a);alb=mix(alb,uG,w);r=mix(r,.34,w);z=z*(1.-w)+gr*.42;}',
  '  ao*=1.-.42*smoothstep(1.33,1.428,y);ao*=1.-.25*smoothstep(.10,.0,y);}',
  ' n=normalize(n+T*z.x+B*z.y);}',
  'else if(m<2.5){met=1.;alb=vec3(0.);f0=vec3(.80,.78,.75);r=.17;}',
  'else if(m<3.5||m>4.5){alb=vec3(.012,.012,.013);r=.27;f0=vec3(.045);if(m<4.){float v=smoothstep(.385,.30,rad);if(n.y>.9&&y<1.59){ao*=mix(.42,1.,v);vec2 q=vec2(o.x,-o.z)/.74+.5;float w=texture2D(tV,q).a;alb=mix(alb,vec3(.20,.195,.19),w);}ao*=1.-.35*smoothstep(1.50,1.478,y);}else if(n.y>.5){float k=sin((o.z+.17)*150.);n=normalize(n+vec3(0.,0.,1.)*k*.35*smoothstep(.066,.055,abs(o.z+.17))*smoothstep(.062,.05,abs(o.x)));}}',
  'else{alb=vec3(.026,.025,.025);r=.62;if(rad<.236){ao*=mix(1.,.55,smoothstep(.17,.232,rad));vec2 q=vec2(o.x,o.z)/.46+.5;float w=texture2D(tD,q).a;alb=mix(alb,vec3(.62,.58,.53),w);}}',
  // окклюзия и тень
  'vec3 lo=L1*uM;if(m<.5||m>1.5){float k=1.,e=1.;'+KAP.slice(0,-1).map(function(a,i){return 'k*=okl(o,n,'+a+','+KAP[i+1]+',.075);'+(i%1===0?'e=min(e,ten(o+n*.012,lo,'+a+','+KAP[i+1]+',.062));':'')}).join('')+'ao*=mix(.55,1.,k);if(rad>.2)sh=e;}',
  'else if(m<1.5){float R=.353+.066*y+.0,d=max(rad-R,0.);float k=max(0.,dot(-vec3(o.x,0.,o.z)/max(rad,.001),n));ao*=1.-.72*k*R/(R+d*2.2)*smoothstep(.55,.0,d);vec2 q=normalize(lo.xz);float t=-dot(o.xz,q);float c=length(o.xz+q*max(t,0.));sh=t>0.?smoothstep(R-.10,R+.05,c):1.;sh=mix(sh,1.,smoothstep(.75,1.,abs(lo.y)));}',
  // на тонких кромках блик иначе рассыпается на точки: чем сильнее там гнётся поверхность, тем он мягче
  'vec3 x1=dFdx(vN),x2=dFdy(vN);r=sqrt(min(1.,r*r+min(.45,(dot(x1,x1)+dot(x2,x2))*.55)));',
  'n=normalize(uM*n);float nv=max(dot(n,V),.001);vec3 d=reflect(-V,n);',
  // рассеянный свет: те же источники, но размытые
  'float k1=pow(clamp(dot(n,L1)*.78+.22,0.,1.),1.45),k2=pow(clamp(dot(n,L2)*.75+.25,0.,1.),1.5),k3=pow(clamp(dot(n,L3)*.7+.3,0.,1.),1.6),k4=clamp(n.y*.5+.5,0.,1.);',
  'vec3 E=vec3(1.,.975,.94)*1.08*k1*sh+vec3(.95,.98,1.)*.15*k2+uF*.14*k3+vec3(.17,.165,.16)*pow(max(n.z,0.),2.)+(mix(uF*.17,vec3(.155),k4))*ao;E*=mix(.55,1.,ao);',
  'float fr=pow(1.-nv,5.);vec3 F=f0+(max(vec3(1.-r),f0)-f0)*fr;vec3 sp=okr(d,r)*F*mix(.35,1.,ao)*mix(.55,1.,sh);if(m<1.5)sp*=.55;',
  'vec3 c=alb*E*(1.-met)+sp;c=c/(1.+max(c-.72,0.)*.55);c=pow(max(c,0.),vec3(1./2.2));c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;gl_FragColor=vec4(c,1.);}'].join('\n');
  var pr,L={},nI=I.length,gotov=false;
  function sh(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)&&!gl.isContextLost())throw new Error(gl.getShaderInfoLog(o));gl.attachShader(pr,o)}
  function tekstura(i,k,povtor){var t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,k);gl.generateMipmap(gl.TEXTURE_2D);var w=povtor?gl.REPEAT:gl.CLAMP_TO_EDGE;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,w);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,w);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);var e=gl.getExtension('EXT_texture_filter_anisotropic');if(e)gl.texParameteri(gl.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(e.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));return t}
  function kist(w,h){var c=document.createElement('canvas');c.width=w;c.height=h;return c}
  function shrift(){return 'Zag,sans-serif'}
  function risImya(t){var c=kist(1024,512),x=c.getContext('2d'),r=262;x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';x.font='400 '+r+'px '+shrift();var w=x.measureText(t).width;if(w>930){r=r*930/w;x.font='400 '+r+'px '+shrift()}x.fillText(t,512,262);return c}
  function risDno(){var c=kist(512,512),x=c.getContext('2d'),i;x.translate(256,256);x.rotate(-.35);x.translate(-256,-256);x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.font='400 100px '+shrift();x.fillText('Печка',256,238);x.font='400 44px '+shrift();x.fillText('450 мл',256,318);x.font='500 31px Tekst,sans-serif';
    // две дуги: верхняя идёт по часовой стрелке, нижняя против, чтобы обе читались
    function duga(t,niz){var w=0,a=[],R=204,z=niz?-1:1;for(i=0;i<t.length;i++){a.push(x.measureText(t[i]).width+3);w+=a[i]}var f=z*(-Math.PI/2)-z*w/R/2;for(i=0;i<t.length;i++){f+=z*a[i]/R/2;x.save();x.translate(256+R*Math.cos(f),256+R*Math.sin(f));x.rotate(f+z*Math.PI/2);x.fillText(t[i],0,0);x.restore();f+=z*a[i]/R/2}}duga('КРЫШКА ЗАКРЫТА');duga('НИЧЕГО НЕ ПРОЛИЛОСЬ',true);return c}
  function risVerh(){var c=kist(512,512),x=c.getContext('2d');x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.font='500 34px Tekst,sans-serif';x.fillText('закрыто',256,342);x.beginPath();x.arc(256,392,7,0,7);x.fill();return c}
  function zerno(){var n=128,a=new Float32Array(n*n),b,i,j,q=7;for(i=0;i<n*n;i++){q=(q*16807)%2147483647;a[i]=q/2147483647-.5}for(var g=0;g<2;g++){b=new Float32Array(n*n);for(i=0;i<n;i++)for(j=0;j<n;j++)b[i*n+j]=(a[i*n+j]*2+a[i*n+(j+1)%n]+a[i*n+(j+n-1)%n]+a[((i+1)%n)*n+j]+a[((i+n-1)%n)*n+j])/6;a=b}
    var c=kist(n,n),x=c.getContext('2d'),d=x.createImageData(n,n);for(i=0;i<n;i++)for(j=0;j<n;j++){var k=(i*n+j)*4;d.data[k]=128+(a[i*n+(j+1)%n]-a[i*n+j])*420;d.data[k+1]=128+(a[((i+1)%n)*n+j]-a[i*n+j])*420;d.data[k+3]=255}x.putImageData(d,0,0);return c}
  var imT=null,imyaT=' ';
  function start(){gotov=false;gl.getExtension('OES_standard_derivatives');pr=gl.createProgram();sh(gl.VERTEX_SHADER,VS);sh(gl.FRAGMENT_SHADER,FS);['aP','aN','aU'].forEach(function(n,i){gl.bindAttribLocation(pr,i,n)});gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(pr)||'link');gl.useProgram(pr);
    [[P,3],[N,3],[U,1]].forEach(function(q,i){gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(q[0]),gl.STATIC_DRAW);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,q[1],gl.FLOAT,false,0,0)});gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(I),gl.STATIC_DRAW);
    ['uM','uK','uC','uG','uF','tI','tD','tV','tZ'].forEach(function(n){L[n]=gl.getUniformLocation(pr,n)});gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);
    tekstura(1,risDno());tekstura(2,risVerh());tekstura(3,zerno(),true);imT=null;imya(imyaT);['tI','tD','tV','tZ'].forEach(function(n,i){gl.uniform1i(L[n],i)});gotov=true}
  function imya(t){imyaT=t;if(imT)gl.deleteTexture(imT);imT=tekstura(0,risImya(t))}
  function lin(h){return[1,3,5].map(function(i){return Math.pow(parseInt(h.substr(i,2),16)/255,2.2)})}
  // q: поворот [x,y,z,w]; c: {k краска, g имя, f фон} уже в линейном виде
  function ris(q,c){if(!gotov||gl.isContextLost())return false;var x=q[0],y=q[1],z=q[2],w=q[3],D=6.4;gl.viewport(0,0,holst.width,holst.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix3fv(L.uM,false,[1-2*(y*y+z*z),2*(x*y+z*w),2*(x*z-y*w),2*(x*y-z*w),1-2*(x*x+z*z),2*(y*z+x*w),2*(x*z+y*w),2*(y*z-x*w),1-2*(x*x+y*y)]);gl.uniform2f(L.uK,D/.972,D);gl.uniform3fv(L.uC,c.k);gl.uniform3fv(L.uG,c.g);gl.uniform3fv(L.uF,c.f);gl.drawElements(gl.TRIANGLES,nI,gl.UNSIGNED_SHORT,0);return true}
  try{start()}catch(e){if(window.console)console.warn('Кружка: '+e.message);return null}
  return{ris:ris,imya:imya,lin:lin,start:start,gl:gl,ser:SER,vershin:P.length/3}
}

/* ===== СТРАНИЦА. Кружку крутят во все стороны, красят и подписывают именем ===== */
(function(){
  var C=[{n:'кирпич',k:'#b8472c',f:'#f3ab8c',t:'#35100a',g:'#fff4ea'},{n:'хвоя',k:'#2f6350',f:'#a9ccab',t:'#0f2a20',g:'#eef7ee'},{n:'ночь',k:'#2a4580',f:'#a9c2ea',t:'#0f1d3f',g:'#eef3ff'},{n:'сливки',k:'#f3e8d0',f:'#dfb263',t:'#33210a',g:'#6b4d1c'}],SUM={1:2490,2:4480,4:7960},SHT={1:'1 штука',2:'2 штуки',4:'4 штуки'};
  var kr=$('#kr'),holst=$('#holst'),stoit=$('#stoit'),c2=$('#kr2'),scena=$('.scena'),cv=0,n=1,imya='',trogalImya=false,M=null;
  // ----- повороты: кватернионы [x,y,z,w] -----
  function um(a,b){return[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]]}
  function os(x,y,z,u){var s=Math.sin(u/2);return[x*s,y*s,z*s,Math.cos(u/2)]}
  function norm(q){var l=Math.sqrt(q[0]*q[0]+q[1]*q[1]+q[2]*q[2]+q[3]*q[3])||1;return[q[0]/l,q[1]/l,q[2]/l,q[3]/l]}
  function mezhdu(a,b,t){var d=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3],k=d<0?-1:1;d=Math.min(1,Math.abs(d));var u=Math.acos(d);if(u<.0005)return b;var s=Math.sin(u),x=Math.sin((1-t)*u)/s,y=Math.sin(t*u)/s*k;return norm([a[0]*x+b[0]*y,a[1]*x+b[1]*y,a[2]*x+b[2]*y,a[3]*x+b[3]*y])}
  function vek(q,v){var r=um(um(q,[v[0],v[1],v[2],0]),[-q[0],-q[1],-q[2],q[3]]);return r}
  // смотрим чуть сверху; вокруг этой же наклонённой оси кружка крутится вбок, тогда она не вихляет
  var NAKLON=.197,VY=Math.cos(NAKLON),VZ=Math.sin(NAKLON),G=Math.PI/180;
  function poza(vbok,vverh){return um(os(1,0,0,vverh),um(os(1,0,0,NAKLON),os(0,1,0,vbok)))}
  var NACH=poza(20*G,0),q=NACH,w=[0,0],tseli=null,palec=null,vidno=true,rt=0,pred=0,tronuli=false,vstup=0,kv=null,kras=null,krasDo=null,krasT=0,kach=1,medl=0,kadrov=0,posl=0;
  function povernut(dx,dy){if(dx)q=um(os(0,VY,VZ,dx),q);if(dy)q=um(os(1,0,0,dy),q);q=norm(q)}

  // ----- рисование: только когда есть что рисовать и кружка на экране -----
  function nado(){if(!rt&&M&&vidno&&!document.hidden){pred=0;rt=requestAnimationFrame(kadr)}}
  function tsvetKadra(t){if(!krasDo)return kras;var u=Math.min(1,(t-krasT)/320),o={};u=u*u*(3-2*u);['k','g','f'].forEach(function(x){o[x]=kras[x].map(function(v,i){return krasDo[x][i]+(v-krasDo[x][i])*u})});if(u>=1)krasDo=null;return o}
  function kadr(t){rt=0;var dt=pred?Math.min(50,t-pred):16,dal=false;if(pred){kadrov++;medl=medl*.9+(t-pred)*.1;if(kadrov>12&&medl>30&&kach>.5){kach*=medl>60?.6:.8;kadrov=0;medl=16}}pred=t;
    if(vstup){var u=(t-vstup)/3800;if(u<0)u=0;if(u>=1){vstup=0;q=NACH}else{var e=Math.sin(Math.PI*u);e=e*e*(3-2*e)*.5+e*.5;q=um(os(1,0,0,.62*Math.sin(u*Math.PI*2)*e),um(os(0,VY,VZ,-1.05*Math.sin(u*Math.PI*2+.5)*e),NACH));dal=true}}
    else if(tseli){q=mezhdu(q,tseli,1-Math.pow(.0009,dt/420));var d=Math.abs(q[0]*tseli[0]+q[1]*tseli[1]+q[2]*tseli[2]+q[3]*tseli[3]);if(d>.99999){q=tseli;tseli=null}dal=true}
    else if(palec===null&&(w[0]||w[1])){povernut(w[0]*dt,w[1]*dt);var z=Math.exp(-dt/430);w=[w[0]*z,w[1]*z];if(Math.abs(w[0])+Math.abs(w[1])<.00012)w=[0,0];dal=true}
    var k=tsvetKadra(t);if(krasDo||palec!==null&&t-posl<200)dal=true;razmer(dal?kach:1);M.ris(q,k);ten();if(dal){rt=requestAnimationFrame(kadr)}else{pred=0;pokoj()}}
  // на слабом телефоне в движении рисуем мельче, а остановилась: один кадр в полную чёткость
  function razmer(z){var b=holst.getBoundingClientRect(),s=Math.max(160,Math.min(1500,Math.round(b.width*Math.min(2,window.devicePixelRatio||1)*(z||1))));if(b.width&&holst.width!==s){holst.width=holst.height=s;return true}}
  function ten(){var v=Math.abs(vek(q,[0,1,0])[1]);scena.style.setProperty('--ten',(.45+.55*v).toFixed(2))}
  // остановилась: сказать, что видно, и подвинуть область касания под кружку. Рядом с ней страница листается как обычно
  function pokoj(){var v=vek(q,[0,1,0]),z=vek(q,[0,0,1]),x=vek(q,[1,0,0]),u=Math.round(Math.atan2(z[0],z[2])/G);u=(u%360+360)%360;kr.setAttribute('aria-valuenow',u);
    kr.setAttribute('aria-valuetext',v[2]>.75?'Видна крышка сверху':v[2]<-.75?'Видно дно с клеймом':(v[1]<-.3?'Кружка вверх дном, ':'')+(z[2]>.35?'имя спереди':x[2]>.5?'ручка спереди':z[2]<-.35?'видна обратная сторона':'видна сбоку'));if(palec===null)zona()}
  function zona(){var b=holst.getBoundingClientRect(),e=b.width/2/.972,X=0,Y=0,X0=0,Y0=0,i,f;if(!b.width)return;function t(p){var r=vek(q,p),k=6.4/(6.4-r[2])*e;X=Math.max(X,r[0]*k);X0=Math.min(X0,r[0]*k);Y=Math.max(Y,-r[1]*k);Y0=Math.min(Y0,-r[1]*k)}
    for(i=0;i<10;i++){f=i/10*6.283;t([.36*Math.sin(f),-.8,.36*Math.cos(f)]);t([.45*Math.sin(f),.76,.45*Math.cos(f)])}t([.7,.2,0]);t([.7,-.2,0]);
    var mx=innerWidth<900?innerWidth*.34:1e4;X=Math.min(X,mx);X0=Math.max(X0,-mx);var s=scena.getBoundingClientRect(),cx=b.left-s.left+b.width/2,cy=b.top-s.top+b.height/2;kr.style.cssText='left:'+Math.round(cx+X0)+'px;top:'+Math.round(cy+Y0)+'px;width:'+Math.round(X-X0)+'px;height:'+Math.round(Y-Y0)+'px'}

  // ----- палец, мышь, стрелки -----
  function stop(){tronuli=true;vstup=0;tseli=null;w=[0,0];$('#kruti').classList.add('net')}
  var tap=0,put=0,ist=[];
  kr.addEventListener('pointerdown',function(e){if(e.button||!M)return;stop();palec=e.pointerId;put=0;ist=[[e.clientX,e.clientY,e.timeStamp]];try{kr.setPointerCapture(palec)}catch(z){}});
  kr.addEventListener('pointermove',function(e){if(e.pointerId!==palec)return;var a=ist[ist.length-1],dx=e.clientX-a[0],dy=e.clientY-a[1],k=skor();put+=Math.abs(dx)+Math.abs(dy);ist.push([e.clientX,e.clientY,e.timeStamp]);if(ist.length>6)ist.shift();povernut(dx*k,dy*k);posl=performance.now();nado()});
  function skor(){return 1/(holst.getBoundingClientRect().width/1.944*.62)}
  ['pointerup','pointercancel'].forEach(function(s){kr.addEventListener(s,function(e){if(e.pointerId!==palec)return;palec=null;var a=ist[0],b=ist[ist.length-1],t=b[2]-a[2],k=skor();
    if(!spokojno&&t>8&&e.timeStamp-b[2]<60){var m=.012;w=[(b[0]-a[0])/t*k,(b[1]-a[1])/t*k].map(function(v){return Math.max(-m,Math.min(m,v))})}
    if(put<8&&s==='pointerup'){if(e.timeStamp-tap<340){tap=0;k_poze(NACH)}else tap=e.timeStamp}nado()})});
  // старый Safari не всегда слушается touch-action, поэтому прокрутку под пальцем на кружке гасим и так
  kr.addEventListener('touchmove',function(e){if(e.cancelable)e.preventDefault()},{passive:false});kr.addEventListener('dragstart',function(e){e.preventDefault()});
  kr.addEventListener('keydown',function(e){var k={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}[e.key];if(e.key==='Home'||e.key==='Escape'){if(M){e.preventDefault();stop();k_poze(NACH)}return}if(!k||!M)return;e.preventDefault();var bylo=tseli;stop();if(bylo)q=bylo;var iz=q;povernut(k[0]*12*G,k[1]*12*G);if(spokojno)nado();else{tseli=q;q=iz;nado()}pokojKlav()});
  function pokojKlav(){if(!tseli)return pokoj();var a=q;q=tseli;pokoj();q=a}
  function k_poze(p){w=[0,0];if(spokojno){q=p;tseli=null}else tseli=p;nado()}

  // ----- цвет, имя, сумма -----
  function chto(){return imya||(trogalImya?'':'Аня')}
  function linC(c){return{k:M.lin(c.k),g:M.lin(c.g),f:M.lin(c.f)}}
  function itog(){var s=rub(SUM[n]);$$('[data-summa]').forEach(function(a){a.textContent='Заказать за '+s});$('#forma .kn').textContent='Заказать за '+s;Zayavka.dobavit('tovar','Кружка «Печка», цвет '+C[cv].n+(imya?', имя «'+imya+'»':', без имени')+'\n'+SHT[n]+', '+s+(n>1?', доставка бесплатно':' и доставка 350\u00a0₽'))}
  function cvet(i){var r=document.documentElement.style;cv=i;r.setProperty('--cv',C[i].f);r.setProperty('--tem',C[i].t);r.setProperty('--kr',i===3?'#7a5420':i===0?'#a83d24':C[i].k);var m=$('meta[name=theme-color]');if(m)m.content=C[i].f;$$('.cveta button').forEach(function(b,j){b.setAttribute('aria-pressed',i===j)});
    if(M){krasDo=spokojno?null:tsvetKadra(performance.now());kras=linC(C[i]);krasT=performance.now();nado();snimok()}else bezModeli();itog()}
  $$('.cveta button').forEach(function(b,i){b.addEventListener('click',function(){cvet(i)})});
  $$('.nabory button').forEach(function(b){b.addEventListener('click',function(){n=+b.dataset.n;$$('.nabory button').forEach(function(q){q.setAttribute('aria-pressed',q===b)});itog()})});
  var pole=$('#gravirovka');pole.addEventListener('input',function(){trogalImya=true;imya=pole.value.replace(/[<>]/g,'').trim();if(M){stop();M.imya(chto()||' ');k_poze(poza(0,0));nado();snimok()}else bezModeli();itog()});
  pole.addEventListener('keydown',function(e){if(e.key==='Enter')pole.blur()});

  // ----- снимок в заявке: та же модель, один кадр. Имя «Аня» из примера в заказ не попадает -----
  var st=0;function snimok(){clearTimeout(st);st=setTimeout(function(){if(!M)return;razmer(1);var s=chto()!==imya;if(s)M.imya(imya||' ');var ok=M.ris(poza((imya.length>5?2:20)*G,0),linC(C[cv]));if(ok)naKr2(holst);if(s)M.imya(chto()||' ');M.ris(q,krasDo?tsvetKadra(performance.now()):kras)},120)}
  function naKr2(k){var x=c2.getContext('2d'),W=k.width||k.naturalWidth,s=W/1.08;x.clearRect(0,0,c2.width,c2.height);x.imageSmoothingQuality='high';x.drawImage(k,(W-s*.88)/2,(W-s)/2,s*.88,s,0,0,c2.width,c2.height)}
  // без WebGL: готовые картинки четырёх цветов, имя тогда видно только в заявке
  var bez=false;function bezModeli(){if(!bez)return;var i=new Image();i.onload=function(){stoit.removeAttribute('srcset');stoit.src=i.src;naKr2(i)};i.src=['img/stoit-0.webp','img/stoit-1.webp','img/stoit-2.webp','img/stoit-3.webp'][cv]}
  function netModeli(){bez=true;M=null;cancelAnimationFrame(rt);rt=0;holst.style.visibility='hidden';document.documentElement.classList.add('bez3d');kr.removeAttribute('tabindex');kr.setAttribute('role','img');kr.setAttribute('aria-label','Термокружка');stoit.style.visibility='';if(cv||trogalImya)bezModeli();else if(stoit.complete)naKr2(stoit)}

  // ----- запуск: сначала неподвижная картинка, модель встаёт на её место после загрузки страницы -----
  function pusk(){try{M=Model(holst)}catch(e){M=null}if(!M)return netModeli();window.Kruzhka={poza:function(a,b){stop();q=poza(a*G,b*G);razmer();M.ris(q,kras);pokoj()},holst:holst};
    kras=linC(C[cv]);M.imya(chto()||' ');razmer();if(!M.ris(q,kras))return netModeli();holst.style.visibility='visible';stoit.style.visibility='hidden';document.documentElement.classList.add('est3d');pokoj();snimok();
    holst.addEventListener('webglcontextlost',function(e){e.preventDefault();cancelAnimationFrame(rt);rt=0;holst.style.visibility='hidden';stoit.style.visibility=''});
    holst.addEventListener('webglcontextrestored',function(){try{M.start();holst.style.visibility='visible';stoit.style.visibility='hidden';snimok();nado()}catch(e){netModeli()}});
    addEventListener('resize',function(){if(M){razmer();M.ris(q,kras);zona()}});document.addEventListener('visibilitychange',nado);
    if(window.IntersectionObserver)new IntersectionObserver(function(z){vidno=z[z.length-1].isIntersecting;if(vidno)nado();else{cancelAnimationFrame(rt);rt=0}}).observe(scena);
    if(!spokojno&&!tronuli)setTimeout(function(){if(!tronuli){vstup=performance.now();nado()}},500)}
  function poshli(){var f=document.fonts&&document.fonts.load?Promise.all([document.fonts.load('64px Zag','Аня'),document.fonts.load('500 24px Tekst','закрыто')]):Promise.resolve();f.then(pusk,pusk)}
  itog();if(document.readyState==='complete')setTimeout(poshli,30);else addEventListener('load',function(){setTimeout(poshli,30)});
})();
