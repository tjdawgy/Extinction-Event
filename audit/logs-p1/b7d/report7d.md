# Batch 7d self-play: Shattered Isles and Rift Canyon v2

Shattered Isles 108 matches (0 errors), Rift Canyon 54 (0 errors); version 3.11; b7d on in every match, switches off: []; Rift Canyon compared with v3.10's (108 matches; 54 on the same seeds).

## 1. The bars

| bar | result |  |
|---|---|---|
| Isles: Last Fist 30-65% | 49% | met |
| Isles: Bloomhost 30-65% | 46% | met |
| Isles: Axiarchs 30-65% | 50% | met |
| Isles: at most 8 draws in 108 | 4 | met |
| Isles: every node type captured | ref, forge, spring, relay, tower, cache | met |
| Isles: all three factions capture cliffs with aircraft | Last Fist 115 (48 matches), Bloomhost 123 (49 matches), Axiarchs 112 (53 matches) | met |
| Isles: Last Fist at most 45% of hazard losses (value) | 61% | MISSED |
| Isles: Bloomhost at most 45% of hazard losses (value) | 23% | met |
| Isles: Axiarchs at most 45% of hazard losses (value) | 15% | met |
| Isles: left start 40-60% (of decided) | 47% | met |
| Isles: right start 40-60% (of decided) | 53% | met |
| Rift Canyon: Last Fist at most 65% | 56% | met |
| Rift Canyon: Last Fist at most 45% of rockfall losses (value) | 69% | MISSED |
| Rift Canyon: Bloomhost at most 45% of rockfall losses (value) | 31% | met |
| Rift Canyon: Axiarchs at most 45% of rockfall losses (value) | 0% | met |
| Rift Canyon: Bloomhost clears rubble in some matches | 0 matches | MISSED |
| Rift Canyon: Axiarchs clears rubble in some matches | 0 matches | MISSED |

## 2. Win rates (95% Wilson intervals)

### Shattered Isles (108)

| faction | W-L-D | win rate |
|---|---|---|
| Last Fist | 35-33-4 | 49% (37-60) |
| Bloomhost | 33-39-0 | 46% (35-57) |
| Axiarchs | 36-32-4 | 50% (39-61) |

| pairing (first named) | W-L-D | win rate |
|---|---|---|
| Last Fist vs Bloomhost | 20-16-0 | 56% (40-70) |
| Last Fist vs Axiarchs | 15-17-4 | 42% (27-58) |
| Bloomhost vs Axiarchs | 17-19-0 | 47% (32-63) |

| personality | W-L-D | win rate |
|---|---|---|
| boomer | 35-33-4 | 49% (37-60) |
| economist | 31-39-2 | 43% (32-55) |
| turtle | 38-32-2 | 53% (41-64) |

### Rift Canyon v2 (54)

| faction | W-L-D | win rate |
|---|---|---|
| Last Fist | 20-16-0 | 56% (40-70) |
| Bloomhost | 21-15-0 | 58% (42-73) |
| Axiarchs | 13-23-0 | 36% (22-52) |

| pairing (first named) | W-L-D | win rate |
|---|---|---|
| Last Fist vs Bloomhost | 8-10-0 | 44% (25-66) |
| Last Fist vs Axiarchs | 12-6-0 | 67% (44-84) |
| Bloomhost vs Axiarchs | 11-7-0 | 61% (39-80) |

| personality | W-L-D | win rate |
|---|---|---|
| boomer | 15-21-0 | 42% (27-58) |
| economist | 23-13-0 | 64% (48-78) |
| turtle | 16-20-0 | 44% (30-60) |

Rift Canyon v1 (v3.10) and v2 (v3.11):

| faction | v3.10, 108 | v3.10 same seeds, 54 | v3.11, 54 |
|---|---|---|---|
| Last Fist | 76% (65-85) | 69% (53-82) | 56% (40-70) |
| Bloomhost | 40% (30-52) | 44% (30-60) | 58% (42-73) |
| Axiarchs | 31% (21-42) | 31% (18-47) | 36% (22-52) |

## 3. Win rate by start side (of decided matches; flagged above 60% or below 40%)

| map | decided | left wins | right wins |  |
|---|---|---|---|---|
| Shattered Isles | 104 | 49 (47% (38-57)) | 55 (53% (43-62)) | ok |
| Rift Canyon v2 | 54 | 28 (52% (39-65)) | 26 (48% (35-61)) | ok |

| Isles faction | from the left | from the right |
|---|---|---|
| Last Fist | 44% (30-60) | 53% (37-68) |
| Bloomhost | 44% (30-60) | 47% (32-63) |
| Axiarchs | 47% (32-63) | 53% (37-68) |

## 4. Length, draws and stages reached

| map | matches | median | longest | draws | Warning | Stage 1 | Stage 2 | Stage 3 | 30:00 |
|---|---|---|---|---|---|---|---|---|---|
| Shattered Isles | 108 | 16:15 | 30:00 | 4 | 62 | 60 | 39 | 12 | 4 |
| Rift Canyon v2 | 54 | 16:56 | 28:19 | 0 | 34 | 32 | 17 | 4 | 0 |
| Rift Canyon v3.10 | 108 | 14:56 | 30:00 | 2 | 57 | 54 | 35 | 8 | 2 |

## 5. Shattered Isles: cliff islands, nodes, the sea

| faction | cliff captures | matches with one | by node type | walk-outs (sea) | sea losses (value) | share |
|---|---|---|---|---|---|---|
| Last Fist | 115 | 48 | {"ref":84,"cache":31} | 1207 | 26583 | 61% |
| Bloomhost | 123 | 49 | {"ref":82,"cache":41} | 773 | 10028 | 23% |
| Axiarchs | 112 | 53 | {"ref":90,"cache":22} | 745 | 6625 | 15% |

Average hold time per node type (s per side per match), winner and loser:

| node type | winner | loser | difference |
|---|---|---|---|
| forge | 721 | 565 | +155 |
| ref | 1265 | 1016 | +249 |
| relay | 363 | 222 | +141 |
| spring | 588 | 319 | +268 |
| tower | 478 | 136 | +343 |

Decided matches where the winner made more cliff captures: 37, fewer: 32, the same: 35.

## 6. Rift Canyon v2: passages, flanks, rubble, Rim and Floor (v3.10 alongside)

| faction | crossings (v3.10 → v3.11, per match) | flank groups | flank units that crossed | piles cleared (v3.10 → v3.11) | matches clearing | Rim share (v3.10 → v3.11) |
|---|---|---|---|---|---|---|
| Last Fist | 34.5 → 48.1 | 908 | 1056 | 27 → 1 | 1 | 58% → 59% |
| Bloomhost | 30.0 → 52.2 | 739 | 1016 | 0 → 0 | 0 | 58% → 56% |
| Axiarchs | 18.5 → 20.5 | 622 | 275 | 2 → 0 | 0 | 61% → 65% |

The AI's rubble decisions (one per pile per side): {"clear":3,"go":10,"rim":0}.

| faction | rockfall losses v3.10 | share | v3.11 | share |
|---|---|---|---|---|
| Last Fist | 5468 | 86% | 738 | 69% |
| Bloomhost | 213 | 3% | 330 | 31% |
| Axiarchs | 705 | 11% | 0 | 0% |
