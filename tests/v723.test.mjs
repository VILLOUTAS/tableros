import test from 'node:test';
import assert from 'node:assert/strict';
import {PGlite} from '@electric-sql/pglite';
import {createApplication,PostgresStore} from '../server.mjs';
import {calendarEvents71,eventTeam71} from '../src/v71-calendar.js';
import {planning71View} from '../src/v71-calendar-ui.js';
import {quoteLoad723,dailyLoad723,linkedTasks723,canMove723} from '../src/v723-calendar.js';
const projects=[{id:'q',workType:'boards',summary:{boardCount:9},project:{clientName:'Cliente A',projectName:'Cocina'}},{id:'r',workType:'slabs',calculationSnapshot:{materialSummaries:[{isStone:true,boardCount:3}]},project:{clientName:'Cliente B',projectName:'Cubierta'}}];
const schedules=[{id:'s',kind:'boards',quoteIds:['q'],startDate:'2026-12-14',endDate:'2026-12-16',status:'scheduled',operatorIds:['a','b']},{id:'r',kind:'slabs',quoteIds:['r'],startDate:'2026-12-14',endDate:'2026-12-15',status:'scheduled',operatorIds:['b']}];
const tasks=[{id:'t',quoteId:'q',area:'boards',name:'Corte',plannedStart:'2026-12-14',plannedEnd:'2026-12-15',status:'scheduled',operatorIds:['a','b']},{id:'u',quoteId:'q',area:'boards',name:'Tapacanto',plannedStart:'2026-12-15',plannedEnd:'2026-12-16',status:'scheduled',operatorIds:['b']}];
test('V7.2.2 CRM carga física una sola vez al inicio, sin duplicar por servicios, personas o continuación',()=>{
 const ev=calendarEvents71(projects,schedules,{tasks});
 assert.deepEqual(quoteLoad723(projects[0]),{boards:9,slabs:0,unknown:false});
 let a=dailyLoad723(ev,projects,'total','2026-12-14');assert.equal(a.boards,9);assert.equal(a.slabs,3);assert.equal(a.orders,2);
 for(const day of ['2026-12-15','2026-12-16']){a=dailyLoad723(ev,projects,'total',day);assert.equal(a.boards,0);assert.equal(a.slabs,0);assert.ok(a.continuations>0);}
 a=dailyLoad723(ev,projects,'operators','2026-12-14');assert.equal(a.boards,9);assert.equal(a.slabs,3);
 assert.equal(dailyLoad723(ev,projects,'boards','2026-12-14','a').boards,9);
 assert.equal(dailyLoad723(ev,projects,'total','2026-12-14','','Cliente B').boards,0);
 assert.equal(dailyLoad723(ev,projects,'total','2026-12-14','','Cliente B').slabs,3);
});
test('V7.2.2 CRM sin agenda usa primera tarea; cantidades históricas desconocidas se señalan sin inventarlas',()=>{
 const ev=calendarEvents71(projects,[],{tasks});assert.equal(dailyLoad723(ev,projects,'boards','2026-12-14').boards,9);assert.equal(dailyLoad723(ev,projects,'boards','2026-12-15').boards,0);
 assert.equal(quoteLoad723({...projects[0],summary:{}}).unknown,true);
 assert.deepEqual(quoteLoad723({workType:'hardware',summary:{boardCount:10}}),{boards:0,slabs:0,unknown:false});
 assert.deepEqual(quoteLoad723({workType:'boards',calculationSnapshot:{materialSummaries:[{isStone:false,boardCount:2},{isStone:true,boardCount:1}]}}),{boards:2,slabs:1,unknown:false});
});
test('V7.2.2 CRM interfaz mensual/semanal muestra cantidades, resúmenes y acciones según perfil',()=>{
 const ctx={projects,user:{role:'supervisor'}},state={schedules,month:'2026-12',weekDate:'2026-12-14',period:'week',kind:'boards'},ops={tasks,operators:[{id:'a',name:'Ana',active:true}]};
 const html=planning71View(ctx,state,ops,[]);assert.match(html,/9 tableros/);assert.match(html,/data-v723-drag="schedule:s"/);assert.equal((html.match(/data-day-summary=/g)||[]).length,7);assert.equal((html.match(/data-event-key="schedule:s"/g)||[]).length,3);
 const readOnly=planning71View({...ctx,user:{role:'comercial'}},state,ops,[]);assert.doesNotMatch(readOnly,/draggable="true"|data-v723="reprogram"/);
 assert.equal((planning71View(ctx,{...state,period:'month'},ops,[]).match(/data-day-summary=/g)||[]).length,42);
 for(const role of ['superadmin','admin','produccion','supervisor'])assert.equal(canMove723({role}),true);
 for(const role of ['comercial','finanzas','operador','cliente','instalador'])assert.equal(canMove723({role}),false);
});
async function fixture(db){
 const f=await createApplication({useMemory:true,store:db}),server=f.app.listen(0);await new Promise(r=>server.once('listening',r));const url='http://127.0.0.1:'+server.address().port;let headers={'content-type':'application/json'};
 const req=async(path,method='GET',body)=>{const r=await fetch(url+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body)});return {status:r.status,body:r.status===204?null:await r.json(),headers:r.headers};};
 const auth=await req('/api/auth/setup','POST',{fullName:'QA Calendario',email:'edmundo@villoutas.cl',password:'Only-Test-2026!'});headers={...headers,cookie:auth.headers.get('set-cookie').split(';')[0],'x-csrf-token':auth.body.csrfToken};
 const catalog=(await req('/api/catalog')).body,m=catalog.materials.find(m=>m.sku==='62-EGGER-1503'&&m.active);
 const p=(await req('/api/projects','POST',{workType:'boards',project:{clientName:'Cliente',projectName:'Calendario'},materialId:m.id,materialIds:[m.id],pieces:[{id:'p',length:2000,width:1500,quantity:3,grain:'longitudinal'}]})).body.project;
 const s=(await req('/api/v51/schedules','POST',{kind:'boards',quoteIds:[p.id],startDate:'2026-12-14',endDate:'2026-12-16',operatorIds:[],status:'scheduled'})).body.schedule;
 const baseTask={...tasks[0],quoteId:p.id,groupId:p.groupId||p.id,version:1,workModel:'7.0',assignments:[{startDate:'2026-12-14',operatorIds:['a'],sequence:1},{startDate:'2026-12-15',operatorIds:['b'],sequence:2}],quantity:3,unit:'tablero'};await f.store.putV5('task:t',baseTask);
 const move=(extra={})=>req('/api/v723/calendar/move','POST',{source:'schedule',id:s.id,version:s.version,startDate:'2026-12-21',endDate:'2026-12-23',taskVersions:[{id:'t',version:1}],...extra});
 return {...f,req,p,s,t:baseTask,move,user:auth.body.user,close:()=>new Promise(r=>server.close(r))};
}
test('V7.2.2 CRM reprograma agenda y tareas con equipo, auditoría, CAS y sin tocar producción real o pagos',async()=>{
 const f=await fixture();try{
  const before=structuredClone(await f.store.getProject(f.p.id)),ledger={id:'w',date:'2026-12-14',quantity:1,teamSnapshot:[{id:'a'}],monthlyReview:{id:'approved'},payUnitRate:500,version:4},entry={id:'e',date:'2026-12-14',payAmount:500,validated:true},payment={id:'paid',entryIds:['e'],amount:500};
  for(const [id,data] of [['v7-work:w',ledger],['entry:e',entry],['labor-payment:paid',payment]])await f.store.putV5(id,data);
  const x=await f.move();assert.equal(x.status,200,JSON.stringify(x.body));assert.equal(x.body.moved.movedTasks,1);
  const t=await f.store.getV5('task:t');assert.equal(t.plannedStart,'2026-12-21');assert.equal(t.plannedEnd,'2026-12-22');assert.equal(t.planningHistory[0].plannedStart,'2026-12-14');assert.deepEqual(t.operatorIds,f.t.operatorIds);
  const e=calendarEvents71([f.p],[],{tasks:[t]})[0];assert.deepEqual(eventTeam71(e,'2026-12-21'),['a']);assert.deepEqual(eventTeam71(e,'2026-12-22'),['b']);
  assert.deepEqual(await f.store.getProject(f.p.id),before);assert.deepEqual(await f.store.getV5('v7-work:w'),ledger);assert.deepEqual(await f.store.getV5('entry:e'),entry);assert.deepEqual(await f.store.getV5('labor-payment:paid'),payment);
  const audit=await f.store.listV5('calendar723-audit:');assert.equal(audit.length,1);assert.equal(audit[0].by,f.user.id);assert.equal(audit[0].from.startDate,'2026-12-14');
  assert.equal((await f.move()).status,409);assert.equal((await f.store.listV5('calendar723-audit:')).length,1);
 }finally{await f.close();}
});
test('V7.2.2 CRM valida intervalo, detecta cambios de tareas y permite solo una edición concurrente',async()=>{
 const f=await fixture();try{
  for(const extra of [{startDate:'2026-12-24',endDate:'2026-12-21'},{startDate:'2026-02-30'},{endDate:'2026-12-21'}])assert.equal((await f.move(extra)).status,400);
  assert.equal((await f.move({taskVersions:[]})).status,409);assert.equal((await f.move({taskVersions:[{id:'t',version:9}]})).status,409);
  const list=await Promise.all([f.move(),f.move()]);assert.deepEqual(list.map(r=>r.status).sort(),[200,409]);
  assert.equal((await f.store.listV5('calendar723-audit:')).length,1);
 }finally{await f.close();}
});
test('V7.2.2 CRM supervisor mueve fechas con permiso acotado; perfiles de consulta y operadores quedan bloqueados',async()=>{
 const f=await fixture();try{
  for(const role of ['comercial','operador','finanzas','cliente']){await f.store.updateUser(f.user.id,{role,roles:[role]});assert.equal((await f.move()).status,403);}
  await f.store.updateUser(f.user.id,{role:'supervisor',roles:['supervisor']});assert.equal((await f.move()).status,200);
  assert.equal((await f.req('/api/v51/schedules','POST',{...f.s,startDate:'2026-12-25'})).status,403);
  assert.equal((await f.req('/api/v723/calendar/move','POST',{source:'dispatch',id:'x',version:1,startDate:'2026-12-22',endDate:'2026-12-22'})).status,400);
 }finally{await f.close();}
});
test('V7.2.2 CRM tareas abiertas y actividades generales admiten cambio de mes sin cerrar ni alterar cantidades',async()=>{
 const f=await fixture();try{
  const g={...f.t,id:'g',general:true,quoteId:null,groupId:'general-g',plannedStart:'2026-12-31',plannedEnd:null,status:'waiting',assignments:[],operatorIds:[],quantity:null};await f.store.putV5('task:g',g);
  const x=await f.req('/api/v723/calendar/move','POST',{source:'task',id:'g',version:1,startDate:'2027-01-04',endDate:'',taskVersions:[]});assert.equal(x.status,200,JSON.stringify(x.body));const moved=await f.store.getV5('task:g');assert.equal(moved.plannedEnd,null);assert.equal(moved.status,'waiting');assert.equal(moved.quantity,null);
  await f.store.putV5('task:g',{...moved,status:'completed'});assert.equal((await f.req('/api/v723/calendar/move','POST',{source:'task',id:'g',version:2,startDate:'2027-01-05',endDate:''})).status,409);
  const ev=calendarEvents71([f.p],[f.s],{});assert.equal(linkedTasks723(ev[0],[{...f.t,plannedStart:'2026-12-18'}, {...f.t,id:'done',status:'completed'},g]).length,0);
 }finally{await f.close();}
});
test('V7.2.2 CRM PostgreSQL traslada programación histórica una vez y confirma tareas y auditoría atómicamente',async()=>{
 const pg=await PGlite.create(),db=new PostgresStore('');await db.pool.end();const pool={query:async(sql,params)=>params?pg.query(sql,params):(await pg.exec(sql)).at(-1),connect:async()=>({...pool,release(){}})};db.pool=pool;let f;
 try{f=await fixture(db);await db.updateProjectSchedule(f.p.id,'2026-12-14','2026-12-16');const p=await db.getProject(f.p.id);const saved=await f.move();assert.equal(saved.status,200,JSON.stringify(saved.body));
  // A second quote supplies a genuinely virtual legacy schedule, not a stored one.
  const id='00000000-0000-4000-8000-000000007230';await db.saveProject({id,ownerId:p.ownerId,project:p.project,payload:{...p,id,groupId:id,executionDate:'2026-12-30',deliveryDate:'2026-12-31'},summary:p.summary,expectedVersion:0});
  await db.updateProjectSchedule(id,'2026-12-30','2026-12-31');const all=(await f.req('/api/v51/schedules')).body.schedules,l=all.find(s=>s.id==='legacy:'+id);assert.ok(l);
  const data={source:'schedule',id:l.id,version:0,startDate:'2027-01-04',endDate:'2027-01-05',taskVersions:[]};let r=await f.req('/api/v723/calendar/move','POST',data);assert.equal(r.status,200,JSON.stringify(r.body));assert.equal((await f.req('/api/v723/calendar/move','POST',data)).status,409);
  assert.equal((await f.req('/api/v51/schedules')).body.schedules.filter(s=>s.quoteIds.includes(id)).length,1);
  assert.equal((await db.listV5('calendar723-audit:')).length,2);
  const beforeSchedule=await db.getV5('schedule:'+f.s.id),beforeTask=await db.getV5('task:t'),query=pool.query;let injected=false;
  pool.query=async(sql,params)=>{if(!injected&&sql.startsWith('INSERT INTO v5_documents')&&params?.[0]==='task:t'){injected=true;const e=new Error('Fallo controlado de escritura');e.status=400;throw e;}return query(sql,params);};
  r=await f.move({version:beforeSchedule.version,startDate:'2026-12-28',endDate:'2026-12-30',taskVersions:[{id:'t',version:beforeTask.version}]});assert.equal(r.status,400);pool.query=query;assert.equal(injected,true);
  assert.deepEqual(await db.getV5('schedule:'+f.s.id),beforeSchedule);assert.deepEqual(await db.getV5('task:t'),beforeTask);assert.equal((await db.listV5('calendar723-audit:')).length,2);
 }finally{if(f)await f.close();await pg.close();}
});
