# Solo Op campaign: scenes

Story scenes play inside Solo Op with our own 3D engine and models. They are not video files. The opening of mission 1 is two scenes, played with "Watch opening"
on the Campaign screen: **"The Pipeline"** (99 seconds) and, after a clean cut, **"The Lunch"** (82 seconds). Skip skips all that is left of both.

## Mission 1 is locked; each mission has its own folder (the rule since GA v0.32)
- **Mission 1 is finished and locked**: "The Pipeline", "The Lunch", "The Clinic" (mission and map) and "Stitches". No file in `campaign/r12/` is changed, moved or renamed, and the folder keeps its name (it was opened twice: GA v0.40, the voices and Petrov's name, r10 -> r11; GA v0.42, three texts and one line of Petrov's, r11 -> r12). Don't play, test, photograph or improve any of it.
- Later missions may load the shared parts of r12 as they are (`stage.js`, `cast.js`, `props.js`). If one needs something new, it is written in the new mission's folder.
- **Each mission gets its own folder with its own version name** (mission 2: `campaign/m2h/`; a changed file there means a new name, `m2i`, in `CMPC` in index.html and where `m2h/here` is loaded), so work on one never touches another.

- **Mission 2 is finished and locked too** (GA v0.42): "The Convoy", "They're Here", the battle and "White". Its closing scene has a folder of its own, `campaign/m2e/`; `campaign/m2h/` was not changed for it. A changed file in `m2e` means a new name there (`m2f`), in index.html.

## The Order (GA v0.42, RTS v3.44)
A short written military order, right before the player takes control: bone paper, black type, the seal small in a corner, "Begin". Flat, no typing effect.
- One part for both pages: `orderUp(text, {wait, label, back, done})`, `src/ui/order.js`, and the same block between the `<order>` marks in index.html (tests/order.test.js fails if they differ). `text` is a list of lines, the first shown in capitals. `wait`: no button and no tap until `.ready()` is called. A tap anywhere starts it, but not in the first 0.6 s (`ORDER_HOLD`). A later mission only needs its own text.
- Mission 1 (`ORDER1`, `msnGo(from, ord)`): it stands while the mission loads after "The Lunch"; "Begin" appears when it is ready. Mission 2 (`M2_ORDER` in src/ui/mission2.js): about a second after the wide view stands; battle and camera wait.
- With Play and Start over, also when the videos are skipped. Not with Continue, a checkpoint or "Try again". The pause menu's "Order" shows it again.
- Checks: `node --test tests/order.test.js`, `node dev/whitetest.js order`; `screenshots/order-1.png`, `order-2.png`.

## The Campaign screen
- The RTS main menu's Campaign button opens it, in the same frame as Solo Op (`gaOpen('campaign')` in src/ui/menus.js). A frame loaded early gets `{ga:'show', screen:'campaign'}`; without one the
  frame is made with `?campaign`. Either way `campShow()` puts the screen up and the page answers `{ga:'campaign'}`; only then does the RTS show the frame, so Solo Op's menu is never seen first.
- "Campaign 1: Mars": mission 1, "The Clinic", with Watch opening; mission 2, "Keeping Order", with Play (the opening the first time, then its battle on the RTS page, GA v0.38), Continue and Start over while one is saved, Watch opening and a check mark when finished; missions 3 to 13 are locked rows with a number and "Locked", never a name. Back posts `{ga:'exit'}`: the RTS removes the frame,
  so Solo Op and Campaign always start fresh.
- Behind it nothing of the game is drawn or built (`CMPS`, `frame()`). A scene that ends or is skipped returns here; one that could not be loaded says so here.
- Title music: as with Solo Op, `match-start` when a scene opens, `match-end` when it is over.

## The style: every scene follows these
- Shot like an old Western: huge landscapes, tiny people, long holds, quiet.
- Slow, steady camera moves or none at all. No shaking, no fast cuts.
- People are mostly seen from behind, far away or as silhouettes. Close shots are for details: hands, a rope, a canteen, a visor.
- Faces are rare, and only for characters who need one (so far the tied man and Gideon). Strong flat planes and hard shadows, like a bold comic drawing. Lips never move.
- Movement is simple and natural. Fewer, better motions beat many stiff ones. If a motion looks stiff, choose an angle that hides it.
- Flat, crisp, solid colours. No glow, blur or halos. Late-afternoon light with long, hard shadows.
- Black bars at the top and bottom.
- Sound: wind, engines, footsteps, rope, water. No music. Every sound is made in code.
- Dialogue is a subtitle, never a spoken voice ("Voices" below): a line over a radio has a wordless radio sound, people face to face are silent. It stands inside the lower bar: the speaker's name, one line at a time, easy to read on a phone.
- Mars, 2352: red desert almost everywhere. Green exists only where there is water.
- The Red Oath's seal is its badge (`CUE[0]`, drawn from `OATH` in index.html): bone fist, ring, three thin arcs and a drop on dark red. `seal()` paints it on things, `sealRaw()` on buildings; small
  ones leave out the arcs.
- **Pause**: one tap shows Pause and Skip, which fade after 3.5 s. Pause freezes everything (the clock, and with it picture, titles and subtitles; the sound machine is halted) and shows Resume and
  Skip, which stay. The scene pauses by itself when the app goes to the background or the phone locks, and waits for Resume. On a keyboard: Space or P, Escape skips.
