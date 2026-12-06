# Ground Assault — notes

Version: **GA v0.2**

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
Saved in localStorage key `ga-settings` (JSON: `aim`, `auto`), read and written inside
try/catch so the game still works when storage fails.
- Aim speed: 0.5× to 2× of the base look speed (touch and mouse), default 1×.
- Auto-fire: fires while the crosshair (with touch aim assist) is on an enemy and no
  cover blocks the shot. Default On for touch devices, Off for mouse.

## Version history
- GA v0.2 — this notes file and a version label on the start screen; Settings panel
  (Aim speed, Auto-fire); auto-fire; Pause button and pause screen (Resume, Settings,
  Quit); slide from Fire onto Jump to jump without lifting the thumb.
- GA v0.1 — first prototype: one arena, waves from four hives, three Bloomhost enemy
  types, jump and double jump.
