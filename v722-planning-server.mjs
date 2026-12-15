import {visibleTrips8} from './v8-server.mjs';
import {atomic} from './v55-server.mjs';
import {oldSchedules} from './v51-server.mjs';
import {fail} from './v5-server.mjs';
import {permitted,monthlyDashboard,mergeConfig} from './src/v5-domain.js';
import {internalUser,validDate} from './src/v51-domain.js';
import {calendarEvents71} from './src/v71-calendar.js';
import {PLANNING_KINDS722,planningConfig722,addWorkingDays722,periodBounds722,planningReport722} from './src/v722-planning.js';
const nonnegative=(v,label)=>{const n=Number(v||0);if(!Number.isFinite(n)||n<0||n>100000)throw fail('Revisa '+label+'.');return n;};
export async function standaloneSpec722(db,b,buildCatalog){
 const kind=b.planningKind||'general',purpose=b.planningPurpose||'work',paymentState=b.paymentState||'not_applicable';
 if(!PLANNING_KINDS722[kind]||!['work','reservation'].includes(purpose)||!['not_applicable','pending','paid'].includes(paymentState)||paymentState==='paid'&&!validDate(b.paidDate))throw fail('Revisa tipo de actividad y estado de pago.');
 const start=b.blockStartTime||'',end=b.blockEndTime||'';if((start||end)&&(!/^([01]\d|2[0-3]):[0-5]\d$/.test(start)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(end)||end<=start))throw fail('Indica un bloque horario de inicio y término válido.');
 const config=planningConfig722(await db.getV5('planning722:settings')),days=config.days[kind];
 const result={planningKind:kind,area:kind,planningPurpose:purpose,paymentState,paidDate:paymentState==='paid'?b.paidDate:null,blockStartTime:start,blockEndTime:end,clientLabel:String(b.clientLabel||'').trim().slice(0,160),projectLabel:String(b.projectLabel||'').trim().slice(0,160),planningLoad:{boards:nonnegative(b.planningBoards,'tableros previstos'),slabs:nonnegative(b.planningSlabs,'placas previstas')},plannedEnd:b.endDate||(days?addWorkingDays722(b.startDate,days,config):null)};
 if(b.serviceSku&&purpose!=='reservation'){
  const service=(await buildCatalog()).services.find(s=>s.sku===b.serviceSku&&s.active!==false&&!s.pricingPending);if(!service)throw fail('Selecciona un servicio vigente de la matriz.');
  const quantity=nonnegative(b.quantity,'cantidad del servicio');if(!quantity)throw fail('Indica la cantidad del servicio.');
  Object.assign(result,{serviceSku:service.sku,serviceSnapshot:service,quantity,unit:service.unit,payUnitRate:service.payUnitRate??null,incentive:true});
  if(/^SER-TAB-DIM-0[1-4]$/.test(service.sku)&&!result.planningLoad.boards)result.planningLoad.boards=quantity;
  if(/^SER-PLC-DIM-0[1-4]$/.test(service.sku)&&!result.planningLoad.slabs)result.planningLoad.slabs=quantity;
 }
 if(purpose==='reservation')Object.assign(result,{incentive:false,payUnitRate:0,quantity:null});
 return result;
}
export function registerPlanning722Routes(app,{db,authenticate,csrf}){
 const staff=(req,res,next)=>internalUser(req.auth.user)?next():res.status(403).json({error:'Acceso interno.'});
 app.post('/api/planning/reservations/:id/cancel',authenticate,csrf,staff,async(req,res)=>{
  if(!permitted(req.auth.user,'generalTasks'))throw fail('Sin permiso para liberar reservas.',403);const first=await db.getV5('task:'+req.params.id);if(first?.tripId8)throw fail('Cancela el viaje desde Viajes de despacho.',409);if(!first?.general||first.planningPurpose!=='reservation')throw fail('Reserva no encontrada.',404);
  const result=await atomic(db,'production:'+first.groupId,async tx=>{const old=await tx.getV5('task:'+first.id);if(old.version!==req.body.version||old.status==='cancelled')throw fail('La reserva cambió. Actualiza el calendario.',409);if((await tx.listV5('v7-work:')).some(w=>w.taskId===old.id&&!w.cancelled))throw fail('La actividad tiene producción registrada.');const next={...old,status:'cancelled',version:old.version+1,cancelledBy:req.auth.user.id,cancelledAt:new Date().toISOString(),planningHistory:[...(old.planningHistory||[]),{status:old.status,version:old.version,by:req.auth.user.id,action:'cancel-reservation',at:new Date().toISOString()}]};await tx.putV5('task:'+old.id,next);return {id:old.id,version:next.version};});res.json({reservation:result});
 });
 app.get('/api/planning/settings',authenticate,staff,async(req,res)=>res.json(planningConfig722(await db.getV5('planning722:settings'))));
 app.patch('/api/planning/settings',authenticate,csrf,staff,async(req,res)=>{
  if(!permitted(req.auth.user,'settings'))throw fail('Solo administradores pueden modificar los plazos.',403);const b=req.body||{};
  if(!['business','calendar'].includes(b.basis)||!['paid','scheduled'].includes(b.anchor)||!Array.isArray(b.excludedDates)||b.excludedDates.length>1000||b.excludedDates.some(d=>!validDate(d)))throw fail('Revisa el criterio de días, inicio y fechas excluidas.');
  const days={};for(const k of Object.keys(PLANNING_KINDS722)){const n=b.days?.[k];if(n==null||n===''){days[k]=null;continue;}if(!Number.isInteger(Number(n))||n<1||n>365)throw fail('Los plazos deben ser de 1 a 365 días, o quedar vacíos.');days[k]=Number(n);}
  const result=await atomic(db,'planning722:settings',async tx=>{const old=planningConfig722(await tx.getV5('planning722:settings'));if(b.version!==old.version)throw fail('Otra persona modificó los plazos. Actualiza la configuración.',409);const {history,...previous}=old,next={days,basis:b.basis,anchor:b.anchor,excludedDates:[...new Set(b.excludedDates)].sort(),version:old.version+1,updatedAt:new Date().toISOString(),updatedBy:req.auth.user.id,history:[...(history||[]),previous]};await tx.putV5('planning722:settings',next);return next;});res.json(result);
 });
 app.get('/api/planning/dashboard',authenticate,staff,async(req,res)=>{
  if(!permitted(req.auth.user,'reports'))throw fail('Sin permiso para consultar indicadores.',403);
  const period=String(req.query.period||'month'),anchor=String(req.query.date||'');if(!['day','week','month'].includes(period)||!validDate(anchor))throw fail('Selecciona un período y una fecha válida.');
  const projects=await db.listProjects(req.auth.user),ids=new Set(projects.map(p=>p.id)),groups=new Set(projects.map(p=>p.groupId||p.id)),schedules=(await db.listV5('schedule:')).filter(s=>s.quoteIds.some(id=>ids.has(id))),tasks=(await db.listV5('task:')).filter(t=>(t.general?permitted(req.auth.user,'allProjects'):ids.has(t.quoteId))),tids=new Set(tasks.map(t=>t.id)),work=(await db.listV5('v7-work:')).filter(w=>tids.has(w.taskId)),entries=(await db.listV5('entry:')).filter(e=>tids.has(e.taskId)),dispatches=(await db.listV5('dispatch:')).filter(d=>permitted(req.auth.user,'allProjects')||groups.has(d.groupId));
  const range=periodBounds722(period,anchor),events=calendarEvents71(projects,[...schedules,...oldSchedules(projects,schedules)],{tasks},dispatches,await visibleTrips8(db,req.auth.user)),report=planningReport722(projects,events,tasks,work,entries,range),config=mergeConfig(await db.getV5('config'));
  res.json({...report,period,sales:monthlyDashboard(projects,anchor.slice(0,7),config.salesBasis,dispatches,range)});
 });
}
