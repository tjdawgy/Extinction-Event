# Solo Op campaign: scenes

Story scenes play inside Solo Op with our own 3D engine and models. They are not video files. First scene (a test of the look): **"The Pipeline"**, 96 seconds, opened with
"Campaign test" on the start screen.

## The style: every scene follows these
- Shot like an old Western: huge landscapes, tiny people, long holds, quiet.
- Slow, steady camera moves or none at all. No shaking, no fast cuts.
- People are mostly seen from behind, far away or as silhouettes. Close shots are for details: hands, a rope, a canteen, a visor. No faces.
- Movement is simple and natural. Fewer, better motions beat many stiff ones. If a motion looks stiff, choose an angle that hides it.
- Flat, crisp, solid colours. No glow, blur or halos. Late-afternoon light with long, hard shadows.
- Black bars at the top and bottom.
- Sound: wind, engines, footsteps, rope, water. No music. Every sound is made in code.
- Dialogue is subtitles only, inside the lower bar: the speaker's name, one line at a time, easy to read on a phone.
- Mars, 2352: red desert almost everywhere. Green exists only where there is water.
- The Red Oath's seal is its existing fist (`CUE[0]`), painted large and worn.
- One tap shows "Skip", tapping it ends the scene. Everything fits 667x375 and 844x390, inside the phone's safe areas.

## The characters
Soldiers wear the Barracks' armour. Parts: helmet, chest, shoulders, arms, legs, back. Colours: primary, secondary, trim, visor. `CAST` in `campaign/cast.js` holds them;
the player's saved loadout is never read or changed.

| Who | Armour | Colours | Known by |
|---|---|---|---|
| Malachi Crowe (`crowe()`) | Veteran, Veteran, Line, Veteran, Line, Pathfinder | Gunmetal, Black, Dark red, Gold | a gunslinger: wide brim, red scarf, torn black cape. His LEFT forearm is a plain dark cloth sleeve, no armour |
| Dunn (`dunn()`) | full Breacher | Dark red, Black, Bone, Orange | the widest, boxiest shape |
| Petrova (`petrova()`) | full Pathfinder | Black, Dark red, Bone, Red | hood, cloak, thin aerial |
| The guard (`guard()`) | full Line | Black, Dark red, Bone, Pale blue | dusty and plain, stands still, rifle across the waist |
| The tied man (`civilian({thin, wrap, shawl})`) | none | worn canvas, a scarf | thin, head down |
| People in line (`civilian({...})`) | none | faded canvas, denim, tan | one sleeve rolled up; no two neighbours alike |

Added for Crowe on top of the Barracks parts: the wide worn brim, the loose end of the scarf, a holster on the right thigh, and the Pathfinder cloak remade as torn cloth that
moves. The cape and scarf always move a little: `crowe.cape.set(time, wind)`, `crowe.tail.set(time, wind)` (wind 0 to about 1.3).

## The files (loaded only when a scene is opened)
- `campaign/stage.js` — the player: canvas, light, ground, sky, shadows, sounds, bars, titles, subtitles, Skip, the clock.
- `campaign/cast.js` — the characters. Joints with feet and hands placed by target, so feet don't slide (`walk(metres)`, `foot`, `arm`, `hips`, `back`, `head`).
- `campaign/props.js` — truck, pipeline, valve wheel, rope, canteen, stones, buttes, grass, dust, drops, the painted seal.
- `campaign/pipeline.js` — the scene. **`SHOTS`** at its top is the timed list; `ACTS` below it says what moves in each shot.
- `index.html` holds only the button, the loader (`cmpOpen`) and the list of what the game lends a scene (`cmpG`).

A scene has its own canvas and WebGL context. The game's renderer, maps, caches, saves and loadout are not touched, and the scene's memory is given back at its end.

## Changing a shot
One line in `SHOTS`: `dur` (seconds), `lines` ([from, to, speaker, words]), `titles`, `snd` (wind, engine, pour: 0 to 1), and `cuts`, each with `at` (seconds into the shot) and
`cam: [where, what it looks at, width in degrees, and the same three again at the end of the move]`. Leave the last three out for a still camera. Everything is worked out from the
clock, so any moment can be opened alone and a longer or shorter shot needs no other change, unless something in `ACTS` is timed to it.

## A new scene
1. Write `campaign/<name>.js`: `GACAMP.scenes.<name> = {shots, *build(S), at(S, a)}`. `build` makes things once and yields often; `at` places everything for one moment.
2. Add the file to the loader's list (`CMP`) and open it with `cmpOpen('<name>')`.
3. Take a picture of the middle of every shot and look at all of them.

## Good to know
- Offline: a scene works offline once it has been opened once with a connection (sw.js keeps files of this folder as they are used).
- After an update, a phone that has the old scene files plays them once more and gets the new ones the next time. If a change to one of the four files needs the others to change
  too, rename the files, so that old and new are never mixed.
- A slow phone gets a coarser picture, not a jerky one: below about 38 frames a second the resolution steps down.
- Things lying flat on the ground in a very close shot need the `flat` material, drawn straight after the floor; ordinary ones flicker or vanish.

## Checking
- `node dev/scenetest.js`: the whole scene in real time, Skip in every shot and while loading, a missing file, saves unchanged, notches, both sizes, inside the RTS's frame.
- `node dev/sceneshots.js [folder] [seconds...]`: pictures; without arguments the middle of every shot into `screenshots/scene-pipeline-N.png`.
- `node dev/sceneperf.js`: what each cut costs beside a late wave.
