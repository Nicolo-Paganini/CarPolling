

export const Cerca = {
    components: {},
    data() { return { partenza: "", data: "", passaggi: [] }},
    methods:{
        async cerca() {

        }
    },
    async mounted() {
        
    },

    template: `
            <div class="card">
            <h2>Trova un passaggio</h2>
                <form action="#" method="get" @submit.prevent="cerca" novalidate>
                    <ul>
                        <li><label for="partenza">Partenza</label>
                            <input type="text" id="partenza" name="partenza" placeholder="[es. Forlì]"
                                v-model="partenza">
                        </li>
                        <li><label for="data">Data</label>
                            <input type="date" id="data" name="data" v-model="data">
                        </li>
                        <li><input type="submit" value="Cerca"></li>
                    </ul>
                </form>
            </div>
            `

};
