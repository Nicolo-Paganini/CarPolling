import { auth } from "./auth.js";
import { Cerca } from "./view/Cerca.js";
import { Login } from "./view/Login.js";
import { NonTrovata } from "./view/NonTrovata.js";

const { createRouter, createWebHashHistory } = VueRouter;

export const router = createRouter({
    history: createWebHashHistory(),
    routes: [
        { path: "/", component: Cerca },
        { path: "/login", component: Login},
        { path: "/:pathMatch(.*)*", component: NonTrovata }
    ]
});

router.beforeEach(to => {if (to.meta.requiresAuth && auth.utente) return "/login"; });