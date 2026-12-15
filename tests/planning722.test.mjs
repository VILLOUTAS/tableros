import test from 'node:test';
import assert from 'node:assert/strict';
import {createApplication} from '../server.mjs';
import {addWorkingDays722,deadline722,progress722,planningReport722,periodBounds722,DEFAULT_PLANNING722} from '../src/v722-planning.js';
import {calendarEvents71} from '../src/v71-calendar.js';
import {dailyLoad723} from '../src/v723-calendar.js';
import matrix from '../src/services.v722.generated.js';

test('V7.2.2 CRM plazos hábiles desde pago, fines de semana, exclusiones y cambio de año',()=>{
 assert.equal(addWorkingDays722('2026-12-11',3,{}),'2026-12-16');
 assert.equal(addWorkingDays722('2026-12-11',3,{excludedDates:['2026-12-14']}),'2026-12-17');
 assert.equal(addWorkingDays722('2026-12-11',3,{basis:'calendar'}),'2026-12-14');
 assert.equal(addWorkingDays722('2026-12-31',2,{excludedDates:['2027-01-01']}),'2027-01-05');
 const p={id:'q',project:{status:'facturado_pagado'},milestones:{facturado_pagado:{at:'2026-12-11T23:00:00Z'}}},e={kind:'boards',startDate:'2026-12-21',quoteIds:['q']};
 assert.equal(deadline722(e,[p],{}).date,'2026-12-16');assert.equal(deadline722(e,[p],{}).fallback,false);
 assert.equal(deadline722(e,[p],{anchor:'scheduled'}).date,'2026-12-24');assert.equal(deadline722({...e,quoteIds:[]},[],{}).fallback,true);
 assert.deepEqual(periodBounds722('week','2027-01-01'),{start:'2026-12-28',end:'2027-01-03'});
});
test('V7.2.2 CRM seis colores, atraso con prioridad y trabajos terminados/entregados fuera del plazo',()=>{
 const p={id:'q',project:{status:'facturado_pagado'},milestones:{facturado_pagado:{at:'2026-12-14T12:00:00Z'}}},e={source:'schedule',kind:'boards',quoteIds:['q'],startDate:'2026-12-14',status:'scheduled'},at='2026-12-15';
 assert.equal(progress722(e,[{...p,project:{status:'cotizacion'}}],{},at).color,'gray');
 assert.equal(progress722(e,[p],{},at).color,'blue');assert.equal(progress722({...e,status:'in_progress'},[p],{},at).color,'yellow');
 assert.equal(progress722(e,[p],{},'2026-12-18').color,'red');
 assert.equal(progress722({...e,status:'completed'},[p],{},'2026-12-18').color,'orange');
 assert.equal(progress722(e,[{...p,project:{status:'entregado'}}],{},'2026-12-18').color,'green');assert.equal(progress722({...e,delivered:true},[p],{},'2026-12-18').color,'green');
});
async function fixture(fn){const f=await createApplication({useMemory:true}),server=f.app.listen(0);await new Promise(r=>server.once('listening',r));const url='http://127.0.0.1:'+server.address().port;let h={'content-type':'application/json'};const req=async(path,method='GET',body)=>{const r=await fetch(url+path,{method,headers:h,body:body===undefined?undefined:JSON.stringify(body)});return {status:r.status,body:await r.json(),headers:r.headers};};try{const a=await req('/api/auth/setup','POST',{fullName:'QA Planificación',email:'edmundo@villoutas.cl',password:'Only-Test-2026!'});h={...h,cookie:a.headers.get('set-cookie').split(';')[0],'x-csrf-token':a.body.csrfToken};await fn({...f,req,user:a.body.user});}finally{await new Promise(r=>server.close(r));}}
test('V7.2.2 CRM ajustes persistentes, CAS y permisos de administradores',()=>fixture(async({req,store,user})=>{
 let c=(await req('/api/planning/settings')).body;assert.equal(c.anchor,'paid');assert.deepEqual(c.days,DEFAULT_PLANNING722.days);
 let r=await req('/api/planning/settings','PATCH',{...c,days:{...c.days,boards:4},excludedDates:['2027-01-01']});assert.equal(r.status,200);assert.equal(r.body.version,1);assert.equal((await req('/api/planning/settings','PATCH',c)).status,409);
 c=r.body;assert.equal((await req('/api/planning/settings','PATCH',{...c,days:{...c.days,boards:0}})).status,400);
 await store.updateUser(user.id,{role:'supervisor',roles:['supervisor']});assert.equal((await req('/api/planning/settings','PATCH',c)).status,403);
 await store.updateUser(user.id,{role:'cliente',roles:['cliente']});assert.equal((await req('/api/planning/settings')).status,403);assert.equal((await req('/api/planning/dashboard?period=day&date=2026-12-14')).status,403);
}));
test('V7.2.2 CRM reserva sin proyecto, bloque horario, volumen diario e imposibilidad de generar pagos',()=>fixture(async({req,store})=>{
 let r=await req('/api/v7/tasks/general','POST',{name:'Reserva venta pendiente',startDate:'2026-12-14',planningKind:'boards',planningPurpose:'reservation',planningBoards:6,blockStartTime:'08:00',blockEndTime:'12:00',operatorIds:[],clientLabel:'Tercero',projectLabel:'Venta pendiente',incentive:true,payUnitRate:500});assert.equal(r.status,201,JSON.stringify(r.body));const t=r.body.task;assert.equal(t.quoteId,null);assert.equal(t.plannedEnd,'2026-12-17');assert.equal(t.incentive,false);assert.equal(t.payUnitRate,0);
 const ev=calendarEvents71([],[],{tasks:[t]});assert.equal(ev[0].kind,'boards');assert.equal(ev[0].client,'Tercero');assert.equal(dailyLoad723(ev,[],'boards','2026-12-14').boards,6);assert.equal(dailyLoad723(ev,[],'boards','2026-12-15').boards,0);
 assert.equal((await req('/api/v7/work','POST',{taskId:t.id,date:'2026-12-14',notes:'Reserva',quantity:1})).status,400);assert.equal((await store.listV5('entry:')).length,0);
 const cancelled=await req('/api/planning/reservations/'+t.id+'/cancel','POST',{version:t.version});assert.equal(cancelled.status,200);assert.equal((await store.getV5('task:'+t.id)).status,'cancelled');assert.equal((await req('/api/planning/reservations/'+t.id+'/cancel','POST',{version:t.version})).status,409);assert.equal((await req('/api/planning/dashboard?period=day&date=2026-12-14')).body.totals.plannedBoards,0);
 assert.equal((await req('/api/v7/tasks/general','POST',{name:'Bloque inválido',startDate:'2026-12-14',blockStartTime:'17:00',blockEndTime:'08:00'})).status,400);
}));
test('V7.2.2 CRM trabajo de terceros usa servicio vigente y divide pago; supervisores no definen tarifas libres',()=>fixture(async({req,store,user})=>{
 const a=(await req('/api/v61/operators','POST',{name:'Persona A',areas:[]})).body.operator,b=(await req('/api/v61/operators','POST',{name:'Persona B',areas:[]})).body.operator;
 await store.updateUser(user.id,{role:'supervisor',roles:['supervisor']});
 let r=await req('/api/v7/tasks/general','POST',{name:'Corte material de terceros',startDate:'2026-12-14',planningKind:'boards',serviceSku:'SER-TAB-DIM-02',quantity:4,operatorIds:[a.id,b.id],payUnitRate:99999});assert.equal(r.status,201,JSON.stringify(r.body));const t=r.body.task;assert.equal(t.quoteId,null);assert.equal(t.quantity,4);assert.equal((await store.getV5('task:'+t.id)).payUnitRate,700);assert.equal(t.planningLoad.boards,4);
 r=await req('/api/v7/work','POST',{taskId:t.id,date:'2026-12-14',quantity:2,notes:'Dos tableros cortados'});assert.equal(r.status,201);const entries=await store.listV5('entry:');assert.equal(entries.length,2);assert.equal(entries.reduce((n,e)=>n+e.payAmount,0),1400);assert.equal(entries.reduce((n,e)=>n+e.quantity,0),2);
 assert.equal((await req('/api/v7/tasks/general','POST',{name:'Tarifa libre',startDate:'2026-12-14',incentive:true,payUnitRate:99999})).status,403);
}));
test('V7.2.2 CRM reporte concilia equipos, validación, hitos, reservas y unidades de servicios',()=>{
 const p={id:'q',workType:'boards',project:{clientName:'QA',projectName:'QA'},summary:{boardCount:5},milestones:{despacho:{at:'2026-12-15T15:00:00Z',boards:5}}},tasks=[{id:'t',quoteId:'q',area:'boards',plannedStart:'2026-12-14',plannedEnd:'2026-12-16',quantity:5,unit:'tablero',serviceSku:'SER-TAB-DIM-02'},{id:'reserve',general:true,planningKind:'slabs',planningPurpose:'reservation',planningLoad:{slabs:2},plannedStart:'2026-12-14'}],events=calendarEvents71([p],[],{tasks}),work=[{id:'w',taskId:'t',date:'2026-12-14',quantity:2,validated:true},{id:'pending',taskId:'t',date:'2026-12-14',quantity:1,validated:false}],entries=[{id:'e1',taskId:'t',productionEventId:'w',date:'2026-12-14',quantity:1,validated:true},{id:'e2',taskId:'t',productionEventId:'w',date:'2026-12-14',quantity:1,validated:true}];
 const r=planningReport722([p],events,tasks,work,entries,{start:'2026-12-14',end:'2026-12-20'});assert.equal(r.totals.plannedBoards,5);assert.equal(r.totals.plannedSlabs,2);assert.equal(r.totals.executedBoards,2);assert.equal(r.pendingValidation,1);assert.equal(r.milestoneFallbacks,0);assert.equal(r.metrics.reservations,1);assert.equal(r.services[0].executed,2);
 const historical=planningReport722([p],events,tasks,[],[],{start:'2026-12-14',end:'2026-12-20'});assert.equal(historical.totals.executedBoards,5);assert.equal(historical.milestoneFallbacks,1);
});
test('V7.2.2 CRM matriz corregida íntegra, revisión de precios repetible y datos históricos conservados',()=>fixture(async({req,store})=>{
 const c=(await req('/api/catalog')).body,active=c.services.filter(s=>s.active);assert.equal(active.length,109);for(const row of matrix.services){const s=active.find(s=>s.sku===row.sku);assert.equal(s.netPrice,row.netPrice);assert.equal(s.minPrice,row.minPrice);assert.equal(s.payUnitRate,row.payUnitRate);}
 assert.deepEqual(matrix.services.find(s=>s.sku==='SER-OTR-13').payUnitRate,1000);assert.equal(matrix.services.find(s=>s.sku==='SER-ART-25').payUnitRate,1000);
 const svc=active.find(s=>s.sku==='SER-TAB-DIM-02'),p=(await req('/api/projects','POST',{project:{clientName:'QA',projectName:'Histórico'},workType:'hardware',quoteKind:'services',saleLines:[{productId:svc.id,quantity:2}]})).body.project,entry={id:'old',payAmount:3000,payUnitRate:1500,validated:true,date:'2026-11-10'};await store.putV5('entry:old',entry);
 const original=structuredClone(await store.getProject(p.id));await req('/api/admin/catalog/service/'+svc.id,'PATCH',{product:{netPrice:8000,payUnitRate:800}});const before=await store.listCatalogRevisions();await createApplication({store,useMemory:true});assert.equal((await store.listCatalogRevisions()).length,before.length);assert.deepEqual(await store.getProject(p.id),original);assert.deepEqual(await store.getV5('entry:old'),entry);assert.equal((await req('/api/catalog')).body.services.find(s=>s.sku===svc.sku&&s.active).netPrice,8000);
}));
test('V7.2.2 CRM panel filtra día/semana/mes y limita actividades internas al alcance de cada perfil',()=>fixture(async({req,store,user})=>{
 await req('/api/v7/tasks/general','POST',{name:'Reserva',startDate:'2026-12-14',planningKind:'boards',planningPurpose:'reservation',planningBoards:3,operatorIds:[]});
 for(const period of ['day','week','month']){const r=await req('/api/planning/dashboard?period='+period+'&date=2026-12-14');assert.equal(r.status,200);assert.equal(r.body.totals.plannedBoards,3);assert.equal(r.body.period,period);assert.equal(r.body.rows.length,period==='day'?1:period==='week'?7:31);}
 assert.equal((await req('/api/planning/dashboard?period=day&date=2026-12-15')).body.totals.plannedBoards,0);
 await store.updateUser(user.id,{role:'comercial',roles:['comercial']});assert.equal((await req('/api/planning/dashboard?period=day&date=2026-12-14')).body.totals.plannedBoards,0);
}));
