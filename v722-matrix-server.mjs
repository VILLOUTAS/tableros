import {createHash} from 'node:crypto';
import {atomic} from './v55-server.mjs';
import matrix from './src/services.v722.generated.js';
export async function initializeMatrix722(db,buildCatalog){
 if(await db.getV5('matrix722:migration'))return;
 await atomic(db,'catalog-revisions',async tx=>{
  if(await tx.getV5('matrix722:migration'))return;
  const catalog=await buildCatalog(tx),config=await tx.getV5('config'),taxonomy=structuredClone(config.taxonomy),changed=[];
  const merge=(nodes,incoming)=>{let node=nodes.find(n=>n.id===incoming.id);if(!node){nodes.push(structuredClone(incoming));return;}for(const child of incoming.children||[])merge(node.children||=([]),child);};merge(taxonomy,matrix.taxonomy);
  for(const service of matrix.services){const current=catalog.services.find(s=>s.sku===service.sku&&s.active!==false),id='matrix722-'+createHash('sha1').update(service.sku).digest('hex').slice(0,20),payload={...current,...service,id,purchasePrice:current?.purchasePrice??null};delete payload.legacyCatalog;delete payload.replacesId;delete payload.catalogSource;
   await tx.createCatalogRevision({id,productType:'service',sku:service.sku,payload,replacesId:current?.id||null,createdBy:null});changed.push({sku:service.sku,previousId:current?.id||null,id});
  }
  await tx.putV5('matrix722:config-before',config);await tx.putV5('config',{...config,taxonomy,version:config.version+1});await tx.putV5('matrix722:migration',{source:matrix.source,sha256:matrix.sha256,at:new Date().toISOString(),changed});
 });
}
