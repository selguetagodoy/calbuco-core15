-- Candidato CORE 15.3. Ejecutar exclusivamente en una copia de laboratorio.
BEGIN;
CREATE SCHEMA IF NOT EXISTS casob;
CREATE TABLE IF NOT EXISTS casob.documentos (
 id bigint PRIMARY KEY, folio text NOT NULL, proveedor text NOT NULL,
 monto numeric, fecha_aviso timestamptz NOT NULL, estado text NOT NULL,
 UNIQUE(folio, proveedor)
);
CREATE SEQUENCE IF NOT EXISTS casob.documentos_id_seq;
SELECT setval('casob.documentos_id_seq', GREATEST(COALESCE((SELECT max(id) FROM casob.documentos),0),1), true);
ALTER TABLE casob.documentos ALTER COLUMN id SET DEFAULT nextval('casob.documentos_id_seq');
ALTER TABLE casob.documentos ADD COLUMN IF NOT EXISTS fecha_decision timestamptz;
ALTER TABLE casob.documentos ADD COLUMN IF NOT EXISTS decisor text;
ALTER TABLE casob.documentos ADD COLUMN IF NOT EXISTS evidencia text;
CREATE TABLE IF NOT EXISTS casob.eventos (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 correlacion text NOT NULL, operacion text NOT NULL,
 folio text, proveedor text, resultado text NOT NULL,
 detalle text NOT NULL, creado_en timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS eventos_correlacion_idx ON casob.eventos(correlacion);
CREATE OR REPLACE VIEW casob.pendientes AS
 SELECT id,folio,proveedor,monto,fecha_aviso,now()-fecha_aviso AS antiguedad,estado
 FROM casob.documentos WHERE estado='Pendiente';
CREATE OR REPLACE FUNCTION casob.registrar_aviso(p jsonb) RETURNS jsonb
LANGUAGE plpgsql AS $$
DECLARE f text:=p->>'folio'; v text:=p->>'proveedor'; c text:=p->>'correlacion';
 m numeric; r casob.documentos%ROWTYPE; resultado text; detalle text; http integer; nuevo boolean:=false;
BEGIN
 IF c IS NULL OR c='' THEN RAISE EXCEPTION 'correlacion requerida'; END IF;
 IF COALESCE(f,'') !~ '^F-[0-9]+$' OR COALESCE(v,'') !~ '^P-[0-9]{3}$'
 OR jsonb_typeof(p->'monto') IS DISTINCT FROM 'number' THEN
  resultado:='Contingencia'; detalle:='DATOS_INVALIDOS'; http:=422;
 ELSE
  m:=(p->>'monto')::numeric;
  IF m<0 OR m<>trunc(m) OR m>9007199254740991 THEN
   resultado:='Contingencia'; detalle:='MONTO_INVALIDO'; http:=422;
  ELSIF p->>'erp' IS DISTINCT FROM 'vigente' THEN
   resultado:='Contingencia'; detalle:='ERP_NO_VERIFICADO'; http:=503;
  ELSE
   INSERT INTO casob.documentos(folio,proveedor,monto,fecha_aviso,estado)
   VALUES(f,v,m,now(),CASE WHEN m>500000 THEN 'Pendiente' ELSE 'Tramite habitual' END)
   ON CONFLICT(folio,proveedor) DO NOTHING RETURNING * INTO r;
   nuevo:=FOUND;
   IF NOT nuevo THEN SELECT * INTO r FROM casob.documentos WHERE folio=f AND proveedor=v FOR UPDATE; END IF;
   IF r.monto IS DISTINCT FROM m THEN resultado:='Contingencia'; detalle:='DUPLICADO_CONFLICTIVO'; http:=409;
   ELSE resultado:=r.estado; detalle:=CASE WHEN nuevo THEN 'REGISTRADO' ELSE 'DUPLICADO_IDENTICO' END; http:=CASE WHEN nuevo THEN 201 ELSE 200 END;
   END IF;
  END IF;
 END IF;
 INSERT INTO casob.eventos(correlacion,operacion,folio,proveedor,resultado,detalle) VALUES(c,'alta',f,v,resultado,detalle);
 RETURN jsonb_build_object('http',http,'correlacion',c,'estado',resultado,'motivo',detalle,'nuevo',nuevo,'fecha_aviso',r.fecha_aviso,'requiere_finanzas',resultado='Pendiente','decision_financiera_ejecutada',false);
END $$;
CREATE OR REPLACE FUNCTION casob.registrar_decision(p jsonb) RETURNS jsonb
LANGUAGE plpgsql AS $$
DECLARE f text:=p->>'folio'; v text:=p->>'proveedor'; c text:=p->>'correlacion';
 d text:=p->>'decision'; e text:=p->>'evidencia'; a text:=p->>'decisor_verificado';
 r casob.documentos%ROWTYPE; resultado text; detalle text; http integer;
BEGIN
 IF c IS NULL OR c='' THEN RAISE EXCEPTION 'correlacion requerida'; END IF;
 IF COALESCE(f,'') !~ '^F-[0-9]+$' OR COALESCE(v,'') !~ '^P-[0-9]{3}$' OR d IS NULL OR d NOT IN ('Aprobado','Rechazado') OR COALESCE(a,'')='' OR COALESCE(e,'')='' THEN
 resultado:='Contingencia'; detalle:='DECISION_INVALIDA'; http:=422;
 ELSE
 SELECT * INTO r FROM casob.documentos WHERE folio=f AND proveedor=v FOR UPDATE;
 IF NOT FOUND THEN resultado:='Contingencia'; detalle:='REGISTRO_INEXISTENTE'; http:=404;
 ELSIF r.estado='Pendiente' THEN
 UPDATE casob.documentos SET estado=d,fecha_decision=now(),decisor=a,evidencia=e WHERE id=r.id RETURNING * INTO r;
 resultado:=d; detalle:='DECISION_REGISTRADA'; http:=200;
 ELSIF r.estado=d AND r.decisor=a AND r.evidencia=e THEN resultado:=d; detalle:='DECISION_DUPLICADA'; http:=200;
 ELSE resultado:='Contingencia'; detalle:='ESTADO_NO_PENDIENTE_O_CONFLICTO'; http:=409;
 END IF;
 END IF;
 INSERT INTO casob.eventos(correlacion,operacion,folio,proveedor,resultado,detalle) VALUES(c,'decision',f,v,resultado,detalle);
 RETURN jsonb_build_object('http',http,'correlacion',c,'estado',resultado,'motivo',detalle,'fecha_decision',r.fecha_decision,'decision_financiera_ejecutada',detalle='DECISION_REGISTRADA');
END $$;
COMMIT;
