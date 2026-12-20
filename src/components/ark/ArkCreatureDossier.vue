<script setup>
import ArkBookmark from './ArkBookmark.vue';
import { computed, ref, watch } from 'vue';
import { dossierTile, iconTile } from './bestiarySprites';

const props = defineProps({
  creature: { type: Object, required: true },
  maps: { type: Array, required: true },
  sheets: { type: Object, required: true },
});
const portraits = ['Astrocetus','Astrodelphis','Bloodstalker','Crystal Wyvern','Ferox',
  'Maewing','Magmasaur','Noglin','Shadowmane','Voidwyrm'];
const portrait = computed(() => portraits.indexOf(props.creature.p));
const illustration = computed(() => {
  const pos = portrait.value % 5;
  return {
    backgroundImage: 'url(/images/ark/referencias/field-' + (portrait.value < 5 ? 1 : 2) + '.png)',
    backgroundPosition: (pos % 3 * 50) + '% ' + (pos < 3 ? 0 : 100) + '%'
  };
});
const modes = computed(() => [
  ...(props.creature.capture ? [['capture','Captura del juego']] : []),
  ...(portrait.value >= 0 ? [['drawing','Ilustración · IA']] : []),
  ...(props.creature.render ? [['render','Modelo']] : []),
  ...(props.creature.reference ? [['sheet','Dosier']] : []),
  ['icon','Icono'],
]);
const imageMode = ref();
watch(() => props.creature.p, () => { imageMode.value = modes.value[0][0]; }, { immediate: true });
const sourceName = computed(() => ({
  capture: props.creature.captureName, render: props.creature.renderName, sheet: props.creature.reference?.species,
  drawing: props.creature.captureName, icon: props.creature.iconName,
})[imageMode.value]);
const file = computed(() => (imageMode.value === 'render' ? props.creature.render : props.creature.capture)?.split('/').pop().replace(/^640px-/, ''));
const habitats = { T: 'tierra', A: 'aire', W: 'agua' };
const appearances = computed(() => [...new Set(props.creature.m.map(index => props.maps[index]).filter(Boolean))]);
const wiki = computed(() => 'https://ark.wiki.gg/wiki/' + encodeURIComponent(props.creature.p.replaceAll(' ', '_')));
</script>

<template>
  <aside tabindex="-1" aria-label="Ficha de criatura" aria-live="polite">
    <div class="dimg">
      <img v-if="imageMode === 'capture'" class="capture" :src="creature.capture" :alt="'Captura de '+sourceName">
      <img v-else-if="imageMode === 'render'" class="capture" :src="creature.render" :alt="'Modelo de '+sourceName">
      <div v-else-if="imageMode === 'drawing'" class="field-art" :style="illustration" role="img" :aria-label="'Interpretación artística de '+sourceName"></div>
      <span v-else-if="imageMode === 'sheet'" class="dos" role="img" :aria-label="'Dosier de ' + sourceName" :style="dossierTile(creature.reference.tile, sheets)"></span>
      <img v-else-if="creature.iconUrl || portrait >= 0" width="160" height="160" style="object-fit:contain" :src="creature.iconUrl || '/images/ark/referencias/'+creature.p.replaceAll(' ','_')+'.png'" :alt="'Icono de '+sourceName">
      <span v-else class="ico big" :style="iconTile(creature.ii, sheets)" role="img" :aria-label="'Icono de '+sourceName"></span>
    </div>
    <div v-if="modes.length > 1" class="art-picker" role="group" aria-label="Imagen de la criatura">
      <button v-for="[mode,label] in modes" :key="mode" type="button" :aria-pressed="imageMode === mode" @click="imageMode=mode">{{label}}</button>
    </div>
    <p class="src">
      <template v-if="imageMode==='drawing'">Interpretación de Grieta Meta generada con IA a partir de la captura.</template>
      <a v-else-if="['capture','render'].includes(imageMode)" :href="'https://ark.wiki.gg/wiki/File:'+file" target="_blank" rel="noopener">{{imageMode==='render' ? 'Modelo' : 'Captura'}} en la wiki de ARK ↗</a>
      <template v-else-if="imageMode==='icon'">Icono de la wiki de ARK.</template>
      <template v-else>Dosier de campo.</template>
      <strong v-if="sourceName !== creature.p"> Referencia de {{ sourceName }}. El aspecto puede variar.</strong>
    </p>
    <em>{{ creature.v ? (creature.b === creature.p ? 'Variante' : 'Variante de ' + (creature.reference?.species || creature.b)) : 'Especie' }}</em>
    <h2>{{ creature.n }}</h2>
    <ArkBookmark :name="creature.p" />
    <p v-if="creature.us" class="uso">{{ creature.us }}</p>
    <div class="tags">
      <span v-for="[label, enabled] in [['Domable', creature.tm], ['Montura', creature.rd], ['Se cría', creature.br]]" :key="label" :class="enabled ? 'ok' : 'no'" :aria-label="label + (enabled ? ': sí' : ': no')">{{ label }}</span>
    </div>
    <dl class="dl">
      <dt>Grupo</dt><dd>{{ creature.gr }}</dd>
      <dt>Dieta</dt><dd>{{ creature.di || '—' }}</dd>
      <dt>Carácter</dt><dd>{{ creature.ca || '—' }}</dd>
      <dt>Hábitat</dt><dd>{{ [...creature.h].map(code => habitats[code]).filter(Boolean).join(', ') || '—' }}</dd>
      <dt>Silla</dt><dd>{{ creature.sl ? 'Nivel ' + creature.sl : '—' }}</dd>
      <template v-if="creature.me"><dt>Doma</dt><dd>{{ creature.me }}</dd></template>
      <template v-if="creature.fv"><dt>Comida</dt><dd>{{ creature.fv }}</dd></template>
      <dt>Juego</dt><dd>{{ creature.g === 'EA' ? 'Evolved y Ascended' : creature.g === 'A' ? 'Ascended' : 'Evolved' }}</dd>
    </dl>
    <h3>Dónde aparece</h3>
    <div class="mps2"><span v-for="map in appearances" :key="map">{{ map }}</span><span v-if="!appearances.length">Sin datos de mapa</span></div>
    <a class="wk" :href="wiki" target="_blank" rel="noopener">Ficha completa en la wiki ↗</a>
    <p class="src">Datos y dosieres: ARK Official Community Wiki.</p>
  </aside>
</template>

<style scoped src="./creatureDossier.css"></style>