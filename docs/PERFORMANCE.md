# Performance: how it is measured, what costs, and what must not come back

## Measuring
- **In the browser, on any computer:** `?studio=prestanda` (`public/studio/perf.js`). Plays the same match from the same dice on a clock of its own, in four places (day, evening, rain, close up), and shows FPS without the limit of the screen, 1 % lows, time on the processor and on the graphics card (where the browser tells), draw calls, triangles, memory and loading. A result can be saved and is shown beside the next one. `&kor` starts by itself. The automatic lowering of quality is off while it measures (`g.noAuto`).
- **Without a graphics card:** `node --expose-gc --max-semi-space-size=128 tools/lab/perf.mjs [page.html]`. The match, the bodies, the bones and the shadows in ms, garbage in KB a picture, and two fingerprints. A change made only for speed must give the same fingerprints.
- **Is the match the same?** `node tools/lab/same.mjs [page.html]`.

## Where the time went (Dec 2026)
1. The grass: seven tenths of all work on the graphics card. The noise in it was worked out from scratch about forty times in every pixel.
2. The light in the picture (glow), the men, the crowd: most of the rest.
3. On the processor: the bodies of 23 men, two thirds. The match itself: a seventh.

## What holds it down
- `noiseTex` (materials.js): the corners of the noise lie in a texture, worked out once. The finest two (close to the lens) are still worked out on the spot, or they would repeat.
- What has faded out with distance in the grass is not worked out. `uFine` is the smallest pixel on the grass and the same for all of them: only behind a question about *that* may a texture with smaller sizes be read.
- No `textureLod`, no `textureGrad` and no surface to draw on beside the canvas: some phone drivers have fallen over on such things. A test says so.
- What is solid is drawn from the lens outwards, the sky last. The grass comes first all the same, because the shadows are laid straight on it.
- The crowd lies in blocks (`fanBlocks`). Only those in the picture are drawn, front rows first.
- The numbers of one man go over in two calls (`RBOWN`, `rbOwn`), the lit boards in two drawings (`boardSets`).
- All shaders are asked for at once when a match starts (`g3Prog(..., 1)`), also those first needed when somebody scores.
- `shapes.js`: a man, his place in the match and his body have all their fields from the start. **A new field on `p`, `p.e` or `p.g3` goes in there too** (perf.test.mjs fails if somebody has other fields than the rest).
- `g3Rig` has two sets of matrices for every man that take turns. Whoever wants to keep a rig longer than to the next picture has to copy it.
- Fast screens: a computer, or a phone set to High, draws every picture on a screen up to 144 Hz as long as it keeps up (`g3Full`).

## The match and the pictures
The match always goes in steps of 1/60 s (`queueMatchTime`, `takeMatchStep`), whatever the screen does, and nothing in it reads what the drawing has worked out. Below 10 pictures a second it goes slower instead of jumping.

## What does not exist here
No shadow map (shadows are worked out), no physically based materials, no volumetric light, no depth of field and no "Ultra": the choices are Auto, High and Smooth.
