<template>
  <!-- Ficha de campeón (/lol/campeon/:id). Diseño: models/paginas/LolCampeon.dc.html.
       :id es el id de Data Dragon (Yasuo, MonkeyKing…); también vale el del sitio (wukong). -->
  <div class="lol-page lol-champ">
    <div class="wrap">
      <p v-if="!ready" class="loading champ-loading">Cargando campeón…</p>

      <!-- Campeón no encontrado -->
      <section v-else-if="!champ" class="card notfound">
        <span class="ico" aria-hidden="true">?</span>
        <h1 class="disp">Campeón no encontrado</h1>
        <p>No tenemos ningún campeón con el nombre «{{ route.params.id }}». Puede que esté mal escrito o que sea nuevo y aún no tengamos sus datos.</p>
        <RouterLink class="btn-gold" :to="{ path: '/lol', hash: '#campeones' }">Ver todos los campeones</RouterLink>
      </section>

      <template v-else>
        <ChampionHeader v-model:tab="tab" :champ="champ" :entry="entry" :detail="detail" :version="state.version" :patch-label="patch.label" :quick="quick" :mu-count="duels.length" />

        <ChampionDataNote
          :patch="patch"
          :rank-label="rankLabel"
          :rank-games="rankMatches(filters.rank)"
          :build-games="build?.sampleGames || 0"
          :history="history"
          :history-scope="historyScope"
          :history-games="history?.ranks?.[filters.rank]?.games || 0"
          :loading-history="loadingHistory"
        />

        <!-- Filtros -->
        <div class="fbar">
          <datalist id="champ-names"><option v-for="c in champions" :key="c.ddId" :value="c.name"/></datalist>
          <form class="switch-champ" @submit.prevent="compare">
            <b class="vs">VS</b>
            <input v-model="opponent" type="search" list="champ-names" aria-label="Campeón rival" placeholder="Elige rival…" required @input="rival=null;rivalError=false">
            <button type="submit">Comparar</button>
            <small v-if="rivalError" role="status">Elige otro campeón del catálogo.</small>
          </form>
          <div class="role-picks" role="group" aria-label="Posición para comparar">
            <button v-for="(label,key) in laneLabels" :key="key" type="button" :aria-label="label" :title="label"
              :disabled="!table?.positions?.[key]" :aria-pressed="position===key" @click="position=position===key?'':key">
              <i class="pi" :class="'pi-'+ROLE_ICON[label]"></i>
              <small>{{table?.positions?.[key] ? pct(table.positions[key].games*100/table.games) : '—'}}</small>
            </button>
          </div>
          <RankDropdown v-model="filters.rank" :has-data="rankHasData" />
          <span class="tag">Solo/dúo · EUW</span>
          <span class="tag">Parche {{ patch.label }}</span>
        </div>
        <section v-if="rival" class="comparison" aria-live="polite">
          <div class="versus">
            <img :src="champ.icon" alt=""><b>{{champ.name}}</b><span>VS</span>
            <img :src="rival.icon" alt=""><b>{{rival.name}}</b>
            <button @click="swap">Intercambiar</button>
            <button @click="rival=null;opponent=''">Cerrar</button>
          </div>
          <p>{{source}} · {{rankLabel}} · Victorias de {{champ.name}} frente a {{rival.name}}</p>
          <p v-if="!versus.length">Sin muestra suficiente para este cruce y estos filtros.</p>
          <div v-for="row in versus" :key="row.role" class="duel-row">
            <b>{{row.lane}}</b><strong>{{pct(row.wr)}}</strong>
            <span class="track"><i :style="{width:row.wr+'%'}"></i></span>
            <span>{{fmtInt(row.games)}} partidas</span>
          </div>
        </section>

        <!-- Estadísticas del rango elegido -->
        <div class="stats">
          <template v-if="selectedStats">
            <div class="st"><div class="v">{{laneLabels[position]}}</div><div class="k">{{source}}</div></div>
            <div class="st"><div class="v">{{pct(selectedStats.wins*100/selectedStats.games)}}</div><div class="k">Winrate</div></div>
            <div class="st"><div class="v">{{fmtInt(selectedStats.games)}}</div><div class="k">Partidas</div></div>
            <div class="st"><div class="v">{{fmtInt(selectedStats.wins)}}</div><div class="k">Victorias</div></div>
            <div class="st"><div class="v">{{fmtInt(duels.length)}}</div><div class="k">Rivales con datos</div></div>
            <div class="st"><div class="v">{{pct(selectedStats.games*100/table.games)}}</div><div class="k">Uso en esta posición</div></div>
          </template>
          <template v-else-if="entry">
            <div class="st"><div class="v"><span class="tier big" :class="entry.tc">{{ entry.tier }}</span></div><div class="k">Tier</div></div>
            <div class="st"><div class="v" :class="wrClass(entry.wr)">{{ pct(entry.wr) }}</div><div class="k">Winrate</div></div>
            <div class="st"><div class="v">{{ fmtInt(entry.games) }}</div><div class="k">Partidas</div></div>
            <div class="st"><div class="v">{{ pct(entry.pr) }}</div><div class="k">Pickrate</div></div>
            <div class="st"><div class="v">{{ pct(entry.br) }}</div><div class="k">Banrate</div></div>
            <div class="st"><div class="v">#{{ entry.pos }} <small>de {{ entry.of }}</small></div><div class="k">Puesto en {{ champ.role }}</div></div>
          </template>
          <div v-else class="st st-empty">
            <div class="k">{{ rankLabel }}: aún no hay partidas suficientes de {{ champ.name }} en este rango.</div>
          </div>
        </div>
        <p v-if="!patch.real" class="illus">No se han podido cargar las estadísticas del parche.</p>
        <label v-if="patchSample && archive?.ranks[filters.rank]" class="source-switch">Datos de posición y rivales
          <select v-model="preferArchive">
            <option :value="false">Parche {{patch.label}}</option>
            <option :value="true">Muestra histórica</option>
          </select>
        </label>
        <section v-if="tab==='build' && routes.length" class="routes" aria-label="Builds">
          <h2>Builds · {{laneLabels[position] || 'Todas las posiciones'}}</h2>
          <div class="route-options">
            <button type="button" v-for="r in routes" :key="r.key" :aria-pressed="build.key===r.key" @click="routeKey=r.key">
              <span class="pair"><img v-for="i in r.core.slice(0,2)" :key="i.id" :src="i.icon" :alt="i.name" :title="i.name"></span>
              <span><strong>{{r.name}}</strong>
                <small v-if="r.observed">{{fmtInt(r.observed.games)}} partidas · {{pct(100*r.observed.wins/r.observed.games)}} victorias</small>
                <small v-else>{{r.experimental ? 'Experimental' : 'Global · '+fmtInt(r.sampleGames)+' partidas'}}</small>
              </span>
            </button>
          </div>
          <BuildStrip :build="build" :page="page" :champion="champ" :lane="position" :spells="spells" :version="stats.ddragonVersion || state.version" />
          <footer><span>{{page?.measured?'Runas observadas':'Runas recomendadas'}} · {{page?.primaryTree}} / {{page?.secondaryTree}}</span>
            <span>{{build.note}}</span></footer>
        </section>
        <section class="crosses" v-if="tab==='build' && highlights.length">
          <div class="cross-title"><h2>Enfrentamientos · {{laneLabels[position] || 'Todas las posiciones'}}</h2>
            <button type="button" @click="tab='mu'">Ver lista completa →</button>
          </div>
          <p>Victorias de {{champ.name}} · {{source}} · {{rankLabel}} · Mínimo 50 partidas por cruce</p>
          <div class="cross-groups">
            <div v-for="group in highlights" :key="group.title">
              <h3>{{group.title}}</h3>
              <div class="cross-row">
                <button type="button" v-for="row in group.rows" :key="row.c.id+row.role" @click="compareRow(row)">
                  <img :src="row.c.icon" alt="" loading="lazy">
                  <strong>{{row.c.name}}</strong>
                  <span>{{pct(row.wr)}}</span><small>{{row.lane}} · {{fmtInt(row.games)}}</small>
                </button>
              </div>
            </div>
          </div>
        </section>
        <div class="layout champ-layout">
          <div class="main">
            <template v-if="tab === 'build'">
              <GuideSections storage-key="gm.lol.profile.v1" :record-id="champ.ddId" :sections="sections">
                <template #items-brief>
                  <span v-if="build?.core?.length" class="quick-items">
                    <span v-for="item in build.core" :key="item.name">
                      <img v-if="item.icon" :src="item.icon" width="32" height="32" alt="">{{item.name}}
                    </span>
                  </span>
                  <span v-else>Sin muestra suficiente para recomendar objetos.</span>
                </template>
                <template #items>
                  <ChampionItems :build="build" />
                  <div v-if="build?.summoners" class="setup">
                    <strong>Hechizos de invocador</strong>
                    <span v-for="spell in build.summoners.picks" :key="spell.file"><img :src="spellIconUrl(stats.ddragonVersion,spell.file)" alt="" width="34" height="34">{{spell.name}}</span>
                    <small>{{fmtInt(build.summoners.count)}} de {{fmtInt(build.summoners.games)}} partidas · Todos los rangos</small>
                  </div>

                </template>
                <template #runes-brief>
                  <span class="quick-items"><span v-for="r in picks" :key="r.id"><img :src="runeIconUrl(r.icon)" alt="" width="24" height="24">{{r.name}}</span></span>
                </template>
                <template #runes><ChampionRunes :runes="page" :trees="runeTrees" /></template>
                <template #tips-brief>{{ tips[0] || [champ.role,champ.cls,detail?.title].filter(Boolean).join(' · ') }}</template>
                <template #tips>
                  <ul v-if="tips.length" class="tips"><li v-for="tip in tips" :key="tip">{{tip}}</li></ul>
                  <p v-else>Los consejos de Data Dragon aún no están disponibles para {{champ.name}}.</p>
                </template>
                <template #counter-brief>{{enemyTips[0] || 'Sin consejos disponibles.'}}</template>
                <template #counter>
                  <ul v-if="enemyTips.length" class="tips"><li v-for="tip in enemyTips" :key="tip">{{tip}}</li></ul>
                  <p v-else>Sin consejos de Data Dragon para este campeón.</p>
                </template>
                <template #skills-brief>{{ spells.map(a=>a.key+' · '+a.name).join('  /  ') || 'Sin descripción disponible.' }}</template>
                <template #skills>
                  <div v-if="build?.opening" class="setup">
                    <strong>Primeras seis mejoras</strong>
                    <b v-for="(key,index) in build.opening.key" :key="index">{{index+1}} · {{key}}</b>
                    <small>{{fmtInt(build.opening.count)}} de {{fmtInt(build.opening.games)}} partidas · Todos los rangos</small>
                  </div>
                  <div v-for="spell in spells" :key="spell.key" class="skill-row">
                    <img v-if="spell.image?.full" width="44" height="44" alt="" :src="(spell.key==='P' ? passiveIconUrl : spellIconUrl)(state.version,spell.image.full)">
                    <b>{{spell.key}}</b><div><strong>{{spell.name}}</strong>
                    <p v-if="spell.cooldownBurn" class="cooldown">Enfriamiento · {{spell.cooldownBurn}} s</p><p>{{plain(spell.description)}}</p></div>
                  </div>
                  <p v-if="!spells.length">No se han podido cargar las habilidades de {{champ.name}}.</p>
                </template>
                <template #duels-brief>
                  <span v-if="duels.length">Cruce más frecuente: {{ duels[0].c.name }} en {{ duels[0].lane }} · {{ pct(duels[0].wr) }} de victorias en {{fmtInt(duels[0].games)}} partidas · {{source}}</span>
                  <span v-else>{{ loadingHistory ? 'Cargando histórico…' : 'Sin cruces suficientes en este rango.' }}</span>
                </template>
                <template #duels>
                  <ChampionHistory :history="history" :position="position" :scope="filters.rank" :rows="duels" :loading="loadingHistory" />
                </template>
              </GuideSections>
            </template>

            <ChampionByRank v-else-if="tab === 'rank'" v-model="filters.rank" :name="champ.name" :role="champ.role" :rows="byRank" />

            <ChampionHistory v-else :summary="tab === 'stats'" :history="history" :position="position" :scope="filters.rank" :rows="duels" :loading="loadingHistory" />
          </div>

          <aside class="aside" aria-label="Más campeones">
            <section class="card">
              <div class="card-h"><h3 class="disp">Otros campeones de {{ champ.role }}</h3><span class="meta">{{ rankLabel }}</span></div>
              <div class="w-list">
                <RouterLink v-for="o in others" :key="o.id" class="wl" :to="{ name: 'lol-champion', params: { id: o.c.ddId } }">
                  <img :src="o.c.icon" alt="" loading="lazy" width="38" height="38">
                  <span class="tx"><b>{{ o.c.name }}</b><span>{{ o.c.cls }}</span></span>
                  <span class="tier" :class="o.tc">{{ o.tier }}</span>
                  <span class="rv" :class="wrClass(o.wr)">{{ pct(o.wr) }}</span>
                </RouterLink>
                <p v-if="!others.length" class="none">Sin datos de otros campeones en este rango.</p>
              </div>
            </section>
            <PremiumMini />
            <AdSlot ad-slot="7741286383" />
          </aside>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch, nextTick } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useLolData } from "@/composables/useLolData";
