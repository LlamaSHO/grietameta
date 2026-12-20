<script setup>
import { computed, ref, watch } from 'vue';
import { fmtInt, normalizeSearch, pct } from '@/services/lol/format';

const props = defineProps({
  history: Object, position: String, scope: String, rows: Array, summary: Boolean, loading: Boolean,
});
const search = ref('');
const role = ref('');
const order = ref('games');
const limit = ref(10);
const sample = computed(() => {
  const full = props.history?.ranks[props.scope];
  return props.position ? full?.positions?.[props.position] : full;
});
const roles = { TOP: 'Top', JUNGLE: 'Jungla', MIDDLE: 'Mid', BOTTOM: 'Bot', UTILITY: 'Soporte' };
const average = total => (total / sample.value.games).toFixed(1).replace('.', ',');
const filtered = computed(() => props.rows.filter(row =>
  (!role.value || row.role === role.value) && normalizeSearch(row.c.name).includes(normalizeSearch(search.value))
).sort((a,b) => order.value === 'games' ? b.games-a.games : order.value === 'high' ? b.wr-a.wr : a.wr-b.wr));
watch([search, role, order], () => { limit.value = 10; });
watch(() => props.rows, () => { role.value = ''; search.value = ''; limit.value = 10; });
</script>

<template>
  <section class="history card">
    <h3 class="disp">{{ summary ? 'Medias por partida' : 'Rivales por posición' }}</h3>
    <p v-if="loading" role="status">Cargando histórico…</p>
    <p v-else-if="!history">No hay histórico disponible para este campeón.</p>
    <template v-else>
      <p class="period">{{history.patch ? 'Parche '+history.patch : 'Muestra histórica'}} · {{roles[position] || 'Todas las posiciones'}}</p>
      <p v-if="!sample">Sin partidas para este rango. Selecciona «Todos» para ver el histórico de Platino en adelante.</p>
      <template v-else-if="summary">
        <dl>
          <div v-for="[label,value] in [['Partidas',fmtInt(sample.games)],['Victorias',fmtInt(sample.wins)],['Winrate',pct(100*sample.wins/sample.games)],['Asesinatos',average(sample.kills)],['Muertes',average(sample.deaths)],['Asistencias',average(sample.assists)]]" :key="label">
            <dt>{{ label }}</dt><dd>{{ value }}</dd>
          </div>
        </dl>
      </template>
      <template v-else>
        <p>Victorias de equipo frente a cada rival en la misma posición. Mínimo de {{history.minimum}} partidas por cruce.</p>
        <div v-if="rows.length" class="controls">
          <input v-model="search" type="search" aria-label="Buscar rival" placeholder="Buscar rival…">
          <select v-if="!position" v-model="role" aria-label="Posición">
            <option value="">Todas las posiciones</option>
            <option v-for="r in new Set(rows.map(row=>row.role))" :key="r" :value="r">{{roles[r]}}</option>
          </select>
          <select v-model="order" aria-label="Ordenar cruces">
            <option value="games">Más partidas</option><option value="high">Mayor % de victorias</option><option value="low">Menor % de victorias</option>
          </select>
        </div>
        <p v-if="!filtered.length">{{ rows.length ? 'Sin coincidencias.' : 'Ningún cruce alcanza el mínimo en este rango.' }}</p>
        <RouterLink v-for="row in filtered.slice(0,limit)" :key="row.c.id+row.role" class="opponent"
          :to="{ name:'lol-champion', params:{ id:row.c.ddId } }">
          <img :src="row.c.icon" loading="lazy" alt="" width="38" height="38">
          <span>{{row.c.name}}<small>{{roles[row.role]}}</small></span>
          <span class="meter"><i :style="{width:row.wr+'%'}"></i></span>
          <b>{{pct(row.wr)}}<small>{{fmtInt(row.games)}} partidas</small></b>
        </RouterLink>
        <button v-if="filtered.length > limit" type="button" class="btn-gold" @click="limit+=10">Ver más cruces</button>
      </template>
    </template>
  </section>
</template>

<style scoped>
.history{padding:clamp(12px,3vw,24px);color:#e9dfca;min-width:0}
h3{margin:0 0 12px;font-size:21px}
p,small{font-size:13px;color:#b1bfcb;line-height:1.55;margin:5px 0}
.period{color:#e2c689}
.controls{display:flex;flex-wrap:wrap;gap:8px;margin:18px 0}
input,select{flex:1 1 155px;min-width:0;background:#091622;border:1px solid #495660;color:inherit;padding:10px;font:inherit;font-size:14px}
.opponent{display:grid;grid-template-columns:38px minmax(0,1fr) 24% auto;align-items:center;gap:12px;padding:10px 0;border-top:1px solid #263948;color:inherit;text-decoration:none}
.opponent:hover,.opponent:focus-visible{background:#10303b}
.opponent span{overflow-wrap:anywhere}
.opponent b{text-align:right;font-variant-numeric:tabular-nums}
small{display:block;margin:0;font-weight:400;font-size:12px}
.meter{background:linear-gradient(90deg,#323d49 49%,#a7b3b9 49% 51%,#323d49 51%);height:5px}
i{display:block;background:#55c7c7;height:100%}
dl{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(126px,100%),1fr));gap:18px;border-block:1px solid #344550;padding:18px 0}
dt{color:#b1bfcb;font-size:13px}
dd{margin:4px 0 0;font-size:23px}
@media(max-width:600px){.meter{display:none}.opponent{grid-template-columns:38px 1fr auto;gap:8px;font-size:14px}}
</style>
