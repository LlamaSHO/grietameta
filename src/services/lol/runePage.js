// Una página observada válida siempre tiene prioridad. Las recomendaciones
// completan las muestras antiguas, que solo guardaban la clave y las ramas.
const defaults = {
  'Precisión': [9111,9104,8014],
  'Valor': [8446,8444,8451],
  'Dominación': [8143,8140,8106],
  'Inspiración': [8304,8345,8347],
  'Brujería': [8226,8210,8237],
};
const secondary = {
  'Precisión':[9111,9104], 'Valor':[8444,8451], 'Dominación':[8139,8106],
  'Inspiración':[8304,8347], 'Brujería':[8210,8236]
};

export function runePage(runes, trees, champion, lane, variant) {
  if (!runes || !trees.length) return null;
  let key = runes.keystone;
  let main = runes.primaryTree, sub = runes.secondaryTree;
  const observed = runes.ids?.map(Number) || [];
  const custom = champion === 'malphite' && variant;
  if (custom) {
    const tank = ['Tanque físico','Resistencia mixta'].includes(variant);
    const support = variant === 'Protección';
    main = tank || support ? 'Valor' : variant === 'AP al impacto' ? 'Precisión' : 'Brujería';
    sub = tank ? 'Brujería' : support ? 'Inspiración' : 'Dominación';
    key = tank ? 'Garras del inmortal' : support ? 'Reverberacción' : main === 'Precisión' ? 'Compás letal' : 'Cometa arcano';
  }
  const primary = trees.find(t=>t.name===main), other = trees.find(t=>t.name===sub);
  if (!primary || !other || primary===other) return null;
  const keystone = primary.slots[0].runes.find(r=>r.name===key);
  if (!keystone) return null;
  const rows = tree => tree.slots.slice(1).map(s => s.runes);
  const hits = tree => rows(tree).map(row=>row.filter(r=>observed.includes(r.id)).length);
  const measured = !custom && observed.length===6 && observed.includes(keystone.id)
    && hits(primary).every(n=>n===1) && hits(other).filter(n=>n===1).length===2;
  const preferred = [...defaults[main]];
  const second = [...secondary[sub]];
  if (champion==='yasuo' && main==='Precisión') preferred[2]=8299;
  if (lane==='JUNGLE') {
    if(main==='Brujería') preferred.splice(0,3,8224,8210,8232);
    if(main==='Dominación') preferred[2]=8105;
    if(sub==='Valor') second[0]=8429;
    if(sub==='Brujería') second.splice(0,2,8234,8232);
    if(sub==='Dominación') second.splice(0,2,8143,8106);
  }
  if (custom && sub==='Brujería') second.splice(0,2,8226,8210);
  const pick = (tree, ids) => rows(tree).flatMap(row=>row.filter(r=>ids.includes(r.id)).slice(0,1).map(r=>r.id));
  const ids = measured ? observed : [keystone.id,...pick(primary,preferred),...pick(other,second)];
  return { ...runes, keystone:key, primaryTree:main, secondaryTree:sub, ids, measured, primary, other };
}
