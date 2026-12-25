// Batch 9c: the scripted rushes' first 5:30 only (no whole matches): what the rusher and the greedy opener have then. Used to size round 1's numbers.
//   node audit/sim/open9c.js [--set 'hqGun.1=8,vsB.rifle=0.8,bTime.turret=16'] [--rw b9c=0] [--n 2]
const { fork } = require('child_process');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; };
const FA = ['lastfist', 'bloomhost', 'axiarchs'], MAPS = ['classic', 'twolane', 'citadel', 'dustbasin'], N = +arg('n', 1);
const jobs = S => { const J = []; for (const f of arg('f') ? [arg('f')] : FA) for (const m of MAPS) for (const o of FA) { const W = Object.keys(S.ROSTER9[o]).filter(k => !['turtle', 'aggressor'].includes(k)); for (let k = 0; k < N; k++) J.push({ f, m, o, who: W[(J.length * 7 + k) % W.length], seed: 9000 + J.length, s: J.length % 2 }); } return J; };
if (process.argv.includes('--part')) {
  const S = require('./fast').loadFast(1, { exports: ['B9C', 'ROSTER9'].concat(require('./farm').BOTX) }), p = +arg('part');
  if (arg('rw')) for (const x of arg('rw').split(',')) { const [k, v] = x.split('='); S.REWORK[k] = v !== '0'; }
  if (arg('set')) for (const x of arg('set').split(',')) { const [k, v] = x.split('='), q = k.split('.'); let o = S.B9C; while (q.length > 1) { const z = q.shift(); o = o[z] = o[z] || {}; } o[q[0]] = +v; }
  const { playJob } = require('./farm');
  jobs(S).forEach((j, i) => { if (i % 4 !== p) return; const w = [null, null]; w[1 - j.s] = j.who; w[j.s] = 'combined'; const fs = [j.f, j.o]; if (j.s) fs.reverse(); const r = playJob(S, { map: j.m, f: fs, p: [null, null], who: w, seed: j.seed, bot: Object.assign({ s: j.s }, JSON.parse(arg('bot', '{}'))), maxT: 331 }); process.send({ f: j.f, w: r.t < 330 ? (r.w === j.s ? 1 : 0) : null, eco: r.bot.eco ? [r.bot.eco[j.s], r.bot.eco[1 - j.s]] : null }); });
} else {
  const out = []; let live = 4; for (let i = 0; i < 4; i++) { const c = fork(__filename, ['--part', String(i), ...process.argv.slice(2)]); c.on('message', m => out.push(m)); c.on('exit', () => { if (!--live) for (const f of FA.filter(f => out.some(x => x.f === f))) { const q = out.filter(x => x.f === f), e = q.filter(x => x.eco), a = (i, k) => e.reduce((s, x) => s + x.eco[i][k], 0) / (e.length || 1); console.log(f.padEnd(10), `${q.length} openings; over before 5:30: won ${q.filter(x => x.w === 1).length}, lost ${q.filter(x => x.w === 0).length}; at 5:30 Refineries ${a(0, 0).toFixed(1)} v ${a(1, 0).toFixed(1)}, army ${Math.round(a(0, 1))} v ${Math.round(a(1, 1))}`); } }); }
}
