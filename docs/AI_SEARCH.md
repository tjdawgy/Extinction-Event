# The AI's dials and the strategy search

Batch 9a (v3.20), Phase 3's start. The code: `src/sim/ai-dials.js` (the dials), `audit/sim/dial-space.js` (what the search may set), `audit/sim/search9a.js` (the search), `audit/sim/farm.js` and `fast.js` (fast matches).

## 1. What a dial is

A dial is one named setting for one AI player: a number, a yes or no, or a choice. Everything that makes one personality or difficulty play unlike another is now a dial, and the rules read their dials instead of asking "am I a Turtle?". A dial changes decisions only: no unit or building number, no income, no price, and nothing about what the AI can see. The AI still knows only what its own units have seen.

- `dialsOf(personality, difficulty)`: today's AI as dial settings.
- `newGame(..., { dials: [west, east] })`: a side with its own settings (all or some; the rest is today's). Only the search uses it; no menu does.
- Proof that nothing changed: the seven whole fingerprint matches of v3.19 come out letter for letter the same (`tests/slow/determinism-v319.test.js`), and today's settings written out and handed to both sides play the same match on Easy, Normal and Hard (`tests/ai-dials.test.js`).

## 2. Every dial and what the search may set it to

Times are in seconds, army values in credits and energy. "Never" is a time or size no match reaches.

| dial | what it decides | range |
|---|---|---|
| `style` | whose leftover habits it keeps (an Aggressor turns to economy after two failed attacks, an Economist drops its greed when outgunned at home, a late air building for a Turtle, Citadel and Shattered Isles habits) | a personality |
| `taste` | whose unit tastes it has (small weights on single units) | boomer, economist, turtle, aggressor, trickster |
| `abilities` | whose ability habits it has (an Economist saves its money until 8:00, a Turtle shields at home, an Aggressor keeps its strike for defences) | boomer, economist, turtle, aggressor, trickster |
| `opening` | the building order: standard, greedy (three Refineries first), fort (an early Turret, no air building), rush and pressure (Barracks first), tech (air building early), armor (two vehicle buildings) | standard, greedy, fort, rush, pressure, tech, armor |
| `upgrades` | which upgrades come first: greedy, economy, fort, army, none (the common order), air, armor, infantry | greedy, economy, fort, army, none, air, armor, infantry |
| `refineries` | Refineries more or fewer than the difficulty's two | -1, 0, 1, 2 |
| `earlyArmy` | share of its army limit it fills in the opening (small = greedy) | 0.3 to 1 |
| `upgradeAt` | seconds earlier (−) or later the first upgrade starts | -90 to 60 |
| `pathBarracks` | infantry building path (A Specialists side, B Assault side, in Last Fist terms) | A, B |
| `pathFactory` | vehicle building path | A, B |
| `pathAir` | air building path | A, B |
| `pathKeep` | how often it keeps that path instead of the other | 0.6 to 1 |
| `flush` | credits above which it buys whatever it can now | 400 to 1500 |
| `bank` | credits it counts as rich (then it commits a full army) | 1000 to 3500 |
| `turrets` | Turrets kept at home beyond the plan | 0, 1, 2, 3 |
| `sig` | chance of the first of its two signature buildings (0 or 1 = always that one) | 0, 1 |
| `mix.cheap` | weight on cheap units (up to 125 credits and energy) | 0.4 to 2.5 |
| `mix.heavy` | weight on the solid front line | 0.4 to 2.5 |
| `mix.siege` | weight on siege and long-range ground units | 0.3 to 2.5 |
| `mix.air` | weight on aircraft | 0.2 to 2.5 |
| `mix.antiair` | weight on anti-air-only units | 0.5 to 2 |
| `mix.support` | weight on healers and support | 0.5 to 2 |
| `counter` | how strongly the enemy units it has seen steer its own army (counter-picking) | 0.4 to 1.8 |
| `waveSize` | how big an army it waits for before an attack | 0.6 to 1.5 |
| `fieldEdge` | edge it wants before fighting for the middle | 0.6 to 1.6 |
| `attackEdge` | edge it wants before attacking a base | 0.7 to 1.5 |
| `minArmy` | smallest army value that attacks a base | 200 to 1500 |
| `attackAt` | no base attack before this time | 0, 240, 360, 480 |
| `deadline` | attacks by this time with an even army | 420, 540, 720, 900, never |
| `leadAt` | from when it attacks simply because it is ahead | 240, 300, 420, never |
| `leadArmy` | army value that needs | 500 to 2500 |
| `leadEdge` | how far ahead that needs | 1 to 1.8 |
| `massArmy` | army value at which it attacks anyway | 1200, 1800, 2500, 3500, 4500, never |
| `massEdge` | and how strong against the enemy it must be | 0.8 to 1.5 |
| `massBy` | time by which it attacks anyway | 420, 540, 720, 900, never |
| `massByEdge` | and how strong it must be then | 0.7 to 1.3 |
| `counterAttack` | goes out right after a defence it won | yes, no |
| `retreat` | an attack pulls back under this share of the enemy army | 0.4 to 0.9 |
| `feint` | share of attacks that are feints | 0, 0.15, 0.3 |
| `opportunist` | strikes weak spots it sees | yes, no |
| `armyFirst` | never holds money back for buildings after its first four | yes, no |
| `units` (v3.21) | a weight on single unit types, on top of `mix` | unit: weight |
| `closeAt` (v3.21) | from this time it goes for the kill on an open map: the big siege needs no more than an even army | seconds, or never |
| `scout` | seconds between scouting runs | 30 to 120 |
| `nodes.ref` | worth of a Refinery node | 0.5 to 2 |
| `nodes.tower` | worth of a Watchtower | 0.4 to 2 |
| `nodes.forge` | worth of a Forge | 0.5 to 2 |
| `nodes.relay` | worth of a Relay | 0.4 to 2 |
| `nodes.spring` | worth of a Spring | 0.4 to 2 |
| `nodes.gun` | worth of a Gun Emplacement | 0.4 to 2 |
| `nodes.cache` | worth of a Supply Cache | 0.5 to 2 |
| `exFrom` | first expansion from | 90, 120, 180, 240, 360, 540 |
| `exMax` | expansions it keeps | 0, 1, 2, 3, 4, 6 |
| `exGap` | seconds between two | 45 to 200 |
| `exContested` | contested sites from (never = safe only) | 0, 420, 720, never |
| `exOrder` | nearest first or safest first | near, safe |
| `exPads` | what it builds there: eco, fort, army, mixed | eco, fort, army, mixed |
| `exStrike` | strikes weak enemy expansions | yes, no |
| `ferFrom` | Feral packs from (ferHome: its own half's from) | 150, 180, 240, 300, 480, 720 |
| `ferNeed` | its army must be this many times the pack | 1.2 to 3 |
| `ferJoin` | jumps in while the enemy fights a pack, instead of waiting | yes, no |
| `contest` | strength it wants to stand in the middle | 0.8 to 2.2 |
| `contestAt` | from when | 90 to 600 |
| `hold` | where the army waits: gate, ramp (on the plateau), south (by its far Relay) | gate, ramp, south |
| `engage` | goes at an enemy army in the open when this many times stronger | 1 to 1.8 |
| `pullBack` | pulls back when the enemy near it is this many times stronger | 1.1 to 2.4 |
| `flank` | chance of the longer way round | 0, 0.2, 0.4, 0.6 |
| `raid` | time between raids, × the difficulty's (0 = never) | 0, 0.5, 1, 1.5, 2 |
| `openAt` | no big attack before this time unless twice as strong | 0, 420, 540 |
| `sgFrom` | the big siege from | 240 to 840 |
| `sgMin` | army value it needs | 800 to 4000 |
| `sgAhead` | strength against all it knows of the defence | 1 to 2.4 |
| `sgNeed` | value of units that outrange the enemy's guns it must have first | 0, 200, 400, 800, 1200 |
| `sgTurn` | called off when the enemy near it is this many times stronger | 1.2 to 2.6 |
| `sgKeep` | or under this share of its start | 0.15 to 0.5 |
| `sgAgain` | seconds before the next try | 30 to 150 |
| `sgClear` | with long guns in place it stays while this many times stronger | 0.9 to 1.8 |
| `lastCall` | one all-in attack by this time if it never attacked | 780, 900, 1020, 1170, never |

Also dials, but never searched because they are the difficulty: `think` (seconds between decisions on open maps), `mistakes`, `gather`, `raidEvery`, `strikeEvery`, `sgGuns` and the `skill` group. Every candidate is played at Hard's.

Known limits: scouting has one dial (how often); healing at home and repairs have none; The Citadel's Vault and Shattered Isles' cliff groups still go by `style`.

## 3. Today's personalities as dials (Hard)

"1 to 1.2" is rolled once a match. The Aggressor and Trickster exist as settings too (Normal and Easy roll them).

| dial | Boomer | Economist | Turtle |
|---|---|---|---|
| style | boomer | economist | turtle |
| taste | boomer | economist | turtle |
| abilities | boomer | economist | turtle |
| opening | greedy | greedy | fort |
| upgrades | greedy | economy | fort |
| refineries | 1 | 1 | 1 |
| earlyArmy | 0.35 | 0.35 | 0.35 |
| upgradeAt | -75 | -75 | -60 |
| pathBarracks | A | A | A |
| pathFactory | A | A | A |
| pathAir | A | A | B |
| pathKeep | 0.6 | 0.6 | 0.6 |
| flush | 900 | 600 | 900 |
| bank | 2500 | 2500 | 2500 |
| turrets | 0 | 0 | 0 |
| sig | lastfist 0.65, bloomhost 0.5, axiarchs 0.45 | lastfist 0.6, bloomhost 0.3, axiarchs 0.35 | lastfist 0.25, bloomhost 0.25, axiarchs 0.3 |
| mix | all 1 | all 1 | all 1 |
| counter | 1 | 1 | 1 |
| waveSize | 1.1 | 1 to 1.2 | 1.1 to 1.3 |
| fieldEdge | 0.75 | 0.75 | 1.3 to 1.6 |
| attackEdge | 1 | 1 | 1 |
| minArmy | 300 | 300 | 300 |
| attackAt | 0 | 0 | 0 |
| deadline | never | never | 540 |
| leadAt | never | 300 | never |
| leadArmy | 900 | 900 | 900 |
| leadEdge | 1.1 | 1.1 | 1.1 |
| massArmy | never | never | 2500 |
| massEdge | 1 | 1 | 1 |
| massBy | never | never | 540 |
| massByEdge | 0.9 | 0.9 | 0.9 |
| counterAttack | no | no | yes |
| retreat | 0.7 | 0.7 | 0.7 |
| feint | 0 | 0 | 0 |
| opportunist | no | no | no |
| armyFirst | no | no | no |
| scout | 70 | 70 | 70 |
| nodes | ref 1.15, forge 1.5, spring 0.7, gun 0.7, cache 1.7 | ref 1.6, tower 0.8, forge 1.5, gun 0.7, cache 1.1 | tower 1.1, relay 0.6, spring 1.6, gun 1.7, cache 0.6 |
| exFrom | 120 | 240 | 540 |
| exMax | 4 | 3 | 2 |
| exGap | 75 | 150 | 180 |
| exContested | 0 | 720 | never |
| exOrder | near | safe | safe |
| exPads | refinery, refinery, reactor, barracks | refinery, reactor, refinery, turret | turret, refinery, turret, reactor |
| exStrike | yes | yes | no |
| ferFrom | 180 | 300 | 720 |
| ferHome | 180 | 300 | 480 |
| ferNeed | 1.3 | 2.5 | 2 |
| ferJoin | yes | no | no |
| contest | 1.3 | 1 | 2 |
| contestAt | 150 | 150 | 540 |
| hold | south | gate | ramp |
| engage | 1.3 | 1.3 | 1.3 |
| pullBack | 1.35 | 1.35 | 1.35 |
| flank | 0.2 | 0 | 0 |
| raid | 1 | 1.5 | 0 |
| openAt | 0 | 0 | 540 |
| sgFrom | 360 | 360 | 360 |
| sgMin | 1500 | 1500 | 1500 |
| sgAhead | 1.6 | 1.6 | 1.6 |
| sgNeed | 0 | 0 | 0 |
| sgTurn | 1.5 | 1.5 | 1.5 |
| sgKeep | 0.35 | 0.35 | 0.35 |
| sgAgain | 90 | 90 | 90 |
| sgClear | 1.3 | 1.3 | 1.3 |
| sgGuns | 100 | 100 | 100 |
| lastCall | never | never | 1170 |
| think | 1 | 1 | 1 |
| mistakes | 0 | 0 | 0 |
| gather | 0.75 | 0.75 | 0.75 |
| raidEvery | 55 | 55 | 55 |
| strikeEvery | 45 | 45 | 45 |

## 4. Today's difficulties as dials (the Boomer's; a personality's own dials stay)

| dial | Easy | Normal | Hard |
|---|---|---|---|
| think | 5 | 2.5 | 1 |
| mistakes | 0.35 | 0.15 | 0 |
| engage | 1.6 | 1.45 | 1.3 |
| pullBack | 2.3 | 1.7 | 1.35 |
| gather | 0 | 0.6 | 0.75 |
| raidEvery | 160 | 90 | 55 |
| strikeEvery | 140 | 80 | 45 |
| skill.delay | 2 | 1 | 1 |
| skill.smart | 0.35 | 0.65 | 0.65 |
| skill.maxTier | 2 | 3 | 3 |
| skill.upStart | 40 | 90 | 90 |
| skill.calmSave | no | yes | yes |
| skill.calmTech | no | no | yes |
| skill.eco | no | yes | yes |
| skill.turret | 0 | 1 | 1 |
| skill.nodes | no | yes | yes |
| skill.refineries | 2 | 2 | 2 |
| skill.trainPer | 1 | 2 | 2 |
| skill.fieldEdge | 1.5 | 0.9 | 0.9 |
| skill.fieldMin | 600 | 300 | 300 |
| skill.armyCap | 0.7 | 1 | 1 |
| skill.wave | 0.8 | 1 | 1 |
| skill.press | edge 1.6, edgeLate 0.8, late0 780, field 1.3, from 360, power true | edge 1.2, edgeLate 0.55, late0 720, field 0.9, from 270 | standard |
| skill.raid | no | every 110, n 3 | yes |

## 5. Fast matches

`audit/sim/fast.js` loads the game's own rules for matches without drawing or sound; `audit/sim/farm.js` plays a list of matches with one process per core. A match comes out identical to the ordinary loader's (`tests/fast-9a.test.js`; all seven whole v3.19 fingerprints: `node audit/sim/fast-proof.js`). What was slow:

- the ordinary test loader runs the game inside a sandbox where every lookup is slow;
- units had different lists of fields, so the engine kept giving up its compiled code;
- each unit's definition was worked out again on every use, and a side's whole view was redrawn even where nothing moved (both now kept while they stay true, `FAST`, in the game too);
- each match started a new process and compiled the game again (5-8 s).

Matches an hour on this 4-core machine, the same 12 match-ups a map, nothing else running (audit/logs-p1/b9a/bench-*.txt; each average match length differs a little between the two builds):

| map | v3.19, old way | v3.20 | |
|---|---|---|---|
| Frontier | 35 | 157 | 4.5× |
| Classic | 275 | 804 | 2.9× |
| Dust Basin | | 304 | |
| Two-Lane, Three-Lane, Rift Canyon, Shattered Isles, The Citadel | | 347 to 455 | |

Measure this machine: `node audit/sim/farm.js --bench frontier,classic --n 12`; the old way on an older build: add `--old` and `EE_HTML=old.html`.

## 6. How the search works

1. **Start (round 0).** For each faction: today's three Hard personalities, and the owner's twelve written as hand-made dial settings (`ROSTER` in `audit/sim/dial-space.js`).
2. **Each round** makes nine new settings a faction: three at random (each dial has a 35% chance of being set), six by changing 3 to 8 dials of a good one, sometimes crossed with a second good one.
3. **Every new setting plays 4 matches:** Frontier and Classic, both start sides. All new settings of a faction meet the same opponents on the same seeds. The three best with room for doubt play 8 more, up to 28.
4. **Opponents:** today's Hard (each faction and personality in turn); from round 2 a third are the best settings found so far.
5. **Score:** a win 1, a draw 0.3, a loss 0, plus four imaginary average matches so one lucky start can't top the list.
6. **The best of each style is kept,** so one strong style can't push out the rest. Style is what a setting did, not what its dials say: first attack early (before 3:35), middle or late (after 4:30); few or many expansions (fewer than 3, or more); army money mostly air (25%+), siege (20%+), cheap units (45%+) or a normal line. The limits were set from the first 180 matches, before anything was searched.
7. **Validation:** the three best settings of each faction (different styles first, at least 12 matches each) and today's Hard play the same 52 new matches: half Frontier, half Classic, both sides, all nine kinds of Hard opponent.

A setting's search score is too kind to it (it was picked because it did well). Only the validation figures count.

Rerun (stop it whenever you like; the same command goes on where it stopped):

```
node audit/sim/search9a.js --out audit/logs-p1/search9a --hours 3.7
node audit/sim/search9a.js --out audit/logs-p1/search9a --validate 52
node audit/sim/search9a.js --out audit/logs-p1/search9a --report
```

A new `--out` folder starts a new search. Every match is in `matches.jsonl`, every setting in `cands.jsonl`, the plan of each round in `rounds.jsonl`.

## 7. The pilot's results (v3.20)

1,268 search matches (3.7 hours, 207 settings tried) and 624 validation matches (about 2 hours) on Frontier and Classic. Everything, with every finalist's dials: `audit/logs-p1/search9a/report.md`. Nothing from it ships in v3.20.

**Validation: the same 52 new matches for every row, against today's Hard.** A draw counts as not won.

| faction | setting | won-lost-drawn | won (95%) | Frontier | Classic | same match better / worse than today's Hard |
|---|---|---|---|---|---|---|
| Last Fist | today's Hard | 23-22-7 | 44% (32-58) | 7-12-7 | 16-10-0 | |
| | #76 siege into heavy and air, many expansions | 24-17-11 | 46% (33-59) | 10-5-11 | 14-12-0 | 16 / 13 |
| | #10 Siege Master as written by hand | 23-24-5 | 44% (32-58) | 10-11-5 | 13-13-0 | 12 / 15 |
| | #79 the same, greedier upgrades | 22-23-7 | 42% (30-56) | 10-10-6 | 12-13-1 | 13 / 14 |
| Bloomhost | today's Hard | 24-25-3 | 46% (33-59) | 9-14-3 | 15-11-0 | |
| | **#57 heavy and siege** | **35-10-7** | **67% (54-78)** | 11-8-7 | 24-2-0 | **20 / 4** |
| | #139 heavy ground army | 31-13-8 | 60% (46-72) | 8-10-8 | 23-3-0 | 17 / 8 |
| | #82 patient, one big attack | 25-19-8 | 48% (35-61) | 4-14-8 | 21-5-0 | 16 / 11 |
| Axiarchs | today's Hard | 33-16-3 | 63% (50-75) | 12-11-3 | 21-5-0 | |
| | #174 long range and air, safe expansions | 27-15-10 | 52% (39-65) | 6-10-10 | 21-5-0 | 13 / 14 |
| | #121 few expansions | 23-23-6 | 44% (32-58) | 3-17-6 | 20-6-0 | 4 / 15 |
| | #178 fast economy, fortified expansions | 21-22-9 | 40% (28-54) | 7-10-9 | 14-12-0 | 9 / 19 |

- **Bloomhost #57 is the one real find.** 20 matches better and 4 worse would be a chance result about once in 600; even allowing for nine finalists it stands. Most of the gain is on Classic. #139 is probably better too, but not proved.
- **Last Fist and the Axiarchs: nothing better than today's Hard.** #121 is probably worse, #178 perhaps. The search liked them after 12 to 20 matches, which is too few: it picked luck.
- **Draws on Frontier went up, not down:** the nine finalists drew 70 of 234 (30%, 24-36), today's Hard 13 of 78 (17%, 10-26). Hoping the search would trade draws for wins failed even with a draw worth only 0.3.
- **Bloomhost did not learn to siege with the Ruinmaw.** #57 builds 1.3 a match (today 1.2) and gives up 2.5 of 3.1 sieges. Its siege money goes into Bilecasters: 20 a match instead of 3.5.
- **How Bloomhost #57 plays:** a small early army and more buildings, no home Turrets, no aircraft; first attack at about 2:10; then Skitterlings and Spitters with many Bilecasters, Broodbacks, Queens and Ravagers.

**Which dials mattered.** Judged on the 54 settings drawn at random, which are independent of each other. With 75 dials a few look this strong by luck, so these are hints:

- a small early army is better than a big one, and a greedy opening (three Refineries first) better than the others;
- one or two Refineries more than today;
- attack only with a clear lead (a higher `massEdge`);
- the first infantry path (A) better than the second;
- weights toward heavy units helped a little; toward support and aircraft hurt a little.

**What the pilot taught about searching:** 4 matches a setting is too few to choose by, and 12 still picks luck. The full search should test fewer settings longer, compare each one with today's Hard on the same seeds, and score a Frontier draw lower.

## 8. Proposal: the personality roster (for the owner to approve before 9b)

The owner's twelve were each written as dials and played as they are, usually only 4 matches a faction. A bad score there means "this first draft is weak", not "this style can't work". The search only ever improved a few of them, so most of this table is judgement, with the pilot's evidence where there is some.

**Merges proposed: twelve become nine.**

| keep | takes in | why |
|---|---|---|
| Aggressor | | early pressure; weak in every draft (won 0 of 12 across the factions), so it needs its own search |
| Turtle | Fortress Engineer | both sit behind Turrets and expand late; the pilot's drafts played alike, and the AI has no repair dial to tell them apart |
| Economist | | |
| Trickster | Opportunist | both live on raids, weak spots and good moments |
| Armored Fist | | |
| Swarm | | |
| Siege Master | | |
| Air Superiority Commander | | |
| Combined Arms Commander | Scoutmaster, today's Boomer | today's Boomer already is a balanced army with a good economy; counter-picking from scouting is what makes it "combined arms". More frequent scouting didn't help in the pilot |

**The Boomer:** stays in the game until its successor beats it. Five of the nine finalists use it as their base. The Combined Arms Commander would start as the Boomer's exact dials.

**Per faction: fits (yes / maybe / no) and how it would play in dial terms**

| personality | Last Fist | Bloomhost | Axiarchs |
|---|---|---|---|
| Aggressor | **yes**: the Marine rush: rush opening, full early army, attacks from 4:00 | **maybe**: better folded into Swarm | **maybe**: Riftstalker pressure and raids |
| Turtle | **yes**: Turrets, node bunkers, Artillery, holds the ramp, one attack at 15:00 with siege units (drafts 1-6-1: weak) | **no**: its strength is a moving army; both drafts lost every match | **yes**: Bastions, Power Anchors, safe expansions (drafts 0-5-3: weak) |
| Economist | **yes**: four expansions, extra Refineries, big late army | **yes**: the draft went 13-10-5 | **yes**: the draft went 7-8-5; safe expansions first |
| Trickster | **maybe**: Gunship and Leviathan raids | **yes**: burrowing Gorebores, tunnels, Leapers | **yes**: Wraithwing raids, warp-ins; the Opportunist draft went 14-7-7, the Trickster's 8-8-4 |
| Armored Fist | **yes**: Tanks and Titans, armor upgrades; the draft went 1-1-2, too few to judge | **yes**: #139 is this style: Broodbacks, Queens, Ravagers, Wardens (60% in validation) | **maybe**: Gravemantles and Bastions; draft 0-3-1 |
| Swarm | **no**: that is the Aggressor's Marine rush | **yes**: its natural style, but the draft lost every match; needs the search | **no**: draft lost every match |
| Siege Master | **yes**: Artillery and Titans behind the army (as good as today's Hard) | **yes**: #57, the strongest setting found (67%) | **no**: no siege army worth the name in any setting |
| Air Superiority | **maybe**: #76 is a third of the way there | **no**: every strong setting built almost no aircraft | **yes**: #174 leans this way (52%) |
| Combined Arms | **yes**: the draft went 5-4-3 | **yes** | **yes**: today's Boomer is this; the hand-made draft of it went 0-3-1 |

Counting yes and maybe: Last Fist 8, Bloomhost 7, Axiarchs 7.

**Strong styles the pilot actually found:** Bloomhost Siege Master (proved), Bloomhost Armored Fist (likely). As good as today's Hard, not better: Last Fist Siege Master, Axiarch long range with air. Everything else is still open.

**Needs new rules, not just dials (9b or later):** an Aggressor or Swarm that changes plan when its attack fails (only the Aggressor's leftover habit does so today), a Fortress Engineer that repairs, a Scoutmaster that chooses where to scout.

## 9. What the full search (9b) would cost

At these speeds one match on each of the eight maps from both sides (16 matches) takes about 3 minutes of this machine. The roster above has 22 faction and personality pairs.

| option | what | matches | time |
|---|---|---|---|
| **Suggested** | search on four maps (Frontier, Dust Basin, Three-Lane, Classic): 8 settings a pair for 16 matches, the best 3 for 32 more; then validate each winner and today's Hard on all eight maps, 96 matches each | about 7,300 | about 24 hours |
| Everything | search on all eight maps: 12 settings a pair for 16 matches, the best 4 for 48 more; validate 160 matches each | about 12,500 | about 37 hours |
| Smallest | only the pairs with evidence so far (8 of them), as in the suggested option | about 2,900 | about 9 hours |

Two changes to the method come first, whichever is chosen: compare each setting with today's Hard on the same seeds, and count a draw lower than 0.3. 96 matches give a win rate to about 10 points either way, 160 to about 8.

## 9b, step 1: Bloomhost's #57 on every map (v3.21)

192 Hard vs Hard matches against v3.20's Hard, 24 a map, both start sides (audit/sim/step1-9b.js, audit/logs-p1/b9b/step1.jsonl). A draw counts as not won. The bar: 55% overall and no map under 40%. Met, so it ships behind `REWORK.b9b` as Bloomhost's Hard, "The Siege Master".

| Map | Won-lost-drawn | Won (95%) |
|---|---|---|
| Classic | 23-1-0 | 96% (80-99) |
| Two-Lane | 20-4-0 | 83% (64-93) |
| Three-Lane | 17-5-2 | 71% (51-85) |
| The Citadel | 16-7-1 | 67% (47-82) |
| Shattered Isles | 16-8-0 | 67% (47-82) |
| Dust Basin | 16-7-1 | 67% (47-82) |
| Rift Canyon | 15-9-0 | 63% (43-79) |
| Frontier | 13-6-5 | 54% (35-72) |
| All | 136-47-9 | 71% (64-77) |

Against Last Fist 72%, Bloomhost 84%, the Axiarchs 56%; from the west 74%, from the east 68%.

## 9b: the full search and the shipped roster (v3.22)

Every table, per map and per personality, is in audit/logs-p1/search9b/report.md (`node audit/sim/report9b.js`). A draw counts as not won everywhere.

**Size.** Search: 4,896 matches, 276 settings, six rounds, 13.5 hours (audit/sim/search9b.js). Checks (audit/sim/final9b.js): 1,728 against v3.20's Hard, 192 against today's Boomer, 1,080 for the difficulties, 360 on a slower Normal (audit/sim/normal9b.js), 1,184 in the round-robin.

**The roster** (`ROSTER9`, src/sim/ai-roster.js), won against v3.20's Hard, 72 matches each on all eight maps:

| faction | personality | setting | won (95%) |
|---|---|---|---|
| Last Fist | Aggressor | #180 | 7% (3-15) |
| | Turtle | #183 | 17% (10-27) |
| | Armored Fist | #193 | 58% (47-69) |
| | Siege Master | #38 | 51% (40-63) |
| | Combined Arms | #210 | 46% (35-57) |
| | Boomer | unchanged | 46% (35-57) |
| Bloomhost | Trickster | #223 | 71% (59-80) |
| | Armored Fist | #230 | 78% (67-86) |
| | Swarm | #232 | 61% (50-72) |
| | Combined Arms | #242 | 68% (57-78) |
| Axiarchs | Turtle | #127 | 40% (30-52) |
| | Economist | #255 | 71% (59-80) |
| | Trickster | #258 | 81% (70-88) |
| | Air Superiority | #266 | 58% (47-69) |
| | Combined Arms | #271 | 54% (43-65) |

Faction averages: Last Fist 37.5% (33-42; v3.20's Hard on the same matches 35%), Bloomhost 69% (64-75; 31%), the Axiarchs 61% (56-66; 56%).

**Left out.** Early in the search: the Bloomhost and Axiarch Aggressors (1-24-1 each). More than 10 points behind the faction's best: Last Fist's Trickster (32%), the Axiarchs' Armored Fist (60%). Too alike (armies overlap 80% or more by money, first attacks within 45 s, expansions within 0.7): Last Fist's Economist and Air Superiority (into the Boomer), Bloomhost's Economist (into Combined Arms) and Siege Master, #57's successor (into the Trickster).

**The Boomer** left Bloomhost (Combined Arms beat it 56-6-2) and the Axiarchs (45-16-3), and stays in Last Fist (Combined Arms lost 23-40-1).

**Difficulties.** Hard is the settings above; Easy (`set9b`) keeps the plans and takes Easy's reactions, mistakes, gathering and judgement of a fight. In v3.22 Normal was built the same way and came out as strong as Hard (82% and 84% against v3.20's Normal; three slower variants came out 55-58-7, 42-70-8 and 44-67-9, Hard-Normal-draws).

**Normal, v3.23** (`NORM9` in src/sim/ai-roster.js; the one further attempt, designed and scored once). About halfway between Easy and Hard on army cap (0.85), wave size (0.9), field caution, turrets, the base attack and upgrade start; no trading of spare energy, no saving for counters, no tier 3 before 12:00 (new dial `skill.t3At`, seconds); decides every 3.5 s, 25% mistakes, gathers less, raids and strikes less often, retreats later. Decisions only: no stat, income or vision change. 840 matches (audit/sim/normal9c.js, audit/logs-p1/search9b/normal-final.txt; a draw is not won):

| target | bar | result |
|---|---|---|
| Hard beats its own Normal (240) | 70% | 84% (79-88) |
| Normal beats its own Easy (240) | 70% | 72% (66-77) |
| Easy < Normal < Hard against v3.20's Normal | 12 of 15 | 13 of 15 |

Against v3.20's Normal, all 15 together: Easy 23% (19-28), Normal 43% (38-48), Hard 84% (79-87). Out of order: the Axiarchs' Turtle (63 / 17 / 88%; its Normal beats its Easy 13%) and Air (17 / 8 / 67%). Normal beats Easy only 46% for the Axiarchs (Last Fist 85%, Bloomhost 83%) and 50% on Classic.

The v3.22 round-robin and Hard's figures are unaffected (neither Hard nor Easy changed).

**Round-robin** of the new Hard personalities, 2 matches a pairing and map (faction figures count; single personalities are rough):

| | all | Classic | Two-Lane | Three-Lane | Rift | Isles | Citadel | Dust | Frontier |
|---|---|---|---|---|---|---|---|---|---|
| Last Fist | 25% (22-28) | 10 | 11 | 32 | 35 | 26 | 24 | 26 | 31 |
| Bloomhost | 63% (59-66) | 76 | 68 | 69 | 64 | 53 | 69 | 59 | 42 |
| Axiarchs | 61% (57-64) | 70 | 74 | 47 | 53 | 68 | 60 | 60 | 54 |
| draws | 4% | 0 | 1 | 3 | 1 | 3 | 1 | 5 | 16 |

Last Fist beat Bloomhost in 25% and the Axiarchs in 24%; Bloomhost beat the Axiarchs in 52%. West 49%, east 47%.

**Dials that went with winning** (all factions; association, not proof): the greedy opening (+10 points; the two-vehicle-building one -27), `armyFirst` (+11 against +3), a few raids rather than many (`raid` 0.5), no signature building (`sig` 0), a larger lead before massing (`massEdge`).

## 9c: the refresh on the new numbers (v3.25)

The numbers changed (docs/BALANCE_AUDIT.md section 31), so every personality's settings were searched again from where they stood (`AI9C` and `roster9c` in src/sim/ai-roster.js, behind `REWORK.b9c`; off = 9b's settings).

**Before round 2** two faults were put right, so the last numbers were judged on the AI that ships: "army first" (`armyFirst`) for Last Fist's Armored Fist, Siege Master, Combined Arms and Boomer and the Axiarchs' Turtle, Air and Combined Arms; and Last Fist's Aggressor rebuilt on the greedy economy (1 of 32 before, 18.5 of 32 after; audit/logs-p1/b9c/aggressor, aggressor2).

**The refresh** (audit/sim/refresh9c.js, 2,680 matches, about 6.5 hours, audit/logs-p1/b9c/refresh): 110 changed settings, 7 a personality (12 for the Aggressor), against the shipped personalities of the other two factions on all eight maps. Stage 1: 8 matches each; stage 2: the shipped setting and the best 2, 16 each; stage 3: the shipped one and the best 1, 32 each on seeds nothing was chosen on. A new setting ships only if it won more of stage 3.

| personality | shipped | new | kept | what changed |
|---|---|---|---|---|
| Last Fist Aggressor | 18.5 | 13.5 | shipped | |
| Last Fist Turtle | 10 | 8 | shipped | |
| Last Fist Armored Fist | 20 | 20 | shipped | |
| Last Fist Siege Master | 22.5 | 20.5 | shipped | |
| Last Fist Combined Arms | 20 | 18 | shipped | |
| **Last Fist Boomer** | 14 | 19.5 | new | the Aggressor's unit taste, holds at the gate, retreats later |
| Bloomhost Trickster | 16.5 | 16 | shipped | |
| Bloomhost Armored Fist | 14.5 | 8 | shipped | |
| Bloomhost Swarm | 9.5 | 8 | shipped | |
| **Bloomhost Combined Arms** | 8.5 | 15 | new | a bigger army before it masses, fewer Queens, more siege and fewer aircraft |
| **Axiarch Turtle** | 11.5 | 14.5 | new | no signature building, attacks from 8:00, sieges with a larger army |
| **Axiarch Economist** | 18 | 23.5 | new | the Architectum's B path, Worldbreakers, sieges sooner |
| Axiarch Trickster | 22 | 21.5 | shipped | |
| Axiarch Air | 15 | 13.5 | shipped | |
| Axiarch Combined Arms | 11 | 10.5 | shipped | |

32 matches tell 45% from 60% only roughly: the Axiarch Turtle's gain in particular could be luck.

**Easy < Normal < Hard** (audit/sim/ladder9c.js, audit/logs-p1/b9c/ladder; each personality's Hard against its own Normal and its Normal against its own Easy, 16 matches each; a draw is not won): Hard beats Normal 91% (87-94), Normal beats Easy 71% (65-77): Last Fist 73, Bloomhost 88, **Axiarchs 56** (45-67). 13 of 15 in order; the Axiarchs' Turtle (50) and Economist (44) were not.

**Axiarch Normal, the one adjustment** (`NORM9C`: `room2`). ladder9c-look.js showed why: from 6:00 to 12:00 it held 3,000 to 8,700 credits unspent with an army of 1,200 to 1,900, while Easy, with fewer Refineries, had 1,500 to 2,900. With every pad full the AI trades a spare building for another Habitat (`supply`), but only once all its Habitats are at tier 3, and v3.23 keeps tier 3 from Normal until 12:00 (`skill.t3At`). So it stood at 28 army size and Easy, whose top tier is 2, went to 44 and 60. `skill.room2`: until `t3At`, tier 2 is enough. Checked once (audit/logs-p1/b9c/ladder-ax): Normal beats Easy **84%** (78-89, 160 matches), Hard beats Normal 81% (71-88, 80). All 15 personalities are now in order.

| personality | Hard v Normal | Normal v Easy |
|---|---|---|
| Last Fist Aggressor, Turtle, Armored Fist | 94, 94, 100 | 63, 81, 75 |
| Last Fist Siege Master, Combined Arms, Boomer | 88, 94, 88 | 88, 56, 75 |
| Bloomhost Trickster, Armored Fist, Swarm, Combined Arms | 88, 94, 81, 94 | 94, 88, 94, 75 |
| Axiarch Turtle, Economist, Trickster, Air, Combined Arms (adjusted) | 81, 75, 81, 88, 81 | 84, 97, 63, 81, 97 |

Last Fist's and Bloomhost's Normal have the same wait and were left as measured (the one change was for the Axiarchs only).

## 9d: varied openings and the Normal fix (v3.27)

In 9c every personality but the two Turtles opened on three Refineries. With `REWORK.b9d` each match rolls one of two or three openings from the
side's own seeded stream (`open9d(X, op, fac)`, `MIX9D`, `BLOOM9D`, `SET9D` in src/sim/ai-roster.js; the build orders are `OPEN9` in src/sim/ai-dials.js):

| opening | build order starts | |
|---|---|---|
| greedy | three Refineries | as in 9c |
| balanced | Refinery, Refinery, Barracks, Refinery | |
| army | Barracks, Refinery (Bloomhost: Refinery, Barracks: Larva Pit first won 17% of its trial) | |
| fort | Refinery, Turret, Barracks (Turtles only) | |

What was played in round 2's 1,184 matches (audit/sim/mix9d.js), and how often it won:

| | army | balanced | fort | greedy |
|---|---|---|---|---|
| Last Fist | 22% (won 36%) | 33% (48%) | 11% (21%) | 33% (49%) |
| Bloomhost | 21% (36%) | 34% (54%) | - | 46% (58%) |
| Axiarchs | 12% (39%) | 33% (65%) | 12% (55%) | 43% (54%) |

No faction plays one opening in more than half its matches. By personality: Aggressor army 50 / balanced 50; Economist greedy 80 / balanced 20;
Turtles fort 61-67 / balanced; Boomer greedy 63 / balanced 37; the rest a mix of all three. The early army is the weakest opening between two
Hard AIs in every faction: it costs income, and the AI presses a small lead less well than a person would.

**Normal** (`NORM9D`: `room2`): Last Fist and Bloomhost Normal no longer wait for tier 3 Habitats before trading a building for another one, the fix 9c gave the Axiarchs.

## 9e: two refresh searches and the Gnatcloud (v3.28)

`REWORK.b9e`. Searched on round 1's numbers from each personality's current settings (audit/sim/refresh9e.js, 912 matches, about an hour and a half;
logs audit/logs-p1/b9e/): 16 candidates each, 12 matches, then 24, then 72 for the last ones. A new setting ships only if it beats the old one.

| | shipped setting | best new one | ships |
|---|---|---|---|
| Last Fist Turtle | 31.5 of 72 | 38.5 of 72 | the new one, on Hard only (`AI9E`) |
| Axiarch Trickster | 40 of 72 | 39.5 of 72 | the old one |

**The Turtle's new setting:** one Turret before its army, not two; out for the nodes at 5:00, not 7:30, with an army 1.2 times the enemy's there; waves
a little smaller (1.1). Its Turret opening won 17 of 32 with it, 8.5 of 32 before. **Hard only:** at Normal the same setting beat
its own Easy 28 of 80, the old one 63 of 80, so Normal and Easy keep the old. In the final round it won 45% (38-54), 30% in v3.27.

**The Trickster:** in the search its Hard beat its own Normal 20 of 36. Nothing tried made the gap wider. The final check is in docs/BALANCE_AUDIT.md 33.4.

**The Gnatcloud** is a rule, not a setting (`clouds9e`, `gnatPath9e`, `gnat9e` in src/sim/rework-9e.js; its numbers `B9E.ai.gnat`): BALANCE_AUDIT.md 33.5.
