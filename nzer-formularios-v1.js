(()=>{'use strict';
const endpoint="https://script.google.com/macros/s/AKfycbyBteqSyMJiD8n-C7TvYqVfosBvq7ByGaQy1L0Xjh8RqhAssGgWpQLyTj61EtXx3O8/exec";
let receiptDialog;
let afterReceipt;
function recibo(panel, fallback, button){
 const previousDialog=panel.closest('dialog');
 if(typeof HTMLDialogElement==='undefined'||typeof HTMLDialogElement.prototype.showModal!=='function'){
  fallback.hidden=false;fallback.focus();return;
 }
 if(!receiptDialog){
  const tpl=document.createElement('template');
  tpl.innerHTML="<dialog id=\"nz-intake-done\" class=\"reserve-done\" aria-labelledby=\"nz-intake-title\" aria-describedby=\"nz-intake-text\">\n <div class=\"reserve-done__surface\">\n  <span class=\"reserve-done__check\" aria-hidden=\"true\"><svg viewBox=\"0 0 48 48\" fill=\"none\" focusable=\"false\"><path d=\"m11 25 9 9 17-19\" stroke=\"currentColor\" stroke-width=\"4.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg></span>\n  <h2 id=\"nz-intake-title\">Solicitud recibida</h2>\n  <p id=\"nz-intake-text\">Te confirmaremos el horario por WhatsApp.</p>\n  <button type=\"button\" id=\"nz-intake-close\" class=\"reserve-done__close\" autofocus>Entendido</button>\n </div>\n</dialog>";
  receiptDialog=tpl.content.firstElementChild;
  document.body.append(receiptDialog);
  receiptDialog.querySelector('button').addEventListener('click',()=>receiptDialog.close());
  receiptDialog.addEventListener('click',event=>{if(event.target===receiptDialog)receiptDialog.close();});
  receiptDialog.addEventListener('close',()=>{const restore=afterReceipt;afterReceipt=null;restore?.();});
 }
 const title=receiptDialog.querySelector('#nz-intake-title'), detail=receiptDialog.querySelector('#nz-intake-text');
 title.textContent=panel.dataset.kind==='postulacion'?'Postulación recibida':'Consulta recibida';
 detail.textContent=panel.dataset.kind==='postulacion'?'Si avanzas, te escribiremos por WhatsApp.':'Te responderemos por WhatsApp.';
 afterReceipt=()=>{if(previousDialog?.open)previousDialog.close();else button.focus({preventScroll:true});};
 if(!receiptDialog.open)receiptDialog.showModal();
}
for(const panel of document.querySelectorAll('.nz-native')){
 const form=panel.querySelector('form'), btn=form.querySelector('button'),status=form.querySelector('.nz-status'),success=panel.querySelector('.nz-sent'),kind=panel.dataset.kind,original=btn.textContent;
 let id='', prev='',active=false;
 btn.disabled=false;
 form.addEventListener('submit',ev=>{
  ev.preventDefault();if(active||!form.reportValidity())return;
  const data=Object.fromEntries(new FormData(form));const phone=data.phone.trim();if(!/^(?:\+?51[\s-]*)?9(?:[\s-]*\d){8}$/.test(phone)){status.textContent='Escribe un celular peruano válido.';form.elements.phone.focus();return;}
  if(!crypto.randomUUID){status.textContent='Abre el formulario desde nzerkids.com con conexión segura.';return;}
  const sig=JSON.stringify(data);if(sig!==prev){id=crypto.randomUUID();prev=sig;}
  const nonce=crypto.randomUUID(),frame=document.createElement('iframe'),transport=document.createElement('form');
  frame.name='nzWeb'+nonce.replaceAll('-','');frame.title='Respuesta de NZER';frame.hidden=true;transport.hidden=true;transport.method='POST';transport.action=endpoint;transport.target=frame.name;
  for(const [k,v] of Object.entries({...data,id,nonce,kind,origin:location.origin})){const i=document.createElement('input');i.type='hidden';i.name=k;i.value=v;transport.append(i);}
  let timer;
  function close(){clearTimeout(timer);window.removeEventListener('message',reply);transport.remove();frame.remove();active=false;btn.disabled=false;btn.textContent=original;btn.removeAttribute('aria-busy');}
  function reply(event){if(!/^https:\/\/(?:script\.google\.com|(?:[a-z0-9-]+-)?script\.googleusercontent\.com)$/.test(event.origin)||event.data?.channel!=='nzer-web-intake'||event.data?.nonce!==nonce)return;
    close();if(event.data.ok){form.reset();recibo(panel,success,btn);}else status.textContent=event.data.error||'No pudimos guardar tu solicitud. Intenta de nuevo.';
  }
  active=true;success.hidden=true;btn.disabled=true;btn.setAttribute('aria-busy','true');btn.textContent='Enviando…';status.textContent='';document.body.append(frame,transport);window.addEventListener('message',reply);
  timer=setTimeout(()=>{close();status.textContent='No pudimos confirmar el envío. Puedes intentarlo otra vez sin duplicar la solicitud.';},18000);
  try{transport.submit();}catch{close();status.textContent='No se pudo iniciar el envío. Intenta de nuevo.';}
 });
}
})();