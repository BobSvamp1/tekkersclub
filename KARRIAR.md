# Spelarkarriären: läge och plan

Uppdaterad 26 december 2026. Kärnan först, livsstil (bostäder, bilar) väntar.
Allt nedan ligger i `public/index.html` (blocket "the player career") och testas i `career.test.mjs`.

## Vad som finns

| Område | Så fungerar det |
|---|---|
| Klubbar | Nivå, pengar, form, tio års placeringar. Köper och säljer efter vad truppen saknar (`lack`, `trade`), lånar ut unga (`lend`) |
| Spelare | Utvecklas efter ålder och speltid, tappar, slutar, nya talanger varje sommar (`older`, `boy`) |
| Tränare | Egna personer med spelidé, syn på unga och kvalitet (`w.co`). Får sparken under säsongen, dyker upp i andra klubbar och minns dig (`hire`, `board`, `suits`) |
| Speltid | Kvalitet, form, ork, förtroende, kontrakt och hur du passar tränarens idé (`role`). Du kan bli bytt (`hook`) |
| Övergångar | Intresse växer över veckor ur nivå, prestationer, ålder, behov, råd, spelstil och tränare som känner dig (`wants`, `market`) |
| Kontrakt | Förhandling om lön, bonus, roll, längd. Klubben har begränsat tålamod (`ask`, `odds`) |
| Människor | Lagkamrater, rivaler, gamla klubbar, supportrar (`bond`, `rub`, `cheer`) |
| Arenor | Tre storlekar efter klubbens nivå, åtta mindre och mellanstora varianter, publik och ljud efter storlek (`ARV`, `arFor`) |
| Historik | Milstolpar, tidslinje, rekord, statistik per klubb och säsong (`mile`, `C.log`) |
| Landslag | Uttagning efter form och konkurrens, kval och mästerskap vartannat år, simulerat (`ntRank`, `ntWeek`, `ntSummer`) |

## Vad som saknas, i ordning

1. Matchen: lagen spelar nu efter tränarens idé (`PLAN`, anfallssätt och höjd). Nästa steg är att det syns tydligare i löpningar och press.
2. Taktisk roll: samma position kan spelas på olika sätt, och tränaren säger vilken han vill ha.
3. Lagkamrater med personlighet, så att vänskap och konflikter känns olika.
4. Spelbara landskamper.
5. Co-op: två människor i samma värld. Varje människa har redan en egen plats i sparfilen (`C.hu`), och klubbarna rör aldrig en mänsklig spelare. Kvar: gemensam omgång, synk och matcher ihop.
6. Därefter livet utanför planen.

## Regler

- Djupet ligger i simuleringen. Inga nya mätare att sköta.
- Ingen händelse skrivs ut om den inte har hänt i simuleringen.
- Äldre sparfiler ska alltid gå att öppna (`fresh`, `settle`).
- Sparfilen hålls under 330 kB efter femton säsonger.
