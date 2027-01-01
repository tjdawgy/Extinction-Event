# Campaign mission 2, "Keeping Order" (v3.36, v3.37)

The Red Oath against the Mars rebels, on the RTS engine, on Classic ("Mars by day", v3.35). Exciting at first, hollow at the end. 10 to 12 minutes, one difficulty.

## Files
- Rules: `src/sim/mission2.js`. `M2` holds every number; `g.m2` is the whole state (plain data, saved with the game). Hooks in shared files act only when `g.m2` exists.
- Drawing: `src/render/mission2.js`: the farm (one cached image), sprinklers in five rows (`M2A.rows`), tomato plots for the nodes, sandbags, watch posts.
- Screen: `src/ui/mission2.js`: start, opening view, radio lines (`M2L`), the quiet ending, the well, its save.
- Campaign screen: `ground-assault/index.html` (GA v0.38): Play, Continue, Start over, the check mark, `cmpKeep` (the scene's last picture stays), `toBattle`.

## The rebels
- 200 people: Farmhand, Rifleman, Bottle Thrower 1 each, Gun Truck 2, Tractor 3, a watch post 2 (they jump off when it falls).
- Fields: 10 on the nearest, 14 on the three in the middle, 18 on the three far ones. Sandbags: 30% less damage from guns.
- Raids from 1:30, about every 70 s, 7 to 16 people.
- The push: at 70 left or at 10:00. Everyone comes.

## The player
HQ, a Barracks, 8 Marines, 300 credits. Refinery, Reactor, Habitat, Barracks, Turret, War Factory; Marine, Heavy, Tank. No upgrades, abilities, signature building, storm or time limit.

## From the scene to the battle and back
1. The Campaign screen posts `{ga:'battle', mode:'new'|'continue'}`.
2. The RTS starts the battle behind the frame (`m2Enter`), fades the frame away over 0.8 s, holds the wide view 1 s, moves to the base.
3. Back, a loss or the capped well: `m2Leave` opens the Campaign screen again.
- Saves: `extinctionEvent.mission2` (the battle; never the normal match's save), `ga-camp` `m2.seen` and `m2.done`.

## Measured (audit/sim/m2bot.js)
| | result |
|---|---|
| Equal-value fight, 20 matches | Red Oath 20 of 20, 26% left (before: rebels 20 of 20, 67% left) |
| Sensible bot, 10 tries | 10 won, 11:22 to 11:42 (target 6 to 9 won) |
| Careless bot, 6 tries | 0 won |
