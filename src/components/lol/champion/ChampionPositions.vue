<script setup>
import { computed } from 'vue';
import { fmtInt, pct } from '@/services/lol/format';
import { ROLE_ICON } from '@/services/lol/roster';
const props = defineProps({ data: Object, position: String, source: String, rank: String });
defineEmits(['update:position']);
const titles = { TOP:'Top', JUNGLE:'Jungla', MIDDLE:'Mid', BOTTOM:'ADC', UTILITY:'Support' };
const options = computed(() => [
  ['', props.data], ...Object.entries(props.data.positions || {}).sort((a,b) => b[1].games-a[1].games)
]);
const kda = s => ((s.kills+s.assists)/Math.max(1,s.deaths)).toFixed(2).replace('.',',');
</script>

<template>
  <section class="positions" aria-label="Rendimiento por posición">
    <header><h2 class="disp">Rendimiento por posición</h2><span>{{source}}<template v-if="rank"> · {{rank}}</template></span></header>
    <div class="lanes">
      <button v-for="[key,s] in options" :key="key" type="button" :aria-pressed="position===key" @click="$emit('update:position',key)">
        <span><i v-if="key" class="pi" :class="'pi-'+ROLE_ICON[titles[key]]" aria-hidden="true"></i>{{titles[key] || 'Todas'}}</span>
        <b>{{pct(s.wins*100/s.games)}} <small>victorias</small></b>
        <small>{{fmtInt(s.games)}} partidas <span class="ratio">{{kda(s)}} KDA</span></small>
      </button>
    </div>
    <p>El rol filtra los enfrentamientos y las medias. Las builds globales se identifican por separado.</p>
  </section>
</template>

<style scoped>
.positions{margin:18px 0 0;padding:16px clamp(12px,2vw,24px);background:linear-gradient(115deg,#102531,#09121b 68%);border-block:1px solid #796639;color:#ede4cf}
header,button span{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
header{justify-content:space-between;margin-bottom:12px}
h2{font-size:20px;margin:0}
header span,small,p{color:#b4c5d0;font-size:12px}
.lanes{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(158px,100%),1fr));gap:7px}
button{text-align:left;display:grid;gap:6px;border:1px solid #334455;background:#0b1520;color:inherit;padding:12px;cursor:pointer;font:inherit}
button:hover,button:focus-visible{border-color:#d6b77c}
button[aria-pressed=true]{border-color:#6ecbcd;box-shadow:inset 0 -3px #68cfd0;background:#11303c}
button span{color:#e1c28d;font-weight:600}
b{font-size:22px;font-variant-numeric:tabular-nums}
small{font-weight:400}
button .ratio{display:inline-block;white-space:nowrap;color:#97c9cd}
p{margin:11px 0 0;line-height:1.55}
@media(max-width:540px){.lanes{grid-template-columns:repeat(2,minmax(0,1fr))}button{padding:9px}b{font-size:18px}}
</style>
