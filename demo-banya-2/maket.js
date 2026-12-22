/* Макет бани «Третий пар» в разрезе. Свой WebGL2 без библиотек.
   Свет запечён в Blender четырьмя слоями (небо, солнце, лампы, печь), страница смешивает их по времени суток.
   Всё положение на макете зависит только от одной величины u: где вы внутри двух часов. */
(() => {
'use strict';

/* ---------- два часа: этапы, минуты, градусы ---------- */
const ETAPY = [
  { m: 0,   d: 15, w: 1.15, g: 22,  imya: 'Предбанник',  t: 'Куртки на крючки, тапки под лавкой' },
  { m: 15,  d: 7,  w: 1,    g: 55,  imya: 'Первый пар',  t: 'Нижняя полка, семь минут. Привыкаем' },
  { m: 22,  d: 20, w: 1,    g: 22,  imya: 'Отдых',       t: 'Двадцать минут за столом, с чаем' },
  { m: 42,  d: 6,  w: 1,    g: 70,  imya: 'Второй пар',  t: 'Средняя полка, шесть минут' },
  { m: 48,  d: 20, w: 1,    g: 22,  imya: 'Отдых',       t: 'Ещё двадцать минут. Не спешите' },
  { m: 68,  d: 5,  w: 1.25, g: 85,  imya: 'Третий пар',  t: 'Верхняя полка, пять минут, два веника' },
  { m: 73,  d: 1,  w: .85,  g: 6,   imya: 'Купель',      t: 'Минута в ледяной воде' },
  { m: 74,  d: 46, w: 1.3,  g: 22,  imya: 'Самовар',     t: 'Пирог, чай и сорок шесть минут тишины' }
];
let _s = 0; for (const e of ETAPY) { e.u0 = _s; _s += e.w; e.u1 = _s; }
const U = _s;
const etapU = u => ETAPY.find(e => u < e.u1) || ETAPY[ETAPY.length - 1];
const minuta = u => { const e = etapU(u); return e.m + e.d * Math.min(1, (u - e.u0) / e.w); };
const izMinuty = m => { const e = ETAPY.find(e => m < e.m + e.d) || ETAPY[7]; return e.u0 + e.w * (m - e.m) / e.d; };

/* ---------- мелочи ---------- */
const kl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
const mix = (a, b, t) => a + (b - a) * t;
const gl_ = (a, b, x) => { x = kl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const m3 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255);
const lin = c => c.map(v => Math.pow(v, 2.2));

/* ---------- время суток, конец декабря, Ярославль: солнце садится около 15:40 ---------- */
const SUTKI = [ // час, верх неба, свет неба, солнце, лампы, яркость
  [11,   '#9dc0d8', [.74, .86, 1.02], [1.16, .90, .62], .55, 1.22],
  [13,   '#a2c3da', [.74, .86, 1.02], [1.20, .94, .66], .50, 1.22],
  [14.6, '#b0c3d3', [.64, .72, .90], [1.12, .72, .40], .62, 1.2],
  [15.5, '#cda79c', [.48, .48, .66], [.52, .27, .16],  .85, 1.22],
  [16.1, '#6f7596', [.27, .33, .56], [.03, .015, .01], 1.0, 1.3],
  [17,   '#223c58', [.105, .165, .30], [0, 0, 0],      1.05, 1.42],
  [18.6, '#132a41', [.07, .115, .225], [0, 0, 0],       1.1, 1.5],
  [22,   '#0c1f31', [.052, .09, .185], [0, 0, 0],       1.1, 1.5]
];
function sutki(h) {
  let i = 0; while (i < SUTKI.length - 2 && h > SUTKI[i + 1][0]) i++;
  const a = SUTKI[i], b = SUTKI[i + 1], t = gl_(0, 1, (h - a[0]) / (b[0] - a[0]));
  return { verh: m3(hex(a[1]), hex(b[1]), t), nebo: m3(a[2], b[2], t), solnce: m3(a[3], b[3], t), lampy: mix(a[4], b[4], t), yark: mix(a[5], b[5], t) };
}
const css = c => `rgb(${c.map(v => Math.round(kl(v) * 255)).join(' ')})`;

/* ---------- шейдеры ---------- */
const OBSH = `#version 300 es
precision highp float; precision highp int; precision highp sampler2DArray;
`;
const TON = `
vec3 ton(vec3 v){ v=max(v,0.)*uYark; v=(v*(2.51*v*.36+.03))/(v*(2.43*v*.36+.59)+.14); return pow(clamp(v,0.,1.),vec3(1./2.2)); }
float sh(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float nz(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(sh(i),sh(i+vec2(1,0)),f.x),mix(sh(i+vec2(0,1)),sh(i+vec2(1,1)),f.x),f.y); }
/* пар в комнате: чем выше, тем гуще */
vec3 parnaya(vec3 c, vec3 p){
  float v=smoothstep(-.22,-.40,p.x)*smoothstep(-3.40,-3.22,p.x)*smoothstep(-.7,1.7,p.y)*step(p.y,2.7)*smoothstep(4.36,4.10,p.z+max(0.,p.y-.62));
  float g=v*uPar*smoothstep(.9,3.6,p.z+.25*sin(p.x*2.+uT*.5)+.2*sin(p.y*3.-uT*.37));
  vec3 t=(uLPech*.55+uLNebo*.35)*(.8+.2*sin(uT*3.1));
  return mix(c,t,clamp(g*.55,0.,.55)*FIG);
}`;
const V_STAT = OBSH + `
layout(location=0) in vec3 aP; layout(location=1) in uvec2 aS; layout(location=2) in vec2 aL; layout(location=3) in vec2 aT; layout(location=4) in vec4 aC;
uniform mat4 uVP; out vec3 vP; out vec2 vL,vT; out vec4 vC; flat out int vS;
void main(){ vP=aP*10.; vL=aL; vT=aT*32.-0.; vC=aC; vS=int(aS.x); gl_Position=uVP*vec4(vP,1.); }`;
const F_STAT = OBSH + '#define FIG 1.\n' + `
in vec3 vP; in vec2 vL,vT; in vec4 vC; flat in int vS; out vec4 o;
uniform sampler2D tNebo,tLampa,tPech,tSolnce; uniform sampler2DArray tDet;
uniform vec3 uLNebo,uLLampa,uLPech,uLSolnce,uOkno; uniform float uYark,uPar,uT,uMerc,uSneg; uniform vec4 uMx;
` + TON + `
void main(){
  vec3 c; float a=1.;
  if(vS<4){
    vec3 l=vec3(texture(tNebo,vL).r,texture(tLampa,vL).r,texture(tPech,vL).r); l*=l; float s=texture(tSolnce,vL).r; s*=s;
    float d=texture(tDet,vec3(vT,float(vS))).r; vec3 al=pow(vC.rgb,vec3(2.2));
    if(vS==0) al*=mix(vec3(.46,.38,.33),vec3(1.42,1.45,1.5),d); else if(vS==1) al*=mix(vec3(.42,.34,.28),vec3(1.4),d); else al*=d*2.;
    c=al*(uLNebo*l.x*uMx.x+uLLampa*l.y*uMx.y+uLPech*uMerc*l.z*uMx.z+uLSolnce*s*uMx.w);
    a=vC.a;
  } else if(vS==4) c=vec3(1.9,1.25,.62)*uLLampa.r*1.6;
  else if(vS==5) c=mix(uOkno*.55,uOkno,vT.y)*(.85+.3*nz(vT*7.));
  else { vec2 q=vT; float f=nz(vec2(q.x*4.,q.y*3.-uT*2.6))*.6+nz(vec2(q.x*9.,q.y*6.-uT*4.4))*.4; f=f*1.25-q.y*.72+.22; f*=smoothstep(0.,.16,q.x)*smoothstep(1.,.84,q.x);
    c=mix(vec3(.32,.03,.0),vec3(3.2,.75,.08),smoothstep(.12,.45,f)); c=mix(c,vec3(5.5,3.2,.9),smoothstep(.45,.8,f)); c+=vec3(1.3,.2,.02)*smoothstep(.25,.0,q.y); }
  c=parnaya(c,vP); c=ton(c); o=vec4(c*a,a);
}`;
/* фигурки, шапки, куртки, веники, стрелки: простой свет по комнатам */
const V_DIN = OBSH + `
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec4 aC;
uniform mat4 uVP,uM; out vec3 vP,vN; out vec4 vC; void main(){ vec4 p=uM*vec4(aP,1.); vP=p.xyz; vN=mat3(uM)*aN; vC=aC; gl_Position=uVP*p; }`;
const F_DIN = OBSH + `
in vec3 vP,vN; in vec4 vC; out vec4 o; uniform vec3 uLNebo,uLLampa,uLPech,uLSolnce,uA,uB; uniform float uYark,uPar,uT,uMerc,uMix;
` + '#define FIG .30\n' + TON + `
void main(){ vec3 n=normalize(vN); vec3 al=vC.a>.7?vC.rgb:vC.a>.4?mix(vC.rgb,uA,uMix):uB; al=pow(al,vec3(2.2));
  float vn=smoothstep(-1.15,-.55,vP.y)*step(abs(vP.x),3.5), par=vn*smoothstep(-.2,-.5,vP.x), pre=vn*smoothstep(-.5,-.2,vP.x), dv=1.-vn;
  vec3 l=uLNebo*(.55+.35*n.z)*(dv+.42*vn);
  l+=uLLampa*pre*(.22+.62*max(0.,dot(n,normalize(vec3(2.02,.5,2.3)-vP)))+.12*max(0.,-n.y));
  l+=uLLampa*dv*.55*max(0.,.25+.75*dot(n,normalize(vec3(-.02,-2.02,1.5)-vP)))/(.5+dot(vP-vec3(-.02,-2.02,1.5),vP-vec3(-.02,-2.02,1.5))*.55);
  l+=uLLampa*dv*.10*max(0.,n.y+.3);
  l+=uLPech*uMerc*par*(.20+.45*max(0.,dot(n,normalize(vec3(-1.2,.2,2.0)-vP)))+.22*max(0.,-n.y));
  l+=uLSolnce*max(0.,dot(n,normalize(vec3(-.62,-.68,.42))))*(dv*.8+vn*.30);
  float rim=pow(1.-abs(n.y),3.)*.06; l+=rim*(uLNebo+uLLampa*.4);
  vec3 c=parnaya(al*l,vP); o=vec4(ton(c),1.); }`;
/* мягкие пятна: пар, дым, ореолы, тени, снег */
const V_PYAT = OBSH + `
layout(location=0) in vec2 aQ; layout(location=1) in vec4 aI; layout(location=2) in vec4 aJ; layout(location=3) in vec4 aR;
uniform mat4 uVP; uniform vec3 uPr,uVv; out vec2 q; out vec4 c; out vec2 vr;
void main(){ float s=sin(aR.x),k=cos(aR.x); vec2 r=vec2(aQ.x*k-aQ.y*s,aQ.x*s+aQ.y*k)*aI.w; q=aQ; c=aJ; vr=aR.yz;
  vec3 p=(aR.y>1.5&&aR.y<2.5)?aI.xyz+vec3(r.x,r.y*.75,0.):aI.xyz+uPr*r.x+uVv*r.y; gl_Position=uVP*vec4(p,1.); }`;
const F_PYAT = OBSH + `
in vec2 q; in vec4 c; in vec2 vr; out vec4 o; uniform sampler2D tDym;
void main(){ float d=dot(q,q); if(d>1.) discard; float a;
  if(vr.x<.5){ a=texture(tDym,q*.5+.5).r*(1.-d); } else if(vr.x<1.5) { a=(1.-d); a*=a*a; } else if(vr.x<2.5) { a=1.-d; a=a*a*(3.-2.*a);} else a=smoothstep(1.,.35,d);
  a*=c.a; o=vec4(c.rgb*a,vr.x>.5&&vr.x<1.5?0.:a); }`;
/* вода купели */
const V_VODA = OBSH + `layout(location=0) in vec2 aQ; uniform mat4 uVP; uniform vec4 uK; out vec2 q; out vec3 vP; void main(){ q=aQ; vP=vec3(uK.xy+aQ*uK.w,uK.z); gl_Position=uVP*vec4(vP,1.); }`;
const F_VODA = OBSH + '#define FIG 1.\n' + `
in vec2 q; in vec3 vP; out vec4 o; uniform vec3 uLNebo,uLLampa,uLPech,uLSolnce,uOkno,uGl; uniform float uYark,uPar,uT,uVspl;
` + TON + `
void main(){ float d=length(q); if(d>1.) discard;
  vec2 w1=q*5.+vec2(uT*.35,uT*.22), w2=q*11.-vec2(uT*.5,-uT*.4); vec2 g=(vec2(nz(w1+vec2(.1,0.))-nz(w1),nz(w1+vec2(0.,.1))-nz(w1))*.32+vec2(nz(w2+vec2(.1,0.))-nz(w2),nz(w2+vec2(0.,.1))-nz(w2))*.16);
  g+=normalize(q+1e-4)*cos(d*26.-uT*9.)*uVspl*.22*(1.-d*.5);
  vec3 n=normalize(vec3(-g,1.)), e=normalize(uGl-vP), r=reflect(-e,n);
  float f=.04+.96*pow(1.-max(0.,dot(n,e)),4.);
  vec3 c=vec3(.010,.035,.042)*(uLNebo*2.+uLLampa*.4+uLSolnce);
  c+=f*mix(uOkno*.8,uOkno*1.3,clamp(r.z,0.,1.)); c+=uLLampa*vec3(1.,.8,.5)*pow(max(0.,dot(r,normalize(vec3(-.02,-2.02,1.5)-vP))),90.)*3.5;
  c+=(uLLampa*.05+uLPech*.07)*smoothstep(.60,.98,r.y)*(.3+f*2.); c*=smoothstep(1.02,.86,d)*.6+.4; o=vec4(ton(c),1.); }`;

/* ---------- матрицы ---------- */
const umn = (a, b) => { const r = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; r[i * 4 + j] = s; } return r; };
const norm = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); };
const krest = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/* ---------- фигурки ---------- */
const P0 = .42;                                      // уровень пола
const BFART = hex('#1F4A57'), BSHAP = hex('#2A2522');
const CVET = ['#C2301A', '#A9A59C', '#8E8A82', '#B7B3AA', '#9C978D', '#A9A59C', '#8E8A82', '#B7B3AA'].map(hex);
const KURTKI = ['#C2301A', '#24424F', '#6A6F72', '#8A6B3E', '#3E5A47', '#54402F', '#2F3E57', '#7B7F80'].map(hex);
// порядок мест: вы (0) всегда в середине и впереди
const ryad = (n, sh) => { const r = []; for (let i = 0; i < n; i++) r.push((i % 2 ? 1 : -1) * Math.ceil(i / 2) * sh); const c = (Math.min(...r) + Math.max(...r)) / 2; return r.map(x => x - c * (n % 2 ? 0 : 1)); };
function mesta(n) {
  const v = Math.min(n, 4), z = n - v, a = ryad(v, .42), b = ryad(z, .42);
  const polka = (y, h, y2, h2) => i => i < v ? [-2.31 + a[i], y, P0 + h] : [-2.31 + b[i - v], y2, P0 + h2];
  const stol = i => i < v ? [2.02 + a[i], 1.30, P0 + .46] : [2.02 + b[i - v], .02, P0 + .46];
  return {
    dvor: i => [.62 + (i % 2 ? .24 : -.10) + .05 * i, -1.95 - i * .34, -.03],
    kryuk: i => i < v ? [.62 + a[i] * .82, .95, P0] : [.62 + b[i - v] * .82, .45, P0],
    p1: polka(.60, .42, .02, 0), p2: polka(1.10, .84, .60, .42), p3: polka(1.72, 1.26, 1.10, .84),
    stol, kupel: i => { if (n === 1) return [-1.95, -2.45, .34]; const k = i * 2 * Math.PI / n - Math.PI / 2; return [-1.95 + Math.cos(k) * .40, -2.45 + Math.sin(k) * .38, .34]; }
  };
}
/* пути между этапами: точки прыжков; число после точки: высота дуги */
function put(M, iz, k, i) {
  const s = (i % 2 ? .12 : -.12) + (i > 3 ? .1 : 0), a = M[iz](i), b = M[k](i), dv = [-.30 + s * .6, -.52 + s * .5, P0], par = [-1.30 + s, -.42 + s * .4, P0], pr = [.75 + s, -.50, P0];
  const vverh = { p1: [], p2: [[b[0], .60, P0 + .42]], p3: [[b[0], .60, P0 + .42], [b[0], 1.10, P0 + .84]] };
  const vniz = { p1: [], p2: [[a[0], .60, P0 + .42]], p3: [[a[0], 1.10, P0 + .84], [a[0], .60, P0 + .42]] };
  const zaStol = [[1.02 + s, .95 + s * .3, P0]], izStola = [[1.02 + s, .95 + s * .3, P0]];
  let t;
  if (iz === 'dvor') t = [a, [.75 + s, -1.42, .14], pr, b];
  else if (iz === 'kryuk') t = [a, [.35 + s, -.30, P0], dv, par, ...vverh[k], b];
  else if (iz === 'stol' && k === 'dvor') t = [a, ...izStola, pr, [.75 + s, -1.42, .14], b];
  else if (iz === 'stol') t = [a, ...izStola, dv, par, ...vverh[k], b];
  else if (k === 'stol' && iz === 'kupel') t = [a, [-1.02, -2.45 + s, .54], [-.35 + s, -1.75, 0], pr, ...zaStol, b];
  else if (k === 'stol') t = [a, ...vniz[iz], par, dv, ...zaStol, b];
  else t = [a, ...vniz[iz], [b[0] * .5 - .95, -.62 + s * .3, P0], b];   // третий пар → купель: бомбочкой
  return t;
}
const BAN = [[ETAPY[4].u1 - .10, [[3.42, -1.72, .02], [2.1, -1.75, 0], [1.0, -1.42, .14], [.95, -.50, P0], [-.2, -.55, P0], [-1.35, -.40, P0], [-1.62, .58, P0 + .42], [-1.66, 1.10, P0 + .84]], .62], [ETAPY[5].u1 - .16, null, .62]]; BAN[1][1] = BAN[0][1].slice().reverse();
const PEREHODY = [ // граница в u, откуда, куда, длина в u
  [.10, 'dvor', 'kryuk', .42], [ETAPY[0].u1 - .12, 'kryuk', 'p1', .36], [ETAPY[1].u1 - .06, 'p1', 'stol', .36], [ETAPY[2].u1 - .12, 'stol', 'p2', .36],
  [ETAPY[3].u1 - .06, 'p2', 'stol', .36], [ETAPY[4].u1 - .14, 'stol', 'p3', .40], [ETAPY[5].u1 - .10, 'p3', 'kupel', .34], [ETAPY[6].u1 - .10, 'kupel', 'stol', .38], [U - .20, 'stol', 'dvor', .30]
];

