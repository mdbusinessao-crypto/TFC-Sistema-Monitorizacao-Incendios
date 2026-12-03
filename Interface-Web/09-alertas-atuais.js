export default {

    data() {
        return {
            salas: []
        }
    },


    /* =====================================
       CALCULAR ALERTAS ATIVOS
       ===================================== */

    computed: {

        alertas() {

            const resultados = [];

            for (const sala of this.salas) {

                if (!sala) {
                    continue;
                }

                const estado = String(
                    sala.estado || ""
                ).trim().toUpperCase();

                const conexao = String(
                    sala.conexao || "SEM DADOS"
                ).trim().toUpperCase();

                const chamaDetectada =
                    sala.chama === true ||
                    sala.chama === 1 ||
                    sala.chama === "1" ||
                    sala.chama === "true";

                /* -----------------------------
                   ALERTAS DE INCÊNDIO
                   ----------------------------- */

                if (
                    estado === "ALERTA" ||
                    estado === "PERIGO" ||
                    chamaDetectada
                ) {

                    resultados.push({
                        ...sala,
                        tipoAlerta: "incendio"
                    });
                }


                /* -----------------------------
                   FALHAS DE COMUNICAÇÃO
                   ----------------------------- */

                if (
                    conexao === "ATRASADA" ||
                    conexao === "OFFLINE"
                ) {

                    resultados.push({
                        ...sala,
                        tipoAlerta: "comunicacao",
                        conexao: conexao
                    });
                }

            }

            return resultados;
        }

    },


    /* =====================================
       RECEBER AS SALAS DO NODE-RED
       ===================================== */

    watch: {

        msg: {

            deep: true,

            handler(msg) {

                if (
                    msg &&
                    Array.isArray(msg.payload)
                ) {

                    this.salas = msg.payload;

                }

            }

        }

    },


    methods: {

        /* =====================================
           DESCRIÇÃO DO ALERTA
           ===================================== */

        descricaoAlerta(sala) {

            /* Alertas de comunicação */

            if (sala.tipoAlerta === "comunicacao") {

                if (sala.conexao === "OFFLINE") {

                    return "Sem comunicação recente com esta sala";

                }

                if (sala.conexao === "ATRASADA") {

                    return "A última leitura está atrasada";

                }

                return "Verificar comunicação da sala";
            }


            /* Alertas de incêndio */

            const chamaDetectada =
                sala.chama === true ||
                sala.chama === 1 ||
                sala.chama === "1" ||
                sala.chama === "true";

            if (chamaDetectada) {

                return "Chama detectada";

            }


            const estado = String(
                sala.estado || ""
            ).trim().toUpperCase();


            if (estado === "PERIGO") {

                return "Situação de perigo";

            }


            if (
                sala.gas !== null &&
                sala.gas !== undefined &&
                Number(sala.gas) >= 500
            ) {

                return "Nível de gás elevado";

            }


            if (
                sala.temperatura !== null &&
                sala.temperatura !== undefined &&
                Number(sala.temperatura) >= 60
            ) {

                return "Temperatura elevada";

            }


            return "Condição de alerta";

        },


        /* =====================================
           ÍCONE DO ALERTA
           ===================================== */

        iconeAlerta(sala) {

            if (sala.tipoAlerta === "comunicacao") {

                return "📡";

            }


            const chamaDetectada =
                sala.chama === true ||
                sala.chama === 1 ||
                sala.chama === "1" ||
                sala.chama === "true";

            const estado = String(
                sala.estado || ""
            ).trim().toUpperCase();


            if (
                estado === "PERIGO" ||
                chamaDetectada
            ) {

                return "🔥";

            }


            return "⚠";

        },


        /* =====================================
           CLASSE VISUAL DO ALERTA
           ===================================== */

        classeAlerta(sala) {

            /* Comunicação */

            if (sala.tipoAlerta === "comunicacao") {

                if (sala.conexao === "OFFLINE") {

                    return "danger";

                }

                return "warning";

            }


            /* Incêndio */

            const chamaDetectada =
                sala.chama === true ||
                sala.chama === 1 ||
                sala.chama === "1" ||
                sala.chama === "true";

            const estado = String(
                sala.estado || ""
            ).trim().toUpperCase();


            if (
                estado === "PERIGO" ||
                chamaDetectada
            ) {

                return "danger";

            }


            return "warning";

        },


        /* =====================================
           TEXTO DO ESTADO
           ===================================== */

        textoEstado(sala) {

            /* Comunicação */

            if (sala.tipoAlerta === "comunicacao") {

                if (sala.conexao === "OFFLINE") {

                    return "OFFLINE";

                }

                return "COMUNICAÇÃO ATRASADA";

            }


            /* Incêndio */

            const chamaDetectada =
                sala.chama === true ||
                sala.chama === 1 ||
                sala.chama === "1" ||
                sala.chama === "true";

            const estado = String(
                sala.estado || ""
            ).trim().toUpperCase();


            if (
                estado === "PERIGO" ||
                chamaDetectada
            ) {

                return "PERIGO";

            }


            if (estado === "ALERTA") {

                return "ALERTA";

            }


            return sala.estado || "REGISTADO";

        },


        /* =====================================
           FORMATAR HORA
           ===================================== */

        hora(dataHora) {

            if (!dataHora) {

                return "--:--:--";

            }


            const data = new Date(dataHora);


            if (isNaN(data.getTime())) {

                return "--:--:--";

            }


            return data.toLocaleTimeString(
                "pt-PT",
                {
                    hour: "2-digit",
                    minute: "2-digit",
                    second: "2-digit"
                }
            );

        }

    }

}
