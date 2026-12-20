<script setup>
import { computed, ref, watch } from 'vue'

const props = defineProps({
  storageKey: {type:String, required:true},
  sections: {type:Array, required:true},
  recordId: {type:String, required:true}
})
const ids = props.sections.map(item => item.id)
const defaults = () => ({ mode:'quick', order:[...ids], expanded:[] })
function read() {
  const value = defaults()
  try {
    const saved = JSON.parse(localStorage.getItem(props.storageKey))
    if (saved?.mode === 'full') value.mode = 'full'
    if (Array.isArray(saved?.order)) value.order = [...new Set([...saved.order.filter(id=>ids.includes(id)), ...ids])]
    if (Array.isArray(saved?.expanded)) value.expanded = saved.expanded.filter(id=>ids.includes(id))
  } catch { /* Las preferencias pueden vivir solo en memoria. */ }
  return value
}
const config = ref(read())
const dialog = ref()
const open = ref([])
const ordered = computed(() => config.value.order.map(id => props.sections.find(item => item.id === id)))
function resetOpen() {
  open.value = config.value.mode === 'full' ? [...ids] : [...config.value.expanded]
}
function save() {
  try { localStorage.setItem(props.storageKey, JSON.stringify(config.value)) } catch {}
  resetOpen()
}
watch(() => props.recordId, resetOpen, {immediate:true})
function move(from, by) {
  const order = config.value.order
  order.splice(from + by, 0, ...order.splice(from, 1))
}
function toggle(id) {
  open.value = open.value.includes(id) ? open.value.filter(key=>key!==id) : [...open.value,id]
}
</script>

<template>
  <div class="guide-sections">
    <div class="guide-toolbar">
      <div role="group" aria-label="Modo de lectura">
        <button v-for="[mode,label] in [['quick','Rápida'],['full','Completa']]" :key="mode"
          :aria-pressed="config.mode===mode" @click="config.mode=mode;save()">{{label}}</button>
      </div>
      <button class="settings" @click="dialog.showModal()">Personalizar ficha</button>
    </div>
    <section v-for="item in ordered" :key="item.id" class="block">
      <h2>
        <button :aria-expanded="open.includes(item.id)" :aria-controls="'guide-'+item.id" @click="toggle(item.id)">
          {{item.title}} <span aria-hidden="true">{{open.includes(item.id)?'−':'+'}}</span>
        </button>
      </h2>
      <div class="brief" v-if="!open.includes(item.id)"><slot :name="item.id+'-brief'"/></div>
      <div :id="'guide-'+item.id" v-show="open.includes(item.id)" class="extended">
        <slot v-if="open.includes(item.id)" :name="item.id"/>
      </div>
    </section>
    <dialog ref="dialog" aria-label="Personalizar ficha" @click.self="dialog.close()" @close="save">
      <article>
        <h2>Personalizar ficha</h2>
        <p>Ordena los apartados y marca los que quieres ver abiertos en la vista rápida.</p>
        <div v-for="(item,index) in ordered" :key="item.id" class="sort">
          <label><input type="checkbox" v-model="config.expanded" :value="item.id"> {{item.title}}</label>
          <button :disabled="!index" :aria-label="'Subir '+item.title" @click="move(index,-1)">↑</button>
          <button :disabled="index===ordered.length-1" :aria-label="'Bajar '+item.title" @click="move(index,1)">↓</button>
        </div>
        <div class="guide-toolbar">
          <button @click="config=defaults()">Restablecer</button>
          <button class="settings" @click="dialog.close()">Listo</button>
        </div>
      </article>
    </dialog>
  </div>
</template>

<style scoped>
.guide-sections{display:grid;min-width:0;gap:12px;--trim:#a38650;--accent:#8de4f2}
.guide-toolbar,.sort,.sort label{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.guide-toolbar{justify-content:space-between}
button{color:inherit;font:inherit;cursor:pointer;background:none;border:0}
button:focus-visible{outline:2px solid var(--accent);outline-offset:1px}
.guide-toolbar button,.sort button{padding:9px 13px;border:1px solid #8ad2e52d;background:#0b1720;color:#a6bbc9;font-size:14px}
.guide-toolbar button[aria-pressed=true],.guide-toolbar .settings{color:#f9d99a;border-color:var(--trim);background:#292317}
.guide-toolbar div button:first-child{border-radius:8px 0 0 8px}
.guide-toolbar div button:last-child{border-radius:0 8px 8px 0}
.guide-toolbar .settings{border-radius:8px}
.block,dialog{border:1px solid #354450;background:linear-gradient(112deg,#112432,#0e151e 62%);border-radius:12px;min-width:0;color:#f5ecd9}
.block{position:relative}
.block::before{content:'';position:absolute;top:22px;left:-4px;width:7px;height:7px;background:var(--accent);transform:rotate(45deg);border:1px solid var(--trim)}
h2{font:700 19px/1.3 var(--font-display);margin:0}
h2 button{display:flex;align-items:center;justify-content:space-between;width:100%;padding:12px 19px}
h2 button span{font-size:22px;color:var(--accent)}
.brief,.extended{padding:0 19px 16px;font-size:14px;line-height:1.55;color:#c0d0da;overflow-wrap:anywhere}
dialog{margin:auto;padding:0;width:min(92vw,450px)}
dialog::backdrop{background:#010710c9}
article{padding:22px}
p{font-size:14px;color:#c0d0da}
.sort{padding:10px 0;border-top:1px solid #354450}
.sort label{flex:1;font-size:14px}
.sort button{color:var(--accent);font-size:18px}
.sort button:disabled{opacity:.3;cursor:default}
input{accent-color:var(--accent)}
dialog .guide-toolbar{margin-top:16px}
@media(prefers-reduced-motion:no-preference){.extended{animation:appear .24s ease-out}}
@keyframes appear{from{opacity:0;transform:translateY(-4px)}}
</style>
