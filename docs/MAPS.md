# Maps and nodes (batch 7 plan)

This is the plan for batch 7. **7a is built (v3.07), 7b is built (v3.08)**; 7c to 7g and the later items are planned, not built.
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

## 7b: per-map extinction events and the 30-minute limit (built, v3.08)

One switch, `REWORK.b7b` (src/sim/rework-7b.js), per game in `g.rw`, on by default, Test Range switch "Batch 7b events". Off,
every map plays the v3.07 storm ending above, exactly. On, the building storm is gone (no burning, building self-repair and Repair
Pulse on buildings keep working) and each map gets its own event instead, on its own clock, with one shared limit.

### The 30-minute limit

- A match that reaches **30:00** (`EV7B.limit`) ends in a **Draw for both sides** (the end screen reads Draw; the match history
  records draw, draw). 27:00 no longer ends anything.
- A fallen HQ ends the match at once, at any time (no 5-second window: there is no storm to lose an HQ to). Both HQs falling on
  the same tick goes to the existing score tie-break.
- The self-play harness and the tests allow 30 minutes (`--maxT 1810`).

### The timeline (one data table, `EV7B.T`)

Each map has a Warning, three stages and the end. Stage 1 sits near the v3.07 median match length on that map, Stage 2 four
minutes later, Stage 3 four minutes after that, the Warning 45 s before Stage 1.

| Map | Event | Warning | Stage 1 | Stage 2 | Stage 3 | Draw |
|---|---|---|---|---|---|---|
| Classic | Meteor storm | 9:00 | 9:45 | 13:45 | 17:45 | 30:00 |
| Two-Lane | Lava flows | 17:15 | 18:00 | 22:00 | 26:00 | 30:00 |
| Three-Lane | Rising flood | 18:15 | 19:00 | 23:00 | 27:00 | 30:00 |
| Rift Canyon (7c) | Rockslides | 14:15 | 15:00 | 19:00 | 23:00 | 30:00 |

At the Warning and at each stage a banner says what comes and where (for example "Lava will flood the north lane in 45 s"), with a
short cue from the existing sounds (the siren at the Warning, the rumble at each stage). A countdown to the next stage sits inside
the minimap frame from 2 minutes before the Warning; the hazards are drawn on the minimap too. In Stage 3 **both HQs take 25% more
damage** (`EV7B.hqMul`), and the Stage 3 banner says so.

### Rules every event keeps

- Hazards hurt **units only**: never HQs, buildings or pads.
- Each side's **closest Refinery** and its base are never covered: lava and water stop short of that Refinery's node (its edge plus
  40, `EV7B.keep`), and meteors never land inside an HQ's gun cover (390 from the HQ) or within 40 of a closest Refinery.
- A node under **lava or deep water is dormant**: no income, no effect (a dormant Gun Emplacement is silent), it can't be captured,
  it is drawn greyed with a dashed ring, and the holder gets a toast. If the water leaves it comes back to its holder.
- Pods (Last Fist Relay drops), warp-ins and tunnel exits never come out in a hazard.
- **Nothing moves a player's units.** A player's units in lava stay where they were told. A player's **Retreat** plans its path
  around lava and deep water when a dry way exists (A* with a high cost on hazard cells, so the way out when standing inside and
  the shortest way through only when nothing is dry).
- (Until v3.19; since then the order's own toast says it, "8a".) The **Attack lane picker** marks a lane being consumed ("lava coming", "flooding") and greys out a closed lane (lava or deep water
  across its middle).
- Hazard art is flat and crisp: solid bands with a hard edge, a hatched strip where the lava will be 4 s from now, a dashed ripple
  line where the water will be 5 s from now, meteor markers as a flat disc that fills with a dashed ring. No glow, blur or halos.

### Classic: meteor storm

Meteors land on random spots of the field between the two HQs' gun cover. Each has a marker 2.5 s before impact. A hit deals
70 plus 3% of max health (`EV7B.meteor`: kills a Marine, about 15% of a Tank), to both sides, aircraft included.

| Stage | Meteors |
|---|---|
| 1 | one every 6 s |
| 2 | one every 3 s |
| 3 | one every 1.5 s, and a giant one every 20 s (3× the radius, a 4 s marker) |

### Two-Lane: lava flows

At the Warning one lane is picked at random (from the match seed) and announced. In Stage 1 lava rises in the middle of that lane
and spreads both ways at a steady speed; in Stage 2 faster; in Stage 3 it reaches each side's closest-Refinery zone and stops.
Ground units in lava lose 10% of their max health a second; aircraft are unaffected. The other lane stays dry.

### Three-Lane: rising flood

The water rises in 10 s steps at each stage, a dashed ripple line 5 s ahead of it.
- Stage 1: the middle third of both outer lanes goes shallow (40% slower; nodes still work).
- Stage 2: those parts go deep, and the shallows spread toward the bases.
- Stage 3: both outer lanes deep up to the closest-Refinery zones; the centre lane's middle third goes shallow.
Deep water slows like shallow water and costs 8% of max health a second; nodes in it go dormant. Aircraft are unaffected.

### The AI

The AI reads only what a player could see (the banners, the markers, the hazards on the field):
- After the Warning it stops sending units into a lane that will close and moves its lanes, attack lane and focus lane to the
  nearest dry one; it drops captures of nodes that will go under and values nodes that stay dry.
- Units standing in lava or deep water walk out to the nearest dry ground after a reaction time (Hard 1 s, Normal 1.5 s, Easy 3 s).
- Meteors: when a marker lands on one of its groups, the group moves off together after the reaction time; Hard always, Normal
  60% of the time, Easy 15% (group moves only, never single units dodging on their own). Hard also spreads its army a little on
  Classic once the storm starts.
- In Stage 3, when it is at least as strong as the enemy (army value), it commits to a final push.

### Telemetry (self-play only)

audit/sim/audit6a.js records per side: seconds each node type was held (`hold7s`), units and value lost to hazards (`loss7`, by
unit type), the AI's event moves (`x7`: meteor dodges, exits from hazards, Stage 3 pushes); per match the furthest stage reached
(`x7b.reach`), the lava lane and meteors fallen. audit/sim/b7b-report.js turns a self-play run into the batch report.

### Test Range

Setup → Rework switches lists "Batch 7b events". The "Extinction events" row picks a map and a start point (Warning, Stage 1,
Stage 2, Stage 3) and starts an AI-vs-AI match you watch, with the event's clock set just before that point.

### Not in 7b

