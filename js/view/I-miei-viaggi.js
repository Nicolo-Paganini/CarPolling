import { jsonOptions, richiestaAPI } from "../data.js";

export const I_miei_viaggi = {
    data() { return { prenotazioni: [], errori: {}, successo: "" }},
    methods: {
        async annullaPrenotazione(passaggio) {
            this.errori = {};
            this.succeso = "";
            try {
                await richiestaAPI('prenotazione', jsonOptions('DELETE', { idpassaggio: passaggio }) );
                this.prenotazioni = this.prenotazioni.filter(p => p.idpassaggio !== passaggio);
                this.successo = "Prenotazione annullata.";
            } catch (e) {
                this.errori.annulla = e.message;
            }
        }
    },
    async mounted() {
        this.errori = {};
        try {
            this.prenotazioni =  await richiestaAPI('prenotazione');
        } catch (e) {
            this.errori.caricamento = e.message;
        }
    },

    template: `
            <h2>I miei passaggi</h2>
            <p role="status">{{ successo }}</p>
            <p v-if="errori.annulla" class="errore" role="alert">{{ errori.annulla }}</p>
            <p v-if="errori.caricamento" class="errore" role="alert">{{ errori.caricamento }}</p>
            <p v-if="!prenotazioni.length">Nessuna prenotazione</p>
            <div class="narrow-card" v-if="prenotazioni" v-for="prenotazione in prenotazioni" :key="prenotazione.idpassaggio">
                <ul>
                    <li>
                        <h3>Prenotato</h3>
                        <p>{{ prenotazione.partenza }} → Cesena</p>
                        <p>{{ prenotazione.data }} - {{ prenotazione.ora }}</p>
                        <p>{{ prenotazione.ritrovo }}</p>
                        <p>{{ prenotazione.autista }}</p>
                        <router-link class="primary-button" :to="'/passaggio/' + prenotazione.idpassaggio">
                            Vedi Dettagli
                        </router-link>
                        <button class="annulla-button" @click="annullaPrenotazione(prenotazione.idpassaggio)">
                            Annulla prenotazione
                        </button>
                    </li>
                </ul>
            </div>`
};
