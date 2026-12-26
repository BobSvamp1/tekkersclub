# The new player look (on trial)

Makes two files that every player shares:

- `public/models/face2.webp`: pores, roughness, shade, blood, pigment, lips, stubble, beard and brows. Run `bake.py`, then `masks.py`.
- `public/models/cloth.webp`: folds of a shirt draped over the body as cloth, with the arms hanging. Run `shirt.py`, then `cloth.py`.

The body and head come from MakeHuman (CC0). Everything else is computed here; no outside textures or scans are used.
The scripts expect the build folders of `tools/player` and `tools/face` (`kit.npz`, `cl.so`, `player.bin`); paths are set at the top.

In the game: `HQON()` turns the look on. The switch is in Settings and shows only on the test site and localhost.
