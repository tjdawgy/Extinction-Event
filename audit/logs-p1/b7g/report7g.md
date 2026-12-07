# Batch 7g self-play: Frontier and Dust Basin (every switch on)

Frontier 108 matches (0 errors), Dust Basin 54 (0 errors); version 3.17; b7g on in every match, switches off: [].

## 1. The bars

| bar | result |  |
|---|---|---|
| Frontier: Last Fist 30-65% | 36% | met |
| Frontier: Bloomhost 30-65% | 35% | met |
| Frontier: Axiarchs 30-65% | 50% | met |
| Frontier: at most 8 draws in 108 | 21 | MISSED |
| Frontier: median length at most 22:00 | 22:18 | MISSED |
| Frontier: west start 40-60% (of decided) | 48% | met |
| Frontier: east start 40-60% (of decided) | 52% | met |
| Frontier: Last Fist expands in most matches | 70 of 72 | met |
| Frontier: Bloomhost expands in most matches | 71 of 72 | met |
| Frontier: Axiarchs expands in most matches | 71 of 72 | met |
| Frontier: the first expander wins at most 70% (of decided) | 63% (54 of 86) | met |
| Frontier: a unit stuck over 10 s in at most 2 matches | 5 matches | MISSED |
| Frontier: Last Fist at most 50% of hazard losses (value) | 39% | met |
| Frontier: Bloomhost at most 50% of hazard losses (value) | 49% | met |
| Frontier: Axiarchs at most 50% of hazard losses (value) | 12% | met |
| Dust Basin: a unit stuck over 10 s in at most 2 matches | 5 matches | MISSED |
| Dust Basin: Last Fist at least 30% | 42% | met |
| Dust Basin: Bloomhost at least 30% | 44% | met |
| Dust Basin: Axiarchs at least 30% | 64% | met |

## 2. Win rates (95% Wilson intervals)

### Frontier (108)

| faction | W-L-D | win rate |
|---|---|---|
| Last Fist | 26-31-15 | 36% (26-48) |
| Bloomhost | 25-32-15 | 35% (25-46) |
| Axiarchs | 36-24-12 | 50% (39-61) |

| matchup (first named) | W-L-D | win rate |
|---|---|---|
| Last Fist vs Bloomhost | 13-14-9 | 36% (22-52) |
| Last Fist vs Axiarchs | 13-17-6 | 36% (22-52) |
| Bloomhost vs Axiarchs | 11-19-6 | 31% (18-47) |

| personality | W-L-D | win rate |
|---|---|---|
| boomer | 40-18-14 | 56% (44-66) |
| economist | 25-31-16 | 35% (25-46) |
| turtle | 22-38-12 | 31% (21-42) |

### Dust Basin (54)

| faction | W-L-D | win rate |
|---|---|---|
| Last Fist | 15-21-0 | 42% (27-58) |
| Bloomhost | 16-20-0 | 44% (30-60) |
| Axiarchs | 23-13-0 | 64% (48-78) |

| matchup (first named) | W-L-D | win rate |
|---|---|---|
| Last Fist vs Bloomhost | 8-10-0 | 44% (25-66) |
| Last Fist vs Axiarchs | 7-11-0 | 39% (20-61) |
| Bloomhost vs Axiarchs | 6-12-0 | 33% (16-56) |

| personality | W-L-D | win rate |
|---|---|---|
| boomer | 18-18-0 | 50% (34-66) |
| economist | 16-20-0 | 44% (30-60) |
| turtle | 20-16-0 | 56% (40-70) |

Bloomhost on Dust Basin: 44% (30-60) here; 7f2 (v3.16, 108 matches): 39% (28-50). Against the Axiarchs here: 33% (16-56).

## 3. Win rate by start side (of decided matches; flagged above 60% or below 40%)

| map | decided | west wins | east wins |  |
|---|---|---|---|---|
| Frontier | 87 | 42 (48% (38-59)) | 45 (52% (41-62)) | ok |
| Dust Basin | 54 | 32 (59% (46-71)) | 22 (41% (29-54)) | ok |

## 4. Length, draws and stages reached

