# Custom databases and packs

A custom database is a football world that a career can start from: countries, clubs, players and how they look. Packs add pictures: portraits, badges and logos, kits and sponsors.
This file is the full description of the formats, so that other programs can make files the game reads without any change to the game. Database format version 3, pack format version 1. Files in database versions 1 and 2 are still read, see the end. Code: `public/index.html`, blocks "custom databases" and "packs". Tests: `database.test.mjs`. Ready-made files to look at: `examples/`.

Tekkers Club ships only with its own made-up clubs, leagues and players. People who make or import a file are responsible for having the right to what is in it. The game has no place for sharing databases or packs.

## Quick start

1. Copy `examples/Database-example.json` and change it. With `"base": "official"` only what differs from the game's own world has to be in the file.
2. Name pictures after the id they belong to (`p10001.png`, `c121.png`) and zip them. That is a pack.
3. In the game: Career, Database editor, Import a file. The game shows what is in the file before anything is saved.
4. Start a career with it.

| File | What it is |
|---|---|
| `examples/Database-example.json` | Short database: 3 clubs, 1 league, 5 players, with looks |
| `examples/Structure-example.json` | A world of its own: Norway with three divisions of 12, 10 and 8 clubs, Wales with one league of 6 that meet four times, Iceland with one league of 16 and no cup |
| `examples/Facepack-example.zip` | Portraits, one of them tied to its player by the manifest |
| `examples/Logopack-example.zip` | Badges, league and cup logos |
| `examples/Kitpack-example.zip` | Shirt pictures, a sponsor and `kits.json`, without a manifest |
| `examples/Complete-example.zip` | The database and all pictures in one file |
| `examples/Exported-by-the-game.zip` | The same thing after import, written by the game itself: a whole database with all 150 clubs |
| `examples/Managers-example.json` | Short database with three managers: one with everything, one without a club, one with nothing but a name and a club |
| `examples/kit-template.png` | Where things end up on the shirt |
| `examples/old/` | The same kind of files in version 1, for testing the conversion |

# The database

JSON in UTF-8, at most 24 MB. Any file name ending in `.json`. The game names exports `something.tekkers.json`.

```json
{
  "format": "tekkers-database",
  "version": 3,
  "id": "db-1a2b3c4d5e",
  "name": "My database",
  "rev": 3,
  "created": 1798366167000,
  "updated": 1798366999000,
  "countries": [
    { "id": "n5", "nation": "Sweden", "name": "Sweden", "league": "Nordliga", "cup": "Midnight Cup",
      "divisions": [
        { "id": "n5d1", "name": "Premier", "level": 72, "meetings": 2 },
        { "id": "n5d2", "name": "Second", "level": 62, "promoted": 2, "meetings": 2 }
      ] }
  ],
  "clubs": [
    { "id": "c121", "name": "IFK Storsjö", "short": "STO", "division": "n5d1",
      "color1": "#1e40af", "color2": "#fde047", "crest": "Storsjö",
      "badge": "068f8d82c820542ea2a98aa2dbd1f047",
      "strength": 69.6, "formation": "442" }
  ],
  "players": [
    { "id": "p2404", "club": "c121", "first": "Brayan", "last": "Ospina", "nation": "Colombia",
      "position": "CB", "age": 23, "overall": 74.1, "potential": 80.2,
      "stats": [54, 35, 59, 47, 75, 72], "face": 396, "contract": 2, "foot": "L",
      "look": { "hair": "buzz-fade", "height": 188, "weight": 82 } }
  ],
  "managers": [
    { "id": "m1", "first": "Torbjörn", "last": "Ahlmark", "nation": "Sweden", "born": "1971-05-03",
      "club": "c121", "contract": 2, "formation": "3-4-3", "experience": 17, "reputation": 74,
      "style": { "attacking": 78, "pressing": 88, "youth": 82 } }
  ],
  "assets": {
    "068f8d82c820542ea2a98aa2dbd1f047": { "type": "image/webp", "data": "base64…" }
  },
  "checksum": { "core": "sha-256, hex", "look": "sha-256, hex" }
}
```

`id`, `rev`, `created`, `updated`, `managers`, `assets` and `checksum` may be left out.

The smallest database is one country with one division of four clubs with 16 players each. The largest has 24 countries, 600 clubs and 18,000 players. The official database has five countries with three divisions of ten clubs, and that is only an example of a shape.

## A short database

