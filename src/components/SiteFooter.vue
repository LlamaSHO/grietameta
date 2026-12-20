<template>
  <!-- Footer común. Diseño: .foot de models/paginas/Main.dc.html. -->
  <footer class="foot">
    <div class="wrap">
      <div class="foot-top">
        <div class="foot-about">
          <RouterLink class="brand" to="/" :aria-label="$t('nav.home')">
            <GmMark :size="26" />
            <span class="gm-brand-name">GRIETA<span>META</span></span>
          </RouterLink>
          <p>{{ $t(noticeKey) }}</p>
        </div>

        <div class="foot-cols">
          <nav class="foot-col" :aria-label="$t('footer.games')">
            <h4>{{ $t("footer.games") }}</h4>
            <template v-for="g in games" :key="g.slug">
              <RouterLink v-if="g.url" :to="g.url">{{ g.name }}</RouterLink>
              <span v-else class="soon">{{ g.name }} · {{ $t("footer.soon") }}</span>
            </template>
          </nav>
          <nav class="foot-col" :aria-label="$t('footer.help')">
            <h4>{{ $t("footer.help") }}</h4>
            <RouterLink to="/contacto">{{ $t("footer.contact") }}</RouterLink>
            <RouterLink :to="{ path: '/contacto', query: { motivo: 'juego' } }">{{ $t("footer.requestGame") }}</RouterLink>
            <RouterLink :to="{ path: '/contacto', query: { motivo: 'error' } }">{{ $t("footer.reportBug") }}</RouterLink>
          </nav>
          <nav class="foot-col" :aria-label="$t('footer.legal')">
            <h4>{{ $t("footer.legal") }}</h4>
            <RouterLink to="/privacidad">{{ $t("footer.privacy") }}</RouterLink>
            <RouterLink to="/publicidad">{{ $t("footer.ads") }}</RouterLink>
          </nav>
        </div>
      </div>

      <div class="foot-bottom">{{ $t("footer.rights") }}</div>
    </div>
  </footer>
</template>

<script setup>
import { computed } from "vue";
import GmMark from "@/components/brand/GmMark.vue";
import { useCatalog } from "@/components/nav/gamesCatalog";

const props = defineProps({ gameSlug: { type: String, default: null } });

// Aviso legal según el juego de la página (textos en src/i18n: footer.notice.*).
const NOTICE_SLUGS = ["lol", "arc-raiders", "zelda-totk", "pokemon", "assassins-creed", "cod-zombis", "ark"];
const noticeKey = computed(() => "footer.notice." + (NOTICE_SLUGS.includes(props.gameSlug) ? props.gameSlug : "default"));

const { games } = useCatalog();
</script>

<style scoped>
.foot {
  /* Capa propia: algunos juegos (CoD) ponen un fondo fijo a pantalla completa
     dentro de un contexto de apilamiento que, si no, se pinta encima del pie. */
  position: relative;
  z-index: 1;
  margin-top: 72px;
  border-top: 1px solid rgba(255, 255, 255, 0.07);
  padding: 48px 0 40px;
  font-size: 13.5px;
  color: var(--ink-mute);
  background: var(--bg);
}
.foot-top {
  display: flex;
  justify-content: space-between;
  gap: 40px;
  flex-wrap: wrap;
}
.foot-about {
  max-width: 400px;
}
.foot-about p {
  margin: 12px 0 0;
  line-height: 1.7;
}
.brand {
  display: inline-flex;
  align-items: center;
  gap: 11px;
  color: var(--ink);
  text-decoration: none;
}
.foot-cols {
  display: flex;
  gap: 64px;
  flex-wrap: wrap;
}
.foot-col {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.foot-col h4 {
  margin: 0 0 6px;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--ink);
}
.foot-col a {
  color: #A0A8B4;
  text-decoration: none;
  transition: color 0.2s;
}
.foot-col .soon {
  color: #6F7885;
}
.foot-col a:hover {
  color: var(--gold-hi);
}
.foot-bottom {
  margin-top: 40px;
  padding-top: 22px;
  border-top: 1px solid rgba(255, 255, 255, 0.06);
  font-size: 12.5px;
  color: var(--ink-faint);
}

@media (max-width: 860px) {
  .foot-cols {
    gap: 36px;
  }
}
</style>
