#include <WiFi.h>
#include <PubSubClient.h>
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include "DHT.h"
#include <time.h>
#include <sys/time.h>

// =====================================================
// SISTEMA IMETRO - SIMULACAO AUTOMATICA WOKWI
// Temperatura, humidade e MQ-2 sao gerados pelo firmware.
// O botao GPIO 33 e a unica intervencao manual (chama).
// =====================================================

// ---------------- OLED ----------------
#define SCREEN_WIDTH 128
#define SCREEN_HEIGHT 64
#define OLED_RESET -1
#define OLED_ADDRESS 0x3C
Adafruit_SSD1306 display(SCREEN_WIDTH, SCREEN_HEIGHT, &Wire, OLED_RESET);
bool oledDisponivel = false;

// ---------------- DHT22 (preservado no circuito) ----------------
#define DHTPIN 4
#define DHTTYPE DHT22
DHT dht(DHTPIN, DHTTYPE);

// ---------------- Sensores e atuadores ----------------
#define MQ2PIN 34
#define CHAMA_PIN 33
#define LED_VERDE 25
#define LED_AMARELO 26
#define LED_VERMELHO 27
#define BUZZER_PIN 32
#define BOMBA_PIN 14

// ---------------- Limites experimentais ----------------
#define LIMITE_TEMPERATURA 60.0
#define LIMITE_GAS 500

// ---------------- Temporizacao ----------------
const unsigned long INTERVALO_PUBLICACAO_MS = 5000;
const unsigned long DURACAO_CENARIO_MS = 30000;
const unsigned long INTERVALO_RECONEXAO_WIFI_MS = 10000;
const unsigned long INTERVALO_RECONEXAO_MQTT_MS = 5000;
const unsigned long INTERVALO_OLED_MS = 500;

// ---------------- Wi-Fi Wokwi ----------------
const char* WIFI_SSID = "Wokwi-GUEST";
const char* WIFI_PASSWORD = "";
const int WIFI_CANAL = 6;
bool wifiTentativaIniciada = false;
bool wifiLigadoAnteriormente = false;
unsigned long ultimaTentativaWiFi = 0;

// ---------------- MQTT ----------------
const char* MQTT_BROKER = "broker.hivemq.com";
const int MQTT_PORT = 1883;
const char* MQTT_TOPIC = "imetro/incendio/dados";
const char* MQTT_BOMBA_TOPIC = "imetro/incendio/comando/bomba";
WiFiClient espClient;
PubSubClient mqttClient(espClient);
bool mqttTentativaIniciada = false;
unsigned long ultimaTentativaMQTT = 0;

// ---------------- NTP ----------------
bool ntpConfigurado = false;
bool relogioSincronizado = false;
unsigned long ultimaVerificacaoNTP = 0;
const unsigned long INTERVALO_VERIFICACAO_NTP_MS = 2000;

// ---------------- Valores atuais ----------------
float temperatura = 25.0;
float humidade = 45.0;
int valorGas = 150;
bool chamaDetectada = false;
String estado = "INICIAL";
String estadoAnterior = "INICIAL";
String cenarioAtual = "INICIAL";

// ---------------- Marcas temporais ----------------
uint64_t timestampDeteccaoMs = 0;
uint32_t instanteDeteccaoMillis = 0;
uint32_t tempoAquisicaoClassificacaoMs = 0;

// ---------------- Publicacao ----------------
unsigned long ultimaPublicacaoMs = 0;
String ultimoEstadoPublicado = "";
String ultimoCenarioPublicado = "";
bool ultimaChamaPublicada = false;
unsigned long ultimaAtualizacaoOLED = 0;

// =====================================================
// CENARIOS AUTOMATICOS
// Cada fase dura 30 segundos; a fase final NORMAL e
// permanente ate reiniciar a simulacao.
// =====================================================

struct Cenario {
  const char* nome;
  float temperatura;
  float humidade;
  int gas;
  unsigned long duracaoMs;
};