With `"base": "official"` the file is laid over the game's own world.

- A country, division, club or player whose `id` is in the official world is changed, and only in the fields that are written.
- Anything with a new `id` is added and needs all required fields. That goes for countries, divisions, clubs and players. A new division is written last in its country.
- `"remove": ["p2420", "c130", "n5d3", "n1"]` takes things out: players, clubs, divisions or countries. A country takes its divisions along, a division its clubs, and a club its players.
- `managers` works the same as in a whole file. The official world has none of its own, so a short file only lists the ones you want. All other clubs get somebody made up.
- `promoted` and `meetings` are worked out again from the new numbers of clubs, unless they are in the file.
- A new `overall` without `stats` moves the player's attributes by the same amount.

Ids in the official world: countries `n1` England, `n2` Spain, `n3` Italy, `n4` Germany, `n5` Sweden. Divisions `n1d1` to `n5d3`, 1 at the top. Clubs `c1` to `c150`, 30 per country and 10 per division in that order (`c1` to `c10` is `n1d1`, `c121` to `c130` is `n5d1`). Players `p1` to `p3000`, 20 per club in the same order (`c121` has `p2401` to `p2420`). For players of your own, `p10001` and up is a good place to start. Export the official world from the editor (New database, More, Export) for a file with everything in it.

## Fields

| Field | Rule |
|---|---|
| `name` | Name of the database, up to 32 characters |
| `countries` | 1 to 24. The order is the order in the game |

### Countries

| Field | Rule |
|---|---|
| `id` | `n` and 1 to 3 digits |
| `nation` | Which flag: a name from the list of nations below. Left out: `name` is tried |
| `name`, `league` | Up to 24 and 20 characters. A division is called `league` and its own name, such as Nordliga Premier |
| `cup` | Name of the cup, up to 28 characters. Left out: the country's name and Cup. `false`: no cup |
| `divisions` | 1 to 8, from the top down |

### Divisions

| Field | Rule |
|---|---|
| `id` | The country's id, `d` and 1 or 2 digits |
| `name` | Up to 24 characters |
| number of clubs | 4 to 24, odd numbers too. It is counted from the clubs that say they play there |
| `level` | 30 to 95: the strength that clubs in this division are pulled towards over the years. Left out: the average strength of its clubs |
| `promoted` | 0 to 12: how many clubs go up from this division to the parent division (by default the preceding division). **As many come down**, so every division keeps its size. 0 means that nobody goes up or down there. The top division has none. Left out: about a fifth of the smaller of the two divisions, 1 to 3. At least one club in each division has to stay |
| `upTo` | Optional id of an earlier division in the same country. Multiple divisions may share a parent. Omit for a linear pyramid. |
| `meetings` | 1 to 6: how many times everybody meets everybody. Left out: 2, and more where there are fewer than seven clubs. A season can have 46 rounds at most |

### Clubs

| Field | Rule |
|---|---|
| `id` | `c` and 1 to 5 digits |
| `name`, `short` | Up to 28 and 3 characters. Without `short` the first three letters are used |
| `division` | Id of a division |
| `preferredGroup` | Optional regional division id in the same country. Used when filling relegation slots if there are parallel groups. |
| `color1`, `color2` | `#rrggbb` |
| `strength` | 30 to 95 |
| `formation` | `433`, `442`, `4231` or `352`. Otherwise 433 |
| `crest` | Name of a badge that the game draws itself. Empty or unknown: a plain shield |
| `badge` | Key in `assets`. A badge in a pack goes first, then this one, then `crest` |

### Players

| Field | Rule |
|---|---|
| `id` | `p` and 1 to 6 digits, not starting with 0 |
| `club` | Id of a club. 16 to 30 players per club, at least one goalkeeper |
| `first`, `last` | Up to 18 and 20 characters. `last` is required |
| `nation` | A name from the list below. A nation that is not in the list stops the import |
| `position` | GK, CB, LB, RB, CDM, CM, CAM, LW, RW, ST (LM and RM are read as LW and RW) |
| `age` | 15 to 42, a whole number |
| `overall`, `potential` | 30 to 99 |
| `stats` | Six numbers from 1 to 99: PAC SHO PAS DRI DEF PHY, or DIV HAN KIC REF SPD POS for a goalkeeper |
| `contract` | Seasons left, 0 to 5. May be left out |
| `foot` | `R`, `L` or `B` (both). May be left out |
| `face` | 0 to 639: one of the game's own faces. May be left out. A player with `look` does not need it |
| `look` | See below. May be left out |

