# Diagramas de proceso y arquitectura

- AS-IS: asis.bpmn (BPMN 2.0, no ejecutable, carriles Adquisiciones y Finanzas) y asis.svg (vista). Basado en el informe de avances: planilla, aviso si supera el umbral, búsqueda de respuesta y actualización del seguimiento.
- TO-BE: tobe.bpmn (BPMN 2.0, no ejecutable, carriles Adquisiciones, sistemas y Finanzas) y tobe.svg (vista). El camino nuevo pendiente deriva a decisión humana por webhook separado. Duplicado idéntico devuelve estado; no abre otro pendiente. El camino de ERP no disponible fue acreditado por webhook en QA aislado: 503 sin alta y recuperación 201 (E02).
- arquitectura.mmd: arquitectura vigente R3 y complemento R2, límites de exposición, ERP, persistencia, RAG real y Error Trigger. HTTPS acreditado el 16/12/2026; revalidar si se solicita acceso adicional. Consulta privada, sin escritura ni decisión financiera.
- modelo_relacional.mmd: entidades, claves y relaciones lógicas (no FK inexistentes).
- ../diccionario_datos.md: detalle de campos y restricciones.

Las vistas SVG son diagramas de diseño, no capturas de ejecuciones. Los BPMN incluyen BPMN-DI con coordenadas y flujos para edición en modeladores compatibles. La ruta de Finanzas es independiente a nivel técnico; el flujo BPMN representa el proceso de negocio, no un workflow n8n único. El agente auxiliar no forma parte de la decisión humana.

## Vistas

![BPMN AS-IS](asis.svg)

![BPMN TO-BE](tobe.svg)

## Arquitectura vigente (QA 20/12/2026)

El diagrama no acredita disponibilidad pública actual. El Error Trigger central está comprobado en R2/QA; vincular y validar los tres flujos libres R3 queda pendiente. Gemini real cuenta con evidencia histórica 13/13; Groq se corrigió y fue reportado por el revisor, y la configuración se validó en CI sin claves reales.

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

## Modelo relacional
```mermaid
classDiagram
  direction LR
  class documentos {
    bigint id PK
    text folio UK1
    text proveedor UK1
    numeric monto
    timestamptz fecha_aviso
    text estado
    timestamptz fecha_decision
    text decisor
    text evidencia
  }
  class eventos {
    bigint id PK
    text correlacion
    text operacion
    text folio
    text proveedor
    text resultado
    text detalle
    timestamptz creado_en
  }
  class politicas_aprobacion_casob {
    int id PK
    text codigo_politica UK
    text titulo
    text texto
    vector3072 embedding
  }
  class pendientes {
    <<VIEW>>
    id
    folio
    proveedor
    monto
    fecha_aviso
    antiguedad
    estado
  }
  documentos .. eventos : coincidencia lógica por folio y proveedor (sin FK)
  documentos ..> pendientes : proyección WHERE estado = Pendiente
  politicas_aprobacion_casob ..> documentos : consulta RAG (sin FK)
```
