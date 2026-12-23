/* Проявка: буквы выступают на бумаге пятнами, как в ванночке, края раньше середины. Потом бумага лежит спокойно. */
(function () {
  var zag = document.getElementById('zag'), list = document.getElementById('bumaga');
  var FRAG = 'void main(){vec2 q=vec2(v.x,1.-v.y)*R;vec2 vo=vec2(ns(q*.02+t*.35),ns(q*.02-t*.3+9.))-.5;q+=vo*5.*C.x;' +
    'float m=M(q),b=B(q);float n=fb(q*.011)*.62+fb(q*.05)*.2+q.x/R.x*.22+(1.-b)*-.12;float pr=smoothstep(n-.10,n+.20,P*1.32);' +
    'float ze=h1(floor(q*D*.9));float a=m*pr;a*=1.-(1.-pr)*.0-.13*ze*pr;float tu=b*smoothstep(n-.35,n+.1,P*1.3)*(1.-pr)*.30;' +
    'float k=clamp(a+tu,0.,1.);vec3 c=mix(vec3(.36,.02,.02),vec3(.085,.004,.008),pr);' +
    'float bl=pow(smoothstep(.55,.95,ns(q*vec2(.004,.022)+vec2(t*.10,-t*.22))),2.)*.30*C.x;gl_FragColor=vec4(c*k+vec3(1.,.72,.62)*bl*(1.-k),k+bl*(1.-k)*.6);}';
  var N = Nadpis(zag, { pole: list, sloy: list, frag: FRAG, max: 2, myagko: 5, start: tiho ? 1 : .34, cvet: [tiho ? 0 : 1, 0, 0], gotov: function (a) { if (tiho) return a.risuy(); setTimeout(zanovo, 350); } });
  function zanovo() { if (tiho || !N.zhiv) return; N.P = .34; N.C[0] = 1; N.idti(function (dt) { N.P = Math.min(1, N.P + dt * .30); if (N.P >= 1) { N.C[0] = Math.max(0, N.C[0] - dt * .6); if (N.C[0] <= 0) return false; } }); }
  list.addEventListener('click', zanovo);
  // контрольный лист
  var K = document.getElementById('kadry'), otp = document.getElementById('otp'), nk = document.getElementById('nk'), sc = document.getElementById('schyot'), otm = { 1: 1, 5: 1 };
  var OP = ['Девушка смотрит в кадр', 'Девушка у окна в мастерской', 'Смех на солнце', 'Лежит на траве', 'Парень за рулём', 'Профиль у воды', 'Силуэт в тени', 'Стоит в саду', 'Вид на бухту'];
  var P = ['M50 6C20 4 4 26 6 52c2 30 24 44 50 42 28-2 42-22 40-46C94 22 76 4 44 8', 'M46 4C16 8 2 30 5 56c4 26 28 40 54 38 26-4 40-24 37-48C92 20 70 6 40 10', 'M54 5C24 2 5 22 4 48c0 30 22 46 48 46 30-1 45-20 44-46C95 22 78 6 48 7'];
  OP.forEach(function (o, i) { var b = document.createElement('button'), n = i + 1; b.type = 'button'; b.setAttribute('aria-pressed', !!otm[n]); b.setAttribute('aria-label', 'Кадр ' + (11 + n) + ': ' + o);
    b.innerHTML = '<img src="img/k' + n + '.webp" width="540" height="360" loading="lazy" alt=""><small>' + (11 + n) + '</small><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path vector-effect="non-scaling-stroke" d="' + P[i % 3] + '"/></svg>';
    b.onclick = function () { if (otm[n]) delete otm[n]; else if (Object.keys(otm).length < 6) otm[n] = 1; b.setAttribute('aria-pressed', !!otm[n]); otp.src = 'img/k' + n + '.webp'; otp.alt = o; nk.textContent = 'Кадр ' + (11 + n); skolko(); }; K.appendChild(b); });
  function skolko() { var k = Object.keys(otm).length; sc.textContent = k === 6 ? 'Шесть есть, печатаем' : 'Отмечено ' + k + ' из 6'; }
})();
