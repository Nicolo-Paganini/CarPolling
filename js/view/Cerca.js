import { richiestaAPI } from '../data.js'

export const Cerca = {
    components: {},
    data() { return { partenza: "", data: "", passaggi: [], tratteFrequenti: [] }},
    methods:{
        async cerca() {

        },
        async scegliTratta(tratta) {
        this.partenza = tratta.partenza;
        await this.cerca();
        }
    },
    async mounted() {
        try {
            this.tratteFrequenti = await richiestaAPI('tratte_frequenti');
        } catch (e) {
            this.tratteFrequenti = [];
        }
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
            <div class="card">
            <h2>Tratte Frequenti</h2>
                <ul>
                    <li v-for="tratta in tratteFrequenti" :key="tratta.partenza + '-' + tratta.arrivo">
                        <button type="button" class="btn-tratta" @click="scegliTratta(tratta)">
                            <span class="tratta-rotta">{{ tratta.partenza }} -> {{ tratta.arrivo }}</span>
                            <span class="tratta-info">{{ tratta.posti }} posti - {{ tratta.giorno }}</span>
                        </button>
                    </li>
                </ul>
            </div>
            `

};
