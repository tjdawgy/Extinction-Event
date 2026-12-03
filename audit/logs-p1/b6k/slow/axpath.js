const { loadSim } = require('/home/user/Extinction-Event/tests/load-sim.js');
const mul = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const k6 = process.argv[2] === 'on', seeds = process.argv[3].split(',').map(Number);
const pathUnits = new Set(['riftstalker', 'parallax', 'lancer', 'marksman', 'severance', 'worldbreaker', 'gravemantle', 'eventide']);
for (const seed of seeds) {
  const S = loadSim({ random: mul(seed) }); S.REWORK.b6k = k6;
  const g = S.newGame('hard', { autoPlayer: true, autoDiff: 'normal', persona: seed % 2 ? 'trickster' : 'economist', autoPersona: 'turtle', factions: ['lastfist', 'axiarchs'] });
  const paths = new Set();
  for (let i = 0; i < 30 * 1700 && !g.over; i++) { S.update(g, 1 / 30); for (const e of g.ents) if (e.side === 1 && e.kind === 'b' && e.path) paths.add(e.type + e.path); g.events.length = 0; }
  const units = Object.keys(g.sides[1].aiLog.trained).filter(t => pathUnits.has(t));
  console.log(JSON.stringify({ k6, seed, over: g.over, paths: [...paths], units, both: [...paths].some(p => p.startsWith('barracks')) && [...paths].some(p => p.startsWith('factory')) }));
}
