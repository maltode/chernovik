// Фигура первого экрана: сфера из тёмного зелёного стекла (малахит, бутылочное) из 10 частей, каждая часть = роль ИИ-сотрудника,
// на каждой части её название (HTML-надписи, поставленные в 3D по той же камере, что и шейдер).
// Свой WebGL2 без библиотек: форма считается в шейдере лучами (raymarching), файл ~50 КБ с комментариями (~17 КБ при передаче), а не 600 КБ three.js.
// Как живёт: медленно вращается и «дышит» швами, наклоняется к курсору, часть под курсором чуть приподнимается,
// выбранная роль поворачивает фигуру к тексту и выдвигает свою часть, её надпись выходит вперёд и светится.
//
// Бережём телефоны и слабые компьютеры (раньше сборка шейдера на встроенной видеокарте вешала страницу на 5–7 секунд):
//  - сначала на месте фигуры картинка kadr.webp; WebGL заводим только после загрузки страницы и паузы;
//  - шейдер собирается в фоне (KHR_parallel_shader_compile), страница в это время листается;
//  - циклы шейдера со счётчиками из uniform: компилятор их не разворачивает, сборка в разы короче;
//  - у каждой части в шейдере только плоскости её соседей (5 вместо 9), форма от этого не меняется;
//  - пробные кадры рисуем под картинкой; сборка дольше 1,5 с или кадр в среднем дольше 40 мс: остаётся картинка;
//  - холст проявляется плавно, в той же позе, что на картинке, подмены не видно;
//  - рисуем, только когда фигуру видно и вкладка открыта, не чаще 30 кадров в секунду (в покое 24),
//    в разрешении ниже экранного; не успевает, значит ещё ниже; совсем не успевает, значит снова картинка.
// При «уменьшить движение» или без WebGL2 остаётся статичная картинка kadr.webp (выбор ролей работает как обычно).
(function () {
  'use strict';

  var obertka = document.querySelector('[data-scena]');
  if (!obertka) return;
  var holst = obertka.querySelector('canvas');
  var blokRolej = document.querySelector('[data-roli]');
  var KADR = /[?&]kadr\b/.test(location.search);          // режим снимка статичной картинки
  var PROGRAMMNO = /[?&]sgl\b/.test(location.search);     // разрешить программный WebGL (только для скриншотов без видеокарты)
  var ZAMER = /[?&]zamer\b/.test(location.search);        // для замеров скорости: внутренности сцены в window.__scenaVnutr
  var BEZ_STOROZHA = PROGRAMMNO && !/[?&]storozh\b/.test(location.search);   // скриншоты: сторож выключен (?sgl&storozh: проверить сторожа)
  var tikho = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!holst || (tikho.matches && !KADR)) return;

  var telefon = !KADR && (Math.min(screen.width, screen.height) < 700 || window.matchMedia('(pointer: coarse)').matches);
  var N = 10;
  var KAMERA = 3.8;            // расстояние камеры до центра фигуры
  var SDVIG_Y = 0.035;         // фигура чуть выше центра, чтобы под ней поместилась тень
  var PODJOM = 0.21;           // насколько выдвигается выбранная часть
  var V = norm([-0.45, 0.33, 0.83]);   // куда поворачивается выбранная часть: чуть вверх-влево, к тексту, но почти к нам (надпись читается)

  // сторож: когда оставить картинку вместо живой фигуры
  var SBORKA_MS = 1500;        // шейдер собирается дольше: видеокарта слабая
  var PROBA_MS = 1500;         // столько рисуем пробные кадры под картинкой (после трёх кадров прогрева)
  var KADR_MAKS = 40;          // пробный кадр в среднем дольше: картинка
  var KADR_TYAZH = 24;         // дольше этого: сразу рисуем в меньшем разрешении
  var FPS = 30, FPS_POKOJ = 24;   // когда фигуру трогают и когда она крутится сама

  // качество: шаги луча, замеры затенения, шаги тени (0 = без тени) и их длина
  var KACH_VSE = {
    kadr: { shagi: 110, ao: 5, ten: 24, tenShag: [0.015, 0.18] },   // снимок kadr.webp
    pk: { shagi: 72, ao: 3, ten: 16, tenShag: [0.02, 0.25] },
    tel: { shagi: 48, ao: 2, ten: 0, tenShag: [0.02, 0.25] }
  };
  var KACH = KACH_VSE[(location.search.match(/[?&]kach=(\w+)/) || [])[1]]   // ?kach=pk: проверить вид другого качества
    || (KADR ? KACH_VSE.kadr : telefon ? KACH_VSE.tel : KACH_VSE.pk);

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

  // ---------- плоскости-разрезы: у каждой части только плоскости соседей ----------
  // Край части задают соседи (у 10 частей их 4–5), остальные плоскости лишние: форма та же, шейдеру меньше работы.
  // Соседи = пары частей, которые встречаются ближайшей и второй по близости у точек на границе.
  var MS = 5;   // мест под соседей у одной части
  function ploskosti(S) {
    var est = [], i, k;
    for (k = 0; k < N; k++) est.push({});
    for (i = 0; i < 4000; i++) {
      var y = 1 - 2 * (i + 0.5) / 4000, r = Math.sqrt(1 - y * y), a = i * 2.39996323;
      var p = [Math.cos(a) * r, y, Math.sin(a) * r], b1 = 0, b2 = 0, d1 = -9, d2 = -9;
      for (k = 0; k < N; k++) {
        var d = dot(p, S[k]);
        if (d > d1) { d2 = d1; b2 = b1; d1 = d; b1 = k; } else if (d > d2) { d2 = d; b2 = k; }
      }
      if (d1 - d2 < 0.02) { est[b1][b2] = 1; est[b2][b1] = 1; }
    }
    var spiski = est.map(function (e) { return Object.keys(e).map(Number); });
    spiski.forEach(function (s) { if (s.length > MS) MS = s.length; });
    var pl = new Float32Array(N * MS * 3);
    for (k = 0; k < N; k++) {
      for (var n = 0; n < MS; n++) {
        var j = spiski[k][Math.min(n, spiski[k].length - 1)];   // свободное место: повтор соседа, максимум от этого не меняется
        pl.set(norm(sub(S[j], S[k])), (k * MS + n) * 3);
      }
    }
    return pl;
  }

  // ---------- шейдер (GLSL ES 3.00) ----------
  var VERSH = '#version 300 es\nin vec2 a; void main(){ gl_Position = vec4(a, 0.0, 1.0); }';

  function tekstShejdera() {
    return [
      '#version 300 es',
      'precision highp float; precision highp int;',
      '#define MS ' + MS,
      'uniform vec2 uRes; uniform mat3 uR; uniform mat3 uI; uniform float uL[10]; uniform vec3 uS[10]; uniform vec3 uP[' + N * MS + '];',
      'uniform float uGlow; uniform float uOpen; uniform float uZ; uniform float uBob; uniform float uSdvig; uniform vec2 uSvet;',
      'uniform vec3 uAcc; uniform vec3 uAccD;',
      // счётчики циклов из uniform (uNol всегда 0): компилятор не знает их заранее и не разворачивает циклы
      'uniform int uNol; uniform int uShagi; uniform int uAO; uniform int uTen; uniform vec2 uTenShag;',
      'out vec4 cvet;',
      'const float RI = 0.80; const float RC = 0.755; const float G = 0.017; const float K = 0.032;',
      'float smax(float a, float b, float k){ float h = max(k - abs(a - b), 0.0) / k; return max(a, b) + h * h * k * 0.25; }',
      // расстояние до граней-разрезов части k (плоскости через центр между её центром и центрами соседей)
      'float rez(vec3 q, int k){ float c = -1e3; int o = k * MS; for (int n = 0; n < MS; n++) c = max(c, dot(q, uP[o + n])); return c + G; }',
      // часть = кусок толстой скорлупы между RI и 1.0, края мягко скруглены
      'float plitka(vec3 q, float c){ float r = length(q); float d = smax(r - 1.0, RI - r, 0.02); return smax(d, c, K); }',
      'float sdf(vec3 p, out float id){',
      // три ближайшие части по направлению, плюс приподнятые: остальные заведомо дальше
      '  float a = -9.0, b = -9.0, c = -9.0, x;',
      '  for (int k = 0; k < 10; k++) { x = dot(p, uS[k]); if (x > a) { c = b; b = a; a = x; } else if (x > b) { c = b; b = x; } else if (x > c) { c = x; } }',
      '  float d = length(p) - RC; id = 10.0;',
      '  for (int k = uNol; k < 10; k++) {',
      '    if (dot(p, uS[k]) >= c || uL[k] > 0.03) {',
      '      vec3 q = p - uS[k] * uL[k]; float t = plitka(q, rez(q, k));',
      '      if (t < d) { d = t; id = float(k); }',
      '    }',
      '  }',
      '  return d; }',
      // насколько точка близко к краю своей части (0 на шве) и насколько часть выдвинута
      'vec2 kraj(vec3 po, float id){ if (id > 9.5) return vec2(-1.0, 0.0); int k = int(id + 0.5); vec3 q = po - uS[k] * uL[k]; return vec2(rez(q, k), uL[k]); }',
      'float sdf0(vec3 p){ float id; return sdf(p, id); }',
      // нормаль по четырём точкам тетраэдра, в цикле: одна копия sdf в коде вместо четырёх
      'vec3 normal(vec3 p){ vec3 n = vec3(0.0);',
      '  for (int i = uNol; i < 4; i++) { vec3 e = 0.5773 * (2.0 * vec3(float(((i + 3) >> 1) & 1), float((i >> 1) & 1), float(i & 1)) - 1.0); n += e * sdf0(p + 0.0020785 * e); }',
      '  return normalize(n); }',
      'float zatenenie(vec3 p, vec3 n){ float o = 0.0, w = 1.0;',
      '  for (int i = uNol; i < uAO; i++) { float h = 0.025 + 0.065 * float(i + 1); o += (h - sdf0(p + n * h)) * w; w *= 0.62; }',
      '  return clamp(1.0 - 2.3 * o, 0.0, 1.0); }',
      'float ten(vec3 p, vec3 l){ float r = 1.0, t = 0.02;',
      '  for (int i = uNol; i < uTen; i++) { float h = sdf0(p + l * t); r = min(r, 9.0 * h / t); t += clamp(h, uTenShag.x, uTenShag.y); if (r < 0.01 || t > 2.6) break; }',
      '  return clamp(r, 0.0, 1.0); }',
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
      '  if (uTen > 0) sh = ten(po + no * 0.004, uI * L);',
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
      '    for (int i = uNol; i < uShagi; i++) {',
      '      vec3 p = oro + ord * t;',
      '      d = sdf(p, id);',
      '      glow += exp(-max(length(p) - RC, 0.0) * 14.0) * d * 0.9;',
      '      float ug = d / t; if (ug < mn) { mn = ug; tm = t; idm = id; }',
      '      if (d < 0.0007 * t) { hit = true; break; }',
      '      t += d * 0.9;',
      '      if (t > tk) break;',
      '    }',
      '    glow *= uGlow;',
      // попали: полный цвет; прошли совсем рядом с краем: тот же цвет с прозрачностью (сглаженный край). Свет считаем один раз
      '    float al = hit ? 1.0 : (mn < pa * 1.6 ? 1.0 - mn / (pa * 1.6) : 0.0);',
      '    if (al > 0.0) { float tt = hit ? t : tm; obj = vec4(tona(svet(oro + ord * tt, hit ? id : idm, rd, glow)) * al, al); }',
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
      '  cvet = res;',
      '}'
    ].join('\n');
  }

  // ---------- состояние ----------
  var gl = null, prog = null, U = {}, S = null, PL = null;
  var faza = 'zhdem';   // zhdem → sborka → proba (рисуем под картинкой) → zhivoj | otkaz (картинка)
  var metki = [], sloiMetok = null;
  var mt = { s: 1, porog: 0.2 };   // s: пикселей на единицу сцены; porog: насколько часть должна смотреть на нас, чтобы показать надпись
  var dpr = window.devicePixelRatio || 1;
  // внутреннее разрешение холста от CSS-пикселя: телефон 0,8 (потолок 1), компьютер 1 (потолок 1,25)
  var MAKS = KADR ? 1 : telefon ? Math.min(dpr, 1.0) : Math.min(dpr, 1.25);
  var MIN = 0.5;
  var masshtab = KADR ? 1 : telefon ? Math.min(dpr, 0.8) : Math.min(dpr, 1.0);
  var shir = 1, vys = 1, zanyat = 0.66;

  var qB = qMul(qOs([1, 0, 0], 0.35), qOs([0, 1, 0], -0.6));   // ориентация фигуры
  var qVid = qB;                                                // с учётом наклона к курсору
  var podjom = new Float32Array(N);
  // без выбранной роли части по очереди приподнимаются, видно свечение внутри: ясно, что фигура из десяти частей
  var dyhTsikl = -1, dyhChast = 0, DYH_S = 3.6, DYH_VZGLYAD = norm([-0.58, 0.42, 0.70]);
  var aktivnaya = 0, navedenie = -1, rezhimRol = true, rolVidna = false, poslVybor = -1e9, poslAktiv = -1e9;
  var naklon = [0, 0], ukaz = [0, 0];
  var tyanem = false, dvigali = false, nach = null, pred = null, inerc = [0, 0], poslTrog = -1e9;
  var bob = 0, glowV = 1, vremya = 0;

  var vybrannaya = document.querySelector('.roli [role=tab][aria-selected=true]');
  if (vybrannaya) aktivnaya = parseInt(vybrannaya.getAttribute('data-i'), 10) || 0;
  // выбор роли слушаем сразу: к моменту, когда фигура оживёт, она уже знает, какая роль открыта
  document.addEventListener('rol:vybor', function (e) {
    aktivnaya = e.detail.i;
    if (e.detail.otkuda !== 'avto') poslVybor = performance.now();
    poslAktiv = performance.now();
    poslTrog = -1e9; inerc = [0, 0];
  });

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
    var kp = 1 - Math.exp(-dt * 6), dyh = 0;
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
    }
    bob = Math.sin(t * 0.9) * 0.025;
    glowV = 0.93 + 0.07 * Math.sin(t * 1.6);
  }

  function plavno(a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }

  // ---------- надписи ролей на частях ----------
  // Названия берём из вкладок ролей на странице (один источник), для страницы снимка kadr.html запасной список
  function sozdatMetki() {
    var IMENA = ['Посты', 'Ответы клиентам', 'Созвоны и задачи', 'Проверка фактов', 'Контент-план',
      'Сценарии роликов', 'Отзывы', 'КП', 'Разбор переписок', 'Идеи и хуки'];
    var vkladkiRolej = document.querySelectorAll('.roli [role=tab]');
    if (vkladkiRolej.length === N) {
      IMENA = Array.prototype.map.call(vkladkiRolej, function (b) {
        var n = b.querySelector('.n');
        return b.textContent.replace(n ? n.textContent : '', '').trim();
      });
    }
    sloiMetok = obertka.querySelector('.scena-metki');
    if (!sloiMetok) {
      sloiMetok = document.createElement('div');
      sloiMetok.className = 'scena-metki';
      sloiMetok.setAttribute('aria-hidden', 'true');
      holst.parentNode.appendChild(sloiMetok);
    }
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
  }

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

  // ---------- размер холста ----------
  function razmer() {
    if (!gl) return;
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

  // ---------- курсор, касание, перетаскивание (подключаем, когда фигура проявилась) ----------
  function slushat() {
    window.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse' || faza !== 'zhivoj') return;
      var r = holst.getBoundingClientRect();
      ukaz[0] = clamp((e.clientX - (r.left + r.width / 2)) / (r.width / 2), -1.4, 1.4);
      ukaz[1] = clamp((e.clientY - (r.top + r.height / 2)) / (r.height / 2), -1.4, 1.4);
      var nad = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      navedenie = (!tyanem && nad) ? chastPod(e.clientX, e.clientY) : -1;
      if (nad) poslAktiv = performance.now();
      holst.style.cursor = tyanem ? 'grabbing' : navedenie >= 0 ? 'pointer' : '';
    }, { passive: true });
    document.addEventListener('mouseleave', function () { ukaz[0] = 0; ukaz[1] = 0; navedenie = -1; });

    holst.addEventListener('pointerdown', function (e) {
      if (e.button !== undefined && e.button !== 0) return;
      tyanem = true; dvigali = false; inerc = [0, 0];
      nach = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId, mysh: e.pointerType === 'mouse' };
      pred = { x: e.clientX, y: e.clientY, t: nach.t };
      poslAktiv = nach.t;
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
        poslTrog = tt; poslAktiv = tt;
      }
      pred.x = e.clientX; pred.y = e.clientY;
    });
    function otpustit(e, otmena) {
      if (!tyanem || !nach || e.pointerId !== nach.id) return;
      tyanem = false;
      var sejchas = performance.now();
      poslAktiv = sejchas;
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
  }

  // ---------- цикл: рисуем, только когда сцену видно и видеокарта дорисовала прошлый кадр ----------
  var raf = 0, vidno = false, poslRis = 0, zabor = null;
  var proba = null, okno = { n: 0, summa: 0, podryad: 0 };
  var nabl = [];

  // Прошлый кадр готов? Забор (fence) ставим после каждого кадра; пока карта занята, новый не шлём:
  // очередь не копится, а у браузера остаётся время на прокрутку страницы
  function kartaSvobodna() {
    if (!zabor) return true;
    if (gl.getSyncParameter(zabor, gl.SYNC_STATUS) !== gl.SIGNALED) return false;
    gl.deleteSync(zabor); zabor = null;
    return true;
  }
  function otpravit() {
    risovat();
    zabor = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
  }

  function kadr(seichas) {
    raf = requestAnimationFrame(kadr);
    if (!kartaSvobodna()) return;
    if (faza === 'proba') { probnyj(seichas); return; }
    var aktiv = tyanem || seichas - poslAktiv < 2000 || Math.abs(inerc[0]) + Math.abs(inerc[1]) > 0.02;
    var cel = 1000 / (aktiv ? FPS : FPS_POKOJ);
    if (poslRis && seichas - poslRis < cel - 4) return;   // ещё рано: пропускаем такт экрана
    var interval = poslRis ? seichas - poslRis : 0;
    poslRis = seichas;
    shag(interval ? Math.min(0.1, interval / 1000) : 1 / FPS, seichas);
    otpravit();
    if (interval && !BEZ_STOROZHA) podstroit(interval / cel);
  }

  // Пробные кадры под картинкой: поза стоит (холст проявится в той же позе, что на картинке), рисуем без ограничения частоты,
  // интервал между кадрами = сколько видеокарта рисует кадр (новый не шлём, пока не готов прошлый)
  function probnyj(seichas) {
    otpravit();
    proba.kadrov++;
    if (proba.kadrov <= 3) { proba.posl = seichas; proba.nach = seichas; return; }   // первые кадры: прогрев драйвера
    proba.summa += seichas - proba.posl; proba.n++; proba.posl = seichas;
    var sr = proba.summa / proba.n;
    if (!BEZ_STOROZHA && proba.n >= 4 && sr > KADR_MAKS * 2) { otkaz('кадр ' + sr.toFixed(0) + ' мс'); return; }   // совсем медленно: не ждём конца пробы
    if (seichas - proba.nach < PROBA_MS) return;
    obertka.setAttribute('data-proba', sr.toFixed(1));   // для проверки: средний пробный кадр, мс
    if (!BEZ_STOROZHA) {
      if (sr > KADR_MAKS) { otkaz('кадр ' + sr.toFixed(0) + ' мс'); return; }
      if (sr > KADR_TYAZH) { masshtab = Math.max(MIN, masshtab * 0.75); razmer(); }
    }
    pokazat(seichas);
  }

  // Холст проявляется поверх картинки. Пять секунд держим позу картинки (выдвинута выбранная роль), потом фигура оживает
  function pokazat(seichas) {
    faza = 'zhivoj';
    poslVybor = seichas;
    poslRis = 0;
    obertka.classList.add('zhivoj');
    slushat();
  }

  // После показа: кадр в среднем в 1,5 раза дольше нужного, значит рисуем в меньшем разрешении;
  // уже на минимуме и всё равно не успевает три раза подряд, значит возвращаем картинку
  function podstroit(dolya) {
    okno.n++; okno.summa += Math.min(dolya, 4);   // разовая пауза (страница была занята) не перевешивает остальные кадры
    if (okno.n < 30) return;
    var sr = okno.summa / okno.n;
    okno.n = 0; okno.summa = 0;
    if (sr > 1.5) {
      if (masshtab > MIN + 0.01) { masshtab = Math.max(MIN, masshtab * 0.85); razmer(); }
      else if (++okno.podryad >= 3) otkaz('медленно на минимуме');
    } else okno.podryad = 0;
  }

  function pusk() {
    if (raf || !vidno || document.hidden || faza === 'otkaz') return;
    poslRis = 0;
    if (faza === 'proba') { proba.kadrov = 0; proba.n = 0; proba.summa = 0; }   // пробу считаем заново: пауза исказила бы среднее
    raf = requestAnimationFrame(kadr);
  }
  function stop() { cancelAnimationFrame(raf); raf = 0; }

  // Живой фигуры не будет: остаётся картинка kadr.webp, видеокарта свободна
  function otkaz(prichina) {
    if (faza === 'otkaz') return;
    faza = 'otkaz';
    stop();
    obertka.classList.remove('zhivoj');
    obertka.setAttribute('data-bez-3d', prichina);   // для проверки: почему картинка
    nabl.forEach(function (n) { n.disconnect(); });
    holst.style.display = 'none';
    try { var lc = gl && gl.getExtension('WEBGL_lose_context'); if (lc) lc.loseContext(); } catch (e) { /* не страшно */ }
  }

  // ---------- запуск ----------
  var OPCII = {
    alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false,
    preserveDrawingBuffer: KADR, powerPreference: 'default',   // не будим вторую видеокарту ноутбука: переключение само даёт рывок
    failIfMajorPerformanceCaveat: !(KADR || PROGRAMMNO)   // программный WebGL не берём: на слабом телефоне он хуже картинки
  };

  function zapusk() {
    if (faza !== 'zhdem') return;
    faza = 'sborka';
    try { gl = holst.getContext('webgl2', OPCII); } catch (e) { gl = null; }
    if (!gl) { otkaz('нет WebGL2'); return; }
    S = tochki();
    PL = ploskosti(S);
    var ext = gl.getExtension('KHR_parallel_shader_compile');
    var vs = gl.createShader(gl.VERTEX_SHADER), fs = gl.createShader(gl.FRAGMENT_SHADER);
    gl.shaderSource(vs, VERSH); gl.compileShader(vs);
    gl.shaderSource(fs, tekstShejdera()); gl.compileShader(fs);
    prog = gl.createProgram();
    gl.attachShader(prog, vs); gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.flush();   // браузер начинает сборку в фоне
    var t0 = performance.now(), skryto = document.hidden;

    function gotovo() {
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        if (KADR || ZAMER) console.error(gl.getShaderInfoLog(fs) || gl.getProgramInfoLog(prog));
        otkaz('шейдер не собрался');
        return;
      }
      obertka.setAttribute('data-sborka', Math.round(performance.now() - t0));   // для проверки: сборка, мс
      gl.detachShader(prog, vs); gl.detachShader(prog, fs); gl.deleteShader(vs); gl.deleteShader(fs);
      nastroit();
    }

    if (KADR) { gotovo(); return; }   // снимок картинки: ждать некого
    // Сборку не ждём на месте: раз в 50 мс спрашиваем, готово ли (с расширением ответ мгновенный, страница не замирает)
    function proverit() {
      if (faza !== 'sborka') return;
      if (document.hidden) skryto = true;   // фоновая вкладка: таймеры редкие, время сборки не показательно
      var proshlo = performance.now() - t0;
      if (ext) {
        if (!gl.getProgramParameter(prog, ext.COMPLETION_STATUS_KHR)) {
          if (proshlo > SBORKA_MS && !skryto && !BEZ_STOROZHA) { otkaz('сборка дольше ' + SBORKA_MS + ' мс'); return; }
          setTimeout(proverit, 50);
          return;
        }
        gotovo();
      } else {
        // без расширения готовность не узнать: секунду браузер собирает в фоне, потом спрашиваем один раз (может подождать)
        var a = performance.now();
        var ok = gl.getProgramParameter(prog, gl.LINK_STATUS);
        var zhdali = performance.now() - a;
        if (ok && zhdali + proshlo > SBORKA_MS && zhdali > 300 && !skryto && !BEZ_STOROZHA) { otkaz('сборка дольше ' + SBORKA_MS + ' мс'); return; }
        gotovo();
      }
    }
    setTimeout(proverit, ext ? 50 : 1000);
  }

  function nastroit() {
    gl.useProgram(prog);
    var buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var aLoc = gl.getAttribLocation(prog, 'a');
    gl.enableVertexAttribArray(aLoc);
    gl.vertexAttribPointer(aLoc, 2, gl.FLOAT, false, 0, 0);
    ['uRes', 'uR', 'uI', 'uL', 'uS', 'uP', 'uGlow', 'uOpen', 'uZ', 'uBob', 'uSdvig', 'uSvet', 'uAcc', 'uAccD', 'uNol', 'uShagi', 'uAO', 'uTen', 'uTenShag']
      .forEach(function (n) { U[n] = gl.getUniformLocation(prog, n); });
    // постоянные: центры частей, плоскости-разрезы, качество, цвет акцента из CSS (краска одна на всю страницу)
    var sPlosko = new Float32Array(N * 3);
    for (var i = 0; i < N; i++) sPlosko.set(S[i], i * 3);
    gl.uniform3fv(U.uS, sPlosko);
    gl.uniform3fv(U.uP, PL);
    gl.uniform1i(U.uNol, 0);
    gl.uniform1i(U.uShagi, KACH.shagi);
    gl.uniform1i(U.uAO, KACH.ao);
    gl.uniform1i(U.uTen, KACH.ten);
    gl.uniform2f(U.uTenShag, KACH.tenShag[0], KACH.tenShag[1]);
    var akc = cvetAkcenta();
    gl.uniform3fv(U.uAcc, akc.lin);
    gl.uniform3fv(U.uAccD, akc.d);

    sozdatMetki();
    // поза картинки kadr.webp: выбранная роль выдвинута и повёрнута к зрителю
    rezhimRol = true;
    qB = qMul(qOtK(qRot(qB, S[aktivnaya]), V), qB);
    qVid = qB;
    for (var j = 0; j < N; j++) podjom[j] = j === aktivnaya ? PODJOM : 0.004;
    razmer();

    if (ZAMER) window.__scenaVnutr = { gl: gl, risovat: risovat, shag: shag, holst: holst, set: function (m) { masshtab = m; razmer(); }, faza: function () { return faza; } };

    holst.addEventListener('webglcontextlost', function (e) { e.preventDefault(); otkaz('контекст потерян'); });

    if (KADR) {   // снимок: несколько кадров без движения, потом метка для скрипта снимка
      var n0 = 0;
      (function eshe() {
        razmer(); risovat();
        if (++n0 < 3) requestAnimationFrame(eshe);
        else { obertka.classList.add('zhivoj'); document.documentElement.setAttribute('data-gotovo', '1'); document.title = 'gotovo'; }
      })();
      return;
    }

    faza = 'proba';
    proba = { kadrov: 0, n: 0, summa: 0, posl: 0, nach: 0 };
    if ('ResizeObserver' in window) {
      var ro = new ResizeObserver(function () { razmer(); if (!raf && faza === 'zhivoj') risovat(); });
      ro.observe(holst); nabl.push(ro);
    } else window.addEventListener('resize', razmer);
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (z) { vidno = z[0].isIntersecting; if (vidno) pusk(); else stop(); }, { rootMargin: '80px' });
      io.observe(holst); nabl.push(io);
      if (blokRolej) {
        var io2 = new IntersectionObserver(function (z) { rolVidna = z[0].isIntersecting; }, { threshold: 0.2 });
        io2.observe(blokRolej); nabl.push(io2);
      }
    } else { vidno = true; rolVidna = true; pusk(); }
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else pusk(); });
  }

  function cvetAkcenta() {
    var h = (getComputedStyle(document.documentElement).getPropertyValue('--accent') || '#9BE7BF').trim().replace('#', '');
    if (h.length === 3) h = h.replace(/./g, '$&$&');
    var d = [0, 2, 4].map(function (i) { return parseInt(h.substr(i, 2), 16) / 255; });
    var lin = d.map(function (c) { return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); });
    return { d: d, lin: lin };
  }

  if (KADR) { zapusk(); return; }

  // WebGL заводим после загрузки страницы и паузы: первые секунды страница целиком у человека, фигура пока картинкой
  function potom() {
    setTimeout(function () {
      if ('requestIdleCallback' in window) requestIdleCallback(zapusk, { timeout: 1500 });
      else setTimeout(zapusk, 300);
    }, 500);
  }
  if (document.readyState === 'complete') potom();
  else window.addEventListener('load', potom, { once: true });
})();
