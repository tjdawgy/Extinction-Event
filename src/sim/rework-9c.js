/* ---------- Batch 9c (v3.25, docs/BALANCE_AUDIT.md section 31): the balance pass for the new AI ----------
   One switch, REWORK.b9c (rwB9c), stored per game in g.rw, on by default, with a Test Range switch ("Batch 9c balance"). Off: v3.24's
   numbers exactly. Numbers only: no unit, building or rule is new. B9C holds every one of them, with the old value beside it:
   - unit: a unit's own numbers (through rwOver6, so the SIM, the Codex, the info cards and the tips read the same);
   - vsB: a weapon's damage multiplier against buildings (DMG's column "building");
   - hqGun: the HQ's gun damage by tier; turretGun: a faction's Turret damage by tier; bTime: build times; bHp: health factors;
   - sig: the signature buildings' numbers (YARD, BUNKER, MOUND, ROOT, BEACON, ECHO). */
const B9C = {
  unit: {                               // round 1 unless marked 2
    rifle: { hp: 80 },                  // 70
    heavy: { hp: 300, dmg: 30 },        // 240, 19
    tank: { hp: 640 },                  // 560
    sniper: { dmg: 54 },                // 2: 60
    skitterling: { hp: 56 },            // 2: 50
    bulwark: { hp: 760 },               // 840, round 1 700; the Chitin Warden
    broodback: { dmg: 32 },             // 2: 24
    bilecaster: { dmg: 27 },            // 2: 20
    dreadthorn: { dmg: 44 },            // 2: 34
    shardling: { shp: 64 },             // 2: 75
    bastion: { shp: 340 },              // 420
    lancer: { dmg: 10 },                // 12, round 1 11
    marksman: { dmg: 74 },              // 2: 85
    wraithwing: { hp: 190, dmg: 24 },   // 160, 20
  },
  vsB: { rifle: 0.9, claw: 0.9, blade: 0.9 }, // 0.45, 0.5, 0.6 (round 1 0.7, 0.7, 0.8): the basic units against buildings
  hqGun: [0, 7, 48, 54],                // 16 (round 1 10), 48, 54
  bTime: { turret: 24 },                // build times: 9 (round 1 14)
  turretGun: { lastfist: [0, 17, 22, 26] }, // 2: a faction's Turret damage by tier: 12, 17, 22 (the others' do 1.4 to 2 times as much)
  bHp: { refinery: 0.75 },              // 2: a building's health and shields, times this
  sig: {
    yard: { pct: 0.14 },                // 0.07, no more than Last Fist gets without a Yard
    bunker: {},
    mound: { n: [0, 4, 5, 5], every: 15, life: 30, max: 20 }, // 2/3/3, 20 s, 10 s, 10
    root: {},
    beacon: { loss: 0.5, down: 10 },    // 0.35, 15 s
    echo: {},
  },
};
REWORK.b9c = true; RW_KEYS.push('b9c');
const rwB9c = g => !!(g && g.rw && g.rw.b9c);
const rw9cUnit = (g, t) => rwB9c(g) && B9C.unit[t] || null;
function rw9cSpawn(g, u) { const o = rw9cUnit(g, u.type); if (!o) return; if (o.hp !== undefined) u.hp = u.maxHp = o.hp; if (o.shp !== undefined) u.shp = u.maxShp = o.shp; }
const vsB9c = (g, weapon, m) => rwB9e(g) && B9E.vsB[weapon] !== undefined && m ? B9E.vsB[weapon] : rwB9d(g) && B9D.vsB[weapon] !== undefined && m ? B9D.vsB[weapon] : rwB9c(g) && B9C.vsB[weapon] !== undefined && m ? B9C.vsB[weapon] : m;
const GUN9C = new Map(), GUN9D = new Map(), GUN9E = new Map(); // the HQ's and Turrets' guns with the new damage, made once each
function gun9c(g, b, gun, fac = b.fac || (b.side >= 0 && g.sides ? g.sides[b.side].faction : 'lastfist')) { // fac: whose (a text names it; a building has its side)
  if (!gun || !rwB9c(g)) return gun; const d9 = rwB9d(g), e9 = rwB9e(g), M = e9 ? GUN9E : d9 ? GUN9D : GUN9C, D = b.type === 'hq' ? e9 && B9E.hqGun || d9 && B9D.hqGun || B9C.hqGun : b.type === 'turret' ? e9 && B9E.turretGun[facOf(fac)] || d9 && B9D.turretGun[facOf(fac)] || B9C.turretGun[facOf(fac)] : null; if (!D) return gun; // v3.27: batch 9d's first; v3.28: 9e's before it
  let o = M.get(gun); if (!o) M.set(gun, o = Object.assign({}, gun, { dmg: D[b.tier] })); return o;
}
const rifle9c = g => { const o = rw9cUnit(g, 'rifle'); return o && o.hp ? o.hp : UDEF.rifle.hp; }; // Drilled Marines grow from the Marine's own health (round 1 left theirs at the old one)
const bTime9c = (g, type, t) => rwB9e(g) && B9E.bTime[type] || rwB9d(g) && B9D.bTime[type] || rwB9c(g) && B9C.bTime[type] || t;
const bHp9c = (g, type, v) => rwB9e(g) && B9E.bHp[type] && v ? Math.round(v * B9E.bHp[type]) : rwB9d(g) && B9D.bHp[type] && v ? Math.round(v * B9D.bHp[type]) : rwB9c(g) && B9C.bHp[type] && v ? Math.round(v * B9C.bHp[type]) : v;
const sig9c = (g, block, k, v) => rwB9e(g) && B9E.sig[block] && B9E.sig[block][k] !== undefined ? B9E.sig[block][k] : rwB9d(g) && B9D.sig[block] && B9D.sig[block][k] !== undefined ? B9D.sig[block][k] : rwB9c(g) && B9C.sig[block][k] !== undefined ? B9C.sig[block][k] : v;
const mnd9c = (g, k) => sig9c(g, 'mound', k, k === 'life' && !rwB9c(g) ? B6H.mite.life : MOUND[k]); // the Brood Mound's numbers
const NEW9C = { rw: REWORK }; // what a new game would have: the texts' numbers
/* Two signature buildings that never did what their cards say away from Classic (the diagnosis, step 2): both put their effect near the
   middle line of the map, whatever lane or corner the node or the unit was in (code from when Classic was the only map).
   - The Fortification Depot's bunkers: up to 784 from their node. Now beside their own node (toward its owner's base; on the other side,
     or straight behind it, where the first spot is closed ground). Classic's are where they were.
   - The Phase Beacon's bubble: now on its frontmost unit, wherever that is. */
function bunkerAt9c(b, s, n) {
  const back = dirOf(s) * BUNKER.side, H = MAP.size.h / 2 - 30, side = n.v - BUNKER.back;
  if (!MAP_2D) return;
  const at = [[n.u - back, side], [n.u - back, n.v + BUNKER.back], [n.u - back, n.v], [n.u, side], [n.u, n.v + BUNKER.back]];
  const p = at.find(q => Math.abs(q[1]) <= H && !(NAV.on && navShut(q[0], q[1]))) || [n.u - back, n.v];
  b.u = p[0]; b.v = p[1];
}
const beaconV9c = (g, v) => rwB9c(g) && MAP_2D ? v : clamp(v, -LANE_V, LANE_V);