# Gameplay research, December 2026

What we read, what is verified by a source, what is only our own idea, and what became of it. No code or assets were copied from anywhere.

## Verified by sources

| Finding | Source | In Tekkers Club |
|---|---|---|
| Transitions can be handled after the pose is made, by letting the difference die out (inertialization), instead of blending two clips | Bollo, GDC 2018, https://gdcvault.com/play/1025165 | Had it already |
| Feet should be locked and the step phase matched between clips | Bollo, SIGGRAPH 2017, https://history.siggraph.org/wp-content/uploads/2022/09/2017-Talks-Bollo_High-Performance-Animation-in-Gears-of-War-4.pdf ; Ubisoft La Forge, https://montreal.ubisoft.com/?p=22999 | Had it, improved |
| Motion matching needs a lot of recorded motion and memory | Ubisoft La Forge, https://www.ubisoft.com/en-us/studio/laforge/news/6xXL85Q3bF2vEj76xmnmIu/introducing-learned-motion-matching | Rejected: we have 65 short clips in 394 KB |
| Players prefer a quick answer to a prettier, slower turn | Normoyle and Jorg, https://core.ac.uk/download/76389183.pdf | Rule for all changes: the first answer comes within one or two pictures |
| Maximal acceleration falls in a straight line with speed (A0 about 8.3-8.7 m/s2, S0 about 9.2-9.5 m/s) | Scientific Reports 2022, https://pmc.ncbi.nlm.nih.gov/articles/PMC9649751 | New acceleration in e2Move (stronger than life, so that it is quick to play) |
| First touch depends on pace and height of the ball, sprinting, sharp turns and pressure, not luck | EA on FIFA 13, https://www.ea.com/en-gb/news/ea-sports-fifa-13-backpage | Sprint and turn added |
| Dribbling speed follows how far the stick is pushed | FIFA 12 preview, https://godisageek.com/2011/06/fifa-12-hands-on-impressions/ | The stick had two speeds, now it is continuous |
| Ball as an object of its own, body weight against the ball | Konami on PES 2014, https://www.godisageek.com/2013/06/pes-2014-screens-revealed-features-breakdown | Skid, roll, spin, bounce |
| Open engine: grass friction, spin from the ground, bounce .62, drag, Magnus | Gameplay Football / Google Research Football (Apache 2.0), https://github.com/google-research/football | Read to understand, not copied |
| Time to intercept: keep the present velocity for the reaction time, then run at full speed | Spearman model as in https://github.com/Friends-of-Tracking-Data-FoTD/LaurieOnTracking | Tried for passing decisions, made them worse, taken out again |

## Our own ideas, checked only in our own measurements

- The back line drops when the man on the ball is free and steps up when he is pressed.
- Hunting the ball for a few seconds after losing it, longer for coaches who press.
- The shoulders start a big turn before the legs have stopped, and the ball goes round the player in an arc.
- Values for skidding on wet and snowy grass.

## How to measure

`node tools/lab/lab.mjs [html] [moves|match]`, and the training pitch in the test menu of the game (twelve situations, slow motion, close-up, numbers).
