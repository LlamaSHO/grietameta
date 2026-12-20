import test from 'node:test';
import assert from 'node:assert/strict';
import { recordLanes, publishLanes, openings, recordSetup, mostPlayed } from './riot-lanes.mjs';

const game = () => ({
  queueId:420, gameDuration:900, gameStartTimestamp:1795087794997,
  participants:[100,200].flatMap(teamId => ['TOP','JUNGLE','MIDDLE','BOTTOM','UTILITY'].map(teamPosition => ({
    teamPosition, teamId, win:teamId === 100, championName:teamPosition + teamId,
    kills:1, deaths:2, assists:3
  })))
});
const id = value => value.toLowerCase();

test('sin datos de posición previos ni muestras suficientes', () => {
  const b = { stats:{} };
  assert.deepEqual(publishLanes({ GOLD:b }, 'x'), {});
  recordLanes(b,game(),id);
  assert.deepEqual(publishLanes({ GOLD:b }, 'x'), {});
});
test('oponentes simétricos, separados por rango y unidos solo en ALL', () => {
  const a = {}, b = {};
  for (let n=0; n<40; n++) {
    const info = game();
    if (n >= 30) for (const p of info.participants) p.teamId = 300-p.teamId;
    recordLanes(n < 30 ? a : b,info,id);
  }
  const data = publishLanes({ GOLD:a, IRON:b }, '16.23');
  const top = data.top100.ranks;
  assert.equal(top.ALL.kills,40);
  assert.equal(top.ALL.assists,120);
  assert.equal(top.ALL.positions.TOP.games,40);
  assert.equal(top.GOLD.positions.TOP.wins,30);
  assert.equal(top.ALL.positions.BOTTOM,undefined);
  assert.equal(top.IRON,undefined);
  assert.deepEqual(top.GOLD.pairs,[['TOP','top200',30,30]]);
  assert.deepEqual(top.ALL.pairs,[['TOP','top200',40,40]]);
  assert.deepEqual(data.top200.ranks.ALL.pairs,[['TOP','top100',40,0]]);
  assert.equal(data.top200.patch,'16.23');
});
test('partidas incompletas, duplicados, resultados ambiguos y remakes no alteran contadores', () => {
  for (const change of [i=>i.queueId=450,i=>i.gameDuration=90,i=>i.participants.pop(),
    i=>i.participants[0].teamPosition='JUNGLE',i=>i.participants[0].win=false,
    i=>i.participants[0].championName='TOP200',i=>i.participants[0].kills=null]) {
    const info=game(), bucket={};
    change(info);
    assert.equal(recordLanes(bucket,info,id),false);
    assert.deepEqual(bucket,{});
  }
});

test('las aperturas respetan el orden y los hechizos cuentan igual en D o F', () => {
  const events = [1,3,2,1,1,4,1].map(skillSlot => ({
    type:'SKILL_LEVEL_UP', levelUpType:'NORMAL', participantId:5, skillSlot
  }));
  const seq = openings([{events:[{...events[0],levelUpType:'EVOLVE'}, ...events]}]);
  assert.equal(seq[5], 'QEWQQR');
  const stats = {};
  recordSetup(stats,{summoner1Id:4,summoner2Id:12},seq[5]);
  recordSetup(stats,{summoner1Id:12,summoner2Id:4},'QEW');
  assert.equal(mostPlayed(stats.starts,2),null);
  assert.deepEqual(mostPlayed(stats.spells,2),{key:'4/12',count:2,games:2});
});
