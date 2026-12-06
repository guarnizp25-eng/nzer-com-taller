'use strict';
const DAY=86400000;
const localParts=new Intl.DateTimeFormat('en-GB',{timeZone:'America/Lima',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
function peruClock(now){
  const m={};localParts.formatToParts(now).forEach(p=>m[p.type]=p.value);
  const iso=m.year+'-'+m.month+'-'+m.day;
  return {iso,day:Date.parse(iso+'T00:00:00Z'),minute:+m.hour*60+(+m.minute)};
}
function interpret(date,time,hours,now=new Date()){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)||![1,2,3].includes(hours))return {error:'Revisa la fecha, la hora y la duración.'};
  const stamp=Date.parse(date+'T00:00:00Z'), today=peruClock(now);
  if(!Number.isFinite(stamp)||new Date(stamp).toISOString().slice(0,10)!==date||stamp<today.day||stamp>today.day+30*DAY)return {error:'Elige una fecha entre hoy y los próximos 30 días.'};
  const [h,m]=time.split(':').map(Number), start=h*60+m, end=start+hours*60, day=new Date(stamp).getUTCDay();
  if(stamp===today.day&&start<=today.minute)return {error:'Para hoy, elige una hora que aún no haya pasado.'};
  // Boundaries provided by NZER. Unconfirmed start times are for manual review.
  if(day===6 && (start<1110||end>1320) || day>=1 && day<=5 && end>1020 ||
     day===0&&(end>1320||start<1020&&end>1020))return {error:'Ese horario queda fuera de atención. Prueba otra hora o duración.'};
  const rate=stamp===today.day?15:10;
  return {date,time,hours,end,rate,total:rate*hours};
}
const NZ_ORIGINS=['https://nzerkids.com','https://www.nzerkids.com'];
const NZ_TAB='Solicitudes';
function doPost(e){
  const p=e&&e.parameter||{}, origin=String(p.origin||''),nonce=String(p.nonce||'');
  if(!NZ_ORIGINS.includes(origin)||!/^[a-f0-9-]{36}$/i.test(nonce))return HtmlService.createHtmlOutput('Solicitud no válida.');
  let outcome;
  try{outcome=saveRequest_(p);}catch(err){outcome={error:'No se pudo guardar. Intenta de nuevo.'};}
  const data=JSON.stringify(Object.assign({channel:'nzer-reserva',nonce},outcome)).replace(/</g,'\\u003c');
  return HtmlService.createHtmlOutput('<!doctype html><meta charset="utf-8"><script>window.top.postMessage('+data+','+JSON.stringify(origin)+');</script>').setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}
function clean_(p){
  if(p.website||!/^[a-f0-9-]{36}$/i.test(String(p.id||'')))return {error:'Solicitud no válida.'};
  const q=interpret(String(p.date||''),String(p.time||''),Number(p.hours));
  if(q.error)return q;
  if(Number(p.expectedRate)!==q.rate)return {error:'Cambió la tarifa al cambiar el día. Vuelve a seleccionar el horario antes de enviar.'};
  const adult=String(p.adult||'').trim().replace(/\s+/g,' ');
  const phone=String(p.phone||'').trim().replace(/[\s-]/g,'').replace(/^\+?51(?=9\d{8}$)/,'');
  if(adult.length<2||adult.length>80||!/^9\d{8}$/.test(phone))return {error:'Revisa el nombre y el celular de contacto.'};
  return Object.assign(q,{adult,phone});
}
function saveRequest_(p){
  if(p.website||!/^[a-f0-9-]{36}$/i.test(String(p.id||'')))return {error:'Solicitud no válida.'};
  const props=PropertiesService.getScriptProperties(), id=props.getProperty('NZER_SHEET_ID');
  if(!id)return {error:'La recepción aún no está habilitada.'};
  const lock=LockService.getScriptLock();
  if(!lock.tryLock(3000))return {error:'La recepción está ocupada. Intenta otra vez.'};
  try{
    const tab=SpreadsheetApp.openById(id).getSheetByName(NZ_TAB);
    if(!tab)throw new Error('Config');
    const n=tab.getLastRow();
    if(n>1&&tab.getRange(2,1,n-1,1).createTextFinder(p.id).matchEntireCell(true).findNext())return {ok:true};
    const q=clean_(p);
    if(q.error)return q;
    const actualTime=String(q.end/60|0).padStart(2,'0')+':'+String(q.end%60).padStart(2,'0');
    // Force plain text for values influenced by the submitter (no formulas).
    tab.appendRow([p.id,new Date(),"'"+q.date,"'"+q.time,"'"+actualTime,q.hours,q.rate,q.total,"'"+q.adult,"'"+q.phone,'Pendiente']);
    SpreadsheetApp.flush();
    return {ok:true};
  } finally{lock.releaseLock();}
}

function configurarRecepcion(){
  const props=PropertiesService.getScriptProperties();
  const current=props.getProperty('NZER_SHEET_ID');
  if(current) return;
  const sheet=SpreadsheetApp.create('NZER Kids · Solicitudes de cuidado');
  sheet.setSpreadsheetTimeZone('America/Lima');
  const tab=sheet.getSheets()[0].setName(NZ_TAB);
  tab.appendRow(['ID','Recibida','Fecha','Inicio','Recojo','Horas','Tarifa','Total','Apoderado','Celular','Estado']);
  tab.setFrozenRows(1);SpreadsheetApp.flush();
  props.setProperty('NZER_SHEET_ID',sheet.getId());
  console.log('Recepción preparada: '+sheet.getUrl());
}
