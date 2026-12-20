<script setup>
import { computed, nextTick, onMounted, ref, watch } from 'vue';

const steps = [
  { id: 'costa', title: 'Oriéntate en la costa', art: 'pradera',
    goal: 'Busca una zona tranquila cerca del agua. Elige un punto de referencia para volver sin perderte.',
    tasks: ['Localiza agua y una zona despejada', 'Recoge piedras, fibra, paja y madera'],
    links: [['Dónde conseguir madera', '/ark/recursos?q=Madera'], ['Tu primer día', '/ark/guias#primer-dia']] },
  { id: 'equipo', title: 'Prepara tus herramientas', art: 'superviviente',
    goal: 'Un engrama es una receta que aprendes. Antes de gastar puntos, comprueba el nivel y los materiales que pide.',
    tasks: ['Consulta el engrama del pico de piedra', 'Reúne los materiales y fabrica tus primeras herramientas'],
    links: [['Pico de piedra', '/ark/engramas?q=Pico%20de%20piedra'], ['Hacha de piedra', '/ark/engramas?q=Hacha%20de%20piedra']] },
  { id: 'noche', title: 'Pasa tu primera noche', art: 'bosque',
    goal: 'Vuelve a tu punto de referencia antes de anochecer. Reserva comida y agua para la mañana.',
    tasks: ['Prepara comida y agua', 'Enciende una hoguera y guarda suministros'],
    links: [['Hoguera', '/ark/engramas?q=Hoguera'], ['Primer día en The Island', '/ark/guias#primer-dia']] },
  { id: 'base', title: 'Levanta un refugio', art: 'secuoyas',
    goal: 'Empieza con un espacio pequeño que puedas ampliar. Una cama te permitirá reaparecer en la base.',
    tasks: ['Cierra el refugio con suelo, paredes, puerta y techo', 'Coloca una cama y una caja de almacenamiento'],
    links: [['Elegir ubicación', '/ark/guias#ubicacion-island'], ['Construir la base', '/ark/guias#base-paja-madera']] },
  { id: 'doma', title: 'Elige tu primera criatura', art: 'raptores',
    goal: 'Busca una especie cercana en el bestiario. Comprueba qué come y su método de doma antes de acercarte.',
    tasks: ['Consulta la ficha y reúne el alimento', 'Completa tu primera doma'],
    links: [['Abrir bestiario', '/ark/criaturas'], ['Entender la doma', '/ark/guias#doma-ko-pasiva']] },
  { id: 'ruta', title: 'Sal de expedición', art: 'jinetes',
    goal: 'Elige un recurso que necesites. Prepara una ruta corta desde la base y deja espacio para traerlo de vuelta.',
    tasks: ['Prepara provisiones y revisa el mapa', 'Regresa a la base con los recursos'],
    links: [['Mapa de la isla', '/ark#mapas'], ['Empezar con el metal', '/ark/guias#granja-metal']] },
  { id: 'jefes', title: 'Planifica tu primer jefe', art: 'rex',
    goal: 'Este objetivo es a largo plazo. Revisa los requisitos de la arena en tu partida y prepara una lista de lo que aún te falta.',
    tasks: ['Elige el primer jefe y anota los requisitos de acceso', 'Planifica las criaturas y suministros del grupo'],
    links: [['Criaturas', '/ark/criaturas'], ['Cría e impronta', '/ark/guias#cria-impronta']] },
];
const storageKey = 'gm.ark.first-game.island.v1';
const saved = ref(true);
const taskKey = (item, index) => item.id + '-' + index;
const ids = steps.flatMap(item => item.tasks.map((_, i) => taskKey(item, i)));
const done = ref([]);
try {
  const values = JSON.parse(localStorage.getItem(storageKey) || '[]');
  if (Array.isArray(values)) done.value = ids.filter(id => values.includes(id));
} catch { saved.value = false; }
watch(done, values => {
  try {
    localStorage.setItem(storageKey, JSON.stringify(values));
    saved.value = true;
  } catch { saved.value = false; }
});
const complete = item => item.tasks.every((_, i) => done.value.includes(taskKey(item, i)));
const first = steps.findIndex(item => !complete(item));
const current = ref(first < 0 ? steps.length - 1 : first);
const stageNav = ref(null);
function showCurrent() {
  const nav = stageNav.value;
  const item = nav?.querySelector('[aria-current]');
  if (item && nav.scrollWidth > nav.clientWidth) {
    nav.scrollLeft += item.getBoundingClientRect().left - nav.getBoundingClientRect().left;
  }
}
onMounted(showCurrent);
watch(current, () => nextTick(showCurrent));
const step = computed(() => steps[current.value]);
const allDone = computed(() => done.value.length === ids.length);
</script>

