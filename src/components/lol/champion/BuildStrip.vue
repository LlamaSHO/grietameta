<script setup>
import {computed} from 'vue'
import {runeIconUrl,spellIconUrl} from '@/services/lol/ddragon'
import LolHint from './LolHint.vue'
const props=defineProps({build:Object,page:Object,champion:Object,lane:String,spells:Array,version:String})
const clean=s=>(s||'').replace(/<br\s*\/?>/gi,'\n').replace(/<[^>]+>/g,'').replace(/&nbsp;/g,' ').trim()
const role=computed(()=>props.lane || ({Top:'TOP',Jungla:'JUNGLE',Support:'UTILITY',ADC:'BOTTOM',Mid:'MIDDLE'})[props.champion.role])
const shards=[
  ['Fuerza adaptable','Velocidad de ataque','Velocidad de habilidades'],
  ['Fuerza adaptable','Velocidad de movimiento','Vida progresiva'],
  ['Vida','Tenacidad y resistencia a ralentizaciones','Vida progresiva']
]
const glyphs=[['✦','➤','◴'],['✦','»','♥'],['♥','◈','♥']]
const shardPicks=computed(()=>[
  props.page?.primaryTree==='Precisión'?1:0,
  props.page?.primaryTree==='Valor'?2:0,
  role.value==='JUNGLE'?2:0
])
const summoners=computed(()=>{
  const actual=props.build.summoners?.picks
  if (actual?.length && !props.lane) return actual
  const second=({JUNGLE:['Smite','Aplastar'],TOP:['Teleport','Teleportar'],BOTTOM:['Barrier','Barrera'],UTILITY:['Exhaust','Extenuación']})[role.value] || ['Dot','Prender']
  return [['Flash','Destello'],second].map(([id,name])=>({name,file:'Summoner'+id+'.png'}))
})
const priority=computed(()=>{
  const id=props.champion.id
  const order=id==='malphite' ? (role.value==='JUNGLE'?'WEQ':'QEW') :
    ({yasuo:'QEW',viego:'QEW',reksai:'QEW',lux:'EQW',zed:'QEW',ahri:'QWE',jinx:'QWE',ezreal:'QEW',darius:'QEW',garen:'EQW',kaisa:'QEW',akali:'QEW',yone:'QEW'})[id]
  return order || ''
})
const skills=computed(()=> (priority.value||'QWE').split('').map(k=>props.spells.find(s=>s.key===k)).filter(Boolean))
const options=computed(()=>props.build.situational.filter(i=>!props.build.core.some(c=>c.id===i.id)))
</script>

<template>
  <div class="strip">
    <div v-if="page" class="matrix" aria-label="Runas y fragmentos">
      <div v-for="(tree,index) in [page.primary,page.other]" :key="tree.id" :class="index?'secondary':'primary'" :aria-label="tree.name" role="group">
        <div v-for="(slot,n) in tree.slots.slice(index)" :key="n" class="line" :class="{keyrow:!index&&!n}">
          <LolHint v-for="r in slot.runes" :key="r.id" class="rune" :class="{lit:page.ids.includes(r.id)}" :title="r.name"
            :meta="tree.name+(page.ids.includes(r.id)?' · Seleccionada':'')" :text="clean(r.longDesc||r.shortDesc)">
            <img :src="runeIconUrl(r.icon)" alt="">
          </LolHint>
        </div>
        <div v-if="index" class="shards">
          <div class="line" v-for="(row,i) in shards" :key="i">
            <LolHint v-for="(name,j) in row" :key="name" class="shard" :class="{lit:shardPicks[i]===j,health:name.includes('Vida')}" :title="name" :meta="'Fragmento '+(i+1)+(shardPicks[i]===j?' · Recomendado':'')">{{glyphs[i][j]}}</LolHint>
          </div>
        </div>
      </div>
    </div>
    <div v-else class="pending">Cargando runas…</div>
    <div class="setup-col">
      <div>
        <small>Hechizos de invocador</small>
        <div class="icons">
          <LolHint v-for="s in summoners" :key="s.file" :title="s.name" :meta="build.summoners?.picks?.length&&!lane?'Muestra global':'Sugerencia'"><img :src="spellIconUrl(version,s.file)" alt=""></LolHint>
        </div>
      </div>
      <div>
        <small>{{priority?'Prioridad de habilidades':'Habilidades'}}</small>
        <div class="icons">
          <template v-for="(s,i) in skills" :key="s.key">
            <span v-if="priority && i" class="arrow">›</span>
            <LolHint class="skill" :title="s.name" :meta="s.key" :text="clean(s.description)">
              <img :src="spellIconUrl(version,s.image.full)" alt=""><b>{{s.key}}</b>
            </LolHint>
          </template>
        </div>
      </div>
    </div>
    <div class="setup-col gear">
      <div v-for="[title,items] in [['Botas',build.boots],['Inicio',build.starter]]" :key="title">
        <small>{{title}}</small>
        <div class="icons">
          <template v-for="(item,i) in items" :key="item.id">
            <span v-if="i" class="or">o</span>
            <LolHint :title="item.name" :meta="title"><img :src="item.icon" alt=""></LolHint>
          </template>
          <span v-if="!items.length" class="or">Sin datos</span>
        </div>
      </div>
    </div>
    <div class="path">
      <div class="order">
        <template v-for="(item,i) in build.core" :key="item.id">
          <span v-if="i" class="arrow">›</span>
          <LolHint :title="item.name" :meta="'Compra '+(i+1)"><img :src="item.icon" alt=""></LolHint>
        </template>
        <span v-if="options.length" class="arrow">›</span>
        <div class="options" v-if="options.length">
          <LolHint v-for="item in options" :key="item.id" :title="item.name" meta="Alternativa situacional"><img :src="item.icon" alt=""></LolHint>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.strip,.matrix,.icons,.line,.order,.options,.setup-col{display:flex;align-items:center;justify-content:center}
