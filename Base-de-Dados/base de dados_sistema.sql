CREATE TABLE leituras (
    id BIGSERIAL PRIMARY KEY,
    data_hora TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    temperatura NUMERIC(5,2),
    humidade NUMERIC(5,2),
    gas INTEGER,
    chama BOOLEAN,
    estado VARCHAR(20)
);

CREATE TABLE salas (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(100) NOT NULL UNIQUE,
    descricao VARCHAR(255),
    ativa BOOLEAN NOT NULL DEFAULT TRUE,
    criada_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO salas (nome, descricao)
VALUES
('Sala 01', 'Sala de monitorização 01'),
('Sala 02', 'Sala de monitorização 02'),
('Sala 03', 'Sala de monitorização 03');

SELECT * FROM salas
ORDER BY id;

ALTER TABLE leituras
ADD COLUMN sala_id INTEGER;

ALTER TABLE leituras
ADD CONSTRAINT fk_leituras_sala
FOREIGN KEY (sala_id)
REFERENCES salas(id);

UPDATE leituras
SET sala_id = 1
WHERE sala_id IS NULL;

SELECT
    l.id,
    l.data_hora,
    l.temperatura,
    l.humidade,
    l.gas,
    l.chama,
    l.estado,
    s.nome AS sala
FROM leituras l
LEFT JOIN salas s
    ON l.sala_id = s.id
ORDER BY l.data_hora DESC
LIMIT 10;

SELECT * FROM leituras
ORDER BY id DESC;


SELECT
    id,
    data_hora,
    temperatura,
    humidade,
    gas,
    chama,
    estado,
    sala_id
FROM leituras
ORDER BY data_hora DESC
LIMIT 5;

UPDATE leituras
SET sala_id = 1
WHERE id = 98
  AND sala_id IS NULL;

  SELECT id, sala_id
FROM leituras
WHERE id = 98;


SELECT
    id,
    data_hora,
    sala_id,
    temperatura,
    humidade,
    gas,
    chama,
    estado
FROM leituras
ORDER BY data_hora DESC
LIMIT 5;


SELECT DISTINCT ON (sala_id)
    sala_id,
    data_hora,
    temperatura,
    humidade,
    gas,
    chama,
    estado
FROM leituras
WHERE sala_id IS NOT NULL
ORDER BY sala_id, data_hora DESC;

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

CREATE INDEX IF NOT EXISTS idx_eventos_incendio_data
ON eventos_incendio (data_hora DESC);

CREATE INDEX IF NOT EXISTS idx_eventos_incendio_sala
ON eventos_incendio (sala_id);


SELECT
    id,
    data_hora,
    sala_id,
    tipo,
    descricao,
    estado,
    temperatura,
    humidade,
    gas,
    chama
FROM eventos_incendio
ORDER BY data_hora DESC
LIMIT 20;

ALTER TABLE leituras
    ADD COLUMN IF NOT EXISTS timestamp_deteccao_ms BIGINT,
    ADD COLUMN IF NOT EXISTS timestamp_publicacao_ms BIGINT,
    ADD COLUMN IF NOT EXISTS timestamp_rececao_nodered_ms BIGINT,
    ADD COLUMN IF NOT EXISTS tempo_desde_deteccao_ms BIGINT,
    ADD COLUMN IF NOT EXISTS tempo_aquisicao_classificacao_ms BIGINT,
    ADD COLUMN IF NOT EXISTS relogio_sincronizado BOOLEAN;


	SELECT
    data_hora,
    sala_id,
    estado,
    timestamp_deteccao_ms,
    timestamp_publicacao_ms,
    timestamp_rececao_nodered_ms,
    relogio_sincronizado
FROM leituras
WHERE sala_id = 1
ORDER BY data_hora DESC
LIMIT 5;

SELECT COUNT(*) AS quantidade_eventos
FROM eventos_incendio;

SELECT *
FROM eventos_incendio
ORDER BY data_hora DESC
LIMIT 10;

SELECT
    data_hora,
    sala_id,
    temperatura,
    humidade,
    gas,
    chama,
    estado
FROM leituras
ORDER BY data_hora DESC
LIMIT 5;