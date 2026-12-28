# Tekkers Club – matchkärnan

Redigera modulerna här och kör från repots rot med Node 24.

```sh
node scripts/build-match.mjs
node scripts/build-match.mjs --check
node --test match-modules.test.mjs match-engine.test.mjs
```

Versionshantera även public/index.html. Den innehåller en genererad kopia mellan match-bundle-markörerna så att befintlig publicering och offlinekörning fungerar utan en modulserver. Resten av HTML-filen är fortfarande handskriven. Byggverktyget avvisar direktändringar mellan markörerna. Flytta sådana ändringar till respektive modul innan du återställer det genererade blocket.

Bygget stöder namngivna funktionsdeklarationer med unika namn och enkla namngivna importer på en rad från tidigare moduler i scripts/build-match.mjs. Lägg till nya filer i listan där. Undvik modulglobal status, sidoeffekter och referenser till webbläsaren. Importera moduler direkt vid enhetstestning.

## Ansvar

- core/FixedStep räknar 60 Hz. Inkommande tid är millisekunder. Fysik använder sekunder och meter. Matchminuter, paus, nätspel, halvtid och repriser hanteras fortfarande av e2Tick.
- core/MatchEngine styr ordningen. Systemen i matchSystems får ändra samma matchtillstånd E. Ägande och väntande sparkar läses om efter varje fas. think kan stoppa steget för ett nyckelögonblick. core/MatchState uppdaterar spelarnas timers och fördröjda händelser. Befintliga sparformat används.
- physics ansvarar för förflyttning, kroppskontakt, sveptest och bollintegration. gameplay/Dribbling ger bollen hastighet. gameplay/Strike beslutar när en väntande spark är giltig och sparar kontaktpunkten före impulsen. e2Launch väljer fortfarande utgående bollbana i HTML-filen.
- animation delar steglängd och balans med simuleringen och korrigerar fotens mål vid markträff. Mocap, klippval och större delen av riggen ligger kvar i HTML-filen.
- ai/Positioning styr uppdateringstakt och offsidelinje. Taktik och passningsval ligger kvar i e2Targets och e2Decide.
- integration hanterar riktningsbyten, statistik vid bollvinst och överföringen till bildkoordinater. showFrame ändrar tillfälligt visningsvärden och måste följas av återställning.

## Nästa arkitektursteg

Flytta ut mottagning, brytning och tackling från e2Gain, e2Loose och e2TkRun. Logga först varje byte av bollägare med stegnummer och orsak. Testa samtidiga träffar, fri boll och avbruten spark. Låt sedan en enda funktion avgöra konkurrerande anspråk på bollen per steg. Behåll omstart, målvaktsgrepp och straffläggning som uttryckliga undantag. Det är en beteendeförändring och bör jämföras separat med den här versionen.
