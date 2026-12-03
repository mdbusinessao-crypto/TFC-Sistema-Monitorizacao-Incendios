Sistema de Monitorização em Tempo Real para Detecção Precoce de Incêndios

Estudo de Caso: Instituto Superior Politécnico Metropolitano de Angola (IMETRO)

1. Sobre o Projecto

Este projecto consiste no desenvolvimento de um sistema de monitorização em tempo real para a detecção precoce de condições que possam indicar a ocorrência de incêndios.

A solução integra sensores, um microcontrolador ESP32, comunicação MQTT, Node-RED e uma base de dados PostgreSQL, permitindo recolher, transmitir, processar, armazenar e visualizar informações ambientais.

O sistema foi desenvolvido e testado num ambiente de simulação, recorrendo à plataforma Wokwi.

2. Objectivos do Sistema

Monitorizar parâmetros ambientais, como temperatura, humidade e presença de gases.

Identificar condições associadas a possíveis situações de incêndio.

Transmitir os dados através do protocolo MQTT.

Apresentar os dados numa interface de monitorização.

Armazenar as leituras e informações relevantes numa base de dados.

Permitir a emissão de alertas e o controlo lógico de uma bomba simulada.

3. Tecnologias Utilizadas

ESP32: aquisição e processamento inicial dos dados.

Wokwi: simulação do microcontrolador e dos componentes.

MQTT: comunicação entre os dispositivos e a plataforma.

Node-RED: processamento dos dados, integração dos componentes e interface de monitorização.

PostgreSQL: armazenamento das leituras e dos eventos.

Node-RED Dashboard: apresentação visual das informações do sistema.

4. Estrutura do Repositório

TFC-Sistema-Monitorizacao-Incendios/
│
├── ESP32/
│   └── Código-fonte do microcontrolador
│
├── Node-RED/
│   └── Fluxo completo de processamento e Dashboard
│
├── Base-de-Dados/
│   ├── estrutura_postgresql.sql
│   └── consultas_teste.sql
│
├── Interface-Web/
│   ├── 01-componente-01.css
│   ├── 01-componente-01.html
│   ├── 01-componente-01.js
│   ├── 02-componente-02.css
│   ├── 03-histórico.css
│   ├── 04-eventos.css
│   ├── 05-global.css
│   ├── 06-salas-monitoradas.css
│   ├── 06-salas-monitoradas.html
│   ├── 06-salas-monitoradas.js
│   ├── 07-combate-ao-incêndio.css
│   ├── 07-combate-ao-incêndio.html
│   ├── 07-combate-ao-incêndio.js
│   ├── 08-componente-08.css
│   ├── 08-componente-08.html
│   ├── 08-componente-08.js
│   ├── 09-alertas-atuais.css
│   ├── 09-alertas-atuais.html
│   ├── 09-alertas-atuais.js
│   ├── 10-componente-10.css
│   ├── 10-componente-10.html
│   ├── 10-componente-10.js
│   ├── README.md
│   └── MAPA_COMPONENTES.md
│
└── README.md

5. Funcionamento Geral

O ESP32 recolhe ou simula os dados dos sensores e transmite as informações através do protocolo MQTT. O Node-RED recebe e processa os dados, encaminhando-os para a interface de monitorização e para a base de dados PostgreSQL.

A interface permite acompanhar os parâmetros ambientais, consultar informações históricas e visualizar o estado do sistema. A solução inclui também mecanismos de sinalização e uma funcionalidade de controlo lógico de uma bomba simulada.

6. Contexto de Desenvolvimento

O sistema foi desenvolvido no âmbito de um Trabalho de Fim de Curso, com o objectivo de demonstrar a aplicação de tecnologias da Internet das Coisas (IoT) na monitorização e detecção precoce de incêndios.

A implementação experimental foi realizada em ambiente de simulação, não correspondendo a um sistema físico instalado nas instalações do IMETRO.

7. Autores

Trabalho desenvolvido por:

Ariane Rossana Bento Bravo da Rosa

Manuel Domingos Agostinho

Instituição: Instituto Superior Politécnico Metropolitano de Angola (IMETRO)

## Como executar o projecto

Para executar o sistema de monitorização, é necessário preparar os componentes de aquisição, comunicação, processamento, armazenamento e visualização.

### 1. Simulação do ESP32 no Wokwi
- Abrir o projecto no ambiente Wokwi.
- Verificar as ligações dos sensores e dos dispositivos de sinalização.
- Iniciar a simulação para permitir a aquisição e o envio dos dados.

### 2. Configuração do Node-RED
- Abrir o Node-RED.
- Importar o ficheiro JSON disponível na pasta `Node-RED/`.
- Verificar as configurações de comunicação MQTT e da ligação à base de dados.
- Implementar o fluxo para iniciar o processamento dos dados.

### 3. Configuração da base de dados
- Preparar uma base de dados PostgreSQL.
- Executar o ficheiro `estrutura_postgresql.sql`.
- Utilizar as consultas de `consultas_teste.sql` para verificar os dados armazenados.

### 4. Acesso à interface de monitorização
- Iniciar o fluxo do Node-RED.
- Abrir o endereço do Dashboard configurado no Node-RED.
- Verificar a apresentação dos dados ambientais, estados do sistema, histórico de leituras e notificações.

**Nota:** A execução depende da configuração correcta dos serviços, das credenciais e dos endereços de comunicação utilizados no ambiente de simulação.

