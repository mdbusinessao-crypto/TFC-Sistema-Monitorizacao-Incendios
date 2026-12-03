ESP32 — Camada de Aquisição

Esta pasta contém o código-fonte responsável pela aquisição dos dados ambientais e pela comunicação com o sistema de monitorização.

Ficheiro principal

sketch.ino: código desenvolvido para o microcontrolador ESP32.

Funções principais

Aquisição de dados dos sensores de temperatura, humidade, gases e chama.

Classificação das condições monitorizadas.

Envio dos dados através do protocolo MQTT.

Activação dos mecanismos locais de sinalização.

Envio de comandos para a simulação do sistema de actuação.

Ambiente de desenvolvimento

Microcontrolador: ESP32.

Plataforma de simulação: Wokwi.

Protocolo de comunicação: MQTT.

Execução

Abrir o projecto no Wokwi, verificar as ligações dos componentes e iniciar a simulação.

Nota: A implementação foi validada em ambiente de simulação, não correspondendo a um protótipo físico.
