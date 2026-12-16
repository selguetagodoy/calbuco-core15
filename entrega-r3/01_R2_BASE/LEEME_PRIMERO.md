# Calbuco CORE 15.3 — entrega integral R2
Base congelada 5e2fe0fb2549676da8dc03418a9bb13d79451fc1. El ZIP contiene el código completo, no requiere descargar GitHub. Docker sí necesita las imágenes base si no están en caché.

## Arranque Windows
Descomprimir en carpeta nueva. Abrir PowerShell en esa carpeta, ejecutar powershell -NoProfile -ExecutionPolicy RemoteSigned -File .\Instalar-Calbuco.ps1 -Project calbuco-core15-fullqa-evaluador-r2 -Port 5696 -EditorPort 5700. Elegir puertos libres. El instalador rechaza proyectos/volúmenes existentes, genera .env local con claves efímeras y distintas, importa cinco workflows, publica alta y decisión, carga cuatro políticas y ejecuta seis pruebas HTTP. Conservar .env local para reinicios (no compartirlo después de generar claves). El archivo .env del ZIP es plantilla sin secretos. GEMINI_API_KEY del Compose es exclusivamente la clave del simulador, no una API real.

## Recepción y decisión
Editor local http://127.0.0.1:5700 (crear usuario propietario local si se solicita). Gateway http://127.0.0.1:5696/health. Alta POST /webhook/calbuco-final-alta con X-Core15-Key = CORE15_INGRESS_KEY de .env. Finanzas POST http://127.0.0.1:5700/webhook/calbuco-final-decision con X-Core15-Key = CORE15_FINANCE_KEY. No usar webhook-test. No exponer editor ni Finanzas a Internet; gateway público solo si está autorizado. Datos sintéticos folios F-8xx, proveedor P-101/P-102. F-812 queda aprobado por bootstrap.

## Tres consultas
Simulación: abrir Calbuco | Simulacion local, nodo Preparar consulta Caso B; por defecto fixture controlado F-812/POL-APR-02 (no mide semántica libre). Para consulta libre cambiar pregunta y poner modo_qa=false, documento_qa_validado=false, consulta_rag_controlada vacío. Gemini real: asociar credencial Header Auth a ambos nodos Gemini, nombre de encabezado x-goog-api-key y clave propia; editar case_id R01/R02/R03 en Entrada QA. Groq: asociar Header Auth Authorization = Bearer <clave propia>, editar Elegir caso R01/R02/R03. Ejecutar manualmente los tres agentes; son consultas privadas, no webhooks test. Las dos modalidades reales requieren acceso de red, cuota y credencial individual. No usar una clave activa en Drive. Groq recupera SQL, no vectores. Los agentes mantienen solo lectura. Los runners históricos requieren las exportaciones originales del ZIP origen_congelado.zip; no usarlos para acreditar las versiones nuevas sin adaptación.

## Conservación
No se toca el entorno original. La carpeta historico y el ZIP congelado son evidencia, no archivos a importar. Los resultados históricos no prueban automáticamente los cambios R2. Reinicio: docker compose --env-file .env -p <proyecto> up -d; no borrar volúmenes. Consultar validacion_estatica.json y resultados de ejecución nuevos cuando estén disponibles.
