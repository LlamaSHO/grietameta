const roles = new Set(['TOP','JUNGLE','MIDDLE','BOTTOM','UTILITY']);
// Iniciales que Data Dragon puede marcar como objetos sin mejoras.
const starters = new Set(['1054','1055','1056','1082','1083','1086','1120','1101','1102','1103','1104','1105','1106','1107','3850','3854','3858','3865','3866','3867','3869','3870','3871','3876']);

export function recordRoute(build, participant, purchases, items) {
  const role = participant.teamPosition;
  if (!roles.has(role) || typeof participant.win !== 'boolean') return;
  const ids = [];
  for (const purchase of [...purchases].sort((a,b) => a.timestamp-b.timestamp)) {
    const id = String(purchase.itemId);
    const item = items[id];
    if (!item?.isBuildEnd || item.isBoots || item.excluded || starters.has(id) ||
        purchase.timestamp <= 120000 || ids.includes(id)) continue;
    ids.push(id);
    if (ids.length === 2) break;
  }
  if (ids.length !== 2) return;
  // Solo pares observados del catálogo de objetos, en orden de compra.
  const routes = build.routes ??= {};
  const counts = routes[role] ??= {};
  const row = counts[ids.join('/')] ??= [0,0];
  row[0]++;
  if (participant.win) row[1]++;
}

export function publishRoutes(routes, items) {
  return Object.fromEntries(Object.entries(routes || {}).filter(([role]) => roles.has(role))
    .map(([role, counts]) => [role, Object.entries(counts)
      .filter(([key,[games]]) => games >= 5 && key.split('/').length === 2 &&
        key.split('/').every(id => items[id]?.name))
      .sort((a,b) => b[1][0]-a[1][0] || a[0].localeCompare(b[0]))
      .slice(0,3)
      .map(([key,[games,wins]]) => ({
        items:key.split('/').map(id => ({ id:Number(id), name:items[id].name })), games, wins
      }))]).filter(([,rows]) => rows.length));
}
