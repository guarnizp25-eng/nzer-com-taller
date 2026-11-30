/* Navegación pública unificada NZER. Menú disponible en todas las páginas. */
(()=>{
'use strict';
const script=document.currentScript,base=script?.dataset.base||'';
const links=[['care/index.html','NZER CARE'],['store/index.html','NZER STORE'],['psico/index.html','NZER PSICO'],['grow/index.html','NZER GROW'],['nosotros/index.html','CONÓCENOS']];
const markup=links.map(([url,label])=>'<a href="'+base+url+'">'+label+'</a>').join('');
const existing=document.querySelector('.n5-drawer-group,.nzer-store-drawer-group');
if(existing){existing.innerHTML='<h3>SERVICIOS NZER</h3>'+markup;}
document.querySelectorAll('#n5HomeDrawerTitle,#nzerStoreDrawerTitle').forEach(el=>el.textContent='EXPLORA');
document.querySelectorAll('.n5-drawer-header p,.nzer-store-drawer-header p').forEach(el=>el.textContent='SERVICIOS Y EXPERIENCIAS NZER');
const store=document.querySelector('.nzer-store-drawer');
if(store){store.classList.add('nzer-explora-consistent');}
if(existing)return;
const button=document.createElement('button');button.type='button';button.id='nzerGlobalExploreButton';button.className='nzer-global-explore-button';button.textContent='☰  EXPLORA';button.setAttribute('aria-expanded','false');button.setAttribute('aria-controls','nzerGlobalExploreDrawer');
const overlay=document.createElement('div');overlay.id='nzerGlobalExploreOverlay';overlay.className='nzer-global-explore-overlay';overlay.hidden=true;
const drawer=document.createElement('aside');drawer.id='nzerGlobalExploreDrawer';drawer.className='nzer-global-explore-drawer';drawer.hidden=true;drawer.setAttribute('role','dialog');drawer.setAttribute('aria-modal','true');drawer.setAttribute('aria-label','EXPLORA NZER');drawer.innerHTML='<div class="nzer-global-explore-header"><div><h2>EXPLORA</h2><p>SERVICIOS Y EXPERIENCIAS NZER</p></div><button type="button" aria-label="Cerrar menú" id="nzerGlobalExploreClose">×</button></div><nav aria-label="Servicios NZER"><h3>SERVICIOS NZER</h3>'+markup+'</nav>';
const header=document.querySelector('header');if(header)header.prepend(button);else document.body.prepend(button);
document.body.append(overlay,drawer);
const close=()=>{drawer.hidden=true;overlay.hidden=true;button.setAttribute('aria-expanded','false');document.body.style.overflow='';button.focus()};
button.addEventListener('click',()=>{drawer.hidden=false;overlay.hidden=false;button.setAttribute('aria-expanded','true');document.body.style.overflow='hidden';drawer.querySelector('#nzerGlobalExploreClose').focus()});
drawer.querySelector('#nzerGlobalExploreClose').addEventListener('click',close);
overlay.addEventListener('click',close);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!drawer.hidden)close()});
})();
