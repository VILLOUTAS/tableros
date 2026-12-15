import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import bcrypt from 'bcryptjs';
import {PGlite} from '@electric-sql/pglite';
import {createApplication,PostgresStore} from '../server.mjs';
import {calendarEvents71,visibleEvents71} from '../src/v71-calendar.js';
import {planning71View} from '../src/v71-calendar-ui.js';
import {v8} from '../src/v8-state.js';
import {trips8View} from '../src/v8-ui.js';
import {tripCounts8,moveTrip8,tripTaskId8,tripPhase8} from '../src/v8-domain.js';

async function fixture(fn,store){
 const f=await createApplication({useMemory:true,store}),server=f.app.listen(0);await new Promise(r=>server.once('listening',r));const url='http://127.0.0.1:'+server.address().port;let headers={'content-type':'application/json'};
 const req=async(path,method='GET',body,h=headers)=>{const r=await fetch(url+path,{method,headers:h,body:body===undefined?undefined:JSON.stringify(body)});return {status:r.status,body:r.status===204?null:await r.json(),headers:r.headers};};
 try{
  const setup=await req('/api/auth/setup','POST',{fullName:'QA Viajes',email:'edmundo@villoutas.cl',password:'Only-Test-2026!'});headers={...headers,cookie:setup.headers.get('set-cookie').split(';')[0],'x-csrf-token':setup.body.csrfToken};
  const ok=async(path,method='GET',body,h=headers,code=200)=>{const r=await req(path,method,body,h);assert.equal(r.status,code,JSON.stringify(r.body));return r.body;},cat=await ok('/api/catalog'),m=cat.materials.find(m=>m.sku==='62-EGGER-1503'&&m.active);
  const sale=async(label='Cliente QA')=>(await ok('/api/projects','POST',{workType:'boards',project:{clientName:label,projectName:'Proyecto '+label,projectAddress:'Calle del cliente 123'},contact:{name:'Contacto '+label,phone:'+56912345678',email:'contacto@example.test'},materialId:m.id,materialIds:[m.id],pieces:[{id:'p',length:1000,width:400,quantity:2,grain:'longitudinal'}]},headers,201)).project;
  const p=await sale(),a=(await ok('/api/v61/operators','POST',{name:'Operador QA',areas:['boards']},headers,200)).operator;
  const payload=(extra={})=>({id:randomUUID(),version:0,title:'Despacho ida y retorno',startDate:'2026-12-16',endDate:'2026-12-17',startTime:'08:00',endTime:'17:00',status:'scheduled',operatorIds:[a.id],vehiclePlate:'ABCD12',vehicle:'Camión',driverName:'Conductor QA',origin:'Bodega Concepción',stops:[],...extra});
  const delivery=(quote=p,extra={})=>({id:randomUUID(),kind:'delivery',leg:'outbound',quoteIds:[quote.id],date:'2026-12-16',time:'09:00',status:'pending',address:'',...extra});
  const pickup=(extra={})=>({id:randomUUID(),kind:'pickup',leg:'return',date:'2026-12-17',status:'pending',supplierName:'Proveedor QA',address:'Bodega del proveedor 456',contactName:'Encargado proveedor',phone:'+56987654321',reference:'OC-456',items:[{sku:'SKU-MANUAL',name:'Producto a retirar',quantity:5,unit:'caja'}],...extra});
  const user=setup.body.user,role=async r=>f.store.updateUser(user.id,{role:r,roles:[r]}),login=async r=>{const id=randomUUID(),email=id+'@example.test',password='Only-Test-2026!';await f.store.createUser({id,email,fullName:r,passwordHash:await bcrypt.hash(password,4),active:true,mustChangePassword:false,role:r,roles:[r]});const a=await req('/api/auth/login','POST',{email,password});assert.equal(a.status,200);return {id,headers:{'content-type':'application/json',cookie:a.headers.get('set-cookie').split(';')[0],'x-csrf-token':a.body.csrfToken}};};
  await fn({...f,req,ok,headers,cat,p,a,sale,payload,delivery,pickup,user,role,login});
 }finally{await new Promise(r=>server.close(r));}
}
test('V8 reserva viaje vacío y agrega pedidos con datos automáticos y retiros de retorno sin alterar precios',()=>fixture(async f=>{
 const frozen=structuredClone(await f.store.getProject(f.p.id)),before=(await f.store.listCatalogRevisions()).length;
 let r=await f.req('/api/v8/trips','POST',f.payload());assert.equal(r.status,201,JSON.stringify(r.body));let t=r.body.trip;assert.equal(t.stops.length,0);assert.equal((await f.store.getV5('task:'+tripTaskId8(t.id))).planningPurpose,'reservation');
 const body={...t,stops:[f.pickup(),f.delivery()]};r=await f.req('/api/v8/trips','POST',body);assert.equal(r.status,200,JSON.stringify(r.body));t=r.body.trip;
 assert.equal(t.stops[0].kind,'delivery');assert.equal(t.stops[1].leg,'return');const s=t.stops[0];assert.equal(s.orders[0].clientName,f.p.project.clientName);assert.equal(s.address,'Calle del cliente 123');assert.equal(s.phone,'+56912345678');assert.ok(s.orders[0].items.length);assert.equal('netPrice' in s.orders[0],false);
 assert.equal(t.stops[1].items[0].quantity,5);assert.deepEqual(tripCounts8(t),{deliveries:1,pickups:1,done:0,incidents:0,orders:1});assert.equal(t.history.length,1);
 const task=await f.store.getV5('task:'+tripTaskId8(t.id));assert.equal(task.planningKind,'dispatch');assert.equal(task.planningPurpose,'work');assert.deepEqual(task.operatorIds,[f.a.id]);assert.equal(task.incentive,false);assert.equal(task.payUnitRate,0);
 assert.deepEqual(await f.store.getProject(f.p.id),frozen);assert.equal((await f.store.listCatalogRevisions()).length,before);assert.equal((await f.store.listV5('entry:')).length,0);
}));
test('V8 autoriza programación únicamente a Logística y Administración y protege tareas de viaje en rutas anteriores',()=>fixture(async f=>{
 const body=f.payload();for(const role of ['produccion','instalacion','supervisor','finanzas','comercial','operador','cliente']){await f.role(role);assert.equal((await f.req('/api/v8/trips','POST',body)).status,403,role);}
 assert.equal((await f.req('/api/v8/trips')).status,403);await f.role('logistica');let r=await f.req('/api/v8/trips','POST',body);assert.equal(r.status,201);const t=r.body.trip,task=await f.store.getV5('task:'+tripTaskId8(t.id));
 assert.equal((await f.req('/api/v7/tasks/'+task.id+'/assign','POST',{version:task.version,startDate:'2026-12-16',operatorIds:[]})).status,409);
 assert.equal((await f.req('/api/v723/calendar/move','POST',{source:'task',id:task.id,version:task.version,startDate:'2026-12-18',endDate:'2026-12-19'})).status,403);
 assert.equal((await f.req('/api/planning/reservations/'+task.id+'/cancel','POST',{version:task.version})).status,409);
 await f.role('admin');assert.equal((await f.req('/api/v723/calendar/move','POST',{source:'task',id:task.id,version:task.version,startDate:'2026-12-18',endDate:'2026-12-19'})).status,409);r=await f.req('/api/v8/trips','POST',{...t,driverName:'Administración'});assert.equal(r.status,200);
 await f.role('produccion');assert.equal((await f.req('/api/v7/tasks/general','POST',{name:'Intento',planningKind:'dispatch',startDate:'2026-12-16',operatorIds:[]})).status,403);
}));
test('V8 privacidad: conductor asignado ve su ruta y pedidos; Comercial solo sus entregas, sin proveedores ni otros clientes',()=>fixture(async f=>{
 const commercial=await f.login('comercial'),driver=await f.login('operador'),stranger=await f.login('operador'),privateOrder=await f.sale('CLIENTE-PRIVADO');const p=await f.store.getProject(f.p.id);await f.store.saveProject({id:p.id,ownerId:commercial.id,assignedTo:p.assignedTo,project:p.project,payload:p,summary:p.summary,expectedVersion:p.rowVersion||0});
 const assigned=(await f.ok('/api/v61/operators','POST',{name:'Conductor con cuenta',userId:driver.id,areas:['slabs']},f.headers,200)).operator;
 const t=(await f.ok('/api/v8/trips','POST',f.payload({operatorIds:[assigned.id],notes:'PROVEEDOR-PRIVADO',stops:[f.delivery(),f.delivery(privateOrder),f.pickup({supplierName:'PROVEEDOR-PRIVADO'})]}),f.headers,201)).trip;
 let r=await f.ok('/api/v8/trips','GET',undefined,commercial.headers);assert.equal(r.trips.length,1);assert.equal(r.trips[0].partialView,true);assert.equal(r.trips[0].stops.length,1);assert.equal(JSON.stringify(r).includes('CLIENTE-PRIVADO'),false);assert.equal(JSON.stringify(r).includes('PROVEEDOR-PRIVADO'),false);assert.equal('history' in r.trips[0],false);
 r=await f.ok('/api/v8/trips','GET',undefined,driver.headers);assert.equal(r.trips[0].stops.length,3);assert.equal(r.trips[0].id,t.id);assert.equal((await f.ok('/api/projects/'+privateOrder.id,'GET',undefined,driver.headers)).project.id,privateOrder.id);
 assert.equal((await f.ok('/api/v8/trips','GET',undefined,stranger.headers)).trips.length,0);
 await f.ok('/api/v8/trips','POST',{...t,operatorIds:[]});assert.equal((await f.ok('/api/v8/trips','GET',undefined,driver.headers)).trips.length,0);
}));
test('V8 valida paradas, cantidades, fechas, resultados y referencias sin cambios parciales',()=>fixture(async f=>{
 const cases=[f.payload({stops:[f.pickup({items:[{name:'Negativo',quantity:-1,unit:'unidad'}]})]}),f.payload({stops:[f.delivery(f.p,{quoteIds:['no-existe']})]}),f.payload({stops:[f.delivery(),f.delivery()]}),f.payload({stops:[f.pickup({date:'2026-12-20'})]}),f.payload({stops:[f.pickup({time:'28:99'})]}),f.payload({status:'completed',stops:[f.delivery()]}),f.payload({status:'in_progress'}),f.payload({stops:[f.pickup({status:'failed',notes:''})]})];
 for(const body of cases){const r=await f.req('/api/v8/trips','POST',body);assert.ok([400,404].includes(r.status),JSON.stringify(r.body));assert.equal(await f.store.getV5('trip8:'+body.id),undefined);assert.equal(await f.store.getV5('task:'+tripTaskId8(body.id)),undefined);}
 const other=await f.sale('Otro cliente');assert.equal((await f.req('/api/v8/trips','POST',f.payload({stops:[f.delivery(f.p,{quoteIds:[f.p.id,other.id]})]}))).status,400);
 const done=await f.req('/api/v8/trips','POST',f.payload({status:'completed',stops:[f.pickup({status:'failed',notes:'Proveedor cerrado'})]}));assert.equal(done.status,201);assert.equal(tripPhase8(done.body.trip,'2026-12-18').color,'orange');
}));
test('V8 un solo guardado concurrente; reprogramar conserva avances, participantes reales y pagos históricos',()=>fixture(async f=>{
 let t=(await f.ok('/api/v8/trips','POST',f.payload({stops:[f.delivery(),f.pickup()]}),f.headers,201)).trip;
 const w=(await f.ok('/api/v7/work','POST',{taskId:tripTaskId8(t.id),date:'2026-12-16',notes:'Carga revisada'},f.headers,201)).work;await f.ok('/api/v7/work/'+w.id+'/validate','POST',{version:w.version});const frozenWork=structuredClone(await f.store.getV5('v7-work:'+w.id)),entries=structuredClone(await f.store.listV5('entry:'));await f.store.putV5('labor-payment:historic',{id:'historic',entryIds:['unrelated'],amount:12345,date:'2026-11-30'});
 const moved=moveTrip8(t,3),responses=await Promise.all([f.req('/api/v8/trips','POST',moved),f.req('/api/v8/trips','POST',moved)]);assert.deepEqual(responses.map(r=>r.status).sort(),[200,409]);t=responses.find(r=>r.status===200).body.trip;
 assert.equal(t.startDate,'2026-12-19');assert.equal(t.stops[1].date,'2026-12-20');assert.equal(t.history.length,1);assert.equal(t.history[0].startDate,'2026-12-16');assert.deepEqual(await f.store.getV5('v7-work:'+w.id),frozenWork);assert.deepEqual(await f.store.listV5('entry:'),entries);assert.equal((await f.store.getV5('labor-payment:historic')).amount,12345);
 assert.equal((await f.store.getV5('task:'+tripTaskId8(t.id))).plannedStart,t.startDate);
}));
test('V8 documentos actuales mientras se planifica y hoja histórica congelada al finalizar; pedidos conservan su estado',()=>fixture(async f=>{
 let t=(await f.ok('/api/v8/trips','POST',f.payload({stops:[f.delivery()]}),f.headers,201)).trip;
 let p=await f.store.getProject(f.p.id);await f.store.saveProject({id:p.id,ownerId:p.ownerId,assignedTo:p.assignedTo,project:p.project,payload:{...p,invoiceNumber:'FACT-ACTUAL',dispatchGuideNumber:'GUIA-ACTUAL'},summary:p.summary,expectedVersion:p.rowVersion||0});
 let read=(await f.ok('/api/v8/trips')).trips[0];assert.equal(read.stops[0].orders[0].invoiceNumber,'FACT-ACTUAL');assert.equal(read.stops[0].orders[0].guideNumber,'GUIA-ACTUAL');
 t=(await f.ok('/api/v8/trips','POST',{...t,status:'completed',stops:t.stops.map(s=>({...s,status:'done'}))})).trip;assert.ok(t.actualEnd);assert.ok((await f.store.getV5('task:'+tripTaskId8(t.id))).actualEnd);assert.equal((await f.store.getProject(f.p.id)).project.status,'cotizacion');assert.equal((await f.req('/api/v8/trips','POST',{...t,notes:'Cambio posterior'})).status,409);
 p=await f.store.getProject(f.p.id);await f.store.saveProject({id:p.id,ownerId:p.ownerId,assignedTo:p.assignedTo,project:p.project,payload:{...p,invoiceNumber:'CAMBIO-FUTURO'},summary:p.summary,expectedVersion:p.rowVersion||0});read=(await f.ok('/api/v8/trips')).trips[0];assert.equal(read.stops[0].orders[0].invoiceNumber,'FACT-ACTUAL');
}));
test('V8 vincula despachos valorizados, evita duplicarlos en calendario y conserva tarifas al cancelar el viaje',()=>fixture(async f=>{
 const settings=await f.ok('/api/v55/settings'),route=settings.routes.find(r=>r.active),d=(await f.ok('/api/v55/dispatches','POST',{groupId:f.p.groupId||f.p.id,street:'Dirección del despacho',communeId:route.id,proposedDate:'2026-12-16',confirmedDate:'2026-12-16',status:'scheduled'},f.headers,201)).dispatch;
 let t=(await f.ok('/api/v8/trips','POST',f.payload({stops:[f.delivery(f.p,{dispatchId:d.id}),f.pickup()]}),f.headers,201)).trip;const task=await f.store.getV5('task:'+tripTaskId8(t.id));let events=calendarEvents71([f.p],[],{tasks:[task]},[d],[t]);assert.equal(events.filter(e=>e.source==='trip').length,1);assert.equal(events.some(e=>e.source==='task'),false);assert.equal(events.some(e=>e.source==='dispatch'),false);assert.equal(visibleEvents71(events,'dispatch','2026-12-17').length,1);assert.equal(visibleEvents71(events,'operators','2026-12-16',f.a.id).length,1);
 assert.deepEqual(await f.store.getV5('dispatch:'+d.id),d);t=(await f.ok('/api/v8/trips','POST',{...t,status:'cancelled'})).trip;assert.equal((await f.store.getV5('task:'+tripTaskId8(t.id))).status,'cancelled');events=calendarEvents71([f.p],[],{},[d],[t]);assert.equal(visibleEvents71(events,'dispatch','2026-12-16')[0].source,'dispatch');assert.deepEqual(await f.store.getV5('dispatch:'+d.id),d);
}));
test('V8 mes/semana/operadores muestran todas las fechas, entregas/retiros y movimiento solo a perfiles autorizados',()=>{
 const old=v8.trips,t={id:'trip-test',title:'Ruta QA',status:'scheduled',startDate:'2026-12-16',endDate:'2026-12-17',operatorIds:['o'],crew:[{id:'o',name:'Persona'}],stops:[{kind:'pickup',leg:'return',supplierName:'Proveedor',quoteIds:[],orders:[],items:[],status:'pending'}]};try{v8.trips=[t];const ctx={projects:[],user:{role:'logistica'}},state={schedules:[],month:'2026-12',weekDate:'2026-12-16',period:'week',kind:'dispatch'},ops={operators:[{id:'o',name:'Persona',active:true}],tasks:[{id:tripTaskId8(t.id),tripId8:t.id,general:true,planningKind:'dispatch',plannedStart:t.startDate,plannedEnd:t.endDate}]};let html=planning71View(ctx,state,ops,[]);assert.equal((html.match(/data-event-key="trip:trip-test"/g)||[]).length,2);assert.match(html,/data-v8-trip-drag/);assert.match(html,/1 retiro/);assert.match(html,/Reprogramar viaje/);html=planning71View({...ctx,user:{role:'supervisor'}},state,ops,[]);assert.doesNotMatch(html,/data-v8-trip-drag/);assert.equal((planning71View(ctx,{...state,period:'month'},ops,[]).match(/data-day-summary=/g)||[]).length,42);}finally{v8.trips=old;}
});
test('V8 PostgreSQL revierte ruta, tarea y permisos de pedidos si falla una escritura',async()=>{
 const pg=await PGlite.create(),db=new PostgresStore('');await db.pool.end();const pool={query:async(sql,params)=>params?pg.query(sql,params):(await pg.exec(sql)).at(-1),connect:async()=>({...pool,release(){}})};db.pool=pool;
 try{await fixture(async f=>{
  const driver=await f.login('operador'),person=(await f.ok('/api/v61/operators','POST',{name:'Chofer SQL',userId:driver.id,areas:[]},f.headers,200)).operator,body=f.payload({operatorIds:[person.id],stops:[f.delivery(),f.pickup()]}),frozen=await db.getProject(f.p.id),query=pool.query;let injected=false;
  pool.query=async(sql,params)=>{if(!injected&&sql.includes('INSERT INTO projects')&&params?.[0]===f.p.id){injected=true;const e=new Error('Fallo SQL controlado');e.status=400;throw e;}return query(sql,params);};
  let r=await f.req('/api/v8/trips','POST',body);pool.query=query;assert.equal(r.status,400,JSON.stringify(r.body));assert.equal(injected,true);assert.equal(await db.getV5('trip8:'+body.id),undefined);assert.equal(await db.getV5('task:'+tripTaskId8(body.id)),undefined);assert.deepEqual(await db.getProject(f.p.id),frozen);
  r=await f.req('/api/v8/trips','POST',body);assert.equal(r.status,201,JSON.stringify(r.body));assert.ok((await db.getProject(f.p.id)).assignedOperatorIds.includes(driver.id));assert.equal((await f.ok('/api/health')).version,'8.0.0');const stored=await db.getV5('trip8:'+body.id);await createApplication({store:db});assert.deepEqual(await db.getV5('trip8:'+body.id),stored);assert.deepEqual((await db.getProject(f.p.id)).summary,frozen.summary);
 },db);}finally{await pg.close();}
});
test('V8 permite corregir un borrador marcado finalizado y bloquea solo la ruta ya finalizada y guardada',()=>{
 const oldTrips=v8.trips,oldDraft=v8.draft,ctx={user:{role:'logistica'},projects:[],materials:[],edges:[],accessories:[],services:[]};
 try{v8.trips=[{id:'ui-route',status:'scheduled',stops:[]}];v8.draft={id:'ui-route',version:1,title:'Ruta',status:'completed',startDate:'2026-12-16',endDate:'2026-12-16',operatorIds:[],stops:[]};assert.match(trips8View(ctx),/Guardar viaje y programación/);v8.trips[0].status='completed';assert.doesNotMatch(trips8View(ctx),/Guardar viaje y programación/);}finally{v8.trips=oldTrips;v8.draft=oldDraft;}
});