import { fetchChampionDetail, fetchRuneTrees } from "@/services/lol/ddragon";
import { RANKS, ROLE_ICON } from "@/services/lol/roster";
import { fmtInt, pct, wrClass, fmtDate } from "@/services/lol/format";
import GuideSections from '@/components/GuideSections.vue';
import ChampionHeader from "@/components/lol/champion/ChampionHeader.vue";
import ChampionRunes from "@/components/lol/champion/ChampionRunes.vue";
import ChampionItems from "@/components/lol/champion/ChampionItems.vue";
import ChampionByRank from "@/components/lol/champion/ChampionByRank.vue";
import RankDropdown from "@/components/lol/RankDropdown.vue";
import ChampionHistory from "@/components/lol/champion/ChampionHistory.vue";
import BuildStrip from '@/components/lol/champion/BuildStrip.vue';
import { runePage } from '@/services/lol/runePage';
import { buildRoutes } from '@/services/lol/buildRoutes';
import { runeIconUrl, itemIconUrl, passiveIconUrl, spellIconUrl } from '@/services/lol/ddragon';
import ChampionDataNote from "@/components/lol/champion/ChampionDataNote.vue";
import PremiumMini from "@/components/lol/PremiumMini.vue";
import AdSlot from "@/components/lol/AdSlot.vue";
import "@/components/lol/lol.css";