Cenario cenarios[] = {
  {"T01_NORMAL", 25.0, 45.0, 150, DURACAO_CENARIO_MS},
  {"T02_TEMPERATURA_ELEVADA", 65.0, 45.0, 150, DURACAO_CENARIO_MS},
  {"RECUPERACAO_APOS_T02", 25.0, 45.0, 150, DURACAO_CENARIO_MS},
  {"T03_GAS_ELEVADO", 25.0, 45.0, 550, DURACAO_CENARIO_MS},
  {"RECUPERACAO_APOS_T03", 25.0, 45.0, 150, DURACAO_CENARIO_MS},
  {"T04_TEMPERATURA_E_GAS_ELEVADOS", 65.0, 45.0, 550, DURACAO_CENARIO_MS},
  {"NORMAL_FINAL", 25.0, 45.0, 150, 0}
};

const size_t TOTAL_CENARIOS = sizeof(cenarios) / sizeof(cenarios[0]);
size_t indiceCenario = 0;
unsigned long inicioCenarioMs = 0;
bool sequenciaConcluida = false;

// =====================================================
// FUNCOES TEMPORAIS
// =====================================================

uint64_t obterTimestampEpochMs() {
  if (!relogioSincronizado) return 0;

  struct timeval tv;
  if (gettimeofday(&tv, nullptr) != 0) return 0;
  if (tv.tv_sec < 1700000000) return 0;

  return ((uint64_t)tv.tv_sec * 1000ULL) +
         ((uint64_t)tv.tv_usec / 1000ULL);
}

String timestampParaTexto(uint64_t valor) {
  char buffer[24];
  snprintf(buffer, sizeof(buffer), "%llu", (unsigned long long)valor);
  return String(buffer);
}

// =====================================================
// WIFI - LIGACAO E RECONEXAO SEM BLOQUEAR A SEQUENCIA
// =====================================================

void iniciarWiFi() {
  Serial.println();
  Serial.println("================================");
  Serial.println(" CONEXAO WI-FI");
  Serial.println("================================");
  Serial.print("A ligar ao Wi-Fi: ");
  Serial.println(WIFI_SSID);

  WiFi.mode(WIFI_STA);
  WiFi.setSleep(false);
  WiFi.setAutoReconnect(true);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD, WIFI_CANAL);

  wifiTentativaIniciada = true;
  ultimaTentativaWiFi = millis();
}

void manterWiFi() {
  if (WiFi.status() == WL_CONNECTED) {
    if (!wifiLigadoAnteriormente) {
      Serial.println();
      Serial.println("Wi-Fi conectado!");
      Serial.print("Endereco IP: ");
      Serial.println(WiFi.localIP());
      Serial.println("================================");
      wifiLigadoAnteriormente = true;
    }

    if (!ntpConfigurado) {
      configTime(0, 0, "pool.ntp.org", "time.nist.gov");
      ntpConfigurado = true;
      Serial.println("Servico NTP configurado.");
    }

    return;
  }

  if (wifiLigadoAnteriormente) {
    Serial.println("Wi-Fi perdido. A iniciar reconexao...");
    wifiLigadoAnteriormente = false;
    ntpConfigurado = false;
    relogioSincronizado = false;
  }

  const unsigned long agora = millis();
  if (!wifiTentativaIniciada ||
      agora - ultimaTentativaWiFi >= INTERVALO_RECONEXAO_WIFI_MS) {
    Serial.println("Wi-Fi indisponivel. Nova tentativa automatica...");
    WiFi.begin(WIFI_SSID, WIFI_PASSWORD, WIFI_CANAL);
    wifiTentativaIniciada = true;
    ultimaTentativaWiFi = agora;
  }
}

void verificarRelogioNTP() {
  if (relogioSincronizado || WiFi.status() != WL_CONNECTED || !ntpConfigurado) {
    return;
  }

  const unsigned long agoraMillis = millis();
  if (ultimaVerificacaoNTP != 0 &&
      agoraMillis - ultimaVerificacaoNTP < INTERVALO_VERIFICACAO_NTP_MS) {
    return;
  }
  ultimaVerificacaoNTP = agoraMillis;

  const time_t agora = time(nullptr);
  if (agora >= 1700000000) {
    relogioSincronizado = true;
    Serial.println();
    Serial.println("Relogio NTP sincronizado.");
    Serial.print("Epoch UTC em segundos: ");
    Serial.println((unsigned long)agora);
  }
}

