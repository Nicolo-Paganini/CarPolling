import { richiestaAPI } from "../data.js";

export const I_miei_viaggi = {
    data() { return { prenotazioni: [], errori: {} }},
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
                    </li>
                </ul>
            </div>`
};