/* ---------- камера по этапам: точка, поворот, наклон, ширина кадра в метрах ---------- */
const KAM = [
  { u: 0,    c: [0, -.2, 1.75],   az: 13,  el: 23, w: 9.3 },
  { u: .62,  c: [.7, .4, 1.55],   az: 8,   el: 21, w: 7.6 },
  { u: 1.0,  c: [.6, .5, 1.5],    az: 6,   el: 20, w: 6.9 },
  { u: 1.45, c: [-1.75, .6, 1.55], az: 11, el: 20, w: 4.5 },
  { u: 2.05, c: [-1.75, .6, 1.55], az: 13, el: 20, w: 4.5 },
  { u: 2.55, c: [1.5, .6, 1.5],   az: -9,  el: 19, w: 4.7 },
  { u: 3.0,  c: [1.5, .6, 1.5],   az: -12, el: 19, w: 4.6 },
  { u: 3.5,  c: [-1.8, .8, 1.7],  az: 12,  el: 19, w: 4.2 },
  { u: 4.05, c: [-1.8, .8, 1.7],  az: 14,  el: 19, w: 4.2 },
  { u: 4.55, c: [1.55, .6, 1.5],  az: -8,  el: 18, w: 4.6 },
  { u: 5.0,  c: [1.55, .6, 1.5],  az: -12, el: 18, w: 4.6 },
  { u: 5.55, c: [-1.9, 1.0, 1.95], az: 9,  el: 17, w: 3.9 },
  { u: 6.25, c: [-1.9, 1.0, 2.0], az: 14,  el: 16, w: 3.6 },
  { u: 6.60, c: [-1.75, -1.6, 1.0], az: 16, el: 24, w: 4.3 },
  { u: 7.15, c: [-1.75, -1.7, .95], az: 20, el: 25, w: 4.2 },
  { u: 7.75, c: [1.6, .5, 1.45],  az: -8,  el: 18, w: 4.8 },
  { u: 8.25, c: [1.6, .5, 1.45],  az: -14, el: 18, w: 4.5 },
  { u: U,    c: [0, -.2, 1.7],    az: 4,   el: 22, w: 8.8 }
];
function kamera(u) {
  let i = 0; while (i < KAM.length - 2 && u > KAM[i + 1].u) i++;
  const a = KAM[i], b = KAM[i + 1], t = gl_(a.u, b.u, u);
  return [...m3(a.c, b.c, t), mix(a.az, b.az, t), mix(a.el, b.el, t), Math.log(mix(a.w, b.w, t))];
}

