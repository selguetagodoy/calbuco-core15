# Canal verificable de Finanzas, confirmacion de escritura y limites de autonomia

La Jefatura de Finanzas confirma su aprobacion o rechazo exclusivamente por un canal interno verificable que acredite identidad, evidencia y fecha_respuesta. El servicio de registro debe confirmar la escritura en PostgreSQL antes de notificar exito; ante una falla de persistencia (HTTP 503), se conserva intacto el estado previo. El agente de IA nunca puede aprobar documentos sobre $500.000, modificar registros ante respuestas ambiguas ni autorizar pagos.
