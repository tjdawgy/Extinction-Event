/* ---------- Batch 7b2 (v3.09, docs/BALANCE_AUDIT.md section 22): meteors hit every faction fairly, one Axiarch number ----------
   One switch, REWORK.b7b2 (rwB7b2), stored per game in g.rw, on by default, with a Test Range switch ("Batch 7b2 fixes"). Off: v3.08
   exactly (FP_V308). On:
   - B1, meteors (Classic's extinction event, impact7b): a meteor skips shields (an Axiarch unit's shields and an Echo Reliquary
     overshield; damage1) and deals B7B2.meteor.flat + B7B2.meteor.pct of the unit's max health (v3.08: 70 + 3%, shields first).
     The giant meteor uses the same formula over its bigger radius.
   - B2, the Lancer's damage per bolt 14 → 12 (−14%; B7B2.unit through rw6jUnit, so rwD, the Codex and the tips read it). The 7b
     self-play logs (audit/sim/b7b2-diag.js) put it first in damage per credit spent among the Axiarchs' volume units (297 per 100,
     next the Bastion 233, the Marksman 153), and twice as efficient in their Classic and Three-Lane wins (424) as in their losses. */
REWORK.b7b2 = true; RW_KEYS.push('b7b2');
const rwB7b2 = g => !!(g && g.rw && g.rw.b7b2);
const B7B2 = { meteor: { flat: 50, pct: 0.08 }, unit: { lancer: { dmg: 12 } } };
const B7B2_J = {}; // B6J's unit values with B7B2's on top, made once per type
const rw7b2Unit = (g, t, j) => { if (!rwB7b2(g) || !B7B2.unit[t]) return j; return B7B2_J[t] || (B7B2_J[t] = Object.assign({}, j || {}, B7B2.unit[t])); };
const meteorHit7b2 = (g, e) => { const M = rwB7c(g) ? B7C.meteor : rwB7b2(g) ? B7B2.meteor : EV7B.meteor; /* v3.10 (b7c): 40 + 12% (src/sim/rework-7c.js) */ return M.flat + M.pct * e.maxHp; };