// =====================================================
// MQTT - RECEBER COMANDO DA BOMBA
// =====================================================

void receberComandoMQTT(char* topic, byte* payload, unsigned int length) {
  String mensagem;
  mensagem.reserve(length);
  for (unsigned int i = 0; i < length; i++) mensagem += (char)payload[i];
  mensagem.trim();

  Serial.println();
  Serial.println("================================");
  Serial.println(" COMANDO MQTT RECEBIDO");
  Serial.print("Topico: ");
  Serial.println(topic);
  Serial.print("Comando: ");
  Serial.println(mensagem);

  if (String(topic) == MQTT_BOMBA_TOPIC) {
    if (mensagem == "1") {
      digitalWrite(BOMBA_PIN, HIGH);
      Serial.println("BOMBA SIMULADA: ATIVADA");
    } else if (mensagem == "0") {
      digitalWrite(BOMBA_PIN, LOW);
      Serial.println("BOMBA SIMULADA: DESATIVADA");
    } else {
      Serial.println("Comando desconhecido para a bomba.");
    }
  }
  Serial.println("================================");
}

void manterMQTT() {
  if (WiFi.status() != WL_CONNECTED || mqttClient.connected()) return;

  const unsigned long agora = millis();
  if (mqttTentativaIniciada &&
      agora - ultimaTentativaMQTT < INTERVALO_RECONEXAO_MQTT_MS) {
    return;
  }

  mqttTentativaIniciada = true;
  ultimaTentativaMQTT = agora;

  Serial.println();
  Serial.println("================================");
  Serial.println(" CONEXAO MQTT");
  Serial.print("A ligar ao broker: ");
  Serial.println(MQTT_BROKER);
  Serial.print("Porta: ");
  Serial.println(MQTT_PORT);

  char clientID[48];
  const uint64_t chipID = ESP.getEfuseMac();
  snprintf(clientID, sizeof(clientID), "ESP32-IMETRO-%08X-%08X",
           (uint32_t)(chipID >> 32), (uint32_t)esp_random());

  if (mqttClient.connect(clientID)) {
    Serial.println("MQTT conectado com sucesso!");
    Serial.print("Topico de dados: ");
    Serial.println(MQTT_TOPIC);

    if (mqttClient.subscribe(MQTT_BOMBA_TOPIC)) {
      Serial.print("Subscrito no topico de comando: ");
      Serial.println(MQTT_BOMBA_TOPIC);
    } else {
      Serial.println("AVISO: falha ao subscrever o topico da bomba.");
    }
    Serial.println("================================");
  } else {
    Serial.print("Falha MQTT. Codigo: ");
    Serial.println(mqttClient.state());
    Serial.println("A sequencia automatica continuara. Nova tentativa em 5 segundos.");
  }
}

// =====================================================
// SEQUENCIA AUTOMATICA DE CENARIOS
// =====================================================

void iniciarCenario(size_t indice) {
  if (indice >= TOTAL_CENARIOS) return;

  indiceCenario = indice;
  inicioCenarioMs = millis();

  temperatura = cenarios[indice].temperatura;
  humidade = cenarios[indice].humidade;
  valorGas = cenarios[indice].gas;
  cenarioAtual = cenarios[indice].nome;

  if (cenarios[indice].duracaoMs == 0) {
    sequenciaConcluida = true;
  }

  Serial.println();
  Serial.println("================================");
  Serial.print("INICIO DO CENARIO: ");
  Serial.println(cenarioAtual);
  Serial.print("Temperatura simulada: ");
  Serial.println(temperatura, 1);
  Serial.print("Humidade simulada: ");
  Serial.println(humidade, 1);
  Serial.print("MQ-2 simulado: ");
  Serial.println(valorGas);

  if (cenarios[indice].duracaoMs == 0) {
    Serial.println("Estado final permanente ate reiniciar a simulacao.");
  } else {
    Serial.println("Duracao desta fase: 30 segundos.");
  }
  Serial.println("Botao GPIO 33 permanece ativo.");
  Serial.println("================================");
}

