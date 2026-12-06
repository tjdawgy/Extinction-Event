# Ground Assault — notes

Version: **GA v0.3**

## What it is
Ground Assault is a separate first-person game mode set in the Extinction Event world.
You play a lone Last Fist Marine holding an arena against Bloomhost waves that pour out
of four hives. Three enemy types: Swarmers (fast melee, leap at you), Spitters (keep
their distance and spit acid globs) and Brutes (slow, tough, hit hard). Jump, and double
jump, onto concrete cover and the four towers to get above the swarm.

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
  choices, remembered in `ga-settings`; best wave per pairing (`ga-bests`).
- GA v0.2 — this notes file and a version label on the start screen; Settings panel
  (Aim speed, Auto-fire); auto-fire; Pause button and pause screen (Resume, Settings,
  Quit); slide from Fire onto Jump to jump without lifting the thumb.
- GA v0.1 — first prototype: one arena, waves from four hives, three Bloomhost enemy
  types, jump and double jump.
