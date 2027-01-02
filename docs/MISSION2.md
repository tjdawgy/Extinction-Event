# Campaign mission 2, "Keeping Order" (v3.36 to v3.44; finished and locked)

The Red Oath against the Mars rebels, on the RTS engine, on Farm ("Classic" before v3.38). Exciting at first, hollow at the end. One difficulty; the bots' battles last about 10 minutes (v3.39: the farm itself has to be taken).

## Files
- Rules: `src/sim/mission2.js`. `M2` holds every number; `g.m2` is the whole state (plain data, saved with the game). Hooks in shared files act only when `g.m2` exists.
- Drawing: `src/render/mission2.js`: the farm (one cached image), the ice drill (`M2A.drill`, `m2DrillArt`, `m2DrillLive`), five rows with one small sprinkler each (`M2A.rows`), drip pipes, tomato plots with a standpipe for the nodes, sandbags, watch posts, the barn (`m2BarnArt`, `M2BN`, two damage steps, `m2BarnFall`; `m2Order` who stands before it, `m2Round` how a raid comes round it and who runs home goes in at its doors: drawing only; `m2Over` its bar and mark).
- Screen: `src/ui/mission2.js`: start, opening view, radio lines (`M2L`), the quiet ending, the drill, its save; `m2Tap` (the barn's and the posts' card, the barn as a target), the objective line (`m2Goals`), the tip and its arrow (`m2Tip`, `M2TIP`), the locks (`m2PickHTML`, `M2LKT`).
- Campaign screen: `ground-assault/index.html` (GA v0.41): Play, Continue, Start over, the check mark, `cmpKeep` (the scene's last picture stays), `toBattle`.
- Voices (v3.43): no line is spoken aloud. Each radio line (`M2L`) makes a wordless radio sound, made in code, shorter than the line stands; `VOX` in `src/ui/voice.js`, written by `tools/voices/make.py --tables`; see ground-assault/CAMPAIGN.md, "Voices". Pausing holds it; leaving, losing and the last death stop it. Petrov is a man.

## The rebels
- 200 people, 4 more Riflemen and a home guard of 30: and two on the barn's roof: the counter starts at 236 (234 before v3.41). Farmhand, Rifleman, Bottle Thrower 1 each, Gun Truck 2, Tractor 3, a watch post 2 (they jump off when it falls).
- Three fields (v3.38), garrisons of 14, 20 and 25 in place from the start, behind a low wall of sandbags on the player's side: 30% less damage from guns.
- Raids from 1:30, every 80 s, 7 to 24 people with up to 2 Tractors and 2 Gun Trucks; for the base, then for a field the player holds, in turn. A fallen field: the next one within 45 s and one step bigger.
- The push: at 70 left, or 20 s after the player holds all three fields, or at 10:00, or the moment the barn is damaged. "70 left" counts only those who can join it (`m2Join`: not the home guard, not the crews of the watch posts, who stay up, nor the two on the barn). The same 200 people as in v3.38 (`M2.spare` Riflemen stand in for the crews): Tractors in front, trucks on the sides, people behind, over 300 deep and as wide as the lane.
- On the march a raid or the push has one far order each and one pace (`u.m2v`), the slowest one's, until the fight starts (`m2March`, `R.free`); it walks through its own garrisons (the exception in `body6h`).
- The soil, the plants and the pump are drawn on the ground; only the sandbags stand among the units.
- The home guard (`M2.home`, `m2Home`): 14 Riflemen, 12 Farmhands, 4 Bottle Throwers, half on the road before the barn's doors, half at the drill's foot (`M2.home.at`). Never in a raid or the push. They fight anyone within 260 of their place, go for whoever shoots them from further off as far as that, step back out of fire they can't answer, and walk home.
- The barn (`rbbarn`, `M2.barn`; v3.41: across the end of the road at u 1630, 1.3 times as big, its doors to the player): a unit that never moves, like a watch post: 2,000 health, building armour; about 20 s of fire from ten mixed units. Always drawn. Two Riflemen lie on its roof: a watch post's crew in shot, range and sight (`rbRiders`, `M2.roof`), never aimed at on their own, dead with the barn. Rebels walk through it (`body6h`) and look as if they come out of its doors or round it; the player's units go round it, the shorter way, and a spot inside it moves to its edge (`m2Solid`, `M2.body`; `body6h` leaves the barn to it).
- What to do now (v3.41, `m2Goal`, `M2GOAL`): Take the three fields; Hold your base (from the push until no more than two who came with it are left); Destroy the barn (a flat arrow and its health bar over it, a pulse on the minimap); Finish the last rebels.
- Won when every rebel is dead and the barn is down, in either order (`m2Step`); with only the barn and its two left the counter says "Barn" (`m2Left`).
- The fog is Farm's see-through haze (v3.40, src/render/mars.js), on the field and the minimap; the farm, the drill and the barn show through it, rebels out of sight stay hidden (`visibleTo`), a field out of view shows the flag last seen (`nodesSeen`). None in the opening view and after the win (`m2Clear`).
- No shooting at the start (v3.40): a garrison leaves everyone at u 520 or less alone (`M2.calm`: all pads, the rally point and about 20 Marines gathered there), unless one of it was hurt in the last 5 s (`M2.wake`, `m2Hurt`, `m2Spare`). Raids, the push, the posts and the home guard know no such line. A Tank gathered at the rally point (range 160) can still reach the first field and start the fight.
- A battle saved by an older version (`g.m2.v` is not `M2.v`) is not continued: Continue starts a new one.

## The player
HQ, a Barracks, 8 Marines, 500 credits. Refinery, Reactor, Habitat, Barracks, Turret, War Factory; Marine, Heavy, Tank. One upgrade (v3.41, `m2Up`): a Barracks to T2 by the Specialists path, a normal match's price (150 credits, 50 energy) and time (14 s), unlocks that Barracks' Heavies (`m2Make`). Every other upgrade is shown, gray with a lock, and refused by `tryUpgrade` too. The Heavy's card is there from the start, locked; a tap opens a Barracks. The tip comes when he can first pay for it after 0:30, once more 90 s later, then never (`g.m2.tip`, saved). No abilities, signature building, storm or time limit.

## From the scene to the battle and back
1. The Campaign screen posts `{ga:'battle', mode:'new'|'continue'}`.
2. The RTS starts the battle behind the frame (`m2Enter`), fades the frame away over 0.8 s, holds the wide view 1 s; then the written Order (v3.44, `M2_ORDER`, `M2V.ord`, `M2V.sheet`) stands over it, battle and camera waiting for the tap (only a new battle: not Continue, not "Try again"; the pause menu's "Order" shows it again); then it moves to the base.
3. Back or a loss: `m2Leave` opens the Campaign screen again. The capped drill (v3.44): black after about 13.6 s, then the closing scene "White" (`gaOpen('white')`, made ready in the hidden frame since the win, `M2V.prep`), then the Campaign screen; without the scene straight to it. See ground-assault/CAMPAIGN.md, "White".
- Lines new in v3.44 (`M2L`): `run`, "They're not running.", once, when the home guard is first seen after the push is beaten (`m2Beat`), before the drill's lines; and after "They found ice.": "That allowed?" "No."
- Saves: `extinctionEvent.mission2` (the battle; never the normal match's save), `ga-camp` `m2.seen` and `m2.done`.

## Measured (audit/sim/m2bot.js)
| | result |
|---|---|
| Equal-value fight, 20 matches | Red Oath 20 of 20, 26% left (before: rebels 20 of 20, 67% left) |
| Sensible bot, v3.41, seeds 1 to 10 (one Barracks to Specialists at 0:47; 150/50 and 500 credits, nothing tuned) | 7 won (lost: 2, 9, 10) in about 12:29 (8:12 to 18:46); from the push beaten to the win 1:26 to 9:22, median 3:29 |
| Sensible bot, v3.40, seeds 1 to 10 | 8 won in about 9:52; from the push beaten to the win 1:16 to 4:03, median 2:39 |
| Sensible bot, v3.39, seeds 1 to 10 | 9 won in about 10:06 (target 6 to 8); from the push beaten to the win 1:49 to 6:37, median 2:32 (target 1:30 to 3:00) |
| The same, seeds 1 to 20 (the guard standing closer together) | 18 won, median 2:38 |
| Sensible bot, v3.38, 10 tries | 8 won in about 7:05, the push at about 5:00 |
| Careless bot, 6 tries | 0 won |

Rounds of v3.38 (same seeds 1 to 10): 3 won (300 credits, raids every 70 s, a field's raid within 30 s); 5 won (400, 80 s, 45 s, a stuck raid and the bot's rush from field to field fixed); 7 won (500 credits). Then only places and pushing changed (garrisons spread out, room made sideways on the march): 8, 9, and 8 won as it ships. Most wins leave an army of 1 to 6.

v3.39: the bot rebuilds to an army worth 1,400 credits after the push (about 15 units), then goes for the posts, the drill and the barn. Every loss is in the push, before the farm is reached, so the home guard's numbers and the barn's health can't bring the wins down: round 1, tried with 44 guards instead of 30: 7 of 10 won, 2:02 from push to win, but all three losses were again in the push, before a guard had fought, so that is the dice. Both stay as designed. What decides is the push, which is locked.

v3.41: wins are about 2:30 slower than in v3.40. The push usually takes the upgraded Barracks with it, and five of the seven wins bought Specialists a second time before going for the farm.
