'use strict';
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
const messages={reserva:'Nueva solicitud de guardería',admision:'Nueva consulta de admisión',postulacion:'Nueva postulación',prueba:'Aviso de prueba'};
self.addEventListener('push',e=>{e.waitUntil((async()=>{let p={};try{p=e.data.json()}catch{};const kind=Object.hasOwn(messages,p.kind)?p.kind:null;const tag=typeof p.id==='string'&&/^[a-zA-Z0-9_-]{1,100}$/.test(p.id)?'nz-'+p.id:undefined;await self.registration.showNotification('NZER Avisos',{body:kind?messages[kind]:'Tienes una nueva solicitud. Revisa Mensajería.',icon:'/avisos/icon-192.png',tag,data:{test:kind==='prueba'}})})());});
self.addEventListener('notificationclick',e=>{e.notification.close();const target=new URL(e.notification.data?.test?'/avisos/':'/admin-demo/mensajeria/',self.location.origin).href;e.waitUntil(self.clients.openWindow(target));});
