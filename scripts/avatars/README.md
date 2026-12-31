# Profilbilderna i Blabber

Allt på `public/people.webp` är eget. Ansiktena är spelets egna porträtt i vardagskläder och vardagsmiljöer, sedda genom en vanlig mobilkamera. Djuren, ölen, pajen, bollen och utsikterna är uträknade eller ritade här. Inga foton från andra.

1. `mkdir -p /tmp/av /tmp/rm`
2. `cc -O3 -march=native -ffast-math -fopenmp pets.c -lm -o /tmp/av/pets` och `cc -O3 -march=native -ffast-math -fopenmp ../rooms/trace.c -lm -o /tmp/rm/trace`
3. `python3 people.py` (vilka de är står i `cast.py`) och `python3 things.py`
4. `python3 sheet.py` lägger dem på arket. Ordningen måste stämma med `FDI` och `FDX` i `src/career/feed.js`
