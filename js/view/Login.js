import { login } from "../auth.js";

export const Login = {
    data() { return { email: "", password: "", errori: {}, conferma: ""}; },
    methods: {
        async invia() {
            this.errori = {};
            this.conferma = "";

            if (!this.email.trim()) this.errori.email = "Email obbligatoria.";
            else if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.email.trim())) this.errori.email = "Inserisci un'email valida.";

            if (!this.password) this.errori.password = "Password obbligatoria.";
            else if (this.password.length < 8) this.errori.password = "La password deve contenere almeno 8 caratteri.";

            if (!Object.keys(this.errori).length) {
                try {
                    await login(this.email.trim(), this.password);
                    await this.$router.push('/');
                }
                catch(e) {
                    this.errori.login = e.message;
                }
            }
        }
    },

    template: `
            <h2>Accedi</h2>
            <p>Inserisci le tue credenziali per prenotare o pubblicare passaggi.</p>
            <div class="card" class="narrow-card">
                <h3>Login</h3>
                <form action="#" method="post" @submit.prevent="invia" novalidate>
                    <ul>
                        <li><label for="email">Email:</label></li>
                        <li><input type="email" id="email" name="email" autocomplete="email" 
                                placeholder="[es. studente@unibo.it]" v-model="email" 
                                :aria-invalid="!!errori.email" 
                                :aria-describedby="errori.email ? 'errore-email' : undefined">

                                <p v-if="errori.email" id="errore-email" 
                                    class="errore">{{ errori.email }}
                                </p>
                        </li>
                        <li><label for="password">Password:</label></li>
                        <li><input type="password" id="password" name="password" autocomplete="current-password" 
                                placeholder="[almeno 8 caratteri]" v-model="password" 
                                :aria-invalid="!!errori.password" 
                                :aria-describedby="errori.password ? 'errore-password' : undefined">

                                <p v-if="errori.password" id="errore-password" 
                                    class="errore">{{ errori.password }}
                                </p>
                        </li>
                        <li><input type="submit" value="Accedi"></li>
                    </ul>
                </form>
            </div>
        <p v-if="errori.login" class="errore" role="alert">{{ errori.login }}</p>
        <p v-if="conferma" class="conferma" role="status">{{ conferma }}</p>`

};