| map | matches | median | longest | draws | Warning | Stage 1 | Stage 2 | Stage 3 | 30:00 |
|---|---|---|---|---|---|---|---|---|---|
| Frontier | 108 | 22:18 | 30:00 | 21 | 86 | 83 | 60 | 39 | 21 |
| Dust Basin | 54 | 15:17 | 26:58 | 0 | 30 | 28 | 22 | 3 | 0 |

How matches ended (Frontier): {"hq":87,"draw":21}.

How matches ended (Dust Basin): {"hq":54}.

## 5. Frontier: expansions

| faction | sides | expanded | built a match | safe | contested | lost | rebuilt | first (median) |
|---|---|---|---|---|---|---|---|---|
| Last Fist | 72 | 70 (97%) | 3.5 | 2.3 | 1.2 | 1.7 | 0.0 | 5:03 |
| Bloomhost | 72 | 71 (99%) | 3.2 | 2.1 | 1.2 | 1.4 | 0.1 | 4:52 |
| Axiarchs | 72 | 71 (99%) | 3.3 | 2.1 | 1.2 | 1.2 | 0.1 | 5:05 |

| personality | sides | expanded | built a match | contested | first (median) |
|---|---|---|---|---|---|
| boomer | 72 | 72 | 5.3 | 2.8 | 4:10 |
| economist | 72 | 72 | 2.9 | 0.7 | 4:58 |
| turtle | 72 | 68 | 1.9 | 0.0 | 10:03 |

First expander wins 54 of 86 decided matches (63% (52-72)).

## 6. Hazard losses by faction (value of units lost to the flood / the meteor storm)

| faction | Frontier (flood) | share | Dust Basin (meteors) | share |
|---|---|---|---|---|
| Last Fist | 4289 | 39% | 710 | 49% |
| Bloomhost | 5348 | 49% | 730 | 51% |
| Axiarchs | 1330 | 12% | 0 | 0% |

## 7. Stuck units, the crowd rules, the positional AI

Frontier: a ground unit stuck over 10 s on a move order in 5 of 108 matches (6 units, longest 24 s).

| seed | faction | type | at | s | at time |
|---|---|---|---|---|---|
| 697 | Last Fist | artillery | 2315, -200 | 24 | 11:26 |
| 1117 | Axiarchs | bastion | 244, 378 | 14 | 17:39 |
| 666 | Bloomhost | spitter | 1201, 420 | 12 | 17:40 |
| 669 | Last Fist | flame | 1220, -635 | 12 | 28:52 |
| 697 | Last Fist | tank | 2319, -191 | 11 | 16:56 |
| 1123 | Bloomhost | spitter | 2316, -200 | 11 | 16:05 |

Frontier crowd rules per match (mean): joined a fight 2.1, stepped aside 0.4, gathered outside an opening 0.2, file steps 220765 unit-ticks.

Dust Basin: a ground unit stuck over 10 s on a move order in 5 of 54 matches (6 units, longest 23 s).

| seed | faction | type | at | s | at time |
|---|---|---|---|---|---|
| 654 | Bloomhost | gorebore | 318, 210 | 23 | 17:23 |
| 686 | Axiarchs | lancer | 706, 141 | 22 | 10:43 |
| 687 | Last Fist | titan | 1178, -149 | 14 | 12:40 |
| 684 | Axiarchs | lancer | 1193, -136 | 13 | 13:20 |
| 689 | Last Fist | heavy | 1120, -172 | 13 | 22:34 |
| 689 | Last Fist | rifle | 778, 171 | 11 | 7:16 |

Dust Basin crowd rules per match (mean): joined a fight 6.6, stepped aside 1.1, gathered outside an opening 28.1, file steps 183086 unit-ticks.

Dust Basin at 7f2 (v3.16): stuck in 12 of 108 matches.

The positional AI on Frontier, per side per match (mean):

| personality | sides | flanks | raids | pull-backs | attacks | defences | engages | contests |
|---|---|---|---|---|---|---|---|---|
| boomer | 72 | 3.0 | 9.6 | 8.7 | 14.7 | 14.7 | 6.0 | 12.9 |
| economist | 72 | 1.4 | 11.4 | 10.0 | 28.2 | 11.6 | 5.8 | 14.4 |
| turtle | 72 | 0.9 | 0.0 | 9.2 | 16.5 | 11.3 | 6.8 | 7.0 |
