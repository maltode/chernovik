/* Живая надпись: берёт настоящий текст из заголовка, рисует его маской и освещает шейдером.
   Нет WebGL, «меньше движения» или нет скриптов: остаётся обычный заголовок со стилями CSS.
   Nadpis(заголовок, { frag, pole, kart, max, start, svet }) вернёт { P, L, risuy, idti } */
(function (w) {
  'use strict';
  var VS = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
  var HEAD = 'precision highp float;varying vec2 v;uniform vec2 R,L;uniform sampler2D T,S,K;uniform float t,P,D,W;uniform vec3 C;' +
    'float M(vec2 q){return texture2D(T,q/R).a;}float B(vec2 q){return texture2D(S,q/R).a;}' +
    'float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}' +
    'float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}' +
    'float fb(vec2 p){return ns(p)*.5+ns(p*2.1+7.)*.27+ns(p*4.3+3.)*.15+ns(p*8.7)*.08;}\n';
  w.tiho = w.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // текст заголовка по буквам: где браузер поставил букву, там её и рисуем (кернинг и переносы как на странице)
  function maska(el, kor, W, H, d, alfa) {
    var c = document.createElement('canvas'); c.width = Math.round(W * d); c.height = Math.round(H * d);
    var x = c.getContext('2d'); x.scale(d, d); x.fillStyle = '#fff'; x.globalAlpha = alfa || 1; // меньше 1: видно, где буквы заходят друг на друга x.textBaseline = 'alphabetic';
    var hod = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), n, r = document.createRange();
    while ((n = hod.nextNode())) {
      var cs = getComputedStyle(n.parentElement), s = n.data, up = cs.textTransform === 'uppercase';
      x.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
      var m = x.measureText('Н'), as = m.fontBoundingBoxAscent, ds = m.fontBoundingBoxDescent;
      for (var i = 0; i < s.length; i++) {
        if (/\s/.test(s[i])) continue;
        r.setStart(n, i); r.setEnd(n, i + 1); var q = r.getClientRects()[0]; if (!q) continue;
        x.fillText(up ? s[i].toUpperCase() : s[i], q.left - kor.left, q.top - kor.top + (q.height - as - ds) / 2 + as);
      }
    }
    return c;
  }
  function myagko(c, k, r) { // размытая копия без ctx.filter: он есть не во всех Safari
    var m = document.createElement('canvas'); m.width = Math.max(2, c.width / k | 0); m.height = Math.max(2, c.height / k | 0);
    var x = m.getContext('2d'), a = document.createElement('canvas'); a.width = m.width; a.height = m.height; var y = a.getContext('2d');
    y.drawImage(c, 0, 0, a.width, a.height);
    for (var p = 0; p < 2; p++) {
      x.clearRect(0, 0, m.width, m.height);
      for (var i = 0; i < 12; i++) { x.globalAlpha = 1 / (i + 1); var u = i / 12 * 6.283, q = r * (i % 2 ? 1 : .5); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1 / 7; x.drawImage(a, Math.cos(u) * q, Math.sin(u) * q); }
      y.clearRect(0, 0, a.width, a.height); y.globalAlpha = 1; y.drawImage(m, 0, 0);
    }
    return m;
  }

  w.Nadpis = function (el, o) {
    var pole = o.pole || el, cv, gl, U, api = { P: o.start == null ? 1 : o.start, L: [0, 0], C: o.cvet || [1, 1, 1], el: el, zhiv: false }, popytok = 0;
    function sh(k, s) { var q = gl.createShader(k); gl.shaderSource(q, s); gl.compileShader(q); return q; }
    // холст заводим заново, если видеокарта его отобрала (бывает на телефонах), но не больше трёх раз
    function holst() {
      popytok++; cv = api.cv = document.createElement('canvas'); cv.className = 'nadpis'; cv.setAttribute('aria-hidden', 'true'); tex.k = {}; U = {};
      try { gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' }); } catch (e) { gl = null; }
      if (!gl) { if (popytok < 3) setTimeout(snova, 700); return false; }
      var pr = gl.createProgram(), fs = sh(gl.FRAGMENT_SHADER, HEAD + o.frag); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, fs); gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { if (w.console && !gl.isContextLost()) console.warn('nadpis', gl.getShaderInfoLog(fs)); return false; }
      gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      var a = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
      'R L T S K t P D W C'.split(' ').forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });
      cv.addEventListener('webglcontextlost', function () { el.classList.remove('zhivaya'); api.zhiv = est = false; cv.remove(); gl = null; if (popytok < 3) setTimeout(snova, 700); });
      if (getComputedStyle(pole).position === 'static') pole.style.position = 'relative';
      pole.insertBefore(cv, pole.firstChild); if (karta) tex(2, karta, true); else if (!o.kart) { var z = document.createElement('canvas'); z.width = z.height = 2; tex(2, z); }
      return true;
    }
    function snova() { if (holst()) razmer(); }
    function tex(n, src, tile) { gl.activeTexture(gl.TEXTURE0 + n); if (!tex.k[n]) tex.k[n] = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex.k[n]);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
      var z = tile ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, z); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, z);
      if (tile) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); } else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); }
    var W, H, d, est = false, karta = null, vid = true, t0 = performance.now(), zhdu = 0;
    function razmer() {
      if (!gl) return;
      var pad = o.pad || 0, k = pole.getBoundingClientRect(); W = Math.round((pole.offsetWidth || k.width) + pad * 2); H = Math.round((pole.offsetHeight || k.height) + pad * 2); if (W < 4 || H < 4) return;
      d = Math.min(w.devicePixelRatio || 1, o.max || 2); if (W * H * d * d > 3.2e6) d = Math.max(.75, Math.sqrt(3.2e6 / W / H));
      cv.width = Math.round(W * d); cv.height = Math.round(H * d); cv.style.cssText = 'position:absolute;left:' + -pad + 'px;top:' + -pad + 'px;width:' + W + 'px;height:' + H + 'px;pointer-events:none';
      // поворот и наклон слоя мешают измерить буквы, на время замера их снимаем
      var sl = o.sloy, tr = sl && sl.style.transform; if (sl) sl.style.transform = 'none';
      k = pole.getBoundingClientRect(); var m = maska(el, { left: k.left - pad, top: k.top - pad }, W, H, d, o.alfa); if (sl) sl.style.transform = tr;
      tex(0, m); tex(1, myagko(m, 4, (o.myagko || 3) * d / 4)); est = true; api.W = W; api.H = H; if (o.razmer) o.razmer(api); risuy();
    }
    function risuy() {
      zhdu = 0; if (!gl || !est || o.kart && !karta || !vid) return; gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(U.R, W, H); gl.uniform2f(U.L, api.L[0], api.L[1]); gl.uniform1i(U.T, 0); gl.uniform1i(U.S, 1); gl.uniform1i(U.K, 2);
      gl.uniform1f(U.t, (performance.now() - t0) / 1000); gl.uniform1f(U.P, api.P); gl.uniform1f(U.D, d); gl.uniform1f(U.W, Math.min(1, W / 1000)); gl.uniform3f(U.C, api.C[0], api.C[1], api.C[2]);
      gl.drawArrays(gl.TRIANGLES, 0, 3); if (!api.zhiv) { api.zhiv = true; el.classList.add('zhivaya'); }
    }
    api.risuy = function () { if (!zhdu) zhdu = requestAnimationFrame(risuy); };
    api.zanovo = function () { razmer(); }; // позвать, если текст поменяли из скрипта
    // плавное движение: shag(сколько прошло, с) возвращает false, когда пора остановиться
    api.idti = function (shag) { if (api.idet) return; api.idet = true; var bylo = performance.now(), kadr = 0;
      (function f(n) { if (!vid || document.hidden) { api.idet = false; return; } if (++kadr % 2 === 0 || n - bylo > 30) { var dl = Math.min(.05, (n - bylo) / 1000); bylo = n; var zh = shag(dl); risuy(); if (zh === false) { api.idet = false; return; } } requestAnimationFrame(f); })(bylo); };
    holst();
    if (o.kart) { var im = new Image(); im.onload = function () { karta = im; if (gl) tex(2, im, true); api.risuy(); }; im.src = location.protocol === 'file:' && w.KART_FAJL || o.kart; /* с диска браузер не даёт картинку в шейдер, берём её из kart-fajl.js */ }
    var f = getComputedStyle(el), gotov = document.fonts && document.fonts.load ? document.fonts.load(f.fontWeight + ' 40px ' + f.fontFamily, el.textContent) : Promise.resolve();
    gotov.then(function () { razmer(); if (o.gotov) o.gotov(api); });
    var tm; new ResizeObserver(function () { if (Math.abs(pole.offsetWidth + 2 * (o.pad || 0) - W) < 1 && Math.abs(pole.offsetHeight + 2 * (o.pad || 0) - H) < 1) return; clearTimeout(tm); tm = setTimeout(razmer, 120); }).observe(pole);
    new IntersectionObserver(function (e) { vid = e[0].isIntersecting; if (vid) { api.risuy(); if (o.viden) o.viden(api); } }).observe(pole);
    return api;
  };
})(window);