- Doors open before anyone goes through them, and nothing passes through anything else. Look at close shots frame by frame.
- Everything fits 667x375 and 844x390, inside the phone's safe areas.

## The characters
Soldiers wear the Barracks' armour. Parts: helmet, chest, shoulders, arms, legs, back. Colours: primary, secondary, trim, visor. `CAST` in `campaign/r12/cast.js` holds them;
the player's saved loadout is never read or changed.

| Who | Armour | Colours | Known by |
|---|---|---|---|
| Malachi Crowe (`crowe()`) | Veteran, Veteran, Line, Veteran, Line, Pathfinder | Gunmetal, Black, Dark red, Gold | a gunslinger: wide brim, red scarf, torn black cape. Full armour on BOTH arms, plates over hands and fingers (GA v0.28). His left arm is bare only in "Stitches", where it is sewn |
| Dunn (`dunn()`) | full Breacher | Dark red, Black, Bone, Orange | the widest, boxiest shape |
| Petrov (a man; in the code still `petrova()`) | full Pathfinder | Black, Dark red, Bone, Red | hood, cloak, thin aerial |
| The guard (`guard()`) | full Line | Black, Dark red, Bone, Pale blue | dusty and plain, stands still, rifle across the waist |
| The tied man (`tiedMan()`) | none | a torn canvas work shirt with a collar, worn boots | the one with a face: about 45, sunburned, cracked lips, stubble, sunken tired eyes, short dusty hair; rope marks on his wrists |
| Gideon (`C.people(S).gideon()`, gideon.js) | none: slim, a white coat with one small blood spot, teal shirt, sleeves rolled up | white, teal | late 20s, warm tan skin, a long solid face with a wide flat chin, dark brown hair with a jagged fringe, thick dark brows, gray-blue eyes, big round dark glasses, pale teal mask; rows of old needle scars inside both forearms. The approved drawing is `dev/gideon.svg`; his head (`head.js`) is built from it. His face is first seen when he pulls the mask down in shot 9 |
| The old woman, the next donor, the medic, mother and child (`elder`, `next`, `medic`, `mother`, `child`) | none | faded | made like the people in line, with jointed hands; a sleeve can roll (`.sleeve(0-1)`) |
| The Czar | - | dark red on white | only ever a small printed portrait, on the paper cups: no beard. The approved drawing is `dev/czar.svg` |
| People in line (`civilian({...})`) | none | faded canvas, denim, tan | one sleeve rolled up; no two neighbours alike. `near`: rounder shapes for those beside the camera, `low`: a few plain blocks for afar |

Added for Crowe on top of the Barracks parts: the wide worn brim, the loose end of the scarf, a holster on the right thigh, and the Pathfinder cloak remade as torn cloth that
moves. The cape and scarf always move a little: `crowe.cape.set(time, wind)`, `crowe.tail.set(time, wind)` (wind 0 to about 1.3).

The tied man's extras: `man.eyes(0-1)` (shut to open), `man.water(k)` (water on his chin), `man.close(face, hands)` (stubble and full hands, for close shots only), `man.mouth` and `man.chin` (spots on
his head to aim at). Crowe's hands in close shots are drawn on the thing they hold (`canteenHand`, `ropeHand`), so they can't pass through it; his arm then reaches for `gripW` / `fistW`.

People in line are one drawing (`cast.crowd(list)`): each body is baked in two poses and the shader moves between them (weight, looks, folded arms, a rubbed arm, low talk) and walks the shuffle down
the line (`CROWD` in stage.js). `cast.still(g)` bakes someone who never moves (the guard) into one shape.

Gideon: `.setMask(0-1)` (worn to under the chin; `.maskAt(u, v)` is a spot on it, `.cords` draws the ear loops), `.face(smile, chew)`, `.eyes('down' | 'ahead' | 'up' | 'glad' | 'shut')`,
`.hand('L' | 'R', 'rest' | 'pinch' | 'press' | 'hold')`, `.sit(0 | 1)`. `people.reach(body, side, wrist, direction, back of the hand, elbow)` puts a hand exactly somewhere in the room. Hands that hold a cup or
bread are drawn on the thing they hold (`cupHand`, `breadHand`) and the arm reaches for them.

The line in shot 1 of "The Lunch" has a third baked pose (`crowd(list, true)`): head down, arms at the sides, half a step back, each at their own moment as Crowe comes level (`REACT` in stage.js).

## The files (loaded only when a scene is opened)
They are in **`campaign/r12/`**. sw.js answers from its saved copy first, so **every change to any of these files needs a new folder name** (`r12`, and `CMPV` in index.html): then a phone gets all
the new files at once, never a mix of old and new.
- `stage.js` — the player: canvas, light, ground, sky, shadows, sounds, bars, titles, subtitles, Pause and Skip, the clock. `X.add(name)` puts a second scene behind the first: it is built, and every cut of it drawn once out of sight, in small pieces while the first plays.
- `cast.js` — the characters. Joints with feet and hands placed by target, so feet don't slide (`walk(metres)`, `foot`, `arm`, `hips`, `back`, `head`).
- `props.js` — truck (its door: `truck.door(0-1)`), pipeline, valve wheel, rope, canteen, stones, buttes, grass, dust (puffs in flat colours that roll, drift, thin out and settle), water (stream, runs, drops, splashes, the wet patch), the painted seal.
- `pipeline.js`, `lunch.js` — the scenes. **`SHOTS`** at the top is the timed list; `ACTS` below it says what moves in each shot.
- `hall.js` — the Tithe hall, by itself, for the playable hospital map to reuse. `GACAMP.HALL` holds its plan in metres (walls, doors, windows, mat, chairs, table, red line); `GACAMP.hall(S)` gives `g` (the
  room, x -7 to 7, z -5.5 to 5.5), `build()` (a generator) and `light()` (late sun through the windows, worked out from the plan).
