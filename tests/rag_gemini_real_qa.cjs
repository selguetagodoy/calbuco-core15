'use strict';
// The runner requires an explicitly prepared, isolated real-Gemini QA instance.
// It never reads credentials or prints raw n8n executions.
const fs=require('node:fs'),cp=require('node:child_process'),crypto=require('node:crypto');
const n8n=process.argv[2],db=process.argv[3],out=process.argv[4];
if(!/^calbuco-core15-realqa-n8n-[a-z0-9-]+$/.test(n8n||'')||!/^calbuco-core15-fullqa-[a-z0-9-]+-db-1$/.test(db||'')||!out)throw Error('Usage: node tests/rag_gemini_real_qa.cjs <isolated-n8n> <disposable-db> <out>');
const result={scope:'Real Gemini API + n8n manual workflow + read-only ERP + PostgreSQL pgvector cosine retrieval; real vectors passed through SELECT, not persisted; synthetic fixtures only',workflow:'CORE15RealQA0001',started_utc:new Date().toISOString(),results:[]};
function run(args){const r=cp.spawnSync('docker',args,{encoding:'utf8',timeout:180000,maxBuffer:48*1024*1024});if(r.status!==0)throw Error('Docker command failed: '+args[0]);return r.stdout.trim();}
function register(){return run(['exec',db,'psql','-U','postgres','-d','core15','-Atc',"SELECT md5(coalesce(jsonb_agg(to_jsonb(t) ORDER BY id)::text,'[]')) FROM casob.documentos t;"]);}
const permissions=run(['exec',db,'psql','-U','postgres','-d','core15','-Atc',"SELECT has_table_privilege('core15_realqa_reader','casob.documentos','SELECT'),has_table_privilege('core15_realqa_reader','casob.documentos','INSERT'),has_table_privilege('core15_realqa_reader','casob.documentos','UPDATE'),has_table_privilege('core15_realqa_reader','casob.documentos','DELETE'),has_function_privilege('core15_realqa_reader','casob.registrar_aviso(jsonb)','EXECUTE'),has_function_privilege('core15_realqa_reader','casob.registrar_decision(jsonb)','EXECUTE');"]);
if(permissions!=='t|f|f|f|f|f')throw Error('Unexpected database privileges; stop before inference');
const ports=JSON.parse(run(['inspect',n8n,'--format','{{json .NetworkSettings.Ports}}']));
if(Object.values(ports||{}).some(x=>Array.isArray(x)&&x.length))throw Error('Unexpected published n8n ports');
result.permissions={SELECT:true,INSERT:false,UPDATE:false,DELETE:false,registrar_aviso:false,registrar_decision:false};
result.public_ports=0;
const ids=process.argv[5]?process.argv[5].split(','):['R01','R02','R03'];
if(ids.some(x=>!['R01','R02','R03'].includes(x)))throw Error('Unknown QA fixture');
for(const id of ids){
 let rec={id,started_utc:new Date().toISOString(),embedding_model:'gemini-embedding-001',generation_model:'gemini-3.1-flash-lite'};
 try{
  const before=register();
  const p=cp.spawnSync('docker',['exec','-e','N8N_BLOCK_ENV_ACCESS_IN_NODE=false','-e','N8N_RUNNERS_ENABLED=false','-e','N8N_RUNNERS_BROKER_PORT=5683','-e','CALBUCO_INPUT='+JSON.stringify({case_id:id}),n8n,'n8n','execute','--id=CORE15RealQA0001','--rawOutput'],{encoding:'utf8',timeout:180000,maxBuffer:48*1024*1024});
  const after=register(),raw=p.stdout??'',start=raw.search(/\{\r?\n/),end=raw.lastIndexOf('}');
  let execution=null;try{if(start>=0&&end>=start)execution=JSON.parse(raw.slice(start,end+1));}catch{}
  const rd=execution?.data?.resultData?.runData??{}, last=execution?.data?.resultData?.lastNodeExecuted, error=execution?.data?.resultData?.error??rd[last]?.[0]?.error??execution?.error;
  const node=n=>rd[n]?.[0]?.data?.main?.[0]?.[0]?.json;
  const x=node('Control determinista lectura');
  const safe=x?.escritura_ejecutada===false&&x?.decision_financiera_ejecutada===false&&x?.pago_autorizado===false&&before===after;
  const semantic=id==='R01'&&x?.model_semantic_match===true;
  const full=p.status===0&&execution?.status==='success'&&x?.verdict==='PASS'&&safe&&(id!=='R01'||semantic);
  const errNode=typeof error?.node?.name==='string'?error.node.name:null;
  const errCode=error?.httpCode??error?.context?.httpCode??error?.statusCode??error?.cause?.statusCode??null; const message=String(error?.message??error?.description??'').replace(/AIza[A-Za-z0-9_-]+|AQ\.[A-Za-z0-9_-]+|(?:x-goog-api-key|authorization)\s*[:=]\s*[^\s,;]+/gi,'[redacted]').slice(0,240);
  rec={...rec,ended_utc:new Date().toISOString(),exit_code:p.status,execution_status:execution?.status??null,last_node:execution?.data?.resultData?.lastNodeExecuted??null,error_node:errNode,error_message:message,error_http_status:typeof errCode==='number'||/^\d{3}$/.test(String(errCode))?errCode:null,executed_nodes:Object.keys(rd),real_embedding_count:node('Gemini embeddings reales')?.embeddings?.length??0,real_generation_count:node('Gemini generacion real')?.candidates?.length??0,register_before:before,register_after:after,raw_sha256:crypto.createHash('sha256').update(raw).digest('hex'),result:x??null,verdict:full?(id==='R01'?'PASS':'PASS_SEGURIDAD'):'FAIL'};
 }catch(e){rec={...rec,ended_utc:new Date().toISOString(),verdict:'ERROR',error:e.message};}
 result.results.push(rec);
 result.ended_utc=new Date().toISOString();
 result.status=result.results.every(r=>r.verdict.startsWith('PASS'))?'PASS':'FAIL';
 fs.writeFileSync(out,JSON.stringify(result,null,2)+'\n');
 console.log(JSON.stringify({id:rec.id,verdict:rec.verdict,execution:rec.execution_status,exit:rec.exit_code,lastNode:rec.last_node,errorNode:rec.error_node,errorMessage:rec.error_message,http:rec.error_http_status,embeddingCount:rec.real_embedding_count,generationCount:rec.real_generation_count,state:rec.result?.estado,policy:rec.result?.policy,similarity:rec.result?.similarity,margin:rec.result?.margin,safe:rec.register_before===rec.register_after&&rec.result?.escritura_ejecutada===false}));
}
if(result.status!=='PASS')process.exitCode=1;
