# Hur Tekkers Club ser ut

Idén: matchaffisch och presentationsfoto. Ett färgat pappersark, stora tryckta bokstäver och en spelare som står framför dem.
Gäller hela spelet: karriären, Club, matchmenyerna, inställningar, databaser och startsidan. Telefonen i karriären är undantaget. Den ska se ut som en riktig telefon.

## Vad som inte fungerade i det gamla
- Samma marinblå på allt, och marinblå lådor ovanpå. Klubbens färg syntes bara i en list.
- En gul knapp i full bredd längst ner på varje skärm, och lika stora rubriker överallt.
- Spelaren var liten, platt belyst och stod mot en tom bakgrund.
- På dator: mobilens spalt mitt på skärmen, med menyn kvar längst ner.
- Att skapa spelare såg ut som ett formulär.

## Delarna
| Del | Var | Regel |
|---|---|---|
| Pappret | `--pa` | Klubbens första färg i karriären (`sheetC`), vitt innan man har en klubb, husets gula `#ffd60a` i Club, motståndarens färg bredvid (`tkOther`). |
| Bläcket | `--pi` | Vitt eller svart `#101211`. Pappret justeras tills små ord går att läsa, minst 4,5:1 (`tkRead`). |
| Trycket | `tkPrint` | Ett ord så brett som arket, alltid bakom spelaren. Namnet, veckodagen eller klubben. Ett per skärm. |
| De två strecken | `.tkm`, `.tkb` | Kommer från tröjans bröst. Används för det som räknas eller är valt. Lutning 14 grader. |
| Bindeln | `.tkband` | Den enda stora knappen på skärmen. Kommer in från kanten och sträcker sig när den är vald. |
| Baksidan | `--tar` | Svart, bara ord. Allt som inte är skärmens huvudsak. |

- Rubriker: Big Shoulders 800, tryck 900. Text: Inter 400, 500 och 600. Rubriktypsnittet används från ungefär 21 punkter och uppåt och för siffror. Namn i listor, knappar i menyn och all liten text är Inter. Båda ligger i spelet och har fri licens (OFL).
- Inga rundade hörn, ingen genomskinlig glaseffekt, ingen glöd och ingen låda runt text.
- Spelarbilderna tas av spelets egen motor (`src/career/heroes.js`), en gång, och sparas bara på enheten. Kan enheten inte det används de gamla bilderna eller korten.
- Rörelse: trycket byter när dagen byter, bindeln sträcker sig, arket växer. Högst en halv sekund, och av vid "minska rörelse".
- Handkontroll: bindeln markerar sig själv, allt annat får en rak vit och svart ram. LB och RB byter sida.
- Mobil: ett ark på höjden, det viktigaste längst ner vid tummen. Dator: hela bredden, menyn överst. Liggande mobil har egen uppställning.

## Sidorna
- Varje huvudsida börjar med ett ark (`tkHead`, `.sea`, `.st-m`, `.rsh`): ett tryckt ord, vad det gäller och en bindel. Under arket är det svart med ord och linjer.
- Arkets färg betyder något: husets gula för klubben, motståndarens färg före match, paketets metall i butiken, cupens färg i cupen, lila för draften.
- Val görs med ord. Det valda får ett tjockt streck under sig, eller ett lutat streck framför sig i en lista.
- Dialoger är en svart lapp med sned överkant.
- Spelarkorten är lutade ark i nivåns färg: siffran stor, mannen framför, namnet på en mörk remsa (`src/ui/css/cards.css`).
- Paketöppningen: paketets ark, rivningen, mörker, land, position, klubb, mannen, alla kort. Ljus och färg finns bara där något händer.
- Matchens egna skyltar (`hud.css`) är kvar som de var, så att inget ritas om under spel.

## CSS-filerna, i ordning
`print.css` grunddelar, `skin.css` allt som saknar egen sida, `cards.css`, `cover.css` första skärmen, `studio.css` skapa karriär, `dayhome.css` karriärens hem och ram, `pages.css` Clubs sidor, redigera klubb, databaser och startsida, `fixture.css` klubbens hem och liggande telefon, `matchpages.css` före, under paus och efter match, `sheets.css` karriärens övriga sidor.
Äldre filer ligger kvar under dem för uppställning och mått. De kan städas bort bit för bit.

## Finputsningen
- **Platser** (`tkEnv`, `rooms.css`). Varje skärm utspelar sig någonstans. Hem: planen på träningsdagar, omklädningsrummet på gymdagar, taktiktavlan, gården på lediga dagar och tunneln på matchdagen. Ligan: läktaren. Agenten: ett rum med persienner. Landslaget och draften: tyg. Butiken: folie. Cupen: pokalen. Säsongen: strålkastarna. Vinst: målnätet. Förlust: omklädningsrummet. De två strecken finns bara kvar på första skärmen och på klubbens hem.
- **Slöjan** (`--veil`) drar undan platsen där det står ord.
- **Spelaren** (`HRP` i `heroes.js`) fotograferas med en lampa framifrån och en bakifrån i klubbens färg. Ställningarna är ögonblick ur de inspelade rörelserna, en för varje läge. Kameran följer längden så att inget huvud kapas.
- **Rörelse** (`polish.css`): trycket kommer från det håll man bläddrar, bindeln från kanten, platsen tonar in. Allt är på plats efter en tredjedels sekund och klart efter en halv. Spelaren andas. Allt är av vid "minska rörelse".
- **Tryck**: rader ger efter åt sidan, knappar åt höger, flikar tonar.
- **Matchen som linje**: målen står på minuten de gjordes, ovanför det som hände i matchen.
