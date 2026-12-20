<script setup>
import { useHomeText } from '@/i18n/home'
import {computed,ref} from 'vue'
import {useRouter,useRoute} from 'vue-router'
import {CATALOG, statusKey} from '@/components/nav/gamesCatalog'

const { t, label: localized } = useHomeText()
const props=defineProps({games:Array,entries:Array})
const router=useRouter()
const route=useRoute()
const views={mosaico:'Mosaico',directorio:'Directorio'}
const key='gm.catalogo.v1'
const preferred=ref('mosaico')
try {
 const stored=localStorage.getItem(key)
 if(Object.hasOwn(views,stored)) preferred.value=stored
} catch { /* La selección sigue funcionando en memoria. */ }
const layout=computed(()=>Object.hasOwn(views,route.query.catalogo)?route.query.catalogo:preferred.value)
function switchView(catalogo){
 preferred.value=catalogo
 try {localStorage.setItem(key,catalogo)} catch {}
 router.replace({path:route.path,query:{...route.query,catalogo}})
}
const catalog=computed(()=>props.games.map(g=>({
 ...g,
 status:statusKey(g),
 guides:props.entries.filter(x=>x.slug===g.slug&&x.url!==g.url&&!x.url.includes('/campeon/')).slice(0,4)
})).sort((a,b)=>Number(a.status==='building')-Number(b.status==='building')))
const soon=CATALOG.filter(g=>!g.url)

// Ilustraciones locales por capas. Dos filas de fondo y una primera fila.
const team = [
 [130,5,28,27],[445,19,17,26],[1007,35,15,28],[150,50,17,27],[1008,65,16,29],[10307,81,18,24],[6,95,24,31],
 [143,11,45,29],[94,26,38,27],[983,42,38,21],[1024,57,38,20],[903,73,36,23],[10309,91,47,26],
 [1,16,59,23],[7,32,55,21],[25,49,54,30],[4,66,57,23],[151,82,55,22]
]
const covers={ark:'/images/home/hero-ark.webp','zelda-totk':'/images/zelda/hyrule-cielo.jpg'}
</script>

<template>
 <section class="library" id="catalogo">
  <div class="wrap">
   <div class="soon">
    <h3>{{ $t('status.soon') }}</h3>
    <div v-for="g in soon" :key="g.slug">
     <img :src="g.img" alt="" loading="lazy">
     <strong>{{g.name}}</strong>
    </div>
   </div>
   <div class="chooser" id="juegos">
    <h2>{{ $t('home.today') }}</h2>
    <div role="group" :aria-label="$t('home.layout')">
     <button v-for="(label,id) in views" :key="id" :aria-pressed="layout===id" @click="switchView(id)">
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
       <path :d="id==='mosaico'?'M2 2h6v6H2zM12 2h6v6h-6zM2 12h6v6H2zM12 12h6v6h-6z':'M2 4h3m2 0h11M2 10h3m2 0h11M2 16h3m2 0h11'"/>
      </svg>{{t('home.'+id)}}
     </button>
    </div>
   </div>
   <div :class="layout">
    <article v-for="g in catalog" :key="g.slug" :class="g.slug">
     <RouterLink class="game" :to="g.url">
      <div v-if="g.slug==='pokemon'&&layout==='mosaico'" class="pokemon-team" aria-hidden="true">
       <img v-for="[id,x,y,w] in team" :key="id" :src="'/images/pokemon/art-'+id+'.webp'" alt="" loading="lazy" decoding="async" :style="{left:x+'%',top:y+'%',width:w+'%'}">
      </div>
      <img v-else class="backdrop" :src="covers[g.slug]||g.img" :style="{objectPosition:covers[g.slug]?'center':g.pos}" alt="" loading="lazy">
      <img v-if="covers[g.slug]" class="cover-logo" :src="g.icon" alt="" loading="lazy">
      <div class="copy">
       <small :class="g.status">{{ $t('status.'+g.status) }}</small>
       <h3>{{localized(g.title)}}</h3>
       <span>{{localized(g.desc)}}</span>
      </div>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>
     </RouterLink>
     <div v-if="layout==='directorio'" class="sections">
      <RouterLink v-for="link in g.guides" :key="link.url" :to="link.url">{{localized(link.title)}}</RouterLink>
     </div>
    </article>
   </div>
  </div>
 </section>
