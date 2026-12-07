(()=>{'use strict';
 const DAYS=['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];
 let data=null;
 const dateKey=(d=new Date())=>new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Lima',year:'numeric',month:'2-digit',day:'2-digit'}).format(d);
 const hhmm=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
 const fmt=m=>((Math.floor(m/60)%12)||12)+':'+String(m%60).padStart(2,'0')+' '+(m<720?'a. m.':'p. m.');
 const label=slots=>slots.length?slots.map(([a,b])=>(a===null?'Hasta '+fmt(b):fmt(a)+' a '+fmt(b))).join(' · '):'Cerrado';
 const get=(k,d)=>data?.special?.[k]?.[d]??data?.weekly?.[k]?.[new Date(d+'T00:00:00Z').getUTCDay()]??null;
 function grouped(k){
  const list=[];for(const d of [1,2,3,4,5,6,0]){
   const rule=data.weekly[k][d],sig=JSON.stringify(rule),last=list.at(-1);
   if(last&&last.sig===sig)last.end=d;
   else list.push({start:d,end:d,rule,sig});
  }return list;
 }
 const dayLabel=x=>DAYS[x.start]+(x.end===x.start?'':' a '+DAYS[x.end].toLowerCase());
 function updateUI(){
  const play=grouped('play');
  document.querySelectorAll('[data-nz-play-hours] dl,.nz-play-schedule-copy dl').forEach(dl=>{
   const rows=play.map(r=>{const div=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=dayLabel(r);dd.textContent=label(r.rule);div.append(dt,dd);return div;});
   dl.replaceChildren(...rows);
  });
  const today=dateKey(),opening=get('play',today),next=document.querySelector('.nz-play-opening');
  if(next&&opening){if(opening.length){const s=document.createElement('strong');s.textContent=fmt(opening[0][0]);next.replaceChildren('Hoy desde las ',s);}else next.textContent='Hoy no hay atención de Play';}
  const up=new Date(Date.parse(today+'T00:00:00Z')+30*86400000).toISOString().slice(0,10);
  const sp=Object.entries(data.special?.play??{}).filter(([d])=>d>=today&&d<=up).sort(([a],[b])=>a.localeCompare(b));
  const show=document.querySelector('[data-nz-play-exceptions]');if(show&&sp.length){
   const df=new Intl.DateTimeFormat('es-PE',{timeZone:'UTC',day:'numeric',month:'long'});
   show.textContent='Fechas especiales: '+sp.map(([d,slots])=>df.format(new Date(d+'T00:00:00Z'))+' · '+label(slots)).join('; ')+'.';show.hidden=false;
  }
  const care=grouped('care').filter(r=>r.rule.length);
  document.querySelectorAll('[data-nz-care-hours]').forEach(el=>{
   el.textContent=care.length===1&&el.tagName==='STRONG'?label(care[0].rule):care.map(r=>dayLabel(r)+', '+label(r.rule)).join('; ')||'Consulta el próximo horario con NZER.';
  });
 }
 const ready=fetch('/nzer-horarios.json',{cache:'no-cache',credentials:'omit'})
   .then(r=>{if(!r.ok)throw Error('horario');return r.json()})
   .then(x=>{if(x.version!==1||!['cuidado','visitas','play','care'].every(k=>Object.keys(x.weekly?.[k]??{}).length===7))return false;data=x;return true;}).catch(()=>false);
 window.NZHours={ready,get,weekly:(k,d)=>data?.weekly?.[k]?.[d]??null,label,fmt,hhmm,dateKey};
 const render=()=>ready.then(ok=>{if(ok)updateUI()});
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',render,{once:true});else render();
})();
