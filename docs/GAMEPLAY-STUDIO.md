# Gameplay Studio

A tool for tuning how the match plays, without touching the code. Open the game with `?studio=gameplay` after the address (or `?studio` and choose Gameplay). It is only fetched then: the game itself holds the numbers and a few hooks for the training pitch, nothing else.

## The numbers

- `src/match/core/Tuning.mjs`: every number with what it is from the start (`gameplayDefaults`), by group. The engine reads them from `GP` (`src/gameplay/tuning.js`); the modules in `src/match` get them as an argument.
- `src/gameplay/gameplay.json`: the profile the game is built with. Empty `values` is the standard game. To give the game another feel, replace this file with the one from "Exportera för spelet" and run `node scripts/build.mjs`.
- `public/studio/gameplay/params.js`: name, unit, limits and explanation for each number, in the order the studio shows them. `NOT` says what the engine does not have.

A new number: move it from the code to the table, add a line in `params.js`, and see to it that a situation in `gameplay-studio.test.mjs` shows that it does something. Run `node tools/lab/same.mjs` before and after: the fingerprints must be the same.

File format: `{schema:"tekkers-gameplay", v:1, name, values:{"move.scale":1.05}}`. Unknown names and broken values are left out, numbers are kept inside their limits. Raise `VERSION` in `profiles.js` and add a step in `migrate` when a name changes meaning.

## The bench (`bench.js`)

Runs a situation on the game's own match (`labAPI` in `src/ui/testmenu.js`). One step is 1/60 s of match time. Every step the input is written down, so a run can be played again exactly: same start, same luck (`seed`), same buttons. `start()` clears everything a run can leave behind; when something new is remembered on `M`, `E` or a player and a test says two runs differ, that is where to look.

Hooks in the game, all on `M.lab` and dead without it: `clock` (when steps are taken), `pre`/`post` (round each step), `skip` (draw fewer pictures), `eye` (camera), `draw` (layers), `clk` (the clock behind held buttons, `inNow`), `def` and `seed`.

## Picture rate

The simulation is the same at every picture rate when the buttons are the same step by step (test: "the picture rate changes nothing"). What does differ on a real screen is how often the stick is read: once per picture. The tab Bildfrekvens shows both.

## Ball contact

`contact.js` measures the drawn boots against the ball: distance to its surface, changes of speed without a boot, a boot through the ball, the standing foot. The layer "Bollkontakt" shows it in the picture (pink: the boot on the ball, green: the standing one, dots: touches, yellow ones came early), the tab Bollkontakt measures the last run for one profile or two (`B.contact`). `tools/lab/touch.mjs` uses the same file.

## More tools in the studio

`public/studio.js` holds the list `TOOLS`. A tool is a file in `public/studio/` that is given the game's `api`, with `nav()` for its top bar and `bind(element, leave)` for going to another tool.
