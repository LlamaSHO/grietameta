<template>
  <!-- Arranque Hextech: un engranaje de latón y un anillo de luz azul que giran
       en sentidos opuestos alrededor de un marco hexagonal con un cristal
       facetado en el centro. Geometría propia, sin personajes.
       Cada capa que se mueve sin parar (halo, anillos, venas, destello) es su
       propio elemento y solo cambia transform u opacity. -->
  <div ref="screen" class="atlas">
    <div class="plate">
      <div class="rig" aria-hidden="true">
        <i class="halo"></i>

        <!-- Anillo exterior: latón con dientes de engranaje. -->
        <svg class="spin spin-out" viewBox="0 0 320 320">
          <defs>
            <linearGradient id="hx-brass" x2=".36" y2="1" gradientUnits="objectBoundingBox">
              <stop stop-color="#fff0b0"/><stop offset=".32" stop-color="#b39056"/>
              <stop offset=".58" stop-color="#efd49a"/><stop offset="1" stop-color="#705131"/>
            </linearGradient>
          </defs>
          <path v-for="n in 24" :key="n" :transform="`rotate(${n * 15} 160 160)`" d="M154 14h12l-2 11h-8z" fill="#9a7a48" stroke="#4a3820" stroke-width="1"/>
          <circle cx="160" cy="160" r="132" fill="none" stroke="url(#hx-brass)" stroke-width="10"/>
          <circle cx="160" cy="160" r="122" fill="none" stroke="#6e5634" stroke-width="1.5" stroke-dasharray="2 6"/>
        </svg>

        <!-- Anillo interior: banda de latón, arcos de luz azul y cristales engastados. -->
        <svg class="spin spin-in" viewBox="0 0 320 320">
          <circle cx="160" cy="160" r="108" fill="none" stroke="url(#hx-brass)" stroke-width="4"/>
          <circle cx="160" cy="160" r="100" fill="none" stroke="#3fb8d6" stroke-width="9" stroke-opacity=".18" stroke-dasharray="80 24.72"/>
          <circle cx="160" cy="160" r="100" fill="none" stroke="#7fe3f6" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="80 24.72"/>
          <g v-for="n in 6" :key="n" :transform="`rotate(${n * 60 + 30} 160 160) translate(160 52)`">
            <path class="stud" d="m0-7 5 7-5 7-5-7z" fill="#6fe0f0" stroke="#2a2214" stroke-width="1"/>
          </g>
        </svg>

        <!-- Marco hexagonal de latón con puntales hacia el anillo. -->
        <svg class="frame" viewBox="0 0 320 320">
          <path class="engrave" d="M160 82L227.55 121V199L160 238L92.45 199V121Z" fill="#0a1824" fill-opacity=".55" stroke="url(#hx-brass)" stroke-width="3" stroke-linejoin="round"/>
          <path class="engrave" d="M160 90L220.62 125V195L160 230L99.38 195V125Z" fill="none" stroke="#7a5c35" stroke-width="1.2" stroke-linejoin="round"/>
          <g v-for="n in 6" :key="n" :transform="`rotate(${n * 60} 160 160)`">
            <!-- Color sólido: un degradado por caja no pinta una línea recta (caja de ancho cero). -->
            <path class="engrave" d="M160 82V64" fill="none" stroke="#caa66a" stroke-width="4" stroke-linecap="round"/>
            <circle cx="160" cy="62" r="3" fill="#d9bb7c" stroke="#4a3820" stroke-width="1"/>
          </g>
        </svg>

        <!-- Venas de energía azul entre el cristal y el marco. -->
        <svg class="veins" viewBox="0 0 320 320">
          <g fill="none" stroke-linecap="round">
            <path d="M160 104V90M190 136L220.62 125M190 184L220.62 195M160 216V230M130 184L99.38 195M130 136L99.38 125" stroke="#3fb8d6" stroke-width="6" stroke-opacity=".2"/>
            <path d="M160 104V90M190 136L220.62 125M190 184L220.62 195M160 216V230M130 184L99.38 195M130 136L99.38 125" stroke="#8eeaff" stroke-width="1.4"/>
            <circle cx="160" cy="160" r="62" stroke="#4cc6e8" stroke-width="1" stroke-dasharray="3 5" stroke-opacity=".6"/>
          </g>
        </svg>

        <!-- Cristal facetado sujeto por garras de latón. -->
        <svg class="gem" viewBox="0 0 320 320">
          <polygon class="facet" points="160,104 130,136 160,148" fill="#8fe9f6"/>
          <polygon class="facet" points="160,104 190,136 160,148" fill="#2aa3c9"/>
          <polygon class="facet" points="130,136 130,184 160,172 160,148" fill="#1d7fa8"/>
          <polygon class="facet" points="190,136 190,184 160,172 160,148" fill="#0f5a82"/>
          <polygon class="facet" points="130,184 160,216 160,172" fill="#164f78"/>
          <polygon class="facet" points="190,184 160,216 160,172" fill="#0b3558"/>
          <path d="M160 104L190 136V184L160 216L130 184V136ZM160 104V148M130 136L160 148L190 136M160 148V172M130 184L160 172L190 184M160 172V216" fill="none" stroke="#c8f7ff" stroke-width=".8" stroke-opacity=".5" stroke-linejoin="round"/>
          <g fill="url(#hx-brass)" stroke="#4a3820" stroke-width="1" stroke-linejoin="round">
            <path d="M150 96h20l-10 10z"/>
            <path d="M150 224h20l-10-10z"/>
            <path d="M121 148l10 12-10 12z"/>
            <path d="M199 148l-10 12 10 12z"/>
          </g>
        </svg>

        <i class="spark"></i>
      </div>
      <p>La Grieta del Invocador</p>
      <small><i></i>Invocando</small>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from "vue";
