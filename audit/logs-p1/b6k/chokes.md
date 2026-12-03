# Batch 6k: unit bodies in chokes, and their cost (b6k off and on)

## Chokes (30 mixed units, one move order, 30 s; 3 seeds, 4001-4003)

| map | b6k | arrived | stuck | still on the way |
|---|---|---|---|---|
| classic | off | 29 / 30 / 29 | 0 / 0 / 0 | 1 / 0 / 1 |
| classic | on | 30 / 30 / 30 | 0 / 0 / 0 | 0 / 0 / 0 |
| twolane | off | 27 / 29 / 29 | 0 / 0 / 0 | 3 / 1 / 1 |
| twolane | on | 28 / 28 / 28 | 0 / 0 / 0 | 2 / 2 / 2 |
| threelane | off | 29 / 29 / 29 | 0 / 0 / 0 | 1 / 1 / 1 |
| threelane | on | 30 / 29 / 30 | 0 / 0 / 0 | 0 / 1 / 0 |

## SIM time per tick, heavy scene (60 Skitterlings + 30 Mites vs 40 Last Fist units), 5 runs each

Whole tick over 20 s of fighting, and the body pass alone (200 calls on the state reached, dt 0: every pair checked, nothing moved).

| bodies | b6k | ms per tick, each run | median | body pass alone, ms (median) | units left |
|---|---|---|---|---|---|
| off | off | 0.761, 0.815, 0.804, 0.861, 0.742 | 0.804 | - | 27, 23, 26, 23, 23 |
| on | off | 0.466, 0.427, 0.483, 0.459, 0.420 | 0.459 | 0.087 | 40, 40, 40, 40, 40 |
| on | on | 0.742, 0.620, 0.712, 0.771, 0.602 | 0.712 | 0.090 | 40, 40, 40, 40, 40 |

The same scene with every unit unkillable (the same 130 units in every run, the whole 20 s):

| bodies | b6k | ms per tick, each run | median | body pass alone, ms (median) |
|---|---|---|---|---|
| off | off | 3.997, 3.590, 4.006, 3.759, 3.457 | 3.759 | - |
| on | off | 6.736, 6.946, 6.713, 6.428, 5.413 | 6.713 | 2.886 |
| on | on | 7.733, 8.743, 8.917, 7.970, 7.497 | 7.970 | 2.986 |

Unkillable: bodies on (b6k off) 78.6% vs bodies off; b6k on 112.0% vs bodies off (6h target: no more than +25%), 18.7% vs b6k off.

Whole tick: bodies on (b6k off) -42.9% vs bodies off; b6k on -11.5% vs bodies off, 55.1% vs b6k off. Body pass alone (slots6k runs after it, timed in the whole tick): 0.087 ms (b6k off), 0.090 ms (b6k on); 11.2% of a bodies-off tick (6h target: the bodies cost no more than +25%).
