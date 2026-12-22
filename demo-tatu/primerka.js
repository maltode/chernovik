// Примерка тату: своя маленькая графика на WebGL2, без библиотек.
// Рука это настоящее фото. Поверх лежит полоса-сетка: s идёт вдоль руки, t вокруг неё, всё в сантиметрах.
// Поэтому эскиз сам загибается за край руки и поворачивает вместе с локтем.
(() => {
  const lerp = (a, b, t) => a + (b - a) * t, cl = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------- форма тела: перевод «точка на фото» <-> «место на коже» ---------- */
  class Telo {
    constructor(p, W, H, ploskoe) { Object.assign(this, { L: p.L, R: p.R, s: p.s, w: p.w, W, H, ploskoe: !!ploskoe }); this.n = p.s.length; this.dl = p.s.at(-1); }
    static ploskoe(W, H, sm) { const k = sm / W; return new Telo({ L: [[0, 0], [0, H]], R: [[W, 0], [W, H]], s: [0, H * k], w: [sm, sm] }, W, H, true); }
    sech(s) { let i = 0; while (i < this.n - 2 && this.s[i + 1] < s) i++; const f = cl((s - this.s[i]) / (this.s[i + 1] - this.s[i]), 0, 1), m = (A, j) => lerp(A[i][j], A[i + 1][j], f);
      return { l: [m(this.L, 0), m(this.L, 1)], r: [m(this.R, 0), m(this.R, 1)], w: lerp(this.w[i], this.w[i + 1], f) }; }
    vXY(s, t) { const q = this.sech(s), x = this.ploskoe ? cl(2 * t / q.w, -1, 1) : Math.sin(cl(2 * t / q.w, -Math.PI / 2, Math.PI / 2)); return [(q.l[0] + q.r[0]) / 2 + (q.r[0] - q.l[0]) / 2 * x, (q.l[1] + q.r[1]) / 2 + (q.r[1] - q.l[1]) / 2 * x]; }
    ugol(s) { const a = this.vXY(cl(s - .8, 0, this.dl), 0), b = this.vXY(cl(s + .8, 0, this.dl), 0); return Math.atan2(b[1] - a[1], b[0] - a[0]) - Math.PI / 2; }
    masht(s) { const q = this.sech(s); return Math.hypot(q.r[0] - q.l[0], q.r[1] - q.l[1]) / q.w; }                     // точек фото в сантиметре
    vST(x, y) {
      let best = null; const d = i => { const [lx, ly] = this.L[i], [rx, ry] = this.R[i], dx = rx - lx, dy = ry - ly; return (dx * (y - ly) - dy * (x - lx)) / Math.hypot(dx, dy); };
      let a = d(0);
      if (a < 0) best = this._x(0, 0, x, y);
      for (let i = 0; i < this.n - 1; i++) { const b = d(i + 1); if (a >= 0 && b <= 0) { const q = this._x(i, a / (a - b || 1), x, y); if (!best || Math.abs(q.x) < Math.abs(best.x)) best = q; } a = b; }
      best ||= this._x(this.n - 2, 1, x, y);
      const x1 = cl(best.x, -1, 1); return { s: best.s, t: (this.ploskoe ? x1 : Math.asin(x1)) * best.w / 2, x: best.x, w: best.w };
    }
    _x(i, f, x, y) { const m = (A, j) => lerp(A[i][j], A[i + 1][j], f), lx = m(this.L, 0), ly = m(this.L, 1), rx = m(this.R, 0), ry = m(this.R, 1), dx = rx - lx, dy = ry - ly, W = Math.hypot(dx, dy);
      return { x: ((x - (lx + rx) / 2) * dx + (y - (ly + ry) / 2) * dy) / W / (W / 2), s: lerp(this.s[i], this.s[i + 1], f), w: lerp(this.w[i], this.w[i + 1], f) }; }
    setka(M = 28) { // вершины: x, y, s, t, x(-1..1)
      const v = [], ix = []; for (let i = 0; i < this.n; i++) for (let j = 0; j <= M; j++) { const f = (j / M - .5) * Math.PI, x = this.ploskoe ? j / M * 2 - 1 : Math.sin(f), t = (this.ploskoe ? x : f) * this.w[i] / 2, k = x * 1.0;
        v.push((this.L[i][0] + this.R[i][0]) / 2 + (this.R[i][0] - this.L[i][0]) / 2 * k, (this.L[i][1] + this.R[i][1]) / 2 + (this.R[i][1] - this.L[i][1]) / 2 * k, this.s[i], t, x); }
      for (let i = 0; i < this.n - 1; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + 1, c = a + M + 1, d = c + 1; ix.push(a, c, b, b, c, d); } return { v: new Float32Array(v), ix: new Uint16Array(ix) }; }
  }

  const VS = `#version 300 es
  in vec2 a;in vec2 st;in float x;uniform vec4 kam;uniform vec2 okno,cen,list;out vec2 uv,q;out float X;
  void main(){vec2 p=(a-kam.xy)*kam.z+cen;gl_Position=vec4(p.x/okno.x*2.-1.,1.-p.y/okno.y*2.,0,1);uv=a/list;q=st;X=x;}`;
  const FF = `#version 300 es
  precision highp float;in vec2 uv;uniform sampler2D foto;out vec4 o;void main(){o=texture(foto,uv);}`;
  const FT = `#version 300 es
  precision highp float;in vec2 uv,q;in float X;uniform sampler2D foto,esk,por,oreol;uniform vec4 mesto;uniform vec2 razm;uniform float T,nab,svet,blizko,del;out vec4 o;
  float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){
    vec4 f=texture(foto,uv);if(f.a<.004)discard;vec3 k=f.rgb/f.a;
    float z=n(q*26.)*.55+n(q*61.)*.45;k*=1.+(z-.5)*.11*blizko;
    vec2 d=vec2(q.y,q.x)-mesto.xy;d=vec2(d.x*mesto.z+d.y*mesto.w,-d.x*mesto.w+d.y*mesto.z);
    vec2 u=d/razm+.5;vec2 tr=vec2(textureSize(esk,0));vec2 gx=dFdx(u)*tr,gy=dFdy(u)*tr;float baz=.5*log2(max(max(dot(gx,gx),dot(gy,gy)),1e-6))-.25;
    if(all(greaterThan(u,vec2(-.02)))&&all(lessThan(u,vec2(1.02)))){
      float psm=tr.x/razm.x;                                        // точек эскиза в сантиметре
      float god=smoothstep(2.,3.,T),zaz=smoothstep(1.,2.,T);
      float sm=mix(mix(.004,.010,zaz),.046,god),rb=sm*psm,l=max(baz,log2(max(rb*.62,.5)));
      float c=0.,ves=0.;for(int i=0;i<13;i++){float r=sqrt(float(i)/12.),a=float(i)*2.39996;float w=exp(-r*r*1.4);c+=w*textureLod(esk,u+vec2(cos(a),sin(a))*r*rb*1.75/tr,l).r;ves+=w;}
      float kr=1.-c/ves;kr=clamp((kr-.03)*1.06,0.,1.);
      float zal=smoothstep(.40,.60,1.-textureLod(esk,u,log2(psm*.14)).r)*step(del,.99),pr=texture(por,u).r;pr=mix(pr*del,del+pr*(1.-del),zal);float gde=T>=.999?1.:smoothstep(pr-.02,pr+.012,nab*1.05-.02);
      float or=1.-texture(oreol,u).r,sv=(1.-smoothstep(1.05,1.7,T))*gde;                  // краснота вокруг свежей
      k=mix(k,k*vec3(1.05,.74,.70),clamp(or*1.7,0.,1.)*.62*sv);
      float zern=.86+.28*n(q*34.);
      vec3 traf=mix(k,k*vec3(.34,.26,.80)+vec3(.02,0.,.12),clamp(kr*zern,0.,1.)*.86*(1.-step(1.,T)));
      vec3 cv=mix(mix(vec3(.030,.030,.042),vec3(.070,.078,.100),zaz),vec3(.135,.185,.205),god);
      float sila=mix(mix(.965,.925,zaz),.84,god);
      vec3 tush=mix(k,cv+k*mix(.05,.13,max(zaz*.6,god)),clamp(kr*sila*mix(zern,1.,.55),0.,1.));
      k=mix(traf,tush,gde);
      float suh=smoothstep(1.12,1.4,T)*(1.-smoothstep(1.6,1.95,T));                       // подсохла и шелушится
      k=mix(k,k*.82+vec3(.19,.17,.16),suh*smoothstep(.52,.78,n(q*9.)*.6+n(q*23.)*.4)*clamp(or*2.2,0.,1.)*.75);
      float bl=pow(max(0.,1.-abs(X-svet)*1.7),5.)*.30*sv*clamp(or*2.4,0.,1.);k+=bl*vec3(1.,.98,.94)*(.55+.45*n(q*vec2(5.,16.)));
    }
    o=vec4(clamp(k,0.,1.)*f.a,f.a);}`;

  class Risovalka {
    constructor(holst) {
      const gl = this.gl = holst.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' }); if (!gl) throw Error('нет WebGL2');
      this.h = holst; const pr = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const q = gl.createShader(t); gl.shaderSource(q, s); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(q)); gl.attachShader(p, q); }
        gl.bindAttribLocation(p, 0, 'a'); gl.bindAttribLocation(p, 1, 'st'); gl.bindAttribLocation(p, 2, 'x'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); const u = {}; for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } return { p, u }; };
      this.pf = pr(VS, FF); this.pt = pr(VS, FT); this.tx = {}; this.vf = gl.createBuffer(); this.vt = gl.createBuffer(); this.vi = gl.createBuffer(); this.kadrov = 0;
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    }
    tekst(imya, src, mip) { const gl = this.gl, t = this.tx[imya] ||= gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); if (mip) gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE); }
    telo(t) { const gl = this.gl, m = t.setka(); this.t = t; this.nI = m.ix.length; gl.bindBuffer(gl.ARRAY_BUFFER, this.vf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 0, 0, 0, t.W, 0, 0, 0, 0, 0, t.H, 0, 0, 0, t.W, t.H, 0, 0, 0]), gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.vt); gl.bufferData(gl.ARRAY_BUFFER, m.v, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.vi); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.ix, gl.STATIC_DRAW); }
    // k: {x,y,z,cx,cy} камера в css-точках; e: {s,t,ug,w,h}; T: 0 трафарет, 1 готово, 2 зажило, 3 десять лет
    kadr(W, H, dpr, k, e, T, svet = .25) {
      const gl = this.gl, w = Math.round(W * dpr), h = Math.round(H * dpr); if (this.h.width !== w || this.h.height !== h) { this.h.width = w; this.h.height = h; } this.kadrov++;
      gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      const at = b => { gl.bindBuffer(gl.ARRAY_BUFFER, b); [[0, 2, 0], [1, 2, 8], [2, 1, 16]].forEach(([i, n, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 20, o); }); };
      const ob = u => { gl.uniform4f(u.kam, k.x, k.y, k.z, 0); gl.uniform2f(u.okno, W, H); gl.uniform2f(u.cen, k.cx, k.cy); gl.uniform2f(u.list, this.t.W, this.t.H); }, tk = (i, n, u) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, this.tx[n]); gl.uniform1i(u, i); };
      gl.useProgram(this.pf.p); ob(this.pf.u); tk(0, 'foto', this.pf.u.foto); at(this.vf); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (!e || !this.tx.esk) return; const u = this.pt.u; gl.disable(gl.BLEND); gl.useProgram(this.pt.p); ob(u); ['foto', 'esk', 'por', 'oreol'].forEach((n, i) => tk(i, n, u[n]));
      gl.uniform4f(u.mesto, e.t, e.s, Math.cos(e.ug), Math.sin(e.ug)); gl.uniform2f(u.razm, e.w, e.h); gl.uniform1f(u.T, T); gl.uniform1f(u.nab, Math.min(1, T)); gl.uniform1f(u.svet, svet); gl.uniform1f(u.del, e.del || 1); gl.uniform1f(u.blizko, cl((k.z * dpr - .9) * .9, .5, 1));
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.vi); at(this.vt); gl.drawElements(gl.TRIANGLES, this.nI, gl.UNSIGNED_SHORT, 0);
    }
  }
  window.Telo = Telo; window.Risovalka = Risovalka;
})();
