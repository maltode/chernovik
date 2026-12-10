// Фигура первого экрана: сфера из тёмного зелёного стекла (малахит, бутылочное) из 10 частей, каждая часть = роль ИИ-сотрудника,
// на каждой части её название (HTML-надписи, поставленные в 3D по той же камере, что и шейдер).
// Свой WebGL без библиотек: форма считается в шейдере лучами (raymarching), поэтому весь код ~20 КБ, а не 600 КБ three.js.
// Как живёт: медленно вращается и «дышит» швами, наклоняется к курсору, часть под курсором чуть приподнимается,
// выбранная роль поворачивает фигуру к тексту и выдвигает свою часть, её надпись выходит вперёд и светится.
// На телефоне рендер в меньшем разрешении и без теней; вне экрана и во фоновой вкладке рисование стоит.
// При «уменьшить движение» или без WebGL остаётся статичная картинка kadr.webp.
(function () {
  'use strict';

  var obertka = document.querySelector('[data-scena]');
  if (!obertka) return;
  var holst = obertka.querySelector('canvas');
  var blokRolej = document.querySelector('[data-roli]');
  var KADR = /[?&]kadr\b/.test(location.search);          // режим снимка статичной картинки
  var PROGRAMMNO = /[?&]sgl\b/.test(location.search);     // разрешить программный WebGL (только для скриншотов без видеокарты)
  var tikho = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!holst || (tikho.matches && !KADR)) return;

  var telefon = !KADR && (Math.min(screen.width, screen.height) < 700 || window.matchMedia('(pointer: coarse)').matches);
  var N = 10;
  var KAMERA = 3.8;            // расстояние камеры до центра фигуры
  var SDVIG_Y = 0.035;         // фигура чуть выше центра, чтобы под ней поместилась тень
  var PODJOM = 0.21;           // насколько выдвигается выбранная часть
  var V = norm([-0.45, 0.33, 0.83]);   // куда поворачивается выбранная часть: чуть вверх-влево, к тексту, но почти к нам (надпись читается)

  // ---------- маленькая математика ----------
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function norm(a) { var l = Math.sqrt(dot(a, a)) || 1; a[0] /= l; a[1] /= l; a[2] /= l; return a; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  // кватернионы [x, y, z, w]
  function qMul(a, b) {
    return [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
            a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
            a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
            a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
  }
  function qOs(os, ugol) { var s = Math.sin(ugol / 2); return [os[0] * s, os[1] * s, os[2] * s, Math.cos(ugol / 2)]; }
  function qNorm(q) { var l = Math.hypot(q[0], q[1], q[2], q[3]) || 1; return [q[0] / l, q[1] / l, q[2] / l, q[3] / l]; }
  function qSopr(q) { return [-q[0], -q[1], -q[2], q[3]]; }
  function qRot(q, v) {
    var u = [q[0], q[1], q[2]], t = cross(u, v);
    t = [2 * t[0], 2 * t[1], 2 * t[2]];
    var c = cross(u, t);
    return [v[0] + q[3] * t[0] + c[0], v[1] + q[3] * t[1] + c[1], v[2] + q[3] * t[2] + c[2]];
  }
  function qOtK(a, b) {   // кратчайший поворот вектора a в вектор b
    var d = dot(a, b);
    if (d < -0.9999) { var o = Math.abs(a[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0]; return qOs(norm(cross(a, o)), Math.PI); }
    var c = cross(a, b);
    return qNorm([c[0], c[1], c[2], 1 + d]);
  }
  function qSlerp(a, b, t) {
    var d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
    if (d < 0) { b = [-b[0], -b[1], -b[2], -b[3]]; d = -d; }
    if (d > 0.9995) return qNorm([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, a[3] + (b[3] - a[3]) * t]);
    var th = Math.acos(d), s = Math.sin(th), wa = Math.sin((1 - t) * th) / s, wb = Math.sin(t * th) / s;
    return [a[0] * wa + b[0] * wb, a[1] * wa + b[1] * wb, a[2] * wa + b[2] * wb, a[3] * wa + b[3] * wb];
  }
  function qMat(q) {   // столбцы матрицы поворота (объект -> мир) и обратной (мир -> объект)
    var x = q[0], y = q[1], z = q[2], w = q[3];
    var r00 = 1 - 2 * (y * y + z * z), r01 = 2 * (x * y - z * w), r02 = 2 * (x * z + y * w);
    var r10 = 2 * (x * y + z * w), r11 = 1 - 2 * (x * x + z * z), r12 = 2 * (y * z - x * w);
    var r20 = 2 * (x * z - y * w), r21 = 2 * (y * z + x * w), r22 = 1 - 2 * (x * x + y * y);
    return { R: [r00, r10, r20, r01, r11, r21, r02, r12, r22], I: [r00, r01, r02, r10, r11, r12, r20, r21, r22] };
  }

  // ---------- 10 центров частей: равномерно по сфере (задача Томсона), порядок обхода по соседству ----------
  function tochki() {
    var p = [], i, j, k;
    for (i = 0; i < N; i++) {
      var y = 1 - 2 * (i + 0.5) / N, r = Math.sqrt(1 - y * y), a = i * 2.39996323;
      p.push([Math.cos(a) * r, y, Math.sin(a) * r]);
    }
    for (var it = 0; it < 600; it++) {
      var f = [];
      for (i = 0; i < N; i++) f.push([0, 0, 0]);
      for (i = 0; i < N; i++) for (j = i + 1; j < N; j++) {
        var d = sub(p[i], p[j]), l2 = dot(d, d), s = 1 / (l2 * Math.sqrt(l2));
        for (k = 0; k < 3; k++) { f[i][k] += d[k] * s; f[j][k] -= d[k] * s; }
      }
      for (i = 0; i < N; i++) { for (k = 0; k < 3; k++) p[i][k] += f[i][k] * 0.008; norm(p[i]); }
    }
    var start = 0, luchshe = -9;
    for (i = 0; i < N; i++) { var o = p[i][1] * 0.4 + p[i][2]; if (o > luchshe) { luchshe = o; start = i; } }
    var put = [p[start]], ost = p.filter(function (_, n) { return n !== start; });
    while (ost.length) {
      var posl = put[put.length - 1], bi = 0, bd = -9;
      for (i = 0; i < ost.length; i++) { var dd = dot(ost[i], posl); if (dd > bd) { bd = dd; bi = i; } }
      put.push(ost.splice(bi, 1)[0]);
    }
    return put;
  }
  var S = tochki();

  // ---------- шейдер ----------
  function f3(v) { return 'vec3(' + v[0].toFixed(5) + ',' + v[1].toFixed(5) + ',' + v[2].toFixed(5) + ')'; }

  function tekstShejdera(kach) {
    var s = [];
    s.push('#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif');
    s.push('#define SHAGI ' + kach.shagi);
    s.push('#define AO ' + kach.ao);
    if (kach.teni) s.push('#define TENI');
    s.push('uniform vec2 uRes; uniform mat3 uR; uniform mat3 uI; uniform float uL[10];');
    s.push('uniform float uGlow; uniform float uOpen; uniform float uZ; uniform float uBob; uniform float uSdvig; uniform vec2 uSvet;');
    s.push('uniform vec3 uAcc; uniform vec3 uAccD;');
    s.push('const float RI = 0.80; const float RC = 0.755; const float G = 0.017; const float K = 0.032;');
    var k, j;
    for (k = 0; k < N; k++) s.push('const vec3 S' + k + ' = ' + f3(S[k]) + ';');
    s.push('float smax(float a, float b, float k){ float h = max(k - abs(a - b), 0.0) / k; return max(a, b) + h * h * k * 0.25; }');
    // для каждой части: расстояние до её граней-разрезов (плоскости через центр между соседними центрами)
    for (k = 0; k < N; k++) {
      var t = 'float c' + k + '(vec3 q){ float c = -1e3;';
      for (j = 0; j < N; j++) if (j !== k) t += 'c=max(c,dot(q,' + f3(norm(sub(S[j], S[k]))) + '));';
      s.push(t + ' return c + G; }');
    }
    // часть = кусок толстой скорлупы между RI и 1.0, края мягко скруглены
    s.push('float plitka(vec3 q, float c){ float r = length(q); float d = smax(r - 1.0, RI - r, 0.02); return smax(d, c, K); }');
    var sc = 'float sdf(vec3 p, out float id){ float a = -9.0, b = -9.0, c = -9.0, x;';
    // три ближайшие части по направлению, плюс приподнятые: остальные заведомо дальше
    for (k = 0; k < N; k++) sc += ' x = dot(p,S' + k + '); if (x > a) { c = b; b = a; a = x; } else if (x > b) { c = b; b = x; } else if (x > c) { c = x; }';
    sc += ' float d = length(p) - RC; id = 10.0; vec3 q; float t;';
    for (k = 0; k < N; k++) sc += ' if (dot(p,S' + k + ') >= c || uL[' + k + '] > 0.03) { q = p - S' + k + ' * uL[' + k + ']; t = plitka(q, c' + k + '(q)); if (t < d) { d = t; id = ' + k + '.0; } }';
    s.push(sc + ' return d; }');
    // насколько точка близко к краю своей части (0 на шве) и насколько часть выдвинута
    var kr = 'vec2 kraj(vec3 po, float id){ vec3 q;';
    for (k = 0; k < N; k++) kr += ' if (id < ' + k + '.5) { q = po - S' + k + ' * uL[' + k + ']; return vec2(c' + k + '(q), uL[' + k + ']); }';
    s.push(kr + ' return vec2(-1.0, 0.0); }');
    s.push(OSNOVA);
    return s.join('\n');
  }

  var OSNOVA = [
    'float sdf0(vec3 p){ float id; return sdf(p, id); }',
    'vec3 normal(vec3 p){ const vec2 e = vec2(0.0012, -0.0012);',
    '  return normalize(e.xyy * sdf0(p + e.xyy) + e.yyx * sdf0(p + e.yyx) + e.yxy * sdf0(p + e.yxy) + e.xxx * sdf0(p + e.xxx)); }',
    'float zatenenie(vec3 p, vec3 n){ float o = 0.0, w = 1.0;',
    '  for (int i = 1; i <= AO; i++) { float h = 0.025 + 0.065 * float(i); o += (h - sdf0(p + n * h)) * w; w *= 0.62; }',
    '  return clamp(1.0 - 2.3 * o, 0.0, 1.0); }',
    '#ifdef TENI',
    'float ten(vec3 p, vec3 l){ float r = 1.0, t = 0.02;',
    '  for (int i = 0; i < 24; i++) { float h = sdf0(p + l * t); r = min(r, 9.0 * h / t); t += clamp(h, 0.015, 0.18); if (r < 0.01 || t > 2.6) break; }',
    '  return clamp(r, 0.0, 1.0); }',
    '#endif',
    // тёмная зелёная студия: софтбокс сверху справа (выбранная часть смотрит влево, блик не ложится на её надпись),
    // узкая светлая полоса слева с мятным оттенком, контровой свет цвета акцента сзади (обводит силуэт)
    'vec3 studiya(vec3 r){',
    '  vec3 c = mix(vec3(0.006, 0.028, 0.019), vec3(0.045, 0.150, 0.100), smoothstep(-0.4, 0.6, r.y));',
    '  c += vec3(2.6, 2.85, 2.65) * smoothstep(0.935, 0.975, dot(r, normalize(vec3(0.55, 0.75, 0.38))));',
    '  c += vec3(0.20, 0.38, 0.29) * smoothstep(0.6, 0.95, dot(r, normalize(vec3(0.55, 0.75, 0.38))));',
    '  c += vec3(0.80, 1.30, 1.02) * smoothstep(0.07, 0.0, abs(r.x + 0.82)) * smoothstep(-0.25, 0.1, r.y) * smoothstep(0.85, 0.35, r.y);',
    '  c += uAcc * 0.9 * smoothstep(0.1, 0.9, dot(r, normalize(vec3(0.15, 0.25, -1.0))));',
    '  c += uAcc * 0.18 * smoothstep(-0.2, -0.8, r.y);',
    '  return c; }',
    'vec3 svet(vec3 po, float id, vec3 rd, float glow){',
    '  vec3 no = normal(po); vec3 n = uR * no;',
    '  float r = length(po); vec3 pn = po / r;',
    '  if (id > 9.5) {',   // ядро: светится, в середине почти белое
    '    float f = max(dot(n, -rd), 0.0);',
    '    return uAcc * (1.0 + 2.6 * pow(f, 2.5)) * uGlow + vec3(0.82, 1.0, 0.90) * pow(f, 8.0) * 0.9 * uGlow; }',
    '  vec3 L = normalize(vec3(0.5 + uSvet.x, 0.85 + uSvet.y, 0.55));',
    '  float ndl = dot(n, L);',
    '  float dif = clamp((ndl + 0.32) / 1.32, 0.0, 1.0);',
    '  float ao = zatenenie(po, no);',
    '  float sh = 1.0;',
    '#ifdef TENI',
    '  sh = ten(po + no * 0.004, uI * L);',
    '#endif',
    // тёмное зелёное стекло: своя краска глубокая, свет даёт ядро изнутри (кромки, стенки швов, изнанка) и отражения студии
    '  vec3 alb = vec3(0.005, 0.042, 0.026);',
    '  vec3 col = alb * (0.5 * ao + 1.3 * dif * mix(0.5, 1.0, sh));',
    '  float ndv = max(dot(n, -rd), 0.0);',
    '  vec2 kj = kraj(po, id);',
    '  float lic = smoothstep(0.75, 0.97, dot(no, pn));',   // лицевая сторона части
    '  float kromka = exp(kj.x * 24.0) * lic;',            // кромка у шва светится изнутри
    '  float k = exp(-(r - RC) * 7.5) * uGlow;',
    '  float vnutr = max(dot(no, -pn), 0.0);',          // изнанка поднятой части смотрит на ядро
    '  float stenka = 1.0 - abs(dot(no, pn));',         // стенки швов
    '  col += uAcc * k * (vnutr * 2.6 + stenka * 1.4) * 1.5;',
    '  col += uAcc * kromka * (0.7 + kj.y * 3.0) * uGlow;',
    '  col += uAcc * (0.012 + kj.y * 0.16) * lic * uGlow;',   // слабое свечение всей части, выдвинутой сильнее
    '  col += uAcc * glow * 0.35;',
    '  vec3 rr = reflect(rd, n);',
    // перелив тонкой плёнки по углу взгляда: от бирюзы к светлой хвое и обратно (без синего и фиолетового)
    '  vec3 plenka = mix(vec3(0.45, 0.95, 0.80), vec3(0.80, 0.98, 0.55), 0.5 + 0.5 * cos(6.2832 * (1.35 * (1.0 - ndv) + 0.52)));',
    '  vec3 ton = mix(vec3(1.0), mix(plenka, uAcc * 1.2, 0.35), 0.6);',
    '  float fr = 0.04 + 0.96 * pow(1.0 - ndv, 5.0);',
    '  vec3 otr = studiya(rr) * ton * mix(0.4, 1.0, ao);',
    '  col = mix(col, otr, clamp(fr * 0.92, 0.0, 1.0)) + otr * 0.035;',
    '  col += vec3(1.0) * pow(max(dot(rr, L), 0.0), 160.0) * 1.3 * sh;',
    '  return col; }',
    'vec3 tona(vec3 c){',   // мягкий потолок яркости, потом гамма
    '  c = max(c, 0.0); vec3 m = step(vec3(0.82), c);',
    '  c = mix(c, 0.82 + 0.18 * (1.0 - exp(-(c - 0.82) / 0.18)), m);',
    '  return pow(c, vec3(1.0 / 2.2)); }',
    'void main(){',
    '  float m = min(uRes.x, uRes.y);',
    '  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / m; uv.y += uSdvig;',
    '  vec3 ro = vec3(0.0, 0.0, 3.8);',
    '  vec3 rd = normalize(vec3(uv * uZ, -1.0));',
    '  vec3 oro = uI * (ro - vec3(0.0, uBob, 0.0)); vec3 ord = uI * rd;',
    '  float B = 1.0 + uOpen + 0.07;',
    '  float bb = dot(oro, ord), h = bb * bb - dot(oro, oro) + B * B;',
    '  vec4 obj = vec4(0.0); float glow = 0.0;',
    '  float pa = uZ / m;',
    '  if (h > 0.0) {',
    '    float sq = sqrt(h); float t = max(-bb - sq, 0.0), tk = -bb + sq;',
    '    float id = 0.0, d = 1.0, mn = 1e3, tm = t, idm = 0.0; bool hit = false;',
    '    for (int i = 0; i < SHAGI; i++) {',
    '      vec3 p = oro + ord * t;',
    '      d = sdf(p, id);',
    '      glow += exp(-max(length(p) - RC, 0.0) * 14.0) * d * 0.9;',
    '      float ug = d / t; if (ug < mn) { mn = ug; tm = t; idm = id; }',
    '      if (d < 0.0007 * t) { hit = true; break; }',
    '      t += d * 0.9;',
    '      if (t > tk) break;',
    '    }',
    '    glow *= uGlow;',
    '    if (hit) { obj = vec4(tona(svet(oro + ord * t, id, rd, glow)), 1.0); }',
    '    else if (mn < pa * 1.6) { float a = 1.0 - mn / (pa * 1.6); obj = vec4(tona(svet(oro + ord * tm, idm, rd, glow)) * a, a); }',
    '  }',
    // пол: под парящей фигурой мягкое пятно её света, ярче, когда часть выдвинута
    '  vec4 pol = vec4(0.0);',
    '  if (rd.y < 0.0) {',
    '    vec3 hp = ro + rd * ((-1.32 - ro.y) / rd.y);',
    '    float r2 = dot(hp.xz, hp.xz);',
    '    float sp = (0.10 * exp(-r2 * 1.5) + 0.06 * exp(-r2 * 6.0)) * (1.0 - uBob * 3.0) + uOpen * 0.30 * exp(-r2 * 2.4);',
    '    vec2 kr = min(gl_FragCoord.xy, uRes - gl_FragCoord.xy) / m;',
    '    float krai = smoothstep(0.0, 0.16, kr.x) * smoothstep(0.0, 0.10, kr.y);',
    '    sp = clamp(sp, 0.0, 1.0) * krai;',
    '    pol = vec4(uAccD * sp, sp * 0.8);',
    '  }',
    // свет ядра, вышедший наружу между частями
    '  float halo = clamp(glow * 0.35, 0.0, 0.6) * (1.0 - obj.a);',
    '  vec4 res = obj + pol * (1.0 - obj.a);',
    '  res.rgb += uAccD * halo; res.a = clamp(res.a + halo, 0.0, 1.0);',
    '  gl_FragColor = res;',
    '}'
  ].join('\n');

  var VERSH = 'attribute vec2 a; void main(){ gl_Position = vec4(a, 0.0, 1.0); }';

  // ---------- WebGL ----------
  var gl = null;
  try {
    gl = holst.getContext('webgl', {
      alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false,
      preserveDrawingBuffer: KADR, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: !(KADR || PROGRAMMNO)
    });
  } catch (e) { gl = null; }
  if (!gl) return;   // нет WebGL или только программный: остаётся картинка

  var KACH = KADR ? { shagi: 110, ao: 5, teni: true }
    : telefon ? { shagi: 56, ao: 3, teni: false }
    : { shagi: 84, ao: 4, teni: true };

  function shejder(tip, tekst) {
    var sh = gl.createShader(tip);
    gl.shaderSource(sh, tekst);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) { if (KADR) console.error(gl.getShaderInfoLog(sh)); return null; }
    return sh;
  }
  var vs = shejder(gl.VERTEX_SHADER, VERSH), fs = shejder(gl.FRAGMENT_SHADER, tekstShejdera(KACH));
  if (!vs || !fs) return;
  var prog = gl.createProgram();
  gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);
  var buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  var aLoc = gl.getAttribLocation(prog, 'a');
  gl.enableVertexAttribArray(aLoc);
  gl.vertexAttribPointer(aLoc, 2, gl.FLOAT, false, 0, 0);
  var U = {};
  ['uRes', 'uR', 'uI', 'uL', 'uGlow', 'uOpen', 'uZ', 'uBob', 'uSdvig', 'uSvet', 'uAcc', 'uAccD'].forEach(function (n) { U[n] = gl.getUniformLocation(prog, n); });

  // Цвет акцента берём из CSS, чтобы краска была одна на всю страницу
  function cvetAkcenta() {
    var h = (getComputedStyle(document.documentElement).getPropertyValue('--accent') || '#9BE7BF').trim().replace('#', '');
    if (h.length === 3) h = h.replace(/./g, '$&$&');
    var d = [0, 2, 4].map(function (i) { return parseInt(h.substr(i, 2), 16) / 255; });
    var lin = d.map(function (c) { return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); });
    return { d: d, lin: lin };
  }
  var akc = cvetAkcenta();
  gl.uniform3fv(U.uAcc, akc.lin);
  gl.uniform3fv(U.uAccD, akc.d);

  // ---------- надписи ролей на частях ----------
  // Названия берём из вкладок ролей на странице (один источник), для страницы снимка kadr.html запасной список
  var IMENA = ['Посты', 'Ответы клиентам', 'Созвоны и задачи', 'Проверка фактов', 'Контент-план',
    'Сценарии роликов', 'Отзывы', 'КП', 'Разбор переписок', 'Идеи и хуки'];
  var vkladkiRolej = document.querySelectorAll('.roli [role=tab]');
  if (vkladkiRolej.length === N) {
    IMENA = Array.prototype.map.call(vkladkiRolej, function (b) {
      var n = b.querySelector('.n');
      return b.textContent.replace(n ? n.textContent : '', '').trim();
    });
  }
  var sloiMetok = obertka.querySelector('.scena-metki');
  if (!sloiMetok) {
    sloiMetok = document.createElement('div');
    sloiMetok.className = 'scena-metki';
    sloiMetok.setAttribute('aria-hidden', 'true');
    holst.parentNode.appendChild(sloiMetok);
  }
  var metki = [];
  for (var mi = 0; mi < N; mi++) {
    var elM = document.createElement('span'), vnM = document.createElement('span'), nomM = document.createElement('b');
    elM.className = 'metka-roli';
    nomM.textContent = (mi < 9 ? '0' : '') + (mi + 1);
    vnM.appendChild(nomM);
    vnM.appendChild(document.createTextNode(IMENA[mi]));
    elM.appendChild(vnM);
    sloiMetok.appendChild(elM);
    metki.push({ el: elM, akt: false, skryta: false });
  }
  var mt = { s: 1, porog: 0.2 };   // s: пикселей на единицу сцены; porog: насколько часть должна смотреть на нас, чтобы показать надпись

  // ---------- размер холста и автоподстройка качества ----------
  var dpr = window.devicePixelRatio || 1;
  var MAKS = KADR ? 1 : telefon ? Math.min(dpr, 1.25) : Math.min(dpr, 1.5);
  var MIN = 0.45;
  var masshtab = KADR ? 1 : telefon ? Math.min(dpr, 0.9) : Math.min(dpr, 1.2);
  var shir = 1, vys = 1, zanyat = 0.66;

  function razmer() {
    var r = holst.getBoundingClientRect();
    shir = Math.max(1, r.width); vys = Math.max(1, r.height);
    var z = parseFloat(getComputedStyle(holst).getPropertyValue('--zanyat'));
    zanyat = KADR ? 0.66 : (z > 0.3 && z < 0.95 ? z : 0.66);
    var w = Math.max(1, Math.round(shir * masshtab)), h = Math.max(1, Math.round(vys * masshtab));
    if (holst.width !== w || holst.height !== h) { holst.width = w; holst.height = h; }
    gl.viewport(0, 0, w, h);
    obertka.setAttribute('data-m', masshtab.toFixed(2));   // для проверки: текущий масштаб рендера
    // надписи: CSS-перспектива с той же камерой, что в шейдере (камера на KAMERA, центр фигуры чуть ниже середины)
    var m = Math.min(shir, vys);
    mt.s = m / (KAMERA * uZ());
    var cx = shir / 2, cy = vys / 2 + SDVIG_Y * m;
    sloiMetok.style.perspective = (KAMERA * mt.s).toFixed(1) + 'px';
    sloiMetok.style.perspectiveOrigin = cx.toFixed(1) + 'px ' + cy.toFixed(1) + 'px';
    // на снимке kadr.webp (1600 px) без потолка: картинку потом уменьшают, надписи должны остаться в пропорции
    sloiMetok.style.fontSize = (KADR ? 0.088 * mt.s : clamp(0.088 * mt.s, 13, 21)).toFixed(2) + 'px';
    mt.porog = mt.s < 170 ? 0.42 : 0.28;   // маленькая сцена (телефон): надписи крупнее, но одновременно меньше
    for (var i = 0; i < N; i++) { metki[i].el.style.left = cx.toFixed(1) + 'px'; metki[i].el.style.top = cy.toFixed(1) + 'px'; }
  }
  // доля фигуры от меньшей стороны -> поле зрения камеры (радиус сферы 1, камера на 3.8)
  function uZ() { return (2 * Math.tan(Math.asin(1 / KAMERA))) / zanyat; }

  // ---------- состояние ----------
  var qB = qMul(qOs([1, 0, 0], 0.35), qOs([0, 1, 0], -0.6));   // ориентация фигуры
  var qVid = qB;                                                // с учётом наклона к курсору
  var podjom = new Float32Array(N);
  // без выбранной роли части по очереди приподнимаются, видно свечение внутри: ясно, что фигура из десяти частей
  var dyhTsikl = -1, dyhChast = 0, DYH_S = 3.6, DYH_VZGLYAD = norm([-0.58, 0.42, 0.70]);
  var aktivnaya = 0, navedenie = -1, rezhimRol = false, rolVidna = false, poslVybor = -1e9;
  var naklon = [0, 0], ukaz = [0, 0];
  var tyanem = false, dvigali = false, nach = null, pred = null, inerc = [0, 0], poslTrog = -1e9;
  var bob = 0, glowV = 1, vremya = 0;

  var vybrannaya = document.querySelector('.roli [role=tab][aria-selected=true]');
  if (vybrannaya) aktivnaya = parseInt(vybrannaya.getAttribute('data-i'), 10) || 0;

  if (KADR) {   // снимок: первая роль выдвинута и повёрнута к зрителю
    rezhimRol = true;
    qB = qMul(qOtK(qRot(qB, S[0]), V), qB);
    qVid = qB;
    for (var i0 = 0; i0 < N; i0++) podjom[i0] = i0 === 0 ? PODJOM : 0.004;
  }

  function povernut(ay, ax) {
    qB = qNorm(qMul(qOs([1, 0, 0], ax), qMul(qOs([0, 1, 0], ay), qB)));
  }

  function shag(dt, seichas) {
    vremya += dt;
    var t = vremya;
    rezhimRol = rolVidna || seichas - poslVybor < 5000;
    if (!tyanem) {
      if (Math.abs(inerc[0]) + Math.abs(inerc[1]) > 0.02) {
        povernut(inerc[0] * dt, inerc[1] * dt);
        var g = Math.exp(-dt * 3.2);
        inerc[0] *= g; inerc[1] *= g;
      } else if (seichas - poslTrog > 1600) {
        if (rezhimRol) {
          var cel = qMul(qOtK(qRot(qB, S[aktivnaya]), V), qB);
          qB = qNorm(qSlerp(qB, cel, 1 - Math.exp(-dt * 2.6)));
        } else {
          qB = qNorm(qMul(qOs([0, 1, 0], dt * 0.16), qB));
        }
      }
    }
    var k = 1 - Math.exp(-dt * 3);
    naklon[0] += (ukaz[1] * 0.18 - naklon[0]) * k;
    naklon[1] += (ukaz[0] * 0.26 - naklon[1]) * k;
    var kach = qMul(qOs([0, 1, 0], Math.sin(t * 0.55) * 0.045), qOs([1, 0, 0], Math.sin(t * 0.42) * 0.03));
    qVid = qMul(qMul(qOs([1, 0, 0], naklon[0]), qOs([0, 1, 0], naklon[1])), qMul(kach, qB));
    var kp = 1 - Math.exp(-dt * 6), otkr = 0, dyh = 0;
    if (!rezhimRol) {
      var f = t / DYH_S, n = Math.floor(f), loc = f - n;
      if (n !== dyhTsikl) {
        // новая часть: та, что сейчас ближе всех к косому направлению V (так видны боковые стенки и свечение), и не та же, что была
        dyhTsikl = n;
        var luch = -2, kto = 0;
        for (var j = 0; j < N; j++) {
          if (j === dyhChast) continue;
          var d = qRot(qB, S[j]), sk = d[0] * DYH_VZGLYAD[0] + d[1] * DYH_VZGLYAD[1] + d[2] * DYH_VZGLYAD[2];
          if (sk > luch) { luch = sk; kto = j; }
        }
        dyhChast = kto;
      }
      // плавно вверх и обратно за первые 70 % цикла, потом пауза
      if (loc < 0.7) { var sn = Math.sin(Math.PI * loc / 0.7); dyh = 0.14 * sn * sn; }
    }
    for (var i = 0; i < N; i++) {
      var c = (rezhimRol && i === aktivnaya) ? PODJOM : (i === navedenie ? 0.055 : 0);
      if (!rezhimRol && i === dyhChast) c += dyh;
      var volna = Math.max(0, Math.sin(t * 0.85 - i * 0.63));
      c += (rezhimRol ? 0.008 : 0.016) * volna * volna * volna + 0.004;
      podjom[i] += (c - podjom[i]) * kp;
      if (podjom[i] > otkr) otkr = podjom[i];
    }
    bob = Math.sin(t * 0.9) * 0.025;
    glowV = 0.93 + 0.07 * Math.sin(t * 1.6);
  }

  function plavno(a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }

  // Каждая надпись лежит на касательной плоскости в центре своей части и всегда стоит «головой вверх» по экрану
  function metkiObnovit() {
    var s = mt.s, by = KADR ? 0 : bob;
    for (var i = 0; i < N; i++) {
      var M = metki[i], c = S[i], l = 1 + podjom[i];
      var O = qRot(qVid, [c[0] * l, c[1] * l, c[2] * l]);
      O[1] += by;
      var n = qRot(qVid, c);
      var f = dot(n, norm([-O[0], -O[1], KAMERA - O[2]]));   // 1: часть смотрит прямо на нас
      var akt = rezhimRol && i === aktivnaya;
      var vid = plavno(mt.porog, mt.porog + 0.25, f);
      if (akt) vid = Math.max(vid, plavno(0.05, 0.3, f));
      else if (i === navedenie) vid = Math.max(vid, plavno(0.0, 0.25, f));
      else if (rezhimRol) vid *= 0.35;   // выбрана роль: остальные надписи отходят в тень
      if (vid < 0.02) {
        if (!M.skryta) { M.el.style.visibility = 'hidden'; M.skryta = true; }
        continue;
      }
      if (M.skryta) { M.el.style.visibility = ''; M.skryta = false; }
      // «верх» надписи: экранный верх, у полюсов плавно уходим к «от нас» / «к нам», чтобы не крутилась
      var w = plavno(0.8, 0.98, Math.abs(n[1])) * (n[1] > 0 ? 1 : -1);
      var ref = [0, 1, -w], k = dot(n, ref);
      var up = norm([ref[0] - n[0] * k, ref[1] - n[1] * k, ref[2] - n[2] * k]);
      var pr = cross(up, n);
      M.el.style.transform = 'matrix3d(' + [pr[0], -pr[1], pr[2], 0, -up[0], up[1], -up[2], 0, n[0], -n[1], n[2], 0,
        O[0] * s, -O[1] * s, O[2] * s, 1].map(function (x) { return x.toFixed(4); }).join(',') + ')';
      M.el.style.opacity = vid.toFixed(3);
      var a = akt || i === navedenie;
      if (a !== M.akt) { M.el.classList.toggle('akt', a); M.akt = a; }
    }
  }

  function risovat() {
    metkiObnovit();
    var m = qMat(qVid);
    var otkr = 0;
    for (var i = 0; i < N; i++) if (podjom[i] > otkr) otkr = podjom[i];
    gl.uniform2f(U.uRes, holst.width, holst.height);
    gl.uniformMatrix3fv(U.uR, false, m.R);
    gl.uniformMatrix3fv(U.uI, false, m.I);
    gl.uniform1fv(U.uL, podjom);
    gl.uniform1f(U.uGlow, glowV);
    gl.uniform1f(U.uOpen, otkr);
    gl.uniform1f(U.uZ, uZ());
    gl.uniform1f(U.uBob, KADR ? 0 : bob);
    gl.uniform1f(U.uSdvig, SDVIG_Y);
    gl.uniform2f(U.uSvet, naklon[1] * 0.5, -naklon[0] * 0.4);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  // ---------- какая часть под курсором ----------
  function chastPod(cx, cy) {
    var r = holst.getBoundingClientRect(), m = Math.min(r.width, r.height), z = uZ();
    var u = (cx - r.left - r.width / 2) / m, v = -(cy - r.top - r.height / 2) / m + SDVIG_Y;
    var qi = qSopr(qVid);
    var o = qRot(qi, [0, -bob, KAMERA]), d = qRot(qi, norm([u * z, v * z, -1]));
    var luchshe = -1, tMin = 1e9;
    function sfera(centr, tolkoChast) {
      var oc = sub(o, centr), b = dot(oc, d), h = b * b - dot(oc, oc) + 1;
      if (h < 0) return;
      var t = -b - Math.sqrt(h);
      if (t <= 0 || t >= tMin) return;
      var p = [oc[0] + d[0] * t, oc[1] + d[1] * t, oc[2] + d[2] * t], bi = 0, bd = -9;
      for (var k = 0; k < N; k++) { var dd = dot(p, S[k]); if (dd > bd) { bd = dd; bi = k; } }
      if (tolkoChast >= 0 && bi !== tolkoChast) return;
      tMin = t; luchshe = bi;
    }
    sfera([0, 0, 0], -1);
    for (var k = 0; k < N; k++) if (podjom[k] > 0.03) sfera([S[k][0] * podjom[k], S[k][1] * podjom[k], S[k][2] * podjom[k]], k);
    return luchshe;
  }

  // ---------- курсор, касание, перетаскивание ----------
  if (!KADR) {
    window.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var r = holst.getBoundingClientRect();
      ukaz[0] = clamp((e.clientX - (r.left + r.width / 2)) / (r.width / 2), -1.4, 1.4);
      ukaz[1] = clamp((e.clientY - (r.top + r.height / 2)) / (r.height / 2), -1.4, 1.4);
      var nad = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      navedenie = (!tyanem && nad) ? chastPod(e.clientX, e.clientY) : -1;
      holst.style.cursor = tyanem ? 'grabbing' : navedenie >= 0 ? 'pointer' : '';
    }, { passive: true });
    document.addEventListener('mouseleave', function () { ukaz[0] = 0; ukaz[1] = 0; navedenie = -1; });

    holst.addEventListener('pointerdown', function (e) {
      if (e.button !== undefined && e.button !== 0) return;
      tyanem = true; dvigali = false; inerc = [0, 0];
      nach = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId, mysh: e.pointerType === 'mouse' };
      pred = { x: e.clientX, y: e.clientY, t: nach.t };
      try { holst.setPointerCapture(e.pointerId); } catch (er) { /* не страшно */ }
    });
    holst.addEventListener('pointermove', function (e) {
      if (!tyanem || !nach || e.pointerId !== nach.id) return;
      var dx = e.clientX - pred.x, dy = nach.mysh ? e.clientY - pred.y : 0;
      if (Math.abs(e.clientX - nach.x) + Math.abs(e.clientY - nach.y) > 7) dvigali = true;
      if (dvigali) {
        var tt = performance.now(), dtm = Math.max(8, tt - pred.t) / 1000;
        povernut(dx * 0.009, dy * 0.009);
        inerc = [dx * 0.009 / dtm, dy * 0.009 / dtm];
        pred.t = tt;
        poslTrog = tt;
      }
      pred.x = e.clientX; pred.y = e.clientY;
    });
    function otpustit(e, otmena) {
      if (!tyanem || !nach || e.pointerId !== nach.id) return;
      tyanem = false;
      var sejchas = performance.now();
      if (!otmena && !dvigali && sejchas - nach.t < 600) {
        var k = chastPod(e.clientX, e.clientY);
        if (k >= 0) {
          poslVybor = sejchas;
          document.dispatchEvent(new CustomEvent('scena:vybor', { detail: { i: k } }));
        }
      } else if (dvigali) {
        poslTrog = sejchas;
        if (sejchas - pred.t > 90) inerc = [0, 0];   // палец остановился перед отпусканием
        inerc[0] = clamp(inerc[0], -6, 6); inerc[1] = clamp(inerc[1], -6, 6);
        document.dispatchEvent(new CustomEvent('scena:trogali'));
      }
      holst.style.cursor = '';
    }
    holst.addEventListener('pointerup', function (e) { otpustit(e, false); });
    holst.addEventListener('pointercancel', function (e) { otpustit(e, true); });

    document.addEventListener('rol:vybor', function (e) {
      aktivnaya = e.detail.i;
      if (e.detail.otkuda !== 'avto') poslVybor = performance.now();
      poslTrog = -1e9; inerc = [0, 0];
    });
  }

  // ---------- цикл: рисуем, только когда сцену видно ----------
  var raf = 0, posl = 0, vidno = false, gotov = false;
  var zamer = { n: 0, summa: 0, pravka: 0 };

  function kadr(seichas) {
    raf = requestAnimationFrame(kadr);
    var dt = posl ? Math.min(0.05, (seichas - posl) / 1000) : 0.016;
    var interval = posl ? seichas - posl : 16;
    posl = seichas;
    shag(dt, seichas);
    risovat();
    if (!gotov) {
      gotov = true;
      requestAnimationFrame(function () { obertka.classList.add('zhivoj'); });
    }
    // автоподстройка: тормозит, значит рисуем в меньшем разрешении; запас есть, значит чуть чётче
    // первые кадры (сборка шейдера) и разовые паузы больше 70 мс не считаем
    zamer.vsego = (zamer.vsego || 0) + 1;
    if (zamer.vsego > 20 && interval < 70) { zamer.n++; zamer.summa += interval; }
    if (zamer.n >= 40) {
      var sr = zamer.summa / zamer.n;
      zamer.n = 0; zamer.summa = 0;
      if (seichas - zamer.pravka > 1200) {
        if (sr > 25 && masshtab > MIN) { masshtab = Math.max(MIN, masshtab * 0.8); razmer(); zamer.pravka = seichas; }
        else if (sr < 17.5 && masshtab < MAKS) { masshtab = Math.min(MAKS, masshtab * 1.1); razmer(); zamer.pravka = seichas; }
      }
    }
  }
  function pusk() {
    if (raf || !vidno || document.hidden) return;
    posl = 0;
    raf = requestAnimationFrame(kadr);
  }
  function stop() { cancelAnimationFrame(raf); raf = 0; }

  holst.addEventListener('webglcontextlost', function (e) {
    e.preventDefault(); stop(); vidno = false; obertka.classList.remove('zhivoj');
  });

  razmer();

  if (KADR) {   // снимок: несколько кадров без движения, потом метка для скрипта снимка
    var n0 = 0;
    (function eshe() {
      razmer(); risovat();
      if (++n0 < 3) requestAnimationFrame(eshe);
      else { obertka.classList.add('zhivoj'); document.documentElement.setAttribute('data-gotovo', '1'); document.title = 'gotovo'; }
    })();
    return;
  }

  if ('ResizeObserver' in window) new ResizeObserver(function () { razmer(); if (!raf && gotov) risovat(); }).observe(holst);
  else window.addEventListener('resize', razmer);

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (z) { vidno = z[0].isIntersecting; if (vidno) pusk(); else stop(); }, { rootMargin: '80px' }).observe(holst);
    if (blokRolej) new IntersectionObserver(function (z) { rolVidna = z[0].isIntersecting; }, { threshold: 0.2 }).observe(blokRolej);
  } else { vidno = true; rolVidna = true; pusk(); }
  document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else pusk(); });
})();
