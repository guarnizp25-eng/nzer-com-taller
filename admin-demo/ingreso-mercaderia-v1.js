/* NZER STORE · recepción de mercadería. Persistencia local del prototipo. */
(()=>{
'use strict';
const api=window.NZER_ADMIN_MOCK,form=document.querySelector('#nzaPurchaseForm');if(!api||!form)return;
const $=s=>document.querySelector(s),money=n=>'S/ '+Number(n).toFixed(2);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let lines=[],busy=false;
const validQty=n=>Number.isSafeInteger(n)&&n>0&&n<=1000000;
const validCost=n=>Number.isFinite(n)&&n>=0&&n<=10000000&&Math.abs(Math.round(n*100)-n*100)<0.000001;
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
 $('#nzaPurchaseLines').innerHTML=lines.map((l,i)=>{const p=d.products.find(p=>p.id===l.id);return '<tr><td>'+esc(p?.name||'Producto')+'<small style="display:block">'+esc(p?.sku||'')+'</small></td><td>'+l.quantity+'</td><td>'+money(l.cost)+'</td><td>'+money(l.quantity*l.cost)+'</td><td><button type="button" class="btn ghost sm" data-remove="'+i+'">Quitar</button></td></tr>'}).join('')||'<tr><td colspan="5" class="empty">Agrega los productos recibidos.</td></tr>';
 $('#nzaPurchaseKinds').textContent=String(lines.length);
 $('#nzaPurchaseUnits').textContent=String(lines.reduce((n,l)=>n+l.quantity,0));
 $('#nzaPurchaseTotal').textContent=money(lines.reduce((n,l)=>n+l.quantity*l.cost,0));
 const purchases=d.merchandiseReceipts||[];
 $('#nzaPurchaseHistory').innerHTML=purchases.slice().reverse().slice(0,100).map(p=>'<tr><td>'+esc(p.date)+'</td><td>'+esc(p.supplier)+'</td><td>'+esc(p.documentType+' '+(p.documentNumber||''))+'</td><td>'+p.lines.length+'</td><td>'+p.lines.reduce((n,l)=>n+l.quantity,0)+'</td><td>'+money(p.total)+'</td></tr>').join('')||'<tr><td colspan="6" class="empty">Todavía no hay compras registradas.</td></tr>';
}
$('#nzaPurchaseAdd').addEventListener('click',()=>{
 const id=$('#nzaPurchaseProduct').value,quantity=Number($('#nzaPurchaseQuantity').value),cost=Number($('#nzaPurchaseCost').value);
 if(!api.getData().products.some(p=>p.id===id)){alert('Selecciona un producto registrado.');return}
 if(!validQty(quantity)||!validCost(cost)){alert('Indica cantidad entera y costo unitario válido con hasta dos decimales.');return}
 const found=lines.find(l=>l.id===id&&l.cost===cost);
 if(found){if(!validQty(found.quantity+quantity)){alert('Cantidad máxima excedida.');return}found.quantity+=quantity;}
 else lines.push({id,quantity,cost});
 $('#nzaPurchaseQuantity').value='1';render();
});
$('#nzaPurchaseLines').addEventListener('click',e=>{const btn=e.target.closest('[data-remove]');if(btn){lines.splice(Number(btn.dataset.remove),1);render()}});
$('#nzaPurchaseProduct').addEventListener('change',updateCost);
form.addEventListener('reset',()=>setTimeout(()=>{lines=[];$('#nzaPurchaseMessage').textContent='';render();},0));
form.addEventListener('submit',e=>{
 e.preventDefault();if(busy)return;busy=true;
 try{
  const d=api.getData(),supplier=form.elements.supplier.value.trim(),date=form.elements.date.value,documentType=form.elements.documentType.value,documentNumber=form.elements.documentNumber.value.trim(),location=form.elements.location.value.trim(),notes=form.elements.notes.value.trim();
  if(!supplier||!/^\\d{4}-\\d{2}-\\d{2}$/.test(date))throw Error('Indica proveedor y fecha de ingreso.');
  if(!lines.length)throw Error('Agrega al menos un producto.');
  if(documentType!=='Sin comprobante'&&!documentNumber)throw Error('Indica el número de comprobante o selecciona Sin comprobante.');
  const products=lines.map(l=>({p:d.products.find(p=>p.id===l.id),...l}));
  if(products.some(l=>!l.p||!validQty(l.quantity)||!validCost(l.cost)))throw Error('Revisa los productos y cantidades.');
  const ledger=Array.isArray(d.inventoryMovements)?d.inventoryMovements:(d.inventoryMovements=[]);
  const balances=products.map(l=>({id:l.id,balance:ledger.reduce((n,m)=>m.productId===l.id?n+Number(m.delta||0):n,0)}));
  for(const b of balances){const total=products.filter(l=>l.id===b.id).reduce((n,l)=>n+l.quantity,0);if(!Number.isSafeInteger(b.balance+total)||b.balance+total>1000000)throw Error('Stock máximo excedido para uno de los productos.');}
  const id='REC-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),at=new Date().toISOString();
  const receipt={id,at,date,supplier,documentType,documentNumber,location,notes,lines:products.map(({p,id,quantity,cost})=>({productId:id,sku:p.sku,name:p.name,quantity,cost,subtotal:Math.round(quantity*cost*100)/100})),total:Math.round(products.reduce((n,l)=>n+l.quantity*l.cost,0)*100)/100};
  if(!Array.isArray(d.merchandiseReceipts))d.merchandiseReceipts=[];
  d.merchandiseReceipts.push(receipt);
  for(const l of receipt.lines){
   const p=d.products.find(p=>p.id===l.productId);
   const before=ledger.reduce((n,m)=>m.productId===l.productId?n+Number(m.delta||0):n,0);
   ledger.push({id:id+'-'+ledger.length,at,productId:l.productId,sku:l.sku,name:l.name,type:'entrada',delta:l.quantity,stockAfter:before+l.quantity,reason:'Compra a '+supplier,reference:documentNumber||id,receiptId:id,unitCost:l.cost,location});
   p.stock=before+l.quantity;p.cost=l.cost;
  }
  api.save();
  if(!api.getData().merchandiseReceipts?.some(x=>x.id===id))throw Error('No se pudo verificar el guardado.');
  lines=[];form.reset();form.elements.date.value=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Lima',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());renderProducts();render();
  window.NZER_INVENTORY?.render();$('#nzaPurchaseMessage').textContent='Ingreso '+id+' registrado. Inventario actualizado.';
 }catch(err){$('#nzaPurchaseMessage').textContent=err.message||'No se pudo registrar.';}finally{busy=false}
});
form.elements.date.value=new Date().toLocaleDateString('en-CA',{timeZone:'America/Lima'});
renderProducts();render();
window.addEventListener('nzer-admin-updated',()=>{renderProducts();render()});
document.querySelector('[data-section="ingreso-mercaderia"]')?.addEventListener('click',()=>{renderProducts();render()});
})();