Fields that are not listed are ignored and do not survive an import.

### Managers

The whole list may be left out, and so may any club: a club without a manager in the file gets one made up by the game when a career starts. Only `id` and `last` are required.

**Facts.** Things that can be looked up.

| Field | Rule | Left out |
|---|---|---|
| `id` | `m` and 1 to 6 digits, not starting with 0. Never reuse one for somebody else | Required |
| `first`, `last` | Up to 18 and 22 characters | `last` is required |
| `born` | `1971-05-03`, `1971-05` or `1971`. 25 to 85 years old | `age` is used |
| `age` | 25 to 85, a whole number. Not used if there is a `born` | 50 |
| `nation` | A name from the list below | Not shown |
| `club` | Id of a club. One manager per club | He has no club, and clubs can hire him |
| `contract` | Seasons left, 0 to 8. 0: it runs out this season | 1 to 3, the game decides |
| `previous` | Up to 20 clubs, oldest first: `{ "name": "Ljungby BK", "from": 2009, "to": 2014 }`, `{ "club": "c125", "from": 2014, "to": 2021 }` for a club in the database, or only a name in quotes. Years may be left out | Empty |
| `formation` | The one he prefers, such as `"4-2-3-1"`. The numbers must add up to 10 | One that goes with his style |
| `alternatives` | Up to five more | None |
| `experience` | Years as a manager, 0 to 60 | His age minus 42 |

**Estimates.** Nobody can look these up. They are somebody's judgement, and the game and the editor always show them as that.

| Field | 0 | 100 | What it does in the game |
|---|---|---|---|
| `style.attacking` | Defensive | Attacking | How far forward the side plays, and how many goals there are in its matches |
| `style.possession` | Direct football | Keeps the ball | Short or long passes, and which players he likes |
| `style.pressing` | Sits back | Presses high | How high up, and with how many, his side goes after the ball. Pressing makes them tired |
| `style.line` | Deep | High | Where the back four stands |
| `style.youth` | Trusts experience | Trusts the young | Up to a point and a half of rating for or against anybody up to 21, and the other way for those over 30 |
| `style.rotation` | Same eleven | Changes the eleven | How often men who have played a lot are rested, you too |
| `style.patience` | Acts on bad form | Waits | How much bad form counts when he picks the team, and how fast you lose his trust |
| `style.flexibility` | One way to play | Adapts | Whether he picks the formation after the squad, how much he cares about types of players, and whether he changes during a match |
| `style.discipline` | Easy-going | Demanding | What a red card costs you, and how much it means that you do what he asked for |
| `reputation` | 1 | 99 | His standing, on the same scale as `strength` for clubs. It decides who wants to hire him, and changes with his results |

`style` may hold any of the nine. Those that are missing become 50, which is neither. Without any `style` the game gives him one, always the same for the same `id`. `reputation` left out: the strength of his club, or 60.

**Saying what is what.** The game reads these and keeps them, and they change nothing in a career.

| Field | Rule |
|---|---|
| `estimated` | Names of the facts above that are a guess, such as `["contract", "formation"]`. The editor marks them |
| `sources` | Up to six links or texts that say where the facts come from |
| `checked` | The day they were looked up, `2026-12-27` |

A manager with everything, one without a club, and the shortest one possible:

```json
"managers": [
  { "id": "m1", "first": "Torbjörn", "last": "Ahlmark", "nation": "Sweden", "born": "1971-05-03",
    "club": "c121", "contract": 2,
    "previous": [ { "name": "Ljungby BK", "from": 2009, "to": 2014 },
                  { "club": "c125", "name": "Kaleva SC", "from": 2014, "to": 2021 } ],
    "formation": "3-4-3", "alternatives": ["4-3-3"], "experience": 17,
    "estimated": ["contract"],
    "sources": ["https://example.org/managers/ahlmark"], "checked": "2026-12-27",
    "reputation": 74,
    "style": { "attacking": 78, "possession": 66, "pressing": 88, "line": 80, "youth": 82,
               "rotation": 70, "patience": 35, "flexibility": 40, "discipline": 84 } },
  { "id": "m2", "first": "Ettore", "last": "Bassani", "nation": "Italy", "age": 61,
    "previous": ["Virtus Collina"], "formation": "5-3-2", "experience": 27, "reputation": 83,
    "style": { "attacking": 22, "line": 20, "youth": 18, "patience": 80 } },
  { "id": "m3", "last": "Lindqvist", "club": "c122" }
]
```