const route = useRoute();
const router = useRouter();
const { state, champions, filters, patch, stats, rankInfo, rankEntries, entryFor, rankMatches, rankHasData, findChampion, buildFor } = useLolData();

const ready = computed(() => state.status === "ready");
const champ = computed(() => (ready.value ? findChampion(route.params.id) : null));
const tab = ref("build");
// Si se entra con el id del sitio (/lol/campeon/wukong, el que usa la portada)
// o con otras mayúsculas, se pasa al id de Data Dragon (MonkeyKing).
watch(
  [champ, () => route.params.id],
  ([c]) => {
    if (c && route.params.id !== c.ddId) router.replace({ name: "lol-champion", params: { id: c.ddId }, hash: route.hash });
  },
  { immediate: true }
);
// Al cambiar de campeón se vuelve a la pestaña Build.
watch(() => route.params.id, () => (tab.value = "build"));

const entry = computed(() => (champ.value ? entryFor(champ.value.id, filters.rank) : null));
const baseBuild = computed(() => (champ.value ? buildFor(champ.value.id) : null));
// La muestra histórica es independiente de las estadísticas del parche.
const archives = import.meta.glob('/src/data/lol-euw/*.json', { import: 'default' });
const archive = ref(null);
const preferArchive = ref(false);
const position = ref('');
const patchReport = computed(() => stats.value?.champions?.[champ.value?.id]?.history);
const patchSample = computed(() => patchReport.value?.ranks?.[filters.rank]);
const history = computed(() => {
  if (!patchSample.value || (preferArchive.value && archive.value)) return archive.value;
  return { ...patchReport.value, dates: patchSample.value.dates };
});
const source = computed(() => history.value?.patch ? 'Parche ' + history.value.patch : 'Muestra histórica');
const table = computed(() => history.value?.ranks?.[filters.rank]);
// Conserva la posición al intercambiar y valida cuando llegue la nueva muestra.
watch([() => filters.rank, preferArchive], () => { position.value = ''; });
watch(table, value => {
  if (value && position.value && !value.positions?.[position.value]) position.value = '';
});

