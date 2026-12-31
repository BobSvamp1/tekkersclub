/* ---------- money: one account, and every line of it is kept ---------- */
function cash(n,t){n=Math.round(n);if(!n)return;C.cash+=n;C.led.unshift([C.season,C.t,t,n]);C.led.length=Math.min(C.led.length,40)}
const SHOP=[['food','Nutritionist','You recover faster between matches',3e3],['media','Media adviser','Followers grow twice as fast',9e3],['coach','Personal coach','You develop 8% faster',18e3],['home','House near the training ground','The manager is more patient',45e3],['gym','Your own gym','You develop 10% faster',16e4],['fund','Your own foundation','+40 Leader',45e4],['jet','Private jet','+40 Star',2e6]];
const val=m=>{const v=9e4*Math.exp((m.o-56)*.185)*(m.a<=21?1.5:m.a<=25?1.25:m.a<=29?1:m.a<=32?.55:.2)*(1+cl((m.t-m.o)/60,0,.4)),q=Math.pow(10,Math.floor(Math.log10(v))-1);return Math.round(v/q)*q};
const fans=n=>n>=1e6?(n/1e6).toFixed(1)+'M':n>=1e4?Math.round(n/1e3)+'k':fmt(Math.round(n));
const clubOf=i=>C.cl.findIndex(c=>c.sq.includes(+i)),BIG=['pro','debut','start','goal','hat','title','cup','up','boot','award','capt','cap','rec','rgames','champ','gold','dream'],
/* a moment of the career: written in the news, kept for good (C.mo) and, if it is a big one, shown on a screen of its own (C.mq).
   k: what kind, s and t: when, c: for which club, o: against whom, n: a number that belongs to it. A trophy room can be built on nothing but this list */
mile=(t,k='note',x={})=>{say(t,1);C.ms.unshift([C.season,t]);C.ms.length=Math.min(C.ms.length,60);const q={k,s:C.season,t:C.t,c:C.my,h:t,nr:meP().num,...x};C.mo=C.mo||[];C.mo.unshift(q);if(C.mo.length>240)C.mo.length=240;if(BIG.includes(k))(C.mq=C.mq||[]).push(q)};
