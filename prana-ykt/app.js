// Первый экран: якутская фраза из отзыва сама переводится на русский и обратно
(function () { var d = document.getElementById('dva'); if (matchMedia('(prefers-reduced-motion:reduce)').matches) return; setTimeout(function m() { d.classList.toggle('ru'); setTimeout(m, d.classList.contains('ru') ? 3400 : 5200); }, 4200); })();

// Хомус: кнопка закрывает «веки», звучит запись, круги расходятся по её громкости
(function () {
  'use strict';
  var OG = 'cjhfauvfvrzmzizwjqoulwlzynuqzrxnyzlyhzsopsxkshtmsnnsevdmieggnhffxnhhhjjp8tqgdnjdh5p7veydokbjargzulgljfgjrlngrkfabf3p4lc95hfflhxdh6jfpqot7anthqmvvdfoyfwfwglirnqsirltltmsqisfteqlpmikamfsuxulib4qzyhimhnsqfknk7tsouywvlknnnuvsijkkkpnofikmlsssnioqpxuyooqsszwv8uttvxwjktttywobrontut9gighrsj8fedgnmc7gfeddd98998765433322211100000000000', SHAG = .05, DL = 16;
  var per = document.getElementById('per'), c = document.getElementById('zvuk'), x = c.getContext('2d'), kn = document.getElementById('igrat'), aud = document.getElementById('aud'), dyh = document.getElementById('dyh'), hom = document.querySelector('#homus img');
  var tiho = matchMedia('(prefers-reduced-motion:reduce)').matches, W, H, cx, cy, KR = [], igraet = false, vidno = true, t0 = performance.now(), posl = 0, silnyj = 0, zapas = 0;
  function razmer() { var r = per.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; c.width = W * d; c.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); var h = hom.getBoundingClientRect(); cx = Math.min(W * .86, h.left - r.left + h.width * .5); cy = Math.min(H * .5, h.top - r.top + h.height * .46); }
  function grom(s) { var i = Math.floor(s / SHAG); return i >= 0 && i < OG.length ? parseInt(OG[i], 36) / 35 : 0; }
  function sek() { return igraet ? (aud.currentTime || (performance.now() - zapas) / 1000) : ((performance.now() - t0) / 1000) % (DL + 1); }
  function kadr(t) {
    if (vidno) {
      var dt = Math.min(.05, (t - posl) / 1000), g = grom(sek()); posl = t; x.clearRect(0, 0, W, H);
      if (g > .5 && t - silnyj > 150) { silnyj = t; KR.push({ r: 30, a: (igraet ? .85 : .4) * g, f: Math.random() * 6.3, s: g }); }
      KR = KR.filter(function (k) {
        k.r += dt * (igraet ? 190 : 150); k.a *= 1 - dt * (igraet ? .55 : 1); if (k.a < .015 || k.r > 1500) return false;
        x.beginPath(); for (var i = 0; i <= 90; i++) { var u = i / 90 * 6.2832, R = k.r * (1 + .035 * k.s * Math.sin(u * 9 + k.f + k.r * .02)), X = cx + R * Math.cos(u), Y = cy + R * .82 * Math.sin(u); i ? x.lineTo(X, Y) : x.moveTo(X, Y); }
        x.strokeStyle = 'rgba(240,211,140,' + k.a + ')'; x.lineWidth = 1 + 2.4 * k.s * k.a; x.stroke(); return true;
      });
      if (igraet) { var s = sek(), faza = Math.floor(s / 4); dyh.textContent = faza % 2 ? 'выдох' : 'вдох'; dyh.className = 'dyh' + (s % 4 > .4 && s % 4 < 3.3 && s < 15.6 ? ' vid' : ''); if (s >= DL) stop(true); }
    }
    requestAnimationFrame(kadr);
  }
  function stop(doslushal) { igraet = false; aud.pause(); per.classList.remove('zakryty'); dyh.className = 'dyh'; kn.textContent = doslushal ? 'Послушать ещё раз' : 'Послушать 16 секунд'; t0 = performance.now(); }
  kn.addEventListener('click', function () {
    if (igraet) return stop(false);
    igraet = true; zapas = performance.now(); KR = []; per.classList.remove('migaet'); per.classList.add('zakryty'); kn.textContent = 'Открыть глаза';
    aud.currentTime = 0; var p = aud.play(); if (p) p.catch(function () { });
  });
  aud.addEventListener('ended', function () { if (igraet) stop(true); });
  razmer(); addEventListener('resize', razmer); hom.addEventListener('load', razmer);
  if ('IntersectionObserver' in window) new IntersectionObserver(function (z) { vidno = z[0].isIntersecting; if (!vidno && igraet) stop(false); }).observe(per);
  if (tiho) { x.strokeStyle = 'rgba(240,211,140,.35)'; for (var i = 1; i < 7; i++) { x.beginPath(); x.ellipse(cx, cy, i * 70, i * 57, 0, 0, 6.3); x.stroke(); } } else {
    // один раз экран сам «моргает», чтобы было понятно, что произойдёт
    var bylo = false; if ('IntersectionObserver' in window) new IntersectionObserver(function (z) { if (bylo || !z[0].isIntersecting) return; bylo = true; setTimeout(function () { if (!igraet) per.classList.add('migaet'); }, 900); setTimeout(function () { per.classList.remove('migaet'); }, 3500); }, { threshold: .6 }).observe(per);
  }
  requestAnimationFrame(kadr);
})();

// Запись: страница собирает сообщение, человек сам отправляет его студии
(function () {
  'use strict';
  var T = document.getElementById('tekst'), A = document.getElementById('otpr'), I = document.getElementById('imya'), S = { chto: '', den: '' };
  function sobrat() {
    var s = 'Здравствуйте! Хочу записаться на йогу в «Прану».';
    if (S.chto) s += ' Занятие: ' + S.chto + '.'; if (S.den) s += ' Удобно ' + S.den + '.'; if (I.value.trim()) s += ' Меня зовут ' + I.value.trim() + '.';
    T.textContent = s; A.href = 'https://wa.me/79142718184?text=' + encodeURIComponent(s);
  }
  function vybrat(g, b) { S[g] = b ? b.dataset.v : ''; document.querySelectorAll('#' + g + ' button').forEach(function (k) { k.setAttribute('aria-pressed', k === b); }); }
  ['chto', 'den'].forEach(function (g) {
    document.getElementById(g).addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; vybrat(g, b.getAttribute('aria-pressed') === 'true' ? null : b);
      if (g === 'chto' && S.chto && b.dataset.d) vybrat('den', document.querySelector('#den [data-v="' + b.dataset.d + '"]')); sobrat();
    });
  });
  I.addEventListener('input', sobrat); document.getElementById('forma').addEventListener('submit', function (e) { e.preventDefault(); }); sobrat();
})();
