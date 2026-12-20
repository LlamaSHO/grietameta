<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { personalState, toggle, persistPersonal, resolveLink } from '../home/personal'

const props = defineProps({ name: String, guideId: String })
const route = useRoute()
const url = computed(() => props.guideId ? '/ark/guias#' + props.guideId : route.path + '?ficha=' + encodeURIComponent(props.name))
const saved = computed(() => personalState.value.favorites.includes(url.value))
function change() {
  toggle(personalState.value.favorites, url.value)
  persistPersonal()
}
</script>

<template>
  <button v-if="resolveLink(url)" type="button" class="bookmark" :aria-pressed="saved" @click="change">
    <span aria-hidden="true">{{ saved ? '★' : '☆' }}</span>
    {{ $t(saved ? 'home.unfavorite' : 'home.favorite') }}
  </button>
</template>

<style scoped>
.bookmark{display:flex;align-items:center;gap:6px;margin:8px 0 12px;border:1px solid currentColor;border-radius:6px;padding:5px 10px;cursor:pointer;background:transparent;color:inherit;font:600 13px/1.4 system-ui}
.bookmark span{font-size:18px}
.bookmark[aria-pressed=true],.bookmark:hover{background:#304431;color:#fff4cd}
</style>
