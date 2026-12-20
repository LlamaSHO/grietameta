<script setup>
import { CATALOG, statusKey } from "@/components/nav/gamesCatalog";
const game = CATALOG.find(item => item.slug === "ark");
import '@/assets/styles/games/ark.css';

const sections = [
  ['/ark','gnav.ark.cover','M2 19 10 5 15 13 18 9 23 19Z M7 11 10 13 12 10'],
  ['/ark/mi-primera-partida','gnav.ark.firstGame','M4 21 20 17M4 17 20 21M12 2C14 9 4 9 8 15Q12 18 16 15Q19 11 12 2Z'],
  ['/ark#mapas','gnav.maps','M2 5 9 2 15 5 22 2V19L15 22 9 19 2 22Z M9 2V19 M15 5V22'],
  ['/ark/criaturas','gnav.ark.creatures','M8 21Q10 14 2 7L9 10 12 2 14 10 22 6Q15 15 16 21L12 19Z'],
  ['/ark/engramas','gnav.ark.engrams','M12 2 22 7 12 12 2 7Z M2 12 12 17 22 12 M2 17 12 22 22 17'],
  ['/ark/recursos','gnav.ark.resources','M2 18 6 8 11 12 16 3 22 16 15 21Z M11 12 15 21 16 3'],
  ['/ark/guias','gnav.guides','M12 6Q6 2 2 4V19Q6 17 12 21Q17 17 22 19V4Q16 2 12 6V21'],
];
</script>

<template>
  <RouterLink v-for="[to,label,icon] in sections" :key="to" :to="to" class="slink"
    :class="{on:to===($route.path+($route.hash==='#mapas'?'#mapas':'')), 'first-game':label==='gnav.ark.firstGame'}" exact-active-class="ark-route">
    <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path :d="icon"/></svg>
    {{ $t(label) }}
  </RouterLink>
  <span class="ark-status">
    <span class="ark-ed">Survival Evolved</span>
    <span class="ark-wip" v-if="game.status === 'building'" :title="$t('gnav.ark.wipTitle')">{{ $t("status." + statusKey(game)) }}</span>
  </span>
</template>
