/* Тушь: холст закрашен чёрным, рисунок процарапан. Палец работает гребёнкой игл и снимает тушь до цвета. */
(function () {
  var verh = document.getElementById('verh'), c = document.getElementById('tush'), x = c.getContext('2d'), cv = document.getElementById('cvet'), sh = document.getElementById('shtrih'), zag = document.getElementById('zag'), W, H, d, bylo = [], tut = null;
  function mesto(im) { var w = im.clientWidth, h = im.clientHeight, k = Math.max(w / im.naturalWidth, h / im.naturalHeight), p = getComputedStyle(im).objectPosition.split(' ').map(parseFloat); return [(w - im.naturalWidth * k) * p[0] / 100, (h - im.naturalHeight * k) * p[1] / 100, im.naturalWidth * k, im.naturalHeight * k, w, h]; }
  function tush() {
    W = verh.clientWidth; H = verh.clientHeight; d = Math.min(devicePixelRatio || 1, 1.75); c.width = W * d; c.height = H * d; x.setTransform(d, 0, 0, d, 0, 0);
    x.globalCompositeOperation = 'source-over'; x.fillStyle = '#0b0a0c'; x.fillRect(0, 0, W, H); var m = mesto(sh); x.save(); x.beginPath(); x.rect(0, 0, m[4], m[5]); x.clip(); x.drawImage(sh, m[0], m[1], m[2], m[3]); x.restore();
    if (innerWidth <= 760) { var g = x.createLinearGradient(0, m[5] * .74, 0, m[5]); g.addColorStop(0, 'rgba(11,10,12,0)'); g.addColorStop(1, '#0b0a0c'); x.fillStyle = g; x.fillRect(0, m[5] * .74, W, m[5]); }
    verh.classList.add('gotovo'); bylo.forEach(function (s) { cherta(s[0] * W, s[1] * H, s[2] * W, s[3] * H, s[4]); });
  }
  // гребёнка: полтора десятка игл разной толщины, каждая чуть гуляет
  function cherta(ax, ay, bx, by, shir) { x.globalCompositeOperation = 'destination-out'; x.lineCap = 'round'; x.strokeStyle = '#000'; var dl = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / dl, ny = (bx - ax) / dl, n = 17;
    for (var i = 0; i < n; i++) { var o = (i / (n - 1) - .5) * shir + (Math.sin(i * 12.9 + ax * .05) * 2.6), v = Math.sin(i * 7.3 + ay * .03) * 2; x.lineWidth = .7 + Math.abs(Math.sin(i * 3.7)) * 3.4 * (1 - Math.abs(i / (n - 1) - .5) * .9); x.beginPath(); x.moveTo(ax + nx * o, ay + ny * o); x.lineTo(bx + nx * (o + v), by + ny * (o + v)); x.stroke(); } }
  function snyat(ax, ay, bx, by, s) { cherta(ax, ay, bx, by, s); if (bylo.length < 900) bylo.push([ax / W, ay / H, bx / W, by / H, s]); }
  // сам соскребает кусочек плеча, чтобы было видно, что под тушью цвет; верх полосы идёт по линии плеча
  function sam() { var m = mesto(sh), P = [], mob = innerWidth <= 760, x0 = mob ? .33 : .37, x1 = mob ? .54 : .64; for (var i = 0; i <= 13; i++) { var px = x0 + (x1 - x0) * i / 13, ve = .645 + Math.max(0, px - .38) * .95; P.push(i % 2 ? [m[0] + m[2] * (px + .03), m[1] + m[3] * ve] : [m[0] + m[2] * (px - .035), m[1] + m[3] * Math.min(1, ve + .30)]); }
    var k = 0, u = 0; function shag() { for (var j = 0; j < 2; j++) { var a = P[k], b = P[k + 1]; if (!b) return; var e = Math.min(1, u + .16); snyat(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e, innerWidth <= 760 ? 40 : 62); u = e; if (u >= 1) { u = 0; k++; } } if (tiho) shag(); else requestAnimationFrame(shag); } shag(); }
  function tochka(e) { var r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  c.addEventListener('pointerdown', function (e) { tut = tochka(e); }); c.addEventListener('pointermove', function (e) { var p = tochka(e); if (e.pointerType === 'mouse' || tut) { if (tut) snyat(tut[0], tut[1], p[0], p[1], e.pointerType === 'mouse' ? 58 : 44); tut = p; document.getElementById('podsk').classList.add('vse'); } });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) { c.addEventListener(n, function () { tut = null; }); });
  Promise.all([cv, sh].map(function (i) { return i.decode ? i.decode().catch(function () {}) : 0; })).then(function () { tush(); setTimeout(sam, tiho ? 0 : 900); });
  var tm; addEventListener('resize', function () { if (Math.abs(verh.clientWidth - W) < 1 && Math.abs(verh.clientHeight - H) < 90) return; clearTimeout(tm); tm = setTimeout(tush, 150); });
  // буквы: частая косая штриховка внутри контура, штрихи ложатся слева направо
  var FRAG = 'void main(){vec2 q=vec2(v.x,1.-v.y)*R;float a=-1.02;vec2 u=vec2(q.x*cos(a)-q.y*sin(a),q.x*sin(a)+q.y*cos(a));float sg=2.9+R.x*.0012;float w=(ns(vec2(u.x*.018,u.y*.35))-.5)*2.2+(ns(q*.02)-.5)*5.;float yy=(u.y+w)/sg;float id=floor(yy),f=fract(yy);' +
    'float to=.17+.20*h1(vec2(id,3.))+.10*ns(vec2(u.x*.05,id*3.1));float kr=(ns(vec2(id*7.,u.x*.09))-.5)*3.4;vec2 g=q+vec2(cos(-a),sin(-a)*-1.)*kr;float m=smoothstep(.35,.62,M(g));float hod=step(q.x+h1(vec2(id,9.))*R.x*.16,P*R.x*1.2);' +
    'float s=1.-smoothstep(to*.42,to*.42+.16,abs(f-.5)-.5+to);s=smoothstep(to-.16,to,.5-abs(f-.5)+.16);float ob=clamp((M(q)-B(q))*2.4,0.,1.);float k=max(m*s*hod,ob*.9*smoothstep(.4,.6,M(q))*step(q.x,P*R.x*1.2));gl_FragColor=vec4(vec3(.953,.937,.902)*k,k);}';
  Nadpis(zag, { pole: verh, frag: FRAG, max: 2, myagko: 2.4, start: tiho ? 1 : 0, gotov: function (a) { if (tiho) return; a.idti(function (dt) { a.P += dt * .72; if (a.P >= 1) { a.P = 1; return false; } }); } });
  var l = document.getElementById('list'), h = document.getElementById('hod'); h.addEventListener('input', function () { l.style.setProperty('--p', h.value + '%'); });
})();
