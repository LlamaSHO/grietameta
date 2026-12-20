<script setup>
import { notes } from './mapNotes';
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';

// Visor de un mapa de ARK en un <dialog> modal. La lámina de miniaturas sirve de respaldo hasta cargar el mapa individual.
// El zoom y el arrastre
// solo tocan transform, así que no se repinta la imagen al moverla.
const props = defineProps({ map: { type: Object, required: true } });
const emit = defineEmits(['close']);

const paper = ref(false);
const marker = ref(null);
const info = computed(() => notes[props.map.name]);
const wiki = computed(() => 'https://ark.wiki.gg/wiki/'+encodeURIComponent(props.map.name.replaceAll(' ','_')));
const frame = ref(null);
let origin;
function choose(e) {
  if(!origin || !frame.value || Math.hypot(e.clientX-origin.x,e.clientY-origin.y)>6) return;
  place(e.clientX, e.clientY);
}
function place(clientX, clientY) {
  const r=frame.value.getBoundingClientRect();
  mark((clientX-r.left)/r.width, (clientY-r.top)/r.height);
}
function mark(horizontal, vertical) {
  const norm = n=>Math.min(100,Math.max(0,100*n));
  marker.value={lat:norm(vertical),lon:norm(horizontal)};
}
function artifact(){
  marker.value={lat:info.value[5],lon:info.value[6]};
  reset();
}
const MIN = 1;
const MAX = 4;
const STEP = 1.5;
const PAN = 48;

const dialog = ref(null);
const stage = ref(null);
const scale = ref(1);
const x = ref(0);
const y = ref(0);
const dragging = ref(false);
const pointers = new Map();
let pinch = null;
let opener = null;
let pressedBackdrop = false;

const zoomLabel = computed(() => `${Math.round(scale.value * 100)} %`);
const transform = computed(() => `translate3d(${x.value}px, ${y.value}px, 0) scale(${scale.value})`);
const atMin = computed(() => scale.value <= MIN + 0.001);
const atMax = computed(() => scale.value >= MAX - 0.001);
const creaturesLink = computed(() => ({ name: 'ark-creatures', query: { mapa: props.map.name } }));

// El mapa nunca deja ver el fondo: el desplazamiento se limita a lo que
// sobresale de la ventana con el zoom actual.
function clampPan() {
  const box = stage.value?.getBoundingClientRect();
  if (!box) return;
  const limitX = (box.width * (scale.value - 1)) / 2;
  const limitY = (box.height * (scale.value - 1)) / 2;
  x.value = Math.min(limitX, Math.max(-limitX, x.value));
  y.value = Math.min(limitY, Math.max(-limitY, y.value));
}

// Punto respecto al centro de la ventana del mapa.
function fromCenter(clientX, clientY) {
  const box = stage.value?.getBoundingClientRect();
  if (!box) return [0, 0];
  return [clientX - box.left - box.width / 2, clientY - box.top - box.height / 2];
}

// Amplía manteniendo quieto el punto (px, py) que hay bajo el cursor o los dedos.
function zoomTo(next, px = 0, py = 0) {
  const target = Math.min(MAX, Math.max(MIN, next));
  const ratio = target / scale.value;
  x.value = px - (px - x.value) * ratio;
  y.value = py - (py - y.value) * ratio;
  scale.value = target;
  clampPan();
}

function zoomBy(factor) {
  zoomTo(scale.value * factor);
}

function reset() {
  scale.value = 1;
  x.value = 0;
  y.value = 0;
}

function onWheel(event) {
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  event.preventDefault();
  const delta = event.deltaMode === 1 ? event.deltaY * 33 : event.deltaY;
  const [px, py] = fromCenter(event.clientX, event.clientY);
  zoomTo(scale.value * Math.exp(-Math.max(-120, Math.min(120, delta)) * 0.002), px, py);
}

function onDoubleClick(event) {
  if (!atMin.value) return reset();
  const [px, py] = fromCenter(event.clientX, event.clientY);
  zoomTo(STEP * STEP, px, py);
}

