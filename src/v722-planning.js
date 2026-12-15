import {addDays71,chileDate71,calendarDays71} from './v71-calendar.js';
import {validDate} from './v51-domain.js';
import {dailyLoad723,loadIndex723} from './v723-calendar.js';
export const PLANNING_KINDS722={boards:'Tableros y enchape',slabs:'Corte de placas',installations:'Instalaciones',postSale:'Postventa',dispatch:'Despachos',fabrication:'Fabricación',general:'Otras actividades'};
export const DEFAULT_PLANNING722={version:0,days:{boards:3,slabs:2,installations:7,postSale:10,dispatch:null,fabrication:null,general:null},basis:'business',anchor:'paid',excludedDates:[]};
export const planningConfig722=c=>({...DEFAULT_PLANNING722,...c,days:{...DEFAULT_PLANNING722.days,...c?.days},excludedDates:c?.excludedDates||[]});
export function addWorkingDays722(start,count,config){const c=planningConfig722(config);let date=start,n=0;while(n<count){date=addDays71(date,1);const day=new Date(date+'T12:00:00Z').getUTCDay();if(c.basis==='calendar'||day!==0&&day!==6&&!c.excludedDates.includes(date))n++;}return date;}
export const dateChile722=value=>value?new Date(value).toLocaleDateString('en-CA',{timeZone:'America/Santiago'}):'';
export function deadline722(event,projects,config){
 const c=planningConfig722(config),days=c.days[event.kind];if(!days)return {date:null,anchor:null,fallback:false};
 const quotes=projects.filter(p=>event.quoteIds?.includes(p.id)),paid=quotes.map(p=>dateChile722(p.milestones?.facturado_pagado?.at)).filter(validDate),manualPaid=event.task?.paymentState==='paid'?event.task.paidDate:null;
 const anchor=c.anchor==='paid'?(paid.sort()[0]||manualPaid||event.startDate):event.startDate;
 return {date:validDate(anchor)?addWorkingDays722(anchor,days,c):null,anchor,fallback:c.anchor==='paid'&&!paid.length&&!manualPaid};
}
export const PROGRESS722={unpaid:{label:'Por pagar',color:'gray'},paid:{label:'Pagado · por iniciar',color:'blue'},production:{label:'En producción',color:'yellow'},late:{label:'Fuera de plazo',color:'red'},finished:{label:'Trabajo terminado',color:'orange'},delivered:{label:'Trabajo entregado',color:'green'}};
export function progress722(event,projects,config,today=chileDate71()){
 const quotes=projects.filter(p=>event.quoteIds?.includes(p.id)),task=event.task,deadline=deadline722(event,projects,config);
 let stage;if(event.status==='cancelled')return {label:'Anulado',color:'gray',stage:'cancelled',deadline};
 if(event.delivered||task?.deliveredAt||quotes.length&&quotes.every(p=>p.project.status==='entregado'))stage='delivered';
 else if(event.status==='completed'||quotes.length&&quotes.every(p=>['despacho','entregado'].includes(p.project.status)))stage='finished';
 else if(task?.paymentState==='pending'||quotes.some(p=>['cotizacion','facturacion'].includes(p.project.status)))stage='unpaid';
 else if(deadline.date&&deadline.date<today)stage='late';
 else if(event.status==='in_progress'||event.productionStarted||event.source==='schedule'&&quotes.some(p=>p.project.status==='produccion'))stage='production';
 else stage='paid';
 const result={...PROGRESS722[stage],stage,deadline};
 if(!quotes.length&&stage==='paid'&&task?.paymentState!=='paid')result.label=task?.planningPurpose==='reservation'?'Reserva de trabajo':'Programado';
 return result;
}
export function periodBounds722(period,anchor){
 if(period==='day')return {start:anchor,end:anchor};
 if(period==='week'){const days=calendarDays71(anchor.slice(0,7),anchor,'week');return {start:days[0],end:days[6]};}
 const month=anchor.slice(0,7),[y,m]=month.split('-').map(Number);return {start:month+'-01',end:new Date(Date.UTC(y,m,0,12)).toISOString().slice(0,10)};
}
const physicalArea722=t=>/^SER-TAB-DIM-0[1-4]$/.test(t.serviceSku)?'boards':/^SER-PLC-DIM-0[1-4]$/.test(t.serviceSku)?'slabs':null;
export function planningReport722(projects,events,tasks,work,entries,range){
 const within=d=>d&&d>=range.start&&d<=range.end,index=loadIndex723(events,projects),byTask=new Map(tasks.map(t=>[t.id,t])),rows=[],executed=new Map(),covered=new Set(),roots=new Set();let pendingValidation=0;
 const serviceMap=new Map(),service=t=>{const key=t.serviceSku+'|'+t.unit;let row=serviceMap.get(key);if(!row){row={sku:t.serviceSku,name:t.name,unit:t.unit,planned:0,executed:0};serviceMap.set(key,row);}return row;};
 const metrics={plannedTasks:0,finishedTasks:0,reservations:0};
 for(const t of tasks){if(t.status!=='cancelled'&&within(t.plannedStart||t.startDate)){if(t.planningPurpose==='reservation')metrics.reservations++;else{metrics.plannedTasks++;if(t.quantity!=null)service(t).planned+=Number(t.quantity)||0;}}if(t.status==='completed'&&within(dateChile722(t.actualEnd)))metrics.finishedTasks++;}
 const add=(day,area,n)=>{if(!within(day))return;let row=executed.get(day);if(!row){row={boards:0,slabs:0};executed.set(day,row);}row[area]+=Number(n)||0;};
 for(const w of work){if(w.cancelled||roots.has(w.id))continue;roots.add(w.id);const t=byTask.get(w.taskId);if(!t)continue;if(!w.validated&&within(w.date))pendingValidation++;if(w.validated&&within(w.date)&&(!t.general||t.incentive))service(t).executed+=Number(w.quantity)||0;const area=physicalArea722(t);if(!area)continue;if(t.quoteId)covered.add(t.quoteId+'|'+area);if(w.validated)add(w.date,area,w.quantity);}
 for(const e of entries){const t=byTask.get(e.taskId);if(e.superseded||e.productionEventId||!t)continue;if(e.validated&&within(e.date))service(t).executed+=Number(e.quantity)||0;const area=physicalArea722(t);if(!area)continue;if(t.quoteId)covered.add(t.quoteId+'|'+area);if(e.validated)add(e.date,area,e.quantity);}
 let milestoneFallbacks=0;
 for(const p of projects){const milestone=p.milestones?.despacho,day=dateChile722(milestone?.at);if(!within(day))continue;for(const area of ['boards','slabs'])if(!covered.has(p.id+'|'+area)&&Number(milestone[area])>0){add(day,area,milestone[area]);milestoneFallbacks++;}}
 for(let date=range.start;date<=range.end;date=addDays71(date,1)){const p=dailyLoad723(events,projects,'total',date,'','',index),x=executed.get(date)||{boards:0,slabs:0};rows.push({date,plannedBoards:p.boards,plannedSlabs:p.slabs,executedBoards:x.boards,executedSlabs:x.slabs,unknown:p.unknown});}
 const totals=rows.reduce((a,r)=>{for(const k of ['plannedBoards','plannedSlabs','executedBoards','executedSlabs','unknown'])a[k]+=r[k];return a;},{plannedBoards:0,plannedSlabs:0,executedBoards:0,executedSlabs:0,unknown:0});
 return {range,rows,totals,pendingValidation,milestoneFallbacks,metrics,services:[...serviceMap.values()]};
}
