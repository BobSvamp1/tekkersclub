# Custom databases and packs

A custom database is a football world that a career can start from: countries, clubs, players and how they look. Packs add pictures: portraits, badges and logos, kits and sponsors.
This file is the full description of the formats, so that other programs can make files the game reads without any change to the game. Database format version 1, pack format version 1. Code: `public/index.html`, blocks "custom databases" and "packs". Tests: `database.test.mjs`. Ready-made files to look at: `examples/`.

Tekkers Club ships only with its own made-up clubs, leagues and players. People who make or import a file are responsible for having the right to what is in it. The game has no place for sharing databases or packs.

## Quick start

1. Copy `examples/Database-example.json` and change it. With `"base": "official"` only what differs from the game's own world has to be in the file.
2. Name pictures after the id they belong to (`p10001.png`, `c121.png`) and zip them. That is a pack.
3. In the game: Career, Database editor, Import a file. The game shows what is in the file before anything is saved.
4. Start a career with it.

| File | What it is |
|---|---|
| `examples/Database-example.json` | Short database: 3 clubs, 1 league, 5 players, with looks |
| `examples/Facepack-example.zip` | Portraits, one of them tied to its player by the manifest |
| `examples/Logopack-example.zip` | Badges, league and cup logos |
| `examples/Kitpack-example.zip` | Shirt pictures, a sponsor and `kits.json`, without a manifest |
| `examples/Complete-example.zip` | The database and all pictures in one file |
| `examples/Exported-by-the-game.zip` | The same thing after import, written by the game itself: a whole database with all 150 clubs |
| `examples/kit-template.png` | Where things end up on the shirt |

# The database

JSON in UTF-8, at most 24 MB. Any file name ending in `.json`. The game names exports `something.tekkers.json`.

```json
{
  "format": "tekkers-database",
  "version": 1,
  "id": "db-1a2b3c4d5e",
  "name": "My database",
  "rev": 3,
  "created": 1798366167000,
  "updated": 1798366999000,
  "countries": [
    { "id": "n5", "slot": 4, "nation": "Sweden", "name": "Sweden", "league": "Nordliga",
      "divisions": [
        { "id": "n5d1", "name": "Premier" },
        { "id": "n5d2", "name": "Second" },
        { "id": "n5d3", "name": "Third" }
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
  "assets": {
    "068f8d82c820542ea2a98aa2dbd1f047": { "type": "image/webp", "data": "base64…" }
  },
  "checksum": { "core": "sha-256, hex", "look": "sha-256, hex" }
}
```

`id`, `rev`, `created`, `updated`, `assets` and `checksum` may be left out.

## A short database

With `"base": "official"` the file is laid over the game's own world.

- A country, club or player whose `id` is in the official world is changed, and only in the fields that are written.
- A player with a new `id` is added and needs all required fields. New clubs, countries and divisions cannot be added in version 1.
- `"remove": ["p2420"]` takes players out.
- A new `overall` without `stats` moves the player's attributes by the same amount.

Ids in the official world: countries `n1` England, `n2` Spain, `n3` Italy, `n4` Germany, `n5` Sweden. Divisions `n1d1` to `n5d3`, 1 at the top. Clubs `c1` to `c150`, 30 per country and 10 per division in that order (`c1` to `c10` is `n1d1`, `c121` to `c130` is `n5d1`). Players `p1` to `p3000`, 20 per club in the same order (`c121` has `p2401` to `p2420`). For players of your own, `p10001` and up is a good place to start. Export the official world from the editor (New database, More, Export) for a file with everything in it.

## Fields

| Field | Rule |
|---|---|
| `name` | Name of the database, up to 32 characters |
| `countries` | Exactly five, one for each `slot` 0 to 4 (England, Spain, Italy, Germany, Sweden). `slot` decides the level of the leagues and the flag. `name` up to 24 characters, `league` up to 20 |
| `divisions` | Exactly three per country, from the top down, ten clubs in each. `name` up to 16 |

### Clubs

| Field | Rule |
|---|---|
| `id` | `c` and 1 to 5 digits |
| `name`, `short` | Up to 28 and 3 characters. Without `short` the first three letters are used |
| `division` | Id of a division |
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
| Badges and logos | `c121.png` a club, `n5.png` a league, `n5d1.png` a division, `n5cup.png` a national cup, `world.png` World Cup, `nations.png` Nations Cup | 240 × 276, fitted in |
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

## What happens to a file that is imported

1. Size, format and version. A newer version than the game knows is turned away. Older versions go through `DBMIG`, one step at a time.
2. A new database is built from the known fields only. Nothing from the file is used as it is.
3. Texts lose control characters, direction marks and `< > " \` ! \ { } |`; `'` becomes `’`.
4. If anything is wrong the whole file is turned away, with up to six reasons.
5. Badges must really be PNG, JPG or WebP. Each one is opened, drawn again at 240 × 276 and saved as a new picture. SVG is not accepted.
6. Checksums are counted again. If they differ the player is told that the file has been edited, but it can be used.
7. If the id or the name is taken it gets a new one. Nothing that is already there is overwritten.

## Checksums

SHA-256 of JSON with sorted keys.

- `core`: what decides results. Divisions, strength, formations, which club a player belongs to, his age, position, nationality, ratings and contract.
- `look`: names, colours, faces, looks and badges.

Pictures in packs are not part of either. A player's strong foot is in `core`, because it decides how he shoots.

## Storage

IndexedDB `tekkers-custom`: `dbs`, `assets` (pictures by their checksum, each stored once), `packs` (which picture belongs to which id, per database), `renders` (photos of 3D models, can always be taken again), `backups` (the five latest versions of each database, taken before each time it is edited), `careers` (the whole database a career began with).

A career copies the whole database into its own save when it starts. Editing or deleting the database does not reach it. Pictures are the exception on purpose: portraits, badges and kits are read from the packs of that database, so they can be changed while a career is running. If a pack is deleted the game goes back to its own.

The page Pictures and kits shows how much room everything takes. Each pack can be exported and deleted there, and Export all makes a complete pack: that is the backup.

Nothing of this is uploaded. `cloudOk` stops the career sync for such a career, and the server refuses to keep one (`local_only`).

## Ready for co-op

- Looks, portraits and kits are never read by the match engine or the season. Two players can have different packs, or none.
- Both players need the same `core`. `look` may differ.
- `dbSplit(career)` gives `shared` (progress: ids, numbers, and texts where names have become marks such as `{c12}` and `{p345}`) and `local` (names, colours, faces and badges on this device). `dbJoin(shared, local)` puts them together, with your own names or somebody else's.
- Not done: sending `shared` between two devices.

## Later steps

In the editor: colours, kits, stadium names, rivals, strength, attributes, potential, contracts, new players and moving clubs between divisions. Colours, strength, attributes, potential, contracts and new players can already be set in a file. Pictures for stadiums. Other numbers of clubs, promotion and relegation: these need a new version of the format, because the calendar is built for ten clubs.

## New versions

A file says which version it is. The game reads its own version and all older ones, and turns away newer ones with a message. When a format changes in a way that older files do not follow, the number goes up by one and a conversion is added to `DBMIG`. New fields that may be left out do not raise the number.
