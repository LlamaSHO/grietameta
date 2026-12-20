<script>
let closeActiveHint
</script>
<script setup>
import { ref, nextTick, onBeforeUnmount, useId } from 'vue'
defineOptions({ inheritAttrs:false })
const props = defineProps({ title:String, meta:String, text:String })
const anchor=ref(), panel=ref(), visible=ref(false), id=useId()
function close(){
  if(closeActiveHint===close) closeActiveHint=undefined
  clearTimeout(leaveTimer)
  visible.value=false
  window.removeEventListener('scroll',reposition,true)
  window.removeEventListener('resize',close)
  document.removeEventListener('pointerdown',dismiss)
}
let leaveTimer
function leave(){
  leaveTimer=setTimeout(()=>{if(!panel.value?.matches(':hover')) close()},160)
}
function reposition(event){
  if(panel.value?.contains(event.target)) return
  if(!anchor.value?.matches(':hover,:focus')) return close()
  show()
}
function dismiss(e){
  if(e.target instanceof Node && (panel.value?.contains(e.target)||anchor.value?.contains(e.target))) return
  close()
}
async function show(){
  if(closeActiveHint!==close) closeActiveHint?.()
  closeActiveHint=close
  clearTimeout(leaveTimer)
  visible.value=true
  await nextTick()
  if(!panel.value) return
  const box=anchor.value.getBoundingClientRect()
  const tip=panel.value
  tip.style.maxHeight=''
  const below=innerHeight-box.bottom-16
  const down=below>=tip.offsetHeight || below>box.top-16
  tip.style.maxHeight=Math.max(50,down?below:box.top-16)+'px'
  tip.style.left=Math.max(8,Math.min(innerWidth-tip.offsetWidth-8,box.left+(box.width-tip.offsetWidth)/2))+'px'
  tip.style.top=(down?box.bottom+8:Math.max(8,box.top-tip.offsetHeight-8))+'px'
  window.addEventListener('scroll',reposition,true)
  window.addEventListener('resize',close)
  document.addEventListener('pointerdown',dismiss)
}
onBeforeUnmount(close)
</script>
<template>
  <button v-bind="$attrs" ref="anchor" type="button" class="trigger" :aria-label="props.title" :aria-describedby="visible?id:undefined"
    @mouseenter="show" @mouseleave="leave" @focus="show" @click="show" @blur="close" @keydown.esc="close">
    <slot/>
  </button>
  <Teleport to="body">
    <aside v-if="visible" ref="panel" :id="id" class="lol-hint" @mouseleave="close" role="tooltip">
      <strong>{{title}}</strong><small>{{meta}}</small>{{text}}
    </aside>
  </Teleport>
</template>
<style scoped>
.trigger{cursor:help;background:none;padding:0;border:0;color:inherit;font:inherit}
.trigger:focus-visible{outline:2px solid #8ce4ec;outline-offset:3px}
.lol-hint{position:fixed;z-index:2000;box-sizing:border-box;width:min(330px,calc(100vw - 16px));padding:14px 16px;background:#0e1925;color:#d9e3ed;border:1px solid #957c50;box-shadow:0 12px 32px #0009;border-radius:9px;font:14px/1.5 system-ui;white-space:pre-line;overflow:auto;overscroll-behavior:contain}
strong,small{display:block}strong{color:#f3ce88;font-size:16px}small{color:#9acbda;margin:3px 0 7px}
</style>
