# The match engine: how it hangs together, and where the work stands

Read this first when the work on the match is taken up again. The code is in `src` (see `src/README.md`) and is built into `public/index.html` with `node scripts/build.mjs`; never write in the built page; names with `e2` are the simulation, `g3` the drawing.

## One step (1/60 s of match time)

`e2Tick(dt)` adds up time (match time runs E2C.SPD = 1.22 times the clock) and takes whole steps. The picture is drawn between two steps (`e2Mark`, `e2Show`).
Nothing in a step may depend on the frame rate or on what is drawn (test: "1x through 8x advance identical physics").

| Order | Function | What it does |
|---|---|---|
| 1 | `e2Step` | timers of poses and men, dead balls (`e2Dead`), things planned for later (`e2Later`) |
| 2 | `e2Think` | ten times a second `e2Targets` gives everybody somewhere to be; your input (`e2Ctl`); the man on the ball decides (`e2Decide` -> `e2Calm` -> `e2Act`); challenges start (`e2Tackles`) |
| 3 | `e2Move` | speed, acceleration, turning, stride phase; then bodies (`e2Contacts`), stepping round the ball (`e2StepRound`), shoulder duels (`e2Duel`) |
| 4 | `e2Dribble` | the man on the ball: see The boot and the ball |
| 5 | `e2Launch` | a kick whose wind-up is over: the ball leaves when the boot is there |
| 6 | `e2Ball` | gravity, drag, bend, skid, roll, bounce |
| 7 | `e2TkRun` | tackling boots against ball and legs, swept |
| 8 | `e2Loose` | who takes, cuts out, heads or volleys a free ball (`e2Take`) |
| 9 | `e2Keeper`, `e2Lines` | saves; posts, goals, out of play |

Drawing: `g3Pose` chooses clip and layers from the state, `mvPlan`/`mvRun` make the stride from speed and phase, `g3Rig` places the bones and locks the feet
(`mvS`, `mvG`), and brings boots, head and hands to the points the simulation uses (`J.carry`, `p.air`, `o.hand`).

## What decides (nothing here draws an outcome)

| Situation | Function | Decided by |
|---|---|---|
| Tackle | `e2TkStart`, `e2TkRun`, `e2TkBall`, `e2TkMan` | what the boot meets first, speed, angle, balance |
| Shoulder to shoulder | `e2Duel` | strength, who moves into whom, which foot is down |
| First touch, interception, block | `e2Take` | speed of the ball against what he can take at that stretch |
| Pass and shot error | `e2Strike` | run against direction, pace, cut, pressure, moving ball, weaker foot; skill sets the size. About a third is human error |
| Save | `e2GkCan` | reaction (sight, deflection, wrong foot), arms, push-off, height, pace |
| Penalty | `e2PenDive` | the side is a guess, the save is reach |
| In the air | `e2Aerial` | place, height, run, body in front, your timing |
| Trick | `e2SkillFool` | where the defender has his weight, distance, skills |
| Woodwork | `e2Lines` | where on the round post it hits |

Luck that is left on purpose: small aiming errors (`e2rn`), what the computer chooses to do between near-equal options, which way a keeper goes at a penalty, words and gestures.

## Football

`e2Shape` (block with weight, line that reads the man on the ball), `e2Targets` (press, cover, marking near goal, counter-press), `e2Runs`, `e2Check`, `e2Overlap`,
`e2Support` (off the ball), `e2Decide` (values of pass, dribble, shot), `e2Tempo` (hurry 0-1 from score, clock, coach, tiredness, a won ball and a slow wave).

## Tools

- `node tools/lab/lab.mjs [html] moves|match` feet and contacts; `node tools/lab/football.mjs [html]` what kind of football it is.
- Training pitch: mod menu on a test build with `?dev`. Twenty situations with the same luck every time, slow motion, and layers: Numbers, Contacts, States, Football.
- The baseline of this overhaul is the git tag `baseline-overhaul` (5d5c83c).

