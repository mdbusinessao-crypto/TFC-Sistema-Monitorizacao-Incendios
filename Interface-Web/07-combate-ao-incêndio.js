export default {

    data() {

        return {

            bombaAtiva: false,

            salasEmPerigo: []

        }

    },


    watch: {

        msg: {

            deep: true,

            handler(msg) {

                if (!msg || !msg.payload) {
                    return
                }


                this.bombaAtiva =
                    msg.payload.bomba === true


                this.salasEmPerigo =
                    Array.isArray(
                        msg.payload.salasEmPerigo
                    )
                    ?
                    msg.payload.salasEmPerigo.map(
                        sala => sala.nome
                    )
                    :
                    []

            }

        }

    }

}
