// Una partida válida aporta exactamente cinco cruces. Nunca conservamos los participantes.
const roles = ['TOP', 'JUNGLE', 'MIDDLE', 'BOTTOM', 'UTILITY'];
const metrics = ['games', 'wins', 'kills', 'deaths', 'assists'];
const minimum = 30;

export function recordLanes(bucket, info, siteId) {
  const { participants, queueId, gameDuration, gameStartTimestamp: start } = info;
  if (queueId !== 420 || !Number.isFinite(gameDuration) || gameDuration < 600 ||
      !Number.isSafeInteger(start) || start < 1e12 || start > 1e13 || participants?.length !== 10) return false;
  const slots = new Map(), ids = new Set(), winners = new Set();
  for (const p of participants) {
    if (![100, 200].includes(p.teamId) || !roles.includes(p.teamPosition) ||
        typeof p.win !== 'boolean' || !p.championName ||
        ![p.kills,p.deaths,p.assists].every(n => Number.isInteger(n) && n >= 0)) return false;
    const id = siteId(p.championName);
    if (!/^[a-z0-9]+$/.test(id) || Object.hasOwn(Object.prototype,id)) return false;
    ids.add(id);
    winners.add(p.win ? p.teamId : 300 - p.teamId);
    slots.set(p.teamId + p.teamPosition, { id, p });
  }
  if (slots.size !== 10 || ids.size !== 10 || winners.size !== 1) return false;
  const data = bucket.lanes ??= { first: start, last: start, stats: {}, pairs: {} };
  data.first = Math.min(start, data.first);
  data.last = Math.max(start, data.last);
  for (const role of roles) {
    const [a,b] = [slots.get(100 + role), slots.get(200 + role)].sort((x,y) => x.id.localeCompare(y.id));
    const pair = data.pairs[[role,a.id,b.id].join('/')] ??= [0,0];
    pair[0]++;
    if (a.p.win) pair[1]++;
    for (const { id, p } of [a,b]) {
      for (const key of [id, id + '/' + role]) {
        const stat = data.stats[key] ??= { games:0, wins:0, kills:0, deaths:0, assists:0 };
        stat.games++;
        if (p.win) stat.wins++;
        for (const metric of ['kills','deaths','assists']) stat[metric] += p[metric];
      }
    }
  }
  return true;
}

export function publishLanes(buckets, patch) {
  const output = {};
  const combined = { first: Infinity, last: 0, stats: {}, pairs: {} };
  function publish(rank, data) {
    const dates = [data.first, data.last].map(ms => new Date(ms).toISOString().slice(0,10));
    for (const [id, stats] of Object.entries(data.stats)) {
      if (id.includes('/') || stats.games < minimum) continue;
      const report = output[id] ??= { patch, minimum, ranks: {} };
      const positions = {};
      for (const role of roles) {
        const pos = data.stats[id + '/' + role];
        if (pos?.games >= minimum) positions[role] = pos;
      }
      report.ranks[rank] = { ...stats, dates, pairs: [], positions };
    }
    for (const [key, [count, wins]] of Object.entries(data.pairs)) {
      if (count < minimum) continue;
      const [role,a,b] = key.split('/');
      output[a].ranks[rank].pairs.push([role,b,count,wins]);
      output[b].ranks[rank].pairs.push([role,a,count,count-wins]);
    }
  }
  for (const [rank, { lanes }] of Object.entries(buckets)) {
    if (!lanes) continue;
    publish(rank, lanes);
    combined.first = Math.min(combined.first, lanes.first);
    combined.last = Math.max(combined.last, lanes.last);
    for (const [id, stats] of Object.entries(lanes.stats)) {
      const sum = combined.stats[id] ??= {};
      for (const key of metrics) sum[key] = (sum[key] || 0) + stats[key];
    }
    for (const [key, [games,wins]] of Object.entries(lanes.pairs)) {
      const pair = combined.pairs[key] ??= [0,0];
      pair[0] += games;
      pair[1] += wins;
    }
  }
  if (combined.last) publish('ALL', combined);
  return output;
}

// Secuencia inicial realmente observada, sin reconstruirla con máximos independientes.
export function openings(frames) {
  const starts = {};
  for (const frame of frames) {
    for (const e of frame.events || []) {
      if (e.type !== 'SKILL_LEVEL_UP' || e.levelUpType !== 'NORMAL' ||
          !Number.isInteger(e.skillSlot) || e.skillSlot < 1 || e.skillSlot > 4) continue;
      const code = starts[e.participantId] || '';
      if (code.length < 6) starts[e.participantId] = code + 'QWER'[e.skillSlot-1];
    }
  }
  return starts;
}

export function recordSetup(stats, participant, sequence) {
  const ids = [participant.summoner1Id, participant.summoner2Id];
  if (ids.every(n => Number.isInteger(n) && n > 0) && ids[0] !== ids[1]) {
    const key = ids.sort((a,b) => a-b).join('/');
    const counts = stats.spells ??= {};
    counts[key] = (counts[key] || 0) + 1;
  }
  if (sequence?.length === 6) {
    const counts = stats.starts ??= {};
    counts[sequence] = (counts[sequence] || 0) + 1;
  }
}

export function mostPlayed(counts, threshold) {
  const rows = Object.entries(counts || {}).sort((a,b) => b[1]-a[1]);
  const games = rows.reduce((total,row) => total + row[1],0);
  if (!rows.length || games < threshold) return null;
  const [key, count] = rows[0];
  return { key, count, games };
}
