# Batch 8a (v3.19), Part A: retired tests

Every test (or half of a test) removed when the eight switches 7b2, 7c, 7d, 7e, 7f, 7f2, 7g and 7h became permanent. A test went
when it only checked switch-off behaviour, or held a switch off and already had a counterpart with every switch on.

## Fingerprint sets
- FP_V308, 309, 310, 311, 313, 314, 316 and 317 (tests/determinism.test.js): they replayed switch-off builds that no longer exist.
  FP_V318 (seven matches: Classic, Two-Lane, Rift Canyon, Shattered Isles, The Citadel, Dust Basin, Frontier) is the baseline.

## Switch and Test Range toggle checks
- "switch off" tests: rework-7b2 (2), 7c, 7e, 7f, 7g; the off halves in rework-7d, 7h, 7f2, and in the map-select tests of 7c, 7d,
  7e and 7f; the Node Types page with 7e off; the toggle checks in the 7c, 7d, 7e, 7g and 7h browser tests.
  Still covered: every map is listed with its card and playable (each map's own tests); the Test Range's event previews.

## Old meteor and rockfall numbers (50 + 8%, 40 + 12%)
- rework-7b (2), rework-7b2 (2), rework-7c (2), rework-7b2-ui (whole file).
  Still covered: rework-7d (35% of health and of shields, 70% for a giant one, HQs untouched) and rework-7c's rockfall test.

## The old Purification Beam (along the lane, on explored ground)
- ax-abilities (2), the off halves in rework-7f2.
  Still covered: rework-7f2 (4): any spot in view, the drag, damage and size, a shielded and an exposed HQ, the AI's aim.

## The Citadel's Gun at its old reach (200)
- rework-7e's gate half (the Vault half stays). Still covered: rework-7f2 (1).

## Open-map traffic and AI with a later batch held off
- rework-7f: 30 units into the crater; shared paths; attack-move, Retreat and Hold. rework-7f2: the ramp column; meeting an army at a
  choke; the flank; the Boomer's raid. rework-7g: water and buildings; the crowd scene; expansion by personality.
  Still covered: the counterparts in rework-7f2, rework-7g and rework-7h (every switch on). Two were added for this: the flank and
  "water never damages buildings" (rework-7h).

## Tests changed because their scene held 7d off
- rework-7c now plays Rift Canyon v2: passages two cells wide at 75% speed; the AI's "clear the rubble" case uses the middle pile with
  one passage buried (a pile on a v2 choke leaves one cell open, so units walk past it).
- rework-7h's mirrored-path test now clears the shared-path cache before each search, so all its queries count.
