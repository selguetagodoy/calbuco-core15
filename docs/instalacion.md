# Instalación y reproducción CORE 15.3

## Requisitos y alcance
Docker Desktop (Linux containers), Compose, Node.js y n8n 2.44.6. El ERP y Gemini son simuladores de laboratorio; la imagen local calbuco-api-lab:1.0 es un prerrequisito externo al repositorio. No contiene datos productivos. Obtener la imagen y servidor adaptado del paquete de Avance 2 autorizado. No sustituir por servicios inventados.

## Configuración
1. Clonar el repositorio privado con acceso concedido. Copiar .env.example a .env local. Generar valores distintos y no compartirlos.
2. CALBUCO_SIMULATOR_FILE debe apuntar al servidor_adaptado.py del paquete R1. En el equipo de desarrollo se verificó su existencia. La API escucha internamente en 8080; DB y n8n no publican sus puertos.
3. En la raíz ejecutar:
```sh
docker compose config --quiet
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
El 15/12/2026 se validó adicionalmente una instalación limpia de los cuatro servicios desde Compose (proyecto calbuco-core15-fullqa-r2-1512): nueve credenciales, tres workflows importados, dos publicados, cuatro vectores de 3072 dimensiones y seis solicitudes HTTP de humo satisfactorias. La primera ejecución devolvió 404 por registro tardío de webhooks; se corrigió la espera de disponibilidad. La evidencia depurada está en tests/resultado_compose_integral_QA.json. La prueba E02 y HTTPS externo siguen pendientes. El túnel Quick Tunnel devolvió 429. No se declara despliegue público.

## Reproducción automatizada Windows
Ejecutar tests/bootstrap_clean_qa.ps1 con parámetro -Simulator apuntando al simulador adaptado local y -Project único. Requiere imágenes locales y puerto de demo libre. Genera credenciales efímeras de QA; no modifica proyectos existentes. No es una instalación productiva.
