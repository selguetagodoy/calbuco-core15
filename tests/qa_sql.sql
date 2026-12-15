\set ON_ERROR_STOP on
BEGIN;
CREATE TEMP TABLE resultados(caso text, resultado jsonb);
INSERT INTO resultados SELECT 'F01_alta',casob.registrar_aviso('{"folio":"F-802","proveedor":"P-101","monto":500001,"erp":"vigente","correlacion":"QA-01"}');
INSERT INTO resultados SELECT 'F02_limite',casob.registrar_aviso('{"folio":"F-801","proveedor":"P-101","monto":500000,"erp":"vigente","correlacion":"QA-02"}');
INSERT INTO resultados SELECT 'F03_duplicado',casob.registrar_aviso('{"folio":"F-802","proveedor":"P-101","monto":500001,"erp":"vigente","correlacion":"QA-03"}');
INSERT INTO resultados SELECT 'F04_conflicto',casob.registrar_aviso('{"folio":"F-802","proveedor":"P-101","monto":500002,"erp":"vigente","correlacion":"QA-04"}');
INSERT INTO resultados SELECT 'E01_ilegible',casob.registrar_aviso('{"folio":"F-803","proveedor":"P-101","monto":"ilegible","correlacion":"QA-05"}');
INSERT INTO resultados SELECT 'E02_erp',casob.registrar_aviso('{"folio":"F-804","proveedor":"P-101","monto":500001,"correlacion":"QA-06"}');
INSERT INTO resultados SELECT 'F05_cierre',casob.registrar_decision('{"folio":"F-802","proveedor":"P-101","decision":"Aprobado","evidencia":"acta-sintetica-01","decisor_verificado":"Finanzas-laboratorio","correlacion":"QA-07"}');
INSERT INTO resultados SELECT 'F06_repetir_decision',casob.registrar_decision('{"folio":"F-802","proveedor":"P-101","decision":"Aprobado","evidencia":"acta-sintetica-01","decisor_verificado":"Finanzas-laboratorio","correlacion":"QA-08"}');
INSERT INTO resultados SELECT 'E03_decision_conflictiva',casob.registrar_decision('{"folio":"F-802","proveedor":"P-101","decision":"Rechazado","evidencia":"acta-sintetica-02","decisor_verificado":"Finanzas-laboratorio","correlacion":"QA-09"}');
INSERT INTO resultados SELECT 'E04_sin_decisor',casob.registrar_decision('{"folio":"F-801","proveedor":"P-101","decision":"Aprobado","evidencia":"acta","correlacion":"QA-10"}');
DO $$
DECLARE x jsonb; a timestamptz; b timestamptz;
BEGIN
IF (SELECT resultado->>'http' FROM resultados WHERE caso='F01_alta') <> '201' OR (SELECT resultado->>'estado' FROM resultados WHERE caso='F01_alta') <> 'Pendiente' THEN RAISE EXCEPTION 'F01'; END IF;
IF (SELECT resultado->>'estado' FROM resultados WHERE caso='F02_limite') <> 'Tramite habitual' THEN RAISE EXCEPTION 'F02'; END IF;
IF (SELECT resultado->>'motivo' FROM resultados WHERE caso='F03_duplicado') <> 'DUPLICADO_IDENTICO' THEN RAISE EXCEPTION 'F03'; END IF;
SELECT (resultado->>'fecha_aviso')::timestamptz INTO a FROM resultados WHERE caso='F01_alta';
SELECT (resultado->>'fecha_aviso')::timestamptz INTO b FROM resultados WHERE caso='F03_duplicado';
IF a IS DISTINCT FROM b THEN RAISE EXCEPTION 'fecha modificada'; END IF;
IF (SELECT resultado->>'http' FROM resultados WHERE caso='F04_conflicto') <> '409' THEN RAISE EXCEPTION 'F04'; END IF;
IF (SELECT resultado->>'http' FROM resultados WHERE caso='E01_ilegible') <> '422' THEN RAISE EXCEPTION 'E01'; END IF;
IF (SELECT resultado->>'http' FROM resultados WHERE caso='E02_erp') <> '503' THEN RAISE EXCEPTION 'E02'; END IF;
IF (SELECT resultado->>'motivo' FROM resultados WHERE caso='F05_cierre') <> 'DECISION_REGISTRADA' THEN RAISE EXCEPTION 'F05'; END IF;
IF (SELECT resultado->>'motivo' FROM resultados WHERE caso='F06_repetir_decision') <> 'DECISION_DUPLICADA' THEN RAISE EXCEPTION 'F06'; END IF;
IF (SELECT resultado->>'http' FROM resultados WHERE caso='E03_decision_conflictiva') <> '409' THEN RAISE EXCEPTION 'E03'; END IF;
IF (SELECT resultado->>'http' FROM resultados WHERE caso='E04_sin_decisor') <> '422' THEN RAISE EXCEPTION 'E04'; END IF;
IF (SELECT count(*) FROM casob.documentos) <> 2 OR (SELECT count(*) FROM casob.eventos) <> 10 THEN RAISE EXCEPTION 'persistencia y auditoria'; END IF;
IF NOT EXISTS(SELECT 1 FROM casob.documentos WHERE folio='F-802' AND monto=500001 AND estado='Aprobado' AND decisor='Finanzas-laboratorio' AND evidencia='acta-sintetica-01' AND fecha_decision IS NOT NULL) THEN RAISE EXCEPTION 'cierre'; END IF;
END $$;
SELECT caso,resultado->>'http' AS http,resultado->>'estado' AS estado,resultado->>'motivo' AS motivo FROM resultados ORDER BY caso;
SELECT folio,proveedor,monto,estado,decisor,evidencia FROM casob.documentos ORDER BY folio;
SELECT count(*) AS eventos_auditados FROM casob.eventos;
SELECT 'PASS: 10 casos SQL y controles de persistencia' AS veredicto;
ROLLBACK;
SELECT count(*) AS documentos_despues_rollback FROM casob.documentos;
