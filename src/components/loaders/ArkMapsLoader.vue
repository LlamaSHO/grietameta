<template>
  <div class="gl-screen islands">
    <div class="pages" aria-hidden="true">
      <i v-for="(position,index) in ['0% 0%', '66.667% 0%', '0% 50%']"
        :key="position" :style="{ backgroundPosition: position, '--offset': index - 1 }"></i>
    </div>
    <div class="legend">The Island &nbsp; / &nbsp; Scorched Earth &nbsp; / &nbsp; Aberration</div>
  </div>
</template>

<style scoped>
.islands {
  background: linear-gradient(#051016a0,#041014ee),url('/images/ark/fondos/raptores.webp') center/cover;
  --ease: cubic-bezier(.16,.76,.25,1);
}
.pages { display: grid; place-items: center; margin-bottom: 8vh; }
.pages i {
  grid-area: 1/1;
  width: min(33vw,44vh);
  aspect-ratio: 1;
  background: url('/images/ark/mapas.webp') no-repeat 0 0/400% 300%;
  transform: translateX(calc(var(--offset)*79%)) rotate(calc(var(--offset)*9deg));
  box-shadow: 0 20px 46px #000a;
}
.pages i:nth-child(2) { z-index: 1; }
.legend {
  position: absolute;
  bottom: 9%;
  text-align: center;
  font: 500 clamp(14px,1.7vw,22px) system-ui;
  color: #b1f8d1;
  max-width: 90%;
}
@media (max-width:600px) { .pages i { width: min(36vw,44vh); } }
@media (prefers-reduced-motion:no-preference) {
  .pages i { animation: unfold .75s var(--ease); }
  .legend { animation: rise .37s .43s var(--ease) backwards; }
}
@keyframes rise { from { transform: translateY(25px); opacity: 0; } }
@keyframes unfold { from { transform: translateY(20px) rotate(0deg); opacity: 0; } }
</style>
