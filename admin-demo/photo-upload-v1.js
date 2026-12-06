/* NZER ADMIN: fotografías locales optimizadas, solo prototipo público. */
(()=>{
'use strict';
const api=window.NZER_ADMIN_MOCK;
if(!api)return;
const $$=s=>[...document.querySelectorAll(s)];
async function compress(file){
 if(!/^image\/(jpeg|png|webp)$/.test(file.type))throw Error('Selecciona una imagen JPG, PNG o WEBP.');
 if(file.size>8*1024*1024)throw Error('La imagen no puede superar 8 MB.');
 const bitmap=await createImageBitmap(file),scale=Math.min(1,960/Math.max(bitmap.width,bitmap.height));
 const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));
 canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();
 const url=canvas.toDataURL('image/webp',.68);
 if(url.length>800000)throw Error('Esta fotografía sigue siendo demasiado grande para el almacenamiento de prueba. Prueba una imagen más pequeña.');
 return url;
}
$$('.nza-photo-file').forEach(input=>input.addEventListener('change',async()=>{
 const file=input.files?.[0];if(!file)return;
 try{
  const url=await compress(file);
  const form=input.closest('form'),image=form?.elements?.image;
  if(!image)throw Error('No se encontró el campo de imagen.');
  image.value=url;
  const preview=document.querySelector('#nzaPreviewImage');
  if(form.id==='nzaQuickEdit'&&preview){preview.replaceChildren();const img=document.createElement('img');img.src=url;img.alt='Vista previa de la fotografía';preview.append(img);}
  const hint=document.querySelector('#nzaEditorHint');if(hint&&form.id==='nzaQuickEdit')hint.textContent='Fotografía preparada. Pulsa Guardar cambios para conservarla en este navegador.';
 }catch(err){alert(err.message||'No se pudo procesar la fotografía.');}
 finally{input.value='';}
}));
})();