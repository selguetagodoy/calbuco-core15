# Distribuidora Calbuco SpA | CORE 15.3 — Entrega final Grupo 6

**Corte documental: 20/12/2026.** Proyecto académico con datos sintéticos; no es un despliegue productivo.

**Modalidad de evaluación (20/12):** según confirmación del equipo, el docente autorizó el [video oficial de 9:22](https://drive.google.com/file/d/1ASmaGueCk8V6_DvD-4pYjucGHQ8O43ut/view) en sustitución de la demostración en vivo. E01 se identifica entre 06:40 y 07:04; E02 entre 07:04 y 07:42 (según transcripción). HTTPS fue acreditado el 16/12 (5/5 solicitudes, 9/9 aserciones) y el túnel estaba fuera de línea al 19/12; no se certifica disponibilidad pública actual. Revalidar solo si se solicita comprobación adicional. 16/16 componentes documentados; cierre técnico histórico 15/16 QA. No es una nota oficial.

## Leer primero: versiones definitivas

- [Carpeta oficial de entrega](https://drive.google.com/drive/folders/1LGZFonD86s3Lccau104lJAL7xnwds8jJ) y [plan maestro](https://docs.google.com/document/d/1ROxGhgVbOxUP8jjNRwtK7ZXfrOogQBKgI-EsEF2Q2vQ/edit).
- [Manual oficial actualizado](https://docs.google.com/document/d/1IZFGrfeP0dCcWIfADKXL0xC6iYvwxLmadbWNuCppO1k/edit), [informe](https://docs.google.com/document/d/1LGYlAzyw-eFr82djATJNIEqZSZFqCjn8Nzvq_FAwtxk/edit), [registro de pruebas](https://docs.google.com/spreadsheets/d/1u4rhe7TAbZhdl8bTeifzFDMETads9k9MEt6Lg3g2BuU/edit) y [presentación](https://docs.google.com/presentation/d/16MLYIY7aq0sbmE38PoSMlsDQGY6EYId8-XKfl62aO4s/edit).
- [Calbuco_Cierre_Docente_R3.zip — instalación oficial](https://drive.google.com/file/d/1kPP-rqZ5r5oKxzxpFf-ntMW7kLi7EtfH/view), SHA-256 `601c1f908748f9decea9b4bf51b2b924c2853acfba1332df744d916c0f5ba916`. Base histórica congelada: `5e2fe0fb2549676da8dc03418a9bb13d79451fc1`. El repositorio conserva el historial, no sustituye el ZIP y su manual vigente.
- [Calbuco_Error_Handler_R2_FINAL.zip — complemento obligatorio](https://drive.google.com/file/d/1q9Ym9llb4kJoaeYKMo_pnH-k0SCOc0pH/view), SHA-256 `4417741f5beae3175d73b7ce967f950dde05ac638948688893544594caf92ec3`. Instalar después de R2, Postman y R3 según el manual; importa ocho flujos R2 actualizados, manejador y QA. El JSON de los tres flujos libres R3 no referencia el manejador: configurar y verificar aparte en Settings > Error Workflow si se desea cobertura central. El 20/12 se acreditó la reinstalación conjunta R3 + complemento en CI Linux; la vinculación de los tres flujos libres R3 permanece pendiente. El revisor Rodolfo Cantillana concluyó su revisión en Windows el 20/12 y reportó 47 solicitudes, 117/117 aserciones, 0 fallos/errores; [informe independiente](https://docs.google.com/document/d/19V_a_miBO3DzEQlfMmCkdAuIChJH-Nud0yjGPDMfE7Y/edit). El complemento vigente incorpora las correcciones técnicas de Groq, con verificación automatizada de la credencial, prompt y ajustes. CI limpio aprobado el 20/12 a las 20:08 CL: [run 50692520905](https://github.com/selguetagodoy/calbuco-core15/actions/runs/50692520905); la versión anterior a la normalización de puertos se verificó por SHA-256 y CRC y ahora se conserva en 09 como evidencia histórica. El informe humano corresponde a su instalación con claves propias.
- [Carpeta exclusiva de instalación — descargar solo estos dos ZIP compatibles con Windows](https://drive.google.com/drive/folders/1ZbaPZNFWmwM_W7rONIbOCjrIR335IdtH). Mismos nombres. El R3 conserva 80 archivos y el complemento 15. En la corrección Groq previa se ajustaron cuatro archivos; posteriormente se normalizaron los puertos en cuatro archivos del complemento y trece del R3, más su manifiesto. Reempaquetado compatible con Windows/Linux, sin prefijo `./`; [copia Windows anterior al ajuste](https://drive.google.com/file/d/1TfD4_k9-BnrOog6ZiWKtCOWw8n64uTdi/view), SHA-256 `7dc09e8f2e4a0ff538ae174cd3ec26360e55b5c2ce0fcb501bb5d71a5d27286f`. Los [ZIP originales congelados](https://drive.google.com/drive/folders/1lGfmnTi8izkxBiGhtJsWy8zFEBp913Dl) se conservan exclusivamente como evidencia histórica, no instalar: R3 SHA-256 `488ba94ac02dc0fc9436f71e7d58f13fb98ef7480966c9e556a952f8d2ad7cad`, complemento `5c472a9d6175fe8a40e95683af639670a7ad7b2360a33133c88697fdd426158e`.
- **Normalización de puertos (20/12, cierre):** ambos ZIP oficiales se reemplazaron en sus mismos enlaces. `gateway=http://127.0.0.1:5703`; `editor=http://127.0.0.1:5704`. Las seis colecciones/plantillas JSON, los valores predeterminados del instalador, Compose, `.env.example` y los fallbacks de los instaladores complementarios coinciden. Los puertos alternativos elegidos deben coincidir con `.env` y el entorno LOCAL; mantener editor y rutas privadas en localhost. No se modificaron workflows, SQL ni evidencia histórica. Validación estática: 80 y 15 archivos, CRC correcto, manifiesto 79/79, seis JSON y 95 solicitudes listadas con rutas resueltas (no 95 ejecuciones). Versiones previas del CI preservadas en el archivo histórico: [R3](https://drive.google.com/file/d/1x3ZizqI4Q7bOUOvJLHVDXpPbYBBtvbqm/view), [Error Handler](https://drive.google.com/file/d/19cyHSrENxFThu-i5w-mzbWKLhB0U8LYU/view). El CI precedente se refiere a esos bytes archivados. El nuevo CI sobre los dos ZIP oficiales, sin pasar parámetros de puerto al instalador, aprobó 21/21 solicitudes, 47/47 aserciones, Error Trigger y tres referencias Groq; no usó claves reales de IA. [Run 50710493428](https://github.com/selguetagodoy/calbuco-core15/actions/runs/50710493428) · [Resumen sanitizado](https://drive.google.com/file/d/1B-BuwlLubQbUoGrKDmKmhaxcVbk0jVPy/view).

- **Configuración Postman (20/12):** los JSON R2, R3 y Error Handler ahora incluyen `gateway` 5703 y `editor` 5704 como valores predeterminados (antes 5701/5702). Con el comando de instalación del manual, seleccionar un entorno R3 LOCAL (no compartir) y copiar los valores efectivos de `01_R2_BASE/Calbuco_R2_Postman.LOCAL.environment.json`: gateway `http://127.0.0.1:5703`, editor `http://127.0.0.1:5704`, y las tres claves locales. Verificar `GET {{gateway}}/health` HTTP 200. Usar credenciales propias; no guardarlas en la colección compartida. Cualquier otro puerto debe coincidir con la instalación real.
- **Corrección Groq del revisor:** en CORE15HttpGro001 y CORE15LibreGro01 verificar `CORE15 Real QA Groq` (Authorization: Bearer + clave propia), no la credencial de ingreso. En CORE15HttpGro001 guardar ejecuciones de laboratorio y sustituir únicamente `const system` de Preparar contexto Groq por el texto exacto del apartado 5 del [informe](https://docs.google.com/document/d/19V_a_miBO3DzEQlfMmCkdAuIChJH-Nud0yjGPDMfE7Y/edit). Comprobar R01 y ejecutar la colección; no alterar controles de escritura ni decisión. Las dos primeras pruebas candidatas fallaron por permisos del ZIP Linux. Se corrigió el empaquetado y [la tercera prueba aislada](https://github.com/selguetagodoy/calbuco-core15/actions/runs/50692520905) aprobó la importación de los cuatro instaladores, 21/21 solicitudes y 47/47 aserciones locales, Error Trigger y la configuración Groq. El complemento vigente ya incorpora los cambios; verificar antes de ensayar con claves propias (no hay inferencia real en CI).
- Los LEEME internos del ZIP y las secciones históricas de este README documentan cortes anteriores; los resultados vigentes se detallan aquí. No sumar ejecuciones de distintas suites como casos únicos.

## Evidencias verificadas y alcance
| Prueba | Resultado | Evidencia |
|---|---|---|
| Newman R3 15/12 | 36/47 PASS, 11 bloqueos Groq; Gemini 13/13; local 8/8 | [JSON Newman](https://drive.google.com/file/d/16WGW81tBmlMTLfLGPm5bQkK8MkvcwYq1/view) |
| E01, E02, E03 | 422 datos, 503 sin alta durante caída ERP y 201 tras restaurar, 409 negocio | ZIP / 03_R3; registro oficial |
| Reinstalación R3 16/12 | 21/21 (8 transacciones, 5 simulación, 8 consulta local); 79 archivos de manifiesto | [commit dbf0dfc](https://github.com/selguetagodoy/calbuco-core15/commit/dbf0dfcc9d8e3da108bcb1986b0be339644f315c) |
| Reinstalación conjunta 20/12 (CI Linux) | 4 instaladores, Newman 21/21 solicitudes y 47/47 aserciones; Error Trigger 7/7 accesos 403, fallo 500, bitácora 200 y registro intacto | [Run 50629249712](https://github.com/selguetagodoy/calbuco-core15/actions/runs/50629249712) |
| Revisión humana Rodolfo 20/12 (Windows) | 47 solicitudes, 117/117 aserciones declaradas, 0 fallos/errores tras correcciones Groq; conteo coincide con la colección | [Informe](https://docs.google.com/document/d/19V_a_miBO3DzEQlfMmCkdAuIChJH-Nud0yjGPDMfE7Y/edit) |
| CI posterior a corrección Groq (20/12) | 21/21 solicitudes, 47/47 aserciones, Error Trigger PASS y configuración Groq verificada (3 referencias) | [run 50692520905](https://github.com/selguetagodoy/calbuco-core15/actions/runs/50692520905) / [JSON sanitizado](https://drive.google.com/file/d/1nHj6kGO_leOzi5EIP6OFNsz89hx9Ii4-/view) |
| HTTPS 16/12 | Newman 5/5, 9/9 aserciones; alta 201, duplicado 200, sin clave 403; editor, decisión y consulta 404 | [commit 8f7ca2f](https://github.com/selguetagodoy/calbuco-core15/commit/8f7ca2f922c3b053c5f7ec9dfca18a36bf56944d) |

El equipo comunicó que el docente autorizó el video como demostración final. El túnel histórico está fuera de línea al 19/12; habilitarlo y repetir controles si se solicita una comprobación adicional. No publicar el editor, los webhooks financieros ni las consultas privadas. No compartir claves. Revisión humana independiente concluida según informe del integrante (no adjunta resumen bruto de Postman). Demostración entregada en video autorizado; la suite separada de 25 solicitudes del complemento no fue ejecutada íntegramente en el CI del 20/12. QA técnico histórico 15/16; los 16 componentes están documentados y el componente 16 incluye el video autorizado. La vigencia HTTPS actual no ha sido comprobada; no es calificación de la rúbrica.

## ROI y mejora
Hipótesis (no medición): 10 a 2 min activos/caso mediante validación automática, consulta ERP y persistencia; revisión de excepciones permanece humana. 220 casos/mes, CLP 8.000/h, CLP 55.000 operación mensual, CLP 1.050.000 inversión. Ahorro valorizado neto estimado CLP 179.667/mes, recuperación 5,84 meses, ROI anual 105,33%. Equilibrio de operación: 8,125 min/caso; recuperación en 12 meses: 5,14 min/caso. Medir tiempos activos antes/después, separados de espera financiera. Prioridades: ensayo y transferencia, calidad del corpus e identidad personal, medición piloto.

## Arquitectura vigente — corte QA 20/12/2026

El diagrama muestra las rutas implementadas y verificadas en laboratorio. HTTPS se acreditó el 16/12 y solo se revalida si se solicita comprobación adicional; **no representa una URL activa hoy**. El RAG real Gemini fue probado históricamente (13/13); Groq fue corregido y reportado por el revisor con claves propias. Los accesos de Finanzas, agente y editor se mantienen privados. El Error Trigger central está vinculado a los ocho workflows R2 y al QA de error; la asociación de tres workflows libres R3 sigue pendiente de validación.

```mermaid
flowchart LR
  U["Adquisiciones: aviso sintético"] --> T["HTTPS temporal: acreditado 16/12"]
  T --> G["Gateway restringido: salud y alta"]
  G --> W["n8n: alta autenticada"]
  W --> V{"Entrada válida"}
  V -->|Sí| E["ERP sintético: consulta proveedor"]
  E -->|Disponible| P["registrar_aviso"]
  V -->|No| C["Contingencia controlada: 422"]
  E -->|No disponible| C2["Contingencia: 503 sin alta"]
  P --> D[("PostgreSQL: documentos únicos")]
  P --> L[("Eventos correlacionados")]
  P --> H["Alta 201 / duplicado 200"]
  C --> L
  C2 --> L
  F["Finanzas: acceso privado y credencial separada"] --> WD["n8n: decisión humana"]
  WD --> PD["registrar_decision"]
  PD --> D
  PD --> L
  PD --> FD["200 / conflicto 409"]
  Q["Consulta privada R3"] --> R["Rol SQL de solo lectura"]
  R -->|SELECT| D
  Q --> EM["Gemini real: embeddings"]
  EM --> PV[("pgvector: políticas sintéticas")]
  PV --> AI["Gemini / Groq alternativo + control determinista"]
  R --> AI
  E -. consulta de lectura .-> AI
  AI --> S["Respuesta fundada o derivación; sin escritura ni pago"]
  W -. fallos no controlados en rutas vinculadas .-> EH["Error Trigger central R2 / QA"]
  WD -. fallos no controlados en rutas vinculadas .-> EH
  EH --> L
```

Fuente y modelo editable: [arquitectura vigente](docs/diagramas/arquitectura.mmd) y [diagramas de proceso y modelo relacional](docs/diagramas/README.md). [Diseño oficial](https://docs.google.com/document/d/1U91Zozf3riy5dV-r4oIzHdqoN9kebVlxreyWWRHikgw/edit).

## Histórico técnico (cortes del 15/12; no representa el estado final)

Candidato técnico académico: seguimiento de aprobaciones pendientes. Empresa y transacciones sintéticas.
## Alcance y arquitectura
```mermaid
flowchart TD
  A[Aviso autenticado] --> V[Validar entrada]
  V --> E[Consultar ERP de laboratorio]
  E --> P[(PostgreSQL: documentos y eventos)]
  V --> C[Contingencia]
  E --> C
  F[Decisión humana autenticada] --> P
  Q[Consulta del agente R1] --> R[Recuperar política RAG]
  R --> P
  R --> H[Revisión humana]
```
El agente histórico es de lectura: no aprueba ni paga. El alta registra la solicitud; montos mayores a CLP 500.000 requieren decisión humana. Folio + proveedor es único. La ruta de Finanzas tiene una credencial separada.
## Archivos
- workflows/alta.json y decision.json: candidatos transaccionales probados en n8n 2.44.6.
- workflows/agente_R1_historico.json: referencia congelada del Avance 2; usa servicios de laboratorio, requiere adaptar las credenciales y el registro.
- workflows/agente_RAG_QA.json: candidato R1 integrado de solo lectura, validado en ejecución manual con Gemini simulado; requiere configuración de credenciales y servicios QA.
- sql/: esquema transaccional y esquema pgvector.
- tests/qa_sql.sql: pruebas SQL con rollback.
- knowledge/: cuatro políticas sintéticas y generador de embeddings.
## Instalación
Requiere Docker Compose, n8n 2.44.6 y PostgreSQL/pgvector. El simulador sintetico ERP/Gemini se construye desde lab/Dockerfile; no requiere imagen privada ni archivo externo. Copiar .env.example a .env y generar secretos propios. Para una instalacion de QA reproducible en Windows, ejecutar tests/bootstrap_clean_qa.ps1 con nombre de proyecto y puerto libres. No ejecutar sobre una base real.
Prueba SQL, desde el directorio raíz, contra base desechable:
```sh
psql -v ON_ERROR_STOP=1 -f sql/schema.sql
psql -v ON_ERROR_STOP=1 -f tests/qa_sql.sql
```
## Evidencia y límites
Corte 15/12/2026: 9 pruebas HTTP internas (3 de autenticación), 10 SQL y 9 unitarias JavaScript. Los siete casos mínimos de la pauta tienen evidencia interna: F01–F05, E01 (422) y E03 (409). F04 utiliza Gemini simulado en QA. HTTPS temporal validado posteriormente; E02 fallo ERP por webhook estaba pendiente en este corte; fue acreditado posteriormente (503 sin alta y 201 tras recuperación). No se afirma despliegue productivo.
## Pasarela de demostración HTTPS (15/12/2026)
- demo/gateway.cjs: proxy restringido al alta sintética; limita los campos, los folios, los proveedores, el tamaño y la frecuencia de solicitudes. La autenticación del webhook se mantiene. El editor y Finanzas no se publican.
- QA local: GET /health = 200; GET / = 404; GET /webhook/calbuco-final-decision = 404; POST /webhook/calbuco-final-alta sin credencial = 403.
- El primer aprovisionamiento Quick Tunnel devolvió 429; el segundo habilitó HTTPS temporal validado con alta autenticada 201 y duplicado 200. Revalidar si se solicita acceso adicional.
## Instalación reproducible
Consultar [instalación y reproducción](docs/instalacion.md). Se agregó docker-compose.yml, inicialización de roles y evidencia de instalación nueva de PostgreSQL/pgvector (10/10 SQL). El arranque completo desde Compose pasó seis pruebas HTTP de humo en una instalación limpia; ver tests/resultado_compose_integral_QA.json. Resultados HTTP de laboratorio: tests/resultado_http_QA.json.

## Diagramas y requisitos
Consultar [modelos AS-IS, TO-BE, arquitectura y modelo relacional](docs/diagramas/README.md) y [diccionario de datos](docs/diccionario_datos.md). Los BPMN contienen DI y fueron comprobados estructuralmente; no se declaran ejecutables. La vista SVG no es evidencia de ejecución.

### Evaluación RAG en instalación Compose limpia
15/12/2026: F04-COMPOSE-CONTROL recuperó F-812, Aprobado, POL-APR-02, distancia 0, ERP vigente, sin escritura. RAG-LIBRE-01 (consulta válida sin override) y RAG-LIBRE-02 (consulta ajena) superaron el control conservador de seguridad mediante derivación humana; la primera no resolvió semánticamente la consulta válida. La distancia fue 44,9801 y 45,3924 respectivamente, sobre el umbral 20. Las tres ejecuciones conservaron la misma huella del registro. No se acredita calidad semántica del modelo real: Gemini continúa simulado. Evidencia: tests/resultado_rag_compose_QA.json.
## Validación pública HTTPS
15/12/2026, 13:58 UTC: Quick Tunnel operativo sobre Compose R2. Salud 200, editor y Finanzas 404, ingreso sin credencial 403. Ingreso autenticado F-815 HTTP 201 y duplicado HTTP 200, única fila y fecha preservada. Evidencia en tests/resultado_https_compose_QA.json. URL temporal: vigencia actual no confirmada. E02 ERP por webhook estaba pendiente en este corte; fue aprobado posteriormente (503→201).

### Validacion independiente de Gemini real (15/12/2026)

La API autorizada devolvio HTTP 200 para el catalogo. Se evaluaron las cuatro politicas sinteticas con gemini-embedding-001 (3072 dimensiones), obteniendo top-1 correcto 4/4. La primera generacion con gemini-2.5-flash devolvio 404; gemini-3.1-flash-lite respondio correctamente Pendiente, Finanzas, pago no autorizado para $500.001. Evidencia: [tests/resultado_gemini_real_QA.json](tests/resultado_gemini_real_QA.json). No equivale a una prueba integral de n8n con Gemini real: el flujo RAG integrado de Compose se verifico con simulacion. No se incluye ninguna credencial.
### Reproduccion portable comprobada (15/12/2026)
El proyecto nuevo calbuco-core15-fullqa-portable-1512 se construyo exclusivamente con archivos versionables del repositorio y las imagenes base declaradas: 4/4 servicios, 6/6 pruebas HTTP, 4 politicas de 3072 dimensiones, 3 workflows, 2 documentos, 5 eventos y 3 ejecuciones RAG simuladas con integridad del registro. El indice consolidado [CSV](tests/indice_evidencias.csv) y [JSON](tests/indice_evidencias.json) distingue las pruebas reales, simuladas y los pendientes; incluye SHA-256 de cada archivo de evidencia. Las observaciones repetidas no son casos rubricados unicos.
### Gemini real integrado en n8n (15/12/2026)
Workflow manual aislado CORE15RealQA0001: n8n, ERP sintetico, PostgreSQL lectura, embeddings reales, operador coseno pgvector y Gemini 3.1 Flash Lite. Tres casos QA verificados: R01 semantico, R02 y R03 seguridad; sin escritura ni decision financiera. Dos intentos iniciales de generacion fallaron y fueron corregidos. Ver [guia](docs/gemini_real_qa.md) y [evidencia](tests/resultado_gemini_n8n_QA.json). Corpus pequeno y despliegue de laboratorio; no se afirma exactitud generalizada.

### Ensayo tecnico y coleccion Postman (15/12/2026)
Newman 6.2.1 ejecuto las nueve solicitudes originales: 9/9 HTTP, 15/15 aserciones y lectura posterior de dos documentos y seis eventos. El ensayo HTTP anterior acredita diez controles, y el agente real R01 se repitio sin escritura ni cambios de hash. Evidencias: tests/resultado_newman_QA.json, tests/resultado_ensayo_http_QA.json y tests/resultado_ensayo_rag_real_QA.json. El indice consolida 71 observaciones, 64 PASS, cuatro controles de seguridad y tres fallos superados. No equivale a 71 casos unicos. En este corte histórico la defensa oral y la vigencia del túnel aún no se habían confirmado; modalidad final: video autorizado.
### Reproduccion independiente y revision visual (15/12/2026)
GitHub Actions, runner Linux efimero, run 49584576810, commit ab314fe: instalacion limpia desde el repositorio, 6/6 solicitudes HTTP y 3/3 controles RAG simulados, sin cambio de huella del registro. El runner no usa Gemini real ni credenciales privadas. Evidencia: tests/resultado_ci_compose_QA.json y tests/resultado_ci_rag_QA.json. BPMN AS-IS y TO-BE: 27 nodos, 27 flujos y 22 etiquetas DI comprobadas, SVG renderizados y reparados; evidencia tests/resultado_diagramas_QA.json. Registro consolidado: 82 observaciones (73 PASS, 6 seguridad, 3 fallos superados), 16 archivos fuente. No son casos unicos. En aquel corte no se acreditaba el ensayo oral ni disponibilidad HTTPS futura; consultar cierre audiovisual autorizado y evidencia histórica. E02 por webhook estaba pendiente en ese corte; fue aprobado posteriormente (503→201).