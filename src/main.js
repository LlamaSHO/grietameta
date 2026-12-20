import { createApp } from "vue";
import App from "./App.vue";
import router from "./router";
import { i18n } from "./i18n";
import { installLoadTracker } from "./services/loadTracker";
import { endSplash } from "./services/splash";

import "./assets/styles/base.css";
import "./assets/styles/games-nav.css";
import "./assets/styles/nav.css";

installLoadTracker();
createApp(App).use(router).use(i18n).mount("#app");
router.isReady().then(endSplash);
