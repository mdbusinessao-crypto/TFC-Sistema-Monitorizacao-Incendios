-- =========================================================
-- Consultas de verificação e análise
-- PostgreSQL | TFC - IMETRO
-- Executar depois de criar a estrutura da base de dados.
-- =========================================================

-- 1. Consultar as salas registadas
SELECT *
FROM salas
ORDER BY id;

-- 2. Consultar as últimas leituras
SELECT *
FROM leituras
ORDER BY id DESC;

-- 3. Consultar as últimas cinco leituras, incluindo a sala
SELECT
    l.id,
    l.data_hora,
    l.temperatura,
    l.humidade,
    l.gas,
    l.chama,
    l.estado,
    s.nome AS sala
FROM leituras AS l
LEFT JOIN salas AS s
    ON l.sala_id = s.id
ORDER BY l.data_hora DESC
LIMIT 5;

-- 4. Consultar as últimas cinco leituras com os campos de temporização
SELECT
    data_hora,
    sala_id,
    estado,
    timestamp_deteccao_ms,
    timestamp_publicacao_ms,
    timestamp_rececao_nodered_ms,
    relogio_sincronizado
FROM leituras
ORDER BY data_hora DESC
LIMIT 5;

-- 5. Consultar a leitura mais recente de cada sala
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

-- 6. Contar os eventos registados
SELECT COUNT(*) AS quantidade_eventos
FROM eventos_incendio;

-- 7. Consultar os últimos eventos de incêndio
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

-- 8. Consultar as últimas leituras de uma sala específica
-- Substituir 1 pelo identificador da sala pretendida.
SELECT
    data_hora,
    sala_id,
    temperatura,
    humidade,
    gas,
    chama,
    estado
FROM leituras
WHERE sala_id = 1
ORDER BY data_hora DESC
LIMIT 5;