For somebody who collects managers from outside sources:

1. Look up the facts and write where they come from in `sources`. If a fact cannot be found, leave it out. If it is written down as a guess, name it in `estimated`.
2. Judge the nine values in `style` from how his sides play. Most managers are between 25 and 75. Keep 85 and above, and 15 and below, for the ones known for it.
3. Set `reputation` next to the clubs: somebody who would be a normal choice for a club with strength 80 has about 80.
4. Use the ids the clubs have in the database. A club can only be given one manager.

The match engine has four formations. A manager's own is kept and shown, and played as the one most like it: 4-3-3 and 4-1-4-1 as 4-3-3, those with four at the back and two forwards as 4-4-2, the others with four at the back as 4-2-3-1, and all with three or five at the back as 3-5-2. If the manager has a `formation` it goes before the club's.

Nations: Albania, Algeria, Angola, Argentina, Armenia, Australia, Austria, Azerbaijan, Bahrain, Belarus, Belgium, Benin, Bolivia, Bosnia and Herzegovina, Brazil, Bulgaria, Burkina Faso, Burundi, Cameroon, Canada, Cape Verde, Central African Republic, Chad, Chile, China, Colombia, Comoros, Congo, Costa Rica, Croatia, Cuba, Curaçao, Cyprus, Czech Republic, DR Congo, Denmark, Dominican Republic, Ecuador, Egypt, El Salvador, England, Equatorial Guinea, Eritrea, Estonia, Ethiopia, Faroe Islands, Finland, France, Gabon, Gambia, Georgia, Germany, Ghana, Greece, Guatemala, Guinea, Guinea-Bissau, Haiti, Honduras, Hungary, Iceland, India, Indonesia, Iran, Iraq, Ireland, Israel, Italy, Ivory Coast, Jamaica, Japan, Jordan, Kazakhstan, Kenya, Kosovo, Kuwait, Latvia, Lebanon, Liberia, Libya, Lithuania, Luxembourg, Madagascar, Malaysia, Mali, Malta, Mauritania, Mexico, Moldova, Montenegro, Morocco, Mozambique, Namibia, Netherlands, New Zealand, Niger, Nigeria, North Macedonia, Northern Ireland, Norway, Oman, Palestine, Panama, Paraguay, Peru, Philippines, Poland, Portugal, Qatar, Romania, Russia, Rwanda, Saudi Arabia, Scotland, Senegal, Serbia, Sierra Leone, Slovakia, Slovenia, Somalia, South Africa, South Korea, Spain, Sudan, Suriname, Sweden, Switzerland, Syria, Tanzania, Thailand, Togo, Trinidad and Tobago, Tunisia, Turkey, Uganda, Ukraine, United Arab Emirates, United States, Uruguay, Uzbekistan, Venezuela, Vietnam, Wales, Zambia, Zimbabwe.

Common other names such as USA, Czechia, Türkiye, Côte d'Ivoire, Korea Republic and Republic of Ireland are also read. A nation outside the first 21 of the game takes part in internationals in a career when the database has at least 18 players from there, one of them a goalkeeper.

## `look`: how a player looks

Every field may be left out. What is left out is decided by the player's id: varied, but always the same for the same id, through seasons, transfers and restarts. A look is never decided by a name or a nationality.

```json
{ "id": "p10001", "first": "Jaro", "last": "Lindvik",
  "look": { "skin": "#42291d", "hair": "shaved", "beard": "none",
            "height": 169, "weight": 71, "celebration": "knee-slide",
            "shape": { "jaw": 0.4, "cheekbones": 0.5 } } }
```

