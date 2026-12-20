<template>
  <div class="gl-screen gl-zelda">
    <img alt="" src="/images/zelda/hyrule-cielo.jpg" fetchpriority="high">
    <svg viewBox="0 0 300 300" fill="none" stroke="currentColor" aria-hidden="true">
      <g><circle cx="150" cy="150" r="138" stroke-dasharray="1 9" stroke-width="5"/></g>
      <g stroke-width="1.6">
        <circle cx="150" cy="150" r="115"/>
        <path d="M150 49 252 211H48Z M99 130H201L150 211Z M60 150Q150 72 240 150Q150 228 60 150Z"/>
        <circle cx="150" cy="150" r="22"/>
      </g>
    </svg>
    <strong>Hyrule</strong>
  </div>
</template>

<style scoped>
.gl-zelda {
  isolation: isolate;
  background: #0a1014;
  color: #9bffdd;
  --ease: cubic-bezier(.2,.72,.24,1);
}
.gl-zelda img, .gl-zelda::before {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: -2;
  object-fit: cover;
}
.gl-zelda::before {
  content: "";
  background: linear-gradient(0deg,#060a0ff5,#060a0f80,#060a0fa6);
  z-index: -1;
}
svg { width: min(68vw,45vh,420px); }
g { transform-origin: 150px 150px; }
strong {
  position: absolute;
  bottom: 10%;
  font: 550 clamp(20px,3vw,44px) system-ui,sans-serif;
  color: #f1eee4;
}
@media (prefers-reduced-motion:no-preference) {
  img { animation: sky 1.08s var(--ease); }
  g { animation: seal .73s var(--ease) backwards; }
  g + g { animation-duration: .56s; animation-delay: .13s; }
  strong { animation: reveal .44s .19s var(--ease) backwards; }
}
@keyframes sky { from { opacity: .4; transform: scale(1.045); } }
@keyframes seal { from { opacity: 0; transform: rotate(-28deg) scale(.7); } }
@keyframes reveal { from { opacity: 0; transform: translateY(12px); } }
</style>
