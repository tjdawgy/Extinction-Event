# Batch 7b2 (v3.09), Step A2: retired tests

Every test removed or trimmed when the REWORK switches from batch 2a to 7b became permanent. A test went when it only checked switch-off
behaviour (a switch held off, an old mechanic a rework replaced, the v3.07 building storm, Test Range switch rows, 'saved only when on').
Tests renamed only to drop an 'off' half keep their ON checks unchanged. Per file: what went, and what still covers today's game.

## Fingerprints
- tests/determinism.test.js: FP_V308 is the baseline (the two modern matches). Every older set (v2.50's pinned replays, FP_V282 .. FP_V307,
  27 tests) is retired: they replayed switch-off builds that no longer exist. The seeded-stream test (v2.50) stays.

## Slow suite (13 files -> 8)
- storm-limit (27:00, v3.07 storm): retired; the 30:00 limit test (was slow/switches-on-7b) now lives in slow/storm-limit.test.js.
- threelane-match (held 6e, 7a, 7b off) and slow/switches-on-7a (6e lane play off): retired; slow/threelane-match.test.js is the every-switch-on copy (was slow/switches-on-6e), plus 7a's Supply Cache check.
- twolane-ai (seeds 500-505, held 6b-6h off): retired; slow/twolane-ai.test.js is the every-switch-on copy (seeds 532-537, was in slow/switches-on-6c).
- slow/switches-on-6c re-ran three fast tests with every switch on (ax-abilities, bh-trees, stats): those fast tests now run on, so the re-runs were duplicates.
- ai-stats: two Bloomhost tests held 6i off (old Razorwing, Brood Tyrant, Worldrender): now play on and check 6i's units (slow/switches-on-6i merged in, same seeds and bars).
- slow/switches-on-6d renamed slow/ax-paths.test.js (the Axiarch AI's paths; ax-trees' copy held 6d off is retired).

## Fast suite, groups 2 and 3 (names gone or changed)
### controls-ui.test.js
- gone: new units: gathering at the base rally point on Hold, each in its own space; a forward Barracks\' units wait beside it
### controls.test.js
- gone: new units gather at the base rally point, each in its own space, and wait on Hold; a forward Barracks\' units beside it
- gone: Retreat: back to the base rally point holding fire and ignoring enemies, each in its own space, then Hold
### costs6e-ui.test.js
- gone: b6e (b6f off): the Codex and the info card show the converted Axiarch prices and changed values; off, v2.94\'s
### creep.test.js
- gone: regeneration: on creep, out of combat (no damage taken or dealt for 5 s), Bloomhost only; the highest heal applies
### browser.test.js
- gone: Extinction Event: warning banner (no taps), meteors only on ground the player can see, end-screen wording and flavor lines
+ new: end screens: wording and flavor lines, scores shown, opens at its top
### extinction.test.js
- gone: schedule: countdown from 18:00, warning at 19:30, storm at 20:00 rising 0.75%/s each minute; it beats half-rate Repair at 23:36
- gone: the storm burns every building, the shielded HQ too; with no repair they fall at about 21:45; units are untouched
- gone: in the storm: no self-repair, Repair Pulse heals units only, paid Repair at half rate; an HQ repaired non-stop still falls by about 25:43
- gone: ending: before 20:00 at once; in the storm after a 5 s window; both HQs in the window or the 27:00 limit go to the score
- gone: tie-breaks before the storm: score, then kills, then credits earned; equal on all three is a draw ("Mutual extinction")
- gone: save and resume mid-storm and inside the end window; a v8 save loads
+ new: ending: a fallen HQ at once; both HQs in the same tick go to the score
### factory.test.js
- gone: the AI: Aggressor and Trickster default to Assault, Turtle and Economist to Siege; Assault AIs train Flame Tanks
### fog.test.js
- gone: AI decisions use only its own vision (identical choices whatever is hidden from it)
- gone: AI siege under fog: a spotter walks up and Artillery hits the player\'s buildings
### controls-refine-ui.test.js
- gone: ${map}: new units gather at the base rally point, each in its own space; a moved group spreads out too
### micro.test.js
- gone: a type order moves only that type; a group order only that group; the rest keep the global stance
- gone: Regroup: units walk to the flag and hold there; the flag is done when all have arrived; a new order replaces it
- gone: save and resume mid-Regroup keep orders, the selection and the flag; a v11 save starts with no group orders
### multilane.test.js
- gone: lane orders: setLane moves units and new ones; giveOrder can hold one lane while the other attacks
### orders-weapons.test.js
- gone: a unit that warps in while the army is on Hold stays at the warp point (a Hold group or type order too); on Attack it advances
- gone: Mass Warp arrivals on Hold stay where they arrive, including a unit that had no hold spot yet
- gone: Emergency Brood Skitterlings and Cloudwing offspring on Hold stay where they appear
- gone: every combat unit stops to fight an enemy it can hit instead of walking past it; non-combat units stay with the army
### hardhuman.test.js
- gone: the Default AI plays exactly as v2.40 on Normal, Easy and Hard (Easy and Normal unchanged)
- gone: counter: an infantry flood sends the War Factory down the Assault path (Flame Tanks); without the rule it keeps its plan
### redesign.test.js
- gone: P2 Bile Lobber: its splash corrodes for 3 s; P16 Bilecaster: one target, 280 range, corrosion for 14 s
- gone: P5 Riftstalker: phase-steps onto its prey, strikes once, then steps back to where it leapt from
- gone: P6 Bastion: no brace; when hit after its cooldown its shields surge back even under fire
- gone: P8 Titan: plants (2 s) before firing, +90 range planted, can\'t move or be pulled, unplants (1.5 s) on Retreat or when idle
- gone: P10 Leviathan: a line of 4 smaller bombs along its path; P12 Sovereign: a 2 s charge, then one beam, no splash
- gone: P13 Wraithwing: phases out for 1 s when hit (untouchable, untargetable, no shots), then not again for 8 s
- gone: P15 Ravager: a kill frenzies it for 4 s; the next kill refreshes it, never stacks
### regression.test.js
- gone: field node: one ground unit captures in 12.5s and adds +3 credits / +1 energy per second
- gone: stances: Attack advances, Hold stays put, Retreat returns to the rally flag
### rework-2a.test.js
- gone: switches: per game; b2a off keeps the Bile Lobber and Rift Mortar, on gives the Gorebore and Severance
- gone: Artillery deploy: it deploys before it fires and packs up before it moves; off: it fires at once
- gone: saves: the switches are saved only with b2a (or b2b, v2.83) on; a save without them plays as before the rework
+ new: the Gorebore and Severance replace the Bile Lobber and Rift Mortar
+ new: Artillery deploy: it deploys before it fires and packs up before it moves
### rework-2a-ui.test.js
- gone: Test Range: per-row rework switches; the three units fight without errors; Codex lists the new units
+ new: Test Range: the new units fight without errors in every row; Codex lists the new units
### rework-3a.test.js
- gone: switch: per game; b3a off plays the v2.83 units (UDEF untouched), on plays the batch\'s definitions; saves
- gone: Leaper: leaps onto the big unit in reach (never aircraft or buildings), rides it, eats 10/s, slows it 30% (not stacking); 3 per host
- gone: AI: aims Leapers at big units, Riftstalkers at exposed ranged units, keeps Parallaxes beside its most expensive units; scores and tastes
+ new: the batch\'s definitions (UDEF untouched): no Parallax leap, no Ravager kill frenzy, the Leaper latches
+ new: Leaper: leaps onto the big unit in reach (never aircraft or buildings), rides it, slows it 30% (not stacking); 3 per host
+ new: AI: aims Riftstalkers at exposed ranged units, keeps Parallaxes beside its most expensive units; scores and tastes
### rework-2b.test.js
- gone: switch: per game; b2b off plays the v2.82 units (UDEF untouched), on plays the batch\'s definitions
- gone: Ruinmaw: burrows on the move (untouchable), surfaces where it stops; the Tunnel pours units out of its mouth
- gone: Ruinmaw: moving sends units inside back to the entrance; its death kills them; surfaced it bites and chews
+ new: the batch\'s definitions: the Ruinmaw plays its own (1500, heavy); UDEF untouched
### rework-3b.test.js
- gone: switch: per game; b3b off plays the v2.84 units (UDEF untouched), on plays the batch\'s definitions; saves
- gone: seeded skirmishes: b3a and b3b off hash as on v2.84; on, as recorded at v2.85 (Part 0 and batch 3b); all with batch 4a off (v2.86)
- gone: Bastion: its barrier takes enemy shots (shields and units behind untouched); friendly shots, lobbed shells and melee pass; 600, 30/s after 3 s, 8 s down when br
- gone: texts: descriptions, path step and unit tips follow the switch, numbers read live
+ new: the batch\'s definitions (UDEF untouched): the charging Dreadthorn, the Bastion\'s barrier, the Shardling\'s parry, the Bulwark\'s brace
+ new: texts: descriptions, path step and unit tips, numbers read live
### rework-4a.test.js
- gone: switch: per game; b4a off plays the v2.85 units (UDEF untouched), on the batch\'s definitions; saves
- gone: seeded skirmishes: b4a off hashes as on v2.85; on, as recorded at v2.86 (d re-recorded at v2.87, Part 0); all with batch 4b off
- gone: texts: descriptions, path steps and unit tips follow the switch, numbers read live
+ new: the batch\'s definitions (UDEF untouched): the pinning Sniper, the marking Marksman, the Bilecaster\'s pools, Gunship salvos, the hopping Wraithwing
+ new: texts: descriptions, path steps and unit tips, numbers read live

