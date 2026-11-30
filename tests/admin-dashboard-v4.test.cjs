const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const core=require('../admin-demo/admin-dashboard-v4-core.js');

const demo={
 products:[
  {id:'p1',name:'Bloques',sku:'NZ-001',category:'Construcción',price:89,cost:0,stock:3,status:'Preparado',image:'https://example.com/bloques.png'},
  {id:'p2',name:'Rompecabezas',sku:'NZ-002',category:'Construcción',price:45,cost:20,stock:0,status:'Borrador',image:''},
  {id:'p3',name:'Pista',sku:'NZ-003',category:'Carros',price:50,cost:25,stock:8,status:'Preparado',image:'https://example.com/pista.png'}
 ],
 campaigns:[{id:'camp-1',title:'Prueba',status:'Borrador'}]
};
test('catalog summary derives from local fields, not invented sales or inventory',()=>{
 const d=core.summarize(demo);
 assert.equal(d.demo,true);
 assert.equal(d.products,3);
 assert.equal(d.unitNotes,11);
 assert.equal(d.prepared,2);
 assert.equal(d.draft,1);
 assert.equal(d.noCost,1);
 assert.equal(d.noImage,1);
 assert.equal(d.outOfStock,1);
 assert.equal(d.lowStock,1);
 assert.equal(d.needReview,2);
 assert.equal(d.completeProfiles,1);
 assert.equal(d.draftCampaigns,1);
 assert.deepEqual(d.pendingCategories,[['Construcción',2],['Carros',1]]);
 for(const k of ['realSales','realOrders','realProfit','realInventory'])assert.equal(d[k],null);
});
test('empty catalog and malformed fields cannot produce NaN or bogus negative stock',()=>{
 const empty=core.summarize(null);
 assert.equal(empty.products,0);assert.equal(empty.unitNotes,0);assert.equal(empty.realSales,null);
 const d=core.summarize({products:[{id:'x',name:' ',price:'foo',stock:-5,status:'Borrador',cost:NaN}]});
 assert.equal(d.products,1);assert.equal(d.unitNotes,0);assert.equal(d.noPrice,1);
 assert.equal(d.needReview,1);
 assert.ok(d.reviewed[0].issues.some(x=>x.code==='sin-nombre'));
 assert.ok(d.reviewed[0].issues.some(x=>x.code==='sin-unidades'));
});
test('dashboard home becomes default, while products editor, inventory and orders are preserved',()=>{
 const html=fs.readFileSync('admin-demo/index.html','utf8');
 assert.match(html,/id="view-inicio" class="view nza4-dashboard"/);
 assert.match(html,/data-section="inicio" class="active"/);
 assert.match(html,/render\(\);nav\('inicio'\)/);
 assert.match(html,/id="view-productos"/);
 assert.match(html,/id="nzaQuickEdit"/);
 assert.match(html,/id="view-inventario"/);
 assert.match(html,/id="view-promociones"/);
 assert.match(html,/id="view-pedidos"/);
 assert.match(html,/id="view-publicar"/);
 assert.match(html,/admin-dashboard-v4-core\.js/);
 assert.match(html,/admin-dashboard-v4\.js/);
 assert.match(html,/admin-dashboard-v4\.css/);
});
test('dashboard JavaScript parses; KPIs reflect edited local catalog and provide navigation',()=>{
 const src=fs.readFileSync('admin-demo/admin-dashboard-v4.js','utf8');
 new vm.Script(src);
 const ids=['view-inicio','nza4Kpis','nza4PendingCount','nza4Alerts','nza4Readiness','nza4ReviewProducts','nza4Categories','nza4Campaigns','nza4AddProduct'];
 const elements=new Map(ids.map(id=>[id,{id,innerHTML:'',textContent:'',listeners:{},addEventListener(name,handler){this.listeners[name]=handler;}}]));
 let saved=structuredClone(demo),calls=[];
 const fakeApi={getData:()=>saved,nav:id=>calls.push(['nav',id]),openProduct:p=>calls.push(['openProduct',p&&p.id])};
 const listeners={};
 const doc={getElementById:id=>elements.get(id)||null,querySelector:sel=>sel==='[data-section="inicio"]'?{addEventListener:(type,fn)=>listeners.nav=fn}:null};
 const sandbox={window:{NZER_ADMIN_MOCK:fakeApi,NZER_ADMIN_DASHBOARD_CORE:core,addEventListener:(n,fn)=>listeners[n]=fn},document:doc,
  Intl,Number,String,Math,console};
 vm.runInNewContext(src,sandbox);
 assert.match(elements.get('nza4Kpis').innerHTML,/Fichas por revisar/);
 assert.match(elements.get('nza4Alerts').innerHTML,/Costos pendientes/);
 saved.products[0].cost=35;
 listeners['nzer-admin-updated']();
 assert.match(elements.get('nza4Readiness').innerHTML,/2\/3/);
 const event={target:{closest:()=>({dataset:{nza4Edit:'p1'}})}};
 elements.get('view-inicio').listeners.click(event);
 assert.deepEqual(calls,[['nav','productos'],['openProduct','p1']]);
 elements.get('nza4AddProduct').listeners.click();
 assert.deepEqual(calls.slice(-2),[['nav','productos'],['openProduct',undefined]]);
});


test('estimated margin only exists when cost and price were deliberately entered',()=>{
 assert.equal(core.margin(89,0),null);
 assert.equal(core.margin(0,22),null);
 assert.equal(core.margin(89,40).amount,49);
 assert.equal(core.margin(89,40).percentage,55.06);
 assert.equal(core.margin(30,40).amount,-10);
 assert.equal(core.margin(30,40).percentage,-33.33);
});
test('product quick editor includes reference cost but keeps stock read-only',()=>{
 const html=fs.readFileSync('admin-demo/index.html','utf8');
 const script=fs.readFileSync('admin-demo/admin-v2.js','utf8');
 new vm.Script(script);
 assert.match(html,/Costo estimado de prueba \(S\/\)/);
 assert.match(html,/id="nza4ProductMargin"/);
 assert.match(html,/name="stock"[^>]*readonly/);
 assert.match(script,/p\.cost=cost/);
 assert.match(script,/actualizarMargenReferencial_/);
 assert.match(script,/stock\.readOnly=true/);
});
