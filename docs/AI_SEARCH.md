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
