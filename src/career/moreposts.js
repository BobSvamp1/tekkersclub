/* ---------- more of what people write ----------
   The same accounts and the same rules as in posts.js, one line for each text: when > text ~ picture. They are put last in each row, so that what an account has already used in an old save still means the same */
const fdRows=t=>t.trim().split('\n').map(x=>{const i=x.indexOf(' > '),c=i<0?'':x.slice(0,i).trim(),[y,p]=(i<0?x:x.slice(i+3)).split(' ~ ');return p?[fdCup(c,y),y.trim(),p.trim()]:[fdCup(c,y),y.trim()]}),
/* there are no points in a cup */fdCup=(c,x)=>c&&!/\bcup\b/.test(c)&&/\b(won|lost|draw)\b/.test(c)&&/\b(three|one|a|the|these|those|two|your|our) points?\b|\bthree more\b|\bpoints? (at|on|away|home|against|each)\b/i.test(x)?c+'&!cup':c;
for(const[k,t]of Object.entries({
loyal:`
won > Rang my sister at full time. She hates football. She answered anyway.
won > Walked home in the rain without noticing that it rained.
won > I have put the kettle on, and I am going to watch all of it again.
won&home > They turned the lights off and I was still in my seat.
won&home > High five with the steward. He is not allowed to, but he did.
won&away > A long way to go for ninety minutes. I would have gone twice as far.
won&away > We were not many up in that corner. We sounded like many.
draw > Ninety minutes, one point, no regrets.
draw&home > I would have liked three. I will take one and a cup of tea.
draw&away > One point in the bag and a sandwich left. It could have been worse.
lost > My scarf has seen worse evenings than this one.
lost > I have been doing this for thirty years. Tonight is not the night I stop.
lost&home > I stayed until they had all gone in. Every one of them.
lost&away > The bus was quiet. Somebody passed round a bag of sweets. That helped.
ok > {l} did the running that nobody claps for. I clapped.
ok > I have seen {l} better and I have seen {l} worse. I was glad to see him.
good > If you only watch one player next time, watch number {num}.
good > {l} gave everything again. You can tell from his socks.
good&home > {l} came over to our corner at the end. Small thing. Big thing.
top > I will be telling people about {l} tonight for years. They will be tired of it.
top&home > The whole stand got up for {l}. Knees and all.
goal > I knew it the moment {l} got the ball. My hands were already in the air. ~ photo
goal > {l} scored and I dropped my glasses. Found them. Still works, both the glasses and {l}.
goal&home > He scored at our end. I am choosing to take that personally.
goal&away > {l} scored right in front of us. I have grass on my jacket and I do not know how.
goal&draw > Without {l} we go home with nothing. Remember that.
two > {l} twice! I had only planned to lose my voice once.
hat > {gw} goals from {l}. I have bought the programme twice, one to read and one to keep.
late > {min} minutes. I had my hands over my eyes. I saw it between my fingers.
assist > That pass from {l}. I said “oh” out loud, before anybody else had seen it.
bad > {l} will have a better week. I have had plenty of bad Mondays and nobody wrote about them.
bad > Tonight is when he needs us. Anybody can sing when it goes well.
miss > {l} was there every time. Being there is half of it.
red > It is quiet at our end when the red card comes up. He will be back.
sub > {l} came on and I sat up straighter. He does that to me.
sub&good > Did you see how the whole team lifted when {l} came on?
derby&won > I have waited a long time to walk past the other pub tonight. Slowly. ~ banner|WE ARE THIS TOWN
derby&draw > A draw in the derby. Both sides can go to work tomorrow.
derby&lost > I will be polite at work tomorrow. It will cost me.
new > A new player needs three things: time, patience and somebody who sings his name. I have all three.
new&good > {l} has only just come and I already miss him when he goes off.
young > {age} years old. I have a coat that is older than {l}.
old > {age} years old and {l} still runs for the others. That is how you do it.
loved > Somebody has painted {l} on the wall by the bus stop. It even looks like him. ~ banner|{l}. ONE OF US
loved > I heard three boys argue about who got to be {l} in the park. Lovely noise.
booed > I do not boo. Not {l}, not anybody in our shirt.
drought > {dr} matches without a goal and {l} still makes the run every time. That is character.
waited > HE SCORED! I have saved a small cake for this day. It is a bit dry now. ~ photo
clean > Nothing behind our keeper today. Beautiful to sit behind that goal.
topt > I do not look at the table. I have only looked at it nine times today. ~ table
bottomt > When it looks like this you find out who loves the club. See you on matchday.
streakw > {st} in a row! I take the same seat on the bus every time now. It is my duty.
streakl > {st} defeats in a row. I have bought my ticket for the next one already.
cup&won > Through in the cup! I have started to look at hotels. Do not tell anybody.
cup&lost > No cup this year. It was nice to dream for a while.
rested > {l} has run a lot lately. Let the boy sleep.
season > {sm} matches with {l} this season. I have written them all down in a small blue book.
cold > My flask froze. I drank it anyway, with a spoon.
heavy > {sc}. I am not going to pretend. But I am not going to leave either.
big > {sc}!! I hugged the man who always sits in front of me and blocks the view.`,
grump:`
won > We won. I suppose somebody had to.
won > Three points. The second half was still a crime against football.
won > I have been told to enjoy it. I am enjoying it. This is my face.
won&!big > One more goal would not have hurt anybody.
won&home > We won, and it still took half an hour to get out of the car park.
won&away > A win away from home. The toilets were shocking.
won&late > Why do we have to do it in the last minute? I am not a young man.
draw > {sc}. I could have stayed at home and been bored for free.
draw&home > A point at home against {op}. People are clapping. WHY are they clapping?
draw&away > They say that it is a good point. They said that the last time too.
lost > I knew it on the way there. I knew it in the car. I paid for parking anyway.
lost > Everybody tried their best. That is what worries me.
lost > {mg} had a plan today. I would like to see it. I collect old jokes.
lost > A defeat is one thing. Smiling at the coin toss is another.
lost&home > The best pass today came from the ball boy.
lost&away > They travelled all this way to lose {sc}. We could have done that at home.
ok > {l} was neither good nor bad. He was like hotel coffee.
ok > I looked at {l} for ten minutes. He looked at the ball. That is something.
bad > If {l} had been a bus he would have driven past the stop.
bad > {l} ran the wrong way so often that I thought he had a dog out there.
bad > {l} and the ball: two people who used to know each other.
bad&start > He picks {l} every week. Does nobody at the club have eyes?
good > {l} was decent. I am going to lie down.
good > Yes, {l} was good. The sun also comes up now and then.
good&won > {l} played well. Now everybody will be unbearable until the weekend.
top > {l}. Fine. FINE. He was the best on the pitch. Are you happy now?
top&lost > The one man who could play football was {l}. One. Out of eleven.
goal > A goal from {l}. From there even my wife scores, and she has a bad hip.
goal > I missed the goal. I was telling the man next to me that {l} never scores.
goal&late > {min} minutes before somebody bothered to win it.
two > Two goals. Where was this in the rain?
hat > {gw}. He will want more money now, mark my words.
assist > Nice pass from {l}. My postman also delivers things, and nobody sings about him.
miss > {sh} shots and no goal. At some point it is the shoes.
miss&lost > Somebody tell {l} that it is the big white thing with the net.
red > Red card. The referee was wrong about everything today, except that.
sub > Ten minutes too late with {l}, as usual. I have sent them a clock.
sub&bad > {l} came on. I hardly noticed. Then I noticed, and I wished that I had not.
derby&won > We won the derby and my neighbour will not open the door. Good day.
derby&lost > If anybody rings the bell tonight, I have moved.
new > A new signing. He waved. They all wave.
new&bad > {l} needs time, they say. I need it back.
new&good > The new one is not hopeless. Write that down, I will not say it in the winter.
old > {age} years old and {l} still has to show the young ones how to do it. Embarrassing for them.
young > They are sending children out there now. {age}! Do his parents know?
loved > They clap when {l} ties his laces.
booed > I am not the only one any more. It is almost cosy.
drought > {dr} matches. The goal is still where it was. I went and looked.
drought&won > We win without goals from {l}. Imagine if he joined in.
waited > He scored. So that is what it takes: {dr} matches of me complaining.
clean > We kept a clean sheet, mostly because {op} did not want to score.
topt > We are near the top. I give it three weeks. ~ table
bottomt > I have turned the table upside down and now it looks good.
streakw > {st} wins. I have nothing to do in the evenings.
streakl > {st} defeats in a row. I have a loyalty card at the chemist.
cup&won > Through in the cup. That means one more evening in the cold. Thank you very much.
cup&draw > Extra time in the cup. I had a stew in the oven.
season > {sm} matches from {l}. I have liked four of them.
cold > They have heating under the pitch. Not under ME.
heavy > {sc}. I have asked the club to send me a bill for the other half of the scoreboard.
big > {sc}. Why not keep some of those for next week?
rested > {l} looks tired. Of what?`,
legend:`
won > Good win. I rang the old captain. He had seen it too. We said nothing for a while. It was nice.
won > You could see that they wanted it. You cannot train that.
won&away > To win away you need eleven friends. Tonight they were.
won&late > Never sit down before the referee has whistled. I learnt that in 1983.
draw > They were tired in the last twenty minutes. I recognise it. My legs hurt from watching.
draw&home > At home you should never be happy with one point. Polite, yes. Happy, no.
lost > The dressing room is very small after a defeat. Somebody has to say something. Be that one.
lost > I lost 140 matches in this shirt. I remember the food after every one of them.
lost&away > The worst thing about losing away is the card game on the bus. Nobody lets you win.
ok > {l} did not stand out. In some jobs that is the best mark you can get.
ok > Ordinary days are what careers are made of, {l}.
good > {l} looks over his shoulder before he gets the ball. That cannot be taught after twelve.
good > I like how {l} talks to the others out there. It is heard all the way up to my seat.
good&lost > You can play well and lose, {l}. It hurts more, and you learn more.
bad > I once passed the ball to the referee twice in the same match. Sleep, {l}. It passes.
bad&young > He is {age}. At that age I was put in goal because I was in the way.
top > I have shown my grandson what {l} did in the second half. He asked if I could do that. I said yes.
top&won > That was a performance to hang on the wall. ~ stat
goal > Did you see where his standing foot was? THAT is why it went in.
goal > One chance, one goal. {l} did not think. Thinking is for afterwards.
goal&late > {min} minutes, and {l} still had his legs. That is from all the hard mornings.
two > Two goals. I did that twice. I have the cuttings, if anybody wants to see them. Nobody wants to see them.
hat > A man who scores {gw} should carry the ball home under his shirt like we did.
assist > I would rather give one than score one, and I never got anybody to believe it.
miss > I hit the corner flag once from five metres. The corner flag, {l}. Keep going.
red > I was sent off once. My mother saw it on television. That was worse than the ban.
sub > The bench is cold, and it teaches you to be hungry.
derby > In a derby your heart beats in your boots.
derby&lost > A lost derby sits in the body until the next one. I still have a few in there.
derby&won > I used to buy my bread from a man who supported {op}. After a day like this I bought two.
new > A word of advice, {l}: learn the name of the woman at reception first. She runs the club.
new&good > It took me half a year to play like that here. {l} has done it in a few weeks.
young > {age}. What I would give for {age} and two new knees.
old > {age} years old. He stretches longer than the others. I see it, {l}. I know why.
loved > When they sing your name you run three metres further. Always.
booed > They whistled at me for a whole winter. In the spring they carried me. Hold on, {l}.
drought > The goals come back when you stop looking for them. Like keys.
waited > I got up when {l} scored. I had been sitting on my hands for {dr} matches.
clean&def > {l} threw himself in front of everything today. I could feel it in my ribs.
topt > We stood up there once, in October. Do not look down. Do not look up either.
bottomt > We were last at Christmas in 1979 and stayed up. It can be done. It takes eleven stubborn men.
streakw > {st} in a row. In my day we got a sausage each.
cup > I would have given my car for a cup final. It was not a good car, but still.
cup&lost > Out of the cup. I have been there fourteen times. You do not get used to it.
season > {sm} matches already for {l}. We had fewer, but we also had to roll the pitch.
heavy > I have lost by more than that. Somebody asked me for an autograph afterwards. I have never forgotten it.
big > {sc}. Even the kit man was laughing, and he has not laughed since the key to the cupboard went missing.
rested > Rest is also training, {l}. Nobody told us. That is why I walk the way I do.`,
press:`
won > {hs}. {mg} thanked the supporters, the staff and, for some reason, the weather.
won > Three points for {club}. I counted eleven interviews and one answer.
won&away > {club} win at {op}. The home press room had cake. The mood did not match the cake.
won&!goal > It does not always take a goal from {l}. {hs}. ~ score
draw > {mg}: “We go home with something.” {op}: “So do we.” That was the press conference.
draw > {hs}. I have three hundred words to write, and the match gave me about forty.
lost > {mg} was asked what went wrong. He asked how much time I had.
lost > {hs}. The players walked past without stopping. {l} stopped. That says something.
lost&home > {club} lose at home. The stand was half empty before the whistle. ~ score
ok > {l} {rat}. Steady. I write that word a lot this {month}.
ok > Nothing wrong with {l} today, nothing that I will remember on Monday either. {rat}.
good > I asked {l} about his evening. “The others made it easy.” They did not. {rat}.
good&away > Even the home supporters clapped when {l} went off. {rat}. ~ stat
good&draw > {l} did enough to win it. The others did enough to draw it. {rat}.
bad > {l} {rat}. He came out to us anyway and answered everything. Respect for that.
bad&start > Questions for {mg} tonight about {l} and his place in the team. {rat}.
top > {rat} for {l}. I have given higher marks twice in eleven years. ~ stat
top&won > {club} {sc}, and everything good went through {l}. ~ paper
goal > {l} on his goal: “I just hit it.” Thank you, {l}, that fills the page nicely. ~ photo
goal&draw > {l} rescues a point for {club}. {hs}. ~ paper
goal&lost > A goal from {l} was the only good news for {club}. {hs}.
two > {l} twice. The second one is the picture on the front page. ~ paper
hat > {gw} goals for {l}. He signed the ball, lost it in the corridor and found it again under a bench.
late > My report was finished. Then came minute {min}. Thank you, {l}. I have to start again. ~ paper
assist > {l} made the goal today and gave all the credit to the man who scored it. I have it on tape.
miss > {l} had {sh} good looks at goal. He could describe every one of them afterwards, in detail.
red > {l} left the stadium by the back door after his red card. {mg} came out by the front door and said nothing.
sub > {l} had to wait for his chance today. {min2} minutes in the end.
derby > Derby. I had earplugs, a notebook and a spare notebook.
derby&lost > {op} take the derby. It is going to be a long week in the office of {mg}.
new > {l} told me that the food is the best thing so far at {club}. I have tried the food. He is a polite man.
young&good > {age} years old and already the first name in my notebook. {l}, {rat}.
old&good > {l} is {age}. I asked about his secret. He said porridge and sleep. I had hoped for more.
loved > They stayed behind to sing for {l} today. He came back out in his socks.
booed > There were whistles for {l} when his name was read out. He looked up at the stand for a long time.
waited > After {dr} matches: {l} scores again. He sat down in the grass and laughed. ~ photo
clean > No goals against. The keeper asked me to write that, so I have written it.
topt > {club} are up there with the best in {lg}. {mg} asks everybody to calm down. Nobody is calm. ~ table
bottomt > {club} are in trouble in {lg}. Everybody at the club knows it. Nobody at the club says it. ~ table
streakw > {st} wins in a row for {club}. {mg} has worn the same jacket to all of them. I have checked my photographs.
streakl > {st} defeats in a row. {mg} did not take off his coat at the press conference.
cup&won > A cup evening to remember for {club}. {hs}. ~ score
season > {sm} matches, {sg}, {sa}. That is the season of {l} so far, on one line.
heavy > {sc}. {mg} used the word “unacceptable” three times. The players used no words.
big > {sc}. {mg} was asked what he was not happy about. He thought for a while. “The third throw-in.”`,
stats:`
won > {club} win {sc}. Goals remain the best way to win a match, according to my data.
won&away > Away wins are harder than home wins. I have a graph. I always have a graph.
draw > {sc}. In my model a draw is what happens when nobody does anything wrong enough.
lost > I have run the match through the computer a hundred times. 41 times it ended well. Not this time.
ok > {l}: {okp}% of his passes arrived. The others are still out there somewhere. ~ stat
good > {l} against {op}, in numbers. Print it, frame it. ~ stat
good&won3 > {won3n} times {l} won the ball back. I had to sharpen my pencil. ~ stat
bad > {rat} for {l}. I have checked the formula. I have checked it again. ~ stat
top > {rat}. My spreadsheet only colours a cell gold a few times a season. {l} is gold.
goal > Goals from {l} this season, after {sm} matches: {sg}. Here is the line. ~ chart
two > Two goals. If {l} did that every week he would have a silly number of goals. I have worked out the number. It is silly.
hat > {gw} goals in one match. That is more than my whole school team had in a year. ~ stat
assist > {sa} so far for {l}. I count those twice as much as other people do. ~ stat
miss > {sh} shots without a goal is bad luck up to about six. After that I have no comment.
late > Goals after minute 84 make up a small part of all goals and a large part of all shouting.
season > {sm} matches from {l} in one picture. ~ chart
clean > A clean sheet. My favourite number has always been zero.
derby > Derbies break my model every time. I have a separate model for derbies. It is a coin.
topt > I said in the summer that this could happen. I also said that eleven other things could happen. ~ table
bottomt > It is not too late. It is only mathematically early. ~ table
streakw > {st} wins in a row. The chance of that is small. The chance of me being unbearable is 100%.
streakl > {st} defeats in a row. I have switched to a smaller font.
drought > {dr} matches. The shots are there, the goals are not. Numbers can be patient. People cannot. ~ chart
waited > The line has moved! After {dr} matches the line has MOVED. ~ chart
sub > {min2} minutes for {l}. I have divided everything by it and nothing looks normal.
cup > Cup matches do not go into my average. They go into my heart.
red > Passes completed by {l} after the red card: 0. That is fair.
young > {l} is {age}. My chart for him has a lot of empty space on the right. That is the good part.
old > {l} is {age}, and his line refuses to go down. I respect that line. ~ chart`,
club:`
won > {sc}. That is how we do it. ~ score
won > Three cheers, and then home to bed. {sc}. ~ score
won&home > You sang. We heard you. {sc}. ~ score
won&away > To everybody who travelled: this one was yours. {sc}. ~ score
draw > All square. {sc}. ~ score
draw&home > A point at home. Thank you for the support. ~ score
draw&away > A point on the road. Travel home safely. ~ score
lost > It did not go our way today. {sc}. ~ score
lost&away > Thank you to everybody who came with us. Travel home safely. ~ score
goal > {l}! ~ photo
goal&home > Number {num}. In front of his own supporters. ~ photo
goal&away > {l} finds the net away from home. ~ photo
two > {l}. And {l} again. ~ photo
hat > One ball. {gw} goals. {l}. ~ photo
late&won > We never stop. {min}’. ~ photo
assist&won > Eyes in the back of his head. {l} with the assist.
mom > Your vote is in. Player of the match: {l}. ~ stat
clean > Locked the door and hid the key. Clean sheet.
derby&lost > A hard one to take. Thank you for your support. ~ score
cup&won > The cup adventure goes on. {sc}. ~ score
streakw > That is {st} in a row. ~ score
waited > He waited. We waited. {l}! ~ photo
topt&won > Another step. ~ table
big > We could get used to this. {sc}. ~ score`,
riv:`
won > You were better in one half. We were better in the other. Sadly they count both.
won > Fine. Take the points. They do not go with your curtains anyway.
won > I have been to your ground. I would also celebrate if I had to sit there every week.
won&home > Nice little stadium you have. Is there a big one behind it?
won&goal > {l} again. Does he not have anything else to do?
won&late > {min} minutes!! We had already sung the song about going home with the points
won&!goal > We kept {l} quiet and still lost. Explain that to my children.
won&derby > You have won one derby. There will be another one, and I have already taken the day off.
won&derby > Enjoy the town tonight. We get it back next time.
lost > I do not want to be rude, {club}, so I will just post the result. {sc}.
lost&home > Thank you for having us, {club}. We left the points in the bag and took the bag.
lost&home > Your stand was so quiet that I heard my own phone. It was my mum. She said well done.
lost&home > We won at your place and they still let us use the toilets. Class.
lost&bad > I have asked our left-back about {l}. “Who?”
lost&start > {l} played ninety minutes of hide and seek. He won.
lost&derby > I am going to wear my scarf to the shop tomorrow. All day. All shops.
lost&heavy > {sc}. We should play you more often. It is good for my blood pressure.
lost&red > You lost your head and then you lost the match, number {num}
lost&goal > One for {l}, three points for us. Shake on it?
lost&miss > {l} hit everything today. The bar, the boards, a seagull.
draw > {club} played for a draw. We played for a win. We both ended up in the same queue.
draw&derby > A draw in the derby. I have been ready to shout since breakfast. Now what.
draw&late > A goal that late should only count as a half
red > {l} gets an early shower. At least he is clean now.
red&won > Ten men and you still won. I am going for a walk.
top > Who let number {num} be that good? I would like to speak to somebody.
good&won > If anybody asks, {l} was lucky. If nobody asks, he was excellent.
sub > They brought on {l} and the whole stadium stood up. We thought that it was a fire drill.
cup&won > Good luck in the cup. I hope that you draw somebody horrible.
cup&lost > Bye bye cup, {club}! Send us a postcard!`,
mate:`
won > Three points, loud music, cold shower. Somebody used all the hot water. {f}.
won > We said before the match that we would do it for each other. We did.
won&away > Five hours home on the bus and nobody is asleep. {f} has found a microphone. ~ photo
won&home > When you sing like that we run a bit faster. It is true. Ask my legs.
won&good > {f} talked to me for the whole match. Some of it was even about football.
won&goal > I told {f} to shoot. I always tell him to shoot. This time he listened. ~ photo
draw > We wanted more. You could see it on everybody in there.
draw&away > A point. We have to see it as a point and not as two lost ones. Ask me tomorrow.
lost > Nobody said much on the way home. We know what we have to do.
lost > Looked around in the dressing room. Nobody was hiding. We will be all right.
lost&home > You came, you sang, we did not give you anything back. We owe you.
ok > {f} has started to bring his own pillow on away trips. It has a name.
ok > {f} lost a bet today. He is going to clean my boots for a month. He does not know about my sandals yet.
good > It is easy to play next to {f}. I just point, and he is already there.
good > {f} is the first one in and the last one out. We have given him a key.
top > I get paid to stand next to that. ~ photo
bad > {f} sat for a long time afterwards. I sat down next to him. That is all you can do.
goal > He has watched his own goal six times on the bus. He thinks that nobody can see. ~ photo
fed > {f} gave me that one on a plate. I am buying the coffee.
two > Two goals. We have agreed to be normal around him. It is not going well.
hat > We have all signed the ball. I also wrote “lucky”. ~ photo
late > I have never run that fast to hug somebody. My knee wants to speak to {f}.
assist > If you need something delivered on time, ask {f}.
miss > {f} says that the goal was moving. I have told him that I believe him.
red > {f} has said sorry to everybody in here. Twice to the man who washes the shirts.
sub > {f} shouts louder than the coach from the bench. We hear you, {f}. All of us. All of the time.
derby&lost > No words today. The town deserved more from us. So we will give it more.
derby&won > {f} and I have agreed to walk through town tomorrow. Very slowly. ~ photo
new > {f} sang his song for the new ones in front of everybody. I have never heard that song before. I do not think it is a song.
new > {f} asked where he should sit on his first day. He chose the chair of our captain. Brave.
young > {f} is {age}. He asked me who a singer was today. I felt my back.
old > We call {f} “grandad”. He beat us all in the sprint test on Tuesday.
drought > {f} hit the bar three times in training and then he moved the bar. It is coming.
waited > You should have heard the dressing room when {f} walked in. Finally!! ~ photo
clean > A clean sheet means cake on Monday. Those are the rules. {f} made the rules.
topt > We have a deal: whoever says the word “table” has to pay. {f} has paid four times.
streakw > {st} wins, and everybody is scared to change anything. We have used the same bus driver since the start.
streakl > It is not fun right now. But nobody in there has let go of the rope.
cup&won > Cup evenings are special. {f} ironed his shirt. His SHIRT. We play in other shirts.
season > {sm} matches next to {f}. I know his shopping list by heart.
big > Everything worked today. Even {f} did, on set pieces.
rested > {f} fell asleep on the massage table. We turned the lights off and left him there.`,
kid:`
won > i slept in my scarf. it is a bit itchy but it was worth it
won > dad let me stay up and watch the goals again and again and AGAIN
won > we won and then we had ice cream. this is the best day of this year so far
won&away > dad drove for three hours and i was sick in a bag but we WON
draw > dad says a draw is like kissing your aunt. i do not understand
draw > nobody lost so why does everybody look so sad
lost > i asked if they can play again tomorrow so that they can win instead
lost > dad turned off the radio and we listened to the road
lost&home > i shouted as much as i could. maybe it was not enough
ok > i looked at {l} the whole time and i think he looked at me once
ok > {l} ran so much. i got tired just from sitting there
good > i have the same hair as {l} now. mum did not know about it before
good > i told my teacher that {l} is my cousin. he is not my cousin
top > {l} was so good that dad forgot to be angry at the referee
bad > it is ok {l}. i missed an open goal on sunday and i still got a biscuit
goal > i KNEW it. i said to dad now {l} scores and then he SCORED
goal > i jumped and hit my head on the lamp. i did not even cry
goal&home > he ran to the corner where i sit!!! i touched the fence and he touched the fence
two > TWO goals. one for me and one for my brother. mine was the first one
hat > {gw} goals!!! i have to draw a new drawing now, the old one has only one goal in it
late > dad said we go now so that we get to the car. I SAID NO. I WAS RIGHT
assist > dad says the pass is as good as the goal. then why do they not run to him
miss > i closed my eyes when {l} was going to shoot. maybe he did too
red > a boy in my class also got sent out. he had to sit in the corridor
sub > {l} did warm up right next to us. he smells like grass and toothpaste
sub > why does {l} have to sit down. he was not naughty
derby > everybody in town was wearing colours today. my teacher had the WRONG one
new > i have put {l} in my album. i had to move somebody. sorry to him
new > mum asked who is number {num}. i said MUM. that is {l}
young > {l} is {age} and i am almost nine. so it is only some years until we play together
old > dad says {l} is old. dad is older. he cannot even run to the bus
loved > we were eleven in the garden and NINE of us were {l}
drought > {l} can borrow my lucky sock. i only have one of them
waited > HE DID IT HE DID IT. i have waited since before my tooth fell out
clean > the other team got ZERO. that is also what i got in spelling
topt > dad has put the table on the fridge. it was my drawing there before ~ table
bottomt > we are almost last. dad says it is not where you start it is where you finish. we did not start last
streakw > {st} in a row!!!! i can not count higher than that. i can. but still
streakl > i asked santa for a win. it was not christmas but i asked
cup&won > if we win the cup dad has promised to shave off his beard. i have never seen his chin
cup&lost > is there not a cup for the ones who lose
season > i have been to {many} matches and i have eaten a sausage at all of them
cold > dad gave me his gloves and then he put his hands in his socks
heavy > there was no more room for goals on the scoreboard i think
big > {sc}!!! i ran out of fingers
home > i found a coin under my seat. it is my lucky coin now`,
pie:`
won > Won {sc}. Pie eaten standing up, in joy. 9/10.
won&home > The woman in the kiosk gave me an extra one when we scored. 10/10. I have never given a ten before.
won&away > {op} away: the pie was nothing special. The win was the gravy.
draw > A pie with no filling on one side. Just like the match. 5/10.
draw&away > {op} away: one point, one pie, one receipt. All in order.
lost > Lost. Dropped my pie as well. 0/10, and that is for both.
lost&home > They ran out of pies at half-time and out of ideas a bit before that.
ok > Chicken and leek today. Calm, reliable, a bit like {l}. 7/10.
good > {l} is in the form of his life, and so is the pastry by Section 4.
top > {l} 9/10. I do not give that to people.
bad > Cold in the middle. I am talking about the pie, but {l} can listen too.
goal > {l} scored while I was paying. I have asked for the goal back. They only gave me change.
hat > {gw} goals and three pies. I see a pattern. I am going to have to eat more.
late > I was saving the last bite for the whistle. It is on the back of the man in front of me now.
sub > {l} came on and I came back with a second pie. Good changes all round.
derby&won > I ate. On derby day. That is how calm I was at the end.
derby&lost > Pie untouched. I have taken it home. We look at each other.
new > New man {l} was seen looking at the pies before the warm-up. We are going to get along.
cold > Used the pie as a hand warmer for the first half. Ate it in the second. Two uses, 9/10.
clean > A clean sheet and a clean napkin. Rare double.
cup&lost > Out of the cup. The special cup pie is now half price. I have four.
bottomt > If pies gave points we would be champions.
topt > High up in the table, and the prices are going the same way. 6/10.
streakl > {st} defeats in a row. I have started to bring soup from home.
season > A reader asks for the best pie of the season. I need more matches. I need MANY more matches.
big > {sc}. I gave my second pie to a stranger. That is what football does to people.
heavy > Went to get a pie at {sc}. Took the long way.
home&draw > They have put a new sign on the kiosk. It says “Hot”. The pie had not read it.
away&cold > {op} away: warm pie, cold seat. I sat on the pie for a while. No marks given.`,
tac:`
won > {club} won because they stood five metres higher than last time. I measured it with my thumb. 1/22
won > It is never about the formation. It is about the distances. I have a mug with that on it.
won&away > How do you win away? You make the pitch small. Then you make it big. Then you go home. 1/16
draw > Two teams with the same idea is like two people in the same doorway.
draw > I have paused the match 61 times. It is still a draw.
lost > The left side was open all evening. I have drawn it in red. The paper is mostly red.
lost > {mg} moved people around all evening. The hole in the middle moved with them.
lost&home > We had the ball and they had the plan.
ok > {l} closes a door that nobody sees. If he does not do it, you see it.
good > Pause it just before {l} gets the ball. Look at his feet. He has already decided. 1/9
good&won > Everything goes through {l}, because he always stands where the triangle needs a corner.
good&lost > {l} did his job. Around him there were ten other jobs that nobody did.
bad > {l} was always one second late. A whole match can live in that second.
top > A full evening of {l}, in arrows. I need a bigger screen. 1/41
goal > Two men follow the decoy. {l} is alone. I shouted at the screen in the library.
goal&away > They press high, we go long, {l} arrives. Three passes. Lovely and rude.
two > Same run, same space, two goals. {op} did not change anything. I would have liked a word.
hat > {op} tried three different ways to stop {l}. They got one goal for each.
assist > Before the pass {l} looks to the left. Everybody goes left. The ball does not go left.
miss > {sh} shots, and the last pass was wrong every time. Do not look at {l}. Look one pass earlier.
red > With ten men you have to choose what to give away. They gave away the middle. 1/12
sub > {l} came on, and suddenly everybody had somebody to pass to. That is not magic. That is where he stands.
sub&good > He had watched from the bench and knew exactly where the hole was.
derby > In a derby the distances disappear after four minutes, and so do I.
def > Watch {l} point and shout while the ball is on the other side. That is the whole job. 1/8
clean > No goals against. Nobody will make a film about it, so I have. It is forty minutes long.
new > It takes about ten matches to learn a new press. {l} seems to have read the book on the bus.
young > {age} years old and {l} already knows when NOT to run. Most people never learn that.
topt > You do not get up there with a system. You get up there with eleven people who understand the same system.
bottomt > I have a plan for how to stay up. It has 31 pages. {mg} has not rung.
streakw > {st} wins in a row with the same eleven shapes. Boring is beautiful. 1/63
streakl > {st} in a row, and the same hole every time. I have given the hole a name. It is called Peter.
cup > Cup football: throw away the plan at minute 70 and put the tall one up front.
season > {sm} matches from {l}. I made a map of where he runs. My wife asked if it was a carpet.
heavy > I closed the laptop at half-time.
big > {sc}. Everybody says that {op} were bad. They were bad because of what we did. 1/29`,
fan:`
won > I told everybody at work that we would win. I also told them that we would lose. I was right
won > a stranger bought me a drink. I love this town
won > put the scarf on the dog. the dog looks better than me
won > three points and I even found a parking space
won > I have to get up at five and I do not care at all
won > my mum rang to ask why I was shouting. she lives in another city
won > we were not even that good and we WON. that is what the good teams do
won > I have read every report. I am going to read them again
won&home > that walk from the ground to the station when you have won. nothing like it
won&home > the floodlights, the noise, the win. that is why I go
won&away > we took over their station. in a nice way. we even picked up after us
won&away > 300 of us in a corner and you could hear us all the way home
won&!goal > {l} did not score but he made two men follow him everywhere. thank you {l}
won&good > {l} plays as if it is the last day of school
won&bad > {l} had a day to forget and we won anyway. now he can forget it with a smile
draw > one point. I had already decided what to do with three
draw > {sc}. I am going to say that I saw it coming, and I did not
draw > somebody in front of me fell asleep. I covered him with his own scarf
draw&home > we had them. we HAD them. and then we did not
draw&away > {op} away is never easy. a point and a fridge magnet
draw&good > {l} deserved a win. the rest of us deserved a draw
lost > I said no more football this month. that was at five o’clock. I have looked up when the next one is
lost > turned my phone off. turned it on again. the result was the same
lost > my friend said “it is only a game”. I have one friend less
lost > we looked tired after ten minutes. so did I
lost > does anybody want to buy a season ticket. no. wait. I did not mean it
lost > I am not sad, I have something in my eye. it is the table
lost&home > paid, queued, sat, suffered, paid for parking
lost&away > somebody left the scarf of the whole family on the bus. it was that sort of day
lost&bad > {l} looked like me on the last kilometre of a school run
lost&good > give {l} ten friends who play like {l}
ok > {l} 6 out of 10. I give everybody 6 out of 10. I am a teacher
ok > {l} had one good moment and I missed it because of a tall man
ok&won > {l} did not need to do more than that today
ok&lost > I cannot blame {l}. I can blame some of the others. I have a list
good > is it just me or does {l} look faster than in the autumn
good > {l} turned his man and the man is still turning
good&home > {l} got a hug from the kit man on his way in. that is how you know
good&away > {op} supporters asked me who number {num} was. I told them to remember it
bad > {l} passed to somebody who was not there. maybe he sees ghosts
bad > everybody is writing about {l}. he made four mistakes. I made six before lunch
bad&start > {l} starts again next week and scores. I have a feeling. I often have feelings
bad&young > he is {age}. let him have a bad day without a thousand people writing to him
top > I have run out of ways to say that {l} is good. {l} is good
top > pay {l} what he wants
top > I was there when {l} did THAT. I have kept the ticket ~ ticket
goal > {l} scored and my dad hugged me. my dad does not hug people
goal > I spilled everything on everybody and nobody was angry
goal > the sound when {l} hits it clean. I would like it as an alarm clock
goal > {l} points at the badge, I point at {l}, my wife points at the clock
goal&away > {l} silenced the whole stand with one foot
goal&draw > the goal from {l} was worth the ticket. the rest was worth the bus
goal&late > {min}! I have bruises from people I like
two > {l} has two and I have no voice and no left shoe
two&won > two goals and three points. somebody check if {l} is real
hat > {gw}. {l} has scored more today than I have in my whole life, and I have played since I was five
hat > I need to sit down. I AM sitting down. I need to sit down more
late > I was in the car. I WAS IN THE CAR
late&won > my granddad is 84 and he jumped. he says that he did not. I saw it
assist > {l} sees people who do not even know that they are free
assist&won > who needs to score when you can do that. {l}
miss > {l} has hit the same advertising board three times. they should pay him
miss > my whole row had their hands on their heads at the same time. it looked like a dance
red > I understand why {l} did it. I also understand why he is in the shower
red > ten men for the rest of it and my heart rate is still up there
sub > {l} warms up and the whole stand starts to hum
sub&goal > came on. scored. said nothing. {l}
sub&!good > {min2} minutes is not enough to show anything. let him play
start > {l} from the start. I read the team sheet twice to enjoy it
derby > I have a cousin on the other side. we do not speak in this week. it is healthiest
derby&won > going to work tomorrow for the first time with a smile ~ banner|GOOD MORNING, {op}
derby&won > {op} {op} where are you. hello. it is so quiet
derby&lost > I have ordered food so that I do not have to go out and meet anybody
derby&draw > both pubs are full and both pubs are quiet
new > who knows something about {l}? I have only found a video where he waves
new&goal > {l} has been here for five minutes and he already scores. I like new people
new&bad > give him time. {l} has not even found the good bakery yet
first > first goal in our shirt for {l}. I saw his face. that one meant something ~ photo
young&goal > {age} years old. he should be at home doing homework and instead he SCORES
old&goal > {age} and still scoring. there is hope for all of us
loved > if {l} leaves I am going with him
loved > I have met {l} once. he asked how I was doing. I said “goal”
booed > I know that not everybody likes {l}. I do not like olives. they are still on the pizza
booed&good > and where are all of you who whistled at {l} now? exactly
drought > I have stopped counting the matches without a goal. it is {dr}
drought > the next one goes in off his backside and then he scores twenty. that is how it works
waited > FINALLY. {l}! I have been nice for so long
clean > nobody gets past us. nobody
clean&def > {l} put his head where I would not put my foot
topt > look at us. LOOK AT US ~ table
topt > do not wake me up. I like it up here
bottomt > I can see the bottom of the table without bending down
bottomt > if we stay up I am going to walk to the ground in my pyjamas. write it down
streakw > {st} in a row. I have not shaved. my boss has asked
streakw > I have stopped saying it out loud. you know what
streakl > {st} in a row. my wife has hidden the remote
streakl > it turns. it always turns. please turn
cup > cup evenings smell different
cup&won > somebody has to win it. why not us. WHY NOT US
cup&lost > well. then we have more time for the garden
season > {l} after {sm} matches this season: {sg} and a lot of running
rested > {l} had heavy legs today. give him a day off and a big dinner
cold > I can not feel my feet but I can feel the three points. or whatever we got
heavy > {sc}. if anybody finds our defence, please bring it back to the ground
heavy > I counted their goals on my hand and then I needed the other one
big > {sc}!!! I have hugged everybody in Section 7
big > I left my umbrella at the ground. I do not care. I will never need it again
home > two seats in front of me: three generations with the same scarf
away > found out that the away end has a pillar. I was behind the pillar
won3 > {l} won the ball {won3n} times. it is almost rude`,
lg:`
won&!cup > {club} take the points against {op}. {hs}. ~ score
lost > {op} get the better of {club}. {hs}. ~ score
two > Two goals for {l} ({club}) today.
waited > Back among the goals: {l} ({club}).
clean&!cup > A clean sheet today: {club}.
heavy > Goals, goals, goals: {hs}. ~ score
streakl > {club} are still looking for a way out of it: {st} defeats in a row. ~ table
topt > It is tight at the top of {lg}. ~ table
red > Sent off today: {l} ({club}).
young&goal > {age} years old and on the scoresheet: {l} ({club}).
cup&won > Through to the next round of the cup: {club}. ~ score`,
out:`
ijd > They had put {l}’s shirt on a hook in the dressing room today. I saw it in the corner of a photo.
ijd&won > Three points that {l} will have felt in his sofa.
ijd&still > {ijr} more without {l}. I have made a calendar. With small footballs on it.
ijd&lost > Without {l} we are ten men and a question mark.
ijd > {l} has written a message to everybody who asked how he is. All of them. It took him a whole day.
susp > {l} had to watch from the stand today. He bit all his nails. I sat next to him.
susp&lost > This is what one silly card costs. Learn from it, {l}.
ijd&still > heal quickly {l}. but not too quickly. but quickly
ijd > my son asked where number {num} was. I had to explain it. he asked if {l} had been given a plaster`}))POSTS[k].push(...fdRows(t));
for(const k in POSTS)for(const x of POSTS[k])if(Array.isArray(x))x[0]=fdCup(x[0],x[1]);
