<template>
  <div ref="screen" class="gl-screen sol-ark">
    <div class="composition">
      <div class="dossier" aria-hidden="true">
        <div class="page specimen">
          <svg viewBox="0 0 254 294" aria-hidden="true">
            <g fill="none" stroke="#a1865f" opacity=".51">
              <path d="M19 23h216v248H19Z" stroke-dasharray="2 4" />
              <path d="M19 38V23h15m186 0h15v15m0 218v15h-15m-186 0H19v-15" />
              <path d="M45 228h79m-79 11h54m-54 11h68" />
            </g>
            <path d="M60 219C92 202 121 160 135 88c4-18 13-29 25-42" class="stem" data-draw />
            <g fill="#526b38" stroke="#415329" stroke-width="1" stroke-linejoin="round">
              <path d="M90 193c-23 2-36-12-48-34 22 3 42 12 48 34Zm15-18c-23-5-31-20-35-42 19 9 32 22 35 42Zm11-19c-24-12-25-29-23-51 16 14 24 31 23 51Zm9-24c-17-13-20-30-14-49 11 12 19 32 14 49Zm7-26c-11-15-9-30 1-47 7 16 6 32-1 47Zm14-32c-3-20 10-34 32-43-4 17-15 36-32 43Z" />
              <path d="M90 193c16-17 32-16 53-13-14 15-35 21-53 13Zm15-18c16-20 34-23 55-23-11 18-36 27-55 23Zm11-19c9-21 27-30 48-31-8 16-29 33-48 31Zm9-24c10-20 24-25 46-29-11 16-29 29-46 29Zm7-26c10-14 26-23 45-22-10 13-29 24-45 22Z" />
            </g>
            <path d="M49 164c19 9 26 12 41 29m-14-49 29 31m-9-60 20 41m-2-63 11 39m8-64-1 38m38-69-24 37m-14 32 36-17m-43 43 37-23m-46 47 39-24m-50 43 46-17m-61 35 42-9" fill="none" stroke="#b1b675" stroke-width="1" opacity=".8" />
            <g class="prints" fill="#6e5032">
              <path v-for="print in prints" :key="print" :transform="print" d="M0 13c-4-2-5-6-3-10l-8-6-3-5 4 1 8 5 1-10 2-5 2 5 1 11 8-6 5-2-2 5-10 8c2 4 0 8-5 9Z" />
            </g>
          </svg>
        </div>

        <div class="page map">
          <svg viewBox="0 0 254 294" aria-hidden="true">
            <defs>
              <linearGradient :id="islandId" x1="0" y1="0" x2="1" y2="1">
                <stop stop-color="#adb390" />
                <stop offset="1" stop-color="#d0c89a" />
              </linearGradient>
              <linearGradient :id="beamId" x1="0" x2="0" y1="0" y2="1">
                <stop stop-color="white" stop-opacity="0" />
                <stop offset="1" stop-color="white" stop-opacity=".82" />
              </linearGradient>
              <mask :id="maskId">
                <path d="M-7-37h14L2-7h-4Z" :fill="`url(#${beamId})`" />
              </mask>
            </defs>
            <path d="M19 23h216v248H19Z" fill="none" stroke="#a1865f" stroke-dasharray="2 4" opacity=".51" />
            <path d="M19 38V23h15m186 0h15v15m0 218v15h-15m-186 0H19v-15" fill="none" stroke="#a1865f" opacity=".68" />
            <g fill="none" stroke="#8f9776" opacity=".44">
              <path d="M30 86h194M30 132h194M30 178h194M30 224h194M60 43v213m46-213v213m46-213v213m46-213v213" stroke-dasharray="1 5" />
              <path d="M49 75c25 4 32-20 58-16 21 4 30-7 51 5s51 4 64 24c13 21-1 41 4 60s-9 26-12 42c-4 24-22 41-45 42-25 2-36 10-59 3-22-7-37-3-49-21s-2-23-17-41-7-35-14-49 2-33 19-49Z" />
              <path d="M55 232l17 7m124 1 13-5m-169-9 9 4m169-160 8 7M28 66l10-4m159-8 16 4" />
            </g>
            <path d="M48 88c16-7 25 3 39-12 10-10 22-6 35-4 14 2 17-6 29 0 13 7 23 13 39 13 12 0 19 8 22 19 4 14-7 23-5 36 2 14 8 18-2 32-10 13-6 36-22 42-13 5-23 2-34 12-13 12-27 2-44-2-17-5-29 1-36-12-5-8-1-17-6-25-6-12-19-19-20-34s6-17 1-26c-7-12-7-29 4-39Z" :fill="`url(#${islandId})`" stroke="#727857" stroke-width="1.6" />
            <g fill="none" stroke="#808563" opacity=".82">
              <path d="M63 102c18 1 23-18 44-19 15-1 25 4 36 3s26 18 41 13 22 10 11 21-7 22-4 33-16 40-25 42-13 21-33 19-28-13-43-12-9-20-19-33-17-20-12-34 1-24 4-33Z" />
              <path d="M71 111c16 3 22-19 39-21 12-1 24 7 31 4 11-5 25 20 39 14 10-4 14 4 6 14-8 11-6 21-5 34 2 9-10 26-18 30s-14 20-28 19-30-15-38-12-13-16-19-28-19-16-11-29 1-20 4-25Z" />
              <path d="M84 121c9 3 16-18 29-19 8-1 20 5 28 2s22 21 32 17c12-5 0 15-1 23s4 16-6 25-19 28-32 24-21-14-30-13-12-11-16-21-15-14-9-24 2-12 5-14Z" />
              <path d="M101 126c11-14 18-13 28-8s14-4 22 7 13 12 10 24-13 25-24 28-20-10-27-9-7-11-13-18-3-16 4-24Z" />
            </g>
            <path data-draw class="route" d="M72 139c23 12 27-26 52-22s31 29 51 35-4 17-6 40" />
            <g v-for="obelisk in obelisks" :key="obelisk.color" :transform="obelisk.position">
              <g class="obelisk" :style="{ color: obelisk.color }">
                <path d="M-7-37h14L2-7h-4Z" fill="currentColor" :mask="`url(#${maskId})`" />
                <path d="M-7 2 0-2l7 4-7 4Z" fill="#54442e" opacity=".45" />
                <path d="M0-29 6-19 3-5 0 0l-3-5-3-14Z" fill="currentColor" stroke="#f5e6b9" stroke-width="1.1" />
                <path d="M0-27v25m-5-17 5 2 5-2" fill="none" stroke="#fff4d0" stroke-width=".8" opacity=".76" />
              </g>
            </g>
            <g fill="none" stroke="#6e5937">
              <circle cx="204" cy="240" r="11" />
              <path d="m204 225 3 12 12 3-12 3-3 12-3-12-12-3 12-3Z" />
              <path d="m204 225 3 12-3 3-3-3Z" fill="#6e5937" />
            </g>
          </svg>
        </div>

        <div class="spine"></div>
        <div class="cover">
          <svg class="cover-front" viewBox="0 0 254 294" aria-hidden="true">
            <path d="M17 17h220v260H17Z" fill="none" stroke="#b5a279" opacity=".67" />
            <path d="M24 24h206v246H24Z" fill="none" stroke="#b5a279" opacity=".44" />
            <path d="M71 147h112m-56-56v112" stroke="#b5a279" opacity=".42" />
            <path d="m127 104 32 43-32 43-32-43Z" fill="none" stroke="#e2c58d" stroke-width="1.4" />
            <path d="m127 120 14 34-14 16-14-16Z" fill="none" stroke="#e2c58d" />
            <path d="M127 121v48m-14-15 14-5 14 5" fill="none" stroke="#e2c58d" />
          </svg>
          <div class="cover-back"></div>
        </div>
      </div>

      <p class="status">Abriendo el diario…</p>
      <span class="indicator" :class="{ waiting }" aria-hidden="true"></span>
    </div>
  </div>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref, useId } from "vue";