const loadingHistory = ref(false);
watch(() => champ.value?.id, async (id, _, invalidate) => {
  let active = true;
  invalidate(() => { active = false; });
  archive.value = null;
  preferArchive.value = false;
  const load = archives['/src/data/lol-euw/' + id + '.json'];
  loadingHistory.value = !!load;
  if (!load) return;
  try {
    const data = await load();
    if (active) archive.value = data;
  } catch {
    // Si falla este archivo, siguen disponibles la ficha y las cifras del parche.
  } finally {
    if (active) loadingHistory.value = false;
  }
}, { immediate: true });

const historyScope = computed(() => filters.rank === 'ALL' ? (history.value?.patch ? 'Todos los rangos' : 'Platino a Challenger') : rankInfo(filters.rank).label);
const duels = computed(() => {
  const pairs = history.value?.ranks?.[filters.rank]?.pairs || [];
  const roster = new Map(champions.value.map(c => [c.id, c]));
  const lanes = { TOP: 'Top', JUNGLE: 'Jungla', MIDDLE: 'Mid', BOTTOM: 'Bot', UTILITY: 'Soporte' };
  return pairs.filter(([role,,games]) => games > 0 && (!position.value || position.value === role)).map(([role,id,games,wins]) => ({ role, lane: lanes[role], c: roster.get(id), games, wr: wins * 100 / games }))
    .filter(row => row.c).sort((a,b) => b.games-a.games);
});
const laneLabels = { TOP:'Top', JUNGLE:'Jungla', MIDDLE:'Mid', BOTTOM:'ADC', UTILITY:'Support' };
const opponent = ref('');
const highlights = computed(() => {
  const rows = duels.value.filter(row => row.games >= 50).sort((a,b) => b.wr-a.wr);
  return [
    { title:'Favorable contra', rows:rows.filter(r => r.wr > 50).slice(0,4) },
    { title:'Difícil contra', rows:rows.filter(r => r.wr < 50).reverse().slice(0,4) }
  ].filter(group => group.rows.length);
});
function compareRow(row) {
  position.value = row.role;
  opponent.value = row.c.name;
  compare();
  nextTick(() => document.querySelector('.comparison')?.scrollIntoView({block:'center'}));
}
const rival = ref(null);
const rivalError = ref(false);
const versus = computed(() => duels.value.filter(row => row.c.id === rival.value?.id));
function compare(){
  const name = opponent.value.trim();
  const match = champions.value.find(c=>c.name.toLowerCase()===name.toLowerCase()) || findChampion(name);
  rival.value = match && match.id !== champ.value.id ? match : null;
  rivalError.value = !!name && !rival.value;
  if (rival.value) tab.value='build';
}
async function swap(){
  if (!rival.value) return;
  const before=champ.value, lane=position.value;
  await router.push({name:'lol-champion',params:{id:rival.value.ddId}});
  await nextTick();
  if(champ.value?.id===before.id) return;
  opponent.value=before.name;
  compare();
  position.value=lane;
}
watch(()=>champ.value?.id,()=>{rival.value=null;opponent.value='';rivalError.value=false;position.value=''});
const catalog = computed(() => {
  const items = new Map();
  for (const c of Object.values(stats.value?.champions || {})) {
    const b = c.build;
    if (!b) continue;
    const pairs = Object.values(b.routes || {}).flatMap(rows => rows.flatMap(r => r.items));
    for (const item of [...b.starter, b.boots, ...b.core, ...b.situational, ...pairs]) {
      if (item?.id) items.set(Number(item.id), { ...item, icon:itemIconUrl(stats.value.ddragonVersion || state.version,item.id) });
    }
  }
  return items;
});
const routes = computed(() => buildRoutes(baseBuild.value, stats.value?.champions?.[champ.value?.id]?.build,
  champ.value?.id, position.value, catalog.value));
