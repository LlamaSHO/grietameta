<template>
  <div class="night">
    <div class="orbit" aria-hidden="true">
      <svg viewBox="0 0 480 340">
        <defs>
          <radialGradient id="lunar" cx=".28" cy=".2" r=".77"><stop stop-color="#f6eee2"/><stop offset=".6" stop-color="#999c9f"/><stop offset="1" stop-color="#242b35"/></radialGradient>
          <clipPath id="disc"><circle cx="240" cy="174" r="118"/></clipPath>
          <filter id="dust"><feTurbulence type="fractalNoise" baseFrequency=".085" numOctaves="4" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter>
        </defs>
        <g class="moon-body">
        <circle cx="240" cy="174" r="118" fill="url(#lunar)"/>
        <g clip-path="url(#disc)">
          <rect x="116" y="52" width="248" height="244" filter="url(#dust)" opacity=".55"/>
          <circle v-for="i in 58" :key="i" :cx="125+(i*79)%227" :cy="60+(i*i*31)%231" :r="2+i%13" fill="#141b25" stroke="#f8efdd" opacity=".14"/>
          <g class="crack" fill="none" stroke="#ffce88">
            <path v-for="i in 11" :key="i" :transform="'rotate('+i*32.73+' 209 199)'" d="M209 199l10 -27 -8 -17 22 -21 -7 -28 19 -38 -3 -48m-9 114 21 -10 8 -18" :stroke-width="i%3+1"/>
          </g>
        </g>
        </g>
        <g>
          <g v-for="i in 12" :key="i" :transform="'rotate('+i*30+' 240 174)'">
            <path class="fragment" :style="{'--spread':(-42-i%4*16)+'px'}" d="M240 174l-9-56 12-19 -3-43A118 118 0 0 1 299 71.8L280 110 259 121Z" fill="url(#lunar)" stroke="#ffbe72"/>
          </g>
        </g>
        <g class="trail"><path d="M0 0l-66 65" stroke="#ff8d48" stroke-width="3"/><path d="M-15 3L6 -6 -3 15 -6 6Z" fill="#fff5c7"/></g>
        <circle class="burst" cx="209" cy="199" r="24" fill="#ffe1a3"/>
        <g v-for="i in 40" :key="i" :transform="'rotate('+i*137+' 209 199)'">
          <path class="shard" :style="{'--range':(80+i*7%140)+'px'}" d="M206 197l9 -12 -3 15Z" :fill="i%2?'#ffbf76':'#95928b'"/>
        </g>
      </svg>
    </div>
    <div class="brand">
      <img src="/images/home/logo-cod.png" alt="Call of Duty">
      <div class="round"><i v-for="n in 5" :key="n"></i></div>
      <span>MOON &nbsp; / &nbsp; PACK-A-PUNCH &nbsp; / &nbsp; ORIGINS</span>
    </div>
  </div>
</template>
<style scoped>
.night{position:absolute;inset:0;overflow:hidden;background:radial-gradient(ellipse at 47% 30%,#25313d,transparent 58%),linear-gradient(#030508 60%,#200e09);color:#e5cab4;display:grid;place-items:center}
.night:before{content:'';position:absolute;inset:0;background:radial-gradient(#fff9 .65px,transparent 1px) 0 0/71px 59px,radial-gradient(#ffe8d577 .8px,transparent 1px) 7px 31px/113px 87px}
.orbit{position:absolute;top:31%;left:50%;width:min(115vw,74vh);transform:translate(-50%,-50%);animation:vanish 1s 2s both}
svg{display:block;width:100%;overflow:visible}
.moon-body{animation:rupture 3s both}
.fragment{animation:split 1s 2s both}
@keyframes rupture{0%,67%{opacity:1}72%,100%{opacity:0}}
@keyframes split{0%{opacity:0}10%{opacity:.9}100%{transform:translateY(var(--spread));opacity:0}}
.trail{animation:launch 1.45s .2s both;filter:drop-shadow(0 0 6px #ff8e47)}
.crack{animation:ignite .4s 1.62s both;filter:drop-shadow(0 0 6px #ff5200)}
.burst{transform-origin:209px 199px;animation:shock .8s 1.65s both}
.shard{animation:scatter 1.2s 1.65s both}
.brand{text-align:center;width:min(78vw,550px);position:absolute;top:55%;animation:reveal 1.4s 1.55s both}
img{width:100%;display:block;filter:drop-shadow(0 5px 12px #000)}
span{font:600 clamp(9px,2.1vw,12px) system-ui;letter-spacing:.24em}
.round{display:flex;justify-content:center;gap:8px;margin:18px auto;position:relative}
i{background:#d5482a;width:4px;height:29px;transform:skew(-8deg);box-shadow:0 0 8px #ea451933}
i:last-child{position:absolute;width:60px;height:4px;top:12px;transform:rotate(-24deg)}
@keyframes launch{from{transform:translate(-50px,458px)}98%{opacity:1}to{transform:translate(209px,199px);opacity:0}}
@keyframes ignite{from{opacity:0}to{opacity:1}}
@keyframes shock{from{opacity:0;transform:scale(.1)}18%{opacity:.95}to{opacity:0;transform:scale(8)}}
@keyframes scatter{from{opacity:0}12%{opacity:1}to{opacity:0;transform:translateY(calc(-1 * var(--range)))}}
@keyframes vanish{to{opacity:.18;transform:translate(-50%,-50%) scale(1.16)}}
@keyframes reveal{from{transform:translateY(25px);opacity:.2}to{transform:translateY(-45%);opacity:1}}
@media(prefers-reduced-motion:reduce){.night *{animation:none}.trail,.burst,.shard,.fragment{display:none}}
</style>
