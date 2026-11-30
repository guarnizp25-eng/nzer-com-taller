/* NZER STORE · Registro de productos — demo local sin publicación */
(()=>{
'use strict';
const api=window.NZER_ADMIN_MOCK,form=document.querySelector('#nzaRegisterForm');if(!api||!form)return;
const $=s=>document.querySelector(s);
const image=form.elements.image, file=$('#nzaRegisterFile'), drop=$('#nzaRegisterDrop'),message=$('#nzaRegisterMessage');
let busy=false;
function nextSKU(){return window.NZER_SKU.next(api.getData().products,form.elements.category.value).sku;}
function refreshSKU(){form.elements.sku.value=nextSKU();}
function preview(){
 $('#nzaRegisterName').textContent=form.elements.name.value.trim()||'Nuevo producto';
 $('#nzaRegisterCode').textContent=form.elements.sku.value||'Código por asignar';
 $('#nzaRegisterPrice').textContent='S/ '+Number(form.elements.price.value||0).toFixed(2);
 const holder=$('#nzaRegisterPreview'),src=image.value.trim();holder.replaceChildren();
 if(src&&(src.startsWith('data:image/webp;base64,')||/^https:\/\//i.test(src))){const img=document.createElement('img');img.src=src;img.alt='Fotografía del producto';img.onerror=()=>{holder.textContent='📦'};holder.append(img);}else holder.textContent='📦';
}
async function processFile(f){
 if(!f)return;
 if(!/^image\/(jpeg|png|webp)$/.test(f.type)||f.size>8*1024*1024){message.textContent='Selecciona JPG, PNG o WEBP de máximo 8 MB.';return;}
 try{
  const bmp=await createImageBitmap(f),scale=Math.min(1,900/Math.max(bmp.width,bmp.height));
  const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(bmp.width*scale));canvas.height=Math.max(1,Math.round(bmp.height*scale));
  canvas.getContext('2d').drawImage(bmp,0,0,canvas.width,canvas.height);bmp.close();
  const url=canvas.toDataURL('image/webp',.64);
  if(url.length>650000)throw Error('La fotografía es demasiado grande. Usa una más pequeña.');
  image.value=url;message.textContent='Fotografía lista.';preview();
 }catch(e){message.textContent=e.message||'No se pudo leer la imagen.';}
}
file.addEventListener('change',()=>processFile(file.files?.[0]));
['dragenter','dragover'].forEach(event=>drop.addEventListener(event,e=>{e.preventDefault();drop.classList.add('dragging')}));
['dragleave','drop'].forEach(event=>drop.addEventListener(event,e=>{e.preventDefault();drop.classList.remove('dragging')}));
drop.addEventListener('drop',e=>processFile([...e.dataTransfer.files].find(f=>f.type.startsWith('image/'))));
form.addEventListener('input',preview);
form.elements.category.addEventListener('change',()=>{refreshSKU();preview();});
form.addEventListener('reset',()=>setTimeout(()=>{refreshSKU();message.textContent='';preview()},0));
form.addEventListener('submit',e=>{
 e.preventDefault();if(busy)return;busy=true;
 try{
  const d=api.getData(),name=form.elements.name.value.trim(),cost=Number(form.elements.cost.value),price=Number(form.elements.price.value),generated=window.NZER_SKU.next(d.products,form.elements.category.value),sku=generated.sku,src=image.value.trim(),quantity=Number(form.elements.quantity.value),minStock=Number(form.elements.minStock.value);
  if(!name||!Number.isFinite(cost)||cost<0||!Number.isFinite(price)||price<0)throw Error('Revisa el nombre y los importes.');
  if(!Number.isSafeInteger(quantity)||quantity<0||quantity>1000000)throw Error('La cantidad debe ser un número entero entre 0 y 1 000 000.');
  if(!Number.isSafeInteger(minStock)||minStock<0||minStock>1000000)throw Error('Stock mínimo inválido.');
  if(src&&!src.startsWith('data:image/webp;base64,')&&!/^https:\/\//i.test(src))throw Error('La URL debe comenzar por https://.');
  const p={id:'nzer-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),name,sku,category:form.elements.category.value,cost,price,stock:quantity,minStock,status:form.elements.status.value,image:src,description:form.elements.description.value.trim()};
  if(d.products.some(x=>String(x.sku).toUpperCase()===sku.toUpperCase()))throw Error('Código duplicado. Intenta nuevamente.');
  d.products.push(p);
  if(!Array.isArray(d.inventoryMovements))d.inventoryMovements=[];
  if(quantity>0)d.inventoryMovements.push({id:'opening-'+p.id,at:new Date().toISOString(),productId:p.id,sku:p.sku,name:p.name,type:'apertura',delta:quantity,stockAfter:quantity,reason:'Cantidad inicial al registrar producto',reference:'REGISTRO-NZER'});
  api.save();
  if(!api.getData().products.some(x=>x.id===p.id))throw Error('No se pudo confirmar el guardado local.');
  window.NZER_SKU.commit(generated.sequence);
  form.reset();refreshSKU();preview();message.textContent='Producto '+sku+' guardado.';
 }catch(err){message.textContent=err.message||'No se pudo guardar el producto.';}finally{busy=false;}
});
refreshSKU();preview();
const newButton=$('#newProduct');if(newButton)newButton.addEventListener('click',e=>{e.stopImmediatePropagation();api.nav('registro-productos');refreshSKU();preview();},true);
const quickButton=$('#nzaQuickNew');if(quickButton)quickButton.addEventListener('click',e=>{e.stopImmediatePropagation();api.nav('registro-productos');refreshSKU();preview();},true);
document.querySelector('[data-section="registro-productos"]')?.addEventListener('click',()=>{refreshSKU();preview();});
})();