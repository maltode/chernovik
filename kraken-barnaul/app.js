// «Кракен»: живая вода на первом экране и сообщение тренеру
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)],tiho=matchMedia('(prefers-reduced-motion:reduce)').matches;

// вода: плитка на дне, блики и круги от касаний
{const c=$('#gl'),box=$('#voda'),g=c.getContext('webgl',{antialias:false,alpha:false,powerPreference:'low-power'});
const F=`precision highp float;uniform vec2 R;uniform float T;uniform float K;uniform vec3 V[6];
float blik(vec2 u,float t){vec2 p=mod(u*6.2831,6.2831)-250.;vec2 i=p;float c=1.;for(int n=0;n<4;n++){float q=t*(1.-3.5/float(n+1));i=p+vec2(cos(q-i.x)+sin(q+i.y),sin(q-i.y)+cos(q+i.x));c+=1./length(vec2(p.x/(sin(i.x+q)/.005),p.y/(cos(i.y+q)/.005)));}c/=4.;c=1.17-pow(c,1.4);return pow(abs(c),8.);}
void main(){vec2 u=gl_FragCoord.xy/K;vec2 d=vec2(sin(u.y*.021+T*.9)+sin(u.x*.013-T*.7+u.y*.009),cos(u.x*.018+T*.8)+sin(u.y*.015+T*.6))*3.2;float kr=0.;
for(int n=0;n<6;n++){float a=T-V[n].z;if(a<0.||a>3.5)continue;vec2 r=u-V[n].xy;float l=length(r),w=l-a*150.;float s=exp(-w*w/700.)*exp(-a*1.1);d+=r/max(l,1.)*sin(w*.16)*s*16.;kr+=cos(w*.16)*s;}
vec2 p=u+d;vec2 y=p/44.;vec2 f=abs(fract(y)-.5);vec2 id=floor(y);float h=fract(sin(dot(id,vec2(12.98,78.23)))*43758.5);
vec3 col=mix(vec3(.13,.70,.89),vec3(.24,.79,.94),h);float shov=smoothstep(.455,.485,max(f.x,f.y));col=mix(col,vec3(.62,.92,.98),shov*.55);
float pol=min(R.x/K*.5,420.);float x=abs(mod(p.x-R.x/K*.5+pol*.5,pol)-pol*.5);float lin=1.-smoothstep(20.,22.,x);col=mix(col,vec3(.05,.36,.66)+.05*h,lin*.62*(1.-shov*.3));
float b=blik(u/330.+d*.004,T*.5+20.);col+=vec3(.75,.95,1.)*clamp(b,0.,1.)*.5;col+=kr*.2;gl_FragColor=vec4(col,1.);}`;
const sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);return g.getShaderParameter(o,g.COMPILE_STATUS)?o:null};
const v=g&&sh(g.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'),f=g&&sh(g.FRAGMENT_SHADER,F);
if(v&&f){const p=g.createProgram();g.attachShader(p,v);g.attachShader(p,f);g.linkProgram(p);g.useProgram(p);
g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const a=g.getAttribLocation(p,'a');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);
const U=n=>g.getUniformLocation(p,n),uR=U('R'),uT=U('T'),uK=U('K'),uV=U('V'),V=new Float32Array(18).fill(-99),t0=performance.now();let k=1,q=0,vid=true,zhd=0,posl=0;
const vr=()=>(performance.now()-t0)/1000,krug=(x,y)=>{V.set([x,box.clientHeight-y,vr()],q*3);q=(q+1)%6};
const razm=()=>{k=Math.min(devicePixelRatio||1,box.clientWidth<700?1.5:1);c.width=box.clientWidth*k;c.height=box.clientHeight*k;g.viewport(0,0,c.width,c.height)};razm();
const ris=()=>{g.uniform2f(uR,c.width,c.height);g.uniform1f(uT,tiho?3:vr());g.uniform1f(uK,k);g.uniform3fv(uV,V);g.drawArrays(g.TRIANGLES,0,3)};
new ResizeObserver(()=>{razm();ris()}).observe(box);
const cikl=()=>{zhd=0;if(!vid||document.hidden)return;const t=vr();if(t-posl>2.6){posl=t;const r=$('.logo').getBoundingClientRect(),b=box.getBoundingClientRect();krug(r.left-b.left+r.width*(.3+.4*Math.random()),r.top-b.top+r.height*.72)}ris();zhd=requestAnimationFrame(cikl)};
const pusk=()=>{if(!zhd&&!tiho)zhd=requestAnimationFrame(cikl)};
if(tiho)ris();else{new IntersectionObserver(z=>{vid=z[0].isIntersecting;if(vid)pusk()}).observe(box);document.addEventListener('visibilitychange',pusk);
let px=0;box.addEventListener('pointerdown',e=>{const b=box.getBoundingClientRect();krug(e.clientX-b.left,e.clientY-b.top)});box.addEventListener('pointermove',e=>{const n=performance.now();if(n-px<140)return;px=n;const b=box.getBoundingClientRect();krug(e.clientX-b.left,e.clientY-b.top)},{passive:true})}
box.dataset.voda='da'}else c.remove()}

// запись: три отметки собираются в сообщение
{const vyb={},puz=$('#puz'),F=$$('.zap fieldset');let ruka=false;
const kus=(t,s)=>{if(!s){puz.append(t);return}const m=document.createElement('mark');m.textContent=t;puz.append(m)};
const sob=()=>{puz.textContent='';kus('Здравствуйте, Илья Сергеевич! Хочу записать ребёнка на плавание.');
 if(vyb.let){kus(' Возраст: ');kus(vyb.let+(vyb.let==='13 и старше'?'':' лет'),1);kus('.')}
 if(vyb.um){kus(' ');kus(vyb.um,1)}
 if(vyb.kogda){kus(' Удобно ');kus(vyb.kogda,1);kus('.')}
 kus(' Когда можно прийти?');$('#tg').href='https://t.me/Ilyacoach05?text='+encodeURIComponent(puz.textContent);$('#kop').textContent='Скопировать текст'};
const otm=b=>{const f=b.parentElement;$$('button',f).forEach(x=>x.setAttribute('aria-pressed',x===b));vyb[f.dataset.k]=b.dataset.t||b.textContent;sob()};
F.forEach(f=>$$('button',f).forEach(b=>{b.setAttribute('aria-pressed','false');b.onclick=()=>{ruka=true;otm(b)}}));sob();
// пример заполняется сам, пока человек не коснулся
new IntersectionObserver((z,o)=>{if(!z[0].isIntersecting)return;o.disconnect();[[0,1],[1,1],[2,2]].forEach(([i,j],n)=>setTimeout(()=>{if(!ruka)otm($$('button',F[i])[j])},tiho?0:700+n*900))},{threshold:.4}).observe($('.zap fieldset'));
$('#kop').onclick=async()=>{const t=puz.textContent;let ok=true;try{await navigator.clipboard.writeText(t)}catch{const a=document.createElement('textarea');a.value=t;document.body.append(a);a.select();ok=document.execCommand('copy');a.remove()}$('#kop').textContent=ok?'Скопировано':'Не вышло, выделите текст'}}
