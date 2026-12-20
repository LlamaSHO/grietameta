<template>
  <div ref="screen" class="gl-screen sol-lol">
    <div class="composition">
      <svg class="crest" viewBox="0 0 520 440" aria-hidden="true">
        <defs>
          <linearGradient :id="goldId" x1="0" x2="0.9" y1="0" y2="1">
            <stop stop-color="#ffe7a5" />
            <stop offset=".53" stop-color="#c39143" />
            <stop offset="1" stop-color="#75502a" />
          </linearGradient>
          <radialGradient :id="mapId">
            <stop stop-color="#193f53" />
            <stop offset="1" stop-color="#091823" />
          </radialGradient>
          <linearGradient :id="crystalId" x1="0" x2="1" y1="0" y2="1">
            <stop stop-color="#d8fbff" />
            <stop offset=".48" stop-color="#49d8f4" />
            <stop offset="1" stop-color="#157bce" />
          </linearGradient>
          <clipPath :id="clipId">
            <path d="M260 73 414 184V256L260 367 106 256V184Z" />
          </clipPath>
        </defs>

        <g fill="none" stroke="#a48248" opacity=".39">
          <circle cx="260" cy="220" r="196" stroke-dasharray="1 9" />
          <path d="M52 63h47m322 0h47m0 314h-47m-322 0H52M52 63v36m416-36v36m0 278v-36M52 377v-36" />
          <path d="M38 220h61m322 0h61M260 12v42m0 332v42" />
        </g>
        <g fill="#e4c078">
          <path d="m38 216 4 4-4 4-4-4Zm444 0 4 4-4 4-4-4ZM260 8l4 4-4 4-4-4Zm0 416 4 4-4 4-4-4Z" />
        </g>

        <path d="M260 48 440 177v86L260 392 80 263v-86Z" fill="#09131d" stroke="#7a603d" />
        <path d="M260 61 426 180v80L260 379 94 260v-80Z" fill="none" stroke="#7a603d" />
        <g class="terrain" :clip-path="`url(#${clipId})`">
          <rect x="106" y="73" width="308" height="294" :fill="`url(#${mapId})`" />
          <path d="M106 168 183 109l12 47 54 48-35 51-64-18-44 25Zm308 104-77 59-12-47-54-48 35-51 64 18 44-25Z" fill="#204a51" />
          <path d="m120 185 52-45 7 38 47 33-19 25-55-17-32 10m280 26-52 45-7-38-47-33 19-25 55 17 32-10" fill="none" stroke="#3e6866" />
          <path d="m142 182 20-18 5 26 34 24-36-8-23 8m236 44-20 18-5-26-34-24 36 8 23-8" fill="none" stroke="#52796f" opacity=".7" />
          <path d="M131 322c58-45 71-18 100-81 14-30 44-14 58-42 29-63 42-36 100-81" fill="none" stroke="#0b253c" stroke-width="24" />
          <path data-draw d="M131 322c58-45 71-18 100-81 14-30 44-14 58-42 29-63 42-36 100-81" fill="none" stroke="#59caea" stroke-width="2" opacity=".83" />
          <path d="m132 251 7 16 113 88 129-89 7-15v-62l-7-16-113-88-129 89-7 15zM140 258l240-76" fill="none" stroke="#a98c5b" stroke-width="1.5" opacity=".85" />
          <path d="M157 192l13 8m45-55 9 12m-18 110-11 11m168-30-13-8m-45 55-9-12m18-110 11-11" fill="none" stroke="#729083" stroke-width="2" />
          <g stroke-width="1.4">
            <path d="m140 250 9 8-9 8-9-8Zm44 42 5 5-5 5-5-5Zm48 36 5 5-5 5-5-5Z" fill="#1f668b" stroke="#9de5fb" />
            <path d="m380 174 9 8-9 8-9-8Zm-44-36 5 5-5 5-5-5Zm-48-36 5 5-5 5-5-5Z" fill="#9c5d4d" stroke="#ffc19e" />
          </g>
        </g>

        <g fill="none" :stroke="`url(#${goldId})`" stroke-linejoin="round">
          <path data-draw d="M260 48 440 177v86L260 392 80 263v-86Z" stroke-width="2.4" />
          <path data-draw d="M260 73 414 184v72L260 367 106 256v-72Z" stroke-width="1.3" />
          <path d="m80 177 26 7m0 72-26 7m360-86-26 7m0 72 26 7M260 48v25m0 294v25" opacity=".65" />
        </g>
        <g class="runes" fill="none" stroke="#e9c37b" stroke-width="1.6" stroke-linecap="round">
          <path d="m189 67 5-9 6 10-6 9v-12m126 2 6-9 5 9-5 10v-12" />
          <path d="m121 109 10 3-2 9 9 3m-9-12 8-6m262 3-10 3 2 9-9 3m9-12-8-6" />
          <path d="m55 205 9 8-9 8m0-8h12m398-8-9 8 9 8m0-8h-12" />
          <path d="m121 331 10-3-2-9 9-3m-9 12 8 6m262-3-10-3 2-9-9-3m9 12-8 6" />
          <path d="m189 373 5 9 6-10-6-9v12m126-2 6 9 5-9-5-10v12" />
        </g>

        <g class="keystone">
          <path d="M260 134 280 163 317 168 320 201 340 220 320 239 317 272 280 277 260 306 240 277 203 272 200 239 180 220 200 201 203 168 240 163Z" fill="#0c2230" stroke="#09121c" stroke-width="6" />
          <path d="m260 134 20 29 37 5 3 33 20 19-20 19-3 33-37 5-20 29-20-29-37-5-3-33-20-19 20-19 3-33 37-5Z" fill="none" :stroke="`url(#${goldId})`" stroke-width="2" />
          <path d="m210 175 27 5-16 24-24 16 24 16 16 24-27 5m100-90-27 5 16 24 24 16-24 16-16 24 27 5" fill="none" stroke="#b89255" stroke-width="1.5" />
          <path d="m260 158 37 62-37 62-37-62Z" :fill="`url(#${crystalId})`" stroke="#b9f3fa" stroke-width="1.3" />
          <path d="m260 158 13 62-13 62-13-62Z" fill="#e0fcff" opacity=".49" />
          <path d="m223 220 37 13 37-13-37 62Z" fill="#0757a5" opacity=".54" />
          <path d="m260 181 14 39-14 16-14-16Z" fill="none" stroke="#e5fdff" stroke-width="1.3" />
        </g>
      </svg>

      <p class="status">Invocando la Grieta…</p>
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
const goldId = `${id}-gold`;
const mapId = `${id}-map`;
const crystalId = `${id}-crystal`;
const clipId = `${id}-clip`;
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
  const traces = svg.createDrawable(root.querySelectorAll("[data-draw]"));
  entrance = createTimeline({
    autoplay: false,
    defaults: { ease: "outQuart" },
    onComplete: () => {
      delete root.dataset.entering;
      waiting.value = true;
    },
  })
    .add(traces, { draw: ["0 0", "0 1"], duration: 730, delay: stagger(85) }, 0)
    .add(root.querySelector(".terrain"), { opacity: [0.3, 1], duration: 550 }, 130)
    .add(root.querySelectorAll(".runes path"), { opacity: [0, 1], duration: 280, delay: stagger(43) }, 180)
    .add(root.querySelector(".keystone"), { opacity: [0, 1], scale: [0.78, 1], duration: 580 }, 470);

  preference.addEventListener("change", reduceMotion);
  entrance.play();
});

