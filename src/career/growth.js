/* ---------- getting better ---------- */
/* how much there is to gain: most while he is young and far from what he can become. Nothing is bought, everything comes from playing and training */
const dev=m=>(m.a<=19?.58:m.a<=22?.60:m.a<=25?.58:m.a<=28?.42:m.a<=31?.17:.05)*cl((m.t-m.o)/11,.06,1.3);
/* the club runs the training week. How hard it is depends on the manager and on his legs: [growth, fitness, risk of injury] */
const INT=[[.85,5,.7],[1,0,1],[1.12,-4,1.35]],hard=()=>{const c=coach(C.my),f=C.fit??100;return f<70||C.ij?0:c&&(c.i==='press'||c.i==='direct')&&f>=80?2:1};
const own=k=>(C.shop||[]).includes(k);
/* what he works at himself, for as long as he likes: name, what it gives, which numbers, and the number to watch. It goes on by itself until he changes it */
const FOC={fin:['Finishing','Shooting, and a little dribbling',[.2,2,0,.4,0,.2],1],ctl:['Ball control','Dribbling, and a little passing',[.3,.1,.6,2,0,0],3],pas:['Passing','Passing, and a little dribbling',[0,.1,2.2,.6,.1,0],2],def:['Defending','Defending, and a little physical',[.2,0,.2,0,2,.6],4],pac:['Speed','Pace, and a little dribbling',[2.2,0,0,.4,0,.3],0],phy:['Physical','Physical, and a little defending',[.1,.2,0,0,.4,2.2],5],bal:['Balanced','A little of what your position needs',null,-1]},
 FOT={fin:'fin',aer:'phy',rap:'pac',tech:'ctl',inc:'pas',int:'def',lng:'pas',pow:'fin',bru:'def'},newFoc=f=>({f,s:[C.season,C.t],o:meP().st.map(Math.round)}),planOf=()=>FOC[C.plan&&C.plan.f]&&FOC[C.plan.f][2]||GW[meP().p];
/* the training ground of a club follows its standing, but some have built better than others: 0 to 4 */
const TGN=['Basic','Decent','Good','Very good','World class'],ground=k=>Math.round(cl((C.cl[k].lv-50)/9+(hsh(k*17+5)%100/100-.5)*1.4,0,4));
/* everything around him that makes the work worth more or less */
const DVF={co:()=>{const c=coach(C.my);return c?1+cl(c.q,-1,1)*.07+(meP().a<=21?c.y*.04:0):1},tg:()=>.90+ground(C.my)*.06,fit:()=>cl(.6+((C.fit??100)-40)*.01,.6,1.05),me:()=>1+(own('coach')?.08:0)+(own('gym')?.10:0)};
/* d: how far the overall moves. Half of the work goes where his position needs it, half where he is trying to go; no single number runs away from the rest */
function growBy(d,only){const m=meP(),W=GW[m.p],W1=W.reduce((a,b)=>a+b,0),A=planOf(),A1=A.reduce((a,b)=>a+b,0),s0=m.st.map(Math.round),o0=Math.round(m.o),top=m.o+19,v=W.map((w,i)=>only!=null?(i===only?1:0):m.st[i]>=top?0:.5*w/W1+.5*A[i]/A1),k=v.reduce((s,x,i)=>s+x*W[i],0)/W1;if(k<=0)return{o:0,st:[0,0,0,0,0,0]};const c=only!=null?d:Math.min(d/k,d*7);
 m.st=m.st.map((x,i)=>Math.min(99,x+v[i]*c));setO(m);return{o:Math.round(m.o)-o0,st:m.st.map((x,i)=>Math.round(x)-s0[i])}}
const boost=()=>INT[hard()][0]*DVF.co()*DVF.tg()*DVF.fit()*DVF.me();
/* a match: minutes first, then how well he played. A bad one still teaches something */
const grow=(r,min=90)=>growBy(.155*yrK()*dev(meP())*Math.pow(min/90,.7)*(.25+cl(r-5.5,0,3)*.5)*boost()*level());
/* a league that has become too easy teaches less, one that is a little too hard teaches more */
const level=()=>cl(1.06-(meP().o-tgt(myDiv())-1)*.065,.12,1.15);
/* the PlayStyle he is working on: a season or so of matches, never faster by doing the same thing over and over */
const psNeed=k=>(meP().ps.find(x=>x[0]===k)?170:100);
function learn(n){const L=C.lrn,m=meP();if(!L)return null;L.p+=n;if(L.p<psNeed(L.k))return null;const q=m.ps.find(x=>x[0]===L.k);if(q)q[1]=1;else m.ps.push([L.k,0]);C.lrn=null;mile(`${m.l} has learned ${PS[L.k].n}${q?'+':''}`);return PS[L.k].n+(q?'+':'')}
const psOpen=k=>{const m=meP(),q=m.ps.find(x=>x[0]===k);return q?!q[1]&&m.o>=80:m.ps.length<PSN(Math.round(m.o))};
