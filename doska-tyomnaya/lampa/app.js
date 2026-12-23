/* Тиснение под лампой: буквы вдавлены в кожу, лампа качается от прокрутки и пальца и сама успокаивается */
(function () {
  var verh = document.getElementById('verh'), zag = document.getElementById('zag'), lampa = document.getElementById('lampa');
  var FRAG = 'float H(vec2 q){float s=B(q)*.55+M(q)*.45;float k=texture2D(K,q/430.).r-.5;return -s*4.6+k*2.1*(1.-.75*s);}' +
    'void main(){vec2 q=vec2(v.x,1.-v.y)*R;float e=.8;vec3 n=normalize(vec3(H(q-vec2(e,0.))-H(q+vec2(e,0.)),H(q-vec2(0.,e))-H(q+vec2(0.,e)),2.4));' +
    'vec3 l=vec3(L-q,210.);float d=length(l.xy);vec3 ln=normalize(l);float df=max(dot(n,ln),0.);float at=1./(1.+pow(d/P,2.4));' +
    'float sp=pow(max(dot(n,normalize(ln+vec3(0.,0.,1.))),0.),34.);float m=smoothstep(.35,.65,M(q));float iz=ns(q*.09)*.5+ns(q*.7)*.5;' +
    'vec3 ko=mix(vec3(.27,.135,.07),vec3(.36,.19,.10),texture2D(K,q/1300.).r);vec3 kr=vec3(.95,.94,.90)*(.90+.16*iz);vec3 b=mix(ko,kr,m);' +
    'vec3 sv=mix(vec3(1.,.80,.55),vec3(1.,.93,.82),m);vec3 c=b*(vec3(.16,.13,.13)+m*vec3(.40,.375,.34)+sv*df*at*1.12)+sv*sp*at*.24*(1.-m*.5);c*=.93+.07*h1(q);gl_FragColor=vec4(c,1.);}';
  var ug = 0, sk = 0, mob = function () { return innerWidth <= 760; };
  function stav(a) { // свет висит под лампой
    var x = a.W * .30, dl = mob() ? 60 : 196; lampa.style.transform = 'rotate(' + (-ug * 57.3) + 'deg)';
    if (mob()) { var y = zag.getBoundingClientRect().top - verh.getBoundingClientRect().top; a.L = [a.W * .46 + Math.sin(ug) * 620, y - 40]; a.P = 330; }
    else { a.L = [x + Math.sin(ug) * 460, dl + 60]; a.P = Math.max(430, a.W * .36); }
  }
  function kach(dt) { sk += (-ug * 13 - sk * .85) * dt; ug += sk * dt; stav(N); if (Math.abs(ug) < .002 && Math.abs(sk) < .004) { ug = sk = 0; stav(N); return false; } }
  var N = Nadpis(zag, { pole: verh, frag: FRAG, kart: 'img/kozha.webp', max: 1.75, myagko: 2.2, razmer: stav, gotov: function (a) { if (!tiho) { ug = .30; a.idti(kach); } } });
  function tolk(v) { if (tiho || !N.zhiv) return; sk += Math.max(-.5, Math.min(.5, v)); N.idti(kach); }
  var py = scrollY, pm = null; addEventListener('scroll', function () { tolk((scrollY - py) * .0016); py = scrollY; }, { passive: true });
  verh.addEventListener('pointermove', function (e) { if (pm != null) tolk((e.clientX - pm) * .0011); pm = e.clientX; });
  // квитанция
  var R = document.getElementById('ryady'), b = [].slice.call(R.querySelectorAll('button')), $ = function (i) { return document.getElementById(i); };
  function vyb(q) { b.forEach(function (x) { x.setAttribute('aria-pressed', x === q); }); var d = q.dataset; $('k-t').textContent = d.t; $('k-p').textContent = d.p; $('k-c').textContent = d.c; $('k-d').textContent = d.d; }
  b.forEach(function (q) { q.addEventListener('click', function () { vyb(q); if (innerWidth <= 760) document.querySelector('.kvit').scrollIntoView({ behavior: tiho ? 'auto' : 'smooth', block: 'center' }); }); });
})();
