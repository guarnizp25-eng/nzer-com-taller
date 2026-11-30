/* NZER shared catalog API · Google Apps Script.
 * Deploy as Web App, execute as owner, access Anyone.
 * Set Script Properties: NZER_SHEET_ID, NZER_ADMIN_SECRET (random 48+ chars).
 * The secret MUST NOT be embedded in the public website; use only from a private admin session.
 * For production replace bearer secret with verified Google Identity login.
 */
const PROP=PropertiesService.getScriptProperties();
function sheet_(){const id=PROP.getProperty('NZER_SHEET_ID');if(!id)throw Error('Missing NZER_SHEET_ID');const ss=SpreadsheetApp.openById(id);return ss.getSheetByName('NZER_CATALOG')||ss.insertSheet('NZER_CATALOG')}
function read_(){const sh=sheet_(),v=sh.getRange('A1').getValue();if(!v)return {version:0,products:[]};const d=JSON.parse(v);if(!Array.isArray(d.products))throw Error('Invalid catalog');return d}
function out_(obj){return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON)}
function public_(d){return {version:d.version||0,updatedAt:d.updatedAt||null,products:d.products.filter(p=>p&&p.status==='Publicado'&&p.name&&p.sku&&Number.isFinite(Number(p.price))).map(p=>({id:String(p.id),sku:String(p.sku),name:String(p.name),category:String(p.category||'Otros'),price:Number(p.price),stock:Math.max(0,Number(p.stock)||0),description:String(p.description||''),image:/^https:\/\//i.test(String(p.image||''))?String(p.image):''}))}}
function doGet(){try{return out_({ok:true,catalog:public_(read_())})}catch(e){return out_({ok:false,error:'Catalog unavailable'})}}
function doPost(e){
 const lock=LockService.getScriptLock();lock.waitLock(30000);
 try{
  const body=JSON.parse(e.postData.contents||'{}');
  const secret=PROP.getProperty('NZER_ADMIN_SECRET');
  if(!secret||secret.length<48||body.secret!==secret)return out_({ok:false,error:'Unauthorized'});
  if(body.action!=='publish'||!Array.isArray(body.products)||body.products.length>10000)return out_({ok:false,error:'Invalid request'});
  const previous=read_(),existing=new Map(previous.products.map(p=>[p.sku,p]));
  const seen=new Set();
  const products=body.products.map(p=>{
   if(!p||!p.sku||!p.name||seen.has(p.sku))throw Error('Duplicate or invalid SKU');
   seen.add(p.sku);
   const old=existing.get(p.sku);
   if(old&&old.id!==p.id)throw Error('SKU identity mismatch');
   const price=Number(p.price),stock=Number(p.stock);
   if(!Number.isFinite(price)||price<0||!Number.isSafeInteger(stock)||stock<0)throw Error('Invalid amounts');
   if(!['Publicado','Preparado','Borrador'].includes(p.status))throw Error('Invalid status');
   return {id:String(p.id).slice(0,100),sku:String(p.sku).slice(0,80),name:String(p.name).slice(0,120),category:String(p.category||'Otros').slice(0,80),price,stock,status:p.status,description:String(p.description||'').slice(0,2000),image:/^https:\/\//i.test(String(p.image||''))?String(p.image):''};
  });
  const version=(previous.version||0)+1,updatedAt=new Date().toISOString(),next={version,updatedAt,products};
  const sh=sheet_();sh.getRange('A1').setValue(JSON.stringify(next));SpreadsheetApp.flush();
  return out_({ok:true,version,updatedAt,published:public_(next).products.length});
 }catch(err){return out_({ok:false,error:String(err.message||err)})}finally{lock.releaseLock()}
}
