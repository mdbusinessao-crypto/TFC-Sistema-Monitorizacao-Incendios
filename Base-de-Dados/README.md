# Base de Dados — PostgreSQL

Esta pasta contém os scripts SQL utilizados na criação e na consulta da base de dados do sistema de monitorização.

## Ficheiros

- `estrutura_postgresql.sql`: contém os comandos SQL para criação das tabelas, definição das relações e preparação da estrutura da base de dados.
- `consultas_teste.sql`: contém consultas destinadas à verificação e à análise dos dados armazenados.

## Estrutura de armazenamento

A base de dados contempla informações relacionadas com:

- Salas monitorizadas;
- Leituras dos sensores;
- Registo de eventos de incêndio;
- Dados temporais associados à aquisição e transmissão das informações.

## Tecnologia utilizada

- Sistema de gestão de base de dados: PostgreSQL.
- Linguagem: SQL.

## Execução

1. Criar uma base de dados no PostgreSQL.
2. Executar o ficheiro `estrutura_postgresql.sql`.
3. Executar as consultas disponíveis em `consultas_teste.sql` para verificar os resultados.

**Nota:** As configurações de ligação à base de dados devem corresponder às utilizadas no fluxo do Node-RED.
