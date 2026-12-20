<template>
  <!-- Cabecera de la portada (diseño: .zh de CodZombies.dc.html) -->
  <section class="zh" id="inicio">
    <div class="zh-bg" aria-hidden="true">
      <img src="/images/cod-zombis/cod-hero.webp" alt="" fetchpriority="high" decoding="async" />
      <span class="grain"></span><span class="fog"></span>
    </div>
    <div class="wrap zh-in">
      <span class="kicker">Call of Duty · Black Ops 1 a 4</span>
      <h1 class="stencil">Zombis</h1>
      <p class="lead">De un cine abandonado en 1963 al final del Aether: <b>26 mapas</b> con su Pack-a-Punch, ventajas, armas de pared y Easter eggs paso a paso, con los spoilers tapados hasta que tú quieras.</p>
      <div class="cta">
        <RouterLink class="btn-r" to="/cod-zombis/black-ops">
          Empieza por Black Ops
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12" /><polyline points="13 6 19 12 13 18" /></svg>
        </RouterLink>
        <a class="btn-o" href="#historia">La historia del Aether</a>
      </div>
      <dl class="stats">
        <div><dt class="sc">4</dt><dd>juegos de Treyarch</dd></div>
        <div><dt class="sc">26</dt><dd>mapas con ficha</dd></div>
        <div><dt class="sc">22</dt><dd>Easter eggs principales</dd></div>
        <div><dt class="sc">2010–2018</dt><dd>de Kino a Tag der Toten</dd></div>
      </dl>
    </div>
    <div class="dusk" aria-hidden="true">
      <span class="beam"></span>
      <i v-for="i in 24" :key="i" :style="{'--x':(i*41%100)+'%', '--delay':(i*17%60)/10+'s', '--travel':-(42+i*13%98)+'px'}"></i>
    </div>
    <CodRunners />
    <svg class="rubble" viewBox="0 0 1200 42" preserveAspectRatio="none" aria-hidden="true">
      <path fill="#0b0908" d="M0 7l34 4 4 6 80 2 22 5 38-5 74 7 28-4 60 6 34-8 7 6 184-2 23 5 58-3 23 4 166-8 31 5 95-7 12-10 42 13 43-7 83 3 14-7 45-5v50H0z"/>
    </svg>
    <span class="hz" aria-hidden="true"></span>
  </section>
</template>

<script setup>
import CodRunners from "./CodRunners.vue";
</script>

<style scoped>
.dusk,.rubble{position:absolute;inset:auto 0 0;width:100%;pointer-events:none}
.rubble{height:25px}
.dusk{height:180px;background:radial-gradient(ellipse at 68% 115%,#c64c253f,transparent 58%)}
.dusk i{position:absolute;bottom:2px;left:var(--x);height:4px;width:2px;background:#ffb36b;box-shadow:0 0 5px #ff6130;opacity:0}
.beam{position:absolute;bottom:0;left:55%;width:30%;height:230%;transform-origin:top;background:linear-gradient(180deg,#c8e9ff2e,transparent);clip-path:polygon(48% 0,52% 0,100% 100%,0 100%);opacity:0}
@media(prefers-reduced-motion:no-preference){
 .dusk i{animation:ember 3.8s var(--delay) ease-out both}
 .beam{animation:sweep 7s .9s ease-in-out both}
}
@keyframes ember{0%,100%{opacity:0}24%{opacity:.92}to{transform:translate(54px,var(--travel)) rotate(36deg)}}
@keyframes sweep{0%,100%{opacity:0}0%{transform:rotate(45deg)}30%,66%{opacity:.85}100%{transform:rotate(-39deg)}}
</style>
