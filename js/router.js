import { auth } from "./auth.js";
import { Cerca } from "./view/Cerca.js";
import { Login } from "./view/Login.js";
import { Pubblica } from "./view/Pubblica.js";
import { I_miei_viaggi } from "./view/I-miei-viaggi.js";
import { DettaglioPassaggio } from "./view/DettaglioPassaggio.js";
import { NonTrovata } from "./view/NonTrovata.js";

const { createRouter, createWebHashHistory } = VueRouter;

export const router = createRouter({
    history: createWebHashHistory(),
    routes: [
        { path: "/", component: Cerca },
        { path: "/login", component: Login },
        { path: "/pubblica", component: Pubblica, meta: {requiresAuth:true} },
        { path: "/i-miei-viaggi", component: I_miei_viaggi, meta: {requiresAuth:true} },
        { path: "/passaggio/:id", component: DettaglioPassaggio, meta: {requiresAuth:true} },
        { path: "/:pathMatch(.*)*", component: NonTrovata }
    ]
});

router.beforeEach(to => {if (to.meta.requiresAuth && !auth.utente) return "/login"; });