<template>
  <div class="journey">
    <div class="frame">
      <RouterLink class="back" to="/ark">‹ ARK / The Island</RouterLink>
      <header>
        <h1>Mi primera partida</h1>
        <div class="progress">
          <b aria-live="polite">{{ allDone ? 'Ruta completada' : done.length + ' de ' + ids.length + ' objetivos' }}</b>
          <progress aria-label="Objetivos completados" :value="done.length" :max="ids.length" />
          <small>{{ saved ? 'El progreso se guarda en este navegador.' : 'No se pudo guardar. El progreso es temporal.' }}</small>
        </div>
      </header>
      <div class="layout">
        <nav ref="stageNav" aria-label="Etapas de la partida">
          <button v-for="(item,i) in steps" :key="item.id" :aria-current="i===current ? 'step' : undefined"
            :aria-label="item.title + (complete(item) ? ', completada' : '')" @click="current=i">
            <span>{{ complete(item) ? '✓' : '0'+(i+1) }}</span>{{ item.title }}
          </button>
        </nav>
        <article :key="step.id">
          <div class="landscape" :style="{backgroundImage: 'url(/images/ark/fondos/'+step.art+'.webp)'}">
            <h2>{{ step.title }}</h2>
          </div>
          <div class="content">
            <p>{{ step.goal }}</p>
            <label v-for="(task,i) in step.tasks" :key="task">
              <input v-model="done" type="checkbox" :value="taskKey(step,i)">{{ task }}
            </label>
            <div class="links"><RouterLink v-for="[title,path] in step.links" :key="path" :to="path">{{ title }}</RouterLink></div>
            <div class="actions">
              <button :disabled="!current" @click="current--">Anterior</button>
              <button v-if="current<steps.length-1" class="next" @click="current++">Siguiente etapa</button>
              <button v-else-if="!allDone" class="next" @click="current=steps.findIndex(s=>!complete(s))">Volver a pendientes</button>
              <RouterLink v-else class="next" to="/ark/guias">Explorar guías</RouterLink>
            </div>
          </div>
        </article>
      </div>
    </div>
  </div>
</template>

<style scoped>
.journey{--a:#9ef1da;--ink:#f6f5eb;--dim:#b5cbc7;--line:#c5f7ea30;background:radial-gradient(ellipse at 75% 5%,#153a3e,transparent 58%),#081518;color:var(--ink);min-height:80vh;padding:32px 0 84px}
.frame{width:min(92%,1220px);margin:auto}
header,.actions,.links{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap}
header{margin:16px 0 28px}
h1,h2{font:normal clamp(40px,5vw,76px)/1.08 Impact,'Arial Narrow',sans-serif;margin:0}
h2{font-size:clamp(30px,3vw,48px)}
.progress{display:grid;gap:5px;width:min(100%,310px)}
progress{width:100%;height:10px;accent-color:var(--a)}
small,p,.back{color:var(--dim)}
.layout{display:grid;grid-template-columns:29% minmax(0,1fr);gap:4%}
button,a{color:inherit;font:inherit;cursor:pointer;background:none;border:0;text-underline-offset:4px}
button:disabled{opacity:.45;cursor:default}
nav button{display:flex;align-items:center;gap:16px;width:100%;text-align:left;padding:19px 12px;border-top:1px solid var(--line);font-weight:600}
nav span{color:var(--a);font-variant-numeric:tabular-nums}
nav button[aria-current],nav button:hover{background:#a0ffe412;color:var(--a)}
article{background:#0d2226;border:1px solid var(--line)}
.landscape{position:relative;isolation:isolate;background-size:cover;background-position:center 45%;display:flex;align-items:end;min-height:clamp(165px,24vh,300px);padding:24px 4%}
.landscape:before{content:'';position:absolute;inset:0;background:linear-gradient(transparent 15%,#0d2226);z-index:-1}
.content{padding:0 4% 24px}
p{margin:0 0 16px;line-height:1.55;max-width:65ch}
label{display:flex;align-items:center;gap:12px;padding:12px 0;border-top:1px solid var(--line);cursor:pointer}
input{width:20px;height:20px;accent-color:var(--a);flex:none}
.links{justify-content:flex-start;margin:14px 0 24px;color:var(--a)}
.links a{text-decoration:underline}
.next{background:var(--a);color:#082122;font-weight:700;padding:12px 18px}
:is(button,a,input):focus-visible{outline:2px solid var(--a);outline-offset:3px}
@media(prefers-reduced-motion:no-preference){article{animation:arrive .32s ease-out}@keyframes arrive{from{opacity:.35;transform:translateY(7px)}}}
@media(max-width:780px){.journey{padding-top:18px;padding-bottom:120px}.layout{display:block}header{margin-bottom:14px}nav{display:flex;overflow:auto;margin-bottom:12px}nav button{white-space:nowrap;gap:8px;padding:13px 10px}.links{gap:10px 18px}.actions{gap:8px}.next{padding:12px}h2{font-size:29px}}
</style>