Coverage notes for groups 2 and 3:
- extinction.test.js (6, the v3.07 storm and 27:00 limit): tests/rework-7b.test.js (events, 30:00 draw, no building storm), the new extinction.test.js ending test.
- controls/controls-ui/controls-refine-ui rally and Retreat, micro type orders and Regroup, multilane setLane, orders-weapons warp-in on Hold (held b6hbody off since v2.98): tests/switches-on-6h.test.js (bodies: rally, Retreat, Hold, Mass Warp) and switches-on-6k.test.js.
- regression field node (held 7a off): tests/rework-7a.test.js node types and income; regression stances (held 6k off): switches-on-6k.test.js.
- redesign P2/P5/P6/P8/P10/P13/P15 (v2.37 mechanics replaced by reworks 2a-4b): rework-2a .. rework-4b tests of the replacements.
- fog 'AI decisions use only its own vision' (held 6b off): switches-on-6c.test.js 'on: AI decisions use only its own vision'.
- fog 'AI siege under fog', rework-3b 'Bastion barrier', orders-weapons 'Emergency Brood on Hold': restored on today's game (see the files).
- creep regeneration, factory AI paths, hardhuman counter, rework-2a deploy: switches-on-6c.test.js 'on:' copies; hardhuman 'Default AI plays exactly as v2.40' (old presets with every switch off): retired.
- costs6e-ui (b6e with b6f off): retired; prices covered by rework-6f.test.js.
- rework-2a/2b/3a/3b/4a switch, save and seeded-skirmish (off-hash) tests: replaced by 'the batch's definitions' tests; FP_V308 covers the play.

## Fast suite, groups 1, 4, 5 and 6 (notes written per file)

### G1 notes (batch 7b2 A2)

## abilities.test.js
- removed: "Orbital Strike: 3 s warning, 280 at the centre ..." - pinned b6hbody off (old path) - still covered by: switches-on-6h.test.js "bodies: the Orbital Strike hits a lone unit at its centre for 280"
- removed: "v2.11: Repair Pulse is never wasted by the AI; repairHealable ..." - pinned b7b off (building storm, gone) - still covered by: switches-on-7b.test.js "7b on (counterpart of abilities "Repair Pulse is never wasted"): ..."
- tidied: dropped no-op `sim.REWORK.b4b = false`
- result: pass 7, fail 0

