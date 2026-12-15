# Diagramas de proceso y arquitectura

- AS-IS: asis.bpmn (BPMN 2.0, no ejecutable, carriles Adquisiciones y Finanzas) y asis.svg (vista). Basado en el informe de avances: planilla, aviso si supera el umbral, búsqueda de respuesta y actualización del seguimiento.
- TO-BE: tobe.bpmn (BPMN 2.0, no ejecutable, carriles Adquisiciones, sistemas y Finanzas) y tobe.svg (vista). El camino nuevo pendiente deriva a decisión humana por webhook separado. Duplicado idéntico devuelve estado; no abre otro pendiente. El camino de ERP no disponible es parte del diseño de contingencia; E02 por webhook aún no acreditado.
- arquitectura.mmd: tres rutas, límites de exposición y componentes reales QA. HTTPS temporal validado el 15/12/2026; revalidar el día de defensa. RAG manual simulado, solo consulta.
- modelo_relacional.mmd: entidades, claves y relaciones lógicas (no FK inexistentes).
- ../diccionario_datos.md: detalle de campos y restricciones.

Las vistas SVG son diagramas de diseño, no capturas de ejecuciones. Los BPMN incluyen BPMN-DI con coordenadas y flujos para edición en modeladores compatibles. La ruta de Finanzas es independiente a nivel técnico; el flujo BPMN representa el proceso de negocio, no un workflow n8n único. El agente auxiliar no forma parte de la decisión humana.

## Vistas

![BPMN AS-IS](asis.svg)

![BPMN TO-BE](tobe.svg)

## Arquitectura
```mermaid
flowchart LR
  A["Adquisiciones / aviso sintético"] --> G["Gateway local: salud y alta"]
  G --> W["n8n: alta autenticada"]
  W --> V{"Entrada válida?"}
  V -->|Sí| E["ERP laboratorio: proveedor"]
  E --> P["registrar_aviso(jsonb)"]
  V -->|No| P
  P --> D[("PostgreSQL: documentos")]
  P --> L[("Eventos: correlación y resultado")]
  P --> H["Respuesta controlada"]
  F["Finanzas / autorización separada"] --> WD["n8n: decisión autenticada"]
  WD --> PD["registrar_decision(jsonb)"]
  PD --> D
  PD --> L
  Q["Consulta RAG manual QA"] --> R["Lector SQL"]
  R -->|SELECT| D
  Q --> EM["Gemini simulado: embedding 3072"]
  EM --> PV[("pgvector: cuatro políticas")]
  PV --> AI["Agente y control determinístico"]
  E -. consulta de solo lectura .-> AI
  R --> AI
  AI --> S["Estado observado / derivación"]
  X["HTTPS público: temporal validado"] -. túnel temporal .-> G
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
