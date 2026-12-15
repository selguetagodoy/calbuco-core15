# Protocolo de control de duplicados y vigencia de fecha de aviso (APR-03)

Cada documento en seguimiento se identifica mediante la clave unica compuesta folio + proveedor. Si ingresa un aviso repetido identico sobre un pendiente ya abierto (caso APR-03), el sistema devuelve el estado actual sin crear una segunda fila, sin emitir una nueva notificacion y sin reiniciar la fecha_aviso original para preservar la medicion de antiguedad. Si el reenvio presenta diferencias de monto o estado (APR-03B), se deriva a Adquisiciones sin alterar el registro previo.
