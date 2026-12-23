/* Первый экран целиком: тёмный бокс, капот на снимке, буквы заголовка и одна лампа под пальцем.
   Свет один на всё: от него загораются царапины, блестят буквы и видна стена.
   WebGL, без библиотек. Рисует только когда что-то меняется, в покое не работает. */
(function () {
  'use strict';
  // места на снимке в его точках (1080 на 1500), дальше переводим в доли
  function dol(a) { return a.map(function (p) { return [p[0] / 1080, p[1] / 1500]; }); }
  var KAPOT = dol([[755, 155], [770, 200], [830, 255], [900, 290], [1000, 325], [1080, 355], [1080, 1160], [1062, 1242], [900, 1190], [640, 1090], [480, 1035], [404, 1005], [404, 990], [430, 850], [480, 670], [540, 510], [610, 350], [690, 220]]);
  var KRYLO = dol([[755, 155], [790, 60], [735, 85], [625, 170], [520, 250], [410, 315], [355, 350], [285, 450], [238, 575], [212, 690], [186, 765], [213, 820], [300, 910], [404, 1000], [430, 850], [480, 670], [540, 510], [610, 350], [690, 220]]);
  var BAMPER = dol([[186, 760], [130, 815], [116, 900], [140, 985], [236, 1096], [322, 1200], [400, 1262], [560, 1322], [850, 1424], [1080, 1476], [1080, 1225], [1062, 1242], [900, 1190], [640, 1090], [404, 1005], [300, 910], [213, 820]]);
  var FARA = [340, 634, 88, 157, .24];
  var GLUBOKAYA = dol([[742, 885], [770, 925], [788, 985], [784, 1045]]);
  var VYVESKA = dol([[592, 512], [1010, 700], [960, 926], [518, 742]]); // где в лаке отражается вывеска
  var ASP = 1500 / 1080;

  var VSH = 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
  var FSH = [
    'precision highp float;varying vec2 v;',
    'uniform sampler2D foto,cars,maska,pol,buk,vyv;uniform vec2 RZ,L;uniform vec4 P,T,fd;uniform vec3 kr,fon,bc;uniform mat3 HM;uniform float svet,sila,bl,got,hv,rz;',
    'const vec3 LC=vec3(1.,.965,.9);', // тёплый белый свет лампы
    // один слой царапин: в цвете текстуры лежит направление каждой черты
    'float sloj(vec2 uv,float ug,vec2 n,float uzk){',
    ' float c=cos(ug),s=sin(ug);vec2 q=mat2(c,s,-s,c)*uv*2.;vec2 z=texture2D(cars,q).rg*2.-1.;float d=length(z);if(d<.06)return 0.;',
    ' float t=.5*atan(z.y,z.x)-ug;vec2 e=vec2(cos(t),sin(t));',
    ' return pow(1.-min(1.,abs(dot(e,n))),uzk)*d;}',
    'float shum(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}',
    'vec2 sh2(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);}',
    'float rov(float x){float i=floor(x);return mix(shum(vec2(i,3.)),shum(vec2(i+1.,3.)),smoothstep(0.,1.,x-i));}',
    'void main(){',
    ' vec2 px=v*RZ;float W=P.z;vec2 dl=px-L;float d=length(dl)/W;vec2 nap=dl/max(length(dl),1.);',
    // стена бокса
    ' float st=svet*(.75*exp(-d*d*7.)+.3*exp(-d*2.1));',
    ' vec3 c=fon+(kr*.5+.035)*st*.42;',
    // капот
    ' vec2 uv=(px-P.xy)/P.zw;',
    ' if(uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.){',
    '  float fade=smoothstep(fd.x,fd.y,px.y)*(1.-smoothstep(fd.z,fd.w,px.y));',
    '  vec3 f=texture2D(foto,uv).rgb;float l=dot(f,vec3(.3,.5,.2));vec3 m=texture2D(maska,uv).rgb;float p=texture2D(pol,uv).r;',
    // снимки услуг ниже по странице: rz говорит, что на капоте
    '  vec2 s=uv*vec2(1.,ASPE);float pop=dot(s,vec2(.914,.407)),vdol=dot(s,vec2(-.407,.914));float len=0.,plo=0.,kr3=0.;',
    '#U  if(rz>.5){p=1.;if(rz<1.5){len=pop-.905+.004*sin(vdol*9.);p=smoothstep(-.001,.001,len);}else if(rz>2.5&&rz<3.5){kr3=pop-.33*vdol-.785+.006*sin(vdol*14.)+.004*sin(vdol*37.);plo=smoothstep(-.0012,.0012,-kr3);p=mix(.55,1.,plo);}else if(rz>3.5&&rz<4.5)p=0.;}',
    '  float telo=m.r*smoothstep(.045,.13,l);',
    // капот, крыло и бампер стоят под разным углом: свет на стыке ломается
    '  vec2 q=(px-L)/W-vec2(.03,-.012)*m.b;q=vec2(dot(q,vec2(.914,.407)),dot(q,vec2(-.407,.914))*1.28);float r=length(q);vec2 n=q/max(r,.001);n=normalize(vec2(n.x*.914-n.y*.407,n.x*.407+n.y*.914));',
    '  float pool=svet*(1.05*exp(-r*r*10.)+.3*exp(-r*2.8));float am=rz>.5?.3:.2;',
    '  float t=pow(l/.33,.8);vec3 kuz=kr*t*(am+pool*1.45);float ya=dot(kuz,vec3(.3,.55,.15));kuz=mix(kuz,vec3(ya)+kr*.1,min(.34,ya*.6));kuz=kuz/(1.+.22*kuz);',
    '  float bli=smoothstep(.42,.98,l);kuz=mix(kuz,vec3(l)*(kr*.6+.4),bli*(.3+min(.6,pool)));kuz+=vec3(l*l)*bli*pool*.35;',
    '  vec3 chern=f*(.34+pool*1.1);',
    // зерно металлика рядом со светом
    '  float h=shum(floor(uv*vec2(900.,1250.)));kuz+=(kr*.8+.25)*step(.86,h)*(h-.86)*2.*exp(-r*r*20.)*svet*telo;',
    // царапины кольцами вокруг света
    '  float zam=1.-p;float spad=exp(-r*4.2)*1.25*(1.-.55*exp(-r*r*700.));',
    '  float g=sloj(s*1.6,0.,n,13.)+.95*sloj(s*2.4+.37,1.1,n,15.)+.85*sloj(s*3.4+.71,2.3,n,17.);',
    '  float car=g*spad*5.4*zam*sila;car*=.55+.35*min(car,1.6);',
    '  float glub=m.g*step(rz,.5)*(.1+1.6*exp(-r*3.2));',
    '  kuz+=(mix(kr*2.2+.2,LC,clamp(car*1.3,0.,1.))*car*bl+LC*glub*bl)*svet*telo;',
    // вывеска отражается: в затёртом лаке мутно, в отполированном чётко
    '  vec3 hh=HM*vec3(uv,1.);vec2 tv=hh.xy/hh.z;tv.y+=.42*(tv.x-.5)*(tv.x-.5)-.03;if(rz<.5&&tv.x>-.2&&tv.x<1.2&&tv.y>-.2&&tv.y<1.2){',
    '   float ok=smoothstep(-.14,.02,tv.x)*smoothstep(1.14,.98,tv.x)*smoothstep(-.1,.12,tv.y)*smoothstep(1.1,.9,tv.y);float z=texture2D(vyv,tv,3.2*zam).r*ok;float ore=.25*texture2D(vyv,tv,4.4).r*ok;',
    '   kuz=mix(kuz,LC*mix(.5,1.,p)+kr*.2*zam,clamp((z*mix(.1+g*1.5,.95,p)+ore*p*pool*.9)*telo*mix(1.,.8,tv.x)*mix(1.,mix(.42,1.,min(1.,pool*1.9)),p),0.,1.));}',
    // лента: слева до, справа после
    '#U  if(rz>.5&&rz<1.5){float lw=.0135;float tl=smoothstep(lw+.0012,lw,abs(len));float ten=smoothstep(lw+.012,lw,abs(len));kuz*=1.-.4*ten;float bu=.86+.14*shum(floor(vec2(vdol*420.,len*300.)))+.07*sin(vdol*240.+rov(vdol*60.)*5.);kuz=mix(kuz,vec3(.93,.83,.56)*bu*(am*1.05+pool*.95),tl);telo*=1.-tl;}',
    // капли на керамике
    '#U  if(rz>1.5&&rz<2.5){vec2 ns=n;for(int i=0;i<3;i++){float fi=float(i);vec2 kg=vec2(pop,vdol*1.15)*(17.+fi*13.)+fi*7.3;vec2 kl=floor(kg);vec2 a=sh2(kl+fi*19.);float ra=mix(.1,.4,a.x*a.x);if(a.y<.34+.1*fi)continue;vec2 ce=(sh2(kl+5.7)-.5)*(1.-2.*ra);vec2 dd=(fract(kg)-.5-ce)/ra;float di=length(dd*vec2(1.,1.+.25*(a.x-.5)));vec2 N2=vec2(dd.x*.914-dd.y*.407,dd.x*.407+dd.y*.914);',
    '#U    float ten=smoothstep(1.35,.9,length(dd-vec2(dot(ns,vec2(.914,.407)),dot(ns,vec2(-.407,.914)))*.22));kuz*=1.-.5*ten*telo;',
    '#U    if(di<1.){float nz=sqrt(1.-di*di);float osv=dot(N2,ns);vec3 kap=kr*(am*1.3+pool*1.2)*(1.+1.5*osv*(1.-.4*nz))+kr*.25*(1.-nz);kap+=LC*(.22+.8*pool)*smoothstep(.25,.95,osv)*(1.-nz)*.9;kap*=1.-.55*smoothstep(.86,1.,di);kap=mix(kap,LC,smoothstep(.24,.1,length(N2+ns*.5))*(.35+.65*min(1.,pool*2.)));kuz=mix(kuz,kap,telo*smoothstep(1.,.94,di));}}}',
    // плёнка: край бликует, без неё сколы
    '#U  if(rz>2.5&&rz<3.5){vec2 kg=s*26.;vec2 kl=floor(kg);vec2 a=sh2(kl);vec2 dd=fract(kg)-.5-(a-.5)*.6;float ra=.035+.085*a.y*a.y;float di=length(dd)/ra+.5*(shum(floor(kg*30.))-.5);float sk=step(.62,a.x)*smoothstep(1.1,.8,di)*(1.-plo);kuz=mix(kuz,vec3(.72,.7,.66)*(am+pool)*1.1,sk);kuz*=1.-.5*step(.62,a.x)*smoothstep(1.7,1.05,di)*smoothstep(.95,1.1,di)*(1.-plo);',
    '#U   float kray=.8*smoothstep(.0024,.0003,abs(kr3+.0014))+.22*smoothstep(.016,.002,abs(kr3+.013));float ten=smoothstep(.016,0.,kr3)*step(0.,kr3);kuz*=1.-.6*ten;kuz+=plo*(LC*.035+kr*.1)*(.6+pool);kuz+=LC*kray*(.3+1.1*pool);}',
    // глубокая: рваная борозда, один край светится
    '#U  if(rz>4.5&&rz<5.5){float x=v.x;float yy=.5-.3*x+.16*x*x+.006*(rov(x*5.)-.5)+.0012*(rov(x*41.)-.5);float w=.0062*smoothstep(.06,.4,x)*smoothstep(.95,.6,x)*(.8+.4*rov(x*23.))+.0010*step(.06,x)*step(x,.95);float dd=(v.y-yy);kuz=mix(kuz,vec3(.02),smoothstep(w,w*.6,abs(dd))*.9);kuz+=LC*smoothstep(w*.45+.002,0.,abs(dd-w*1.05))*smoothstep(.05,.2,x)*smoothstep(.96,.85,x)*(.3+.9*pool)*(.5+.6*rov(x*60.));kuz+=LC*.25*smoothstep(.004,0.,abs(dd+w))*step(.05,x)*step(x,.96)*pool;}',
    // сама лампа в лаке: резкая на гладком, мутная на затёртом
    '  float o=length(q*vec2(1.,1.12));float yad=smoothstep(mix(.05,.06,zam),mix(.034,.026,zam),o);',
    '  float mut=exp(-o*o*300.)*mix(.4,.75,zam)+exp(-o*8.5)*mix(.05,.2,zam);',
    '  float lam=svet*(yad+mut*(1.-yad))*max(telo,m.b>.9&&m.r<.5?.75:0.);',
    '  kuz=mix(kuz,LC,clamp(lam,0.,1.)*.98);chern=mix(chern,LC,clamp(lam,0.,1.)*.9);',
    '  vec3 a=clamp(mix(chern,kuz,m.r),0.,1.)*fade;c=c+a-c*a;',
    ' }',
    // буквы из того же лака
    '#K vec2 tu=(px-T.xy)/T.zw;if(T.z>1.&&tu.x>-.05&&tu.x<1.05&&tu.y>-.1&&tu.y<1.1){',
    '#K  float te=texture2D(buk,tu-nap*(2.+5.*min(1.,d))/T.zw).r;c*=1.-.32*te;',
    '#K  vec3 b=texture2D(buk,tu).rgb;vec2 nn=b.gb*2.-1.;vec3 Lv=vec3(L-px,.17*W);float D=length(Lv)/W;Lv=normalize(Lv);float at=svet/(1.+D*D*3.6);',
    '#K  vec3 N=normalize(vec3(nn*1.9,1.));float df=max(dot(N,Lv),0.);float sp=pow(max(dot(N,normalize(Lv+vec3(0.,0.,1.))),0.),46.);float kra=dot(nn,-nap);',
    '#K  vec2 sb=px/W;float cb=(sloj(sb*1.6,.4,nap,13.)+sloj(sb*2.6+.3,1.7,nap,15.))*at*(1.-got);',
    '#K  vec3 bb=bc*(.8+.9*at*df)+LC*(sp*at*.5+max(kra,0.)*at*.6+cb*.9)-bc*max(-kra,0.)*.16;',
    '#K  float otr=max(smoothstep(.1,.85,at*1.25),got*.6);bb=mix(bb,LC,otr*.8);',
    '#K  c=mix(c,clamp(bb,0.,1.),b.r);}',
    ' c+=(shum(gl_FragCoord.xy)-.5)/170.;float al=smoothstep(0.,hv,RZ.y-px.y);gl_FragColor=vec4(clamp(c,0.,1.)*al,al);}'
  ];
  // два шейдера: капот собирается сразу, снимки услуг потом, в фоне (один общий вешал страницу на 3 секунды)
  function tekst(chej) { return FSH.filter(function (l) { return l[0] !== '#' || l[1] === chej; }).map(function (l) { return l[0] === '#' ? l.slice(2) : l; }).join('\n').replace(/ASPE/g, ASP.toFixed(4)); }

  function holst(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function tekCar() { // черты в случайных направлениях, цвет = направление
    var N = 512, c = holst(N, N), x = c.getContext('2d', { willReadFrequently: true }), z = 7; // плитка 512, в шейдере повторяется: собирается вчетверо быстрее
    function R() { z = (z * 16807) % 2147483647; return z / 2147483647; }
    x.fillStyle = 'rgb(128,128,0)'; x.fillRect(0, 0, N, N); x.lineCap = 'round';
    for (var i = 0; i < 1550; i++) {
      var a = R() * Math.PI, d = 12 + Math.pow(R(), 2.4) * 130, px = R() * N, py = R() * N, izg = (R() - .5) * .5, s = 5, sila = .3 + .7 * Math.pow(R(), 1.6);
      x.lineWidth = .7 + R() * .8; x.globalAlpha = sila;
      for (var j = 0; j < s; j++) {
        var a2 = a + izg * (j / s - .5), nx = px + Math.cos(a2) * d / s, ny = py + Math.sin(a2) * d / s;
        x.strokeStyle = 'rgb(' + Math.round(128 + 127 * Math.cos(2 * a2)) + ',' + Math.round(128 + 127 * Math.sin(2 * a2)) + ',0)';
        for (var ox = -1; ox < 2; ox++) for (var oy = -1; oy < 2; oy++) {
          var X = px + ox * N, Y = py + oy * N; if (X < -40 || X > N + 40 || Y < -40 || Y > N + 40) continue;
          x.beginPath(); x.moveTo(X, Y); x.lineTo(nx + ox * N, ny + oy * N); x.stroke();
        }
        px = nx; py = ny;
      }
    }
    return c;
  }
  function tekMaska() { // красный: где краска, зелёный: глубокая царапина, синий: какая это деталь
    var N = 1024, c = holst(N, N), x = c.getContext('2d', { willReadFrequently: true });
    x.fillStyle = '#000'; x.fillRect(0, 0, N, N);
    [[BAMPER, '#ff00a8'], [KRYLO, '#ff0054'], [KAPOT, '#ff0000']].forEach(function (d) { x.fillStyle = d[1]; x.beginPath(); d[0].forEach(function (p, i) { x[i ? 'lineTo' : 'moveTo'](p[0] * N, p[1] * N); }); x.closePath(); x.fill(); });
    x.fillStyle = '#0000ff'; x.beginPath(); x.save(); x.scale(N / 1080, N / 1500); x.ellipse(FARA[0], FARA[1], FARA[2], FARA[3], FARA[4], 0, 7); x.restore(); x.fill();
    x.globalCompositeOperation = 'lighter'; x.lineCap = 'round'; x.strokeStyle = '#0f0';
    var G = GLUBOKAYA, pr = G[0]; // глубокая: рваная, к концам тоньше
    for (var i = 1; i <= 40; i++) {
      var t = i / 40, o = 1 - t, b = [0, 1].map(function (k) { return o * o * o * G[0][k] + 3 * o * o * t * G[1][k] + 3 * o * t * t * G[2][k] + t * t * t * G[3][k]; });
      x.globalAlpha = (.35 + .65 * Math.abs(Math.sin(i * 2.7))) * Math.min(1, t * 6, o * 4 + .1); x.lineWidth = .9 + .9 * Math.sin(t * 3.14);
      x.beginPath(); x.moveTo(pr[0] * N, pr[1] * N); x.lineTo(b[0] * N, b[1] * N); x.stroke(); pr = b;
    }
    return c;
  }
  function tekVyveska(shr) {
    var c = holst(1024, 512), x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 1024, 512); x.fillStyle = '#fff';
    x.font = '138px ' + shr; x.fillText('ПОД', 24, 224); x.fillText('ЛАМПОЙ', 24, 404); return c;
  }
  function razmyt(a, w, h, r) { // размытие рамкой, три прохода
    var b = new Float32Array(a.length), k = 1 / (2 * r + 1), q, x, y, s, i;
    for (q = 0; q < 3; q++) {
      for (y = 0; y < h; y++) { s = 0; for (x = -r; x <= r; x++) s += a[y * w + Math.min(w - 1, Math.max(0, x))]; for (x = 0; x < w; x++) { b[y * w + x] = s * k; s += a[y * w + Math.min(w - 1, x + r + 1)] - a[y * w + Math.max(0, x - r)]; } }
      for (x = 0; x < w; x++) { s = 0; for (y = -r; y <= r; y++) s += b[Math.min(h - 1, Math.max(0, y)) * w + x]; for (y = 0; y < h; y++) { a[y * w + x] = s * k; s += b[Math.min(h - 1, y + r + 1) * w + x] - b[Math.max(0, y - r) * w + x]; } }
    }
    return a;
  }
  function gomo(k) { // углы вывески на снимке -> её собственные координаты
    var A = [], B = [], U = [[0, 0], [1, 0], [1, 1], [0, 1]], i, j, c;
    k.forEach(function (p, n) { var x = p[0], y = p[1], u = U[n][0], w = U[n][1]; A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); B.push(u); A.push([0, 0, 0, x, y, 1, -w * x, -w * y]); B.push(w); });
    for (c = 0; c < 8; c++) { var m = c; for (i = c + 1; i < 8; i++) if (Math.abs(A[i][c]) > Math.abs(A[m][c])) m = i; i = A[c]; A[c] = A[m]; A[m] = i; i = B[c]; B[c] = B[m]; B[m] = i; for (i = 0; i < 8; i++) if (i !== c) { var f = A[i][c] / A[c][c]; for (j = c; j < 8; j++) A[i][j] -= f * A[c][j]; B[i] -= f * B[c]; } }
    var h = B.map(function (b, n) { return b / A[n][n]; }); return new Float32Array([h[0], h[3], h[6], h[1], h[4], h[7], h[2], h[5], 1]);
  }

  window.Fonar = function (cv, opc, gotovo) {
    var gl = null; try { gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: !!opc.snimok }); } catch (e) { }
    if (!gl) { gotovo(null); return; }
    var par = gl.getExtension('KHR_parallel_shader_compile'), IM = ['RZ', 'L', 'P', 'T', 'fd', 'kr', 'fon', 'bc', 'HM', 'svet', 'sila', 'bl', 'got', 'hv', 'rz', 'foto', 'cars', 'maska', 'pol', 'buk', 'vyv'];
    function sobrat(chej, cb) { // собираем, не вешая страницу: ждём, пока видеокарта скажет «готово»
      var p = gl.createProgram(), a = gl.createShader(gl.VERTEX_SHADER), b = gl.createShader(gl.FRAGMENT_SHADER);
      gl.shaderSource(a, VSH); gl.shaderSource(b, tekst(chej)); gl.compileShader(a); gl.compileShader(b); gl.attachShader(p, a); gl.attachShader(p, b); gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p);
      (function zhdat() {
        if (par && !gl.isContextLost() && !gl.getProgramParameter(p, par.COMPLETION_STATUS_KHR)) { setTimeout(zhdat, 40); return; }
        if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { if (window.console) console.warn(gl.getShaderInfoLog(b) || 'шейдер не собрался'); cb(null); return; }
        var u = {}; gl.useProgram(p); IM.forEach(function (n) { u[n] = gl.getUniformLocation(p, n); }); ['foto', 'cars', 'maska', 'pol', 'buk', 'vyv'].forEach(function (n, k) { gl.uniform1i(u[n], k); }); gl.uniformMatrix3fv(u.HM, false, gomo(VYVESKA)); cb({ p: p, u: u });
      })();
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    var U = null, prK = null, prU = null, nachat = false;
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    function tek(i, src, povtor, mip, t) {
      t = t || gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t);
      if (src.data) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, src.w, src.h, 0, gl.RGB, gl.UNSIGNED_BYTE, src.data); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src);
      var w = povtor ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); if (mip) gl.generateMipmap(gl.TEXTURE_2D);
      return t;
    }
    // снимок любого размера кладём в квадрат со стороной степень двойки (так работает на старых телефонах)
    var FN = opc.foto.naturalWidth > 1200 && gl.getParameter(gl.MAX_TEXTURE_SIZE) >= 4096 ? 2048 : 1024, f = holst(FN, FN); f.getContext('2d').drawImage(opc.foto, 0, 0, FN, FN);
    tek(0, f, false, true); var mk = tekMaska(); tek(1, tekCar(), true, true); tek(2, mk, false, true);
    // полировка: сетка 128 на 128, доля снятого в каждой клетке
    var N = 128, Pl = new Uint8Array(N * N * 3), md = mk.getContext('2d').getImageData(0, 0, 1024, 1024).data, V = new Float32Array(N * N), vs = 0, i, j;
    var RZ = [1, 1], P = [0, 0, 1, 1], T = [0, 0, 0, 0], fd = [-2, -1, 1e5, 1e6], Z = null;
    var tp = gl.createTexture(), polGryaz = true, tb = gl.createTexture();
    tek(4, { data: new Uint8Array([0, 128, 128]), w: 1, h: 1 }, false, false, tb); tek(5, tekVyveska(opc.shrift), false, true);
    tek(3, { data: Pl, w: N, h: N }, false, false, tp);

    var S = { x: .66, y: .3, cx: .66, cy: .3, kr: [.05, .3, .32], ck: [.05, .3, .32], fon: [.02, .08, .09], cf: [.02, .08, .09], bc: [.5, .6, .6], cb: [.5, .6, .6], svet: 1, cs: 1, sila: 1, bl: 1, got: 0, cg: 0, vse: 0 }, id = 0, risov = 0, zah = 0, medl = 0, kach = 1;
    function ves() { // считаем только видимый лак
      var a = Z ? [(Z[0] - P[0]) / P[2], (Z[1] - P[1]) / P[3], (Z[0] + Z[2] - P[0]) / P[2], (Z[1] + Z[3] - P[1]) / P[3]] : [0, 0, 1, 1];
      vs = 0; for (j = 0; j < N; j++) for (i = 0; i < N; i++) { var u = (i + .5) / N, w = (j + .5) / N, o = md[((Math.floor(w * 1024) * 1024 + Math.floor(u * 1024)) * 4)] / 255; o = (u > a[0] && u < a[2] && w > a[1] && w < a[3]) ? o : 0; V[j * N + i] = o; vs += o; }
    }
    var klyuch = '';
    function bukvy() { // заголовок страницы превращаем в рельеф: где буква и куда смотрит её край
      var h = opc.h1; if (!h || opc.snimok) return; var c0 = cv.getBoundingClientRect(), r = h.getBoundingClientRect(), o = 14, d = cv.width / c0.width;
      var pr0 = holst(2, 2).getContext('2d'); pr0.font = getComputedStyle(h).fontSize + ' ' + opc.shrift; var shr = Math.max.apply(null, [].map.call(h.children, function (s) { return pr0.measureText(s.textContent).width; }));
      T = [r.left - c0.left - o, r.top - c0.top - o, shr + 2 * o + 8, r.height + 2 * o + parseFloat(getComputedStyle(h).fontSize) * .3]; // запас снизу под хвост буквы «у»
      var kl = [h.textContent, T.map(Math.round), d, document.fonts ? document.fonts.check('20px ' + opc.shrift.split(',')[0], 'Лампа') : 1].join(); if (kl === klyuch) return; klyuch = kl;
      var w = Math.max(2, Math.round(T[2] * d)), hh = Math.max(2, Math.round(T[3] * d)), c = holst(w, hh), x = c.getContext('2d', { willReadFrequently: true }), fs = parseFloat(getComputedStyle(h).fontSize);
      x.font = fs * d + 'px ' + opc.shrift; x.fillStyle = '#fff';
      [].forEach.call(h.children, function (s) { var q = s.getBoundingClientRect(), mt = x.measureText('Н'), up = mt.fontBoundingBoxAscent, dn = mt.fontBoundingBoxDescent; if (!up) { up = fs * d; dn = fs * d * .3; } x.fillText(s.textContent, (q.left - c0.left - T[0]) * d, ((q.top + q.height / 2) - c0.top - T[1]) * d + (up - dn) / 2); });
      var im = x.getImageData(0, 0, w, hh).data, a = new Float32Array(w * hh), out = new Uint8Array(w * hh * 3), k; for (k = 0; k < a.length; k++) a[k] = im[k * 4 + 3] / 255;
      razmyt(a, w, hh, Math.max(1, Math.round(fs * d * .009))); var sil = fs * d * .03;
      for (var y = 0; y < hh; y++) for (var X = 0; X < w; X++) { k = y * w + X; var gx = (a[y * w + Math.max(0, X - 1)] - a[y * w + Math.min(w - 1, X + 1)]) * sil, gy = (a[Math.max(0, y - 1) * w + X] - a[Math.min(hh - 1, y + 1) * w + X]) * sil; out[k * 3] = im[k * 4 + 3]; out[k * 3 + 1] = Math.max(0, Math.min(255, 128 + 127 * gx)); out[k * 3 + 2] = Math.max(0, Math.min(255, 128 + 127 * gy)); }
      tek(4, { data: out, w: w, h: hh }, false, false, tb);
    }
    function razmer() {
      if (opc.snimok) { RZ = [450, 625]; P = [0, 0, 450, 625]; } else {
        var g = opc.mesto(); cv.style.height = g.vys + 'px'; P = g.P; fd = g.fd; Z = g.Z; RZ = [cv.clientWidth, g.vys];
      }
      var d = Math.min(window.devicePixelRatio || 1, 2) * kach, w = Math.max(2, Math.round(RZ[0] * d)), h = Math.max(2, Math.round(RZ[1] * d));
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      gl.viewport(0, 0, w, h); ves(); bukvy(); nado();
    }
    function kraska() { gl.uniform3fv(U.kr, S.kr); gl.uniform3fv(U.fon, S.fon); gl.uniform3fv(U.bc, S.bc); gl.uniform1f(U.sila, S.sila); gl.uniform1f(U.bl, S.bl); }
    function glavnyj() { // первый экран
      gl.useProgram(prK.p); U = prK.u;
      gl.viewport(0, 0, cv.width, cv.height); gl.uniform2fv(U.RZ, RZ); gl.uniform4fv(U.P, P); gl.uniform4fv(U.T, T); gl.uniform4fv(U.fd, fd); kraska(); gl.uniform1f(U.svet, S.svet); gl.uniform1f(U.got, S.got); gl.uniform1f(U.hv, opc.snimok ? .01 : 100); gl.uniform1f(U.rz, 0);
      gl.uniform2f(U.L, P[0] + S.x * P[2], P[1] + S.y * P[3]); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); risov++; isporchen = false;
    }
    var isporchen = false;
    // снимки услуг: рисуем той же лампой в том же холсте и переносим на место
    // k: rz что на капоте, x y w какой кусок снимка (в точках 1080), dol где низ растворяется
    function kadry(spisok) {
      if (!prU) { if (!nachat) { nachat = true; sobrat('U', function (x) { prU = x; if (x && opc.naUslugi) opc.naUslugi(); }); } return false; }
      gl.useProgram(prU.p); U = prU.u;
      spisok.forEach(function (k) {
        var d = Math.min(Math.min(window.devicePixelRatio || 1, 2) * kach, cv.width / k.W, cv.height / k.H), w = Math.round(k.W * d), h = Math.round(k.H * d), Pw = k.W * 1080 / k.w; if (w < 2 || h < 2) return;
        gl.viewport(0, 0, w, h); gl.uniform2f(U.RZ, k.W, k.H); gl.uniform4f(U.P, -k.x / 1080 * Pw, -k.y / 1080 * Pw, Pw, Pw * ASP); gl.uniform4f(U.T, 0, 0, 0, 0); gl.uniform4f(U.fd, -2, -1, 1e5, 1e6); kraska();
        gl.uniform1f(U.svet, 1); gl.uniform1f(U.got, 0); gl.uniform1f(U.hv, Math.max(.01, k.H * k.dol)); gl.uniform1f(U.rz, k.rz); gl.uniform2f(U.L, k.lx, k.ly);
        gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.disable(gl.SCISSOR_TEST); risov++;
        if (k.cv.width !== w || k.cv.height !== h) { k.cv.width = w; k.cv.height = h; } var x = k.cv.getContext('2d'); x.clearRect(0, 0, w, h); x.drawImage(cv, 0, cv.height - h, w, h, 0, 0, w, h);
      });
      isporchen = isporchen || spisok.length > 0; return true;
    }
    function kadrRis(t) {
      id = 0; var dt = zah ? Math.max(8, t - zah) : 17, shag = dt / 16.7, za = function (k) { return 1 - Math.pow(1 - k, shag); }, e = za(.26), dv = 0; // шаг считаем по времени: на медленном телефоне лампа загорается так же быстро
      [['x', 'cx'], ['y', 'cy'], ['svet', 'cs'], ['got', 'cg']].forEach(function (p) { var d = S[p[1]] - S[p[0]]; if (Math.abs(d) > .0006) { S[p[0]] += d * (opc.srazu ? 1 : p[0] === 'got' ? za(.05) : e); dv = 1; } else S[p[0]] = S[p[1]]; });
      [['kr', 'ck'], ['fon', 'cf'], ['bc', 'cb']].forEach(function (p) { for (var q = 0; q < 3; q++) { var d2 = S[p[1]][q] - S[p[0]][q]; if (Math.abs(d2) > .0015) { S[p[0]][q] += d2 * (opc.srazu ? 1 : za(.16)); dv = 1; } else S[p[0]][q] = S[p[1]][q]; } });
      if (S.vse) { for (var k = 0; k < Pl.length; k++) Pl[k] = Math.min(255, Pl[k] + 14 * shag); polGryaz = true; dv = 1; S.vse = Math.max(0, S.vse - shag); if (S.vse < .01) S.vse = 0; if (S.vse === 0) { Pl.fill(255); soob(); } }
      if (polGryaz) { gl.activeTexture(gl.TEXTURE3); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, N, N, 0, gl.RGB, gl.UNSIGNED_BYTE, Pl); polGryaz = false; }
      glavnyj();
      if (opc.naSvet) opc.naSvet(P[0] + S.x * P[2], P[1] + S.y * P[3]);
      // слабый телефон: если кадры идут подряд и долго, рисуем чуть мельче
      if (dv && zah && t - zah < 1500) { medl = t - zah > 90 ? medl + 5 : t - zah > 34 ? medl + 1 : Math.max(0, medl - 1); if (medl > 14 && kach > .6) { kach *= .75; medl = 0; zah = 0; razmer(); return; } } zah = dv ? t : 0;
      if (dv) nado();
    }
    function nado() { if (!id) id = requestAnimationFrame(kadrRis); }
    function dolya() { var s = 0; for (var t = 0; t < V.length; t++) s += V[t] * Pl[t * 3]; return vs ? s / 255 / vs : 0; }
    function soob() { if (opc.naPol) opc.naPol(dolya()); }
    var api = {
      razmer: razmer, dolya: dolya, kadry: kadry, vernut: function () { if (isporchen) glavnyj(); }, sost: S, bukvy: function () { bukvy(); nado(); }, skolko: function () { return risov; },
      svet: function (u, w) { S.cx = Math.max(-P[0] / P[2], Math.min(1.02, u)); S.cy = Math.max(-P[1] / P[3], Math.min((RZ[1] - P[1]) / P[3], w)); nado(); },
      gotovo: function (g) { S.cg = g ? 1 : 0; nado(); },
      // точка экрана -> место на снимке и сколько снимка в одной точке экрана
      vKadr: function (px, py) { var r = cv.getBoundingClientRect(); return [(px - r.left - P[0]) / P[2], (py - r.top - P[1]) / P[3], 1 / P[2]]; },
      naEkran: function () { return [P[0] + S.cx * P[2] - (Z ? Z[0] : 0), P[1] + S.cy * P[3] - (Z ? Z[1] : 0)]; },
      cvet: function (k) { S.ck = k.rgb.slice(); S.cf = k.fon.slice(); S.cb = k.buk.slice(); S.bl = k.s; nado(); },
      teret: function (u, w, R, sila) { // круг полировальной машинки
        var Ry = R / ASP, a = Math.max(0, Math.floor((u - R) * N)), b = Math.min(N - 1, Math.ceil((u + R) * N)), c = Math.max(0, Math.floor((w - Ry) * N)), d = Math.min(N - 1, Math.ceil((w + Ry) * N));
        for (var y = c; y <= d; y++) for (var x = a; x <= b; x++) { var e = Math.hypot(((x + .5) / N - u) / R, ((y + .5) / N - w) / Ry); if (e > 1) continue; var k = (y * N + x) * 3, v = Math.min(255, Pl[k] + 255 * sila * Math.min(1, (1 - e) * 2.6)); Pl[k] = Pl[k + 1] = Pl[k + 2] = v; }
        polGryaz = true; nado(); soob();
      },
      vsyo: function () { S.vse = 19; nado(); },
      zanovo: function () { Pl.fill(0); S.vse = 0; polGryaz = true; nado(); soob(); }
    };
    cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); if (opc.propal) opc.propal(); });
    sobrat('K', function (x) {
      if (!x) { gotovo(null); return; } prK = x;
      razmer(); if ('ResizeObserver' in window && opc.sekciya) { var perv = true, shir = 0; new ResizeObserver(function () { if (perv) { perv = false; return; } razmer(); }).observe(opc.sekciya); } else addEventListener('resize', razmer);
      gotovo(api);
    });
  };
})();
