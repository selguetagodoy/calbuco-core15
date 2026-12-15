# Diccionario de datos y modelo relacional
Fuente: sql/schema.sql y sql/schema_vector.sql. El esquema se validó en PostgreSQL 17/pgvector en QA. Las restricciones físicas se distinguen de vínculos lógicos.

## casob.documentos
| Campo | Tipo | Regla |
|---|---|---|
| id | bigint | PK; secuencia documentos_id_seq |
| folio | text | NOT NULL; parte de UNIQUE(folio,proveedor) |
| proveedor | text | NOT NULL; parte de UNIQUE(folio,proveedor) |
| monto | numeric | La función de alta exige entero no negativo y rango seguro JS; no es CHECK físico |
| fecha_aviso | timestamptz | NOT NULL; se conserva en duplicado idéntico |
| estado | text | NOT NULL; transición controlada por función |
| fecha_decision | timestamptz | NULL hasta cierre por Finanzas |
| decisor | text | NULL hasta cierre; identidad de servicio QA |
| evidencia | text | NULL hasta cierre; referencia entregada por Finanzas |

## casob.eventos
| Campo | Tipo | Regla |
|---|---|---|
| id | bigint | PK; identidad automática |
| correlacion | text | NOT NULL; índice eventos_correlacion_idx; no es UNIQUE |
| operacion | text | NOT NULL |
| folio | text | Nullable: entrada inválida puede no tener folio |
| proveedor | text | Nullable: entrada inválida puede no tener proveedor |
| resultado | text | NOT NULL; estado o respuesta del control |
| detalle | text | NOT NULL; motivo |
| creado_en | timestamptz | NOT NULL; default now() |

## public.politicas_aprobacion_casob
| Campo | Tipo | Regla |
|---|---|---|
| id | int | PK |
| codigo_politica | text | UNIQUE y NOT NULL |
| titulo | text | NOT NULL |
| texto | text | NOT NULL |
| embedding | vector(3072) | NOT NULL; cuatro políticas cargadas en QA |

## Vista casob.pendientes
Selecciona documentos con estado Pendiente y calcula antigüedad desde fecha_aviso. No almacena registros propios.

## Relaciones y seguridad
No existen FK físicas entre documentos y eventos, ni entre políticas y documentos. Los eventos se asocian lógicamente por folio/proveedor, cuando están disponibles; esto permite auditar una entrada inválida sin alta. La política se recupera por distancia vectorial, no por FK. El rol core15_exec ejecuta funciones de registro y decisión. core15_reader tiene SELECT y no debe modificar registros. La validación de montos/estados reside en funciones, no en CHECK físicos. Ver diagramas/modelo_relacional.mmd.
