import test from 'node:test';
import assert from 'node:assert/strict';
import { recordRoute, publishRoutes } from './riot-routes.mjs';

const items = {
  1054:{name:'Inicial',isBuildEnd:true},
  1:{name:'Botas',isBuildEnd:true,isBoots:true},
  2:{name:'Componente',isBuildEnd:false},
  3:{name:'Primero',isBuildEnd:true},
  4:{name:'Segundo',isBuildEnd:true},
  5:{name:'Tercero',isBuildEnd:true}
};
const purchases = ids => ids.map((itemId,i) => ({itemId:String(itemId),timestamp:180000+i*1000}));
test('registra dos finales distintos en orden y separa posiciones y victorias', () => {
  const build = {};
  for(let i=0;i<5;i++) recordRoute(build,{teamPosition:'TOP',win:i<3},purchases([1054,1,2,3,3,4,5]),items);
  recordRoute(build,{teamPosition:'MIDDLE',win:true},purchases([4,3]),items);
  assert.deepEqual(publishRoutes(build.routes,items),{
    TOP:[{items:[{id:3,name:'Primero'},{id:4,name:'Segundo'}],games:5,wins:3}]
  });
  assert.deepEqual(publishRoutes(undefined,items),{});
});
test('omite compras incompletas y limita a tres rutas', () => {
  const build = {};
  recordRoute(build,{teamPosition:'TOP',win:true},purchases([3,3,1]),items);
  assert.equal(build.routes,undefined);
  for(const pair of [[3,4],[4,3],[3,5],[5,4]]) {
    for(let i=0;i<5;i++) recordRoute(build,{teamPosition:'TOP',win:true},purchases(pair),items);
  }
  assert.equal(publishRoutes(build.routes,items).TOP.length,3);
});
