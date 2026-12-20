<script setup>
// Nota desplegable «Sobre los datos»: fechas, cobertura y fuente de las dos
// muestras de la ficha. El parche y la muestra histórica van por separado.
import { fmtDate, fmtInt } from '@/services/lol/format';

defineProps({
  patch: { type: Object, required: true },
  rankLabel: { type: String, default: '' },
  rankGames: { type: Number, default: 0 },
  buildGames: { type: Number, default: 0 },
  history: { type: Object, default: null },
  historyScope: { type: String, default: '' },
  historyGames: { type: Number, default: 0 },
  loadingHistory: { type: Boolean, default: false },
});
</script>

<template>
  <details class="data-note">
    <summary>
      <span class="dn-ico" aria-hidden="true">i</span>
      <span class="dn-t">Sobre los datos</span>
      <small>Parche {{ patch.label }} · Fuentes y cobertura</small>
    </summary>
    <div class="dn-body">
      <section class="dn-col" aria-labelledby="dn-patch">
        <h3 id="dn-patch">Parche {{ patch.label }}</h3>
        <p>Tier, winrate, partidas, pickrate, banrate, puesto en la línea, build y runas.</p>
        <p v-if="!patch.real" class="dn-warn">Las cifras del parche no se han podido cargar.</p>
        <dl v-else>
          <div><dt>Región y cola</dt><dd>EUW · Solo/dúo</dd></div>
          <div><dt>Cifras del rango</dt><dd>{{ rankLabel }} · {{ fmtInt(rankGames) }} partidas analizadas</dd></div>
          <div><dt>Build y runas</dt><dd>Todos los rangos. Solo las rutas con victorias registradas se calculan por posición<template v-if="buildGames"> · {{ fmtInt(buildGames) }} partidas</template></dd></div>
          <div v-if="patch.generatedAt"><dt>Actualizado</dt><dd>{{ fmtDate(patch.generatedAt) }}</dd></div>
          <div><dt>Fuente</dt><dd>API de Riot Games, partidas de EUW</dd></div>
        </dl>
      </section>
      <section class="dn-col" aria-labelledby="dn-history">
        <h3 id="dn-history">{{history?.patch ? 'Partidas con posiciones verificadas' : 'Muestra histórica'}}</h3>
        <p>Rivales por posición y medias por partida.</p>
        <p v-if="loadingHistory" role="status">Cargando la muestra histórica…</p>
        <p v-else-if="!history">No hay muestra histórica para este campeón.</p>
        <dl v-else>
          <div><dt>Periodo</dt><dd>{{ fmtDate(history.dates[0]) }} – {{ fmtDate(history.dates[1]) }} · {{history.patch ? "Parche "+history.patch : "varios parches"}}</dd></div>
          <div><dt>Región y cola</dt><dd>EUW · Solo/dúo</dd></div>
          <div><dt>Cobertura</dt><dd>{{ historyScope }} · <template v-if="historyGames">{{ fmtInt(historyGames) }} partidas del campeón</template><template v-else>sin partidas en este rango</template></dd></div>
          <div><dt>Cruces</dt><dd>Mínimo de {{ history.minimum }} partidas por cruce</dd></div>
          <div v-if="history.patch"><dt>Fuente</dt><dd>API de Riot Games · Match V5</dd></div>
          <div v-else><dt>Fuente</dt><dd>
            <a href="https://www.kaggle.com/datasets/heyitsfahd/lolgamesdataset" target="_blank" rel="noopener">heyitsfahd · Kaggle<span class="sr"> (se abre en otra pestaña)</span> ↗</a>
            · licencia <a href="/lol-euw-license.txt" target="_blank" rel="noopener">MIT<span class="sr"> (se abre en otra pestaña)</span></a>
          </dd></div>
        </dl>
        <p v-if="!history?.patch" class="dn-foot">El rango de la muestra histórica es orientativo.</p>
      </section>
    </div>
  </details>
</template>

<style scoped>
.data-note{margin-top:8px;border-radius:10px;background:#0D1017;border:1px solid rgba(200,170,110,.22)}
.data-note[open]{border-color:rgba(200,170,110,.42)}
summary{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:7px 14px;cursor:pointer;list-style:none;border-radius:14px}
summary::-webkit-details-marker{display:none}
summary::after{content:"";margin-left:auto;width:8px;height:8px;border-right:2px solid #c8aa6e;border-bottom:2px solid #c8aa6e;transform:rotate(45deg);transition:transform .2s}
.data-note[open] summary::after{transform:rotate(-135deg)}
summary:focus-visible{outline:2px solid #0AC8B9;outline-offset:2px}
.dn-ico{display:grid;place-items:center;width:22px;height:22px;border-radius:50%;border:1px solid #a38650;color:#e2c689;font:700 12px/1 var(--font-display)}
.dn-t{font-weight:700;color:#e9dfca;font-size:14px}
summary small{font-size:12.5px;color:#8F98A5}
.dn-body{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr));gap:12px;padding:0 16px 16px}
.dn-col{padding:14px 16px;border-radius:10px;background:linear-gradient(112deg,#112432,#0e151e 62%);border:1px solid rgba(129,219,226,.14);min-width:0}
h3{margin:0 0 4px;font:700 15px/1.3 var(--font-display);color:#e5bc70}
p{margin:4px 0;font-size:13px;line-height:1.5;color:#b1bfcb}
.dn-warn{color:#F0B0A6}
dl{margin:10px 0 0;display:grid;gap:8px}
dl div{display:grid;grid-template-columns:118px minmax(0,1fr);gap:10px}
dt{font-size:12px;color:#8F98A5}
dd{margin:0;font-size:13px;color:#e9dfca;overflow-wrap:anywhere}
a{color:#e2c689}
a:focus-visible{outline:2px solid #0AC8B9;outline-offset:2px}
.dn-foot{margin-top:10px;font-size:12px;color:#8F98A5}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
@media(max-width:560px){dl div{grid-template-columns:1fr;gap:2px}}
@media(prefers-reduced-motion:reduce){summary::after{transition:none}}
</style>
