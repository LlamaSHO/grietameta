<template>
  <!-- Barra de Pokémon (diseño: .sub de Pokemon*.dc.html): Inicio · Regiones ·
       Pokédex · Tabla de tipos · Habilidades y movimientos · Competitivo ·
       Mecánicas. El chip con el logo lo pone SiteNav; los estilos están en
       assets/styles/games/pokemon.css. Los mega-menús se ocultan en móvil
       (nav.css), donde se navega con los enlaces. -->
  <RouterLink class="slink sl-home" :class="{ on: path === '/pokemon' }" to="/pokemon">{{ $t("gnav.home") }}</RouterLink>

  <div class="dd">
    <RouterLink class="slink sl-reg" :class="{ on: path.startsWith('/pokemon/kanto') }" to="/pokemon/kanto" aria-haspopup="true">
      {{ $t("gnav.pokemon.regions") }} <svg class="chev" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9" /></svg>
    </RouterLink>
    <div class="menu mega">
      <div class="rm">
        <template v-for="r in REGIONS" :key="r.name">
          <RouterLink v-if="r.to" class="ro" :to="r.to" :style="{ '--c1': r.c1, '--c2': r.c2 }">
            <span class="art" :style="{ backgroundPosition: r.pos }"></span><small>{{ r.gen }}</small><b>{{ r.nameKey ? $t(r.nameKey) : r.name }}</b><span>{{ $t("gnav.pokemon.region." + r.key) }}</span>
          </RouterLink>
          <span v-else class="ro off" :style="{ '--c1': r.c1, '--c2': r.c2 }">
            <span v-if="r.pos" class="art" :style="{ backgroundPosition: r.pos }"></span><small>{{ r.gen }}</small><b>{{ r.nameKey ? $t(r.nameKey) : r.name }}</b><span>{{ $t("gnav.pokemon.region." + r.key) }}</span>
          </span>
        </template>
        <div class="rm-f"><span>{{ $t("gnav.pokemon.regionsFoot") }}</span><RouterLink to="/pokemon#regiones">{{ $t("gnav.pokemon.allRegions") }}</RouterLink></div>
      </div>
    </div>
  </div>

  <RouterLink class="slink sl-dex" :class="{ on: path === '/pokemon/pokedex' }" to="/pokemon/pokedex">{{ $t("gnav.pokemon.dex") }}</RouterLink>
  <RouterLink class="slink sl-tipos" :class="{ on: path === '/pokemon/tipos' }" to="/pokemon/tipos">{{ $t("gnav.pokemon.types") }}</RouterLink>
  <RouterLink class="slink sl-hab" :class="{ on: path === '/pokemon/habilidades' }" to="/pokemon/habilidades">{{ $t("gnav.pokemon.abilities") }}</RouterLink>

  <div class="dd">
    <RouterLink class="slink sl-comp" :class="{ on: path.startsWith('/pokemon/competitivo') }" to="/pokemon/competitivo" aria-haspopup="true">
      {{ $t("gnav.pokemon.competitive") }} <svg class="chev" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9" /></svg>
    </RouterLink>
    <div class="menu mega">
      <div class="gl cm">
        <RouterLink class="gi" to="/pokemon/competitivo"><span class="cmi c1">VGC</span><span><b>Pokémon Champions <em>{{ $t("gnav.pokemon.official") }}</em></b><span>{{ $t("gnav.pokemon.champions") }}</span></span></RouterLink>
        <RouterLink class="gi" to="/pokemon/competitivo/showdown"><span class="cmi c2">PS</span><span><b>Pokémon Showdown <em class="nof">{{ $t("gnav.pokemon.simulator") }}</em></b><span>{{ $t("gnav.pokemon.showdown") }}</span></span></RouterLink>
        <RouterLink class="gi" to="/pokemon/competitivo/equipo"><span class="cmi c3">+6</span><span><b>{{ $t("gnav.pokemon.team") }}</b><span>{{ $t("gnav.pokemon.teamText") }}</span></span></RouterLink>
      </div>
    </div>
  </div>

  <div class="dd">
    <RouterLink class="slink sl-mec" :class="{ on: path === '/pokemon/mecanicas' }" to="/pokemon/mecanicas" aria-haspopup="true">
      {{ $t("gnav.pokemon.mechanics") }} <svg class="chev" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9" /></svg>
    </RouterLink>
    <div class="menu mega">
      <div class="gl">
        <RouterLink class="gi" to="/pokemon/mecanicas#mega"><span class="mci mc-mega" aria-hidden="true">M</span><span><b>{{ $t("gnav.pokemon.mega") }}</b><span>{{ $t("gnav.pokemon.megaText") }}</span></span></RouterLink>
        <RouterLink class="gi" to="/pokemon/mecanicas#z"><span class="mci mc-z" aria-hidden="true">Z</span><span><b>{{ $t("gnav.pokemon.z") }}</b><span>{{ $t("gnav.pokemon.zText") }}</span></span></RouterLink>
        <RouterLink class="gi" to="/pokemon/mecanicas#dinamax"><span class="mci mc-dx" aria-hidden="true">G</span><span><b>{{ $t("gnav.pokemon.dmax") }}</b><span>{{ $t("gnav.pokemon.dmaxText") }}</span></span></RouterLink>
        <RouterLink class="gi" to="/pokemon/mecanicas#tera"><span class="mci mc-tera" aria-hidden="true">T</span><span><b>{{ $t("gnav.pokemon.tera") }}</b><span>{{ $t("gnav.pokemon.teraText") }}</span></span></RouterLink>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from "vue";
import { useRoute } from "vue-router";
import "@/assets/styles/games/pokemon.css";

const route = useRoute();
const path = computed(() => route.path.replace(/\/$/, "") || "/");

// Una sección por generación; solo Kanto tiene página por ahora. Los juegos
// de cada región están en src/i18n (gnav.pokemon.region.<key>).
const REGIONS = [
  { gen: "Gen I", name: "Kanto", key: "kanto", c1: "#E3350D", c2: "#FFB703", pos: "35.714% 0.000%", to: "/pokemon/kanto" },
  { gen: "Gen II", name: "Johto", key: "johto", c1: "#B8860B", c2: "#6C7A89", pos: "21.429% 71.429%" },
  { gen: "Gen III", name: "Hoenn", key: "hoenn", c1: "#B71C1C", c2: "#1E5BD8", pos: "78.571% 71.429%" },
  { gen: "Gen IV", name: "Sinnoh", key: "sinnoh", c1: "#4C6CC9", c2: "#D86FA0", pos: "0.000% 78.571%" },
  { gen: "Gen V", name: "Teselia", key: "teselia", nameKey: "gnav.pokemon.teselia", c1: "#3A3F47", c2: "#9AA3AD", pos: "28.571% 78.571%" },
  { gen: "Gen VI", name: "Kalos", key: "kalos", c1: "#2357B8", c2: "#C52F3A", pos: "71.429% 78.571%" },
  { gen: "Gen VII", name: "Alola", key: "alola", c1: "#E68A00", c2: "#6A4BD1", pos: "100.000% 78.571%" },
  { gen: "Gen VIII", name: "Galar", key: "galar", c1: "#0C8CCB", c2: "#C8106E", pos: "28.571% 85.714%" },
  { gen: "Gen IX", name: "Paldea", key: "paldea", c1: "#C9302C", c2: "#6A35A6", pos: "100.000% 85.714%" },
  { gen: "Gen X", name: "¿?", key: "genx", c1: "#2BB3A3", c2: "#3567D6", pos: null },
];
</script>
