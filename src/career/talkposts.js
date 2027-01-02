/* ---------- and between the matches: more for TALK in posts.js ---------- */
for(const[k,t]of Object.entries({
idle:`
I have moved a wedding because of {next}. It was not my wedding. They are angry.
Saw {l} at the supermarket. He bought bananas. I also bought bananas.
what do you eat on matchday? I have had the same sandwich since 2006
Somebody has written {l} in the snow outside the ground. Well. In the sand. Spelt right, too.
{next} is the next one. I have asked for the day off. I have not said why. They know why.
the club shop has sold out of number {num} in size small. who is buying them? small people?
Took my daughter to her first training today. She asked which one was the goalkeeper. All of them, some days.
I walked past {l} in town and said “good luck”. He said “thank you”. That was the whole conversation and I am still thinking about it.
I have found an old ticket from my first match here. I paid almost nothing, and I still felt cheated.
I have a football sticker of {l}. I was offered three others for it. NO
Does anybody know what {mg} writes in that notebook? I think that it is a shopping list.
The grass has been cut. I could smell it from the road. I stopped the car for a bit.
what is the best song we have? wrong answers also welcome
My wife asked me what I think about. I said “{next}”. She had meant in general.
They have painted the door to the main stand. It is the same colour as before. Good.
I am going to be {l} at the school party. I only need the shirt and the muscles
A man on my bus said that {l} is overrated. I got off one stop early. So did he. It was awkward.
Quiz at the pub tonight. One of the answers was {l}. I have never been so quick.
I have started to iron the away shirt as well. This is where I am in life.
Who would you bring back from the old days? One name. I will start: the man who sold nuts.
The training ground was full of children today. {l} stayed until the last autograph was written.
I have a good feeling about {next}. I also had a good feeling about my last three cars.
only some days left until {next}. I have already put my scarf by the door
I dreamt that {l} scored from his own half. Then I woke up. Then I went back to sleep to see it again.
there should be a national holiday after every win`,
ij:`
{ijn}. {ijr} without {l}. I need to sit down for a bit.
Rest, {l}. Sofa, blanket, bad films. We take it from here.
{ijr} out with {ijn}. His replacement has to grow up quickly now.
I have drawn a get well card for {l}. it has a horse on it. I am good at horses
Anybody who has been injured knows that the worst part is watching. Chin up, {l}.`,
boss:`
{mg} takes over. I have looked him up. He likes defending and dogs. Good start.
Let us see what {mg} can do. I have cleared my diary until May.
{mg} shook hands with the whole staff today, also with the man who had come to fix the printer.
they have changed the manager again. I had just learnt to draw the old one
{mg}, a tip: we do not need a revolution. We need somebody who can take a corner.`,
join:`
{l} has signed for {club}. I have refreshed the page so many times that my phone is warm.
So this is {l}. Nice handshake, they say. I want to see his left foot.
Number {num} has a new owner. Look after it, {l}. Good people have worn it.
I already have a favourite and now I have to have two
Welcome to {club}, {l}. We complain a lot. It means that we like you.`,
left:`
So {l} has left for {c}. I will be happy for him. Give me a week.
Somebody has to tell my son that {l} has gone to {c}. I am not doing it.
{l}, you always clapped us first. We noticed. Good luck at {c}.
Number {num} is free. It is going to look strange on somebody else.`,
home:`
{l} is back where he belongs. I have taken the old shirt out of the drawer.
They never really leave, do they? Welcome back, {l}.
he came back!!! dad said that he would not and dad was WRONG`,
kid:`
{l} plays against {c}, the club he loved as a boy. Somewhere there is an old bedroom with an old poster.
The family of {l} has a problem: who do you cheer for when he meets {c}?
When {l} walks out against {c} he is going to feel nine years old again for a second. Only a second, please.`,
back:`
{l} trained with the others today. I have heard the physio laugh for the first time this year.
Number {num} is ready again. Put the kettle on.
Welcome back to the grass, {l}. It has missed you. So have we.`,
nt:`
{l} in the {n} squad. The whole street has put out a flag. It is a small street, but still.
Go and show them, {l}. And come back in one piece.
{n} have called for {l}. I have told everybody at work, and also some people at the bus stop.`,
mile:`
{ms}. I have saved the page.
{ms}. Not bad for a boy who started with us as an unknown name on a list.
{ms}. This one goes in the big book.`,
buy:`
{l} has bought a {thing}. My neighbour bought a hedge. We all do what we can.
I have nothing against the new {thing} of {l}. I would only like to see it. From the inside. For a weekend.`,
fund:`
Good people do good things. {l} has started a foundation, and he did not make a big thing of it. So I will.
{l} gives something back. That is worth more than a goal. Almost.`,
insider:`
{c} sent two people to look at {l}. Two. You do not send two to enjoy the weather.
I hear that {l} has come up in a meeting at {c}. More than once. That is where we are.
{c} have asked what it would take to get {l}. They did not like the answer, and they have not hung up.
A name to remember for {c}: {l}. I would be surprised if this ends here.
{l} is being talked about at {c}. Nothing is signed, nothing is agreed, something is going on.`,
rumour:`
URGENT!!! {l} has LIKED a picture of the sea. {c}?? It is quite near the sea!!!
SOURCES (my uncle) say that {l} to {c} is VERY close
I have seen a PLANE. {l}. {c}. I say no more
{l} was wearing a hat today. WHAT IS HE HIDING?? {c}????
{c} have ordered MORE PEGS for the dressing room. Think about it. {l}!!
A barber in the town of {c} has a free time on Tuesday. {l} needs a haircut. COINCIDENCE???
My contact at {c} says “who are you”. That is NOT a no!!! {l}`,
rfan:`
I have heard the same thing about four other clubs today
My uncle has more reliable sources, and he lives in a forest
I will believe it when I see the scarf
Leave our boy alone
He has just learnt the way to the training ground`,
hello:`
Welcome! The pies are good. The roof leaks a bit
Good to have you here. We sing loudly and badly
You are going to like it here`}))TALK[k].push(...fdRows(t).map(x=>x[0]?x:x[1]));
