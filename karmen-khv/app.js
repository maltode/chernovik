// Бахрома шали: висит с края раздела, качается сама и от прокрутки
(function () {
  'use strict';
  var tiho = matchMedia('(prefers-reduced-motion:reduce)').matches, B = [], y0 = scrollY, sk = 0, was = 0;
  document.querySelectorAll('.bah').forEach(function (c) { B.push({ c: c, x: c.getContext('2d'), v: false, a: 0, s: 0 }); });
  function razmer() { var d = Math.min(2, devicePixelRatio || 1); B.forEach(function (b) { b.w = b.c.clientWidth; b.h = b.c.clientHeight; b.c.width = b.w * d; b.c.height = b.h * d; b.x.setTransform(d, 0, 0, d, 0, 0); ris(b, 0); }); }
  function ris(b, t) {
    var x = b.x, w = b.w, h = b.h, shag = w < 700 ? 3.6 : 5; x.clearRect(0, 0, w, h); x.fillStyle = x.strokeStyle = b.c.dataset.c; x.fillRect(0, 0, w, 4); x.lineCap = 'round'; x.lineWidth = w < 700 ? 1.1 : 1.5;
    // сетка узлов под краем, как у настоящего мантона, и длинные нити
    var u = h * .2; x.beginPath();
    for (var i = -shag * 4; i < w + shag * 4; i += shag * 4) { x.moveTo(i, 2); x.lineTo(i + shag * 2, u); x.lineTo(i + shag * 4, 2); }
    x.stroke(); x.beginPath();
    for (var k = 0, p = 0; p < w + shag; p += shag, k++) {
      var g = Math.round(p / (shag * 4)) * shag * 4, uz = g + shag * 2, L = h * (.82 + .1 * Math.sin(k * 1.7) + .05 * Math.sin(k * 5.3)), m = (Math.sin(t * 1.25 + p * .011) * 9 + Math.sin(t * 2.1 + p * .023) * 4) * h / 130 + b.a;
      x.moveTo(uz + (p - uz) * .3, u * .92); x.quadraticCurveTo(p, h * .5, p + m, L);
    }
    x.stroke();
  }
  function kadr(t) {
    var dt = Math.min(.05, (t - was) / 1000 || 0), y = scrollY; was = t; sk = sk * .8 + (y - y0) * .2; y0 = y;
    B.forEach(function (b) { b.s += ((Math.max(-60, Math.min(60, sk * 2.2)) - b.a) * 30 - b.s * 4) * dt; b.a += b.s * dt; if (b.v) ris(b, t / 1000); });
    requestAnimationFrame(kadr);
  }
  razmer(); addEventListener('resize', razmer);
  if (!tiho) { if ('IntersectionObserver' in window) { var o = new IntersectionObserver(function (z) { z.forEach(function (e) { B.forEach(function (b) { if (b.c === e.target) b.v = e.isIntersecting; }); }); }); B.forEach(function (b) { o.observe(b.c); }); } else B.forEach(function (b) { b.v = true; }); requestAnimationFrame(kadr); }

  // Шаль на первом экране: бахрома на снимке развевается, лицо и руки стоят на месте. Нет WebGL: остаётся фото
  (function () {
    var c = document.getElementById('shal'), im = document.querySelector('.per img'), gl = !tiho && c.getContext('webgl', { alpha: false, antialias: false }); if (!gl) return;
    var VS = 'attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
    var FS = 'precision highp float;varying vec2 u;uniform sampler2D k;uniform vec2 o,s;uniform float t,a;' +
      'void main(){vec2 q=o+u*s;float d1=352.-q.x,d2=dot(q-vec2(372.,440.),vec2(-.316,-.949));float d=max(d1,d2);' +
      'float m=smoothstep(6.,330.,d)*smoothstep(1300.,1190.,q.x);' +
      'vec2 w=vec2(sin(q.y*.0125-t*2.1+q.x*.004)+.5*sin(q.y*.027-t*3.3),cos(q.x*.0115-t*1.9+q.y*.003)+.5*cos(q.x*.024+t*2.9));' +
      'vec2 b=q-w*m*a*30.;gl_FragColor=texture2D(k,clamp((b-o)/s,.001,.999));}';
    function sh(v, x) { var e = gl.createShader(v); gl.shaderSource(e, x); gl.compileShader(e); return gl.getShaderParameter(e, gl.COMPILE_STATUS) ? e : null; }
    var pr = gl.createProgram(), A = sh(gl.VERTEX_SHADER, VS), Z = sh(gl.FRAGMENT_SHADER, FS); if (!A || !Z) return;
    gl.attachShader(pr, A); gl.attachShader(pr, Z); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return; gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'p'); gl.linkProgram(pr); gl.useProgram(pr); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(function (x) { gl.texParameteri(gl.TEXTURE_2D, x[0], x[1]); });
    var L = {}; ['o', 's', 't', 'a'].forEach(function (x) { L[x] = gl.getUniformLocation(pr, x); });
    var bylo = '', vid1 = true, sila = 1.5, tt = 0, pre = 0, raz = 1;
    function kart() { if (!im.complete || !im.naturalWidth || im.currentSrc === bylo) return; bylo = im.currentSrc; var m = /geroi-m/.test(bylo); raz = m ? 1.5 : 1.15; c.width = im.naturalWidth; c.height = im.naturalHeight; gl.viewport(0, 0, c.width, c.height); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); gl.uniform2f(L.o, m ? 290 : 0, m ? 60 : 0); gl.uniform2f(L.s, m ? 950 : 1335, m ? 901 : 961); }
    im.addEventListener('load', kart); kart();
    // от прокрутки и от руки ткань взлетает сильнее
    function tolk(x) { sila = Math.min(2.1, sila + x); } addEventListener('scroll', function () { tolk(.05); }, { passive: true }); document.querySelector('.per').addEventListener('pointermove', function () { tolk(.03); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (z) { vid1 = z[0].isIntersecting; }).observe(c);
    (function k(n) { var dt = Math.min(.05, (n - pre) / 1000 || 0); pre = n; sila += (1 - sila) * dt * .9; tt += dt * (.75 + sila * .35); if (vid1 && bylo) { gl.uniform1f(L.t, tt); gl.uniform1f(L.a, sila * raz); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); c.classList.add('est'); } requestAnimationFrame(k); })(0);
  })();

  var V = [].slice.call(document.querySelectorAll('video'));
  function igrat(v) { v.muted = v.id !== 'urok' || !zvukOn; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  var zvukOn = false, u = document.getElementById('urok'), kz = document.getElementById('zvuk');
  if (!tiho) { if ('IntersectionObserver' in window) { var ov = new IntersectionObserver(function (z) { z.forEach(function (e) { if (e.isIntersecting) igrat(e.target); else e.target.pause(); }); }, { threshold: .05 }); V.forEach(function (v) { ov.observe(v); }); } else V.forEach(igrat); }
  else V.forEach(function (v) { v.controls = true; });
  kz.addEventListener('click', function () { zvukOn = !zvukOn; kz.setAttribute('aria-pressed', zvukOn); kz.textContent = zvukOn ? 'Выключить звук' : 'Включить звук'; if (zvukOn) u.currentTime = 0; igrat(u); });

  // Горошины: моменты и сила ударов сняты с записи урока, волна идёт от туфель
  var UD = [[.2, .84], [.68, .63], [1.63, .73], [2.1, .89], [2.59, .86], [3.55, .82], [4.02, .84], [4.47, .75], [5.39, .44], [6.12, .72], [6.6, .72], [6.99, .74], [7.28, .65]];
  var g = document.getElementById('gor'), G = g.getContext('2d'), gw, gh, vid = false, ox, oy, pr = [];
  function rg() { var d = Math.min(2, devicePixelRatio || 1); gw = g.clientWidth; gh = g.clientHeight; g.width = gw * d; g.height = gh * d; G.setTransform(d, 0, 0, d, 0, 0); var a = g.getBoundingClientRect(), b = u.getBoundingClientRect(); ox = b.left - a.left + b.width / 2; oy = b.top - a.top + b.height * .85; pr = [].map.call(document.querySelectorAll('.rt h2,.rt p,.rt button'), function (e) { var q = document.createRange(); q.selectNodeContents(e); if (e.tagName === 'BUTTON') q.selectNode(e); q = q.getBoundingClientRect(); return [q.left - a.left - 20, q.top - a.top - 14, q.right - a.left + 20, q.bottom - a.top + 14]; }); rgor(); }
  function rgor() {
    var s = gw < 900 ? 58 : 92, t = u.currentTime, r0 = s * .2, y, x, k = 0; G.clearRect(0, 0, gw, gh); G.fillStyle = '#17181C'; G.beginPath();
    for (y = s * .4; y < gh + s; y += s * .62, k++) for (x = k % 2 ? 0 : s / 2; x < gw + s; x += s) {
      if (pr.some(function (q) { return x > q[0] - r0 && x < q[2] + r0 && y > q[1] - r0 && y < q[3] + r0; })) continue;
      var l = Math.sqrt((x - ox) * (x - ox) + (y - oy) * (y - oy)), e = 0;
      for (var i = 0; i < UD.length; i++) { var z = t - UD[i][0] - l / 4200; if (z > 0 && z < .6) e = Math.max(e, UD[i][1] * Math.exp(-z * 8)); }
      var r = r0 * (1 + e * 1.05); G.moveTo(x + r, y - e * 5); G.arc(x, y - e * 5, r, 0, 7);
    }
    G.fill();
  }
  function kg() { if (vid) rgor(); requestAnimationFrame(kg); }
  rg(); addEventListener('resize', rg); addEventListener('load', rg);
  if (!tiho) { if ('IntersectionObserver' in window) new IntersectionObserver(function (z) { vid = z[0].isIntersecting; if (vid) rg(); }).observe(g); else vid = true; requestAnimationFrame(kg); }

  // «Станцевали раз, два, три»: строки зажигаются по очереди
  var r = document.getElementById('raz'), P = r.children, n = 0;
  if (!tiho) { r.classList.add('zh'); P[0].classList.add('on'); setInterval(function () { n = (n + 1) % 4; for (var i = 0; i < 3; i++) P[i].classList.toggle('on', n === 3 || i === n); }, 1700); }

  var so = document.getElementById('soob'), a = document.getElementById('otpr'), f = document.querySelector('fieldset');
  function vyb(b) { f.querySelectorAll('button').forEach(function (y) { y.setAttribute('aria-pressed', y === b); }); var k = b.dataset.t, x = 'Здравствуйте, Марина! Хочу на бесплатный пробный урок фламенко.' + (k ? ' Мечтаю танцевать ' + k + '.' : '') + ' Когда можно прийти?'; so.textContent = x; a.href = 'https://t.me/Marisha_khv?text=' + encodeURIComponent(x); }
  document.addEventListener('click', function (e) { var b = e.target.closest('[data-v]'); if (b) vyb(f.querySelector('[data-v="' + b.dataset.v + '"]')); });
  vyb(f.querySelector('button'));
})();