void atualizarSequenciaAutomatica() {
  if (sequenciaConcluida) return;

  const unsigned long duracao = cenarios[indiceCenario].duracaoMs;
  if (duracao == 0) {
    sequenciaConcluida = true;
    return;
  }

  if (millis() - inicioCenarioMs >= duracao) {
    if (indiceCenario + 1 < TOTAL_CENARIOS) {
      iniciarCenario(indiceCenario + 1);
    } else {
      sequenciaConcluida = true;
    }
  }
}

// =====================================================
// BOTAO, CLASSIFICACAO E TEMPO DE DETECCAO
// =====================================================

void atualizarTempoDeteccao() {
  const bool criticoAtual = (estado == "ALERTA" || estado == "PERIGO");
  const bool criticoAnterior = (estadoAnterior == "ALERTA" || estadoAnterior == "PERIGO");

  if (criticoAtual && !criticoAnterior) {
    instanteDeteccaoMillis = millis();
    timestampDeteccaoMs = obterTimestampEpochMs();

    Serial.println();
    Serial.println("******** DETECCAO / ALTERACAO CRITICA ********");
    Serial.print("Cenario: ");
    Serial.println(cenarioAtual);
    Serial.print("Estado detetado: ");
    Serial.println(estado);
    if (timestampDeteccaoMs > 0) {
      Serial.print("Timestamp de deteccao UTC (ms): ");
      Serial.println(timestampParaTexto(timestampDeteccaoMs));
    } else {
      Serial.println("Timestamp UTC indisponivel: NTP nao sincronizado.");
    }
    Serial.println("**********************************************");
  }

  // Se NTP sincronizar depois do inicio do episodio, estimar o
  // instante inicial usando o relogio monotonicamente crescente millis().
  if (criticoAtual && timestampDeteccaoMs == 0 &&
      instanteDeteccaoMillis != 0 && relogioSincronizado) {
    const uint64_t agoraEpoch = obterTimestampEpochMs();
    const uint32_t decorrido = millis() - instanteDeteccaoMillis;
    if (agoraEpoch > decorrido) {
      timestampDeteccaoMs = agoraEpoch - decorrido;
      Serial.println("Timestamp de deteccao recuperado apos sincronizacao NTP.");
    }
  }

  if (!criticoAtual) {
    timestampDeteccaoMs = 0;
    instanteDeteccaoMillis = 0;
  }

  if (estado != estadoAnterior) {
    Serial.print("Mudanca de estado: ");
    Serial.print(estadoAnterior);
    Serial.print(" -> ");
    Serial.println(estado);
  }

  estadoAnterior = estado;
}

void lerBotaoEClassificar() {
  const uint32_t inicioAquisicao = millis();

  // Temperatura, humidade e gas sao determinados pelo cenario automatico.
  // O botao e a unica entrada manual.
  chamaDetectada = (digitalRead(CHAMA_PIN) == LOW);

  if (chamaDetectada) {
    estado = "PERIGO";
  } else if (temperatura >= LIMITE_TEMPERATURA || valorGas >= LIMITE_GAS) {
    estado = "ALERTA";
  } else {
    estado = "NORMAL";
  }

  tempoAquisicaoClassificacaoMs = millis() - inicioAquisicao;
  atualizarTempoDeteccao();
}

// =====================================================
// ATUADORES LOCAIS
// =====================================================

void atualizarAtuadores() {
  if (estado == "NORMAL") {
    digitalWrite(LED_VERDE, HIGH);
    digitalWrite(LED_AMARELO, LOW);
    digitalWrite(LED_VERMELHO, LOW);
    digitalWrite(BUZZER_PIN, LOW);
  } else if (estado == "ALERTA") {
    digitalWrite(LED_VERDE, LOW);
    digitalWrite(LED_AMARELO, HIGH);
    digitalWrite(LED_VERMELHO, LOW);
    digitalWrite(BUZZER_PIN, HIGH);
  } else if (estado == "PERIGO") {
    digitalWrite(LED_VERDE, LOW);
    digitalWrite(LED_AMARELO, LOW);
    digitalWrite(LED_VERMELHO, HIGH);
    digitalWrite(BUZZER_PIN, HIGH);
  }
}

