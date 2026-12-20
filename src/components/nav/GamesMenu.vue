<template>
  <!-- Menú «Juegos» del nav (.gdd de Main.dc.html). Solo en escritorio: en
       móvil lo abre la barra inferior (MobileTabBar). -->
  <!-- Las tarjetas (y sus imágenes) se pintan la primera vez que se abre. -->
  <div class="gdd" @mouseenter="opened = true" @focusin="opened = true">
    <button type="button" class="gdd-b" aria-haspopup="true">
      {{ $t("games.menu") }}
      <svg class="chev" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9" /></svg>
    </button>
    <div class="gmenu">
      <div class="gm-h"><b>{{ $t("games.all") }}</b><span>{{ $t("games.count", { n: games.length, m: available }) }}</span></div>
      <div v-if="opened" class="gm-g">
        <template v-for="g in games" :key="g.slug">
          <RouterLink v-if="g.url" class="gm-t" :class="{ pkt: g.mon }" :to="g.url" :style="{ '--ga': g.accent }">
            <img v-if="!g.mon" class="bg" :src="g.img" alt="" loading="lazy" decoding="async">
            <img v-else class="mon" :src="g.img" alt="" loading="lazy" decoding="async">
            <span class="st">{{ $t("status." + statusKey(g)) }}</span>
            <b>{{ g.name }}</b>
            <small>{{ $t("gameSmall." + g.slug) }}</small>
          </RouterLink>
          <span v-else class="gm-t off" :style="{ '--ga': g.accent }" aria-disabled="true">
            <img class="bg" :src="g.img" alt="" loading="lazy" decoding="async">
            <span class="st">{{ $t("status." + statusKey(g)) }}</span>
            <b>{{ g.name }}</b>
            <small>{{ $t("gameSmall." + g.slug) }}</small>
          </span>
        </template>
      </div>
      <div class="gm-f"><span>{{ $t("games.missing") }}</span><RouterLink :to="{ path: '/contacto', query: { motivo: 'juego' } }">{{ $t("games.request") }}</RouterLink></div>
    </div>
  </div>
</template>

<script setup>
import { ref as menuRef } from "vue";
const opened = menuRef(false);
import { statusKey, useCatalog } from "./gamesCatalog";

const { games, available } = useCatalog();
</script>
