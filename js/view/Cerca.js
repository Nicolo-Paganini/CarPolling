import { richiestaAPI } from '../data.js'

export const Cerca = {
    components: {},
    data() { return { partenza: "", data: "", passaggi: [], tratteFrequenti: [], 
                        errori: {}, cercato_tratte_freq: false, cercato: false};},
    methods:{
        async cerca() {
            this.errori = {};
            this.cercato = false;
            this.passaggi = [];

            if (!this.partenza.trim()) this.errori.partenza = "Impostare un luogo di partenza.";
            if (!this.data.trim()) this.errori.data = "Impostare una data.";
            if (Object.keys(this.errori).length) return;

            const parametri = new URLSearchParams({ partenza: this.partenza.trim(), data:this.data });
            try {
                this.passaggi = await richiestaAPI('passaggi?' + parametri);
                this.cercato = true;
            } catch (e) {
                this.errori.cerca = e.message;
            }
        },
        async scegliTratta(tratta) {
            this.errori = {};
            this.cercato = false;
            this.passaggi = [];
            this.partenza = tratta.partenza;
            this.data = "";
            try {
                this.passaggi = await richiestaAPI('passaggi?' + new URLSearchParams({ partenza: tratta.partenza, }));
                this.cercato = true;
            }
            catch (e) {
                this.errori.cerca = e.message;
            }
        }
    },
    async mounted() {
        try {
            this.tratteFrequenti = await richiestaAPI('tratte_frequenti');
        } catch (e) {
            console.error(e);
            this.tratteFrequenti = [];
        }
    },

    template: `
            <div class="card">
                <h2>Trova un passaggio</h2>
                    <form action="#" method="get" @submit.prevent="cerca" novalidate>
                        <ul>
                            <li>
                                <p v-if="errori.partenza" id="errore-partenza" class="errore" 
                                    role="alert">{{ errori.partenza }}
                                </p>
                                <label for="partenza">Partenza</label>
                                <input type="text" id="partenza" name="partenza" placeholder="[es. Forlì]"
                                    v-model="partenza" autofocus required
                                    :aria-invalid="!!errori.partenza" 
                                    :aria-describedby="errori.partenza ? 'errore-partenza' : undefined">
                            </li>
                            <li>
                                <p v-if="errori.data" id="errore-data" class="errore" 
                                    role="alert">{{ errori.data }}
                                </p>
                                <label for="data">Data</label>
                                <input type="date" id="data" name="data" v-model="data" required
                                :aria-invalid="!!errori.data" 
                                :aria-describedby="errori.data ? 'errore-data' : undefined">
                            </li>
                            <li><input type="submit" value="Cerca"></li>
                        </ul>
                    </form>
            </div>
            <div class="card">
                <h2>Tratte Frequenti</h2>
                    <ul class="tratteFrequenti">
                        <li v-for="tratta in tratteFrequenti" :key="tratta.idtratta">
                            <button type="button" class="btn-tratta" @click="scegliTratta(tratta)">
                                {{ tratta.partenza }} → Cesena
                            </button>
                        </li>
                    </ul>
            </div>
            <div class="card">
                <h2>Passaggi Disponibili</h2>
                <p v-if="errori.cerca" class="errore" role="alert">{{ errori.cerca }}</p>
                <p v-if="cercato && !passaggi.length" role="status">Nessun passaggio trovato.</p>
                    <ul>
                        <li v-for="p in passaggi" :key="p.idpassaggio">
                            <p>{{ p.partenza }} → Cesena</p>
                            <p>{{ p.data }} - {{ p.ritrovo }}</p>
                            <p>{{ p.posti_liberi }} posti disponibili</p>
                            <router-link class="secondary-button" :to="'/passaggio/' + p.idpassaggio">
                                Vedi Dettagli
                            </router-link>
                        </li>
                    </ul>
            </div>
            `

};
