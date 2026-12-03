export default {
    data() {
        return {
            eventos: []
        }
    },

    watch: {
        msg: {
            deep: true,
            handler(msg) {
                if (msg && Array.isArray(msg.payload)) {
                    this.eventos = msg.payload
                }
            }
        }
    },

    methods: {
        formatarData(valor) {
            if (!valor) return "--"

            const data = new Date(valor)

            if (isNaN(data.getTime())) return "--"

            return data.toLocaleDateString("pt-PT")
        },

        formatarHora(valor) {
            if (!valor) return "--:--:--"

            const data = new Date(valor)

            if (isNaN(data.getTime())) return "--:--:--"

            return data.toLocaleTimeString("pt-PT", {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit"
            })
        },

        formatarTipo(tipo) {
            const nomes = {
                INCENDIO_DETECTADO: "Incêndio detetado",
                ALERTA_DETECTADO: "Alerta detetado",
                FALHA_SENSOR: "Falha de sensor",
                SITUACAO_NORMALIZADA: "Situação normalizada",
                ALTERACAO_ESTADO: "Alteração de estado"
            }

            return nomes[tipo] || tipo || "Evento"
        },

        iconeEvento(tipo) {
            if (tipo === "INCENDIO_DETECTADO") return "🔥"
            if (tipo === "ALERTA_DETECTADO") return "⚠"
            if (tipo === "FALHA_SENSOR") return "⚙"
            if (tipo === "SITUACAO_NORMALIZADA") return "✓"

            return "●"
        },

        classeEstado(evento) {
            if (evento.tipo === "INCENDIO_DETECTADO" ||
                evento.estado === "PERIGO") {
                return "danger"
            }

            if (evento.tipo === "FALHA_SENSOR") {
                return "offline"
            }

            if (evento.estado === "ALERTA" ||
                evento.tipo === "ALERTA_DETECTADO") {
                return "warning"
            }

            return "normal"
        },

        textoEstado(evento) {
            if (evento.tipo === "INCENDIO_DETECTADO" ||
                evento.estado === "PERIGO") {
                return "PERIGO"
            }

            if (evento.tipo === "FALHA_SENSOR") {
                return "FALHA"
            }

            if (evento.estado === "ALERTA" ||
                evento.tipo === "ALERTA_DETECTADO") {
                return "ALERTA"
            }

            return evento.estado || "REGISTADO"
        }
    }
}