## Log of the overhaul (branch `matchmotor`)

1. Keeper, shots, passes, headers and tricks decided by the situation.
2. Football: tempo, marking near goal, men save their legs, passes backwards.
3. Training pitch: twenty situations, layers.
4. Finishes that bend, woodwork from geometry, sounds from contacts.
5. The keeper reads the bend (he dived past the ball before; seen on film, not by any test).
6. The camera has weight: 99th percentile of its acceleration 184/140 -> 98/109 m/s2, ball always in the picture.

Cost of a step per picture (median / 95 %): 0.110 / 0.415 ms before, 0.105 / 0.358 ms after.

## Known and open

- Full sprint and a sharp turn: the ball can change direction a moment before the boot is there.
- A stretch for a wide ball is hard to see. Goalkeeper on the ground: getting up is one clip.
- Football numbers barely moved from the baseline: length of spells (7.7 s) and changes of side (7.5 a minute) are still those of an arcade game.
- The situation `count` can differ slightly the first time it is run after another one.
- `managers.test.mjs` "a new manager" and the career test "he chooses one thing" fail now and then; neither uses the match engine.
- Not seen on film: replays and online play of headers and saves. Not measured: Xbox, phones after this work. Sounds have not been listened to.

## Defenders who back off (branch `forsvar-backa`)

`e2Jockey` steers the nearest man when he stands in front of someone who runs at him: closes quickly, then gives ground at the other man's pace 2-3 m off and half a step inside,
nearer the closer he is to his own goal. He goes in when the ball is away from the boot, or when he has waited (sooner with cover behind). Backwards tops out at 4.3 m/s; outpaced he turns and runs (`e2JockeyRun`).
`e.fb`: this man backs with his face to the ball (set by `e2Jockey` and, for a short way back, by `e2Shape`). Drawing: low, half turned stance `st.sk` in `mvPlan`.
Computer v computer, dribbler running at a set defender: charges 58 % -> 32 % of the time, backs 28 % -> 44 %, median distance 2.5 -> 3.8 m. Goals 3.1 -> 3.3 (40 matches, noise about 0.4).

## When a side presses, and when it waits (branch `pressa-ratt`)

`e2Engage` decides ten times a second whether the side without the ball goes for it. `e2EngageLine`: the height where it starts (45 m from the goal of the side in possession for a plain side,
lower with a pressing manager or when behind, higher for one that defends). Below it they wait in the block (role `wait`: the nearest stands 8-10 m off, in the way of the pass inside) until a trigger:
poor touch (1), pass backwards (2), a man by the side line (3), somebody who dwells on it (4), a long spell (5). Then 3-5 s of pressing and about 5 s of rest. Just after losing it: a short hunt.
Nobody runs after a pass that will get there first unless they are pressing.
Patient passer among his own backs (`side in own third`): nearest opponent 2.8 -> 11 m on average, within 4 m 63 % -> 13 % of the time; against `att` with `pr:.7` still 62 %.

The numbers behind all this lie in one table and can be tuned in Gameplay Studio: see `docs/GAMEPLAY-STUDIO.md`. `node tools/lab/same.mjs` says whether the match is still the same match.

## Scene studio (`public/studio/scenes.js`)

