const invalid72=message=>Object.assign(new Error(message),{status:400});
// Coordinates in millimetres within the usable rectangle. No client prices or
// dimensions are trusted: identities/dimensions come from expanded source parts.
const E=1e-6;
const box=p=>({x:p.x,y:p.y,w:p.drawWidth,h:p.drawHeight,piece:p});
export function layoutTree72(items,w,h,k,axis='Y',budget={n:30000}){
 function tree(x,y,w,h,items,depth){
  if(--budget.n<0||depth>160)throw invalid72('Distribución demasiado compleja. Divide las piezas entre más placas.');
  const node={x,y,w,h};if(!items.length)return node;
  if(items.length===1&&Math.abs(items[0].x-x)<E&&Math.abs(items[0].y-y)<E&&Math.abs(items[0].w-w)<E&&Math.abs(items[0].h-h)<E)return {...node,...(items[0].reserved?{reserved:true}:{piece:items[0].piece})};
  for(const a of [axis,axis==='X'?'Y':'X']){
   const pos=a==='X'?'x':'y',len=a==='X'?'w':'h',start=a==='X'?x:y,total=a==='X'?w:h;
   const candidates=[...new Set(items.flatMap(p=>[p[pos]+p[len],p[pos]-k]))].filter(c=>c>start+E&&c<start+total-E).sort((a,b)=>a-b);
   for(const c of candidates){const left=items.filter(p=>p[pos]+p[len]<=c+E),right=items.filter(p=>p[pos]>=c+k-E);if(left.length+right.length!==items.length)continue;
    const size=c-start,remain=total-size-k;if(right.length&&remain<=E)continue;
    try{return {...node,axis:a,size,kerf:k,a:tree(x,y,a==='X'?size:w,a==='Y'?size:h,left,depth+1),b:remain>E?tree(a==='X'?c+k:x,a==='Y'?c+k:y,a==='X'?remain:w,a==='Y'?remain:h,right,depth+1):null};}catch(e){if(budget.n<0||depth>160)throw e;}
   }
  }
  throw invalid72('No existe una secuencia de cortes rectos para esta distribución. Ajusta las posiciones o separa las piezas.');
 }
 return tree(0,0,w,h,items,0);
}
function checkBoxes(items,w,h,k){for(let i=0;i<items.length;i++){const p=items[i];if(![p.x,p.y,p.w,p.h].every(Number.isFinite)||p.w<=0||p.h<=0||p.x<-E||p.y<-E||p.x+p.w>w+E||p.y+p.h>h+E)throw invalid72('Una pieza o retazo reservado queda fuera del área útil.');for(const q of items.slice(i+1))if(!(p.x+p.w+k<=q.x+E||q.x+q.w+k<=p.x+E||p.y+p.h+k<=q.y+E||q.y+q.h+k<=p.y+E))throw invalid72('Las piezas o reservas se superponen o no respetan el consumo del disco.');}}
export function manualLayout72(source,material,k,data){
 if(!data||!Array.isArray(data.placements)||data.placements.length!==source.length||!Array.isArray(data.reserves||[]))throw invalid72('Ubica todas las piezas antes de aplicar el plano manual.');
 if((data.reserves||[]).length>100||data.placements.length>10000)throw invalid72('Demasiadas piezas o reservas.');
 const seen=new Set(),plates=new Map();
 const plate=i=>{if(!Number.isInteger(i)||i<1||i>10000)throw invalid72('Número de placa inválido.');if(!plates.has(i))plates.set(i,{index:i,cutAxis:'manual',pieces:[],strips:[],reservedAreas:[],usedArea:0});return plates.get(i);};
 for(const row of data.placements){const p=source.find(p=>p.instanceId===row.instanceId);if(!p||seen.has(row.instanceId))throw invalid72('El plano manual contiene piezas repetidas o desactualizadas.');seen.add(row.instanceId);const rotated=!!row.rotated;if(p.grain==='longitudinal'&&rotated||p.grain==='transversal'&&!rotated)throw invalid72('La rotación no respeta la veta de la pieza.');const placed={...p,x:Number(row.x),y:Number(row.y),drawWidth:rotated?p.cutWidth:p.cutLength,drawHeight:rotated?p.cutLength:p.cutWidth,rotated,locked:!!row.locked,stripIndex:-1};const t=plate(row.plate);placed.plateIndex=t.index;t.pieces.push(placed);t.usedArea+=placed.drawWidth*placed.drawHeight;}
 for(const r of data.reserves||[]){const t=plate(r.plate);t.reservedAreas.push({x:Number(r.x),y:Number(r.y),w:Number(r.w),h:Number(r.h),reserved:true});}
 return {plates:[...plates.values()].sort((a,b)=>a.index-b.index).map((p,i)=>{const items=[...p.pieces.map(box),...p.reservedAreas];checkBoxes(items,material.plateLength,material.plateWidth,k);p.cutTree=layoutTree72(items,material.plateLength,material.plateWidth,k);p.index=i+1;for(const q of p.pieces)q.plateIndex=p.index;p.cutAxis=p.cutTree.axis==='X'?'transversal':'longitudinal';return p;}),warnings:[]};
}
export function layoutMaterials72(result){const groups=new Map();for(const p of result.plates){const id=p.materialId||p.material.id;if(!groups.has(id))groups.set(id,{material:p.material,result:{plates:[]}});groups.get(id).result.plates.push(p);}return [...groups.values()];}
export function layoutData72(result){return Object.fromEntries(layoutMaterials72(result).map(({material,result:r})=>[material.id,{placements:r.plates.flatMap((p,i)=>p.pieces.map(q=>({instanceId:q.instanceId,plate:i+1,x:q.x,y:q.y,rotated:!!q.rotated,locked:!!q.locked}))),reserves:r.plates.flatMap((p,i)=>(p.reservedAreas||[]).map(q=>({...q,plate:i+1})))}]));}
export function repack72(source,m,k,data){
 const locked=data.placements.filter(p=>p.locked),pending=source.filter(p=>!locked.some(q=>q.instanceId===p.instanceId)).sort((a,b)=>b.cutLength*b.cutWidth-a.cutLength*a.cutWidth),rows=structuredClone(locked),reserves=structuredClone(data.reserves||[]);let count=Math.max(1,...locked.map(p=>p.plate),...reserves.map(p=>p.plate));
 const fixed=()=>source.filter(p=>rows.some(r=>r.instanceId===p.instanceId));
 let attempts=0;for(const p of pending){let done=false;for(let i=1;i<=count+1&&!done;i++){
   const items=rows.filter(r=>r.plate===i).map(r=>{const s=source.find(p=>p.instanceId===r.instanceId);return {x:r.x,y:r.y,w:r.rotated?s.cutWidth:s.cutLength,h:r.rotated?s.cutLength:s.cutWidth};}).concat(reserves.filter(r=>r.plate===i));
   const xs=[0,...items.map(r=>r.x+r.w+k)],ys=[0,...items.map(r=>r.y+r.h+k)];
   for(const rotated of p.grain==='longitudinal'?[false]:p.grain==='transversal'?[true]:[false,true])for(const y of ys)for(const x of xs){if(done)break;if(++attempts>100000)throw invalid72('La reoptimización alcanzó el límite de búsqueda. Reduce las reservas o divide este conjunto.');const row={instanceId:p.instanceId,plate:i,x,y,rotated,locked:false};try{manualLayout72([...fixed(),p],m,k,{placements:[...rows,row],reserves});rows.push(row);count=Math.max(count,i);done=true;}catch{}}
  }if(!done)throw invalid72('No se pudo ubicar una pieza. Revisa las reservas y bloqueos.');
 }
 return {placements:rows,reserves};
}