// =====================================================
// OLED
// =====================================================

void mostrarOLED() {
  if (!oledDisponivel) return;

  display.clearDisplay();
  display.setTextColor(SSD1306_WHITE);
  display.setTextSize(1);

  display.setCursor(0, 0);
  display.println("SISTEMA IMETRO - AUTO");
  display.drawLine(0, 10, 127, 10, SSD1306_WHITE);

  display.setCursor(0, 13);
  display.print("Temp: ");
  display.print(temperatura, 1);
  display.println(" C");

  display.setCursor(0, 23);
  display.print("Hum: ");
  display.print(humidade, 1);
  display.println(" %");

  display.setCursor(0, 33);
  display.print("MQ-2: ");
  display.println(valorGas);

  display.setCursor(0, 43);
  display.print("Chama: ");
  display.println(chamaDetectada ? "DETECTADA" : "NAO");

  display.setCursor(0, 54);
  display.print("Estado: ");
  display.print(estado);
  display.display();
}

// =====================================================
// PUBLICAR JSON MQTT
// =====================================================

void publicarMQTT() {
  if (!mqttClient.connected()) {
    Serial.println("AVISO MQTT: sem ligacao; leitura nao publicada.");
    return;
  }

  const uint64_t timestampPublicacaoMs = obterTimestampEpochMs();
  const bool episodioCritico = (estado == "ALERTA" || estado == "PERIGO");
  const uint32_t tempoDesdeDeteccaoMs =
      (episodioCritico && instanteDeteccaoMillis != 0)
          ? millis() - instanteDeteccaoMillis
          : 0;

  String mensagem;
  mensagem.reserve(440);
  mensagem = "{";
  mensagem += "\"temperatura\":" + String(temperatura, 1);
  mensagem += ",\"humidade\":" + String(humidade, 1);
  mensagem += ",\"gas\":" + String(valorGas);
  mensagem += ",\"chama\":" + String(chamaDetectada ? 1 : 0);
  mensagem += ",\"estado\":\"" + estado + "\"";
  mensagem += ",\"cenario_simulado\":\"" + cenarioAtual + "\"";
  mensagem += ",\"origem_dados\":\"SIMULACAO_AUTOMATICA_WOKWI\"";

  mensagem += ",\"timestamp_deteccao_ms\":";
  mensagem += (episodioCritico && timestampDeteccaoMs > 0)
                  ? timestampParaTexto(timestampDeteccaoMs)
                  : String("null");

  mensagem += ",\"timestamp_publicacao_ms\":";
  mensagem += (timestampPublicacaoMs > 0)
                  ? timestampParaTexto(timestampPublicacaoMs)
                  : String("null");

  mensagem += ",\"tempo_desde_deteccao_ms\":";
  mensagem += episodioCritico ? String(tempoDesdeDeteccaoMs) : String("null");

  mensagem += ",\"tempo_aquisicao_classificacao_ms\":";
  mensagem += String(tempoAquisicaoClassificacaoMs);

  mensagem += ",\"relogio_sincronizado\":";
  mensagem += (relogioSincronizado && timestampPublicacaoMs > 0)
                  ? String("true")
                  : String("false");
  mensagem += "}";

  Serial.println();
  Serial.println("PUBLICANDO MQTT:");
  Serial.println(mensagem);
  Serial.print("Cenario simulado: ");
  Serial.println(cenarioAtual);
  Serial.print("Tamanho JSON (bytes): ");
  Serial.println(mensagem.length());

  if (episodioCritico) {
    Serial.print("Tempo desde a deteccao (ms): ");
    Serial.println(tempoDesdeDeteccaoMs);
  }

  if (mqttClient.publish(MQTT_TOPIC, mensagem.c_str())) {
    Serial.println("Mensagem MQTT publicada com sucesso.");
    ultimaPublicacaoMs = millis();
    ultimoEstadoPublicado = estado;
    ultimaChamaPublicada = chamaDetectada;
    ultimoCenarioPublicado = cenarioAtual;
  } else {
    Serial.println("ERRO ao publicar MQTT!");
    Serial.print("Estado do cliente MQTT: ");
    Serial.println(mqttClient.state());
  }
}

