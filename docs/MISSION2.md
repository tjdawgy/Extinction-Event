# Campaign mission 2, "Keeping Order" (v3.36 to v3.38)

The Red Oath against the Mars rebels, on the RTS engine, on Farm ("Classic" before v3.38). Exciting at first, hollow at the end. One difficulty; the bots' battles last about 7 minutes (v3.38).

## Files
- Rules: `src/sim/mission2.js`. `M2` holds every number; `g.m2` is the whole state (plain data, saved with the game). Hooks in shared files act only when `g.m2` exists.
- Drawing: `src/render/mission2.js`: the farm (one cached image), sprinklers in five rows (`M2A.rows`), tomato plots for the nodes, sandbags, watch posts.
- Screen: `src/ui/mission2.js`: start, opening view, radio lines (`M2L`), the quiet ending, the well, its save.
- Campaign screen: `ground-assault/index.html` (GA v0.38): Play, Continue, Start over, the check mark, `cmpKeep` (the scene's last picture stays), `toBattle`.

## The rebels
- 200 people: Farmhand, Rifleman, Bottle Thrower 1 each, Gun Truck 2, Tractor 3, a watch post 2 (they jump off when it falls).
- Three fields (v3.38), garrisons of 14, 20 and 25 in place from the start, behind a low wall of sandbags on the player's side: 30% less damage from guns.
- Raids from 1:30, every 80 s, 7 to 24 people with up to 2 Tractors and 2 Gun Trucks; for the base, then for a field the player holds, in turn. A fallen field: the next one within 45 s and one step bigger.
- The push: at 70 left, or 20 s after the player holds all three fields, or at 10:00. Everyone comes: Tractors in front, trucks on the sides, people behind, over 300 deep and as wide as the lane.
- On the march a raid or the push has one far order each and one pace (`u.m2v`), the slowest one's, until the fight starts (`m2March`, `R.free`); it walks through its own garrisons (the exception in `body6h`).
- The soil, the plants and the pump are drawn on the ground; only the sandbags stand among the units.
- A battle saved before v3.38 (seven fields) loads and plays on (`m2Load`).

## The player
HQ, a Barracks, 8 Marines, 500 credits. Refinery, Reactor, Habitat, Barracks, Turret, War Factory; Marine, Heavy, Tank. No upgrades, abilities, signature building, storm or time limit.

## From the scene to the battle and back
1. The Campaign screen posts `{ga:'battle', mode:'new'|'continue'}`.
2. The RTS starts the battle behind the frame (`m2Enter`), fades the frame away over 0.8 s, holds the wide view 1 s, moves to the base.
3. Back, a loss or the capped well: `m2Leave` opens the Campaign screen again.
- Saves: `extinctionEvent.mission2` (the battle; never the normal match's save), `ga-camp` `m2.seen` and `m2.done`.

## Measured (audit/sim/m2bot.js)
| | result |
|---|---|
| Equal-value fight, 20 matches | Red Oath 20 of 20, 26% left (before: rebels 20 of 20, 67% left) |
| Sensible bot, 10 tries | 8 won in about 7:05, the push at about 5:00 with 120 left (target 6 to 8 won) |
| Careless bot, 6 tries | 0 won |

Rounds of v3.38 (same seeds 1 to 10): 3 won (300 credits, raids every 70 s, a field's raid within 30 s); 5 won (400, 80 s, 45 s, a stuck raid and the bot's rush from field to field fixed); 7 won (500 credits). Then only places and pushing changed (garrisons spread out, room made sideways on the march): 8, 9, and 8 won as it ships. Most wins leave an army of 1 to 6.
