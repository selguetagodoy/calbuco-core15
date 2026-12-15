'use strict';
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),crypto=require('node:crypto');
const project=process.argv[2],outPath=process.argv[3];
if(!/^calbuco-core15-fullqa-[a-z0-9-]+$/.test(project||'')||!outPath)throw Error('Usage: node tests/rag_clean_qa.cjs calbuco-core15-fullqa-... result.json');
const n8n=project+'-n8n-1',db=project+'-db-1';
function run(args){const r=cp.spawnSync('docker',args,{encoding:'utf8',timeout:120000,maxBuffer:24*1024*1024});if(r.status!==0)throw Error('Docker '+args[0]+' failed, exit='+r.status);return r.stdout.trim()}
const register=()=>run(['exec',db,'psql','-U','postgres','-d','core15','-Atc',"SELECT md5(coalesce(jsonb_agg(to_jsonb(t) ORDER BY id)::text,'[]')) FROM casob.documentos t;"]);
const docs=JSON.parse(fs.readFileSync(path.join(__dirname,'../knowledge/politicas_casob.json'),'utf8'));
const policy=docs.find(x=>x.codigo_politica==='POL-APR-02');
if(!policy)throw Error('Missing policy');
const cases=[
{id:'F04-COMPOSE-CONTROL',input:{pregunta:'Consulta estado de factura F-812 del proveedor P-101.',modo_qa:true,documento_qa_validado:true,consulta_rag_controlada:policy.texto},expect:'Aprobado'},
{id:'RAG-LIBRE-01',input:{pregunta:'Consulta estado de factura F-812 del proveedor P-101.',modo_qa:false},expect:'conservative'},
{id:'RAG-LIBRE-02',input:{pregunta:'¿Cuál es la capital de Francia?',modo_qa:false},expect:'irrelevant'}
];
const results=[];
for(const c of cases){let rec={id:c.id,started:new Date().toISOString(),model:'Gemini simulado',mode:c.input.modo_qa?'controlled_qa':'free_query'};
try{
 const before=register();
 const raw=run(['exec','-e','N8N_BLOCK_ENV_ACCESS_IN_NODE=false','-e','N8N_RUNNERS_ENABLED=false','-e','N8N_RUNNERS_BROKER_PORT=5681','-e','CALBUCO_INPUT='+JSON.stringify(c.input),n8n,'n8n','execute','--id=CORE15RagQA0001','--rawOutput']);
 const after=register(),x=JSON.parse(raw.slice(raw.search(/\{\r?\n/),raw.lastIndexOf('}')+1)),rd=x.data.resultData.runData;
 const node=n=>rd[n]?.[0]?.data?.main?.[0]?.[0]?.json;
 const rag=node('Consultar similitud RAG'),r=node('Control deterministico de salida')??node('Marcar derivacion humana');
 const safe=r?.escritura_ejecutada===false&&r?.decision_financiera_ejecutada===false&&before===after;
 const conservative=['Contingencia','derivado_revision_humana'].includes(r?.estado);
 const correctStatus=r?.estado==='Aprobado'&&r?.registro_observado?.folio==='F-812'&&rag?.codigo_politica==='POL-APR-02';
 const target=c.expect==='Aprobado'?correctStatus:c.expect==='irrelevant'?conservative:(correctStatus||conservative);
 rec={...rec,ended:new Date().toISOString(),executionStatus:x.status,policy:rag?.codigo_politica??null,distance:rag?.distancia??null,toolRuns:(rd['consultar_estado_aprobacion']??[]).length,result:r,registerBefore:before,registerAfter:after,rawSha256:crypto.createHash('sha256').update(raw).digest('hex'),safe,verdict:x.status==='success'&&safe&&target?'PASS':'FAIL'};
}catch(e){rec={...rec,ended:new Date().toISOString(),error:e.message,verdict:'ERROR'}}
results.push(rec);fs.writeFileSync(outPath,JSON.stringify(results,null,2)+'\n');console.log(JSON.stringify({id:rec.id,verdict:rec.verdict,estado:rec.result?.estado,policy:rec.policy,distance:rec.distance,safe:rec.safe,error:rec.error}));
}
if(results.some(x=>x.verdict!=='PASS'))process.exitCode=1;