- `head.js` — the skull, eyes, ears and hair clumps, by itself, because another character shares the bones (`HE`).
- `gideon.js` — Gideon, the other people of the hall, the cup and the sandwich.
- `index.html` holds only the Campaign screen (`campShow`), the loader (`cmpOpen`) and the list of what the game lends a scene (`cmpG`).

A scene has its own canvas and WebGL context. The game's renderer, maps, caches, saves and loadout are not touched, and the scene's memory is given back at its end.

## "The Lunch", shot by shot
| | Shot | Seconds | What we see |
|---|---|---|---|
| 1 | walk | 12 | outside, low behind the line: Crowe shuts the truck's door and walks past the line to the hospital; the talk stops, people step back, a mother turns her child's head away. Dunn climbs down and leans on the truck, Petrov sits on its back. The glass doors slide apart (7.7 to 8.7 s) and close behind him (10.1 to 11.05 s) |
| 2 | hall | 9 | the whole hall, still; a medic at the far end, the line passing the lobby door |
| 3 | arm | 9 | over Gideon's shoulder: his scarred forearms, the old woman's arm, the needle, blood rising to the A+ bag |
| 4 | door | 8.8 | only the line behind the doorway; boots, then the nearest people look and make room, a shadow slides across the floor, and Crowe comes round the corner (`WAY`), takes two steps in and stops. Gideon doesn't look up |
| 5, 6 | dust, back | 4 + 3.5 | the boots, the soft red dust, "You're tracking dust."; a short pause, two steps back onto the mat |
| 7 | next | 9 | the cotton, the sleeve, the cup; she walks away along the line, the next one rolls up a sleeve |
| 8 | table | 8 | helmet still on; the sandwich torn, half of it slid across |
| 9 | face | 9 | Gideon only: the mask comes down, a bite; off screen two clasps, a hiss, the helmet set down on the table; he looks up at that, and almost smiles |
| 10 | window | 10 | behind Crowe, bare-headed for the first time, the helmet beside him; he eats on his feet; the camera goes past his shoulder to the line outside; black at 9.5 s |

Crowe's bare head (`bare()` in lunch.js) has no face at all: only hair, ears, neck, scar and the back of the jaw. **The camera must stay behind him**; look at shot 10 frame by frame after any change to it.
In shot 1 the truck is drawn mirrored (`scale.x = -1`), so that its driver's side is toward the line. The hospital's doors: `A.doors(0-1)` in pipeline.js; the building is the same one in both scenes.

Its only words are Gideon's. Crowe's face is never seen, and nobody calls the two anything but their names.

## Mission 2, "Keeping Order": its opening, "The Convoy" (GA v0.39)
The Red Oath sets out to crush a few farmers who have an ice drill of their own. Nobody says that. The feeling: a huge, proud, well-run army, far too big for the job. 112.9 s, opened with `cmpOpen('convoy')`; "They're Here" follows it without a break.

| Shot | From | What |
|---|---|---|
| 1 square, 16 s | 0 | Canaan in the morning, a chime and a flat loudspeaker voice (two lines; the last one runs on into shot 2): the statue, the poster (SERVE. BE WORTHY OF GRACE.), a line of 19 for the water (5 of them children), 5 Marines, rifles low. Closer, at 5.4 s: a child shows the card, an adult right behind |
| 2 machines, 19.4 s | 16 | Crowe walks along the line, the crews stand up. Second cut (6 s): past the folded headquarters, which towers over him. Last cut (11.6 s): he stops at a loose strap; a soldier who stands with the crew from the first frame sees it, hurries over and pulls it tight (`XT`, `RUN`, `GO`, `LAST`) |
| 3 dravec, 20 s | 35.4 | Dravec at the end of the line ("Same people who hit the clinic. A farm, two hours north."); the folded map; "Hands." at 10.2 s, just after his line |
| 4 rolling, 10 s | 55.4 | Crowe gets in, one second of stillness, then everything rolls at once |
| 5 edge, 8 s | 65.4 | The green stops in one straight line |
| 6 cab, 13.5 s | 73.4 | Petrov from the knees to the chin, his boot up on his other knee, the pale rag, the dried blood (4.5 s); "That old man."; Crowe looks out of his window |
| 7 ridge, 26 s | 86.9 | The convoy stops below the crest (4 s); Crowe, Dunn and Petrov on their bellies on the edge (4 s); through his field glasses, the armed ones, then the families on the road (10 s); he lowers them, the camera rises (8 s); then "They're Here" |

- **Colonel Dravec**: Line Marine helmet, Oathguard everything else; black, dark red, bone, red visor, the Oathguard's own shoulders (nothing added to them), short red cape. Always spotless, everyone else dusty. His helmet stays on.
- Files, in `campaign/m2h/`, loaded after r12's stage, cast and props (`CMPC`; a name with a folder in it is loaded from there): `kit.js` (materials, dirt, seats, hands that hold, sounds), `army.js` (truck, cargo truck, carrier, tank,
  walker and the lead truck with its cab and door, after the RTS's own art; a simpler one from 34 m; and the headquarters, `hq`), `places.js` (square, motor pool, edge, road, ridge and farm), `convoy.js` (the scene: `SHOTS` and what moves in each).
