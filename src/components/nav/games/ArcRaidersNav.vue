<template>
  <RouterLink class="slink arc-link" :class="{ on: route.name === 'arc' }" :to="{ name: 'arc' }">{{ $t("gnav.home") }}</RouterLink>

  <div ref="mapMenu" class="arc-dropdown" :data-open="menu === 'maps'" @mouseenter="hover('maps')" @mouseleave="leave('maps')">
    <button class="slink arc-link" :class="{ on: route.name === 'arc-map' }" type="button" :aria-expanded="menu === 'maps'" aria-controls="arc-nav-map-list" @click="toggle('maps')">
      {{ $t("gnav.maps") }}
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
    </button>
    <div id="arc-nav-map-list" v-show="menu === 'maps'" class="arc-mega arc-maps">
      <div class="mm">
        <RouterLink v-for="m in maps" :key="m.id" class="mo" :aria-current="route.name === 'arc-map' && route.params.mapa === m.id ? 'page' : undefined" :to="mapRoute(m.id)" @click="menu = ''">
          <span class="th"><img v-if="primed" :src="m.img" alt="" decoding="async"></span>
          <b>{{ m.name }}</b><span>{{ m.meta || m.sub }}</span>
        </RouterLink>
        <div class="mm-f">
          <span>{{ $t("gnav.arc.mapsFoot") }}</span>
          <RouterLink :to="{ name: 'arc-map', params: { mapa: '' } }" @click="menu = ''">{{ $t("gnav.arc.allMaps") }}</RouterLink>
        </div>
      </div>
    </div>
  </div>

  <RouterLink v-for="link in links" :key="link.name" class="slink arc-link" :class="{ on: route.name === link.name }" :to="{ name: link.name }">{{ $t(link.label) }}</RouterLink>

  <div ref="guideMenu" class="arc-dropdown" :data-open="menu === 'guides'" @mouseenter="hover('guides')" @mouseleave="leave('guides')">
    <button class="slink arc-link" type="button" :aria-expanded="menu === 'guides'" aria-controls="arc-nav-guide-list" @click="toggle('guides')">
      {{ $t("gnav.guides") }}
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
    </button>
    <div id="arc-nav-guide-list" v-show="menu === 'guides'" class="arc-mega arc-guides">
      <div class="gl">
        <RouterLink v-for="g in guides" :key="g.name" class="gi" :to="{ name: g.name }" @click="menu = ''">
          <b>{{ $t(g.key + ".title") }}</b><span>{{ $t(g.key + ".text") }}</span>
        </RouterLink>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useRoute } from "vue-router";
import { loadArcEnemies, loadArcQuests, summarizeMaps } from "@/components/arc/hub/arcData";
import { mapRoute } from "@/components/arc/lists/arcLabels";
import "@/assets/styles/games/arc.css";

const route = useRoute();
const menu = ref("");
let openedByHover = false;
const mapMenu = ref(null);
const guideMenu = ref(null);
const primed = ref(false);
const questsJson = ref(null);
const enemiesJson = ref(null);
const maps = computed(() => summarizeMaps(questsJson.value, enemiesJson.value));

const links = [
  { name: "arc-items", label: "gnav.arc.items" },
  { name: "arc-quests", label: "gnav.arc.quests" },
  { name: "arc-enemies", label: "gnav.arc.enemies" },
];
const guides = [
  { name: "arc-items", key: "gnav.arc.g1" },
  { name: "arc-quests", key: "gnav.arc.g2" },
  { name: "arc-enemies", key: "gnav.arc.g3" },
  { name: "arc-map", key: "gnav.arc.g4" },
];

const group = (id) => id === "maps" ? mapMenu.value : guideMenu.value;
const hoverDevice = () => matchMedia("(hover: hover) and (pointer: fine)").matches;
function hover(id) {
  if (!hoverDevice() || menu.value === id) return;
  openedByHover = true;
  menu.value = id;
}
function leave(id) {
  if (openedByHover && menu.value === id && !group(id)?.contains(document.activeElement)) menu.value = "";
}
function toggle(id) {
  menu.value = menu.value === id && !openedByHover ? "" : id;
  openedByHover = false;
}

watch(menu, (id) => {
  if (id !== "maps" || primed.value) return;
  primed.value = true;
  loadArcQuests().then((data) => { questsJson.value = data; }).catch(() => {});
  loadArcEnemies().then((data) => { enemiesJson.value = data; }).catch(() => {});
});

function onOutside(event) {
  if (menu.value && !group(menu.value)?.contains(event.target)) menu.value = "";
}
function onEscape(event) {
  if (event.key !== "Escape" || !menu.value) return;
  const button = group(menu.value)?.querySelector("button");
  menu.value = "";
  button?.focus();
  event.preventDefault();
}
async function revealActive() {
  await nextTick();
  const box = mapMenu.value?.parentElement;
  const active = box?.querySelector(".arc-link.on");
  if (!active || box.scrollWidth <= box.clientWidth) return;
  const bounds = box.getBoundingClientRect();
  const rect = active.getBoundingClientRect();
  if (rect.left < bounds.left || rect.right > bounds.right) box.scrollLeft += rect.left - bounds.left - 16;
}
watch(() => route.fullPath, () => { menu.value = ""; });
watch(() => route.name, revealActive);
onMounted(() => {
  revealActive();
  document.fonts?.ready.then(revealActive);
  document.addEventListener("pointerdown", onOutside);
  document.addEventListener("focusin", onOutside);
  document.addEventListener("keydown", onEscape, true);
});
onBeforeUnmount(() => {
  document.removeEventListener("pointerdown", onOutside);
  document.removeEventListener("focusin", onOutside);
  document.removeEventListener("keydown", onEscape, true);
});
</script>
