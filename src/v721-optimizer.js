import {cuts7,leftovers7} from './v7-optimizer.js';
export const CUT_POLICY721='directional-strips-v1';
const E=1e-7,less=(a,b)=>a.some((v,i)=>v<b[i]&&a.slice(0,i).every((n,j)=>n===b[j]));
function split(n,axis,size,k,stage){const length=axis==='X'?n.w:n.h;if(length-size<=E)return n;const a={x:n.x,y:n.y,w:axis==='X'?size:n.w,h:axis==='Y'?size:n.h},rest=length-size-k,b=rest>E?{x:n.x+(axis==='X'?size+k:0),y:n.y+(axis==='Y'?size+k:0),w:axis==='X'?rest:n.w,h:axis==='Y'?rest:n.h}:null;Object.assign(n,{axis,size,kerf:k,stage,a,b});return a;}
function dimensions(p,trans){const rotations=p.grain==='longitudinal'?[false]:p.grain==='transversal'?[true]:[false,true];return rotations.map(rotated=>{const w=rotated?p.cutWidth:p.cutLength,h=rotated?p.cutLength:p.cutWidth;return {w,h,rotated,along:trans?h:w,cross:trans?w:h};});}
function finish(plates,m,k,trans){
 for(const p of plates){const root={x:0,y:0,w:m.plateLength,h:m.plateWidth};let rest=root;
  for(const strip of p.strips){const part=split(rest,trans?'X':'Y',strip.height,k,'strip');rest=part===rest?null:rest.b;let row=part;
   for(const column of strip.columns){const cell=split(row,trans?'Y':'X',column.along,k,'crosscut');row=cell===row?null:row.b;let stack=cell;
    for(const piece of column.pieces){const leaf=split(stack,trans?'X':'Y',trans?piece.drawWidth:piece.drawHeight,k,'trim');stack=leaf===stack?null:stack.b;leaf.piece=piece;}
   }
  }
  p.cutTree=root;p.cutPolicy=CUT_POLICY721;p.cutAxis=trans?'transversal':'longitudinal';
 }
 return {plates,warnings:[]};
}
// Legacy strip packing is a valid directional baseline. It must not go through
// the cavity consolidator, which could introduce additional direction changes.
function baseline(legacy,m,k,trans){const plates=structuredClone(legacy.plates);for(const p of plates)for(const strip of p.strips)strip.columns=strip.pieces.map(q=>({along:trans?q.drawHeight:q.drawWidth,pieces:[q]}));return finish(plates,m,k,trans);}
function attempt(source,m,k,trans,order,style,budget){
 const alongMax=trans?m.plateWidth:m.plateLength,crossMax=trans?m.plateLength:m.plateWidth;
 const scores=p=>{const cs=dimensions(p,trans),cross=Math.min(...cs.map(c=>c.cross)),along=Math.max(...cs.map(c=>c.along));return order===0?[cross,along]:order===1?[p.cutLength*p.cutWidth,cross]:order===2?[along,cross]:[cross/Math.max(1,along),p.cutLength*p.cutWidth];};
 const sorted=[...source].sort((a,b)=>{const x=scores(a),y=scores(b);return y[0]-x[0]||y[1]-x[1]||String(a.instanceId).localeCompare(String(b.instanceId));}),plates=[];
 for(const piece of sorted){let best;
  const choose=c=>{if(!best||less(c.score,best.score))best=c;};
  // Fill a column of matching length, or append a column in an existing strip.
  for(const p of plates)for(const strip of p.strips)for(const c of dimensions(piece,trans)){
   if(--budget.left<0)return null;
   if(c.cross>strip.height+E)continue;
   for(const column of strip.columns){if(--budget.left<0)return null;const pos=column.used+k;if(Math.abs(column.along-c.along)>E||pos+c.cross>strip.height+E)continue;choose({p,strip,column,c,pos,score:[p.index,0,strip.height-pos-c.cross,column.x]});}
   const x=strip.usedLength?strip.usedLength+k:0;if(x+c.along<=alongMax+E)choose({p,strip,c,x,score:[p.index,1,style?(alongMax-x-c.along):(strip.height-c.cross)*c.along,alongMax-x-c.along]});
  }
  if(!best){for(const p of plates)for(const c of dimensions(piece,trans)){if(--budget.left<0)return null;const y=p.strips.length?p.strips.at(-1).y+p.strips.at(-1).height+k:0;if(c.along<=alongMax+E&&y+c.cross<=crossMax+E)choose({p,c,y,newStrip:true,score:[p.index,style?alongMax-c.along:c.cross,alongMax-c.along]});}}
  if(!best){const options=dimensions(piece,trans).filter(c=>c.along<=alongMax+E&&c.cross<=crossMax+E).sort((a,b)=>style?(alongMax-a.along)-(alongMax-b.along)||a.cross-b.cross:a.cross-b.cross||b.along-a.along);if(!options.length)return null;const p={index:plates.length+1,pieces:[],strips:[],usedArea:0};plates.push(p);best={p,c:options[0],y:0,newStrip:true};}
  let {p,strip,column,c}=best;
  if(best.newStrip){strip={y:best.y,height:c.cross,usedLength:0,pieces:[],columns:[]};p.strips.push(strip);}
  if(!column){const x=strip.usedLength?strip.usedLength+k:0;column={x,along:c.along,used:0,pieces:[]};strip.columns.push(column);strip.usedLength=x+c.along;}
  const across=column.pieces.length?column.used+k:0,along=column.x;
  const placed={...piece,x:trans?strip.y+across:along,y:trans?along:strip.y+across,drawWidth:c.w,drawHeight:c.h,rotated:c.rotated,plateIndex:p.index,stripIndex:p.strips.indexOf(strip)};
  column.pieces.push(placed);column.used=across+c.cross;strip.pieces.push(placed);p.pieces.push(placed);p.usedArea+=c.w*c.h;
 }
 return finish(plates,m,k,trans);
}
function score(layout){return [layout.warnings.length,layout.plates.length,-Math.max(0,...layout.plates.flatMap(leftovers7).map(r=>r.width*r.height)),layout.plates.reduce((n,p)=>n+cuts7(p).length,0)];}
export function optimizeDirectional721(legacy,m,k,axis,postprocess=layout=>layout){
 if(legacy.warnings.length)return legacy;const trans=axis==='X',source=legacy.plates.flatMap(p=>p.pieces),budget={left:2000000};let best=postprocess(baseline(legacy,m,k,trans));
 for(const order of source.length>800?[0,1]:[0,1,2,3])for(const style of [0,1]){if(budget.left<0)break;const packed=attempt(source,m,k,trans,order,style,budget),candidate=packed&&postprocess(packed);if(candidate&&less(score(candidate),score(best)))best=candidate;}
 return best;
}