/* ---------- сцена ---------- */
// модель лежит столбцами, в каждом разница с соседним числом: так архив втрое легче. Собираем обратно по 20 байт на вершину
const razobrat = ab => {
  const v = new DataView(ab), hl = v.getUint32(0, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(ab, 4, hl))), n = H.n, ni = H.i, s = new Uint8Array(ab, 4 + hl);
  const out = new ArrayBuffer(4 + hl + n * 20 + ni * 2), o8 = new Uint8Array(out); o8.set(new Uint8Array(ab, 0, 4 + hl)); const d = o8.subarray(4 + hl); let p = 0;
  const slovo = (kol, nach, shag) => { let x = 0; for (let k = 0; k < kol; k++) { const z = s[p + k] | s[p + kol + k] << 8; x = x + ((z >>> 1) ^ -(z & 1)) & 65535; const a = nach + k * shag; d[a] = x & 255; d[a + 1] = x >> 8; } p += kol * 2; };
  for (const o of [0, 2, 4, 8, 10, 12, 14]) slovo(n, o, 20);
  for (const o of [6, 7, 16, 17, 18, 19]) { let x = 0; for (let k = 0; k < n; k++) d[o + k * 20] = x = x + s[p + k] & 255; p += n; }
  slovo(ni, n * 20, 2); return out;
};
class Scena {
  constructor(canvas, gl) { this.cv = canvas; this.gl = gl; this.u = 0; this.gosti = 4; this.nach = 17; this.kam = null; this.sdvig = [0, 0]; this.vspl = 0; this.pr = 0; this.dpr = 0; }
  static async sozdat(canvas, papka, hod) {
    const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'default', failIfMajorPerformanceCaveat: false });
    if (!gl) throw new Error('нет webgl2');
    const s = new Scena(canvas, gl); await s.zagruzit(papka, hod || (() => {})); return s;
  }
  prog(v, f) {
    const gl = this.gl, p = gl.createProgram();
    for (const [t, x] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const s = gl.createShader(t); gl.shaderSource(s, x); gl.compileShader(s); gl.attachShader(p, s); p.s = (p.s || []).concat(s); }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('шейдер: ' + p.s.map(s => gl.getShaderInfoLog(s)).join(' ') + gl.getProgramInfoLog(p));
    const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); }
    return { p, u };
  }
  async zagruzit(papka, hod) {
    const gl = this.gl;
    // качаем с подсчётом байтов: полоса загрузки показывает правду. Телефону хватает карт света поменьше
    const mal = Math.min(innerWidth, 2000) <= 900 ? '-m' : '', bylo = {}, vsego = mal ? 343e3 : 650e3;
    const bajty = async (imya, tip) => {
      const r = await fetch(papka + imya, { priority: 'high' }); if (!r.ok) throw new Error('не скачалось: ' + imya);
      if (!r.body?.getReader) return new Blob([await r.arrayBuffer()], { type: tip });
      const ch = r.body.getReader(), kuski = []; let k = 0;
      for (;;) { const { done, value } = await ch.read(); if (done) break; kuski.push(value); bylo[imya] = k += value.length; hod(Math.min(.98, Object.values(bylo).reduce((a, b) => a + b, 0) / vsego)); }
      return new Blob(kuski, { type: tip });
    };
    const model = async () => {
      const szhat = 'DecompressionStream' in window, blob = await bajty(szhat ? 'model.gz' : 'model.bin', 'application/octet-stream');
      return razobrat(szhat ? await new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : await blob.arrayBuffer());
    };
    const kartinka = async n => { const u = URL.createObjectURL(await bajty(n + mal + '.webp', 'image/webp')), i = new Image(); i.src = u; await i.decode(); setTimeout(() => URL.revokeObjectURL(u), 5000); return i; };
    const [buf, nebo, lampa, pech, detal] = await Promise.all([model(), ...['nebo', 'lampa', 'pech', 'detal'].map(kartinka)]);
    const hl = new Uint32Array(buf, 0, 1)[0], H = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, hl))); this.H = H; this.P = H.P;
    this.pStat = this.prog(V_STAT, F_STAT); this.pDin = this.prog(V_DIN, F_DIN); this.pPyat = this.prog(V_PYAT, F_PYAT); this.pVoda = this.prog(V_VODA, F_VODA);
    // неподвижная модель
    this.va = gl.createVertexArray(); gl.bindVertexArray(this.va);
    const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(buf, 4 + hl, H.n * 20), gl.STATIC_DRAW);
    const at = (l, n, t, nm, o) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, t, nm, 20, o); };
    at(0, 3, gl.SHORT, true, 0); gl.enableVertexAttribArray(1); gl.vertexAttribIPointer(1, 2, gl.UNSIGNED_BYTE, 20, 6); at(2, 2, gl.UNSIGNED_SHORT, true, 8); at(3, 2, gl.SHORT, true, 12); at(4, 4, gl.UNSIGNED_BYTE, true, 16);
    const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint8Array(buf, 4 + hl + H.n * 20, H.i * 2), gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    // свет: по одному каналу на слой
    const svet = im => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, im); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; };
    const pusto = document.createElement('canvas'); pusto.width = pusto.height = 1; pusto.getContext('2d').fillRect(0, 0, 1, 1);
    this.tex = [svet(nebo), svet(lampa), svet(pech), svet(pusto)]; this.sol = 0;
    // солнце нужно только дневным сеансам: качаем, когда оно впервые взошло
    this.nuzhnoSolnce = () => { this.nuzhnoSolnce = null; kartinka('solnce').then(im => { const t = svet(im); gl.deleteTexture(this.tex[3]); this.tex[3] = t; this.sol = .001; this.budi?.(); }).catch(() => {}); };
    // дерево, торец, кирпич, снег: слои одной текстуры
    const td = this.tDet = gl.createTexture(), c = document.createElement('canvas'); c.width = c.height = 512; const cx = c.getContext('2d', { willReadFrequently: false });
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, td); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 10, gl.R8, 512, 512, 4);
    for (let i = 0; i < 4; i++) { cx.drawImage(detal, 0, i * detal.width, detal.width, detal.width, 0, 0, 512, 512); gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, 512, 512, 1, gl.RED, gl.UNSIGNED_BYTE, c); }
    gl.generateMipmap(gl.TEXTURE_2D_ARRAY); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D_ARRAY, an.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    this.tDym = this.dym(); this.dinamika(); this.pyatna(); this.voda();
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.disable(gl.CULL_FACE);
  }
  dym() { // клуб пара: шум, растворённый к краю
    const gl = this.gl, N = 128, d = new Uint8Array(N * N), r = []; for (let i = 0; i < 4096; i++) r.push(Math.random());
    const n2 = (x, y) => { const X = Math.floor(x), Y = Math.floor(y), a = x - X, b = y - Y, f = a * a * (3 - 2 * a), g = b * b * (3 - 2 * b), q = (i, j) => r[((i & 63) + (j & 63) * 64)]; return mix(mix(q(X, Y), q(X + 1, Y), f), mix(q(X, Y + 1), q(X + 1, Y + 1), f), g); };
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x / N * 2 - 1, v = y / N * 2 - 1, k = Math.max(0, 1 - Math.hypot(u, v)); let s = 0, a = .5; for (let o = 0; o < 4; o++) { s += a * n2(x / N * 4 * 2 ** o + o * 9, y / N * 4 * 2 ** o + o * 5); a /= 2; } d[y * N + x] = 255 * kl((s * 1.5 - .28) * Math.pow(k, .8) * 1.6); }
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, N, N, 0, gl.RED, gl.UNSIGNED_BYTE, d); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); return t;
  }
  /* точёные детали: тело, шапка, куртка, веник, стрелка */
  setka(kuski) {
    const gl = this.gl, V = [], I = [];
    for (const k of kuski) {
      const n = k.n || 20, b = V.length / 10, pr = k.pr;
      if (k.box) { const [x, y, z, X, Y, Z] = k.box; for (const [nx, ny, nz, q] of [[0, -1, 0, [[x, y, z], [X, y, z], [X, y, Z], [x, y, Z]]], [1, 0, 0, [[X, y, z], [X, Y, z], [X, Y, Z], [X, y, Z]]], [-1, 0, 0, [[x, Y, z], [x, y, z], [x, y, Z], [x, Y, Z]]], [0, 0, 1, [[x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z]]]]) { const s = V.length / 10; for (const p of q) V.push(...p, nx, ny, nz, ...k.c, k.a); I.push(s, s + 1, s + 2, s, s + 2, s + 3); } continue; }
      for (let j = 0; j < pr.length; j++) {
        const A = pr[Math.max(0, j - 1)], B = pr[Math.min(pr.length - 1, j + 1)], dr = B[0] - A[0], dz = B[1] - A[1], l = Math.hypot(dr, dz) || 1, c = pr[j][2] || k.c, a = pr[j][3] ?? k.a;
        for (let i = 0; i <= n; i++) { const t = i / n * 2 * Math.PI, C = Math.cos(t), S = Math.sin(t), nn = norm([C * dz / l / (k.sx || 1), S * dz / l / (k.sy || 1), -dr / l]), zub = k.zub && j % 2 ? 1 + k.zub * Math.sin(t * 7 + j * 2) : 1; V.push((k.x || 0) + C * pr[j][0] * (k.sx || 1) * zub, (k.y || 0) + S * pr[j][0] * (k.sy || 1) * zub, (k.z || 0) + pr[j][1], ...nn, ...c, a); }
      }
      for (let j = 0; j < pr.length - 1; j++) for (let i = 0; i < n; i++) { const p = b + j * (n + 1) + i; I.push(p, p + 1, p + n + 2, p, p + n + 2, p + n + 1); }
    }
    const va = gl.createVertexArray(); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW);
    for (const [l, s, o] of [[0, 3, 0], [1, 3, 12], [2, 4, 24]]) { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, s, gl.FLOAT, false, 40, o); }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(I), gl.STATIC_DRAW); gl.bindVertexArray(null);
    return { va, n: I.length };
  }
  dinamika() {
    // альфа вершины: 1 свой цвет, .5 смешать с цветом куртки, .2 целиком цвет uB
    const L = hex('#F1EBDD'), K = hex('#DCAA78'), sh = []; for (let i = 0; i <= 12; i++) { const a = -Math.PI / 2 + i / 12 * Math.PI; sh.push([Math.cos(a) * .118, .68 + Math.sin(a) * .122]); }
    this.g = {
      telo: this.setka([{ a: .5, c: L, n: 22, pr: [[.02, 0], [.158, .002], [.172, .022], [.170, .06], [.158, .20], [.146, .33], [.150, .345], [.146, .362], [.132, .366]] }, { a: .5, c: K, n: 22, pr: [[.134, .36], [.122, .45], [.098, .53], [.062, .575], [.05, .60]] }, { a: 1, c: K, n: 20, pr: sh }]),
      shapka: this.setka([{ a: .2, c: L, n: 22, pr: [[.128, .705], [.158, .690], [.168, .702], [.160, .722], [.136, .738], [.126, .78], [.108, .845], [.075, .905], [.035, .938], [0, .945]] }]),
      kurtka: this.setka([{ a: .2, c: L, n: 14, sy: .42, pr: [[.12, -.60], [.150, -.59], [.150, -.40], [.138, -.20], [.120, -.08], [.05, -.02], [.03, .02], [0, .03]] }, { a: .2, c: L, n: 8, sy: .6, x: .15, pr: [[.03, -.50], [.042, -.48], [.045, -.2], [.03, -.09], [0, -.07]] }, { a: .2, c: L, n: 8, sy: .6, x: -.15, pr: [[.03, -.50], [.042, -.48], [.045, -.2], [.03, -.09], [0, -.07]] }]),
      venik: this.setka([{ a: 1, c: hex('#7A5633'), n: 8, pr: [[.018, -.10], [.022, .12], [.02, .16]] }, { a: 1, c: hex('#5F8436'), n: 14, sy: .5, zub: .22, pr: [[.02, .13], [.08, .22], [.13, .32], [.15, .42], [.12, .50], [.05, .55], [0, .56]] }, { a: 1, c: hex('#48702B'), n: 11, sy: .75, zub: .3, pr: [[.02, .16], [.05, .24], [.09, .33], [.10, .43], [.05, .52], [0, .54]] }]),
      sushka: this.setka([{ a: 1, c: hex('#D9A55A'), n: 14, pr: [[.030, 0], [.052, .002], [.060, .012], [.054, .024], [.043, .028], [.031, .023], [.026, .012], [.030, .001]] }]),
      strelka: this.setka([{ a: 1, c: hex('#241D1A'), box: [-.5, 0, -.14, .5, .004, 1] }])
    };
  }
  pyatna() {
    const gl = this.gl; this.MAX = 420; this.pb = new Float32Array(this.MAX * 12); this.vp = gl.createVertexArray(); gl.bindVertexArray(this.vp);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    this.pBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.pBuf); gl.bufferData(gl.ARRAY_BUFFER, this.pb.byteLength, gl.DYNAMIC_DRAW);
    for (let i = 0; i < 3; i++) { gl.enableVertexAttribArray(i + 1); gl.vertexAttribPointer(i + 1, 4, gl.FLOAT, false, 48, i * 16); gl.vertexAttribDivisor(i + 1, 1); } gl.bindVertexArray(null);
    const R = Math.random; this.par = Array.from({ length: 64 }, (_, i) => ({ f: i / 64, a: R() * 6.28, r: R(), s: R(), k: R() - .5 })); this.sneg = Array.from({ length: 150 }, () => [R() * 13 - 6.5, R() * 9 - 6, R(), R()]);
  }
  voda() {
    const gl = this.gl, V = [0, 0]; for (let i = 0; i <= 32; i++) V.push(Math.cos(i / 32 * 2 * Math.PI), Math.sin(i / 32 * 2 * Math.PI)); this.vv = gl.createVertexArray(); gl.bindVertexArray(this.vv); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);
  }
  pyatno(x, y, z, r, cr, cg, cb, a, pov, vid) { if (this.np >= this.MAX || a < .004) return; const o = this.np++ * 12, b = this.pb; b[o] = x; b[o + 1] = y; b[o + 2] = z; b[o + 3] = r; b[o + 4] = cr; b[o + 5] = cg; b[o + 6] = cb; b[o + 7] = a; b[o + 8] = pov; b[o + 9] = vid; b[o + 10] = 0; }
  sbros(smesh) { const gl = this.gl; if (!this.np) return; gl.bindBuffer(gl.ARRAY_BUFFER, this.pBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.pb, 0, this.np * 12); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.np); this.np = 0; }

  razmer(max) {
    const d = Math.min(window.devicePixelRatio || 1, max), w = Math.round(this.cv.clientWidth * d), h = Math.round(this.cv.clientHeight * d);
    if (this.cv.width !== w || this.cv.height !== h) { this.cv.width = w; this.cv.height = h; } this.dpr = d;
  }
  /* где фигурка i при данном u */
  gde(i, u) {
    const M = this.M; let m = 'dvor', p = null;
    for (const [t, iz, k, d] of PEREHODY) {
      const zad = Math.min(i, 5) * .035, a = kl((u - t - zad) / (d - .035 * Math.min(this.gosti - 1, 5) * .6));
      if (a >= 1) { m = k; continue; } if (a <= 0) break;
      const T = put(M, iz, k, i), n = T.length - 1, s = a * n, j = Math.min(n - 1, Math.floor(s)), f = s - j, A = T[j], B = T[j + 1], dl = Math.hypot(A[0] - B[0], A[1] - B[1]), bomba = k === 'kupel' && j === n - 1, H = bomba ? 1.15 : .16 + .16 * Math.min(1.6, dl);
      const g = f * (.35 + .65 * f) + f * (1 - f) * .35, q = kl(f + (g - f) * .25); p = [mix(A[0], B[0], q), mix(A[1], B[1], q), mix(A[2], B[2], q) + H * 4 * f * (1 - f)];
      p.szh = 1 + .14 * Math.sin(f * Math.PI) - .16 * Math.max(0, 1 - f * 7) - .12 * Math.max(0, (f - .88) * 8); p.nakl = (B[0] - A[0]) * .10 * Math.sin(f * Math.PI); p.zem = mix(A[2], B[2], q); p.k = k; p.f = f; p.posl = j === n - 1; return p;
    }
    p = M[m](i); p.szh = 1; p.nakl = 0; p.zem = p[2]; p.stoit = m; return p;
  }
  prygok(T, a) { const n = T.length - 1, s = a * n, j = Math.min(n - 1, Math.floor(s)), f = s - j, A = T[j], B = T[j + 1], p = [mix(A[0], B[0], f), mix(A[1], B[1], f), mix(A[2], B[2], f) + 4 * f * (1 - f) * (.14 + .12 * Math.min(1.6, Math.hypot(A[0] - B[0], A[1] - B[1])))]; p.szh = 1 + .12 * Math.sin(f * Math.PI) - .12 * Math.max(0, 1 - f * 7); p.zem = mix(A[2], B[2], f); return p; }
  gdeBan(u) { const [[t1, T1, d1], [t2, T2, d2]] = BAN, a = kl((u - t1) / d1), b = kl((u - t2) / d2), q = b > 0 ? this.prygok(T2, b) : this.prygok(T1, a); q.rab = a >= 1 && b <= 0; return q; }
  telo(g, M, A, B, mx) { const gl = this.gl, u = this.pDin.u; gl.uniformMatrix4fv(u.uM, false, M); if (A) gl.uniform3fv(u.uA, A); if (B) gl.uniform3fv(u.uB, B); gl.uniform1f(u.uMix, mx || 0); gl.bindVertexArray(g.va); gl.drawElements(gl.TRIANGLES, g.n, gl.UNSIGNED_SHORT, 0); }

  /* один кадр. t: секунды, dt: шаг */
  kadr(t, dt, pokoj) {
    const gl = this.gl, W = this.cv.width, HH = this.cv.height, u = this.u; if (!W || !HH) return;
    const min = minuta(u), chas = this.nach + min / 60, S = sutki(chas), e = etapU(u), P = this.P; this.M = this.mn === this.gosti ? this.M : (this.mn = this.gosti, mesta(this.gosti));
    // пар: по заходам, с поддачей в начале
    const v = i => gl_(ETAPY[i].u0 - .02, ETAPY[i].u0 + .22, u) * (1 - gl_(ETAPY[i].u1 - .05, ETAPY[i].u1 + .35, u));
    const par = .10 + .42 * v(1) + .62 * v(3) + 1.0 * v(5), podd = i => { const q = (u - ETAPY[i].u0 - .10) / .5; return q > 0 && q < 1 ? Math.sin(q * Math.PI) : 0; }, plesk = podd(1) * .6 + podd(3) * .8 + podd(5);
    // камера догоняет плавно
    const c = kamera(u); if (!this.kam || pokoj) this.kam = c.slice(); else { const k = 1 - Math.exp(-dt * 4.2); for (let i = 0; i < 6; i++) this.kam[i] += (c[i] - this.kam[i]) * k; }
    const K = this.kam, asp = W / HH, svob = this.svob || [0, 1], doly = Math.max(.35, svob[1] - svob[0]), fov = 25 * Math.PI / 180, shir = Math.exp(K[5]);
    // кадр вписываем в свободное место между подписями сверху и снизу
    const R = Math.max(shir / (2 * Math.tan(fov / 2) * Math.min(asp, 1.35)), shir * (this.vbok ? .84 : .72) / (2 * Math.tan(fov / 2) * doly)), az = (K[3] + this.sdvig[0] + (pokoj ? 0 : Math.sin(t * .23) * 1.1)) * Math.PI / 180, el = (K[4] + this.sdvig[1]) * Math.PI / 180;
    const d = [Math.sin(az) * Math.cos(el), -Math.cos(az) * Math.cos(el), Math.sin(el)], glaz = [K[0] + d[0] * R, K[1] + d[1] * R, K[2] + d[2] * R], X = norm(krest([0, 0, 1], d)), Y = krest(d, X);
    const V = new Float32Array([X[0], Y[0], d[0], 0, X[1], Y[1], d[1], 0, X[2], Y[2], d[2], 0, -(X[0] * glaz[0] + X[1] * glaz[1] + X[2] * glaz[2]), -(Y[0] * glaz[0] + Y[1] * glaz[1] + Y[2] * glaz[2]), -(d[0] * glaz[0] + d[1] * glaz[1] + d[2] * glaz[2]), 1]);
    const f = 1 / Math.tan(fov / 2), nr = 2, fr = 80, sy = 1 - (svob[0] + svob[1]), Pm = new Float32Array([f / asp, 0, 0, 0, 0, f, 0, 0, (this.vbok || 0), -sy, (fr + nr) / (nr - fr), -1, 0, 0, 2 * fr * nr / (nr - fr), 0]), VP = this.VP = umn(Pm, V);
    // свет
    const merc = 1 + .07 * Math.sin(t * 9.1) * Math.sin(t * 5.3) + .05 * Math.sin(t * 17.7), zhar = .75 + .55 * v(5) + .2 * v(3);
    if (S.solnce[0] + S.solnce[1] + S.solnce[2] > .004) this.nuzhnoSolnce?.(); if (this.sol) this.sol = Math.min(1, this.sol + dt * 1.6);
    const LN = S.nebo, LL = [1.0 * S.lampy, .62 * S.lampy, .30 * S.lampy], LP = [1.05 * zhar, .52 * zhar, .20 * zhar], LS = S.solnce.map(x => x * this.sol), ok = lin(S.verh).map(x => x * (1.5 / S.yark) * 1.15 + .02), M4 = this.H.max;
    const obsch = q => { gl.useProgram(q.p); const a = q.u; gl.uniformMatrix4fv(a.uVP, false, VP); a.uLNebo && gl.uniform3fv(a.uLNebo, LN); a.uLLampa && gl.uniform3fv(a.uLLampa, LL); a.uLPech && gl.uniform3fv(a.uLPech, LP); a.uLSolnce && gl.uniform3fv(a.uLSolnce, LS); a.uOkno && gl.uniform3fv(a.uOkno, ok); a.uYark && gl.uniform1f(a.uYark, S.yark); a.uPar && gl.uniform1f(a.uPar, par); a.uT && gl.uniform1f(a.uT, t % 1000); a.uMerc && gl.uniform1f(a.uMerc, merc); return a; };
    gl.viewport(0, 0, W, HH); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.depthMask(true);
    // 1. земля и дом
    let a = obsch(this.pStat); gl.uniform4f(a.uMx, M4.nebo, M4.lampa, M4.pech, M4.solnce);
    this.tex.forEach((x, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x); }); gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.tDet);
    ['tNebo', 'tLampa', 'tPech', 'tSolnce', 'tDet'].forEach((n, i) => gl.uniform1i(a[n], i));
    gl.bindVertexArray(this.va); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.drawElements(gl.TRIANGLES, this.H.z, gl.UNSIGNED_SHORT, 0);
    gl.disable(gl.BLEND); gl.drawElements(gl.TRIANGLES, this.H.i - this.H.z - (this.pirog ? 0 : this.H.p), gl.UNSIGNED_SHORT, this.H.z * 2);
    // 2. тени под фигурками, потом фигурки
    this.np = 0; const F = []; for (let i = 0; i < this.gosti; i++) { const p = this.gde(i, u); F.push(p); if (p.stoit !== 'kupel' && !(p.k === 'kupel' && p.posl)) { const vys = Math.max(0, p[2] - p.zem); this.pyatno(p[0] + .03, p[1] + .01, p.zem + .014 + (p[1] < -1.0 ? .06 : 0), .25 + vys * .12, 0, 0, 0, .55 * (1 - Math.min(.75, vys * 1.2)), 0, 2); } }
    if (this.banshchik) { const p = this.gdeBan(u); this.pyatno(p[0] + .03, p[1], p.zem + .014 + (p[1] < -1 ? .06 : 0), .26, 0, 0, 0, .5, 0, 2); }
    const pp = obsch(this.pPyat); gl.uniform3fv(pp.uPr, X); gl.uniform3fv(pp.uVv, Y); gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, this.tDym); gl.uniform1i(pp.tDym, 5); gl.bindVertexArray(this.vp); gl.enable(gl.BLEND); gl.depthMask(false); this.sbros(); gl.disable(gl.BLEND); gl.depthMask(true);
    a = obsch(this.pDin); const ku = P.kupel; let vsp = 0;
    let ban = null; if (this.banshchik) { ban = this.gdeBan(u); const S0 = ban.szh + (pokoj ? 0 : Math.sin(t * 1.9) * .008), r = 1.06 / Math.sqrt(S0), k = ban.rab && !pokoj ? Math.sin(t * 7) * .05 : 0, R0 = [r, 0, -k, 0, 0, r, 0, 0, k, 0, S0 * 1.06, 0, ban[0], ban[1], ban[2], 1]; this.telo(this.g.telo, R0, BFART, null, .92); this.telo(this.g.shapka, R0, null, BSHAP); }
    const naKr = gl_(.52, .72, u) * (1 - gl_(U - .34, U - .20, u));   // куртки на крючках
    F.forEach((p, i) => {
      const dysh = pokoj ? 0 : Math.sin(t * 1.7 + i * 1.9) * .008, szh = p.szh + dysh, sr = 1 / Math.sqrt(szh); let z = p[2], n = p.nakl + (p.stoit === 'p3' ? Math.sin(t * 2.2 + i) * .02 : 0);
      if (p.stoit === 'kupel') { z += Math.sin(t * 2.1 + i * 1.3) * .018; vsp = Math.max(vsp, .30); }
      if (p.k === 'kupel' && p.posl && p.f > .8) vsp = 1;
      const R0 = [sr, 0, n * -1, 0, 0, sr, 0, 0, n, 0, szh, 0, p[0], p[1], z, 1], kurt = 1 - gl_(.52 + i * .02, .62 + i * .02, u) + gl_(U - .30, U - .22, u);
      this.telo(this.g.telo, R0, KURTKI[i], null, kl(kurt)); const h = R0.slice(); if (!p.stoit) h[14] += .02 * Math.sin(p.f * Math.PI); this.telo(this.g.shapka, h, null, CVET[i]);
    });
    if (naKr > .01) for (let i = 0; i < this.gosti; i++) { const q = kl(naKr * (1 + .5) - i * .06), s = q * (1 + .25 * Math.sin(q * Math.PI)), kr = P.kryuchki[i % 4]; this.telo(this.g.kurtka, [s, 0, 0, 0, 0, s, 0, 0, 0, 0, s, 0, kr[0] + (i > 3 ? .13 : 0), kr[1] - .06 - (i > 3 ? .05 : 0), kr[2] + .02, 1], null, KURTKI[i]); }
    // веники: в третьем паре двое машут, в остальное время мокнут в ведре
    const mah = gl_(ETAPY[5].u0 + .14, ETAPY[5].u0 + .26, u) * (1 - gl_(ETAPY[5].u1 - .16, ETAPY[5].u1 - .08, u));
    const venik = (x, y, z, ug, k) => { const C = Math.cos(ug) * k, Sn = Math.sin(ug) * k; this.telo(this.g.venik, [C, 0, -Sn, 0, 0, k, 0, 0, Sn, 0, C, 0, x, y, z, 1]); };
    if (ban) { if (ban.rab || ban[1] > -.9) for (let i = 0; i < 2; i++) { const q = !ban.rab || pokoj ? .2 : Math.sin(t * 7 + i * 2.6); venik(ban[0] + (i ? .20 : -.20), ban[1] + .02, ban[2] + .40 + .10 * q, (i ? .5 : -.75) - .55 * q, .95); } }
    else if (mah > .01) for (let i = 0; i < 2; i++) { const b = F[Math.min(i + 1, F.length - 1)], y = F[0], st = b[0] < y[0] ? 1 : -1, q = pokoj ? .5 : Math.sin(t * 7 + i * 2.2); venik(b[0] + st * .17, b[1] - .20, b[2] + .26 + .07 * q, st * (.12 + .42 * q) * mah, .82 * mah); }
    if (!this.pirog) { const q = P.pirog; [[-.09, .03, 0], [.05, .06, 0], [.10, -.05, 0], [-.03, -.07, 0], [.01, -.01, .022]].forEach(([x, y, z]) => this.telo(this.g.sushka, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, q[0] + x, q[1] + y, q[2] + z, 1])); }
    // стрелки настоящих часов
    const ch = P.chasy, str = (ugol, L, w, y) => { const s = Math.sin(ugol), k = Math.cos(ugol); this.telo(this.g.strelka, [k * w, 0, -s * w, 0, 0, 1, 0, 0, s * L, 0, k * L, 0, ch[0], y, ch[2], 1]); }, mm = chas * 60;
    str(mm / 60 * 2 * Math.PI, .155, .012, ch[1] - .014); str(mm / 720 * 2 * Math.PI, .100, .020, ch[1] - .010);
    // 3. вода
    this.vspl += (vsp - this.vspl) * (1 - Math.exp(-dt * (vsp > this.vspl ? 14 : 1.4))); a = obsch(this.pVoda); gl.uniform4f(a.uK, ku[0], ku[1], ku[2], ku[3]); gl.uniform3fv(a.uGl, glaz); gl.uniform1f(a.uVspl, this.vspl); gl.bindVertexArray(this.vv); gl.drawArrays(gl.TRIANGLE_FAN, 0, 34);
    // 4. пар, дым, снег, ореолы
    const q = obsch(this.pPyat); gl.uniform3fv(q.uPr, X); gl.uniform3fv(q.uVv, Y); gl.bindVertexArray(this.vp); gl.enable(gl.BLEND); gl.depthMask(false);
    const te = c => c.map(ton1(S.yark)), beloe = te([LP[0] * .62 + LN[0] * .5, LP[1] * .72 + LN[1] * .5, LP[2] * 1.1 + LN[2] * .5]), ulica = te([LN[0] * .75 + LS[0] * .3, LN[1] * .75 + LS[1] * .3, LN[2] * .75 + LS[2] * .3]), km = P.kamni;
    for (const x of this.par) { // от камней вверх, под крышей растекается к зрителю
      const w = (x.f + t * (.055 + .03 * x.s)) % 1, a1 = kl(w * 3), a2 = kl((w - .28) / .72), px = km[0] + (x.r - .5) * .35 * a1 - a2 * (x.s * 2.3 - .15), py = km[1] - .05 - a2 * (1.2 + x.k * 1.6), pz = km[2] + a1 * (1.05 + .35 * x.r) + a2 * (.16 + x.k * .5) - a2 * a2 * .28 * x.s;
      this.pyatno(px + Math.sin(t * .6 + x.a) * .06, Math.min(2.05, py), pz, .22 + .62 * Math.sqrt(w), beloe[0], beloe[1], beloe[2], (.13 + .42 * par) * Math.sin(Math.PI * Math.min(1, w * 1.02)) * .36, x.a + t * .12 * (x.k > 0 ? 1 : -1), 0);
    }
    if (plesk > .02) for (let i = 0; i < 16; i++) { const w = (i / 16 + t * .9) % 1, x = this.par[i]; this.pyatno(km[0] + (x.r - .5) * .5 * w, km[1] - .1 - w * .3 * x.s, km[2] - .05 + w * 1.5, .12 + .42 * w, beloe[0], beloe[1], beloe[2], plesk * .75 * (1 - w) * kl(w * 8), x.a + t, 0); }
    const tr = P.truba, vet = .5; for (let i = 0; i < 16; i++) { const x = this.par[i + 20], w = (i / 16 + t * .045) % 1; this.pyatno(tr[0] + w * w * 1.5 * vet + Math.sin(t * .4 + x.a) * .08 * w, tr[1] + (x.r - .5) * .2 * w, tr[2] + w * 2.3, .16 + .62 * w, ulica[0], ulica[1], ulica[2], .50 * (1 - w) * kl(w * 7), x.a + t * .15, 0); }
    for (let i = 0; i < 9; i++) { const x = this.par[i + 40], w = (i / 9 + t * .08) % 1; this.pyatno(ku[0] + Math.cos(x.a) * .45, ku[1] + Math.sin(x.a) * .40, ku[2] + .05 + w * .75, .20 + .3 * w, ulica[0], ulica[1], ulica[2], .22 * Math.sin(w * Math.PI), x.a + t * .1, 0); }
    const chaj = 1 - v(1) - v(3) - v(5); for (let i = 0; i < 5; i++) { const x = this.par[i + 50], w = (i / 5 + t * .22) % 1; this.pyatno(P.samovar[0] - .05 + Math.sin(t + x.a) * .03, P.samovar[1], P.samovar[2] + .60 + w * .5, .05 + .15 * w, 1, .93, .82, .32 * chaj * Math.sin(w * Math.PI), x.a, 0); }
    // снег идёт только на улице
    for (const s of this.sneg) { const z = 5.6 - ((s[2] * 5.6 + t * (.32 + .22 * s[3])) % 5.6), x = s[0] + Math.sin(t * .5 + s[3] * 40) * .18, y = s[1]; if (Math.abs(x) < 3.7 && y > -1.0 && y < 2.9) continue; if (y < glaz[1] + R * .55) continue; this.pyatno(x, y, z, (.009 + .011 * s[3]) * Math.min(1, R / 14), ulica[0] * .6 + .4, ulica[1] * .6 + .4, ulica[2] * .6 + .4, .75 * kl(z * 2), 0, 3); }
    this.sbros();
    // ореолы складываются со светом
    const oh = S.lampy, lp = P.lampa, fo = P.fonar, sv = P.svet, pe = P.pech; this.pyatno(lp[0], lp[1] - .2, lp[2] - .05, .85, 1, .66, .30, .34 * oh, 0, 1); P.fonar2 && this.pyatno(P.fonar2[0], P.fonar2[1] - .1, P.fonar2[2], .60, 1, .62, .26, .36 * oh * oh, 0, 1); this.pyatno(fo[0], fo[1] - .1, fo[2], .80, 1, .62, .26, .42 * oh * oh, 0, 1); this.pyatno(sv[0], sv[1] - .15, sv[2], .60, 1, .62, .28, .30 + .15 * par, 0, 1); this.pyatno(pe[0], pe[1] - .15, pe[2], .70 * merc, 1, .34, .07, .42 * zhar, 0, 1);
    gl.depthMask(false); this.sbros(); gl.depthMask(true); gl.disable(gl.BLEND); gl.bindVertexArray(null);
  }
  portret() { // голова в красной шапке: ручка линии времени
    const gl = this.gl, u = (gl.useProgram(this.pDin.p), this.pDin.u); gl.viewport(0, 0, this.cv.width, this.cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const h = .225, k = 1 / h, zc = .735, e = .16, C = Math.cos(e), Sn = Math.sin(e); gl.uniformMatrix4fv(u.uVP, false, new Float32Array([k, 0, 0, 0, 0, k * Sn, C * .3, 0, 0, k * C, -Sn * .3, 0, -.9 * k, -(.2 * Sn + (P0 + zc) * C) * k, -.3 * (.2 * C - (P0 + zc) * Sn), 1]));
    gl.uniform3fv(u.uLNebo, [.75, .80, .9]); gl.uniform3fv(u.uLLampa, [1.5, 1.2, .85]); gl.uniform3fv(u.uLPech, [0, 0, 0]); gl.uniform3fv(u.uLSolnce, [.9, .8, .7]); gl.uniform1f(u.uYark, 1.7); gl.uniform1f(u.uPar, 0); gl.uniform1f(u.uMerc, 1); gl.uniform1f(u.uT, 0);
    const M = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, .9, .2, P0, 1]; this.telo(this.g.telo, M, KURTKI[0], null, 0); this.telo(this.g.shapka, M, null, CVET[0]);
  }
  /* цвета неба и снега для фона страницы */
  fon() { const S = sutki(this.nach + minuta(this.u) / 60), a = lin(hex('#f3f7fa')), s = [0, 1, 2].map(i => ton1(S.yark)(a[i] * (S.nebo[i] * 1.0 + S.solnce[i] * .50))); return { verh: S.verh, niz: s, svetlo: S.verh[0] * .3 + S.verh[1] * .59 + S.verh[2] * .11 > .44 }; }
}
const ton1 = y => v => { v = Math.max(0, v) * y; return Math.pow(kl((v * (2.51 * v * .36 + .03)) / (v * (2.43 * v * .36 + .59) + .14)), 1 / 2.2); };

window.Maket = { ETAPY, U, etapU, minuta, izMinuty, Scena, css, sutki };
})();
