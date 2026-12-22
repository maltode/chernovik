// Ресницы поверх настоящего фото: корни сняты по точкам с линии века на снимке, 52 пикселя исходника это 1 мм.
// Каждая ресница это дуга в пространстве: длина в мм, изгиб = угол, на который она поднимается к кончику.
const KAM={pos:[0,0,420],ri:[1,0,0],up:[0,1,0],fw:[0,0,-1],dis:420}, VEKO=[[-11.538,-1.308,0.898],[-10.385,-0.5,1.146],[-9.423,0.327,1.332],[-8.462,1.154,1.5],[-7.5,1.962,1.65],[-6.346,2.846,1.806],[-5.0,3.615,1.956],[-3.462,4.25,2.083],[-1.923,4.615,2.164],[-0.192,4.827,2.2],[1.538,4.865,2.177],[3.269,4.731,2.095],[4.808,4.442,1.974],[6.346,4.0,1.806],[7.692,3.308,1.621],[9.038,2.308,1.401],[10.192,1.346,1.184],[11.154,0.577,0.984],[12.115,-0.058,0.765],[13.077,-0.519,0.528],[13.942,-0.808,0.299]], SHCHEL=[[-12.212,-2.019],[-10.577,-0.962],[-8.654,0.423],[-7.115,1.577],[-5.577,2.692],[-3.846,3.519],[-1.923,3.846],[0.0,4.0],[1.923,3.962],[3.846,3.712],[5.385,3.154],[7.115,2.654],[8.654,1.865],[10.0,0.923],[11.154,-0.231],[12.115,-1.269],[10.577,-2.5],[8.654,-3.558],[6.731,-4.192],[3.846,-4.673],[0.962,-4.808],[-1.923,-4.577],[-4.808,-4.192],[-8.654,-3.75],[-10.962,-3.558],[-12.5,-2.981]];
(() => {
const kam = KAM;
const UGOL = {C: 82, D: 118};
const OBYOM = {1: {n: 1, w: .115}, 2: {n: 2, w: .088}, 3: {n: 3, w: .074}};
const N = 104, SH = 7, RAD = Math.PI / 180;
const spokojno = matchMedia('(prefers-reduced-motion: reduce)');
let zerno = 41; const r = () => (zerno = (zerno * 16807) % 2147483647) / 2147483647;
const smes = (a, b, t) => a + (b - a) * t, zazh = (x, a, b) => Math.min(b, Math.max(a, x)), glad = t => t * t * (3 - 2 * t);

const D = new Float32Array(2 * SH + 2), NX = new Float32Array(SH + 1), NY = new Float32Array(SH + 1), STEP = Array.from({length: SH}, (_, i) => Math.pow((i + .5) / SH, 1.6));
const TAB = Array.from({length: SH + 1}, (_, i) => Math.pow(1 - i / SH, .72) * (i ? .5 : .4)), TABS = Array.from({length: SH + 1}, (_, i) => Math.pow(1 - i / SH, .6) * (i ? .5 : .4));
const verh = Array.from({length: N}, (_, i) => ({
  u: zazh((i + .5 + (r() - .5) * 1.7) / N, .004, .996), dy: (r() - .62) * .55, dz: (r() - .5) * .4, k: (i % 5 === 2 ? 1.03 : i % 3 === 1 ? .66 + r() * .16 : .82 + r() * .18) * smes(.5, 1, glad(zazh(i / 16, 0, 1))) * smes(.8, 1, zazh((104 - i) / 7, 0, 1)), n: i % 3 === 1 ? -26 : 0, b: (r() + r() - 1) * 26, f: (r() + r() - 1) * 9, t: (r() + r() - 1) * 15,
  svoya: 6.4 + r() * 2.2, golaya: r() < .09 || i < 6 || (i < 16 && i % 2 === 1), veer: [-1, 1, 0].map(q => q * (7 + r() * 5) + (r() - .5) * 3), blik: r() < .42, vypala: 0, sm: r(), y: r()
}));
// в каком порядке выпадают: случайно, но соседние по возможности врозь
verh.map((q, i) => [r(), i]).sort((a, b) => a[0] - b[0]).forEach(([, i], k) => { verh[i].ochered = k; });

// схема длин: самая длинная стоит в точке pik, к внутреннему уголку короче на 4 мм, к внешнему на 2,5
const tochka = u => { const q = u * (VEKO.length - 1), i = Math.min(q | 0, VEKO.length - 2), t = q - i; return [0, 1, 2].map(n => smes(VEKO[i][n], VEKO[i + 1][n], t)); };
function dlinaV(u, dl, pik) {
  const vn = Math.max(5, dl - 3.4 - 3.4 * pik), nar = Math.max(5.5, dl - smes(4.6, .4, glad(zazh((pik - .5) / .4, 0, 1))));
  return u < pik ? smes(vn, dl, Math.pow(Math.sin(u / pik * Math.PI / 2), 1.15 + .85 * glad(zazh((pik - .72) / .18, 0, 1)))) : smes(dl, nar, Math.pow((u - pik) / (1 - pik || 1), 1.5));
}
const SEKT = [.07, .2, .33, .46, .59, .72, .84, .95];
const shema = (dl, pik) => SEKT.map(u => Math.round(dlinaV(u, dl, pik)));

// ---------- видеокарта: те же дуги считает она, палец не ждёт ----------
const M = 14, VS = `
precision highp float;
attribute vec3 r0; attribute vec4 q, p, f; attribute float e;
uniform vec3 pos, ri, up, fw; uniform vec4 okno; uniform vec2 razm; uniform float dis, dl, pik, ug, ob, den, est; uniform mediump float ten, dpr;
varying float vd, vw, vs, vt, vb, va, vm, vc;
float dlina(float u){ float vn = max(5., dl - 3.4 - 3.4 * pik), nar = max(5.5, dl - mix(4.6, .4, smoothstep(.5, .9, pik))); return u < pik ? mix(vn, dl, pow(sin(u / pik * 1.5707963), 1.15 + .85 * smoothstep(.72, .9, pik))) : mix(dl, nar, pow((u - pik) / max(.001, 1. - pik), 1.5)); }
vec2 px(vec3 w){ w -= pos; float g = dis / dot(w, fw); return vec2(dot(w, ri) * g - okno.x, okno.y - dot(w, up) * g) * okno.z; }
void main(){
  float u = q.x, s = q.y, tip = q.w, st = p.x, t0, t1, L, ot = 0., w, ob_ = 0.; vec3 k = r0;
  if (tip < 1.5) st += max(-.12, pik - .62) * 34. * u * u;
  if (tip < .5) { t0 = p.y + p.z * .4; t1 = 34. + p.z; L = p.w * smoothstep(1., 9., den); w = .075; }
  else { float m = clamp(ob - f.y, 0., 1.); if (f.y < .5) m = 1.; st += f.x * clamp(ob - 1., 0., 1.); t0 = p.y + p.z * .35; t1 = ug + p.z * .7 + (f.y == 1. ? 5. : 0.); L = dlina(u) * p.w * (.35 + .65 * est) * m; ot = .5 + den * .1; float ph = (34. - t0) * ot / 7.; ob_ = t0 + ph * .5; t0 += ph * .7; w = (ob < 2. ? mix(.115, .088, ob - 1.) : mix(.088, .074, ob - 2.)) * 1.3; if (m < .02 || est < .01) L = 0.; }
  bool net = L < .05 || (tip < .5 && e > .5);
  st = radians(st); float bk = radians(f.w); float ro = radians(mix(-9., 29., pow(u, .9)) + f.w * .42 + max(-.12, pik - .62) * 50. * u * u); vec3 vv = vec3(sin(ro), cos(ro), 0.), v = vec3(sin(st), 0., cos(st)); t0 = radians(t0); t1 = radians(t1) - t0;
  ob_ = radians(ob_); k += (v * cos(ob_) + vv * sin(ob_)) * ot; vec2 nol = px(k); float h = L / ${M}., i = floor(s * ${M}. + .5);
  for (int n = 0; n < ${M}; n++) { if (float(n) >= i) break; float t = t0 + t1 * pow((float(n) + .5) / ${M}., 1.6), sb = st + bk * (float(n) + .5) / ${M}.; v = vec3(sin(sb), 0., cos(sb)); k += (v * cos(t) + vv * sin(t)) * h; }
  float t = t0 + t1 * pow(s, 1.6); v = vec3(sin(st + bk * s), 0., cos(st + bk * s)); vec3 na = v * cos(t) + vv * sin(t); vec2 a = px(k), d = px(k + na * .1) - a; d /= max(length(d), 1e-4);
  va = 1. - smoothstep(0., .9, e);
  float hw = w * okno.z * pow(max(1. - s, 0.), tip < .5 ? .6 : .72) * .5 + .12, kr = (1.7 - 1.15 * smoothstep(.15, .75, u)) * okno.z * .1 + .2; vm = kr; vc = fract(u * 91.7 + f.x * .37); if (ten > .5) { hw = hw * 2.2 + .5 * okno.z * .3; kr = okno.z * .35; a.y += okno.z * (ten > 1.2 ? .75 : 1.15); }
  a += vec2(-d.y, d.x) * q.z * (hw + kr); vd = q.z * (hw + kr); vw = hw; vs = s; vt = tip; vb = f.z;
  gl_Position = net ? vec4(2., 2., 2., 1.) : vec4(a.x / razm.x * 2. - 1., 1. - a.y / razm.y * 2., 0., 1.);
}`, FS = `
precision mediump float; varying float vd, vw, vs, vt, vb, va, vm, vc; uniform float ten, dpr;
void main(){
  if (ten > .5) { float a = (1. - smoothstep(vw * .3, vw + .001 + vw, abs(vd))) * (ten > 1.2 ? .17 : .09) * (1. - vs) * (ten > 1.2 ? 1. : 1. - vs); gl_FragColor = vec4(vec3(.16, .07, .06) * a, a); return; }
  float a = (1. - smoothstep(max(0., vw - vm), vw + vm, abs(vd))) * min(1., vw * 2.6) * (1. - .6 * smoothstep(.45, 1., vs)); vec3 c = vt < .5 ? vec3(.20, .13, .12) : vec3(.075, .052, .052) + vec3(.13, .09, .07) * vc * vc; a *= va;
  a *= vt < .5 ? 1. : smoothstep(0., .09, vs) * .85 + .15 * smoothstep(0., .03, vs);
  gl_FragColor = vec4(c * a, a);
}`;
const KUDA = [['r0', 3, 0], ['q', 4, 12], ['p', 4, 28], ['f', 4, 44]];
function videokarta(holst) {
  let g = null; try { g = holst.getContext('webgl', {alpha: true, antialias: false, stencil: true, premultipliedAlpha: true}); } catch {} if (!g) return null;
  const sh = (t, x) => { const o = g.createShader(t); g.shaderSource(o, x); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) { console.warn(g.getShaderInfoLog(o)); return null; } return o; };
  const a = sh(g.VERTEX_SHADER, VS), b = a && sh(g.FRAGMENT_SHADER, FS); if (!b) return null; const pr = g.createProgram(); g.attachShader(pr, a); g.attachShader(pr, b); g.linkProgram(pr); if (!g.getProgramParameter(pr, g.LINK_STATUS)) { console.warn(g.getProgramInfoLog(pr)); return null; } g.useProgram(pr);
  const U = {}; for (const n of ['pos', 'ri', 'up', 'fw', 'okno', 'razm', 'dis', 'dl', 'pik', 'ug', 'ob', 'den', 'est', 'ten', 'dpr']) U[n] = g.getUniformLocation(pr, n);
  const dan = [], E = [], ind = [], kto = []; const vol = (u, dy, dz, tip, st, nach, tv, l, fan, j, bl, nomer) => {
    const c = tochka(u), R = [c[0], c[1] + dy, c[2] + dz], n0 = dan.length / 15;
    for (let i = 0; i <= M; i++) for (const b_ of [-1, 1]) { dan.push(...R, u, i / M, b_, tip, st, nach, tv, l, fan, j, bl, nomer < 0 ? 0 : verh[nomer].b); E.push(0); kto.push(nomer); }
    for (let i = 0; i < M; i++) { const a = n0 + i * 2; ind.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  };
  const P0 = Glaz.prototype; verh.forEach((q, i) => { const s0 = P0.storona(q.u), na = P0.nachalo(s0), kr = Math.min(1, Math.min(q.u, 1 - q.u) * 9 + .55); vol(q.u, q.dy, q.dz, 0, s0 + q.f, na, q.t, q.svoya * kr, 0, 0, 0, i); });
  const n1 = ind.length; verh.forEach((q, i) => { if (q.golaya) return; const s0 = P0.storona(q.u), na = P0.nachalo(s0); [2, 1, 0].forEach(j => vol(q.u, q.dy, q.dz, 1, s0 + q.f, na, q.t + q.n, q.k, q.veer[j], j, q.blik && j < 2 ? .75 : .1, i)); });
  const bv = (t, d_, r_) => { const o = g.createBuffer(); g.bindBuffer(t, o); g.bufferData(t, d_, r_ || g.STATIC_DRAW); return o; }, B = bv(g.ARRAY_BUFFER, new Float32Array(dan)), eF = new Float32Array(E), Eb = bv(g.ARRAY_BUFFER, eF, g.DYNAMIC_DRAW), poly = g.createBuffer(); bv(g.ELEMENT_ARRAY_BUFFER, new Uint16Array(ind));
  const at = (n, c, st, of) => { const l = g.getAttribLocation(pr, n); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, c, g.FLOAT, false, st, of); };
  g.bindBuffer(g.ARRAY_BUFFER, B); KUDA.forEach(([n, c, o]) => at(n, c, 60, o)); g.bindBuffer(g.ARRAY_BUFFER, Eb); at('e', 1, 4, 0);
  // отдельная маленькая программа: закрасить глазную щель в трафарет, чтобы тень легла только на яблоко
  const a2 = sh(g.VERTEX_SHADER, 'attribute vec2 z; void main(){ gl_Position = vec4(z, 0., 1.); }'), b2 = sh(g.FRAGMENT_SHADER, 'void main(){ gl_FragColor = vec4(0.); }'), p2 = g.createProgram(); g.attachShader(p2, a2); g.attachShader(p2, b2); g.linkProgram(p2); const lz = g.getAttribLocation(p2, 'z');
  g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); let stPad = '';
  const o = {zhiv: true, risuj(G) {
    const {s, d} = G; g.viewport(0, 0, holst.width, holst.height); g.clearColor(0, 0, 0, 0); g.clearStencil(0); g.clear(g.COLOR_BUFFER_BIT | g.STENCIL_BUFFER_BIT);
    if (G.padIzm) { for (let i = 0; i < kto.length; i++) if (kto[i] >= 0) eF[i] = G.pad[kto[i]]; g.bindBuffer(g.ARRAY_BUFFER, Eb); g.bufferSubData(g.ARRAY_BUFFER, 0, eF); G.padIzm = false; }
    g.useProgram(p2); const V = G.shchel(), T = new Float32Array(V.length * 2); V.forEach((q, i) => { T[2 * i] = q[0] / G.w * 2 - 1; T[2 * i + 1] = 1 - q[1] / G.v * 2; });
    g.bindBuffer(g.ARRAY_BUFFER, poly); g.bufferData(g.ARRAY_BUFFER, T, g.DYNAMIC_DRAW); g.enableVertexAttribArray(lz); g.vertexAttribPointer(lz, 2, g.FLOAT, false, 0, 0); g.enable(g.STENCIL_TEST); g.stencilFunc(g.ALWAYS, 1, 1); g.stencilOp(g.INVERT, g.INVERT, g.INVERT); g.drawArrays(g.TRIANGLE_FAN, 0, V.length); g.stencilOp(g.KEEP, g.KEEP, g.KEEP); g.stencilFunc(g.EQUAL, 1, 1);
    g.useProgram(pr); g.bindBuffer(g.ARRAY_BUFFER, B); KUDA.forEach(([n, c, o]) => at(n, c, 60, o)); g.bindBuffer(g.ARRAY_BUFFER, Eb); at('e', 1, 4, 0);
    for (const n of ['pos', 'ri', 'up', 'fw']) g.uniform3fv(U[n], kam[n]); g.uniform4f(U.okno, G.okno[0], G.okno[2], G.k, 0); g.uniform2f(U.razm, G.w, G.v); g.uniform1f(U.dis, kam.dis); for (const n of ['dl', 'pik', 'ug', 'ob', 'den', 'est']) g.uniform1f(U[n], s[n]); g.uniform1f(U.dpr, d);
    const ten = (v, gde) => { g.stencilFunc(g.EQUAL, gde, 1); g.uniform1f(U.ten, v); g.drawElements(g.TRIANGLES, ind.length - n1, g.UNSIGNED_SHORT, n1 * 2); }; if (s.est > .1) { ten(1, 1); ten(1.5, 0); } g.disable(g.STENCIL_TEST); g.uniform1f(U.ten, 0); g.drawElements(g.TRIANGLES, ind.length, g.UNSIGNED_SHORT, 0);
  }};
  holst.addEventListener('webglcontextlost', () => { o.zhiv = false; });
  return o;
}

