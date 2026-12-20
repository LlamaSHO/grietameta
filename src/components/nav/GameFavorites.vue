<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { currentLink, resolveLink, personalState as state, persistPersonal, shortcut, toggle, limit } from '../home/personal'
import { useHomeText } from '@/i18n/home'

const { label } = useHomeText()
const route = useRoute()
const dialog = ref()
const current = computed(() => currentLink(route))
const favorites = computed(() => state.value.favorites.map(resolveLink).filter(item => item?.slug === route.meta.game))
const links = computed(() => state.value.saved.map(resolveLink).filter(item => item?.slug === route.meta.game))
const saved = computed(() => state.value.saved.includes(current.value?.url))
const favorite = computed(() => state.value.favorites.includes(current.value?.url))
watch(() => route.fullPath, () => dialog.value?.close())
function change(kind) {
  if (kind === 'favorite') toggle(state.value.favorites, current.value.url)
  else shortcut(state.value, current.value.url)
  persistPersonal()
}
</script>

<template>
  <button class="favorite-toggle" :title="$t('home.favorites')" :aria-label="$t('home.favorites')" @click="dialog.showModal()">
    <svg width="19" height="19" viewBox="0 0 24 24" stroke="currentColor" :fill="favorite?'currentColor':'none'" stroke-width="1.7" aria-hidden="true"><path d="m12 2 3 6.6 7 .9-5.2 5 1.4 7-6.2-3.4-6.2 3.4 1.4-7-5.2-5 7-.9z"/></svg>
  </button>
  <dialog ref="dialog" class="fav" aria-labelledby="fav-heading" @click.self="dialog.close()">
    <article>
      <h2 id="fav-heading">{{ $t('home.favorites') }} <button :aria-label="$t('home.close')" @click="dialog.close()">×</button></h2>
      <template v-if="current">
        <p>{{current.short}} · {{label(current.title)}}</p>
        <button :aria-pressed="favorite" @click="change('favorite')">{{ $t(favorite?'home.unfavorite':'home.favorite') }}</button>
        <button :aria-pressed="saved" :disabled="!saved && state.saved.length>=limit" @click="change('shortcut')">{{ $t(saved?'home.remove':'home.add') }} · {{state.saved.length}}/{{limit}}</button>
        <RouterLink v-if="!saved && state.saved.length>=limit" to="/#accesos">{{ $t('home.full') }}</RouterLink>
      </template>
      <section v-for="group in [{key:'favorites',items:favorites},{key:'quick',items:links}]" :key="group.key">
        <h3>{{ $t('home.'+group.key) }}</h3>
        <p v-if="!group.items.length">{{ $t('home.none') }}</p>
        <RouterLink v-for="item in group.items" :key="item.url" :to="item.url" @click="dialog.close()">{{label(item.title)}}</RouterLink>
      </section>
    </article>
  </dialog>
</template>

<style scoped>
.favorite-toggle,.fav button{cursor:pointer;color:var(--gm-gold);border:none;background:none;font:inherit}
.favorite-toggle{flex:none;display:grid;place-items:center;width:36px;height:36px;border-radius:50%}
.favorite-toggle:hover,.fav article>button:hover{background:var(--bg-raised)}
.fav{margin:auto;padding:0;width:min(92vw,420px);max-height:85dvh;background:var(--panel);border:1px solid var(--line-strong);color:var(--ink);border-radius:18px;text-align:left;white-space:normal;font:normal 16px/1.45 var(--font-body);letter-spacing:normal;text-transform:none;scrollbar-width:thin;scrollbar-color:var(--gm-gold) var(--panel)}
.fav::backdrop{background:#000b}
article{padding:22px}
h2{display:flex;align-items:center;justify-content:space-between;font:700 23px var(--font-display)}
h2 button{width:36px}
p{margin:8px 0;color:var(--ink-dim)}
article>button,a{display:block;width:100%;text-align:left;padding:10px 0}
a{color:var(--gm-teal)}
a:hover{text-decoration:underline}
button:disabled{opacity:.55;cursor:default}
h3{margin:16px 0 0;border-top:1px solid var(--line);padding-top:12px;font-size:16px}
</style>
