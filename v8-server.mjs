import {randomUUID} from 'node:crypto';
import {atomic} from './v55-server.mjs';
import {fail} from './v5-server.mjs';
import {permitted,rolesOf} from './src/v5-domain.js';
import {internalUser,validDate} from './src/v51-domain.js';
import {canPlanTrips8,TRIP_STATES8,STOP_STATES8,orderSnapshot8,tripTaskId8,tripQuoteIds8,dayDelta8} from './src/v8-domain.js';
import {shiftedTask723} from './src/v723-calendar.js';
const txt=(v,n=250)=>String(v??'').trim().slice(0,n),validTime=v=>!v||/^([01]\d|2[0-3]):[0-5]\d$/.test(v),token=v=>typeof v==='string'&&/^[a-zA-Z0-9_-]{1,100}$/.test(v);
const check=(condition,message,status=400)=>{if(!condition)throw fail(message,status);};

// One authoritative route. Limited readers receive only their own customer stops.
export async function visibleTrips8(db,user){
 const projectsList=await db.listProjects(user),byId=new Map(projectsList.map(p=>[p.id,p])),refresh=t=>['completed','cancelled'].includes(t.status)?t:{...t,stops:t.stops.map(s=>({...s,orders:s.orders.map(o=>byId.has(o.id)?orderSnapshot8(byId.get(o.id)):o)}))};
 const trips=(await db.listV5('trip8:')).map(refresh);if(permitted(user,'allProjects'))return trips;
 const ownOperators=new Set((await db.listV5('operator:')).filter(o=>o.userId===user.id).map(o=>o.id)),projects=new Set(projectsList.map(p=>p.id));
 return trips.flatMap(t=>{
  if((t.operatorIds||[]).some(id=>ownOperators.has(id))){const {history,...read}=t;return [read];}
  if(rolesOf(user).some(r=>['operador','instalador'].includes(r)))return [];
  const stops=t.stops.filter(s=>s.kind==='delivery'&&s.quoteIds.some(id=>projects.has(id))).map(s=>({...s,quoteIds:s.quoteIds.filter(id=>projects.has(id)),orders:s.orders.filter(p=>projects.has(p.id))}));
  if(!stops.length)return [];const {history,...read}=t;return [{...read,notes:'',stops,partialView:true}];
 });
}
async function routeLock8(db,id,action){return atomic(db,'dispatch-trips8',async tx=>{const key='production:'+tripTaskId8(id);if(tx.pool){await tx.pool.query('SELECT pg_advisory_xact_lock(hashtext($1))',[key]);return action(tx);}return atomic(tx,key,action);});}
async function prepareTrip8(tx,b,old,user,buildCatalog,canReadProject){
 const start=txt(b.startDate,10),end=txt(b.endDate||b.startDate,10),status=b.status||'scheduled';
 check(validDate(start)&&validDate(end)&&end>=start,'Indica fechas válidas de salida y retorno.');
 check(Object.hasOwn(TRIP_STATES8,status),'Estado de viaje inválido.');
 check(validTime(b.startTime)&&validTime(b.endTime),'Revisa los horarios del viaje.');
 check(start!==end||!b.startTime||!b.endTime||b.endTime>=b.startTime,'El regreso debe ser posterior a la salida.');
 check(Array.isArray(b.operatorIds)&&b.operatorIds.length<=50&&new Set(b.operatorIds).size===b.operatorIds.length,'Selecciona un equipo sin repetir personas.');
 const people=await Promise.all(b.operatorIds.map(id=>tx.getV5('operator:'+id)));check(people.every(p=>p?.active),'Selecciona operadores o externos activos.');
 check(Array.isArray(b.stops)&&b.stops.length<=50,'Un viaje admite hasta 50 paradas.');
 check(['draft','scheduled','cancelled'].includes(status)||b.stops.length>0,'Agrega entregas o retiros antes de iniciar o finalizar el viaje.');
 const catalog=await buildCatalog(tx),products=[...catalog.materials,...catalog.edgeBands,...catalog.accessories],ids=new Set(),ordersInTrip=new Set(),stops=[];
 for(const input of b.stops){
  check(token(input.id)&&!ids.has(input.id),'Las paradas deben tener identificadores únicos.');ids.add(input.id);
  const previous=old?.stops.find(s=>s.id===input.id),kind=input.kind,leg=input.leg;
  check(['delivery','pickup'].includes(kind)&&['outbound','return'].includes(leg),'Selecciona entrega o retiro e indica ida o retorno.');
  const date=txt(input.date||start,10),time=txt(input.time,5),stopStatus=input.status||'pending';
  check(validDate(date)&&date>=start&&date<=end&&validTime(time),'Las fechas de las paradas deben estar dentro del viaje.');
  check(Object.hasOwn(STOP_STATES8,stopStatus),'Estado de parada inválido.');
  check(stopStatus!=='failed'||txt(input.notes),'Describe la incidencia de las paradas no realizadas.');
  const stop={id:input.id,kind,leg,date,time,status:stopStatus,address:txt(input.address,400),commune:txt(input.commune,120),contactName:txt(input.contactName,160),phone:txt(input.phone,80),reference:txt(input.reference,160),notes:txt(input.notes,2000),partialDelivery:!!input.partialDelivery,loadDetails:txt(input.loadDetails,2000),quoteIds:[],orders:[],items:[],supplierName:'',dispatchId:null,completedAt:stopStatus==='done'?(previous?.status==='done'?previous.completedAt:new Date().toISOString()):null};
  if(kind==='delivery'){
   check(Array.isArray(input.quoteIds)&&input.quoteIds.length>0&&input.quoteIds.length<=100&&new Set(input.quoteIds).size===input.quoteIds.length,'Asocia al menos un pedido a cada entrega, sin repetirlo.');
   for(const quoteId of input.quoteIds){
    check(!ordersInTrip.has(quoteId),'El mismo pedido aparece en dos paradas del viaje. Agrupa la entrega o revisa los pedidos seleccionados.');ordersInTrip.add(quoteId);
    const p=await tx.getProject(quoteId),historic=previous?.orders?.find(p=>p.id===quoteId);
    check(p?canReadProject(user,p):!!historic,'Pedido no encontrado.',404);
    stop.orders.push(p?orderSnapshot8(p,catalog):{...historic,archived:true});
   }
   check(new Set(stop.orders.map(p=>p.groupId)).size===1,'Agrupa en una entrega los pedidos del mismo proyecto.');
   stop.quoteIds=[...input.quoteIds];
   if(input.dispatchId){const d=await tx.getV5('dispatch:'+input.dispatchId);check(d&&d.quoteIds.length===stop.quoteIds.length&&d.quoteIds.every(id=>stop.quoteIds.includes(id)),'El despacho vinculado no coincide con los pedidos de esta parada.');stop.dispatchId=d.id;}
   const first=stop.orders[0];stop.address ||= first.address;stop.commune ||= first.commune;stop.contactName ||= first.contactName;stop.phone ||= first.phone;
   check(!stop.partialDelivery||stop.loadDetails,'Indica qué parte del pedido se cargará en la entrega parcial.');
  }else{
   stop.supplierName=txt(input.supplierName,180);check(stop.supplierName,'Indica el proveedor de cada retiro.');
   check(Array.isArray(input.items)&&input.items.length<=100,'Revisa los productos del retiro (máximo 100).');
   for(const line of input.items){const product=line.productId&&products.find(p=>p.id===line.productId),quantity=Number(line.quantity);check(Number.isFinite(quantity)&&quantity>0&&quantity<=1e8,'Las cantidades del retiro deben ser mayores que cero.');const name=txt(product?.name||line.name,250),unit=txt(line.unit||product?.unit||'unidad',40);check(name&&unit,'Describe cada producto a retirar y su unidad.');stop.items.push({productId:product?.id||null,sku:txt(product?.sku||line.sku,100),name,quantity,unit});}
  }
  check(stop.address,'Indica la dirección de cada entrega o retiro.');stops.push(stop);
 }
 check(status!=='completed'||stops.every(s=>s.status!=='pending'),'Registra el resultado de todas las paradas antes de finalizar.');
 stops.sort((a,b)=>(a.leg==='outbound'?0:1)-(b.leg==='outbound'?0:1));
 return {title:txt(b.title,160)||'Viaje de despacho',startDate:start,endDate:end,startTime:txt(b.startTime,5),endTime:txt(b.endTime,5),operatorIds:people.map(p=>p.id),crew:people.map(p=>({id:p.id,name:p.name})),driverName:txt(b.driverName,160),driverPhone:txt(b.driverPhone,80),carrier:txt(b.carrier,160),vehicle:txt(b.vehicle,160),vehiclePlate:txt(b.vehiclePlate,30).toUpperCase(),origin:txt(b.origin,400),status,notes:txt(b.notes,3000),stops};
}
async function syncTask8(tx,trip,by){
 const id=tripTaskId8(trip.id),previous=await tx.getV5('task:'+id),at=new Date().toISOString(),people=await Promise.all(trip.operatorIds.map(id=>tx.getV5('operator:'+id)));
 let task=previous||{id,groupId:id,quoteId:null,general:true,required:false,workModel:'7.0',release:'8.0',serviceSku:'VIAJE-DESPACHO',unit:'actividad',quantity:null,incentive:false,payUnitRate:0,assignments:[],version:0,createdAt:at,createdBy:by};
 if(previous&&previous.plannedStart!==trip.startDate)task=shiftedTask723(task,trip.startDate,trip.endDate,by,at);
 const sameTeam=JSON.stringify(task.operatorIds||[])===JSON.stringify(trip.operatorIds),assignments=sameTeam&&task.assignments.length?task.assignments:[...task.assignments,{startDate:trip.startDate,endDate:null,operatorIds:trip.operatorIds,sequence:task.assignments.length+1,by,at}];
 const status=trip.status==='cancelled'?'cancelled':trip.status==='completed'?'completed':trip.status==='in_progress'||task.status==='in_progress'?'in_progress':trip.operatorIds.length?'scheduled':'unassigned';
 const next={...task,tripId8:trip.id,planningKind:'dispatch',planningPurpose:trip.stops.length?'work':'reservation',planningLoad:{boards:0,slabs:0},paymentState:'not_applicable',name:trip.title,description:'Viaje de despacho: entregas a clientes y retiros de proveedores.',clientLabel:'Viaje de despacho',projectLabel:[trip.vehiclePlate,trip.vehicle].filter(Boolean).join(' · '),operatorIds:trip.operatorIds,operatorId:trip.operatorIds[0]||null,operator:people.map(p=>p.name).join(', ')||trip.driverName||'Sin asignar',assignedUserIds:people.map(p=>p.userId).filter(Boolean),assignedUserId:people[0]?.userId||null,assignments,plannedStart:trip.startDate,plannedEnd:trip.endDate,status,actualEnd:status==='completed'?(previous?.actualEnd||at):previous?.actualEnd||null,version:Number(task.version||0)+1,updatedAt:at,updatedBy:by};
 await tx.putV5('task:'+id,next);
 // Allow assigned account holders to open the orders they must transport.
 for(const quoteId of tripQuoteIds8(trip)){const p=await tx.getProject(quoteId);if(!p)continue;const assigned=[...new Set([...(p.assignedOperatorIds||[]),...next.assignedUserIds])];if(assigned.length!==(p.assignedOperatorIds||[]).length)await tx.saveProject({id:p.id,ownerId:p.ownerId,assignedTo:p.assignedTo,project:p.project,payload:{...p,assignedOperatorIds:assigned},summary:p.summary,expectedVersion:p.rowVersion||0});}
}
export function registerV8Routes(app,{db,authenticate,csrf,buildCatalog,canReadProject}){
 const staff=(req,res,next)=>internalUser(req.auth.user)?next():res.status(403).json({error:'Acceso exclusivo del equipo interno.'});
 app.get('/api/v8/trips',authenticate,staff,async(req,res)=>res.json({trips:await visibleTrips8(db,req.auth.user)}));
 app.post('/api/v8/trips',authenticate,csrf,staff,async(req,res)=>{
  check(canPlanTrips8(req.auth.user),'Solo Logística y Administración pueden programar los viajes.',403);
  const b=req.body||{},id=b.id||randomUUID();check(/^[0-9a-f-]{36}$/i.test(id)&&Number.isInteger(b.version)&&b.version>=0,'Identificador o versión de viaje inválidos.');
  const result=await routeLock8(db,id,async tx=>{
   const old=await tx.getV5('trip8:'+id);check((old?.version||0)===b.version,'Otra persona cambió el viaje. Actualiza la lista antes de guardar.',409);
   check(!old||old.status!=='completed','El viaje está finalizado. Su hoja de ruta se conserva para consulta.',409);
   const prepared=await prepareTrip8(tx,b,old,req.auth.user,buildCatalog,canReadProject),at=new Date().toISOString(),{history,...previous}=old||{};
   const trip={...prepared,id,version:b.version+1,createdAt:old?.createdAt||at,createdBy:old?.createdBy||req.auth.user.id,updatedAt:at,updatedBy:req.auth.user.id,actualStart:old?.actualStart||(prepared.status==='in_progress'?at:null),actualEnd:old?.actualEnd||(prepared.status==='completed'?at:null),history:[...(history||[]),...(old?[{...previous,archivedAt:at,archivedBy:req.auth.user.id}]:[])]};
   await tx.putV5('trip8:'+id,trip);await syncTask8(tx,trip,req.auth.user.id);return trip;
  });res.status(b.version?200:201).json({trip:result});
 });
}