Open the game with `?studio=scener` after the address. Fetched only then. Men with paths and movements, cameras, ball and effects on a time line, drawn by the match engine.
A scene leaves it as `TKS1 {json}`: metres on the pitch (x 0-68, z 0-105), seconds. `men[].path` places `{t,x,z,f}` (f: which way he faces when he stands), `men[].acts` movements `{t,k,s}` (names in `MV`),
`cams[]` `{t,e,a,v}` eye, target, field of view (`m` glides there, otherwise a cut; `fl` goes with man number fl, with `tr` it stands still and turns after him; `sh` 1-3 held in the hand), `ball[]`, `fx[]`, `note` what it is for.
The shared part lives in the game as `SCN` (index.html): `check` cleans a scene from outside, `at`/`actAt`/`yawOf`/`evalCam` are pure functions of time.
`SCN.SL` are the places in the game (`slot`). To give the game a scene for good: put the JSON after `TKS1` in `SCN.GAME` under its slot. A maker's own scenes (`u`) lie in his browser under `tk-studio-use` and go first.
Played by: `SCN.start/step/stop/cam` in a match (his moments in `e2Mom`, goals of side 0 in `e2Dead`), `scPlay` for the signing and the cup, and for the walk-out only the cameras (`g3Intro`).
Authored at the left line (moments) and in the corner x 68, z 105 (goals); turned over for the other side. Never online. A scene that ends hands over to what would have come anyway (kick-off, replay).
One film for every screen: a tall one shows the middle of the wide picture. `st` is the stage: '' the pitch, 'wall' the sponsors' board, 'cup' the gathering.
In the engine: `M.real` (match-sized men although `M.hq`), `p.cl`/`p.clA`/`p.clT` (which recording, arms only, how far into it).

## Throw-ins and the opponent's defence (29 Dec)
- `e2ThrowR` / `e2ThrowV`: a throw has a reach (17–24 m, keeper 33) and a flat flight. Targets outside the reach are not offered.
- `E.thr` / `e2Threat`: a side remembers who shoots and scores. In `e2Targets` the most feared man gets a shadow goal side of him; `e2Hard` decides how early.
- `e2Shape`: midfielders the ball has gone past, and backs with the ball coming at them, run home.
- Career difficulty `hardD`: top .95, second .8, lower .65. National team .75, knock-out .9.

## Space, shape and natures (30 Dec)
- `tools/lab/shape.mjs` + `shape.py` compare how our sides move with real tracking data. The data itself is never committed.
- Against it our sides stood too deep and too stretched. In `e2Shape` the block now stands higher in both phases, is shorter without the ball and follows it sideways sooner. Players still sprint far more than real ones; that is the tempo of the game and left as it is.
- `src/match/ai/SpaceMap.mjs`: a 12 by 18 grid of who gets where first, new five times a second. `e2Pockets` (those without a task find the hole near their place), `e2Runs` (room behind the line) and `e2Holes` (the free man where it hurts gets somebody near him) read it.
- `src/gameplay/personality.js`: five natures from a man's numbers and name. `e2Lean` tips close decisions in `e2Decide`; never for the man you steer.

## The boot and the ball

`src/match/gameplay/Dribbling.mjs`. Between two touches the ball rolls freely; `ballContact` gives it speed only at a touch, and never moves it. Each touch has a plan (`e.oc`): the boot (`s2`), the step (`k`, `at`), the time (`tc`).

1. `foreseeRunner` says where he will be, by the same rule that moves him (`steerVelocity` in PlayerPhysics), with the stick as it is being turned (`e.wr`).
2. If the ball will not be where the boot expects it (`notice`), will be behind him (`early`) or he is stopping, a new plan is made: `nextBoot` finds the first boot that can be there. His steps (`o.ph`) are led to that moment, never faster than `rush`.
3. At the touch the next one is planned first, then `aimTouch` gives the ball the speed that takes it there. More than `around` degrees round takes two touches or more. It is never sent closer to him than `clear` on the way. A hard change of direction keeps the boot on the ball for up to `guide` seconds.
4. `showTouch` tells the drawing: `p.tap` (which boot, how much of it), `p.surf` (1 inside, -1 outside, 2 laces, 3 sole), `p.tcx/tcy` (where they meet, from his body), `p.tcn` (the way it is pushed), `p.look` (the way his body faces, `e2Look`). The same numbers go with replays and online.
5. `g3BallFoot` (animations/actions.js) places the boot with that side against the ball; `mvRig` solves the leg to it last of all.

Shielding and the last tenth of a second before a pass or a shot still lead the ball with `e2Lead`.

### Tricks

