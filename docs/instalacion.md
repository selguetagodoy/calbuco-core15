# Instalación y reproducción CORE 15.3

## Requisitos y alcance
Docker Desktop (Linux containers), Compose, Node.js y n8n 2.44.6. El repositorio publico incluye el simulador minimo sintetico en lab/servidor.py y su Dockerfile. El simulador reproduce ERP, embeddings deterministicos y function calling de laboratorio; no es Gemini real.

## Configuración
1. Clonar el repositorio publico. Copiar .env.example a .env local. Generar valores distintos y no compartirlos.
2. No se requiere archivo externo ni imagen privada. Docker construye calbuco-core15-lab:1.0 a partir de lab/Dockerfile. La API escucha internamente en 8080; DB y n8n no publican sus puertos.
3. En la raíz ejecutar:
```sh
docker compose config --quiet
docker compose build api
docker compose up -d --wait
docker compose ps
```
La inicialización SQL se ejecuta solo en un volumen nuevo. No usar down -v sobre volúmenes existentes. El gateway queda limitado a 127.0.0.1:5696, salvo cambio explícito de CORE15_DEMO_PORT.

## Credenciales y workflows
Los JSON contienen referencias a credenciales, no valores secretos. Configurar credenciales locales en n8n, con ID/nombre coherentes con cada exportación, mediante importación de credenciales soportada por n8n. No subir archivos de credenciales al repositorio.
- Alta: Header Auth X-Core15-Key exclusivo de ingreso.
- Decisión: Header Auth X-Core15-Key distinto, exclusivo de Finanzas.
- ERP: Header Auth X-API-Key, valor ERP_API_KEY.
- PostgreSQL transaccional: host db, puerto 5432, base core15, usuario core15_exec, valor CORE15_EXEC_PASSWORD.
- PostgreSQL RAG: host db, base core15, usuario core15_reader, valor CORE15_RAG_PASSWORD; asignar a las dos consultas PostgreSQL del agente.
- Gemini simulado: host http://calbuco-r1-api:8080/gemini-sim, valor GEMINI_API_KEY; embedding Header Auth x-goog-api-key con el mismo valor.

Importar con docker compose exec -T n8n n8n import:workflow --input=/opt/calbuco/workflows/alta.json y análogamente decision.json y agente_RAG_QA.json. Publicar únicamente alta y decisión (la ruta de decisión queda dentro de la red QA); el agente integrado es manual y no público. No publicar agente_R1_historico.json. Si los IDs/credenciales cambian, reasociarlos antes de activar.

## Carga vectorial
El script knowledge/generar_carga_embeddings.py del R1 genera SQL para cuatro políticas de 3072 dimensiones. Ejecutarlo junto con politicas_casob.json desde un entorno aislado con acceso al simulador y las variables CALBUCO_EMBED_URL y CALBUCO_EMBED_KEY. Aplicar carga_generada.sql como administrador de la base QA, verificar cuatro filas y vector_dims(embedding)=3072. Mantener al agente como lector. El modo QA y los campos de consulta controlada no deben exponerse por webhook.

## Pruebas
En una base desechable recién inicializada:
```sh
docker compose exec -T db psql -U postgres -d core15 -v ON_ERROR_STOP=1 < tests/qa_sql.sql
```
El comando anterior usa redirección POSIX; en PowerShell utilizar Get-Content tests/qa_sql.sql -Raw | docker compose exec -T db psql -U postgres -d core15 -v ON_ERROR_STOP=1. Debe devolver PASS y 0 documentos después de rollback. No usar el test en una base con datos, pues sus aserciones asumen una base vacía.

Verificar GET http://127.0.0.1:5696/health, POST /webhook/calbuco-final-alta con datos sintéticos y clave de ingreso, y los rechazos a solicitudes sin credencial y rutas no publicadas. La URL pública requiere un túnel autorizado hacia el gateway, nunca hacia el editor n8n. No publicar credenciales ni ruta Finanzas.

## Evidencia y límites al 15/12/2026
docker compose config --quiet: PASS. Nueva DB pgvector en proyecto calbuco-core15-compose-check-1512: healthy, extensión vector y roles presentes. Privilegios del lector: SELECT=true, UPDATE=false, EXECUTE registrar_aviso=false. Suite SQL: 10/10, rollback a cero.
El 15/12/2026 se validó una instalación limpia de cuatro servicios desde Compose (calbuco-core15-fullqa-r2-1512): nueve credenciales, tres workflows importados, dos publicados, cuatro políticas de 3072 dimensiones y seis HTTP de humo aprobadas. Se corrigió el registro tardío de webhooks mediante espera de 403. Evidencia: tests/resultado_compose_integral_QA.json. Quick Tunnel temporal validado: 201 alta autenticada, 200 duplicado, 403 sin clave y 404 rutas restringidas. E02 ERP adicional sigue pendiente. Revalidar URL el día de defensa. No se declara despliegue productivo.

## Reproducción automatizada Windows
Ejecutar powershell -NoProfile -File tests/bootstrap_clean_qa.ps1 -Project calbuco-core15-fullqa-nuevo -Port 5698. El proyecto y puerto deben estar libres. Genera credenciales efimeras, construye el simulador incluido, importa tres workflows, publica dos, carga cuatro politicas y ejecuta seis pruebas HTTP. No modifica proyectos existentes.

## Nueva prueba portable (15/12/2026)
Proyecto independiente calbuco-core15-fullqa-portable-1512: cuatro servicios, imagen construida desde lab/, tres workflows, dos webhooks, cuatro vectores de 3072, 6/6 HTTP, dos documentos, cinco eventos y fecha de aviso preservada. RAG CLI: consulta controlada correcta y dos derivaciones seguras; una consulta valida libre sigue sin resolverse semanticamente en modo simulado. Evidencias: tests/resultado_portable_QA.json y tests/resultado_rag_portable_QA.json. Para revisar todos los registros y las huellas SHA-256, consultar tests/indice_evidencias.json y tests/indice_evidencias.csv. No implica validacion en un segundo computador fisico ni integracion completa de Gemini real.