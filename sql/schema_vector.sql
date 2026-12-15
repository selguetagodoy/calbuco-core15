-- Base de conocimiento vectorial del Caso B (Seguimiento de aprobaciones pendientes)
-- Ejecutar contra el servicio pgvector del laboratorio (sin puerto publicado / host 'pgvector' en Docker)

CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE IF NOT EXISTS politicas_aprobacion_casob (
    id INT PRIMARY KEY,
    codigo_politica TEXT NOT NULL UNIQUE,
    titulo TEXT NOT NULL,
    texto TEXT NOT NULL,
    embedding VECTOR(3072) NOT NULL
);

-- Los vectores de 3072 dimensiones se generan contra el endpoint embedContent
-- (http://localhost:5691/gemini-sim/v1beta/models/gemini-embedding-lab:embedContent o Gemini Embedding real)
-- mediante el script generar_carga_embeddings.py incluido en 03_Base_Conocimiento.
