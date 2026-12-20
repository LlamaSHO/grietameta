<script setup>
import { computed, ref } from 'vue';
import { useGameData } from '@/composables/useGameData';
import ArkDataState from '@/components/ark/ArkDataState.vue';
import ArkFeaturedCreatures from '@/components/ark/ArkFeaturedCreatures.vue';
import ArkMapViewer from '@/components/ark/ArkMapViewer.vue';
import { maps } from '@/components/ark/homeData';

const catalogue = useGameData('/data/ark/criaturas.json');
const selectedMap = ref(maps[0]);
// Mapa abierto en el visor (null = cerrado).
const viewing = ref(null);

function openMap(map) {
  selectedMap.value = map;
  viewing.value = map;
}
const chapter = ref(0);
const scenes = ['rex','superviviente','bioluz','secuoyas','bosque','jinetes'];
const sections = [
  { title: 'Criaturas', to: '/ark/criaturas', image: 'raptores', note: '933 en el bestiario', text: 'Doma, comida, montura y en qué mapa vive cada una' },
  { title: 'Mapas', to: '/ark#mapas', image: 'secuoyas', note: '12 mapas', text: 'Biomas, cuevas, recursos y criaturas exclusivas' },
  { title: 'Engramas', to: '/ark/engramas', image: 'superviviente', note: 'Por nivel', text: 'Qué aprender primero y qué cuesta fabricarlo' },
  { title: 'Recursos', to: '/ark/recursos', image: 'pradera', note: 'Dónde farmear', text: 'Metal, cristal, perla, aceite… y con qué criatura' },
  { title: 'Guías', to: '/ark/guias', image: 'jinetes', note: 'Bases y granjas', text: 'Cría, granjas automáticas y sistemas útiles' },
];
const story = [
  ['The Island', 'Despiertas en la playa. Los tres obeliscos y los primeros jefes.', '#62b43c'],
  ['Scorched Earth', 'El desierto, las wyverns y el Manticore.', '#e2b13c'],
  ['Aberration', 'Un ARK roto bajo tierra y Rockwell.', '#3e92e0'],
  ['Extinction', 'La Tierra corrompida y los titanes.', '#e0493a'],
  ['Genesis: Part 1', 'La simulación de HLN-A y sus misiones.', '#3e92e0'],
  ['Genesis: Part 2', 'La nave colonia y el final de la historia.', '#e0493a'],
];
const chapters = story.map(([name, text], index) => ({
  ...maps.find(map => map.name === name), text, scene: scenes[index],
}));
const island = computed(() => chapters[chapter.value]);
</script>

<template>
  <div class="ark dosier">
    <section class="expedition" aria-label="Historia de ARK">
      <div class="chapter" :key="island.name">
        <img class="terrain" :src="'/images/ark/fondos/'+island.scene+'.webp'" alt="" fetchpriority="high">
        <div class="intro">
          <span>Historia de ARK / Capítulo 0{{ chapter+1 }}</span>
          <h1>{{ island.name }}</h1>
          <p>{{ island.text }}</p>
          <div class="actions">
            <RouterLink class="start" to="/ark/mi-primera-partida">Mi primera partida</RouterLink>
            <RouterLink :to="{ name:'ark-creatures', query:{ mapa:island.name } }">Explorar criaturas</RouterLink>
          </div>
        </div>
        <button
          type="button"
          class="map"
          aria-haspopup="dialog"
          :aria-label="'Ampliar el mapa de '+island.name"
          :style="{backgroundPosition:island.position}"
          @click="viewing = island"
        ></button>
      </div>
      <nav class="chapters" aria-label="Elige un capítulo">
        <button v-for="(item,i) in chapters" :key="item.name" :aria-pressed="chapter===i" @click="chapter=i">
          <i :style="{backgroundPosition:item.position}" aria-hidden="true"></i>
          <span><small>0{{i+1}}</small>{{item.name}}</span>
        </button>
      </nav>
    </section>

    <section class="wrap blk" aria-labelledby="ark-sections">
      <header class="bh"><span class="kk">Explora</span><h2 id="ark-sections">Todo ARK en un sitio</h2></header>
      <div class="sxs">
        <RouterLink v-for="section in sections" :key="section.title" :to="section.to" class="sx">
          <img :src="'/images/ark/fondos/' + section.image + '.webp'" alt="" loading="lazy" decoding="async">
          <span class="sx-n">{{ section.note }}</span><b>{{ section.title }}</b><small>{{ section.text }}</small>
        </RouterLink>
      </div>
    </section>

    <div class="leaf-div" aria-hidden="true">❦</div>
    <section class="wrap blk" aria-labelledby="ark-featured">
      <header class="bh">
        <span class="kk">Criaturas destacadas</span><h2 id="ark-featured">Elige tu próxima doma</h2>
        <p>Algunas de las más útiles, con su dosier. En la página de criaturas están todas, con sus variantes y filtros por mapa.</p>
      </header>
      <ArkDataState :request="catalogue">
        <ArkFeaturedCreatures :creatures="catalogue.data.criaturas" />
      </ArkDataState>
    </section>

    <div class="leaf-div" aria-hidden="true">❦</div>
    <section id="mapas" class="wrap blk" aria-labelledby="ark-maps">
      <header class="bh">
        <span class="kk">Los mapas</span><h2 id="ark-maps">Doce ARK para sobrevivir</h2>
        <p>Abre un mapa para verlo en grande, acercarte y pasar a sus criaturas o a los recursos.</p>
      </header>
      <div class="mps">
        <button
          v-for="map in maps"
          :key="map.name"
          type="button"
          class="mp"
          aria-haspopup="dialog"
          :aria-current="selectedMap === map ? 'true' : undefined"
          @click="openMap(map)"
        >
          <i :style="{ backgroundPosition: map.position }" aria-hidden="true"></i><b>{{ map.name }}</b>
        </button>
      </div>
      <p class="mpd"><b>{{ selectedMap.name }}</b> · {{ selectedMap.description }}</p>
    </section>

    <div class="leaf-div" aria-hidden="true">❦</div>
    <section class="wrap blk" aria-labelledby="ark-story">
      <header class="bh"><span class="kk">Por dónde empezar</span><h2 id="ark-story">El orden de la historia</h2></header>
      <ol class="hist">
        <li v-for="[name, description, color] in story" :key="name" :style="{ '--ob': color }"><b>{{ name }}</b><small>{{ description }}</small></li>
      </ol>
      <p class="hist-nota">The Center, Ragnarok, Valguero, Crystal Isles, Lost Island y Fjordur son mapas gratuitos: juégalos cuando quieras.</p>
    </section>

    <ArkMapViewer v-if="viewing" :key="viewing.name" :map="viewing" @close="viewing = null" />
  </div>
</template>

<style scoped src="../../components/ark/home.css"></style>
<style scoped src="../../components/ark/expedition.css"></style>
