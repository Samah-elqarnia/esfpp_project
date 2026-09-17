-- ============================================================
-- Script d'initialisation de la base vectorielle pgvector
-- Activé automatiquement au démarrage du conteneur pgvector
-- ============================================================

-- Activer l'extension pgvector
CREATE EXTENSION IF NOT EXISTS vector;

-- ============================================================
-- Table pour les embeddings des documents pédagogiques
-- (Prête pour un futur RAG vectoriel avec Mistral Embed)
-- ============================================================
CREATE TABLE IF NOT EXISTS document_embeddings (
    id          BIGSERIAL PRIMARY KEY,
    content     TEXT        NOT NULL,               -- contenu textuel du chunk
    source      VARCHAR(255),                        -- origine (nom de doc, entité, etc.)
    category    VARCHAR(100),                        -- catégorie (filiere, module, prof...)
    embedding   vector(1024),                        -- vecteur d'embedding (dim Mistral Embed)
    metadata    JSONB,                               -- métadonnées flexibles
    created_at  TIMESTAMP   DEFAULT now()
);

-- Index HNSW pour la recherche vectorielle rapide
CREATE INDEX IF NOT EXISTS idx_embeddings_vector
    ON document_embeddings
    USING hnsw (embedding vector_cosine_ops);

-- Index GIN pour les métadonnées JSONB
CREATE INDEX IF NOT EXISTS idx_embeddings_metadata
    ON document_embeddings USING gin(metadata);

-- ============================================================
-- Table pour les sessions de chat (historique persistant futur)
-- ============================================================
CREATE TABLE IF NOT EXISTS chat_sessions (
    id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     BIGINT,
    messages    JSONB       NOT NULL DEFAULT '[]',
    created_at  TIMESTAMP   DEFAULT now(),
    updated_at  TIMESTAMP   DEFAULT now()
);