const routeKey = ref('');
watch([position, () => champ.value?.id], () => { routeKey.value = ''; });
const build = computed(() => routes.value.find(r => r.key === routeKey.value) || routes.value[0] || baseBuild.value);
const selectedStats = computed(() => table.value?.positions?.[position.value]);
const quick = computed(() => {
  const q = { rival: duels.value[0], source: source.value };
  const core = (build.value?.core || []).filter((i) => i.icon).slice(0, 2);
  if (core.length) q.power = { items: core };
  return q.rival || q.power ? q : null;
});
const rankLabel = computed(() => (filters.rank === "ALL" ? "Todos los rangos" : rankInfo(filters.rank).label));

const byRank = computed(() =>
  champ.value
    ? RANKS.map((r) => ({
        key: r.key,
        label: r.key === "ALL" ? "Todos los rangos" : r.label,
        img: r.img,
        e: entryFor(champ.value.id, r.key),
      }))
    : []
);

// Los 6 mejores de su línea en el rango elegido (sin él).
const others = computed(() => {
  const c = champ.value;
  if (!c) return [];
  return rankEntries(filters.rank)
    .filter((e) => e.role === c.role && e.id !== c.id)
    .slice(0, 6);
});

// Textos de Data Dragon en español: título y habilidades.
const detail = ref(null);
const sections = [
  { id: 'items', title: 'Build' }, { id: 'runes', title: 'Runas' },
  { id: 'tips', title: 'Guía rápida' }, { id: 'skills', title: 'Habilidades' },
  { id: 'duels', title: 'Matchups' }, { id: 'counter', title: 'Cómo jugar en contra' }
];
const plain = text => String(text || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g,' ').trim();
const enemyTips = computed(() => (detail.value?.enemytips || []).map(plain).filter(Boolean));
const tips = computed(() => (detail.value?.allytips || []).map(plain).filter(Boolean));
const spells = computed(() => {
  const data = detail.value;
  return [data?.passive, ...(data?.spells || [])].map((spell, i) =>
    spell && { ...spell, key: ['P','Q','W','E','R'][i] }).filter(Boolean);
});
const runeTrees = ref([]);
const page = computed(() => runePage(build.value?.runes, runeTrees.value, champ.value?.id,
  position.value, build.value?.experimental ? build.value.name : ''));