- The convoy is `LINE` in convoy.js: one letter a vehicle, 18 of them, 3 walkers, and the headquarters. `zOf(i)` says where each stands. At most 340,000 triangles a shot (most now: 338,312, shot 3: next to nothing is left there).
- **The headquarters, folded up as a truck** (`hq` in army.js, GA v0.39): one version for both scenes, 17 m long and 7.5 m high. `pose()` is folded; `pose(u, T2)` unfolds it in "They're Here". In the convoy it is the 8th in line, right behind the truck with the loose strap (`HQZ`; those behind it stand 20.5 m farther back), in the motor pool 1.1 m to the right (`HQX`), so that there is a way past it. `grime`: as dusty as the others in the convoy (.5), cleaner in "They're Here" (.20). On the ridge in "They're Here" it is in the middle of the line. `CREW`: where the crew sits beside it, clear of its legs.
- **Sizes in the line.** Adults stand at their normal size (`K.person`), a Marine beside them only a little taller, as in mission 1. A child is never an adult made smaller: `K.child(R, clothes, height)` gives a big head, short arms and legs and narrow shoulders, 1.0 to 1.35 m.
- Kids are seen from behind or the side, never their faces.
- **The farm** (`ridge()` in places.js, its ground at -42, seen from the ridge with +x on the left): a couple hundred fighters' worth of it: 14 buildings, 12 tents, pickups, sandbags, 3 watch posts of scrap, two tractors (one gets plates welded on), fields all round. Poor and homemade, never military. The rebels' mark on the pump house: a rust-colored hand with one finger cut short.
- Shot 7's parts: `LIE` (where the three lie; `K.prone`, `K.reach`), `PAN` (what the field glasses are turned on, by the second), `K.glasses` (the two round views), `WALL7` and `YARD7` (the armed ones, living crowds), `WK` (the families).
- Hide things with `true` and `false` only: three.js still draws a thing whose `visible` is 0 (that let a truck flash through the cab in v0.32).
- Checks: `node dev/bodycheck.js convoy` (`SH=square,cab:4.5,machines:11.6-19.4` only those shots, a shot's first seconds, a part of a shot); `node dev/convoytest.js play | size | shots` (real time with Pause, Resume and Skip; 667x375 and triangles; `screenshots/scene-convoy-<shot>-<n>.png`).

## Mission 2, "They're Here" (GA v0.37)
The army sets up like a machine; the farmers scramble. 35.8 s, `campaign/m2h/here.js`, loaded while "The Convoy" plays and joined to it by a clean cut. "Watch opening" plays both, Skip skips both. At its end: the Campaign screen, until the battle exists.

| Shot | What |
|---|---|
| 1 over, 9 s | Low between the plants: 2 s of empty ridge, a rumble, a little dust behind it. Then the whole convoy comes over in one line at 21 km/h: each nose comes up, hangs, drops, and the body rocks; the walkers take slow steps. It stays far away. One movement, `line()`, runs on into shot 2 (`VR` the speed, `VW` the walkers', `T0` the crest) |
| 2 post, 4 s | The farmer in the watch post stares, takes a wrench, bangs the pipe. "They're here!" The same line, still rolling slowly toward him from where shot 1 left it, dust behind it. No base yet |
| 3 setup, 8.6 s | At the far place: the lead truck and all beside it roll their last 6 m and brake (2.15 s); four legs slam down, the sides fold, the tower rises; ramps drop, 20 Marines run into their lines, Crowe walks through the middle. The times are `T2` |
| 4 rally, 7.6 s | Hoses dropped and rifles taken (0); the crate of tomatoes set down (2.6); the plated tractor coughs, dies, starts (4.6) |
| 5 face, 6.6 s | The base stands finished, nothing of the army moves any more (in shot 4 too) and its dust has settled. From beside the sandbags back and up to the last picture, still for the last 1.4 s |

- **The distance (the owner's rule):** at least 250 m of empty red desert between the army and the farm's green. No vehicle and no Marine goes past the base toward the farm: the army stops, sets up and waits. `DZ` moves the whole base, `RZ` the ridge behind it, `BASE` and `TAIL` say where each vehicle stands.
- The headquarters (`hq` in army.js; its place and times here) copies the RTS's own building. Players see `hqBody5` (src/render/buildings-rework-5d.js); it replaced `hqBody` in buildings-lastfist.js.
- Checks: `SH=over,setup,post,rally,face node dev/bodycheck.js convoy`; `node dev/heretest.js` (real time from the last shot of "The Convoy", one Pause); `node dev/still.js convoy <prefix> face:6.4`. Most triangles: 327,140 (shot 5).

### The last picture: the battle map copies this
`screenshots/scene-here-5-2.png`. Side-on and level, like the RTS battle view: the camera at (-300, 27 m above the ground, -32) looks along +x, 70 degrees wide. z runs from left to right; the farm is at its real place from "The Convoy", the ground is at y -42. Shares are of the picture's width.

| Where | What stands there |
|---|---|
| 0 to 20% (z -222 to -170) | **The Red Oath's base.** Nearest to us one straight line of five vehicles nose to tail (carrier, then four tanks, all facing the farm), z -214 to -176. Behind it the headquarters at z -194: a broad dark red block with a yellow door on a gray plate, the square tower on top (about 11 m) with its two-barrelled gun toward the farm and a mast with a dish. Three walkers, two left of the tower, one alone at the right end. Trucks, carriers and two cargo trucks between and behind, 20 Marines in two rows and Crowe in front of the headquarters (z -181). Nothing moves there and no dust hangs over it |
| 0 to 35%, behind the base | The ridge the army came over, 17 m high, running away from us into the distance |
| 20 to 75% (z -170 to 90) | **Empty red desert**, about 260 m: one pale, nearly straight dirt road from the base to the farm, a few dark stones, nothing else |
| 75 to 100% (z 90 on) | **The farm.** A low green field with rows of plants and water jets; the front field nearest the desert; sandbags at z 110 to 114 with the farmers aiming left; two scrap watch posts at z 110 and 117; the gray pump house and the dark water tower at z 126; tents, pickups, two tractors, then white and gray houses with round trees |
| The horizon | A little above the middle. Two flat-topped red mesas behind the farm, at 75% and at the right edge |

| Color | |
|---|---|
| Sky, from the top down | flat bands `#b0c2cc`, `#c9d0d2`, `#e5dfd5`, `#d3d4d0` at the horizon; thin cream clouds `#e5dfd5` |
| Ground | `#c1613b`, large flat darker patches `#a94f30`; near the horizon `#c9896e`; the road a pale `#cf8a62` with ruts `#9a4f35` |
| Ridge, mesas | `#bc6a47`, `#93452f`; the mesas' shade `#9a5844` |
| Fields | grass `#547b3a` and a lighter `#628f38`, plants `#3f6a31` |
| The Red Oath | one color: dark red `#74202a`, with gray-black `#2a2c33` and `#3a3d45` and small yellow stripes `#f2c23a` |
| The farm | many colors, none of them dark red: white and gray walls, brown wood `#8a6a48`, tan sandbags and tents, blue, orange and green pickups and tractors |

## Mission 2, "White" (GA v0.42)
The closing scene, 94 s, `campaign/m2e/`: `farm.js` (the empty farm after the battle map, the house, the mural, the night) and `white.js` (the shots). It loads r12's and m2h's shared parts as they are. No music, no bodies, no blood; nobody explains anything; Crowe's face is never seen.

| Shot | What |
|---|---|
| 1 walk, 16 s | The whole farm, low sun: road, three fields with sandbags, drill, pump house, water tower, the fallen barn, burned tractor, broken posts, the army's trucks far off. Crowe, tiny, walks up alone. Then past the barn's heap, its sign and a dry sprinkler that drips once |
| 2 house, 20 s (cut at 7.6) | The open door: a rust-colored handprint with one short finger, a child's under it; the glove stops beside it. From inside the dark room: a table for five, a chair tipped over, three school desks; Crowe a black shape in the doorway. He turns and goes |
| 3 mural, 22 s (cut at 9.8) | The soldier of the Canaan statue at his gate, his rifle at a crowd with empty cups. "What color, sir?" 3 s. "White." Close: one wide white stroke over the faces. Hold |
| 4 cup, 18 s (cuts at 3.5, 8.2) | The drill, frost on its pipe; a last drip fills a tin cup; Crowe, bareheaded, from behind, drinks and looks into it. "Bad?" "No. Tastes like nothing." |
| 5 night, 18 s | A huge sky over the trucks, soldiers on the hoods. White meteors burn out; a greener, slower one goes down behind the hills. 2 s later a soft thud. "That one landed." Black at 17.5 |

- **The way in**: the RTS sends the frame `{ga:'prep'}` once the battle is won; `whitePrep` builds the scene hidden. 13.65 s after the tap on "Cap the drill", `{ga:'show', screen:'white'}` (`whiteGo`) starts it; if it isn't there within 8 s, or can't load, the Campaign screen. "Watch ending" (`cpE2`) stands in mission 2's row once it is finished.
- Most triangles: 217,818 (cup). Checks: `node dev/bodycheck.js white` (`SH=night:12-18 STEP=.1`), `node dev/whitetest.js order | line | skip | play`, `node dev/still.js white <prefix> walk:5`; `screenshots/scene-white-<shot>-<n>.png`.

## Voices (GA v0.41, RTS v3.43)
**Nobody speaks aloud. The owner does not want computer-made speech**: he listened to the recorded voices of GA v0.40 and had them taken out. Don't bring them back with other voices or settings. Every line is its subtitle, and stands as long as it did before the voices came. The Loudspeaker keeps its wordless horn.

**The radio sound.** A line over a radio makes a short sound without a word in it, which tells the player that someone is talking; he reads what.
- Which lines: a speaker marked "(radio)" in a scene or in mission 1 (Dunn at the start of the attack, Dravec's last line in "The Convoy"), and every line of mission 2's battle (`M2L`, `radio: 1` in src/ui/voice.js). A new line needs nothing more than that. People face to face make none.
- `radioPcm(who, words, rate)` in `tools/voices/player.js` works it out: a buzz through two vowels that change with every syllable, squeezed, 450 to 2,600 Hz, static under it, a click before and a soft burst after. About one syllable of sound a syllable of the words, a small gap at a comma, a longer one at a full stop; the pitch falls at the end of a sentence and rises at the end of a question.
- `RMEN`: each man's pitch, pace, how much of a syllable sounds, how uneven. Dravec, Petrov, Dunn, Soldier; anyone else gets the row ''. `RLOUD`: how loud (about 3 dB below the loudspeaker). Nothing else is lowered.
- It is always over before its subtitle goes: tests/voices.test.js fails on a line that is too short for it. It follows Sound Effects and the mute; Pause holds it; skipping, leaving, dying and losing stop it.

**The player** is `tools/voices/player.js` (`VOX`: `load`, `play`, `hold` (Pause), `stop`), shared by both pages: after a change run `python3 tools/voices/make.py --tables` and `npm run build`. Never change the text between the `<voices>` marks by hand.

**If real people record lines one day**, everything for it is still there: put the file in `tools/voices/`, add `{"id":"m3-...","who":"Crowe","words":"...","file":"name.wav"}` to `tools/voices/lines.json` (words as in the code; `"page":"rts"` for the RTS page; the other fields are at the top of make.py), run `make.py` (ffmpeg, `pip install soundfile`), `npm run build`, `check.py`. A line with a clip plays it instead of the radio sound, with everything else a third lower; sw.js saves the clips for offline play. tests/voices.test.js must then allow them.

Tests: `node --test tests/voices.test.js`, `node dev/voicetest.js convoy | mission | controls | settings`.

`CMPT` in index.html: GA v0.40 let four subtitles of "The Convoy" stand longer for the clips. Its folder is locked, so the page sets their old times back before it plays the scene. If that folder is ever opened again, put the times into convoy.js and delete `CMPT` and `cmpTimes`.

## Changing a shot
One line in `SHOTS`: `dur` (seconds), `lines` ([from, to, speaker, words]), `titles`, `snd` (wind, engine, pour, murmur: 0 to 1), and `cuts`, each with `at` (seconds into the shot) and
`cam: [where, what it looks at, width in degrees, and the same three again at the end of the move]`. Leave the last three out for a still camera. Everything is worked out from the
clock, so any moment can be opened alone and a longer or shorter shot needs no other change, unless something in `ACTS` is timed to it.

## A new scene
1. Write `campaign/<folder>/<name>.js`: `GACAMP.scenes.<name> = {shots, *build(S), at(S, a)}`. `build` makes things once and yields often; `at` places everything for one moment.
2. Add the file to the loader's list (`CMP`; `CMP2` for one that follows another) and open it with `cmpOpen('<name>')`, or let it follow with `x.add('<name>')`.
3. Take a picture of the middle of every shot of the new scene and look at them.
4. Run the body check on that scene and its new poses (below). **They are not finished until it passes.**

## Good to know
- The Campaign screen opens at once (GA v0.35): with `?campaign` and `?preload` no map is built until one is needed (Deploy, or a mission).
- Offline: a scene works offline once it has been opened once with a connection (sw.js keeps files of this folder as they are used).
- A slow phone gets a coarser picture, not a jerky one: below about 38 frames a second the resolution steps down.
- v0.23 set what each shot may cost: `node dev/sceneperf.js` against the table in NOTES.md. Leave out what is not in the picture (`J.<part>.visible`), and shadows that fall inside a bigger one.
- The desert floor is cut finer near the wheel, and the hospital's ground near its doors: one huge piece made the shadows on it flicker in close shots.
- Things lying flat on the ground in a very close shot need the `flat` material, drawn straight after the floor; ordinary ones flicker or vanish.

## The body check (the rule since GA v0.29)
**Test only what the batch changed and what directly uses it** (the owner's rule since GA v0.30; it comes before every older line that asks for more):
- A finished scene, map or feature that was not touched is not tested, photographed or improved again.
- New poses: check those poses only. A changed scene: that scene only.
- If a real bug turns up elsewhere, fix it if it is small and safe, otherwise report it. Don't go looking for more.
- A failed test is run again alone once before anything is changed because of it.

**No new scene, shot or pose is finished until `node dev/bodycheck.js` reports 0 findings for it**, and only for it: `ONLY=butt,aside node dev/bodycheck.js poses` for new poses, `SH=water node dev/bodycheck.js opening` for a changed shot. It can look at every person on screen in "The Pipeline", "The Lunch", the whole mission (played by the bot from every checkpoint) and "Stitches",
ten times a second: hands, forearms, upper arms and held things against that person's own chest, belly, head, thighs and other arm. It works from the real joints and shapes, not from pictures. Allowed: 1.5 cm of light contact, 2 cm for sleeves and the other arm.
- Parts: `node dev/bodycheck.js opening | stitches | convoy | poses | mission`. `poses` puts every pose of `folk.js` on thin, broad, coated and plain bodies; a new pose goes into its list. `SH=water` one shot, `CPN=3,4` some checkpoints, `STEP=.1`, `V=1` every finding with its time.
- The rig helps: `arm()` (cast.js) swings the elbow round, and if needed moves the hand off the body, when the arm asked for would go through it. `exact:1`: the hand stays where it is, `free:1`: as asked for. That is a net, not a pose: a big correction looks odd.
  **Look at the picture as well**: ask for an arm that needs little or no correction.
- People in the mission are posed every frame, so there the correction found is remembered (`r.fast`). Dunn's chest is so wide that he can't fold his arms.

## Checking
**Test only what the batch changed and what directly uses it** (the owner's rule since GA v0.30; it comes before every older line that asks for more):
- A finished scene, map or feature that was not touched is not tested, photographed or improved again.
- New poses: check those poses only. A changed scene: that scene only.
- If a real bug turns up elsewhere, fix it if it is small and safe, otherwise report it. Don't go looking for more.
- A failed test is run again alone once before anything is changed because of it.

The tools, each for a batch that changed what it looks at:
- `node dev/bodycheck.js`: see above.
- `node dev/scenetest.js`: both scenes in real time, the second one ready before it is due, Pause, Resume and Skip in every shot of both, the pause in the background, Skip while loading, the Campaign screen, a missing file, saves unchanged, notches, both sizes, inside the RTS's frame.
- `node dev/sceneshots.js [folder] [moments...]`: pictures; a moment is seconds from the start, or `s3_4.5` (shot 3 of "The Lunch", 4.5 s in), `p3_4.5` ("The Pipeline"); without arguments the middle of every shot into
  `screenshots/scene-pipeline-N.png` and `scene-lunch-N.png`.
- `node dev/sleevetest.js [folder]` (older than the body check, which covers it): shot 7 of "The Lunch", every tenth of a second: nothing of the next man's arms, hands or sleeve inside his body (15 s).
- `node dev/sceneperf.js`: what each cut costs beside a late wave.

## "Stitches", the closing scene (GA v0.28)
35 seconds, 5 shots, `stitches.js`, right after the mission's cut to black and with "Watch ending" on the Campaign screen (once the mission is finished).

| Shot | s | What |
|---|---|---|
| 1 | 7 | Crowe's bare arm lies across the picture, his armour at the shoulder; Gideon's scarred hands and forearms come in from the other side, white cuffs rolled, and sew the cut. White, soft light: whose arm is whose must be clear at phone size. Crowe's arm has no scar. Nobody mentions it |
| 2 | 9 | From behind Crowe, on the bed, helmet beside him. "That all of them?" "Yeah." More blood on the coat, one cracked lens |
| 3 | 5 | Gideon looks a moment too long, then goes back to the thread |
| 4 | 8 | The lobby: the line forms again, someone mops, the woman from the desk steps over the glass |
| 5 | 6 | The bare arm stays out in front, away from the chest; the other hand comes across, pulls the sleeve down over the stitches and takes the helmet |

- Crowe's head without the helmet is `C.bareHead` (gideon.js): built for the back only. Never move a camera round to its front.
- `Gideon.face(smile, chew, grave)`: `grave` is new. The first two show only for a Gideon with `g.live=1`. "The Lunch" sets it in shot 9 alone (GA v0.29): the chewing and the half smile, one corner of the mouth.
- `node dev/stitchshots.js [folder] [s4_3.5 ...]` pictures, `node dev/stitchtest.js` Pause, Resume and Skip in every shot, "Watch ending", and that the head is only ever seen from behind.

- It is prepared during the cold room fight (`msnG().warmEnd`, `SCW`), so the black before it lasts about half a second instead of 1.4.

## Mission 1, "The Clinic" (GA v0.27, reworked in v0.28 and v0.29)
It plays after "The Lunch" and from the Campaign screen: Play (the first time with both scenes), Continue and Start over once a checkpoint is saved, Watch opening, a check mark when finished.
Four files in `campaign/r12/`, loaded only for it:

| File | What is in it |
|---|---|
| `folk.js` | the people: `fig(look)`, one mesh each; the rebels' ten looks (`REB`) and the old man, the civilians (`CIV`), Gideon, Dunn, Petrov; the poses (`P`) and what is held (`THINGS`) |
| `clinicset.js` | what changes in the building, `SETS`: `b` (the chain on Stair C, the bags on the table), `attack`, `bay` (the truck), `late` (desk, party, photo), `red` (the cold room), `dark`, `gate`, `open`, `hole`, `shut`, `whole` (Lights out). From Lights out on `BASE` is joined into one mesh a room; small fires, sparks, ash; first-aid boxes |
| `dark.js` | the light of "Lights out": every material gets a dark twin with the helmet's beam and up to four small lights in it; no lamp of the engine, no extra draw call |
| `mission.js` | the story. "who and where" at the top holds every person's place; `STAGES` is the story in order, one per checkpoint; `RB` the rebels' numbers |

Places are the plan's metres (x 0-75, z 0-42) and a floor (0-2). In `STAGES`, `yield 2` waits two seconds and `yield()=>x` waits for x.

- **Checkpoints** (`CPS`): 0 the walk, 1 the attack, 2 second floor, 3 lobby, 4 after the lobby, 5 Lights out, 6 after the hostage, 7 the cold room door. Each gives back at least its own ammunition (32 rounds at 5). Saves carry `v:2`; an older one from 5 up moves on by one.
- **Rebels**: `RB.hp` 46 (farmhand) and `hpR` 58 (rifleman): three pistol shots or one to the head. A rifleman raises the gun `RA` 0.95 s before each shot, ducks now and then (`duck`) and reloads in the open after five. They are not in the game's list of enemies (`E`).
- **Nobody ignores the player** (GA v0.30; `notice`, `alarm`): above every script, `wait`, `idle`, `walkTo` and `range`, a rebel wakes when the player is within 7 m in his sight, within 2.5 m on any side (no wall between), fires within 15 m on the same floor, or holds the helmet's light on him for .7 s within 12 m. His cue is then skipped (`onw`: what comes with it) and the story goes on. Not: those at the front doors, the hostage taker, the old man. The one at the cabinet has his back turned (`blind`); a drawn curtain hides what is behind it (`veil`). It takes him at least .8 s to do harm.
- **How they move** (the comments in `think` and below it): a rifleman changes place after one or two shots (`move`), backs away under 6 m (`away`), swings the gun under 2 m (`PO.butt`, a pipe's damage), steps aside when a civilian or a rebel is on his line (`onLine`, `aside`; he never shoots with a civilian on it), ducks only behind real cover (`hides`). A farmhand held up for a second takes another way (`detour`).
- **How many guns at once: a setting for each mission** (GA v0.31; `AIM` at the top of mission.js, read by `room`): how many living rebels may aim at the player at the same time. `all` is the mission's number, a checkpoint may have its own. Mission 1: 4, and 5 in the lobby (`{all:4,3:5}`). **`AIM=null` is no limit, and from mission 3 on there is none.** Every new mission sets its own.
- **Fairness** (GA v0.31; `GAP`, `turnOk`, `hurt`, `swing`): two different rebels never hurt the player within 0.25 s of each other, bullets and blows alike. Whoever is ready too early holds his shot or his swing until then. This stays in every mission, also in those without a limit. All harm by a rebel goes through `hurt(e, damage)`.
- The owner wants it hard (GA v0.31): the player's damage is not to be held down any more by longer pauses or fewer guns.
- **Civilians**: `DAY` (the ordinary day), `HIDE` (19 hiding spots). A bullet that meets one ends the mission; the touch help never picks a line with one on it.
- **The hostage**: `HOST`; `poseHost` keeps his head beside hers. `dev/m1test.js edge` checks her, him, waiting and walking.
- **The walk**: Gideon takes a box and leads: the player's speed, about 3 m ahead, waits and looks back when the player falls behind, never stops in a door or on a stair. People nod to him and look away from Crowe.
- **The marker**: stands on a real place (a door, the foot of a stair, a room) and jumps to the next when that is reached. Small, with metres, faint near the crosshair. In the walk only after 8 s of standing still or going the wrong way.
- **The front doors**: rebels hold them for the patients and one carries an old woman. "Go on. Get out." They leave with them and shoot only if shot at; then the fight starts.
- **The lobby**: 21 rebels in three pushes of seven, at most 10 alive. Dunn (heavy shotgun) takes the middle, Petrov (marksman rifle) a side. They get 6 to 8 of the 21 (`share()` steers it; it counts from the first push).
- **The way back**: two rebels come down Stair A, then Lights out with its seven, then the last short fights to the cold room, with an alarm, dripping, crying and far gunfire between them.
- **Lights out** waits only by `when()`: until the rebels who are awake and near, or see the player, are down (`calm`), and never more than 8 s. Whoever ran past them all is followed out of it (`tail`).
- **Lights out** (`lightsOut`, checkpoint 5): at the top of Stair A the power fails. The corridor to Stair B is blocked by the ceiling; the way is Ward 1, Gideon's room, the supply room, through holes in the walls (`FILL`, `HOLES` in clinicset.js: plain wall from the start of the mission, broken open here).
  - Seven rebels (`REB.dark`), one or two at a time at the script's pace; a shot or coming close wakes them sooner. They don't shoot while a civilian is on the line (`civLine`).
  - Six civilians: one runs across the corridor, a patient behind a curtain, hands up behind beds, white coats in the supply room. White, raised arms, still for a moment: readable in the beam within half a second.
  - Gideon's room has nobody in it: the desk lamp flickers over half a sandwich in its paper. No text and no marker there.
  - The brightness: `DARK` in mission.js (the deep blue), `DK.level(k, beam)`, the beam's edge in dark.js. Walking speed `M.sp=.54`. No music.
  - `node dev/m1dark.js [runs]` checks all of it; `node dev/darkshots.js <folder>` takes ten pictures.
- **No smoke**: every version of flat puffs under the ceiling still read as blobs, so there are small fires, sparks and drifting ash.
- **Falls**: a body lies along a stair or slides to a flat floor (`dev/m1bodies.js`).
- **The old man**: he sits out of sight behind the crates until the last four rebels are dead. Bullets never hurt him. A shot at him, or coming within 4 m, starts his moment at once; from farther away Crowe lowers the gun and walks up to him by himself in about 2 s (`node dev/m1old.js`).
- **The ending**: control ends at about 4 m, the shot comes 3 s later, 2 s more, black, "Stitches", the end card. Times are at the top of `ending()`.
- `ph` in the save says whether the player looked at the opening day photo.
- The words on screen are only the script's. Never say or show that Gideon and Crowe are related, and never show Crowe's face.

### Checking the mission
**Test only what the batch changed and what directly uses it** (the owner's rule since GA v0.30; it comes before every older line that asks for more):
- A finished scene, map or feature that was not touched is not tested, photographed or improved again.
- New poses: check those poses only. A changed scene: that scene only.
- If a real bug turns up elsewhere, fix it if it is small and safe, otherwise report it. Don't go looking for more.
- A failed test is run again alone once before anything is changed because of it.

The tools: rebels `node dev/m1react.js`; the whole mission `node dev/m1test.js bot 2` (`cps`, `edge` for checkpoints and special cases); Lights out `dev/m1dark.js`; the old man `dev/m1old.js`; walls `dev/gaptest.js`; cost `dev/m1perf.js`; pictures `dev/m1reactshots.js`, `dev/m1shots.js <folder>`, `dev/m1new.js <folder>`. The last run's pictures are in `ground-assault/screenshots/m1-*.png`.