function pinchState() {
  const [a, b] = [...pointers.values()];
  return {
    distance: Math.hypot(a.x - b.x, a.y - b.y) || 1,
    mid: fromCenter((a.x + b.x) / 2, (a.y + b.y) / 2),
  };
}

function onPointerDown(event) {
  if (event.pointerType === 'mouse' && event.button !== 0) return;
  try { event.currentTarget.setPointerCapture(event.pointerId); } catch { /* puntero ya suelto */ }
  origin = pointers.size ? null : {x:event.clientX,y:event.clientY};
  pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
  dragging.value = true;
  if (pointers.size === 2) pinch = pinchState();
}

function onPointerMove(event) {
  const last = pointers.get(event.pointerId);
  if (!last) return;
  if (origin && Math.hypot(event.clientX-origin.x, event.clientY-origin.y)>6) origin=null;
  pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
  if (pointers.size === 1) {
    x.value += event.clientX - last.x;
    y.value += event.clientY - last.y;
    clampPan();
  } else if (pointers.size === 2 && pinch) {
    const now = pinchState();
    x.value += now.mid[0] - pinch.mid[0];
    y.value += now.mid[1] - pinch.mid[1];
    zoomTo((scale.value * now.distance) / pinch.distance, now.mid[0], now.mid[1]);
    pinch = now;
  }
}

function onPointerUp(event) {
  if (!pointers.has(event.pointerId)) return;
  if (event.type === 'pointerup') choose(event);
  origin = null;
  pointers.delete(event.pointerId);
  if (pointers.size < 2) pinch = null;
  if (!pointers.size) dragging.value = false;
}

function onKey(event) {
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  const moves = { ArrowLeft: [PAN, 0], ArrowRight: [-PAN, 0], ArrowUp: [0, PAN], ArrowDown: [0, -PAN] };
  const move = moves[event.key];
  if (event.key === 'Enter' || event.key === ' ') {
    // Usa el destino del desplazamiento aunque todavía se esté animando.
    const grid = frame.value;
    const map = grid.offsetParent;
    mark((map.clientWidth/2 - x.value/scale.value - grid.offsetLeft)/grid.offsetWidth,
         (map.clientHeight/2 - y.value/scale.value - grid.offsetTop)/grid.offsetHeight);
  } else if (move) {
    if (atMin.value) return;
    x.value += move[0];
    y.value += move[1];
    clampPan();
  } else if (event.key === '+' || event.key === '=') {
    zoomBy(STEP);
  } else if (event.key === '-' || event.key === '_') {
    zoomBy(1 / STEP);
  } else if (event.key === '0') {
    reset();
  } else {
    return;
  }
  event.preventDefault();
}

// Cierra al pulsar el fondo, pero no si el gesto empezó dentro (arrastrar
// el mapa y soltar fuera no debe cerrarlo).
function onDialogPointerDown(event) {
  pressedBackdrop = event.target === dialog.value;
}

function onDialogClick(event) {
  if (pressedBackdrop && event.target === dialog.value) close();
  pressedBackdrop = false;
}

function close() {
  if (dialog.value?.open) dialog.value.close();
  else emit('close');
}

function onClosed() {
  if (opener?.isConnected) opener.focus({ preventScroll: true });
  emit('close');
}

onMounted(() => {
  opener = document.activeElement;
  try {
    dialog.value.showModal();
  } catch {
    dialog.value.setAttribute('open', '');
  }
  window.addEventListener('resize', clampPan);
});

onBeforeUnmount(() => window.removeEventListener('resize', clampPan));
</script>

