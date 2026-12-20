<script setup>
import { computed } from 'vue';
import { useGameData } from '@/composables/useGameData';
import ArkItemIcon from '@/components/ark/ArkItemIcon.vue';
import ArkCataloguePage from '@/components/ark/ArkCataloguePage.vue';
import ArkCatalogue from '@/components/ark/ArkCatalogue.vue';

const request = useGameData('/data/ark/engramas.json');
const ordered = computed(() => [...(request.data?.engramas || [])].sort((a,b) => (a.nivel ?? 999) - (b.nivel ?? 999)));
const categories = computed(() => [...new Set(request.data?.engramas.map(item => item.categoria))]);
const rank = { Imprescindible: 'rank-essential', Prescindible: 'rank-optional' };

// Solo ingredientes del catálogo con coincidencia inequívoca.
const resources = {
  "Wood": {
    "id": "re-001",
    "nombre": "Madera"
  },
  "Thatch": {
    "id": "re-002",
    "nombre": "Paja"
  },
  "Stone": {
    "id": "re-003",
    "nombre": "Piedra"
  },
  "Flint": {
    "id": "re-004",
    "nombre": "Pedernal"
  },
  "Fiber": {
    "id": "re-005",
    "nombre": "Fibra"
  },
  "Hide": {
    "id": "re-006",
    "nombre": "Cuero"
  },
  "Crystal": {
    "id": "re-010",
    "nombre": "Cristal"
  },
  "Oil": {
    "id": "re-012",
    "nombre": "Petróleo"
  },
  "Sparkpowder": {
    "id": "re-016",
    "nombre": "Polvo de chispa"
  },
  "Metal Ingot": {
    "id": "re-017",
    "nombre": "Lingote de metal"
  },
  "Cementing Paste": {
    "id": "re-018",
    "nombre": "Pasta de cemento"
  },
  "Polymer": {
    "id": "re-019",
    "nombre": "Polímero"
  },
  "Electronics": {
    "id": "re-020",
    "nombre": "Electrónica"
  },
  "Narcotic": {
    "id": "re-024",
    "nombre": "Narcótico"
  },
  "Narcoberry": {
    "id": "re-034",
    "nombre": "Narcoberry"
  }
};
</script>

<template>
  <ArkCataloguePage :request="request" image="superviviente" title="Engramas por" title-accent="nivel"
    summary="Invierte tus puntos en lo que cambia la partida: herramientas, monturas, fabricación y Tek."
    notice-title="Cómo leer la lista"
    notice="Filtra por nivel para planificar tus puntos. En Tek verás los jefes que lo desbloquean. Recetas y cultivos se consultan aparte.">
    <ArkCatalogue kind="engramas" :entries="ordered" :categories="categories">
      <template #row="{ entry }">
        <span class="row-main">
          <b>{{ entry.nombre }}</b>
          <small v-if="entry.nivel != null">Nivel {{ entry.nivel }} · {{ entry.nombreIngles && entry.nombreIngles !== entry.nombre ? entry.nombreIngles + ' · ' : '' }}{{ entry.categoria }} · {{ entry.puntos }} puntos</small>
          <small v-else>{{ entry.jefes ? "Tek · Recompensa de jefe" : entry.categoria + " · Referencia" }}</small>
        </span>
        <span class="badge" :class="rank[entry.valoracion] ?? 'rank-useful'">{{ entry.valoracion }}</span>
      </template>
      <template #detail="{ entry }">
        <h2>{{ entry.nombre }}</h2>
        <p v-if="entry.nombreIngles && entry.nombreIngles !== entry.nombre" class="english">{{ entry.nombreIngles }}</p>
        <span class="category">{{ entry.categoria }}</span>
        <p v-if="!entry.verificado" class="unverified">Esta referencia no consume puntos de engrama.</p>
        <p class="panel-intro">{{ entry.desbloquea }}</p>
        <div v-if="entry.nivel != null" class="facts">
          <div><small>NIVEL</small><b>{{ entry.nivel }}</b></div>
          <div><small>PUNTOS</small><b>{{ entry.puntos }}</b></div>
          <div><small>VALORACIÓN GM</small><b :class="rank[entry.valoracion] ?? 'rank-useful'">{{ entry.valoracion }}</b></div>
        </div>
        <section v-if="entry.jefes" class="detail-block">
          <h3>Jefes que lo desbloquean</h3>
          <ul><li v-for="boss in entry.jefes" :key="boss">{{ boss }}</li></ul>
        </section>
        <section v-if="entry.nivel != null" class="detail-block"><h3>Requisitos</h3><p>{{ entry.prerrequisitos.join(', ') || 'Sin prerrequisito adicional indicado.' }}</p></section>
        <section v-if="entry.verificado" class="detail-block">
          <h3>Materiales de fabricación</h3>
          <ul v-if="entry.coste?.length" class="materials">
            <li v-for="item in entry.coste" :key="item.nombre">
              <RouterLink v-if="resources[item.nombre]" :to="{path:'/ark/recursos',query:{ficha:resources[item.nombre].nombre}}">
                <ArkItemIcon :entry="resources[item.nombre]" /> {{ resources[item.nombre].nombre }}
              </RouterLink>
              <span v-else>{{ item.nombre }}</span>
              <b>× {{ item.cantidad }}</b>
            </li>
          </ul>
          <p v-else>{{ entry.notaCoste }}</p>
        </section>
        <p class="detail-note">{{ entry.nota }}</p>
        <a :href="entry.fuente" target="_blank" rel="noopener noreferrer">Consultar en la wiki ↗</a>
      </template>
    </ArkCatalogue>
    <section class="route">
      <h2>Ruta recomendada</h2>
      <p class="route-intro">Una progresión práctica para una partida estándar. Ajusta la inversión a tu rol y al mapa.</p>
      <div class="route-steps">
        <article v-for="step in request.data.ruta" :key="step.tramo" class="step">
          <h3>{{ step.tramo }}</h3><p>{{ step.objetivo }}</p>
          <ul><li v-for="item in step.items" :key="item">{{ item }}</li></ul>
        </article>
      </div>
    </section>
  </ArkCataloguePage>
</template>

<style scoped>
.unverified{border-left:3px solid #9a6014;padding:6px 10px;background:#d6bd864f;font-size:13px}
.materials{list-style:none;padding:0;margin:6px 0}
.materials li a{display:inline-flex!important;align-items:center;gap:8px;margin:0!important}
.materials li .ark-item{width:30px;margin:0}
.materials li{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:4px 0;border-bottom:1px dotted var(--line)}
.materials b{white-space:nowrap;color:var(--green)}
</style>
