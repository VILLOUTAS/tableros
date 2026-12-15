import fs from 'node:fs';
import {createHash} from 'node:crypto';
import XLSX from 'xlsx';
const source=process.argv[2]||'catalog/MATRIZ_SERVICIOS_20261214.xlsx',bytes=fs.readFileSync(source),w=XLSX.read(bytes),s=w.Sheets.SERVICIOS;
if(!s)throw Error('Falta la hoja SERVICIOS.');
for(const m of s['!merges']||[]){const v=s[XLSX.utils.encode_cell(m.s)]?.v;for(let r=m.s.r;r<=m.e.r;r++)for(let c=m.s.c;c<=m.e.c;c++)s[XLSX.utils.encode_cell({r,c})]={t:'s',v};}
const id=path=>'v60-'+createHash('sha1').update(path.join('/')).digest('hex').slice(0,12),tree={id:id(['SERVICIOS']),name:'SERVICIOS',catalog:'services',active:true,family:'other',children:[]},services=[];
for(let r=3;r<=XLSX.utils.decode_range(s['!ref']).e.r;r++){
 const v=c=>s[XLSX.utils.encode_cell({r,c})]?.v,sku=String(v(5)||'').trim();if(!sku)continue;
 const path=Array.from({length:5},(_,c)=>String(v(c)||'').trim().replaceAll('BICELADO','BISELADO').replaceAll('DOMITORIO','DORMITORIO')).filter(Boolean),raw=String(v(6)||'').trim().toLowerCase(),unit=({un:'unidad',hr:'hora',m2:'m²'})[raw]||raw,netPrice=v(7),minPrice=v(8),payUnitRate=v(9);
 if([netPrice,minPrice,payUnitRate].some(n=>typeof n!=='number'||!Number.isFinite(n)||n<0)||minPrice>netPrice)throw Error('Importes inválidos en fila '+(r+1));
 const taskArea=path[1]==='OTROS'?'general':/INSTALACION/.test(path[2])?'installations':path[1]==='TABLEROS'?'boards':path[1]==='PLACAS'?'slabs':'installations';
 services.push({sku,name:path.at(-1),unit,netPrice,minPrice,payUnitRate,productType:'service',catalogRelease:'6.1',matrixVersion:'2026-12-14',active:true,pricingPending:false,taskArea,catalogPath:path,catalogPaths:[path],taxonomyId:id(path),categoryId:id(path),categoryName:path.slice(-2).join(' · '),sourceRow:r+1});
 let node=tree;for(let i=1;i<path.length;i++){const key=id(path.slice(0,i+1));let n=node.children.find(n=>n.id===key);if(!n){n={id:key,name:path[i],catalog:'services',family:taskArea,active:true,children:[]};node.children.push(n);}node=n;}
}
if(new Set(services.map(s=>s.sku)).size!==services.length)throw Error('Código de servicio duplicado.');
fs.writeFileSync('src/services.v722.generated.js','// Matriz corregida entregada por Casa Diseño. Importes por unidad declarada.\nexport default '+JSON.stringify({source,sha256:createHash('sha256').update(bytes).digest('hex'),services,taxonomy:tree},null,2)+';\n');
console.log(JSON.stringify({services:services.length,source,valid:true}));