Rockslides (Three-Lane's original plan became the flood), events on new maps, unit or faction balance changes, event tuning after
the self-play, the ice age (cut).

## 7c: Rift Canyon and rockslides (built, v3.10)

One switch, `REWORK.b7c` (src/sim/rework-7c.js), stored per game in `g.rw`, on by default, Test Range switch "Batch 7c canyon".
Off: v3.09 exactly (FP_V309) and Rift Canyon is not listed (newGame refuses it). The map's data is src/sim/maps-riftcanyon.js.

### The map

2300 × 800, army cap 100, mirrored across the middle, Classic's bases number for number.

- **The Rim** (north, lane 0): the long way round, 240 wide, no chokes (about 8% longer than the Floor).
- **The Floor** (south, lane 1): short and 120 wide, pinched at two **chokes** (x 920 and 1380) and narrowest in the **middle** (x 1150).
  The existing choke and crowding rules (6h bodies, 6k settling) apply.
- **The canyon wall** between them, open only at two **burrow passages** at x 770 and 1530 (a third and two thirds across).
  A passage is one navigation cell wide: ground units cross single file at **half speed** (`B7C.pass.slow`). A burrowed unit
  (the Gorebore, a moving Ruinmaw) crosses at full speed. Aircraft fly over the wall.
- A player's tap in the other lane plans its path through the nearest open passage (the navigation grid). Nothing picks a lane for
  the player, and nothing overrides a move order. The lane picker (until v3.19) works as on the other lane maps.

| Node (per side) | Type | Where |
|---|---|---|
| Refinery | Refinery | closest to the base (always a Refinery, never buried) |
| Spring | Spring | on the Floor, the home side of its first choke |
| Relay | Relay | on the Rim, at its passage's north mouth |
| Watchtower | Watchtower | on the Rim, overlooking the Floor's middle |
| Supply Cache (shared) | Supply Cache | the middle of the Floor |

Shuffle nodes works as on every map: mirrored types, each side's closest node a Refinery. Relays work as on other maps: Last Fist
pods, Axiarch warp-ins, the Bloomhost tunnel exit.

Look: flat cliffs (a lit top, a dark face, hard strata lines), a flat darker Floor band, dark passage slots with a chevron at each
mouth. No glow, blur or filters. The map select card draws its preview from the data, with the passages marked.

### Rockslides (the event)

7b's framework: banners, the minimap countdown, the Stage 3 HQ bonus (+25%), the 30:00 Draw.

- **Rockfalls** land only at the five spots: the two chokes, the middle and the two passages, a little off centre. Each has a
  2.5 s marker (a flat disc that fills, a dashed ring). One every 8 s in Stage 1, 5 s in Stage 2 and 3 s in Stage 3.
  Each hit deals the meteor formula (40 + 12% of max health, straight past shields), to units only (aircraft too).
- **Rubble piles** close the ground under them for movement (the navigation grid). Any unit with a ground weapon can hit a pile.
  A normal pile (675) takes about 15 s for ten Marines, a big one twice that. Units clear a pile when:
  - a player taps it with units selected (a new order, 'clear');
  - they are on Attack and the pile blocks their lane ahead (an AI's units only where their side chose to clear it).

  Units on Hold never clear. A node under a pile is dormant (no income, no capture) until the pile is cleared; then it goes back to
  its holder. Rubble never lands on an HQ, a building, a pad, inside a base or on a side's closest Refinery.
- **Stage 2**: one passage, rolled from the match's seed and announced 30 s ahead, is buried under a big pile. One Floor choke
  gets a normal pile.
- **Stage 3**: the other passage is buried (announced 30 s ahead), and a big pile lands on the Floor's middle, burying the Cache.
  A pile cleared in Stage 3 slides again 60 s later.
- (Until v3.19; since then the order's own toast says it, "8a".) The lane picker warns about the Floor ("rockslide warning") 30 s before a slide on it. It greys out the Floor while a
  pile blocks it.

### The AI

- **Attack lane**: where the enemy army clearly is; else by personality and army. A Boomer or a small army takes the Floor (fast,
  chokes). A Turtle, an Economist, a big or siege-heavy army takes the Rim (safe, slow).
- **Flanks**: once its army has passed its own passage, a Hard (25%) or Normal (15%) AI sends a share through a passage into the
  other lane. Bloomhost adds 10% and sends its burrowers first.
- **Reinforcements**: the existing reinforcement shift reaches the other lane through the passages.
- **Rubble**: it clears a pile when going around would cost more than about 20 s (a path around through the passages). Otherwise it
  goes around by the Rim.
- **Warnings**: it reads the rockslide warnings. Units in a passage about to be buried walk out; it drops a node about to be
  buried; it dodges rockfall markers as it does meteors (by difficulty).
- It knows only what a player could see: the banners, the markers and the piles are public.

Telemetry for self-play (`x7c` in audit6a.js's result): passage crossings per side, burrowed ones apart; piles cleared; damage to
rubble; Rim and Floor unit-seconds; attack lanes picked; flank groups. The report is audit/sim/b7c-report.js.

## 7d: Shattered Isles, the rising sea, fair meteors, Rift Canyon v2 (built, v3.11)

One switch, `REWORK.b7d` (src/sim/rework-7d.js), stored per game in `g.rw`, on by default, Test Range switch "Batch 7d isles".
Off: v3.10 exactly (FP_V310): Shattered Isles is not listed (newGame refuses it, map select and the Test Range's event picker
hide it), meteors and rockfalls are 7c's 40 + 12%, and Rift Canyon is its v1 map. The map's data is src/sim/maps-isles.js.

### Meteors and rockfalls (every map)

Each hit takes **35% of max health** off health and **35% of max shields** off shields, each from its own pool (`B7D.met`,
`pct7d`). A giant meteor takes 70% of each. Nothing else changes the number (no armour, cover or brace). So a Marine, a Tank, a
Skitterling and a Lancer all lose the same share: three hits kill anything that stays in the open.

### Rift Canyon v2

One map change (option a of the batch prompt): both Floor chokes are 20 wider (open 105 instead of 85), and each burrow passage is
two navigation cells wide, so ground units cross **two abreast at 75% speed** (`B7D.rift.slow`; v1: single file at half speed).
Burrowers still cross at full speed. Everything else is v1's: the Rim, the nodes, the rockslide timing. Saves record the map
version (`map.v`), so a v1 save resumes on v1.

The AI's rubble rule is now the same for every faction: it prices the way around at one speed (`B7D.ai.spd`), so a fast swarm
clears a pile exactly when a slow army would (v3.10 used each army's own speed, so Bloomhost's fast Skitterlings always went
around). The flank count `flR` counts units that actually crossed into the other lane.

### The map

2400 × 1000, army cap 100, mirrored across the middle, Classic's bases.

- **Home islands**: a big plateau each, never flooded.
- **Two bridge lanes**, north and south. Each hops across **two small islands per side** (four a lane) on plank bridges, 64 wide.
- **Three cliff islands**: one per side between the lanes nearer its home, and one shared in the centre. Only aircraft reach them:
  the navigation grid closes the sea and the cliffs, so ground units, burrowers and tunnels never get there.
- **Air capture**: a cliff island's node is captured by aircraft standing over it, at the normal speed (1 T per aircraft as for
  ground units). Enemy aircraft over it pause it. Aircraft capture nothing else; ground units nothing there.
- A player's aircraft sent to a cliff island go there (their spots are not moved onto walkable ground; ground units sent with them
  stop at the nearest bridge).

| Node (per side) | Type | Where |
|---|---|---|
| Refinery | Refinery | on the home island (the closest node, never flooded) |
| Forge | Forge | the first north island |
| Spring | Spring | the first south island |
| Relay | Relay | the second north island |
| Watchtower | Watchtower | the second south island |
| cliff Refinery | Refinery | the side's cliff island (air capture) |
| Supply Cache (shared) | Supply Cache | the centre cliff island (air capture) |

Shuffle nodes: as on every map, but a cliff island never gets a Relay or a Gun Emplacement (a Relay's pods or warp-ins would land
where ground units can't leave, and a gun there would be out of every ground unit's reach).

Look: a flat sea with crisp wave strokes, plank bridges, home plateaus, small islands drawn as height rings, cliff islands as tall
columns with a lit top and a dark face (their nodes drawn on top). No glow, blur or filters. The map select card draws the islands
and cliffs from the data.

### The rising sea (the event)

7b's framework: banners, the minimap countdown, the Stage 3 HQ bonus (+25%), the 30:00 Draw. Warning 14:15, Stage 1 15:00,
Stage 2 19:00, Stage 3 23:00.

- **Heights** (steps): home and cliff islands never flood. A small island is lowest at its edge and highest in its middle (first
  islands 1.6 to 3.4, second islands 1.4 to 2.6). The bridges are higher still: north 3.9, south 3.4.
- **The sea** rises one step at each stage (1, 2, 3). **The tide**: every 90 s, 45 s low (the stage's level) then 45 s high (one
  step above). Every change takes 10 s, with a dashed ripple line where the water is heading.
- **Water**: shallow (any depth) slows ground units 40%; deep (over 0.5) hurts them 8% of max health a second. A node under deep
  water is dormant (no owner, no income) and goes back to its holder when the water drops. Aircraft are untouched.
- **Stage 1** (high 2): the small islands' low edges flood. **Stage 2** (high 3): the second islands' nodes (Relay, Watchtower) go
  under deep water at high tide and come back at low tide. **Stage 3** (low 3, high 4): the second islands' nodes stay under; at
  high tide the south bridges go deep and the south lane closes until low tide. The first islands' nodes (Forge, Spring) go under
  at Stage 3's high tide too. The north bridges stay shallow.
- **Banner and countdown**: each tide change has a banner naming the next high and low tide; the minimap pill shows the tide now
  and the time to the next high (▲) and low (▼).
- (Until v3.19; since then the order's own toast says it, "8a".) **The lane picker** warns about the south lane before Stage 3's high tide ("closes at high tide") and greys it out while it is
  closed ("high tide: closed").

### The AI

- **Cliff islands**: one group of aircraft at a time (`side.cl7`) takes a cliff island it doesn't hold: its own first, then the
  centre, then the enemy's, only when the enemy aircraft it can see there are weaker than 0.7× its own. Group size by personality
  (Boomer 1, Economist 2, Turtle 2; +1 on Hard; Easy 1). After 40 s holding, one aircraft stays as a guard. The group is called
  off when the enemy aircraft it sees are 1.6× stronger. Every faction adds an air building to its plan on this map and keeps a
  few cheap armed aircraft.
- **Tides**: it drops nodes about to go under within 20 s (it takes low nodes at low tide); it walks units off ground about to go
  deep (5 s ahead, after its reaction time); it keeps its attacks out of the south lane while it closes. Deployed Artillery packs up
  to walk out.
- It knows only what a player could see: the banners, the countdown, the water and the aircraft it can see.

Telemetry for self-play (`x7d` in audit6a.js's result): cliff captures by aircraft per side and node type, walk-outs; Rift Canyon's
`x7c` gains `flR` and the rubble decisions. The report is audit/sim/b7d-report.js.

## 7e: The Citadel, longer water warnings (built, v3.13)

One switch, `REWORK.b7e` (src/sim/rework-7e.js), stored per game in `g.rw`, on by default, Test Range switch "Batch 7e citadel".
Off: v3.11 exactly (FP_V311): The Citadel is not listed (newGame refuses it, map select and the Test Range's event picker hide it)
and the water warnings are 7b's and 7d's 5 s. The map's data is src/sim/maps-citadel.js. With it on, FP_V313 (every switch on;
Classic, Two-Lane, Rift Canyon, Shattered Isles and a Citadel match). The batch also replaced the main menu (no switch, UI only).

### Longer water warnings (Shattered Isles, Three-Lane)

- The dashed ripple line shows where the water will be **10 s** ahead (`B7E.ahead`; was 5 s): Three-Lane's flood zones (`X.za`,
  `flood7e`) and Shattered Isles' sea level (`X.Lt`, `sea7e`, `sea7eTick`). The AI's look-ahead uses the same 10 s (its walk-outs
  and the hazard costs on the navigation grid).
- On Shattered Isles the banner and the minimap's tide pill announce each high tide 10 s before it starts ("High tide in 10 s: …",
  the pill "HIGH TIDE IN 0:10" in amber; `ev7eTide`, `tideWarn7e`).

### The map

2300 × 1000, army cap 110, Classic's bases (the east base mirrored across x 1150). Three lanes, 200 wide: the **north** and
**south** lanes bend out to y ∓330 and run around the fortress; the **centre** lane is straight and the shortest way. Four rock
outcrops close the ground between the centre lane and the outer lanes from x 680 up to the fortress, so the centre lane meets the
fortress at its gate.

- **The fortress** (`citadel`: centre 1150, 0; 340 × 280; walls 20 thick): eight wall sections (`walls7e`: the west and east walls
  each split by a **gate** 90 wide on the centre lane, the north and south walls each split in the middle). Walls are in the
  navigation grid (`nav7e`: `NAV.w7` the map's own grid, `NAV.b` that plus the walls standing, 10 px padding), so ground units walk
  round to a gate. A **burrowed** unit (a Gorebore or Ruinmaw underground, `u.bur`) moves on `NAV.w7`, under the walls (`bur7e`,
  swapped in for its tick). **Aircraft** fly over. Walls are part of the map, never an entity: nothing can target them.
- **Nodes** (`LAYOUT7A.citadel`, mirrored): each side's home **Refinery** (x 560 / 1740); **Forge** and **Watchtower** on the north
  lane; **Relay** and **Spring** on the south lane; shared inside the walls the map's one **Gun Emplacement** (1150, −55; range 200,
  so both gates are in reach) and the **Vault** (1150, 55).
- **The Vault** (`N7.vault`, a new node type): 2 × a Refinery's income, 2 T (25 s) to capture, its own icon (a vault door) and
  Codex / How to Play lines. Not in Shuffle's pool.
- **Shuffle nodes**: the Gun and the Vault are fixed (`fixed: true` → `n.fx7`, `fixed7e`); the lane nodes shuffle as on other maps.

### The meteor storm (the event)

Classic's meteors (`EV7B.T.citadel`, kind 'meteor': 35% of each pool, a giant 70%), with 7b's banners, the Stage 3 HQ bonus and the
30:00 Draw. Warning 14:15, Stage 1 15:00, Stage 2 19:00, Stage 3 23:00.

- **Stage 2:** 30 s ahead (`B7E.ann`) the banner names the wall that breaks (north or south, rolled from the event's stream:
  `ev7eAnn`). At Stage 2 a giant meteor lands on the middle of each side's half of that wall (markers 4 s ahead, `B7E.brkWarn`;
  70% of each pool to units under it) and breaks an 80-wide gap (`brk7e`, `breach7e`): mirrored, a second way in for each side.
- **Stage 3:** 30 s ahead the banner warns; at Stage 3 every wall falls (`collapse7e`): flat rubble, nothing hurt. The Gun and the
  Vault keep working.
- Breaks never touch an HQ, a building or a pad (the walls stand away from every base).

### The AI

- Values (`VAL7E`, `val7e`): the Vault and the Gun by personality (Economist and Boomer lean to the Vault, the Turtle to the Gun);
  an enemy-held Gun covering a node counts against a capture group sent there (`gunNear7e`).
- Attack lane (`pick7e`, from aiLanes3 when a base attack starts): the centre through the fortress or the outer lane with less of
  the enemy army. For the centre: holding the Gun, the walls broken, an aggressive personality, siege units, an enemy Vault. Against:
  an enemy Gun behind standing walls, a cautious personality, a much stronger enemy army seen in the centre.
- **Gate siege** (`siege7e`, `u.c7e` 'sg'): an attack down the centre into an enemy Gun behind standing walls masses outside the
  Gun's reach, then goes in when gathered and stronger than the defenders it can see inside (or after 30 s). Called off with the
  attack.
- **Infiltration** (`in7e`, `u.c7e` 'in'): while the enemy holds the Vault or the Gun behind standing walls, every 20 s a few
  aircraft (by personality) and the Gorebores go to the Vault over or under the walls (not on Easy).
- **Through the walls as they break** (`rushAll7e`, `rush7e`): a breach or the collapse sends each AI's next capture group to the
  Vault (and the Gun) for 40 s.
- It sees only what a player could: units in its sight, node owners (shown to everyone), the banners.

Art: src/render/events-7e.js (flat raised wall blocks with hard lines, dark gates with chevrons, flat rubble, the announced wall
hatched with a dashed outline, the walls on the minimap), the map card's thumbnail, the Vault's icon in src/render/nodes-7a.js.

## 7f: the open-map foundation (7f1 built, v3.14; 7f2 built, v3.16)

7f1 is the foundation: one open map, Dust Basin, that the owner can play against the computer. One switch, `REWORK.b7f`
(src/sim/rework-7f.js, per game in `g.rw`, on by default, Test Range switch "Batch 7f open map"). Off: v3.13 exactly (FP_V313)
and Dust Basin is not listed (newGame refuses it). FP_V314: every switch on, the five lane maps and a Dust Basin match.
7f1 is v3.14 because main was already v3.13 when it started (the prompt said v3.13).

### The map: Dust Basin (src/sim/maps-dustbasin.js, `MAPS.dustbasin`)
- 1900 × 1100 world units, about 2.6 screens wide and 2 tall at 667×375 (the view shows about 724 × 532). Army cap 100.
- `open: true` (the open-map rules), `experimental: true` (the "Experimental" tag on map select), `symmetry: 'rot180'`: every
  shape, base and node on the east is the west one turned 180° about the centre (950, 0).
- Bases in opposite corners (west in the south-west, east in the north-east): Classic's base layout moved into the corner.
- Terrain (`blockers`, the NAV grid's closed cells): each base on a plateau closed by a cliff rim, with a ramp on its north side
  and a narrow pass east of it; a crater of cliffs in the middle with two openings (north and south); a rock ridge down from
  each long edge, a choke on the road round the crater. Air flies over everything.
- Nodes (7a's rules, `LAYOUT7A.dustbasin`): per side a Refinery just outside the ramp (each side's closest node), a Forge and a
  Spring in the pocket behind the base, a Watchtower over the north road, a Relay forward on the south road; the shared Supply
  Cache in the crater (fixed: Shuffle keeps it there).
- A Mid-speed unit walks HQ to HQ (about 1,840 along the path) in about 60 s (tests/rework-7f.test.js).
- The spine (`MAP.spine`): a line from the west rally point through the centre to the east one. An army's own depth
  (`u.laneV`, ±110 at spawn) is kept around it (`openTv`, `spineY7f`): the Classic AI's moves, which walk along x, reach a
  corner base this way, and paths do the rest.
- Event: the meteor storm as a placeholder (`EV7B.T.dustbasin`: Warning 14:15, Stages 15:00 / 19:00 / 23:00, the Draw at 30:00).
- Conditions: heavy fog and scarce (Classic's rich centre and the lane-map meteors don't apply).

### Pathfinding and movement
- Ground units path round every cliff on NAV's 20-px grid (A*, `navPath`), from wherever they stand to any open point.
- Shared paths (`navPath7f`, `PC7F`): a unit asking for a path from the same 3 × 3 cell block to the same 3 × 3 goal block within
  3 s gets the first one's path (from the farthest of its early waypoints it can walk to straight, its own goal point last).
- A budget: at most 12 new searches a tick (`B7F.budget`); past it the unit keeps its old path (or slides straight) and asks
  again next tick. A unit's path is refreshed every 4 s (`B7F.age`). Counters in `NAV.st7` (searches, shared, deferred, ms).
- Groups keep 6h's bodies and 6k's settling (no stacking); chokes and the crater openings are wide enough for every body.
- Standing rules kept: a direct move order is never overridden; units stop to fight unless retreating (until v3.19: "8a"); nothing dodges.

### Camera, minimap, Home (src/ui/open-7f.js)
- Two fingers pan (`P7F`): a second finger ends the first one's gesture (no tap, no box) and both move the camera. One finger
  does what it always did (tap, double-tap, the hold-then-drag box, a quick drag also pans). No zoom: the intro's wide view is
  skipped on an open map; a pinch or a ctrl-wheel changes nothing.
- The camera stays inside the map (`clampCam`) and starts on your base (`home7f`).
- A corner minimap (`#mm7f`, 124 × 72 at 375 high): terrain, nodes in owner colours, units as dots, the camera's view as a
  rectangle, fog respected (the top bar's `drawMinimap` on a larger canvas). Tap or drag it to move the camera.
- Home (`#bHome7f`, 44 pt): the camera back on your base.
- Pings (`ping7f`): an attack on your units off screen marks the minimap (once per 6 s per spot). Buildings and nodes keep their
  alerts. Lane maps keep their fixed view and have no corner minimap.

### Controls
- Attack takes a spot: tap Attack, then a spot (the aim banner says so; Cancel or Attack again leaves it). The units
  attack-move there (`command(…, 'attack', u, v)`, `po.au`/`po.av`), fighting what they meet, then hold there.
- Retreat: back to the base rally point along a path. Hold: where they stand.
- Relays: Last Fist pods, Axiarch warp-ins and the Bloomhost tunnel exit at a held Relay (tested for each faction).

### The AI
- The Classic AI along the spine (builds, rallies, defends, attacks the enemy army and base along real paths), on Easy, Normal and
  Hard, with fog as a player has it.
- Node choice by path length (`pathLen7f`: the walk from its HQ, searched once a map), not the straight line.
- An AI ground unit keeps its goal 4 s unless the new one is within 120 of it (`goal7f`, `u.g7`; never on Retreat). The
  Classic AI's goals (the push point, the attack's end) can change every decision; on Dust Basin two of them can lie on either
  side of the crater wall, and units turned round at the wall every second (the first smoke run: 49 units held up over 10 s).
- An AI Parallax guarding an ally stays beside it (`pxGuard`): it flipped between its guard spot and the army's spot at the
  40-px guard distance every tick (a 3a rule; on an open map only, so lane maps keep their fingerprints).

### Systems checked on the open map
| System | On Dust Basin |
|---|---|
| Every commander ability (9) | Works (aimed at any visible spot; the usual refusals for fog and enemies) |
| Purification Beam | Works at a basic level: sweeps along x at the tapped depth (it was built for lanes); 7f2: sweep toward the tap |
| Emergency Brood | Works; refused on a cliff ("needs open ground, not a cliff") |
| Ruinmaw tunnel, Gorebore and Ruinmaw burrowing | Work: burrowed units path round cliffs; tunnel exits on open ground |
| Hold at chokes, settling | Work (6k's rules) |
| Relays (pods, warp-ins, tunnel exits) | Work |

### Switched off on the open map (`OFF7F`, for 7f2)
| System | Why |
|---|---|
| The Attack lane picker | Attack takes a spot instead |
| The lane AI (`aiLanes`, 6e's lane focus, Three-Lane's capture groups) | No lanes: the Classic AI plays along the spine |
| Forward pads | The map has none |

### 7f2
Built in v3.16: see "7f2" below.

## 7f2: open-map AI, traffic, the free-aim Beam, the frame-rate readout, the Citadel Gun (v3.16)

One switch `REWORK.b7f2` (src/sim/rework-7f2.js, UI src/ui/b7f2.js), per game in `g.rw`, on by default, Test Range switch
"Batch 7f2 open-map AI". Off = v3.14 exactly (FP_V314). Every switch on: FP_V316. The frame-rate readout and the stress test need
no switch (they change nothing in a match).

### The Citadel's Gun
- Range 200 → 160 (`B7F2.gun`, `gunR7`; damage 40 every 2 s unchanged). The nearest ground outside either gate is 170 from the
  Gun, so it covers the courtyard and the gates' insides, not the approach. The node card, the drawn ring, the AI's Gun checks and
  How to Play read the same number.

### Traffic at chokes (open maps; `q7f2` from moveNav)
- A cell's corridor width is measured once a map (`ck7f2`: open ground across it in four directions). Where it is at most
  `B7F2.q.w` (180) wide, a ground unit with a friend just ahead going the same way waits its turn (a column) instead of pushing.
  A unit coming the other way never makes it wait (no stand-offs; bodies slide past).
- Blocked by friends for 2 s (`B7F2.q.blk`): near its goal it stops there (it yields its spot to the others); otherwise it drops
  its path (a fresh one next step) and side-steps once, to the wider side.
- Burrowed units and aircraft are untouched. Lane maps are untouched (their fingerprints hold with b7f2 on except the Beam).
- Counters `NAV.st7f2` (wait, side, stop, repath), read only by the reports and tests.
- 7f1's stopgap `goal7f` (an AI unit kept its goal 4 s) is off with b7f2: the positional AI's spots don't flip, and the column
  rule handles the crowding the flip used to cause. `pxGuard` (a guarding Parallax stays beside its ally) is kept: it fixes a
  Parallax rule at the 40-px guard distance, nothing to do with the goals.

### The positional AI (open maps; `ai7f2` after the Classic AI's decision, every difficulty)
- Positions per map (`POS7F2.dustbasin`, in the west side's frame, turned 180° for the east): the foot of the ramp, the plateau
  top (high ground), the home field's middle (gate), the two entries (the north choke between the ridge and the crater, the west
  pass), the north and south fields, the crater's openings and its middle (the Cache).
- Each decision (Hard every 1 s, Normal 2.5 s with 15% mistakes, Easy 5 s with 35%: a mistake skips the pull-back check and the
  flank choice) the main army takes one mode, and every unit its own spot round the mode's goal (`u.p7`, a sunflower spread):
  - **back**: the enemy it can see near its army is clearly stronger (Hard 1.35×, Normal 1.7×, Easy 2.3×; holding a position
    counts 1.25×): back to its gate or the plateau top, holding fire on the way; an attack is called off and it regroups 18 s.
  - **defend**: an enemy force (not a lone scout) in its home field: at it if it can win, else on the plateau under the HQ gun.
  - **attack**: the Classic AI decided to attack: by the shorter route (north or south of the crater), regrouping at the route's
    first waypoint first (Hard and Normal), then waypoint by waypoint, then the enemy HQ. If the enemy holds that route's entry
    (a known force there, the other entry weaker) it goes by the other route: a **flank**. Boomer and Trickster now and then take
    the other route anyway (20%).
  - **engage**: stronger than the enemy army it knows of (Hard 1.3×, Normal 1.45×, Easy 1.6×) and that army is in the field: at it.
  - **choke**: an enemy army in the field it can't beat outright: meet it at the entry it comes by.
  - **contest**: nothing coming and stronger than what it knows of (by personality: Economist 1×, Boomer 1.3×, Turtle 2× and
    only after 9:00): the crater's middle.
  - **hold**: Turtle at its ramp; Boomer early beside its own Relay's field; the rest at the gate.
- **Raids** (`raid7f2`): while holding, contesting or at a choke, up to 6 of its fastest ground units (worth 250 to 650, at most a
  quarter of the army) go to an enemy node it has seen, where it knows of little defence and far from the enemy army it knows of;
  60 s at most, called off at half strength. Boomer most often (Hard every 55 s), Economist half as often, never Turtle.
- Fog only: everything it reads is its fog's intel (units seen, buildings remembered, nodes it has seen: `nodeMem7f2`).
- The Classic AI's raid (`aiRaid`) is off on an open map (the raid above replaces it).
- Telemetry `side.f7` (fl flanks, rd raids, bk pull-backs, at attacks, df defences, en engages, ct contests), in audit6a's `f7`.

### The Purification Beam: free aim (every map)
- A tap on any spot the side can see now (the fog's cell in view) places the strip there; a spot in the fog: "Can't target fog".
- A drag from the spot sets the sweep's direction; a plain tap sweeps toward the enemy HQ; a tap inside the strip fires.
- Damage 240, length 220, width 80 (40 each side), the 3 s warning, the 1.5 s sweep, the 100 s cooldown and the cost unchanged.
- The AI aims from a spot it can see (`aiBeam7f2`: anchors at units it sees and buildings it remembers, 8 directions on Hard,
  4 otherwise), every map. Lane maps no longer need a spot on a lane (v2.97's rule is off with b7f2).
- Codex tip and How to Play ("Aiming the Purification Beam") updated.

### Frame-rate readout and stress test (no switch)
- Settings → **Show frame rate** (the header row, beside Reset) (off by default, `extinctionEvent.fps`): frames per second and milliseconds a frame in
  the top-left corner during a match, right of the army column, 4 updates a second; flat text, no glow.
- Test Range → Setup → **Stress test**: 200 units (100 a side, the three factions' tier 1-2 units mixed) fight on Dust Basin for
  30 s at 1×, then a card shows the average, the worst frame and the slowest 1% (`stress7f2`, `STRESS7`).

### The open-map minimap
- 104 × 60 (was 140 × 81, 124 × 72 on short screens), placed just right of the army column whatever its width (`draw7fUi`), above
  the bottom panel; Home stays 44 pt. On Dust Basin the banners sit at the top and never reach it.

### Lane-based systems on an open map
| System | On an open map (Dust Basin) | Why |
|---|---|---|
| The Attack lane picker | Adapted (7f1): Attack takes a spot | No lanes |
| The lane column on the left | Adapted: All only | No lanes |
| Lane-map AI (`aiLanes`, 6e's lane focus, `aiLanes3`) | Adapted: the Classic AI plus the positional AI (7f2) | No lanes; positions instead |
| Capture groups (`aiCapture`, `aiCapture3`) | Adapted: the Classic AI's node choice by path length (7f1) | No lanes |
| Forward pads (`aiForward`, `fwdRally`, 6g's turrets on pads) | Left for 7g (stay off) | The map has none; 7g's expansions are their open-map counterpart |
| The AI's raid (`aiRaid`, along the lane) | Adapted: `raid7f2` | Targets a node it has seen by path |
| 6e's warp point beside the army (`lane6eWarp`) | Works: the Classic AI's warp point | Not lane-bound on open maps |
| The base rally point and Retreat | Works | A point, not a lane |
| Attack's end (`end6f`, `end6g`) | Works | At the enemy HQ and its shield holders |
| Spine and depth (`laneTv`, `openTv`) | Adapted (7f1) | The spine stands in for a lane |
| Purification Beam (`beamLane6g`, `onLane6g`) | Adapted (7f2): free aim | Any spot in view, any direction |
| Emergency Brood (`brood6j`) | Works; refused on a cliff | Open ground anywhere |
| The aiming tap's depth (`aimV6j`) | Works | The map's whole depth |
| Watchtower alarm (`LANE3`, Three-Lane) | Left for 7g | Three-Lane only; Dust Basin's watchtowers give sight |
| Relics, repair depots (Three-Lane) | Left for 7g | Three-Lane only |
| Battlefield conditions (meteors on lane maps) | Left for 7g | Dust Basin has its own (placeholder) storm |
| Event lane states (`shut7b`, `laneState7c`, `laneState7d`) | Not used | Their maps only |

## 7g: Frontier, base expansions, the flood, the crowd fix (v3.17)

One switch `REWORK.b7g` (src/sim/rework-7g.js; map src/sim/maps-frontier.js; art src/render/expansions-7g.js; UI
src/ui/expansions-7g.js), per game in `g.rw`, on by default, Test Range switch "Batch 7g frontier". Off = v3.16 exactly (FP_V316)
and Frontier is not listed (newGame refuses it). Every switch on: FP_V317. With b7g on, Classic and Two-Lane play exactly as v3.16
(the same hashes once the save's switch record is set aside); the crowd rules act only on open maps, expansions only on Frontier.

### Crowds at openings (open maps, with 7f2's traffic rule)
- Join or spread (`crowd7g`): a unit that has waited `B7G.crowd.join` (4 s) in a column behind a friend who is fighting either joins
  the fight (a free spot in its reach of a visible enemy within reach + 160, straight from where it stands: `u.j7`) or, with nothing
  in reach, steps aside to a free spot beside or behind the opening (never further in: `u.sx7`) and stands there 6 s.
- Files (`lane7g`): where the corridor fits two or three bodies abreast (a ramp), each unit keeps its own file (its id mod the
  number that fit) and only a friend in its own file ahead makes it wait. 60 Marines leave Dust Basin's plateau through its ramp in
  40.5 s (v3.16: 62.0 s; audit/sim/b7g-ramp.js; the two ramps are each other's image, so the east ramp is the same).
- Two ways (`oncoming7g`): with friends coming the other way within 120 ahead, a unit drops its file and walks one column a
  quarter of the corridor's width to its own side, so two groups pass each other (each keeps to its right).
- Yielding (7f2's rule) retries: a unit that stopped short of its spot because friends blocked it tries the rest of the way every
  3 s (blocked 2 s again, it yields again).
- Gathering (`stage7g`, the positional AI): an army of 12 or more sent into or past an opening at most 140 wide gathers 70 short of
  it first, then goes on when 70% of its value stands within 160 of the spot, or after 20 s.
- Counters `NAV.st7g` (join, spread, file, stage).

### Speed-up (no gameplay change, no switch)
- Unit sprites: recoil kept in quarter steps so the pose cache hits (`sprPose`, `airPose`); the Voidcarrier uses the aircraft pose
  cache.
- `rwD` caches the plain definition per tick too.
- Units off screen (with a margin) are not drawn (`render0`; the Test Range draws everything).
- Stress test (200 units, Dust Basin, headless, 3 runs): v3.16 44.8 ms a frame (22.3 fps) → 37.5 ms (26.7 fps), 16% less. The
  30% goal was missed: about half the frame is the canvas filling pixels in headless Chromium, and target search is a quarter of a
  tick but every unit needs it every tick. Measured again at the end on a quiet machine (tests/rework-7g-perf.js, 2 runs each):
  v3.16 45.2 ms, v3.17 34.3 ms a frame (24% less; this includes b7g's crowd rules, which change how the 200 units move). A late
  Frontier match (25:20, 68 units, the flood at Stage 3): 19.1-19.6 ms a frame (about 52 fps), worst frame 100 ms.

### Frontier
- 2900 × 1600 (about 4 × 3 screens at 667 × 375), cap 110, `open: true`, `experimental: true` (the "Experimental" tag),
  `symmetry: 'rot180'`, flat art. Bases in opposite corners on cliff plateaus, each with a wide ramp.
- Per side: safe site A on a plateau north of the home field (a Spring beside it), safe site B on a mesa further out (a Forge),
  contested site C on the low ground in the middle (a Refinery; two in the middle in all). The basin in the centre holds the shared
  Supply Cache. A Watchtower on the north road, a Relay at the basin's edge; each side's closest node is a Refinery
  (`LAYOUT7A.frontier`).
- Chokes: the ridge west of the middle against site A's rim, the far mesa's choke at the end of each road, the ramps.
- HQ to HQ by path 2,695, about 96 s at the median ground speed (28).
- Listed on map select and in the Test Range's event preview (`EV7B_ALL`); positions for the positional AI in `POS7F2.frontier`.

### Base expansions (Frontier only)
- A site is a ring on the ground (solid: safe; dashed: contested) with four pad marks. Claim (`tryExpand`, `expandCheck`): an own
  ground unit (not a temporary one) within 110 of the middle, no enemy ground unit there, no enemy building on its pads, dry ground.
  Cost **200 credits and 50 energy** (`B7G.ex.cost`; a mid-tier unit is about 150-250 credits). The structure builds over 30 s and
  can be attacked while it builds.
- Structures (`BDEF*.exp7`, never on a regular pad): Last Fist **Outpost** (1000 health; a Relay for drop pods: `EXR7` + site in
  `relay7`, chosen on its panel), Bloomhost **Hive Bud** (1050; spreads creep, a tunnel exit), Axiarch **Power Anchor** (800 + 300
  shields; a power field, and shields of Axiarch units and buildings within 300 recharge 50% faster: `anchor7g`).
- Each gives 4 pads (slots `EXP7` + 5 × site + 1..4) for any building but a signature building. Units made there come out at the
  expansion (Axiarch warp-ins beside it; a player's units hold beside it).
- The structure gone or unfinished: its buildings shut down (`b.off7`: no production, upgrades, guns, income, supply, creep or
  power) and stand, drawn dark with a broken-link mark. The owner rebuilds while any stand (the same claim, "Rebuild"); once all are
  gone anyone can claim the site.
- Expansion buildings never hold the HQ shield (slot past `FWD_SLOT`, as forward pads).
- Counters `g.ex7s` (first, built, lost, rebuilt, safe, cont, sites), toasts on built and lost.
- Codex: each faction's structure on its buildings page; How to Play "Expansions (Frontier)".

### The flood (`EV7B.T.frontier`, kind `fl7g`, the 7b framework)
- Warning 16:15, Stage 1 17:00, Stage 2 21:00, Stage 3 25:00, the Draw at 30:00; each change 10 s after its stage starts, the
  ripple line 10 s ahead.
- Stage 1: the basin shallow. Stage 2: the basin deep, each contested site's surroundings shallow. Stage 3: the contested sites
  and their approaches deep (`zones7g`, `hz7g`, the map's `flood` polygons).
- High ground (plateaus, mesas, roads) and the safe sites never flood. Water hurts and slows units only (7b's rules: shallow 40%
  slower, deep 8% of max health a second); buildings and expansion structures are never hurt; units walk out of ground about to go
  deep (`out7g`).
- Banners: "The flood comes in 45 s: the basin in the middle fills first. High ground stays dry", then one per stage. Flat polygons
  on the field and the minimap (`drawFlood7g`, `drawMinimap7g`).

### The AI's expansions (`ai7g`, every difficulty, Frontier)
- By personality (`B7G.ai.pk`): Boomer from 2:00, up to 4, near sites first, contested too; Economist from 4:00, up to 3, safe
  first, contested from 12:00; Turtle from 9:00, up to 2, safe only; Aggressor and Trickster in between.
- A claim group walks to the site (1 unit for a safe site, 4 for a contested one), claims, guards it 40 s; it fills the pads one
  building at a time by personality; it rebuilds a fallen structure while its buildings stand.
- It defends its expansions as it defends home (`ai7f2`'s defend), except while its army is attacking: then only a threat at its
  base or its gate calls the army back (in a first self-play run, expansion alarms called off most attacks and half the matches
  were draws) and raids enemy expansions it knows of that are weakly held
  (`side.r7` with the site).
- Fog only: it uses its remembered buildings and units in view; a claim that finds the site held is remembered for 120 s
  (`side.xg7h`). After the flood's Warning it claims no site that will go under.

### Self-play (v3.16)
108 Dust Basin + 54 The Citadel, Hard vs Hard, every switch on (docs/BALANCE_AUDIT.md section 26): Dust Basin 54 / 39 / 54%, 2
draws, median 16:11, start sides 50 / 50%; units stuck over 10 s in 12 matches (bar 2, missed); The Citadel's first Gun taker 69%
(7e 79%), Axiarchs 61%. Stress test frame time (headless): Dust Basin 67-70 ms, Classic 56-57 ms.

## 7h: neutral guardians (Ferals), the Frontier draw fix, the mirror check, Sharpness (v3.18)

One switch `REWORK.b7h` (src/sim/rework-7h.js; art src/render/ferals-7h.js; UI src/ui/ferals-7h.js), per game in `g.rw`, on by
default, Test Range switch "Batch 7h guardians". It acts only with b7f2 and b7g on (`rwB7h`). Off = v3.17 exactly (FP_V317): Frontier
v1, no Ferals, the old path and spacing searches. Every switch on: FP_V318. Sharpness has no switch (drawing only).

### The mirror check (open maps turned 180°)
- The maps were already exact images: each open map's walkable grid turned 180° is cell for cell itself (Dust Basin 95 × 55,
  Frontier v1 and v2 145 × 80; tests/rework-7h.test.js), and so are the node spots and expansion sites.
- What was not: (1) the path search broke ties between paths of equal length the same way on both halves, so the east side's path
  was rarely the image of the west side's (21 of 218 random paths on Dust Basin, 19 of 233 on Frontier); the east path hugged other
  corners, into the ramp's walls. A search whose image comes first (by cells) now runs on the image and is turned back (`flip7h`,
  `rot7h` in `navPath` and `navPath7f`): 218 of 218 and 233 of 233. (2) 7g's step-aside search (`crowd7g`) always tried directions
  starting due east: a west unit heading east found a spot beside the opening, an east unit heading west a spot straight behind it,
  back in the queue. It now starts from the unit's own heading (and the join search from its side of the enemy). (3) The positional
  AI's spread round a goal (`spot7f2`) and the free-spot rings (`ctlFree`) were mirrored left-right only for the east side; they
  are now turned 180°.
- In the 7f2 and 7g self-play logs, the east side (side 1) had 25 units stuck over 10 s against the west side's 7: by side, not by
  place on the map. 60 Marines leaving by the ramp took 40.5 s west and 40.2 s east, so the ramp itself was not the cause.

### Frontier v2: back ramps
- Each base plateau's east rim (west side; the east side's turned) opens between y 600 and 710 onto its far site's mesa: a narrow
  back ramp about 80 wide (the main ramp about 150; `ck7f2`). `MAP.backRamp` holds both, west first. Everything else as v1.
- Frontier v2 is played with b7h on (`FR7H`, `frVar7h`; a save keeps its map version).

### The siege (`siege7h` from `ai7f2`; every difficulty, open maps)
- Clearly ahead: its army's power at least 1.6 × what it knows defends the enemy base (the enemy units it knows of and the guns it
  knows within 500 of the enemy HQ), its army's value 1.6 × the enemy army it expects (seen or estimated), at least 1500, from 6:00.
- Then it commits: the whole army, the stance held on attack, one route chosen once: the shorter road, or on Frontier v2 the back
  ramp when the main ramp (its foot and top) is held more than the back one (route `b`: the north road, outside the far mesa, onto
  the mesa, down the back ramp). No regroup at a waypoint. Held 30 s near the enemy's main ramp, it goes round by the back ramp.
- At the end of the route it takes the guns it knows within 380 of its army first, then the HQ (or what holds its shield).
- It pulls back only when the enemy near its army is 1.5 × its own there (or the difficulty's pull-back, if higher), and gives up
  under 35% of its start with the enemy then stronger; not again for 90 s. Counters `side.k7s` (n, off, b: back-ramp routes, sw:
  switched there when stuck).
- Defending: the path search sees the back ramp, so defenders take whichever ramp is shorter to the threat.

### Ferals (neutral guardians; open maps only)
- Where: Frontier's two contested expansion sites (a pack each: 2 Feral Brutes and 1 Feral Howler) and its basin Supply Cache
  (3 Brutes and 2 Howlers); Dust Basin's crater Supply Cache (3 Brutes and 2 Howlers). No lane map and no safe site has any.
- Feral Brute (`ferb7`): 700 health, heavy armour, a maul 34 every 1.2 s in melee, ground only, speed 30. Feral Howler (`ferh7`):
  320 health, light armour, 18 every 1.1 s at range 165, ground and air, speed 32. Bone colours, no team colour, flat with one dark
  outline (src/render/ferals-7h.js).
- They belong to no side (`NEUTRAL`, in `g.guards` like Three-Lane's relic guards) and hold their spot. They attack any unit of
  either side in their reach or within 220 of their pack's spot, chase no further than 250 from their own spot (then walk back,
  ignoring everything), and heal 5% of their max health a second while no enemy unit is within 220. Never back once killed; hazards
  never hurt them (they hurt `g.ents` only).
- While any Feral of a pack lives its node can't be captured and its site can't be claimed ("Ferals guard this site: clear them
  first"). Killing the last Feral of a pack pays the side that landed the blow 100 credits (a toast; the match log).
- The AI (`ai7h`, from the positional AI's calm modes): by personality, from Boomer 3:00 (army 1.3 × the pack), Aggressor and
  Trickster 4:00 (1.6 ×), Economist 5:00 (2.5 ×), Turtle 12:00 (2 ×); never a weaker group into a pack (the pack's power by health
  left plus enemy units at it); a pack the enemy is fighting it leaves alone, holding 360 short, until the pack is under 45% health
  (a Boomer goes in anyway); gives up after 70 s or when its army falls under the pack's power (not that pack again for 120 s).
  Counters `side.f7h` (go, done, quit, wait). Fog: the AI knows where the packs stand (they never move away for long).
- Codex: the Neutral tab (both Ferals with pictures and numbers); How to Play "Feral guardians (open maps)".

### Sharpness (Settings; no switch)
- Smooth (the default): at most 2 device pixels a point, as every version before (v3.17 already capped it at 2). Sharpest: the
  device's own ratio (3 on most iPhones: 9 pixels a point instead of 4). Saved as `extinctionEvent.sharp`. Only the drawing size
  changes; the SIM never reads it.

### Self-play (docs/BALANCE_AUDIT.md section 28)
- 108 Frontier + 54 Dust Basin, report only. Frontier: Last Fist 36%, Bloomhost 24%, Axiarchs 58%, 23 draws, median 20:16, every
  pack cleared in 106-108 matches, the back ramp used in every match. Dust Basin: 69 / 31 / 47%, the crater pack cleared in 50 of 54.

## 8a: the switches made permanent, StarCraft-style controls, better fog, open-map AI fixes (v3.19)

Part A made the switches 7b2, 7c, 7d, 7e, 7f, 7f2, 7g and 7h permanent (their "Off = ..." lines above are history; retired tests:
audit/logs-p1/b8a/retired-tests.md). Part B sits behind one switch `REWORK.b8a` (src/sim/rework-8a.js, numbers in `B8A`), per game in
`g.rw`, on by default, Test Range switch "Batch 8a controls". Off = v3.18 exactly (FP_V318). Every switch on: FP_V319. A match saved
in v3.18 resumes with it off.

### Controls (every map; docs/CONTROLS.md)
- **Move** (a tap): straight there, no stopping, no chasing. **Attack, then a spot**: an attack-move; there they guard the spot on a
  leash of about 150 (`B8A.leash`). **Hold**: never moves, never pushed. **Retreat** and a tapped enemy: straight there.
- The lane picker is gone. An order into a lane an event has closed, or is about to close, says so (`laneNote7b`).
- Attack, then a tap on either minimap: an attack-move there (open maps).
- Press and hold a unit: its whole type, the whole map.
- The AI's own orders already stop to fight what they meet (an attack-move in all but name), so they are unchanged.

### Fog of war
- Fog is on in every match on every map, for the player and the AI alike, and in self-play. The Test Range, the Stress test and
  watching an AI match show everything (in the last two, each AI still plays in its own fog).
- Every unit sees 1.5 × as far (`sight8a`: a Marine 170 → 255). Buildings see as before. A held Watchtower node sees 640 (was 350)
  and the lane maps' watchtowers 750, well above any fighting unit (`tower8a`). Heavy fog still cuts sight to 0.6 ×.
- Never seen: black. Seen before: grey, with the terrain and enemy buildings as last seen, no units. In view: clear. Cells ease
  over 0.25 s. One small image, a pixel a cell, stretched over the ground and both minimaps (`fog8`, `drawFog8`).
- The AI reads the same vision (`updateVision`), now for Feral packs and the guns on guarded nodes too.

### The open-map AI
- **Sieges** (`lead8a`): facing a known gun, units that outrange it stand just inside their own reach of it and out of its; the rest
  screens them just outside. After 45 s on one gun, or with no long guns, everyone goes in. The siege isn't given up while the long
  guns outrange the known guns and the army is still 1.3 × what it knows of the defence (`stay8a`).
- **The Turtle** (`turtle8a`): if it hasn't attacked by 19:30 it sends its whole army at the enemy HQ, once, for up to 4 minutes or
  until 35% of it is left. It clears its own half's Feral packs from 8:00 (the middle's from 12:00).
- **Ferals** (`ferSee8a`, `ferEst8a`, `mix8a`): the AI knows a pack's health only from what it has seen; unseen for 20 s, it is taken
  to have healed. A group goes only with at least two sturdy units (220 health or more) making up 30% of its value; the sturdy ones
  go in first, the small ones follow.
- **The stuck spot**: the two-cell tip of the cliff by each far mesa's ramp is open ground (`nav8a`), on both sides alike.

### Self-play (docs/BALANCE_AUDIT.md section 29)
- 108 Frontier + 54 Dust Basin, report only. Frontier: Last Fist 38%, Bloomhost 24%, Axiarchs 47%; 30 draws; median 21:45; sides
  44 / 56%; Turtle 28%, Economist 33%; 470 of 578 sieges given up (as in 7h); stuck units in 6 matches. Dust Basin: 58 / 36 / 50%,
  2 draws, stuck units in 13 of 54, nearly all on the crater's rim by its openings.

## 9a: Dust Basin's crater corners, the last left/right leans (v3.20)

One switch, `REWORK.b9a` (src/sim/rework-9a.js), on by default, Test Range switch "Batch 9a corners". Off = v3.19 exactly (FP_V319);
every switch on = FP_V320. The same batch turned the AI's decisions into dials and added the strategy search; neither changes play
(docs/AI_SEARCH.md).

**Dust Basin's corners.** 20 of 8a's 22 stuck units stood on the crater's rim by its two openings, where the cliff's edge made a
staircase of square steps. The steps are now filled in for walking (`NAV9.dustbasin`, nine cells, and the same nine turned 180°), and
the tip of the ridge across from it is blunted. Only the walking grid changes, by at most a cell or two (20 each); the picture is the same. The two outermost
steps (x 1050 and 1070) stay as they were: opening them let armies cut in close to the crater's Ferals and lose 5 of 60 Marines on
the way instead of 2.

**Left/right leans** (`turn9a`, `east9a`; found by playing a match and its seat-swapped twin side by side, audit/sim/mirror9a.js). Seven places still favoured a compass direction instead of "forward" or "back". Each now turns with the side:

| what | the lean |
|---|---|
| Axiarch warp-in | the search for a free spot began due east for both sides: forward for the west, backward for the east |
| Axiarch Relay warp-in | the same |
| the safe warp spot | a tie between two spots went to the same compass side |
| the Beam, AI | equal sweeps always went to the one pointing due east |
| expansion buildings | new units came out on the same compass side |
| expansion pads | pads were filled in the same order, not the mirrored one; the claiming unit was picked the same way |
| a new unit's place in the line | its sideways offset wasn't mirrored |

They act on every map for the AI and the player alike, and none favours a faction by design; the first four are Axiarch code.
Results: docs/BALANCE_AUDIT.md section 30.

## Later

- An AI strategy search across the maps, then a re-balance.
