'use strict';
const http=require('node:http');
const origin='http://core15-qa-n8n-1512:5678/webhook/calbuco-final-alta';
let windowStart=Date.now(),hits=0;
function send(res,status,data){res.writeHead(status,{'content-type':'application/json','cache-control':'no-store','x-content-type-options':'nosniff'});res.end(JSON.stringify(data))}
http.createServer(async(req,res)=>{
 if(req.method==='GET'&&req.url==='/health')return send(res,200,{service:'Calbuco CORE15 demo',scope:'ingreso sintetico',status:'ok'});
 if(req.method!=='POST'||req.url!=='/webhook/calbuco-final-alta')return send(res,404,{error:'Ruta no publicada'});
 if(Date.now()-windowStart>60000){windowStart=Date.now();hits=0}if(++hits>30)return send(res,429,{error:'Limite temporal demo'});
 if(!String(req.headers['content-type']||'').toLowerCase().startsWith('application/json'))return send(res,415,{error:'JSON requerido'});
 const chunks=[];let size=0;try{for await(const b of req){size+=b.length;if(size>4096){send(res,413,{error:'Entrada demasiado extensa'});return}chunks.push(b)}}catch{return send(res,400,{error:'Solicitud incompleta'})}
 let b;try{b=JSON.parse(Buffer.concat(chunks).toString('utf8'))}catch{return send(res,400,{error:'JSON invalido'})}
 if(!b||typeof b!=='object'||Array.isArray(b)||Object.keys(b).some(k=>!['folio','proveedor','monto'].includes(k))||!/^F-8\d{2}$/.test(b.folio)||!/^P-10[12]$/.test(b.proveedor)||!(typeof b.monto==='number'&&Number.isSafeInteger(b.monto)&&b.monto>=0&&b.monto<=10000000))return send(res,422,{error:'Solo registros sinteticos de demostracion'});
 try{const headers={'content-type':'application/json'};if(typeof req.headers['x-core15-key']==='string')headers['x-core15-key']=req.headers['x-core15-key'];
 const upstream=await fetch(origin,{method:'POST',headers,body:JSON.stringify(b),signal:AbortSignal.timeout(20000)});
 if(upstream.status===403)return send(res,403,{error:"Credencial requerida o invalida"});const body=await upstream.json();if(upstream.status>=500)return send(res,503,{error:'Servicio QA no disponible',estado:'Contingencia'});return send(res,upstream.status,body);
 }catch{return send(res,503,{error:'Servicio QA no disponible',estado:'Contingencia'})}
}).listen(8080,'0.0.0.0',()=>console.log('CORE15_GATEWAY_READY'));