</template>

<style scoped>
.library{padding:24px 0 52px;scroll-margin-top:calc(var(--nav-h) + 10px)}
.chooser,.chooser>div,.soon,.soon div,.sections,.directorio article,.directorio .game{display:flex;align-items:center}
.chooser{justify-content:space-between;gap:14px;flex-wrap:wrap;margin-bottom:24px}
.chooser>div{border:1px solid var(--line-strong);background:var(--bg-raised);border-radius:24px;padding:4px;max-width:100%}
.chooser button{font:600 14px var(--font-body);color:var(--ink-dim);border-radius:20px;cursor:pointer;border:none;background:none;padding:8px 16px}
.chooser button[aria-pressed=false]:hover{color:var(--gm-gold)}
.chooser [aria-pressed=true]{color:var(--bg);background:var(--gm-gold)}
.chooser h2{margin:0;font:700 clamp(31px,3.8vw,46px)/1.08 var(--font-display);letter-spacing:-.04em}
.library :is(a,button):focus-visible{outline:2px solid var(--gm-teal);outline-offset:3px}
.game,.sections a{color:var(--ink);text-decoration:none}
.game h3{margin:0 0 5px;font:700 clamp(23px,2.4vw,36px)/1.05 var(--font-display);letter-spacing:-.035em}
.game span{font-size:15px}
.game svg{width:24px;height:24px;flex-shrink:0}
.mosaico{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:16px}
.mosaico article{grid-column:span 2}
.mosaico article:nth-child(-n+2),.mosaico article:nth-last-child(-n+2){grid-column:span 3}
.mosaico .game{position:relative;display:flex;align-items:end;justify-content:space-between;padding:24px;gap:12px;isolation:isolate;overflow:clip;min-height:242px;height:100%;border-radius:20px;background:var(--panel);border:1px solid var(--line-strong);transition:border-color .2s}
.mosaico article:nth-child(-n+2) .game{min-height:290px}
.mosaico .backdrop,.mosaico .game:after{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:-2}
.mosaico .game:after{content:"";z-index:-1;background:linear-gradient(0deg,var(--bg),rgba(7,9,13,.68) 27%,transparent 80%)}
.mosaico .pokemon .game{background:radial-gradient(ellipse at 70% 22%,var(--amber),var(--panel))}

.mosaico small{position:absolute;top:16px;left:16px;background:rgba(7,9,13,.86);color:var(--gm-teal);border-radius:16px;padding:5px 12px;font-weight:600}
.mosaico .game svg{padding:9px;width:40px;height:40px;border-radius:50%;border:1px solid var(--line-strong);transition:transform .25s}
.mosaico .game:is(:hover,:focus-visible){border-color:var(--gm-gold)}
.mosaico .game:is(:hover,:focus-visible) svg{transform:rotate(-45deg);background:var(--gm-gold);color:var(--bg)}
.directorio article{border-top:1px solid var(--line-strong);gap:20px;justify-content:space-between;padding:15px 0}
.directorio .game{gap:20px}
.directorio .backdrop{object-fit:cover;width:142px;height:82px;border-radius:12px;background:var(--panel)}
.directorio .pokemon img{object-fit:contain}
.directorio h3{font-size:24px}
.directorio span{color:var(--ink-dim);font-size:14px}
.directorio .game:is(:hover,:focus-visible){color:var(--gm-gold)}
.directorio svg{color:var(--gm-teal)}
.sections{gap:8px;flex-wrap:wrap;justify-content:end}
.sections a{padding:7px 12px;background:var(--panel);border-radius:20px;border:1px solid var(--line);font-size:14px}
.sections a:hover{color:var(--gm-teal);border-color:currentColor}
@media(max-width:900px){
 .mosaico{gap:12px}
 .mosaico article:nth-child(n){grid-column:span 3}
 .mosaico article:last-child{grid-column:span 6}
 .mosaico article:nth-child(n) .game{min-height:200px;padding:18px}
 .directorio article{align-items:stretch;flex-direction:column;gap:12px}
 .directorio svg{margin-left:auto}
 .sections{justify-content:start}
}
@media(max-width:560px){
 .chooser>div{width:100%}
 .chooser button{font-size:12px;padding:8px 3px;flex:auto}
 .mosaico article:nth-child(n){grid-column:span 6}
 .mosaico article:nth-child(n) .game{min-height:175px}
 .directorio .backdrop{width:78px;height:62px}
 .directorio .game{gap:12px}
 .directorio h3{font-size:20px}
 .directorio span,.sections a{font-size:13px}
}

