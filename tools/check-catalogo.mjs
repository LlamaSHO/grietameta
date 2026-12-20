// Preflight de solo lectura con el entorno del cliente, sin credenciales de administrador.
import { isPublicDataset } from './catalogo-publico.mjs';
import { loadEnv } from 'vite';
import { createHash } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { previewConfig, verifyCatalog } from './preview-supabase.mjs';

const automatic = process.argv.includes('--vercel-preview');
if (automatic && process.env.VERCEL_ENV !== 'preview') process.exit(0);
const preview = automatic || process.argv.includes('--preview');
const env = loadEnv('production', process.cwd(), 'VITE_');
const project = env.VITE_FIREBASE_PROJECT_ID;
const versions = new Map();
const payloads = new Map();
for (const file of await readdir('datos', { recursive: true })) {
  if (!file.endsWith('.json')) continue;
  const json = JSON.stringify(JSON.parse(await readFile(join('datos', file), 'utf8')));
  const id = file.replaceAll('\\', '/').slice(0, -5);
  if (!isPublicDataset(id)) continue;
  if (preview) payloads.set(id, JSON.parse(json));
  versions.set(id, createHash('sha1').update(json).digest('hex').slice(0, 12));
}
console.log(`${versions.size} conjuntos locales válidos.`);

async function check() {
  if (!versions.size) throw Error('No hay conjuntos en datos/.');
  if (preview) {
    const config = previewConfig(env);
    await verifyCatalog(config, versions, (id, payload) => isDeepStrictEqual(payloads.get(id), payload));
    console.log('Preview validada. Todos los contenidos y versiones coinciden.');
    return;
  }
  if (process.argv.includes('--local')) return;
  if (env.VITE_DATOS === 'supabase') {
    const url = env.VITE_SUPABASE_URL?.replace(/\/$/, '');
    const key = env.VITE_SUPABASE_PUBLISHABLE_KEY;
    if (!url || !key) throw Error('Falta la configuración pública de Supabase.');
    const remote = new Map();
    let offset = 0;
    while (true) {
      const params = new URLSearchParams({ select: 'id,version', order: 'id.asc', limit: '500', offset: String(offset) });
      const response = await fetch(`${url}/rest/v1/catalogo_juegos?${params}`, {
        headers: { apikey: key }, signal: AbortSignal.timeout(15000),
      });
      if (!response.ok) throw Error(`Supabase respondió HTTP ${response.status} al leer el índice público.`);
      const rows = await response.json();
      if (!rows.length) break;
      for (const row of rows) remote.set(row.id, row.version);
      offset += rows.length;
    }
    const changed = [...versions].filter(([id, hash]) => remote.get(id) !== hash).map(([id]) => id);
    if (changed.length) throw Error('Versiones ausentes o distintas en Supabase: ' + changed.join(', '));
    console.log('El índice público de Supabase coincide con el catálogo local.');
    return;
  }
  if (!project || !env.VITE_FIREBASE_API_KEY) throw Error('Falta la configuración web de Firebase.');
  if (env.VITE_DATOS && env.VITE_DATOS !== 'firestore') throw Error('El origen local de Vite no está disponible en Vercel.');
  const url = 'https://firestore.googleapis.com/v1/projects/' + encodeURIComponent(project)
    + '/databases/(default)/documents/datos/_indice';
  const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw Error(`Firestore respondió HTTP ${response.status} al leer datos/_indice como visitante. Revisa el proyecto y las reglas desplegadas.`);
  const remote = (await response.json()).fields?.versiones?.mapValue?.fields ?? {};
  const changed = [];
  for (const [id, hash] of versions) {
    if (remote[id]?.stringValue !== hash) changed.push(id);
  }
  if (changed.length) throw Error('Versiones ausentes o distintas en el índice: ' + changed.join(', '));
  console.log('El índice es legible y coincide con el catálogo local.');
}
check().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
