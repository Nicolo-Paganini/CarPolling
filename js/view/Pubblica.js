import { jsonOptions, richiestaAPI } from "../data.js";


export const Pubblica = {
    data() { return { errori: {}, partenza: "", data: "", ora: "", posti: "", ritrovo: "", note: "", successo: false}},
    methods: {
        async pubblica(){
            this.errori = {};
            this.successo = false;

            if (!this.partenza.trim()) this.errori.partenza = "Impostare un luogo di partenza.";
            if (!this.data.trim()) this.errori.data = "Impostare una data.";
            if (!this.ora.trim()) this.errori.ora = "Impostare un orario.";
            if (String(this.posti ?? "").trim() === "") this.errori.posti = "Impostare un numero di posti.";
            else {
                const n = Number(this.posti)
                if (!Number.isInteger(n) || n < 1 || n > 8) {
                    this.errori.posti = "Impostare il numero di posti da 1 a 8.";
                }
            }
            if (!this.ritrovo.trim()) this.errori.ritrovo = "Impostare un luogo di ritrovo.";
            if (Object.keys(this.errori).length) return;

            const dati = {
                partenza: this.partenza.trim(),
                data: this.data,
                ora: this.ora,
                posti: Number(this.posti),
                ritrovo: this.ritrovo.trim(),
                note: this.note.trim()
            }

            try {
                await richiestaAPI('passaggi', jsonOptions('POST', dati));
                this.partenza = this.data = this.ora = this.posti = this.ritrovo = this.note = "";
                this.successo = true;
            } catch (e) {
                this.errori.pubblica = e.message;
            }
        }
    },

    template: `
            <h2>Pubblica un passaggio</h2>
            <p>Condividi il tuo tragitto verso il Campus</p>
            <div class="narrow-card">
                <form action="#" method="post" @submit.prevent="pubblica" novalidate>
                    <ul>
                        <li>
                            <p v-if="errori.partenza" id="errore-partenza" class="errore" role="alert">{{ errori.partenza }}</p>
                            <label for="partenza">Partenza</label>
                            <input type="text" id="partenza" name="partenza" v-model="partenza" placeholder="[es. Bologna]"
                                autofocus required
                                :aria-invalid="!!errori.partenza"
                                :aria-describedby="errori.partenza ? 'errore-partenza' : undefined">
                        </li>
                        <li>
                            <p>Destinazione</p>
                            <p>Campus di Cesena</p>
                        </li>
                        <li>
                            <p v-if="errori.data" id="errore-data" class="errore" role="alert">{{ errori.data }}</p>
                            <label for="data">Data</label>
                            <input type="date" id="data" name="data" v-model="data" required
                                :aria-invalid="!!errori.data"
                                :aria-describedby="errori.data ? 'errore-data' : undefined">
                        </li>
                        <li>
                            <p v-if="errori.ora" id="errore-ora" class="errore" role="alert">{{ errori.ora }}</p>
                            <label for="ora">Ora</label>
                            <input type="time" id="ora" name="ora" v-model="ora" required
                                :aria-invalid="!!errori.ora"
                                :aria-describedby="errori.ora ? 'errore-ora' : undefined">
                        </li>
                        <li>
                            <p v-if="errori.posti" id="errore-posti" class="errore" role="alert">{{ errori.posti }}</p>
                            <label for="posti">Posti</label>
                            <input type="number" id="posti" name="posti" v-model="posti" min="1" max="8" placeholder="[...]" required
                                :aria-invalid="!!errori.posti"
                                :aria-describedby="errori.posti ? 'errore-posti' : undefined">
                        </li>
                        <li>
                            <p v-if="errori.ritrovo" id="errore-ritrovo" class="errore" role="alert">{{ errori.ritrovo }}</p>
                            <label for="ritrovo">Punto di ritrovo</label>
                            <input type="text" id="ritrovo" name="ritrovo" v-model="ritrovo" placeholder="[es. Stazione Centrale]" required
                                :aria-invalid="!!errori.ritrovo"
                                :aria-describedby="errori.ritrovo ? 'errore-ritrovo' : undefined">
                        </li>
                        <li>
                            <label for="note">Note (facoltativo)</label>
                            <textarea id="note" name="note" v-model="note" rows="4" placeholder="[es. Bagaglio piccolo]"></textarea>
                        </li>
                        <li>
                            <button class="primary-button" type="submit">Pubblica passaggio</button>
                        </li>
                    </ul>
                </form>
                <p v-if="errori.pubblica" class="errore" role="alert">{{ errori.pubblica }}</p>
                <p v-if="successo" class="conferma" role="status">Passaggio pubblicato.</p>
            </div>`
};
