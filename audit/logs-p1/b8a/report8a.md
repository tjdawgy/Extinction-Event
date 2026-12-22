# Batch 8a self-play: Frontier and Dust Basin (every switch on)

Frontier 108 matches (0 errors), Dust Basin 54 (0 errors); version 3.19; b8a on in every match, switches off: [].

## 1. The bars

| bar | result |  |
|---|---|---|
| Frontier: Last Fist 30-65% | 38% | met |
| Frontier: Bloomhost 30-65% | 24% | MISSED |
| Frontier: Axiarchs 30-65% | 47% | met |
| Frontier: at most 8 draws in 108 | 30 | MISSED |
| Frontier: median length at most 22:00 | 21:45 | met |
| Frontier: west start 40-60% (of decided) | 44% | met |
| Frontier: east start 40-60% (of decided) | 56% | met |
| Frontier: boomer 35-65% | 47% | met |
| Frontier: economist 35-65% | 33% | MISSED |
| Frontier: turtle 35-65% | 28% | MISSED |
| Frontier: a unit stuck over 10 s in at most 2 matches | 6 matches | MISSED |
| Dust Basin: a unit stuck over 10 s in at most 2 matches | 13 matches | MISSED |
| Dust Basin: Last Fist 30-65% | 58% | met |
| Dust Basin: Bloomhost 30-65% | 36% | met |
| Dust Basin: Axiarchs 30-65% | 50% | met |

## 2. Win rates (95% Wilson intervals)

### Frontier (108)

| faction | W-L-D | win rate |
|---|---|---|
| Last Fist | 27-24-21 | 38% (27-49) |
| Bloomhost | 17-32-23 | 24% (15-35) |
| Axiarchs | 34-22-16 | 47% (36-59) |

| matchup (first named) | W-L-D | win rate |
|---|---|---|
| Last Fist vs Bloomhost | 14-8-14 | 39% (25-55) |
| Last Fist vs Axiarchs | 13-16-7 | 36% (22-52) |
| Bloomhost vs Axiarchs | 9-18-9 | 25% (14-41) |

| personality | W-L-D | win rate |
|---|---|---|
| boomer | 34-22-16 | 47% (36-59) |
| economist | 24-29-19 | 33% (24-45) |
| turtle | 20-27-25 | 28% (19-39) |

| start side, by faction | west W-L-D | west | east W-L-D | east |
|---|---|---|---|---|
| Last Fist | 13-12-11 | 36% (22-52) | 14-12-10 | 39% (25-55) |
| Bloomhost | 9-20-7 | 25% (14-41) | 8-12-16 | 22% (12-38) |
| Axiarchs | 12-12-12 | 33% (20-50) | 22-10-4 | 61% (45-75) |

| start side | wins (of decided) | win rate |
|---|---|---|
| west | 34 | 44% (33-55) |
| east | 44 | 56% (45-67) |

### Dust Basin (54)

| faction | W-L-D | win rate |
|---|---|---|
| Last Fist | 21-13-2 | 58% (42-73) |
| Bloomhost | 13-22-1 | 36% (22-52) |
| Axiarchs | 18-17-1 | 50% (34-66) |

| matchup (first named) | W-L-D | win rate |
|---|---|---|
| Last Fist vs Bloomhost | 10-7-1 | 56% (34-75) |
| Last Fist vs Axiarchs | 11-6-1 | 61% (39-80) |
| Bloomhost vs Axiarchs | 6-12-0 | 33% (16-56) |

| personality | W-L-D | win rate |
|---|---|---|
| boomer | 19-14-3 | 53% (37-68) |
| economist | 17-18-1 | 47% (32-63) |
| turtle | 16-20-0 | 44% (30-60) |

| start side, by faction | west W-L-D | west | east W-L-D | east |
|---|---|---|---|---|
| Last Fist | 11-7-0 | 61% (39-80) | 10-6-2 | 56% (34-75) |
| Bloomhost | 8-9-1 | 44% (25-66) | 5-13-0 | 28% (12-51) |
| Axiarchs | 9-8-1 | 50% (29-71) | 9-9-0 | 50% (29-71) |

| start side | wins (of decided) | win rate |
|---|---|---|
| west | 28 | 54% (41-67) |
| east | 24 | 46% (33-59) |

## 3. Length, draws, endings

| map | matches | median | longest | draws | HQ kills from 25:00 |
|---|---|---|---|---|---|
| Frontier | 108 | 21:45 | 30:00 | 30 | 10 |
| Frontier at 7h (v3.18) | 108 | 20:16 | 30:00 | 23 | 7 |
| Dust Basin | 54 | 19:18 | 30:00 | 2 | 5 |
| Dust Basin at 7h (v3.18) | 54 | 18:43 | 30:00 | 1 | 3 |

How matches ended (Frontier): {"hq":78,"draw":30}.

How matches ended (Dust Basin): {"hq":52,"draw":2}.

## 4. Frontier: the siege and the back ramp

|  | Frontier | Dust Basin |
|---|---|---|
| siege commits (all matches) | 578 | 147 |
| sieges given up | 470 | 93 |
| routes by the back ramp | 452 | - |
| switched to the back ramp when stuck | 15 | - |
| matches with a commit | 108 | 54 |
| matches with units on a back ramp | 108 | - |
| ground unit-seconds on a back ramp (mean a match) | 341 | - |

