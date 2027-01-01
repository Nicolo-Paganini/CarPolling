import { richiestaAPI, jsonOptions } from "../data.js";
import { auth } from "../auth.js";

export const DettaglioPassaggio = {
    data() { return { passaggio: null, successo: "", errori: {}, motivo: "" }; },
    methods: {
        async prenota() {
            if (!auth.utente) {
                this.$router.push('/login');
                return;
            }
            this.successo = "";
            this.errori = {};
            try {
                await richiestaAPI('prenotazione', jsonOptions('POST', { passaggio: this.$route.params.id }));
                this.successo = "Posto prenotato.";
                this.passaggio = await richiestaAPI('passaggi/' + this.$route.params.id);
            } catch (e) {
                this.errori.prenotazione = e.message;
            }
        },
        apriSegnalazione() {
            if (!auth.utente) {
                this.$router.push('/login');
                return;
            }
            this.motivo = "";
            this.successo = "";
            this.errori = {};
            this.$refs.popup.showModal();
        },
        async segnala() {
            if (!this.motivo.trim()) {
                this.errori.motivo = "Motivo mancante.";
                return;
            }
            try {
                await richiestaAPI('segnalazione', jsonOptions('POST', {
                    passaggio: this.$route.params.id,
                    motivo: this.motivo.trim()
                }));
                this.refs.popup.close()
                this.successo = "Segnalazione inviata.";
            } catch (e) {
                this.errori.motivo = e.message;
            }
        }
    },
    async mounted() {
        try {
            this.passaggio = await richiestaAPI('passaggi/' + this.$route.params.id);
        } catch (e) {
           this.errori.caricamento = e.message;
        }
    },

    template: `
            <p v-if="errori.caricamento" class="errore" role="alert">{{ errori.caricamento }}</p>

            <template v-if="passaggio">
                <h2>{{ passaggio.partenza }} → Cesena</h2>
                <p>{{ passaggio.data }} - {{ passaggio.ora.slice(0, 5) }}</p>
                
                <div class="narrow-card">
                    <p>{{ passaggio.posti_liberi }} posti disponibili</p>
                    <p>Punto di ritrovo:</p>
                    <p>{{ passaggio.ritrovo }}</p>
                    <p>Autista:</p>
                    <p>{{ passaggio.autista }}</p>
                    <p v-if="passaggio.note">Note dell'autista:</p>
                    <p v-if="passaggio.note">{{ passaggio.note }}</p>
                    <button v-if="passaggio.posti_liberi > 0" class="primary-button" @click="prenota">
                        Prenota il tuo posto
                    </button>
                    <p role="status">{{ successo }}</p>
                    <p v-if="errori.prenotazione" class="errore" role="alert">{{ errori.prenotazione }}</p>
                </div>

                <button type="button" class="segnala-button" @click="apriSegnalazione">Segnala questo viaggio</button>

                <dialog ref="popup" aria-labelledby="titolo-segnala">
                    <h3 id="titolo-segnala">Segnala il passaggio</h3>
                    <label for="motivo">Motivo</label>
                    <textarea id="motivo" v-model="motivo" maxlength="255" rows="4"></textarea>
                    <p v-if="errori.motivo" class="errore" role="alert">{{ errori.motivo }}</p>
                    <button type="button" class="primary-button" @click="segnala">Invia</button>
                    <button type="button" class="annulla-button" @click="$refs.popup.close()">Annulla</button>
                </dialog>
            </template>
        `

}
