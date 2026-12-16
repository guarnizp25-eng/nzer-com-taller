(()=>{'use strict';
 const validPhone=value=>/^(?:\+?51[\s-]*)?9(?:[\s-]*\d){8}$/.test(value);
 const clean=value=>String(value??'').replace(/[\u0000-\u001f\u007f]+/g,' ').replace(/\s{2,}/g,' ').trim();
 function build(title,fields,closing){
  const lines=fields.map(([label,value])=>[label,clean(value)]).filter(([,value])=>value).map(([label,value])=>'*'+label+':* '+value);
  return 'https://wa.me/51916827299?text='+encodeURIComponent(['*NZER KIDS | '+title+'*','',...lines,'',closing].join('\n'));
 }
 function open(title,fields,closing){
  const link=document.createElement('a');
  link.href=build(title,fields,closing);
  if(title==='CONSULTA DE ADMISIÓN')link.setAttribute('data-nz-admision-handoff','');
  link.rel='noreferrer noopener';link.referrerPolicy='no-referrer';
  document.body.append(link);link.click();link.remove();
 }
 window.NzerFicha=Object.freeze({validPhone,build,open});
 function setup(){
  for(const panel of document.querySelectorAll('.nz-native[data-kind="admision"], .nz-native[data-kind="postulacion"]')){
   const form=panel.querySelector('form'), btn=form.querySelector('[type="submit"]'), status=form.querySelector('.nz-status');
   const job=panel.dataset.kind==='postulacion';
   btn.disabled=false;
   form.addEventListener('submit',event=>{
    event.preventDefault();
    if(!form.reportValidity())return;
    const data=Object.fromEntries(new FormData(form));status.textContent='';
    if(clean(data.website))return;
    if(clean(data.name).length<2){status.textContent=job?'Escribe tus nombres y apellidos.':'Escribe el nombre del apoderado.';form.elements.name.focus();return;}
    if(!validPhone(clean(data.phone))){status.textContent='Escribe un celular peruano válido.';form.elements.phone.focus();return;}
    if(job&&!clean(data.availability)){status.textContent='Indica tu disponibilidad.';form.elements.availability.focus();return;}
    if(job){
     open('POSTULACIÓN',[['Puesto',data.role],['Nombres y apellidos',data.name],['Celular',data.phone],['Correo',data.email],['Disponibilidad',data.availability],['Experiencia',data.detail]],'Gracias por revisar mi postulación.');
    }else{
     document.dispatchEvent(new Event('nzer:admision-ficha-preparada'));
     open('CONSULTA DE ADMISIÓN',[['Programa','Desarrollo Infantil'],['Apoderado',data.name],['Celular',data.phone],['Correo',data.email],['Edad del peque',data.detail]],'Quisiera consultar por una vacante y conocer los próximos pasos.');
    }
    status.textContent='Ficha preparada. Toca Enviar dentro de WhatsApp.';
   });
  }
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',setup,{once:true});else setup();
})();