|  | Frontier | Frontier at 7h | Dust Basin | Dust Basin at 7h |
|---|---|---|---|---|
| sieges started | 578 | 546 | 147 | 148 |
| given up | 470 (81%) | 437 (80%) | 93 (63%) | 97 (66%) |
| led by long guns | 21 | - | 31 | - |

Turtle sides (Frontier): 72. Already attacking by 19:30: 36; the committed attack at 19:30: 7; the match ended by 19:30 without either: 28; it went on and neither is recorded: 1.

Turtle sides (Dust Basin): 36. Already attacking by 19:30: 12; the committed attack at 19:30: 5; the match ended by 19:30 without either: 17; it went on and neither is recorded: 2.

## 5. Ferals

| pack | cleared | median time | by west / east | by LF / BH / AX | by boomer / econ / turtle |
|---|---|---|---|---|---|
| Frontier contested site (west half) | 104 of 108 | 7:23 | 77 / 27 | 32 / 36 / 36 | 35 / 44 / 25 |
| Frontier contested site (east half) | 106 of 108 | 7:18 | 29 / 77 | 32 / 37 / 37 | 38 / 41 / 27 |
| Frontier basin Cache | 108 of 108 | 8:16 | 57 / 51 | 26 / 44 / 38 | 44 / 40 / 24 |
| Dust Basin crater Cache | 52 of 54 | 7:32 | 24 / 28 | 18 / 18 / 16 | 16 / 22 / 14 |

| faction | Frontier: units lost to Ferals (value, count, a side) | Dust Basin |
|---|---|---|
| Last Fist | 1623 (19.6) | 530 (4.3) |
| Bloomhost | 2266 (31.9) | 897 (13.6) |
| Axiarchs | 2392 (20.8) | 824 (6.3) |

The first pack clearer wins: Frontier 47 of 78 decided (60% (49-70)); Dust Basin 37 of 50 (74% (60-84)).

| AI pack clearing (Frontier, a side) | boomer | economist | turtle |
|---|---|---|---|
| went for a pack | 3.3 | 1.5 | 0.4 |
| finished it | 1.2 | 0.6 | 0.2 |
| gave up | 2.0 | 0.9 | 0.2 |
| waited (enemy at it) | 0.0 | 2.6 | 0.5 |

## 6. Hazard losses by faction (value)

| faction | Frontier (flood) | share | Dust Basin (meteors) | share |
|---|---|---|---|---|
| Last Fist | 7024 | 49% | 4746 | 65% |
| Bloomhost | 4971 | 35% | 2529 | 35% |
| Axiarchs | 2285 | 16% | 0 | 0% |

## 7. Stuck units (a ground unit on a move order within 8 px for over 10 s)

Frontier: in 6 of 108 matches, 6 units (west side's 2, east side's 4; in the west half 2, the east half 4); longest 19 s. At 7h (v3.18): 13 of 108 matches, west side's 4, east side's 11.

| seed | side | faction | type | at | s | at time |
|---|---|---|---|---|---|---|
| 663 | east | Bloomhost | gorebore | 2576, -415 | 19 | 29:11 |
| 1120 | east | Axiarchs | bastion | 1717, -189 | 14 | 16:08 |
| 1097 | west | Axiarchs | bastion | 1838, -468 | 12 | 11:01 |
| 1070 | west | Last Fist | heavy | 1638, -437 | 11 | 11:29 |
| 1064 | east | Last Fist | tank | 1402, -583 | 11 | 14:07 |
| 1123 | east | Bloomhost | spitter | 1263, 433 | 11 | 12:37 |

Dust Basin: in 13 of 54 matches, 22 units (west side's 10, east side's 12; in the west half 8, the east half 14); longest 30 s. At 7h (v3.18): 6 of 54 matches, west side's 4, east side's 4.

| seed | side | faction | type | at | s | at time |
|---|---|---|---|---|---|---|
| 658 | west | Last Fist | heavy | 1080, -210 | 30 | 17:18 |
| 681 | east | Last Fist | artillery | 1219, -91 | 24 | 18:59 |
| 687 | east | Axiarchs | lancer | 700, 123 | 23 | 18:13 |
| 687 | east | Axiarchs | lancer | 714, 128 | 22 | 18:19 |
| 658 | west | Last Fist | sniper | 1189, -136 | 18 | 20:55 |
| 686 | east | Axiarchs | lancer | 757, 150 | 17 | 8:25 |
| 711 | west | Axiarchs | severance | 1203, -117 | 16 | 8:16 |
| 713 | west | Axiarchs | shardling | 1206, -106 | 16 | 9:21 |
| 658 | west | Last Fist | rifle | 1177, -159 | 14 | 20:49 |
| 656 | east | Last Fist | artillery | 1033, -218 | 14 | 13:48 |
| 656 | east | Last Fist | rifle | 760, 155 | 14 | 16:43 |
| 654 | west | Last Fist | artillery | 1055, -267 | 13 | 13:11 |
