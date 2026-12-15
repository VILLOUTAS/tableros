import {optimizeDirectional721} from './v721-optimizer.js';
import {cuts7,leftovers7} from './v7-optimizer.js';
export const CUT_POLICY722='directional-strips-v2';
const E=1e-7;
const choices=p=>p.grain==='longitudinal'?[{w:p.cutLength,h:p.cutWidth,rotated:false}]:p.grain==='transversal'?[{w:p.cutWidth,h:p.cutLength,rotated:true}]:[{w:p.cutLength,h:p.cutWidth,rotated:false},{w:p.cutWidth,h:p.cutLength,rotated:true}];
function leaves(node,fn){if(!node)return;if(node.axis){leaves(node.a,fn);leaves(node.b,fn);}else fn(node);}
function split(n,axis,size,k){const length=axis==='X'?n.w:n.h;if(length-size<=E)return n;const a={x:n.x,y:n.y,w:axis==='X'?size:n.w,h:axis==='Y'?size:n.h},rest=length-size-k,b=rest>E?{x:n.x+(axis==='X'?size+k:0),y:n.y+(axis==='Y'?size+k:0),w:axis==='X'?rest:n.w,h:axis==='Y'?rest:n.h}:null;Object.assign(n,{axis,size,kerf:k,stage:'recovery',a,b});return a;}
const better=(a,b)=>!b||a.some((v,i)=>v<b[i]&&a.slice(0,i).every((n,j)=>n===b[j]));
function place(plates,p,k,axis,style,budget){let best;
 for(let i=0;i<plates.length;i++)leaves(plates[i].cutTree,n=>{if(n.piece||n.reserved)return;if(--budget.left<0)return;for(const c of choices(p)){if(c.w>n.w+E||c.h>n.h+E)continue;const score=[i,n.w*n.h-c.w*c.h,Math.min(n.w-c.w,n.h-c.h),n.y,n.x];if(better(score,best?.score))best={n,c,i,score};}});
 if(budget.left<0||!best)return false;const {n,c,i}=best,first=style===0?axis:(axis==='X'?'Y':'X');let leaf=split(n,first,first==='X'?c.w:c.h,k);const second=first==='X'?'Y':'X';leaf=split(leaf,second,second==='X'?c.w:c.h,k);leaf.piece={...p,x:leaf.x,y:leaf.y,drawWidth:c.w,drawHeight:c.h,rotated:c.rotated,plateIndex:i+1,stripIndex:-1,recoveredFromOffcut:true};return true;
}
function refresh(plates){return plates.map((p,i)=>{const pieces=[];leaves(p.cutTree,n=>{if(n.piece){n.piece.plateIndex=i+1;pieces.push(n.piece);}});return {...p,index:i+1,pieces,usedArea:pieces.reduce((n,p)=>n+p.drawWidth*p.drawHeight,0),cutPolicy:CUT_POLICY722};});}
const rank=layout=>[layout.length,layout.reduce((n,p)=>n+cuts7(p).length,0),-Math.max(0,...layout.flatMap(leftovers7).map(r=>r.width*r.height))];
// Cut the chosen strips first. Only detached, empty panels are subdivided in
// this final recovery phase; existing pieces and principal cuts stay fixed.
export function recoverOffcuts722(layout,k,axis,budget={left:2000000}){
 if(layout.warnings.length)return layout;let plates=refresh(structuredClone(layout.plates));
 for(let i=plates.length-1;i>0;i--){let best;
  for(const order of [0,1])for(const style of [0,1]){if(budget.left<0)break;const targets=structuredClone(plates.slice(0,i)),source=[...plates[i].pieces].sort((a,b)=>order?Math.max(b.drawWidth,b.drawHeight)-Math.max(a.drawWidth,a.drawHeight):b.drawWidth*b.drawHeight-a.drawWidth*a.drawHeight);let ok=true;
   for(const p of source)if(!place(targets,p,k,axis,style,budget)){ok=false;break;}
   if(ok){const updated=refresh(targets);if(better(rank(updated),best&&rank(best)))best=updated;}
  }
  if(best)plates=refresh([...best,...plates.slice(i+1)]);
 }
 return {plates,warnings:[...layout.warnings]};
}
export function optimizeDirectional722(legacy,m,k,axis){const budget={left:2000000};return optimizeDirectional721(legacy,m,k,axis,layout=>recoverOffcuts722(layout,k,axis,budget));}
