import { readFileSync, existsSync } from 'node:fs';
import { buildDossiers, buildVisuals } from '../src/components/ark/dossierReferences.js';

const root = new URL('../', import.meta.url);
const load = name => JSON.parse(readFileSync(new URL('datos/ark/'+name+'.json', root), 'utf8'));
const wiki = load('criaturas-wiki');
const preview = load('criaturas').criaturas;
const valid = new Set();
const { cols, rows, n } = wiki.laminas.dosieres;
for (const { di2 } of wiki.criaturas) {
  if (!di2) continue;
  const [sheet, tile] = di2;
  const file = 'public/images/ark/bestiario/dosieres-'+String(sheet+1).padStart(2,'0')+'.webp';
  if (!Number.isInteger(sheet) || !Number.isInteger(tile) || sheet<0 || tile<0 ||
    sheet>=n || tile>=cols*rows || !existsSync(new URL(file, root))) throw Error('Lámina inválida '+di2);
  valid.add(di2.join('/'));
}
const index = buildDossiers(wiki.criaturas);
const shared = preview.filter(c => index.has(c.n) && index.get(c.n).species !== c.n);
const missing = preview.filter(c => !index.has(c.n));
const visuals = buildVisuals(wiki.criaturas);
const pending = visuals.filter(c => !c.reference);
const atlas = wiki.laminas.iconos;
for (const c of visuals) {
  if (!c.iconUrl && !(Number.isInteger(c.ii) && c.ii >= 0 && c.ii < atlas.cols * atlas.rows)) throw Error('Sin icono válido: '+c.p);
  for (const url of [c.capture, c.render, c.iconUrl]) {
    if (url && !existsSync(new URL('public'+url, root))) throw Error('Falta '+url);
  }
}
console.log('Con captura:',visuals.filter(c=>c.capture).length,'· con modelo:',visuals.filter(c=>c.render).length,'· solo icono:',pending.filter(c=>!c.capture&&!c.render).length,
  '· iconos de referencia:',visuals.filter(c=>c.iconName!==c.p).length);
console.log('Posiciones distintas con archivo disponible:',valid.size);
console.log('Selección:',preview.length,'· directas:',preview.length-missing.length-shared.length);
console.log('Compartidas:',shared.map(c=>c.n+' → '+index.get(c.n).species));
console.log('Sin lámina:',missing.map(c=>c.n));
console.log('Catálogo completo:',wiki.criaturas.length,'· sin lámina:',pending.length,
  '· registros base sin lámina:', pending.filter(c=>!c.v).length);
if (process.argv.includes('--solo-iconos-csv')) {
  const csv = value => '"'+String(value).replaceAll('"','""')+'"';
  console.log('---');
  console.log('Ficha,Tipo,Especie,Icono,Referencia');
  for (const entry of pending.filter(c => !c.capture && !c.render).sort((a,b) => a.p.localeCompare(b.p, 'en'))) {
    console.log([entry.p, entry.v ? 'Variante' : 'Base', entry.b, entry.iconName,
      'https://ark.wiki.gg/wiki/'+encodeURIComponent(entry.p.replaceAll(' ','_'))].map(csv).join(','));
  }
} else if (process.argv.includes('--csv')) {
  const csv = value => '"'+String(value).replaceAll('"','""')+'"';
  console.log('---');
  console.log('Ficha,Tipo,Especie,Imagen,Referencia');
  for(const entry of pending) {
    console.log([entry.p,entry.v?'Variante':'Base',entry.b,entry.capture || entry.render || 'Icono de '+entry.iconName,
      'https://ark.wiki.gg/wiki/'+encodeURIComponent(entry.p.replaceAll(' ','_'))].map(csv).join(','));
  }
}
