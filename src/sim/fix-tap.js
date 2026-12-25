/* ---------- Batch 9c, step 1 (v3.24): once a tapped target is gone, the units stay (docs/CONTROLS.md) ----------
   One switch, REWORK.fixTap (rwFixTap), stored per game in g.rw, on by default, with a Test Range switch ("Tap-target fix"). Off: v3.23
   exactly. It acts only on a side under direct control (the player's, or a Test Range side): the AI has no such orders.
   What was wrong: a v2.80 rule (ctlFollow) sent the whole group back toward its base, holding fire, whenever a tapped target died within
   reach of any enemy gun. An enemy building nearly always stands under one, so the group ran home the moment it had won.
   On:
   - the target dead: every unit that was after it guards the spot where it stands, as at the end of an attack-move (ctlStay: it fights what
     comes into range, follows it no further than B8A.leash, returns to that spot);
   - the target out of sight, or burrowed, exiled, carried off or in a tunnel: the units attack-move to where it was last seen (they
     were past everything else before) and guard there; if it shows itself again on the way, they are after it again;
   - a Riftstalker's strike that ends with nothing left to hit stays where it is; it used to blink back to where it leapt from. Its escape
     when its shields break mid-strike is the unit's own ability and is unchanged. */
REWORK.fixTap = true; RW_KEYS.push('fixTap');
const rwFixTap = g => !!(g && g.rw && g.rw.fixTap);
const stayOn = (g, s) => rwFixTap(g) && rwB8a(g) && !!g.sides[s] && !!g.sides[s].direct;
// ctlFollow's end with the fix: everyone guards where it stands
function tapStay(g, e) { const p = ctlPack(g, e.side, [e], e.u, e.v, false).get(e.id); ctlStay(g, e, p[0], p[1]); } // its spot, a step aside if a friend has it: it guards from the start, so even that step is on the leash
function tapDone(g, us) { for (const e of us) tapStay(g, e); }
// The target can't be seen or hit where it is (alive, but gone from view): on to where it was last seen, fighting on the way, then guard there
function tapLost(g, u, d) {
  const po = u.po;
  if (Math.hypot(po.u - u.u, po.v - u.v) > CTRL.arrive + (d.range || 0) * 0.5 && !bodyNear6h(g, u, po)) return { go: [po.u, po.v], atk: 1 };
  tapStay(g, u); return null;
}
// A Riftstalker's strike over: it is no longer out on one, and stays
function rsStay(u) { u.rsH = 0; u.fadeArm = 0; u.rsIdle = 0; u.rsC = 0; }
