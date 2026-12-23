# Crowd sprites

`crowd.py` renders `public/models/fans2.webp`: eight people in six poses each, seen from the front, the side and behind,
drawn from the MakeHuman base body (CC0) with the same C rasteriser as
`tools/player`. Shirts are drawn in neutral grey and tinted in the shader.

Run it next to `cl.so`, built from `tools/player/cl.c`.

`fans.webp` is the older sheet. Pages opened before the update still ask for it, and their stands would be empty
without it. It can be deleted once nobody has such a page open any more.
