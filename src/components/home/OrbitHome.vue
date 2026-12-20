<script setup>
import { useHomeText } from '@/i18n/home'
import { ref, computed, h, onUnmounted, watch } from 'vue'
import {personalState, persistPersonal, visit, currentLink, readState, resolveLink as byUrl, limit as max, empty, toggle, shortcut} from './personal'
import {list,entries,all} from './homeLinks'

import { useRouter } from 'vue-router'

import GameSearch from '@/components/GameSearch.vue'
import GmMark from '@/components/brand/GmMark.vue'

import OrbitCatalog from './OrbitCatalog.vue'
import RequestGameCta from '@/components/home/RequestGameCta.vue'


const { t, label: localized } = useHomeText()
const props=defineProps({demo:Boolean})
const router=useRouter()
const stage=ref(null)

const visible=ref(true)
watch(stage,(el,_,cleanup)=>{
 if(!el)return
 const observer=new IntersectionObserver(([entry])=>{visible.value=entry.isIntersecting})
 observer.observe(el)
 cleanup(()=>observer.disconnect())
})
const dialog=ref()
const query=ref('')
const gameFilter=ref('')
const results=ref()
const normalize=text=>text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
const choices=computed(()=>{
 const s=state.value
 const extra=[...new Set([...s.favorites,...s.saved,...(s.privateMode?[]:s.recent)])].map(byUrl).filter(item=>item&&!all.includes(item))
 return [...extra,...all]
})
const groups=computed(()=>{
 const words=normalize(query.value.trim()).split(/\s+/)
 return list.filter(game=>!gameFilter.value||game.slug===gameFilter.value).map(game=>{
  const items=choices.value.filter(item=>{
   if(item.slug!==game.slug)return false
   const text=normalize([game.name,game.short,...game.aliases,item.title,localized(item.title)].join(' '))
   return words.every(word=>text.includes(word))
  })
  return {game,items}
 }).filter(group=>group.items.length)
})
watch([query,gameFilter],()=>results.value?.scrollTo(0,0))
const paths = {
 edit:'M4 20l5-1 12-12-4-4L5 15zM14 6l4 4',
 arrow:'M4 12h16m-6-6 6 6-6 6',
 pin:'M14 3l7 7-3 1-4 5v4L4 10h4l5-4zM9 15l-6 6',
 star:'m12 2 3 6.6 7 .9-5.2 5 1.4 7-6.2-3.4-6.2 3.4 1.4-7-5.2-5 7-.9z',
 clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
 close:'M5 5l14 14M19 5 5 19'
}
const Icon = ({name})=>h('svg',{viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':1.8,'stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':true},[h('path',{d:paths[name]})])
const key='gm.portadas.demo.3'
const initial=()=>({...empty(),pins:[entries[0].url],saved:[0,1,2,12,4,17].map(i=>entries[i].url),recent:[3,18,7].map(i=>entries[i].url),hits:{}})
const examples=props.demo?ref(readState(key,true,initial)):personalState
const guest=ref(false)
const firstVisit=ref(empty())
const state=computed(()=>guest.value?firstVisit.value:examples.value)
function persist(){
 if(!props.demo)return persistPersonal()
 try{ sessionStorage.setItem(key,JSON.stringify(examples.value)) }catch{}
}
const historyItems=computed(()=>guest.value||state.value.privateMode?[]:state.value.recent.map(byUrl).filter(Boolean))
function clearHistory(){
 state.value.hits={}
 state.value.recent=[]
 persist()
}
const pins=computed(()=>{
 const {saved,pins,hits,recent}=state.value
 const score=url=>state.value.privateMode?0:(hits[url]||0)+(recent.includes(url)?2:0)
 return [...pins,...saved.filter(x=>!pins.includes(x)).sort((a,b)=>score(b)-score(a))].map(byUrl).filter(Boolean).slice(0,max)
})
function save(url){
 shortcut(state.value,url)
 persist()
}
if(props.demo){
 const stop=router.afterEach((to,from,failure)=>{
  if(failure||guest.value||from.name!=='preview-home'||to.name===from.name)return
  visit(state.value,currentLink(to)?.url)
  persist()
 })
 onUnmounted(stop)
}
const personal=computed(()=>pins.value.length||historyItems.value.length)
const sections=computed(()=>[
 {key:'stars',name:t('home.quick'),icon:'star',items:pins.value},
 {key:'recent',name:t('home.recent'),icon:'clock',items:historyItems.value}
].filter(x=>x.items.length))
const destinations=[
 ['/lol/campeon/Yasuo','Runas, objetos y habilidades'],
 ['/pokemon/pokedex','Tipos, estadísticas y evoluciones'],
 ['/ark/mi-primera-partida','7 etapas para empezar en The Island'],
 ['/arc-raiders/enemigos','Consulta las fichas de los ARC']
].map(([url,hint])=>({...byUrl(url),hint}))
</script>

<template>
<div class="gm-orbit orbita" :class="{personal}" data-screen-status="ready">
 <nav v-if="demo" class="demo-nav" aria-label="Vista de ejemplo">
   <RouterLink to="/">Ver inicio real</RouterLink>
   <button class="sample" :aria-pressed="guest" @click="guest=!guest;firstVisit=empty()">{{guest?'Primera visita':'Con ejemplos'}}</button>
   <button class="edit" aria-label="Editar accesos rápidos" title="Editar accesos rápidos" @click="dialog.showModal()"><Icon name="star"/></button>
 </nav>
 <section ref="stage" class="stage" :class="{still:!visible}">
  <div class="wrap">
    <div class="tracks" aria-hidden="true">
     <span v-for="i in 2" :key="i"><i></i><i></i></span>
    </div>
   <div class="showcase" :aria-label="$t('home.highlights')">
    <RouterLink v-for="g in destinations" :key="g.url" :to="g.url" :aria-label="g.short+' · '+localized(g.title)" :class="g.slug">
     <img :src="g.img" :style="{objectPosition:g.pos}" alt="">
     <span class="caption"><small>{{g.short}}</small>{{localized(g.title)}}</span>
     <span class="detail">{{localized(g.hint)}}</span>
    </RouterLink>
   </div>
   <div class="headline">
    <GmMark :size="159" animated/>
    <h1>{{ t('home.choose') }} <span>{{ t('home.game') }}</span></h1>
    <p>{{ $t('home.intro') }}</p>
    <GameSearch big :shortcut="false" :placeholder="$t('home.search')"/>
   </div>
  </div>
 </section>
 <button v-if="!pins.length" class="customize" @click="dialog.showModal()"><Icon name="star"/>{{ $t('home.custom') }}</button>
 <div v-if="personal" id="accesos" class="personal-wrap wrap">
  <section v-for="s in sections" :key="s.key" :class="['personal-group',s.key]">
   <h2><Icon :name="s.icon"/>{{s.name}}
    <button v-if="s.key==='stars'" @click="dialog.showModal()"><Icon name="edit"/>{{ $t('home.edit') }}</button>
   </h2>
   <div class="personal-links">
    <RouterLink v-for="g in s.items" :key="g.url" :to="g.url" :class="g.slug">
     <img class="scene" :src="s.key==='recent'&&g.slug==='ark'?'/images/home/hero-ark.webp':g.img" :style="{objectPosition:g.pos}" alt="">
     <img v-if="g.slug==='zelda-totk'" class="map-icon" :src="'/images/zelda/iconos/'+(g.title==='Semillas'?'semilla':'santuario')+'.svg'" alt="">
     <span><small>{{g.short}}</small>{{localized(g.title)}}</span>
     <Icon v-if="s.key==='recent'" name="arrow"/>
     <Icon v-else-if="state.pins.includes(g.url)" name="pin"/>
    </RouterLink>
   </div>
  </section>
 </div>
 <OrbitCatalog :games="list" :entries="entries"/>

 <RequestGameCta/>
 <dialog class="gm-edit" ref="dialog" aria-labelledby="access-title" @click.self="dialog.close()" @close="query='';gameFilter='';results.scrollTop=0">
  <article>
   <h2 id="access-title">{{ $t('home.quick') }} <button :aria-label="$t('home.close')" @click="dialog.close()"><Icon name="close"/></button></h2>
   <p aria-live="polite">{{ t('home.count',{n:state.saved.length,max}) }} {{ t(state.saved.length>=max?'home.swap':'home.star') }} {{ t('home.pinHelp') }}</p>
   <div class="filters">
    <input v-model="query" type="search" :aria-label="$t('home.find')" :placeholder="$t('home.hint')">
    <select v-model="gameFilter" :aria-label="$t('home.filter')">
     <option value="">{{ $t('home.all') }}</option>
     <option v-for="game in list" :key="game.slug" :value="game.slug">{{game.title}}</option>
    </select>
   </div>
   <div class="results" ref="results" tabindex="0" role="region" aria-labelledby="access-title">
    <section v-for="{game,items} in groups" :key="game.slug">
     <h3>{{game.short}} <span v-if="game.short!==game.title">{{game.title}}</span></h3>
     <div class="choices">
      <div v-for="g in items" :key="g.url" class="pick" :class="{chosen:state.saved.includes(g.url)}">
       <button :disabled="state.saved.length>=max&&!state.saved.includes(g.url)" :aria-pressed="state.saved.includes(g.url)" @click="save(g.url)"><Icon name="star"/>{{localized(g.title)}}</button>
       <button v-if="state.saved.includes(g.url)" :aria-pressed="state.pins.includes(g.url)" :aria-label="t('home.pin',{title:localized(g.title)})" @click="toggle(state.pins,g.url);persist()"><Icon name="pin"/></button>
      </div>
     </div>
    </section>
    <p v-if="!groups.length" role="status">{{ $t('home.empty') }} <button @click="query='';gameFilter=''">{{ $t('home.reset') }}</button></p>
   </div>
   <footer>
    <details v-if="!demo">
     <summary>{{ $t('home.history') }}</summary>
     <label class="privacy"><input type="checkbox" v-model="state.privateMode" @change="persist">{{ $t('home.disable') }}</label>
     <button class="clear" v-if="state.recent.length" @click="clearHistory">{{ $t('home.clear') }}</button>
    </details>
    <button v-else class="restore" @click="examples=initial();guest=false;persist();dialog.close()">Restablecer ejemplos</button>
    <button class="done" @click="dialog.close()">{{ $t('home.done') }}</button>
   </footer>
  </article>
 </dialog>
</div>
</template>

<style scoped src="./orbit.css"></style>
