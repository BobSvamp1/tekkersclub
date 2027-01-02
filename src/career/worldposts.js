/* ---------- what people write about the other clubs ----------
   Written as in moreposts.js. Everything here is about matches that have really been played in his world: see worldfeed.js for what the words in front stand for.
   club, op, hs, sc: the club, who they met, the result; pos, pts, gap, left: the table; sn, sg: their top scorer; mg: their manager; l: him, mine: his club */
const WFAN=fdRows(`
won > {club} won and I can breathe again
won > {sc} against {op}. it is a good day to support {club}
won > {club}. that is the post
won > we take the three points and we say thank you
won > the whole flat shook. the cat has moved out. {club}!!
won > {sc}! I have sung in the shower, in the car and in a meeting
won > not pretty. but {club} do not get paid for pretty
won > I said {sc}. ask my brother. I said {sc}
won > another win and I have promised to cook dinner for everybody
won > I am wearing the {club} shirt to bed
won > we looked like a real team today
won&home > nobody comes to our ground and takes anything. nobody
won&home > home win, full stand, hot drink. {club}
won&home > {op} came with a bus and went home with nothing
won&away > {op} away, three points, and the best chips of the season
won&away > {club} on the road. I love this trip home
won&away > we won at {op} and I had to be quiet about it on the train. hardest hour of my life
draw > {sc} against {op}. I do not know what to feel, so I am having a sandwich
draw > a point. {club} always have to make it exciting
draw > we should win those. we should REALLY win those
draw > {club} and {op} shared everything except the bill for my parking
draw&home > {sc} at home. it feels like finding out that the shop has closed
draw&away > a point away at {op}. I have calmed down now. I take it
draw&nil > 0–0. I have seen paint with more plans
draw&goals > {sc}?! who is playing in defence, me?
lost > {club}, why do you do this to me
lost > lost {sc}. I am going out for a walk. a long one
lost > {op} wanted it more. I hate writing that
lost > another weekend ruined by eleven men I have never met
lost > it is fine. it is fine. it is not fine
lost > {club} lost and my phone has never been so silent
lost > if anybody from {club} reads this: I am free on Saturdays and I have boots
lost > somebody at {club} has to shout at somebody
lost > I had planned to be happy today
lost&home > at HOME. against {op}. {sc}. I have no words, and I talk for a living
lost&home > a whole stand went home without looking at each other
lost&away > {op} away. long trip, short fun
lost&away > the away end sang until the last minute anyway. proud of that, and only of that
big > {sc}!!! {club} were from another planet today ~ score
big > {sc}. I would like to thank {op} for coming
big > is it allowed to win like that? {sc}!!
big > I had to check the result twice. {sc}. it is real ~ score
heavy > {sc}. do not ring me. do not write to me. do not look at me
heavy > {sc}. I have seen better defending in a queue ~ score
heavy > somebody stop the match. oh. it has stopped. {sc}
heavy > I turned it off and washed all the windows. {sc}
derby&won > THE DERBY IS OURS. good evening to everybody in our half of town ~ banner|{club}. ONLY {club}
derby&won > we beat {op}. I am going to be unbearable until the next one
derby&lost > lost the derby. I have called in sick. it is only half a lie
derby&lost > {op} supporters are singing outside my window. I have asked them to stop. they sang my name
derby&draw > a draw in the derby. nobody in town is happy. that is also a sort of peace
cup&won > through in the cup! {club} on tour!
cup&won > cup magic. {op} are out and we are not
cup&won&pen > PENALTIES. I watched it from behind the sofa. {club} are through
cup&lost > out of the cup. {op} go on and we go home
cup&lost&pen > out on penalties. why is it always penalties
shock > {op} are supposed to be better than us. somebody forgot to tell {club}
shock > NOBODY believed in us today. I did not either, to be honest
shock&away > we went to {op} and WON. I have taken a picture of the scoreboard
flop > we have lost to {op}. {op}!! I need a minute
flop > this is the sort of match you have to win if you want to be {club}
flop > all that money and we lose against {op}
streakw > {st} in a row!! {club} do not know how to stop
streakw > {st} wins in a row. I have started to look at flights to cities where finals are played
streakw > {st} straight wins. I am scared to change my socks
streakl > {st} defeats in a row. I have read old newspapers to cheer myself up
streakl > {st} in a row. I do not want to talk about {club}. {club} {club} {club}
streakl > {st} defeats in a row. if it continues I will have to take up golf
top > {club} are TOP OF THE LEAGUE ~ table
top > look at that table. look at who is at the top of it ~ table
top > top of {lg}. I have set an alarm so that I can wake up and look at it
top&won > we win, we lead, we sing
top&!won > still top. I would like to be nervous in peace, please
top&late > top of {lg} with {left} to play. I have stopped sleeping
topt&!top > {pos} in {lg}. I am not saying anything. I am just saying ~ table
topt&!top&behind > only {gapq} up to first place. that is NOTHING
mid > {pos} in {lg}. nobody writes songs about {pos} place
mid > {club} are {pos}. not in danger, not in anything
mid > {pos}. this season is like a long car journey with no stops
bott > {pos}. I have to scroll to find us ~ table
bott > {club} are {pos} in {lg}. this cannot be right. somebody check the computer ~ table
bott > if {club} go down I am going with them. I will be at every ground
bott&late > {left} to play and we are {pos}. I have started to believe in everything. stars. tea leaves. corners
bott&won > is this where it turns? please let this be where it turns
early > it is early. you cannot say anything yet. ({club} are going to win the league)
early&lost > it is early in the season. I will panic in a few weeks, like an adult
star > {sn} has {sg}. I am going to call my next child {sn}. my wife does not know
star > {sn} for {club}. {sg} and he does not even look tired
star > give the ball to {sn} and watch. it is not more difficult than that
star&won > {sn}, {sn}, {sn}. what a player we have
star&lost > {sg} from {sn} this season and we still find ways to lose
star > who has the shirt of {sn} in extra large? asking for my dad
press > {mg} has run out of excuses and I have run out of patience
press > I like {mg} as a person. I would like him even more as a person somewhere else
press > how many more chances is {mg} going to get? I did not get this many with my driving licence
press > {mg} out. there. I said it. I feel better ~ poll|{mg} at {club}?|Stay|Go
press&won > one win does not change what I think about {mg}. ok, it changes a bit
boss > so we have a new manager. welcome to {club}, {mg}. it is not always like this. it is mostly like this
boss > {mg}. I do not know him. I have read everything about him in ten minutes. now I know him
boss > new man in charge: {mg}. I give him my full support until half-time
boss > {mg} has held up the scarf. he held it the right way. we start from there
samelg&above > {mine} can see us up there if they look hard
samelg&below > ok, {mine} are ahead of us. for NOW
nextus > {mine} next. {l} has not met a defence like ours yet
nextus > we play {mine} next. I have friends there. I have friends there until kick-off
nextus > {mine} next for {club}. somebody has to follow {l} around all evening. I volunteer
done&top > CHAMPIONS. {club} ARE CHAMPIONS. I have to ring my dad ~ banner|CHAMPIONS
done&top > we have won {lg}. I have cried on three people and a policeman ~ table
done&topt&!top > {pos} when it is all over. so close. next year. it is always next year
done&mid > the season is over. {pos}. see you in August, {club}
done&down > down. {club} are down. I will be there next season as well, in the small grounds, in the rain
done&bott&!down > WE STAYED UP. {club} stayed up. I have kissed the radio
done&up&!top > GOING UP!!! {club} are going up ~ banner|WE ARE GOING UP`),
/* when he has supported them since he was a boy */
WKC=fdRows(`
won > {l} had our poster on his wall as a boy. he must be smiling tonight. {club} {sc}
won > three points for {club}, and somewhere {l} is pretending that he did not check the result
won&big > {sc}. I bet that {l} has sung in the shower after this. once a {club} boy, always a {club} boy
lost > even {l} must have turned it off today
lost > {l} got out at the right time. then again, he was never in. {club} lose {sc}
draw > {l}, if you ever miss home: we drew again. nothing has changed
top > {club} are top, and the boy who used to sleep in our shirt plays for {mine}. come home, {l}
bott > we need somebody who knows what this club means. {l}. I am only writing a name
star > {sn} and {l} in the same team. I am allowed to dream
press > {l} as player and manager. fixed it. you are welcome
nextus > {l} against the club of his childhood. be nice to us, boy
nextus > he has sung our songs. he knows our weak side. I am worried
mid > somebody asked what {l} supports. {club}. look at the table and tell me that he has not suffered enough
done&top > {club} are champions and I hope that {l} is standing on a table somewhere
done&down > we are down. {l}, you said in an interview that you love this club. love us now`),
WCLUB=fdRows(`
won > FULL TIME. {hs}. ~ score
won > Three points. {sc}. ~ score
won&home > Won at home. Thank you for the noise. ~ score
won&away > The points are coming home with us. {sc}. ~ score
won&big > {sc}. What an evening. ~ score
won&derby > The derby belongs to {club}. ~ score
won&cup > Into the next round. {sc}. ~ score
won&top > Three points, and still first. ~ table
won&streakw > {st} in a row. ~ score
draw > A point each. {hs}. ~ score
draw > Full time: {sc}. ~ score
lost > Full time. {hs}. ~ score
lost&heavy > We have to say sorry for that one. ~ score
lost&cup > Our cup ends here. ~ score
won&star > {sn} has now scored {sg} this season.
boss > Welcome to {club}, {mg}.
done&top > CHAMPIONS OF {lg}. ~ banner|CHAMPIONS
done&up&!top > Promoted. Thank you, all of you. ~ banner|GOING UP`),
/* their own players */
WSTAR=fdRows(`
won > Three points today. Thank you to everybody who came. {club}!
won > Good feeling in the dressing room tonight. {sc}.
won&away > Hard ground to go to, and we got what we came for.
won&derby > This one means more. You know it, we know it.
won&star > Goals are nice. Winning is better. Both is best.
won&streakw > {st} in a row. Nobody here is counting. Everybody here is counting.
won&cup > Still in the cup. We want to go all the way.
won&nextus > Good win. {mine} next, and I have heard a lot about {l}.
draw > A point. We wanted all three.
draw > Not enough today, but we keep going.
lost > That is not us. We will show you the real {club} next time.
lost > Nobody is more disappointed than we are. Head up.
lost&heavy > There is nothing to say after that. I am sorry.
lost&derby > I know what this match means to you. We let you down.
lost&bott > We are in a fight now. I like this group in a fight.
top > First place in {month} gives you nothing. We know that. But it is a nice view.
done&top > CHAMPIONS. I have dreamt about writing that word. ~ banner|CHAMPIONS
done&down > I have no words that are good enough. We come back.`),
/* the league, the world, and three who live for it */
WORLD={
shock:fdRows(`
SHOCK OF THE DAY: {hs}. Nobody saw that coming, and those who say that they did are lying. ~ score
{hs}. Read it again. Yes. ~ score
{op} against {club} was meant to be easy. It was easy. For {club}. {hs}.
There are days when football makes no sense. Today: {hs}. ~ score
{club} have beaten {op}. My coupon is in the bin and I am clapping. ~ score
Somewhere a man has put ten on {club} to beat {op}. He is not at home. He is on a boat.
{hs}. This is why nobody can work out this sport. ~ score
The small one beat the big one today. {hs}. It never gets old.
{hs}. Football still works. ~ score
{op} had planned an easy evening. {club} had other plans. {hs}. ~ score
I said on the programme that {op} would win this without getting tired. {hs}. I will read out your messages next time.
{club}!! Take a bow. {hs}. ~ score`),
rout:fdRows(`
{hs}. The scoreboard man has asked for overtime. ~ score
{hs}!! Did {op} get off the bus? ~ score
Biggest win of the round anywhere: {hs}. ~ score
{club} scored so many that they had to take turns celebrating. {hs}. ~ score
{hs}. Somebody should go and check on the goalkeeper of {op}. ~ score
I looked away for ten minutes, and I missed three goals. {hs}.
{hs}. {op} are going to feel that one on the bus. ~ score
What did {op} have for breakfast? {hs}. Do not eat it again. ~ score
{hs}. There was a team out there, and there was {op}.
Would somebody please give {op} a hug. {hs}. ~ score
{club} today: merciless, hungry, a bit rude. {hs}. ~ score
I have had to scroll sideways to read this result. {hs}.
{hs}. The away team, the home team, everybody wanted it to end except {club}. ~ score
{hs}. Training for {op} tomorrow: early, and quiet.`),
fest:fdRows(`
MATCH OF THE DAY: {hs}. I have watched it once and need to lie down. ~ score
{hs}. Eleven attackers each and a goalkeeper who was there by mistake. ~ score
Nobody in {hs} had heard of defending. I am not complaining. ~ score
{hs}. That is not a football result, that is a phone number. ~ score
{hs}. If you left to buy something to drink you missed two goals. ~ score
{hs}!! The best match that nobody told you to watch. ~ score
Both managers after {hs}: “We have to talk about the defence.” Yes. You do.
{hs}. I would pay to hear what was said at half-time. ~ score
Goals, goals, goals. {hs}. My neighbour came in and stayed. ~ score
{hs}. Whoever kept the score deserves a medal.`),
lead:fdRows(`
{club} lead {lg} by {gap}. Who is going to stop them? ~ table
Top of {lg}: {club}, {pts} points. ~ table
If you want to know who is best in {lg} right now, it is {club}. It is not complicated. ~ table
{club} are first in {lg} and they play as if they know it.
Everybody in {lg} is looking at the same backs: {club}.
I asked five people who wins {lg}. Four said {club}. The fifth was my mother. She said “the blue ones”.
{club} first, the rest behind. That is {lg} in one line. ~ table
I have tried to find a weak side at {club}. I have found a slightly ugly away shirt. Top of {lg}.
{pts} points for {club}. {lg} is theirs to lose.`),
race:fdRows(`
{lg} is SO tight: {club} and {op} with {gapw} between them. ~ table
{club} or {op}? I change my mind every week. ~ poll|Who wins {lg}?|{club}|{op}
This is the best title race I have seen in {lg} for a long time. {club}, {op}, and nobody is blinking. ~ table
{left} to play in {lg}, and {club} can feel {op} breathing down their neck. ~ table`),
runw:fdRows(`
{club} have won {st} in a row. In {lg}! Every week! How?
{st} straight wins for {club}. Somebody is going to stop them one day. I would not like to be next.
Nobody is talking about {club}, so I will: {st} wins in a row in {lg}.
{club}: {st} wins in a row. The bus driver must be very happy.
{st} wins in a row and {club} still say that they take it match by match. Of course they do.
Dear everybody else in {lg}: what are you going to do about {club}? {st} in a row.
I have put a small {club} flag on my desk. {st} straight wins. I am easy to impress.`),
runl:fdRows(`
{st} defeats in a row for {club}. Send flowers.
Spare a thought for everybody who supports {club}. {st} defeats in a row.
{club} have lost {st} in a row and {mg} has started to talk about the weather.
It is not going well at {club}. {st} straight defeats, and the next one is never easy.
{club}: {st} defeats in a row. Somebody has to say something nice to them. Nice grass.
The supporters of {club} still fill the away end, after {st} straight defeats. That is love.
{st} in a row without a point for {club}. The only way is up. I hope.`),
unb:fdRows(`
{club} have still not lost a match in {lg}. {pl} played. Not one.
Unbeaten after {pl}: {club}. I have looked for a catch. There is no catch.
Who beats {club} first? {pl} matches, no defeats. ~ poll|Will {club} lose this season?|Yes|Never`),
winl:fdRows(`
{club} have still not won a match in {lg}. {pl} tries. I am not even their supporter and I want it for them.
{pl} matches without a win for {club}. When it comes they are going to ring the church bells.
Day {pl} of waiting for the first win of {club}.
{club}, {pl} matches, no wins. Hug somebody from there today.
Maybe next week, {club}. I have written that {pl} times now.`),
scor:fdRows(`
{pn} ({pc}) has {pg} goals in {lg}. Nobody has more. Nobody is close to having as much fun either.
Top scorer in {lg}: {pn}, {pg} goals. Next question.
{pn} again. {pg} for the season now. Does he know that there are other things to do on a weekend?
Every defender in {lg} dreams about {pn}. Not good dreams. {pg} goals.
How do you stop {pn}? {pg} goals in, {lg} is still working on it.
If {pn} keeps this up they will have to build him a bigger shelf. {pg} goals for {pc}.
{pn}, {pc}, {pg} goals. Put it on a stamp.
I have looked at every goal from {pn} this season. {pg} of them. He only needs half a second.
{pg} goals. {pn} must have his own key to the goal.
The list of scorers in {lg} starts with {pn}, {pg}. The rest of the list is looking at his back.`),
teen:fdRows(`
Remember the name: {pn}, {pa} years old, {pg} goals for {pc}.
{pn} is {pa}. {pg} goals in {lg}. I was scared of the dark when I was {pa}.
They all want {pn}. {pa} years old, {pg} goals, and {pc} are not picking up the phone.
At {pa} you are supposed to forget your homework. {pn} has scored {pg} goals for {pc}.
{pn} ({pc}) is {pa} and has {pg} goals. His mother still drives him to training. I have made that up. I hope that it is true.
{pa} years old. {pg} goals. {pn}. In ten years you are going to say that you knew about him first.`),
boss:fdRows(`
JUST IN: {nw}.
{nw}. Football does not wait for anybody.
{nw}. Somewhere a cardboard box is being packed.
Breaking from the world of football: {nw}.
{nw}. I had just learnt how to spell the last one.
New headline, same old story: {nw}.
{nw}. There will be a press conference, and there will be a scarf.`),
derby:fdRows(`
Derby today: {hs}. Half a city is asleep, and the other half is singing. ~ score
{club} win the derby. {hs}. I can hear the car horns from here. ~ score
Bragging rights until further notice: {club}. {hs}.
{hs}. Flags out in one half of the city, curtains closed in the other.
The derby is over, and {club} have the bigger smile. {hs}. ~ score
{hs}. Somewhere two brothers are not speaking to each other tonight.`),
cup:fdRows(`
{club} have won the cup in {cn}! Somebody has already dropped the lid. ~ banner|CUP WINNERS
The cup in {cn} goes to {club}. Not everybody had that on their list.`),
cupk:fdRows(`
Cup drama: {hs}, and {club} go through on penalties. ~ score
{hs} in the cup in {cn}. Penalties. Nails gone. {club} through.`),
champ:fdRows(`
{club} have won {lg}! Well played, all season long. ~ table
Champions of {lg}: {club}. {pts} points. Nobody can say anything about that. ~ table
It is over. {lg} belongs to {club} this year. ~ table
{club}. Champions of {lg}. They can lie in tomorrow. ~ table
The trophy in {lg} is going to {club}. Let the bus tour begin. ~ banner|CHAMPIONS`),
/* his own league */
near:fdRows(`
ab&won > {club} win again, and they are just above {mine} in {lg}. Annoying.
ab&lost > {club} lost! Everybody at {mine}, look at the table. Now. ~ table
ab&draw > {club} only got a point. I have done the maths. I like the maths.
be&won > {club} are right behind {mine} now. I can hear footsteps. ~ table
be&lost > {club} lost as well, so nothing has really happened. Breathe.
be&draw > {club} drew. {mine} still have them behind them. Just.`),
nextop:fdRows(`
won > {op} next for {mine}, and {op} have just won {sc}. Oh good.
won > I had hoped that {op} would be in bad form when {mine} meet them. They won {sc} today.
won&streakw > Next for {mine}: {op}, who have won {st} in a row. I am busy that evening.
lost > Next for {mine}: {op}. They lost {sc} today. I say nothing. I just smile.
lost > {op} lost {sc}, and {mine} are next. They are going to be angry. Or tired. Please be tired.
lost&streakl > {op} have lost {st} in a row, and {mine} are next. This has all the makings of a trap.
draw > {op} drew {sc} today. {mine} next. I have no idea what that tells us. ~ poll|{mine} against {op}?|We win|Do not ask
bott > {op} next, {pos} in the table. Everybody says that {l} will score. That worries me.
topt > {op} next. {pos} in {lg}. This is the sort of match where you find out something about {mine}.`)},
/* answers */
WREP={won:['Three points!','What a team','I was there. I cannot feel my hands','Same again next week please','I have missed this feeling','Carry on like that and I will stop complaining','My whole street is awake'],lost:['Next week','I have turned my phone off. This is my other phone','We have been worse. I think','Do not write to me until Tuesday','I still love them. Stupid heart','Who wants to talk about tennis?','We need a hug and a full-back'],draw:['We should win those','It is a point','Better than nothing. A bit','I had already celebrated','One point closer to May'],
any:['True','I said this last week','Somebody had to write it','Please do not jinx it','Agree. And I never agree with anybody','My dad says the same thing'],match:['What a day of football','I had that on my coupon. No. I did not','Football, eh?','This is why I watch everything','I missed it. I was at a birthday party','Nobody tell my dad, he will talk about it all evening','Did somebody film it?','I turned it on for the last five minutes. Typical me'],
table:['They are going to be hard to stop','It is May that counts','I would like to see them come to our ground','Somebody has to beat them. Please','Well deserved, if you ask me','Can we swap tables with them?'],
low:['I feel for them. Almost','Been there. It is cold down there','It turns for everybody in the end','Their supporters deserve a medal','I bought a ticket to watch them. Nobody else was in the queue'],
man:['What a player','Sign him. Sell the stadium if you have to','He scored against us last season. Of course he did','I have him in my fantasy team!','Our defenders cannot sleep','My son wants his haircut'],boss:['They always blame the manager','About time','Give the man some time','Who is next? I am free','He had a nice coat','Good luck to him']};
