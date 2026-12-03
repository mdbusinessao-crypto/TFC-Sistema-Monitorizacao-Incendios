export default {

    data() {

        return {

            sistemaEstado: "SEM DADOS",

            alertas: 0,

            incendios: 0

        }

    },

    watch: {

        msg: {

            deep: true,

            handler(msg) {

                if (!msg || !msg.payload) {
                    return
                }

                this.sistemaEstado =
                    msg.payload.sistemaEstado
                    || "SEM DADOS"

                this.alertas =
                    Number(
                        msg.payload.alertas || 0
                    )

                this.incendios =
                    Number(
                        msg.payload.incendios || 0
                    )
            }
        }
    }
}
