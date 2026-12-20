<template>
  <div class="app-shell" :data-zone="zone" @click="onLinkClick">
    <SiteNav :game-slug="gameSlug" />
    <main class="app-main">
      <RouterView />
    </main>
    <SiteFooter :game-slug="gameSlug" />
    <MobileTabBar />
    <GameLoaderHost />
  </div>
</template>

<script setup>
import { currentLink, visit, personalState, persistPersonal } from './components/home/personal';
import { computed, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import SiteNav from "@/components/nav/SiteNav.vue";
import SiteFooter from "@/components/SiteFooter.vue";
import MobileTabBar from "@/components/nav/MobileTabBar.vue";
import GameLoaderHost from "@/components/loaders/GameLoaderHost.vue";
import { GAME_NAVS } from "@/components/nav/games";

const route = useRoute();
const router = useRouter();
watch(() => route.meta.game && currentLink(route)?.url, url => {
  if (!url || personalState.value.privateMode) return;
  visit(personalState.value, url);
  persistPersonal();
}, { immediate: true });

// Juego de la página actual (meta.game en el router): decide la barra del
// juego en el nav, el aviso legal del footer y el acento de color (zona).
const gameSlug = computed(() => route.meta.game || null);
const zone = computed(() => GAME_NAVS[gameSlug.value]?.zone || "home");

// Las vistas migradas generan HTML con <a href="/..."> normales. Este
// manejador convierte esos clics en navegación del router (sin recargar la
// página). Los enlaces externos, a archivos, con target o con teclas
// modificadoras se dejan al navegador.
function onLinkClick(e) {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = e.target.closest("a[href]");
  if (!a || a.target || a.hasAttribute("download")) return;
  const url = new URL(a.href, window.location.href);
  if (url.origin !== window.location.origin || /\.[a-z0-9]+$/i.test(url.pathname)) return;
  if (url.pathname.startsWith("/api/")) return;
  if (url.pathname === window.location.pathname && url.hash) return; // ancla dentro de la misma vista
  e.preventDefault();
  router.push(url.pathname + url.search + url.hash);
}
</script>

<style scoped>
.app-shell {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  overflow-x: clip;
}
.app-main {
  flex: 1;
}
</style>
