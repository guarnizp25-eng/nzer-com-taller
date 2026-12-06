(()=>{'use strict';
const endpoint="https://script.google.com/macros/s/AKfycbyBteqSyMJiD8n-C7TvYqVfosBvq7ByGaQy1L0Xjh8RqhAssGgWpQLyTj61EtXx3O8/exec";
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
    close();if(event.data.ok){form.reset();form.hidden=true;success.hidden=false;success.focus();}else status.textContent=event.data.error||'No pudimos guardar tu solicitud. Intenta de nuevo.';
  }
  active=true;btn.disabled=true;btn.setAttribute('aria-busy','true');btn.textContent='Enviando…';status.textContent='';document.body.append(frame,transport);window.addEventListener('message',reply);
  timer=setTimeout(()=>{close();status.textContent='No pudimos confirmar el envío. Puedes intentarlo otra vez sin duplicar la solicitud.';},18000);
  try{transport.submit();}catch{close();status.textContent='No se pudo iniciar el envío. Intenta de nuevo.';}
 });
}
})();