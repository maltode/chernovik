// Живая тень: их фото разобрано на стену и карту тени. Руки поднимаются, потом тень танцует сама; на компьютере рука тянется за мышью
(()=>{const box=document.getElementById('foto'),c=document.getElementById('c');
const niz=document.getElementById('niz'),g=document.getElementById('g'),z=document.getElementById('zapis');
if('IntersectionObserver'in window){let a=1,b=0,d=0;const f=()=>niz.classList.toggle('on',!a&&!b&&!d);new IntersectionObserver(e=>{d=e[0].isIntersecting;f()},{rootMargin:'-35% 0px -20% 0px'}).observe(document.getElementById('primer'));new IntersectionObserver(e=>{a=e[0].isIntersecting;f()}).observe(g);new IntersectionObserver(e=>{b=e[0].isIntersecting;f()}).observe(z)}
if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
const gl=c.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:/[?&]test/.test(location.search)});if(!gl)return;
const V='attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0,1);}';
const F=`precision highp float;varying vec2 u;uniform sampler2D S,T;uniform vec4 L,R;uniform vec3 K;
// координаты: ширина 1080, верх кадра это y=100
vec2 kr(vec2 p,vec2 s,float a,float b,float zn){vec2 d=p-s;float r=length(d),w=-(a*smoothstep(15.,120.,r)+b*smoothstep(110.,430.,r))*zn,co=cos(w),si=sin(w);return s+vec2(d.x*co-d.y*si,d.x*si+d.y*co);}
vec3 t(vec2 p){vec2 q=vec2(p.x/1080.,(p.y-100.)/1243.);if(q.x<0.||q.x>1.||q.y<0.)return vec3(0.);q.y=min(q.y,.992);return texture2D(T,q).rgb;}
float ten(vec2 p){float h=clamp((1343.-p.y)/300.,0.,1.);p.x-=K.x*h*h;p.y=1343.-(1343.-p.y)/K.y;p.x+=K.z*smoothstep(1240.,1080.,p.y)*(p.x>560.&&p.x<790.?1.:0.);
float k=t(p).r,l=t(kr(p,vec2(520.,1240.),L.x,L.y,1.)).g,r=t(kr(p,vec2(765.,1215.),R.x,R.y,-1.)).b;return clamp(max(k,max(l,r))+.35*min(k,max(l,r)),0.,1.);}
void main(){vec2 p=vec2(u.x*1080.,100.+u.y*1243.);vec3 s=texture2D(S,u).rgb;
float g=ten(p),r=ten(p+vec2(2.5,-4.5)),b=ten(p+vec2(.8,-2.6));vec3 v=smoothstep(.02,.95,vec3(r,g,b));
vec3 o=s*mix(vec3(1.),vec3(.343,.383,.602),v);o=mix(o,vec3(.318,.329,.416),v.g*smoothstep(1190.,1335.,p.y));gl_FragColor=vec4(o,1.);}`;
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o};
const P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,V));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,F));gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))return;gl.useProgram(P);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const pl=gl.getAttribLocation(P,'p');gl.enableVertexAttribArray(pl);gl.vertexAttribPointer(pl,2,gl.FLOAT,false,0,0);
const U=n=>gl.getUniformLocation(P,n),uL=U('L'),uR=U('R'),uK=U('K');
const im=(s,i)=>new Promise((ok,no)=>{const m=new Image;m.onload=()=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,m);for(const[a,b]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,b);ok()};m.onerror=no;m.src=s});
// позы: левая рука (плечо, кисть), правая (плечо, кисть), наклон, рост. Плюс это вверх. Ноль это само фото
const D=[[-1.15,-.3,-1.2,-.25,0,.97],[0,0,0,0,0,1],[.42,.5,.2,.32,10,1.03],[.2,.45,-.6,.3,-24,1],[-.42,.4,.22,.38,26,1.01],[.6,.3,.34,.2,0,1.05],[0,0,0,0,0,1]],SH=[1900,1500,1700,1700,1700,1700],ZD=[250,1300,350,350,350,900];
let i=0,t0=0,vid=true,mx=null,my=0,mt=0,sm=[...D[0]],posl=0;window.TEN={get i(){return i},get s(){return sm},stop:null};
const e=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
function kadr(t){if(!t0)t0=t;const dt=Math.min(60,t-posl||16);posl=t;let d=t-t0-ZD[i];if(d>SH[i]){i=i+1>=D.length-1?1:i+1;t0=t;d=-1}
const k=d<0?0:e(d/SH[i]),A=D[i],B=D[i+1];let c2=A.map((v,n)=>v+(B[n]-v)*k);const w=Math.sin(t/900);c2[1]+=w*.05;c2[3]-=w*.05;
if(mx!==null&&t-mt<2500){const dx=mx-765,dy=my-1215,q=Math.atan2(-dy,dx),b=Math.atan2(250,215);c2=[(560-mx)/900,.2,Math.max(-1.7,Math.min(.9,q-b)),.1,(mx-540)/18,1.01]}
if(window.TEN.stop)sm=[...window.TEN.stop];else{const f=1-Math.exp(-dt/110);sm=sm.map((v,n)=>v+(c2[n]-v)*f)}
gl.uniform4f(uL,sm[0],sm[1],0,0);gl.uniform4f(uR,sm[2],sm[3],0,0);gl.uniform3f(uK,sm[4],sm[5],0);gl.drawArrays(gl.TRIANGLES,0,3);if(vid)requestAnimationFrame(kadr)}
function raz(){const r=box.getBoundingClientRect(),m=Math.min(devicePixelRatio||1,1.75);c.width=Math.min(1200,Math.round(r.width*m));c.height=Math.round(c.width*1243/1080);gl.viewport(0,0,c.width,c.height)}
Promise.all([im('stena.webp',0),im('ten.webp',1)]).then(()=>{gl.uniform1i(U('S'),0);gl.uniform1i(U('T'),1);raz();addEventListener('resize',raz);
requestAnimationFrame(t=>{kadr(t);box.classList.add('zh')});new IntersectionObserver(q=>{const v=q[0].isIntersecting;if(v&&!vid){vid=true;posl=0;requestAnimationFrame(kadr)}else vid=v}).observe(box);
if(matchMedia('(hover:hover)').matches)box.addEventListener('pointermove',q=>{const r=box.getBoundingClientRect();mx=(q.clientX-r.left)/r.width*1080;my=100+(q.clientY-r.top)/r.width*1080;mt=performance.now()})}).catch(()=>{})})();
