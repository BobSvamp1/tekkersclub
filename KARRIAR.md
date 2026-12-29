# Spelarkarriären: läge och plan

Uppdaterad 26 december 2026. Kärnan först, livsstil (bostäder, bilar) väntar.
Allt nedan ligger i `src/career` och `src/database` och byggs till `public/index.html` med `node scripts/build.mjs`. Det testas i `career.test.mjs`.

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
| Landslag | Alla 145 länder spelar. Kval inom den egna världsdelen i grupper om fem (två säsonger), sedan mästerskap per världsdel (2028, 2032 …) eller World Cup med 32 lag (2030, 2034 …). Allt ligger i `C.ntw` och hör till världen, inte till spelaren, så att två i samma karriär ser samma tabell. Länder utan egna spelare får män som räknas fram ur ett nummer och aldrig sparas (`vMan`). Är du uttagen spelar du matchen själv eller ser resultatet (`ntW`, `qRun`, `fNew`, `fRun`, `ntNext`, `ntKick`, `ntSim`, `ntStart`, `tourHTML`) |
| Telefonen | Samtal ligger i `C.tel` (bara nummer, texten görs i `telTalk`), de senaste i `C.tlg`. Förbundskaptenen första gången och när du petas före ett mästerskap, ny tränare, gammal tränare, agenten om rykten och bud. Svaren kan ändra tränarens förtroende och klubbars intresse. Ett samtal ringer ut efter två omgångar |
| Världen | Fem länder med 30 klubbar var lever samtidigt, `C.na[b]`; `inNa(b, f)` tittar på ett annat land. `LVL` är nivån per land och division. Flytt utomlands hela vägen från Nordliga Third till Albion Premier |
| Sparfil | `pack`/`unpack`: en rad per spelare, omkring 570 000 tecken efter 26 säsonger. Gräns på servern 900 000 |
| Scener | Egen gubbe, eget lag och egen arena i matchmotorn: presentation i ny klubb (`scSign`) och pokallyft (`scCup`), via `scOn`/`scStep`. Telefoner som inte klarar det får den gamla bilden |
| Läget på hemskärmen | `moodOf` läser vad som hände senast: glad, nere, sliten, skadad. Bilderna sparas bara på telefonen (`tekkers-mood`) |
| Egna databaser | Valfritt antal länder, divisioner och klubbar; kalender, cup och upp-/nedflyttning räknas ut ur databasen. Redigerare för struktur, namn, klubbtillhörighet, klubbmärken, utseenden och porträtt. Import och export av databaser och bildpaket (porträtt, märken, matchställ). Allt ligger lokalt i IndexedDB och laddas aldrig upp. Formatet beskrivs i `DATABASE.md` |
| Balans över 26 säsonger | Sex världar: divisionernas nivå står still, 6–12 olika mästare per land, längsta svit 7 |

## Vad som saknas, i ordning

1. Matchen: lagen spelar nu efter tränarens idé (`PLAN`, anfallssätt och höjd). Nästa steg är att det syns tydligare i löpningar och press.
2. Taktisk roll: samma position kan spelas på olika sätt, och tränaren säger vilken han vill ha.
3. Lagkamrater med personlighet, så att vänskap och konflikter känns olika.
4. Co-op: två människor i samma värld. Varje människa har redan en egen plats i sparfilen (`C.hu`), och klubbarna rör aldrig en mänsklig spelare. Kvar: gemensam omgång, synk och matcher ihop.
5. Därefter livet utanför planen.

## Regler

- Djupet ligger i simuleringen. Inga nya mätare att sköta.
- Ingen händelse skrivs ut om den inte har hänt i simuleringen.
- Äldre sparfiler ska alltid gå att öppna (`fresh`, `settle`).
- Sparfilen hålls under 600 000 tecken efter 26 säsonger.
