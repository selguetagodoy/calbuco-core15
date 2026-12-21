# CALBUCO — Cierre docente R3

Versión base congelada: 5e2fe0fb2549676da8dc03418a9bb13d79451fc1. El complemento R3 no modifica el commit histórico.

Orden de instalación: 01_R2_BASE (Instalar-Calbuco.ps1); 02_POSTMAN_R2 (Instalar-Consultas-Postman.cjs); 03_R3 (Instalar-R3.cjs). Seguir los respectivos LEEME_PRIMERO. Crear propietario local. Los formularios de Gemini/Groq contienen valores provisionales; introducir claves propias solo en n8n. Nunca usar la clave de ingreso como Authorization de Groq. No incluir .env local en Drive/GitHub. No exponer el editor ni Finanzas a Internet.

Resultados reales del 15/12/2026 23:33 CL: 36/47 PASS, 11 BLOCKED_PROVIDER de Groq. Gemini 13/13 y control libre local 8/8. E02: 503 durante caída ERP, recuperación 201. Estos son resultados históricos, no la revisión final. CI posterior del 20/12 aprobó la instalación conjunta y el revisor reportó 117/117 aserciones. La normalización de puertos posterior es una corrección de configuración; no constituye una nueva ejecución integral. El video reemplaza la demostración presencial según autorización comunicada por el equipo. La vigencia HTTPS actual no está confirmada.

## Configuración de puertos vigente
Puertos de instalación R3 (normalizados 20/12/2026): gateway http://127.0.0.1:5703 y editor n8n privado http://127.0.0.1:5704. Las colecciones y plantillas de Postman usan estos valores. Si se eligen puertos libres distintos con -Port y -EditorPort, usar los valores efectivos del entorno LOCAL generado a partir de .env; no compartir las claves. Verificar GET {{gateway}}/health (HTTP 200). Mantener editor, Finanzas y consultas exclusivamente en localhost.
