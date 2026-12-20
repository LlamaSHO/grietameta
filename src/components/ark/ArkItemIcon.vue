<script setup>
import icons from './itemIcons.json'
defineProps({ entry: Object })
</script>

<template>
  <span class="ark-item" aria-hidden="true">
    <img v-if="icons[entry.id]" :src="'/images/ark/items/'+icons[entry.id]" loading="lazy" decoding="async" alt="">
    <span v-else>{{entry.nombre.slice(0,2).toUpperCase()}}</span>
  </span>
</template>

<style scoped>
.ark-item{display:grid;place-items:center;background:radial-gradient(ellipse at 42% 34%,#465745,#1b2b26);border:1px solid #827b60;box-shadow:inset 0 0 0 3px #ffffff12,0 1px 3px #35290733;border-radius:7px;width:50px;aspect-ratio:1;color:#f0e2ba;font:700 18px var(--hand)}
.ark-item img{width:90%;height:90%;object-fit:contain;filter:drop-shadow(0 2px 2px #0006)}
.panel > .ark-item{float:right;width:76px;margin:0 0 8px 10px}
</style>
