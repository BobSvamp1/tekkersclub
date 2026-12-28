# From dice to situations: how outcomes are decided on the pitch

Principle: what a player does decides what happens. No outcome is drawn first and then animated.

## What the sources say

- Madden NFL 25 (EA, "BOOM Tech"): three stages. Before the hit animation leads, at the hit physics decides from speed, mass and balance, after it an
  animation is chosen that fits what physics said (stumble, fall, recovery). Aim: fewer predetermined results. https://www.ea.com/technology/news/boom-tech-ea-sports-madden-nfl-25
- Fixed time step (Gaffer on Games, "Fix Your Timestep"): the same steps give the same result; drawing happens in between. We already step 1/60 s.
  Floating point is repeatable on one machine; between browsers it is not guaranteed. Our online mode has one host that simulates, so that is enough.
- Continuous collision (Unity manual, sweep-based CCD): fast things must be tested along the way they move, not only where they end up. A boot covers
  15-20 cm in a step and a ball is 22 cm wide, so a test per step misses.
- IFAB Law 12: careless (foul), reckless (yellow), excessive force (red). The referee judges manner and contact.
- Coaching (Human Kinetics, block tackle): low centre of gravity, and the foot goes through the ball, not to it.

## Our model: a hybrid

No ragdoll. 22 men are points with speed, weight and stride; only the parts that decide something get a shape, and only while it matters:

| Thing | Shape | When |
|---|---|---|
| Tackling boot | point swept along its line, radius with the ball 27 cm | 0.2-0.5 s per challenge |
| Legs of the men near it | two points that follow the stride, 19 cm | within 2.4 m of a challenge |
| Ball | point with speed, spin and height | always |

Order of one challenge: decision (what he sees) -> boot out along a line (reach, speed and correction from def) -> first thing it meets (swept test) ->
ball gets speed from the boot, or the leg takes a blow -> balance decides wobble, stumble or fall -> referee looks at what was hit first and how hard ->
the ball belongs to nobody until somebody has it. The drawing brings the boot to the point the simulation uses.

Luck: one small error of the aim (sigma about 1-3 degrees). Tests: same situation, 12 different draws, at least 11 alike.

## Where dice decided, and where we are

| Area | Before | State |
|---|---|---|
| Tackles | win/lose drawn at 1.5 m, possession handed over, fouls drawn | done |
| Shoulder duels | drawn, weighted by strength | done: strength, momentum into each other, which foot is on the ground |
| Turning with the ball | ball led round him | done: straight between touches, a boot at each change |
| Taking the ball down, interceptions, blocks (`e2Loose`, `e2Take`) | drawn from relative speed and skill | done: see below |
| Goalkeeper (`e2Plan`) | save or goal drawn when the shot leaves the foot | done (`e2GkCan`): reaction, arms, push-off against the real path of the ball, bend included (`e2GkX`) |
| Aerial duels (`e2Aerial`) | drawn among those near | done: who is highest in the right place at the right time |
| Passes and shots (`e2Launch`, `e2ShotStart`) | error of direction drawn | done (`e2Strike`): error from body angle, balance, speed, pressure and foot; about a third is left as human error |
| Tricks (`e2SkillRes`) | success drawn | done (`e2SkillFool`): where the defender's weight is |

## Measured (24 computer matches, per match)

Before -> after: goals 3.1 -> 3.3, shots 10.8 -> 9.2, fouls 7.8 -> 8.3, passes 103 -> 87 (more scrambles and more time on the ball).
Per match about 54 challenges: ball only 22, man only 12, ball then man 10, nothing 10.

## Taking the ball

Every man has a speed he can take (`e2Take`): 15.5-25.5 m/s for a pass from his own side by dribbling, 13-23 m/s against the other side by defending. It shrinks at a
stretch, in the air, at full pace, with a man on him, and when he has only just seen the ball. Below that he has it, and the closer to the limit the further it gets
away from him. Above it the ball comes off him, the way it goes given by where it hit him. A shot is stopped only by a body or a leg that is really in its way.

Measured per computer match: passes from his own side that were not taken cleanly (headers included) 30 % -> 9 %, interceptions that only deflect 47 % -> 33 %.
Goals 2.7, shots 9.8, passes 87 (82 % arrive), fouls 8.9.

## Keeper, passes, shots, headers and tricks

Measured per computer match (20 matches; the noise is about half a goal): goals 2.9, shots 9.7, saves 2.5, passes 90 (80 % arrive), fouls 8.2. The better side won 15 of 20.
Shooter 80 against keeper 80: 11-14 m into the corner 75-100 % goals, 18 m placed into the corner about 65-75 %, 25 m 0-15 %, straight at him 0 %.
Keeper 60 instead of 92 on the same 18 m shot: 90 % against 20 % goals.