import { createTimeline, stagger, svg } from "animejs";

const screen = ref(null);
const waiting = ref(false);
const id = useId();
const islandId = `${id}-island`;
const beamId = `${id}-beam`;
const maskId = `${id}-mask`;
const prints = [
  "translate(206 158) rotate(21) scale(.56)",
  "translate(184 189) rotate(36) scale(.64)",
  "translate(190 231) rotate(21) scale(.75)",
  "translate(157 252) rotate(33) scale(.84)",
];
const obelisks = [
  { color: "#bb3632", position: "translate(72 139)" },
  { color: "#1978a8", position: "translate(124 117)" },
  { color: "#43782c", position: "translate(169 192)" },
];

const motion = "(prefers-reduced-motion: reduce)";
let entrance;
let preference;

function reduceMotion(event) {
  if (event.matches) entrance?.complete();
}

onMounted(() => {
  preference = window.matchMedia(motion);
  if (preference.matches) return;

  const root = screen.value;
  root.dataset.entering = "";
  const cover = root.querySelector(".cover");
  const traces = svg.createDrawable(root.querySelectorAll("[data-draw]"));
  entrance = createTimeline({
    autoplay: false,
    defaults: { ease: "outQuart" },
    onComplete: () => {
      delete root.dataset.entering;
      waiting.value = true;
    },
  })
    .add(cover, { rotateY: ["0deg", "-180deg"], duration: 720, ease: "inOutCubic" }, 0)
    .add(cover, { opacity: [1, 0], duration: 185 }, 540)
    .add(traces, { draw: ["0 0", "0 1"], duration: 540, delay: stagger(75) }, 400)
    .add(root.querySelectorAll(".obelisk"), { opacity: [0, 1], translateY: [5, 0], duration: 350, delay: stagger(70) }, 550)
    .add(root.querySelectorAll(".prints path"), { opacity: [0, 0.78], duration: 225, delay: stagger(52) }, 670);

  preference.addEventListener("change", reduceMotion);
  entrance.play();
});

