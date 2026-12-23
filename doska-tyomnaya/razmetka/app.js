/* Дорожная краска: стёртая, в трещинах, со стеклянной крошкой. Ярко отвечает, когда по ней проходят фары. */
(function () {
  var v = document.getElementById('verh'), zag = document.getElementById('zag'), pol = document.getElementById('polotno');
  var FRAG = 'void main(){vec2 q=vec2(v.x,1.-v.y)*R;float m=smoothstep(.3,.7,M(q)+(ns(q*.55)-.5)*.34);' +
    'float st=fb(q*vec2(.026,.014)+4.);float iz=smoothstep(.24,.42,st+ns(q*.9)*.12);float tr=abs(ns(vec2(q.x*.010+ns(q*.05)*.35,q.y*.021))-.5);float tk=smoothstep(.0015,.0075,tr);' +
    'float a=m*mix(.62,1.,iz)*mix(.42,1.,tk);float ze=ns(q*1.7)*.5+h1(floor(q*1.4))*.5;' +
    'float dx=q.x-L.x;float r=R.x*.24;float f=exp(-pow((dx-r*.62)/r,2.))+exp(-pow((dx+r*.62)/r,2.));f=clamp(f,0.,1.25)*(.62+.38*q.y/R.y);' +
    'float kr=step(.985,h1(floor(q*.62)+floor(L.x*.05)))*f*.9;vec3 c=vec3(.95,.945,.92)*(.76+.14*ze)*mix(.86,1.,f)+vec3(1.,.97,.88)*f*.34;c+=kr;a*=.90+.10*ze;gl_FragColor=vec4(min(c,1.)*a,a);}';
  var x = 50, cel = 50, sk = 0; function stav(a) { a.L = [a.W * (.5 + (x - 50) / 100 * innerWidth / a.W * .86), 0]; v.style.setProperty('--x', x.toFixed(1) + '%'); }
  var N = Nadpis(zag, { pole: pol, sloy: pol, pad: 8, frag: FRAG, max: 1.6, razmer: stav, gotov: function (a) { if (!tiho) { x = -40; stav(a); edem(); } } });
  function shag(dt) { sk += ((cel - x) * 7 - sk * 4.4) * dt; x += sk * dt; stav(N); if (Math.abs(cel - x) < .08 && Math.abs(sk) < .1) return false; }
  function edem() { if (!tiho && N.zhiv !== undefined && N.W) N.idti(shag); }
  function kuda(e) { cel = 14 + (e.clientX / innerWidth) * 72; edem(); } v.addEventListener('pointermove', kuda); v.addEventListener('pointerdown', kuda); v.addEventListener('pointerleave', function () { cel = 50; edem(); });
})();
