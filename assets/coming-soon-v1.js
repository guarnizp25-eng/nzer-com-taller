/* NZER · apertura futura. Mantiene intacto el contenido existente bajo una portada temporal. */
(()=>{
 'use strict';
 const titles={psico:'NZER PSICO',grow:'NZER GROW',desarrollo:'Desarrollo infantil',familia:'Aprende en familia'};
 const key=document.currentScript?.dataset?.comingSoon;
 const title=titles[key];if(!title)return;
 const main=document.querySelector('main');if(main){main.hidden=true;main.style.display='none';}
 const deadline=Date.parse('2027-01-29T13:55:00Z');
 const base=document.currentScript?.dataset?.base||'../';
 const cover=document.createElement('main');cover.className='nzer-soon';cover.setAttribute('aria-labelledby','nzerSoonTitle');
 cover.innerHTML='<section class="nzer-soon-card"><span class="nzer-soon-label">NZER · CRECEMOS JUNTOS</span><div class="nzer-soon-illustration" aria-hidden="true">✦</div><p class="nzer-soon-kicker">'+title+'</p><h1 id="nzerSoonTitle">Muy pronto</h1><p class="nzer-soon-subtitle">Estamos preparando una nueva experiencia para ti y tu familia.</p><p class="nzer-soon-opening">Próxima apertura</p><div class="nzer-soon-countdown" aria-label="Cuenta regresiva para apertura"><div><strong data-soon-days>60</strong><span>Días</span></div><div><strong data-soon-hours>00</strong><span>Horas</span></div><div><strong data-soon-minutes>00</strong><span>Minutos</span></div><div><strong data-soon-seconds>00</strong><span>Segundos</span></div></div><p class="nzer-soon-note">Fecha estimada: 29 de enero de 2027. La apertura será confirmada por NZER.</p><div class="nzer-soon-actions"><a class="nzer-soon-primary" href="'+base+'contacto/index.html">Déjanos tus consultas</a><a class="nzer-soon-secondary" href="'+base+'index.html">Volver a NZER</a></div></section>';
 (main||document.querySelector('footer')||document.body).before(cover);
 function tick(){const ms=Math.max(0,deadline-Date.now()),d=Math.floor(ms/86400000),h=Math.floor(ms%86400000/3600000),m=Math.floor(ms%3600000/60000),sec=Math.floor(ms%60000/1000);const put=(q,n)=>{const el=cover.querySelector(q);if(el)el.textContent=String(n).padStart(2,'0')};put('[data-soon-days]',d);put('[data-soon-hours]',h);put('[data-soon-minutes]',m);put('[data-soon-seconds]',sec)}
 tick();setInterval(tick,1000);
})();
