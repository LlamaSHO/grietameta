<template>
  <button class="lol-search-trigger" type="button" @click="open">
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg>
    {{ en ? "Search LoL" : "Buscar en LoL" }}
  </button>
  <Teleport to="body">
    <dialog ref="dialog" class="lol-search-dialog" aria-labelledby="lol-search-title" @click="backdrop" @close="restore">
      <header>
        <strong id="lol-search-title">{{ en ? "League search" : "Búsqueda de League" }}</strong>
        <button type="button" class="close" :aria-label="en ? 'Close' : 'Cerrar'" @click="dialog.close()">×</button>
      </header>
      <input ref="input" v-model="query" :aria-label="en ? 'Search League' : 'Buscar en LoL'" :placeholder="development ? (en ? 'Champion, item, team or player…' : 'Campeón, objeto, equipo o jugador…') : (en ? 'Champion or item…' : 'Campeón u objeto…')" @keydown="keys">
      <div class="filters">
        <button v-for="f in filters" :key="f.id" type="button" :aria-pressed="filter === f.id" @click="filter = f.id; active = 0">{{ en ? f.en : f.es }}</button>
      </div>
      <div v-if="selected" class="detail">
        <button type="button" @click="selected = null">{{ en ? '← Results' : '← Resultados' }}</button>
        <h3>{{ selected.name }}</h3>
        <template v-if="selected.kind === 'item'">
          <img :src="selected.icon" alt="" width="44" height="44">
          <p>{{selected.subtitle}}</p><p>{{ selected.detail }}</p>
        </template>
        <template v-else>
          <p>{{ selected.subtitle }}</p>
          <ul><li v-for="p in selected.players" :key="p.nick">{{ p.nick }} · {{ p.role }}</li></ul>
          <button type="button" @click="goTeam(selected)">{{ en ? 'Open league' : 'Abrir liga' }} →</button>
        </template>
      </div>
      <template v-else>
        <p v-if="!query.trim()" class="hint">{{ en ? 'Type to search available data.' : 'Escribe para buscar en los datos disponibles.' }}</p>
        <p v-else-if="!results.length" class="hint">{{ en ? 'No results. Some sources may be unavailable.' : 'Sin resultados. Algunas fuentes pueden no estar disponibles.' }}</p>
        <div class="results">
          <button v-for="(r, i) in results" :key="r.kind + r.id" type="button" :class="{ highlighted: active === i }" @mouseenter="active = i" @click="choose(r)" @keydown="resultKeys($event, i)">
            <img v-if="r.icon" :src="r.icon" alt="" width="36" height="36">
            <span v-else class="crest" :style="{ background: r.color || '#39465b' }">{{ r.code }}</span>
            <span><b>{{ r.name }}</b><small>{{ r.subtitle }}</small></span><span class="arrow">→</span>
          </button>
        </div>
      </template>
    </dialog>
  </Teleport>
</template>

<script setup>
import { computed, nextTick, ref, watch } from "vue";
import { useRouter } from "vue-router";
import { useI18n } from "vue-i18n";
import { useLolData } from "@/composables/useLolData";
import { loadDataset } from "@/services/datos";
import { itemIconUrl } from "@/services/lol/ddragon";

