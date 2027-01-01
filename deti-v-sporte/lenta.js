// Атласная лента: одна на всю страницу. Настоящая трёхмерная полоса со светом, изнанкой и тенью.
// Каждый раздел держит два холста: задний под людьми и передний над ними. Что ближе нуля по глубине, рисуется впереди.
// Путь задан в data-put раздела: «x% y% глубина ширина [радиус спирали]», буква g: проценты от группы девочек, c0…c5: ступень сезона, t0/b0: верх или низ блока раздела; высота там в точках; d0…d5: проценты ступени.
(() => {
  const tiho = matchMedia('(prefers-reduced-motion: reduce)').matches, html = document.documentElement;
  const gl3 = document.createElement('canvas'), gl = gl3.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!gl) { html.classList.add('bez-lenty'); return; }

  const VS = `attribute vec3 p;attribute float u;attribute float s;attribute vec3 n;attribute vec3 t;uniform vec4 o;varying float vu,vs,vz;varying vec3 vn,vt;
  void main(){vu=u;vs=s;vz=p.z;vn=n;vt=t;gl_Position=vec4((p.x-o.x)*o.z-1.,1.-(p.y-o.y)*o.w,-p.z/900.,1.);}`;
  const FS = `precision highp float;varying float vu,vs,vz;varying vec3 vn,vt;uniform float sloj,ten;
  float h(float x){return fract(sin(x*12.9898)*43758.5453);}float nz(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h(i),h(i+1.),f);}
  void main(){
    if(ten>0.){float a=smoothstep(0.,.42,vu)*smoothstep(1.,.58,vu);gl_FragColor=vec4(vec3(.09,.03,.22)*a*ten,a*ten);return;}
    if(sloj*vz<0.)discard;
    vec3 n=normalize(vn),t=normalize(vt);float lic=sign(n.z+.0001);
    // лёгкий прогиб поперёк и мелкие заломы ткани
    vec3 w=cross(n,t);float q=vu-.5;n=normalize(n+w*q*.95+t*(nz(vs*.021)-.5)*.5+t*(nz(vs*.09+vu*1.7)-.5)*.16)*lic;
    vec3 L=normalize(vec3(-.45,-.62,.72)),H=normalize(L+vec3(0.,0.,1.));
    float d=clamp(dot(n,L),0.,1.),nh=clamp(dot(n,H),0.,1.),th=dot(t,H);
    float atlas=pow(sqrt(max(0.,1.-th*th)),9.)*pow(nh,5.),blik=pow(nh,46.);
    vec3 tm,sr,sv;
    if(lic>0.){float r=smoothstep(.25,.75,nz(vs*.0042+3.));tm=mix(vec3(.13,.02,.40),vec3(.36,.0,.27),r);sr=mix(vec3(.40,.11,.90),vec3(.86,.07,.50),r);sv=mix(vec3(.86,.74,1.),vec3(1.,.80,.90),r);}
    else{tm=vec3(.30,.45,.0);sr=vec3(.70,.91,.06);sv=vec3(.98,1.,.78);}
    vec3 c=mix(tm,sr,smoothstep(.12,.88,d));c=mix(c,sv,clamp(atlas*.62+blik*.5,0.,.92));
    c*=.985+.03*nz(vs*1.3);                                     // нить утка
    float kr=min(vu,1.-vu);c*=mix(.72,1.,smoothstep(.0,.055,kr)); // подшитый край
    c=mix(c,sr*1.05,.18*smoothstep(.10,.06,abs(kr-.09)));
    gl_FragColor=vec4(c,1.);
  }`;
  const sh = (t, x) => { const s = gl.createShader(t); gl.shaderSource(s, x); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); return s; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); const SH = 11;
  [['p', 3, 0], ['u', 1, 3], ['s', 1, 4], ['n', 3, 5], ['t', 3, 8]].forEach(([k, n, o]) => { const a = gl.getAttribLocation(pr, k); if (a < 0) return; gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, n, gl.FLOAT, false, SH * 4, o * 4); });
  const U = { o: gl.getUniformLocation(pr, 'o'), sloj: gl.getUniformLocation(pr, 'sloj'), ten: gl.getUniformLocation(pr, 'ten') };
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0);

  const S = [...document.querySelectorAll('[data-put]')].map((el) => {
    const f = (k) => { const c = document.createElement('canvas'); c.className = k; c.setAttribute('aria-hidden', 'true'); el.append(c); return c; };
    return { el, zad: f('zad'), pered: f('pered'), yak: el.querySelector('[data-yakor]'), teni: [...el.querySelectorAll('[data-ten]')] };
  });
  let P = [], dlina = 0, ymax = [], mob = false, B = 46, dpr = 1, golova = 0, vsyo = tiho, V = new Float32Array(0);
  const mesto = (e) => { const r = e.getBoundingClientRect(); return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height }; };

  // путь: точки разделов → плавная кривая → ровный шаг
  function put() {
    mob = innerWidth < 760; B = mob ? 29 : Math.min(60, 26 + innerWidth * .0165); dpr = Math.min(devicePixelRatio || 1, 2);
    const T = [];
    for (const q of S) {
      const r = mesto(q.el), uzko = innerWidth < (q.el.dataset.mDo || 760); q.r = r; const g = q.yak && mesto(q.yak), st = [...q.el.querySelectorAll('[data-stup]>*')].map(mesto), bl = [...q.el.children].filter((e) => e.tagName !== 'CANVAS').map(mesto);
      for (const z of ((uzko && q.el.dataset.putM) || q.el.dataset.put).split(';')) {
        let a = z.trim().split(/\s+/), b = r; if (a[0] === 'g') { b = g; a.shift(); } else if (a[0][0] === 'c') { b = { ...st[+a[0][1]], h: 100 }; a.shift(); } else if (a[0][0] === 'd') { b = st[+a[0][1]]; a.shift(); } else if (/^[tb]\d/.test(a[0])) { const e = bl[+a[0][1]]; b = { x: r.x, w: r.w, y: a[0][0] === 't' ? e.y : e.y + e.h, h: 100 }; a.shift(); } a = a.map(Number);
        T.push([b.x + a[0] / 100 * b.w, b.y + a[1] / 100 * b.h, a[2] * (mob ? .8 : 1), (a[3] || 1) * B, a[4] || 0]);
      }
    }
    const K = [], n = T.length, at = (i) => T[Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < n - 1; i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), D = (p, q) => Math.max(1, Math.pow(Math.hypot(p[0] - q[0], p[1] - q[1]), .5));
      const t1 = D(a, b), t2 = t1 + D(b, c), t3 = t2 + D(c, d);
      for (let k = 0; k < 30; k++) {
        const t = t1 + (t2 - t1) * k / 30, f = (p, q, x, y) => p.map((v, j) => v * (y - t) / (y - x) + q[j] * (t - x) / (y - x));
        const A1 = f(a, b, 0, t1), A2 = f(b, c, t1, t2), A3 = f(c, d, t2, t3), B1 = f(A1, A2, 0, t2), B2 = f(A2, A3, t1, t3), C = f(B1, B2, t1, t2); C[4] = Math.max(0, C[4]); K.push(C);
      }
    }
    P = []; let s = 0, th = 0, nado = 0;
    for (let i = 1; i < K.length; i++) {
      const a = K[i - 1], b = K[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || .001; let x = nado;
      while (x < l) {
        const k = x / l, c = a.map((v, j) => v + (b[j] - v) * k), shag = c[3] * 2.05, sh = 5 / Math.sqrt(1 + (6.283 * c[4] / shag) ** 2);
        P.push({ x: c[0], y: c[1], z: c[2], w: c[3], r: c[4], s, th, cx: (b[0] - a[0]) / l, cy: (b[1] - a[1]) / l }); x += sh; s += sh * (c[4] > .5 ? Math.sqrt(1 + (6.283 * c[4] / shag) ** 2) : 1); th += 6.283 * sh / shag;
      }
      nado = x - l;
    }
    // сглаживаем направление хода, чтобы спираль не дёргалась на узлах
    for (let z = 0; z < 10; z++) for (let i = 1; i < P.length - 1; i++) { P[i].cx = (P[i - 1].cx + P[i].cx * 2 + P[i + 1].cx) / 4; P[i].cy = (P[i - 1].cy + P[i].cy * 2 + P[i + 1].cy) / 4; }
    let m = -1e9, zn = 1, vsp = false; ymax = []; for (const p of P) { m = Math.max(m, p.y); ymax.push(m); if (p.r > 1 && !vsp) { vsp = true; zn = p.cx * .22 + p.cy * .86 >= 0 ? 1 : -1; } if (p.r < .5) vsp = false; p.zn = zn; }
    dlina = s; V = new Float32Array(P.length * 6 * SH);
  }

  // форма ленты в эту секунду
  const X = [], W0 = [.24, .84, .48];
  function forma(t, gol, s0, s1) {
    for (let i = s0; i <= s1; i++) {
      const p = P[i], l = Math.hypot(p.cx, p.cy) || 1, tx = p.cx / l, ty = p.cy / l, a = (mob ? 4.5 : 8) * (p.r > 1 ? .5 : 1) + (vsyo ? 0 : (mob ? 16 : 30) * Math.exp(-(gol - p.s) / 170)), th = p.th - t * 1.15;
      const v1 = Math.sin(p.s * .0125 - t * 1.7) * a, v2 = Math.sin(p.s * .0177 - t * 2.15 + 1) * a * 1.5, c = Math.cos(th) * p.r, q = Math.sin(th) * p.r;
      const o = X[i] || (X[i] = {}); o.x = p.x - ty * (c + v1); o.y = p.y + tx * (c + v1); o.z = p.z + q + v2; o.v = v1;
    }
    for (let i = s0; i <= s1; i++) {
      const p = P[i], a = X[Math.max(s0, i - 1)], b = X[Math.min(s1, i + 1)], o = X[i]; let x = b.x - a.x, y = b.y - a.y, z = b.z - a.z, l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
      const h = p.r * 3.065 / p.w, e = Math.max(0, Math.min(1, (h - .5) / 1.7)), k = e * e * (3 - 2 * e), f = Math.sin(p.s * .0061 - t * .8) * .34 * (1 - k); let wx = W0[0] * (1 - k) + p.cx * p.zn * k, wy = W0[1] * (1 - k) + p.cy * p.zn * k, wz = W0[2] * (1 - k);
      const d = wx * x + wy * y + wz * z; wx -= d * x; wy -= d * y; wz -= d * z; l = Math.hypot(wx, wy, wz) || 1;
      o.ax = wx / l; o.ay = wy / l; o.az = wz / l; o.tx = x; o.ty = y; o.tz = z; o.f = f;
    }
    // ткань не ломается резко: поворот ширины сглажен вдоль хода
    for (let n = 0; n < 2; n++) {
      const m = 9; let x = 0, y = 0, z = 0; for (let i = s0; i <= s1; i++) { const o = X[i]; o.bx = x += o.ax; o.by = y += o.ay; o.bz = z += o.az; }
      for (let i = s0; i <= s1; i++) { const a = X[Math.max(s0, i - m)], b = X[Math.min(s1, i + m)], o = X[i]; o.qx = b.bx - a.bx; o.qy = b.by - a.by; o.qz = b.bz - a.bz; }
      for (let i = s0; i <= s1; i++) { const o = X[i], l = Math.hypot(o.qx, o.qy, o.qz) || 1; o.ax = o.qx / l; o.ay = o.qy / l; o.az = o.qz / l; }
    }
    for (let i = s0; i <= s1; i++) {
      const o = X[i], x = o.tx, y = o.ty, z = o.tz, f = o.f; let wx = o.ax, wy = o.ay, wz = o.az; const d = wx * x + wy * y + wz * z; wx -= d * x; wy -= d * y; wz -= d * z; const l = Math.hypot(wx, wy, wz) || 1; wx /= l; wy /= l; wz /= l;
      let nx = y * wz - z * wy, ny = z * wx - x * wz, nz = x * wy - y * wx; const c = Math.cos(f), q = Math.sin(f);
      const ux = wx * c + nx * q, uy = wy * c + ny * q, uz = wz * c + nz * q; o.nx = nx * c - wx * q; o.ny = ny * c - wy * q; o.nz = nz * c - wz * q; o.wx = ux; o.wy = uy; o.wz = uz;
    }
  }
  function setka(s0, s1, tenj) {
    let n = 0; const v = V, k = tenj ? .86 : .5;
    const tochka = tenj ? (i, u) => { // тень мягкая и ровная: по середине пути, шириной с видимую полосу
      const p = P[i], o = X[i], l = Math.hypot(p.cx, p.cy) || 1, a = -p.cy / l, b = p.cx / l, g = (u - .5) * 2 * (p.w * (.3 + .55 * Math.abs(o.wx * a + o.wy * b)) * Math.max(0, 1 - p.r / 20) + Math.min(1, p.r / 20) * (p.r + p.w * .55)), v0 = Math.max(0, p.z + 60); v[n++] = p.x + o.v * a + a * g + 6 + v0 * .07; v[n++] = p.y + o.v * b + b * g + 12 + v0 * .16; v[n++] = 0; v[n++] = u; v[n++] = p.s; for (let j = 0; j < 6; j++) v[n++] = 0;
    } : (i, u) => { const p = P[i], o = X[i], g = (u - .5) * 2 * k * p.w, dx = tenj ? 6 + Math.max(0, o.z + 60) * .07 : 0, dy = tenj ? 12 + Math.max(0, o.z + 60) * .16 : 0; v[n++] = o.x + o.wx * g + dx; v[n++] = o.y + o.wy * g + dy; v[n++] = o.z + o.wz * g; v[n++] = u; v[n++] = p.s; v[n++] = o.nx; v[n++] = o.ny; v[n++] = o.nz; v[n++] = o.tx; v[n++] = o.ty; v[n++] = o.tz; };
    for (let i = s0; i < s1; i++) { tochka(i, 0); tochka(i, 1); tochka(i + 1, 0); tochka(i + 1, 0); tochka(i, 1); tochka(i + 1, 1); }
    gl.bufferData(gl.ARRAY_BUFFER, v.subarray(0, n), gl.DYNAMIC_DRAW); return n / SH;
  }
  const chisto = () => { gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); };
  const risuj = (n, sloj, ten) => { gl.uniform1f(U.sloj, sloj); gl.uniform1f(U.ten, ten); if (ten) gl.disable(gl.DEPTH_TEST); else gl.enable(gl.DEPTH_TEST); gl.drawArrays(gl.TRIANGLES, 0, n); };

  // рисуем только видимую полосу раздела с запасом: высокие разделы не тормозят телефон
  function razdel(q, t, gol, ves) {
    const { x, w, h } = q.r, W = Math.round(w * dpr), H = Math.round(h * dpr); if (!W || !H) return;
    for (const c of [q.zad, q.pered]) if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    const zap = innerHeight * .3, v0 = ves ? 0 : Math.max(0, Math.floor((scrollY - zap - q.r.y) * dpr)), v1 = ves ? H : Math.min(H, Math.ceil((scrollY + innerHeight + zap - q.r.y) * dpr)), A = v1 - v0; if (A < 2) return;
    const y = q.r.y + v0 / dpr, hh = A / dpr;
    let a = -1, b = -1; for (let i = 0; i < P.length && P[i].s <= gol; i++) { const p = P[i], z = p.r + 140; if (p.y > y - z && p.y < y + hh + z) { if (a < 0) a = i; b = i; } }
    const Z = q.zad.getContext('2d'), R = q.pered.getContext('2d'); Z.clearRect(0, v0, W, A); R.clearRect(0, v0, W, A); if (b - a < 2) return;
    if (gl3.width < W || gl3.height < A) { gl3.width = Math.max(gl3.width, W); gl3.height = Math.max(gl3.height, A); }
    gl.viewport(0, gl3.height - A, W, A); gl.uniform4f(U.o, x, y, 2 / w, 2 / hh);
    forma(t, gol, a, b); const kop = (c) => c.drawImage(gl3, 0, 0, W, A, 0, v0, W, A);
    chisto(); risuj(setka(a, b, true), 0, .2); kop(Z);
    if (q.teni.length) { // тень ленты на людях и фотографиях: только по их контуру
      const e = q.teni[0], m = mesto(e); kop(R); R.save(); R.beginPath(); R.rect(0, v0, W, A); R.clip(); R.globalCompositeOperation = 'destination-in';
      if (e.complete && e.naturalWidth) R.drawImage(e, (m.x - x) * dpr, (m.y - q.r.y) * dpr, m.w * dpr, m.h * dpr); else { R.globalCompositeOperation = 'source-over'; R.clearRect(0, v0, W, A); } R.restore();
    }
    const n = setka(a, b, false); chisto(); risuj(n, -1, 0); kop(Z); chisto(); risuj(n, 1, 0); kop(R);
  }

  let t0 = 0, posl = 0, start = 0, medl = 0, cherez = false, chet = false;
  const vidno = (q, z = 80) => q.r.y < scrollY + innerHeight + z && q.r.y + q.r.h > scrollY - z;
  function kadr(now) {
    requestAnimationFrame(kadr); if (!posl) { posl = start = now; } const dt = Math.min(.05, (now - posl) / 1000), syroj = now - posl; posl = now; t0 += dt;
    if (!vsyo) { // лента летит за прокруткой и назад не втягивается
      const Y = scrollY + innerHeight * (scrollY < 40 ? 1.02 : .9), dno = scrollY + innerHeight > html.scrollHeight - 40; let i = P.length - 1; if (!dno) { let l = 0, r = P.length - 1; while (l < r) { const m = (l + r + 1) >> 1; if (ymax[m] <= Y) l = m; else r = m - 1; } i = l; }
      const c = P[i].s + 200; if (c > golova) golova += Math.min((c - golova) * (1 - Math.exp(-dt * 2.1)), dt * (mob ? 820 : 1350));
    }
    if (cherez && (chet = !chet)) return; // слабый телефон: лента через кадр, прокрутка остаётся плавной
    for (const q of S) if (vidno(q)) razdel(q, t0 + 2, vsyo ? 1e9 : golova); else if (!vsyo && !vidno(q, innerHeight * 1.5) && q.zad.width > 1) q.zad.width = q.pered.width = 1;
    if (now - start > 2500 && syroj > 34) { if (++medl > 30) { medl = 0; if (dpr > 1.5) dpr = 1.5; else if (dpr > 1 && !cherez) cherez = true; else if (dpr > 1) dpr = 1; else cherez = true; } } else if (medl > 0) medl--;
    html.classList.add('lenta-zhivaya');
  }
  const odin = () => { for (const q of S) razdel(q, 2.6, 1e9, true); html.classList.add('lenta-zhivaya'); };
  let sh0 = 0, zhd; const zanovo = () => { const w = innerWidth, h = html.scrollHeight; if (w === sh0 && Math.abs(h - vys) < 3) return; sh0 = w; vys = h; put(); if (tiho) odin(); }; let vys = 0;
  addEventListener('resize', () => { clearTimeout(zhd); zhd = setTimeout(zanovo, 120); });
  const kart = document.getElementById('devochki');
  Promise.all([kart.decode().catch(() => 0), document.fonts.ready]).then(() => { zanovo(); if (!tiho) requestAnimationFrame(kadr); new ResizeObserver(() => { clearTimeout(zhd); zhd = setTimeout(zanovo, 120); }).observe(document.body); });
  addEventListener('load', () => { if (tiho) setTimeout(() => { put(); odin(); }, 60); });
  for (const i of document.images) i.addEventListener('load', () => { if (tiho && P.length) odin(); });
  // для снимков: вся лента сразу
  window.lentaVsya = () => { put(); vsyo = true; for (const q of S) razdel(q, t0 + 2, 1e9, true); return S.length; };
})();
