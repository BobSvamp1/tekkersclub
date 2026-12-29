# The code of the game

`public/index.html` is what the players load. **It is built, never written by hand.** Write in `src`, then:

```
node scripts/build.mjs           # puts src together into public/index.html
node scripts/build.mjs --check   # is the page what src gives? (a test does this too)
node scripts/build.mjs --adopt   # somebody changed public/index.html by hand: take it back into src
```

Commit both `src` and `public/index.html`. Cloudflare publishes `public` as it is and builds nothing.

| Folder | What is there |
|---|---|
| `core` | small helpers, countries, clubs and players, the rules for cards and chemistry, the save, start-up |
| `graphics` | the 3D: `lighting`, `grass`, `materials` (the shaders), `stadium`, `crowd`, `sky`, `shadows`, `men` (the bodies), `camera`, `renderer`, `frame` (one picture) |
| `animations` | how they move: `stride`, `actions`, `pose`, `recorded` (motion capture), `skeleton`, `scenes` (from the studio) |
| `gameplay` | the match: `step`, `ball`, `movement`, `duels`, `positioning`, `offball`, `decisions`, `dribbling`, `firsttouch`, `tackling`, `shooting`, `goalkeeper`, `restarts` and so on |
| `match` | the parts of the match that are real modules with their own tests (see its README) |
| `controls` | touch, keyboard and gamepad, and the man you steer |
| `career` | the player career: the world, the week, transfers, the national team, managers, its screens |
| `database` | custom databases, zip files, packs, the editor |
| `club` | the card game: packs, squad, market, seasons, draft, challenges, friends league |
| `online` | account, friends, live matches, the shared market, notifications |
| `ui` | badges, faces, cards, screens, settings, the match HUD; `ui/css` is the look |
| `audio` | all sound |
| `worker.js`, `econ.js`, `push.js`, `names.js` | the server |

`page.html` holds the HTML and the order of the files (`@@ graphics/grass.js`). A new file has to be named there, or the build says so.

## Good to know
- The files share one scope, as they did in one file. A `const` has to stand in a file that comes before the first use of it at start-up; functions can be called from anywhere. The build stops if the same function name is used twice.
- `career` and `database` have a scope of their own. It opens in `career/open.js` and closes at the end of `career/actions.js`, so those two are not whole on their own.
- The grass is GLSL in `graphics/grass.js`, put into the shader `G3FS` in `graphics/materials.js`.
- After a merge: if `public/index.html` is in conflict, settle the conflicts in `src` and run `node scripts/build.mjs --force`. If the other branch only changed `public/index.html`, take its version of that file, run `--adopt`, then build. The branch has to come from a version with file marks (`/* @file … */`).