const picks = computed(() => page.value ? [page.value.primary,page.value.other].flatMap(tree =>
  tree.slots.flatMap(slot=>slot.runes.filter(r=>page.value.ids.includes(r.id)))) : []);
watch(
  () => [champ.value?.ddId, state.version],
  async ([ddId, v]) => {
    detail.value = null;
    if (!ddId) return;
    const d = await fetchChampionDetail(v, ddId);
    if (champ.value?.ddId === ddId) detail.value = d;
  },
  { immediate: true }
);
watch(
  () => [ready.value, stats.value?.ddragonVersion || state.version],
  async ([ok, v]) => {
    if (ok) runeTrees.value = await fetchRuneTrees(v);
  },
  { immediate: true }
);

// Título de la pestaña y descripción con el nombre del campeón. Va en
// "post" y depende de la ruta para ejecutarse después del afterEach del
// router, que pone el título genérico de meta.title en cada navegación.
watch([ready, champ, () => route.fullPath], () => {
  if (!ready.value) return;
  const c = champ.value;
  document.title = c
    ? `${c.name}: build, runas y winrate (${patch.value.label}) — League of Legends | GrietaMeta`
    : "Campeón no encontrado — League of Legends | GrietaMeta";
  if (c) {
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute(
        "content",
        `Build de ${c.name} en el parche ${patch.value.label}: runas, objetos, winrate, pickrate y banrate por rango con partidas reales de EUW.`
      );
  }
}, { immediate: true, flush: "post" });
</script>

<style scoped>
.champ-loading { padding: 80px 0; text-align: center; }

/* No encontrado */
.notfound {
  margin: 48px auto 64px;
  max-width: 560px;
  padding: 40px 28px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 12px;
}
.notfound .ico {
  width: 64px;
  height: 64px;
  border-radius: 18px;
  display: grid;
  place-items: center;
  background: rgba(226, 181, 102, 0.1);
  border: 1px solid rgba(226, 181, 102, 0.35);
  color: var(--accent);
  font-family: var(--font-display);
  font-size: 30px;
  font-weight: 800;
}
.notfound h1 { margin: 6px 0 0; font-size: 28px; }
.notfound p { margin: 0 0 8px; color: var(--ink-dim); }