| Field | Values |
|---|---|
| `skin`, `hairColor`, `beardColor`, `eyes`, `boots` | `#rrggbb`. Without `beardColor` the beard has the colour of the hair |
| `head` | `a` to `v`: 22 basic heads. The `shape` values are added on top |
| `hair` | `shaved`, `buzz`, `buzz-fade`, `short`, `forward`, `skin-fade`, `textured`, `thick`, `tousled`, `spiky`, `waves`, `fringe`, `side-swept`, `layered`, `swept-back`, `curls` |
| `beard` | `none`, `stubble`, `light`, `goatee`, `moustache`, `short`, `full` |
| `beardThickness`, `brows` | 15 to 100, and 0 to 100 |
| `height` | 160 to 205 cm |
| `weight` | 50 to 110 kg. Build follows from height and weight: 170 cm and 60 kg is slight, 170 cm and 73 kg is athletic, 190 cm and 95 kg is powerful |
| `sleeves` | `short`, `long`, `black` or `white` (undershirt in that colour) |
| `gloves` | `none`, `black`, `white` |
| `celebration` | `any`, `knee-slide`, `aeroplane`, `leap`, `fans`, `fist-pumps`, `roar` |
| `shape` | Numbers from -1 to 1 where 0 is the basic head: `fullness` (-0.9 to 0.9), `jaw`, `chinWidth`, `chinLength` (-0.45 to 0.5), `chinForward`, `chinDimple` (0 to 1), `cheekbones`, `cheeks`, `eyeSize`, `eyeHeight`, `eyeWidth`, `eyeTilt`, `browHeight`, `browAngle`, `noseWidth`, `noseLength`, `noseBridge`, `noseTip`, `tipWidth`, `nostrils`, `mouthWidth`, `upperLip`, `lowerLip`, `mouthCorners` (-0.8 to 0.8) |

Numbers outside the limits are moved to the nearest limit. Values the game does not know are left out, and the id decides instead. Neither stops an import.

The look is the same 3D model in the player editor, in matches and in scenes. Where the game shows a portrait it uses, in this order: the portrait from a pack, the game's own portrait for a `face` that nobody else has and that has no `look`, a photo taken of the 3D model. Young players who appear during a career get a look and a photo the same way.

# Packs

A pack is a ZIP file with pictures. Folders are free to choose. What a picture belongs to is decided by its file name, or by a manifest.

| Kind | File names | Saved as |
|---|---|---|
| Portraits | `p10001.webp` | 320 × 320, standing at the bottom of the square |
| Badges and logos | `c121.png` a club, `n5.png` a league, `n5d1.png` a division, `n5cup.png` a national cup, `world.png` World Cup, `nations.png` the championships of the continents | 240 × 276, fitted in |
| Kits | `c121-home.png`, `c121-away.png` a whole shirt | 1024 × 512 |
| Sponsors | `c121-sponsor.png` | 320 × 120, fitted in |

- PNG, JPEG and WebP. PNG and WebP may have a clear background, and portraits and badges look best with one.
- Every picture is opened, made smaller and saved again as WebP. There is no need to shrink them first, but 512 × 512 is plenty for a portrait.
- One portrait, one player: a portrait that is exactly the same as another player's is left out, and he keeps a face of his own.
- Pictures for ids that are not in the database are left out. The game says how many.
- A sponsor in one light colour is drawn in dark ink on a light shirt, and the other way round.

## The shirt picture

`examples/kit-template.png`, 1024 × 512. The left half is the back and the right half is the front, with the neck at the top. The middle of the back is at x 256 and the middle of the front at x 768. The seams under the arms are at x 0, 512 and 1024, so a pattern that goes round the body should meet there.

The game draws the player's name (y 95 to 155) and number (y 150 to 380) on the back, and the maker's mark, the badge (x 816 to 896, y 102 to 198) and the sponsor (x 652 to 884, y 212 to 300) on the front. With a shirt picture and no sponsor nothing is written across the chest, so a sponsor can also be part of the picture. Sleeves, shorts and socks take their colours from `kits.json`.

## `kits.json`

Colours for a kit, with or without a shirt picture.

```json
{ "format": "tekkers-kits", "version": 1,
  "kits": {
    "c121": {
      "home": { "shirt": "#0f4c4a", "shirt2": "#f4b942", "pattern": "hoops", "collar": "crew",
                "sleeves": "#0f4c4a", "trim": "#f4b942", "shorts": "#0b3634", "socks": "#0f4c4a",
                "number": "#ffffff", "keeper": "#e8ff3a" },
      "away": { "shirt": "#e8f1ee" },
      "sponsor": "GLIMMER"
    } } }
```

`pattern`: `plain`, `stripes`, `pinstripes`, `hoops`, `halves`, `quarters`, `sash`, `chevron`, `band`, `panels`, `checks`, `fade`. `collar`: `v`, `crew`, `polo`. `sponsor` as text is up to 12 characters, and a sponsor picture goes first. Everything may be left out.

