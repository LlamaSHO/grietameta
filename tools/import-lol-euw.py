"""Importa games.csv del ZIP de https://www.kaggle.com/datasets/heyitsfahd/lolgamesdataset."""
from collections import Counter, defaultdict
from datetime import datetime, timezone
from itertools import groupby
import csv
import io
import json
from pathlib import Path
import sys
import zipfile

ROOT = Path(__file__).resolve().parents[1]
ROLES = ['TOP', 'JUNGLE', 'MIDDLE', 'BOTTOM', 'UTILITY']
ALIASES = {'monkeyking': 'wukong', 'nunu': 'nunuwillump', 'renata': 'renataglasc'}
MIN_GAMES = 30


def parse(rows):
    if len(rows) != 10 or not rows[0][0].startswith('EUW1_'):
        return
    _, rank, duration, timestamp = rows[0][:4]
    if int(duration) < 600 or any(row[1:4] != rows[0][1:4] for row in rows):
        return
    bucket = next((r for r in ('PLATINUM', 'EMERALD', 'DIAMOND') if rank.startswith(r)), None)
    if rank in ('MASTER', 'GRANDMASTER', 'CHALLENGER'):
        bucket = 'MASTER_PLUS'
    if not bucket:
        return
    teams = {}
    winners = set()
    for row in rows:
        name, role, side = row[4:7]
        if not name or role not in ROLES or side not in ('blue', 'red') or row[-1] not in ('true', 'false'):
            return
        if row[-1] == 'true':
            winners.add(side)
        name = name.lower()
        teams[side, role] = (ALIASES.get(name, name), *map(int, row[10:13]))
    if len(teams) != 10 or len({p[0] for p in teams.values()}) != 10:
        return
    if len(winners) != 1 or sum(r[-1] == 'true' for r in rows) != 5:
        return
    return bucket, int(timestamp), teams, winners.pop()


def main(path):
    totals = defaultdict(Counter)
    positions = defaultdict(Counter)
    pairs = defaultdict(Counter)
    seen = set()
    rejected = Counter()
    start, end = float('inf'), 0
    with zipfile.ZipFile(path) as archive, archive.open('games.csv') as stream:
        reader = csv.reader(io.TextIOWrapper(stream, encoding='utf-8-sig'))
        assert next(reader)[:7] == 'matchid rank gameDuration gameStartTimestamp championName role side'.split()
        for mid, group in groupby(reader, lambda r: r[0]):
            rows = list(group)
            if mid in seen:
                rejected['duplicate'] += 1
                continue
            match = parse(rows)
            if not match:
                rejected['excluded'] += 1
                continue
            seen.add(mid)
            rank, stamp, teams, winner = match
            start, end = min(start, stamp), max(end, stamp)
            for role in ROLES:
                for side, other in [('blue', 'red'), ('red', 'blue')]:
                    champ, k, d, a = teams[side, role]
                    enemy = teams[other, role][0]
                    won = int(side == winner)
                    for scope in ('ALL', rank):
                        t = totals[champ, scope]
                        t['games'] += 1
                        t['wins'] += won
                        t['kills'] += k
                        t['deaths'] += d
                        t['assists'] += a
                        lane = positions[champ, scope, role]
                        lane['games'] += 1
                        lane['wins'] += won
                        lane['kills'] += k
                        lane['deaths'] += d
                        lane['assists'] += a
                        p = pairs[champ, scope, role, enemy]
                        p['games'] += 1
                        p['wins'] += won
    if not seen:
        raise ValueError('Sin partidas válidas')
    dates = [datetime.fromtimestamp(t / 1000, timezone.utc).date().isoformat() for t in (start, end)]
    data = defaultdict(dict)
    for (champ, rank), stats in totals.items():
        data[champ][rank] = dict(stats, pairs=[], positions={})
    for (champ, rank, role), stats in positions.items():
        if stats['games'] >= MIN_GAMES:
            data[champ][rank]['positions'][role] = dict(stats)
    for (champ, rank, role, enemy), counts in sorted(pairs.items()):
        if counts['games'] >= MIN_GAMES:
            data[champ][rank]['pairs'].append([role, enemy, counts['games'], counts['wins']])
    target = ROOT / 'src' / 'data' / 'lol-euw'
    target.mkdir(parents=True, exist_ok=True)
    for champ, ranks in data.items():
        if not champ.isalnum():
            raise ValueError(champ)
        out = dict(dates=dates, minimum=MIN_GAMES, matches=len(seen), ranks=ranks)
        (target / (champ + '.json')).write_text(json.dumps(out, separators=(',', ':')) + '\n')
    print(len(seen), dates, rejected, len(data), 'champions', len(data['yasuo']['ALL']['pairs']), 'Yasuo pairs')


if __name__ == '__main__':
    main(sys.argv[1])
