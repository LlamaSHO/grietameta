<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useRoute } from "vue-router";
import "@/assets/styles/games/ac.css";

const route = useRoute();
const open = ref(false);
const group = ref(null);
const trigger = ref(null);
const unity = "/assassins-creed/unity";
const sections = [
  // Títulos y textos en src/i18n (gnav.ac.<id>).
  "mapa",
  "historia",
  "actividades",
  "personajes",
];

watch(() => route.fullPath, () => { open.value = false; });
onMounted(() => document.addEventListener("pointerdown", closeOutside));
onBeforeUnmount(() => document.removeEventListener("pointerdown", closeOutside));

function closeOutside(event) {
  if (!group.value?.contains(event.target)) open.value = false;
}

function escape() {
  if (open.value) {
    open.value = false;
    trigger.value?.focus();
  }
}
</script>

<template>
  <RouterLink class="slink ac-saga-nav" exact-active-class="on" to="/assassins-creed">{{ $t("gnav.ac.saga") }}</RouterLink>
  <div ref="group" class="ac-nav-unity" @keydown.escape.stop="escape">
    <RouterLink class="slink" :class="{ on: route.path === unity }" :to="unity">{{ $t("gnav.ac.unity") }}</RouterLink>
    <button ref="trigger" class="ac-nav-toggle" type="button" :aria-label="$t('gnav.ac.unitySections')" :aria-expanded="open" aria-controls="ac-nav-sections" @click="open = !open">
      <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m4 6 4 4 4-4"/></svg>
    </button>
    <div v-show="open" id="ac-nav-sections" class="ac-nav-menu">
      <RouterLink v-for="id in sections" :key="id" :to="{ path: unity, hash: '#' + id }" @click="open = false">
        <b>{{ $t(`gnav.ac.${id}.title`) }}</b><small>{{ $t(`gnav.ac.${id}.text`) }}</small>
      </RouterLink>
      <RouterLink class="ac-nav-mobile" to="/assassins-creed#empezar" @click="open = false">{{ $t("gnav.ac.start") }}</RouterLink>
      <RouterLink class="ac-nav-mobile" to="/assassins-creed#novedades" @click="open = false">{{ $t("gnav.ac.news") }}</RouterLink>
    </div>
  </div>
  <RouterLink class="slink ac-nav-desktop" to="/assassins-creed#empezar">{{ $t("gnav.ac.start") }}</RouterLink>
  <RouterLink class="slink ac-nav-desktop" to="/assassins-creed#novedades">{{ $t("gnav.ac.news") }}</RouterLink>
</template>
