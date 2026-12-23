/* ---------- Batch 9a (v3.20): Dust Basin's crater corners, and the last left/right leans ----------
   One switch, REWORK.b9a (rwB9a), stored per game in g.rw, on by default, with a Test Range switch ("Batch 9a corners"). Off: v3.19 exactly
   (FP_V319). The rest of batch 9a (the AI's dials, src/sim/ai-dials.js; the headless speed-ups) has no switch: it changes no match.

   1. Dust Basin: between the crater's rim and the ridge beside each opening the way out narrows to two cells, along a rim that comes
      down in steps; units wedged on the steps (13 of 54 self-play matches in 8a). With b9a the rim's outer steps there are open, on both
      halves: NAV9, read by nav8a (src/sim/rework-8a.js) the way it opens Frontier's cliff tip. The two outermost steps (x 1050, 1070) stay: open, armies cut in
      close enough to the crater's Ferals to lose 5 of 60 Marines on the way past instead of 2 (20 crossings each).
   2. Left and right. The same match with the seats swapped plays as its exact image for minutes (audit/sim/mirror9a.js), so the first
      thing that differs shows code that knows its left from its right. Found and turned for the east side (turn9a):
      - warp-ins (Axiarchs only): the search for a free spot around the warp point began due east for both sides: for the west side that is
        a step toward the enemy, for the east side a step away (warpSpot, a Relay's warp7, safe spots' ties cands6g);
      - an expansion's exit (units out, warps in) lay on the same screen side of the site for both (exOut7), its pads were filled in the
        same screen order, and the claiming unit stood on the same screen side (ai7g);
      - the Axiarch AI's Purification Beam (aiBeam7f2): of equally good aims the first won, and the first was due east for both sides;
      - a new unit's place across an open map's army was rolled the same way up for both (game.js: fair, turned so that a swap is an image). */
REWORK.b9a = true; RW_KEYS.push('b9a');
const rwB9a = g => !!(g && g.rw && g.rw.b9a);
const NAV9 = { dustbasin: [[1090, -200], [1110, -180], [1130, -160], [1150, -140], [1170, -120], [1170, -100], [1170, -80], [1230, -120], [1230, -100]] }; // cell centres, the east rim's north corner and (the last two) the tip of the ridge across from it; the west rim's south corner is its image
// The east side's search patterns turned to the west's image: [along the map, across it] (a mirrored map keeps top and bottom)
const TURN0 = [1, 1], TURN1 = [-1, -1], TURN2 = [-1, 1];
const turn9a = (g, s) => s === 1 && rwB9a(g) ? MAP.symmetry === 'rot180' ? TURN1 : TURN2 : TURN0;
const east9a = (g, i) => rwB9a(g) && MAP.symmetry === 'rot180' && MAP.sites[i].at[0] > MAP.size.w / 2; // an expansion site on the east half
