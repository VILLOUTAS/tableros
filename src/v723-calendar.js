import {permitted} from './v5-domain.js';
import {validDate} from './v51-domain.js';
import {addDays71,visibleEvents71} from './v71-calendar.js';

export const canMove723=user=>permitted(user,'calendarMove');
export const movable723=e=>['schedule','task'].includes(e.source)&&!['completed','cancelled'].includes(e.status);
export const daysBetween723=(a,b)=>Math.round((Date.parse(b+'T12:00:00Z')-Date.parse(a+'T12:00:00Z'))/86400000);
export const taskKind723=t=>t.planningKind||(t.general?'general':/fabricacion|armado de mueble/.test((t.name+' '+(t.serviceSnapshot?.catalogPath||[]).join(' ')).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase())?'fabrication':t.area);

// Read saved physical quantities. Do not run the optimizer or derive these from prices.
export function quoteLoad723(p){
 const result={boards:0,slabs:0,unknown:false};
 const rows=p.calculationSnapshot?.materialSummaries;
 if(rows?.length){for(const r of rows){const n=Number(r.boardCount);if(r.boardCount!=null&&Number.isFinite(n)&&n>=0)result[(r.isStone??p.workType==='slabs')?'slabs':'boards']+=n;else result.unknown=true;}return result;}
 const n=p.summary?.boardCount??p.calculationSnapshot?.summary?.boardCount;
 if(['boards','slabs'].includes(p.workType)){if(n!=null&&Number.isFinite(Number(n))&&Number(n)>=0)result[p.workType]=Number(n);else result.unknown=true;}
 return result;
}
export function eventLoad723(e,projects){
 if(e.source==='trip'){const unique=new Map((e.trip.stops||[]).flatMap(s=>s.orders||[]).map(p=>[p.id,p]));return {boards:[...unique.values()].reduce((n,p)=>n+(p.boardCount||0),0),slabs:[...unique.values()].reduce((n,p)=>n+(p.slabCount||0),0),unknown:false};}
 if(e.source==='task'&&e.task.general)return {boards:Number(e.task.planningLoad?.boards)||0,slabs:Number(e.task.planningLoad?.slabs)||0,unknown:false};
 const ids=new Set(e.quoteIds||[]);return projects.filter(p=>ids.has(p.id)).reduce((a,p)=>{const q=quoteLoad723(p);a.boards+=q.boards;a.slabs+=q.slabs;a.unknown||=q.unknown;return a;},{boards:0,slabs:0,unknown:false});
}
export function loadIndex723(events,projects){
 const loads=new Map(projects.map(p=>[p.id,{...quoteLoad723(p),workType:p.workType}])),owners=new Map();
 const compare=(a,b)=>(a.source==='schedule'?0:1)-(b.source==='schedule'?0:1)||a.startDate.localeCompare(b.startDate)||a.key.localeCompare(b.key);
 for(const e of events){if(e.status==='cancelled'||!validDate(e.startDate)||!['boards','slabs'].includes(e.kind))continue;for(const id of e.quoteIds||[]){const key=e.kind+':'+id,old=owners.get(key);if(!old||compare(e,old)<0)owners.set(key,e);}}
 const rows=[...owners].map(([key,event])=>({area:event.kind,quoteId:key.slice(event.kind.length+1),event}));
 for(const e of events.filter(e=>e.source==='task'&&e.task.general&&e.status!=='cancelled')){const id='standalone:'+e.id,load=eventLoad723(e,projects);loads.set(id,load);for(const area of ['boards','slabs'])if(load[area]>0)rows.push({area,quoteId:id,event:e,standalone:true});}
 return {loads,rows};
}
export function dailyLoad723(events,projects,kind,day,person='',search='',index=loadIndex723(events,projects)){
 const visible=visibleEvents71(events,kind,day,person,search),visibleQuotes=new Set(visible.flatMap(e=>(e.quoteIds||[]).map(id=>e.kind+':'+id)));
 const activities=visible.filter(e=>e.source!=='schedule'||!visible.some(t=>t.source==='task'&&t.kind===e.kind&&t.quoteIds.some(id=>e.quoteIds.includes(id))));
 const result={boards:0,slabs:0,orders:0,activities:activities.length,continuations:activities.filter(e=>e.startDate<day).length,unknown:0};
 const orders=new Set();
 for(const {area,quoteId,event:owner,standalone} of index.rows){const load=index.loads.get(quoteId);if(!load)continue;
  // Each quote/area contributes once, on its production start, even with many services or people.
  if(owner.startDate!==day||!(standalone?visible.some(e=>e.key===owner.key):visibleQuotes.has(area+':'+quoteId)))continue;
  if(load[area]>0){result[area]+=load[area];orders.add(quoteId);}else if(load.unknown&&load.workType===area){result.unknown++;orders.add(quoteId);}
 }
 result.orders=orders.size;return result;
}
export function linkedTasks723(event,tasks){
 if(event.source!=='schedule')return [];
 return tasks.filter(t=>{const start=t.plannedStart||t.startDate,end=t.plannedEnd||t.plannedEndDate||start;return !['completed','cancelled'].includes(t.status)&&event.quoteIds?.includes(t.quoteId)&&taskKind723(t)===event.kind&&validDate(start)&&validDate(end)&&end>=start&&start>=event.startDate&&end<=(event.endDate||event.startDate);});
}
export function shiftedTask723(t,start,end,by,at){
 const oldStart=t.plannedStart||t.startDate,delta=daysBetween723(oldStart,start),previous={plannedStart:t.plannedStart||null,plannedEnd:t.plannedEnd||null,startDate:t.startDate||null,plannedEndDate:t.plannedEndDate||null,assignments:t.assignments||[],version:t.version,by,at};
 return {...t,plannedStart:start,plannedEnd:end||null,...(t.startDate?{startDate:start}:{}),...(t.plannedEndDate?{plannedEndDate:end||null}:{}),assignments:(t.assignments||[]).map(a=>({...a,startDate:addDays71(a.startDate,delta),endDate:a.endDate?addDays71(a.endDate,delta):null})),version:Number(t.version||0)+1,updatedBy:by,updatedAt:at,planningHistory:[...(t.planningHistory||[]),previous]};
}