`src/match/gameplay/Skills.mjs`. A trick is a list of things the boots do (`SKILL_BOOK`): a touch (`with`, `to`), or a boot on a way of its own through the air (`way`). `skillStep` runs it, `skillWish` is how he moves, `skillFace` how he turns; the way out is an ordinary touch, so the dribbling goes on from there. `p.dip` is the shoulder that goes down, `p.surf` 4 a boot in the air.
`readStick` reads the right stick from the way he faces, as EA FC and eFootball do: flick to a side body feint, roll from forward step-over, hold ball roll, back drag back, half a circle behind him elastico (feint and go below five stars), three quarters roulette, back or forward and then a side the two turns, LB and a side La Croqueta, sprint and forward a long touch (`e2KnockOn`). The Skill button on a phone and Skill with the direction keys go through the same function. Shoot and then Pass is a fake shot. `C.press` is then `c:trick:side`, also online.
Stars: `skillStars` from dribbling. A trick he has not learned becomes the nearest one he has (`skillFor`).
Shielding is as before: by itself when he is slow with a man near him (`e2Duel`), with the ball led by `e2Lead`. LT only slows him down.
`node tools/lab/tricks.mjs [page]` measures all of them, `skills.test.mjs` keeps it. Not there: nutmeg, rainbow, heel tricks and juggling.

### The legs

A believable leg comes before a perfect contact. `legStrain` (Dribbling.mjs) says how hard a place is for a boot; `nextBoot` takes the boot for which the ball will lie well, `easySide` uses the sole when the right side of the boot cannot get there, a boot lets go when his body has come round too far, and he takes one extra step when the ball lies where neither leg goes. `e2Look` turns his hips towards a ball that is out to his side.
In the drawing (`recorded.js`): `legRoom` keeps the ankle where a leg can be (never straight, across the body only in front of the other leg, room for the other foot), the weight of the ball on the leg fades when the place is out of reach, the pelvis sinks, shifts and turns towards the ball, `kneeLimit` keeps the hinge pointing between in and out, `ankleLimit` the foot against the shin and the toes above the grass.
The limits are in `public/studio/gameplay/anatomy.js`. `node tools/lab/legs.mjs [page]` measures all situations, `ball-contact.test.mjs` keeps them. Before (30 Dec 2026): a joint more than 6 degrees outside in 7-50 % of the steps. After: under 1 %.

`node tools/lab/touch.mjs [page]` measures it with the drawn boots, `ball-contact.test.mjs` keeps it. Before and after (30 Dec 2026), share of all changes of the ball's speed with no boot within 9 cm: run and turn 90: 37 % -> 0, stop: 81 % -> 0, zigzag 55 % -> 0. Time to turn unchanged.

## Performance
How it is measured, what costs and what must not come back: docs/PERFORMANCE.md. On any computer: `?studio=prestanda`.

## The half turn and the lean

`src/animations/half.js`: a man without the ball who turns back at speed gets one recorded movement for the whole body (clips `rvA` and `rvB` in `moves08.bin`, two times out of three the quick one; mirrored when that is more like the way his legs are). How far into it he is follows his speed along the way he came from, so the match moves him exactly as before and the picture rate does not matter. On the ball his touches decide where the boots go, and the turn is not used.
The lean when he sets off and brakes is in `recorded.js` (`st.aD`), its numbers in the group `anim` of `Tuning.mjs`, and in Gameplay Studio under Animation.

The clips are Mixamo's Running Turn 180 and Change Direction, baked by `scripts/mixamo/turn.py`. The FBX files may not be handed on and never go into the repo.

## Blabber: the other clubs

`src/career/worldfeed.js` writes two to four posts after each round about other clubs, out of results, tables and scorers that are already there (`worldposts.js` has the words). `C.fw` is who he follows: the club of his childhood from the start, three at most. Every condition in front of a line is worked out in `wfIs`; a test reads the posts back against the real results. More lines for the old accounts: `moreposts.js`, `talkposts.js`. New lines go last in a row, because saves remember which ones have been used by number.
