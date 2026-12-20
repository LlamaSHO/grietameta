import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildRoutes } from '../src/services/lol/buildRoutes.js';

const {champions} = JSON.parse(readFileSync(new URL('../datos/champion-stats.json', import.meta.url)));
const catalog = new Map();
for (const {build} of Object.values(champions)) {
  if (!build) continue;
  for (const i of [...build.starter, build.boots, ...build.core, ...build.situational]) {
    if (i?.id) catalog.set(i.id,i);
  }
}
function routes(id, lane, raw = champions[id].build) {
  const b = champions[id].build;
  return buildRoutes({...b, boots: b.boots ? [b.boots] : []},raw,id,lane,catalog);
}
test('El catálogo no duplica claves ni atribuye victorias a las ideas', () => {
  for (const [id,c] of Object.entries(champions)) {
    if (!c.build) continue;
    for (const lane of ['', 'JUNGLE','TOP','MIDDLE','BOTTOM','UTILITY']) {
      const rows = routes(id,lane);
      assert.equal(new Set(rows.map(r => r.key)).size,rows.length,id);
      assert.ok(rows.every(r => !r.experimental || !r.observed));
      if (c.build.core.length >= 3) assert.ok(rows.length >= 2,id);
    }
  }
});
test('Malphite distingue el inicio de jungla y la ruta de top', () => {
  const jg=routes('malphite','JUNGLE')[0];
  assert.ok(jg.experimental && jg.starter.some(i=>i.id===1102));
  assert.notDeepEqual(jg.core, routes('malphite','TOP')[0].core);
});
test('Una ruta observada se prioriza y se limita a su posición', () => {
  const pair={items:[catalog.get(3068),catalog.get(3075)],games:10,wins:6};
  const raw={routes:{ TOP:[pair] }};
  assert.equal(routes('malphite','TOP',raw)[0].observed,pair);
  assert.ok(routes('malphite','MIDDLE',raw).every(r => !r.observed));
});
