/*
 * NZER ADMIN V4 — indicadores de catálogo de demostración.
 * Funciones puras: NO consulta ventas, clientes, bancos, stock físico ni BZLE.
 * Ningún cálculo de esta librería autoriza publicación o cobros.
 */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  if(root)root.NZER_ADMIN_DASHBOARD_CORE=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 const num=v=>{
  if(v===null||v===undefined||v==='')return 0;
  const n=Number(v);return Number.isFinite(n)?n:0;
 };
 const text=v=>String(v??'').trim();
 const positive=v=>Number.isFinite(Number(v))&&num(v)>0;
 const integer=v=>Number.isSafeInteger(Number(v))&&num(v)>=0?num(v):0;
 function audit(product){
  const p=product&&typeof product==='object'?product:{};
  const issues=[];
  if(!text(p.name))issues.push({code:'sin-nombre',label:'Falta nombre',level:'alto'});
  if(!text(p.sku))issues.push({code:'sin-sku',label:'Falta código SKU',level:'alto'});
  if(!text(p.category))issues.push({code:'sin-categoria',label:'Falta categoría',level:'medio'});
  if(!positive(p.price))issues.push({code:'sin-precio',label:'Precio no definido',level:'alto'});
  if(!positive(p.cost))issues.push({code:'sin-costo',label:'Costo por verificar',level:'alto'});
  if(!text(p.image))issues.push({code:'sin-imagen',label:'Falta fotografía',level:'medio'});
  if(p.status!=='Preparado')issues.push({code:'borrador',label:'Ficha en borrador',level:'medio'});
  const stock=integer(p.stock);
  if(stock===0)issues.push({code:'sin-unidades',label:'Sin unidades anotadas',level:'medio'});
  else if(stock<=3)issues.push({code:'stock-bajo',label:'Pocas unidades anotadas',level:'medio'});
  return {id:text(p.id),name:text(p.name)||'Producto sin nombre',sku:text(p.sku)||'Sin SKU',
   stock,issues,complete:!issues.some(x=>['sin-nombre','sin-sku','sin-categoria','sin-precio','sin-costo','sin-imagen','borrador'].includes(x.code))};
 }
 function summarize(data){
  const products=Array.isArray(data&&data.products)?data.products:[];
  const campaigns=Array.isArray(data&&data.campaigns)?data.campaigns:[];
  const audited=products.map(audit);
  const count=code=>audited.filter(p=>p.issues.some(i=>i.code===code)).length;
  const categories=new Map();
  for(const p of products){
   const cat=text(p&&p.category)||'Sin categoría';
   categories.set(cat,(categories.get(cat)||0)+1);
  }
  const summary={
   demo:true,products:products.length,unitNotes:audited.reduce((s,p)=>s+p.stock,0),
   prepared:products.filter(p=>p&&p.status==='Preparado').length,
   draft:count('borrador'),
   noCost:count('sin-costo'),noImage:count('sin-imagen'),noPrice:count('sin-precio'),
   outOfStock:count('sin-unidades'),lowStock:count('stock-bajo'),
   needReview:audited.filter(p=>!p.complete).length,
   completeProfiles:audited.filter(p=>p.complete).length,
   draftCampaigns:campaigns.filter(c=>c&&c.status==='Borrador').length,
   pendingCategories:[...categories.entries()].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'es')),
   reviewed:audited.slice().sort((a,b)=>{
    const score=p=>p.issues.reduce((n,i)=>n+(i.level==='alto'?4:1),0);
    return score(b)-score(a)||a.name.localeCompare(b.name,'es');
   }),
   // Declaración explícita para evitar que "Pedidos" se confunda con ventas reales.
   realSales:null,realOrders:null,realProfit:null,realInventory:null
  };
  return summary;
 }
 function margin(price,cost){
  if(!positive(price)||!positive(cost))return null;
  const amount=Math.round((num(price)-num(cost))*100)/100;
  const percentage=Math.round(amount/num(price)*10000)/100;
  return {amount,percentage};
 }
 return Object.freeze({audit,summarize,margin});
});
