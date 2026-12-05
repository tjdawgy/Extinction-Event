# Batch 7b2 report (v3.09)

## Missed bars (read first)
- **Axiarchs on Classic: 67%** (bar 65%). Down from 72%. The 95% range is 50-80%, so the bar sits inside the noise. Best guess: Last Fist is still weak on Classic (33%, the same as in v3.07 and v3.08). Suggested next: look at Last Fist on Classic before cutting the Axiarchs again, or take the Bastion down a step.
- **Last Fist takes 56% of hazard losses** (bar 45%; it was 80%). Meteors are the only hazard that kills anything, and Last Fist has the most cheap infantry standing under them. Suggested next: make meteors 40 + 12% of max health, so big units pay more and cheap ones less.
- **Test-speed goals not met:** `npm test` takes 14m54s (goal: 2 min) and `npm run test:slow` takes 46m13s (goal: 20 min). See section 3.

## 1. Part A: switches made permanent (no gameplay change)
- Every REWORK switch from batch 2a to 7b is now permanent, and the old code paths are gone.
- **FP_V308 proof:**
  - The two fingerprint matches reproduce FP_V308 exactly.
  - 31 of 31 self-play matches and 3 of 3 Test Range fights are identical to v3.08's build (audit/sim/identity7b2.js).
  - A v3.08 save and its settings still load.
- Game file size: 1,916,261 bytes before, 1,889,780 bytes now (28 KB smaller).

## 2. Retired tests (full list: audit/logs-p1/b7b2/retired-tests.md)

| group | what went | what still covers it |
|---|---|---|
| Old fingerprints | 27 replays of switch-off builds | FP_V308 and FP_V309 |
| Slow suite | 13 files became 8: switch-off copies and duplicates | the every-switch-on copies (Three-Lane, Two-Lane AI, 30:00 limit, Axiarch paths, ai-stats with today's units) |
| v3.07 building storm | schedule, burn, repair and tie-break tests | the batch 7b event tests and the 30:00 Draw test |
| Replaced mechanics | 52 named checks of old unit rules (old rally, old regen, old prices and similar) | each reworked unit's own test file, which tests the current rules |
| Test Range switch rows | rows for switches that no longer exist | the one live row (Batch 7b2) has a browser test |

I restored five checks after the retirement had thinned them, all now on today's rules: the fog siege, the Bastion barrier, brood on Hold, Orbital Strike damage and Mass Warp selection.

## 3. Test times

| suite | v3.08 | v3.09 |
|---|---|---|
| npm test | 976 tests, 25m30s | 762 tests, 14m54s |
| npm run test:slow | over 60 min | 16 tests, 46m13s |

- What's eating the time in the fast suite: about 55 minutes of work spread over 4 cores. The tutorial test alone takes 6-12 minutes.
- What's eating the time in the slow suite: spawn-balance (300 full matches, about 46 min) and ai-stats (about 37 min). Hitting the goal would mean playing fewer matches, which weakens the checks, and that isn't allowed.

## 4. Part B: the new switch `REWORK.b7b2` (on by default, Test Range "Batch 7b2 fixes")
- **B1:** meteors skip shields and deal 50 + 8% of max health straight to health. The big meteor uses the same formula over its bigger area.
  - Test: a Lancer with full shields keeps all 110 shields and drops from 150 to 88 health.
- **B2:** Lancer damage goes from 14 to 12 (−14%). Diagnosis from 7b's logs (72 Axiarch games on Classic and Three-Lane):
  - Economy and tech timing are about equal in their wins and losses. What differs is how hard the army hits.
  - The Lancer gives the most damage for its cost (297 per 100 spent; Bastion 233, Marksman 153, Shardling 101).
  - It does twice as much in wins as in losses (424 vs 193), while making up the same share of spending in both.
- With the switch off, the game plays exactly like v3.08 (FP_V308). FP_V309 is recorded with it on.

## 5. Self-play (162 Hard vs Hard, everything on, one run, no tuning)

| faction | win rate (95% range) | v3.08 |
|---|---|---|
| Last Fist | 44% (35-53) | 44% |
| Bloomhost | 47% (38-57) | 42% |
| Axiarchs | 54% (44-63) | 61% |

| map | Last Fist | Bloomhost | Axiarchs | draws | median length |
|---|---|---|---|---|---|
| Classic | 33% | 44% | 67% | 2 | 9:39 |
| Two-Lane | 56% | 50% | 36% | 3 | 17:19 |
| Three-Lane | 42% | 47% | 58% | 1 | 19:15 |

- **Matchups** (first faction's win rate): Last Fist vs Bloomhost 43%, Last Fist vs Axiarchs 44%, Bloomhost vs Axiarchs 43%.
- **Personalities:** Boomer 48%, Economist 55%, Turtle 42%.
- **Draws:** 6 (bar: at most 14).

**Hazard losses (by value):**
- By faction: Last Fist 7,670 (56%), Bloomhost 5,798 (42%), Axiarchs 330 (2%).
- By hazard: meteors 13,363, lava 435 (all Bloomhost), flood 0.

The full tables are in audit/logs-p1/selfplay7b2-final/report7b2.md.

## 6. Tests run
- `npm test`: 762 of 762 passed, on a clean tree.
- `npm run test:slow`: 16 of 16 passed, on a clean tree.
- Three failures came up along the way, and all are fixed:
  - Two 7b meteor tests checked v3.08's numbers. This is an intended effect of the new switch: those checks now run with the switch off, with new switch-on versions added.
  - One 6k choke test failed under load. This was seed variance: 20 of 20 reruns passed, and the test now uses a fixed seed.

## Flags
- The two missed bars above.
- The Test Range prints the "Rework switches" label below its single switch, which looks a little odd. It's cosmetic.

## Not verified
- No new matches were run beyond the one self-play.
- The suggested meteor and Classic changes are untested.

## Check on a real iPhone
- The Test Range's switch row.
- Nothing else new appears on screen.
