# Rummen bakom menyerna

Omklädningsrummet, tunneln, läktaren, målnätet, planen, gården, strålkastarna, pokalen, tyget, folien och persiennerna är uträknade, inte fotograferade och inte gjorda av en bildgenerator. Allt är eget och behöver ingen licens.

1. `cc -O3 -march=native -ffast-math -fopenmp trace.c -lm -o /tmp/rm/trace`
2. `python3 rooms.py tunnel 1080 720 90` räknar ut ljuset i ett rum (en till två minuter per rum) och lägger det i `/tmp/rm`
3. `python3 bake.py` tar bort bruset och skriver `public/rooms/*.webp`

Bilderna är grå. I spelet läggs de över arkets färg (`src/ui/css/rooms.css`), så samma tunnel blir röd i en klubb och blå i en annan. Alla tillsammans väger under 250 kB, och varje bild hämtas först när den behövs.