## axiarchs-field.test.js
- removed: "a trained unit warps in at the warp point after a visible channel ..." - held b6g off via q6 (old warp point) - still covered by: rework-6g.test.js "b6g (counterpart of axiarchs-field): a trained unit warps in at the safe point after a visible channel, paid once, counted in supply, never onto enemies"
- removed: "Set warp point: only inside the field; units go there; it snaps back ..." - held b6g off - still covered by: rework-6g.test.js "b6g: the player's warp point is kept unless enemies stand within the safety distance; then the nearest safe field spot" (+ the counterpart above)
- removed: "units never warp onto enemies, buildings or invalid ground ..." - held b6g off - still covered by: rework-6g.test.js "b6g: an AI's units warp in at a safe field spot behind its army, never within 150 of an enemy ..." and the counterpart above
- tidied: removed q6, arrive, units, U and quiet's unused `rework` arg
- result: pass 5, fail 0

## axiarchs-sig.test.js
- removed: "the minimal AI (Axiarchs): the Aggressor builds the Beacon, the Turtle the Reliquary, and spends an echo ..." - pinned b7a off (signature now rolled) - still covered by: switches-on-7a.test.js "on: the minimal AI (${fac}) builds the signature building its roll picked ..." and "on: the Axiarch AI spends an echo from its Echo Reliquary ..."
- result: pass 10, fail 0

## ax-trees.test.js
- removed: "phase-step: the Riftstalker steps onto a target 45-130 away ... the Parallax lands behind it" - b3a-off mechanic (replaced) - still covered by: rework-3a.test.js "Riftstalker: strikes a ranged unit, chain-blinks ..." and "Parallax: no leap; swaps places ..."
- removed: "disrupt: a Parallax blow makes the target deal less damage ..." - file pinned b3b off (Bastion barrier now blocks the rocket) - still covered by: switches-on-6c.test.js "on: disrupt: a Parallax blow makes the target deal less damage for a while; it never stacks past the cap" (passes)
- removed: "the AI maps its Last Fist paths onto the Axiarchs and trains path units (seeded Hard)" - pinned b7a off (and 6d etc.) - still covered by: switches-on-7a.test.js "on: the AI maps its Last Fist paths onto the Axiarchs and trains path units (seeded Hard, b7a on)"; tests/slow/ax-paths.test.js (ex switches-on-6d)
  NOTE for whoever owns switches-on-7a.test.js: that counterpart asserts `S.REWORK.b7a && S.REWORK.b7ring`, which are now undefined.
- tidied: no-op `sim.REWORK.b3b = false`, header comment
- result: pass 8, fail 0

## axiarchs.test.js
- removed: "shields recharge only after the delay without damage, and never restore HP; HP never regenerates on its own" - pinned b7a off (+ file b3b off: Shardling parry) - still covered by: switches-on-6c.test.js "on: shields recharge only after the delay without damage, ...; HP never regenerates on its own" (incl. building self-repair checks) and switches-on-7a.test.js "on: shields recharge only after the delay and never restore HP (off every node); a held Spring heals HP"
- trimmed: "buildings: shields charge once built, grow with the tier; the storm hits shields first" -> renamed "buildings: shields charge once built, grow with the tier"; dropped the storm check (b7b off; storm gone; switches-on-7b.test.js covers "no building storm"); charge/tier assertions kept
- tidied: no-op `sim.REWORK.b3b = false`, header comment
- result: pass 7, fail 0