/* Filtros */
.data-note + .fbar {margin-top:8px}
.fbar {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  margin-top: 16px;
  padding: 8px;
  border-radius: 16px;
  background: #0D1017;
  border: 1px solid rgba(255, 255, 255, 0.07);
}
.rolebox {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 40px;
  padding: 0 14px;
  border-radius: 11px;
  background: rgba(226, 181, 102, 0.14);
  color: var(--accent);
  font-size: 14px;
  font-weight: 600;
  box-shadow: inset 0 0 0 1px rgba(226, 181, 102, 0.35);
}
.rolebox small { color: #C6CBD2; font-weight: 500; font-size: 13px; }
.tag {
  display: inline-flex;
  align-items: center;
  height: 40px;
  padding: 0 12px;
  border-radius: 11px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  font-size: 13px;
  font-weight: 600;
  color: #A0A8B4;
}

/* Cifras */
.stats {
  position: relative;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(150px, 100%), 1fr));
  margin-top: 16px;
  border-radius: 18px;
  background: #0D1017;
  border: 1px solid rgba(255, 255, 255, 0.07);
  overflow: hidden;
}
.stats::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 3px;
  background: linear-gradient(90deg, #C8AA6E, #0AC8B9);
}
.st { padding: 20px 16px 22px; text-align: center; border-right: 1px solid rgba(255, 255, 255, 0.05); }
.st:last-child { border-right: 0; }
.st .v { font-family: var(--font-display); font-size: 32px; font-weight: 700; letter-spacing: -0.02em; line-height: 1.05; }
.st .v small { font-size: 18px; color: var(--ink-dim); font-weight: 600; }
.st .v.hi { color: #62D99C; }
.st .v.lo { color: #F08A7A; }
.st .k { margin-top: 4px; font-size: 12px; color: var(--ink-mute); }
.st .tier.big { min-width: 54px; height: 40px; font-size: 20px; border-radius: 11px; }
.st-empty .k { font-size: 14px; color: var(--ink-dim); margin: 0; }
.illus { margin: 10px 0 0; font-size: 13px; color: #F0B0A6; }

.champ-layout { padding: 20px 0 48px; }

.crosses{padding:18px;margin-top:14px;border:1px solid #293648;border-radius:12px;background:#0d141e;color:#e3eaf3}
.cross-title,.cross-groups{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
.cross-title h2{color:#f3e5cd;font-size:18px;margin:0}
.crosses p,.crosses small{font-size:12px;color:#adc0d3}
.crosses button{cursor:pointer;background:none;border:0;color:#eac48b;font:inherit}
.cross-groups>div{flex:1 1 400px;min-width:0}
.cross-groups h3{font-size:14px;margin:4px 0 8px}
.cross-row{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}
.cross-row button{display:grid;justify-items:center;align-content:start;gap:5px;border:1px solid #28384a;background:linear-gradient(#1b2b3d,#111921);border-radius:8px;padding:10px 2px;color:#e0e6ec;font-size:13px}
.cross-row button:hover,.cross-row button:focus-visible{border-color:#eac48b}
.cross-row strong{max-width:100%;overflow-wrap:anywhere}
.cross-row img{width:min(56px,90%);border-radius:6px}
.cross-row span{color:#5bdac3;font-size:16px;font-weight:700}
.cross-groups>div:last-child:not(:only-child) span{color:#ffa59a}
@media(max-width:500px){.cross-row{grid-template-columns:repeat(2,minmax(0,1fr))}}
.routes{margin-top:20px;min-width:0}
.routes h2{font-size:16px;margin:0 0 10px;color:#dadcea}
.route-options{display:flex;align-items:stretch;gap:4px;overflow-x:auto;scrollbar-width:thin}
.route-options button{background:#121621;border:1px solid #303341;border-bottom:0;display:flex;align-items:center;text-align:left;gap:10px;padding:8px 14px;color:#c1c5d5;border-radius:6px 6px 0 0;cursor:pointer;font:inherit;font-size:14px;line-height:1.2;flex-shrink:0;min-width:162px}
.route-options button:hover{background:#212635}
.route-options button[aria-pressed=true]{background:#25253a;border-color:#646285;color:white;box-shadow:inset 0 2px #b6b0f4}
.route-options small{display:block;color:#a6aabb;font-size:11px;margin-top:3px}
.pair{display:flex;gap:3px}
.pair img{width:29px;height:29px;border-radius:5px}
.routes .strip{border:1px solid #393949;border-radius:0 6px 6px 6px}
.routes footer{display:flex;justify-content:space-between;gap:6px 16px;flex-wrap:wrap;font-size:12px;line-height:1.45;color:#adb4c7;padding:8px 2px}
.routes footer span:first-child{color:#d9c595}
@media(max-width:640px){.route-options button{padding:7px;min-width:145px;max-width:195px}.route-options strong{font-size:12px}.pair img{width:23px;height:23px}}
.switch-champ{display:flex;align-items:center;gap:6px;max-width:100%;flex-wrap:wrap}
.switch-champ input,.switch-champ button{padding:9px 12px;border:1px solid #425867;color:#ebf3f6;border-radius:6px;background:#0c1923;font:inherit}
.switch-champ input{min-width:0;width:180px;flex:1}
.switch-champ button{color:#f4cd8a;cursor:pointer}
.switch-champ small{flex-basis:100%}

/* Matchups (sin datos aún) */
.empty { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 10px; padding: 48px 24px; }
.empty .ico {
  width: 64px;
  height: 64px;
  border-radius: 18px;
  display: grid;
  place-items: center;
  background: rgba(10, 200, 185, 0.1);
  border: 1px solid rgba(10, 200, 185, 0.3);
  color: #7FE9DE;
}
.empty h3 { margin: 6px 0 0; font-size: 20px; }
.empty p { margin: 0; max-width: 440px; color: var(--ink-dim); font-size: 14.5px; }
.none { margin: 0; padding: 8px; font-size: 13px; color: var(--ink-mute); }

@media (max-width: 860px) {
  /* Tablet: las cinco cifras en una fila (antes quedaba 4 + 1). */
  .stats { grid-template-columns: repeat(6, minmax(0, 1fr)); }
  .st { padding: 18px 8px 20px; }
  .st .v { font-size: 26px; }
  .st .v small { font-size: 15px; }
}
@media (max-width: 560px) {
  /* Cifras en dos columnas; el puesto ocupa toda la fila. */
  .stats { grid-template-columns: 1fr 1fr; }
  .st { padding: 16px 10px 18px; border-right: 0; border-bottom: 1px solid rgba(255, 255, 255, 0.05); }
  .st:nth-child(odd) { border-right: 1px solid rgba(255, 255, 255, 0.05); }
  .st:last-child { grid-column: 1 / -1; border-right: 0; border-bottom: 0; }
  .st .v { font-size: 26px; }
  .rolebox small { display: none; }
  .champ-layout { padding-top: 16px; }
}

.setup,.setup span{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.setup{margin:14px 0;padding:14px;background:#0b1c28;border-left:2px solid #c6a567}
.setup strong,.setup small{width:100%;color:#e6c997}
.setup b{padding:7px;border:1px solid #33586a;color:#90e6eb}
.role-picks,.versus,.duel-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.role-picks{gap:2px}.role-picks button,.versus button{background:#121f2b;color:#d9e6ef;border:1px solid #334450;padding:6px;cursor:pointer;border-radius:6px}
.role-picks button{display:grid;justify-items:center;gap:4px;min-width:42px}
.role-picks button[aria-pressed=true]{border-color:#68d6d1;background:#18414a}
.role-picks button:disabled{opacity:.42;cursor:default}
.role-picks small{font-size:10px}.vs,.versus span,.duel-row strong{color:#efc985}
.comparison{background:linear-gradient(110deg,#0d2735,#171825);padding:16px;margin-top:12px;border:1px solid #435260;border-radius:12px}
.versus img{width:38px;border-radius:50%}.comparison p{font-size:13px;color:#c1cbdb}
.duel-row{margin-top:12px;font-size:14px}.duel-row b{min-width:62px}.track{flex:1;background:#995858;height:7px;min-width:50px}.track i{display:block;height:100%;background:#56c5c6}
@media(max-width:650px){.switch-champ{width:100%}.vs{font-size:12px}.switch-champ input{width:100px}.role-picks{width:100%}.role-picks button{flex:1}}
.source-switch{display:flex;align-items:center;flex-wrap:wrap;gap:9px;margin-top:18px}
.source-switch select{color:#ebd3a6;background:#0d1a26;border:1px solid #a68b54;padding:8px}
.cooldown{font-size:13px;color:#81dbe2}
.skill-row img{border-radius:8px}
.quick-items,.quick-items span{display:flex;align-items:center;gap:9px;flex-wrap:wrap}
.quick-items{gap:12px 20px}
.quick-items img{border-radius:6px;border:1px solid #ac925a}
.skill-row{display:flex;align-items:start;gap:12px;padding:12px 0;border-top:1px solid #ffffff14}
.skill-row b{border:1px solid #a68b54;color:#91e7ef;min-width:30px;text-align:center;padding:3px}
.skill-row p,.tips{margin:5px 0 0}
.tips{padding-left:18px}
.tips li+li{margin-top:8px}
</style>
