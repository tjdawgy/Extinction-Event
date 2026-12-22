# Batch 8a: failing tests and what they were

Every test of the fast suite that failed with `REWORK.b8a` on, and its class.

| test | class | what was done |
|---|---|---|
| switches-on-7a: the AI maps its Last Fist paths onto the Axiarchs | seed variance | 20 matches each way: every match ended with b8a on (19 with it off), both Barracks and both War Factory paths come up both ways (factoryA 4 of 20 on, 8 off). Seed 402 -> 408 |
| rework-7h: the Boomer takes a contested site after clearing | seed variance | on seed 7 the enemy cleared the pack first and the Boomer claimed the open site (allowed). Seed 7 -> 2 (the 20-seed check: claim20.txt) |
| fog: a Sniper / an AI's Artillery needs a spotter | intended (sight 1.5x) | held off; counterpart in rework-8a: a Sniper sees its whole range (270 against 330), Artillery still needs a spotter |
| rework-6g-ui: melee on Hold charge Marines | intended (Hold never moves) | the units now guard a spot, as after a Move |
| rework-6h: stacked Tanks on Hold are pushed apart | intended (Hold never moves) | the Tanks now guard a spot; Hold is checked in rework-8a |
| rework-2b: units walk around the ridge | intended (a Move never stops to fight) | one Marine died walking past a Shardling; the test's units are now too tough to die |
| rework-7c-ui, rework-7d-ui: the order notes | mistake in the new tests | a helper was called with the wrong arguments |
| music-ui: the crossfade | busy machine | v3.18's build fails the same way under the same load (850 and 1000 ms against 825 and 1000) |
