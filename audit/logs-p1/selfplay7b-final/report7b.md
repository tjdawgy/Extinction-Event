# Batch 7b self-play: per-map extinction events and the 30-minute limit

162 matches (0 errors), version 3.08, switches off: [] (b7b on in every match; the event ran in 162). Compared with v3.07's final (162 matches, selfplay7a-final).

## 1. The bars

| bar | result |  |
|---|---|---|
| Last Fist overall 30-65% | 44% | met |
| Last Fist within 10 of v3.07 (36%) | +8 | met |
| Bloomhost overall 30-65% | 42% | met |
| Bloomhost within 10 of v3.07 (40%) | +2 | met |
| Axiarchs overall 30-65% | 61% | met |
| Axiarchs within 10 of v3.07 (55%) | +6 | met |
| draws at most 14 (v3.07: 21) | 3 | met |
| Last Fist at most 45% of hazard losses (value) | 80% | MISSED |
| Bloomhost at most 45% of hazard losses (value) | 20% | met |
| Axiarchs at most 45% of hazard losses (value) | 0% | met |

## 2. Win rates (95% Wilson intervals)

| faction | W-L-D | win rate | v3.07 |
|---|---|---|---|
| Last Fist | 48-57-3 | 44% (35-54) | 36% |
| Bloomhost | 45-61-2 | 42% (33-51) | 40% |
| Axiarchs | 66-41-1 | 61% (52-70) | 55% |

By map (win rate of all matches on that map):

| map | Last Fist | Bloomhost | Axiarchs | draws | draws v3.07 |
|---|---|---|---|---|---|
| Classic | 33% (20-50) | 42% (27-58) | 72% (56-84) | 1/54 | 2/54 |
| Two-Lane | 56% (40-70) | 44% (30-60) | 47% (32-63) | 1/54 | 8/54 |
| Three-Lane | 44% (30-60) | 39% (25-55) | 64% (48-78) | 1/54 | 11/54 |

By pairing (first-named faction):

| pairing | W-L-D | win rate |
|---|---|---|
| Last Fist vs Bloomhost | 24-28-2 | 44% (32-58) |
| Last Fist vs Axiarchs | 24-29-1 | 44% (32-58) |
| Bloomhost vs Axiarchs | 17-37-0 | 31% (21-45) |

By personality (sides):

| personality | W-L-D | win rate |
|---|---|---|
| boomer | 53-55-0 | 49% (40-58) |
| economist | 58-50-0 | 54% (44-63) |
| turtle | 48-54-6 | 44% (35-54) |

## 3. Match length per map (median and longest) against v3.07

| map | median | longest | median v3.07 | longest v3.07 | past 27:00 | endings: HQ / draw |
|---|---|---|---|---|---|---|
| Classic | 9:37 | 30:00 | 9:37 | 21:49 | 3/54 | 53 / 1 |
| Two-Lane | 17:52 | 30:00 | 17:56 | 22:28 | 1/54 | 53 / 1 |
| Three-Lane | 19:03 | 30:00 | 19:07 | 22:18 | 2/54 | 53 / 1 |

All maps: median 15:09 (v3.07 15:09).

## 4. Matches reaching each stage

| map | Warning | Stage 1 | Stage 2 | Stage 3 | 30:00 (Draw) |
|---|---|---|---|---|---|
| Classic | 31/54 | 26/54 | 15/54 | 10/54 | 1/54 |
| Two-Lane | 28/54 | 26/54 | 11/54 | 2/54 | 1/54 |
| Three-Lane | 32/54 | 28/54 | 9/54 | 2/54 | 1/54 |

Two-Lane lava lane: north 16, south 12. Meteors fallen on Classic: 3757.

## 5. Units lost to hazards, by faction

| faction | value lost | share of value | units | per match played |
|---|---|---|---|---|
| Last Fist | 19063 | 80% | 137 | 177 |
| Bloomhost | 4770 | 20% | 71 | 44 |
| Axiarchs | 80 | 0% | 1 | 1 |

By map (value):

| map | Last Fist | Bloomhost | Axiarchs |
|---|---|---|---|
| Classic | 19063 | 4335 | 80 |
| Two-Lane | 0 | 435 | 0 |
| Three-Lane | 0 | 0 | 0 |

The unit types losing the most value to hazards:

| faction and unit | value |
|---|---|
| lastfist meteor7 | 19063 |
| bloomhost meteor7 | 4334 |
| bloomhost haz7 | 435 |
| axiarchs meteor7 | 80 |

The AI's event moves (all sides): meteor dodges 1207, walks out of lava or deep water 54, Stage 3 final pushes 4.

## 6. Average hold time per node type (seconds per side per match), winner and loser

| node type | winner | loser | difference |
|---|---|---|---|
| forge | 473 | 243 | +230 |
| forwardPad | 894 | 481 | +413 |
| gun | 142 | 112 | +30 |
| ref | 885 | 475 | +410 |
| relay | 347 | 249 | +99 |
| relic | 147 | 108 | +39 |
| repair | 197 | 163 | +34 |
| spring | 126 | 43 | +83 |
| tower | 451 | 398 | +53 |

(159 decided matches; a dormant node counts for nobody.)
