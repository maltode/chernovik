/* Фонарь по капоту: настоящее фото, царапины загораются кольцами вокруг света, как в жизни.
   WebGL, без библиотек. Рисует только когда что-то меняется, в покое не работает. */
(function () {
  'use strict';
  // места на снимке, доли от 0 до 1 (снимок квадратный)
  var KUZOV = [[0, 0], [.47, 0], [.55, .035], [.7, .1], [.88, .212], [.975, .268], [.992, .3], [.985, .35], [.945, .455], [.8, .705], [.7, .88], [.625, 1], [0, 1]];
  var SHCHEL = [[.892, .212], [.884, .23], [.827, .27], [.786, .31], [.75, .35], [.704, .4], [.659, .45], [.614, .5], [.571, .55], [.528, .6], [.485, .65], [.443, .7], [.401, .75], [.359, .8], [.317, .85], [.275, .9], [.234, .95], [.205, .985], [.18, 1.0]]; // стык капота и крыла
  var GLUBOKAYA = [[.43, .37], [.455, .43], [.468, .49], [.472, .535]];

  var VSH = 'attribute vec2 a;varying vec2 v;uniform vec4 k;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5)*k.zw+k.xy;gl_Position=vec4(a,0.,1.);}';
  var FSH = [
    'precision highp float;varying vec2 v;',
    'uniform sampler2D foto,cars,maska,pol;uniform vec2 L;uniform vec3 kr;uniform float svet,sila,bl;',
    // один слой царапин: в цвете текстуры лежит направление каждой черты
    'vec2 sloj(vec2 uv,float ug,vec2 n,vec2 n2,float uzk){',
    ' float c=cos(ug),s=sin(ug);vec2 q=mat2(c,s,-s,c)*uv;vec2 z=texture2D(cars,q).rg*2.-1.;float d=length(z);if(d<.06)return vec2(0.);',
    ' float t=.5*atan(z.y,z.x)-ug;vec2 e=normalize(vec2(cos(t),sin(t)*1.45));',
    ' return vec2(pow(1.-min(1.,abs(dot(e,n))),uzk),pow(1.-min(1.,abs(dot(e,n2))),uzk))*d;}',
    'void main(){',
    ' vec3 f=texture2D(foto,v).rgb;float l=dot(f,vec3(.35,.45,.2));vec3 m=texture2D(maska,v).rgb;float p=texture2D(pol,v).r;',
    ' // крыло стоит под другим углом: свет на стыке ломается',
    ' float shch=clamp(4.*m.b*(1.-m.b),0.,1.);vec2 L2=L+m.b*vec2(.017,-.012);',
    ' vec2 q=(v-L2)*vec2(1.,1.45);float r=length(q);vec2 n=q/max(r,.001);',
    // краска: свой цвет, тени и блики от снимка
    ' float bli=smoothstep(.24,.72,l);float dif=l/(l*.55+.105);',
    ' vec3 kuz=mix(kr*(.1+dif*.95),vec3(l*1.04),bli);',
    ' vec3 fon=vec3(l)*vec3(1.02,1.04,1.06)*1.15;',
    ' float pyatno=svet*(.55*exp(-r*r*9.)+.22*exp(-r*2.6))*(1.-1.1*min(.55,dot(kr,vec3(.33))));',
    ' kuz+=kr*pyatno*(.5+dif*.7);fon*=1.+svet*1.1*exp(-r*r*10.);',
    // царапины
    ' float zam=(1.-p);float spad=exp(-r*4.6)*1.25*(1.-.55*exp(-r*r*700.));',
    ' vec2 w=(v-vec2(.178,.908))*vec2(1.,1.45);float r2=length(w);vec2 n2=w/max(r2,.001);', // вторая лампа, она на самом снимке
    ' vec2 g2=sloj(v*1.3,0.,n,n2,15.)+.95*sloj(v*2.+.37,1.1,n,n2,17.)+.8*sloj(v*2.9+.71,2.3,n,n2,20.);float g=g2.x;',
    ' float car=(g*spad*6.4+g2.y*exp(-r2*8.)*4.4*smoothstep(.05,.1,r2))*zam*sila*(1.-shch);car*=.7+.3*min(car,1.5);',
    ' float glub=m.g*(.1+1.5*exp(-r*3.2));',
    // отражение лампы: резкое на гладком лаке, мутное на затёртом
    ' float o=length((v-L2)*vec2(1.,1.5));',
    ' float yad=smoothstep(mix(.055,.066,zam),mix(.036,.03,zam),o);',
    ' float mut=exp(-o*o*260.)*mix(.5,.8,zam)+exp(-o*8.)*mix(.05,.2,zam);',
    ' float lam=svet*(yad+mut*(1.-yad))*(1.-.85*shch);',
    ' vec3 b=vec3(1.,.985,.95);',
    // зерно металлика рядом со светом
    ' vec2 kl=floor(v*760.);float h=fract(sin(dot(kl,vec2(12.9898,78.233)))*43758.5453);kuz+=(kr*.7+.3)*step(.86,h)*(h-.86)*1.7*exp(-r*r*16.)*svet;',
    ' kuz+=mix(kr*2.4+.2,b,clamp(car*1.3,0.,1.))*car*svet*bl+b*glub*svet*bl;kuz=mix(kuz,b,clamp(lam,0.,1.)*.97);',
    ' vec3 c=mix(fon,kuz,m.r);gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(.94)),1.);}'
  ].join('\n');

  function tekCar() { // черты в случайных направлениях, цвет = направление
    var c = document.createElement('canvas'), N = c.width = c.height = 1024, x = c.getContext('2d'), z = 7;
    function R() { z = (z * 16807) % 2147483647; return z / 2147483647; }
    x.fillStyle = 'rgb(128,128,0)'; x.fillRect(0, 0, N, N); x.lineCap = 'round';
    for (var i = 0; i < 6200; i++) {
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
  function tekMaska() {
    var c = document.createElement('canvas'), N = c.width = c.height = 1024, x = c.getContext('2d');
    x.fillStyle = '#000'; x.fillRect(0, 0, N, N); x.filter = 'blur(2px)'; x.fillStyle = '#f00';
    x.beginPath(); KUZOV.forEach(function (p, i) { x[i ? 'lineTo' : 'moveTo'](p[0] * N, p[1] * N); }); x.closePath(); x.fill();
    x.globalCompositeOperation = 'lighter'; x.fillStyle = '#00f'; x.beginPath(); SHCHEL.concat([[.19, 1.05], [1.1, 1.05], [1.1, .1]]).forEach(function (p, i) { x[i ? 'lineTo' : 'moveTo'](p[0] * N, p[1] * N); }); x.closePath(); x.fill();
    x.filter = 'none'; x.globalCompositeOperation = 'lighter'; x.lineCap = 'round'; x.strokeStyle = '#0f0'; x.lineWidth = 1.5;
    var G = GLUBOKAYA, pr = G[0]; // глубокая: рваная, к концам тоньше
    for (var i = 1; i <= 40; i++) {
      var t = i / 40, o = 1 - t, b = [0, 1].map(function (k) { return o * o * o * G[0][k] + 3 * o * o * t * G[1][k] + 3 * o * t * t * G[2][k] + t * t * t * G[3][k]; });
      x.globalAlpha = (.35 + .65 * Math.abs(Math.sin(i * 2.7))) * Math.min(1, t * 6, o * 4 + .1); x.lineWidth = .8 + .9 * Math.sin(t * 3.14);
      x.beginPath(); x.moveTo(pr[0] * N, pr[1] * N); x.lineTo(b[0] * N, b[1] * N); x.stroke(); pr = b;
    }
    return c;
  }

  window.Fonar = function (cv, opc) {
    var gl = null; try { gl = cv.getContext('webgl', { alpha: false, antialias: false, preserveDrawingBuffer: !!opc.snimok }); } catch (e) { }
    if (!gl) return null;
    function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }
    var pr = gl.createProgram();
    try { gl.attachShader(pr, sh(gl.VERTEX_SHADER, VSH)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FSH)); gl.linkProgram(pr); } catch (e) { return null; }
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); var A = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(A); gl.vertexAttribPointer(A, 2, gl.FLOAT, false, 0, 0);
    var U = {}; ['k', 'L', 'kr', 'svet', 'sila', 'bl', 'foto', 'cars', 'maska', 'pol'].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });
    function tek(i, src, povtor, mip) {
      var t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src);
      var w = povtor ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); if (mip) gl.generateMipmap(gl.TEXTURE_2D);
      return t;
    }
    // фото любого размера кладём в холст 1024 (так работает на старых телефонах)
    var f = document.createElement('canvas'); f.width = f.height = 1024; f.getContext('2d').drawImage(opc.foto, 0, 0, 1024, 1024);
    tek(0, f, false, true); var mk = tekMaska(); tek(1, tekCar(), true, true); tek(2, mk, false, true);
    // полировка: сетка 128 на 128, доля снятого в каждой клетке
    var N = 128, P = new Uint8Array(N * N * 3), md = mk.getContext('2d').getImageData(0, 0, 1024, 1024).data, V = new Float32Array(N * N), vs = 0, i, j;
    var kadr = [0, 0, 1, 1];
    function ves() { // считаем только видимый лак
      vs = 0; for (j = 0; j < N; j++) for (i = 0; i < N; i++) { var u = (i + .5) / N, w = (j + .5) / N, o = md[((Math.floor(w * 1024) * 1024 + Math.floor(u * 1024)) * 4)] / 255; o = (u > kadr[0] && u < kadr[0] + kadr[2] && w > kadr[1] && w < kadr[1] + kadr[3]) ? o : 0; V[j * N + i] = o; vs += o; }
    }
    var tp = gl.createTexture(), polGryaz = true; gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, tp);
    ['S', 'T'].forEach(function (s) { gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_WRAP_' + s], gl.CLAMP_TO_EDGE); }); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    [['foto', 0], ['cars', 1], ['maska', 2], ['pol', 3]].forEach(function (t) { gl.uniform1i(U[t[0]], t[1]); });

    var S = { x: .34, y: .62, cx: .34, cy: .62, kr: [.05, .3, .32], ck: [.05, .3, .32], svet: 1, cs: 1, sila: 1, bl: 1, vse: 0 }, id = 0, risov = 0;
    function razmer() {
      var r = cv.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2), w = Math.max(2, Math.round(r.width * d)), h = Math.max(2, Math.round(r.height * d));
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      gl.viewport(0, 0, w, h); var a = w / h;
      kadr = a > 1 ? [0, (1 - 1 / a) * .55, 1, 1 / a] : [(1 - a) * .28, 0, a, 1]; gl.uniform4fv(U.k, kadr); ves(); nado();
    }
    function kadrRis() {
      id = 0; var e = .26, dv = 0;
      [['x', 'cx'], ['y', 'cy'], ['svet', 'cs']].forEach(function (p) { var d = S[p[1]] - S[p[0]]; if (Math.abs(d) > .0006) { S[p[0]] += d * (opc.srazu ? 1 : e); dv = 1; } else S[p[0]] = S[p[1]]; });
      for (var q = 0; q < 3; q++) { var d2 = S.ck[q] - S.kr[q]; if (Math.abs(d2) > .002) { S.kr[q] += d2 * (opc.srazu ? 1 : .16); dv = 1; } else S.kr[q] = S.ck[q]; }
      if (S.vse) { for (var t = 0; t < P.length; t++) P[t] = Math.min(255, P[t] + 14); polGryaz = true; dv = 1; if (--S.vse === 0) { P.fill(255); soob(); } }
      if (polGryaz) { gl.activeTexture(gl.TEXTURE3); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, N, N, 0, gl.RGB, gl.UNSIGNED_BYTE, P); polGryaz = false; }
      gl.uniform2f(U.L, S.x, S.y); gl.uniform3fv(U.kr, S.kr); gl.uniform1f(U.svet, S.svet); gl.uniform1f(U.sila, S.sila); gl.uniform1f(U.bl, S.bl);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); risov++; if (dv) nado();
    }
    function nado() { if (!id) id = requestAnimationFrame(kadrRis); }
    function dolya() { var s = 0; for (var t = 0; t < V.length; t++) s += V[t] * P[t * 3]; return vs ? s / 255 / vs : 0; }
    function soob() { if (opc.naPol) opc.naPol(dolya()); }
    var api = {
      razmer: razmer, dolya: dolya, sost: S, skolko: function () { return risov; },
      svet: function (u, w) { S.cx = Math.max(-.02, Math.min(1.02, u)); S.cy = Math.max(-.02, Math.min(1.02, w)); nado(); },
      vKadr: function (px, py) { var r = cv.getBoundingClientRect(); return [kadr[0] + (px - r.left) / r.width * kadr[2], kadr[1] + (py - r.top) / r.height * kadr[3], kadr[2] / r.width]; },
      naEkran: function () { var r = cv.getBoundingClientRect(); return [(S.cx - kadr[0]) / kadr[2] * r.width, (S.cy - kadr[1]) / kadr[3] * r.height]; },
      cvet: function (rgb, sila) { S.ck = rgb.slice(); S.bl = sila; nado(); },
      teret: function (u, w, R, sila) { // круг полировальной машинки
        var a = Math.max(0, Math.floor((u - R) * N)), b = Math.min(N - 1, Math.ceil((u + R) * N)), c = Math.max(0, Math.floor((w - R) * N)), d = Math.min(N - 1, Math.ceil((w + R) * N));
        for (var y = c; y <= d; y++) for (var x = a; x <= b; x++) { var e = Math.hypot((x + .5) / N - u, ((y + .5) / N - w)) / R; if (e > 1) continue; var k = (y * N + x) * 3, v = Math.min(255, P[k] + 255 * sila * Math.min(1, (1 - e) * 2.6)); P[k] = P[k + 1] = P[k + 2] = v; }
        polGryaz = true; nado(); soob();
      },
      vsyo: function () { S.vse = 19; nado(); },
      zanovo: function () { P.fill(0); S.vse = 0; polGryaz = true; nado(); soob(); }
    };
    cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); if (opc.propal) opc.propal(); });
    razmer(); if ('ResizeObserver' in window) new ResizeObserver(razmer).observe(cv); else addEventListener('resize', razmer);
    return api;
  };
})();
