export default {

    data() {

        return {
            time: "",
            date: "",
            timer: null
        }

    },

    methods: {

        updateClock() {

            const now = new Date()

            this.time =
                new Intl.DateTimeFormat(
                    "pt-PT",
                    {
                        hour: "2-digit",
                        minute: "2-digit",
                        second: "2-digit",
                        hour12: false
                    }
                ).format(now)

            this.date =
                new Intl.DateTimeFormat(
                    "pt-PT",
                    {
                        weekday: "long",
                        day: "2-digit",
                        month: "long",
                        year: "numeric"
                    }
                ).format(now)
        }
    },

    mounted() {

        this.updateClock()

        this.timer =
            setInterval(
                this.updateClock,
                1000
            )
    },

    unmounted() {

        clearInterval(this.timer)

    }

}
