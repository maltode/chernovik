/* Канавки: диск почти чёрный, видно только «бабочку» блика. Буквы вырезаны в тех же канавках и держат свет ровно. */
(function () {
  var verh = document.getElementById('verh'), zag = document.getElementById('zag');
  // L центр диска, C.x угол света, C.y радиус, C.z поворот
  var FRAG = 'void main(){vec2 q=vec2(v.x,1.-v.y)*R;vec2 p=q-L;float r=length(p),th=atan(p.y,p.x),R0=C.y,u=r/R0;float vn=smoothstep(R0+.8,R0-.8,r);' +
    'float nr=ns(vec2(r*.42,3.))*.5+ns(vec2(r*1.9,9.))*.5;float gr=.5+.5*sin(r*2.55);float ga=0.;ga=max(ga,smoothstep(.007,.003,abs(u-.52)));ga=max(ga,smoothstep(.007,.003,abs(u-.655)));ga=max(ga,smoothstep(.007,.003,abs(u-.79)));ga=max(ga,smoothstep(.024,.018,abs(u-.982)));' +
    'float pyl=ns(vec2((th+C.z)*26.,r*.05));float w=(nr-.5)*.30+(pyl-.5)*.05;float b1=pow(abs(cos(th-C.x+w)),22.);float b2=pow(abs(cos(th-C.x-1.35-w)),70.);float tm=1.-.72*smoothstep(.02,.45,B(q));' +
    'vec3 c=vec3(.040,.030,.033)+vec3(.044,.036,.038)*gr*nr;float bl=(b1*(.24+.66*nr*nr)+b2*.34)*(1.-ga*.75)*tm*smoothstep(.16,.42,u);c+=vec3(1.,.90,.88)*bl*(.70+.30*gr);c+=vec3(.70,.50,.54)*ga*b1*.10;c+=vec3(1.,.80,.82)*smoothstep(2.4,0.,abs(r-R0+3.))*(.16+.6*b1);' +
    'float te=exp(-max(r-R0,0.)/70.)*.62;vec3 f=mix(vec3(.071,.047,.055),vec3(.026,.015,.018),te);c=mix(f,c,vn);' +
    'float m=smoothstep(.34,.62,M(q));vec3 l=vec3(.975,.935,.93)*mix(1.,.80+.15*gr+.11*nr+.10*b1,vn);c=mix(c,l,m);gl_FragColor=vec4(c,1.);}';
  function radius() { var s = getComputedStyle(verh.querySelector('.yarlyk')); return innerWidth <= 760 ? innerWidth * 1.12 : Math.min(innerWidth * .46, verh.clientHeight * .72); }
  function stav(a) { a.L = [a.W / 2, a.H * .8]; a.C[1] = radius(); }
  var sv = -1.95, cel = -1.95, pov = 0, sk = tiho ? 0 : 3.4, ya = document.querySelector('.yarlyk');
  var N = Nadpis(zag, { pole: verh, frag: FRAG, max: 1.75, myagko: 9, cvet: [tiho ? sv : sv - 1.3, 500, 0], razmer: stav, gotov: function (a) { if (!tiho) { sv -= 1.3; a.idti(shag); } } });
  function shag(dt) { sk -= sk * 1.15 * dt; pov += sk * dt; sv += (cel - sv) * Math.min(1, dt * 2.4); N.C[0] = sv; N.C[2] = pov; ya.style.setProperty('--ug', (pov * 57.3).toFixed(1) + 'deg'); if (Math.abs(sk) < .02 && Math.abs(cel - sv) < .003) return false; }
  function poshli() { if (!tiho && N.W) N.idti(shag); }
  function kuda(e) { cel = -1.95 + (e.clientX / innerWidth - .5) * 1.5; poshli(); } verh.addEventListener('pointermove', kuda); verh.addEventListener('pointerdown', function (e) { kuda(e); sk += 1.4; });
  var py = scrollY; addEventListener('scroll', function () { var d = scrollY - py; py = scrollY; if (scrollY > innerHeight) return; sk = Math.max(-5, Math.min(5, sk + d * .012)); poshli(); }, { passive: true });
  var T = [[['Дышим животом, а не плечами', 'Лёжа на полу. Смешно первые пять минут.'], ['Ваша удобная нота', 'Находим, где голос не напрягается, и поём там.'], ['Громко, но не криком', 'Чтобы соседи слышали песню, а горло утром не болело.'], ['Выбираем песню', 'Приносите три любимых, оставим одну.']],
    [['Разбираем по строчкам', 'Где вдохнуть и где не торопиться.'], ['Поём под минус', 'Первый раз без голоса певца. Обычно страшно всем.'], ['Репетиция у микрофона', 'Учимся не стучать по стойке и не дышать в запись.'], ['Запись', 'Со звукорежиссёром. Через неделю забираете пластинку.']]];
  var b = [].slice.call(document.querySelectorAll('.storony button')), o = document.getElementById('treki'), k = document.getElementById('konvert');
  function st(i) { b.forEach(function (x, j) { x.setAttribute('aria-pressed', i === j); }); k.classList.toggle('b', i === 1); o.innerHTML = T[i].map(function (t, j) { return '<li><b>' + t[0] + '</b><p>' + t[1] + '</p></li>'; }).join(''); }
  b.forEach(function (x, i) { x.addEventListener('click', function () { st(i); }); }); st(0);
})();