onBeforeUnmount(() => {
  preference?.removeEventListener("change", reduceMotion);
  entrance?.cancel();
});
</script>

<style scoped>
@font-face {
  font-family: "Kalam";
  src: url("/images/ark/fonts/Kalam-Bold.ttf") format("truetype");
  font-weight: 700;
  font-display: swap;
}

.sol-ark {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  overflow: hidden;
  color: #fae8ba;
  background:
    radial-gradient(ellipse at 50% 47%, #34412a 0%, #1d291b 45%, #101810 82%);
}

.composition {
  display: grid;
  justify-items: center;
  gap: clamp(9px, 2.5vh, 20px);
  padding: 16px;
  text-align: center;
}

.dossier {
  position: relative;
  perspective: 920px;
  contain: layout;
  box-sizing: border-box;
  width: min(585px, calc(100vw - 32px), 127vh);
  aspect-ratio: 1.68;
  padding: 2% 1.85%;
  display: grid;
  grid-template-columns: 1fr 1fr;
  background: #493825;
  border: 1px solid #9a8054;
  border-radius: 5px 8px 6px 7px;
  box-shadow: 0 18px 38px #0d140eaa;
}

.page {
  min-width: 0;
  min-height: 0;
  border: 1px solid #9f8150;
  background-color: #e2c998;
  background-image: repeating-linear-gradient(4deg, #89714111 0 1px, transparent 1px 4px);
}

.specimen {
  border-radius: 5px 0 0 4px;
  box-shadow: inset -14px 0 19px -16px #48351e;
}

.map {
  border-radius: 0 5px 6px 0;
  box-shadow: inset 14px 0 19px -16px #48351e;
}

.page svg,
.cover svg {
  display: block;
  width: 100%;
  height: 100%;
}

.stem,
.route {
  fill: none;
  stroke-linecap: round;
}

.stem {
  stroke: #4e5b30;
  stroke-width: 2.4;
}

.route {
  stroke: #865531;
  stroke-width: 1.9;
}

.spine {
  position: absolute;
  inset: 4% auto 4% calc(50% - 1px);
  width: 2px;
  background: #80653d;
  z-index: 1;
}

.cover {
  position: absolute;
  inset: 2.8% 2% 2.8% 50%;
  transform-origin: left center;
  transform-style: preserve-3d;
  opacity: 0;
  z-index: 2;
}

[data-entering] .cover {
  opacity: 1;
}

[data-entering] .obelisk,
[data-entering] .prints path {
  opacity: 0;
}

.prints path {
  opacity: 0.78;
}

.cover-front,
.cover-back {
  position: absolute;
  inset: 0;
  box-sizing: border-box;
  border: 1px solid #a18a5f;
  border-radius: 0 5px 6px 0;
  backface-visibility: hidden;
}

.cover-front {
  background:
    repeating-linear-gradient(105deg, #d0bb8614 0 1px, transparent 1px 5px),
    #534b32;
}

.cover-back {
  transform: rotateY(180deg);
  background:
    repeating-linear-gradient(4deg, #8f72451a 0 1px, transparent 1px 4px),
    #c4a775;
}

.status {
  margin: 0;
  color: #fae8ba;
  font: 700 clamp(20px, 5.7vw, 31px)/1.12 "Kalam", "Segoe Print", cursive;
}

.indicator {
  width: 21px;
  height: 2px;
  margin-top: -3px;
  border-radius: 2px;
  background: #e4c88e;
  opacity: 0.66;
}

.indicator.waiting {
  animation: sol-ark-wait 1.35s ease-in-out infinite alternate;
}

@keyframes sol-ark-wait {
  from { transform: scaleX(0.45); opacity: 0.4; }
  to { transform: scaleX(1); opacity: 0.9; }
}

@media (prefers-reduced-motion: reduce) {
  .indicator.waiting { animation: none; }
}
</style>
