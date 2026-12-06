(() => {
  const menu=document.querySelector('.site-header .nzer-menu');
  if(!menu)return;
  const button=menu.querySelector('summary');
  const nav=menu.querySelector('nav');
  menu.addEventListener('toggle',()=>button.setAttribute('aria-label',menu.open?'Cerrar menú':'Menú'));
  nav.addEventListener('click',e=>{if(e.target.closest('a'))menu.open=false});
  document.addEventListener('click',e=>{if(menu.open&&!menu.contains(e.target))menu.open=false});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.open){menu.open=false;button.focus({preventScroll:true})}});
  matchMedia('(max-width:740px)').addEventListener?.('change',e=>{if(!e.matches)menu.open=false});
})();
