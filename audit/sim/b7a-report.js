// Batch 7a (v3.07): node tables for a persona-balanced self-play (audit/sim/selfplay-6c.js; audit6a.js records n7s, sig7, hold7).
//   node audit/sim/b7a-report.js [dir] [--vs baselineDir]   → <dir>/report7a.md
// Captures per node type (per map), Relay uses per faction, Gun Emplacement damage, Supply Caches taken, signature picks by
// faction, personality and map, match length per map (and the baseline's), and how often the side holding more of a type at the
// end won (a type that "decides almost every match" would sit near 100% with many matches).
const fs = require('fs'), path = require('path');
const args = process.argv.slice(2), vsI = args.indexOf('--vs'), VS = vsI >= 0 ? args[vsI + 1] : null;
const dir = args.find((a, i) => !a.startsWith('--') && !(vsI >= 0 && i === vsI + 1)) || path.join(__dirname, '..', 'logs-p1', 'selfplay7a-on');
const load = d => fs.readFileSync(path.join(d, 'matches.jsonl'), 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l));
const M = load(dir), B = VS ? load(VS) : null;
const T = ['ref', 'tower', 'forge', 'relay', 'spring', 'gun', 'cache'], TN = { ref: 'Refinery', tower: 'Watchtower', forge: 'Forge', relay: 'Relay', spring: 'Spring', gun: 'Gun Emplacement', cache: 'Supply Cache' };
const MAPS = ['classic', 'twolane', 'threelane'], F = ['lastfist', 'bloomhost', 'axiarchs'], FN = { lastfist: 'Last Fist', bloomhost: 'Bloomhost', axiarchs: 'Axiarchs' }, P = ['boomer', 'economist', 'turtle'];
const mmss = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0, med = a => { const b = [...a].sort((x, y) => x - y); return b.length ? b[b.length >> 1] : 0; };
const L = [`## Batch 7a node report: ${path.basename(dir)}`, '', `${M.length} matches${B ? `; baseline ${path.basename(VS)} (${B.length})` : ''}.`, ''];
// match length per map
L.push('### Match length per map', '', '| map | matches | mean | median | draws |' + (B ? ' baseline mean | baseline median | baseline draws |' : ''), '|---|---|---|---|---|' + (B ? '---|---|---|' : ''));
for (const m of [...MAPS, 'all']) {
  const a = M.filter(x => m === 'all' || x.map === m), b = B ? B.filter(x => m === 'all' || x.map === m) : null, dr = r => r.filter(x => x.winner == null || x.winner < 0).length;
  L.push(`| ${m} | ${a.length} | ${mmss(avg(a.map(x => x.t)))} | ${mmss(med(a.map(x => x.t)))} | ${dr(a)} |` + (b ? ` ${mmss(avg(b.map(x => x.t)))} | ${mmss(med(b.map(x => x.t)))} | ${dr(b)} |` : ''));
}
// captures per type
L.push('', '### Captures per node type (both sides, all matches)', '', '| type | ' + MAPS.join(' | ') + ' | all | matches with one | per match where it exists |', '|---|' + MAPS.map(() => '---|').join('') + '---|---|---|');
for (const t of T) {
  const by = m => M.filter(x => !m || x.map === m).reduce((s, x) => s + x.sides.reduce((k, sd) => k + ((sd.n7s && sd.n7s.cap[t]) || 0), 0), 0);
  const exists = M.filter(x => x.sides.some(sd => sd.n7s) && (x.sides.some(sd => sd.n7s.cap[t]) || x.sides.some(sd => sd.hold7 && sd.hold7[t]) || hasType(x.map, t)));
  const any = M.filter(x => x.sides.some(sd => sd.n7s && sd.n7s.cap[t])).length;
  L.push(`| ${TN[t]} | ${MAPS.map(m => by(m)).join(' | ')} | ${by()} | ${any} | ${exists.length ? (by() / exists.length).toFixed(1) : '-'} |`);
}
function hasType(map, t) { const LAY = { classic: ['ref', 'spring', 'forge', 'cache'], twolane: ['ref', 'relay', 'gun', 'tower'], threelane: ['ref', 'forge', 'relay', 'cache', 'tower'] }; return LAY[map].includes(t); }
// the side holding more of a type at the end: its win share
L.push('', '### The side holding more of a type at the end: its wins (decided matches where one side held more)', '', '| type | matches | holder won | share |', '|---|---|---|---|');
for (const t of T) {
  let n = 0, w = 0;
  for (const x of M) { if (x.winner == null || x.winner < 0 || !x.sides[0].hold7) continue; const a = x.sides[0].hold7[t] || 0, b = x.sides[1].hold7[t] || 0; if (a === b) continue; n++; if ((a > b ? 0 : 1) === x.winner) w++; }
  L.push(`| ${TN[t]} | ${n} | ${w} | ${n ? Math.round(100 * w / n) + '%' : '-'} |`);
}
// Relays, Guns, Caches by faction
L.push('', '### Relay uses, Gun Emplacement damage, Supply Caches by faction (sums over every side the faction played)', '', '| faction | sides | Last Fist pods | Axiarch warp-ins | Bloomhost tunnels | Gun damage | Caches taken | AI punish moves |', '|---|---|---|---|---|---|---|---|');
for (const f of F) {
  const S = M.flatMap(x => x.sides.filter(sd => sd.fac === f)), s = k => S.reduce((a, sd) => a + ((sd.n7s && sd.n7s[k]) || 0), 0);
  L.push(`| ${FN[f]} | ${S.length} | ${s('pods')} | ${s('warps')} | ${s('tunnels')} | ${s('gun')} | ${s('cache')} | ${s('punish')} |`);
}
// signature picks
L.push('', '### Signature picks (sigA / sigB) by faction, personality and map', '', '| faction | personality | ' + MAPS.join(' | ') + ' | all |', '|---|---|' + MAPS.map(() => '---|').join('') + '---|');
for (const f of F) for (const p of P) {
  const c = m => { const S = M.filter(x => !m || x.map === m).flatMap(x => x.sides.filter(sd => sd.fac === f && sd.persona === p)); return `${S.filter(sd => sd.sig7 === 'sigA').length} / ${S.filter(sd => sd.sig7 === 'sigB').length}`; };
  L.push(`| ${FN[f]} | ${p} | ${MAPS.map(c).join(' | ')} | ${c()} |`);
}
L.push('', 'sigA / sigB: Last Fist Salvage Yard / Fortification Depot; Bloomhost Brood Mound / Rootheart; Axiarchs Phase Beacon / Echo Reliquary. Before 7a: Last Fist always the Salvage Yard, Bloomhost the Rootheart, the Axiarchs the Phase Beacon.');
fs.writeFileSync(path.join(dir, 'report7a.md'), L.join('\n') + '\n');
console.log(L.join('\n'));
