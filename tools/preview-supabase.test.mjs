import test from 'node:test';
import assert from 'node:assert/strict';
import { previewConfig, verifyCatalog } from './preview-supabase.mjs';

const env = {
  VITE_DATOS:'supabase', VITE_SUPABASE_URL:'https://test.supabase.co/',
  VITE_SUPABASE_PUBLISHABLE_KEY:'sb_publishable_example',
  VITE_FIREBASE_API_KEY:'test', VITE_FIREBASE_APP_ID:'test',
  VITE_FIREBASE_PROJECT_ID:'test', VITE_FIREBASE_AUTH_DOMAIN:'test'
};
test('la preview exige configuración pública y cuentas', () => {
  for (const invalid of [{VITE_DATOS:'firestore'}, {VITE_FIREBASE_APP_ID:''},
    {VITE_SUPABASE_PUBLISHABLE_KEY:'sb_secret_test'}, {VITE_SERVICE_ROLE:'x'}])
    assert.throws(() => previewConfig({...env,...invalid}));
});
const row = {id:'ark',version:'1',payload:42};
function check(rows) {
  return verifyCatalog(previewConfig(env), new Map([['ark','1']]), (_,value)=>value===42,
    async (url,options) => {
      assert.equal(options.headers.apikey, env.VITE_SUPABASE_PUBLISHABLE_KEY);
      const offset = Number(new URL(url).searchParams.get('offset'));
      return Response.json(rows.slice(offset,offset+1));
    });
}
test('valida hasta la última página y rechaza diferencias', async () => {
  await check([row]);
  await assert.rejects(check([]), /Faltan/);
  await assert.rejects(check([row,row]), /duplicada/);
  await assert.rejects(check([row,{...row,id:'lol/noticias'}]), /ajena/);
  await assert.rejects(check([{...row,payload:null}]), /Contenido/);
  await assert.rejects(check([{...row,version:'2'}]), /Contenido/);
});
