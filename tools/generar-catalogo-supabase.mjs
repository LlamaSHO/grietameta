// Genera SQL por stdout. No conecta con Supabase.
import { isPublicDataset } from './catalogo-publico.mjs';
import { readdir, readFile } from "node:fs/promises";
import { createHash } from "node:crypto";

const root = new URL("../datos/", import.meta.url);
const files = (await readdir(root, { recursive: true })).filter(f => f.endsWith(".json")).sort();
if (!files.length) throw Error("No hay conjuntos en datos/");
const quote = value => "'" + value.replaceAll("'", "''") + "'";
const csv = process.argv.includes('--csv');
const csvCell = value => '"' + value.replaceAll('"', '""') + '"';
const rows = [];
for (const file of files) {
  const id = file.replaceAll("\\", "/").slice(0, -5);
  if (!isPublicDataset(id)) continue;
  const json = JSON.stringify(JSON.parse(await readFile(new URL(file.replaceAll("\\", "/"), root), "utf8")));
  const version = createHash("sha1").update(json).digest("hex").slice(0, 12);
  rows.push(csv ? [id, version, json].map(csvCell).join(',') : `(${quote(id)}, ${quote(version)}, ${quote(json)}::jsonb)`);
}
if (csv) {
  console.log('id,version,payload');
  console.log(rows.join('\n'));
} else {
console.log("begin;\nset local standard_conforming_strings = on;");
console.log("insert into public.catalogo_juegos (id, version, payload) values");
console.log(rows.join(",\n"));
console.log("on conflict (id) do update set version = excluded.version, payload = excluded.payload;\ncommit;");
}
