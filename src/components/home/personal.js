import { ref } from 'vue'
import { all, arkGuides } from './homeLinks'

export const limit = 6
export const empty = () => ({ pins: [], saved: [], favorites: [], recent: [], hits: {}, privateMode: false })
const key = 'gm.home.v1'

// Solo se conservan destinos de juego conocidos, nunca búsquedas ni parámetros de cuenta.
export function resolveLink(url) {
  if (typeof url !== 'string') return
  const exact = all.find(item => item.url === url)
  if (exact) return exact
  if (url.startsWith('/ark/guias#')) {
    const id = url.slice('/ark/guias#'.length)
    if (Object.hasOwn(arkGuides, id)) return { ...resolveLink('/ark/guias'), url, title: arkGuides[id] }
  }
  const match = url.match(/^(\/lol\/campeon\/|\/ark\/(?:criaturas|engramas|recursos)\?ficha=|\/(?:arc-raiders\/mapas|cod-zombis\/planos)\/)([^/?#]{1,300})$/)
  if (!match) return
  const base = all.find(item => item.url === (match[1].startsWith('/lol/') ? '/lol' : match[1].split('?')[0].replace(/\/$/, '')))
  if (!base) return
  try {
    const title = decodeURIComponent(match[2])
    if (!title.trim() || /[/\\?#]/.test(title) || title === '..' || title === '.') return
    return { ...base, title, url }
  } catch { return }
}

export function readState(storageKey = key, demo = false, fallback = empty) {
  try {
    const raw = JSON.parse((demo ? sessionStorage : localStorage).getItem(storageKey))
    if (!raw) return fallback()
    const clean = values => [...new Set(Array.isArray(values) ? values : [])].filter(resolveLink)
    const saved = clean(raw.saved).slice(0, limit)
    const hits = Object.fromEntries(Object.entries(raw.hits || {}).filter(([url,count]) => resolveLink(url) && Number.isSafeInteger(count)))
    return { saved, pins: clean(raw.pins).filter(url => saved.includes(url)),
      favorites: clean(raw.favorites), recent: clean(raw.recent).slice(0,3), hits, privateMode: !!raw.privateMode }
  } catch { return fallback() }
}
export const personalState = ref(readState())
export function persistPersonal() {
  try { localStorage.setItem(key, JSON.stringify(personalState.value)) } catch { /* Disponible en memoria */ }
}
export function toggle(values, url) {
  const index = values.indexOf(url)
  if (index < 0) values.push(url)
  else values.splice(index, 1)
}
export function shortcut(state, url) {
  if (state.saved.length >= limit && !state.saved.includes(url)) return
  toggle(state.saved, url)
  if (!state.saved.includes(url)) state.pins = state.pins.filter(x => x !== url)
}
export function currentLink(route) {
  const ficha = route.query.ficha
  if (typeof ficha === 'string') {
    const detail = resolveLink(route.path + '?ficha=' + encodeURIComponent(ficha))
    if (detail) return detail
  }
  return resolveLink(route.path + route.hash) || resolveLink(route.path)
}
export function visit(state, url) {
  if (!url || state.privateMode) return
  state.recent = [url, ...state.recent.filter(x => x !== url)].slice(0, 3)
  state.hits[url] = (state.hits[url] || 0) + 1
}
