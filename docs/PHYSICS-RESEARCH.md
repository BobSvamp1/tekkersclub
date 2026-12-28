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
| Taking the ball down, interceptions, blocks (`e2Loose`) | drawn from relative speed and skill | next |
| Goalkeeper (`e2Plan`) | save or goal drawn when the shot leaves the foot | after that: reach, reaction time, hands against the path of the ball |
| Aerial duels (`e2Aerial`) | drawn among those near | then: who is highest in the right place at the right time |
| Passes and shots (`e2Launch`, `e2ShotStart`) | error of direction drawn | then: error from body angle, balance, speed and foot; a small rest of luck |
| Tricks (`e2SkillRes`) | success drawn | last: where the defender's weight is |

## Measured (24 computer matches, per match)

Before -> after: goals 3.1 -> 3.3, shots 10.8 -> 9.2, fouls 7.8 -> 8.3, passes 103 -> 87 (more scrambles and more time on the ball).
Per match about 54 challenges: ball only 22, man only 12, ball then man 10, nothing 10.
