import {improveLayout7,cuts7,leftovers7} from './v7-optimizer.js';
const EPS=1e-7;
function split(n,axis,size,k){const length=axis==='X'?n.w:n.h;if(length-size<=EPS)return n;const a={x:n.x,y:n.y,w:axis==='X'?size:n.w,h:axis==='Y'?size:n.h},remaining=length-size-k,b=remaining>EPS?{x:n.x+(axis==='X'?size+k:0),y:n.y+(axis==='Y'?size+k:0),w:axis==='X'?remaining:n.w,h:axis==='Y'?remaining:n.h}:null;Object.assign(n,{axis,size,kerf:k,a,b});return a;}
const orientations=p=>p.grain==='longitudinal'?[{w:p.cutLength,h:p.cutWidth,rotated:false}]:p.grain==='transversal'?[{w:p.cutWidth,h:p.cutLength,rotated:true}]:[{w:p.cutLength,h:p.cutWidth,rotated:false},{w:p.cutWidth,h:p.cutLength,rotated:true}];
const less=(a,b)=>!b||a.some((v,i)=>v<b[i]&&a.slice(0,i).every((x,j)=>x===b[j]));
function attempt(pieces,m,k,axis,order,style,budget){
 const ordered=[...pieces].sort((a,b)=>{const score=p=>order===0?p.cutLength*p.cutWidth:order===1?Math.max(p.cutLength,p.cutWidth):order===2?(axis==='X'?p.cutLength:p.cutWidth):p.cutLength+p.cutWidth;return score(b)-score(a)||b.cutLength*b.cutWidth-a.cutLength*a.cutWidth||String(a.instanceId||a.id).localeCompare(String(b.instanceId||b.id));});
 const plates=[],free=[];
 const add=()=>{const root={x:0,y:0,w:m.plateLength,h:m.plateWidth},p={index:plates.length+1,cutAxis:axis==='X'?'transversal':'longitudinal',cutTree:root,strips:[],pieces:[],usedArea:0};plates.push(p);free.push({n:root,p,root:true});};
 for(const piece of ordered){let best;
  const scan=from=>{for(let i=from;i<free.length;i++){if(--budget.remaining<0)return false;const {n,p,root}=free[i];for(const c of orientations(piece)){if(c.w>n.w+EPS||c.h>n.h+EPS)continue;const dw=n.w-c.w,dh=n.h-c.h,score=[p.index,style===0?n.w*n.h-c.w*c.h:Math.min(dw,dh),Math.max(dw,dh),n.y,n.x];if(less(score,best?.score))best={i,n,p,root,c,score};}}return true;};
  if(!scan(0))return null;if(!best){const from=free.length;add();if(!scan(from))return null;}if(!best)return null;
  const {i,n,p,root,c}=best;free.splice(i,1);
  // The initial axis is a priority for the first subdivision only. Every
  // remaining rectangle can be cut in either direction without rotating grain.
  const first=root?axis:((n.w-c.w)*n.h>=(n.h-c.h)*n.w)===(style===0)?'X':'Y';
  const axes=[first,first==='X'?'Y':'X'];let leaf=n;
  for(const a of axes){const parent=leaf;leaf=split(parent,a,a==='X'?c.w:c.h,k);if(parent!==leaf&&parent.b)free.push({n:parent.b,p,root:false});}
  const placed={...piece,x:leaf.x,y:leaf.y,drawWidth:c.w,drawHeight:c.h,rotated:c.rotated,plateIndex:p.index,stripIndex:-1};leaf.piece=placed;p.pieces.push(placed);p.usedArea+=c.w*c.h;
 }
 return {plates,warnings:[]};
}
export function layoutScore71(layout){const leftovers=layout.plates.flatMap(leftovers7);return [layout.warnings.length,layout.plates.length,-Math.max(0,...leftovers.map(r=>r.width*r.height)),layout.plates.reduce((n,p)=>n+cuts7(p).length,0)];}
export function optimizeLayout71(legacy,m,k,axis){
 let best=improveLayout7(legacy,m,k);if(best.warnings.length)return best;
 const pieces=legacy.plates.flatMap(p=>p.pieces),budget={remaining:2000000},orders=pieces.length>800?[0,2]:[0,1,2,3];
 for(const order of orders)for(const style of [0,1]){if(budget.remaining<=0)break;const candidate=attempt(pieces,m,k,axis,order,style,budget);if(candidate&&less(layoutScore71(candidate),layoutScore71(best)))best=candidate;}
 return best;
}
