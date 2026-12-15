// Guillotine subdivision of existing strips: reusable cavities remain panels,
// and every new placement carries an executable sequence of rectangular cuts.
const EPS=1e-7;
const panel=(x,y,w,h)=>({x,y,w,h});
function divide(node,axis,size,kerf){
 const length=axis==='X'?node.w:node.h;
 if(length-size<=EPS)return node;
 const a=panel(node.x,node.y,axis==='X'?size:node.w,axis==='Y'?size:node.h),left=length-size-kerf;
 const b=left>EPS?panel(node.x+(axis==='X'?size+kerf:0),node.y+(axis==='Y'?size+kerf:0),axis==='X'?left:node.w,axis==='Y'?left:node.h):null;
 Object.assign(node,{axis,size,kerf,a,b});return a;
}
function walk(n,fn){if(!n)return;if(n.axis){walk(n.a,fn);walk(n.b,fn);}else fn(n);}
function fromStrips(plate,material,k){
 const root=panel(0,0,material.plateLength,material.plateWidth),trans=plate.cutAxis==='transversal';let rest=root;
 for(const strip of plate.strips){if(!rest)throw Error('Franja fuera del tablero.');const block=divide(rest,trans?'X':'Y',strip.height,k);rest=rest===block?null:rest.b;let row=block;
  for(const p of strip.pieces){if(!row)throw Error('Pieza fuera de la franja.');const cell=divide(row,trans?'Y':'X',trans?p.drawHeight:p.drawWidth,k);row=row===cell?null:row.b;const leaf=divide(cell,trans?'X':'Y',trans?p.drawWidth:p.drawHeight,k);leaf.piece={...p};}
 }
 return {...plate,cutTree:root,strips:[]};
}
const choices=p=>p.grain==='longitudinal'?[{w:p.cutLength,h:p.cutWidth,rotated:false}]:p.grain==='transversal'?[{w:p.cutWidth,h:p.cutLength,rotated:true}]:[{w:p.cutLength,h:p.cutWidth,rotated:false},{w:p.cutWidth,h:p.cutLength,rotated:true}];
function place(plates,p,k,style){
 let best;
 for(let index=0;index<plates.length;index++){
  walk(plates[index].cutTree,n=>{if(n.piece)return;for(const c of choices(p)){if(c.w>n.w+EPS||c.h>n.h+EPS)continue;const dw=n.w-c.w,dh=n.h-c.h,score=[index,style===1?Math.min(dw,dh):n.w*n.h-c.w*c.h,Math.max(dw,dh)];if(!best||score.some((v,i)=>v<best.score[i]&&score.slice(0,i).every((x,j)=>x===best.score[j])))best={n,c,index,score};}});
 }
 if(!best)return false;
 const {n,c,index}=best;const xFirst=(n.w-c.w)*n.h>=(n.h-c.h)*n.w;
 let leaf=divide(n,xFirst?'X':'Y',xFirst?c.w:c.h,k);leaf=divide(leaf,xFirst?'Y':'X',xFirst?c.h:c.w,k);
 leaf.piece={...p,x:leaf.x,y:leaf.y,drawWidth:c.w,drawHeight:c.h,rotated:c.rotated,plateIndex:plates[index].index,stripIndex:-1};return true;
}
function refresh(plates){return plates.map((p,index)=>{const pieces=[];walk(p.cutTree,n=>{if(n.piece){n.piece.plateIndex=index+1;pieces.push(n.piece);}});return {...p,index:index+1,pieces,usedArea:pieces.reduce((a,p)=>a+p.drawWidth*p.drawHeight,0)};});}
export function improveLayout7(layout,material,kerf){
 if(layout.warnings.length)return layout;
 let plates=layout.plates.map(p=>fromStrips(p,material,kerf));
 // Bounded work for very large imports. An unsuccessful evacuation is discarded.
 let budget=400000;
 for(let i=plates.length-1;i>0;i--){
  const source=plates[i].pieces;let improved;
  for(const style of [0,1]){if(budget<=0)break;const targets=structuredClone(plates.slice(0,i)),ordered=[...source].sort((a,b)=>style?Math.max(b.drawWidth,b.drawHeight)-Math.max(a.drawWidth,a.drawHeight):b.drawWidth*b.drawHeight-a.drawWidth*a.drawHeight);let ok=true;
   for(const p of ordered){budget-=targets.reduce((n,t)=>n+t.pieces.length*4+1,0);if(budget<0||!place(targets,p,kerf,style)){ok=false;break;}}
   if(ok){improved=refresh(targets);break;}
  }
  if(improved)plates=[...improved,...plates.slice(i+1)];
 }
 return {plates:refresh(plates),warnings:[...layout.warnings]};
}
export function leftovers7(plate){const result=[];walk(plate.cutTree,n=>{if(!n.piece&&n.w>=50&&n.h>=50&&n.w*n.h>=10000)result.push({x:n.x,y:n.y,width:n.w,height:n.h});});return result.sort((a,b)=>b.width*b.height-a.width*a.height).map((r,i)=>({...r,code:`RET-${String(plate.index).padStart(2,'0')}-${String(i+1).padStart(2,'0')}`}));}
export function cuts7(plate){const out=[];function visit(n,depth=0){if(!n?.axis)return;const vertical=n.axis==='X';out.push({axis:n.axis,coordinate:(vertical?n.x:n.y)+n.size,length:vertical?n.h:n.w,type:depth===0?'completo':'subdivisión',depth,x1:vertical?n.x+n.size:n.x,y1:vertical?n.y:n.y+n.size,x2:vertical?n.x+n.size:n.x+n.w,y2:vertical?n.y+n.h:n.y+n.size,kerf:n.kerf});if(n.stage)out.at(-1).stage=n.stage;visit(n.a,depth+1);visit(n.b,depth+1);}visit(plate.cutTree);if(['directional-strips-v1','directional-strips-v2'].includes(plate.cutPolicy)){const stage={strip:0,crosscut:1,trim:2,recovery:3};out.sort((a,b)=>(stage[a.stage]??3)-(stage[b.stage]??3));}return out;}
