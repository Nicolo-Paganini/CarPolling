import { router } from './router.js'
import { auth, ripristinaSessione, logout } from './auth.js'

try {
    await ripristinaSessione();
} catch (e) {
    console.error(e);
}

const app = Vue.createApp({
    data() { return {auth, error:''};},
    methods: {
        async esci() {
            try {
                await logout();
                await this.$router.push('/');
            } catch(e) {
                this.error = e.message;
            }
        }
    }

});

app.use(router);
app.mount('#app');