## `manifest.json`

Not required. It gives the pack a name and ties pictures with other file names to ids.

```json
{ "format": "tekkers-pack", "version": 1, "name": "My faces",
  "files": { "p10001": "faces/jaro-lindvik.png" } }
```

Paths start at the top of the ZIP. Pictures that are not in `files` still go by their names.

## A complete pack

The same kind of ZIP with a `database.json` in it. Folders as the game writes them:

```
manifest.json
database.json
faces/p10001.webp
logos/c121.webp
logos/n5d1.webp
kits/c121-home.webp
kits/c121-sponsor.webp
kits/kits.json
```

## Limits

ZIP up to 600 MB, 12,000 files, 12 MB per file and 900 MB unpacked. Stored and deflated files are read. Encrypted files, ZIP64 and pictures over the size limit are left out. Unpacked sizes and checksums are checked while a file is unpacked, so a small file that swells is stopped. SVG is not accepted. Paths with `..` are ignored, and nothing is ever written outside the browser's own storage.

# How it works in the game

## Ids

`n5`, `n5d1`, `c121` and `p2404` are made once and never change. Everything that happens in a career refers to ids. A club or a player can be given any name without changing a result.

## How a season is built

Nothing in the season has a fixed number. It is read out of the database when the career starts, in `public/index.html` under "how a season is built".

- **Calendar.** The whole world shares one. It is as long as the longest league and the deepest cup. Shorter leagues spread their rounds evenly over it, so that everybody starts in August and the last rounds are played at the same time. With more matches than there are weekends both Saturdays and Wednesdays are used.
- **Leagues.** Everybody meets everybody `meetings` times, every other time at home. With an odd number of clubs one of them rests each round.
- **Cups.** One for all clubs in a country, whatever their number. The best clubs come in one round later, as many as it takes for the rest to come out even (2 to the power of the number of rounds, minus the number of clubs). Rounds are named from the end: Final, Semi-final, Quarter-final. All finals are on the same evening.
- **Up and down.** After the last round each division sends its top `promoted` clubs to its parent, with an equal number coming down. Parallel groups fill the available places from regional preferences first, then balance their sizes. All movement is decided from the old standings. No playoffs.
- **The rest follows.** The transfer window opens halfway through your own league. The two weeks for the national teams come after about a third and two thirds of it. How fast you develop, and how many minutes the awards ask for, is counted per season and not per match, so a year in a small league is worth about as much as in a large one.
- **Where you start.** In one of the lowest divisions of the country you choose. If that is a strong league you start better, but still below its level.
- **National teams.** If a small world has fewer than 18 players from a country that takes part, men who belong to no club in the database fill the gaps.

## Managers in a career

One system for everybody, imported or made up. Code: `public/index.html`, block "managers".

- **Your place.** He weighs you against the others with his own eyes: rating, how well you suit his football, your form (his patience), what he thinks of you (`trust`) and how much you have played (his rotation).
- **A new manager** brings his own formation and starts again with everybody. What your last manager promised in your contract counts for half. There can be more places in your position, or fewer. The home page tells you what changes.
- **He remembers you.** After eight matches together a manager keeps what he thought of you, for ever. If you meet again, at whatever club, you start from there, and if he liked you he may ask for you.
- **The market.** Boards sack managers who fall behind. Managers resign, leave when their contract ends, get hired by bigger clubs and retire. Clubs look for a man of about their own standing: someone doing well at a smaller club, someone without a club, or a new name. Reputation follows results each season.
- **Careers that had already begun** keep the managers they have. What is new about them (the nine values, formation, reputation) is worked out from who they already were, always the same way.

## What happens to a file that is imported

1. Size, format and version. A newer version than the game knows is turned away. Older versions go through `DBMIG`, one step at a time.
2. A new database is built from the known fields only. Nothing from the file is used as it is.
3. Texts lose control characters, direction marks and `< > " \` ! \ { } |`; `'` becomes `’`.
4. If anything is wrong the whole file is turned away, with up to six reasons.
5. Badges must really be PNG, JPG or WebP. Each one is opened, drawn again at 240 × 276 and saved as a new picture. SVG is not accepted.
6. Checksums are counted again. If they differ the player is told that the file has been edited, but it can be used.
7. If the id or the name is taken it gets a new one. Nothing that is already there is overwritten.

## Checksums

