/* NZER STORE · recepción de mercadería. Persistencia local del prototipo. */
(()=>{
'use strict';
const api=window.NZER_ADMIN_MOCK,form=document.querySelector('#nzaPurchaseForm');if(!api||!form)return;
const $=s=>document.querySelector(s),money=n=>'S/ '+Number(n).toFixed(2);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let lines=[],busy=false;
const validQty=n=>Number.isSafeInteger(n)&&n>0&&n<=1000000;
const validCost=n=>Number.isFinite(n)&&n>=0&&n<=10000000&&Math.abs(Math.round(n*100)-n*100)<0.000001;
let newMode=false,newImage='';
function newFields(show){newMode=show;$('#nzaPurchaseNewFields').hidden=!show;$('#nzaPurchaseProduct').disabled=show;$('#nzaPurchaseNewToggle').textContent=show?'Usar producto existente':'+ Producto nuevo';$('#nzaPurchaseSelectionHint').textContent=show?'El SKU se asignará automáticamente al confirmar la compra.':''}
$('#nzaPurchaseNewToggle').addEventListener('click',()=>newFields(!newMode));
window.nzaPurchaseNew=()=>newFields(true);
$('#nzaNewPhoto').addEventListener('change',async e=>{const f=e.target.files?.[0];if(!f)return;try{if(!/^image\/(jpeg|png|webp)$/.test(f.type)||f.size>8*1024*1024)throw Error('Usa JPG, PNG o WEBP de máximo 8 MB');const bmp=await createImageBitmap(f),scale=Math.min(1,900/Math.max(bmp.width,bmp.height)),canvas=document.createElement('canvas');canvas.width=Math.round(bmp.width*scale);canvas.height=Math.round(bmp.height*scale);canvas.getContext('2d').drawImage(bmp,0,0,canvas.width,canvas.height);bmp.close();newImage=canvas.toDataURL('image/webp',.64);if(newImage.length>650000)throw Error('Imagen demasiado grande');$('#nzaNewPhotoPreview').innerHTML='<img alt="Vista previa" style="max-width:170px;max-height:170px;object-fit:contain" src="'+newImage+'">'}catch(err){newImage='';$('#nzaNewPhotoPreview').textContent=err.message}});
function renderProducts(){
 const d=api.getData(),sel=$('#nzaPurchaseProduct'),prior=sel.value;
 sel.innerHTML=d.products.map(p=>'<option value="'+esc(p.id)+'">'+esc(p.sku)+' · '+esc(p.name)+'</option>').join('');
 if(d.products.some(p=>p.id===prior))sel.value=prior;
 updateCost();
}
function updateCost(){
 const p=api.getData().products.find(p=>p.id===$('#nzaPurchaseProduct').value);
 if(p)$('#nzaPurchaseCost').value=Number(p.cost||0).toFixed(2);
}
function render(){
 const d=api.getData();
 $('#nzaPurchaseLines').innerHTML=lines.map((l,i)=>{const p=d.products.find(p=>p.id===l.id);return '<tr><td>'+esc(l.extra?.name||p?.name||'Producto')+'<small style="display:block">'+esc(p?.sku||'SKU automático al confirmar')+'</small></td><td>'+l.quantity+'</td><td>'+money(l.cost)+'</td><td>'+money(l.quantity*l.cost)+'</td><td><button type="button" class="btn ghost sm" data-remove="'+i+'">Quitar</button></td></tr>'}).join('')||'<tr><td colspan="5" class="empty">Agrega los productos recibidos.</td></tr>';
 $('#nzaPurchaseKinds').textContent=String(lines.length);
 $('#nzaPurchaseUnits').textContent=String(lines.reduce((n,l)=>n+l.quantity,0));
 $('#nzaPurchaseTotal').textContent=money(lines.reduce((n,l)=>n+l.quantity*l.cost,0));
 const purchases=d.merchandiseReceipts||[];
 $('#nzaPurchaseHistory').innerHTML=purchases.slice().reverse().slice(0,100).map(p=>'<tr><td>'+esc(p.date)+'</td><td>'+esc(p.supplier)+'</td><td>'+esc(p.documentType+' '+(p.documentNumber||''))+'</td><td>'+p.lines.length+'</td><td>'+p.lines.reduce((n,l)=>n+l.quantity,0)+'</td><td>'+money(p.total)+'</td></tr>').join('')||'<tr><td colspan="6" class="empty">Todavía no hay compras registradas.</td></tr>';
}
$('#nzaPurchaseAdd').addEventListener('click',()=>{
 const id=newMode?'__new__':$('#nzaPurchaseProduct').value,quantity=Number($('#nzaPurchaseQuantity').value),cost=Number($('#nzaPurchaseCost').value);
 if(newMode&&!$('#nzaNewName').value.trim()){alert('Indica el nombre del producto nuevo.');return}if(!newMode&&!api.getData().products.some(p=>p.id===id)){alert('Selecciona un producto registrado.');return}
 if(!validQty(quantity)||!validCost(cost)){alert('Indica cantidad entera y costo unitario válido con hasta dos decimales.');return}
 const extra=newMode?{name:$('#nzaNewName').value.trim(),category:$('#nzaNewCategory').value,price:Number($('#nzaNewPrice').value),minStock:Number($('#nzaNewMin').value),description:$('#nzaNewDescription').value.trim(),image:newImage}:null;if(extra&&(!Number.isFinite(extra.price)||extra.price<0||!Number.isSafeInteger(extra.minStock)||extra.minStock<0)){alert('Revisa precio y stock mínimo.');return}const found=!newMode&&lines.find(l=>l.id===id&&l.cost===cost);
 if(found){if(!validQty(found.quantity+quantity)){alert('Cantidad máxima excedida.');return}found.quantity+=quantity;}
 else lines.push({id,quantity,cost,extra});
 $('#nzaPurchaseQuantity').value='1';if(newMode){newFields(false);['nzaNewName','nzaNewPrice','nzaNewDescription','nzaNewPhoto'].forEach(id=>{$('#'+id).value=''});newImage='';$('#nzaNewPhotoPreview').textContent=''}render();
});
$('#nzaPurchaseLines').addEventListener('click',e=>{const btn=e.target.closest('[data-remove]');if(btn){lines.splice(Number(btn.dataset.remove),1);render()}});
$('#nzaPurchaseProduct').addEventListener('change',updateCost);
form.addEventListener('reset',()=>setTimeout(()=>{lines=[];$('#nzaPurchaseMessage').textContent='';render();},0));
form.addEventListener('submit',e=>{
 e.preventDefault();if(busy)return;busy=true;
 try{
  const d=api.getData(),supplier=form.elements.supplier.value.trim(),date=form.elements.date.value,documentType=form.elements.documentType.value,documentNumber=form.elements.documentNumber.value.trim(),location=form.elements.location.value.trim(),notes=form.elements.notes.value.trim();
  if(!supplier||!/^\d{4}-\d{2}-\d{2}$/.test(date))throw Error('Indica proveedor y fecha de ingreso.');
  if(!lines.length)throw Error('Agrega al menos un producto.');
  if(documentType!=='Sin comprobante'&&!documentNumber)throw Error('Indica el número de comprobante o selecciona Sin comprobante.');
  const products=lines.map(l=>({p:d.products.find(p=>p.id===l.id),...l}));
  if(products.some(l=>(!l.p&&!l.extra)||!validQty(l.quantity)||!validCost(l.cost)))throw Error('Revisa los productos y cantidades.');
  const ledger=Array.isArray(d.inventoryMovements)?d.inventoryMovements:(d.inventoryMovements=[]);
  const balances=products.map(l=>({id:l.id,balance:ledger.reduce((n,m)=>m.productId===l.id?n+Number(m.delta||0):n,0)}));
  for(const b of balances){const total=products.filter(l=>l.id===b.id).reduce((n,l)=>n+l.quantity,0);if(!Number.isSafeInteger(b.balance+total)||b.balance+total>1000000)throw Error('Stock máximo excedido para uno de los productos.');}
  const newProducts=[];for(const l of products.filter(l=>l.extra)){const generated=window.NZER_SKU.next(d.products.concat(newProducts),l.extra.category);const p={id:'nzer-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),sku:generated.sku,name:l.extra.name,category:l.extra.category,price:l.extra.price,minStock:l.extra.minStock,description:l.extra.description,image:l.extra.image,cost:l.cost,stock:0,status:'Borrador'};newProducts.push(p);l.p=p;l.id=p.id}const id='REC-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),at=new Date().toISOString();
  const receipt={id,at,date,supplier,documentType,documentNumber,location,notes,lines:products.map(({p,id,quantity,cost})=>({productId:id,sku:p.sku,name:p.name,quantity,cost,lotCode:'NZ-L-'+date.replace(/-/g,'').slice(2)+'-'+String((d.merchandiseReceipts||[]).filter(r=>r.date===date).length+1).padStart(3,'0')+'-'+String(products.findIndex(x=>x.id===id)+1).padStart(2,'0'),remaining:quantity,subtotal:Math.round(quantity*cost*100)/100})),total:Math.round(products.reduce((n,l)=>n+l.quantity*l.cost,0)*100)/100};
  if(!Array.isArray(d.merchandiseReceipts))d.merchandiseReceipts=[];
  d.products.push(...newProducts);d.merchandiseReceipts.push(receipt);
  for(const l of receipt.lines){
   const p=d.products.find(p=>p.id===l.productId);
   const before=ledger.reduce((n,m)=>m.productId===l.productId?n+Number(m.delta||0):n,0);
   ledger.push({id:id+'-'+ledger.length,at,productId:l.productId,sku:l.sku,name:l.name,type:'entrada',delta:l.quantity,stockAfter:before+l.quantity,reason:'Compra a '+supplier,reference:documentNumber||id,receiptId:id,lotCode:l.lotCode,unitCost:l.cost,location});
   p.stock=before+l.quantity;p.cost=l.cost;
  }
  api.save();
  if(!api.getData().merchandiseReceipts?.some(x=>x.id===id))throw Error('No se pudo verificar el guardado.');
  lines=[];newFields(false);form.reset();form.elements.date.value=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Lima',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());renderProducts();render();
  window.NZER_INVENTORY?.render();$('#nzaPurchaseMessage').textContent='Ingreso '+id+' registrado. Inventario actualizado.';
 }catch(err){$('#nzaPurchaseMessage').textContent=err.message||'No se pudo registrar.';}finally{busy=false}
});
form.elements.date.value=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Lima',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
renderProducts();render();
window.addEventListener('nzer-admin-updated',()=>{renderProducts();render()});
document.querySelector('[data-section="ingreso-mercaderia"]')?.addEventListener('click',()=>{renderProducts();render()});
})();