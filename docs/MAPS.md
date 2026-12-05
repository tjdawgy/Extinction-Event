# Maps and nodes (batch 7 plan)

This is the plan for batch 7. **7a is built (v3.07)**; 7b to 7g and the later items are planned, not built.
Every gameplay change sits behind a per-game `REWORK` switch saved in `g.rw`, on by default, with a Test Range toggle,
and both off plays exactly as the build before it (the pinned fingerprint sets).

Standing design decisions every part keeps: no auto-dodging of Artillery shells; no camera or pinch zoom; select-then-command
controls with Attack, Retreat and Hold the only automated commands; no auto-assigning units to lanes; nothing overrides a
player's direct move order; greedy openings carry real risk, and there is no single standard opener.

## 7a: node types (built, v3.07)

Switches: `REWORK.b7a` (node types, layouts, shuffle, Relays, the node AI, signature variety) and `REWORK.b7ring`
(the swarm's second ring). Code: src/sim/rework-7a.js (SIM and AI), src/render/nodes-7a.js (art), src/ui/nodes-7a.js (info
card, toasts, layout line); the Shuffle option in src/ui/menus.js; the Codex's Node Types page in src/ui/codex.js.

### How nodes work (unchanged by 7a)

A field node is captured by ground units (not aircraft, not temporary units) standing within its radius: progress runs from
0 to ±100 at 8 a second for one unit (√ of the units' weight: a Drilled Marine weighs 1.5), so one unit takes a neutral node in
**T = 12.5 s** and an enemy one in 25 s. Units of both sides on it pause the capture. A held node gives sight (220), grows
Bloomhost creep and the Axiarch power field around it, and takes a Fortification Depot's bunker.

### The seven types

Capture times are for one unit from neutral (twice that from the enemy); a contested node pauses. Every lasting type besides the
Refinery also pays half a Refinery's income (`N7[t].inc` 0.5; a Supply Cache pays only its one-time payout): the one node-number
change after the self-play, which found Bloomhost at 28% with only Refineries paying (docs/BALANCE_AUDIT.md section 20).

| Type | Capture | Effect |
|---|---|---|
| Refinery | 1 × T = 12.5 s | income as before: +4 credits, +1.5 energy a second (a rich node more) |
| Watchtower | 0.75 × T = 9.4 s | its holder sees 350 around it (the map watchtowers keep their own 600) |
| Forge | 1.5 × T = 18.8 s | all its holder's production runs 15% faster; two Forges don't stack |
| Relay | 1.5 × T = 18.8 s | a forward reinforcement point, per faction (below) |
| Spring | 1 × T = 12.5 s | its holder's units within 100 heal 2% of their health a second; never stacks with other healing (the larger applies) |
| Gun Emplacement | 2 × T = 25 s | fires for its holder: range 200, 40 damage every 2 s, ground units only; can't be destroyed, only captured; silent while neutral |
| Supply Cache | 3 × T = 37.5 s | pays 300 credits and 100 energy once (× the scarce condition) to whoever takes it first, then it is depleted |

The Relay, by faction (nothing arrives instantly, every arrival can be seen):
- **Last Fist**: a production building's new units drop by pod at the chosen held Relay 4 s after training ends; a marker on
  the ground closes on the landing spot, then the pod's streak.
- **Axiarchs**: units warp in at the chosen held Relay (the normal warp-in plus 2 s), not while enemy units stand on it.
- **Bloomhost**: a held Relay counts as creep (held nodes already grow it) and as a tunnel exit: the Tunnel order sends units
  standing on creep to it (the travel time a Ruinmaw tunnel takes), with no eruption. With a Ruinmaw surfaced and no Relay
  chosen, the Tunnel order uses the Ruinmaw as before.

The player picks a Relay on its info card (tap the node); the AI picks the held Relay nearest the enemy while attacking.

### Layouts (hand-made, mirrored; each side's closest node a Refinery)

| Map | Refinery | Watchtower | Forge | Relay | Spring | Gun | Supply Cache | Types |
|---|---|---|---|---|---|---|---|---|
| Classic | west, east | | north-west, north-east flank | | centre | | south-west, south-east flank | 4 |
| Two-Lane | north-west, north-east | north, south (the map's) | | south-west, south-east | | centre | | 4 |
| Three-Lane | north-west, north-east | north, south (the map's) | centre-west, centre-east | south-west, south-east | | | centre | 5 |

Classic's three nodes sit on the lane's centre line and cover its whole depth, so 7a adds four flank nodes (b7a only) at
(765, ±85) and (935, ±85), radius 40, captured on true distance. The rich-centre condition keeps the centre a Refinery.
Forward pads, repair depots and relics are unchanged. Diagrams: docs/screenshots/map7a-layout-*.png.

```
Classic (1700 wide)                       Forge         Forge
                               HQ ... Refinery     Spring     Refinery ... HQ
                                          Cache         Cache
Two-Lane (2200 × 900)          north:  Refinery ......... Tower ......... Refinery
                               centre:                    Gun
                               south:  Relay ............ Tower ......... Relay
Three-Lane (2300 × 1120)       north:  Refinery ......... Tower ......... Refinery
                               centre:    Forge ......... Cache ......... Forge
                               south:  Relay ............ Tower ......... Relay
```

### Shuffle nodes

An option on the battlefield screen (off by default, remembered as `extinctionEvent.shuffle`): each mirrored pair of slots
(or a slot that is its own mirror image) rolls a type from its own seeded stream (Refinery weight 2, the rest 1); each side's
closest node stays a Refinery; at most one Supply Cache slot (one a side), at most one Gun Emplacement on the map (only on a
self-mirrored slot). The match opens with a toast listing the layout; the minimap shows each node's icon.

### The AI

Every difficulty and personality values node types (`VAL7`): Boomers lean to Supply Caches and Forges, Economists to
Refineries and Forges, Turtles to Gun Emplacements and Springs (Aggressors to Relays, Tricksters to Watchtowers and Relays).
A capture group (`side.cap7`) takes the best-valued node it can reach with good odds, reinforces its long captures
(1.5 × T and over) when enemies close in, and (Normal and Hard) punishes an enemy standing on a Supply Cache. Relays by
faction: Last Fist pods and Axiarch warp-ins at the held Relay nearest the enemy while attacking; Bloomhost tunnels from the
base while attacking. The signature building is rolled per personality, map and match (`SIG7`, `sig7a`; the Bloomhost AI leans to the Rootheart on the lane maps, where its Brood Mound did worse; it was fixed per
faction, and Last Fist's Fortification Depot, Bloomhost's Brood Mound and the Axiarch Echo Reliquary were never built).

### The swarm's second ring (b7ring)

Skitterlings and Mites attacking a large or huge ground unit also strike from the second ring of 6k's contact spots, as a swarm
climbing over the first; 6k's settling and spacing are kept. Measured: audit/sim/b7a-ring.js (results in docs/BALANCE_AUDIT.md
"Batch 7a").

## The storm ending before 7b (v2.6 to v3.07; what `REWORK.b7b` off still plays)

Every map has the same clock (`EXT` in src/sim/storm-combat.js); nothing differs per map.

| Time | What happens | What the player sees |
|---|---|---|
| 18:00 (`EXT.show`) | nothing yet | a countdown "Extinction event 2:00" appears inside the minimap frame |
| 19:30 (`EXT.warn`) | a warning event; the AIs start their late-game moves (send everything in with 70% of the enemy's army value) | a red toast "The Extinction Event starts in 30 seconds: finish it or lose your base", a siren, the countdown turns red, a text line in the top bar counts down, the sky starts to redden |
| 20:00 (`EXT.start`) | the storm burns every building on both sides: 0.3% of its max health a second, 0.75% more each minute, through the HQ shield (shields take it first); building self-repair and Repair Pulse on buildings stop; paid Repair runs at half speed (the storm outpaces it at about 23:36) | "THE EXTINCTION EVENT HAS BEGUN" for 4 s, a rumble, meteors fall in the sky (drawing only, no damage), the countdown shows time since the start |
| after 20:00 | a fallen HQ no longer ends the match at once: the match runs 5 more seconds (`EXT.window`); if the other HQ falls too it is a draw; an HQ lost to the storm is a draw | the end screen reads Draw for a storm ending |
| 27:00 (`EXT.limit`) | the match ends in a Draw for both sides (`EXT.draw`, v2.48) | the end screen reads Draw |

Before 20:00 a fallen HQ ends the match at once (the HQ shield holds while any other finished building stands). Units take no
storm damage. The tutorial's practice match has no storm (`g.noStorm`).

## 7b: per-map extinction events (planned)

The storm at 20:00 becomes a map's own event; reaching the end of the clock is still a draw for both sides.
- **Meteor storm** (Classic, The Citadel): meteors fall faster and wider as the window closes.
- **Lava flows** (Two-Lane): flows creep across the lanes from the edges, closing ground and burning what stands in them.
- **Rising flood** (Shattered Isles): the sea rises, low ground and bridges go under, islands shrink.
- **Rockslides** (Three-Lane, Rift Canyon): slides close chokes and crossings, opening others.
- The ice age is cut.

## 7c-7e: new lane maps (planned)

- **7c Rift Canyon**: narrow lanes with chokes, burrow routes for the Bloomhost tunnels and the Ruinmaw, rockslides as its event.
- **7d Shattered Isles**: islands joined by bridges, gaps only aircraft cross, a rising sea as its event.
- **7e The Citadel**: a central fortress holding a Gun Emplacement and rich income; a meteor storm as its event.

Each gets a hand-made node layout in 7a's types, mirrored, each side's closest node a Refinery.

## 7f: the open-map foundation (planned)

A medium map with no lanes:
- Pathfinding around obstacles (the NAV grid that lane maps use, for the whole map).
- A panning camera: two-finger drag pans, one finger draws the box select, a tap on the minimap jumps; still no zoom.
- A minimap for the whole open map.
- AI reasoning about space instead of lanes: where the enemy army is, which approach is open, what is undefended.
- Review every lane-based system: the Attack lane picker (on an open map: attack toward a point or the enemy base), the
  Purification Beam and its lane targeting, Hold at chokes, the Bloomhost tunnels, forward pads, the base rally point.

## 7g: a large open map with expansions (planned)

- Two safer expansion sites per side and one or two contested sites in the middle.
- Each faction's expansion structure, about the cost of a mid-tier unit: Last Fist **Outpost**, Bloomhost **Hive Bud**,
  Axiarch **power anchor**. Each gives 4 extra pads besides the base's 8, for any building except a signature building.
- The structure dies: buildings on its pads shut down (no production, turrets stop) but stand; rebuilding it switches them
  back on.
- Twists: the Hive Bud spreads creep and extends the tunnels; Axiarch buildings there need the anchor alive; the Outpost
  doubles as a Last Fist Relay.
- Lane maps keep no expansions.

## Later

- Neutral guardians on rich nodes.
- Then an AI strategy search across the maps, then a re-balance.