import { createTimeline, stagger, svg } from "animejs";

const screen = ref(null);
let entry;
onMounted(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const find = (selector) => screen.value.querySelectorAll(selector);
  // Entrada única y corta (menos de 1 s, sin esperas): el conjunto se asienta,
  // el latón se graba, el cristal se enciende faceta a faceta y se encienden
  // los cristales del anillo. Los giros y el pulso de luz son CSS.
  entry = createTimeline()
    .add(find(".plate"), { opacity: [0, 1], y: [8, 0], duration: 430 }, 0)
    .add(find(".rig"), { scale: [0.92, 1], ease: "outExpo", duration: 900 }, 0)
    .add(svg.createDrawable(find(".engrave")), { draw: ["0 0", "0 1"], ease: "inOutQuad", duration: 650, delay: stagger(40) }, 80)
    .add(find(".facet"), { opacity: [0, 1], duration: 320, delay: stagger(45) }, 300)
    .add(find(".stud"), { opacity: [0, 1], duration: 260, delay: stagger(50) }, 520);
});
onBeforeUnmount(() => entry?.revert());
</script>

<style scoped>
.atlas { position:absolute; inset:0; display:grid; place-items:center; overflow:hidden; color:#edd4a2; background:radial-gradient(ellipse at 50% 42%,#12303d 0%,#0a1a23 36%,#060d14 76%); }
.plate { width:min(92vw,510px,90vh); text-align:center; }

/* Escenario cuadrado: cada capa ocupa todo el cuadro y se mueve por su cuenta. */
.rig { position:relative; width:min(78vw,360px,56vh); aspect-ratio:1; margin:0 auto; }
.rig > svg { position:absolute; inset:0; display:block; width:100%; height:100%; overflow:visible; }
.spin { transform-origin:50% 50%; }

.halo { position:absolute; inset:17%; border-radius:50%; background:radial-gradient(circle,rgba(150,236,250,.5) 0%,rgba(63,184,214,.22) 38%,rgba(20,80,120,.08) 58%,transparent 71%); }
.spark { position:absolute; left:50%; top:32.5%; width:12%; aspect-ratio:1; border-radius:50%; background:radial-gradient(circle,#fff 0 9%,rgba(160,240,252,.85) 22%,rgba(80,200,230,.25) 42%,transparent 64%); transform:translate(-50%,-50%); opacity:.75; pointer-events:none; }

p { margin:18px 0 15px; font:500 clamp(22px,4.8vw,36px)/1.1 Cinzel,Georgia,serif; }
small { display:inline-flex; align-items:center; gap:10px; font:600 10px/1.4 system-ui; letter-spacing:.24em; text-transform:uppercase; color:#a7c2c2; }
small i { width:5px; height:5px; background:#75d6d7; transform:rotate(45deg); }

@media (max-width:480px) {
  .rig { width:min(80vw,58vh); }
  p { margin-top:12px; }
}

/* Movimiento continuo: solo transform y opacity, sobre capas HTML/SVG raíz. */
@media (prefers-reduced-motion:no-preference) {
  .spin-out { animation:turn 28s linear infinite; }
  .spin-in { animation:turn 18s linear infinite reverse; }
  .halo { animation:hum 2.6s ease-in-out infinite alternate; }
  .veins { animation:flow 1.7s ease-in-out infinite alternate; }
  .spark { animation:glint 2.8s ease-in-out -1.6s infinite; }
  small i { animation:beacon 1.4s ease-in-out infinite alternate; }
}
@keyframes turn { to { transform:rotate(360deg); } }
@keyframes hum { from { opacity:.6; transform:scale(.95); } to { opacity:1; transform:scale(1.05); } }
@keyframes flow { from { opacity:.45; } to { opacity:1; } }
@keyframes glint {
  0%, 55% { opacity:0; transform:translate(-50%,-50%) scale(.3); }
  72% { opacity:1; transform:translate(-50%,-50%) scale(1); }
  100% { opacity:0; transform:translate(-50%,-50%) scale(.55); }
}
@keyframes beacon { to { opacity:.3; } }
</style>
