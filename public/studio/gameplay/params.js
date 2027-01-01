/* What every number of the match engine means. The numbers themselves, and what they are from the start, live in the game (src/match/core/Tuning.mjs); this is only the text and the
   limits that Gameplay Studio shows. A test sees to it that both lists hold the same names.
   A line: id | name | unit | lowest | highest | step | what it does. '# ' starts a group, '= ' a category.
   Metres and seconds are the match's own: the match runs flow.speed times faster than the clock on the wall */
const TEXT=`
= move Movement
# Fart
move.base|Grundfart|m/s|3|8|0.05|Toppfart för en spelare med 0 i fart. Läggs ihop med fartdelen nedan.
move.pace|Fart från attributet|m/s|0|9|0.05|Så mycket snabbare en spelare med 100 i fart (PAC) är än en med 0. Högre värde ger större skillnad mellan snabba och långsamma.
move.scale|Sprinthastighet, alla|×|0.6|1.6|0.01|Skalar toppfarten för alla utespelare i båda lagen, med och utan boll.
move.cruise|Löpning utan sprint|×|0.4|1|0.01|Andel av toppfarten när spelaren springer utan att ge allt.
move.jog|Jogg|×|0.3|1|0.01|Andel av toppfarten när han joggar.
move.walk|Gång|×|0.1|0.8|0.01|Andel av toppfarten när han går.
# Acceleration
move.accScale|Acceleration, alla|×|0.4|3|0.02|Skalar all kraft i benen: start, broms och sväng på en gång.
move.accBase|Grundacceleration|m/s²|1|12|0.1|Acceleration för en spelare med 0 i fart.
move.accPace|Acceleration från fart|m/s²|0|10|0.1|Tillägg för en spelare med 100 i fart.
move.accRun|Tillägg vid sprint|m/s²|0|6|0.1|Extra kraft när han sprintar.
move.accYou|Tillägg för din spelare|m/s²|0|10|0.1|Extra kraft för den du styr, så att spaken svarar direkt.
move.accYouDri|Tillägg för din dribbling|m/s²|0|10|0.1|Extra kraft för den du styr, vid 100 i dribbling.
move.push|Kraft i starten|×|0.4|4|0.05|Hur mycket av accelerationen som finns när han står still.
move.fall|Kraften avtar med farten|×|0|0.98|0.01|0 = lika stark acceleration i full fart. 0,98 = nästan ingen kraft kvar nära toppfarten.
move.fallCurve|Hur kraften avtar|exponent|0.3|3|0.05|1 är en rak linje. Lägre ger tröghet tidigare, högre sparar kraften längre.
# Inbromsning
move.brake|Bromskraft|×|0.3|5|0.05|Hur snabbt farten tas bort jämfört med accelerationen.
move.stop|Planerad inbromsning|m/s²|2|25|0.2|Hur sent han börjar bromsa inför en plats han ska stanna på. Högre är senare och tvärare.
# Riktningsändringar
move.turn|Svängkraft i låg fart|×|0.3|5|0.05|Kraft i sidled när han knappt rör sig.
move.turnSpeed|Tappad svängkraft i hög fart|×|0|1.5|0.02|Så mycket av svängkraften som försvinner i full sprint. Högre ger vidare svängar i fart.
move.turnOff|Sväng utan boll|×|0.3|2|0.02|Svängkraft utan bollen.
move.turnOffDri|Sväng utan boll, dribbling|×|0|1.5|0.02|Tillägg vid 100 i dribbling.
move.turnBall|Sväng med boll|×|0.3|2|0.02|Svängkraft med bollen vid fötterna.
move.turnBallDri|Sväng med boll, dribbling|×|0|1.5|0.02|Tillägg vid 100 i dribbling.
# Kroppsvikt och momentum
move.weight|Vikten gör trögare|per poäng|0|0.01|0.0005|Så mycket sämre en stark spelare (PHY över 70) accelererar, bromsar och svänger för varje poäng.
move.passKeep|Fart kvar i passningen|×|0.1|1|0.02|Hur mycket av farten han behåller när han slår en passning åt sidan.
move.passKeepFace|Fart kvar när han är vänd rätt|×|0|0.9|0.02|Tillägg när passningen går åt samma håll som han springer.
move.space|Avstånd mellan medspelare|m|0|5|0.1|Närmare än så här glider medspelare isär.
move.spacePush|Kraft isär|×|0|5|0.1|Hur bestämt de glider isär.
# Med boll och trötthet
move.ballTop|Fart med boll|×|0.4|1.2|0.01|Andel av toppfarten med bollen, vid 0 i dribbling.
move.ballTopDri|Fart med boll, dribbling|×|0|0.6|0.01|Tillägg vid 100 i dribbling.
move.ballTopAI|Datorns fart med boll|×|0.5|1.2|0.01|Gäller bara när datorn för bollen.
move.tire|Tunga ben med bollen|×|0|0.4|0.01|Så mycket fart du tappar när du har sprungit med bollen i fem sekunder.

= anim Animation
# Kroppen i start och broms
anim.lean|Lutning i starten|×|0|0.8|0.02|Hur mycket han lutar sig in i de första stegen. 0 = så upprätt som förut.
anim.brake|Lutning bakåt vid broms|×|0|0.6|0.02|Hur mycket han sätter sig bakåt när han bromsar.
anim.sink|Tyngdpunkten sjunker|m|0|0.12|0.005|Hur mycket höften sjunker och flyttas när han startar eller bromsar. För mycket ger sittande löpning.
# Vändningar
anim.half|Helomvändning med hela kroppen|av/på|0|1|1|1 = han bromsar på ett utfall, roterar över foten och trycker ifrån när han vänder om i fart utan boll. 0 = som förut.

= dribble Dribbling & Ball Control
# Avstånd och touch
dribble.front|Bollen framför foten|m|0.2|1|0.01|Hur långt framför kroppen bollen ligger i låg fart.
dribble.frontRun|Längre fram i fart|m|0|0.8|0.01|Så mycket längre fram den ligger i full fart.
dribble.touch|Touchens längd i låg fart|m|0|0.6|0.01|Hur långt bollen rullar iväg vid varje touch.
dribble.touchStep|Touch vid varje steg|m|0|1|0.01|Tillägg i fart när han rör bollen vid varje steg.
dribble.touchTwo|Touch vartannat steg|m|0|1.5|0.01|Tillägg i fart när han rör bollen vartannat steg.
dribble.twoSpeed|Fart för glesare touch|m/s|2|12|0.1|Över den här farten, på fri yta, rör han bollen vartannat steg. Högre värde ger tätare touch.
dribble.touchPoor|Touch utan teknik|×|0.5|3|0.05|Hur mycket längre touchen blir för en spelare med låg dribbling.
dribble.touchTech|Teknik kortar touchen|×|0|1.5|0.05|Så mycket kortare den blir med hög dribbling.
dribble.catchUp|Hur hårt foten når bollen|m/s|1|10|0.1|Största fartskillnad en touch kan ge bollen. Lägre känns lösare, högre klistrar.
dribble.hold|Fotens fart i vändning|m/s|1|14|0.1|Största fartskillnad foten kan ge bollen när han vänder, stannar eller drar med sig den.
# Motståndare nära
dribble.pressNear|Avstånd för press|m|1.5|7|0.1|Närmare än så här börjar en motståndare påverka bollföringen.
dribble.touchPress|Kortare touch under press|×|0|0.95|0.01|Så mycket kortare touchen blir med en man på sig.
dribble.away|Bollen bort från motståndaren|m|0|0.6|0.01|Hur långt åt sidan han för bollen, bort från en motståndare.
dribble.awayTech|Bort från motståndaren, teknik|m|0|0.6|0.01|Tillägg vid hög dribbling.
# Vändningar
dribble.cut|Vinkel för stor vändning|cos|-0.5|0.98|0.02|När du pekar mer än så här från löpriktningen är det en vändning: nästa touch kommer så fort en fot hinner. 0,72 är 44 grader, 0 är 90 grader.
dribble.around|Så långt runt i en touch|grader|40|180|5|Större vändningar tar två touchar eller fler. Högre värde drar bollen närmare benen.
dribble.again|Tid till touchen efter|s|0.08|0.6|0.01|Efter vändningstouchen kommer nästa tidigast så här snart.
dribble.guide|Foten följer med bollen|s|0|0.25|0.01|Så länge ligger foten kvar på bollen när den ska byta håll. 0 ger en kort stöt.
# Foten och bollen
dribble.notice|Så fel får bollen ligga|m|0.05|0.8|0.01|Hamnar bollen längre än så här från där foten väntar den, planerar han om till en tidigare touch. Lägre ger fler touchar.
dribble.react|Kortaste tid till en touch|s|0.02|0.3|0.01|Från att du ändrar riktning tills en fot tidigast är på bollen.
dribble.pause|Kortaste tid mellan två touchar|s|0.03|0.5|0.01|Gäller när han planerar om.
dribble.rush|Så mycket snabbare får han stega|×|1|3|0.05|För att få rätt fot till bollen i tid. Högre reagerar snabbare men kan se trippigt ut.
dribble.over|Bollens fart över hans egen|m/s|0.5|6|0.1|Så mycket fortare än han själv får bollen gå efter en touch.
dribble.after|Springer efter bollen|m|0.6|2|0.02|Ligger bollen längre bort än så här viker han av mot den i stället för att springa ifrån den.
dribble.clear|Avstånd till stödbenet|m|0|0.5|0.01|Bollen skickas aldrig närmare kroppen än så här på väg till nästa touch.
dribble.home|Så noga stillastående|m|0.04|0.6|0.01|Står han still rättar han bollen när den ligger längre än så här från sin plats framför foten.
# Tappa bollen
dribble.heavy|Gräns för misslyckad touch|belastning|0.1|1.5|0.02|Fart, press, sväng och acceleration minus teknik. Över gränsen blir touchen för lång. Lägre ger fler misstag.
dribble.heavyMin|Misslyckad touch, minst|m|0.1|2|0.02|Hur långt bollen går iväg när gränsen precis passeras.
dribble.heavyAdd|Misslyckad touch, tillägg|m|0|2|0.02|Tillägg när det går riktigt fel.
dribble.reach|Räckvidd för bollkontroll|m|0.7|2.5|0.02|Längre bort än så här når ingen fot bollen. Då får han springa ifatt den.
dribble.letGo|Bollen är tappad direkt|m|1|4|0.05|Längre bort än så här räknas bollen som fri med en gång.
dribble.letGoTime|Tid utanför räckvidd|s|0.02|1|0.02|Så länge får bollen vara utom räckvidd innan han har tappat den.
dribble.early|Fånga en boll på väg bakåt|m|0|0.8|0.01|Kommer bollen närmare kroppen än så här innan foten är där gör han en ny touch i förtid.
# Bollskydd
dribble.shield|Bollen vid bollskydd|m|0.25|1|0.01|Hur långt från kroppen han håller bollen när han skärmar av.
body.shieldNear|Avstånd för bollskydd|m|1|4|0.05|Så nära måste motståndaren vara för att han ska vända ryggen till.
body.shieldKeep|Bollskyddet släpper|m|1|5|0.05|Så långt bort slutar det igen. Ska vara större än avståndet ovan.
body.shieldTime|Tid han orkar|s|0.2|6|0.1|Så länge en svagare spelare kan skärma av.
body.shieldStrong|Tid, tillägg för styrka|s|0|6|0.1|Tillägg när han är mycket starkare.
# Finter
dribble.skillPause|Tid mellan finter|s|0.3|6|0.1|Så lång tid måste gå mellan två finter.
dribble.skillBase|Chans att finten lyckas|andel|0|1|0.01|Mot en jämbra motståndare. Avstånd och hans balans avgör resten.
dribble.skillDri|Dribbling mot försvar|×|0|4|0.05|Hur mycket skillnaden i attribut betyder.
dribble.skillOut|Fart ur kroppsfinten|m/s|2|11|0.1|Farten när han kommer ur finten.
dribble.spinOut|Fart ur piruetten|m/s|2|11|0.1|Farten när han kommer ur piruetten.
dribble.turnOut|Fart ur dragningen bakåt|m/s|1|11|0.1|Farten när han vänt bort.
# Mottagning och förstatouch
touch.reachYou|Din räckvidd|m|0.4|1.8|0.01|Så nära måste bollen komma för att du ska ta emot den.
touch.reachAI|Datorns räckvidd|m|0.3|1.8|0.01|Samma för datorns spelare. Styr också hur ofta de bryter passningar.
touch.own|Bollfart han klarar, egen passning|m/s|5|35|0.5|Vid låg teknik. Kommer bollen snabbare studsar den ifrån honom.
touch.against|Bollfart han klarar, brytning|m/s|3|35|0.5|Samma för motståndarens passningar. Lägre ger färre brytningar.
touch.tech|Tillägg för teknik|m/s|0|30|0.5|Så mycket mer en spelare med 95 klarar.
touch.you|Tillägg för din spelare|m/s|0|15|0.5|Extra marginal för den du styr.
touch.stretch|Svårare på utsträckt ben|×|0|0.95|0.01|Så mycket sämre det går när bollen kommer vid sidan om.
touch.sprint|Svårare i full fart|×|0|0.9|0.01|Så mycket sämre det går i sprint.
touch.react|Tid att se en motståndares passning|s|0|1|0.01|Hinner han inte se den är den svår att ta. Högre ger färre brytningar på nära håll.
touch.dead|Dribbling för perfekt dämpning|poäng|60|120|1|Från det här värdet dör en vanlig boll vid foten.
touch.base|Grundstuds|m|0|1.5|0.01|Hur långt en enkel boll studsar från en dålig tekniker.
touch.speed|Hård passning|m|0|2.5|0.02|Tillägg när passningen är hård.
touch.air|Boll i luften|m|0|1.5|0.02|Tillägg när bollen kommer i luften.
touch.near|Man i ryggen|m|0|1.5|0.02|Tillägg när en motståndare är närmare än 2,2 m.
touch.fast|I full sprint|m|0|1.5|0.02|Tillägg när han själv sprintar. Gäller även bra tekniker.
touch.turn|Vändning i mottagningen|m|0|1.5|0.02|Tillägg när han vill tillbaka dit bollen kom ifrån. Gäller även bra tekniker.
touch.time|Tid tills han har den igen|s|0.1|1.5|0.01|Hur länge förstatouchen är öppen för motståndaren.
touch.timeAdd|Tid efter dålig touch|s|0|1.5|0.01|Tillägg för en dålig touch.

= ball Ball Physics
# Luft
ball.gravity|Gravitation|m/s²|2|25|0.05|Hur snabbt bollen faller. Skott, lobbar och inlägg räknar om sin bana själva.
ball.drag|Luftmotstånd|1/m|0|0.08|0.001|Så mycket luften bromsar en boll i luften. 0 är inget motstånd.
# Underlag
ball.dryRoll|Rullmotstånd, torrt|m/s²|0.1|6|0.05|Inbromsning när bollen rullar på torrt gräs.
ball.rainRoll|Rullmotstånd, regn|m/s²|0.1|6|0.05|Samma i regn.
ball.snowRoll|Rullmotstånd, snö|m/s²|0.1|8|0.05|Samma i snö.
ball.rollDrag|Motstånd i hög fart|1/m|0|0.06|0.001|Extra inbromsning på marken som växer med farten.
ball.drySkid|Markfriktion, torrt|m/s²|0.3|12|0.1|Inbromsning innan bollen börjat rulla, när den glider mot gräset.
ball.rainSkid|Markfriktion, regn|m/s²|0.3|12|0.1|Samma i regn. Lägre ger en boll som skjuter iväg.
ball.snowSkid|Markfriktion, snö|m/s²|0.3|12|0.1|Samma i snö.
# Studs och energiförlust
ball.dryBounce|Studs, torrt|×|0.1|0.95|0.01|Andel av fallhastigheten som blir kvar efter studsen.
ball.rainBounce|Studs, regn|×|0.1|0.95|0.01|Samma i regn.
ball.snowBounce|Studs, snö|×|0.1|0.95|0.01|Samma i snö.
ball.bounceFall|Hårda studsar dämpas|per m/s|0|0.05|0.001|Så mycket sämre bollen studsar för varje m/s den faller.
ball.bounceLoss|Fartförlust i studsen|×|0|0.6|0.01|Fart framåt som försvinner vid en studs.
ball.post|Stolpens studs|×|0.1|0.95|0.01|Fart kvar när bollen träffat stolpen.
ball.bar|Ribbans studs|×|0.1|0.95|0.01|Fart kvar när bollen träffat ribban.
# Rotation
ball.grip|Grepp i studsen|×|0|0.6|0.005|Hur mycket gräset hugger tag i bollen när den studsar och sätter fart på rotationen.
ball.spinUp|Fart i rotationen|×|0.2|4|0.05|Hur snabbt en glidande boll börjar rulla.

= pass Passing
# Fart längs marken
pass.ground|Grundfart|m/s|3|20|0.1|Farten på en passning längs marken, plus tillägg för avståndet.
pass.groundDist|Fart per meter|m/s per m|0|1.5|0.01|Hur mycket hårdare en längre passning slås.
pass.groundMin|Lägsta fart|m/s|3|20|0.1|Även den kortaste passningen får minst den här farten.
pass.groundMax|Högsta fart|m/s|12|45|0.5|Hårdare än så slås ingen passning längs marken.
pass.roll|Rullar från start|×|0|1|0.02|0 = bollen glider först. 1 = den rullar direkt och tappar mindre fart.
# Precision
pass.err|Felmarginal|rad|0|0.8|0.005|Största möjliga spridning. Krymper med högre passningsattribut.
pass.errCurve|Attributets betydelse|exponent|0.3|4|0.05|Högre skiljer bra passare tydligare från dåliga.
pass.errMin|Fel för de bästa|rad|0|0.05|0.001|Så här mycket kan även en 99:a missa.
pass.errBody|Fel från läget|×|0|3|0.05|Kropp, balans, press och löpriktning. Drar åt ett bestämt håll, är ingen slump.
pass.errLuck|Fel från slumpen|×|0|2|0.02|Den mänskliga delen.
# Passningsassistans
pass.aim|Din riktning|vikt|0|12|0.1|Hur mycket spaken styr valet av mottagare.
pass.safe|Den säkra passningen|vikt|0|6|0.05|Hur mycket spelet föredrar en passning som går fram.
pass.meet|Styr mötet med bollen|m|0|2|0.02|Hur långt åt sidan du kan dra din spelare när han går mot en passning.
# Genomskärare
pass.runLead|Framförhållning|m/s|5|30|0.2|Lägre värde lägger bollen längre framför löparen.
pass.runMax|Längsta framförhållning|s|0.7|4|0.05|Så långt fram i löpningen får bollen läggas.
# Lobbar och inlägg
pass.loft|Lobb, grundfart|m/s|4|20|0.1|Fart framåt på en hög passning.
pass.loftDist|Lobb, fart per meter|m/s per m|0|1|0.01|Hur mycket hårdare en längre lobb slås. Högre ger flackare bana.
pass.loftMin|Lobb, lägsta fart|m/s|4|20|0.1|Den korta lobbens fart.
pass.loftMax|Lobb, högsta fart|m/s|12|40|0.5|Den långa lobbens fart.
pass.backspin|Underskruv i lobben|m/s|0|12|0.1|Bakåtskruv som bromsar bollen när den landar.
pass.cross|Inlägg, grundfart|m/s|6|25|0.1|Fart framåt på hörnor, frisparkar in i straffområdet och inlägg du slår själv. Datorns inlägg i spelet slås som lobbar.
pass.crossDist|Inlägg, fart per meter|m/s per m|0|1.2|0.01|Hur mycket hårdare ett längre inlägg slås.
pass.crossMin|Inlägg, lägsta fart|m/s|6|25|0.1|Det korta inläggets fart.
pass.crossMax|Inlägg, högsta fart|m/s|15|45|0.5|Det långa inläggets fart.
pass.crossBend|Inläggets skruv|rad/s|0|1|0.01|Hur mycket ett inlägg svänger in mot målet.
# Tid till bollkontakt
pass.wind|Kort passning|s|0.03|0.6|0.005|Tid från beslut till att foten träffar bollen.
pass.windLong|Lång eller genomskärare|s|0.03|0.6|0.005|Samma för passningar över 15 m.
pass.windLoft|Lobb och inlägg|s|0.03|0.8|0.005|Samma för höga bollar.
pass.windHurry|Snabbare under press|s|0|0.15|0.005|Så mycket tid han sparar med en man på sig. Gäller även skott.

= shot Shooting
# Kraft
shot.speed|Grundfart|m/s|8|35|0.2|Skottets fart vid 0 i skott.
shot.speedSho|Fart från attributet|m/s|0|30|0.2|Tillägg vid 100 i skott.
shot.power|Hårt skott|×|0.8|1.8|0.01|Långskott från starka skyttar.
shot.tap|Fart vid kort tryck|×|0.2|1.5|0.01|Andel av farten du får utan att hålla in knappen.
shot.charge|Fart från laddning|×|0|1.5|0.01|Tillägg när knappen hållits in hela vägen.
shot.chargeTime|Tid till fullt|s|0.2|3|0.05|Så länge du håller in för full kraft.
shot.wind|Skottförberedelse|s|0.03|0.8|0.005|Tid från beslut till att foten träffar bollen.
# Precision, dina skott
shot.assist|Siktets träffsäkerhet|×|0|1.5|0.01|Så stor del av felmarginalen som blir kvar när du siktar själv. Lägre är snällare.
shot.stray|Spridning för de bästa|m|0|2|0.01|Så långt från siktet ett skott kan hamna på 15 meters håll.
shot.straySho|Spridning från attributet|m|0|6|0.05|Tillägg vid 0 i skott.
shot.strayPress|Man i ryggen|×|0|2|0.05|Så mycket sprids skottet av press.
shot.strayPower|Full kraft|×|0|2|0.05|Så mycket sprids det av att ladda fullt.
shot.weak|Fel fot|×|1|4|0.05|Spridning med den sämre foten. Gäller bara spelare du skapat själv, som i karriären. Studions spelare är tvåfotade.
shot.first|Skott på första touch|×|1|4|0.05|Spridning när bollen inte tas ner först.
# Precision, alla skott
shot.err|Grundfel|rad|0|0.08|0.001|Spridning även för den bästa.
shot.errSho|Fel från attributet|rad|0|0.8|0.005|Tillägg vid 0 i skott.
shot.errPress|Fel från press|rad|0|0.2|0.005|Tillägg med en man tätt på sig.
shot.errDist|Avstånd per radian|m|150|3000|10|Lägre ger fler missade långskott.
# Sikte och höjd
shot.angle|Vinkel till stolpen|rad|0.2|1.5|0.01|Så mycket du ska vrida spaken från målets mitt för att träffa intill stolpen. 0,66 är 38 grader.
shot.width|Yttersta siktet|m|1.5|3.6|0.02|Så långt från mitten du kan sikta. Stolpen står på 3,66.
shot.over|Laddning som går över ribban|×|0.5|1|0.01|Håller du in längre än så här går skottet över.
shot.lift|Bakåtlutad kropp|m|0|3|0.05|Så mycket högre skottet går när han är i obalans.
# Skruv och nick
shot.curl|Skruv|rad/s|0|1|0.01|Placerade skott från spelare med minst 80 i skott.
shot.curlSho|Skruv från attributet|rad/s|0|1.5|0.01|Tillägg för de allra bästa.
shot.head|Nickens fart|m/s|4|25|0.2|Nick på mål vid 0 i styrka.
shot.headPhy|Nick, styrka|m/s|0|20|0.2|Tillägg vid 100 i styrka.

= defend Defending
# Tacklingens räckvidd
tackle.reach|Stående tackling|m|0.5|2|0.01|Så långt når foten vid 0 i försvar.
tackle.reachDef|Tillägg för försvar|m|0|1|0.01|Tillägg för en bra försvarare.
tackle.slideReach|Glidtackling|m|0.7|3|0.02|Så långt når foten.
tackle.slideReachDef|Tillägg för försvar, glid|m|0|1.5|0.01|Tillägg för en bra försvarare.
tackle.ball|Träffyta mot bollen|m|0.1|0.6|0.01|Så nära bollens mitt måste foten komma.
tackle.leg|Träffyta mot benet|m|0.05|0.5|0.01|Så nära benet blir det träff på mannen. Mindre ger färre regelbrott.
# Timing
tackle.time|Tid tills foten är framme|s|0.05|0.6|0.005|Tid från beslut till att benet är utsträckt i en stående tackling.
tackle.timeDef|Snabbare med försvar|s|0|0.2|0.005|Så mycket snabbare en bra försvarare är.
tackle.slideTime|Tid, glidtackling|s|0.05|0.8|0.005|Tid tills foten är framme i en glidtackling.
tackle.slideTimeDef|Snabbare med försvar, glid|s|0|0.2|0.005|Så mycket snabbare en bra försvarare glider in.
tackle.hold|Foten ligger kvar|s|0|0.6|0.01|Så länge foten kan träffa efter att den är framme.
tackle.slideHold|Foten ligger kvar, glid|s|0|1|0.01|Så länge foten kan träffa i en glidtackling.
tackle.steer|Korrigering på vägen|rad/s|0|15|0.1|Hur mycket han kan rätta till riktningen under tacklingen.
tackle.steerDef|Korrigering, försvar|rad/s|0|20|0.1|Tillägg för en bra försvarare.
tackle.slideSteer|Korrigering, glid|rad/s|0|8|0.1|Hur mycket han kan ändra riktning när han glider.
tackle.slideSteerDef|Korrigering, glid och försvar|rad/s|0|8|0.1|Tillägg för en bra försvarare.
# Kraft
tackle.block|Kraft i bollträffen|×|0.1|2|0.02|Hur mycket av fotens fart bollen får.
tackle.slideBlock|Kraft i bollträffen, glid|×|0.1|2|0.02|Samma för en glidtackling.
tackle.hook|Tar med sig bollen|×|0|1|0.01|Hur ofta bollen följer med tacklaren i stället för att sticka iväg.
tackle.slideHook|Tar med sig bollen, glid|×|0|1|0.01|Samma för en glidtackling.
tackle.maxOut|Bollens högsta fart ut|m/s|3|25|0.5|Hårdare än så lämnar bollen aldrig en tackling.
tackle.slideMin|Lägsta fart i gliden|m/s|0|9|0.1|Även den som står still glider så här fort.
tackle.slidePush|Skjuter ifrån|m/s|0|6|0.1|Extra fart när han kastar sig.
# Återhämtning
tackle.miss|Ur balans efter miss|s|0|2|0.02|Så länge kan han inte göra något nytt.
tackle.slideMiss|Ur balans efter missad glid|s|0|3|0.02|Tid efter att han rest sig.
tackle.missPoor|Tillägg för dålig försvarare|s|0|2|0.02|Extra tid ur balans vid lågt försvar.
# Balans i närkampen
body.radius|Kroppens storlek|m|0.4|1.1|0.01|Så nära kan två spelares mitt komma varandra.
body.low|Storlek vid glid och fall|m|0.2|0.9|0.01|Samma när en av dem ligger ner.
body.balance|Tröghet mot knuffar|×|0.2|2|0.01|Högre gör alla svårare att flytta.
body.balancePhy|Tröghet från styrka|per poäng|0|0.03|0.0005|Tillägg för varje poäng i styrka.
body.impact|Hur mycket en krock syns|×|0|1|0.01|Hur mycket kroppen vajar av en kollision. Syns bara, ändrar inte vem som vinner.
body.shoulder|Avstånd för axel mot axel|m|0.7|2|0.01|Så nära måste de springa för att börja luta sig mot varandra.
body.strength|Styrkeskillnad|poäng|10|120|1|Lägre värde gör att styrka avgör mer.
body.lean|Luta sig in|×|0|1|0.01|Vad du vinner på att styra in i motståndaren.
body.drag|Duellen bromsar|1/s|0|4|0.05|Fart bollföraren tappar medan de lutar sig mot varandra.
body.bounceOff|Försvararen studsar bort|gräns|0.05|1.5|0.01|Lägre gör att bollföraren oftare skakar av sig honom.
body.lose|Bollföraren tappar bollen|gräns|0.1|1.5|0.01|Högre gör det svårare att knuffa av honom.
body.shove|Knuffens kraft|m/s|0|4|0.05|Fart i sidled för den som förlorar en knuff.
tackle.stable|Balans mot tackling|m/s|0.5|10|0.1|Så hårt måste han träffas för att falla, vid låg balans.
tackle.stableDri|Balans från attribut|m/s|0|10|0.1|Tillägg för dribbling och styrka.
tackle.wobble|Gräns för att vackla|×|0.1|2|0.05|Träffens kraft mot balansen.
tackle.stagger|Gräns för att snubbla|×|0.2|3|0.05|Ska vara högre än gränsen för att vackla.
tackle.fall|Gräns för att falla|×|0.3|4|0.05|Ska vara högre än gränsen för att snubbla.
# Din markering
tackle.contain|Avstånd när du håller Contain|m|0.8|4|0.05|Så nära bollföraren ställer sig din spelare. Finns i den klassiska kontrollen.

= keeper Goalkeepers
# Reaktion och räckvidd
keeper.react|Reaktionstid|s|0|0.6|0.005|Vid 50 i målvakt. Skymd sikt, styrning och fel fot läggs till.
keeper.reactGk|Snabbare med attribut|s|0|0.25|0.005|Så mycket snabbare vid 95.
keeper.arm|Räckvidd utan rörelse|m|0.1|1.2|0.01|Det kroppen täcker när han står still.
keeper.arms|Armarna|m|0|1.2|0.01|Räckvidd de första 0,12 sekunderna.
keeper.armsGk|Armarna, attribut|m|0|0.6|0.01|Tillägg för en bra målvakt.
keeper.push|Frånskjut i sidled|m/s|0.5|9|0.05|Hur snabbt han kommer ut i sidled när han kastar sig.
keeper.pushGk|Frånskjut, attribut|m/s|0|6|0.05|Tillägg för en bra målvakt.
keeper.max|Längsta räckvidd|m|1|4|0.02|Fullt utsträckt utan att ta steg.
keeper.maxGk|Längsta räckvidd, attribut|m|0|1.5|0.02|Tillägg för en bra målvakt.
keeper.high|Höga bollar är svårare|m per m|0|4|0.05|Räckvidd han tappar för varje meter över 1,95.
keeper.fast|Hårda skott är svårare|m per m/s|0|0.3|0.005|Räckvidd han tappar för varje m/s över 25.
keeper.block|Reflexräddning mitt på|m/s|1|15|0.1|Högre värde gör att han oftare hinner bort från ett skott rakt på. Lägre ger fler reflexräddningar.
# Grepp och returer
keeper.hold|Skottfart han håller|m/s|5|45|0.5|Hårdare skott än så boxas ut i stället för att fångas.
keeper.holdGk|Skottfart, attribut|m/s|0|30|0.5|Tillägg för en bra målvakt.
keeper.catchAt|Marginal för grepp|m|0|1.5|0.01|Så mycket längre än nödvändigt han måste nå för att fånga bollen.
keeper.rebound|Returens fart|×|0|1|0.01|Andel av skottets fart som studsar tillbaka. Räknas bara när det blir mer än den lägsta farten.
keeper.reboundMin|Returens lägsta fart|m/s|1|20|0.1|Så fort går bollen ut från målet även efter ett löst skott. Styr de flesta returer.
keeper.parry|Fart på parader åt sidan|m/s|2|20|0.1|Hur fort bollen går utanför stolpen efter en utsträckt räddning.
# Position och rörelse
keeper.out|Hur långt ut han står|m|1.4|10|0.1|När motståndarna är inom räckhåll för skott.
keeper.outFall|Närmare linjen på fel avstånd|m per m|0|0.4|0.005|Så mycket han backar när bollen är närmare eller längre bort än 17 m.
keeper.run|Löpfart|×|0.4|1.6|0.01|Skalar målvaktens löpning, även utrusningar.
keeper.shuffle|Förflyttning i sidled inför räddning|m/s|1|12|0.1|Hur fort han kliver för att få kroppen bakom bollen.
# Utrusningar
keeper.rushFrom|Rusar ut inom|m|3|40|0.5|Avstånd till bollföraren när ingen försvarare är emellan.
keeper.rush|Hur långt ut|×|0|1|0.01|Andel av avståndet till bollen.
keeper.rushAdd|Hur långt ut, tillägg|m|0|8|0.1|Fast avstånd som läggs till.

= ai AI & Tactics
# Press
ai.pressLine|Presshöjd|m|16|62|1|Avstånd från motståndarens mål där laget börjar jaga. Lägre är högre press.
ai.pressTactic|Taktikens påverkan|m|0|40|1|Hur mycket tränarens pressinställning flyttar linjen.
ai.pressTime|Hur länge de jagar|s|0.5|15|0.1|Tid innan de ger upp och faller tillbaka.
ai.pressRest|Vila mellan pressomgångar|s|0|20|0.1|Lägre ger mer ihållande press.
ai.shoulder|Förutser din löpning|s|0|1.5|0.01|Så långt fram i tiden närmaste försvararen siktar.
tackle.pause|Datorns tid mellan tacklingar|s|0.3|8|0.1|Mot den du styr. Lägre ger fler närkamper.
# Försvar
ai.lineDef|Linjehöjd|m|0|30|0.5|Backlinjens höjd utan boll.
ai.followDef|Linjen följer bollen|×|0|1|0.01|Hur mycket backlinjen flyttar sig framåt och bakåt med bollen.
ai.depthDef|Avstånd mellan lagdelarna|m|12|50|0.5|Lägre är mer kompakt.
ai.widthDef|Bredd utan boll|×|0.4|1.3|0.01|Lägre är smalare.
ai.shiftDef|Överflyttning mot bollen|×|0|0.9|0.01|Hur mycket laget kliver över mot bollens sida.
ai.mark|Markeringsavstånd|m|0.5|5|0.05|Avstånd till mannen nära eget mål.
ai.gap|Avstånd till bollföraren|m|0.8|6|0.05|När han backar framför dig.
ai.back|Fart bakåt|m/s|1.5|8|0.05|Så fort en försvarare kan backa.
ai.room1|Andra försvararens avstånd|m|2|12|0.1|Avstånd till bollföraren för den som täcker. Lägre ger trängre yta för dig.
ai.room1Far|Andra försvararen, längre ut|m per m|0|0.5|0.005|Tillägg för varje meter till målet.
ai.room2|Tredje försvararens avstånd|m|3|16|0.1|Samma för den tredje.
ai.room2Far|Tredje försvararen, längre ut|m per m|0|0.5|0.005|Tillägg för varje meter till målet.
ai.cutReact|Datorn räknar med brytningar|s|0|1|0.01|Högre gör att datorn vågar passa närmare motståndare.
# Anfall
ai.lineAtt|Linjehöjd med boll|m|-20|20|0.5|Backlinjens höjd när laget anfaller.
ai.follow|Linjen följer bollen med boll|×|0|1|0.01|Hur mycket den följer med upp.
ai.depth|Längd med boll|m|15|60|0.5|Avstånd från backlinje till anfall.
ai.width|Bredd med boll|×|0.5|1.4|0.01|Högre sprider ut laget över planen.
ai.shift|Överflyttning med boll|×|0|0.9|0.01|Hur mycket laget dras mot bollens sida.
ai.runs|Löpare i djupled samtidigt|antal|0|5|1|Så många får löpa bakom backlinjen på en gång.
ai.runEager|Löpvilja|andel|0|1|0.01|Chans per tiondels sekund när det finns en lucka.
ai.runRead|Löpvilja från spelförståelse|andel|0|1|0.01|Tillägg för en smart spelare.
ai.support|Hur ofta stödet flyttar sig|s|0.05|2|0.05|Tid mellan att medspelarna söker nya passningsvägar.
# Beslut med bollen
ai.look|Ser upp innan passning|s|0|4|0.05|Kortaste tid han vill ha bollen. Lägre ger snabbare spel.
ai.lookAdd|Ser upp, variation|s|0|4|0.05|Slumpat tillägg.
ai.think|Tid mellan beslut|s|0.02|1.5|0.01|Hur ofta bollföraren tänker om.
ai.thinkAdd|Tid mellan beslut, variation|s|0|1.5|0.01|Slumpat tillägg.
ai.tempo|Grundtempo|0–1|0|1|0.01|Hur bråttom ett lag har. 0 är lugnt uppbyggnadsspel.
ai.shoot|Skottvilja|×|0.5|12|0.1|Hur högt datorn värderar en skottchans mot att passa vidare.
ai.shootTeam|Skottvilja, bra lag|×|0|5|0.05|Tillägg för ett starkt lag.
ai.box|Vill in i straffområdet|värde|0|0.2|0.001|Extra värde på en passning eller dribbling in i straffområdet.
ai.lose|Rädsla att tappa bollen|×|0|1.5|0.01|Lägre ger mer risk.
ai.loseTeam|Rädsla att tappa, bra lag|×|0|1.5|0.01|Tillägg för ett starkt lag, som är mer rädd om bollen.

= flow Match Flow
# Tempo
flow.speed|Matchens hastighet|×|0.6|2|0.01|Hur mycket snabbare matchen går än klockan. Allt påverkas lika.
flow.half|Matchens längd|s|60|900|10|Speltid i matchsekunder för 90 minuter, vid inställningen 4 minuter. Märks i en hel match, inte i studions situationer.
# Trötthet
flow.tire|Hur fort de tröttnar|per minut|0|3|0.02|Ork som går åt per matchminut. Märks i en hel match. I studion ställer du orken i scenariot.
flow.tireKeeper|Målvakten tröttnar|per minut|0|3|0.02|Samma för målvakten.
flow.tiredFrom|Ork då det börjar märkas|%|0|100|1|Under den här orken tappar spelaren fart.
flow.tiredLoss|Tappad förmåga|per procent|0|0.03|0.0005|Fart (och en tiondel på dribbling och försvar) som försvinner för varje procent under gränsen.
# Omställning mellan spelare
flow.takeOver|Tid mellan byten|s|0|4|0.05|Så länge styr du minst samma spelare när laget försvarar.
flow.switchLead|Så mycket närmare måste han vara|m|0|15|0.5|För att spelet själv ska byta spelare åt dig.
# Domaren
tackle.wild|För hård tackling på bollen|×|1.5|10|0.1|Gräns för regelbrott trots att bollen träffades först.
tackle.behind|Glidtackling bakifrån på bollen|×|0.1|8|0.05|Gräns för regelbrott när bollen träffas först men han kommer bakifrån.
tackle.late|Stående träff på benet|×|0.1|5|0.05|Gräns för frispark när foten tar benet i stället för bollen, framifrån eller från sidan. Under den snubblar han och spelet går vidare.
tackle.fair|Träff i kamp om bollen|×|0.1|6|0.05|Gräns för frispark när foten var på väg till en boll som gick att vinna.
tackle.contest|Kamp om bollen|m|0|1.5|0.05|Så nära bollen ska foten vara för att träffen ska räknas som en kamp om den.
tackle.pull|Drar tillbaka foten|m|0.3|3|0.05|När bollen redan är passad och längre bort än så här avbryts en stående tackling.
tackle.nudge|Knuff bakifrån|×|0.1|5|0.05|Under den här gränsen snubblar han bara när någon tar i bakifrån stående. Över den är det frispark.
# Avbrott
flow.throwIn|Paus före inkast|s|0.1|6|0.1|Tid från att bollen gått ut tills spelet gör sig klart för inkastet.
flow.goalKick|Paus före inspark|s|0.1|6|0.1|Samma för inspark.
flow.corner|Paus före hörna|s|0.1|6|0.1|Samma för hörna.
flow.freeKick|Paus före frispark|s|0.1|6|0.1|Samma för frispark.
flow.penalty|Paus före straff|s|0.1|6|0.1|Samma för straff.
flow.keeperHold|Målvakten får hålla bollen|s|2|20|0.1|Sedan slår han iväg den själv.
`;
export const CATS=[],PARAMS=[],BY={};
{let c=null,g='';for(const l of TEXT.trim().split('\n')){if(!l)continue;if(l[0]==='='){const m=l.match(/^= (\S+) (.+)$/);c={id:m[1],n:m[2],g:[]};CATS.push(c)}else if(l[0]==='#'){g=l.slice(2);c.g.push(g)}else{const[id,n,u,a,b,s,t]=l.split('|');const p={id,n,u,min:+a,max:+b,step:+s,t:t||'',cat:c.id,g};PARAMS.push(p);BY[id]=p}}}
/* asked for, but not something the engine works with. Said plainly instead of a control that does nothing */
export const NOT={
 ball:['Bollens massa: motorn räknar med farter, inte krafter, så massan finns inte någonstans. Känslan av en tung eller lätt boll kommer från luftmotstånd, studs och hur mycket fart foten ger.'],
 dribble:['Separat touch för 90 och 180 grader: motorn har en gemensam vändningsrörelse där vinkeln styr längden. Vinkeln då den börjar går att ändra ovan.'],
 pass:['Passning på första touch har ingen egen träffsäkerhet. Den ingår i "Fel från läget".'],
 defend:['Sannolikhet för regelbrott finns inte: domaren dömer på vad foten träffar och hur hårt. Gränserna ligger under Match Flow.'],
 flow:['Fördel för bollinnehav och fördelsregel finns inte i motorn.','Tid för återhämtning av ork finns inte: ork går bara ner under en match.']
};
