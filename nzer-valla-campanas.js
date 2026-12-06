(()=>{
 const stage=document.querySelector('#nzer-banner-stage'), bar=document.querySelector('#nzer-valla-controles');
 if(!stage||!bar) return;
 const slides=[...stage.querySelectorAll('.valla-scene')];
 const choices=[...bar.querySelectorAll('[data-valla-view]')], toggle=bar.querySelector('[data-valla-stop]');
 const credit=document.querySelector('#nzer-valla-credito'), intro=document.querySelector('#nzer-intro');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let index=0, timer, paused=reduce.matches, visible=true;
 const updateLabel=()=>{const label=paused?'Reanudar':'Pausar';toggle.textContent=label;toggle.setAttribute('aria-label',label+' carrusel');toggle.dataset.paused=String(paused);};
 const select=(next)=>{
   index=next;
   slides.forEach((slide,i)=>{
     const current=index===i;
     slide.inert=!current;
     slide.setAttribute('aria-hidden',String(!current));
     if(current) choices[i].setAttribute('aria-current','true');
     else choices[i].removeAttribute('aria-current');
   });
   credit.textContent=index===0?'Foto de NZER Care.':'Imagen ilustrativa.';
   schedule();
 };
 const schedule=()=>{
   clearTimeout(timer);
   if(finger||paused||!visible||document.hidden||(intro&&!intro.hidden)||document.querySelector('dialog[open]')||(stage.contains(document.activeElement)&&!bar.contains(document.activeElement)))return;
   timer=setTimeout(()=>select((index+1)%slides.length),Number(slides[index].dataset.ms));
 };
 // Leave vertical page scrolling and pinch zoom to the browser.
 let finger=null, blockClickUntil=0;
 stage.addEventListener('pointerdown',(event)=>{
   if(event.pointerType!=='touch'||event.isPrimary===false)return;
   blockClickUntil=0;
   if(bar.contains(event.target))return;
   finger={id:event.pointerId,x:event.clientX,y:event.clientY};
   schedule();
 });
 stage.addEventListener('pointercancel',(event)=>{
   if(finger?.id!==event.pointerId)return;
   finger=null;
   schedule();
 });
 stage.addEventListener('pointerup',(event)=>{
   if(finger?.id!==event.pointerId)return;
   const dx=event.clientX-finger.x, dy=event.clientY-finger.y;
   finger=null;
   if(Math.abs(dx)<32||Math.abs(dx)<Math.abs(dy)*1.35){schedule();return;}
   blockClickUntil=performance.now()+520;
   paused=true;
   updateLabel();
   select((index+(dx<0?1:-1)+slides.length)%slides.length);
 });
 stage.addEventListener('click',(event)=>{
   if(event.detail===0||performance.now()>blockClickUntil||bar.contains(event.target))return;
   event.preventDefault();
   event.stopImmediatePropagation();
 },true);
 choices.forEach((b,i)=>b.addEventListener('click',()=>{paused=true;updateLabel();select(i);}));
 toggle.addEventListener('click',()=>{paused=!paused;updateLabel();schedule();});
 stage.addEventListener('focusin',schedule);
 stage.addEventListener('focusout',()=>queueMicrotask(schedule));
 document.addEventListener('visibilitychange',schedule);
 document.querySelectorAll('dialog').forEach(d=>d.addEventListener('close',schedule));
 const state=new MutationObserver(schedule);
 if(intro)state.observe(intro,{attributes:true,attributeFilter:['hidden']});
 document.querySelectorAll('dialog').forEach(d=>state.observe(d,{attributes:true,attributeFilter:['open']}));
 if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule();},{threshold:0.15}).observe(stage);
 reduce.addEventListener('change',()=>{paused=reduce.matches;updateLabel();schedule();});
 bar.hidden=false;
 updateLabel();
 schedule();
})();