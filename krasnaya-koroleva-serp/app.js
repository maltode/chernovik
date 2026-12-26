// Веер карт с курсами: раздаётся и листается сам, нажатие выбирает курс, второе открывает программу
(function(){
  var veer=document.getElementById('veer'),K=[].slice.call(veer.querySelectorAll('.karta')),N=K.length,akt=0,timer=0,ruchnoj=false;
  var tiho=matchMedia('(prefers-reduced-motion: reduce)').matches,prog=document.getElementById('programma');
  function postavit(sobran){
    K.forEach(function(k,i){
      var o=((i-akt)%N+N)%N; if(o>N/2-1)o-=N; if(o<-(N/2-1))o=N/2; // -2..2, шестая прячется за активной
      var skryta=Math.abs(o)>=N/2;
      k.style.zIndex=skryta?0:6-Math.abs(o);
      k.style.transform=sobran||skryta?'rotate(0deg) scale(.96)':'rotate('+o*11+'deg) translateY('+(o?0:-14)+'px) scale('+(o?.94:1.04)+')';
      k.tabIndex=o?-1:0; if(o)k.removeAttribute('aria-current'); else k.setAttribute('aria-current','true');
    });
    veer.dataset.akt=akt; prog.href=K[akt].getAttribute('href');
  }
  function dalshe(s){akt=(akt+s+N)%N;postavit();}
  function stop(){ruchnoj=true;clearInterval(timer);}
  // на телефоне курсы свёрнуты в список с ценами, открыт первый
  var tel=matchMedia('(max-width: 760px)'),vse=[].slice.call(document.querySelectorAll('.kurs'));
  function svernut(){vse.forEach(function(d,i){d.open=!tel.matches||i===0;});} svernut(); tel.addEventListener('change',svernut);
  function kKursu(){var c=document.querySelector(K[akt].getAttribute('href'));c.open=true;document.querySelectorAll('.vybran').forEach(function(x){x.classList.remove('vybran');});c.classList.add('vybran');setTimeout(function(){c.classList.remove('vybran');},2600);}
  K.forEach(function(k,i){k.addEventListener('click',function(e){stop();if(i!==akt){e.preventDefault();akt=i;postavit();}else kKursu();});});
  prog.addEventListener('click',function(){stop();kKursu();});
  document.getElementById('nazad').onclick=function(){stop();dalshe(-1);};
  document.getElementById('vper').onclick=function(){stop();dalshe(1);};
  var x0=null; veer.addEventListener('touchstart',function(e){x0=e.touches[0].clientX;},{passive:true});
  veer.addEventListener('touchend',function(e){if(x0===null)return;var d=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(d)>40){stop();dalshe(d<0?1:-1);}});
  if(tiho)postavit(); else{postavit(true);setTimeout(function(){postavit();},350);}
  if(!tiho&&'IntersectionObserver'in window)new IntersectionObserver(function(z){clearInterval(timer);if(z[0].isIntersecting&&!ruchnoj)timer=setInterval(function(){dalshe(1);},2800);},{threshold:.4}).observe(veer);
  var lip=document.getElementById('lip'),kn=document.querySelector('.slova .kn');
  if('IntersectionObserver'in window)new IntersectionObserver(function(z){lip.classList.toggle('vid',!z[0].isIntersecting&&z[0].boundingClientRect.top<0);}).observe(kn);
})();
