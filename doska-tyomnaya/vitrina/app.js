/* Отражение: заголовок лежит в мокрой плитке под витриной, дрожит от касания и дождя и затихает */
(function () {
  var verh = document.getElementById('verh'), zag = document.getElementById('zag');
  // L.x низ букв, L.y линия воды, P сила ряби
  var FRAG = 'void main(){vec2 q=vec2(v.x,1.-v.y)*R;float g=q.y-L.y;if(g<0.){gl_FragColor=vec4(0.);return;}float dl=R.y-L.y;float u=g/dl;' +
    'float r=(ns(vec2(q.x*.012,q.y*.05-t*1.1))-.5)*2.+(ns(vec2(q.x*.05,q.y*.19-t*2.3))-.5);float x=q.x+r*(3.+u*11.)*C.z*(.4+P);' +
    'float y=L.x-g*C.x+r*(2.+u*7.)*P;float s=0.;for(int i=0;i<7;i++){float k=float(i)-3.;s+=mix(M(vec2(x+k*(.4+u*2.)*C.z,y+k*(1.+u*7.)*C.z)),B(vec2(x,y+k*(4.+u*8.)*C.z)),.12+.55*u);}s/=7.;' +
    'float pl=.55+.75*ns(vec2(q.x*.02+3.,q.y*.11))*ns(vec2(q.x*.16,q.y*.5));float a=s*pl*(1.-u*.45)*C.y*step(0.,y);vec3 c=mix(vec3(1.,.86,.62),vec3(.80,.95,.86),smoothstep(.3,.9,ns(vec2(q.x*.008,q.y*.012))*.8));gl_FragColor=vec4(c*a,a);}';
  function stav(a) { var k = verh.getBoundingClientRect(), z = zag.getBoundingClientRect(), mob = innerWidth <= 760, niz = z.bottom - k.top - 6, voda = a.H * (mob ? .652 : .685), szh = mob ? .62 : Math.max(.6, (z.height - 80) / (a.H - voda)); a.C = [szh, mob ? 1.9 : 1.6, mob ? .45 : .8]; a.L = [niz + (mob ? 14 : 22) * szh, voda]; }
  var N = Nadpis(zag, { pole: verh, frag: FRAG, max: 1, myagko: 3, start: .1, razmer: stav, gotov: function (a) { if (!tiho) ryab(.7); } });
  function ryab(s) { if (tiho || !N.zhiv && N.W == null) return; N.P = Math.max(N.P, s); N.idti(function (dt) { N.P -= N.P * .32 * dt; if (N.P < .07) return false; }); }
  verh.addEventListener('pointermove', function () { ryab(.45); }); verh.addEventListener('pointerdown', function () { ryab(1); }); var j = 0; addEventListener('scroll', function () { if (++j % 6 === 0) ryab(.5); }, { passive: true });
  // время: окна гаснут, когда ведро пустеет
  var V = [[31, 14, 40, 'Витрина полная. Можно выбирать не торопясь, соберём при вас или по фото.'], [18, 6, 22, 'Пионов осталось шесть. Отложим на полчаса, если напишете.'], [9, 0, 11, 'Пионы разобрали. Ромашки и сборный ещё есть, выйдет дешевле.'], [0, 0, 5, 'Последние пять веток. С эвкалиптом выйдет букет за 1 700 ₽, привезём до двух.']];
  var b = [].slice.call(document.querySelectorAll('#chasy button')), o = [].slice.call(document.querySelectorAll('#rama article')), it = document.getElementById('itog');
  function shtuk(n) { var a = n % 10, c = n % 100; return n + (a === 1 && c !== 11 ? ' ветка' : a > 1 && a < 5 && (c < 10 || c > 20) ? ' ветки' : ' веток'); }
  function vyb(i) { b.forEach(function (x, k) { x.setAttribute('aria-pressed', k === i); }); o.forEach(function (x, k) { var n = V[i][k]; x.classList.toggle('net', !n); x.querySelector('span').textContent = n ? shtuk(n) : 'разобрали'; }); it.textContent = V[i][3]; }
  b.forEach(function (x, i) { x.addEventListener('click', function () { vyb(i); }); }); vyb(0);
})();
