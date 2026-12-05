// v2.90 (faction rework batch 5c): the Needlewing AI fix behind REWORK.b5c (per game, g.rw.b5c): a Normal or Hard Bloomhost AI's
// Bloomspire path is one seeded roll, Swarm Bloom 75% of the time when enemy air is expected, the persona's 60/40 otherwise; the five
// redrawn Axiarch units (art only) and the Medevac rename (text only; the id stays 'medic').
const test = require('node:test');
const assert = require('node:assert');
const { loadSim, readHtml } = require('./load-sim');
const HTML = readHtml();

test('art: the five Axiarch units drawn by batch 5c; both flyers cached; the SIM muzzles unchanged', () => {
  for (const [t, f] of [['lancer', 'dLancer5'], ['gravemantle', 'dGrave5'], ['eventide', 'dEventide5'], ['prismwing', 'dPrism5'], ['shardstorm', 'dShardstorm5']])
    assert.ok(HTML.includes(`DRAW_U.${t} = ${f};`), `${t} is drawn by ${f}`);
  const cyc = HTML.match(/const AIR_CYC = \{([^}]*)\}/)[1];
  assert.match(cyc, /prismwing: \[9, 8\]/); assert.match(cyc, /shardstorm: \[2\.2, 24\]/);
  assert.match(HTML, /lancer: \[14, 18\][^\n]*gravemantle: \[16, 18\], eventide: \[18, 24\], prismwing: \[12, 0\], shardstorm: \[14, -1\]/, 'MUZ unchanged');
});

test('the Medicopter is the Medevac in every text; its id stays medic', () => {
  const s = loadSim();
  assert.strictEqual(s.UDEF.medic.name, 'Medevac'); assert.strictEqual(s.PLURAL.medic, 'Medevacs');
  assert.ok(!/medicopter/i.test(HTML), 'no "Medicopter" anywhere in the built game');
  assert.match(HTML, /short: 'Medevacs, Recon Drones'/);
});
