/* League of Legends: estadísticas reales y recursos de Riot.
   champion-stats.json lo genera tools/fetch-riot-stats.mjs (GitHub Action
   "Actualizar estadísticas de Riot") a partir de la API de Riot y se sube a
   Firestore (datos/champion-stats; services/datos.js). Forma del archivo:
     { patch, region, generatedAt, ddragonVersion, totalGamesSample,
       matchesByRank: { IRON: n, … },
       champions: { [idSitio]: { games, winrate, pickrate, banrate, build } },
       ranks: { [RANGO]: { matches, champions: { [idSitio]: { games, winrate, pickrate, banrate } } } } }
   Los iconos vienen de Data Dragon (ver services/lol/ddragon.js). */

import { loadDataset } from "@/services/datos";

const STATS_URL = "/data/champion-stats.json";

// Devuelve null si el archivo no existe o no se puede leer: la vista sigue
// disponible sin estadísticas.
export async function fetchChampionStats() {
  try {
    return await loadDataset(STATS_URL);
  } catch {
    return null;
  }
}

// Igual que fetchChampionStats, pero una sola petición por visita.
let statsPromise = null;
export function loadChampionStats() {
  if (!statsPromise) statsPromise = fetchChampionStats();
  return statsPromise;
}

// Build real de un campeón (o null si aún no hay muestra suficiente).
// Solo se usa lo que viene de partidas reales: nunca objetos de ejemplo.
export function normalizeBuild(raw) {
  if (!raw || !raw.sampleGames) return null;
  const item = (i) => (typeof i === "string" ? { id: null, name: i } : { id: i.id ?? null, name: i.name });
  const r = raw.runes;
  return {
    sampleGames: raw.sampleGames,
    opening: raw.opening || null,
    summoners: raw.summoners || null,
    starter: (raw.starter || []).map(item),
    // Las botas básicas (id 1001) no son "las botas del campeón": se ocultan.
    boots: raw.boots && Number(raw.boots.id) !== 1001 ? [item(raw.boots)] : [],
    core: (raw.core || []).map(item),
    situational: (raw.situational || []).map(item),
    runes:
      r?.keystone && r?.primaryTree
        ? { ids: r.ids, keystone: r.keystone, icon: r.keystoneIcon || null, primaryTree: r.primaryTree, secondaryTree: r.secondaryTree || null }
        : null,
  };
}