onBeforeUnmount(() => {
  preference?.removeEventListener("change", reduceMotion);
  entrance?.cancel();
});
</script>

<style scoped>
.sol-lol {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  overflow: hidden;
  color: #ffe4aa;
  background:
    radial-gradient(ellipse at 50% 45%, #153144 0%, #0a1723 43%, #060b13 79%);
}

.composition {
  display: grid;
  justify-items: center;
  gap: 14px;
  padding: 16px;
  text-align: center;
}

.crest {
  display: block;
  width: min(520px, 92vw, 104vh);
  height: auto;
}

.keystone {
  transform-box: fill-box;
  transform-origin: center;
}

[data-entering] .terrain {
  opacity: 0.3;
}

[data-entering] .keystone,
[data-entering] .runes path {
  opacity: 0;
}

.status {
  margin: 0;
  color: #ffe4aa;
  font: 500 clamp(18px, 4.8vw, 28px)/1.2 "Palatino Linotype", Palatino, Georgia, serif;
  letter-spacing: 0.045em;
}

.indicator {
  width: 7px;
  height: 7px;
  border: 1px solid #8adced;
  rotate: 45deg;
  opacity: 0.72;
}

.indicator.waiting {
  animation: sol-lol-wait 1.45s ease-in-out infinite alternate;
}

@keyframes sol-lol-wait {
  from { transform: scale(0.75); opacity: 0.45; }
  to { transform: scale(1.15); opacity: 1; }
}

@media (prefers-reduced-motion: reduce) {
  .indicator.waiting { animation: none; }
}
</style>
