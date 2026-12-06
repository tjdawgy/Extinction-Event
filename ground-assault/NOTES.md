# Ground Assault — notes

Version: **GA v0.5**

## What it is
Ground Assault is a separate first-person game mode set in the Extinction Event world.
You play a lone Last Fist Marine holding an arena against waves of one enemy faction,
chosen on the start screen. Jump, and double jump, onto cover and towers to get above
the enemy.

## Maps
Chosen on the start screen. Each map is built once into its own group (`MAPDEF`, `useMap`,
cached in `MAPC`) and shown or hidden. Obstacles are round (`{x,z,r,h}`) or axis-aligned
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
- Stuck backstop (`BACKSTOP` 20 s, `respawn`): an enemy that has got no closer to the
  player for 20 s goes back to a spawn point with its normal spawn effect, keeping its
  health and shield: a Bloomhost enemy rises again at the hive nearest the player, an
  Axiarch warps in again (a 1.5 s ring, at least 15 m away). Not counted as stuck: an
  enemy within melee reach, a Lancer within 24 m or a Spitter within 19 m (holding its
  range on purpose), or one chasing you in sight (it moved at least 40% of its speed in
  the last second and sees you within 14 m), so kiting an enemy never teleports it.
- Last enemies: when 3 or fewer are left in a wave (nothing still to spawn or warp in),
  a small flat pink arrow points to each one: at the screen edge for one off screen, or
  pointing down above one on screen (`lastArrows`, `.earw`). No glow. Every hazard starts at wave 6
(`HZ.from`), shows a flat, crisp warning first, hurts enemies too, and nothing dodges it
automatically.
- **Scorched Outpost** (`outpost`): the GA v0.2 arena (round, radius 41, concrete cover,
  four towers). Hazard: meteors. A red ring (radius 3.2, with a shrinking inner ring as
  the countdown) on the ground for 2 s, then an impact that hits anything inside: 30 to
  the player, 60 to enemies. One every 7 s at wave 6, down to one every 2.8 s; aimed near
  the player (`HZ.met`).
- **Lava Rift** (`rift`): a canyon 38 × 80 between cliffs. Two raised paths (0.8 high, walk
  onto them) with two lava channels between them, crossed by rock bridges at z -14, 0 and
  14; the outer floor holds four high rock ledges (3.1, a double jump) and low rocks.
  Lava hurts once on entry and every second you stand in it (12 to the player, 15 to
  enemies). Hazard: one channel widens over the centre strip and its bridges for 14 s,
  marked first by flashing yellow stripes for 3.5 s and a banner (`HZ.lava`).
- **Flooded Ruins** (`ruins`): broken buildings with flat rooftops (1.5 to 3.2 high) and low
  broken walls, all in shallow water (0.35) that slows everyone in it by 40%. Hazard: the
  water rises in stages (wave 6 to 0.95, wave 8 to 1.6, wave 10 to 2.2; `HZ.wat`), each
  with a banner and flashing yellow waterline bands on the buildings for 5 s, then a 6 s
  rise. Water more than 1 m deep hurts every second (7 to the player, 5 to enemies), so
  the rooftops become key; when the floor is deep, Axiarchs warp onto rooftops. Below the
  water line the view gets a flat blue tint.

## Enemy factions
- **Bloomhost**: a swarm that pours out of four hives. Swarmers (fast melee, leap at
  you), Spitters (keep their distance and spit acid globs) and Brutes (slow, tough, hit
  hard). Wave n: 5 + 3n Swarmers; Spitters from wave 2; Brutes from wave 4.
- **Axiarchs**: fewer, tougher, shielded. On Axiarch matches the four hives become dark
  stone obelisks (decoration only).
  - Warp-in: a flat, crisp gold ring on the ground for 1.5 s, at least 15 m from the
    player, then the warrior arrives (`startWarp`, `warpSpot`, `WARP_T`, `WARP_MIN`).
  - Shields: every Axiarch has a shield that soaks damage first and recharges (60% a
    second) after 3 s without a hit (`SH_WAIT`, `SH_RATE`). A thin blue bar above each
    one; a crisp blue spark when a bullet hits a shield or a barrier.
  - Shardling (wave 1+): fast melee, light shield (30 health, 22 shield); leaps at a
    player on cover like a Swarmer.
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
| Scattergun | standard | 8 × 12 | 1.3 | 6 | 1.8 | full damage to 8 m, none past 18 m; knocks Swarmers and Shardlings back about 1 m |
| Flamer | standard | 6 a tick | 20 ticks | 100 fuel | 2 | 7.5 m cone; burn 6/s for 1.5 s; half damage to shields; stopped by cover and barriers |
| Gauss Rifle | standard | 130 | 0.9 | 4 | 2 | pierces every enemy, passes Bastion barriers, double damage to shields, thin fading tracer |
| Grenade Launcher | standard | 100 | 1 | 6 | 2.2 | lobbed, bursts on impact, radius 3.5 m (half damage at the edge); 30% to you |

