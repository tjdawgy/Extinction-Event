# Batch 7e self-play: The Citadel and Shattered Isles (10 s water warnings)

The Citadel 108 matches (0 errors), Shattered Isles 54 (0 errors); version 3.13; b7e on in every match, switches off: [].

## 1. The bars

| bar | result |  |
|---|---|---|
| Citadel: Last Fist 30-65% | 50% | met |
| Citadel: Bloomhost 30-65% | 39% | met |
| Citadel: Axiarchs 30-65% | 60% | met |
| Citadel: at most 8 draws in 108 | 1 | met |
| Citadel: left start 40-60% (of decided) | 51% | met |
| Citadel: right start 40-60% (of decided) | 49% | met |
| Citadel: every node type captured | ref, forge, tower, relay, spring, gun, vault | met |
| Citadel: the first Vault taker wins at most 75% (of decided) | 54% (57 of 106) | met |
| Citadel: Last Fist at most 50% of hazard losses (value) | 44% | met |
| Citadel: Bloomhost at most 50% of hazard losses (value) | 43% | met |
| Citadel: Axiarchs at most 50% of hazard losses (value) | 13% | met |
| Isles: Last Fist at most 50% of sea losses (value) | 67% | MISSED |

## 2. Win rates (95% Wilson intervals)

### The Citadel (108)

| faction | W-L-D | win rate |
|---|---|---|
| Last Fist | 36-35-1 | 50% (39-61) |
| Bloomhost | 28-44-0 | 39% (28-50) |
| Axiarchs | 43-28-1 | 60% (48-70) |

| pairing (first named) | W-L-D | win rate |
|---|---|---|
| Last Fist vs Bloomhost | 21-15-0 | 58% (42-73) |
| Last Fist vs Axiarchs | 15-20-1 | 42% (27-58) |
| Bloomhost vs Axiarchs | 13-23-0 | 36% (22-52) |

| personality | W-L-D | win rate |
|---|---|---|
| boomer | 35-37-0 | 49% (37-60) |
| economist | 25-46-1 | 35% (25-46) |
| turtle | 47-24-1 | 65% (54-75) |

### Shattered Isles (54)

| faction | W-L-D | win rate |
|---|---|---|
| Last Fist | 21-13-2 | 58% (42-73) |
| Bloomhost | 12-24-0 | 33% (20-50) |
| Axiarchs | 19-15-2 | 53% (37-68) |

| pairing (first named) | W-L-D | win rate |
|---|---|---|
| Last Fist vs Bloomhost | 13-5-0 | 72% (49-88) |
| Last Fist vs Axiarchs | 8-8-2 | 44% (25-66) |
| Bloomhost vs Axiarchs | 7-11-0 | 39% (20-61) |

| personality | W-L-D | win rate |
|---|---|---|
| boomer | 19-15-2 | 53% (37-68) |
| economist | 12-24-0 | 33% (20-50) |
| turtle | 21-13-2 | 58% (42-73) |

Shattered Isles with 5 s warnings (v3.11, the same seeds) and 10 s (v3.13):

| faction | v3.11 win, 54 | v3.13 win, 54 | v3.11 sea-loss share | v3.13 sea-loss share |
|---|---|---|---|---|
| Last Fist | 56% (40-70) | 58% (42-73) | 73% | 67% |
| Bloomhost | 33% (20-50) | 33% (20-50) | 20% | 30% |
| Axiarchs | 53% (37-68) | 53% (37-68) | 7% | 3% |

## 3. Win rate by start side (of decided matches; flagged above 60% or below 40%)

| map | decided | left wins | right wins |  |
|---|---|---|---|---|
| The Citadel | 107 | 55 (51% (42-61)) | 52 (49% (39-58)) | ok |
| Shattered Isles | 52 | 22 (42% (30-56)) | 30 (58% (44-70)) | ok |

## 4. Length, draws and stages reached

| map | matches | median | longest | draws | Warning | Stage 1 | Stage 2 | Stage 3 | 30:00 |
|---|---|---|---|---|---|---|---|---|---|
| The Citadel | 108 | 13:17 | 30:00 | 1 | 48 | 46 | 33 | 8 | 1 |
| Shattered Isles | 54 | 15:04 | 30:00 | 2 | 28 | 27 | 18 | 5 | 2 |

## 5. Hazard losses by faction (value of units lost to meteors / the sea)

| faction | Citadel meteors | share | Isles sea | share |
|---|---|---|---|---|
| Last Fist | 1110 | 44% | 8116 | 67% |
| Bloomhost | 1080 | 43% | 3641 | 30% |
| Axiarchs | 330 | 13% | 310 | 3% |

## 6. Node hold time

The Citadel: average hold time per node type (s per side per match), winner and loser:

| node type | winner | loser | difference |
|---|---|---|---|
| forge | 490 | 590 | -100 |
| gun | 430 | 93 | +337 |
| ref | 838 | 447 | +391 |
| relay | 120 | 150 | -30 |
| spring | 258 | 243 | +15 |
| tower | 328 | 516 | -189 |
| vault | 454 | 147 | +307 |

Shattered Isles: average hold time per node type (s per side per match), winner and loser:

| node type | winner | loser | difference |
|---|---|---|---|
| forge | 671 | 610 | +61 |
| ref | 1185 | 1100 | +85 |
| relay | 334 | 199 | +136 |
| spring | 608 | 275 | +334 |
| tower | 438 | 119 | +318 |

## 7. The Citadel: the Vault, the Gun, ways in

|  | result |
|---|---|
| first Vault taker wins (of decided) | 54% (44-63) |
| first Gun taker wins (of decided) | 79% (69-86) |
| matches where the Vault was taken | 107 of 108 |
| first Vault capture, median time | 2:54 |
| Vault captures per match (changes of hands), median / max | 2 / 5 |
| matches with the Stage 2 breach / the Stage 3 collapse | 33 / 8 |

| faction | first to the Vault | first to the Gun | in by a gate | by a breach / fallen wall | by air | by burrowing | made inside |
|---|---|---|---|---|---|---|---|
| Last Fist | 13 | 32 | 5576 | 4 | 1107 | 5 | 0 |
| Bloomhost | 30 | 32 | 5043 | 142 | 2049 | 344 | 661 |
| Axiarchs | 64 | 31 | 2889 | 134 | 505 | 0 | 1344 |

The AI on The Citadel (totals over all matches):

| faction | attack lane picks N / centre / S | gate sieges | infiltration groups | Vault rushes after a breach |
|---|---|---|---|---|
| Last Fist | 776 / 727 / 248 | 44 | 261 | 28 |
| Bloomhost | 324 / 1042 / 85 | 3 | 417 | 22 |
| Axiarchs | 502 / 854 / 265 | 2 | 112 | 32 |