void publicarQuandoNecessario() {
  if (!mqttClient.connected()) return;

  const bool houveAlteracao =
      estado != ultimoEstadoPublicado ||
      chamaDetectada != ultimaChamaPublicada ||
      cenarioAtual != ultimoCenarioPublicado;

  const bool intervaloCumprido =
      ultimaPublicacaoMs == 0 ||
      millis() - ultimaPublicacaoMs >= INTERVALO_PUBLICACAO_MS;

  if (houveAlteracao || intervaloCumprido) {
    publicarMQTT();
  }
}

// =====================================================
// SETUP
// =====================================================

void setup() {
  Serial.begin(115200);
  delay(200);

  dht.begin(); // Biblioteca inicializada; sensores analogicos/ambientais sao simulados pelo cenario.

  pinMode(CHAMA_PIN, INPUT_PULLUP);
  pinMode(LED_VERDE, OUTPUT);
  pinMode(LED_AMARELO, OUTPUT);
  pinMode(LED_VERMELHO, OUTPUT);
  pinMode(BUZZER_PIN, OUTPUT);
  pinMode(BOMBA_PIN, OUTPUT);

  digitalWrite(LED_VERDE, LOW);
  digitalWrite(LED_AMARELO, LOW);
  digitalWrite(LED_VERMELHO, LOW);
  digitalWrite(BUZZER_PIN, LOW);
  digitalWrite(BOMBA_PIN, LOW);

  Wire.begin(21, 22);
  oledDisponivel = display.begin(SSD1306_SWITCHCAPVCC, OLED_ADDRESS);

  if (!oledDisponivel) {
    Serial.println("AVISO: OLED nao encontrado. O restante do sistema continuara.");
  } else {
    display.clearDisplay();
    display.setTextColor(SSD1306_WHITE);
    display.setTextSize(1);
    display.setCursor(10, 10);
    display.println("SISTEMA DE");
    display.setCursor(10, 25);
    display.println("MONITORIZACAO");
    display.setCursor(10, 40);
    display.println("IMETRO");
    display.display();
  }

  Serial.println();
  Serial.println("================================");
  Serial.println(" SISTEMA IMETRO - SIMULACAO AUTOMATICA");
  Serial.println("================================");
  Serial.println("Temperatura, humidade e MQ-2: valores automaticos.");
  Serial.println("Botao GPIO 33: unica intervencao manual (chama).");

  mqttClient.setServer(MQTT_BROKER, MQTT_PORT);
  mqttClient.setCallback(receberComandoMQTT);
  mqttClient.setSocketTimeout(2);
  mqttClient.setKeepAlive(30);
  if (mqttClient.setBufferSize(512)) {
    Serial.println("Buffer MQTT configurado: 512 bytes.");
  } else {
    Serial.println("AVISO: nao foi possivel configurar o buffer MQTT.");
  }

  iniciarWiFi();
  iniciarCenario(0);

  Serial.println();
  Serial.println("================================");
  Serial.println(" SEQUENCIA AUTOMATICA INICIADA");
  Serial.println("Cada fase dura 30 segundos.");
  Serial.println("Publicacao MQTT a cada 5 segundos ou quando ha alteracao.");
  Serial.println("O botao de chama permanece ativo em todas as fases.");
  Serial.println("Depois da sequencia, o sistema permanece em NORMAL.");
  Serial.println("================================");
}

// =====================================================
// LOOP PRINCIPAL - NAO BLOQUEANTE
// =====================================================

void loop() {
  manterWiFi();
  verificarRelogioNTP();
  manterMQTT();

  if (mqttClient.connected()) {
    mqttClient.loop();
  }

  atualizarSequenciaAutomatica();
  lerBotaoEClassificar();
  atualizarAtuadores();
  publicarQuandoNecessario();

  if (millis() - ultimaAtualizacaoOLED >= INTERVALO_OLED_MS) {
    mostrarOLED();
    ultimaAtualizacaoOLED = millis();
  }

  delay(10);
}
