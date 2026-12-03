export default {

    data() {
        return {
            salas: []
        }
    },

    watch: {

        msg: {
            deep: true,

            handler(msg) {
                if (msg && Array.isArray(msg.payload)) {
                    this.salas = msg.payload
                }
            }
        }

    },

    methods: {

        /* =====================================
           FORMATAR VALORES
           ===================================== */

        valor(valor, unidade) {

            if (valor === null || valor === undefined) {
                return "--"
            }

            return `${valor} ${unidade}`.trim()
        },


        /* =====================================
           TEXTO DO ESTADO DO INCÊNDIO
           ===================================== */

        textoEstado(estado) {

            if (!estado) {
                return "SEM DADOS"
            }

            return estado
        },


        /* =====================================
           ÚLTIMA ATUALIZAÇÃO
           ===================================== */

        ultimaAtualizacao(dataHora) {

            if (!dataHora) {
                return "Última atualização: --"
            }

            const data = new Date(dataHora)

            if (isNaN(data.getTime())) {
                return "Última atualização: --"
            }

            return "Última atualização: " +
                data.toLocaleTimeString("pt-PT", {
                    hour: "2-digit",
                    minute: "2-digit",
                    second: "2-digit"
                })
        },


        /* =====================================
           TEXTO DA COMUNICAÇÃO
           ===================================== */

        textoConexao(conexao) {

            if (conexao === "ONLINE") {
                return "ONLINE"
            }

            if (conexao === "ATRASADA") {
                return "COMUNICAÇÃO ATRASADA"
            }

            if (conexao === "OFFLINE") {
                return "OFFLINE"
            }

            return "SEM DADOS"
        },


        /* =====================================
           CLASSE VISUAL DA COMUNICAÇÃO
           ===================================== */

        conexaoClasse(conexao) {

            if (conexao === "ONLINE") {
                return "connection-online"
            }

            if (conexao === "ATRASADA") {
                return "connection-delayed"
            }

            if (conexao === "OFFLINE") {
                return "connection-offline"
            }

            return "connection-nodata"
        },


        /* =====================================
           ÍCONE DO ESTADO DO INCÊNDIO
           ===================================== */

        iconeEstado(estado) {

            if (estado === "PERIGO") {
                return "🔥"
            }

            if (estado === "ALERTA") {
                return "⚠"
            }

            if (estado === "ATENCAO") {
                return "●"
            }

            if (!estado) {
                return "○"
            }

            return "✓"
        },


        /* =====================================
           CLASSE VISUAL DO ESTADO DO INCÊNDIO
           ===================================== */

        estadoClasse(estado) {

            if (estado === "PERIGO") {
                return "danger"
            }

            if (estado === "ALERTA") {
                return "warning"
            }

            if (estado === "ATENCAO") {
                return "attention"
            }

            if (!estado) {
                return "nodata"
            }

            return "normal"
        }

    }
}
