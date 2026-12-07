'use strict';
const el=x=>document.getElementById(x), key='nzer-push-device';
const ui={state:el('state'),result:el('result'),activate:el('activate'),test:el('test'),local:el('local'),off:el('off'),install:el('install')};
const hash=new URLSearchParams(location.hash.slice(1));
const supplied=hash.get('vincular')||'';
const code=/^[A-Za-z0-9_-]{43}$/.test(supplied)?supplied:'';
let renew=!!code&&hash.get('renovar')==='1';
if(location.hash)history.replaceState(null,'',location.pathname+location.search);
let config,reg,token,queuedInstall,busy=false;
const say=m=>{ui.result.textContent=m};
const bytes=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
async function api(path,data,device){
 const r=await fetch(config.api+path,{method:'POST',headers:{'Content-Type':'application/json',...(device?{'Authorization':'Bearer '+device}:{})},body:JSON.stringify(data),cache:'no-store',credentials:'omit'});
 let out;try{out=await r.json()}catch{throw Error('El servicio de avisos todavía no está disponible.')}
 if(!r.ok)throw Error(r.status===401?'El acceso ya no es válido. Abre un enlace privado de vinculación.':r.status===409?'Este enlace ya se usó o venció. Solicita uno nuevo.':'No se pudo completar. Inténtalo otra vez.');
 return out;
}
async function session(){
 ui.activate.hidden=true;ui.test.hidden=true;ui.off.hidden=true;ui.local.hidden=!reg;
 let sub=reg?await reg.pushManager.getSubscription():null;
 if(renew&&config?.publicKey&&reg){
   ui.state.textContent='Renueva el vínculo de este teléfono';ui.activate.textContent='Renovar vínculo de este teléfono';ui.activate.hidden=false;
 }else if(token&&sub&&Notification.permission==='granted'){
   ui.state.textContent='Avisos activos en este teléfono';ui.test.hidden=false;ui.off.hidden=false;
 }else if(code&&config?.publicKey&&reg){
   ui.state.textContent='Teléfono sin vincular';ui.activate.hidden=false;
 }else if(config?.publicKey){
   ui.state.textContent='Abre tu enlace privado para vincular este teléfono.';
 }else ui.state.textContent='Vinculación aún no disponible';
}
async function act(cb){if(busy)return;busy=true;say('');for(const b of [ui.activate,ui.test,ui.local,ui.off])b.disabled=true;try{await cb();await session()}catch(e){say(e.message)}finally{busy=false;for(const b of [ui.activate,ui.test,ui.local,ui.off])b.disabled=false}}
ui.activate.onclick=()=>act(async()=>{
 if(await Notification.requestPermission()!=='granted')throw Error('Permite las notificaciones de NZER en Chrome y vuelve a intentarlo.');
 let existing=await reg.pushManager.getSubscription();
 if(renew&&existing){await existing.unsubscribe();existing=await reg.pushManager.getSubscription();}
 const subscription=existing||await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:bytes(config.publicKey)});
 const out=await api('/pair',{code,subscription:subscription.toJSON()});token=out.device;localStorage.setItem(key,token);renew=false;
 say('Listo. Usa «Enviar aviso de prueba» para comprobar la notificación.');
});
ui.local.onclick=()=>act(async()=>{
 const perm=Notification.permission==='default'?await Notification.requestPermission():Notification.permission;
 if(perm!=='granted')throw Error('Chrome no tiene permiso para mostrar avisos de este sitio. Revisa Notificaciones en los ajustes del sitio nzerkids.com.');
 const active=reg.active ? reg : await navigator.serviceWorker.ready;
 await active.showNotification('NZER Avisos',{body:'Prueba local de Android',icon:'/avisos/icon-192.png',vibrate:[180,90,180],tag:'nzer-diagnostico-local',data:{test:true}});
 say('Prueba local lista. Baja la barra de Android y busca «Prueba local de Android».');
});
ui.test.onclick=()=>act(async()=>{await api('/test',{},token);say('Aviso de prueba enviado. Revisa la barra de notificaciones.')});
ui.off.onclick=()=>act(async()=>{await api('/unpair',{},token);const s=await reg.pushManager.getSubscription();if(s)await s.unsubscribe();localStorage.removeItem(key);token=null;say('Este teléfono ya no recibirá avisos.')});
addEventListener('beforeinstallprompt',e=>{e.preventDefault();queuedInstall=e;ui.install.hidden=false});
ui.install.onclick=async()=>{if(queuedInstall){await queuedInstall.prompt();queuedInstall=null;ui.install.hidden=true}};
(async()=>{try{
 if(!('Notification'in window)||!('serviceWorker'in navigator)||!('PushManager'in window))throw Error('Abre NZER Avisos en Chrome para Android.');
 config=await (await fetch('./config.json',{cache:'no-store'})).json();
 token=localStorage.getItem(key);
 reg=await navigator.serviceWorker.register('./sw.js');
 await session();
}catch(e){ui.state.textContent=e.message}})();
