'use strict';
// Run the original Postman collection. Input is authorized ephemeral configuration
// on stdin; never echo the input or persist Newman raw reports/headers.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const conf = JSON.parse(fs.readFileSync(0, 'utf8').replace(/^\uFEFF/, ''));
const repo = process.argv[2] || '/repo';
const output = process.argv[3] || '/work/resultado_newman.json';
const collectionPath = path.join(repo, 'tests/Calbuco_CORE15.postman_collection.json');
const collection = JSON.parse(fs.readFileSync(collectionPath, 'utf8').replace(/^\uFEFF/, ''));
const newman = require(process.env.NEWMAN_MODULE || 'newman');
const version = require(require.resolve('newman/package.json', { paths: [process.env.NEWMAN_ROOT || '/work'] })).version;
if (!/^https:\/\/[a-z0-9-]+\.trycloudflare\.com$/.test(conf.base_url) ||
    !/^http:\/\/calbuco-core15-fullqa-[a-z0-9-]+-n8n-1:5678$/.test(conf.internal_base_url) ||
    ['folio_alta','folio_limite','folio_error'].some(k=>!/^F-8\d\d$/.test(conf[k]||'')) ||
    new Set([conf.folio_alta,conf.folio_limite,conf.folio_error]).size!==3 ||
    !conf.ingress_key || !conf.finance_key || conf.ingress_key===conf.finance_key) throw Error('Configuration not an isolated QA fixture');
const start = new Date().toISOString();
const environment = {name:'QA ephemeral', values:Object.entries(conf).map(([key,value])=>({key,value,enabled:true}))};
const records=[];
const expected=[200,403,201,201,200,404,422,200,409];
newman.run({collection,environment,reporters:[],silent:true,timeoutRequest:30000,timeoutScript:10000,iterationCount:1}, (err, summary)=>{
  const executions=summary?.run?.executions||[];
  for (const [index,x] of executions.entries()) {
    let body={};
    try {body=JSON.parse(x.response.stream.toString('utf8'));}catch{}
    const assertions=(x.assertions||[]).map(a=>({name:a.assertion,passed:!a.error}));
    const fields={};
    for(const k of ['estado','motivo','correlacion','nuevo','fecha_aviso','fecha_decision','decision_financiera_ejecutada','requiere_finanzas','status'])if(Object.hasOwn(body,k))fields[k]=body[k];
    records.push({id:'PM'+String(index+1).padStart(2,'0'),name:x.item.name,expected:expected[index],actual:x.response?.code??null,duration_ms:x.response?.responseTime??null,assertions,result:fields,pass:x.response?.code===expected[index]&&assertions.length>0&&assertions.every(a=>a.passed)});
  }
  const pass=!err&&records.length===9&&records.every(r=>r.pass)&&(summary?.run?.failures||[]).length===0;
  const result={suite:'Postman Collection executed with Newman',newman_version:version,started_utc:start,ended_utc:new Date().toISOString(),collection_sha256:crypto.createHash('sha256').update(fs.readFileSync(collectionPath)).digest('hex'),scope:'Synthetic isolated QA; public intake and private Finance; no credentials or raw headers retained',cases:records,assertions:records.reduce((n,r)=>n+r.assertions.length,0),pass,status:pass?'PASS':'FAIL'};
  fs.writeFileSync(output,JSON.stringify(result,null,2)+'\n');
  console.log(JSON.stringify({status:result.status,cases:records.length,passed:records.filter(r=>r.pass).length,assertions:result.assertions,newman:version}));
  if(!pass)process.exitCode=1;
});
