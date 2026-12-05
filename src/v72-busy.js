// One operation group per UI event: every module may handle that same event,
// while a second user event is blocked until all asynchronous handlers finish.
export function installBusy72(app,onError){let count=0,overlay=null;const buttons=new Map();const events=new WeakSet(),original=app.addEventListener.bind(app);const block=e=>{if(count&&!events.has(e)&&e.isTrusted){e.preventDefault();e.stopImmediatePropagation();}};for(const type of ['click','submit'])original(type,block,true);
 const start=(message,button)=>{if(button&&!buttons.has(button)){buttons.set(button,button.disabled);button.disabled=true;}if(!count++){overlay=document.createElement('div');overlay.className='v72-busy';overlay.setAttribute('role','status');overlay.setAttribute('aria-live','polite');overlay.innerHTML='<span class="v72-spinner" aria-hidden="true"></span><strong></strong>';overlay.querySelector('strong').textContent=message;document.body.append(overlay);app.setAttribute('aria-busy','true');}return ()=>{if(!--count){overlay?.remove();app.removeAttribute('aria-busy');for(const [button,disabled]of buttons)button.disabled=disabled;buttons.clear();}};};
 app.addEventListener=(type,fn,options)=>original(type,async e=>{
  const button=e.submitter||e.target.closest?.('button'),action=button&&Object.keys(button.dataset).some(k=>k==='action'||/^v\d/.test(k));
  if(!['click','submit'].includes(type)||type==='click'&&!action)return fn(e);
  if(type==='submit')e.preventDefault();events.add(e);const label=(button?.textContent||'').toLowerCase(),done=start(label.includes('optimizar')?'Optimizando…':label.includes('guardar')?'Guardando…':label.includes('descargar')?'Generando archivo…':'Cargando…',button);
  try{await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));await fn(e);}catch(error){onError?.(error);}finally{done();}
 },options);
}

export function preserveForm72(form){if(!form||form.tagName!=='FORM')return ()=>{};const copy=form.cloneNode(true);copy.querySelectorAll('button').forEach(b=>{b.disabled=false;});const old=[...form.querySelectorAll('input,select,textarea')],next=[...copy.querySelectorAll('input,select,textarea')];for(let i=0;i<old.length;i++){if(old[i].type==='file')continue;next[i].value=old[i].value;next[i].checked=old[i].checked;if(old[i].tagName==='SELECT')for(let j=0;j<old[i].options.length;j++)next[i].options[j].selected=old[i].options[j].selected;}return ()=>{const current=[...document.forms].find(f=>form.id?f.id===form.id:Object.entries(form.dataset).every(([k,v])=>f.dataset[k]===v));if(current&&current!==form)current.replaceWith(copy);};}
