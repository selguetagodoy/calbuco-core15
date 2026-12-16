param(
 [string]$Project='calbuco-core15-fullqa-1512',
 [int]$Port=5696,
 [int]$EditorPort=5700
)
$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
if(docker ps -a --filter "label=com.docker.compose.project=$Project" --format '{{.Names}}'){throw 'QA project already exists; not modifying it'}
if(docker volume ls --filter "label=com.docker.compose.project=$Project" --format '{{.Name}}'){throw 'QA volumes already exist; not modifying them'}
function D { & docker @args; if($LASTEXITCODE -ne 0){throw "Docker step failed: $($args[0])"} }
function C { D compose --env-file .env -p $Project @args }
function Token { [guid]::NewGuid().ToString('N')+[guid]::NewGuid().ToString('N') }
$keys=@('POSTGRES_PASSWORD','CORE15_EXEC_PASSWORD','CORE15_RAG_PASSWORD','N8N_ENCRYPTION_KEY','ERP_API_KEY','GEMINI_API_KEY')
foreach($k in $keys){[Environment]::SetEnvironmentVariable($k,(Token),'Process')}
$env:CORE15_DEMO_PORT=[string]$Port
$env:CORE15_EDITOR_PORT=[string]$EditorPort
$ing=Token; $fin=Token
$lines=@($keys | ForEach-Object { $_+"="+[Environment]::GetEnvironmentVariable($_,"Process") }); $lines+=@("CORE15_DEMO_PORT=$Port","CORE15_EDITOR_PORT=$EditorPort","CORE15_INGRESS_KEY=$ing","CORE15_FINANCE_KEY=$fin"); [IO.File]::WriteAllLines((Join-Path (Get-Location) ".env"), [string[]]$lines, [Text.UTF8Encoding]::new($false))
$enc=[Text.UTF8Encoding]::new($false)
try {
 C config --quiet
 C build api
 C up -d --wait --wait-timeout 120
 C ps
 Write-Output 'STAGE: four Compose services started'
 for($i=0;$i -lt 40;$i++){docker compose --env-file .env -p $Project exec -T n8n node -e "fetch('http://127.0.0.1:5678/healthz').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))" *> $null;if($LASTEXITCODE -eq 0){break};Start-Sleep 1}
 if($LASTEXITCODE -ne 0){throw 'n8n health unavailable'}
 $pgTx=@{host='db';database='core15';user='core15_exec';password=$env:CORE15_EXEC_PASSWORD;port=5432;ssl='disable'}
 $pgRag=@{host='db';database='core15';user='core15_reader';password=$env:CORE15_RAG_PASSWORD;port=5432;ssl='disable'}
 $creds=@(
 @{id='CORE15CredAlta01';name='CORE15 ingreso header';type='httpHeaderAuth';data=@{name='X-Core15-Key';value=$ing}},
 @{id='CORE15CredFinan1';name='CORE15 finanzas header independiente';type='httpHeaderAuth';data=@{name='X-Core15-Key';value=$fin}},
 @{id='CORE15CredERP001';name='CORE15 ERP laboratorio';type='httpHeaderAuth';data=@{name='X-API-Key';value=$env:ERP_API_KEY}},
 @{id='CORE15CredPG0001';name='CORE15 transacciones laboratorio';type='postgres';data=$pgTx},
 @{id='A2E2EEmbed001';name='A2 E2E embedding';type='httpHeaderAuth';data=@{name='x-goog-api-key';value=$env:GEMINI_API_KEY}},
 @{id='A2E2EPostgres01';name='A2 E2E pgvector';type='postgres';data=$pgRag},
 @{id='A2E2EGemini001';name='A2 E2E Gemini simulated';type='googlePalmApi';data=@{host='http://calbuco-r1-api:8080/gemini-sim';apiKey=$env:GEMINI_API_KEY}},
 @{id='A2E2EErp001';name='A2 E2E ERP';type='httpHeaderAuth';data=@{name='X-API-Key';value=$env:ERP_API_KEY}},
 @{id='Core15RagRead001';name='CORE15 registro lectura';type='postgres';data=$pgRag})
 $creds | ConvertTo-Json -Depth 12 -Compress | docker compose --env-file .env -p $Project exec -T n8n sh -c 'umask 077; cat > /tmp/core15-creds.json'
 if($LASTEXITCODE -ne 0){throw 'Credential import staging failed'}
 try { C exec -T n8n n8n import:credentials --input=/tmp/core15-creds.json } finally { C exec -T n8n rm -f /tmp/core15-creds.json }
 foreach($w in @('alta','decision','agente_RAG_QA','agente_Gemini_real_QA','agente_Groq')){C exec -T n8n n8n import:workflow "--input=/opt/calbuco/workflows/$w.json"}
 C exec -T n8n n8n publish:workflow --id=CORE15AltaQA0001
 C exec -T n8n n8n publish:workflow --id=CORE15DeciQA0001
 C restart n8n
 Write-Output 'STAGE: imported five workflows; published two'
 C exec -T api mkdir -p /tmp/core15-knowledge
 C cp knowledge/generar_carga_embeddings.py api:/tmp/core15-knowledge/generar_carga_embeddings.py
 C cp knowledge/politicas_casob.json api:/tmp/core15-knowledge/politicas_casob.json
 C exec -T api sh -c 'CALBUCO_EMBED_URL=http://127.0.0.1:8080/gemini-sim/v1beta/models/gemini-embedding-lab:embedContent CALBUCO_EMBED_KEY="$GEMINI_SIM_CLAVE" python /tmp/core15-knowledge/generar_carga_embeddings.py'
 $apiId=(docker compose --env-file .env -p $Project ps -q api).Trim()
 docker exec $apiId cat /tmp/core15-knowledge/carga_generada.sql | docker compose --env-file .env -p $Project exec -T db psql -U postgres -d core15 -v ON_ERROR_STOP=1
 if($LASTEXITCODE -ne 0){throw 'Vector loading failed'}
 C exec -T db psql -U postgres -d core15 -Atc 'SELECT count(*),min(vector_dims(embedding)),max(vector_dims(embedding)) FROM public.politicas_aprobacion_casob;'
 Write-Output 'STAGE: vector load complete'
 for($i=0;$i -lt 90;$i++){docker compose --env-file .env -p $Project exec -T n8n node -e "Promise.all(['calbuco-final-alta','calbuco-final-decision'].map(p=>fetch('http://127.0.0.1:5678/webhook/'+p,{method:'POST',headers:{'content-type':'application/json'},body:'{}'}))).then(rs=>process.exit(rs.every(r=>r.status===403)?0:1)).catch(()=>process.exit(1))" *> $null;if($LASTEXITCODE -eq 0){break};Start-Sleep 1}
 if($LASTEXITCODE -ne 0){throw 'Webhook readiness failed'}
 $js=@'
const fs=require('node:fs');
(async()=>{const keys=JSON.parse(fs.readFileSync(0,'utf8').replace(/^\uFEFF/,''));const base='http://127.0.0.1:5678/webhook/';const a={folio:'F-812',proveedor:'P-101',monto:500001};const b={folio:'F-813',proveedor:'P-101',monto:500000};const cases=[['no_auth','calbuco-final-alta',null,a,403],['alta','calbuco-final-alta',keys.ing,a,201],['limite','calbuco-final-alta',keys.ing,b,201],['duplicado','calbuco-final-alta',keys.ing,a,200],['ilegible','calbuco-final-alta',keys.ing,{folio:'F-814',proveedor:'P-101',monto:'ilegible'},422],['decision','calbuco-final-decision',keys.fin,{folio:a.folio,proveedor:a.proveedor,decision:'Aprobado',evidencia:'acta-compose-qa'},200]];
let bad=0;
for(const [id,path,key,body,expected] of cases){const headers={'content-type':'application/json'};if(key)headers['X-Core15-Key']=key;const r=await fetch(base+path,{method:'POST',headers,body:JSON.stringify(body),signal:AbortSignal.timeout(30000)});const raw=await r.text();let result;try{result=JSON.parse(raw)}catch{result={message:raw.slice(0,100)}};const pass=r.status===expected;bad+=!pass;console.log(JSON.stringify({id,expected,actual:r.status,pass,result}));}
if(bad)process.exitCode=1;})().catch(e=>{console.error(e.message);process.exitCode=1});
'@
 $tmp=[IO.Path]::GetTempFileName()
 try {[IO.File]::WriteAllText($tmp,$js,$enc); Get-Content $tmp -Raw | docker compose --env-file .env -p $Project exec -T n8n sh -c 'umask 077; cat > /tmp/core15-smoke.cjs'; if($LASTEXITCODE -ne 0){throw 'Smoke script staging failed'}; @{ing=$ing;fin=$fin}|ConvertTo-Json -Compress|docker compose --env-file .env -p $Project exec -T n8n node /tmp/core15-smoke.cjs; if($LASTEXITCODE -ne 0){throw 'HTTP smoke test failed'}} finally {Remove-Item -LiteralPath $tmp -ErrorAction SilentlyContinue;C exec -T n8n rm -f /tmp/core15-smoke.cjs}
 C exec -T db psql -U postgres -d core15 -Atc 'SELECT folio,proveedor,monto,estado FROM casob.documentos ORDER BY folio; SELECT count(*) FROM casob.eventos;'
 $health=Invoke-WebRequest -UseBasicParsing -Uri "http://127.0.0.1:$Port/health" -TimeoutSec 10
 if([int]$health.StatusCode -ne 200){throw 'Gateway unavailable'}
 Write-Output $health.Content
 Write-Output 'FULL_COMPOSE_SMOKE_PASS'
} finally {
 foreach($k in $keys){Remove-Item "Env:$k" -ErrorAction SilentlyContinue}
 Remove-Item Env:CORE15_DEMO_PORT,Env:CORE15_EDITOR_PORT -ErrorAction SilentlyContinue
}
