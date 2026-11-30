/* NZER ADMIN — Centro de control V4 · datos locales del taller. */
(()=>{
'use strict';
const api=window.NZER_ADMIN_MOCK,core=window.NZER_ADMIN_DASHBOARD_CORE;
if(!api||!core)return;
const $=id=>document.getElementById(id);
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const count=n=>new Intl.NumberFormat('es-PE').format(Number(n)||0);
function go(section,id){
 api.nav(section);
 if(section==='productos'&&id){
  const product=api.getData().products.find(p=>String(p.id)===String(id));
  if(product)api.openProduct(product);
 }
}
function kpis(data){
 const items=[
  {label:'Productos en catálogo',value:data.products,note:'Fichas de prueba existentes'},
  {label:'Fichas por revisar',value:data.needReview,note:'Datos incompletos o en borrador',orange:true},
  {label:'Unidades anotadas',value:data.unitNotes,note:'Existencias simuladas, no físicas'},
  {label:'Campañas borrador',value:data.draftCampaigns,note:'No están publicadas',orange:true}
 ];
 $('nza4Kpis').innerHTML=items.map(c=>'<div class="nza4-kpi'+(c.orange?' orange':'')+'">'+
  '<span class="nza4-kpi-title">'+escape(c.label)+'</span><strong>'+count(c.value)+'</strong>'+
  '<small>'+escape(c.note)+'</small></div>').join('');
}
function alerts(data){
 const situations=[
  {name:'Costos pendientes de verificar',help:'Antes de evaluar márgenes y descuentos',value:data.noCost,icon:'S/',section:'productos',tone:'high'},
  {name:'Productos con cero unidades anotadas',help:'Revisa el inventario de prueba',value:data.outOfStock,icon:'0',section:'inventario',tone:'high'},
  {name:'Productos con pocas unidades',help:'Entre 1 y 3 unidades de simulación',value:data.lowStock,icon:'!',section:'inventario',tone:'low'},
  {name:'Fichas sin imagen',help:'Completar fotografías del catálogo',value:data.noImage,icon:'▧',section:'productos',tone:'low'},
  {name:'Fichas en borrador',help:'Terminar su preparación comercial',value:data.draft,icon:'✎',section:'productos',tone:'low'},
  {name:'Precios por definir',help:'No se debe ofrecer un producto sin tarifa válida',value:data.noPrice,icon:'S/',section:'productos',tone:'high'}
 ].filter(x=>x.value>0);
 $('nza4PendingCount').textContent=alertsTotal(situations)+' asuntos';
 $('nza4Alerts').innerHTML=situations.length?situations.map(x=>'<div class="nza4-alert">'+
 '<span aria-hidden="true" class="nza4-alert-icon '+(x.tone==='low'?'low':'')+'">'+escape(x.icon)+'</span>'+
 '<div class="nza4-alert-copy"><strong>'+escape(x.name)+' · '+count(x.value)+'</strong><small>'+escape(x.help)+'</small></div>'+
 '<button type="button" class="nza4-alert-action" data-nza4-goto="'+escape(x.section)+'">Revisar</button></div>').join(''):
 '<div class="nza4-empty">No hay asuntos pendientes identificados en estas fichas de prueba.</div>';
}
function alertsTotal(situations){return situations.length;}
function readiness(data){
 const rate=data.products?Math.round(data.completeProfiles/data.products*100):0;
 $('nza4Readiness').innerHTML='<div class="nza4-readiness-summary"><div>'+
  '<strong>'+rate+'%</strong><span>Fichas completas para revisión</span></div>'+
  '<div style="text-align:right"><strong>'+count(data.completeProfiles)+'/'+count(data.products)+'</strong><span>fichas completas</span></div></div>'+
  '<div class="nza4-progress" role="progressbar" aria-label="Fichas completas de prueba" aria-valuenow="'+rate+'" aria-valuemin="0" aria-valuemax="100"><span style="width:'+rate+'%"></span></div>'+
  '<div class="nza4-readiness-detail">'+
  '<div><span>Preparadas según estado local</span><strong>'+count(data.prepared)+'</strong></div>'+
  '<div><span>Costos pendientes de validar</span><strong>'+count(data.noCost)+'</strong></div>'+
  '<div><span>Fotografías pendientes</span><strong>'+count(data.noImage)+'</strong></div>'+
  '<div><span>Unidades sin verificar físicamente</span><strong>Sin confirmar</strong></div></div>'+
  '<p style="font-size:11px;color:#8b7464;margin-top:13px">Este porcentaje evalúa campos del prototipo, no autorización para publicar ni inventario comercial.</p>';
}
function reviews(data){
 const list=data.reviewed.filter(x=>x.issues.length>0).slice(0,6);
 $('nza4ReviewProducts').innerHTML=list.length?list.map(x=>{
  const top=x.issues.filter(y=>y.level==='alto').concat(x.issues.filter(y=>y.level!=='alto'))[0];
  return '<div class="nza4-review-row"><div><strong>'+escape(x.name)+'</strong><small>'+escape(x.sku)+'</small></div>'+
   '<span class="nza4-review-issue">'+escape(top&&top.label||'Revisar ficha')+'</span>'+
   '<button type="button" data-nza4-edit="'+escape(x.id)+'">Editar</button></div>';
 }).join(''):'<div class="nza4-empty">Todas las fichas contienen los campos mínimos definidos para este taller.</div>';
}
function categories(data){
 const cats=data.pendingCategories.slice(0,7),max=data.products||1;
 $('nza4Categories').innerHTML=cats.length?cats.map(([name,n])=>
  '<div><div class="nza4-cat-name"><b>'+escape(name)+'</b><span>'+count(n)+' producto'+(n===1?'':'s')+'</span></div>'+
  '<div class="nza4-cat-track"><i style="width:'+Math.min(100,n/max*100).toFixed(1)+'%"></i></div></div>'
 ).join(''):'<div class="nza4-empty">Aún no hay categorías de prueba registradas.</div>';
 $('nza4Campaigns').innerHTML='<strong>Campañas comerciales</strong>'+count(data.draftCampaigns)+
  ' borrador(es) en este navegador. Ninguna oferta se publica directamente desde esta maqueta.';
}
function render(){
 const root=$('view-inicio');if(!root)return;
 const summary=core.summarize(api.getData());
 kpis(summary);alerts(summary);readiness(summary);reviews(summary);categories(summary);
}
$('view-inicio').addEventListener('click',e=>{
 const btn=e.target.closest('[data-nza4-edit],[data-nza4-goto]');
 if(!btn)return;
 if(btn.dataset.nza4Goto)go(btn.dataset.nza4Goto);
 else if(btn.dataset.nza4Edit)go('productos',btn.dataset.nza4Edit);
});
$('nza4AddProduct')?.addEventListener('click',()=>{go('productos');api.openProduct();});
window.addEventListener('nzer-admin-updated',render);
document.querySelector('[data-section="inicio"]')?.addEventListener('click',render);
render();
})();