Measured damage a second on one tough target at each gun's best range, reloads included
(headless, 3 s): standard guns 83-130 (rifle 107), light guns 70-93. Against shields the
Gauss Rifle does 260, the Flamer 60.

Each gun has its own flat first-person model with the Last Fist blue stripe, its own
sound (`SNZ`), kick and muzzle flash (none for the Flamer: a stream of flat flame chips).
No glow.

## Weapon crates
After every cleared wave from wave 2, a crate lands: a flat blue square marker for 1.5 s,
then the crate drops (`CR`, `spawnCrate`, `crateSpot`). It lands 6-26 m from you on
ground enemies can walk to (the distance map), never in lava (nor in a channel that is
widened or flashing its warning) or deep water; when the Ruins floor is deep it lands on a rooftop. It holds a
random gun you don't carry. Within 15 m its gun's name shows above it; standing on it
shows "Take [gun]" above SWAP (E on desktop). Taking it puts the gun in its slot (light or
standard), replacing the one there, and switches to it. It stays until the next crate
lands. A later lava widening or water rise can cover a crate; it can still be taken.

## Embedding (GA v0.5)
Only when the page runs in a same-origin frame (`window.parent !== window` and the
parent's origin is ours, `EMB`); opened directly, nothing changes. Messages go to the
parent with `postMessage(msg, location.origin)`:
- `{ga:'ready'}` once the menu has faded in (the fade's transitionend, or 1.5 s).
- `{ga:'match-start'}` when Deploy or Redeploy starts a match.
- `{ga:'match-end'}` when you are back on the start menu after a match (death) or Quit.
- `{ga:'exit'}` when "Back to Extinction Event" is tapped; the link is not followed.
From the parent, `{ga:'insets', t, r, b, l}` (pixels) sets the safe-area padding
(`--sa-t`, `--sa-r`, `--sa-b`, `--sa-l`, clamped to 0-200), because a frame on iPhone
reports zero safe areas. Only messages from the parent window and our origin are read.

## Files
- `index.html` — the whole game (HTML, CSS and JavaScript in one file). With `?test` in the
  address it exposes `window.GA` (test hooks for the headless bot; not used in play).
- `three.min.js` — three.js r128, bundled locally.
- `screenshots/` — headless-browser screenshots.

## Rules for working on it
- Only edit files inside `ground-assault/`. Do not touch CLAUDE.md, sw.js, src/, the
  repo-root index.html, tests/, or anything else outside this folder: the rest of the
  repo is a different game (the RTS), worked on by other sessions.
- Keep Ground Assault as one HTML file plus the bundled three.min.js. No new libraries
  and no outside downloads.
- Before pushing: `git fetch origin main`, rebase onto `origin/main`, then push to main.
  If the push is rejected, fetch, rebase and push again. Never force-push.
- Do not run the RTS test suite (`npm test`); it does not cover this folder.
- Report exactly what was tested. Never claim something works on iPhone unless it was
  tested there.
- Keep interactive controls out of the very top strip of the screen: the Claude app
  viewer swallows taps there.
- Bump the version line here and `GA_VERSION` in index.html with every change pushed.

## Start menu and screens (GA v0.5)
- Looks like the RTS main menu (src/style.css, src/ui/menus.js, read for reference only):
  a dark card (`.box`) with a kicker and title, segmented pickers (`.seg`) for Map and
  Enemy, the picked enemy's description beside them, a gradient main button (`.mbig`,
  since `.big` is the HUD's number style) and outlined buttons (`.ghost`). Settings and
  Pause use the same card. The 3D arena shows through behind it.
- Font: the RTS's system font stack (`--font`); no web fonts, nothing loaded from outside.
- Start-up: every map is built and drawn once, and every material compiled, while the page
  is still hidden; then the arena and the menu fade in once (0.3 s, `body.ready`). Picking
  a map only shows its group. Nothing changes layout after the fade-in.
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

## Best waves
Saved per map and enemy pairing in localStorage key `ga-bests` (JSON, e.g.
`{"outpost/bloomhost":7,"rift/axiarchs":4}`) and shown on the start screen for the
chosen pairing. GA v0.2's single `ga-best` number is read as Scorched Outpost against
the Bloomhost.

## Design rules
- No auto-fire. Aim assist stays light, and only for bullet guns.
- Flat, crisp shapes only: no glow, halos or blur on guns, effects or markers.

## Version history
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
  Quit); slide from Fire onto Jump to jump without lifting the thumb.
- GA v0.1 — first prototype: one arena, waves from four hives, three Bloomhost enemy
  types, jump and double jump.
