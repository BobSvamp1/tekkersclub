# Hur Tekkers Club ser ut

Idén: matchaffisch och presentationsfoto. Ett färgat pappersark, stora tryckta bokstäver och en spelare som står framför dem.
Första etappen gäller fyra skärmar (första skärmen, skapa spelare, karriärens hem, klubbens hem). Resten av spelet har kvar det gamla utseendet tills riktningen är godkänd.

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

- Rubriker: Big Shoulders 800, tryck 900. Text: Fira Sans 400, 500 och 600. Båda ligger i spelet och har fri licens (OFL).
- Inga rundade hörn, ingen genomskinlig glaseffekt, ingen glöd och ingen låda runt text.
- Spelarbilderna tas av spelets egen motor (`src/career/heroes.js`), en gång, och sparas bara på enheten. Kan enheten inte det används de gamla bilderna eller korten.
- Rörelse: trycket byter när dagen byter, bindeln sträcker sig, arket växer. Högst en halv sekund, och av vid "minska rörelse".
- Handkontroll: bindeln markerar sig själv, allt annat får en rak vit och svart ram. LB och RB byter sida.
- Mobil: ett ark på höjden, det viktigaste längst ner vid tummen. Dator: hela bredden, menyn överst. Liggande mobil har egen uppställning.
