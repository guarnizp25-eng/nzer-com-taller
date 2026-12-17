(()=>{'use strict';
const id='G-HQRCY5ECP0',key='nzer_medicion_v1';
const pages=new Set(['/','/nosotros/','/propuesta/','/videos/','/blog/','/admision/','/psico/','/guarderia-expres/','/guarderia-por-horas/','/trabaja-con-nosotros/','/privacidad/','/terminos/','/consultas/']);
const route=location.pathname.replace(/index\.html$/,'');
if(location.origin!=='https://nzerkids.com'||!pages.has(route))return;
const page='https://nzerkids.com'+route;
let ref='';try{const prior=new URL(document.referrer);if(['http:','https:'].includes(prior.protocol))ref=prior.origin+'/';}catch{}
let choice=null;try{choice=localStorage.getItem(key);}catch{}
let active=false;
const g=(...args)=>{window.dataLayer=window.dataLayer||[];window.dataLayer.push((function(){return arguments;})(...args));};
const deny={analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'};
function event(name,extra={}){
 if(active)g('event',name,{...extra,send_to:id,page_location:page,page_referrer:ref,page_title:'NZER Kids '+route});
}
function start(){
 if(active||choice!=='yes')return;
 active=true;window['ga-disable-'+id]=false;
 g('consent','default',deny);g('consent','update',{...deny,analytics_storage:'granted'});
 g('js',new Date());
 g('config',id,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,allow_enhanced_conversions:false,page_location:page,page_referrer:ref,page_title:'NZER Kids '+route,cookie_expires:15552000,cookie_update:false});
 event('page_view');if(route==='/admision/')event('admision_vista');
 const tag=document.createElement('script');tag.async=true;tag.src='https://www.googletagmanager.com/gtag/js?id='+id;tag.referrerPolicy='no-referrer';tag.dataset.nzMeasurement='yes';document.head.append(tag);
}
function pick(value){
 const revoke=active&&value==='no';
 choice=value;try{localStorage.setItem(key,value);}catch{}
 if(revoke){window['ga-disable-'+id]=true;active=false;
 for(const name of ['_ga','_ga_'+id.slice(2)])for(const domain of ['', '; Domain=nzerkids.com'])document.cookie=name+'=; Max-Age=0; Path=/; Secure; SameSite=Lax'+domain;
 }
 if(value==='yes')start();
 document.querySelector('#nz-measure-notice')?.remove();
 if(revoke)location.reload();
}
function notice(){
 if(document.getElementById('nz-measure-notice'))return;
 const box=document.createElement('section');box.id='nz-measure-notice';box.className='nz-measure-notice';box.setAttribute('aria-label','Preferencias de medición');
 const inner=document.createElement('div');inner.className='nz-measure-inner';
 const title=document.createElement('h2');title.textContent='NZER y las cookies';inner.append(title);
 const copy=document.createElement('p');copy.textContent='Usamos cookies opcionales de Google Analytics para medir visitas, reproducciones y clics. ';
 const privacy=document.createElement('a');privacy.href='/privacidad/';privacy.textContent='Política de privacidad';
 const cookies=document.createElement('a');cookies.href='/privacidad/#cookies';cookies.textContent='Política de cookies';
 copy.append(privacy,' y ',cookies,'.');inner.append(copy);
 const actions=document.createElement('div');actions.className='nz-measure-actions';
 for(const [label,value] of [['Aceptar','yes'],['Rechazar','no']]){
  const button=document.createElement('button');button.type='button';button.textContent=label;button.className='nz-measure-'+(value==='yes'?'accept':'reject');button.addEventListener('click',()=>pick(value));actions.append(button);
 }
 inner.append(actions);box.append(inner);document.body.append(box);
}
document.querySelector('[data-nz-medicion-preferencias]')?.addEventListener('click',notice);
document.addEventListener('click',e=>{
 const link=e.target instanceof Element?e.target.closest('a[href]'):null;
 if(!link||!active)return;
 const url=new URL(link.href,location.origin);
 if(url.origin===location.origin&&(url.pathname==='/admision/'&&route!=='/admision/'||route==='/admision/'&&url.hash==='#consulta-admision'))event('consultar_vacantes');
 if((url.hostname==='wa.me'||url.hostname==='api.whatsapp.com')&&link.hasAttribute('data-nz-admision-handoff')===false)event('whatsapp_clic');
});
document.addEventListener('nzer:admision-ficha-preparada',()=>{if(route==='/admision/')event('admision_ficha_preparada');});
for(const [selector,videoName] of [['#jugar-juntos video','jugar_juntos'],['video:has(source[src="/media/admision-2027.mp4"])','admision_2027']]){
 const video=document.querySelector(selector);if(!video)continue;let counted=false;
 video.addEventListener('play',()=>{if(active&&!counted){counted=true;event('video_inicio',{video_name:videoName});}});
}
if(choice==='yes')start();else if(choice!=='no')notice();
})();