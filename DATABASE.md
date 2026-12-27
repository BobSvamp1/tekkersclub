# Custom databases

A custom database is a football world that a career can start from: countries, clubs, players and club badges.
This file describes the format, version 1. Code: `public/index.html`, block "custom databases". Tests: `database.test.mjs`.

Tekkers Club ships only with its own made-up clubs, leagues and players. People who make or share a database are responsible for what they put in it.

## The file

JSON in UTF-8, at most 16 MB. The game names exports `something.tekkers.json`.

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
      "stats": [54, 35, 59, 47, 75, 72], "face": 396, "contract": 2 }
  ],
  "assets": {
    "068f8d82c820542ea2a98aa2dbd1f047": { "type": "image/webp", "data": "base64…" }
  },
  "checksum": { "core": "sha-256, hex", "look": "sha-256, hex" }
}
```

## Rules in version 1

| Field | Rule |
|---|---|
| `countries` | Exactly five, one for each `slot` 0 to 4 (England, Spain, Italy, Germany, Sweden). `slot` decides the level of the leagues and the flag. `name` up to 24 characters, `league` up to 20 |
| `divisions` | Exactly three per country, from the top down, ten clubs in each. `name` up to 16 |
| `clubs` | `name` up to 28, `short` up to 3, colours as `#rrggbb`, `strength` 30 to 95 |
| `crest` | Name of a badge that the game draws itself. Empty: a plain shield |
| `badge` | Key in `assets`. If it is missing or cannot be read, `crest` is used |
| `players` | 16 to 30 per club, at least one goalkeeper. `last` is required, up to 20; `first` up to 18 |
| `position` | GK, CB, LB, RB, CDM, CM, CAM, LW, RW, ST (LM and RM are read as LW and RW) |
| `nation` | The name of a nation in the game |
| `age` 15 to 42, `overall` and `potential` 30 to 99 | `stats` are six numbers from 1 to 99: PAC SHO PAS DRI DEF PHY, or DIV HAN KIC REF SPD POS |
| `face` | 0 to 639. Left out: one is chosen from the id |
| `contract` | Seasons left, 0 to 5. May be left out |

Fields that are not listed are ignored and do not survive an import.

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
- `look`: names, colours, faces and badges.

## Storage

IndexedDB `tekkers-custom`: `dbs`, `assets` (pictures by their checksum), `backups` (the five latest versions of each database, taken before each time it is edited), `careers` (the whole database a career began with).

A career copies everything into its own save when it starts. Editing or deleting the database does not reach it.

Nothing of this is uploaded. `cloudOk` stops the career sync for such a career, and the server refuses to keep one (`local_only`).

## Ready for co-op

- Both players need the same `core`. `look` may differ.
- `dbSplit(career)` gives `shared` (progress: ids, numbers, and texts where names have become marks such as `{c12}` and `{p345}`) and `local` (names, colours, faces and badges on this device). `dbJoin(shared, local)` puts them together, with your own names or somebody else's.
- Not done: sending `shared` between two devices.

## Later steps

Colours, kits, stadium names, rivals and strength. Attributes, potential, looks and contracts. New players. Moving clubs between divisions. Other numbers of clubs, promotion and relegation: these need a new version of the format, because the calendar is built for ten clubs.
