# Node-RED — Processamento e Integração

Esta pasta contém o fluxo responsável pelo processamento dos dados recebidos do ESP32 e pela integração dos diferentes componentes do sistema.

## Ficheiro principal

- Ficheiro JSON do fluxo Node-RED: contém a configuração dos nós, ligações, regras de processamento e elementos do Dashboard.

## Funções principais

- Recepção dos dados através do protocolo MQTT.
- Processamento e classificação das informações recebidas.
- Armazenamento das leituras na base de dados PostgreSQL.
- Gestão dos estados e eventos do sistema.
- Envio de notificações.
- Actualização do painel de monitorização.
- Envio de comandos para a simulação da bomba.

## Execução

1. Abrir o Node-RED.
2. Importar o ficheiro JSON do fluxo.
3. Verificar as configurações MQTT e PostgreSQL.
4. Confirmar os endereços e credenciais dos serviços.
5. Implementar o fluxo.

**Nota:** O funcionamento depende da disponibilidade do broker MQTT e da base de dados configurada.
