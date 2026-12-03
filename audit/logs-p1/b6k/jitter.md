# Batch 6k: unit body jitter

10 seeds a scene (7001-7010); per settled unit (finished moving, or attacking in place). Speed in screen px/s (u, v × DY). Reversals: a tick's displacement (≥ 0.02 px) turning back on the last one. Causes: reversal shares push/push (a push undone by the next: overcorrection), walk back (own steering against the last push), other; push share: of all settled movement, the share from the body pass; shared spots: settled units whose destination lies inside another's body; touching / stacked: pairs of settled units closer than their bodies / half their bodies (summed over the half-second samples); melee touching: of those, melee attackers of one target.

| scene | b6k | units | reversals /s | speed px/s | facing flips /s (attacking / idle) | push/push | walk back | other | push share | shared spots | touching | stacked | melee touching |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| marines | off | 38 | 0.014 | 0.01 | 0.000 (0.000 / 0.000) | 22% | 36% | 42% | 32% | 0% | 332 | 0 | 0 |
| marines | on | 40 | 0.000 | 0.00 | 0.000 (0.000 / 0.000) | 0% | 0% | 0% | 0% | 7% | 408 | 0 | 0 |
| tanks | off | 47 | 3.937 | 1.98 | 0.002 (0.000 / 0.002) | 100% | 0% | 0% | 98% | 0% | 2834 | 0 | 0 |
| tanks | on | 47 | 0.528 | 1.61 | 0.000 (0.000 / 0.000) | 100% | 0% | 0% | 98% | 0% | 3064 | 0 | 0 |
| skit | off | 60 | 33.228 | 38.96 | 0.102 (0.067 / 0.035) | 49% | 40% | 11% | 61% | 0% | 22973 | 6748 | 8403 |
| skit | on | 26 | 0.080 | 0.27 | 0.001 (0.000 / 0.001) | 27% | 37% | 36% | 54% | 0% | 1474 | 120 | 649 |
| hold-2l | off | 30 | 0.863 | 0.54 | 0.107 (0.000 / 0.107) | 25% | 38% | 37% | 59% | 0% | 204 | 0 | 0 |
| hold-2l | on | 30 | 0.039 | 0.14 | 0.003 (0.000 / 0.003) | 27% | 11% | 11% | 47% | 3% | 226 | 0 | 0 |
| hold-3l | off | 30 | 0.463 | 0.18 | 0.021 (0.000 / 0.021) | 12% | 28% | 29% | 47% | 0% | 132 | 0 | 0 |
| hold-3l | on | 30 | 0.000 | 0.01 | 0.000 (0.000 / 0.000) | 0% | 0% | 0% | 22% | 0% | 171 | 0 | 0 |
| rally | off | 20 | 23.713 | 6.82 | 1.114 (0.000 / 1.114) | 3% | 51% | 46% | 47% | 30% | 742 | 0 | 0 |
| rally | on | 20 | 0.039 | 0.12 | 0.000 (0.000 / 0.000) | 27% | 7% | 6% | 41% | 30% | 775 | 0 | 0 |
| rally-p | off | 20 | 3.705 | 1.08 | 0.101 (0.000 / 0.101) | 29% | 41% | 30% | 60% | 2% | 464 | 0 | 0 |
| rally-p | on | 20 | 0.034 | 0.26 | 0.002 (0.000 / 0.002) | 17% | 8% | 15% | 89% | 11% | 569 | 0 | 0 |

## Change with b6k on (per settled unit)

| scene | reversals /s off → on | change | facing flips /s off → on | change | speed px/s off → on |
|---|---|---|---|---|---|
| marines | 0.014 → 0.000 | -100% | 0.000 → 0.000 | -100% | 0.01 → 0.00 |
| tanks | 3.937 → 0.528 | -87% | 0.002 → 0.000 | -100% | 1.98 → 1.61 |
| skit | 33.228 → 0.080 | -100% | 0.102 → 0.001 | -99% | 38.96 → 0.27 |
| hold-2l | 0.863 → 0.039 | -95% | 0.107 → 0.003 | -97% | 0.54 → 0.14 |
| hold-3l | 0.463 → 0.000 | -100% | 0.021 → 0.000 | -99% | 0.18 → 0.01 |
| rally | 23.713 → 0.039 | -100% | 1.114 → 0.000 | -100% | 6.82 → 0.12 |
| rally-p | 3.705 → 0.034 | -99% | 0.101 → 0.002 | -98% | 1.08 → 0.26 |