<template>
  <dialog
    ref="dialog"
    class="vw"
    aria-labelledby="ark-viewer-title"
    aria-describedby="ark-viewer-desc"
    @close="onClosed"
    @pointerdown="onDialogPointerDown"
    @click="onDialogClick"
  >
    <div class="vw-in">
      <header class="vw-head">
        <div>
          <span class="vw-kk">Mapa de ARK</span>
          <h2 id="ark-viewer-title">{{ map.name }}</h2>
          <p id="ark-viewer-desc">{{ map.description }}</p>
        </div>
        <button type="button" class="vw-x" aria-label="Cerrar el mapa" @click="close">
          <span aria-hidden="true">×</span>
        </button>
      </header>

      <div
        ref="stage"
        class="vw-stage"
        :class="{ 'is-zoomed': !atMin, 'is-dragging': dragging }"
        role="group"
        aria-roledescription="visor de mapa"
        :aria-label="`Mapa de ${map.name}`"
        aria-describedby="ark-viewer-help"
        tabindex="0"
        @wheel="onWheel"
        @pointerdown="onPointerDown"
        @pointermove="onPointerMove"
        @pointerup="onPointerUp"
        @pointercancel="onPointerUp"
        @lostpointercapture="onPointerUp"
        @dblclick="onDoubleClick"
        @keydown="onKey"
      >
        <div class="vw-map" :style="{ backgroundPosition: map.position, transform }">
          <img v-if="map.file && !paper" :src="'/images/ark/mapas/'+map.file" alt="" draggable="false" @error="$event.target.hidden=true">
          <div class="grid-gps" ref="frame" :class="{paper}">
            <template v-for="i in 9" :key="i">
              <small :style="{left:i*10+'%',top:'2%'}">{{i*10}}</small>
              <small :style="{top:i*10+'%',left:'2%'}">{{i*10}}</small>
            </template>
            <b v-if="marker" :style="{top:marker.lat+'%',left:marker.lon+'%',transform:'translate(-50%,-50%) scale('+(1/scale)+')'}"></b>
          </div>
        </div>
      </div>

      <div class="vw-tools" role="group" aria-label="Zoom del mapa">
        <button type="button" class="vw-btn" aria-label="Alejar" :aria-disabled="atMin" @click="zoomBy(1 / STEP)">−</button>
        <output class="vw-level" aria-live="polite"><span class="vw-sr">Zoom </span>{{ zoomLabel }}</output>
        <button type="button" class="vw-btn" aria-label="Acercar" :aria-disabled="atMax" @click="zoomBy(STEP)">+</button>
        <button type="button" class="vw-btn vw-reset" @click="reset">Reiniciar</button>
      </div>

      <section class="fieldnotes">
        <div class="map-mode">
          <button type="button" class="vw-btn" :aria-pressed="!paper" @click="paper=false">Relieve</button>
          <button type="button" class="vw-btn" :aria-pressed="paper" @click="paper=true">Papel</button>
        </div>
        <output>{{marker ? 'Lat. '+marker.lat.toFixed(1)+' · Lon. '+marker.lon.toFixed(1) : 'Toca el mapa para marcar un punto'}}</output>
        <small>Cuadrícula orientativa. Puede variar respecto al GPS del juego.</small>
        <h3 v-if="info">Cuaderno de campo</h3>
        <dl v-if="info">
          <dt>Para empezar</dt><dd>{{info[0]}}</dd>
          <dt>Mayor riesgo</dt><dd>{{info[1]}}</dd>
          <dt>Materiales</dt><dd>{{info[2]}}</dd>
          <dt>Engrama sugerido</dt><dd><RouterLink :to="{path:'/ark/engramas',query:{ficha:info[3]}}">{{info[3]}} ↗</RouterLink></dd>
          <dt>Exploración</dt>
          <dd v-if="info.length>5">
            <button type="button" @click="artifact">Marcar artefacto del Cazador · {{info[4]}} ({{info[5]}}, {{info[6]}})</button>
            <a href="https://ark.wiki.gg/wiki/Artifact_of_The_Hunter" target="_blank" rel="noopener">Fuente y entradas ↗</a>
          </dd>
          <dd v-else>{{info[4]}}</dd>
        </dl>
        <a :href="wiki" target="_blank" rel="noopener">Guía de {{map.name}} en la wiki ↗</a>
      </section>
      <nav class="vw-links" aria-label="Más sobre este mapa">
        <RouterLink :to="creaturesLink">Criaturas de {{ map.name }}</RouterLink>
        <RouterLink :to="{path:'/ark/recursos',query:{mapa:map.name}}">Recursos y dónde farmear</RouterLink>
      </nav>

      <p id="ark-viewer-help" class="vw-help">
        Amplía con la rueda, pellizcando o con las teclas + y −. Arrastra o usa las flechas para moverte.
        Pulsa Intro o Espacio para marcar el centro del visor y 0 para reiniciar el zoom.
        <a v-if="map.file" class="vw-credit" :href="'https://ark.wiki.gg/wiki/File:'+map.file" target="_blank" rel="noopener">Mapa · ARK Official Community Wiki ↗</a>
      </p>
    </div>
  </dialog>