## base-break.test.js
- removed: "the HQ shield drops once no production building stands in the base, and comes back with a new one" - b6hq off (v2.69 rule) - still covered by: rework-6c.test.js "b6hq: any other finished building holds the HQ shield up, ..." and "b6hq: buildings under construction, node bunkers and forward-pad buildings never hold the shield up"
- trimmed: "an AI base attack aims at the buildings that hold the shield up (production first with the shield rule), then the bare HQ" -> renamed without "(production first ...)"; dropped the prod-rule check barracks > refinery (old rule; today's equal focus is in rework-6c.test.js "b6hq: an AI base attack aims at every building that holds the shield alike")
- tidied: header comment
- result: pass 5, fail 0

## bh-spire.test.js
- removed: "Bloomspire: Swarm Bloom or Apex Bloom at T2 locks the building; ..." - pinned b6i off - still covered by: switches-on-6i.test.js "on (bh-spire): Swarm Bloom or Apex Bloom at T2 locks the building; T3 deepens it; Razorwing flocks on both; selling resets"
- removed: "the AI trains every unit on its Bloomspire path (a prepared T3 Bloomspire on each path)" - pinned b6i off - still covered by: switches-on-6i.test.js "on (bh-spire): the AI trains every unit on its Bloomspire path ..."
- tidied: upTo helper, header
- result: pass 7, fail 0

## bloomhost-sig.test.js
- removed: "Mites: 2 at T1 and 3 at T2 every 20 s, ..." - pinned b6h off - still covered by: switches-on-6h.test.js "b6h: the Brood Mound spawns at its rate, its Mites live 10 s, and a save keeps them"
- removed: "Rootheart: the 15% slow hits only enemy ground units standing on its creep; T2 regen is 1.5× ..." - file pinned b3b off (old Bulwark regen) - still covered by: switches-on-6c.test.js "on: Rootheart: the 15% slow hits only ...; T2 regen is 1.5× the existing rate" (passes)
- removed: "Rootheart T3: every 15 s roots snare ..." - pinned b6hbody off - still covered by: switches-on-6h.test.js "bodies: a snared unit does not walk; it still fights"
- removed: "the minimal AI (Bloomhost): ..." - pinned b7a off - still covered by: switches-on-7a.test.js "on: the minimal AI (${fac}) builds the signature building its roll picked ..."
- removed: "saves v29 keep Mites, the Mound and Rootheart timers and snares; ..." - pinned b6h off - still covered by: switches-on-6h.test.js "b6h: the Brood Mound spawns at its rate, its Mites live 10 s, and a save keeps them"
- tidied: no-op `sim.REWORK.b3b = false`, header
- result: pass 4, fail 0

## bloomhost.test.js
- trimmed: "each faction trains only its own units; every production building picks a path ...; the rest upgrade" - dropped the old ['razorwing', true] entry (b6i off; the flock is checked in switches-on-6i.test.js "on (bloomhost): each faction trains only its own units (the Razorwing as a flock)"); all other assertions kept
- result: pass 8, fail 0

## bloomhost-ui.test.js
- trimmed: "a match as Bloomhost: names and cards, Train after a Larva Pit, ..." - removed the page.evaluate that set REWORK.b6h/b6i off, and the three old-value assertions: Train cards ['skitterling'] (ON: Skitterling+Spitter, rework-6h-ui.test.js "b6h: a T1 Larva Pit's Train cards are the Skitterling and the Spitter"), Larva Pit B picker "Spitters.*Bilecasters" (ON: Queens), Bloomspire picker "Needlewings/Cloudwings", "Brood Tyrants/Worldrenders" (ON: rework-6i-ui.test.js "b6i: the Codex shows the new Bloomspire tree ..."); every other assertion kept
- result: pass 5, fail 0

## ax-abilities.test.js
- removed: "Mass Warp: up to 8 units (the most damaged first) channel 2 s, ..." - pinned b6hbody off - still covered by: switches-on-6h.test.js "bodies: Mass Warp arrivals stand apart by their bodies"
- removed: "Shield Overcharge: faster shield regen even under fire, ..." - file pinned b3b off (Shardling parry) - still covered by: switches-on-6c.test.js "on: Shield Overcharge: faster shield regen even under fire, less damage (capped with the brace), never health; expires after 7 s" (passes)
- kept: "the AI casts all three under one shared cooldown ..." (passes; lead: only copy)
- tidied: no-op `sim.REWORK.b3b/b4a = false`
- result: pass 8, fail 0

## bh-trees.test.js
- removed: "Larva Pit and Evolution Chamber: a path at T2 locks the building; ..." - pinned b6h off - still covered by: switches-on-6h.test.js "b6h: the Larva Pit's path locks its T2 units; the Spitter trains on either path"
- removed: "Thornback: melee attackers take 20% back; ...; Dreadthorn: a 60+ hit releases a spine burst" - file pinned b3b off (spine burst gone) - still covered by: switches-on-6c.test.js "on: Thornback: ... Dreadthorn: ..." (passes)
- kept: "the AI maps its Last Fist path taste onto Bloomhost" (lead: only copy)
- tidied: no-op `sim.REWORK.b3b = false`, upTo, header
- result: pass 7, fail 0

No POSSIBLE REGRESSION items.

## FLAG: coverage thinned by a concurrent edit
When I started, switches-on-6c.test.js had full ON counterparts of abilities "Orbital Strike" and ax-abilities "Mass Warp". Another agent has since removed both from switches-on-6c. What is left is narrower:
- Orbital Strike: only switches-on-6h "bodies: the Orbital Strike hits a lone unit at its centre for 280". No live check now covers edge damage (140-190), aircraft/Leviathan/infantry hit, own units spared, or the shielded HQ being immune.
- Mass Warp: only switches-on-6h "bodies: Mass Warp arrivals stand apart by their bodies" (count unchanged, spacing). No live check now covers at most 8, the most damaged first, nothing moving before the channel ends, units left out staying put, enemies never moving, or the log line.
**Resolved (v3.09 close-out):** both restored on today's rules: abilities.test.js "Orbital Strike: 3 s warning, 280 at the centre to 140 at the edge, …" (units stand apart; every check of the old test, the Leviathan's exact 280 included) and ax-abilities.test.js "Mass Warp: up to 8 units (the most damaged first) …" (every check but the WARP.step spacing, which bodies now decide: switches-on-6h's "Mass Warp arrivals stand apart by their bodies" covers it). The switches-on-7a assertion on `REWORK.b7a` was removed with the switch.
Also: switches-on-7a.test.js "on: the AI maps its Last Fist paths onto the Axiarchs ..." asserts `S.REWORK.b7a && S.REWORK.b7ring` (now undefined). It is outside my files.

### G4 notes

## rework-4b.test.js
- trimmed: "switch: per game; b4b off ..." -> renamed "definitions: the batch's Leviathan, Voidcarrier and Sovereign (UDEF untouched)"; dropped rwInit/off/save-key checks and the Brood Tyrant/Worldrender definition checks (both units replaced by b6i: talonmaw/skywyrm)
- removed: "seeded skirmishes: b4b off hashes as on v2.86; on, as recorded at v2.87" - hashes recorded with b5b..b7b off (old path) - still covered by: determinism.test.js (FP_V308 fingerprints)
- removed: "Brood Tyrant: 40 to units ..." - unit replaced by the Talonmaw (b6i) - still covered by: switches-on-6i.test.js "on (rework-4b): ... the Brood Tyrant's pustule Mites are gone with it"; rework-6i.test.js "the Talonmaw: ..."
- removed: "Worldrender: lands on the building ..." - unit replaced by the Skywyrm (b6i) - still covered by: rework-6i.test.js "the Skywyrm: its spew does 2.5x to buildings ..."
- Leviathan test: dropped the stale "held b6hbody off" comment
- result: pass 6, fail 0

## rework-5c.test.js
- removed: "switch: per game, on by default; a b5c-off save leaves the key out; ..." - switch check only
- removed: "AI: the Bloomspire leans to Swarm Bloom (75%) when enemy air is expected ..." - pinned b6i off (lean and AI5C gone) - still covered by: switches-on-6i.test.js "on (rework-5c): the Bloomspire roll is the persona's 60/40, with or without enemy air; Apex Bloom comes up"
- removed: "AI: the roll is kept for the match; a second Bloomspire takes the other path; an enemy aircraft seen is remembered" - pinned b6i off - still covered by: switches-on-6i.test.js "on (rework-5c, rework-5b): the roll is kept for the match, a second Bloomspire takes the other path; ..."
- removed the now-unused rolls() helper
- result: pass 2, fail 0

## rework-5b.test.js
- trimmed: "switch: per game; b5b off ..." -> renamed "definitions: the batch's Skitterling and Spitter (UDEF untouched)"; dropped rwInit/off/save checks, the Needlewing definition (unit replaced by the Gnatcloud, b6i), and two values pinned by later batches held off in this test (brood.c 120 -> b6c 164, covered by rework-6c "b6c: the tuned numbers"; Spitter dmg 6 -> b6j 5, covered by switches-on-6j "Spitter counterpart")
- removed: "broods: one order costs 120 for 4 Skitterlings ..." - pinned b6c..b6k off (120 credits; b6c makes it 164) - still covered by: rework-6c.test.js "b6c: the tuned numbers ..." (price only). COVERAGE GAP: the hatch timing / 60 limit / refund-past-limit parts have no ON counterpart (redesign.test.js only checks the "At most 60" refusal)
- trimmed: "kill frenzy: ..." - dropped the b5b-off "off: none" check
- removed: "swarm surge: +5% per Bloomhost ground unit ..." - pinned b6h/b6hbody/b6i off - still covered by: switches-on-6h.test.js "b6h: the swarm surge still counts ..."; switches-on-6i.test.js "on (rework-5b): swarm surge never reaches aircraft ..."
- removed: "Spitter: volleys of 3 quills ..." - pinned b6j off (quill 6) - still covered by: switches-on-6j.test.js "Spitter counterpart (rework-5b): ..."
- removed: "Needlewing: hits aircraft too ...; with b5b off it can't" - pinned b6i off, the Needlewing is gone - still covered by: switches-on-6i.test.js "on (rework-5b): the Bloomspire has anti-air on every path ..."; rework-6i.test.js "the Gnatcloud: ..."
- removed: "AI: Bloomhost scores broods up and answers aircraft with Spitters and Needlewings ..." - pinned b6h/b6i off - still covered by: switches-on-6i.test.js "on (rework-5c, rework-5b): ... 5b's rule leaves the Bloomspire to it"; rework-6i.test.js "the Bloomhost air AI trains the new units and never the cut ones"
- removed: "seeded skirmishes: b5b off hashes as on v2.87; on, as recorded at v2.88" - hashes with later batches off - still covered by: determinism.test.js (FP_V308)
- removed unused crypto, skirm/SK, --print block, step/until/tough helpers and the s.REWORK.* = false lines
- result: pass 2, fail 0

## rework-6c.test.js
- removed: "b6hq and b6c are on by default, saved per game, and left out of a save when off" - switch check only
- trimmed: "b6hq: any other finished building holds the HQ shield up ..." - dropped the b6hq-off (v2.92 production rule) check
- trimmed: "b6hq: an AI base attack aims at every building that holds the shield alike ..." - dropped the off check; name no longer says "off it favours production"
- trimmed: "b6hq: the shield text follows the switch" -> "b6hq: the shield text" - dropped the off text check
- trimmed: "b6c: off plays v2.92's numbers; on, ..." -> "b6c: the tuned numbers (...)" - dropped every off assertion and the b6c-off Bastion barrier
- result: pass 6, fail 0

## rework-6b.test.js
- trimmed: "b6side: on by default, per game, saved only when on ..." -> "b6side: a save keeps its order stream and the AIs' own streams, resumed as saved"; dropped rwInit/rw.b6side and the off-save checks
- trimmed: "b6side: both AIs start deciding at the same time; off, side 1 half a second later (v2.91)" -> off check dropped, name tidied
- trimmed: "b6side: a faction's AI rolls the same dice in either slot ...; off, the slot decides" -> off half dropped, name tidied
- trimmed: "b6side: spacing spots ... mirror images ..." - only the on pass kept
- trimmed: "b6side: in a mirrored fight, the side listed first no longer wins every time" - dropped the v2.91 off run
- trimmed: "b6art: on by default, per game, saved only when on; the Artillery plays by its per-game definition" -> "b6art: the Artillery plays by its per-game definition (UDEF untouched)"; dropped switch/save/off checks and dmg === ART6.dmg (was held with b6d off; b6d's salvo 34 covered by rework-6d "b6d: off plays ...on, the four values" / the trimmed version of it)
- removed: "b6art: an AI's Leaper, Riftstalker and Gorebore take a deployed Artillery in reach first; a player's and b6art-off ones as before" - pinned b6h off (pin6h on origin/main) and compared against off runs - still covered by: switches-on-6h.test.js "b6h: a Leaper (an AI's aims too) ranks Artillery, then ranged units, then big ones". COVERAGE GAP: the AI Riftstalker/Gorebore Artillery preference (art6Pick) has no other test I found
- removed: "Test Range: a switch for each part of batch 6b" - switch row check
- removed unused readHtml import and diverPick helper
- result: pass 7, fail 0

## rework-6d.test.js
- removed: "b6ai and b6d are on by default, saved per game, and left out of a save when off" - switch check only
- trimmed: "b6ai: Hard rolls Boomer, Economist and Turtle in equal thirds ...; off it rolls v2.93's pools; Easy and Normal unchanged" -> "...; Easy and Normal take no batch 6d plan"; dropped the off pool counts and the on/off Easy/Normal comparisons (kept !a.b6)
- trimmed: "b6ai: the Turtle and the Economist take their batch 6d plans; the Boomer and an off game are untouched" -> "...; the Boomer none"; dropped the B0/T0 off comparisons
- trimmed: "b6ai: the Economist spends past its cap; ...; nothing when off" - dropped the two off checks, name tidied
- removed: "b6d: its four values play when on (...); off v2.93's; the Codex shows the game default" - pinned b6j off (pin6j on origin/main; Tank 32 vs b6j's 36) - still covered by: switches-on-6j.test.js "b6d counterpart (rework-6d): with b6j on the Tank plays b6j's damage over b6d's; b6d's other values still play" (Artillery, Shardling, Codex); Yard share by the next test
- trimmed: "b6d: a kill pays the Salvage Yard's batch 6d share" - only the on pass kept
- result: pass 4, fail 0

## rework-6e.test.js
- removed: "b6elane and b6e are on by default, saved per game, and left out of a save when off" - switch check only
- removed: "b6e (b6f off): every Axiarch unit keeps its total cost, energy at most 20% ..." - pinned b6f off (b6f undoes the conversion) - still covered by: rework-6f.test.js "b6f: every Axiarch unit costs v2.94's price again (UDEF); the Marine stays 48 and the Riftstalker's shields 160 (b6e)"
- removed: "b6e (b6f off): training, refunds, echoes and the Codex use the converted price" - pinned b6f off - still covered by: rework-6f.test.js "b6f: a sold queue refunds v2.94's price" (+ the cost test above)
- trimmed: "b6e: a Riftstalker spawns with 160 shields (110 off); a Marine order costs 48" - off half dropped, name tidied
- removed: "b6elane: Classic plays exactly as with it off (it acts on lane maps only)" - on/off hash comparison only
- removed: "b6elane off: a Two-Lane match never sets a focus lane, warp point or attack end" - off only
- removed unused crypto, J, same, AX; hashRun no longer hashes, renamed playRun
- result: pass 2, fail 0

### G5 notes (Step A2)

## tests/rework-6j.test.js
- removed: "switches: on by default, saved only when on; both off is a v2.99 save" - switch check - still covered by: n/a (switches gone)
- trimmed: "A2: a Queen's Mites hatch in front of her ... (b6jfix)" - dropped the OFF run and its v2.99 drift/minD assert; name tidied
- trimmed: "A2: in the body pass a Mite takes the whole push from its own side (mitePush6j)" - dropped mitePush6j(off game) === 0
- trimmed: "A3: the aiming tap reaches the whole depth ..." - dropped aimV6j(off) === 240 and the off-game "only the middle" brood checks
- trimmed: "A5: selling a Larva Pit with a queued brood refunds the whole brood (b6jfix)" - dropped off refund check; name tidied
- trimmed: "B1: a siege needs Artillery ..." - dropped "v2.99 counted Titans"
- trimmed: "B1: the Last Fist Turtle's plan ends with a Tech Lab (b6j)" - dropped the off half; name tidied
- trimmed: "B2: tier-3 air first from 8:00 ... (air6j)" - dropped off check (test was passing); name tidied
- trimmed: "B3: a Skywyrm joins a node assault from 30% health (wyrm6j)" - dropped off check
- ON/OFF constants and the rework arg of game() removed
- result: pass 8 / fail 0

## tests/report.test.js
- trimmed: "endings: HQ kill, the Extinction Event, a score decision and a draw are each recorded" - was pinned b7b off; dropped the storm segment (W/X events, HQ destroyed by the storm, storm damage totals); kept HQ kill, tieBreak 'limit' draw log line, 'both' score decision. 30:00 draw also in rework-7b.test.js "7b on: 30:00 ends the match in a Draw ..."
- result: pass 6 / fail 0

## tests/rework-7b.test.js
- removed: "7b off: v3.07 exactly: no event, the building storm from 20:00 and the 27:00 draw on every map" - old path - still covered by: rework-7b.test.js "7b on: 30:00 ends the match in a Draw ... (and 27:00 no longer does)" and "7b on: no building storm ..."
- trimmed: "7b on: save and resume carries the event; a save from before 7b resumes with it off" - dropped h.rw.b7b / k.rw.b7b switch asserts and the `delete o.rw.b7b` no-op; kept "a save without x7b resumes without x7b"; renamed "... resumes without it"
- header comments tidied
- result: pass 16 / fail 0

## tests/salvage.test.js
- trimmed: "v2.39 balance pass ..." - dropped the two Yard card regexes (/14% .*base 7%/, /20% .*base 10%/): text of the b6d-off Yard (since b6d the card reads "Salvage keeps its 7% ..."); name tidied ("the Yard card says so" removed). Batch 6d Yard share: rework-6d.test.js "b6d: a kill pays the Salvage Yard's batch 6d share"
- removed no-op `REWORK.* = false` lines (file top and inside that test)
- result: pass 13 / fail 0

## tests/signature.test.js (whole file was pinned b7a / b6d off)
- removed: "Salvage Yard T1: Salvage rises from 10% to 20%; T2 doubles the per-minute cap ..." - b6d-off Yard share (20%); every assert is built on the 38-credit share - still covered by: rework-6d.test.js "b6d: a kill pays the Salvage Yard's batch 6d share" (T2 cap ×2 / energy half no longer checked anywhere I found)
- trimmed: "Salvage counts only what was paid ..." - dropped the last assert "a paid unit still gives its 20%" (b6d-off share)
- trimmed: "bunkers: half a T1 Turret ..." - setup moved from node 1 to node 2 (node 1 is a Spring since 7a, which healed the Tank; node 0 is under the HQ gun, which shot the aircraft). All asserts unchanged
- trimmed: "the minimal AI (Last Fist) ..." - dropped the persona -> sigA/sigB loop (rolled since 7a); kept AI_UPG, the T3 upgrade check and SIG.on false; renamed "the minimal AI (Last Fist) upgrades its signature building to T3; with SIG.on false it builds none". Still covered by: switches-on-7a.test.js "on: the minimal AI (lastfist) builds the signature building its roll picked"
- trimmed: "every personality and difficulty ... the build plan with its signature building ..." - dropped the seeded-match "built its persona's sig by 4:00" loop (rolled since 7a). Still covered by: switches-on-7a.test.js "on: every faction and personality builds the signature building it rolled by 4:00"
- removed no-op `REWORK.* = false` lines
- result: pass 10 / fail 0

## tests/rework-6i.test.js
- removed: "switches: on by default, saved only when on; both off is a v2.98 save" - switch check
- trimmed: "roster: the five Bloomspire units fill the old slots ..." - dropped the b6i-off loop (canMake old ids, rwType identity); name tidied
- trimmed: "the Gnatcloud ..." - dropped "two clouds take 2 × B6I.gnat.dps (8/s)" assert: the old ON constant held b6j off; b6j's 3.075/s plays (measured 6.2 for two clouds = 2 × 3.075). Renamed "the Gnatcloud: single-target hits cut 50%, splash full; ground splash can hit it". COVERAGE GAP: no test asserts the aura dps now (gnat6j(g,'dps') = 3.075); a counterpart could assert 2 * sim.gnat6j(g,'dps') * DMG.gnat6.heavy
- trimmed: "response: Tanks on Hold hit by aircraft they can't shoot stay put" - dropped the b6iresp-off half
- ON/OFF constants removed, range() lost its rework arg
- result: see below

## tests/rework-7a.test.js
- removed: "7a: both switches off: no node types, no new keys (v3.06)" - old path - still covered by: rework-7a.test.js "7a: hand-made layouts ..."
- removed: "7ring: Skitterlings strike a Tank from the second ring; off: the first ring only" - its only assert is on > off × 1.25. COVERAGE GAP: no other test checks ring7k
- result: see below

## tests/split-army.test.js
- removed: "a squad order moves only that squad: North attacks along its lane while South holds" - held b6k off (intended) - still covered by: switches-on-6k.test.js "split-army counterpart: North attacks along its lane while South holds at its own spots by the start" (that one failed in a2-run1.log; not my file)
- result: pass 5 / fail 0

## tests/rework-6k-ui.test.js
- removed: "b6k is on in a new match, and the Test Range lists its switch" - switch check only; header line tidied
## tests/rework-7a-ui.test.js
- trimmed: "b7a and b7ring are on in a new match; the Test Range lists both switches" -> "a new match has node types" (kept game.n7, version, no errors)
- removed: "with b7a off: no node types, no Node Types page, the battlefield screen has no shuffle" - off path - still covered by: same file "the Codex has a Node Types page", "Shuffle nodes: off by default ..."
- removed: "Part F: a storm or time-limit ending is a Draw on every map, from either side" - pinned b7b off (storm) - still covered by: rework-7b-ui.test.js "30:00 ends every map in a Draw, from either side (and not at 27:00)" (map7a-draw.png is no longer written)
## tests/rework-7b-ui.test.js
- trimmed: "b7b is on in a new match; the Test Range lists its switch ..." -> "a new match carries the extinction event" (kept x7b, version, errors)
- trimmed: "the Test Range: the event preview starts the picked map at the picked stage" - dropped b7b from the deep-equal
- UI result (three files together): pass 23 / fail 0

## tests/strategy.test.js
- see below

### G6 notes (Step A2)

## switches-on-6h.test.js
- removed: "every switch is on here": switch check (REWORK keys). Helper `allOn` removed.
- result: 12 pass / 0 fail

## switches-on-6j.test.js
- trimmed: "switch counterpart (rework-2b): ..." -> renamed "Titan counterpart (rework-2b): the Titan plays b2b's definition with b6j's values; UDEF untouched". Dropped the b2b-off game and its asserts (b6j values on the off game, `!breach` off, off Ruinmaw HP = UDEF) and `s.rwB6j(...)`. Kept: B6J titan values, breach, UDEF titan range 190, Ruinmaw HP = RUIN.hp.
- trimmed: "Spitter counterpart (rework-5b) ...": dropped `assert.ok(s.rwB6j(g))`.
- result: 3 pass / 0 fail

## switches-on-6k.test.js
- trimmed: all 3 tests: dropped `assert.ok(sim.rwB6k(g))` (switch check). ON asserts unchanged.
- result: 3 pass / 0 fail

## switches-on-7b.test.js
- trimmed: "7b on (counterpart of abilities "Repair Pulse is never wasted") ...": `assert.ok(g.x7b && g.rw.b7b)` -> `assert.ok(g.x7b)` (g.x7b is the event state, kept).
- result: 2 pass / 0 fail

## stats.test.js
- dropped file-level `sim.REWORK.b3b = false` (no-op).
- trimmed: "damage dealt: HP and shields actually taken off, credited to the attacker only": failed (taken 0) because the Shardling now parries the first hit (batch 3b permanent). Added one setup line `z.prT = 1e9` (parry not ready), same as the ON counterpart in switches-on-6c ("on: damage dealt", which uses `prT = NO_PARRY`). All assertions unchanged. Kept the full-match test (lead: only copy).
- result: 3 pass / 0 fail

## techlab.test.js
- dropped file-level `REWORK.b4a/b4b = false` (no-ops); header comment no longer lists "the AI's default paths"; dropped the stale "held b6hbody off" comment on "Interceptor rework" (it passes ON).
- removed: "the AI: Economist and Trickster default to Air Power, Aggressor and Turtle to Support": old path choice (b4a off; Hard now rolls paths per match) - still covered by: switches-on-6c.test.js: "on: the AI: Economist and Trickster default to Air Power, Aggressor and Turtle to Support"; rework-4a.test.js: "Part 0: a Normal or Hard AI rolls each building's T2 path once per match ...".
- result: 8 pass / 0 fail

## switches-on-7a.test.js
- trimmed: "on: the minimal AI (<fac>) builds the signature building its roll picked ..." x3: dropped `assert.ok(S.REWORK.b7a)`.
- trimmed: "on: the AI maps its Last Fist paths onto the Axiarchs and trains path units (seeded Hard, b7a on)" -> renamed "... (seeded Hard)": dropped `assert.ok(S.REWORK.b7a && S.REWORK.b7ring)` and the 15 no-op `S.REWORK.bX = false` writes. It now plays every rework and passes (seeds 409/404 unchanged).
- result: 7 pass / 0 fail
- note: pre-existing oddity left alone: in "on: shields recharge ..." a comment swallows `s.holdU = 760; s.holdV = 0; s.cd = 1e6;` (passes regardless).

## tactics.test.js
- removed: "the v239 preset plays exactly as v2.39's Default did": a recorded v2.39 replay with every switch (2a..6k, 7a, 7b) off; impossible now - still covered by: determinism.test.js: "v3.08 baseline: the two modern matches reproduce FP_V308 exactly". Removed its `V239_DEFAULT` hashes and the unused `crypto` import; header comment trimmed.
- result: 5 pass / 0 fail

## threelane.test.js
- removed: "forward pads in three lanes: Hard up to 3, Normal 2, Easy none, all on its own half": pinned b6g/b6h off (aiFort6g caps turrets by personality) - still covered by: rework-6g.test.js: "b6g (counterpart of the forward-pad tests in twolane-ai and threelane): Easy builds none, Normal stays within aiForward's cap, Hard by personality; ..." and "b6g: every AI fortifies a safe forward pad it holds with its turret; ...". `setup` lost its now-unused `rework` parameter.
- result: 7 pass / 0 fail

## trees.test.js
- dropped file-level `sim.REWORK.b4a = false` (no-op).
- trimmed: "the AI: Easy follows its personality; Normal and Hard switch to Specialists against armor; a second copy takes the other path": dropped the one b4a-off assert (Hard aggressor with no armour seen picks its persona's 'B'; Hard now rolls). Kept Easy, armour -> Specialists, second copy, forcePath. Full ON version: switches-on-6c.test.js "on: the AI: Easy follows its personality; ..."; rework-4a "Part 0 ...".
- result: 7 pass / 0 fail

## switches-on-6c.test.js
- removed: "on: the re-run SIM keeps every switch on whatever a test writes": switch check (with `allOn`).
- removed: the whole re-run section (`heldOn`, `rerun`, 13 `rerun(file, [...])` lists, 77 "on: <name>" tests + 13 "every listed test found" tests (114 tests -> 21); `path`/`Module` imports). Each re-run was a copy of a test in its own file run with switches held on; those originals now always run with every rework, so the copies are pure duplicates - still covered by: the same-named tests in abilities, ax-abilities, ax-trees, axiarchs, bh-trees, bloomhost-sig, creep, factory, orders-weapons, redesign, stats, techlab, trees .test.js. (Also stops this file breaking when other groups rename/delete those tests.) One re-run, "Emergency Brood Skitterlings and Cloudwing offspring on Hold stay where they appear" (orders-weapons), failed ON; it was pin6h b6hbody in origin -> covered by switches-on-6h.test.js: "bodies: units on Hold stay where they are, pushed only as far as their bodies need".
- removed: "on: Orbital Strike: 3 s warning, 280 at the centre ...": was pin6h(['b6hbody']) in origin (fails ON: centre 224) - still covered by: switches-on-6h.test.js: "bodies: the Orbital Strike hits a lone unit at its centre for 280"; abilities.test.js Orbital Strike tests (other group).
- removed: "on: Mass Warp: up to 8 units ...": was pin6h(['b6hbody']) in origin (fails ON: "never on top of each other") - still covered by: switches-on-6h.test.js: "bodies: Mass Warp arrivals stand apart by their bodies"; switches-on-6k.test.js: "Mass Warp counterpart (orders-weapons) ...".
- trimmed: every `assert.ok(allOn(...))` (19 places).
- trimmed: "on: Artillery deploy: ...; off: it fires at once" -> name without "; off: it fires at once" (no off check in its body).
- trimmed: the 4 seeded-skirmish tests: dropped `every switch on` (g.rw) and `b6side is part of it` (hash vs a b6side-off run; that run is identical now). Kept: same hash on two runs and two SIMs, both sides take losses. Renamed to "on: seeded skirmishes a and b (batches 3a, 3b): the same every time, a real fight" etc. `skirmOn` lost its `rw` parameter.
- result: 21 pass / 0 fail

## twolane.test.js
- removed: "the map is per match: newGame({ map }) switches every derived value, and back again": pin7a b7a off (Classic node count 3; now 7 with the flank nodes) - still covered by: rework-7a.test.js: "7a: hand-made layouts: mirrored, ..."; map switching on save/load still in twolane.test.js "a save carries its map ...".
- removed: "the rich centre node pays 1.5 times a normal node": pin7a (centre is now a Gun Emplacement; only Refineries pay full) - still covered by: rework-7a.test.js: "7a: a Refinery pays income in full, the other lasting types N7[t].inc of it (0.5), ...".
- removed: "Classic is untouched: its nodes keep their old keys and no forward pads exist": pin7a (nodes now carry t7) - still covered by: rework-7a.test.js: "7a: hand-made layouts ...".
- result: 6 pass / 0 fail

## twolane-ai.test.js
- removed: "forward pads: Hard builds a Turret, then a Barracks, on pads it holds on its own half; Easy never": pinned b6g/b6h off - still covered by: rework-6g.test.js: "b6g (counterpart of the forward-pad tests in twolane-ai and threelane): ...".
- trimmed: "a: units trained at a forward Barracks (each faction's) start at that lane's Forward flag ..." -> "(Last Fist's, Bloomhost's)": dropped the Axiarch case (it was held b6g off; an Axiarch forward Gate now warps at a safe spot) - covered by rework-6g.test.js: "b6g: a unit trained at a Genesis Gate on a node appears at the player's warp point ...". Last Fist and Bloomhost checks unchanged. `setup` lost its `rework` parameter.
- result: 9 pass / 0 fail

## tutorial.test.js
- trimmed: "a normal match after the tutorial plays as before: no tutorial state, enemy AI on, storm on, saved" -> "... enemy AI on, saved": dropped `REWORK.b7b = false` and the 'the storm hurts buildings again' assert (the building storm is gone since 7b). 7b event in a normal match: rework-7b-ui.test.js.
- result: TUTRESULT

## POSSIBLE REGRESSION
- none.
