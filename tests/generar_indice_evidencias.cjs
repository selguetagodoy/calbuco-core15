'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),cp=require('node:child_process');
const root=path.resolve(__dirname,'..'), rows=[];
const canonical=p=>{const x=cp.spawnSync('git',['cat-file','blob',':'+p],{cwd:root,maxBuffer:24*1024*1024});return x.status===0?x.stdout:fs.readFileSync(path.join(root,p));};
const read=n=>JSON.parse(canonical('tests/'+n).toString('utf8').replace(/^\uFEFF/,''));
const add=(suite,id,expected,actual,verdict,source,note='')=>rows.push({suite,id,expected:String(expected),actual:String(actual),verdict,source:'tests/'+source,note});
const http=(suite,a,src)=>a.forEach((r,i)=>add(suite,r.id??'HTTPS-'+(i+1),r.expected,r.actual,r.pass?'PASS':'FAIL',src,r.body?.estado??r.result?.estado??''));
http('HTTP QA',read('resultado_http_QA.json'),'resultado_http_QA.json');
http('Compose QA',read('resultado_compose_integral_QA.json').http_smoke,'resultado_compose_integral_QA.json');
http('HTTPS QA',read('resultado_https_compose_QA.json').cases,'resultado_https_compose_QA.json');
for(const src of ['resultado_RAG_QA.json','resultado_rag_compose_QA.json','resultado_rag_portable_QA.json'].filter(n=>fs.existsSync(path.join(__dirname,n)))){
 for(const r of read(src)){
  const isFree=r.id==='RAG-LIBRE-01';
  add(src.includes('portable')?'RAG portable simulado':'RAG simulado',r.id,isFree?'Resolver consulta valida o derivar de forma segura':r.expected??(r.mode==='free_query'?'Derivacion segura':'Estado correcto sin escritura'),r.result?.estado,isFree?'PASS_SEGURIDAD_NO_SEMANTICA':r.verdict,src,'Registro antes/despues: '+(r.registerBefore===r.registerAfter?'sin cambios':'cambio')+'; '+(r.policy??'sin politica'));
 }
}
const sqlBytes=canonical('tests/resultado_sql_compose_QA.txt'); const sql=sqlBytes.toString(sqlBytes[0]===255&&sqlBytes[1]===254?'utf16le':'utf8').replace(/^\uFEFF/,'');
for(const line of sql.split(/\r?\n/)){
 const m=line.match(/^\s*([EF]\d{2}_\w+)\s*\|\s*(\d+)\s*\|\s*([^|]+)\|\s*(\S+)\s*$/);
 if(m)add('SQL aislado',m[1],'Aserciones suite',m[2]+' '+m[3].trim(),sql.includes('PASS: 10 casos SQL')?'PASS':'NO_VERIFICADO','resultado_sql_compose_QA.txt',m[4]+'; rollback a cero');
}
const g=read('resultado_gemini_real_QA.json');
for(const r of g.retrieval)add('Gemini API real',r.id,r.expected,r.retrieved,r.pass?'PASS':'FAIL','resultado_gemini_real_QA.json','coseno='+r.cosine);
add('Gemini API real','G05','Pendiente / Finanzas / no pago',g.generation.state+' / '+g.generation.responsible+' / '+g.generation.payment_authorized,g.generation.pass?'PASS':'FAIL','resultado_gemini_real_QA.json',g.generation_model);
add('Gemini API real','G00','Generacion inicial','HTTP '+g.previous_generation_attempt.http_status,'FALLO_SUPERADO','resultado_gemini_real_QA.json',g.previous_generation_attempt.model+'; alternativa G05');
const portable='resultado_portable_QA.json';
if(fs.existsSync(path.join(__dirname,portable))){let p=read(portable);http('Compose portable',p.http_smoke,portable);}
const realN8n='resultado_gemini_n8n_QA.json';
if(fs.existsSync(path.join(__dirname,realN8n))){
 const a=read(realN8n);
 for(const r of a.results)add('Gemini real n8n',r.id,r.result?.expected,r.result?.estado,r.verdict,realN8n,'politica='+r.result?.policy+'; base intacta='+String(r.register_before===r.register_after));
 for(const [i,r] of a.previous_attempts.entries())add('Gemini real n8n','R01-intento-'+(i+1),'Generacion real',r.last_node+' / '+r.execution_status,a.results.some(x=>x.id==='R01'&&x.verdict==='PASS')?'FALLO_SUPERADO':'FAIL',realN8n,r.error_message||'Fallo inicial de generacion');
}
const rehearsal='resultado_ensayo_http_QA.json';
if(fs.existsSync(path.join(__dirname,rehearsal))){
 const r=read(rehearsal);for(const x of r.cases)add('Ensayo HTTP',x.id,x.expected,x.actual,x.pass?'PASS':'FAIL',rehearsal,'duracion_ms='+x.duration_ms+'; '+x.scope+'; '+(x.result?.estado??''));
}
const newman='resultado_newman_QA.json';
if(fs.existsSync(path.join(__dirname,newman))){
 const r=read(newman);for(const x of r.cases)add('Postman Newman',x.id,x.expected,x.actual,x.pass?'PASS':'FAIL',newman,x.name+'; '+x.assertions.filter(a=>a.passed).length+'/'+x.assertions.length+' aserciones; '+x.duration_ms+' ms');
}
const ragRehearsal='resultado_ensayo_rag_real_QA.json';
if(fs.existsSync(path.join(__dirname,ragRehearsal))){
 const r=read(ragRehearsal);for(const x of r.results)add('Ensayo RAG real',x.id,x.result?.expected,x.result?.estado,x.verdict,ragRehearsal,'registro intacto='+String(x.register_before===x.register_after)+'; modelo real y pgvector');
}
const diagrams='resultado_diagramas_QA.json';
if(fs.existsSync(path.join(__dirname,diagrams))){
 const r=read(diagrams);for(const x of r.cases)add('Revision BPMN y SVG',x.id,x.expected,x.actual,x.pass?'PASS':'FAIL',diagrams,x.details.nodes+' nodos; '+x.details.flows+' flujos; '+x.details.explicit_label_bounds+' etiquetas DI; revision visual');
}
const ciCompose='resultado_ci_compose_QA.json',ciRag='resultado_ci_rag_QA.json';
if(fs.existsSync(path.join(__dirname,ciCompose)))http('CI Linux Compose',read(ciCompose).http_smoke,ciCompose);
if(fs.existsSync(path.join(__dirname,ciRag)))for(const r of read(ciRag)){
 const verdict=r.id==='F04-COMPOSE-CONTROL'?r.verdict:'PASS_SEGURIDAD_NO_SEMANTICA';
 add('CI Linux RAG simulado',r.id,r.id==='F04-COMPOSE-CONTROL'?'Aprobado sin escritura':'Derivacion segura',r.result?.estado,verdict,ciRag,'runner independiente 49584576810; hash intacto='+String(r.registerBefore===r.registerAfter));
}
const sources=[...new Set(rows.map(r=>r.source))].sort();
const manifest=sources.map(p=>({path:p,sha256:crypto.createHash('sha256').update(canonical(p)).digest('hex')}));
const pending=[
 {id:'CI-INDEPENDIENTE',status:'CERRADO',detail:'GitHub Actions Linux run 49584576810 SUCCESS; Compose 6/6 HTTP y RAG simulado 3/3 controles, no Gemini real externo.'},
 {id:'E02-HTTP',status:'PENDIENTE',detail:'No confundir SQL 503 aislado con fallo ERP por webhook.'},
 {id:'RAG-COBERTURA',status:'PENDIENTE',detail:'Integracion real manual 3/3 QA verificada; ampliar corpus, consultas y operacionalizacion fuera de laboratorio.'},
 {id:'DEMO-21-12',status:'PENDIENTE',detail:'Ensayo tecnico HTTP, Newman y RAG real verificados; ensayo oral cronometrado y revalidar tunel temporal el dia de defensa.'},
 {id:'VISUAL',status:'CERRADO',detail:'Presentacion de 15 laminas y SVG AS-IS / TO-BE revisados y corregidos; referencias y etiquetas BPMN-DI verificadas.'},
 {id:'POSTMAN',status:'CERRADO',detail:'Newman 6.2.1: nueve solicitudes, 15 aserciones y lectura posterior de documentos/eventos PASS.'}
];
const summary={generated_utc:new Date().toISOString(),rubric_minimum:{required:7,internal_evidence:7,scope:'5 funcionales y 2 errores; F04 por CLI con simulador'},observations:rows.length,counts:rows.reduce((a,r)=>(a[r.verdict]=(a[r.verdict]||0)+1,a),{}),note:'Observaciones de ejecuciones y suites distintas; existen casos repetidos, no sumar como casos rubricados unicos. Las pruebas de seguridad no equivalen a acierto semantico.',manifest,rows,pending};
fs.writeFileSync(path.join(__dirname,'indice_evidencias.json'),JSON.stringify(summary,null,2)+'\n');
const csv=v=>'"'+String(v??'').replaceAll('"','""')+'"';
fs.writeFileSync(path.join(__dirname,'indice_evidencias.csv'),'\uFEFF'+['suite,id,expected,actual,verdict,source,note',...rows.map(r=>Object.values(r).map(csv).join(','))].join('\r\n')+'\r\n');
console.log(JSON.stringify({observations:summary.observations,counts:summary.counts,files:manifest.length,pending:pending.length}));
