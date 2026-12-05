# Batch 7b2 self-play: meteors past shields, Lancer 14 -> 12

162 matches (0 errors), version 3.09, switches off: [] (b7b2 on in every match; the event ran in 162). Compared with v3.08's final (162 matches, selfplay7b-final).

## 1. The bars

| bar | result |  |
|---|---|---|
| Last Fist overall 30-65% | 44% | met |
| Bloomhost overall 30-65% | 47% | met |
| Axiarchs overall 30-65% | 54% | met |
| Axiarchs overall at most 57% | 54% | met |
| Axiarchs on Classic at most 65% | 67% | MISSED |
| draws at most 14 (v3.08: 3) | 6 | met |
| Last Fist at most 45% of hazard losses (value) | 56% | MISSED |
| Bloomhost at most 45% of hazard losses (value) | 42% | met |
| Axiarchs at most 45% of hazard losses (value) | 2% | met |

## 2. Win rates (95% Wilson intervals)

| faction | W-L-D | win rate | v3.08 |
|---|---|---|---|
| Last Fist | 47-56-5 | 44% (35-53) | 44% |
| Bloomhost | 51-53-4 | 47% (38-57) | 42% |
| Axiarchs | 58-47-3 | 54% (44-63) | 61% |

By map (win rate of all matches on that map):

| map | Last Fist | Bloomhost | Axiarchs | draws | draws v3.08 |
|---|---|---|---|---|---|
| Classic | 33% (20-50) | 44% (30-60) | 67% (50-80) | 2/54 | 1/54 |
| Two-Lane | 56% (40-70) | 50% (34-66) | 36% (22-52) | 3/54 | 1/54 |
| Three-Lane | 42% (27-58) | 47% (32-63) | 58% (42-73) | 1/54 | 1/54 |

By pairing (first-named faction):

| pairing | W-L-D | win rate |
|---|---|---|
| Last Fist vs Bloomhost | 23-28-3 | 43% (30-56) |
| Last Fist vs Axiarchs | 24-28-2 | 44% (32-58) |
| Bloomhost vs Axiarchs | 23-30-1 | 43% (30-56) |

By personality (sides):

| personality | W-L-D | win rate |
|---|---|---|
| boomer | 52-54-2 | 48% (39-57) |
| economist | 59-49-0 | 55% (45-64) |
| turtle | 45-53-10 | 42% (33-51) |

## 3. Match length per map (median and longest) against v3.08

| map | median | longest | median v3.08 | longest v3.08 | past 27:00 | endings: HQ / draw |
|---|---|---|---|---|---|---|
| Classic | 9:39 | 30:00 | 9:37 | 30:00 | 2/54 | 52 / 2 |
| Two-Lane | 17:19 | 30:00 | 17:52 | 30:00 | 3/54 | 51 / 3 |
| Three-Lane | 19:15 | 30:00 | 19:03 | 30:00 | 2/54 | 53 / 1 |

All maps: median 14:54 (v3.08 15:09).

## 4. Matches reaching each stage

| map | Warning | Stage 1 | Stage 2 | Stage 3 | 30:00 (Draw) |
|---|---|---|---|---|---|
| Classic | 32/54 | 26/54 | 11/54 | 6/54 | 2/54 |
| Two-Lane | 27/54 | 22/54 | 10/54 | 3/54 | 3/54 |
| Three-Lane | 33/54 | 28/54 | 10/54 | 2/54 | 1/54 |

Two-Lane lava lane: north 13, south 14. Meteors fallen on Classic: 2802.

## 5. Units lost to hazards, by faction

| faction | value lost | share of value | units | per match played |
|---|---|---|---|---|
| Last Fist | 7670 | 56% | 50 | 71 |
| Bloomhost | 5798 | 42% | 80 | 54 |
| Axiarchs | 330 | 2% | 2 | 3 |

By hazard (value; Classic meteors, Two-Lane lava, Three-Lane flood):

| hazard | Last Fist | Bloomhost | Axiarchs |
|---|---|---|---|
| Classic meteors | 7670 | 5363 | 330 |
| Two-Lane lava | 0 | 435 | 0 |
| Three-Lane flood | 0 | 0 | 0 |

The causes (meteor7 a meteor, haz7 lava or deep water) losing the most value:

| faction and cause | value |
|---|---|
| lastfist meteor7 | 7670 |
| bloomhost meteor7 | 5363 |
| bloomhost haz7 | 435 |
| axiarchs meteor7 | 330 |

The AI's event moves (all sides): meteor dodges 946, walks out of lava or deep water 53, Stage 3 final pushes 9.

## 6. Average hold time per node type (seconds per side per match), winner and loser

| node type | winner | loser | difference |
|---|---|---|---|
| forge | 469 | 244 | +225 |
| forwardPad | 873 | 467 | +406 |
| gun | 138 | 86 | +52 |
| ref | 849 | 469 | +381 |
| relay | 332 | 234 | +98 |
| relic | 151 | 132 | +20 |
| repair | 209 | 178 | +31 |
| spring | 117 | 33 | +84 |
| tower | 471 | 380 | +92 |

(156 decided matches; a dormant node counts for nobody.)
