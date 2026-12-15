import {randomUUID} from 'node:crypto';
import {atomic} from './v55-server.mjs';
import {scheduleLock51,oldSchedules} from './v51-server.mjs';
import {fail} from './v5-server.mjs';
import {validDate} from './src/v51-domain.js';
import {calendarEvents71,addDays71} from './src/v71-calendar.js';
import {canMove723,movable723,linkedTasks723,shiftedTask723,daysBetween723} from './src/v723-calendar.js';

export function registerV723Routes(app,{db,authenticate,csrf,canReadProject}){
 app.post('/api/v723/calendar/move',authenticate,csrf,async(req,res)=>{
  const u=req.auth.user,b=req.body||{};
  if(!canMove723(u))throw fail('Sin permiso para reprogramar trabajos.',403);
  if(!['task','schedule'].includes(b.source)||typeof b.id!=='string'||b.id.length>180)throw fail('Trabajo de calendario inválido.');
  if(!Number.isInteger(b.version)||b.version<0||!validDate(b.startDate)||b.endDate&&(!validDate(b.endDate)||b.endDate<b.startDate)||b.source==='schedule'&&!validDate(b.endDate))throw fail('Revisa las fechas de inicio y término.');
  const legacy=b.source==='schedule'&&b.id.startsWith('legacy:')?b.id.slice(7):null,id=legacy?'legacy-'+legacy:b.id,key=b.source+':'+id;
  const first=await db.getV5(key)||(legacy&&oldSchedules([await db.getProject(legacy)].filter(Boolean),[])[0]);
  if(!first)throw fail('Trabajo no encontrado.',404);
  const action=async tx=>{
   const stored=await tx.getV5(key),allSchedules=await tx.listV5('schedule:'),projects=await tx.listProjects(u),tasks=await tx.listV5('task:');
   const current=stored||(legacy&&oldSchedules(projects,allSchedules).find(s=>s.id===b.id));
   if(!current)throw fail('Trabajo no encontrado.',404);
   if(current.tripId8)throw fail('Reprograma esta actividad desde Viajes de despacho.',409);
   const quoteIds=b.source==='task'?(current.quoteId?[current.quoteId]:[]):current.quoteIds||[];
   for(const quoteId of quoteIds){const p=await tx.getProject(quoteId);if(!p||!canReadProject(u,p))throw fail('Proyecto no encontrado.',404);}
   if(b.source==='task'&&!current.quoteId&&!current.general)throw fail('Trabajo sin proyecto válido.',404);
   if(Number(current.version||0)!==b.version)throw fail('El trabajo cambió. Actualiza el calendario antes de reprogramar.',409);
   const event=calendarEvents71(projects,b.source==='schedule'?[current]:[],{tasks:b.source==='task'?[current]:[]},[])[0];
   if(!event||!movable723(event))throw fail('El trabajo está cerrado o no tiene fechas para trasladar.',409);
   const end=b.endDate||null,oldEnd=event.openEnd?null:event.endDate;
   if(event.startDate===b.startDate&&oldEnd===end)throw fail('Selecciona fechas diferentes.');
   const delta=daysBetween723(event.startDate,b.startDate),linked=linkedTasks723(event,tasks);
   if(linked.some(t=>addDays71(t.plannedEnd||t.plannedEndDate||t.plannedStart||t.startDate,delta)>end))throw fail('La nueva fecha de término debe incluir las tareas trasladadas.');
   const versions=b.taskVersions||[];
   if(!Array.isArray(versions)||versions.length!==linked.length||new Set(versions.map(t=>t.id)).size!==versions.length||linked.some(t=>!versions.some(v=>v.id===t.id&&v.version===t.version)))throw fail('Las tareas del pedido cambiaron. Actualiza el calendario antes de reprogramar.',409);
   const at=new Date().toISOString(),audit={id:randomUUID(),source:b.source,sourceId:current.id,quoteIds,from:{startDate:event.startDate,endDate:oldEnd},to:{startDate:b.startDate,endDate:end},reason:String(b.reason||'').trim().slice(0,500),by:u.id,at,taskIds:linked.map(t=>t.id)};
   if(b.source==='task')await tx.putV5(key,shiftedTask723(current,b.startDate,end,u.id,at));
   else{
    const {history,...previous}=current;
    await tx.putV5(key,{...previous,id,legacy:undefined,legacyQuoteId:current.legacyQuoteId||legacy||null,startDate:b.startDate,endDate:end,version:b.version+1,updatedAt:at,updatedBy:u.id,history:[...(history||[]),previous]});
    for(const t of linked){const start=t.plannedStart||t.startDate,finish=t.plannedEnd||t.plannedEndDate||null;await tx.putV5('task:'+t.id,shiftedTask723(t,addDays71(start,delta),finish?addDays71(finish,delta):null,u.id,at));}
   }
   await tx.putV5('calendar723-audit:'+audit.id,audit);
   return {id,version:b.version+1,startDate:b.startDate,endDate:end,movedTasks:linked.length};
  };
  const result=b.source==='schedule'?await scheduleLock51(db,first.groupId||legacy,key,action):await atomic(db,'production:'+first.groupId,action);
  res.json({moved:result});
 });
}
