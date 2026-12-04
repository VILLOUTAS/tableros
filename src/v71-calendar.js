import {taskTeam7} from './v7-domain.js';
import {normalizeSearch,validDate} from './v51-domain.js';
export const CALENDAR_VIEWS71={boards:'Tableros',slabs:'Placas',installations:'Instalaciones',general:'Otras actividades',operators:'Operadores',dispatch:'Despachos',fabrication:'Fabricación',total:'Total'};
export const chileDate71=()=>new Date().toLocaleDateString('en-CA',{timeZone:'America/Santiago'});
export function addDays71(date,days){const d=new Date(date+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+days);return d.toISOString().slice(0,10);}
export function calendarDays71(month,anchor,period){if(period==='week'){const d=validDate(anchor)?anchor:month+'-01',day=new Date(d+'T12:00:00Z').getUTCDay(),monday=addDays71(d,-((day+6)%7));return Array.from({length:7},(_,i)=>addDays71(monday,i));}const first=month+'-01',offset=(new Date(first+'T12:00:00Z').getUTCDay()+6)%7;return Array.from({length:42},(_,i)=>addDays71(first,i-offset));}
export function eventOnDay71(e,day){return e.status!=='cancelled'&&validDate(e.startDate)&&e.startDate<=day&&(e.endDate||e.startDate)>=day;}
export function calendarEvents71(projects,schedules=[],operations={},dispatches=[]){
 const ids=new Set(projects.map(p=>p.id)),byId=new Map(projects.map(p=>[p.id,p])),labels=qs=>{const ps=qs.map(id=>byId.get(id)).filter(Boolean);return {client:[...new Set(ps.map(p=>p.project.clientName))].join(', '),project:[...new Set(ps.map(p=>p.project.projectName))].join(', ')};};
 const events=schedules.filter(s=>s.quoteIds?.some(id=>ids.has(id))).map(s=>({...s,...labels(s.quoteIds),source:'schedule',key:'schedule:'+s.id,operatorIds:s.operatorIds||[]}));
 for(const t of operations.tasks||[]){if(t.status==='cancelled'||!validDate(t.plannedStart||t.startDate))continue;if(t.quoteId&&!ids.has(t.quoteId))continue;const text=normalizeSearch(t.name+' '+(t.serviceSnapshot?.catalogPath||[]).join(' ')),kind=t.general?'general':/fabricacion|armado de mueble/.test(text)?'fabrication':t.area;
  events.push({id:t.id,key:'task:'+t.id,source:'task',task:t,kind,title:t.name,...labels(t.quoteId?[t.quoteId]:[]),quoteIds:t.quoteId?[t.quoteId]:[],startDate:t.plannedStart||t.startDate,endDate:t.plannedEnd||t.plannedEndDate||t.plannedStart||t.startDate,openEnd:!t.plannedEnd&&!t.plannedEndDate,status:t.status==='completed'?'completed':t.status==='in_progress'?'in_progress':t.status==='waiting'?'waiting':'scheduled',operatorIds:t.operatorIds||(t.operatorId?[t.operatorId]:[]),responsible:t.operator});
 }
 for(const d of dispatches){if(!d.quoteIds?.some(id=>ids.has(id)))continue;const date=d.confirmedDate||d.proposedDate||d.date;events.push({id:d.id,key:'dispatch:'+d.id,source:'dispatch',kind:'dispatch',title:d.projectName||'Despacho',client:d.clientName,project:d.projectName,quoteIds:d.quoteIds,startDate:date,endDate:date,status:d.status==='cancelled'?'cancelled':d.status==='delivered'?'completed':d.status==='dispatched'?'in_progress':'scheduled',proposed:!d.confirmedDate,operatorIds:d.operatorIds||[]});}
 return events;
}
export const eventTeam71=(event,day)=>event.source==='task'?taskTeam7(event.task,day):event.operatorIds||[];
export function visibleEvents71(events,kind,day,person='',search=''){
 return events.filter(e=>eventOnDay71(e,day)&&(!person||eventTeam71(e,day).includes(person))&&normalizeSearch([e.client,e.project,e.title,e.id].join(' ')).includes(normalizeSearch(search))&&(kind==='total'||kind==='operators'||e.kind===kind)).filter(e=>kind==='operators'||e.source!=='task'||!events.some(s=>s.source==='schedule'&&s.kind===e.kind&&s.quoteIds.some(id=>e.quoteIds.includes(id))&&eventOnDay71(s,day)));
}
