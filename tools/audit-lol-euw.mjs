import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

const root = new URL('../src/data/lol-euw/', import.meta.url);
const dataset = new Map(readdirSync(root).filter(f => f.endsWith('.json')).map(file =>
  [file.slice(0, -5), JSON.parse(readFileSync(new URL(file, root), 'utf8'))]));
const first = dataset.values().next().value;
const stats = ['games', 'wins', 'kills', 'deaths', 'assists'];
let games = 0, wins = 0, pairs = 0;
const keys = new Map();
for (const [champ, { dates, matches, ranks, minimum }] of dataset) {
  assert.deepEqual(dates, first.dates);
  assert.equal(matches, first.matches);
  const { ALL, ...others } = ranks;
  for (const stat of stats) {
    assert.equal(ALL[stat], Object.values(others).reduce((s, r) => s + r[stat], 0), champ + ' ' + stat);
  }
  games += ALL.games;
  wins += ALL.wins;
  pairs += ALL.pairs.length;
  for (const [rank, table] of Object.entries(ranks)) {
    assert.ok(table.wins <= table.games);
    for (const stat of stats) {
      const reported = Object.values(table.positions).reduce((s,pos) => s+pos[stat], 0);
      assert.ok(reported <= table[stat], champ + ' ' + stat);
    }
    for (const pos of Object.values(table.positions)) assert.ok(pos.games >= minimum && pos.wins <= pos.games);
    for (const [role, enemy, count, won] of table.pairs) {
      const key = [champ, rank, role, enemy].join('/');
      assert.ok(count <= table.positions[role].games && count >= minimum && won >= 0 && won <= count && count <= table.games, key);
      assert.ok(enemy !== champ && !keys.has(key), key);
      keys.set(key, [count, won]);
    }
  }
}
for (const [key, [count, won]] of keys) {
  const [champ, rank, role, enemy] = key.split('/');
  assert.deepEqual(keys.get([enemy, rank, role, champ].join('/')), [count, count - won], key);
}
assert.equal(games, first.matches * 10);
assert.equal(wins, first.matches * 5);
console.log(dataset.size, 'campeones ·', first.matches, 'partidas ·', pairs / 2, 'cruces por posición sin duplicar lados');