.strip{justify-content:space-around;gap:14px;padding:14px 18px;background:linear-gradient(112deg,#202038 0%,#171c27 47%,#211c24);color:#e4e6f4}
.matrix{gap:20px;align-items:flex-start}
.line{gap:6px;min-height:36px}
.strip :deep(button){display:block;line-height:0;position:relative}
.strip img{display:block;width:31px;height:31px;border-radius:5px}
.rune img{width:26px;height:26px;border-radius:50%;box-shadow:0 0 0 1px #ffffff19}
.keyrow img{width:30px;height:30px}
.keyrow{margin-bottom:5px}
.secondary .line{min-height:24px;gap:7px}
.secondary img{width:20px;height:20px}
.rune:not(.lit):not(:hover):not(:focus) img{filter:grayscale(1);opacity:.23}
.rune.lit img{box-shadow:0 0 0 1.5px #edc478,0 0 10px #fdc06232}
.rune.lit:after{content:'';position:absolute;right:-1px;bottom:-1px;width:5px;height:5px;border:1px solid #291f13;background:#ffdb89;border-radius:50%}
.shards{border-top:1px solid #ffffff20;margin-top:3px;padding-top:3px}
.strip :deep(.shard){width:20px;height:20px;font:13px/18px system-ui;border-radius:50%;color:#646577;background:#111322;border:1px solid #ffffff12}
.strip :deep(.shard.lit){color:#f3c55f;border-color:#ac8b4e}
.strip :deep(.shard.lit.health){color:#53d598;border-color:#457965}
.setup-col,.options{flex-direction:column;gap:17px}
.icons{gap:9px;min-height:31px}
.strip small{display:block;text-align:center;margin-bottom:9px;color:#c0c2d0;font-size:13px}
.arrow{color:#a7abbd;font-size:22px;line-height:1}
.or{font-size:12px;color:#b8bbca}
.skill b{position:absolute;right:-4px;bottom:-5px;padding:1px 3px;border-radius:4px;background:#0c0d15;color:#ffda8b;font:700 11px/14px system-ui}
.order{gap:clamp(7px,1.3vw,20px)}
.order img{width:38px;height:38px}
.options{gap:7px}
.strip :deep(button:hover img){outline:1px solid #ffdc93;outline-offset:2px}
@media(max-width:1020px){.strip{display:grid;grid-template-columns:1fr 1fr}.gear{flex-direction:row;gap:26px}}
@media(max-width:640px){.strip{grid-template-columns:1fr;padding:12px 6px;gap:18px}.setup-col{flex-direction:row;gap:16px}.strip small{font-size:11px}.icons{gap:6px}.order{gap:10px}.order img{width:33px;height:33px}.path{border-top:1px solid #ffffff15;padding:14px 0 2px;width:100%}.line{gap:7px}}
</style>
