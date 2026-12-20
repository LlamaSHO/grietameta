<script setup>
import { maps } from './homeData';
import ArkItemIcon from './ArkItemIcon.vue';
import ArkBookmark from './ArkBookmark.vue';
import { useRouter, useRoute } from 'vue-router';
import { computed, nextTick, ref, watch } from 'vue';

const props = defineProps({
  entries: { type: Array, required: true },
  categories: { type: Array, required: true },
  kind: { type: String, required: true },
});
const query = ref('');
const route = useRoute();
const router = useRouter();
const resourceMap = ref('');
const category = ref('');
const level = ref('');
const selectedId = ref(null);
const detail = ref(null);
watch(() => route.query.mapa, name => {
  resourceMap.value = props.kind === 'recursos' && maps.some(map => map.name === name) ? name : '';
}, { immediate: true });
watch(() => route.query.q, term => {
  if (route.query.ficha) return;
  reset(false);
  query.value = typeof term === 'string' ? term : '';
}, { immediate: true });
const levels = [['tek', 'Tek · por jefe'], ['extra', 'Recetas y cultivos'], ['1', 'Nivel 1–10'], ['11', 'Nivel 11–30'], ['31', 'Nivel 31–60'], ['61', 'Nivel 61–100+']];
const normalize = (value) => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
const index = computed(() => props.entries.map(entry => ({
  entry,
  search: normalize([
    entry.nombre, entry.nombreIngles, entry.categoria, entry.desbloquea, entry.valoracion,
    entry.tipo, entry.uso, entry.obtencion, entry.mejor, entry.mapas,
    ...(entry.coste?.map(({ nombre }) => nombre) ?? []),
  ].filter(Boolean).join(' ')),
})));
const availableCategories = computed(() => {
  if (!level.value) return props.categories;
  if (level.value === 'tek') return ['Tek'];
  if (level.value === 'extra') return ['Recetas','Cultivos'];
  return props.categories.filter(item => !['Tek','Recetas','Cultivos'].includes(item));
});
const results = computed(() => {
  const term = normalize(query.value.trim());
  const min = Number(level.value);
  const max = { 1: 10, 11: 30, 31: 60, 61: Infinity }[min];
  return index.value.filter(({ entry, search }) => search.includes(term)
    && (!resourceMap.value || entry.mapas?.includes(resourceMap.value) || entry.mapas === 'Bosques de todos los mapas.')
    && (!category.value || (entry.categoria ?? entry.tipo) === category.value)
    && (level.value === 'tek' ? !!entry.jefes : level.value === 'extra' ? !entry.verificado : !min || (entry.nivel >= min && entry.nivel <= max))).map(({ entry }) => entry);
});
const selected = computed(() => results.value.find(({ id }) => id === selectedId.value)
  ?? results.value.find(entry => normalize(entry.nombre) === normalize(query.value.trim()))
  ?? results.value[0]);

function reset(clearMap = true) {
  if (clearMap && resourceMap.value) {
    resourceMap.value = '';
    router.replace({ path: route.path });
  }
  query.value = '';
  category.value = '';
  level.value = '';
  selectedId.value = null;
}

watch([query, category, level], () => {
  if (route.query.ficha && selected.value?.nombre !== route.query.ficha) {
    router.replace({ path: route.path, query: { mapa: resourceMap.value || undefined } });
  }
});
watch(() => route.query.ficha, async name => {
  const match = props.entries.find(entry => entry.nombre === name);
  if (!match || match.id === selectedId.value) return;
  reset(false);
  selectedId.value = match.id;
  await nextTick();
  detail.value?.scrollIntoView({ block: 'start' });
}, { immediate: true });

async function select(entry) {
  router.replace({ path: route.path, query: { mapa: resourceMap.value || undefined, ficha: entry.nombre } });
  selectedId.value = entry.id;
  if (!window.matchMedia('(max-width: 900px)').matches) return;
  await nextTick();
  detail.value?.scrollIntoView({ block: 'start' });
  detail.value?.focus({ preventScroll: true });
}
</script>

<template>
  <div class="layout">
    <section :aria-label="'Catálogo de ' + kind">
      <div class="toolbar">
        <p v-if="resourceMap" aria-live="polite">
          <strong>{{resourceMap}}</strong> · Solo recursos documentados para este mapa o para todos los mapas. La lista es parcial.
        </p>
        <div class="toolbar-top">
          <label class="sr" for="ark-catalogue-search">Buscar {{ kind }}</label>
          <input id="ark-catalogue-search" v-model="query" class="query" type="search" placeholder="Busca por nombre, uso o ingrediente…">
          <template v-if="kind === 'engramas'">
            <label class="sr" for="ark-catalogue-level">Filtrar por nivel</label>
            <select id="ark-catalogue-level" v-model="level" class="select" @change="category = ''">
              <option value="">Todas las fichas</option>
              <option v-for="[value, label] in levels" :key="value" :value="value">{{ label }}</option>
            </select>
          </template>
        </div>
        <div class="filters" role="group" aria-label="Filtrar por categoría">
          <button type="button" class="filter" :aria-pressed="!category" @click="category = ''">Todas</button>
          <button v-for="item in availableCategories" :key="item" type="button" class="filter" :aria-pressed="category === item" @click="category = item">{{ item }}</button>
        </div>
      </div>
      <div class="count">
        <span aria-live="polite"><b>{{ results.length }}</b> {{ kind === 'engramas' ? 'fichas' : kind }}</span>
        <button class="more" type="button" @click="reset">Limpiar filtros</button>
      </div>
      <div v-if="results.length" class="rows">
        <button v-for="entry in results" :key="entry.id" type="button" class="row" :aria-pressed="selected?.id === entry.id" @click="select(entry)">
          <ArkItemIcon :entry="entry" />
          <slot name="row" :entry="entry" />
        </button>
      </div>
      <div v-else class="empty" role="status"><b>No hay resultados</b><p>Prueba otra palabra{{ kind === 'engramas' ? ', nivel o categoría.' : ' o categoría.' }}</p></div>
    </section>
    <aside v-if="selected" ref="detail" class="panel" tabindex="-1" aria-label="Ficha del catálogo" aria-live="polite">
      <ArkItemIcon :entry="selected" />
      <ArkBookmark :name="selected.nombre" />
      <slot name="detail" :entry="selected" />
    </aside>
  </div>
</template>