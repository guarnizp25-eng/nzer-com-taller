(() => {
 const menu=document.querySelector('header.nz-shared-header details.nz-shared-menu');
 if(!menu)return;
 const summary=menu.querySelector('summary');
 const sync=()=>summary.setAttribute('aria-label',menu.open?'Cerrar menú':'Menú');
 menu.addEventListener('toggle',sync);
 menu.querySelector('nav').addEventListener('click',e=>{if(e.target.closest('a[href]'))menu.open=false});
 document.addEventListener('click',e=>{if(menu.open&&!menu.contains(e.target))menu.open=false});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.open){menu.open=false;summary.focus({preventScroll:true})}});
 window.addEventListener('pageshow',()=>{menu.open=false;sync()});
 sync();
})();
