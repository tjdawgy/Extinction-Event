# Solo Op (Ground Assault) — notes

Version: **GA v0.39**

The player-facing name is **Solo Op** (GA v0.19): the page title, start menu, Settings and pause screen say so, and any new on-screen text must too. Only the name
players see changed. The folder keeps its old name (`ground-assault/`), and so do the file names, the version prefix (GA), the localStorage keys (`ga-...`), the
embedding messages (`{ga:...}`), the link path and these notes, where "Ground Assault" and "Solo Op" are the same mode.

**Faction names** (GA v0.21): players see **The Red Oath** (was Last Fist), **The Thrum** (was Bloomhost) and **Axiarchs**. "The" is on the start menu and Practice
buttons; running text says "Red Oath" or "Thrum" (`FOES[..].name`). The code keys (`lastfist`, `bloomhost`), localStorage keys, file names, unlock ids, code comments and
the rest of these notes keep the old names. **All new on-screen text uses the new names**; `dev/nametest.js` looks for the old ones.

**Faction colours** (GA v0.21.1): the RTS's own (`src/render/core.js`, `PALETTE` and `FAC_COLOR`; read only). A change there is copied here by hand.

| Faction | Main | Light | Hull | Where |
|---|---|---|---|---|
| Red Oath (`oath`) | #9e1b24 | #f3e2c8 | #3a0d12 | `LFC` R, L, R2; `lfRed`; `oathM` (Arcology's stripes); `CUC` 24 "Oath red" |
| Thrum (`thrum`) | #6cc414 | #e3ffb0 | #23400a | `BH` P, L; `TYPES[..].col`; `poolM`, `tenM` (hull: its dark side) |
| Axiarchs (`gold`) | #ffb82e | #ffecbe | #6e4f12 | `AX` G, G2; `goldM`, `goldB`; `ringM`. The hull is not used: the obsidian does its job |

- Solo Op's own accents stay: purple-black flesh, bone spines, orange eyes; black armour and bone; the white Medevac; yellow acid on dark creep; obsidian and the blue shield lines.
- Two shades are changed, only on an enemy drawn from afar (past 18 m, `FARC`): Oath red as #ba202a and its hull as #6e1a22. As they are they sink into Lava Rift's rock; the far
  art's shading darkens them again, to about #901b21 on screen. The Thrum's green and the gold need no step.
- Arcology's stripes are unlit, so they show exactly #9e1b24 under every lamp. (The brighter red edges on its roof are that level's own accent.)

## What it is
Ground Assault is a separate first-person game mode set in the Extinction Event world.
You play a lone Red Oath (Last Fist) Marine holding an arena against waves of one enemy faction,
chosen on the start screen. Jump, and double jump, onto cover and towers to get above
the enemy.

## Maps
Chosen on the start screen. Each map is built once into its own group (`MAPDEF`, `mapJob`, `useMap`,
cached in `MAPC`; when: see Starting up) and shown or hidden. Obstacles are round (`{x,z,r,h}`) or axis-aligned
boxes (`{box:1,x,z,hw,hd,h}`); a `step` box (a raised path) can be walked onto. Enemies that
walk into round cover slide along it for a moment (`e.stk`). An enemy pressed against a box
heads for the box's nearer corner inside the arena, then along its side (`e.wps`); stuck
again within 8 s, it follows a distance map to the player for 6 s (`navField`, `flowDir`,
`e.pm`: 1 m cells, rebuilt every 0.5 s).
- Lava and deep water (GA v0.5): the distance map treats lava on the ground (not on a
  raised path) and water more than 1 m deep as blocked, with a 0.45 m margin so routes
  don't clip a corner (`hzCell`, the `hz` layer in `navField`, recomputed when the hazard
  changes). An enemy about to step into one takes the distance map round it, or stands
  still when there is no way round (the widened Rift channel cuts the canyon in two for
  14 s; the backstop covers anything longer). It is never moved into one by its own step
  or by being pushed. If lava widens or water rises under it, it walks to the nearest
  spot it can stand on (`escapeDir`: rings out to 10 m). Nothing reacts to a warning
  marker (a standing rule).
  Measured (headless bot, god mode, waves 6-8, 2 runs per faction per map): enemy
  deaths from lava on Lava Rift 43 before, 0 after; from water on Flooded Ruins 50
  before, 61 after. The Ruins deaths come at wave 8, when the water reaches 1.6 and
  the whole floor is deep: the only dry ground is rooftops enemies can't climb, so
  there is nowhere to walk out to.
- Stuck backstop (GA v0.7, `STUCK`, `stuckTick`, `respawn`): an enemy that has made no
  progress along its route for 10 s goes back to a spawn point when you can't see it (off
  screen, or behind cover: `inSight`), and after 20 s even when you can. It respawns with
  its normal spawn effect, keeping its health and shield: a Bloomhost enemy rises again at
  a spawn point (the hive nearest you on the round maps), an Axiarch warps in again (a
  1.5 s ring, at least 15 m away). Progress is measured against a checkpoint, the spot
  where it last made progress, in the current route field: an enemy you outrun is never
  "stuck" (GA v0.6.2 compared against the best distance it ever had, so moving away made
  chasers look stuck). Not counted as stuck: an enemy within melee reach on your level, a
  Lancer within 24 m that sees you or a Spitter within 19 m (holding range on purpose), one
  chasing you in sight, and one waiting at the spot nearest you that it can reach when the
  routes can't reach you (you on a crate, a standing stone or in deep water). Every stall
  of 6 s is logged for the test bot (`SLOG`: map, spot, type, cause).
- Last enemies: when 3 or fewer are left in a wave (nothing still to spawn or warp in),
  a small flat pink arrow points to each one: at the screen edge for one off screen, or
  pointing down above one on screen (`lastArrows`, `.earw`). No glow. Every hazard starts at wave 6