SHA-256 of JSON with sorted keys. Files in version 1 are checked the way they were counted then.

- `core`: what decides results. Countries in their order, divisions with level, promotion and meetings, whether there is a cup, strength, formations, which club a player belongs to, his age, position, nationality, ratings and contract, and what managers are like.
- `look`: names, former clubs of managers, flags, colours, faces, looks and badges.

Pictures in packs are not part of either. A player's strong foot is in `core`, because it decides how he shoots.

## Storage

IndexedDB `tekkers-custom`: `dbs`, `assets` (pictures by their checksum, each stored once), `packs` (which picture belongs to which id, per database), `renders` (photos of 3D models, can always be taken again), `backups` (the five latest versions of each database, taken before each time it is edited), `careers` (the whole database a career began with).

A career copies the whole database into its own save when it starts. Editing or deleting the database does not reach it. Pictures are the exception on purpose: portraits, badges and kits are read from the packs of that database, so they can be changed while a career is running. If a pack is deleted the game goes back to its own.

The page Pictures and kits shows how much room everything takes. Each pack can be exported and deleted there, and Export all makes a complete pack: that is the backup.

Nothing of this is uploaded. `cloudOk` stops the career sync for such a career, and the server refuses to keep one (`local_only`).

## Ready for co-op

- Looks, portraits and kits are never read by the match engine or the season. Two players can have different packs, or none.
- Both players need the same `core`. `look` may differ.
- Managers: what they are like and what happens to them is shared, the names and former clubs of imported ones stay on the device (marks `{m12}` and `{o12}`). What a manager thinks of a player is kept per player, so two friends can stand differently with the same one.
- `dbSplit(career)` gives `shared` (progress: ids, numbers, and texts where names have become marks such as `{c12}` and `{p345}`) and `local` (names, colours, faces and badges on this device). `dbJoin(shared, local)` puts them together, with your own names or somebody else's.
- Not done: sending `shared` between two devices.

## The editor

A country has a page called Leagues and cup: number of divisions, clubs in each, how often they meet, how many go up, and whether there is a cup. Countries can be added and removed. Nothing is changed before Save, and the page says which clubs will go. When there are too many clubs the weakest go; when there are too few new ones are made up, with names, badges and squads of their own. The version from before is kept under Earlier versions.

Managers has a page of its own, and each club shows its manager. Facts and estimates are kept apart. What is saved in the form goes through the same check as a file.

## Later steps

In the editor: colours, kits, stadium names, rivals, strength, attributes, potential, contracts, new players and moving clubs between divisions. Colours, strength, attributes, potential, contracts, new players and the division of a club can already be set in a file. Pictures for stadiums and managers. Play-offs, groups and cups between countries.

## Versions

A file says which version it is. The game reads its own version and all older ones, and turns away newer ones with a message. When a format changes in a way that older files do not follow, the number goes up by one and a conversion is added to `DBMIG`. New fields that may be left out do not raise the number.

**Managers** came after version 2 and may be left out, so the number was not raised for managers. A game from before them reads the file and ignores the list.

**1 to 2.** Version 1 always had five countries, each with a `slot` from 0 to 4 (England, Spain, Italy, Germany, Sweden), three divisions and ten clubs in each. The conversion sorts the countries by `slot`, takes the flag from it and then drops it, and writes out what the game used to know by itself:

| Slot | Level of the divisions |
|---|---|
| 0 England | 83, 73, 63 |
| 1 Spain | 82, 72, 62 |
| 2 Italy | 80, 70, 61 |
| 3 Germany | 81, 71, 61 |
| 4 Sweden | 72, 62, 53 |

with `promoted` 2 and `meetings` 2. A converted database gives the same world as before. Databases that were already stored on the device are converted when they are read. Short version 1 files (`"base": "official"`) are laid over the official world as before.

**2 to 3.** Version 2 files are still valid; migration sets the version to 3 without changing ids or existing league topology. Optional `upTo` and `preferredGroup` describe parallel leagues in v3. Limits are 600 clubs and 18,000 players. Old clients reject v3 rather than interpreting regional groups as successive tiers.

**Careers.** A career that has begun is not touched. One from before version 2 has no numbers of its own in the save, and then the game uses three divisions, two up and two down, and two meetings, which is what it always did. New ones carry `lv`, `up`, `mt` and `nc` for each country, and branched countries also carry `to` and `pref`, where they differ. Tests: `structure.test.mjs`.
