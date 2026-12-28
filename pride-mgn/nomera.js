// Стартовые номера из живой ткани: висят на рейке за два зажима, качаются от сквозняка и от руки
(function () {
  'use strict';
  var tiho = matchMedia('(prefers-reduced-motion:reduce)').matches, RX = 10, RY = 12, lev = new Image(), VID = { kr: ['#D0202A', '#fff', '#A80F19', '#fff'], zh: ['#F4F2EC', '#17171A', '#FFC91F', '#17171A'], ch: ['#1E1E22', '#fff', '#D0202A', '#fff'], kb: ['#F4F2EC', '#D0202A', '#D0202A', '#fff'], zp: ['#FFC91F', '#17171A', '#17171A', '#FFC91F'], bk: ['#F4F2EC', '#17171A', '#17171A', '#fff'], vy: ['#FBFAF7', '#C9181F', '#17171A', '#fff'] };
  // рисунок на ткани: майка-накидка с вырезами, полоса с названием, цифра, лев
  function risunok(a) {
    var c = document.createElement('canvas'), W = 512, H = 655, x, V = VID[a.dataset.v], t = a.dataset.t, n = a.dataset.n, p = a.dataset.p; c.width = W; c.height = H; x = c.getContext('2d');
    x.beginPath(); x.moveTo(66, 4); x.lineTo(176, 4); x.bezierCurveTo(184, 92, 210, 118, 256, 118); x.bezierCurveTo(302, 118, 328, 92, 336, 4); x.lineTo(446, 4); x.bezierCurveTo(452, 100, 470, 150, 506, 186); x.lineTo(500, 640); x.quadraticCurveTo(256, 658, 12, 640); x.lineTo(6, 186); x.bezierCurveTo(42, 150, 60, 100, 66, 4); x.closePath(); x.save(); x.clip();
    x.fillStyle = V[0]; x.fillRect(0, 0, W, H); x.fillStyle = V[2]; x.fillRect(0, 186, W, 94);
    x.globalAlpha = .05; x.fillStyle = '#000'; for (var i = 0; i < H; i += 4) x.fillRect(0, i, W, 1.5); for (i = 0; i < W; i += 4) x.fillRect(i, 0, 1.5, H); x.globalAlpha = 1;
    x.lineWidth = 16; x.strokeStyle = V[2]; x.stroke(); x.textAlign = 'center'; x.textBaseline = 'middle';
    function st(s, y, r, m, f) { x.font = '800 ' + r + 'px Ex, Arial, sans-serif'; while (x.measureText(s).width > m) x.font = '800 ' + (r -= 2) + 'px Ex, Arial, sans-serif'; x.fillStyle = f; x.fillText(s, 252, y); }
    st(t, 235, t.length > 12 ? 60 : 66, 452, V[3]);
    if (n) { st(n, 408, 240, 440, V[1]); st(p, 532, 56, 430, V[1]); x.fillStyle = V[1]; }
    var lw = n ? 34 : 150, lh = lw * 1.58, ly = n ? 572 : 306, ko = document.createElement('canvas'), k = ko.getContext('2d'); ko.width = lw * 2; ko.height = lh * 2; k.drawImage(lev, 0, 0, lw * 2, lh * 2); k.globalCompositeOperation = 'source-in'; k.fillStyle = V[1]; k.fillRect(0, 0, lw * 2, lh * 2);
    if (n) { x.drawImage(ko, 158, ly, lw, lh); x.font = '800 42px Ex'; x.textAlign = 'left'; x.fillText('PRIDE', 206, ly + 29); } else { x.drawImage(ko, 256 - lw / 2, ly, lw, lh); st('PRIDE', 592, 52, 400, V[1]); }
    x.restore(); return c;
  }
  function Stena(holst, el) {
    var g = holst.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true }); if (!g) return null;
    function sh(t, s) { var o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); return o; }
    var pr = g.createProgram(); g.attachShader(pr, sh(g.VERTEX_SHADER, 'attribute vec4 p;attribute vec3 u;uniform vec4 r;varying vec3 v;void main(){v=u;gl_Position=vec4((p.x+r.z)/r.x*2.-1.,1.-(p.y+r.w)/r.y*2.,-p.z*.001,1.);}'));
    g.attachShader(pr, sh(g.FRAGMENT_SHADER, 'precision mediump float;varying vec3 v;uniform sampler2D t;uniform float ten;void main(){vec4 c=texture2D(t,v.xy);if(ten>0.){gl_FragColor=vec4(.10,.08,.06,1.)*c.a*ten;return;}float s=v.z;vec3 q=c.rgb*min(s,1.)+c.a*max(s-1.,0.)*.55;gl_FragColor=vec4(q,c.a);}'));
    g.linkProgram(pr); g.useProgram(pr); var ap = g.getAttribLocation(pr, 'p'), au = g.getAttribLocation(pr, 'u'), ur = g.getUniformLocation(pr, 'r'), ut = g.getUniformLocation(pr, 'ten'); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.enableVertexAttribArray(ap); g.enableVertexAttribArray(au);
    var IX = [], n1 = RX + 1; for (var j = 0; j < RY; j++) for (var i = 0; i < RX; i++) { var q = j * n1 + i; IX.push(q, q + 1, q + n1, q + 1, q + n1 + 1, q + n1); } g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ELEMENT_ARRAY_BUFFER, new Uint16Array(IX), g.STATIC_DRAW);
    var W = 0, H = 0, M = [], vidno = true, ruka = null, vr = 0, posl = 0, buf = g.createBuffer(), D = new Float32Array(n1 * (RY + 1) * 7);
    function tex(o) { g.bindTexture(g.TEXTURE_2D, o.t = o.t || g.createTexture()); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, risunok(o.a)); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); }
    function razmer() {
      var r = holst.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1), b = M; W = r.width; H = r.height; holst.width = W * dpr; holst.height = H * dpr; g.viewport(0, 0, holst.width, holst.height); M = [];
      el.forEach(function (a, m) { var k = a.getBoundingClientRect(); if (!k.width) return; var o = { a: a, X: k.left - r.left, Y: k.top - r.top, w: k.width, h: k.height, P: [], m: m }; for (var j = 0; j <= RY; j++) for (var i = 0; i <= RX; i++) { var X = o.X + i / RX * o.w, Y = o.Y + j / RY * o.h; o.P.push([X, Y, 0, X, Y, tiho ? 0 : -(j / RY) * (2 + Math.random() * 2), j === 0 && (i === 2 || i === 3 || i === 7 || i === 8)]); } var st = b.filter(function (z) { return z.a === a; })[0]; if (st) o.t = st.t; tex(o); M.push(o); });
    }
    function shag(t) {
      M.forEach(function (o) {
        var P = o.P, dx = o.w / RX, dy = o.h / RY, dg = Math.hypot(dx, dy), k = o.w / 170, por = 1 + 2.4 * Math.exp(-vr * .9);
        for (var i = 0; i < P.length; i++) { var p = P[i]; if (p[6]) continue; var f = (p[1] - o.Y) / o.h, v = (Math.sin(t * 1.3 + o.m * 1.9 + f * 2.6 + p[0] * .012) * .62 + Math.sin(t * 2.7 + o.m * .8 + p[0] * .03 + f * 4) * .38) * .125 * k * por * f, vx = (p[0] - p[3]) * .985, vy = (p[1] - p[4]) * .985, vz = (p[2] - p[5]) * .975;
          if (ruka) { var d = Math.hypot(p[0] - ruka[0], p[1] - ruka[1]), R = o.w * .5; if (d < R) { d = 1 - d / R; vx += ruka[2] * .11 * d; vy += ruka[3] * .06 * d; vz -= d * .5 * k * Math.min(1, Math.hypot(ruka[2], ruka[3]) * .2 + .15); } }
          p[3] = p[0]; p[4] = p[1]; p[5] = p[2]; p[0] += vx; p[1] += vy + .16 * k; p[2] += vz + v; if (p[2] < -4) p[2] = -4 + (p[2] + 4) * .2; }
        for (var it = 0; it < 7; it++) for (var j = 0; j <= RY; j++) for (i = 0; i <= RX; i++) { var a = j * n1 + i; if (i < RX) svyaz(P[a], P[a + 1], dx); if (j < RY) svyaz(P[a], P[a + n1], dy); if (i < RX && j < RY) { svyaz(P[a], P[a + n1 + 1], dg); svyaz(P[a + 1], P[a + n1], dg); } if (i < RX - 1) ne_uzhe(P[a], P[a + 2], dx * 1.88); }
      }); if (ruka) { ruka[2] *= .8; ruka[3] *= .8; }
    }
    // не даём ткани складываться так, чтобы пропадали цифры
    function ne_uzhe(a, b, L) { if (Math.hypot(b[0] - a[0], b[1] - a[1]) < L) { var y = b[1] - a[1], k = (L - Math.hypot(b[0] - a[0], y)) * .3; if (!a[6]) a[0] -= k; if (!b[6]) b[0] += k; } }
    function svyaz(a, b, L) { var x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2], d = Math.sqrt(x * x + y * y + z * z) || 1, k = (d - L) / d; if (a[6] && b[6]) return; if (a[6]) { b[0] -= x * k; b[1] -= y * k; b[2] -= z * k; } else if (b[6]) { a[0] += x * k; a[1] += y * k; a[2] += z * k; } else { k *= .5; a[0] += x * k; a[1] += y * k; a[2] += z * k; b[0] -= x * k; b[1] -= y * k; b[2] -= z * k; } }
    function ris() {
      g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.bindBuffer(g.ARRAY_BUFFER, buf); g.vertexAttribPointer(ap, 4, g.FLOAT, false, 28, 0); g.vertexAttribPointer(au, 3, g.FLOAT, false, 28, 16);
      M.forEach(function (o) {
        var P = o.P, cx = o.X + o.w / 2, cy = o.Y + o.h / 2, q = 0;
        for (var j = 0; j <= RY; j++) for (var i = 0; i <= RX; i++) { var p = P[j * n1 + i], l = P[j * n1 + Math.max(0, i - 1)], r = P[j * n1 + Math.min(RX, i + 1)], u = P[Math.max(0, j - 1) * n1 + i], d = P[Math.min(RY, j + 1) * n1 + i], ax = r[0] - l[0], ay = r[1] - l[1], az = r[2] - l[2], bx = d[0] - u[0], by = d[1] - u[1], bz = d[2] - u[2], nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx, nn = Math.hypot(nx, ny, nz) || 1, s = .5 + .52 * (nx * -.55 + ny * -.45 + nz * .95) / nn, z = 1 + p[2] / 900; D[q++] = cx + (p[0] - cx) * z; D[q++] = cy + (p[1] - cy) * z; D[q++] = p[2]; D[q++] = 1; D[q++] = i / RX; D[q++] = j / RY; D[q++] = s; }
        g.bufferData(g.ARRAY_BUFFER, D, g.DYNAMIC_DRAW); g.bindTexture(g.TEXTURE_2D, o.t); g.uniform1f(ut, .075); for (i = 0; i < 6; i++) { var e = .03 + i * .011; g.uniform4f(ur, W, H, o.w * e, o.w * (e * 1.25)); g.drawElements(g.TRIANGLES, IX.length, g.UNSIGNED_SHORT, 0); } g.uniform1f(ut, 0); g.uniform4f(ur, W, H, 0, 0); g.drawElements(g.TRIANGLES, IX.length, g.UNSIGNED_SHORT, 0);
      });
    }
    function kadr(t) { if (vidno && !tiho) { var dt = Math.min(.05, (t - posl) / 1000 || .016); posl = t; vr += dt; for (var i = 0, n = dt > .024 ? 2 : 1; i < n; i++) shag(t / 1000 + i * .016); ris(); } if (!tiho) requestAnimationFrame(kadr); }
    var pole = holst.parentNode, pb = null; pole.addEventListener('pointermove', function (e) { var r = holst.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; ruka = [x, y, pb ? Math.max(-26, Math.min(26, x - pb[0])) : 0, pb ? Math.max(-26, Math.min(26, y - pb[1])) : 0]; pb = [x, y]; }); ['pointerleave', 'pointerup', 'pointercancel'].forEach(function (s) { pole.addEventListener(s, function () { ruka = pb = null; }); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (z) { vidno = z[0].isIntersecting; }).observe(holst);
    razmer(); if (tiho) { ris(); } else requestAnimationFrame(kadr); var sh0 = innerWidth; addEventListener('resize', function () { if (innerWidth === sh0) return; sh0 = innerWidth; razmer(); if (tiho) ris(); });
    return { novyj: function (a) { M.forEach(function (o) { if (o.a === a) { tex(o); if (!tiho) o.P.forEach(function (p, i) { if (!p[6]) p[5] = p[2] - Math.sin(i % n1 / RX * 3.1) * 2.2; }); } }); if (tiho) ris(); }, zanovo: function () { razmer(); if (tiho) ris(); }, M: function () { return M; } };
  }
  var S1, S2, moj = document.getElementById('moj'), vash = document.querySelector('.ver [data-v=vy]');
  function start() {
    S1 = Stena(document.getElementById('tkan'), [].slice.call(document.querySelectorAll('.ver a'))); S2 = Stena(document.getElementById('tkan2'), [moj]);
    if (!S1) { document.documentElement.classList.add('net-gl'); document.querySelectorAll('.ver a,.mv a').forEach(function (a) { a.style.backgroundImage = 'url(' + risunok(a).toDataURL() + ')'; }); }
    window.NOM = [S1, S2]; document.documentElement.classList.add('gotov');
  }
  function obn(a) { if (S1) (a === moj ? S2 : S1).novyj(a); else a.style.backgroundImage = 'url(' + risunok(a).toDataURL() + ')'; }
  Promise.all([document.fonts.load('800 60px Ex', 'Номер'), document.fonts.load('800 60px Ex', 'PRIDE 300'), new Promise(function (r) { lev.onload = lev.onerror = r; lev.src = 'lev.png'; })]).then(start, start);

  // Свой номер: цифра показывает дни до даты, всё собирается в сообщение
  var V = {}, im = document.getElementById('imya'), da = document.getElementById('data'), kg = document.getElementById('kogda'), $ = function (i) { return document.getElementById(i); };
  function sutki(d) { var n = new Date(); return Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(n.getFullYear(), n.getMonth(), n.getDate())) / 864e5); }
  function dnej(n) { var a = n % 10, b = n % 100; return a === 1 && b !== 11 ? 'день' : a > 1 && a < 5 && (b < 12 || b > 14) ? 'дня' : 'дней'; }
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function sob(risuem) {
    var i = im.value.trim(), c = V.cel, n = 0; if (c && c.dataset.t && da.value) { var m = da.value.split('-'); n = sutki(new Date(+m[0], m[1] - 1, +m[2])); }
    var est = n > 0 && n < 1000, s = 'Антон, здравствуйте!' + (i ? ' Меня зовут ' + i + '.' : '') + ' Хочу ' + (V.kuda ? 'на ' + V.kuda.dataset.t : 'на первую тренировку') + (c && c.dataset.t ? ', готовлюсь к ' + c.dataset.t + (est ? ', осталось ' + n + ' ' + dnej(n) : '') : '') + '. Когда можно прийти?';
    $('soob').textContent = s; $('vwa').href = 'https://wa.me/79634781622?text=' + encodeURIComponent(s); $('vtg').href = 'https://t.me/Anton_Teterev_CrossFit_MGN?text=' + encodeURIComponent(s);
    var t = i || (est ? 'Мой старт' : 'Первая'), nn = est ? String(n) : '1', p = est ? dnej(n) + ' ' + c.dataset.d : 'тренировка'; if (i && !est) p = 'первая тренировка';
    if (moj.dataset.t !== t || moj.dataset.n !== nn || moj.dataset.p !== p) { moj.dataset.t = t; moj.dataset.n = nn; moj.dataset.p = p; moj.setAttribute('aria-label', 'Ваш номер: ' + t + ', ' + nn + ' ' + p); if (risuem) { obn(moj); if (i || est) { vash.dataset.t = t; vash.dataset.n = nn; vash.dataset.p = p; obn(vash); } } }
  }
  document.querySelectorAll('#nomer fieldset').forEach(function (f) { f.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; f.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); V[f.dataset.k] = b; if (f.dataset.k === 'cel') { kg.hidden = !b.dataset.t; var d = new Date(); if (b.dataset.t === 'лету') { d = new Date(d.getFullYear() + (d.getMonth() > 4 ? 1 : 0), 5, 1); } else d.setDate(d.getDate() + 30); if (b.dataset.t) da.value = iso(d); } sob(true); }); });
  im.addEventListener('input', function () { sob(true); }); da.addEventListener('input', function () { sob(true); }); var zv = new Date(); zv.setDate(zv.getDate() + 1); da.min = iso(zv); sob(false);
})();
