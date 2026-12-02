# Batch 6k: unit body jitter

10 seeds a scene (7001-7010); per settled unit (finished moving, or attacking in place). Speed in screen px/s (u, v × DY). Reversals: a tick's displacement (≥ 0.02 px) turning back on the last one. Causes: reversal shares push/push (a push undone by the next: overcorrection), walk back (own steering against the last push), other; push share: of all settled movement, the share from the body pass; shared spots: settled units whose destination lies inside another's body; touching / stacked: pairs of settled units closer than their bodies / half their bodies (summed over the half-second samples); melee touching: of those, melee attackers of one target.

| scene | b6k | units | reversals /s | speed px/s | facing flips /s (attacking / idle) | push/push | walk back | other | push share | shared spots | touching | stacked | melee touching |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| marines | off | 38 | 0.014 | 0.01 | 0.000 (0.000 / 0.000) | 22% | 36% | 42% | 32% | 0% | 332 | 0 | 0 |
| tanks | off | 47 | 3.937 | 1.98 | 0.002 (0.000 / 0.002) | 100% | 0% | 0% | 98% | 0% | 2834 | 0 | 0 |
| skit | off | 44 | 40.320 | 61.96 | 0.171 (0.171 / 0.000) | 100% | 0% | 0% | 100% | 0% | 8403 | 3153 | 8403 |
| hold-2l | off | 30 | 0.863 | 0.54 | 0.107 (0.000 / 0.107) | 25% | 38% | 37% | 59% | 0% | 204 | 0 | 0 |
| hold-3l | off | 30 | 0.463 | 0.18 | 0.021 (0.000 / 0.021) | 12% | 28% | 29% | 47% | 0% | 132 | 0 | 0 |
| rally | off | 20 | 23.713 | 6.82 | 1.114 (0.000 / 1.114) | 3% | 51% | 46% | 47% | 30% | 742 | 0 | 0 |
| rally-p | off | 20 | 3.705 | 1.08 | 0.101 (0.000 / 0.101) | 29% | 41% | 30% | 60% | 2% | 464 | 0 | 0 |