</template>

<style scoped>
.vw {
  --vw-bg: #141d0e;
  --vw-tx: #f1ebdc;
  --vw-mu: #bfc6a8;
  --vw-ac: #d9a441;
  --vw-pp: #eae0c8;
  --vw-ink: #2b2a1e;
  box-sizing: border-box;
  width: min(1000px, calc(100vw - 24px));
  max-width: none;
  max-height: calc(100vh - 24px);
  max-height: calc(100dvh - 24px);
  margin: auto;
  padding: 0;
  overflow: auto;
  overscroll-behavior: contain;
  border: 1px solid rgba(234, 224, 200, 0.22);
  border-radius: 6px;
  background: var(--vw-bg);
  color: var(--vw-tx);
  box-shadow: 0 30px 80px rgba(0, 0, 0, 0.6);
}

.vw::backdrop {
  background: rgba(5, 9, 3, 0.82);
}

.vw * {
  box-sizing: border-box;
}

.vw-in {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  grid-template-areas: "head" "stage" "tools" "notes" "links" "help";
  gap: 16px;
  padding: 16px;
}

.vw-head {
  grid-area: head;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.vw-kk {
  font: 700 13px/1 Kalam, "Segoe Print", cursive;
  letter-spacing: 0.06em;
  color: var(--vw-ac);
}

.vw-head h2 {
  margin: 6px 0 0;
  font: 700 34px/1 Kalam, "Segoe Print", cursive;
  color: var(--vw-pp);
}

.vw-head p {
  margin: 6px 0 0;
  color: var(--vw-mu);
  font-size: 15px;
  line-height: 1.4;
}

.vw-x,
.vw-btn {
  display: inline-grid;
  place-items: center;
  min-width: 44px;
  min-height: 44px;
  padding: 0 12px;
  border: 2px solid var(--vw-pp);
  border-radius: 4px;
  background: transparent;
  color: var(--vw-pp);
  font: 700 20px/1 Kalam, "Segoe Print", cursive;
  cursor: pointer;
}

.vw-x {
  flex: none;
  padding: 0;
  font-size: 28px;
}

.vw-x:hover,
.vw-btn:hover {
  background: var(--vw-pp);
  color: var(--vw-ink);
}

.vw-btn[aria-disabled="true"] {
  opacity: 0.45;
  cursor: not-allowed;
}

.vw-btn[aria-disabled="true"]:hover {
  background: transparent;
  color: var(--vw-pp);
}

.vw-stage {
  grid-area: stage;
  position: relative;
  justify-self: center;
  width: min(100%, max(240px, calc(100vh - 320px)));
  width: min(100%, max(240px, calc(100dvh - 320px)));
  aspect-ratio: 1;
  overflow: hidden;
  border-radius: 3px;
  background: #0b120a;
  box-shadow: 0 0 0 6px var(--vw-pp), 0 18px 40px rgba(0, 0, 0, 0.55);
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
  cursor: zoom-in;
}

.vw-stage.is-zoomed {
  cursor: grab;
}

.vw-stage.is-zoomed.is-dragging {
  cursor: grabbing;
}

.vw-credit {color:inherit;text-decoration:underline}
.vw-map img {width:100%;height:100%;pointer-events:none}
.vw-map {
  position: absolute;
  inset: 0;
  background: url(/images/ark/mapas.webp) 0 0 / 400% 300% no-repeat;
  transform-origin: 50% 50%;
  will-change: transform;
}

.vw-tools {
  grid-area: tools;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.vw-level {
  min-width: 64px;
  text-align: center;
  font: 700 18px/1 Kalam, "Segoe Print", cursive;
  font-variant-numeric: tabular-nums;
}

.vw-reset {
  font-size: 17px;
}

.vw-sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}

.vw-links {
  grid-area: links;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.vw-links a {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  padding: 8px 16px;
  border: 2px solid var(--vw-pp);
  border-radius: 4px;
  color: var(--vw-pp);
  font: 700 17px/1.15 Kalam, "Segoe Print", cursive;
  text-decoration: none;
}

.vw-links a:first-child {
  border-color: var(--vw-ac);
  background: var(--vw-ac);
  color: var(--vw-ink);
}

.vw-links a:hover {
  background: var(--vw-pp);
  border-color: var(--vw-pp);
  color: var(--vw-ink);
}

.vw-help {
  grid-area: help;
  margin: 0;
  color: var(--vw-mu);
  font-size: 13px;
  line-height: 1.45;
}

.vw-x:focus-visible,
.vw-btn:focus-visible,
.vw-links a:focus-visible {
  outline: 3px solid var(--vw-ac);
  outline-offset: 3px;
}

.vw-stage:focus-visible {
  outline: 3px solid var(--vw-ac);
  outline-offset: 9px;
}

@media (min-width: 820px) {
  .vw-in {
    grid-template-columns: minmax(0, 1fr) 260px;
    grid-template-rows: auto auto auto 1fr;
    grid-template-areas: "stage head" "stage tools" "stage notes" "stage links" "stage help";
    align-items: start;
    gap: 18px 26px;
    padding: 22px;
  }

  .vw-stage {
    width: min(100%, max(240px, calc(100vh - 84px)));
    width: min(100%, max(240px, calc(100dvh - 84px)));
  }

  .vw-links {
    flex-direction: column;
    align-items: stretch;
  }
}

@media (prefers-reduced-motion: no-preference) {
  .vw[open] {
    animation: vw-open 0.22s ease-out;
  }

  .vw[open]::backdrop {
    animation: vw-fade 0.22s ease-out;
  }

  .vw-map {
    transition: transform 0.18s ease-out;
  }

  .is-dragging .vw-map {
    transition: none;
  }
}

@keyframes vw-open {
  from {
    opacity: 0;
    transform: translateY(10px) scale(0.98);
  }
}

@keyframes vw-fade {
  from {
    opacity: 0;
  }
}
.fieldnotes{grid-area:notes;font:14px/1.35 system-ui;color:#e5e9d8}
.fieldnotes h3{margin:12px 0 6px;font:700 21px Kalam,cursive}
.fieldnotes dl{margin:0}.fieldnotes dd{margin:0 0 8px}
.fieldnotes dt,.fieldnotes a,.fieldnotes dd button{color:#f2c578}
.fieldnotes dd button{cursor:pointer;background:none;text-decoration:underline;border:0;text-align:left;padding:0;font:inherit;display:block}
.map-mode{display:flex;gap:6px;margin-bottom:8px}.map-mode button{flex:1}
.map-mode button[aria-pressed=true]{background:#eae0c8;color:#182016}
.fieldnotes output,.fieldnotes small{display:block}.fieldnotes small{color:#bec6b6}
.grid-gps{position:absolute;inset:0;pointer-events:none;background:linear-gradient(90deg,#15242142 1px,transparent 1px),linear-gradient(#15242142 1px,transparent 1px);background-size:10% 10%}
.grid-gps.paper{inset:2.5% 1.4% .8% 2.3%;background:none}
.grid-gps small,.grid-gps b{position:absolute;transform:translate(-50%,-50%)}
.grid-gps small{font:600 clamp(8px,1vw,11px) system-ui;color:white;background:#091613b5;padding:1px}
.grid-gps.paper small{display:none}
.grid-gps b{background:#ffbc37;border:2px solid #fff;box-shadow:0 0 0 3px #312012;width:14px;height:14px;border-radius:50%}
@media(min-width:820px){.vw-stage{position:sticky;top:14px}.vw-in{grid-template-rows:auto auto auto auto 1fr}}
</style>
