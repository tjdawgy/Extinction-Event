# Ground Assault — notes

Version: **GA v0.3**

## What it is
Ground Assault is a separate first-person game mode set in the Extinction Event world.
You play a lone Last Fist Marine holding an arena against waves of one enemy faction,
chosen on the start screen. Jump, and double jump, onto cover and towers to get above
the enemy.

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

## Files
- `index.html` — the whole game (HTML, CSS and JavaScript in one file).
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

## Settings
Saved in localStorage key `ga-settings` (JSON: `aim`, `map`, `foe`), read and written
inside try/catch so the game still works when storage fails. `map` and `foe` are the
start screen's Map and Enemy choices (an unknown value falls back to Scorched Outpost and
Bloomhost). An `auto` value saved by GA v0.2
is ignored and dropped on the next save.
- Aim speed: 0.5× to 2× of the base look speed (touch and mouse), default 1×.
- Touch aim assist (light): when you fire on touch and the crosshair is within about
  4 degrees of an enemy that no cover hides, the shot goes to that enemy.

## Best waves
Saved per map and enemy pairing in localStorage key `ga-bests` (JSON, e.g.
`{"outpost/bloomhost":7,"rift/axiarchs":4}`) and shown on the start screen for the
chosen pairing. GA v0.2's single `ga-best` number is read as Scorched Outpost against
the Bloomhost.

## Design rules
- No auto-fire. Aim assist stays light.

## Version history
- GA v0.3 — auto-fire removed (setting, code and switch); start screen Map and Enemy
  choices, remembered in `ga-settings`; best wave per pairing (`ga-bests`); the Axiarchs
  as a second enemy faction (warp-ins, shields, Shardling, Lancer, Bastion, obelisks).
- GA v0.2 — this notes file and a version label on the start screen; Settings panel
  (Aim speed, Auto-fire); auto-fire; Pause button and pause screen (Resume, Settings,
  Quit); slide from Fire onto Jump to jump without lifting the thumb.
- GA v0.1 — first prototype: one arena, waves from four hives, three Bloomhost enemy
  types, jump and double jump.