const router = useRouter();
const { locale } = useI18n();
const en = computed(() => String(locale.value).startsWith("en"));
const dialog = ref(null), input = ref(null), query = ref(""), filter = ref("all");
const active = ref(0), selected = ref(null), items = ref([]), teams = ref([]);
const opened = ref(false);
const { champions, state } = useLolData();
const development = import.meta.env.DEV;
const filters = [
  { id: "all", es: "Todo", en: "All" },
  { id: "champion", es: "Campeones", en: "Champions" },
  { id: "item", es: "Objetos", en: "Items" },
  ...(development ? [{ id: "team", es: "Pro play", en: "Pro play" }] : [])
];
let started = false, previousFocus;
async function open() {
  previousFocus = document.activeElement;
  query.value = ""; filter.value = "all"; selected.value = null;
  opened.value = true;
  dialog.value.showModal();
  await nextTick(); input.value.focus();
  if (import.meta.env.DEV && !started) {
    started = true;
    loadDataset("lol/esports").then(data => {
      teams.value = Object.values(data.teams || {}).map(t => ({
        ...t, id: t.code, kind: "team", subtitle: t.origin,
        search: [t.name, t.code, t.league, ...(t.players || []).map(p => p.nick)].join(" ")
      }));
    }).catch(() => { started = false; });
  }
}
watch([() => state.version, opened], async ([version, isOpen]) => {
  if (!isOpen || !version) return;
  try {
    const response = await fetch(`https://ddragon.leagueoflegends.com/cdn/${version}/data/es_ES/item.json`);
    if (!response.ok) return;
    const json = await response.json();
    if (version !== state.version) return;
    items.value = Object.entries(json.data || {}).filter(([, i]) => i.maps?.["11"] && i.gold?.purchasable && !i.hideFromAll).map(([id, i]) => ({
      id, kind: "item", name: i.name, icon: itemIconUrl(version, id),
      subtitle: `${i.gold.total} oro`,
      detail: new DOMParser().parseFromString(i.description || "", "text/html").body.textContent
    }));
  } catch { /* El CDN puede estar desconectado. */ }
}, { immediate: true });
const normalize = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const results = computed(() => {
  const q = normalize(query.value.trim());
  if (!q) return [];
  const groups = [
    champions.value.map(c => ({ ...c, kind: "champion", subtitle: c.role, search: c.name + " " + c.ddId })),
    items.value, teams.value
  ];
  return groups.flatMap(group => group.filter(r => (filter.value === "all" || filter.value === r.kind) &&
    normalize(r.search || r.name).includes(q)).slice(0, filter.value === "all" ? 5 : 20));
});
watch([query, filter], () => { active.value = 0; selected.value = null; });
function choose(r) {
  if (r.kind === "champion") {
    dialog.value.close();
    router.push({ name: "lol-champion", params: { id: r.ddId } });
  } else selected.value = r;
}
function goTeam(t) {
  dialog.value.close();
  if (import.meta.env.DEV) router.push({ name: "lol-esports", query: { liga: t.league, equipo: t.code } });
}
function keys(e) {
  if (selected.value) return;
  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    e.preventDefault();
    active.value = Math.max(0, Math.min(results.value.length - 1, active.value + (e.key === "ArrowDown" ? 1 : -1)));
  } else if (e.key === "Enter" && results.value[active.value]) {
    e.preventDefault(); choose(results.value[active.value]);
  }
}
function resultKeys(e, i) {
  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    keys(e);
    e.currentTarget.parentElement.children[active.value]?.focus();
  }
}
function backdrop(e) { if (e.target === dialog.value) dialog.value.close(); }
function restore() { previousFocus?.focus(); }
</script>

<style scoped>
.lol-search-trigger { display:inline-flex; align-items:center; gap:7px; flex-shrink:0; border:1px solid #776338; border-radius:20px; padding:6px 12px; background:#242128; color:#f0d496; cursor:pointer; font:inherit; font-size:12px; white-space:nowrap; }
.lol-search-trigger:hover { background:#39303a; }
.lol-search-dialog { box-sizing:border-box; width:min(520px, calc(100vw - 24px)); max-height: min(720px, 85dvh); overflow:auto; border:1px solid #76613c; border-radius:16px; background:#151922; color:#eee8db; padding:20px; box-shadow:0 18px 70px #0009; }
.lol-search-dialog::backdrop { background:#070a12aa; }
header,.filters { display:flex; align-items:center; gap:8px; }
header { justify-content:space-between; margin-bottom:14px; }
header strong { color:#e7c780; font-size:19px; }
button { cursor:pointer; }
.close { background:none; border:0; color:inherit; font-size:26px; }
input { box-sizing:border-box; width:100%; padding:11px 12px; border:1px solid #706349; border-radius:9px; background:#0d111a; color:inherit; font:inherit; }
.filters { flex-wrap:wrap; margin:12px 0; }
.filters button,.detail button { border:1px solid #514b3c; border-radius:18px; padding:6px 10px; background:#252936; color:inherit; }
.filters button[aria-pressed=true] { border-color:#cba45d; color:#f4d38b; background:#383124; }
.results { display:grid; gap:4px; }
.results button { display:flex; align-items:center; gap:10px; text-align:left; color:inherit; background:transparent; border:1px solid transparent; border-radius:8px; padding:6px; }
.results button.highlighted,.results button:focus-visible { background:#272d3b; border-color:#66563c; }
img,.crest { border-radius:6px; object-fit:cover; }
.crest { width:36px; height:36px; display:grid; place-items:center; font-size:10px; font-weight:bold; color:white; }
small { display:block; color:#b5b2ae; font-size:11px; }
.arrow { margin-left:auto; color:#d5b875; }
.hint,.detail p,.detail li { font-size:14px; line-height:1.5; }
.detail { padding:8px 0; }
button:focus-visible,input:focus-visible { outline:2px solid #dfb86c; outline-offset:2px; }
</style>
