<script setup>
import { computed,ref } from 'vue'
import { runeIconUrl } from '@/services/lol/ddragon'
import LolHint from './LolHint.vue'
const props=defineProps({runes:Object,trees:{type:Array,default:()=>[]},emptyText:String})
const extra=ref(false)
const group=t=>t.name===props.runes?.primaryTree?0:t.name===props.runes?.secondaryTree?1:2
const ordered=computed(()=>[...props.trees].sort((a,b)=>group(a)-group(b)))
const chosen=r=>props.runes?.ids?.includes(r.id)||r.name===props.runes?.keystone
const clean=s=>(s||'').replace(/<br\s*\/?>/gi,'\n').replace(/<[^>]*>/g,'').replace(/&nbsp;/g,' ').replace(/\n{3,}/g,'\n\n').trim()
</script>
<template>
  <section class="runes card" aria-label="Selección de runas">
    <header v-if="runes"><button type="button" :aria-expanded="extra" @click="extra=!extra">{{extra?'Ver selección':'Ver las cinco ramas'}}</button></header>
    <p v-if="!trees.length">No se pudo cargar el catálogo de Data Dragon.</p>
    <p v-else-if="!runes">{{emptyText || 'Sin selección confirmada. Explora todas las ramas.'}}</p>
    <p v-else>{{runes.measured?'Página más frecuente en la muestra.':'Página recomendada · 4 runas principales y 2 secundarias.'}}</p>
    <div class="branches">
      <article v-for="tree in ordered.filter(t=>extra||!runes||group(t)!==2)" :key="tree.id">
        <h3><img :src="runeIconUrl(tree.icon)" width="30" height="30" alt="">{{tree.name}} <small>{{['Principal','Secundaria'][group(tree)]}}</small></h3>
        <template v-for="(slot,i) in tree.slots" :key="i">
          <div v-if="i || group(tree)!==1 || extra" class="row">
            <LolHint v-for="r in slot.runes" :key="r.id" class="pick" :class="{chosen:chosen(r)}" :title="r.name" :meta="(chosen(r)?'Seleccionada · ':'')+tree.name+(i?' · Fila '+i:' · Runa clave')" :text="clean(r.longDesc||r.shortDesc)">
              <img :src="runeIconUrl(r.icon)" alt="" width="38" height="38"><span>{{r.name}}</span>
            </LolHint>
          </div>
        </template>
      </article>
    </div>
  </section>
</template>
<style scoped>
.runes{padding:16px;min-width:0}
header,h3{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
header{justify-content:flex-end}
h3{margin:0;font-size:16px}
header button{background:#102336;color:#ead19f;border:1px solid #52616a;padding:8px;cursor:pointer}
.branches{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr));gap:16px}
article{min-width:0;background:#0b141f;padding:12px;border-top:1px solid #877043}
small,p{color:#a7bacb;font-size:13px}
h3 small{margin-left:auto}
.row{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);align-items:start;gap:4px;padding:12px 0;border-bottom:1px solid #ffffff15}
.row :deep(button.pick){display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:6px;width:100%;min-width:0;padding:3px 1px;text-align:center;white-space:normal}
.pick span{display:block;width:100%;font-size:12px;line-height:1.3;overflow-wrap:anywhere}
.pick img{display:block;flex:none;border-radius:50%;border:2px solid transparent}
.pick:not(.chosen):not(:hover):not(:focus) img{filter:grayscale(1);opacity:.36}
.pick:hover img,.chosen img{border-color:#edc578;box-shadow:0 0 14px #c4904555}
.chosen{color:#edc578}
@media(max-width:420px){article{padding:8px}.pick span{font-size:11px}.pick img{width:32px;height:32px}}
</style>
