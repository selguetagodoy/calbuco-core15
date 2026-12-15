\set ON_ERROR_STOP on
\getenv tx_pass CORE15_EXEC_PASSWORD
\getenv rag_pass CORE15_RAG_PASSWORD
BEGIN;
CREATE ROLE core15_exec LOGIN PASSWORD :'tx_pass';
CREATE ROLE core15_reader LOGIN PASSWORD :'rag_pass';
GRANT CONNECT ON DATABASE core15 TO core15_exec, core15_reader;
GRANT USAGE ON SCHEMA casob TO core15_exec, core15_reader;
GRANT USAGE ON SCHEMA public TO core15_reader;
REVOKE EXECUTE ON FUNCTION casob.registrar_aviso(jsonb), casob.registrar_decision(jsonb) FROM PUBLIC;
ALTER FUNCTION casob.registrar_aviso(jsonb) SECURITY DEFINER;
ALTER FUNCTION casob.registrar_decision(jsonb) SECURITY DEFINER;
ALTER FUNCTION casob.registrar_aviso(jsonb) SET search_path=pg_catalog,casob,pg_temp;
ALTER FUNCTION casob.registrar_decision(jsonb) SET search_path=pg_catalog,casob,pg_temp;
GRANT EXECUTE ON FUNCTION casob.registrar_aviso(jsonb),casob.registrar_decision(jsonb) TO core15_exec;
GRANT SELECT ON casob.documentos, casob.pendientes, public.politicas_aprobacion_casob TO core15_reader;
ALTER ROLE core15_reader SET default_transaction_read_only=on;
COMMIT;