(`HZ.from`), shows a flat, crisp warning first, hurts enemies too, and nothing dodges it
automatically.
- **Scorched Outpost** (`outpost`, rebuilt in GA v0.7.1 on the levelled system, 120 × 120,
  turned 180° for two teams, north and south): a fortified Last Fist outpost under the
  burning sky. A square perimeter wall (outer faces at ±40, 4 m thick, 3 m high) whose top
  is a walkway (mid) with a parapet with gaps; a 10 m gate in each side, bridged at walkway
  height; ramps up to the walkway inside (two on the north and south walls, one on the east
  and west) and step blocks as double-jump routes. Two watchtowers (high, 6 m, 9 × 9) in
  opposite corners (south-east and north-west), each up a ramp from the walkway or a 4.5 m
  step block on the other walkway. In the centre a command bunker you can walk into (doors
  north and south, windows east and west, consoles and a map table) with a ramp up to its
  roof (mid) on the east and west, sandbags on the roof. Trenches (1 m deep, ramps at their
  ends) with sandbags on their lips, sandbag rings, crates, a wrecked tank and fuel drums
  inside; rocks and slabs outside. 8 spawn spots outside the walls, 35-55 m out. Hazard
  from wave 6: meteors, as before (a red ring of 3.2 m with a shrinking inner ring for 2 s,
  then an impact: 30 to the player, 60 to enemies; `HZ.met`). Since GA v0.15 one falls
  every 12 s at wave 6, down to one every 6.5 s from wave 14, and at most 1 in 4 is aimed near you (see "Strikes near
  you" under Cliff Station). The ring lies on the highest surface at its spot
  (ground, walkway, tower or bunker roof), and the impact hits only what is under open sky
  from 1.5 m below the ring to 4 m above it: inside the bunker you are safe.
- **Lava Rift** (`rift`, rebuilt in GA v0.7.1, 120 × 120, turned 180° for two teams, west and
  east): a deep canyon with the lava river (10 m wide, 1.2 m below the banks) down the
  middle. On each side a bank (0, 17 m wide), a mid shelf (3) and a high shelf (6) against
  the canyon wall. Ramps bank to mid shelf (two a side), caves (covered ramps through the
  rock) mid to high shelf (two a side), step blocks (1.5 and 4.5) as double-jump routes.
  Three rock bridges: a high arch in the centre (6 m, 6 wide, shelf to shelf, with low cover
  on it) and two low ones over the river (z ±30). Boulders on the banks and outcrops on
  the shelves. Lava hurts on entry and every second (12 to the player, 15 to enemies).
  Hazard from wave 6: the river widens over one bank's inner half (x 5 to 12) for 14 s,
  marked first by flashing yellow stripes for 3.5 s and a banner (`HZ.lava`, `MAP.lavaH`).
  8 spawn spots: the banks' far ends and the high shelves' corners.
- **Flooded Ruins** (`ruins`, rebuilt in GA v0.7.1, 120 × 120, turned 180° for two teams): a
  ruined city block in shallow water (0.35, 40% slower). Seven broken two-storey buildings
  (a centre one and three a side): ground floor, a second floor at 3 m and a roof at 6 m
  with parapets; doors (5 m) on two sides, windows on both floors, a stair inside up to the
  second floor and another up through a hole in the roof, a broken patch in each roof, and
  two rubble ramps outside up to breaches (5 m) in the walls at the second floor.
  Skywalks (6 m, 5 wide) join the roofs into two rings through the centre building
  (centre to west and east buildings, west to north, north to east, and the turn). Hazard
  from wave 6: the water rises in stages (wave 6 to 0.95, wave 8 to 1.6, wave 10 to 2.2;
  `HZ.wat`), each with a banner and flashing yellow waterline bands round every building
  for 5 s, then a 6 s rise. Water more than 1 m deep hurts every second (7 to the player,
  5 to enemies); the second floors and roofs stay dry. Enemies route round deep water and
  walk up the rubble ramps and stairs out of it; once the street is deep (or about to be),
  Bloomhost burst up through the roofs' broken patches and Axiarchs warp onto the roofs
  (`D.spawnDry`: two spots on each outer roof, never the centre one).

- **Plateau Isle** (`isle`, GA v0.6, 120 × 120, the same from all four sides): a round
  grassy plateau (high, 6 m, 55 across) in a deep sea, with a shallow sandy shelf round it
  (-0.5, walkable, 0.35 deep). A metal walkway 4 m wide runs round the map's edge at water
  level, with a larger platform (20 × 12) in the middle of each side; from each platform a
  straight ramp (7 wide, 16 long) climbs to the plateau, ending in a short flat landing.
  Second ways up: two jetties per side from the platform to a rock ledge (mid, 3 m) against
  the cliff, a double jump up, then another double jump onto the plateau. On top: 8
  standing stones (3.4 high) and a round metal pad (the start). Hazard from wave 6: a storm
  surge. The sea rises in stages (wave 6 to 0.45, wave 8 to 1.3, wave 10 to 2.0; the
  walkway goes shallow, then deep), each with a banner ("Storm surge: get up the ramps")
  and flashing yellow lines on the walkway edges first. The plateau and the ramps' upper
  halves stay dry; when every spawn spot is under deep water, enemies come up the ramps.
- **Cliff Station** (`cliff`, GA v0.6.1, 120 wide, deliberately one-sided: defenders hold
  the station, attackers come from the sea and the tunnels): a base built down a cliff in
  terraces, north to south. The cliff wall (nobody stands on it), with a tunnel mouth at
  each end of the upper deck. The upper deck (high, 6 m, 18 deep) with a closed control
  room (18 × 10, walls 4.2 high, 4 m doors on its south, east and west sides, a solid roof
  nobody stands on, consoles inside) and cover blocks. The catwalk level (mid, 3 m, 14 deep)
  with pillars, and low walls flush with its front edge (gaps between them). The dock
  (ground, 22 deep) with crates. The sea: a shallow strip (0.4 deep, walkable), then deep
  water past the map's edge. Ramps: dock to catwalk at the west end, the middle and the
  east end; catwalk to upper deck at two points (x ±23); step blocks against each terrace
  face as double-jump routes (dock 1.5 → catwalk 3, catwalk 4.5 → deck 6). Enemies come out
  of the sea onto the dock (6 spots) and out of the two tunnels (2 spots). Hazard from wave
  6: rockfalls on the upper deck. A flat red circle (radius 3.2, a shrinking inner ring as
  the countdown) for 2.5 s, then a rock falls from the cliff and hits anything inside: 30
  to the player, 60 to enemies. Since GA v0.15 one every 7 s at wave 6, down to one every
  3.5 s from wave 13. **Strikes near you** (`strikeSpot`, `HZ.near`, meteors and rockfalls): a strike has a 1 in 4
  chance to be aimed within 6 m of you, never less than 10 s after the last one that was; every other lands 24 m or
  more from where you stand when its circle appears. Its warning sound plays only within 30 m. Before and after:
  `dev/haztest.js`. The control room's roof keeps the inside
  safe, and no circle is put inside it.
  Measured (GA v0.6.1, the same bot on the upper deck): waves 1-3 and 6-8 against both
  factions, no errors; backstop respawns 0-2 per run; spawn-to-contact 5-8 s on average.
  Time to reach a player on the upper deck from the sea: Skitterlings 12-22 s, Shardlings
  14-27 s, Chitin Wardens 23-49 s, Bastions 35-77 s, all by the ramps.
- **The Spire** (`spire`, GA v0.6.2, 120 × 120, mirrored east-west): a tower in the middle,
  a mid ring (3 m, 40 × 46) round a high top (6 m, 20 × 22) with the spire itself (nobody
  stands on it) and two low walls. Ramps ground to mid on the north and south, mid to top
  on the west and east. From the top two bridges (4 m wide, high, 6 m) run east and west to
  two sniper perches (14 × 26, 6 m) with low walls facing the tower; under each bridge is
  open ground and the mid ring (stacked floors). Each perch has a ledge (3 m) below its
  north end as a double-jump route up, and you can drop down from it. On the ground: two
  mirrored shallow pools (0.3 deep, slow you), crates and low walls. Hazard from wave 6:
  lava spreads from the pools in stages (wave 6 to 14 m round each pool, wave 8 the south half,
  wave 10 the whole ground floor; GA v0.17, see its own section), each with a banner and flashing yellow stripes over the
  ground it will reach first; flat, with a hard edge. Lava
  hurts on the ground floor only (12 to the player, 15 to enemies, every second); the mid
  ring, top, bridges, perches and ledges stay dry, and enemies spawn on them once the
  ground spawn spots are under lava.
  Measured (GA v0.6.2, the bot on the top): waves 1-3 and 6-8 against both factions, no
  errors; backstop respawns 0-3 per run; spawn-to-contact 17-29 s on average (the longest:
  ground spawns 35-50 m out, the player up the tower). Time to reach a player on the top:
  Chitin Wardens 22-28 s, Bastions 35-50 s; on a bridge: Shardlings 10-12 s, Chitin Wardens 22-29 s; on a
  perch: Skitterlings 15-17 s, Bastions 45-54 s. Under a bridge, enemies on the ground reach
  you there; on the bridge, an enemy below can't hit you (checked).
- **Arcology** (`arcology`, GA v0.7.2, reworked in GA v0.8.1; 100 × 100, turned 180° for two
  teams): a Last Fist arcology block, indoors, two floors and a walkable roof, each its own
  place and colour: the ground floor (0 m, industrial, amber trim), the upper floor (5 m,
  research, teal) and the roof (10 m, command, red). Rooms (each half the same, turned):
  ground: a vehicle bay (APCs, a fuel truck, a vehicle ramp up its side slot), loading docks
  on a raised dock with a ramp and containers, a two-storey hangar with a dropship, a
  maintenance wing with a sunken pit (two ramps down, an engine, a press, a generator) and
  an L-shaped machine shop round a tool crib. Upper: a long hall with two side rooms, a glass
  service corridor, an L-shaped lab round the vehicle ramp's slot, labs with specimen tanks
  and benches, the server hall (rows of racks), the hangar's gantry and a mezzanine strip
  looking down into it, a split-level lab (a 1.6 m deck with its own ramp). Roof: a round
  walk-in war room (a holo table, consoles), an observation deck up a ramp (11.6 m, the
  highest spot), antenna masts, a landing pad, a shed, air handlers and low walls. The
  atrium runs from the ground to a walkable skylight and looks different on each level: a
  fountain and pillars and the two grand ramps on the ground, glass balconies with bays and a
  bridge across on the upper floor, the skylight's frame and curb on the roof. Ways up: ground
  to upper by the two atrium ramps and the two vehicle ramps; upper to roof by the long
  halls' ramps and the server halls' ramps (four each way, every one 6 m wide). Enemies
  arrive from vents, closets and corners (30 spots), never in sight (`MAP.hidden`). Start:
  on the bridge. Hazard from wave 6: the lockdown (below).


## Stuck enemies (GA v0.7)
A headless bot (god mode, 20 s steps of game time, moving between random reachable spots
every 30 s and off any spot that floods) played 10 waves on every map against both
factions, twice, on GA v0.6.2 (with the same stall logging and progress check added) and on
GA v0.7. Stalls are enemies with no progress along their route for 6 s.
| Map | Faction | Stalls v0.6.2 → v0.7 | Respawns v0.6.2 → v0.7 |
|---|---|---|---|
| Scorched Outpost | Bloomhost | 2 → 0 | 1 → 0 |
| Scorched Outpost | Axiarchs | 0 → 0 | 0 → 0 |
| Lava Rift | Bloomhost | 60 → 67 | 4 → 35 |
| Lava Rift | Axiarchs | 11 → 19 | 3 → 4 |
| Flooded Ruins | Bloomhost | 10 → 16 | 4 → 8 |
| Flooded Ruins | Axiarchs | 457 → 507 | 283 → 390 |
| Plateau Isle | Bloomhost | 14 → 33 | 3 → 11 |
| Plateau Isle | Axiarchs | 18 → 17 | 3 → 8 |
| Cliff Station | Bloomhost | 34 → 12 | 19 → 6 |
| Cliff Station | Axiarchs | 28 → 4 | 17 → 0 |
| The Spire | Bloomhost | 25 → 6 | 12 → 1 |
| The Spire | Axiarchs | 33 → 4 | 11 → 1 |
(Respawns and repeat stalls go up wherever an enemy is cut off for good, because the
backstop now fires at 10 s instead of 20 s. Plateau Isle against the Bloomhost, 6 more runs
each with the backstop held at 20 s: 15.8 stalls and 1.7 respawns a run on v0.7, 15.3 and
4.3 on v0.6.2: the same, within noise.)
Causes found and fixed (all in the levelled maps' code):
- The player where the routes don't reach (in deep water or lava, on a crate, a standing
  stone, or a ledge only a jump reaches): no enemy had a route, so they walked straight at
  the player into walls. Now the routes lead to the open ground nearest the player
  (`navFieldL`'s fallback, `F.fb`: every open node within 30 m seeds it at its distance
  plus twice its height difference), and an enemy waiting there is holding, not stuck.
- A body beside a cliff whose 1 m cell had only the other level's surface was put on the
  wrong node (`nodeOf`): an enemy on Plateau Isle's rim "was" on the shelf below and stood
  still above a player there. Now `nodeOf` takes the surface the body stands on, from a
  neighbouring cell if needed, and an enemy whose route drops off an edge walks on over it
  (`flowL`).
- The shortcut "straight at the player when the route is about straight" walked enemies into
  the side of a ramp (Cliff Station, the catwalk ramps) and the routes walked them back, over
  and over. Now it needs a walkable straight line (`walkLine`).
- Routes stepped onto a ramp from its side where the side was almost a step high; a body
  coming at it diagonally was pushed off and tried again (The Spire's mid-to-top ramps).
  Now a route steps onto a ramp from its side only where it's within 0.3 m (`buildNav`).
- Cliff Station: two low walls at x ±46 and ±40 on the catwalk front left a 1 m gap no
  enemy fits through, which the routes used. Moved to ±47 and ±39 (a 3 m gap).
- Lava Rift and Flooded Ruins (the old round-obstacle maps): enemies cut off on a raised
  path while a lava channel is widened, and Axiarchs warped onto rooftops they can't leave
  once the floor is deep water. These are the maps' layouts; both maps are rebuilt in Part 2
  of GA v0.7.
Left: short jams of several enemies on a narrow ramp or jetty (Plateau Isle's surge waves,
Cliff Station's Bastions), which clear on their own or through the backstop.
After the rebuild (GA v0.7.1; the same survey, two runs of 10 waves each, the bot now
shooting out to 26 m and at anything that sees it, so Lancers holding range at 22 m don't
stall a wave):
| Map | Faction | Stalls | Respawns | Waves |
|---|---|---|---|---|
| Scorched Outpost | Bloomhost | 0 | 0 | 20 |
| Scorched Outpost | Axiarchs | 2 | 1 | 20 |
| Lava Rift | Bloomhost | 0 | 0 | 20 |
| Lava Rift | Axiarchs | 1 | 1 | 20 |
| Flooded Ruins | Bloomhost | 2 | 2 | 20 |
| Flooded Ruins | Axiarchs | 0 | 0 | 20 |
| Plateau Isle | Bloomhost | 15 | 7 | 20 |
| Plateau Isle | Axiarchs | 3 | 2 | 20 |
| Cliff Station | Bloomhost | 0 | 0 | 20 |
| Cliff Station | Axiarchs | 0 | 0 | 20 |
| The Spire | Bloomhost | 0 | 0 | 20 |
| The Spire | Axiarchs | 11 | 10 | 20 |
Left: Plateau Isle's surge jams on the jetties (Bloomhost), and The Spire at wave 10 with the
bot parked on a crate in the lava-filled ground floor (one run: the enemies wait on the
mid ring's edge, the nearest dry spot, and the backstop moves them).

Stuck pass (GA v0.8): Plateau Isle against the Bloomhost and The Spire against the Axiarchs (7 and 10 backstop
respawns over 20 waves on GA v0.7.2):
- The Spire: with the bot on a crate in the lava-filled ground floor (waves 10+), the routes lead to the nearest dry
  edge (the perches' and mid ring's edges); several enemies took turns at that spot, none ever "progressed", so
  the backstop sent them away and they walked back. Now, while the player is where the routes don't reach, an
  enemy within 30 m and within 2 nodes of the best spot it has reached is holding, not stuck.
- Plateau Isle: Spitters behind the Skitterlings round you (no sight line past the standing stones), pushed back by
  them. Now an enemy blocked by its friends within 12 m of you along the routes is queued, not stuck.
- Left (the map's layout, not a fault): Chitin Wardens jamming each other on the 7 m ramps when the surge drives every
  wave up them, a Skitterling or Spitter left on a jetty or a ledge the surge cuts off (an island: the backstop is
  the right answer), and two Skitterlings abreast on a 3 m jetty (one routing lane wide).
| Run (2 × 10 waves) | GA v0.7.2 | GA v0.8 |
|---|---|---|
| Plateau Isle, Bloomhost: stalls / respawns | 15 / 7 | 6 / 2 |
| The Spire, Axiarchs: stalls / respawns | 11 / 10 | 0 / 0 |

## Rebuilt maps (GA v0.7.1)
Scorched Outpost, Lava Rift and Flooded Ruins are levelled maps now (`lvl: 1`), built with
the same builder as the GA v0.6 maps plus: walls with openings (`B.wall`: doors, windows and
breaches; the part under an opening is walkable, the rest nobody stands on), floors with
holes (`B.holes`), a 180° turn for the two halves (`MR`), textures scaled to the world
(`wuv`), Lava Rift's own lava shape (`MAP.lavaH`) and meteors on levelled maps. The old
round-obstacle code is still in the file but no map uses it.
Routing fixes found while testing them (they apply to every levelled map):
- A drop needs the column it falls down to be open (`buildNav`'s `fall`): routes went off a
  roof over its parapet onto the second floor below.
- A body falling more than a step takes its own cell's surface (`nodeOf`): one dropping
  through a hole in a roof flipped between the roof's route and the floor's and hung there.
- A no-standing solid wholly below a node (a building's wall under its roof) no longer
  makes the node a wall node or blocks `freeAt`: the roofs' skywalk joins were closed to big
  bodies.
- Skitterlings and Shardlings leap up to you only through open air (`leapOk`): under you on the
  floor below they leapt into the ceiling over and over.
- Progress for the backstop starts afresh when a body is back on the routes after being
  off them (big bodies brushing a wall node), so it isn't counted as stuck while it walks.
- Big bodies keep off wall and edge nodes, so every door, breach, stair, ramp and skywalk on
  the rebuilt maps is at least 4-6 m wide; ramps' low ends open onto the room; the bunker's
  ramps end on a lip past its wall.
Measured (GA v0.7.1, headless, 844 × 390 with touch; `dev/maptest.js`: the bot in god mode
held on the map's highest spot, shooting anything within 30 m it sees or that sees it):
| Map | Faction | Waves 1-3 | Waves 6-8 | Waves 10-12 | Respawns (1-3 / 6-8 / 10-12) | Spawn to contact, s (1-3 / 6-8) | Errors |
|---|---|---|---|---|---|---|---|
| Scorched Outpost | Bloomhost | done | done | - | 0 / 0 / - | 4.4 / 6 | 0 |
| Scorched Outpost | Axiarchs | done | done | - | 0 / 0 / - | 4.2 / 5.3 | 0 |
| Lava Rift | Bloomhost | done | done | done | 0 / 0 / 0 | 14.1 / 18.9 | 0 |
| Lava Rift | Axiarchs | done | done | done | 0 / 0 / 0 | 15.8 / 18.2 | 0 |
| Flooded Ruins | Bloomhost | done | done | done | 0 / 0 / 0 | 21.8 / 13.4 | 0 |
| Flooded Ruins | Axiarchs | done | done | done | 0 / 0 / 0 | 19.9 / 11.8 | 0 |
| Plateau Isle | Bloomhost | done | done | done | 0 / 0 / 0 | 9 / 6.2 | 0 |
| Plateau Isle | Axiarchs | done | done | done | 0 / 0 / 0 | 8.7 / 5.4 | 0 |
| Cliff Station | Bloomhost | done | done | done | 0 / 0 / 0 | 13.2 / 16 | 0 |
| Cliff Station | Axiarchs | done | done | done | 0 / 0 / 0 | 11.1 / 14.5 | 0 |
| The Spire | Bloomhost | done | done | done | 0 / 0 / 0 | 14.8 / 10.4 | 0 |
| The Spire | Axiarchs | done | done | done | 0 / 0 / 0 | 9.9 / 10.5 | 0 |
Time to reach the highest spot (one enemy at a time from the 4 spawn spots farthest from
it; melee: in reach on its level, Spitters and Lancers: in firing range with you in sight):
| Map | Faction | Fast melee | Ranged | Big |
|---|---|---|---|---|
| Scorched Outpost | Bloomhost | Skitterlings 18.9-26 s | Spitters 31.9-46.7 s | Chitin Wardens 36.6-50.4 s |
| Scorched Outpost | Axiarchs | Shardlings 17.3-23.7 s | Lancers 26.3-39.4 s | Bastions 57.5-79.2 s |
| Lava Rift | Bloomhost | Skitterlings 13.5-13.7 s | Spitters 20.4-20.5 s | Chitin Wardens 25.5-25.6 s |
| Lava Rift | Axiarchs | Shardlings 12.4-12.4 s | Lancers 16.2-16.3 s | Bastions 40.1-40.3 s |
| Flooded Ruins | Bloomhost | Skitterlings 16.5-25.4 s | Spitters 26.6-51.2 s | Chitin Wardens 32.1-49.5 s |
| Flooded Ruins | Axiarchs | Shardlings 15.1-23.1 s | Lancers 21.4-44.3 s | Bastions 50.4-77.6 s |
| Plateau Isle | Bloomhost | Skitterlings 7.9-7.9 s | Spitters 8.7-8.7 s | Chitin Wardens 14.8-14.8 s |
| Plateau Isle | Axiarchs | Shardlings 7.2-7.2 s | Lancers 5.9-5.9 s | Bastions 23.3-23.3 s |
| Cliff Station | Bloomhost | Skitterlings 9-14.4 s | Spitters 13.3-22 s | Chitin Wardens 16.9-27.3 s |
| Cliff Station | Axiarchs | Shardlings 8.2-13.1 s | Lancers 11.7-16.8 s | Bastions 26.5-42.9 s |
| The Spire | Bloomhost | Skitterlings 12-16.1 s | Spitters 20.3-28.8 s | Chitin Wardens 23-30.8 s |
| The Spire | Axiarchs | Shardlings 10.9-14.7 s | Lancers 16.5-24.5 s | Bastions 36.1-48.4 s |
Late hazard (waves 10-12, the hazard at full: Ruins' water at 2.2, Rift's widening, Plateau
Isle's surge at 2, The Spire's lava over the whole ground floor): every run finished waves
10-12 against both factions with the bot on the highest spot; spawns move to the dry spots
when every spawn spot is under (or about to be under) deep water or lava (Ruins' roofs,
Isle's and Spire's upper levels), never where they'd die at once.
Enemy deaths in water on Flooded Ruins: 0 in waves 6-8 (and 0 over 10 waves of the random-
post bot, both factions, twice) against 50-61 in waves 6-8 on GA v0.5's version: the
street is never the only way, the rubble ramps lead up out of it.

## Arcology (GA v0.8.1 rework)
Built with the levelled builder (`MAPDEF.arcology`, half the map written once and turned by `MR`): helpers for walls with
doors, seals, arches and windows (`wl`; every door and seal is a lockdown door), rails, ramps with sloped side rails, boxes
and tanks; floors as slabs with holes (the atrium, the ramps' slots, the hangar, the pit). The round war room collides as
rows of boxes (a digital circle) and draws as cylinder arcs.
- Look: flat panelled metal and tiles, one accent per level (amber ground, teal upper, red roof), the Red Oath's
  red stripe (`oathM`, unlit since GA v0.21.1, passed as the map's `D.stripe`; blue before GA v0.21) on ramps and edges, yellow-and-black hazard stripes, glass as flat pale panels; no glow, halos or blur.
- Draw calls: plain-colour pieces share one vertex-coloured material per chunk (`mergeMeshes`' fourth argument, `D.vc`,
  Arcology only), so a room's dozen colours cost one call. 60 sampled spots × 4 headings (`dev/calls.js`): 56 on average,
  90% under 77, at most 89 (GA v0.7.2's Arcology: 70, 115, 162).
- Routing (Arcology only, `D.tw`; the six other maps' grids are unchanged): a neighbour whose column is filled from the
  floor to over head height, or holds a box too high to step onto, is a wall, not a drop (else every node beside an upper
  wall or desk counted as a ledge over the floor below); a link between two cells also checks the line between them for a
  rail or thin wall, with a quarter metre to spare (the ramps' side rails sit between cell centres); and the smoother line
  two nodes ahead (`flowL`) is only taken when the body's straight line to it brushes nothing (`lineHit`). Before the last
  two, Skitterlings and Shardlings pinned themselves on the end of a ramp's rail: 160-180 backstop respawns in 3 waves.
- The lockdown (`LOCK`, `LK`, `lockTick`, `doorSet`, `lkOk`): 56 blast doors (room doors and corridor seals). From wave 6 a
  group of doors is picked; their striped frames flash for 4 s with a banner ("Lockdown! Blast doors sealing"), then they
  drop (a 0.7 s shutter) and stay shut 60 s; meanwhile the next group is picked, flashes, and the two swap. Group size: 4
  doors at waves 6-7, 7 at 8-9, 10 from 10. A door joins a group only if, with the whole group shut, every routing node that
  reaches the atrium and back with all doors open still does, for small and for big bodies, both ways (`lkOk`). A shut
  door's nodes are blocked in the routes, so enemies re-route at once; a body in the doorway is pushed out to either side.
- Out of view: the merged meshes are split by level and quarter (`D.chunk`; the ramps and the atrium their own chunks), and
  `D.cull` hides levels more than one away from the camera's.
- Spawns indoors: 30 spots, the 28-46 m band preferred (`MAP.spawnR`); all 30 reached by small and big bodies.
Measured (GA v0.8.1, headless, 844 × 390 with touch; `dev/maptest.js arcology <foe> -36,40,11.6` with LATE=1, `dev/locktest.js`):
| Test | Bloomhost | Axiarchs |
|---|---|---|
| Waves 1-3, bot held on the observation deck (11.6 m) | done, 0 respawns, 0 stalls | done, 0 / 0 |
| Waves 6-8 (lockdown on) | done, 0 / 0 | done, 0 / 0 |
| Waves 10-12 (10 doors a group) | done, 0 / 0 | done, 0 / 0 |
| Spawn to contact, s (1-3 / 6-8 / 10-12) | 21.5 / 25.4 / 26.8 | 22.5 / 26.1 / 25.7 |
| Roaming bot, waves 6-12 (`locktest.js`) | 10 swaps, up to 10 shut, 0 enemies without a route in 615 checks, 2 stalls, 0 respawns | 13 swaps, up to 10 shut, 0 of 814, 0, 0 |
| Errors | 0 | 0 |
Time to reach the observation deck (one enemy at a time from the 4 spawn spots farthest from it): Skitterlings 23.9-27.4 s,
Spitters 46.9-54.9 s, Chitin Wardens 47.7-54.2 s; Shardlings 21.9-25.1 s, Lancers 41.6-48.5 s, Bastions 74.9-85 s.
Frame time (headless, the average over 3 s at each spot): atrium ground 1.21 ms, atrium upper 1.13, roof 1.07, vehicle
bay 1.06, labs 1.01, server hall 1.04, hangar 1.27, war room 1.12 (The Spire 1.06). Spawn to contact is longer than
GA v0.7.2's (15-20 s): the map is bigger inside and the bot stood on the highest spot.
The lockdown's route test cost about 6 ms at once in GA v0.7.2 (one door every 0.2 s while a group is picked).
GA v0.8 spreads that test over frames (`lkJob`, `lkStep`, `lkRun`): one candidate door at a time, worked on in
slices of about 0.6 ms a frame with no allocations, the next candidate 0.2 s after the last one finished. The answer
is the same as testing at once: 300 random door sets, the sliced test against GA v0.7.2's whole test, 300 the same
(`dev/lockslice.js`). Waves 10-13 with the bot on the roof: about 400 slices, a group of 10 doors picked and swapped
as before; a handful of slices measured 1-4 ms headless, and every one of those was a single 256-node step taking
that long, which is a garbage-collection pause landing in the slice (the step itself is microseconds: a bare loop
timed the same way shows the same rare spikes).

## The Clinic (GA v0.26)
The white hospital of the campaign's "The Lunch" as a normal map: `MAPDEF.clinic`, its globals before "spawn spots on a levelled map". Later the first mission
plays on it, so **these rooms stay where they are**. No story, no civilians, no mission logic yet; no armour set.

**Coordinates.** The plan is in metres, x west to east 0-75, z north to south 0-42 (the lawn to 56). The game's world is the plan minus (37.5, 21): `X = x - 37.5`,
`Z = z - 21`. Floors at y 0, 5 and 10; rooms are 4.6 m high. In the generator every helper (`at`, `wl`, `bx`, `inv`, `pt`, `pic`) takes plan numbers.

| Zone (`CLZ`) | Room | x | z |
|---|---|---|---|
| 0 | Ambulance bay (roll-up door in the west wall, the ambulance) | 0-19 | 0-14 |
| 1 | Pharmacy (counter with a shutter to the corridor) | 19-36 | 0-14 |
| 2 | Break room (the birthday) | 36-54 | 0-14 |
| 3 | Stair B, ground | 54-75 | 0-14 |
| 4, 5, 6 | Ground corridor, west, middle, east | 0-75 | 14-22 |
| 7 | Tithe hall | 0-23 | 22-42 |
| 8 | Lobby (reception desk, Stair A) | 23-55 | 22-42 |
| 9 | Waiting room (children's corner in the southeast) | 55-75 | 22-42 |
| 10 | Ward 1 | 0-25 | 0-14 |
| 11 | Gideon's room (one bed, a rug, a desk, books) | 25-42 | 0-14 |
| 12 | Supply room | 42-54 | 0-14 |
| 13 | Stair B, second floor, and the closet west of it (x 54-58) | 54-75 | 0-14 |
| 14, 15, 16 | Second corridor | 0-75 | 14-22 |
| 17 | Ward 2 (Stair C's foot in its southwest) | 0-23 | 22-42 |
| 18 | Second-floor balcony | 23-55 | 22-42 |
| 19 | Surgery (glass north and west walls) | 55-75 | 22-42 |
| 20 | THE COLD ROOM (locked cabinet at 1, 1.2) | 0-33 | 0-18 |
| 21 | Label room | 33-54 | 0-14 |
| 22 | Stair B, third floor | 54-75 | 0-14 |
| 23, 29, 24, 25 | Third corridor: before the freight room, the link, middle, east | 0-23, 23-33, 33-55, 55-75 | 18-26, 18-22, 14-22, 14-22 |
| 26 | Freight lift room (lift doors in the west wall at z 30.2, Stair C's top) | 0-23 | 26-42 |
| 27 | Third-floor balcony | 23-55 | 22-42 |
| 28 | Records room (tight corners) | 55-75 | 22-42 |
| 30 / 31 | The lawn / everything outside the hedges | 0-75 | 42-56 |

The opening over the lobby is x 28-50, z 25-37 on both upper floors (a metre narrower than planned, so the widest bodies can walk right round the balconies), the
skylight above it at y 15 with panes missing, where flyers and pods come in.

**Doors** (gaps in the walls, no leaves; every one 3.5 m or wider):

| Floor | In the wall | Gaps |
|---|---|---|
| Ground | north row to corridor, z 14 | bay x 10-15, pharmacy 29-33 (and the counter window 20.5-27), break room 43-48, Stair B 55-60 and 66-71 |
| Ground | corridor to south row, z 22 | Tithe hall x 7-12, lobby arches 25-33 and 45-53, waiting room 62-67 |
| Ground | between rooms | x 19 z 5-9, x 36 z 4-8, x 54 z 8-12; Tithe hall to lobby x 23 z 30-35; lobby to waiting room x 55 z 24-28 and 34-39 |
| Ground | to the lawn, z 42 | front doors x 36-42 (glass beside them), side doors x 8-12.5 and 62-66.5 |
| Second | z 14 | Ward 1 x 3-8 and 17-22, Gideon 31-35, supply 46-50, closet 54.3-57.9, Stair B 70-74 |
| Second | others | Ward 2 z 22 x 12-17 and x 23 z 27-32; x 25 z 4-9, x 42 z 4-8, x 54 z 8-12; surgery z 22 x 63-68 and x 55 z 27-32 |
| Third | cold room | z 18 x 14-19 (corridor), x 33 z 5-10 (label room) |
| Third | others | label room z 14 x 41-46; Stair B z 14 x 54.3-57.9 and x 54 z 1.5-6; freight room z 26 x 9-14 and x 23 z 30-35; records x 55 z 27-32 and z 22 x 65-70 |

**Stairs** (13.5 m long for 5 m up; a steeper one stops the widest bodies at the top step):

| Name | From | To |
|---|---|---|
| Stair A | lobby, foot z 38.5, x 36-42 | second-floor balcony, z 25 |
| Stair B, lower | ground, foot x 56.5, z 0.5-7 | second floor, x 70 |
| Stair B, upper | second floor, foot x 71.5, z 7.2-13.8 | third floor, x 58 |
| Stair C | Ward 2, foot x 18.5, z 36-41.5 | freight lift room, x 5 (the mission will lock it) |

**Red line**: x 38.8-39.2 from the lawn to z 39.6, west to x 29.4, north to z 32.3, west into the Tithe hall to x 6.4. **Start**: (44.2, 35) in the lobby, facing the front doors.

**Hiding places for the mission's civilians** (plan x, z; every one clear of routes):

| # | Floor | Spot | x, z |
|---|---|---|---|
| 1 | Ground | behind the ambulance, by the north wall | 7.4, 2 |
| 2 | Ground | between the crates and the roll-up door | 1.5, 3 |
| 3 | Ground | under the bay's rolling bed | 12.4, 4.3 |
| 4 | Ground | behind the pharmacy counter | 23.5, 12.4 |
| 5 | Ground | the pharmacy's back aisle | 27.5, 1.9 |
| 6 | Ground | behind the red sofa in the break room | 37.8, 13.3 |
| 7 | Ground | under the birthday table | 45.5, 2.3 |
| 8 | Ground | the far corner beside Stair B | 73.8, 4 |
| 9 | Ground | inside the reception desk | 48.5, 31.6 |
| 10 | Ground | behind the recliners along the Tithe hall's south wall | 15.4, 40.6 |
| 11 | Ground | the children's corner | 73, 40.6 |
| 12 | Second | under Ward 1's fourth bed | 13.8, 1.7 |
| 13 | Second | behind Ward 1's curtain in the south row | 12.2, 13 |
| 14 | Second | under Gideon's bed | 33, 1.8 |
| 15 | Second | behind Gideon's armchair | 26.3, 12.8 |
| 16 | Second | the supply room's south corner, behind the crates | 52, 11.9 |
| 17 | Second | behind the supply room's long shelf end | 43.8, 9.4 |
| 18 | Second | the closet by Stair B, behind the linen cart | 55, 1.2 |
| 19 | Second | behind Ward 2's bed curtain, southwest | 1.8, 30.4 |
| 20 | Second | the nook under Stair C, beside the shelf | 2.8, 39.4 |
| 21 | Second | under the surgery's table | 65, 32 |
| 22 | Second | the surgery's south counter, behind the curtain | 63, 40.9 |
| 23 | Third | the cold room, by the locked cabinet | 2.3, 2 |
| 24 | Third | the cold room's blind lane end | 31.9, 14.6 |
| 25 | Third | under the label room's long table | 38, 3.7 |
| 26 | Third | behind the freight pallets | 21.2, 39.2 |
| 27 | Third | behind Stair C's parapet | 19, 38.8 |
| 28 | Third | the records room, inside the shelf corner | 72.8, 40.2 |
| 29 | Third | the records room, behind the west shelves | 57, 40 |

**Three things nobody explains**: the "HAPPY 49TH" banner, cake and cups in the break room; the framed photo of opening day on the west side of Stair A (35.9, 27.3), the Czar
standing in it; the Czar's face on every paper cup. All three draw `CUE`'s Czar portrait into the map's picture sheet.

**How it is drawn.** One picture sheet (signs, bags, boxes, files, the photo) with a white corner: `D.vc = {m, a, u, v, b}` lets `mergeG` put plain colours, unlit parts and
printed parts into one mesh, so a zone is one draw call for everything solid, one for its small things (chunk + 64, not drawn past 26 m on your floor, 18 m on another), one for its glass.
`CLPV` says which zones can be seen from which (a bit each); **run `dev/clinicpvs.js out.json` again whenever a wall or a big thing moves** and put the table in, then
`dev/clinictest.js seen`. The table is several passes joined (`OFF` and `N` move the eye spots, `JOIN` joins). Small items have no body; big ones do (`f.s`), and count as cover.

**Walls that meet, things that float** (GA v0.29): `node dev/gaptest.js` looks at every 5 cm of every room's edge, at eleven heights (a million looks), for a place that is open though it is no door, window or planned opening, also with the walls of
"Lights out" broken open, and lists every piece that touches nothing. Run it when a wall or furniture moves. Two inner walls that end at the same corner need the square between them filled (it was open at plan (23,26), (55,22) and
(33,18) on the third floor and (23,22) on the second). `node dev/wallshots.js [folder]` takes the pictures.

**Glass** (`D.glass`): front doors' side panes, the surgery's walls, the balcony rails. A pane stops bodies, not shots, sight or beams; a player's shot, an enemy's shot or a blast takes it out
(`glHit`, `glBlast`: its triangles collapse in the zone's one glass mesh, its solid is switched off). `glReset` puts all back at a new run. The routes don't change; whoever is pushed can now fall through.

**Blackout** (`haz:'blackout'`, `BK`, `bkTick`, `H.bk`; from wave 6): a banner and 4 s of flicker (at most 2 a second), one floor dark for 25 s, 1.5 s of light, another floor (never the same twice running; yours
55% of the time when it can be). Lit and unlit materials of that floor's zones go to a deep blue (`BK.T`), the lamps with them while you stand on it; red strips along the walls and shutters over the windows appear. Enemies, guns, shots, pylons,
lockers and pickups keep their own brightness. No damage, and nothing about it is told to the enemies.

**Routing** (`D.lnb:1`; every rule below only where it is set, the other maps' routes are number for number as before, `dev/buildtest.js`):
- `D.after`: big bodies keep to nodes with 1.35 m free all round, square, the way bodies meet boxes.
- `wideL`: every body wider than .72 m (Heavy, Lancer, Spitter) takes those wide lanes too; pushed into a pocket off them, it takes a small body's way out for 2.5 s (`e.nwT`).
- A body off the routes doesn't aim at a node behind a wall or pillar (`flowL`), and looks 4 m round, not 2; nobody aims two nodes ahead past a corner.
- The routes lead to you from the spots with nothing standing between (`navSeed`): through Stair A's thin side wall two Shardlings once waited for ever.
- A Red Oath soldier takes no cover or perch a stair away (`lfReach`: 34 steps, and not 12 farther from you by foot), and is only "lost" after 35% longer: the floors are wide.
- `shotInk`: the Axiarchs' and the Lancer's nearly white beams and lines are deep orange and red here.

Racks,
stations and lockers are `CLSI` (used as `SITES.clinic`; small things keep away from them), pylons `PYLS.clinic`, arrivals `D.spawns` (47, every one on a wide lane). `dev/sites.js` and `dev/pylons.js` pair far-apart spots on a map that isn't mirrored.

**Tests** (`dev/clinictest.js [parts] [foes]`): `rooms` (every room from every arrival spot, small and big, and each stair by itself), `flow` (one body at a time set down all over: does it get nearer?), `held`
(the bot at `SPOT`, the wave sets, any `MAP`), `roam`, `glass`, `blackout`, `seen`. Pictures: `dev/clinicshots.js`.

**Measured (GA v0.26)**, waves 1-3, 6-8 and 10-12, all three factions, the bot unhurt:

| | Runs | Came back in | Stuck over 8 s |
|---|---|---|---|
| The Clinic, held in the cold room | 9 | 11 | 3 |
| held on the third-floor balcony | 9 | 5 | 3 |
| held in the lobby | 9 | 4 | 5 |
| Arcology, held at 0, -6, 5 | 9 | 21 | 18 |
| The Clinic, roaming | 9 | 14 | 9 |
| Arcology, roaming | 9 | 80 | 27 |

Nearly all of what comes back is the Red Oath's slow machines that lost sight of you, not stuck ones. Every run ended. The held bot shoots out to 45 m (30 before): a Marksman in the label room snipes
into the cold room from 34 m, and a bot that couldn't answer waited for ever. Drawing: the empty map 50 draw calls on average, 99 at worst (Arcology 66, 104); a late wave with a boss at most 135 (Arcology 153),
1.7 ms a frame in both. More triangles than Arcology (66,000 on average against 19,000). Start to menu at 4x slower: 1.27-1.31 s, before 1.24-1.28 s. Not measured on a phone.

## Levels (GA v0.6)
The new maps (`lvl: 1`) are built from solids instead of the old round and box obstacles
(since GA v0.7.1 every map; every function for them ends in `L`):
- Heights: ground 0, mid 3 m, high 6 m. A single jump reaches about 1.6 m, a double jump
  about 3 m. Ramps are walkable slopes. Dropping from any height is allowed, no fall damage.
- Solids (`LV(D,G)` builds them): a box `{k:'b',x0,x1,z0,z1,b,h}`, a ramp
  `{k:'r',…,h0,h1,ax,up}` and a disc `{k:'c',cx,cz,r,b,h}`; `nw` marks one nobody stands
  on (walls, roofs, the spire). A solid with its bottom `b` above the ground can be walked
  under (bridges). Each has an invisible collision box for bullets and cover; the visible
  meshes are merged by material. Bucketed in 4 m cells (`solNear`).
- Movement: `floorL` (the highest surface no more than a step, 0.6, above the feet),
  `ceilL`, `pushOutL` (a body against every solid taller than a step), `solidAt` (bullets,
  grenades, spit). The player and enemies walk smoothly up and down ramps (a body on the
  ground snaps down a slope up to 0.65 below), and bump their heads on what's above.
- Routing grid (`buildNav`, built once per map): 1 m cells, one node per surface with
  headroom (a bridge and the ground under it are two nodes). An edge goes to a neighbour's
  surface up to a step higher, or down any height. A diagonal step needs level ground on
  both sides (no corner cut over a drop). A node is a `wall` node when a neighbour has no
  landing or a tall solid touches its 1 m square (a low wall thinner than a cell), and an
  `edge` node when a neighbour is more than a step below.
- Distance fields (`navFieldL`, rebuilt every 0.5 s): along the routes from the player, one
  for small bodies and one for big bodies (radius over 1: Chitin Wardens, Bastions) that keep off
  `wall` nodes. Every body uses an `edge` node only to drop off it, so routes keep a cell
  back from ledges and ramp sides. A body that ends up off the routes steps back to the
  nearest routed node on its level. Deep water and lava nodes are blocked (`hzRefreshL`), with an escape field
  to the nearest dry node (`escL`).
- Enemy step (`enemyL`): straight at you when the route is about straight on your level,
  otherwise down the field (`flowL`: the node after next when the line to it stays on open
  ground). Every enemy uses ramps. Skitterlings and Shardlings also leap up a ledge of 3 m or
  less when within 5.5 m of you; Chitin Wardens, Bastions and Lancers never leap. Any enemy drops
  down. It never steps or is pushed into deep water or lava on its own (it slides along the
  edge instead), stands on a surface its centre is within 0.3 m of, and walks out when the
  hazard spreads under it. Lancers and Spitters holding their range never step off a ledge.
  "Close" needs your level (within 1.3 m of height): an enemy below you isn't in reach.
- Backstop and last-enemy arrows work on every level: progress is measured as the
  distance along the routes, not the straight line.
- Stacked floors (The Spire's bridges): the player, enemies, bullets, grenades and spit all
  handle a floor over another (each surface is its own routing node, a body stands on the
  surface below its feet and bumps its head on the one above, bullets hit the bridge's
  collision box). An enemy below you is never "close": melee needs your level.
- Horde pacing (`spotL`): each map has 6 to 8 spawn spots; each spawn (and Axiarch warp-in,
  and a backstop respawn) picks one out of your line of sight and 35 to 50 m away when it
  can, otherwise the nearest to 42 m preferring unseen ones; spots under deep water or
  lava are skipped (the map's dry spots stand in when all are).
- Lockers and stations (`SITES`): fixed spots per map, found by `dev/sites.js` (see "Scrap, lockers and ammo").
- Measured (GA v0.6, headless bot held on the plateau centre, god mode): Plateau Isle waves
  1-3 and 6-8 against both factions, no errors; backstop respawns 0 (waves 1-3) and 1-2
  (waves 6-8, enemies caught by the surge on the walkway); spawn-to-contact (first in your
  sight within 30 m) 9-13 s on average. Time to reach a player standing on the plateau's
  centre: Skitterlings 8-13 s, Shardlings 7-12 s, Chitin Wardens 24-27 s, Bastions 23-46 s, all by the
  ramps. Frame time about 1.2-1.7 ms headless (the old maps 0.9-1.9).

## PvP-ready map data
Unused for now. Every new map stores `D.pvp = { a, b, ffa }`: team A's 4 spawn spots, team
B's 4, and 8 free-for-all spots, each `[x, z, y]`. Design rules for these maps: about 120 m
across, every high point has at least two ways up, no spot is safe from every angle, and
long sightlines are broken by cover.
- Plateau Isle: team A on the north platform, team B on the south one (2 on the platform,
  2 on the walkway behind it); free-for-all: the four platforms and the four walkway
  corners. Same from all four sides.
- Cliff Station: team A (defenders) in and beside the control room; team B (attackers) on
  the sea edge and in the two tunnels; free-for-all spread over the dock, catwalk and deck.
- The Spire: team A on the west perch and the west ground floor, team B the mirror on the
  east; free-for-all: the four corners and four points on the north and south edges.

## Enemy factions
- **Bloomhost**: a swarm that pours out of four hives. Skitterlings (fast melee, leap at
  you), Spitters (keep their distance and spit acid globs) and Chitin Wardens (slow, tough, hit
  hard). Wave n: 5 + 3n Skitterlings; Spitters from wave 2; Chitin Wardens from wave 4.
- **Axiarchs**: fewer, tougher, shielded, fighting round their pylons (see "The power field").
  - Warp-in: a flat, crisp gold ring on the ground for 1.5 s, at least 15 m from the
    player, then the warrior arrives (`startWarp`, `warpSpot`, `WARP_T`, `WARP_MIN`).
  - Shields: every Axiarch has a shield that soaks damage first and recharges (60% a
    second) after 3 s without a hit (`SH_WAIT`, `SH_RATE`). A thin blue bar above each
    one; a crisp blue spark when a bullet hits a shield or a barrier.
  - Shardling (wave 1+): fast melee, light shield (30 health, 22 shield); leaps at a
    player on cover like a Skitterling.
  - Lancer (wave 2+): keeps 13-22 m away; stops, shows a thin crisp red aim line at the
    player for 1 s, then fires a beam (24) along that line. It hits only if the player is
    still within 0.75 m of the line and no cover is in the way (`LANCE`, `lancerAim`,
    `lancerFire`). Out of sight for 2 s, it walks in until it can see the player.
  - Bastion (wave 4+): slow and heavy (200 health, 80 shield), turns at 0.8 rad/s, with a
    barrier in front that stops bullets (a real mesh the shot ray hits; the aim assist
    never reaches past it). Beat it by flanking, or by shooting from above (a jump or a
    tower clears the barrier's top).
  - Wave n: 5 + floor(1.6n) Shardlings; 1 + floor((n-2)/2) Lancers from wave 2;
    1 + floor((n-4)/3) Bastions from wave 4; at most 14 alive or warping at once.
  - Look: dark obsidian stone (flat shading) with pale gold panels in flat colour and
    small floating parts. No glow, halos, blur or soft outlines.
  - Wave length (headless bot, god mode, game seconds, median): wave 4 Bloomhost 27.8,
    Axiarchs 27.7; waves 5-6 about 28-33 against 29-32 in clean Axiarch runs, with some
    slow outliers where the bot failed to get round a Bastion.

## The power field (GA v0.16.1)
- Axiarch runs have four **pylons** a map at fixed, mirrored spots (`PYLS`, found by `dev/pylons.js`: flat open ground, dry at every stage, 5 m or more
  from lockers and stations, away from doors, spawn spots and the start; with all four standing every body still gets everywhere it did). The old obelisks are gone.
- Each: 500 health behind a 200 shield (the usual 3 s wait; its own field doesn't speed it up). Not an enemy: never in `E` (array `PY`), no aim assist, no kill.
  Every gun and blast hurts it (`pylHurt`); sentries leave it alone. Cracks under half health, light lines dark while its shield is down.
- **The field**: within 12 m (and 6 m up or down) Axiarch shields recharge 3x as fast (`inField`, `PYC.k`). A flat blue ring on the floor shows it (`floorRing`).
- **Warp-ins**: 65% try a spot 2.6-10 m from a whole pylon (`pylSpot`), still 15 m or more from you and out of your sight; else the usual spots (`spotL`).
- Broken: shards, a stump, no field until the next wave starts (`pylWave`). Scrap 40 the first time each is broken in a run, 15 after (so nobody farms them).
- **Routes**: anything that stands in the way for a while goes through `hzRefreshL` (`nodesBy`) and must change `DYK`, part of `hazKey`. A pylon's nodes stay closed
  when it is a stump, so breaking one never changes a route. Its solid and cover are switched like a blast door's (`s.b` = 1e10 when off).
- `node dev/axtest.js [pylon,warp,guns] [maps]` checks it; `node dev/axshots.js out [scenes]` takes the pictures (`screenshots/v016-pylon*.png`).


## The new Axiarch enemies (GA v0.16.2)

Six more, all with the recharging shield, a head zone (`HZX`: the hidden hit parts, the last one the head), scrap, a
Practice button and a line in the end summary. Numbers in `NAX`, test counters in `AXT`, code in the block "the Axiarchs' new
fighters"; `axTick` runs their fields, bolts and edge arrows each frame, `axClean` removes whatever one leaves behind.

| Enemy | Tier, from wave | Health + shield | Scrap | What it does |
|---|---|---|---|---|
| Wraithwing | 1, wave 2 | 26 + 18 | 12 | flyer; stands still between hops of 2-4.6 m; nothing hits it for 0.3 s after a hop; gold flash 0.4 s, then a visible bolt (8, 20 m/s) at where you are |
| Riftstalker | 2, wave 4 | 80 + 55 | 22 | shimmer and four falling notes 0.6 s before it arrives beside you, 0.42 s wind-up, blow 20; after a hit it blinks away the same way |
| Gravemantle | 2, wave 5 | 330 + 110 | 30 | violet ring of 6 m: you move at 60% inside it; slam 24 within 3.5 m, red ring 0.85 s ahead |
| Voidcarrier | 2, wave 6 | 280 + 130 | 34 | unarmed flyer; its ring (9 m) is a power field over whoever is under it; warp-ins can come under it |
| Parallax | 3, wave 8 | 170 + 110 | 36 | hangs back up to 7 s; an ally within 15 m under 30% health and nearer to you: double flash at both spots for 0.5 s, then they trade places; blade 22 |
| Astral Marksman | 3, wave 9 | 75 + 65 | 34 | gold laser 1.5 s, 30 damage only if it still sees you; the hit marks you 5 s (+25% from every Axiarch); moves after two shots |

- Waves: fewer Shardlings, Lancers and Bastions than before from wave 2 on, to make room.
- The Riftstalker never arrives straight behind you (at most about 110 degrees off where you look), and only one arrives at
  a time (1.1 s apart). Freezing one stops everything it does, also the fields.
- An arrow at the screen's edge (violet or gold) points at an arrival or a laser that is off screen. HUD: MARKED with
  the seconds left, SLOWED.
- The Marksman runs the Last Fist Sniper's code (`sniperB`, `sniperSpot`) with its own numbers (`snC`). Crouching behind
  cover breaks its lock, as with the Sniper.
- The Voidcarrier's field doesn't speed up its own shield or another Voidcarrier's.
- `T.fly>1` now only means a big flyer; the Skywyrm's own things ask for `T.long`.
- Tests: `node dev/axtest.js wing,bolt,rift,grav,carr,para,mark [maps]`; pictures `dev/axshots.js`, and
  `PRE=v016 node dev/artshots.js <out> close,far axiarchs <types>`.


## The Spire's lava (GA v0.17)
Until v0.16.3 the second stage was a 30 m disc round each pool, which left dry patches between the pools and in the south corners with no way out. Now:
- `lavaMap` works out, once, how far every spot of the ground floor is to walk from the north ramp's foot (over ground big bodies fit first, then the rest).
  Past the first stage (discs of 14 m, as before) the lava takes the longest walk first (`lavaL`, `lavaD`, level `H.lr` 14-30-130). Every step of the way from a dry spot to the
  ramp is nearer to it, so that way is dry too: nothing can be cut off, at any moment of the growth, for you or for big enemies.
- Stage 2 (wave 8): from the channels beside the south ramp over the south and up both sides to 58 m from the north ramp, 6 s warning, 15 s to run (about 6 m a second).
  Stage 3 (wave 10): the rest, ending at the ramp's foot, 6 s warning, 11 s. The stripes flash first, then stay ahead of the lava while it runs.
- Drawn as one flat sheet cut along the same edge the rules use (`lavaSheet`), and one for the stripes.
- `node dev/lavatest.js [shots]`: 389 levels from 0 to 130, small and big bodies: 0 dry spots cut off. Walking 5 m/s from the moment stage 2 is announced, from six
  spots in the south: always out without damage. `dev/stationtest.js` has no exception for The Spire any more.
- Stall checks v0.16 had skipped (`node dev/stalltest.js isle,cliff bloomhost,lastfist 4,5,6,7,8`, you on the highest spot): all waves end, longest 65 s; The Spire
  waves 6, 8, 10 against all three factions: all end.

## Combined arms: spotting and artillery (GA v0.17.1)
The numbers are in `ARM`; the test counters in `ARS`; pictures `screenshots/v017-*.png`.
- **Machines** (`T.mach`): their own bodies (`makeMach`: hit boxes from `HZL`, the art from `ART`), a pose each (`reconPose`, `artilPose`), a wreck of armour plates (`wreck`).
  `T.hv` = heavy: the wide routes only, drops in alone with the big pod marker, 1.9 m of room for its spots.
- **Recon Drone** (tier 1, 24 health, 10 scrap; one from wave 2, one more every 5 waves, at most 3): circles you 11 m away and about 4 m up (`airOrb`), and flies straight
  for you once it has lost you for 1.5 s. When it can see your head it stops in the air and locks on for 2 s: two flat red lines (one on you, one sweeping), the
  SPOTTED sign (`#axsp`), a red arrow at the screen's edge if it is behind you. Any damage, or 0.35 s out of its sight, breaks the lock (4.5 s and 8 s before it tries again). Its eye is its head zone.
- **Artillery** (tier 2, 130 health, 32 scrap; one from wave 4, a second from wave 10): lands 40-60 m away out of your sight where the map has such a spot (`artSpot`; Plateau Isle
  and The Spire: from 25 and 33 m), digs in for 2 s and stays. It never fires by itself, nor at a mark within 18 m. With nobody left alive or coming who could spot, it packs up and drives into your sight,
  unarmed, so a wave always ends.
- **Barrage** (`barrage`, `armTick`): 6 shells, one on the mark and five 3.6-6.4 m round it, every marker shown at least 2.5 s ahead, the shells 0.17 s apart, each a falling shell with a flat streak.
  30 damage at the middle of a shell, at most 45 for a whole barrage; cover works. One lock and one barrage at a time in the whole wave, 7 s from a mark to the next lock.
  Kill the Artillery and its markers and shells vanish.
- **Marines call in too**: after 3.5 s of seeing you, with an Artillery ready, a Marine stands still and locks on the same way (state 'call'); the same rules break it.
- **No Artillery ready**: a drone's mark tells the squad where you are, and the nearest Marine in range throws a grenade.
- The Spire while the lava rises: the lava's shape is redrawn in steps of 0.2 m, and routes to a chosen spot are at most 0.35 s old.
- Tests: `dev/lfxtest.js [parts] [maps]`; pictures: `dev/lfxshots.js`.

## Last Fist's machines (GA v0.17.2)
Numbers in `MCH` and `TYPES`; test counters in `MCS`. The infantry Medic is gone: the Medevac took its place (`byKill` counts old Medic kills as Medevacs).
- **Gunship** (tier 1, from wave 3, a second from wave 8; 95 health, 24 scrap): circles 15 m out, 5 m up. It stops, its pods flash yellow for 0.8 s, then four rockets (19 m/s, red with a flat streak)
  fly straight at where you were as each one left. 10 damage each, blast 1.7 m, stopped by cover and the Shield Wall (`gRocket`, `rktTick`). The cockpit is its head zone.
- **Medevac** (tier 2, from wave 4, a second from wave 9; 45 health, 20 scrap, unarmed): hovers beside the most hurt soldier and heals 20 a second through a flat green beam within 9 m, soldiers only. With nobody to
  heal, or hidden from you for 5 s, it circles you in the open. The green emitter underneath is its head zone.
- **Flame Tank** (tier 2, from wave 5, a second from wave 10; 210 health, 45 scrap; x0.65 damage, Gauss Rifle and Breacher x1.2): drives up to you, a flat cone (8 m, 24 degrees each side) for 0.6 s, then 1.5 s of
  fire inside it (4.5 four times a second, 27 at most), turning slowly. Where it can't get to you it stays below and lobs a fire bomb (marker 1.3 s, 18 damage, every 6 s).
- **Tank** (tier 3, from wave 8, a second from wave 14; 340 health, 65 scrap; x0.5, Gauss Rifle and Breacher x1.25): the turret follows you, the hull turns slowly; a shell every 3.4 s, its marker 1.05 s ahead, 2.8 m, 32 damage.
- **The back**: both show an orange engine grille there; hits on it do double damage through the armour (`T.wk`, `weakHit`, `e.wkO`).
- Vehicles use the big bodies' routes (`goalField` big, `siegeWalk`) and never leap; out of your sight for 20 s they come back by pod where they can see you, like the Titan. A destroyed vehicle always drops an ammo pack.
- **Waves** (`lfWave`, `LFW`): Marines make room for the machines (at least 4 from wave 4), one Heavy fewer from wave 5; machines come alone, the drones first, the Tank about half way.

## The Leviathan (GA v0.17.3)
Last Fist's second boss, a bomber about 9 m long; every 5th wave brings the Titan or the Leviathan (`BPOOL`, `nextBoss`: never the same one twice before both have come). Numbers in `LEV`, code from `levIn`
to `levPose`, test counters in `LVS`. 1100 health, x0.75 damage (Gauss Rifle and Breacher x1.2), 300 scrap, a free rare gun on the nearest walkable floor.
- **Where it flies**: `lvAlt` is the lowest height, at least 7 m over the highest floor, with nothing in the way anywhere on the map (13 to 19 m). Everything goes along set paths at that height (an ellipse 8 m inside
  the map's edge, straight lines), so it has no obstacles to get stuck on and can't leave the map. It doesn't use the flyers' grid or their lost rule.
- **A run**: it turns its nose to you for 0.9 s, flies in until it is about 53 m away (63 in phase 2) if it was farther, then one flat mesh of rings (`lvLine`, 2.3 m rings every 2.7 m, up to 27 m either side of you) lies on the floor you stand on, or the one just below. The first bomb lands 1.55 s
  later (`LEV.lead`), the rest follow at its flying speed (17 m/s, 23 in phase 2). 26 a bomb, at most 45 a run. Bombs reach every level and go through roofs (they appear under the ceiling).
  Before it commits, `lvEsc` checks there is a way off the rings within 5.2 m along the routes; if not (a narrow walkway) it comes round from another side, and after three
  tries it drops only two rings. Standing still costs 26; walking off sideways (at most 4.5 m) half a second after the line shows costs nothing.
- **The bay** opens for the whole run (`e.bo`, `e.wkO`, `weakHit`): double damage, no armour. No head zone.
- **Between runs** (7 s, 5 in phase 2) it goes round the edge at 9 m/s and can be shot.
- **If it can't be seen from where you stand for 8 s** (a roof): `lvDip` looks for a spot 10 to 27 m away in clear view with room for its whole body (220 tries a step, spread over steps), and it comes down there behind smoke, hangs for
  6.5 s with the bay open, bombs a line through you (same warning) and goes back up behind smoke.
- **Phase 2 at 50%**: two Gunships come out, runs in pairs, the second from another side about 2 s later (the lines cross at 35 to 90 degrees), faster runs and shorter breaks.

## The Worldbreaker (GA v0.16.3)

The Axiarchs' second boss (`BPOOL.axiarchs`; the two take turns). 1,150 health, 550 shield, 300 scrap, the usual boss bar, banner and
free rare gun. Its turn is `wbB`, its numbers `WBK`, the ridges' `RDC`.

- **Crack** (`wbRun`, `wbErupt`): it rears up, a flat red line shows 1 s ahead (0.8 s in the second phase), then stone erupts along all of
  it: 38 damage within 1.15 m of the middle. It follows the highest floor under its line of sight, so it runs up onto decks too, and 6 m past
  you. A Shield Wall stops it (and takes four times the damage). Stomp as the Sovereign's when you stand next to it.
- **Ridges** (`RDG`, `rdSpot`, `rdOk`, `rdUp`, `rdDrop`): one every 15 s, two at once in the second phase, four standing at most. A pale
  outline for 1.4 s, then five rocks in a row (5 m, 2.7 m high) for 20 s. They do no damage; they stop bodies, flyers, shots and sight, both ways.
- Where one may stand: flat dry ground, 3.4 m or more from you, 3.5 m from lockers, stations and pylons, 4 m from blast doors, and only if the
  ground next to it stays joined up close by for small and big bodies (`rdOk`), so it can never close a way. Checked again when water, lava or a
  door changes the routes: a ridge that would now shut a way crumbles. Someone standing on the outline holds it up; after 1 s it gives up.
- They are in the solids' buckets only while up (`solPut`), in `MAP.ob` as one box, in the routes through `hzRefreshL`, in the flyers' grid through
  `RDK`. All gone when the boss dies, at a new run and in `clearRange`.
- Pylons far away are now one mesh instead of two (and no ring beyond 65 m).
- Late wave (wave 15's mix, boss at 45% health, same locker stock), v0.15.3 → v0.16.3, script time per frame on the test machine (mean of two runs) and
  draw calls: Arcology 1.32 → 1.46 ms, 114 → 123; The Spire 0.94 → 1.05 ms, 61 → 58 (`NEW=1 BOSS=worldbreaker node dev/lateperf.js arcology,spire axiarchs`).
- Tests: `node dev/axtest.js world,ridges,boss [maps]`, `BOSS=worldbreaker node dev/bosstest.js high,siege,ttk <maps> axiarchs`,
  `BOSS=worldbreaker node dev/stalltest.js <maps> axiarchs 5,10`.

## Tiers, flyers, boss rotation (GA v0.14)
Shared by every faction; the Axiarch and Last Fist expansions build on them.
- **Tiers** (`T.tier`, `TIER`, `WAVES`): tier 1 from wave 1, tier 2 from about wave 4, tier 3 from about wave 8. `WAVES[faction]` lists
  `[type, first wave, how many(n, boss wave)]`; a type never comes before its tier's wave. The Last Fist's squads keep their own maker
  (`lfWave`): Marine, Heavy, Sniper tier 1, Medic tier 2. Axiarchs: Shardling and Lancer 1, Bastion 2. Bloomhost: Skitterling and
  Spitter 1, Chitin Warden 2. An array in a type's place in `W.q` is a flock (`flockIn`).
- Behaviour goes by flags on the type, not by its name: `sm` (small: knocked about by shots and blasts), `leap` (leaps up ledges), `bulk`
  (the Cryo Projector only slows it), `fly` (1 small, 2 big).
- **Boss rotation** (`BPOOL`, `nextBoss`, `BMET`): each 5th wave brings a boss of the faction you haven't met this run; once all have
  come they start over, never the same one twice running when there is another. The Axiarchs have two (since v0.16.3), the Last Fist one for now.
- **Flyers** (`T.fly`, `flyL`): `e.y` is the bottom of the body like everyone's, so guns, the aim assist, the Arc Caster's chains and the
  Flare's marks work unchanged. `flyMove` tests the solids exactly, so nobody enters a wall, floor, ceiling or shut blast door.
  `flySeek` goes straight when the way is free, else along `flyField`, the distance to you through a grid of 1 m cubes
  (`flyGrid`, one for small and one for big flyers), worked out 9,000 cubes a frame and only while some flyer needs it.
  No nav routes, leaps, hazards or ground bodies in the air. Never stuck or hidden: 3 s without getting on, or 12 s without seeing you
  (26 s while it is still getting closer), and it comes back at a free spot 8 to 22 m from you by air (`flyLost`, `FLYS.moved`).
- A new Bloomhost body: `ART[type]` (with its own motion in `pose`), its hit parts in `HZN[type]` (the last one is the head).
- `node dev/bloomtest.js [parts] [maps]`: `rot` (rotation, tiers), `fly` (a flock on 26 to 40 spots of each map, the highest included:
  never inside a solid, always seen and killable, every dive after its full climb).
- The same fights as before: `lateperf.js`'s seeded matches end in the same state (hash) on v0.13.1 and v0.14 for all three factions.

## Bloomhost rules (GA v0.14.1)
- **Creep** (`CREEP`, `CR`, `creepSeed`, `creepTick`, `creepMesh`): a patch starts at each spawn spot the swarm has used this match and grows
  while a wave is on: at most 3 cells (1 m squares of the routing grid) a second a patch, 9 a second in all, up to 8.5 m round the spot
  and 700 cells on the map. It lies on real floor on any level, never within 9 m of where you start, 2.6 m of a locker or station (`CREEP.site`), or in deep water
  or lava. One flat mesh for all of it (one draw call, about 11,000 vertices at the cap), rebuilt at most every 0.7 s while it grows
  (0.4-0.6 ms); purple-black with a crisp green rim and spots (`crC`, GA v0.21). Acid pools are the reverse, bright yellow with a dark rim, and are drawn
  0.1 m up: at 0.06 the creep hid all but their rim.
- On creep a Bloomhost on the ground moves 25% faster and heals 3% of its health a second (a boss 0.5%: 3% of 2,000 would be 60 a second).
- The Flamer, Breacher, Grenade Launcher and Frag Grenade burn it away where they hit (`creepBurn`, `creepFlame`); nothing grows back there for 12 s.
- **Swarm surge** (`SURGE`): 5% faster for each other Bloomhost within 8 m, up to 30%. Creep and surge together stop at 40% (`BHSP`): a Skitterling at
  +62% would outrun a sprint.
- **Kill frenzy** (`FRENZY`, `bhDeath`): when one dies, the others within 10 m strike 30% faster for 3 s (their attack clock runs faster; the
  special attacks' warnings are never shortened); two quick orange blinks show it. Bosses don't go into a frenzy.
- `node dev/bloomtest.js creep,burn,rules`; `lateperf.js` runs Bloomhost with the creep full grown.

## Bloomhost fighters (GA v0.14.2)
Each has its own turn `T.act(e,dt)` before `enemyL` (`bhTurn`): undefined = walk on as usual (so the stuck backstop, the hazards and the rule for spots no
route reaches all apply), else its movement this step. `T.own`: `ownPose` turns, sinks and scales the body, `beastPose` moves the parts. `T.wu`: seconds of
wind-up in reach before a bite counts (`e.wuT`). `NBC` holds the numbers, `NBS` the counters the tests read. `lvlFree`, `gStep`, `lineFree` are the shared
ground checks; always ask `floorL(x,z,y,.3)` with the .3, a grid node may stand on the very edge of a deck.

| Enemy | Tier, from wave | Health | Speed | What it does |
|---|---|---|---|---|
| Razorwing flock (3-5) | 1, wave 2 | 18 | 11 | circles, climbs 0.75 s with a screech, dives at where you were: 7 |
| Leaper | 2, wave 4 | 75 | 4.6 | crouches 0.6 s, pounces up to 12 m at where you stood 0.2 s before it jumped: 12 and you are pinned 0.5 s (`stunP`; then immune 2.5 s) |
| Gorebore | 2, wave 5 | 150 | 2.6 (5.4 below) | digs in 0.6 s, follows the routes underground (a dirt trail; can't be hit), ring for 1 s, erupts: 20; above ground at least 4 s |
| Broodback | 2, wave 6 | 340 | 2.1 | bites 20; dying: 3 Skitterlings and an acid pool (2.2 m, 4.5 s, first bite after 0.6 s) |
| Ravager | 3, wave 8 | 260 | 4.1 | devours a corpse within 8 m for 1.5 s (any hit stops it): +30% health, 20% more health and damage, bigger; 3 meals |
| Dreadthorn | 3, wave 8, one a wave | 650 | 2.6 (17 charging) | a line for 1 s, then runs it: 34; dazed 2 s with its back open (double damage) |

- The Gorebore moves node to node on the routing grid, so it can't leave a floor except by a ramp; it comes up at `goreSpot` (your own floor, room for its
  body, a clear line to you) or, when there is none for 3 s, where it is. With you where no route goes it stays above ground.
- Corpses (`CORP`, 12 s, 16 at most) and the burrowers' dirt (`DRT`) are one batched mesh each (`batch`).
- Waves: fewer Skitterlings, Spitters and Wardens from wave 4 to make room.
- `node dev/bloomtest.js leap,gore,brood,rav,dread`; pictures `node dev/artshots.js out close,wind,far bloomhost razorwing,leaper,...`.

## Bloomhost bosses (GA v0.14.3)
`BPOOL.bloomhost` = Brood Queen, Ruinmaw, Skywyrm; numbers in `NBB`, counters in `NBT`; the bar, banner, half-health banner and rewards are the usual boss ones.
- **Ruinmaw** (2,000): never walks. Underground it follows the routes (6.5 m/s, 8.5 in phase 2) with a big dirt trail and can't be hit; a 3.3 m ring for 1.5 s
  (1.15 s), then it erupts there: 32 at the middle. Up for 8.5 s (6 s): 2 (3) Skitterlings out of its mouth every 4.5 s (3 s), at most 8 (10) alive and 32 in all;
  acid when you are over 5 m away or on another level; a slam round its foot (a ring for 0.7 s). Can't see you for 2.5 s: down again. Where it comes up
  (`ruinSpot`): under you, near you, else a spot that can see you (`podSiege`), so it reaches spots no route goes to.
- **Skywyrm** (1,700): `fly:2` on the wide flying grid. Circles 13 m out; 3 (4) acid lobs with rings 1.5 s ahead; every third (second) attack a dive: a line and
  a ring for 1.1 s, fixed for the last 0.4 s, then 18 m/s along it: 30. Phase 2: a tendril, 4-12.5 m, a thin line for 0.9 s, then a pull of 3 m/s for up to
  3 s (you walk faster than that). It ends when you are 16 m away, something is between you, or 40 damage hit the tendril (`tenHurt`: a hit on the line, not
  on the body). The pull never takes you over a ledge or into a hazard (`pullP`).
- A long body: `T.long` = how far any of it is from its head (`castE`, `artSee`); `wyBody` lays 9 pieces and their hit parts along the way the head went;
  `longD` is a blast's distance to the nearest piece. Always the near drawing (no far version of a body that bends).
- Speed: `eNew` makes every enemy with every field any of them uses (add new `e.something` fields there); one enemy's step is `enemyStep`, apart from
  `update`; the air field is closed on every side (no edge checks), at most every 1.4 s and not again while you stay within 1.5 m (6 s at most).
  `NEW=1 BOSS=skywyrm node dev/lateperf.js arcology,spire bloomhost` measures it with every new fighter.
- `node dev/bloomtest.js ruin,wyrm,pull`; `BOSS=skywyrm node dev/stalltest.js ...`; pictures `node dev/bloomshots.js`.

## Weapons (GA v0.4)
Two slots: a light gun and a standard gun (`GUNS`, `L`). You start with the Pistol and the
Assault Rifle, holding the rifle. Ammo is unlimited: only magazines reload, and each gun
keeps its own magazine when you swap away. Holding Fire works for every gun (a
semi-automatic gun fires at its top rate). Every bullet gun gets the light touch aim assist;
the Flamer and the Grenade Launcher don't.
- Swap: the SWAP button left of Reload (touch), or Q, 1 / 2 or the mouse wheel (desktop).
  The gun lowers and raises over 0.4 s (`SWAP_T`); swapping cancels a reload, and a swap
  during a swap goes back. The HUD shows both gun names, the one in hand highlighted, and
  its magazine.

| Gun | Slot | Damage | Rate (/s) | Magazine | Reload (s) | Notes |
|---|---|---|---|---|---|---|
| Pistol | light | 22 | 5 | 12 | 0.9 | accurate |
| Machine Pistol | light | 7 | 16 | 30 | 1.2 | wide spread (0.06 rad), aim jitters |
| Hand Cannon | light | 70 | 1.5 | 6 | 1.5 | pierces one enemy, big kick |
| Assault Rifle | standard | 14 | 9 | 30 | 1.4 | as before |
| Scattergun | standard | 10 × 10 | 1.3 | 6 | 1.8 | GA v0.8.3: a wide cone (0.15 rad), each pellet its own shot with a 0.3 m hit radius, so one blast hits several enemies; full damage to 6 m, then the square of what's left to nothing at 15 m (`scatterShot`); knocks Skitterlings and Shardlings back 0.05 m a pellet |
| Flamer | standard | 6 a tick | 20 ticks | 100 fuel | 2 | 7.5 m cone; burn 6/s for 1.5 s; half damage to shields; stopped by cover and barriers |
| Gauss Rifle | standard | 130 | 0.9 | 4 | 2 | pierces every enemy, passes Bastion barriers, double damage to shields, thin fading tracer |
| Grenade Launcher | standard | 100 | 1 | 6 | 2.2 | lobbed, bursts on impact, radius 3.5 m (half damage at the edge); 30% to you |
| Longshot (GA v0.8.4) | standard | 150 (head 300) | 0.83 (a 1.2 s bolt) | 5 | 2.4 | sniper: Zoom (only while you hold it) gives 3.5×; hip fire spreads 0.07 rad; double damage on the head zone (the top 30% of any enemy), this gun only |
| Shredder (GA v0.8.4) | standard | 5 | 25 | 200 | 3.6 | minigun: spins up 0.5 s first; spread 0.015 rad widening 0.03 a second held, to 0.09; you walk at half speed while it fires |
| Breacher (GA v0.8.4) | standard | 170 | 0.8 | 2 | 2.6 | rocket launcher: a visible rocket (30 m/s, straight), 6 m blast, half damage at the edge, 30% to you; knocks Skitterlings and Shardlings up to 2.5 m away from it; a hit on a Bastion's barrier drops it for 4 s |
| Arc Caster (GA v0.8.4) | standard | 50 a target | 2 | 16 | 1.8 | lightning to the first enemy within 20 m (on the crosshair, else the nearest within 8° you can see), then on to up to 3 more, each within 6 m of the last and in sight of it; every enemy it hits keeps its shields from recharging 3 s longer |
| Flare Pistol (GA v0.8.4) | light | 50, then 6/s for 3 s (GA v0.8.5; was 20 and 4/s) | 1.6 | 4 | 1.6 | marks the enemy it hits and any within 3 m of where it lands for 8 s: a crisp orange outline you see through walls |
| Ricochet Disc (GA v0.8.5) | standard | 70 an enemy | 1.6 | 3 | 1.6 | a spinning blade (18 m/s) that passes through enemies, hitting each once a throw, and bounces off walls, floors and barriers up to 3 times; gone after 3.5 s or the 4th wall |
| Cryo Projector (GA v0.8.5) | standard | 4 a tick | 20 ticks | 100 | 2 | 6 m cone of frost: chills (slower, down to 40% speed), and 1.5 s of steady spray freezes for 2 s: no moving, no attacking, and the next hit from any gun does double; Chitin Wardens and Bastions only slow; Axiarch shields halve the chill until they break; a Bastion's barrier stops the spray |
| Charge Pistol (GA v0.8.5) | light | 18 tap, 90 held | 4 taps | 12 | 1.4 | fires when you let go: a tap is a quick light shot, holding 1 s charges a heavy shot that pierces every enemy in line; a small bar under the crosshair fills while you hold |

Damage a second, sustained over 12 s with reloads, at each gun's best range (`dev/dps.js`, headless; the bot aims at the
middle of the target; normal = a Chitin Warden, shields = a Bastion from the front with its barrier held down and its shields kept
from recharging, so it measures what a gun does to shields, not how fast they come back). GA v0.8.5:
| Gun | Range (m) | Normal | Shields |
|---|---|---|---|
| Pistol | 10 | 88 | 88 |
| Machine Pistol | 10 | 70 | 70 |
| Hand Cannon | 10 | 93 | 93 |
| Flare Pistol | 10 | 69 | 69 |
| Charge Pistol (full charges) | 10 | 62 | 62 |
| Assault Rifle | 10 | 99 | 99 |
| Scattergun | 4 | 108 | 108 |
| Flamer | 4 | 106 | 53 |
| Gauss Rifle | 10 | 108 | 217 |
| Grenade Launcher | 10 | 84 | 84 |
| Longshot (zoomed, body) | 15 | 113 | 113 |
| Shredder | 10 | 83 | 82 |
| Breacher | 10 | 91 | 96 |
| Arc Caster | 10 | 92 | 92 |
| Ricochet Disc | 10 | 76 | 76 |
| Cryo Projector | 4 | 67 | 67 |
Light guns 62-93, standard 67-113 (Gauss 217 on shields, Flamer half). The table leaves out what a number can't: the Charge
Pistol tapped does about 72; the Longshot on heads doubles; the Disc, Breacher, Arc Caster, Scattergun and Shredder hit
several enemies; a frozen enemy takes double from the next hit, so the Cryo Projector is a partner gun (a frozen Skitterling
hit by the rifle: 28 against 14).

Each gun has its own flat first-person model with the Last Fist blue stripe, its own
sound (`SNZ`), kick and muzzle flash (none for the Flamer: a stream of flat flame chips).
No glow.

### New guns (GA v0.8.4)
- Longshot zoom (`ZM`, `zoomSet`, `toggleZoom`): the ZOOM button shows only while the Longshot is in your hands, beside Jump
  and above Reload (right 112-170 px, bottom 162-220 px: clear of the ammo readout and the top strip); Z or the right mouse
  button on desktop. Zoomed: field of view 75° → 24.7° (3.5×), the gun hidden, a flat scope (`#scope`: a black ring round a
  clear circle, a thin crosshair, a small centre square); you can't move; the right side aims at 1/3.5 of its speed and the
  left thumb becomes a fine-aim pad at 0.4 of that (no joystick shows); no aim assist. Tapping ZOOM again, swapping,
  reloading, taking a crate, pausing or dying leaves zoom; a shot doesn't (the bolt clicks 0.45 s after).
- Head zone (`isHead`): the top 30% of the enemy's hit parts, measured where it stands; only the Longshot doubles on it.
- Shredder (`SP`): spin-up while Fire is held (the six barrels turn, faster as it spins), down 1.5× as fast when released.
- Breacher (`RK`, `fireRocket`, `updateRockets`, `blast`): the rocket's path is a ray each tick against enemies, barriers and
  cover; a barrier hit sets `e.barT` (the barrier hidden and out of every shot list: `barOn`).
- Arc Caster (`arcShot`, `zig`): flat zigzag strips, pale blue, 0.12 s; the shield stop is `e.arcT` (holds `shT` at 0, so the
  usual 3 s wait starts after it: shields come back 6 s after the last arc instead of 3).
- Flare Pistol (`flareShot`, `markEnemy`): the outline is two copies of each part drawn last: one into the
  depth buffer only, as if right in front of the eye, then a slightly bigger one in orange just behind it, so it's a ring, in view or behind a wall (`mkS`, `mkM`).
Checked (`dev/guncheck.js`, headless 844 × 390 with touch, real touch events): zoom on from the button, fov 24.7, movement
locked (0 m in 1 s of joystick), right-side aim 0.286 of normal (1/3.5), left thumb 0.4 of that, off by tapping again, by
reloading and by swapping; head 300 against body 150 on a Chitin Warden (6 shots each); Shredder no rounds in the first 0.4 s, 5 by
0.7 s, 3.5 m walked in 1 s while firing against 7 m idle; a Breacher rocket at a Bastion facing you: barrier down for 3.97 s,
then back; Skitterlings knocked 1.7 and 2.5 m; a rocket into the ground 2 m ahead: 44 damage to you; the Arc Caster on five
Shardlings 4 m apart: four hit (50 each), shields of a hit one back at 7 s against 4 s for one hit by another gun; a flare
marks the enemy it hits and one 2 m away, not one 5 m away, burns 10.7 more over 3 s (GA v0.8.5: hits 50, burns 17.6 more), marks gone by 9 s; Jump does nothing
while Fire is held with each of the 13 guns; a crate of each new gun swaps it into the right slot. Screenshots:
`screenshots/gun-longshot.png`, `gun-longshot-scope.png`, `gun-shredder.png`, `gun-breacher.png`, `gun-arc.png`,
`gun-arc-chain.png`, `gun-flare.png`, `gun-flare-outline.png` (Arcology, a marked Chitin Warden and Skitterling behind a wall).

### Ricochet Disc, Cryo Projector, Charge Pistol (GA v0.8.5)
- Ricochet Disc (`DK`, `throwDisc`, `updateDiscs`): a flat spinning blade; each tick its path is a ray against enemies
  (each hit once a throw: `d.hit`) and against walls, floors, ceilings and barriers, where it reflects off the face it
  hits (the 4th surface ends it). The magazine holds 3 discs; the HUD counts them.
- Cryo Projector (`CH`, `cryoTick`, `chillMul`): each tick of spray adds chill to every enemy in the cone in sight
  (`e.chl`, 0-1; half while Axiarch shields hold), chill fades 0.25 s after the spray leaves it; speed × (1 − 0.6 × chill).
  1.5 s of spray in a row (`e.chS`) freezes for 2 s (`e.frz`: no moving, no attacking, pale ice colour); the first hit on a
  frozen enemy from any gun does double and ends the freeze (burn ticks don't: `soft`). Chitin Wardens and Bastions never freeze.
- Charge Pistol (`CH`, `chargeShot`): Fire down starts the charge, letting go fires: under 1 s held a light shot (18),
  1 s or more the heavy one (90, pierces every enemy in line, a thicker tracer). A reload or swap cancels the charge.
  The bar (`#chg`) sits under the crosshair, clear of every control, and turns solid when the heavy shot is ready.
Checked (`dev/guncheck5.js`, headless 844 × 390 with touch): a disc thrown down a line of three Chitin Wardens hit each once
(70 each); in an Arcology corridor it bounced 3 times from 5 of 6 spots; the Cryo froze a Skitterling at 1.5 s and a Shardling
at 1.67 s (shields), the next rifle hit did 28 against 14, the one after 14; a Chitin Warden slowed to 0.4 and never froze; a
Bastion facing you blocked the spray; a frozen enemy moved 0 m and thawed at 3.16 s; the Charge Pistol: a tap did 18 on
release, a 1 s hold did 90 through three Chitin Wardens in a line, 4 taps in 1.33 s 72; Jump does nothing while Fire is held with
the three; a crate of each swaps it in. Screenshots: `screenshots/gun-disc.png`, `gun-disc-thrown.png`, `gun-cryo.png`,
`gun-cryo-freeze.png`, `gun-charge.png`, `gun-charge-full.png`.

### Playing with the guns (GA v0.8.5)
`dev/gunplay.js map foe waves`: god mode at the start spot, the bot aims at the nearest enemy in sight within 30 m (any
within 15 m) and holds Fire; after each cleared wave it takes a crate (one it hasn't used first) and swaps to it. A helper
hurts the nearest enemy only after 30 s with nothing in reach, or one it has fired at for 20 s with no kill (stuck or
shielded behind a barrier). 4 waves each, 0 console errors:
| Map, foe | Crates taken | Gun ticks firing | Helper damage |
|---|---|---|---|
| Outpost, Bloomhost | Shredder, Machine Pistol, Breacher | rifle 463, Shredder 299, MP 595 | 0 |
| Arcology, Axiarchs | Hand Cannon, Flare Pistol, Cryo | rifle 455, HC 168, Flare 1753 | 282 |
| Spire, Bloomhost | Scattergun, Flamer, Scattergun | rifle 174, Scattergun 500 | 1038 |
| Lava Rift, Bloomhost | Ricochet Disc, Scattergun, Grenade | rifle 178, Disc 534, Scattergun 619 | 198 |
| Lava Rift, Axiarchs | Grenade, Breacher, Cryo | rifle 217, Grenade 1099, Breacher 1289 | 192 |
| Flooded Ruins, Axiarchs | Ricochet Disc, Longshot, Grenade | rifle 1320, Disc 954, Longshot 1087 | 648 |
| Arcology, Bloomhost (an earlier run) | Hand Cannon, Flare Pistol, Grenade | rifle 214, HC 175, Flare 404 | 0 |
(The last gun of each run is taken after the 4th wave, so it isn't fired.)

Frame time while firing (`dev/gunperf.js`, headless 844 × 390, real frames: update and render, wave 7 refilled to 6+ enemies,
8 s a gun, the bot aiming 30 times a second):
| Map, foe | Idle (start / end) | Shredder | Breacher | Arc Caster |
|---|---|---|---|---|
| Arcology, Bloomhost | 2.81 / 2.57 | 3.35 | 2.39 | 2.22 |
| Arcology, Axiarchs | 2.13 / 2.94 | 2.85 | 2.15 | 2.19 |
| Outpost, Bloomhost | 2.13 / 2.10 | 2.37 | 2.11 | 1.83 |
| Cliff Station, Axiarchs | 2.02 / 2.06 | 2.29 | 2.08 | 1.79 |
(ms a frame.) The Shredder costs up to about 0.5 ms a frame (its rounds and tracers; the most in Arcology against the
Bloomhost, 24 enemies); Breacher blasts and Arc chains stay within the idle runs' spread (enemy count matters more: the
guns kill, so fewer are left). 0 console errors.

### Scattergun rework (GA v0.8.3)
Damage per blast against one enemy straight ahead (`dev/guntest.js scatter`, 20 blasts each, shields counted as health):
| Distance (m) | 2 | 4 | 6 | 8 | 10 | 12 | 15 |
|---|---|---|---|---|---|---|---|
| Skitterling | 94 | 87 | 63 | 20 | 5 | 1 | 0 |
| Shardling | 94 | 82 | 62 | 18 | 6 | 1 | 0 |
| Chitin Warden | 100 | 100 | 100 | 60 | 28 | 8 | 0 |
| Bastion (from behind) | 100 | 100 | 99 | 60 | 27 | 7 | 0 |
Three Skitterlings abreast 1.1 m apart at 4 m: every blast hits the middle one (40-60) and usually one or both others (10-20
each); knockback 0.05-0.3 m a blast.

## Scrap, lockers and ammo (GA v0.15.3)
Replaces the falling crates of GA v0.8.2 (all of that code is gone).
- **Reserve ammo** (`GUNS.res`, magazines): rifle 6, scatter 6, disc 6, gauss 5, grenade 5, longshot 5, breacher 5, arc 5, flamer 4,
  shredder 4, cryo 4. `L.res` holds rounds; `resMax`, `ammoLeft` (0-1), `fillAll`, `endless` (light guns, always). Reloads, Self Loader and
  the wave-clear top-up draw from it. Empty standard gun: `dry()` swaps to the light gun and says so. HUD "24 / 180", "12 / ∞", orange when low.
- **Ammo packs** (`ammoPack`, `AMK`): 12% of kills, 24% while your standard gun is under 25%; walk over one within 25 s for 25% of the reserve.
- **Scrap** (`SCRAP`, `earn`): per enemy type, 4 (Razorwing) to 50 (Dreadthorn), bosses 300; head-shot kill +25% (at least 1). `P.scr`.
- **Racks** (`SITES`, `siteBuild`, `siteOut`): 8 weapon lockers, 4 stations, 4 equipment lockers a map (Spire 6 + 4 + 4, Practice 6 + 2 + 4), in
  mirrored pairs. A pair always sells the same class (2 light, 4 standard, 2 strongest; Spire 2 / 2 / 2), never the same gun; which gun is
  shuffled each run. White light, blue standard, gold strongest, orange ammo, green equipment. Solid for you, not for enemies.
- **Prices** (`PRICE`): pistol 60, mpistol 80, charge 100, hcannon 120, flare 120, rifle 200, scatter 220, disc 240, cryo 240, flamer 260,
  arc 280, grenade 300, longshot 500, shredder 550, gauss 600, breacher 650; frag 120, stim 140, wall 150, sentry 200. Refills (`SHOP`): the
  share missing × 20% of the gun's price at its own locker, 30% at a station (which fills both guns), at least 10; an equipment charge 40.
- **Buying** (`offer`, `buySite`): the `#take` button, or E. Grey with "Need N more scrap" when short. `shopHud` labels racks in plain view
  within 18 m; through walls only the boss's gun, the nearest station when low, and between waves the 3 nearest guns you can afford (70 m).
- **Boss drop** (`dropRare`, `PICK`): one of gauss, breacher, longshot, shredder you don't carry, free, on the nearest safe flat spot you can
  walk to and back from (`walkTo`). Kept until taken or the next boss's drop.
- 8 s between waves (`BRK`, was 4), so there is time to shop.
- Creep keeps 2.6 m off every rack; each rack is reachable in every hazard state and in all allowed Arcology lockdowns.
- GA v0.16: `node dev/stationtest.js`: at every stage of every map's hazard all four ammo stations are dry, and one can be walked to from all dry
  ground (except rubble and car tops). On Flooded Ruins the second floor of the
  north and south buildings had a west side cut off from the roofs once the street was deep: a plank now crosses the stairwell.

`node dev/shoptest.js [parts]` checks all of it; `node dev/shopshots.js` takes the pictures (`screenshots/shop-*.png`).
`node dev/econtest.js [foes] [maps] [waves]` plays runs with a walking, aiming, shopping bot whose health is topped up: it measures the
economy, not survival. Scrap a wave, one run on each of Outpost, Ruins and Arcology (mean):

| Wave | 1 | 2 | 3 | 4 | 5 (boss) | 6 | 7 | 8 | 9 |
|---|---|---|---|---|---|---|---|---|---|
| Bloomhost | 50 | 101 | 126 | 188 | 627 | 321 | 351 | 540 | 626 |
| Axiarchs | 54 | 87 | 96 | 159 | 689 | 218 | 270 | 297 | 316 |
| Last Fist | 36 | 80 | 115 | 180 | 461 | 261 | 283 | 326 | 356 |

First standard gun: wave 4 in eight of the nine, wave 3 in one. The bot can't jump: it is moved out of deep water or a corner it is stuck in.

## Upgrades between waves (GA v0.10, timing GA v0.16)
After every 3rd cleared wave (3, 6, 9 …) and after every boss wave (5, 10, 15 …, rares only; `upDue`, `UPE`) you pick an upgrade. Wave 15 is both: one
rare pick. Other cleared waves go straight to the 8 s shopping break. When it is due the game pauses (`state==='pick'`) and three upgrade cards come up (`openUp`, `#upg`); the
pick (`pickUp`, `takeUp`) happens before the break to shop starts. Taps in the first half second are ignored
(a thumb may still be on Fire). Keys 1-3 pick on desktop. Upgrades last for the run (`U.t`, cleared by `upReset`).
Numbers are in `UPN`, the cards in `UPS`: name, icon, card line, pause-screen line, and `ok` (a card that can't help is never
offered: Shield Breaker is off against the Bloomhost). Each of the three cards is rare 12% of the time (`UPN.rare`).
- Common (up to 3 levels each): Tough (+20 max health, and heals 20), Quick Hands (reload 20% shorter), Spring Legs (the whole
  double jump 25% higher), Shield Breaker (+30% to Axiarch shields or Titan armour), Vampire Rounds (a kill heals 5), Fleet Foot
  (walk and sprint +10%), Marathon (GA v0.15.1: +50% sprint stamina), Steady Aim (20% less spread and recoil), Deep Mags (+30%, at least one round), Second Wind (healing
  starts after 4 → 2 → 1 → 0.5 s, 50% faster a level), Swap Master (twice as fast), Blast Shield (own blasts half, hazards −25%),
  Salvager (+25% scrap), Bandolier (+50% reserve ammo), Light Specialist (+25%), Heavy Specialist (standard guns +15%), Overkill (every gun +15%),
  Scavenger (20% of kills drop a health pack, +15), Crouch Runner (one level: full speed crouched).
- Rare (once each): Last Stand (once a run a killing blow leaves 1 health and 3 s unhurtable), Headhunter (head hits 1.25×,
  Longshot 2.5×), Chain Reaction (1 kill in 4 explodes: 50 damage within 3.5 m, never you), Air Jump (a third jump), Self
  Loader (the holstered gun reloads in 2 s), Guard Plate (blocks one hit of 8 or more every 15 s), Adrenaline (a kill: 25%
  faster for 3 s).
- Quick Hands, Steady Aim, Swap Master, Blast Shield multiply level on level; the damage ones add within one upgrade, and
  different upgrades multiply.
- Shown as small icons under the health bar (`#urow`) and with their effects on the pause screen (`#pzU`, scrolls).
- Tests: `node dev/uptest.js [cards,nums,fuzz,shots]` (parts run side by side): cards by real taps on three maps (only after
  waves 3, 6, 9, 12 and the boss waves, through wave 15), every number measured, caps, rare share (11.8%), 200 runs to an empty pool, high jumps on every map. `dev/kit.js`'s
  `deploy(page,map,foe,up)` skips the cards by default (1), shows them (0) or picks at random (2).
  Screenshots: `screenshots/upgrade-*.png`.

## Bosses (GA v0.10.1)
Every 5th wave (`BSS.every`), every faction: the Last Fist's Titan (see "Enemy factions", unchanged) or Leviathan (GA v0.17.3), the Bloomhost's Brood Queen,
the Axiarchs' Sovereign. About 40% of the way into the wave, with fewer others (30% fewer Skitterlings, 3 fewer Shardlings). A flat red
bar announces each boss with its name and a hint (`bossBan`, `#bban`, 3.2 s); the health bar (`#boss`) has the boss's name, a tick at
half and, for the Sovereign, a blue shield bar. The Queen's and the Sovereign's second phase starts at 50% health, once (`e.ph`).
Bosses never get pushed by others, can't be frozen, only slowed; their health doesn't grow with the wave.
- Both: 0.8x damage from every gun but the Gauss Rifle and the Breacher (1.6x); a slam round their feet when you're within ~4.7 m
  (a red marker 0.7-0.8 s first). They walk to you until they see you within `near`, hold below in sight where they can't climb, and
  look for a spot to shoot from (`siegeWalk`, shared with the Titan). Unseen for 12 s (`BSS.lost`), or stopped by the stuck backstop,
  they move to a spot 12-45 m away with a clear line to you (`bossMove`, `podSiege`): the Queen burrows, the Sovereign warps.
- **Brood Queen** (`BSS.queen`, 2000 health, 1.8 m/s): acid globs (red marker for the 1.4 s flight, 22 damage, then a 2.6 m acid pool for
  4.5 s, 6 every 0.7 s; `lfLob` kind 'a', `acidLand`, `updatePools`); 3 Skitterlings every 6.5 s (8 of hers alive at most, 32 in all);
  the pale egg sac on her back takes double damage from bullets, discs and blasts that reach it (`sacHit`; GA v0.11: a blast within 0.9 m of the sac's surface, `SACB`, counts as on it and does its full damage, not reduced by the distance to her body's centre). Second phase: 1.4x as
  fast, burrows every 12 s and comes up beside you (marker 1.6 s, 35 damage, throws you clear), two globs at a time, 4 Skitterlings
  every 4.5 s.
- **Sovereign** (`BSS.sov`, 1000 health, 800 shield that comes back at 25% a second after 3 s without a hit; the Arc Caster stops it):
  the judgement beam locks a red line for 2.5 s, then 45 damage if you are still within 0.9 m of it with no cover between; 2 Shardlings
  every 9 s. Second phase: six red lines over 60 degrees for 2.5 s (the thick one is where it starts), then the beam crosses them in
  3 s (28 damage, at most once every 1.1 s; run ahead, jump it or take cover); 3 Shardlings every 6 s; 1.35x as fast.
- Reward: after a boss wave the upgrade cards are rares only, and the boss drops one of the four strongest guns, free, plus 300 scrap (GA v0.15.3).
- Measured (`node dev/bosstest.js [high,siege,ttk,tele,dodge,reward,shots] [maps] [foes]`, headless 844 x 390 with touch):
  waves 5 and 10, seven maps, both factions, the player held on the highest spot: the boss attacked that spot in all 28 runs, second
  phase at 49.8-50.0%, never stuck for good (one or two moves a run; a 6 s stall in The Spire's far corner, which the 12 s rule ends).
  Leads: glob 1.4 s, slam 0.73 / 0.83 s, eruption 1.6 s, beam and sweep 2.5 s. Seconds of steady fire to kill, no dodging:
  Queen Assault Rifle 18.6 (sac 14.1), Gauss Rifle 13.0 (10.8), Breacher 13.4; Sovereign 21.5, 8.8, 16.0. A bot that only walks out
  of markers and lines took 0 boss damage a minute in the first phase in the open; in Arcology's rooms the Queen's second phase cost it
  about 235 a minute.
- The ordinary enemies that used to wait out of sight under Flooded Ruins' highest ledge: fixed in GA v0.11, see "Spots no enemy could reach".

## Spots no enemy could reach, and waves that never stall (GA v0.11)
Every spot a player can stand on must be reachable: `node dev/reachtest.js [maps]` samples every standable surface each 25 cm (about 1.4 million
spots on seven maps, 8 s) and lists the patches that neither the routes nor a leap reach. It must print 0 for every map after any map change.
What it found in v0.10.2 and the fix:
| Map | Spots | Fix |
| --- | --- | --- |
| Flooded Ruins | the roof corner (19, 6, -48) and its twin (-19, 6, 48): the way past the roof's broken patch was too narrow to route | the broken patch is 2 m wide, not 3: a 3 m way past it |
| Flooded Ruins | the roofs of four wrecked cars; the middle of four 0.7-0.8 m rubble blocks | leaps (below) |
| Plateau Isle | the tops of all eight standing stones (3.4 m) | leaps up to 3.5 m |
| Scorched Outpost | the top step of the two stacked-block positions (2.4 m) | leaps |
| Arcology | nine outer window sills over the hangars and ramps | the windows are shut (glass: shots pass, bodies don't) |
| Arcology | the slot behind the lab racks (two) | the rack stands against the wall |
| Arcology | the fountain's middle, two bench tops | leaps |
| Lava Rift, Cliff Station, The Spire | none | |
- Leaps (`LEAP`, Skitterlings and Shardlings): 0.55 to 3.5 m up (was 0.8 to 3.4); a box stacked on a box no longer counts as a floor between
  (`standB`); no leap into a wall (`leapWay`); in the air they keep heading for you (`e.lp`; they used to turn away as soon as they were above you).
- Routes when you stand where none leads (`navFieldL`, `F.fb`): only the spots nearest you seed them (in rounds for whoever has no way there), and a
  spot with a wall between counts 6 more. Before, enemies could settle 20-30 m off. A player standing still reuses the routes for 3 s.
- The 15 s rule (`HOLD`, `CB`, `comeBack`): an enemy that has waited 15 s without an attack for a player it can't get at stops waiting. Spitters and
  Lancers walk to a spot they can shoot you from (`shotSpot`), and come back at one if that fails; Last Fist soldiers come back in a pod at one;
  melee enemies come back at a spot from which they can walk or leap to you (`meleeSpot`), one every 0.8 s. The stuck backstop does the same
  once you have stayed put 15 s. Bosses keep their own rule (12 s).
- A Medic out of your sight walks into it; a Heavy that sees you from beyond 45 m no longer counts as fighting.
- Tests: `node dev/stalltest.js [maps] [foes] [waves]` (the player held on each map's highest standable spot and on the old bad ones, shooting only
  what is in view; every wave must end), `node dev/fix11test.js` (the sac, the Arc Caster on the Sovereign).

### Never under a floor or outside a wall (GA v0.15.2)
Two old bugs could leave you where nobody could reach or see you, and the wave never ended: a boss's slam moved you up to 3 m in one go, over a thin outer
wall (now `shove`: steps of 20 cm that stop at walls); and a fall from about 6 m at a low frame rate dropped you through a floor (now the landing check starts
from your height before the step, with 2 cm of margin at the seam of two floors). `node dev/falltest.js`: 2,700 falls at 20 steps a second and 500 slams beside walls on
all seven maps, none ends under a floor or outside.

## Music (GA v0.11.1)
Ground Assault plays the RTS's songs from `../assets/audio/` (`MUS`); it never adds or changes a music file. When a song is added to or removed
from `src/ui/sound.js`, change `MUS.list` / `MUS.title` here too.
- In a match (paused and the upgrade pick too): the four battle songs shuffled, never the same twice in a row, a 2 s crossfade. On the menus: the
  title theme on a loop, only when the page was opened directly. Embedded (`EMB`), the menus are silent here and the parent page plays its own.
- `musicTick` runs every 0.2 s and on every tap, and decides what should play (`want`: 't' title, 'b' battle, '' nothing) and does it.
- iPhone lessons from sound.js, all kept: a fresh `Audio` element per song; each goes through its own gain into `MUSB` in the page's
  AudioContext (iOS ignores an element's volume); nothing before the first tap; a tap unlocks the preloaded next song; a refused start waits for
  the next tap; a paused or stuck song (4 s) gets one more play(), then is skipped; a song putting out only zeros gets a fresh element.
- A song that fails is left out until the next match (`MUS.no`); when all have failed it waits 30 s. Offline (`navigator.onLine`) it stays silent
  and asks for nothing, and starts by itself once online. Only the song playing and the next one load (about 5 MB each).
- Effects go through `SFXB`: never connect a sound to `AC.destination`. Settings (in `ga-settings`): `music` on/off, `mus` 0.5, `sfx` 1.
- Test: `node dev/musictest.js [direct|settings|embedded|broken]` (real taps; `dev/kit.js` serves the songs, and `K.kit.audio` can break them).

## End-of-run summary (GA v0.11.2)
`#sum`, after a death and after Quit (`endRun` → `runData` → `showSum`); it replaced the start screen's "Redeploy". Quit saves the best wave now.
- Counted during the run in `RUN` (cleared by `reset`): seconds played (pauses and upgrade picks don't count), kills by type (every kill, as the HUD's
  counter: a hazard's too), shots and hits, damage by gun.
- Accuracy: a shot is one pull of the trigger (a Scattergun blast is one; a Flamer or Cryo tick is one) and it hits when it hurts anyone. `SHOT` is the
  shot being worked out; grenades, rockets and discs carry theirs (`sh`). Burning never counts. A new gun must call `newShot()` when it uses ammo.
- Damage is what was really taken off shields and health (nothing past a kill). Chain Reaction counts in the total but is not a gun.
- "Wave N" is the wave reached (as bests are); "waves survived" are the ones cleared. New best! when it beats the saved best (`BEST`); a first run
  on a pairing gets it from wave 2.
- Retry (same map and faction), Change map (the start screen), Main menu (the game's main menu: the same as Back to Extinction Event). Taps in the
  first half second do nothing, so a thumb that was firing can't press one.
- Test: `node dev/sumtest.js [guns|run|buttons|fit]`.

## Practice (GA v0.11.3)
"Practice" on the start screen (`PR`, `startPractice`, `leavePractice`; the map is `MAPDEF.practice`, built behind the menu, not in `MAPS`).
- The range: a closed lane 35 x 78 m; targets at 5, 15, 30 and 60 m from the firing line, two that slide (2.5 and 5 m/s), a low wall (1.1 m), a ledge
  (2.5 m) with a ramp. A target's bullseye counts as a head (`hdM`), so the Longshot's double shows there. A map can now set its own `fog`.
- Setup (the button beside Pause, T on a keyboard) opens the panel and holds the range still: any gun in either slot (picking the gun of the other slot
  swaps the two), a tap on an enemy puts a dummy out (standing or walking), Enemy shields On/Off (Off also hides Bastions' barriers), Clear the range.
- Dummies are the real enemies in `E` with `dum`: `dumTick` instead of their AI, so they never attack. At most 8 (the ninth replaces the oldest); one that
  dies is back after 1.5 s, so a gun can be timed again and again.
- The readout (`prDps`): damage of the last 3 s, a second; best and total of this burst (a new one after 3 s without a hit).
- Nothing hurts you (`hurtPlayer` returns), no waves, hazards or upgrades; its lockers are free and Unlimited ammo is on by default (`PR.ua`), no summary, and nothing is saved (no bests, no unlocks).
- Embedded it counts as a match for the messages and the music.
- Test: `node dev/practest.js [guns|dummies|dps|rules]`. A new gun or enemy type belongs in the panel: guns come from `GUN_IDS`, enemies from `PRF`.

## Unlocks (GA v0.11.4)
Reaching a wave (its start, on any map against anyone) unlocks starting guns (`UNL`): 5: the standard gun from the Assault Rifle, Scattergun and
Shredder; 10: the light gun from all of them; 15: any standard gun.
- Saved as the wave starts, in localStorage `ga-unlocks` (`{"wave":12}`, the highest wave ever reached; try/catch, a broken save reads as none).
  A saved best counts too, so waves reached before v0.11.4 aren't lost. Practice unlocks nothing.
- The choice is `g0` / `g1` in `ga-settings`; `loadout()` gives the Pistol or the Assault Rifle where the choice isn't unlocked.
- The start screen has "Start with" and a button per slot that can be chosen (the picker `#ldp`), and "Next unlock: reach wave X" until wave 20.
  (GA v0.12.1) Wave 20: the starting equipment (`SET.eq`, `startEq()`, `#ld2`; the Frag Grenade until then). The
  summary lists the run's new unlocks (`unl`) in gold.
- Test: `node dev/unlocktest.js [waves|picker|saves]`.

## Customization: the Barracks (GA v0.18)
Purely cosmetic: nothing here is read by the rules, and a seeded fight ends in the same state with any loadout (`dev/lateperf.js` hash).
- **The loadout** (`LOOK`) is one small object of whole numbers, saved in localStorage `ga-look` (try/catch) when the player taps Save (GA v0.20.2; before, at every tap):
  `{"v":1,"a":[helmet,chest,shoulders,arms,legs,back],"c":[primary,secondary,trim,visor],"w":camo,"e":emblem}`.
  Each number is a place in a list: `a` in `CUS` (armour sets: 0 Line Marine, 1 Salvager, 2 Breacher, 3 Pathfinder, then the v0.20 and v0.20.1 sets in the table's order below), `c` in `CUC` (25 colours; 24 before v0.21.1, 16 before v0.20), `w` in `CUW`
  (camos), `e` in `CUE` (emblems). **Only ever add to the end of a list**, so old saves and other players' loadouts keep their meaning.
  The starter's colours (`LOOK0`, Line Marine's own) are Black, Oath red, Bone and Pale blue since GA v0.21.1 (`[1,24,15,22]`; in v0.21 `[1,16,15,22]` with the older Dark red; before that `[0,7,8,10]`, still there as the
  "Factory" scheme). Only a player with nothing saved gets them.
  `cuClean(anything)` turns any value into a sound loadout (a bad number becomes the starter's): run it on whatever another player sends in co-op or PvP.
  `cuDress(cuMan(), loadout)` then gives a complete Marine to draw.
- **Preview and Save** (GA v0.20.2): everything tapped in the Barracks and on the Records page (sets, parts, colours, schemes, Random, camos, emblems, a try-on) goes through `cuPut` and changes only
  the preview, `CU.v` (the turning Marine, the hands, the guns' trim and camo while the Barracks is up). Only `cuSave` writes `LOOK`. **Everything outside the Barracks reads `LOOK`, never `CU.v`.**
  Choices add up in the preview across tabs and Records; `cuRevert` puts it back to `LOOK`. `cuBar` draws the note ("Unsaved changes" while `cuDirty()`, "Saved" for 1.8 s), Save, Revert and the
  locked note. Locked items stay in the preview until replaced or reverted; while there is one (`cuLocks`) Save is off, and the note names it and its goal (up to three, then a count).
  Leaving goes through `leaveBk(go)`: Back, Escape, or a match or Practice starting while the Barracks is up. With unsaved changes it asks (`#bkQ`): Save (off while something is locked),
  Discard, Keep editing; `go` is what follows. Closing the page asks nothing: unsaved changes are gone. A new way out of the Barracks must use `leaveBk`, not `closeBk`.
- **Shapes**: drawn in code with `cuB()` (the enemies' `artB` plus turned shapes, slabs, bones, rivets, bolts, hoses, vents, welds, pouches, stencil letters).
  A part names its colours by letter: P, Q, T, V are the four colour slots (`-` a panel line, `+` a bare edge), X and Z a marking that reads on P and on Q, the
  rest are fixed (`CUN`). `cuGeo` merges a part into one mesh with a crisp dark outline shell; `cuPaint` writes the colours, so a new colour never rebuilds a shape.
- **Any part fits any set** because all of them sit on the same undersuit (`cuSuit`, the bones `CUJ`) and keep to the same room: helmets above 1.55 m, chests within
  0.27 m of the middle, backs behind -0.17 m, shoulders beyond 0.24 m. A new set needs the parts `h c s up fo gl l b`, its own colours `cs`, its badge place `bd` and a line in `CUS`.
- **First person**: `cuFp(set)` is two meshes (right and left hand with forearm), children of `gun` beside the gun, never part of it (lockers show guns alone).
  `CUH[gun]` says where the hands hold each gun: a new gun needs a line there. Hidden with the gun while zoomed; the left hand dips in a reload (`armsRl`).
  Every gun is now one mesh a material, which pays for the arms' two draw calls. The guns have their own materials (`gunMB`, `gunMD`, `gunML`) and the trim
  material `trimM`, which also marks the turret, the shield wall, discs and grenades.
- **The screen** (`#bk`, `openBk`, `cuShow`, `cuFrame`) draws its own small scene (`cuS`) on the game's canvas instead of the arena. The small pictures (start
  screen, summary) are drawn into 2D canvases by `cuSnap`, only when something changes; the cards' pictures by the queue below.
- **Colours** (GA v0.18.1): four slots (primary, secondary, trim, visor) from the 25 in `CUC` (nine to a row since v0.21.1, so they stay three rows; two more fit), any colour in any slot; schemes `CUSC` and, after them, the own colours of every open set; Random (`cuRandom`) gives four different
  ones. `cuPal` works out the panel-line and bare-edge shades (a dark colour's panel lines are lighter instead, so black still reads). The trim also colours the guns and
  the player's equipment through the one material `trimM` (`cuWear`). The tab's small picture shows the arms and rifle as in a match (`cuHand`).
- **Camos** (GA v0.18.2): `CUW`, each a `draw` of flat shapes on a tile 100 wide that repeats, made into a 512 px texture once when first needed (`camoTex`; its own seeded
  random numbers, never `Math.random`). The three gun body materials always carry a texture (plain white for Factory), so a camo is only a swap (`setCamo`): no
  compiling, no extra draw calls. `gunUV` lays it on every gun by size. The trim stays the trim colour. The guns in lockers wear it too: they share the materials.
- **Emblems** (GA v0.18.2): `CUE`, flat shapes from -1 to 1 on a disc with a trim rim; `cuBadge(shoulder set, emblem)` is the badge on the armour (`CUEB`: where it sits on
  each set; a new set needs a line), `cuBadgePic` the same shapes as a picture.
- **Unlocks** (GA v0.18.2): an item with `q` ([goal, count so far, words, the goal in words]) is locked until its count is there (`cuOpen`); nothing else is stored.

  | Item | Goal |
  |---|---|
  | Desert camo | reach wave 8 on any map |
  | Scorched camo | reach wave 10 on Scorched Outpost |
  | Magma camo | reach wave 10 on Lava Rift |
  | Chitin camo | 500 Thrum kills |
  | Obsidian camo | 300 Axiarch kills |
  | Red Iron camo | 400 Red Oath kills |
  | Gilded camo | kill all seven bosses at least once |
  | Skull emblem | 100 head-shot kills |
  | Crown emblem | reach wave 15 on any map |
  | Crossed Guns emblem | buy 50 guns at lockers |
  | Breacher armour | 1,000 total kills |
  | Pathfinder armour | reach wave 12 on any map |
  | Veteran armour | 2,500 total kills |
  | Demolitions armour | 300 explosive kills (Frag Grenade, Grenade Launcher, Breacher) |
  | Marksman armour | 200 head-shot kills with the Longshot |
  | Siege Engineer armour | deploy 50 Sentry Turrets |
  | Corpsman armour | use 200 Stims |
  | Chitin Hunter armour | kill the Brood Queen, the Ruinmaw and the Skywyrm |
  | Shardbreaker armour | kill the Sovereign and the Worldbreaker |
  | Turncoat armour | kill the Titan and the Leviathan |
  | Revenant armour | reach wave 15 in a run where Last Stand had triggered |
  | Ashwalker armour | reach wave 15 on Scorched Outpost |
  | Magma Diver armour | reach wave 15 on Lava Rift |
  | Tidebreaker armour | reach wave 15 on Flooded Ruins |
  | Highwire armour | reach wave 15 on The Spire |
  | Lockdown armour | reach wave 15 on Arcology |
  | Stormcaller armour | reach wave 15 on Plateau Isle |
  | Cliffborn armour | reach wave 15 on Cliff Station |
  | Oathguard armour | reach wave 25 on any map |
  | Gilded armour (`gildset`; the camo is `gilded`) | unlock every other armour set (21, the two starters counted) |

  Starters: Line Marine, Salvager, Factory, Urban, the Red Oath badge. A new boss type raises the number of bosses there are, so change the Gilded camo's 7 with it. A new armour set raises the Gilded armour's 21.
- **Lifetime counts** (`STAT`), localStorage `ga-stats` (try/catch): `{"v":1,"bh":kills,"ax":kills,"lf":kills,"hd":head-shot kills,"gb":guns bought,"bo":{"queen":2,...},"bw":{"outpost":9,...}}`.
  Counted from v0.18.2 on at the one place an enemy dies by the player (`statKill` in `hurtEnemy`); an enemy killed by lava doesn't count, as on the summary. Waves in `ga-bests` and
  `ga-unlocks` count from before. Saved as a wave starts, when a boss falls, at a purchase, at the end of a run and when the page is hidden. Practice never counts.
  (GA v0.20) Counted from v0.20 on, in the same save (keys `STK`): `ex` explosive kills, `lh` Longshot head-shot kills, `tu` Sentry Turrets deployed, `st` Stims used, `rn` runs started,
  `ls` runs where a wave from 15 on started after Last Stand had triggered (once a run; `statWave`). `statAdd(key)` adds one and saves. A Chain Reaction blast is not an explosive kill.
- **The newer sets** (GA v0.20): Veteran, Demolitions, Marksman, Siege Engineer, Corpsman, Chitin Hunter, Shardbreaker, Turncoat, Revenant. They share the helpers in `cuKit` (slabs and their
  mirrors, straps, tanks, hazard stripes, cloth, tusks, shards, boots...). A set is 13,000 to 31,000 triangles; only the one being worn is ever drawn. A set's helper functions sit on the set itself.
- **The last nine** (GA v0.20.1): Ashwalker, Magma Diver, Tidebreaker, Highwire, Lockdown, Stormcaller, Cliffborn (each map's), Oathguard, Gilded; 15,000 to 27,000 triangles each. No new counts:
  they read the best wave per map (`STAT.bw`, and `ga-bests` from before), so older bests open them at once. Gilded counts the other open sets (`cuOpen`), so it opens with the last of them.
- **The Armour tab** (GA v0.20): "Sets" (the first button, the default) shows each whole set in its own colours and puts all six parts on; "Colours: Set's own / Keep mine" (`CU.own`, localStorage
  `ga-bk`) says whether the set's colours come with it. The six slot buttons after it show single parts in the player's colours. The cards scroll (`touch-action:pan-y`; the page has none).
- **Pictures and shapes on demand** (GA v0.20): `cuPic` gives a card its canvas at once and queues the drawing; `cuPump` works the queue about 6 ms a frame while the Barracks or the summary
  is up, never during play. The last 70 pictures (`CUTH`) and 54 parts (`CUP`) are kept; a part being worn is never thrown away. A part's picture is framed from its own shape (`cuFit`).
- **Records** (GA v0.20): `#rec`, from the Barracks. Every item that has to be earned, open or not, in four groups (`REC`: Career, Trophy, Map mastery, Prestige) with its goal, bar and count, and
  the group's lifetime counts on top. A tap tries the item on (the preview only, open items too since v0.20.2). A new item with a `q` must be put in a group there (`barracktest.js records` checks).
- **The Unlocked banner** (GA v0.20): `#smX` on the summary (`sumUnl`): what the run opened, with pictures up to four items, names alone beyond.
- Tapping a locked item tries it on like any other (see Preview and Save). The player's own loadout never
  holds a locked item (`cuOwn`; a look saved in v0.18 with Breacher or Pathfinder goes back to Line Marine there until unlocked). `cuClean` doesn't check locks: another player may own them.
- Test: `node dev/barracktest.js [fit,look,arms,colours,camos,unlocks,records,mix,save]` (colours takes minutes on 22 sets: `SETS=0-6`, `SETS=7-14`, `SETS=15-21` side by side); pictures: `node dev/barrackshots.js [folder] [names]`.

## Equipment (GA v0.12)
One slot beside the two guns, with charges (`EQ`: name, charges `n`, refill seconds `cd`, icon). `Q`: what you carry (`id`), charges left (`ch`), refill
progress (`t`), the button held (`dn`, `hold`). Charges come back one at a time, also between waves. The icon and the count sit left of the gun names; the
button shows them too, with a flat fill rising with the refill, and the seconds to the next charge when empty. It works while moving, sprinting, shooting,
reloading and swapping; a throw ends the Longshot's zoom. A pause, a menu or the end of the run drops a held button without using anything.
- Frag Grenade (2 charges, 30 s each; everyone starts with it; `FRAG`, `FR`): a press under 0.2 s (`EQH`) throws straight ahead (16 m/s plus 4 up, about
  20 m on the flat with its bounces); held longer it shows the arc (flat strips) and a ring as wide as the blast where it goes off; letting go throws.
  It bounces off floors, walls and ceilings (0.45 of its speed back), goes up low steps and slopes, passes through enemies, and goes off 2 s after the
  throw: 110 damage in the middle, half at the edge, 4.5 m, 30% of it to you (Blast Shield halves that, as for the launcher). It flies in fixed steps
  of 1/90 s, the same ones the arc is drawn with, so it goes off exactly on the marker.
- (GA v0.12.1) Only the grenade is aimed; the other three work the moment the button is pressed. If there is no room (`placeSentry`, `placeWall`) a line
  says so and no charge is used.
- Sentry Turret (1 charge, 60 s; `SEN`, `SN`): put down 1.2 m ahead (nearer, or at your feet, where that spot isn't flat, open or dry). 300 health, 30 s, one
  at a time. It turns to the nearest enemy it can see within 25 m, 5 rounds a second of 9 damage (a Bastion's barrier stops them). Skitterlings and Chitin Wardens within
  9 m and Spitters within 16 m go for it when it is nearer than you and in plain reach (`snDecoy`); Marines, Heavies and Snipers within 26 m shoot it when it
  is clearly nearer than you or the only one they see (`snLF`); blasts, acid, stomps, stray globs and hazards hurt it. Axiarchs and bosses don't aim at it.
- Shield Wall (1 charge, 50 s; `SWL`, `WL`): 4 x 2 m, 1.8 m ahead, across your view; 400 health, 20 s; the bar along its top is its health; a small flat
  diamond marks a hit (the panel itself never flashes: you look through it). As many can stand as you have charges at most.
  - Every enemy attack asks `wallSeg` / `wallRay` before it reaches you: rounds, the Sniper's laser line and shot, globs, the Lancer's beam (double damage to
    it), grenades, shells and acid (`updateLG`; they go off on it, and are caught up to 1.8 m over its top on the way down), blasts beyond it, the Sovereign's
    beam (260 a second or a shot). A new enemy attack must do the same. Your shots, grenades and turret ignore it, and you walk through it.
  - Enemy sight ignores it, so soldiers go on shooting at it rather than waiting.
  - Bodies can't pass (`wallPush`); a boss walks through and crushes it. The routes go round (`wallNodes`; `navFieldL` works them out with and without the
    walls). Where that would cut ground off or be over 30 m longer (`F.wo`: a doorway, ramp or bridge), the routes stay as they were and whoever is held up
    breaks it down (after 0.5 s; elsewhere after 2 s pressed on it). An enemy held up by a wall doesn't count as stuck (`wallHold`; one only queued near it for 20 s at most, one with
    no route never: an exemption for those once stalled a wave). `WK` changes with every wall.
- Stim (2 charges, 45 s; `STIM`): 30 health at once, 25% faster for 5 s; flat green bars at the screen's edges (`#stm`), 8 px for a moment, then 4.
- Equipment lockers sell it (GA v0.15.3): an item you don't carry comes with full charges (`eqTake`); at the one you carry, missing charges cost 40 each; a turret or wall that stands stays.
- Upgrades (common, up to 3 each): Extra Charge (+1, and one at once), Fast Refill (each x0.7 the time), Big Bang (+25% radius and damage each, for the Frag
  Grenade and the Grenade Launcher, `bigG`; your own share stays the same; offered only while you carry one of them).
- Practice: the item is picked in the panel and refills at once. The summary lists each item's uses, and kills for the grenade and the turret; a summary too long
  for the screen draws in a little (`.dense`).
- Damage counts as yours (numbers, markers, the summary's damage) but never as a gun shot (accuracy) or a top gun; kills are in `RUN.eqK`, uses in `RUN.eqU`.
- Test: `node dev/equiptest.js [parts]` (`SHOTS=dir` for the pictures): layout, input, frag, fuzz, sentry, wall, stim, get (lockers, upgrades, summary, unlock,
  Practice), route (walls held in chokepoints; `MAPS`, `FOE`, `SPOT`), waves (3 waves on 3 maps a faction with every item), perf (Arcology).

## Combat feel (GA v0.10.2)
Block "combat feel" in index.html. All flat with hard edges.
- Hit direction: `hurtPlayer(d,src)`; every source passes itself ({x,z}: the attacker, the thrower, the meteor, the pod), except
  lava, deep water and your own grenade, which have none. A red arc (`.hdir`, 4 of them, `HD`, `hitDir`) sits at the screen's edge
  towards it for 1 s: top = ahead, bottom = behind; it moves as you turn. A new way to hurt the player must pass its source.
- Markers (your own shots only, `DSRC` set): the crosshair flash as before; gold corners and a tick for a head hit (`headM`, any gun with
  a head multiplier); a red X and a two-note sound for a kill (`killFx`), gold when the killing hit was to the head. Kills by meteors,
  lava or water show none.
- Damage numbers (`dnum`, 16 elements): white body, blue shield, larger gold for head hits and the Queen's sac; hits on the same enemy
  within a quarter second add up.
- Deaths (`deathFx`): Bloomhost chunks and a flat splat that fades after 5 s (14 at most); Axiarch shards; Last Fist soldiers topple and
  fade (5 bodies at most). Chunks and shards are two batched meshes of 140 pieces (one draw call each); bosses use more, larger ones.
- Screen shake (`shake(amount,x,y,z,range)`): grenades, shells, globs, slams, eruptions, beams, meteors, rockfalls, drop pods. It moves the
  picture only (`shakeOn` / `shakeOff` around the render), never the aim; at most 5 cm and under a degree, a quarter of that while zoomed.
- Settings: Damage numbers (`SET.num`) and Screen shake (`SET.shake`), both on by default, saved in `ga-settings`.
- Checked by `node dev/feeltest.js [arc,mark,num,death,shake,shots,perf]`. Script time a frame in Arcology with a boss and 14 or more
  others, headless: Queen 3.2 ms (v0.10.1: 4.0), Sovereign 2.9 (2.9), Titan 3.8 (4.4); not measured on an iPhone.

## Effects that must work on every phone (GA v0.15.2)
The Flamer's flame didn't show on the owner's iPhone 15 Pro Max. It can't be reproduced here, so the cause isn't confirmed; the flame was
drawn only by an instanced mesh with a colour per piece, re-uploaded in part each frame, and that was the one unusual thing about it.
- **Audit**: no point sprites, lines, additive blending, float textures or shaders of our own (but for one line in the enemies' skin, `emSh`).
  Risky: five instanced meshes (particles and flame, health bars, dirt, corpses, death pieces) and the stencil buffer (the Flare Pistol's outline).
- **Rebuilt**: no instancing and no stencil anywhere now. The Flamer's and the Cryo Projector's sprays are 60 plain boxes with one unlit colour each
  (`spray`, `SPB`; the flame has 5 chips a tick, was 3). Particles, bars, dirt, corpses and death pieces are ordinary meshes whose corners are worked out in
  JS and sent whole (`batch`; `lit`: a flat shade per facet from the map's lights, as before). The Flare's outline uses the depth buffer (`nearZ`, `mkS`, `mkM`).
  Flat marks on the ground are pulled towards the eye (polygon offset), so they can't flicker on a coarse depth buffer.
- **Rule**: new effects use plain meshes or `batch`, `MeshBasicMaterial` or `M()`, normal blending. No InstancedMesh, stencil, Points, Line, extensions.
- **iPhone-limits modes** (`dev/kit.js`, `opts.ios`): 1 = WebGL 2 with no extensions, points of 1 px at most, no stencil, mediump shaders; 2 = the same on WebGL 1.
  Both are stand-ins on a desktop GPU driver, not an iPhone.
- **Effects test** (`FT`, `ftList`, Practice → Setup → Effects test): 53 steps, about 4 minutes: every gun, every item, every enemy attack, creep, warp-in,
  drop pod, meteor, deaths; run by the game's own code; you are held still, aimed and safe; a strip shows the name with Next and Stop. The Flamer is first.
  A new gun is added by itself; a new enemy attack needs a line in `ftList`.
- `node dev/fxtest.js` plays all of it in the three modes (`FXOUT=folder` for pictures).

## Performance (GA v0.13)
No gameplay change: the same seeded late wave gives the same state on v0.12.1 and v0.13 for every faction on both maps (`SAME=1 node dev/lateperf.js`).
- Scene (`scene.matrixAutoUpdate` false, `still(o)`, `lazyG`, `lazyC`): three.js worked out about 3,000 positions a frame, most of them for hidden maps, hidden
  collision parts and guns not in hand. Now a hidden group is skipped and a part that never moves is placed once.
- Enemies (`em(hex)`, `emNew`, `EMS`): every enemy shares one material; colours are in the vertices, `un` marks unlit parts; the hit flash, chill and freeze swap
  the material. Hit parts are hidden and placed only when a shot or a head check asks (`hitsNow`): anything new that reads `e.hits` must call it first.
- Shots and sight lines (`castE`, `castB`, `coverDist`, `castOb`): a quick box test on every solid (`m.bb`) before the exact one, no lists built per call.
- Particles: one batched mesh (`ptI`, 600 at most). HUD: elements and the page size are kept (`$`, `VW`, `VH`), not asked for every frame.
- `node dev/lateperf.js [maps] [foes] [frames] [folder] [prof]`: wave 15 with its boss, seeded; ms a frame, draw calls; `prof` lists the costliest functions.
  Average of two 500-frame runs of each build taken in turn, headless (script time, not an iPhone's; busier machines read higher for both):

| Late wave with boss | v0.12.1 ms | v0.13 ms | draw calls |
|---|---|---|---|
| Arcology, Bloomhost | 2.76 | 1.53 | 199 → 130 |
| Arcology, Axiarchs | 1.90 | 1.30 | 181 → 125 |
| Arcology, Last Fist | 2.26 | 1.42 | 218 → 95 |
| Spire, Bloomhost | 1.81 | 1.14 | 138 → 91 |
| Spire, Axiarchs | 1.47 | 1.01 | 102 → 84 |
| Spire, Last Fist | 1.48 | 1.04 | 136 → 34 |

- The combat-feel test's failures were all the test's: it timed effects by the wall clock while the game counts at most 50 ms a frame (on a busy machine they ran
  long), and its Chitin Warden walked into a trench before the head shot. It now waits in game time (`gt`) and uses a fresh Chitin Warden.
- Stall check on all 7 maps against all 3 factions, the player on the highest spot, waves 1, 4, 5 and 8 (the two maps v0.12 left out weren't written down):
  every wave ended; the longest took 121 s, the longest time with nothing to shoot was 30 s.

## Enemy art (GA v0.13.1)
Picture only: the same seeded late wave gives the same state on v0.13 and v0.13.1 (`dev/lateperf.js`, `hash`), and every hit part has the same shape, size and place.
- `ART[type]`: a few merged meshes per type, one per moving part (body, head, arms, two sets of legs, sac, floating slabs, gun), written with the small builder
  `artB` (`el` ellipsoid, `bx` box, `oc` octahedron, `co` limb or spike, `pr` bevelled slab), built once (`artOf`, warmed by `artWarm` when a wave starts) and shared by
  every enemy of the type. Colours are in the vertices, about 60% unlit with each facet's shade baked in, so a team colour reads the same on every map; a crisp dark
  outline is a slightly bigger inside-out shell in the same mesh. No glow, blur, halo or soft edge.
- The old parts are gone except the hit parts, which stay hidden (`artOn`). **The art never moves a hit part**: `artPose` only moves its own meshes. New art should cover
  the hit zones: heads in the top 30% (`isHead`), the Queen's sac at (0, 3, -1.15), radii 1.3 × 1.2 × 1.45.
- Bloomhost (GA v0.21): green chitin (`BH`) over purple-black flesh, bone spines and mandibles, hot orange eyes; the Spitter's bright yellow sac and acid; the Queen's pale orange sac with cream eggs.
  Axiarchs: obsidian and gold slabs (`AX`), flat light lines ('S'): blue while the shield is up, dark once it is broken; the Bastion's barrier in a gold frame with
  a crest. Last Fist (GA v0.21): black powered armour under dark red plates with bone-white fittings (`LFC`; `FARC` swaps the armour and the reds a step lighter past 18 m), visor slits, pauldrons, power packs; the Medic white with green crosses (chest, pack, mast); the
  Sniper's hood, cape and long rifle; the Heavy's rotary gun; the Titan's scowling visor and clawed feet.
- Motion (`artPose`, from the enemy's own timers): walk or scuttle, idle sway, wind-up (`artWind`, 0 to 1; `AWU`: 0.42 s before a melee hit, 0.5 s before a shot, 0.4 s
  before a burst; a Marine's throwing arm 0.35 s before a grenade, `artGren`), a lunge or recoil (`a.lu`), a flinch when hit (`a.fl`). It reads game state and never writes it,
  and draws nothing from `Math.random` (that would change the fight).
- Distance and view (`artSee`): past `ARL.far` 18 m (bosses 1.7×, farther through a scope) one simple mesh (a soldier three) without outlines, dark colours a step lighter
  (`FARC`); wholly out of view nothing is drawn. Shield bars are two draws for all of them (`drawBars`). The Flare Pistol's outline follows the art (`artMark`).
- Tests: `node dev/arttest.js [hits,wind,weak,waves] [folder of an older build]`; pictures: `node dev/artshots.js out [close,far,wind,wave] [foes]` (`screenshots/v0131-*`).
- Late waves with a boss (`dev/lateperf.js`, the same fights on each build, 5 or 6 runs of 400 frames, the builds taken in turn, headless; not an iPhone's):

  | Scene | v0.13 ms | v0.13.1 ms | Change | Draw calls (average) | Draw calls (most) |
  |---|---|---|---|---|---|
  | Arcology, Bloomhost | 1.68 | 1.64 | -3% | 173 → 122 | 189 → 139 |
  | Arcology, Axiarchs | 1.37 | 1.38 | +1% | 120 → 96 | 136 → 111 |
  | Arcology, Last Fist | 1.51 | 1.61 | +6% | 101 → 103 | 112 → 114 |
  | The Spire, Bloomhost | 1.19 | 1.16 | -3% | 66 → 45 | 146 → 66 |
  | The Spire, Axiarchs | 1.21 | 1.20 | -1% | 79 → 43 | 105 → 51 |
  | The Spire, Last Fist | 1.03 | 1.04 | +2% | 27 → 27 | 61 → 61 |

## Starting up (GA v0.19.1)
No gameplay change. Before, all 8 maps, the Barracks and every shader were made before the menu showed, and `ready` then always waited for a 1.5 s fallback.
- **At once**: the picked map's look (`finish0`), the guns and hands, one frame, `ready`.
- **Jobs** (`JB`, `JOBS`, `finish(k)`): everything heavy is a generator that pauses (`yield`) every few steps. `m-<map>` its look, then its routing (`D.ok`: playable), `p-` its
  pylons, `w-<map>` its shapes and shaders put on the graphics chip one at a time (`warmJob`; `w-` alone: everything that isn't a map), `f-<map>0/1` its flight grids, `b-` the
  start menu's Barracks picture. Code that builds a map must stay a generator (`*name(G,D)` in `MAPDEF`, `yield*B.done()`), with a `yield` before each heavy part;
  what needs the routing goes in `D.after`.
- **Behind the menu** (`bgRun`, from `frame()`; `bgList` is the order): slices of about 4 ms between the menu's frames, never during a match, a pause or an upgrade pick. A step that can't be split
  (a shader, the Barracks picture's drawing and read-back) can run longer, once.
- **Picking a map** whose look isn't there yet: the old backdrop stays until it is (`pickMap`), and it goes to the front of the queue.
- **Deploy, Retry, Practice** (`prep(id, go)`): if the map isn't all there (`mapReady`), the "Preparing map" note (`#prep`) is painted, the rest is finished at once, and the run starts; the note stays at
  least 0.3 s. `match-start` is sent when the run starts. `useMap(id)` alone finishes a map on the spot.
- **Kept between launches** (`CA`, IndexedDB `ga-cache`): each map's routing, The Spire's lava map, the Barracks picture (for its loadout). Keys start with `GA_VERSION`; other versions' records are
  deleted. A record carries a mark of the map's solids (`solSig`) and checksums; one that doesn't fit, or any error, or no answer in 1.5 s, means building as on a first launch.
  Flight grids aren't kept: making one is about as quick as reading it.
- **The same fights**: the routing, lava map, flight grids and solids are v0.18.2's number for number (`dev/buildtest.js`), and seeded fights end the same on all 7 maps against all 3 enemies
  (`dev/lateperf.js`). For that, a map's pictures draw from their own random stream (`vrnd`), pylons never count in the routing, and a flight grid made ahead is only used where one made
  on the spot would be equal (else it is made on the first ask, as before).
- **The Barracks** (`cuInit`, `cuInitP`): its stage and Marine are made when it first opens; the Marine of the small pictures when a picture is first drawn (a kept picture needs none).
- Headless at 844x390, page load to `ready`: CPU 4x slower 5.8 s before, 1.2 s now (Arcology picked: 1.8 s); full speed 2.9 s before, 0.5 s now. Everything built after another 3.6 s, 1.6 s from the cache
  (4x slower: 17 s and 8 s). Measure with `dev/startprof.js`; `dev/starttest.js` tests the start.

## Embedding (GA v0.5)
Only when the page runs in a same-origin frame (`window.parent !== window` and the
parent's origin is ours, `EMB`); opened directly, nothing changes. Messages go to the
parent with `postMessage(msg, location.origin)`:
- `{ga:'ready'}` once the menu and the arena behind it are drawn; the menu fades in from then (GA v0.19.1: the parent hides the frame until this message, so before it nobody saw the fade).
- `{ga:'match-start'}` when Deploy or the summary's Retry starts a match.
- `{ga:'match-end'}` when a match is over (a death, or Quit) and its summary shows.
- `{ga:'exit'}` when "Back to Extinction Event" is tapped; the link is not followed.
From the parent, `{ga:'insets', t, r, b, l}` (pixels) sets the safe-area padding
(`--sa-t`, `--sa-r`, `--sa-b`, `--sa-l`, clamped to 0-200), because a frame on iPhone
reports zero safe areas. Only messages from the parent window and our origin are read.

**Loading it early (GA v0.19.1)**: open the frame hidden with `?preload` (`ground-assault/?preload`), and post `{ga:'show'}` when the player opens the mode.
- With `?preload` the page does the fast start only (the last-picked map's look, the guns, one frame of the arena), posts `{ga:'ready'}` and sleeps (`ASLEEP`): no
  frames, no background building, no sound. Any way of hiding the frame works (opacity, visibility, display: none, off screen, no size).
- `{ga:'show', screen:'campaign'}` (GA v0.23) wakes it on the Campaign screen; it answers `{ga:'campaign'}` when that is up. `?campaign` instead of `?preload` starts there
- `{ga:'show'}` (`showPre`) wakes it: the menu is there at once, without a fade, at the frame's size of that moment, and the background building starts. Post it after
  making the frame visible. It may be sent before `ready` too, once the frame's page has run (its `load` event). Send `insets` as before.
- The frame shares the parent's main thread: load it while the player is on a menu, not in a match (the start is one piece of work, about 0.25 s here, about 1 s on a CPU four times slower).
- Opened directly (not in a frame), `?preload` is ignored. The RTS doesn't use it yet.

## Files
- `index.html` — the whole game (HTML, CSS and JavaScript in one file). With `?test` in the
  address it exposes `window.GA` (test hooks for the headless bot; not used in play).
- `three.min.js` — three.js r128, bundled locally.
- `campaign/` — story scenes, loaded only when opened (GA v0.22, CAMPAIGN.md); `dev/scenetest.js`, `sceneshots.js`, `sceneperf.js` check them.
- `screenshots/` — headless-browser screenshots.
- `dev/` GA v0.30: `m1react.js` (react | still | ahead: how fast every rebel notices the player, how long riflemen stand still, running ahead through Lights out), `m1reactshots.js` (four pictures).
- `dev/` GA v0.29: `bodycheck.js` (arms and held things inside bodies: CAMPAIGN.md), `bodylib.js`, `bodymission.js` (its parts), `m1dark.js` (Lights out), `darkshots.js`, `m1old.js` (the old man), `gaptest.js` (gaps in walls, floating things), `wallshots.js`; `m1perf.js [checkpoint]`.
- `dev/` GA v0.28: `m1new.js <folder> [doors,floor,lobby,back,smoke,ending] [dsf]` (pictures of the new moments), `m1walk.js [folder]` (the walk: how far ahead Gideon is, when the marker shows), `m1arms.js` (Crowe's arms),
  `m1bodies.js` (hundreds of falls on every floor and stair, how deep), `m1sleeve.js` (the old man's arms, every tenth of a second), `m1seats.js` (what is under everyone who sits or lies), `m1spots.js`, `stitchshots.js`, `stitchtest.js` (the closing scene).
- `dev/` GA v0.27.1: `opentest.js [map]` (every start with every saved map and faction; run it after any change to what runs while the page starts).
- `dev/` GA v0.27: `m1bot.js` (plays the mission), `m1test.js` (bot | cps | edge | all), `m1shots.js` (pictures of every moment), `m1perf.js` (draw calls and step time).
- `dev/` GA v0.26: `clinictest.js` (rooms, flow, held, roam, glass, blackout, seen), `clinicshots.js`, `clinicpvs.js` (which zones see which); see The Clinic.
- `dev/` GA v0.19: `nametest.js` (the name on every screen). GA v0.19.1: `startprof.js` (where the start's time goes, any build), `starttest.js` (`maps`: every map right after launch; `cache`: cold, warm, damaged, none; `preload`), `buildtest.js` (routing and grids against another build, number for number). `kit.open` waits until everything is built.
- `dev/` test scripts of GA v0.11: `reachtest.js`, `stalltest.js`, `fix11test.js`, `musictest.js`, `sumtest.js`, `practest.js`, `unlocktest.js`, `equiptest.js` (v0.12), `lateperf.js` (v0.13), `arttest.js`, `artshots.js` (v0.13.1) (each has its section above).
- `dev/` (GA v0.7) — the headless test bot, not part of the game: `kit.js` (serves this folder,
  opens a page at 844x390 with touch, deploys, drives the game fast through `GA.step`, a
  god-mode bot that shoots what it sees), `stuck.js` (10 waves per map and faction, stall
  log), `multi.js`, `probe.js` (one enemy and a fixed player), `ctrl.js` (jump while firing),
  `back.js` (backstop timings); GA v0.7.1: `maptest.js` (one map: every enemy type to the
  highest spot, waves 1-3, 6-8 and 10-12 with the bot held there), `perf.js` (frame time),
  `shots.js` and `hzshot.js` (screenshots, `hzshot.js` at a hazard state). GA v0.7.2: `locktest.js` (Arcology: the bot roams every floor through the lockdown waves, checks every enemy's route while doors are shut, counts swaps). GA v0.8: `lockslice.js` (the lockdown test spread over frames, checked against the whole test), `calls.js` (draw calls over sampled spots). GA v0.8.1: `navmap.js` (the routing grid as a picture, per level). GA v0.8.3: `guntest.js` (damage per shot by distance and enemy). GA v0.8.4: `guncheck.js` (the new guns' behaviour with real touch events), `gunshots.js` (gun screenshots). GA v0.8.5: `guncheck5.js` (Disc, Cryo, Charge Pistol), `dps.js` (damage a second per gun), `gunplay.js` (waves with crates and the guns), `gunperf.js` (frame time while firing). GA v0.9: `lftest.js` (one map against the Last Fist: the bot on the map's highest reachable spot shooting only what it sees itself; waves 1-3, 5, 6-8 and 10: done, respawns, stalls, spawn-to-contact, what the soldiers did, every soldier hit checked against the visible geometry; the Titan from the 4 farthest spawns), `lfwaves.js` (wave length by faction, the bot at the start spot). GA v0.9.1: `lfshots.js` (Last Fist screenshots, the picker at 667 x 375), `lfguns.js` (the guns against the soldiers and the Titan). GA v0.9.2: `movetest.js` (sprint and crouch with real touch events and desktop keys; low cover on Scorched Outpost and Arcology against a Marine and a Sniper held across it; the grenade), `movewaves.js` (waves played by a bot that sprints, crouches and shoots through the game's own controls), `moveshots.js` (the button layout at both sizes, a sprint, a crouched view behind cover). GA v0.21: `v21shots.js` (each faction lined up at 9 m and 24 m on any map; creep, acid and a red circle side by side; `ring`: each faction 20 m away among red circles). Needs Node and Playwright with Chromium; run from `dev/`,
  e.g. `node stuck.js isle,spire bloomhost 10`.

## Rules for working on it
- Only edit files inside `ground-assault/`. Do not touch CLAUDE.md, sw.js, src/, the
  repo-root index.html, tests/, or anything else outside this folder: the rest of the
  repo is a different game (the RTS), worked on by other sessions.
- Keep Ground Assault as one HTML file plus the bundled three.min.js. No new libraries
  and no outside downloads.
- Before pushing: `git fetch origin main`, rebase onto `origin/main`, then push to main.
  If the push is rejected, fetch, rebase and push again. Never force-push.
- Do not run the RTS test suite (`npm test`); it does not cover this folder.
- **Test only what the batch changed and what directly uses it** (the owner's rule since GA v0.30; it comes before every older line that asks for more):
  - A finished scene, map or feature that was not touched is not tested, photographed or improved again.
  - New poses: check those poses only. A changed scene: that scene only.
  - If a real bug turns up elsewhere, fix it if it is small and safe, otherwise report it. Don't go looking for more.
  - A failed test is run again alone once before anything is changed because of it.
- Report exactly what was tested. Never claim something works on iPhone unless it was
  tested there.
- Keep interactive controls out of the very top strip of the screen: the Claude app
  viewer swallows taps there.
- Bump the version line here and `GA_VERSION` in index.html with every change pushed.

## Start menu and screens (GA v0.5)
- Looks like the RTS main menu (src/style.css, src/ui/menus.js, read for reference only):
  a dark card (`.box`) with a kicker and title, segmented pickers (`.seg`) for Map and
  Enemy, the Barracks card beside them (GA v0.18), the picked enemy's description next to the title, a gradient main button (`.mbig`,
  since `.big` is the HUD's number style) and outlined buttons (`.ghost`). Settings and
  Pause use the same card. The 3D arena shows through behind it.
- Font: the RTS's system font stack (`--font`); no web fonts, nothing loaded from outside.
- Start-up (GA v0.19.1, see Starting up): the picked map's look and the guns are built, one frame is drawn, then the arena and the menu fade in once
  (0.3 s, `body.ready`). Everything else is built behind the menu. Nothing changes layout after the fade-in.
- Buttons: a pressed look the moment a finger touches (`.pd`, set on pointerdown), the
  action on release; `touch-action: manipulation`.
- While a menu or the pause screen is up the arena draws at 30 fps. HUD text and styles
  are written only when they change (`put`).

## Settings
Saved in localStorage key `ga-settings` (JSON: `aim`, `map`, `foe`), read and written
inside try/catch so the game still works when storage fails. `map` and `foe` are the
start screen's Map and Enemy choices (an unknown value falls back to Scorched Outpost and
Bloomhost). An `auto` value saved by GA v0.2
is ignored and dropped on the next save.
- Aim speed: 0.5× to 2× of the base look speed (touch and mouse), default 1×.
- Touch aim assist (light, bullet guns only): when you fire on touch and the crosshair is
  within about 4 degrees of an enemy that no cover hides, the shot goes to that enemy.

- **Last Fist** (GA v0.9; GA v0.9.1 added the Sniper, the Medic and the Titan): a renegade
  Last Fist garrison, the player's own army gone bad. Dark red, black and bone (the default Marine wears the same colours since GA v0.21),
  the same Last Fist look (flat crisp armour plates in box shapes, no glow, halos or blur).
  - Drop pods (`startPod`, `podSpot`, `podTick`, `podLand`, `LF.pod`): a flat orange ring with a
    cross marks the spot for 2 s (2.5 s for the Titan), the pod falls the last 0.35 s, slams
    down (40 to the player under it and pushed clear, 55 under the Titan; 120 to enemies), the
    soldiers step out and the empty pod stays 6 s. Spots are 35-50 m from the player, out of
    sight where possible (on Arcology the hidden spots; a pod the player can see there moves,
    up to 3 times), never in a hazard; under a roof the pod drops from just below it.
  - Fairness (`lfShot`, `lfSees`, `LF.acc`): every shot draws a tracer (stopping 2.2 m short of
    the player's eye, a hit's off to one side); a soldier fires only if it sees you AND you
    could see it (a clear line from its gun to your chest and from your eye to its upper
    body); no shot through cover (checked again on every round, from its body and from its muzzle); hit chance falls with
    distance (full to 8 m, down to 30% at 53 m) and is x0.55 while you move, x0.65 in the air.
  - Marine (wave 1+; 60 health, 6 a round, bursts of 3-5): moves between cover spots near it
    9-26 m from you (`lfCoverTry`: something solid within 3.5 m hides it crouched, and it can
    peek: stand up over low cover or step to the side), peeks out for short bursts, stays up
    0.5 s after one, comes 2.5 m closer each move; in pairs, one fires while the other moves
    round you (a spot about 80° round from its partner); under 35% health it falls back to
    cover 16-34 m away. A grenade (`lfGrenOk`, `lfThrow`): you stayed within 2.5 m for 3.5 s out
    of its sight (GA v0.9.2: it must also not have seen you for 3.5 s, so crouching behind cover buys that long), 7-26 m away; a red ring marks where it lands for the 0.9 s flight plus a
    1.2 s fuse (2.1 s warning), 40 at the centre to 20 at 3.2 m, never through a wall; one in the air at a time,
    5 s between any two, 12 s for one Marine. If it hasn't seen you for 4 s it walks to a
    firing spot 6-28 m from you with a clear line (`fireSpot`). On the way it stops where it first
    sees you and fires 5 times from there before it moves. In waves of 6 or more, the last 3 stop
    hiding and come at you (`lfPush`). Within 7 m and seeing you it stands its ground.
  - Heavy (wave 2+; 300 health, slow): walks at you along the routes, never takes cover; bursts
    of 14 (4 a round) that flash the screen's edges orange (suppression feedback only, no
    effect on aim); stops at 10 m; finds a firing spot when it can't see you.
  - Sniper (wave 3+; 60 health): a perch 22-48 m away with a clear line, higher the better
    (`sniperSpot`); a thin red laser locks on for 1.5 s, the 42-damage shot hits only if you
    are still in its line of sight when it fires; 2.4 s between shots; moves after two. GA v0.9.2: the lock breaks (the
    laser goes; 0.8 s before it can lock again) once it has lost sight of you for 0.2 s, e.g. when you crouch behind cover.
  - Medic (until GA v0.17.2, now the Medevac; wave 4+; 50 health, no weapon): keeps 3.5 m behind the most hurt soldier within 30 m
    and heals it 20 a second with a flat green beam (within 8 m, line of sight).
  - Titan walker (mini-boss, waves 5, 10, 15 ...; 1000 health, about 4 m tall): armour x0.5
    against every gun but the Gauss Rifle and the Breacher (x1.25); a cannon shell 45 at the centre to
    22 at 3.2 m (a red ring where it lands, 1.4 s ahead, after a 0.5 s brace) every 4.2 s out to
    55 m; a stomp 32 within 5.2 m (a ring round its feet, 0.6 s) that knocks you 3 m away;
    walks the big-body routes (ramps only where wide enough); where it can't reach you it
    finds a spot below to shell you from (`titanSpot`). A boss bar at the top of the screen,
    below the viewer's top strip.
  - Weapons: the Arc Caster chains to 2 more soldiers and 2.5 m further between them; the Flare
    Pistol's outline shows soldiers behind cover; the Cryo Projector slows the Titan but never
    freezes it; Longshot head hits work on every soldier.
  - Routing: soldiers never leap; every type uses the ramps (`goalField` routes to a chosen
    spot, cached). The stuck backstop, last-enemy arrows and wave pacing are kept; a soldier
    that hasn't seen you for 45 s comes back in a new pod (`LF.lost`, counted as a respawn); the
    Titan after 20 s (`LF.lostB`), in a pod at a spot it can shell you from (`podSiege`: 12-45 m away,
    a clear line from its cannon, never in a hazard, in sight if need be).
  - Wave n (`lfWave`, `LFW`): 2 + n Marines in pairs (2 fewer on Titan waves); Heavies
    1 + floor((n-2)/2) from wave 2; Snipers 1 + floor((n-3)/3) from wave 3; Medics
    1 + floor((n-4)/3) from wave 4, each riding with a pair; the Titan every 5th wave, about
    40% of the way in. A pod every 2.2 s less 0.1 s a wave (at least 1 s), at most 12 alive or falling.
    `LFW.p2` 0 is GA v0.9's waves (Marines and Heavies only).
  - Measured (GA v0.9.1, headless 844 x 390 with touch, god-mode bots; `dev/lfwaves.js`, `dev/lftest.js`,
    `dev/gunperf.js`, `dev/lfguns.js`):
    - Wave length, waves 1-10 added up (seconds of game time; the bot at the start spot, 100 a second out to
      60 m, shooting only what it has seen for 0.3 s): Scorched Outpost 247 against the Bloomhost's 240, Arcology
      432 / 390, Cliff Station 250 / 256, The Spire 368 / 309, Plateau Isle 304 / 283, Lava Rift 211 / 192;
      Flooded Ruins waves 4-7 390 / 362 (both slow there: the start roof is hard to reach; 13 and 12
      backstop respawns). The Titan waves are the longest (5: 33-66 s, 10: 47-68 s).
    - The bot on each map's highest reachable spot (45 a second, 40 m), waves 1-3, 5, 6-8 and 10: every
      wave cleared on every map, no console errors, no soldier hit through visible geometry (Arcology: 14
      grazes over a 1.1 m parapet's top edge, the line clear 10 cm higher). Backstop respawns per run
      0-4, except Arcology waves 6-8 (10). Spawn-to-contact: Plateau Isle 5-11 s, Flooded Ruins 9-17 s, Cliff
      Station 17-27 s, Lava Rift 21-31 s, Arcology 24-26 s, Scorched Outpost 30-38 s, The Spire 36-44 s.
    - The Titan from the 4 spawns farthest from that spot: it shells the player within 9-10 s on Plateau
      Isle, 17-32 s on Scorched Outpost, 22-29 s on Cliff Station, 19-42 s on The Spire, 23 s on Arcology and
      Flooded Ruins (a siege pod after 20 s lost), 23-70 s on Lava Rift.
    - Grenade markers show 2.1 s before the blast (0.9 s flight + 1.2 s fuse); Sniper lasers 1.5 s before
      the shot.
    - Frame time, Arcology wave 10 (the Titan wave), real frames: 1.8 ms idle, 2.1-2.6 ms firing the
      Shredder, Breacher or Arc Caster (the Bloomhost's wave 10: 1.6-2.6 ms).
    - Guns: one Gauss Rifle shot on the Titan 162.5 (130 x 1.25), a Breacher rocket 210, an Assault Rifle
      round 7 (14 x 0.5); the Arc Caster hits 6 of 6 Marines 1.6 m apart (4 of 6 Skitterlings); the Flare marks
      the Marine it hits and one 2 m away; 3 s of Cryo on the Titan: 0.4 speed, never frozen; the Longshot
      (zoomed) 300 on a Marine's head, 150 on its body.
  - Design calls (not in the brief): pods hurt the soldiers they land on too; a hit's tracer stops short
    of your eye; "sees you" is two-way (fairer than one ray); the Heavy's edge flash is the only
    suppression effect; Medics have no weapon and no cover; the Titan counts as big for the Cryo
    (slows to 40%); grenades hurt soldiers at 60%; one cover search a frame for all soldiers together;
    the last 3 soldiers of a wave of 6+ stop hiding; a soldier lost for 45 s (the Titan 20 s) comes back
    in a pod, counted as a backstop respawn; Part 1 shipped with Part 2's code switched off (`LFW.p2`).

## Best waves
Saved per map and enemy pairing in localStorage key `ga-bests` (JSON, e.g.
`{"outpost/bloomhost":7,"rift/axiarchs":4}`) and shown on the start screen for the
chosen pairing. GA v0.2's single `ga-best` number is read as Scorched Outpost against
the Bloomhost.

## Design rules
- No auto-fire. Aim assist stays light, and only for bullet guns.
- Flat, crisp shapes only: no glow, halos or blur on guns, effects or markers.

## Controls
- Touch: left thumb moves (a joystick where it lands), drag on the right to aim, hold Fire
  (and drag it) to shoot, Jump (tap twice for a double jump), Reload, Swap, Crouch, Pause. The left thumb's own button is Equipment (GA v0.12, 64 px, above where
  the stick usually lands, its middle about 105 px from the stick's): tap to use it, or hold to aim a grenade and let go to throw.
- Buttons (right side; nothing overlaps at 667 x 375 or 844 x 390): Fire in the corner, Jump above it, Crouch (GA v0.9.2,
  52 px) left of Fire under Reload, Reload and Swap in a row above, Zoom (the Longshot) above Reload, Take above Swap. The
  ammo count and gun names sit left of Crouch (moved 58 px left in GA v0.9.2).
- Sprint (GA v0.9.2, no button; `SPR`, `sprTick`, `sprEnd`): push the stick past 90% of its reach, about forward (within about
  45 degrees), for 0.15 s: 1.6x walking speed. The stick's ring turns solid gold (flat, no glow), the head bob is stronger and
  the view 5 degrees wider; the gun is lowered (no shooting). Easing the stick back under 85% ends it. Fire ends it and the gun
  fires once it is raised (0.2 s), even after a tap shorter than that; Zoom ends it; Crouch ends it and crouches. After Fire,
  Zoom or Crouch has ended a sprint, the stick must ease back in before a new one starts (holding the edge while shooting in
  bursts doesn't keep lowering the gun). Reload and Swap work during a sprint. A jump keeps it (the speed carries through the
  air); a sprint starts only on the ground. Sprinting while crouched stands you up first (not under a low ceiling).
  **Stamina** (GA v0.15.1, `SPR.st` 0-1, `stamTick`, `stamHud`): 6 s of sprint from full (Marathon: 9, 12, 15 s), then,
  1 s after the last sprint, back over 4 s (the same 4 s with Marathon). Run dry, no sprint until 25%; a stick still held at its edge
  (or Shift still held) then sprints again by itself. Fleet Foot changes the speed, not the time. The bar: slim, upright,
  right of the stick's ring (where the ring last was; bottom left on desktop), hidden when full, red with a mark at 25%
  while run dry. `dev/stamtest.js`.
- Crouch (GA v0.9.2, a toggle; `CRO`, `setCrouch`, `toggleCrouch`, `canStand`): the eye drops from 1.6 to 1.0 m (over 0.1 s),
  half speed, spread and recoil x0.7 (bullet spread, the Scattergun's cone, kick and climb); the button is lit while crouched.
  Your hit box drops with it: every point an enemy aims or looks at on you is scaled to the eye height (`pyH`): the Last Fist's
  sight and fire checks, tracers, grenades' cover check, the Sniper's laser and shot, the Lancer's aim and beam, Spitter globs
  (aimed lower, a shorter body to hit). So low cover about 1.1 m and taller hides you. Jump while crouched stands you up; the
  next tap jumps. You can't stand where the ceiling is less than 1.8 m above your feet: you stay crouched (Jump does nothing).
- No jumping while shooting (GA v0.7): while Fire is held, Jump does nothing. Slide-to-jump
  from the Fire button (GA v0.2) is gone. Let go of Fire to jump.
- Desktop: WASD, mouse to aim, click to shoot, Space to jump (nothing while the mouse button
  is held; crouched: stands you up), R reload, Q / 1 / 2 / wheel swap, E buy, refill or take, G equipment (hold to aim a grenade), P pause. GA v0.9.2: hold Shift while
  moving forward to sprint (at once, no 0.15 s wait; letting Shift go ends it; after Fire or Zoom ends it, let Shift go first);
  C or Ctrl toggles crouch.
- Measured (GA v0.9.2, headless 844 x 390 with touch, `dev/movetest.js`, `dev/movewaves.js`): sprint 11.0 m/s against 6.9
  walking at the same push (1.6x), starts 0.13 s after the stick reaches the edge; Fire held: the sprint ends in 0.04 s, the
  first shot 0.23-0.24 s after the press (a 50 ms tap: one shot 0.23 s after); crouched 3.05 m/s against 6.11 standing at the
  same push (0.5x), eye 1.0 m; the rifle's kick 1 standing, 0.7 crouched. Low cover (tops 1.05-1.15 m; 3 spots each on Scorched
  Outpost and Arcology, a Marine held 10-12 m across, in the open, firing whenever it sees you): standing it saw you all the
  time and hit 9-12 of 19-24 rounds in 12 s; crouched 0 rounds. A Sniper held 22-24 m across (2 spots each): locked on standing,
  the lock broke when you crouched, no hit; crouched 10 s: no lock; standing again 10 s: 2 hits. Grenades behind the same cover:
  thrown 3.1-7.8 s after you crouched at all 6 spots (an earlier run: one spot with none in 15 s), 36-39 damage from one
  grenade (up to 67 when a second landed within the 3 s counted). Waves 1-3 against the Last Fist on
  both maps, the bot sprinting, crouching and shooting: done, no shot fired while sprinting, no console errors.

## Campaign (GA v0.22 to v0.25)
The Campaign screen and its story scenes; style, characters, pause and how to change a shot are in **CAMPAIGN.md**. The RTS main menu's Campaign button opens `#camp` ("Campaign 1: Mars", `campShow`)
through the same frame as Solo Op; Solo Op itself has no button for it. "Watch opening" plays "The Pipeline" (99 s, `cmpOpen`) and straight after it "The Lunch" (82 s, `X.add`; built while the first plays). Their files (`campaign/r8/`, folder name in `CMPV`: a new one for
every change) load on the first tap, never with the page. While the screen is up (`CMPS`) `frame()` does nothing; while a scene plays, `SCN` is set: `frame()` runs only the scene, `musicTick` plays
nothing, and the parent gets `match-start` and `match-end`. Saves, loadout, maps and caches are not touched.

The Red Oath badge (`OATH`, GA v0.23) replaces the old fist as `CUE[0]` (id `fist` kept, so saves still work): scene, Barracks emblem, shoulder badges. The thin arcs are left out at small sizes.

What each cut costs (`node dev/sceneperf.js`, draw calls / thousand triangles), v0.22 → v0.23:
desert 129/191 → 128/188, drive 126/189 → 125/188, valve 130/165 and 177/231 → 75/146 and 136/229, talk 148/191 → 94/173, water 85/132, 58/86, 79/125 → 74/132, 44/81, 50/122,
leave 158/211 and 190/242 → 115/185 and 135/223, ridge 117/181 → 117/181, line 119/340 → 117/331.
"The Lunch" (v0.24; the rule: none above "line", 118/333 now): walk 105/261, hall 131/262, arm 73/141, door 117/277, dust and back 47/171, next 69/136 and 121/274, table 89/288, face 41/227, window 64/258.
v0.25, the most at any moment of a shot (the rule: none above 136 calls, "valve", or 338 thousand triangles, "line"): walk 135/257, hall 131/274, arm 75/152, door 134/266, dust and back 47/172, next 123/288, table 89/300, face 45/251, window 85/307.
The hall (`campaign/r12/hall.js`) is a file of its own for the playable hospital map.


## Missions (GA v0.27)
A mission runs on Solo Op's engine through one object, `MSN` (null outside a mission, and then nothing in the game changes). index.html asks it at a few places: `MSN.tick(dt)` instead of the
waves, `shoot` (the player's bullets), `died`, `quit`, `slot`, `clamp` (after the walls), `cam`, `gun`, and the fields `hold` (no shooting, jumping, reloading), `still`, `sp` (walking speed), `aim`
(look speed). `msnPrep` loads and builds everything a few milliseconds a frame behind the scenes, `msnGo(checkpoint)` starts it, `msnEnd` goes back to the Campaign screen, `msnG` is what the
mission's files may use. Progress is `localStorage` `ga-camp` = `{m1:{cp,done,over,seen,t,best,ph,...}}` (`ph` 1: the player looked at the opening day photo). Everything about the mission itself is in CAMPAIGN.md.

GA v0.28, what it costs (`node dev/m1perf.js`, at most, draw calls / thousand triangles / step ms at the 95th percentile): walk 84/227/1.8, attack 66/96/1.5, second floor 95/145/1.3, lobby 118/224/1.8, after 127/233/1.4, way back 137/204/1.3,
cold room 121/227/1.4. A late boss wave on The Clinic: 141 draw calls. Ten rebels at once are therefore not too heavy.
GA v0.29, the same, most of three runs: walk 90/235/1.5, attack 66/102/1.0, second floor 123/178/0.7, lobby 139/249/4.3, after 139/249/3.2, Lights out 118/175/1.6, after the hostage 138/233/1.0, cold room 118/259/4.7 ("Stitches" is
being prepared then). The lobby's step is dearer than in v0.28 because every arm is now kept out of its body. Late boss wave: still 141.
After the last shot `msnG().sceneOver(name, then)` plays a scene over the mission (`cmpOpen(name, then, 1)`); the end card comes when it is over, skipped or could not be loaded. `quit` puts the camera's width back to 75.

## Version history
- GA v0.42 — The written Order before mission 1 and 2 (`orderUp`, shared with the RTS page), mission 2's closing scene "White" (`campaign/m2e`, "Watch ending", `whitePrep`, `whiteGo`), mission 1's texts about the blood and Petrov's "They're dumping it." (`campaign/r11` -> `campaign/r12`). Both missions are locked. CAMPAIGN.md, "The Order" and "White"; `dev/whitetest.js`.
- GA v0.41 — No spoken voices: the clips and the switch "Voices" are gone, every line is its subtitle again. A line over a radio makes a wordless radio sound in code (`radioPcm`, CAMPAIGN.md "Voices"). Four subtitles of "The Convoy" have their old times back (`CMPT`). No file in `campaign/r11` or `campaign/m2h` changed.
- GA v0.40 — Real voices for every line of missions 1 and 2 (CAMPAIGN.md "Voices"; `VOX`, `DUCKB`, `VOXB`), a Voices switch in Settings, Petrova is now Petrov, a man. Mission 1's folder is now `campaign/r11`, mission 2's `campaign/m2h`; pictures, cameras, fights and sound effects unchanged. `dev/voicetest.js`.
- GA v0.39 — "The Convoy": the folded headquarters drives in the line, the biggest thing in it (shot 2, where Crowe walks past it, shots 3, 4, 5 and the ridge); the same truck as in "They're Here", its code now in `army.js`. Dravec says "A farm, two hours north."; the farmers have an ice drill. Files in `campaign/m2g/`.
- GA v0.38 — Campaign: mission 2 can be played. Its battle is the RTS page's (docs/MISSION2.md there): Play shows the opening the first time, then posts `{ga:'battle',mode:'new'|'continue'}`; the scene's last picture stays (`cmpKeep`) until the RTS has faded this page away. Continue and Start over when `extinctionEvent.mission2` exists; a check mark from `ga-camp`'s `m2.done`. The scenes' files are unchanged.
- GA v0.37 — "They're Here": new order (ridge, watch post, setting up, rally, face to face), and the army comes over the ridge at 21 km/h, heavy, in a 9 s shot. Files in `campaign/m2f/`.
- GA v0.36 — "The Convoy", shot 1: the poster reads SERVE. BE WORTHY OF GRACE. Files in `campaign/m2e/`.
- GA v0.35 — the Campaign screen opens in about a third of the time (no map is built before one is needed); a loudspeaker in the first shot of "The Convoy"; the new scene "They're Here" after it (`campaign/m2d/here.js`): the army sets up at least 250 m from the farm, the farmers run to their sandbags, and its last picture is the one the battle map will copy (CAMPAIGN.md). Files in `campaign/m2d/`.
- GA v0.34 — "The Convoy", shot 2, last cut: the soldier who tightens the strap stands with the crew from the first frame, sees Crowe stop and hurries over (before, he appeared out of nowhere); the cut is 1.4 s longer. Files in `campaign/m2c/`.
- GA v0.33 — Campaign: "The Convoy" revised (`campaign/m2b/`, CAMPAIGN.md): a real line of adults and children at the water, Dravec's new line and plain shoulders, a boot that reads as a boot, and a new last shot: on the crest, through Crowe's field glasses, over a much bigger farm.
- GA v0.32 — Campaign: mission 2, "Keeping Order", has its row and its opening scene, "The Convoy" (`campaign/m2a/`, CAMPAIGN.md). Mission 1 is locked: nothing in `campaign/r10/` changes any more.
- GA v0.31 — "The Clinic" is harder: four rebels may aim at once instead of two, five in the lobby (`AIM`, a setting for each mission, null for no limit), the shorter pauses are back, and two rebels never hit within 0.25 s of each other (CAMPAIGN.md). Health, damage, hit chance, numbers and ammunition as before. `dev/m1test.js bot` tells the damage for each checkpoint (`byCp`), the most guns up (`up`) and the shortest time between two rebels' hits (`gap`). Campaign files in `campaign/r10/`.
- GA v0.30 — "The Clinic": nobody ignores the player any more, riflemen move, back away, swing the gun and step aside, no script waits for ever for one rebel, and rebels shot dead while aiming no longer keep the others from shooting (CAMPAIGN.md, "Nobody ignores the player"). Health, damage, hit chance, numbers and ammunition as before. `dev/m1react.js`, `dev/m1reactshots.js`. A new rule: test only what the batch changed. Campaign files in `campaign/r9/`.
- GA v0.29 — "The Clinic", last changes: a new section, "Lights out", with the light on Crowe's helmet; the old man's moment can't be missed; "Stitches" shots 1 and 5, and half a second of black before it; Gideon's half smile in "The Lunch"; arms kept out of bodies in every scene (`dev/bodycheck.js`, a rule in CAMPAIGN.md). On the map, in Solo Op too: four open wall corners closed, brackets on the fire extinguishers, blood bags on their shelves, small things that floated set down, the table of rooms seen from rooms made again. Campaign files in `campaign/r8/`. Solo Op otherwise plays as before
- GA v0.28 — "The Clinic" after the owner played it: Gideon leads the walk, a marker that stands on real places, Crowe's armour on both arms everywhere, a lobby fight of 21 with Dunn and Petrov doing about a third of it, eleven rebels on the way back, the rebels at the front doors, bodies that lie on the stairs, an ending of 3 seconds, and the closing scene "Stitches" with "Watch ending". Details in CAMPAIGN.md. Solo Op itself is unchanged.
- GA v0.27.1 — fix: with The Clinic as the saved map, Solo Op and the Campaign screen opened blank (`shotInk` ran from `showMap` before its materials existed; it now waits for the end of the start, `INKR`). `dev/opentest.js`: every map and faction saved, both screens, directly, preloaded and from the RTS's main menu, first and second launch (288 starts)
- GA v0.27 — the campaign's first mission can be played: "The Clinic" (CAMPAIGN.md, "Mission 1"). Solo Op itself is unchanged.
- GA v0.26 — a new map, The Clinic: the white hospital of "The Lunch", three floors, 27 rooms and halls, glass that breaks, the blackout; dark edges on the interface everywhere; `dev/clinictest.js`, `clinicshots.js`, `clinicpvs.js`. No armour set of its own; every save, record and unlock as before
- GA v0.25.1 — "The Lunch", shot 7: the next man's arm rests out on the armrest and his other hand comes round in front of his chest to push the sleeve up; `dev/sleevetest.js`. Scene files in `campaign/r6/`. Solo Op plays as before
- GA v0.25 — "The Lunch" after the first viewing: Gideon's head built from the approved drawing, a real medic's coat, the Czar without a beard, Crowe gets out of the truck and walks to a rebuilt hospital entrance with sliding doors, comes round the corner in shot 4, takes his helmet off to eat; shorter boot shots, soft dust. The hospital in "The Pipeline" is the same new building. Solo Op plays as before
- GA v0.24 — "The Lunch", the second scene of the opening, right after "The Pipeline" (CAMPAIGN.md); in "The Pipeline" new water and new dust. Solo Op plays as before
- GA v0.23 — the Campaign screen, opened from the RTS main menu; "The Pipeline" polished (the tied man's face, the canteen and the rope, the truck's door, a living line of people); Pause; the new Red Oath badge; "Campaign test" removed. Solo Op plays as before
- GA v0.22 — "Campaign test" on the start screen: the first story scene, "The Pipeline" (see CAMPAIGN.md). Nothing else changes
- GA v0.21.1 — colours only: the RTS's official faction colours on every enemy, Arcology's stripes and the default Marine; "Oath red" added to the Barracks (see Faction colours)
- GA v0.21 — new names and colours only: The Red Oath (Last Fist), The Thrum (Bloomhost); green Thrum, dark red, black and bone Red Oath, stronger Axiarch gold, dark red stripes in Arcology, a black and dark red default Marine
- GA v0.20.2 — the Barracks only previews; the player's Marine changes on Save alone, with Revert, an "Unsaved changes" note and a question on leaving (see Customization)
- GA v0.20.1 — the last nine armour sets: one for wave 15 on each map, Oathguard for wave 25, Gilded for owning every other set (see Customization)
- GA v0.20 — nine new armour sets to earn, the Records page, the Unlocked banner on the summary, new lifetime counts, eight more colours, whole sets as cards in the Barracks (see Customization)
- GA v0.19.1 — a much faster start: only the picked map before the menu, the rest behind it in small slices, the "Preparing map" note, routing kept between launches, `?preload` and `{ga:'show'}` (see Starting up, Embedding)
- GA v0.19 — the mode is called Solo Op on screen (folder, files, saves and messages keep their names)
- GA v0.18.2 — nine weapon camos, four shoulder emblems, unlocks with lifetime counts (camos, emblems, Breacher and Pathfinder armour), new items on the summary; a crisp dark edge on the ammo count
- GA v0.18.1 — colours: four slots, 16 colours, five schemes, Random; the trim colour on every gun and the equipment
- GA v0.18 — the Barracks: the player's Marine in modular armour (four sets, six slots), its arms in first person with every gun, saved loadout; small Marine on the start screen and the summary
- GA v0.17.3 — the Leviathan, Last Fist's second boss (bombing runs, open bay, phase 2 with two Gunships); boss rotation Titan / Leviathan.
- GA v0.17.2 — Last Fist machines: Gunship, Medevac (replaces the Medic), Flame Tank and Tank, weak engines at the back
- GA v0.17.1 — Last Fist combined arms: Recon Drones that spot you, Artillery that shells the mark, Marines that call it in, the SPOTTED sign
- GA v0.17 — The Spire's lava runs over the ground floor from the south, the ground furthest from the north ramp first, so no dry spot is ever cut off; the skipped stall checks rerun
- GA v0.16.3 — the Worldbreaker, the Axiarchs' second boss: a crack along the ground, stone ridges that reshape the arena; distant pylons cost fewer draw calls
- GA v0.16.2 — six new Axiarchs: Wraithwing, Riftstalker, Gravemantle, Voidcarrier, Parallax, Astral Marksman; MARKED and SLOWED on the HUD; edge arrows for off-screen arrivals and lasers
- GA v0.16.1 — the Axiarchs' power field: four pylons a map (shields recharge 3x near them, most warp-ins come near them, breakable until the next wave)
  instead of the obelisks; `dev/pylons.js`, `dev/axtest.js`, `dev/axshots.js`.
- GA v0.16 — upgrade cards after every 3rd wave and every boss wave, not every wave; Flooded Ruins' plank; the Ravager feeding check fixed (a test
  mistake: a healthy Ravager within 4 m of you fights instead of feeding, and The Spire's short way let it reach the player); `dev/stationtest.js`.
- GA v0.15.3 — limited reserve ammo, scrap, weapon and equipment lockers, ammo stations, boss gun drops; falling crates removed; Salvager
  replaces Bounty, Bandolier added; `dev/shoptest.js`, `econtest.js`, `sites.js`, `shopshots.js`.
- GA v0.15.2 — every effect rebuilt without instancing or a stencil buffer, the Flamer first; the Effects test in Practice; no more falls through floors or slams through
  outer walls; `dev/fxtest.js`, `dev/falltest.js`, the iPhone-limits modes.
- GA v0.15.1 — sprint stamina (6 s, 1 s pause, 4 s refill, the 25% rule), its bar, the Marathon upgrade; `dev/stamtest.js`.
- GA v0.15 — fewer meteors and rockfalls: at most 1 in 4 aimed near you, those at least 10 s apart; `dev/haztest.js`.
- GA v0.14.3 — Bloomhost bosses: Ruinmaw and Skywyrm join the Brood Queen.
- GA v0.14.2 — Bloomhost fighters: Razorwing flocks, Leaper, Gorebore, Broodback, Ravager, Dreadthorn.
- GA v0.14.1 — Bloomhost rules: creep, swarm surge, kill frenzy.
- GA v0.14 — shared systems: waves by tier, flyers, boss rotation; Swarmer is now Skitterling, Brute is now Chitin Warden; `dev/bloomtest.js`.
- GA v0.13.1 — new art and motion for every enemy and boss, wind-ups before every attack; `dev/arttest.js`, `dev/artshots.js`.
- GA v0.13 — cleanup and performance: late waves take 30-45% less script time a frame, 18-75% fewer draw calls; the combat-feel test
  fixed; stall check on every map; `dev/lateperf.js`.
- GA v0.12.1 — three more items: Sentry Turret, Shield Wall, Stim; equipment crates; Extra Charge, Fast Refill, Big Bang; equipment in Practice and
  on the summary; wave 20 unlocks the starting equipment.
- GA v0.12 — equipment: one slot beside the two guns, with the Frag Grenade; the Equipment button (G on desktop); `dev/equiptest.js`.
- GA v0.11.4 — unlocks: starting guns to choose from waves 5, 10 and 15; `dev/unlocktest.js`.
- GA v0.11.3 — the Practice range: targets, dummies of every enemy, any gun in any slot, shields on/off, a damage-a-second readout;
  `dev/practest.js`.
- GA v0.11.2 — the end-of-run summary after a death or Quit; Quit saves the best wave too; `dev/sumtest.js`.
- GA v0.11.1 — battle music in matches and the title theme on the menus (the RTS's own files), Settings: Music, Music volume, Sound Effects
  volume; `dev/musictest.js`.
- GA v0.11 — no spot out of every enemy's reach, the 15 s rule (no wave stalls), better leaps and routes to a player off the routes, full Breacher
  damage on the egg sac; `dev/reachtest.js`, `dev/stalltest.js`, `dev/fix11test.js`.
- GA v0.10.2 — combat feel: hit-direction arcs, head and kill markers, damage numbers, deaths by faction, screen shake, two Settings
  switches; `dev/feeltest.js`.
- GA v0.10.1 — bosses for the Bloomhost (Brood Queen) and the Axiarchs (Sovereign) on waves 5, 10, 15..., each with a second phase at
  half health; a boss announcement; rare-only cards and a sure Gauss Rifle or Breacher crate after a boss; `dev/bosstest.js`.
- GA v0.10 — a pick of three upgrade cards after every cleared wave: 24 upgrades (17 common, 7 rare), icons on the HUD and
  their effects on the pause screen; crates land after the pick; `dev/uptest.js`.
- GA v0.9.2 — sprint (push the stick to its edge; Shift on desktop): 1.6x speed, gun lowered, gold ring, stronger bob, +5 degree
  view; Fire (after a 0.2 s raise), Zoom and Crouch end it; reloads and jumps keep it. Crouch (a toggle button left of Fire; C
  or Ctrl): eye 1.0 m and a smaller hit box every enemy check uses, half speed, spread and recoil x0.7; Jump stands you up
  first; not under a low ceiling. Low cover now hides a crouched player from the Last Fist; the Sniper's lock breaks when it
  loses you; a Marine's grenade needs 3.5 s out of its sight. The ammo readout moved left to make room. `dev/movetest.js`,
  `movewaves.js`, `moveshots.js`.
- GA v0.9.1 — Last Fist part 2: the Sniper (red laser lock-on, 1.5 s), the Medic (green heal beam) and the Titan walker
  mini-boss (waves 5, 10, 15 ...: cannon shells with a marker, stomp, armour the Gauss Rifle and Breacher go through, a boss
  bar); Arc Caster, Flare, Cryo and Longshot interactions; a soldier that lost you for 45 s (the Titan 20 s) comes back in a
  new pod; `dev/lfshots.js`, `dev/lfguns.js`.
- GA v0.9 — Last Fist as a third enemy: a renegade garrison in red that arrives by drop pod (a marker 2 s ahead, the pod
  hurts what it lands on); Marines (cover, peeks, pairs that flank, grenades with a marker) and Heavies (long bursts, the
  screen's edges flash); every shot a tracer, no shot unless it sees you and you could see it; height-aware routes, no
  leaping; `dev/lftest.js`, `dev/lfwaves.js`; `dev/maptest.js` leaves Last Fist types out of the other factions' runs.
- GA v0.8.5 — three more guns: Ricochet Disc (bounces, passes through), Cryo Projector (chill, freeze, double hit),
  Charge Pistol (tap or hold); Flare Pistol 50 + 6/s (was 20 + 4/s); damage-a-second table for all 16 guns; `dev/guncheck5.js`,
  `dps.js`, `gunplay.js`, `gunperf.js`.
- GA v0.8.4 — five new guns: Longshot (zoom, fine aim, head shots), Shredder, Breacher (drops a Bastion's barrier),
  Arc Caster (chains, stops shield recharge), Flare Pistol (outlines through walls); `dev/guncheck.js`, `dev/gunshots.js`.
- GA v0.8.3 — the Scattergun reworked: 10 pellets in a wide cone, each with a 0.3 m hit radius and its own hit (several
  enemies a blast), full damage to 6 m, falling off fast to nothing at 15 m; `dev/guntest.js` (damage by distance).
- GA v0.8.2 — weapon crates in sets: 2 after each cleared wave from wave 2, 3 from wave 6, each a different gun, 20 m
  apart and from you, spread over the map, one on another level; each with a marker and a name and distance label.
- GA v0.8.1 — Arcology rework: two floors and a roof (0, 5, 10 m), each with its own rooms and colour (industrial,
  research, command), the atrium different on each level, four ramps each way between levels, 6 m wide; vertex-coloured
  merging (fewer draw calls than GA v0.7.2); Arcology-only routing fixes (walls over open floor, rails between cells,
  the smoothed line checked); `dev/navmap.js` (the routing grid as a picture).
- GA v0.8 — housekeeping: the lockdown's door test spread over frames (about 0.6 ms a frame, the same answers;
  `dev/lockslice.js`); two stuck cases fixed (queued behind friends, waiting at the nearest dry edge);
  `dev/calls.js` (draw calls over sampled spots); this file's v0.7.2 entry corrected.
- GA v0.7.2 — Arcology: a 100 m indoor arcology (floors at 0, 4, 8, roof at 12; six
  stairwells; atrium with a glass skylight, balconies and a bridge; hangars, armories,
  server halls, labs, offices), spawns never in sight, the lockdown hazard (blast doors
  in stages, a route always kept), culling by floor and tile; the map picker in two rows
  of four; a routing fix (drops checked between cells; a second change, blocked drops not
  counted as edges, was tried and undone before release); `dev/locktest.js`.
- GA v0.7.1 — Scorched Outpost, Lava Rift and Flooded Ruins rebuilt on the levelled system
  (about 120 m, heights 0/3/6, two ways up to every high point, turned 180° for two teams,
  stored team and free-for-all spawns); walls with openings, floors with holes and the
  turn in the builder; routing fixes (drops need an open column, falling bodies keep
  their cell, walls under roofs no longer block, leaps need open air, the backstop's
  checkpoint restarts on the routes); dev scripts `dev/maptest.js`, `dev/perf.js`,
  `dev/shots.js`, `dev/hzshot.js`.
- GA v0.7 — no jumping while Fire is held (touch and desktop), slide-to-jump removed; stuck
  enemies: stall logging, the causes above fixed, the backstop at 10 s out of sight and
  20 s in sight; Cliff Station's two 1 m catwalk gaps widened; `GA.step` test hook.
- GA v0.6.2 — The Spire: stacked floors (bridges over the ground and the mid ring), sniper
  perches, the lava spreading from the pools. The map picker holds all six maps.
- GA v0.6.1 — Cliff Station with rockfalls on the upper deck. Routing: tall solids thinner
  than a cell count as walls for big bodies, every body uses a cell beside a drop only to
  drop off it, bodies off the routes step back onto them, and enemies slide along a ledge
  their route doesn't go down instead of stepping off. Plateau Isle's shelf widened (37).
- GA v0.6 — levels (ground, mid 3 m, high 6 m), ramps and height-aware movement and
  routing for the player and every enemy (the new maps only); horde pacing by spawn spot;
  Plateau Isle with the storm surge; PvP-ready map data; the map picker in a grid of
  three. Old maps unchanged.
- GA v0.5 — the start menu, Settings and Pause in the RTS main menu's style; system fonts
  (no Google Fonts); all maps built and drawn before the menu fades in once; pressed
  states on touch; 30 fps backdrop in menus; HUD written only on change. Enemies route
  round lava and deep water and walk out when it widens or rises under them. Messages to
  a same-origin parent frame and safe-area insets from it.
- GA v0.4 — weapons: two slots (light and standard), eight guns, Swap (button, Q, 1/2,
  wheel), a two-gun HUD, weapon crates after every wave from wave 2 with a Take button.
- GA v0.3.1 — stuck backstop (20 s, back to a spawn point); arrows to the last 3 enemies
  of a wave; a corner past the arena edge is never chosen when steering round a box.
- GA v0.3 — auto-fire removed (setting, code and switch); start screen Map and Enemy
  choices, remembered in `ga-settings`; best wave per pairing (`ga-bests`); the Axiarchs
  as a second enemy faction (warp-ins, shields, Shardling, Lancer, Bastion, obelisks);
  three maps (Scorched Outpost, Lava Rift, Flooded Ruins), each with a hazard from wave 6.
  Enemies steer round building corners and out of pockets (corner waypoints, then a
  distance map).
- GA v0.2 — this notes file and a version label on the start screen; Settings panel
  (Aim speed, Auto-fire); auto-fire; Pause button and pause screen (Resume, Settings,
  Quit); slide from Fire onto Jump to jump without lifting the thumb (removed in GA v0.7).
- GA v0.1 — first prototype: one arena, waves from four hives, three Bloomhost enemy
  types, jump and double jump.
