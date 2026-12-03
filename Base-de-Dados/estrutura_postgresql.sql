-- =========================================================
-- Estrutura da base de dados do Sistema de Monitorização
-- PostgreSQL | TFC - IMETRO
-- =========================================================

-- 1. Tabela das salas monitorizadas
CREATE TABLE IF NOT EXISTS salas (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(100) NOT NULL UNIQUE,
    descricao VARCHAR(255),
    ativa BOOLEAN NOT NULL DEFAULT TRUE,
    criada_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2. Tabela das leituras dos sensores
CREATE TABLE IF NOT EXISTS leituras (
    id BIGSERIAL PRIMARY KEY,
    data_hora TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    temperatura NUMERIC(5,2),
    humidade NUMERIC(5,2),
    gas INTEGER,
    chama BOOLEAN,
    estado VARCHAR(20),
    sala_id INTEGER REFERENCES salas(id),
    timestamp_deteccao_ms BIGINT,
    timestamp_publicacao_ms BIGINT,
    timestamp_rececao_nodered_ms BIGINT,
    tempo_desde_deteccao_ms BIGINT,
    tempo_aquisicao_classificacao_ms BIGINT,
    relogio_sincronizado BOOLEAN
);

-- 3. Tabela dos eventos de incêndio
CREATE TABLE IF NOT EXISTS eventos_incendio (
    id BIGSERIAL PRIMARY KEY,
    sala_id INTEGER REFERENCES salas(id),
    data_hora TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    tipo VARCHAR(40) NOT NULL,
    descricao TEXT NOT NULL,
    estado VARCHAR(20),
    temperatura NUMERIC(5,2),
    humidade NUMERIC(5,2),
    gas INTEGER,
    chama BOOLEAN
);

-- 4. Índices para apoiar consultas por data e por sala
CREATE INDEX IF NOT EXISTS idx_eventos_incendio_data
    ON eventos_incendio (data_hora DESC);

CREATE INDEX IF NOT EXISTS idx_eventos_incendio_sala
    ON eventos_incendio (sala_id);

-- 5. Registo inicial das salas utilizadas no projecto
INSERT INTO salas (nome, descricao)
VALUES
    ('Sala 01', 'Sala de monitorização 01'),
    ('Sala 02', 'Sala de monitorização 02'),
    ('Sala 03', 'Sala de monitorização 03')
ON CONFLICT (nome) DO NOTHING;
