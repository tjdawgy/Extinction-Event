# Batch 7b self-play: per-map extinction events and the 30-minute limit

21 matches (0 errors), version 3.08, switches off: [] (b7b on in every match; the event ran in 21). Compared with v3.07's final (162 matches, selfplay7a-final).

## 1. The bars

| bar | result |  |
|---|---|---|
| Last Fist overall 30-65% | 33% | met |
| Last Fist within 10 of v3.07 (36%) | -3 | met |
| Bloomhost overall 30-65% | 58% | met |
| Bloomhost within 10 of v3.07 (40%) | +18 | MISSED |
| Axiarchs overall 30-65% | 78% | MISSED |
| Axiarchs within 10 of v3.07 (55%) | +23 | MISSED |
| draws at most 14 (v3.07: 21) | 0 | met |
| Last Fist at most 45% of hazard losses (value) | 76% | MISSED |
| Bloomhost at most 45% of hazard losses (value) | 23% | met |
| Axiarchs at most 45% of hazard losses (value) | 1% | met |

## 2. Win rates (95% Wilson intervals)

| faction | W-L-D | win rate | v3.07 |
|---|---|---|---|
| Last Fist | 7-14-0 | 33% (17-55) | 36% |
| Bloomhost | 7-5-0 | 58% (32-81) | 40% |
| Axiarchs | 7-2-0 | 78% (45-94) | 55% |

By map (win rate of all matches on that map):

| map | Last Fist | Bloomhost | Axiarchs | draws | draws v3.07 |
|---|---|---|---|---|---|
| Classic | 33% (17-55) | 58% (32-81) | 78% (45-94) | 0/21 | 2/54 |
| Two-Lane | - | - | - | 0/0 | 8/54 |
| Three-Lane | - | - | - | 0/0 | 11/54 |

By pairing (first-named faction):

| pairing | W-L-D | win rate |
|---|---|---|
| Last Fist vs Bloomhost | 5-7-0 | 42% (19-68) |
| Last Fist vs Axiarchs | 2-7-0 | 22% (6-55) |
| Bloomhost vs Axiarchs | 0-0-0 | - |

By personality (sides):

| personality | W-L-D | win rate |
|---|---|---|
| boomer | 9-6-0 | 60% (36-80) |
| economist | 6-9-0 | 40% (20-64) |
| turtle | 6-6-0 | 50% (25-75) |

## 3. Match length per map (median and longest) against v3.07

| map | median | longest | median v3.07 | longest v3.07 | past 27:00 | endings: HQ / draw |
|---|---|---|---|---|---|---|
| Classic | 10:10 | 28:40 | 9:37 | 21:49 | 2/21 | 21 / 0 |
| Two-Lane | - | -Infinity:NaN | 17:56 | 22:28 | 0/0 | 0 / 0 |
| Three-Lane | - | -Infinity:NaN | 19:07 | 22:18 | 0/0 | 0 / 0 |

All maps: median 10:10 (v3.07 15:09).

## 4. Matches reaching each stage

| map | Warning | Stage 1 | Stage 2 | Stage 3 | 30:00 (Draw) |
|---|---|---|---|---|---|
| Classic | 14/21 | 12/21 | 5/21 | 4/21 | 0/21 |
| Two-Lane | 0/0 | 0/0 | 0/0 | 0/0 | 0/0 |
| Three-Lane | 0/0 | 0/0 | 0/0 | 0/0 | 0/0 |


## 5. Units lost to hazards, by faction

| faction | value lost | share of value | units | per match played |
|---|---|---|---|---|
| Last Fist | 7831 | 76% | 57 | 373 |
| Bloomhost | 2419 | 23% | 36 | 202 |
| Axiarchs | 80 | 1% | 1 | 9 |

By map (value):

| map | Last Fist | Bloomhost | Axiarchs |
|---|---|---|---|
| Classic | 7831 | 2419 | 80 |
| Two-Lane | 0 | 0 | 0 |
| Three-Lane | 0 | 0 | 0 |

The unit types losing the most value to hazards:

| faction and unit | value |
|---|---|
| lastfist meteor7 | 7831 |
| bloomhost meteor7 | 2419 |
| axiarchs meteor7 | 80 |

The AI's event moves (all sides): meteor dodges 537, walks out of lava or deep water 0, Stage 3 final pushes 3.

## 6. Average hold time per node type (seconds per side per match), winner and loser

| node type | winner | loser | difference |
|---|---|---|---|
| forge | 678 | 195 | +484 |
| ref | 850 | 249 | +600 |
| spring | 454 | 97 | +357 |

(21 decided matches; a dormant node counts for nobody.)