class Glaz {
  // okno: какой кусок кадра виден, мм от центра кадра: [слева, справа, сверху, снизу]
  constructor(holst, okno, nastr = {}) {
    this.h = holst; this.c = holst.getContext('2d'); if (!nastr.bezVideokarty) { const g = document.createElement('canvas'); this.gl = videokarta(g); if (this.gl) { g.className = holst.className; g.setAttribute('aria-hidden', 'true'); holst.after(g); this.hg = g; } } this.okno = okno; this.n = Object.assign({cifry: false, den: 0}, nastr);
    this.s = {dl: 12, pik: .62, ug: UGOL.D, ob: 2, den: 0, est: 1}; this.c_ = {...this.s};
    this.pad = verh.map(() => 0); this.mal = document.createElement('canvas'); this.razmer();
  }
  razmer() {
    const b = this.h.getBoundingClientRect(); this.w = b.width || this.h.clientWidth; this.v = b.height || this.h.clientHeight; if (!this.w) return;
    this.d = Math.min(devicePixelRatio || 1, this.gl ? 3 : 2); this.h.width = Math.round(this.w * this.d); this.h.height = Math.round(this.v * this.d); if (this.gl) { this.hg.width = this.h.width; this.hg.height = this.h.height; }
    this.k = this.w / (this.okno[1] - this.okno[0]); this.mal.width = Math.ceil(this.w / 7); this.mal.height = Math.ceil(this.v / 7); this.risuj();
  }
  px(x, y, z) {
    const a = x - kam.pos[0], b = y - kam.pos[1], c = z - kam.pos[2], {ri, up, fw} = kam, g = kam.dis / (a * fw[0] + b * fw[1] + c * fw[2]);
    return [((a * ri[0] + b * ri[1] + c * ri[2]) * g - this.okno[0]) * this.k, (this.okno[2] - (a * up[0] + b * up[1] + c * up[2]) * g) * this.k];
  }
  koren(u) { return tochka(u); }
  // дуга: корень, поворот в стороны (град), начальный и конечный подъём (град), длина мм, отступ от века. Точки кладёт в общий буфер D
  duga(x, y, z, storona, t0, t1, L, ot, bok = 0, rol = 0) {
    const s0 = storona * RAD, bk = bok * RAD, sf = Math.sin(s0), cf = Math.cos(s0), h = L / SH, {ri, up, fw, pos, dis} = kam, k = this.k, o0 = this.okno[0], o2 = this.okno[2];
    const rs = Math.sin(rol * RAD), rc = Math.cos(rol * RAD), ph = ot ? (34 - t0) * ot / 7 : 0, b = (t0 + ph * .5) * RAD, c0 = Math.cos(b) * ot; t0 = (t0 + ph * .7) * RAD; t1 = t1 * RAD - t0; x += c0 * sf + ot * Math.sin(b) * rs - pos[0]; y += ot * Math.sin(b) * rc - pos[1]; z += c0 * cf - pos[2];
    for (let i = 0; ; i++) {
      const g = dis / (x * fw[0] + y * fw[1] + z * fw[2]); D[2 * i] = ((x * ri[0] + y * ri[1] + z * ri[2]) * g - o0) * k; D[2 * i + 1] = (o2 - (x * up[0] + y * up[1] + z * up[2]) * g) * k;
      if (i === SH) return; const t = t0 + t1 * STEP[i], c = Math.cos(t) * h, sb = s0 + bk * (i + .5) / SH; x += c * Math.sin(sb) + Math.sin(t) * h * rs; z += c * Math.cos(sb); y += Math.sin(t) * h * rc;
    }
  }
  // лента, которая сходит на нет к кончику
  kontur(P, w, tab) {
    for (let i = 0; i <= SH; i++) { const a = i ? 2 * i - 2 : 0, b = i < SH ? 2 * i + 2 : 2 * SH, dx = D[b] - D[a], dy = D[b + 1] - D[a + 1], q = (w * tab[i] + .12) / (Math.sqrt(dx * dx + dy * dy) || 1); NX[i] = -dy * q; NY[i] = dx * q; }
    let px, py, qx, qy; P.moveTo(D[0] + NX[0], D[1] + NY[0]); px = D[2] + NX[1]; py = D[3] + NY[1];
    for (let i = 1; i < SH; i++) { qx = D[2 * i + 2] + NX[i + 1]; qy = D[2 * i + 3] + NY[i + 1]; if (i === SH - 1) { qx = D[2 * SH]; qy = D[2 * SH + 1]; P.quadraticCurveTo(px, py, qx, qy); } else P.quadraticCurveTo(px, py, (px + qx) / 2, (py + qy) / 2); px = qx; py = qy; }
    px = D[2 * SH - 2] - NX[SH - 1]; py = D[2 * SH - 1] - NY[SH - 1];
    for (let i = SH - 1; i > 0; i--) { qx = D[2 * i - 2] - NX[i - 1]; qy = D[2 * i - 1] - NY[i - 1]; if (i === 1) P.quadraticCurveTo(px, py, qx, qy); else P.quadraticCurveTo(px, py, (px + qx) / 2, (py + qy) / 2); px = qx; py = qy; }
    P.closePath();
  }
  storona(u) { return smes(-16, 43, Math.pow(u, .92)); }
  rol(u, pik) { return smes(-9, 29, Math.pow(u, .9)) + Math.max(-.12, pik - .62) * 50 * u * u; }
  kVisku(u) { return Math.max(-.12, this.s.pik - .62) * 34 * u * u; }
  nachalo(st) { const a = Math.abs(st - 10) / 50; return 8 + 12 * a * a; }
  konchik(u, dl, pik) { const s = this.s, L = dlinaV(u, dl ?? s.dl, pik ?? s.pik), p = this.koren(u), st = this.storona(u); this.duga(p[0], p[1], p[2], st + this.kVisku(u), this.nachalo(st), s.ug, L, .5, 0, this.rol(u, pik ?? s.pik)); return [D[2 * SH], D[2 * SH + 1], D[2 * SH] - D[2 * SH - 2], D[2 * SH + 1] - D[2 * SH - 1]]; }
  linii() { this.V = Array.from({length: 25}, (_, i) => { const p = this.koren(i / 24); return this.px(p[0], p[1], p[2]); }); this.Z = SHCHEL.map(q => this.px(q[0], q[1], 0)); }
  shchel() { return this.Z; }
  risuj() {
    if (!this.w) return; const {c, s, d, k} = this; this.linii(); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, this.w, this.v);
    const V = this.V, den = s.den, ob = s.ob, glaz = new Path2D; this.shchel().forEach((p, i) => i ? glaz.lineTo(p[0], p[1]) : glaz.moveTo(p[0], p[1])); glaz.closePath(); const cherta = (T) => { c.beginPath(); T.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); };
    // тень под верхним веком и тёмная межресничная линия: чем гуще ресницы, тем темнее
    c.save(); c.clip(glaz); c.lineJoin = 'round'; for (const [ww, a] of [[3.2, .05], [1.8, .07]]) { c.strokeStyle = `rgba(30,18,16,${a * s.est})`; c.lineWidth = ww * k; cherta(V); } c.restore();
    const gust = (.5 + .17 * ob * s.est) * (1 - den * .012); c.lineCap = 'round'; for (const [ww, a] of [[1.1, .16], [.6, .34]]) { c.strokeStyle = `rgba(24,16,16,${a * gust * s.est})`; c.lineWidth = ww * k; cherta(V); }
    if (this.gl && this.gl.zhiv) this.gl.risuj(this); else this.risuj2D(glaz); this.n.posle?.(this);
  }
  risuj2D(glaz) {
    const {c, s, k} = this, den = s.den, ob = s.ob, n0 = Math.floor(ob), dolya = ob - n0;   // объём меняется плавно: лишние волоски вырастают
    const w = smes(OBYOM[n0].w, OBYOM[Math.min(3, n0 + 1)].w, dolya) * k * 1.3, svoi = new Path2D, nar = new Path2D, blik = new Path2D;
    let i = -1;
    for (const q of verh) {
      i++; const p = this.koren(q.u); p[1] += q.dy; p[2] += q.dz; const st0 = this.storona(q.u), nach = this.nachalo(st0), st = st0 + q.f + this.kVisku(q.u), kr = Math.min(1, Math.min(q.u, 1 - q.u) * 9 + .55);
      const ushla = this.pad[i]; // 0 на месте, 1 выпала вместе со своей
      if (ushla < .5 && den > 1) { this.duga(p[0], p[1], p[2], st, nach + q.t * .4, 34 + q.t, q.svoya * kr * Math.min(1, den / 9), 0, q.b, this.rol(q.u, s.pik) + q.b * .42); this.kontur(svoi, .075 * k, TABS); }
      if (q.golaya || s.est < .01 || ushla > .5) continue;
      const L = dlinaV(q.u, s.dl, s.pik) * q.k * (.35 + .65 * s.est), ot = .5 + den * .1;
      for (let j = 0; j < 3; j++) {
        if (j > n0 && j !== 0) continue; let m = 1; if (j === n0) { if (dolya < .02) continue; m = dolya; } if (j > n0) continue;
        const rasp = ob < 1.02 ? 0 : q.veer[j] * Math.min(1, ob - 1);
        this.duga(p[0], p[1], p[2], st + rasp, nach + q.t * .35, s.ug + (q.t + q.n) * .7 + (j === 1 ? 5 : 0), L * m, ot, q.b, this.rol(q.u, s.pik) + q.b * .42);
        this.kontur(nar, w, TAB); if (q.blik && j < 1) { blik.moveTo(D[2], D[3]); blik.quadraticCurveTo(D[4], D[5], D[6], D[7]); }
      }
    }
    // тень ресниц на яблоке: рисуем мелко и растягиваем, выходит мягко
    const m = this.mal, mc = m.getContext('2d'), km = m.width / this.w; mc.setTransform(1, 0, 0, 1, 0, 0); mc.clearRect(0, 0, m.width, m.height); mc.setTransform(km, 0, 0, km, 0, 1.15 * k * km); mc.fillStyle = '#1e1412'; mc.fill(nar);
    c.save(); c.clip(glaz); c.globalAlpha = .5; c.drawImage(m, 0, 0, this.w, this.v); c.restore();
    c.fillStyle = '#33211f'; c.fill(svoi); c.fillStyle = '#1a1213'; c.fill(nar); c.strokeStyle = 'rgba(255,226,214,0)'; c.lineWidth = Math.max(.35, w * .22); c.stroke(blik);
  }
  // к чему едем: плавно, и цикл сам останавливается
  k_(nov, srazu) {
    Object.assign(this.c_, nov);
    if (srazu || spokojno.matches) { Object.assign(this.s, this.c_); this.padat(1, true); this.risuj(); return; }
    if (!this.idet) { this.idet = true; this.t = 0; requestAnimationFrame(t => this.shag(t)); }
  }
  padat(skor, srazu) { const ush = this.n.ushlo ? this.n.ushlo(this.c_.den) : 0; let zhivo = false; verh.forEach((q, i) => { const nado = +(q.ochered < ush), t = this.pad[i]; if (t !== nado) { this.padIzm = true; this.pad[i] = srazu ? nado : nado ? Math.min(1, t + skor * .055) : Math.max(0, t - skor * .10); zhivo = true; } }); return zhivo; }
  shag(t) {
    const dt = this.t ? Math.min(40, t - this.t) : 16; this.t = t; let zhivo = false; const pr = 1 - Math.exp(-dt / (this.palec ? 38 : 85));
    for (const q in this.s) { const a = this.c_[q] - this.s[q]; if (Math.abs(a) > (q === 'ug' ? .15 : .004)) { this.s[q] += a * pr; zhivo = true; } else this.s[q] = this.c_[q]; }
    if (this.padat(dt / 16)) zhivo = true; this.risuj(); if (zhivo) requestAnimationFrame(q => this.shag(q)); else this.idet = false;
  }
  // где стоит кружок для самой длинной точки u: у виска кончики уходят за край, поэтому ход сжат под экран
  hod(dl) { const a = this.konchik(.32, dl, .32)[0], b = this.konchik(.93, dl, .93)[0], m = this.w - 40; return [a, b > m ? (m - a) / (b - a) : 1]; }
  kruzhok(u) { const [a, c] = this.hod(this.s.dl), p = this.konchik(u); return [a + (p[0] - a) * c, p[1]]; }
  // палец в точке (x, y): какая ресница там и какой длины она должна быть
  poTochke(x, y, dlMin, dlMax) {
    let lu = .5, best = 1e9; const s = this.s, bylo = s.ug; s.ug = this.c_.ug; const [x0, szh] = this.hod(this.c_.dl);
    for (let u = .3; u <= .93; u += .01) { const p = this.konchik(u, this.c_.dl, u), e = Math.abs(x0 + (p[0] - x0) * szh - x); if (e < best) { best = e; lu = u; } }
    let a = dlMin - 4, b = dlMax + 4; for (let i = 0; i < 14; i++) { const m = (a + b) / 2; this.konchik(lu, m, lu)[1] > y ? a = m : b = m; }
    s.ug = bylo; return {pik: lu, dl: (a + b) / 2};
  }
}
window.Glaz = Glaz; window.shemaResnic = shema; window.SEKT = SEKT; window.UGOL = UGOL; window.VSEGO = verh.length;
})();