.chooser button{display:inline-flex;align-items:center;justify-content:center;gap:7px}
.chooser svg{width:17px;height:17px}
.soon{display:grid;grid-template-columns:auto repeat(2,minmax(0,1fr));gap:16px;padding:0 0 26px;margin:0 0 32px;border-bottom:1px solid var(--line)}
.soon h3{margin:0 10px 0 0;font:700 22px var(--font-display);color:var(--gm-gold)}
.soon div{position:relative;isolation:isolate;border-radius:16px;min-height:102px;overflow:hidden;border:1px solid var(--line-strong);padding:18px}
.soon img,.soon div:after{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:-2}
.soon div:after{content:"";background:linear-gradient(90deg,var(--bg) 0%,rgba(7,9,13,.4) 60%,transparent);z-index:-1}
.soon strong{font:700 clamp(20px,2vw,28px) var(--font-display);letter-spacing:-.03em}
.soon img,.game .backdrop,.cover-logo,.pokemon-team img{transition:transform .55s var(--ease-out)}
.soon div:hover img,.game:is(:hover,:focus-visible) .backdrop{transform:scale(1.065)}
.mosaico .game .building,.directorio .building{color:var(--gm-gold)}
.mosaico .game .new,.directorio .new{color:var(--gm-orange)}
.cover-logo{position:absolute;width:44%;height:46%;top:16%;left:28%;object-fit:contain;filter:drop-shadow(0 3px 7px var(--bg))}
.mosaico .game:is(:hover,:focus-visible) .cover-logo{transform:translateY(-5px) scale(1.1)}
.mosaico .zelda-totk .backdrop{filter:sepia(.4) hue-rotate(95deg) saturate(1.35)}
.mosaico .zelda-totk .game:before{content:"";position:absolute;inset:0;z-index:-2;background:radial-gradient(ellipse at center,var(--jade),transparent 80%)}
.pokemon-team{position:absolute;inset:0;z-index:-2;background:radial-gradient(ellipse at 50% 40%,var(--amber),transparent 75%),linear-gradient(125deg,var(--jade),var(--panel))}
.pokemon-team img{position:absolute;aspect-ratio:1;object-fit:contain;transform:translate(-50%,-50%)}
.game:is(:hover,:focus-visible) .pokemon-team img{transform:translate(-50%,-54%) scale(1.08)}
.game:is(:hover,:focus-visible) .pokemon-team img:nth-last-child(-n+5){transform:translate(-50%,-60%) scale(1.14)}
.directorio .cover-logo{display:none}
.directorio small{font-size:12px;color:var(--gm-teal);display:block;margin-bottom:3px}
.directorio .game{overflow:clip;min-width:40%}
.directorio .game:focus-visible{outline-offset:-2px}
@media(max-width:900px){
 .soon{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
 .soon h3{grid-column:span 2}
 .soon div{min-height:92px;padding:12px}
 .cover-logo{top:12%;height:45%}
 .pokemon-team img{max-height:52%}
}
@media(max-width:560px){
 .soon{padding-bottom:18px;margin-bottom:22px}
 .soon div{align-items:flex-end;min-height:100px;padding:10px}
 .soon div:after{background:linear-gradient(0deg,var(--bg),transparent)}
 .soon strong{font-size:18px}
 .mosaico .copy h3{margin-bottom:2px}
 .mosaico .game .cover-logo{height:45%;top:12%;left:39%}
 .chooser button{flex:1}
}
@media(prefers-reduced-motion:reduce){
 .library .game:is(:hover,:focus-visible) :is(.backdrop,.cover-logo,svg),.soon div:hover img{transform:none}
 .library .game:is(:hover,:focus-visible) .pokemon-team img{transform:translate(-50%,-50%)}
}
</style>
