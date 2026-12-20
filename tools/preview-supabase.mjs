// Solo se accede a la API pública, con los mismos permisos que el navegador.
export function previewConfig(env) {
  if (env.VITE_DATOS !== 'supabase') throw Error('La preview requiere VITE_DATOS=supabase.');
  const url = env.VITE_SUPABASE_URL?.trim().replace(/\/$/, '');
  const key = env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url || '')) throw Error('Revisa VITE_SUPABASE_URL.');
  if (!/^sb_publishable_[\w-]+$/.test(key || '')) throw Error('Usa la clave publicable de Supabase.');
  for (const [name,value] of Object.entries(env)) {
    if (/^VITE_/.test(name) && (/SERVICE_ROLE|SECRET_KEY|DATABASE_URL|DB_PASSWORD/.test(name) || /^sb_secret_/.test(value)))
      throw Error('Hay una variable administrativa con prefijo VITE_. Revisa la configuración.');
  }
  for (const field of ['API_KEY','PROJECT_ID','APP_ID','AUTH_DOMAIN']) {
    if (!env['VITE_FIREBASE_'+field]) throw Error('Falta VITE_FIREBASE_'+field+' para las cuentas.');
  }
  return { url, key };
}

export async function verifyCatalog({url,key}, versions, matches, request = fetch) {
  const pending = new Set(versions.keys());
  let offset = 0;
  while (true) {
    const params = new URLSearchParams({select:'id,version,payload',order:'id.asc',limit:'8',offset:String(offset)});
    const response = await request(url+'/rest/v1/catalogo_juegos?'+params, {
      headers:{apikey:key}, redirect:'error', signal:AbortSignal.timeout(20000)
    });
    if (!response.ok) throw Error('Lectura del catálogo de preview fallida. HTTP '+response.status);
    const rows = await response.json();
    if (!Array.isArray(rows)) throw Error('Respuesta inesperada para catalogo_juegos.');
    if (!rows.length) break;
    for (const {id,version,payload} of rows) {
      if (!pending.delete(id)) throw Error('El catálogo contiene una fila duplicada o ajena a la versión pública.');
      if (version !== versions.get(id) || !matches(id,payload)) throw Error('Contenido distinto en '+id);
    }
    offset += rows.length;
  }
  if (pending.size) throw Error('Faltan datos públicos de '+[...pending].join(', '));
}
