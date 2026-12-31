/* ---------- mod menu (tap the coin balance 5 times) ---------- */
let ctaps=[];
ACT.coinTap=()=>{if(!localDev)return;const n=performance.now();ctaps=ctaps.filter(t=>n-t<1500);ctaps.push(n);if(ctaps.length>=5&&/[?&]dev\b/.test(location.search)){ctaps=[];ACT.mod()}};
const mb=([v,l])=>`<button class="btn2 sm" data-a="m" data-v="${v}">${l}</button>`;
const modSeg=(k,L)=>L.map(([v,l])=>{const on=((S.mod&&S.mod[k])||'')===v;return`<button class="${on?'btn':'btn2'} sm" data-a="modSet" data-v="${k}:${v}" aria-pressed="${on}">${l}</button>`}).join('');
ACT.modSet=v=>{if(!localDev)return;const[k,x]=v.split(':');S.mod={...S.mod,[k]:x};save();document.querySelectorAll('#ov [data-a="modSet"]').forEach(b=>{if(b.dataset.v.startsWith(k+':')){const on=b.dataset.v===v;b.className=(on?'btn':'btn2')+' sm';b.setAttribute('aria-pressed',on)}})};
ACT.mod=()=>{if(!localDev)return;const d=S.draft,g=S.mod&&S.mod.god;sheet(`<h3>Mod menu</h3><p class="sub">Testing tools. Every change is saved straight away.</p>
 <h4 class="rd">Time of day</h4><div class="mgrid">${modSeg('tod',[['','Random'],['day','Day'],['dusk','Sunset'],['night','Night']])}</div>
 <h4 class="rd">Weather</h4><div class="mgrid">${modSeg('wx',[['','Random'],['clear','Clear'],['rain','Rain'],['snow','Snow']])}</div><p class="sub" style="margin-top:10px">Used from the next match you start, until you set it back to Random.</p>
 <h4 class="rd">Training pitch</h4><p class="sub">One situation at a time, again and again. Slow motion, a close camera and the numbers behind the movement.</p><div class="mgrid">${LABS.map(x=>`<button class="btn2 sm" data-a="lab" data-v="${x[0]}">${x[1]}</button>`).join('')}</div>
 <h4 class="rd">Coins</h4><div class="mgrid">${[['c10k','+10,000'],['c100k','+100,000'],['c1m','+1,000,000'],['c0','Set to 0']].map(mb).join('')}</div>
 <h4 class="rd">Prime Draft</h4><p class="sub">${d?`Running · step: ${d.step} · ${d.wins} win${d.wins===1?'':'s'}`:'No draft running'}</p><div class="mgrid">${[['dfree','Start free draft'],['dauto','Auto-draft best XI'],['dwin','Win next match'],['dlose','Lose next match'],['dend','End draft now'],['dreset','Delete draft']].map(mb).join('')}</div>
 <h4 class="rd">Season and evolutions</h4><div class="mgrid">${[['swin','Season: win next match'],['sfull','Season: finish with 21 pts'],['sbad','Season: finish with 6 pts'],['evfin','Complete active evolutions']].map(mb).join('')}</div>
 <h4 class="rd">Friends League</h4><p class="sub">Moves the league clock forward. Now +${Math.round((S.lgOff||0)/864e5)} days.</p><div class="mgrid">${[['lgday','Skip one day'],['lgweek','Skip seven days'],['lgreset','Reset league clock']].map(mb).join('')}</div>
 <h4 class="rd">Test squads</h4><div class="mgrid">${[['xitop','Top team'],['xibronze','Bronze team']].map(mb).join('')}</div>
 <h4 class="rd">Matches</h4><div class="mgrid">${[['god',`God mode: ${g?'ON':'OFF'}`],['cupend','End current cup']].map(mb).join('')}</div>
 <h4 class="rd">Packs and players</h4><div class="mgrid">${[['pbronze','+ Bronze Pack'],['psilver','+ Silver Pack'],['pgold','+ Gold Pack'],['pprime','+ Prime Pack'],['all','Own all 640 players'],['sbc','Reset challenges'],['daily','Reset daily bonus']].map(mb).join('')}</div>
 <h4 class="rd">Danger zone</h4><div class="mgrid">${mb(['wipe','Reset whole save'])}</div>`)};
/* ---------- the training pitch (test tool): one situation, repeated ----------
   each has a name, how long it runs before it starts again, and who stands where. You steer the man called me; m(side,slot,x,y,vx,vy) puts a man down, b(x,y,vx,vy,z) the ball */
const LABS=[
 ['one','1 v 1',9,(m,b,E)=>{const p=m(0,9,34,42);m(1,3,34,33);m(1,0,34,3);E.own=p;b(34,41.5)}],
 ['cone','Dribble between cones',12,(m,b,E)=>{const p=m(0,7,34,78);E.own=p;b(34,77.5);M.lab.cones=[0,1,2,3,4,5].map(i=>[34+(i%2?1.6:-1.6),71-i*5])}],
 ['run','Acceleration and sprint',6,m=>{m(0,7,34,88)}],
 ['turn','Changing direction',8,(m,b,E)=>{const p=m(0,7,34,60);E.own=p;b(34,59.5);M.lab.cones=[[26,60],[42,60],[34,52],[34,68]]}],
 ['pass','Passing between two',10,(m,b,E)=>{const p=m(0,6,30,60);m(0,8,38,48);E.own=p;b(30,59.5)}],
 ['thru','Passing into a run',8,(m,b,E)=>{const p=m(0,6,34,62);m(0,9,24,50,0,-5);m(1,3,28,44);m(1,0,34,3);E.own=p;b(34,61.5)}],
 ['recv','Receiving from every angle',4.5,(m,b,E)=>{const n=M.lab.n++,a=n*2.4,p=m(0,8,34,55,0,n%3?0:-5),q=m(0,6,34+Math.sin(a)*15,55+Math.cos(a)*15),z=n%4===3;const v=z?13:12;b(q.e.x,q.e.y,-Math.sin(a)*v,-Math.cos(a)*v-(n%3?0:5)*.6,z?.3:0);if(z)E.ball.vz=6.2;E.lt=q;E.lts=0;E.pass={s:0,by:q,to:p,t:E.t,live:1,mode:'g'}}],
 ['shot','Shooting',6,(m,b,E)=>{const n=M.lab.n++,P=[[34,18],[22,16],[46,16],[34,26],[16,11],[52,11]][n%6],p=m(0,9,P[0],P[1]+3,0,-3);m(1,0,34,2);E.own=p;b(P[0],P[1]+2.5)}],
 ['duel','Shoulder to shoulder',7,(m,b,E)=>{const p=m(0,7,33.4,70,0,-5);m(1,3,34.7,70.4,0,-5);m(1,0,34,3);E.own=p;b(33.4,69.5,0,-5)}],
 ['save','Goalkeeper',4.5,(m,b,E)=>{const n=M.lab.n++,p=m(1,9,34+[0,-8,8,-3,5][n%5],105-[17,14,14,24,10][n%5]);m(0,0,34,103);E.own=p;b(p.e.x,p.e.y+.5);p.e.cd=9;e2Later(E,.7,()=>{if(E.own===p)e2Act(E,p,{k:'shot',xg:.3})})}],
 ['att','Attack against a set defence',16,(m,b,E)=>{const p=m(0,6,34,46);[[5,20,44],[7,50,42],[8,12,30],[9,34,24],[10,56,30]].forEach(q=>m(0,...q));m(1,0,34,3);[[1,14,20],[2,27,17],[3,41,17],[4,54,20],[5,20,30],[6,34,28],[7,48,30],[9,34,40]].forEach(q=>m(1,...q));E.own=p;b(34,45.5)}],
 /* the computer goes in by itself, the same way every time */
 ...[['tkF','Tackle from the front',0,-2.3,0,'lunge'],['tkS','Tackle from the side',1.9,-1.4,0,'lunge'],['tkG','Sliding tackle from the side',2.2,-2.3,0,'slide'],['tkB','Slide from behind',.2,2.2,-6,'slide']].map(([k,n,dx,dy,vy,how])=>[k,n,3.6,(m,b,E)=>{const p=m(0,7,34,62,0,-4),q=m(1,4,34+dx,62+dy,0,vy);m(1,0,34,3);E.own=p;b(34,61.4,0,-4);p.e.dd=[0,-1];p.e.cd=9;e2Later(E,how==='lunge'?.12:.18,()=>{if(E.own===p&&!q.pose)e2TkStart(E,q,how)})}]),
 ['loose','Loose ball between six',5,(m,b,E)=>{[[0,6,29,52],[0,8,39,56],[0,9,34,47]].forEach(q=>m(...q));[[1,5,30,57],[1,6,38,50],[1,8,33,60]].forEach(q=>m(...q));m(1,0,34,3);const a=(M.lab.n++)*1.1;b(34,53,Math.sin(a)*3,Math.cos(a)*3,2);E.lt=pl(1,8);E.lts=1}],
 ['head','Cross and header',5,(m,b,E)=>{const s=M.lab.n++%2?1:-1,k=m(0,7,34+s*26,14),t=m(0,9,34-s*2,17,0,-3);m(0,8,34-s*8,19,0,-2);m(1,3,34-s*1.2,13.5);m(1,4,34-s*7,13);m(1,0,34,2.5);E.own=k;b(34+s*26,13.6);k.e.cd=9;e2Later(E,.35,()=>{if(E.own===k)e2Act(E,k,{k:'pass',mode:'l',cross:1,to:t,tx:34-s*1,ty:9.5,d:25,u:1})})}],
 ['count','Counter-attack',12,(m,b,E)=>{const p=m(0,6,30,68,0,-4);[[7,14,62],[9,36,56],[10,54,60]].forEach(q=>m(0,...q,0,-4));[[2,26,40],[3,42,41],[8,30,78],[9,40,80]].forEach(q=>m(1,...q));m(1,0,34,4);E.own=p;b(30,67.4,0,-4);E.regain=E.t;E.control=0}],
 ['press','High press',14,(m,b,E)=>{const p=m(0,3,40,92);[[0,34,103],[1,12,86],[2,25,93],[4,58,86],[5,24,76],[6,36,78],[8,48,74]].forEach(q=>m(0,...q));[[9,34,82],[10,52,78],[7,16,78],[8,40,70],[6,28,68],[5,52,66]].forEach(q=>m(1,...q));E.own=p;b(40,91.4)}],
 ['low','Low block',18,(m,b,E)=>{const p=m(0,6,30,34);[[1,8,34],[4,60,34],[5,40,38],[7,10,20],[8,24,24],[9,34,16],[10,57,20]].forEach(q=>m(0,...q));m(1,0,34,3);[[1,14,14],[2,28,12],[3,40,12],[4,54,14],[5,20,22],[6,33,23],[7,47,22],[8,30,29],[9,38,31]].forEach(q=>m(1,...q));E.own=p;b(30,33.4)}],
 ['full','Eleven against eleven',0,null]];
ACT.lab=v=>{if(!localDev)return;ACT.close();startMatch(me(),aiTeam(CLUBS[0],myT().rating),{lab:v,title:'Training pitch',back:cur},()=>({c:0,mode:'none',n:'Training pitch'}))};
function labOpen(){M.preIntro=0;M.introE=0;M.intro=null;M.lab={k:M.opt.lab,n:0,sp:1};M.keep=null;M.cam=M.geo?{x:34,y:52.5,k:Math.min(M.geo.W/27.5,M.geo.H/36.5)}:null;M.pl.forEach(p=>{p.force=null;p.walk=0});if(M.ref){M.ref.force=null;M.ref.x=.05;M.ref.y=.5}M.setup=1;e2Start(0);if(!M.ctl)ACT.mctl();M.el.insertAdjacentHTML('beforeend','<div class="labb"></div>');labBar();labSet()}
const labBar=()=>{const L=M.lab,h=M.el.querySelector('.labb'),B=(k,t,on)=>`<button data-a="labDo" data-v="${k}" aria-pressed="${!!on}">${t}</button>`;if(h)h.innerHTML=`<b>${LABS.find(x=>x[0]===L.k)[1]}</b>`+(L.y0=0,'')+B('again','Again')+B('next','Next')+[1,.5,.25,.1].map(v=>B('s'+v,v===1?'Full speed':v+'×',L.sp===v)).join('')+B('close','Close-up',L.close)+B('dbg','Numbers',L.dbg)+B('hit','Contacts',L.hit)+B('stt','States',L.stt)+B('tac','Football',L.tac)};
ACT.labDo=v=>{const L=M&&M.lab;if(!L)return;if(v==='again')labSet();else if(v==='next'){const i=LABS.findIndex(x=>x[0]===L.k);L.k=LABS[(i+1)%LABS.length][0];L.n=0;labSet()}else if(v[0]==='s'){L.sp=+v.slice(1);M.speed=L.sp}else L[v]=!L[v];labBar()};
function labSet(){const L=M.lab,E=M.e2,D=L.def||LABS.find(x=>x[0]===L.k);L.t0=E.t;/* the same luck every time, so that what differs comes from what you did */L.rnd=mulberry(L.seed??4711+L.n*97);L.hits=[];L.ft=null;L.cones=null;L.done=0;M.pl.forEach(p=>{const b=e2Base(p);p.gone=D[3]?1:0;p.pose=null;p.tag=null;Object.assign(p.e,{x:b[0],y:b[1],vx:0,vy:0,skill:null,mv:null,ft:null,oc:null,kmT:null,csl:null,cd:.2,tk:0,rob:0,beat:0,dd:null,hs:null,eff:null,effT:null,om:0,hd0:null,lf:null,jk:0,jkT:null,slT:0,rnd:0,late:0,eco:0,rush:null,tried:null,am:null,vp:null,evT:0,skT:0,got:0,kmHold:0,bxG:0,go:0,sx:null,loadX:0,loadY:0,shT:null});p.ph=p.slot;p.drive=p.cut=p.bumpX=p.bumpY=0;p.air=null});E.tks=[];E.tkc=null;E.tkT=0;E.tem=null;E.scr=0;E.ai=0;E.mt=20.1;M.min=20;E.kickT=E.t-9;E.regain=null;E.fall=null;E.bp=null;if(M.ctl)Object.assign(M.ctl,{skT:0,skN:0,burst:null,buf:null,charge:null,press:null});
 M.over=0;M.net=null;E.later=[];E.dead=E.kick=E.pass=E.shot=E.own=E.du=E.pend=null;E.so=0;E.rep=null;E.blk=[];E.sup=null;E.rn=[[],[]];E.ck=[null,null];if(!D[3]){e2Restart('ko',0,34,52.5);return}
 const m=(s,i,x,y,vx=0,vy=0)=>{const p=pl(s,i);p.gone=0;Object.assign(p.e,{x,y,vx,vy});p.x=x/68;p.y=y/105;p.g3=null;return p},b=(x,y,vx=0,vy=0,z=0)=>Object.assign(E.ball,{x,y,z,vx,vy,vz:0,w:null,cu:0});b(34,60);D[3](m,b,E);if(E.own){E.own.e.got=E.t;E.lt=E.own;E.lts=E.own.side;E.control=E.own.side;E.possT=E.t}if(M.ctl)M.ctl.me=null}
/* one step on the training pitch: every chance is drawn from its own seed. pre and post: Gameplay Studio puts recorded input in before the step and looks at what came of it after */
function labStep(E){const L=M.lab;if(L.pre)L.pre(E);else labTick(E);const R0=Math.random,r0=_rng;if(L.rnd)Math.random=_rng=L.rnd;try{e2Step(E,1/60)}finally{Math.random=R0;_rng=r0}if(L.post)L.post(E)}
function labTick(E){const L=M.lab,D=LABS.find(x=>x[0]===L.k);if(M.speed!==L.sp&&!E.rep)M.speed=L.sp;if(!D[3])return;E.mt=Math.min(E.mt,30);const b=E.ball;/* it is over when the ball is dead: a moment to look, and then again */if(E.dead&&!L.done)L.done=E.t+1.6;if(L.done&&E.t>L.done||E.t-L.t0>D[2])labSet()}
/* the numbers: boots on the ground in green, sliding ones in red with their speed; where the ball is going; what every man is on his way to; frame time */
function labDraw(c,rigs){const L=M.lab;if(L.draw){L.draw(c,rigs);return}if(L.cones)for(const[x,y]of L.cones){const q=g3W(x,0,y),t=g3W(x,.45,y),w=q.s*.16;c.fillStyle='#ff7a1a';c.beginPath();c.moveTo(q.X-w,q.Y);c.lineTo(t.X,t.Y);c.lineTo(q.X+w,q.Y);c.closePath();c.fill()}
 if(L.hit||L.stt||L.tac)labMore(c,rigs,L);
 if(!L.dbg)return;const E=M.e2,g=M.g3,line=(a,b,col)=>{c.strokeStyle=col;c.lineWidth=2;c.beginPath();c.moveTo(a.X,a.Y);c.lineTo(b.X,b.Y);c.stroke()};c.save();c.font="600 11px system-ui,sans-serif";c.textAlign='center';
 for(const r of rigs){const p=r.p;if(!r.on||p.ref)continue;const F=L.ft||(L.ft=new Map()),o=F.get(p),n=[r.O.ftL,r.O.ftR].map(m=>[m[12],m[13],m[14]]);if(o){const dt=Math.max(.004,(g.dtc||16)/1000*(M.speed||1)*E2C.SPD);n.forEach((f,i)=>{if(f[1]>.1)return;const v=Math.hypot(f[0]-o[i][0],f[2]-o[i][2])/dt,q=g3W(f[0],.02,f[2]);c.fillStyle=v>.8?'#ff4d4d':'#4dff88';c.beginPath();c.arc(q.X,q.Y,4,0,7);c.fill();if(v>.8)c.fillText(v.toFixed(1),q.X,q.Y+15)})}F.set(p,n);
  const e=p.e,a=g3W(e.x,.05,e.y);line(a,g3W(e.x+e.vx*.4,.05,e.y+e.vy*.4),'#7fd3ff');if(e.tx!=null&&Math.hypot(e.tx-e.x,e.ty-e.y)<25)line(a,g3W(e.tx,.05,e.ty),'rgba(255,216,77,.45)')}
 const b=E.ball;line(g3W(b.x,b.z*1.3+.1,b.y),g3W(b.x+b.vx*.25,Math.max(.1,(b.z+b.vz*.25)*1.3),b.y+b.vy*.25),'#fff');
 const me=M.ctl&&M.ctl.me,T=[`${(1000/(g.ft||16)).toFixed(0)} fps · ${(g.ft||0).toFixed(1)} ms${L.in0&&(L.lat=performance.now()-L.in0,L.in0=0),L.lat?` · button to picture ${L.lat.toFixed(0)} ms`:''}`,`ball ${(Math.hypot(b.vx,b.vy)*E2C.SPD*3.6).toFixed(0)} km/h${b.w!=null&&b.w<Math.hypot(b.vx,b.vy)-.3&&!E.own?' skidding':''}`];if(me){const G=me.g3||{},cl=G.tr?G.tr.k:G.mkey;T.push(`you ${(Math.hypot(me.e.vx,me.e.vy)*E2C.SPD*3.6).toFixed(0)} km/h · ${me.pose||'moving'} · ${cl||''}`);if(E.own===me)T.push(`ball ${Math.hypot(b.x-me.e.x,b.y-me.e.y).toFixed(2)} m from him`)}
 c.textAlign='left';c.font="600 13px system-ui,sans-serif";const y0=L.y0||(L.y0=(h=>h?h.offsetTop+h.offsetHeight+8:120)(M.el.querySelector('.labb')));T.forEach((t,i)=>{c.fillStyle='rgba(6,10,26,.75)';c.fillRect(10,y0+i*21,c.measureText(t).width+14,20);c.fillStyle='#fff';c.fillText(t,17,y0+14+i*21)});c.restore()}
/* what the engine believes: the shapes that can hit each other and where they did, what every man is doing and why, and what the sides are thinking */
function labMore(c,rigs,L){const E=M.e2,b=E.ball,g=M.g3,ln=(a,z,col,w=2,dash)=>{c.strokeStyle=col;c.lineWidth=w;c.setLineDash(dash||[]);c.beginPath();c.moveTo(a.X,a.Y);c.lineTo(z.X,z.Y);c.stroke();c.setLineDash([])},ring=(x,h,y,R,col)=>{const q=g3W(x,h,y),e=g3W(x+R,h,y),r=Math.max(2,Math.hypot(e.X-q.X,e.Y-q.Y));c.strokeStyle=col;c.lineWidth=1.5;c.beginPath();c.ellipse(q.X,q.Y,r,r*.55,0,0,7);c.stroke()},txt=(t,x,y,col='#fff')=>{c.fillStyle='rgba(6,10,26,.75)';const w=c.measureText(t).width+8;c.fillRect(x-w/2,y-12,w,15);c.fillStyle=col;c.fillText(t,x,y)};
 c.save();c.font="600 11px system-ui,sans-serif";c.textAlign='center';const F=[0,0,0,0];
 if(L.hit){ring(b.x,b.z*1.3+.05,b.y,.27,'#fff');for(const p of M.pl){if(p.gone||!p.slot||Math.hypot(p.e.x-b.x,p.e.y-b.y)>9)continue;ring(p.e.x,.05,p.e.y,.36,'rgba(127,211,255,.7)');e2Feet(p,F);ring(F[0],.05,F[1],TKC.leg,'#ffd84d');ring(F[2],.05,F[3],TKC.leg,'#ffd84d')}
  for(const t of E.tks||[]){const r=e2TkR(t),x=t.q.e.x+Math.sin(t.a)*r,y=t.q.e.y+Math.cos(t.a)*r;ln(g3W(t.q.e.x,.1,t.q.e.y),g3W(x,.1,y),'#ff7a1a',3);ring(x,.05,y,TKC.ball,'#ff7a1a');const k=t.hit+'/'+t.man;if(t.lk!==k){if(t.lk!=null||t.hit||t.man)L.hits.push([x,y,t.hit&&!(t.lk||'0/0').startsWith('1')?'ball':'man',E.t]);t.lk=k}}
  L.hits=L.hits.filter(h=>E.t-h[3]<2.5);for(const h of L.hits){const q=g3W(h[0],.1,h[1]);c.fillStyle=h[2]==='ball'?'#4dff88':'#ff4d4d';c.beginPath();c.arc(q.X,q.Y,5,0,7);c.fill();txt(h[2],q.X,q.Y-10,c.fillStyle)}
  const pl=E.shot&&E.shot.plan;if(pl&&pl.m!=null&&!E.shot.done){const k=pl.gk.e,q=g3W(k.x,2.6,k.y);txt(pl.m>=0?'reaches it by '+pl.m.toFixed(2)+' m':'short by '+(-pl.m).toFixed(2)+' m',q.X,q.Y,pl.m>=0?'#4dff88':'#ff9a9a')}}
 if(L.stt)for(const r of rigs){const p=r.p;if(!r.on||p.ref)continue;const G=p.g3||{},q=g3W(p.x*68,2.75,p.y*105),v=Math.hypot(p.e.vx,p.e.vy);txt(`${p.pose||'move'}${G.tr?' > '+G.tr.k:G.mkey?' '+G.mkey:''} ${v.toFixed(1)}`,q.X,q.Y);if(p.pose)txt(Math.round(100*p.pt/(p.pd||1))+' %',q.X,q.Y+14,'#ffd84d');else if(p.e.role2)txt(p.e.role2,q.X,q.Y+14,'#7fd3ff')}
 if(L.tac){for(const p of M.pl){if(p.gone||!p.slot||p===E.own||p.e.tx==null)continue;ln(g3W(p.e.x,.05,p.e.y),g3W(p.e.tx,.05,p.e.ty),p.side?'rgba(255,120,120,.6)':'rgba(127,211,255,.6)',1.5)}
  if(!E.dead){const A=E.own?E.own.side:E.lts,D=1-A,L2=e2Team(D).filter(p=>p.slot&&p.e.role==='DEF').sort((a,z)=>a.e.x-z.e.x);for(let i=1;i<L2.length;i++)ln(g3W(L2[i-1].e.x,.05,L2[i-1].e.y),g3W(L2[i].e.x,.05,L2[i].e.y),'#ff4dd8',2.5);const of=e2OffLine(E,A),y=e2gy(A)-e2dir(A)*of;ln(g3W(0,.05,y),g3W(68,.05,y),'rgba(255,255,255,.45)',1.5,[6,6])}
  /* what he could play, thought through four times a second: thicker is more certain, green the one he likes best */
  if(E.own&&!E.dead){if(!(E.t-(L.oT??-9)<.25&&E.t>=L.oT)){L.oT=E.t;const R0=Math.random,z=mulberry(7);Math.random=z;E.col=[];try{e2Decide(E,E.own)}finally{L.op=E.col.filter(q=>q.k==='pass').sort((a,z)=>z.u-a.u).slice(0,6);E.col=null;Math.random=R0}}
   (L.op||[]).forEach((q,i)=>{const a=g3W(E.own.e.x,.1,E.own.e.y),z=g3W(q.tx,.1,q.ty);ln(a,z,i?'rgba(255,255,255,.5)':'#4dff88',1+4*q.ps,q.mode==='l'?[4,5]:null);txt(Math.round(q.ps*100)+' %',z.X,z.Y)});const q=g3W(E.own.e.x,3,E.own.e.y);txt('tempo '+e2Tempo(E,E.own.side).toFixed(2)+' pressure '+e2Press(E.own).toFixed(2),q.X,q.Y)}
  else L.op=null}
 c.restore()}
function draftOpts(d,i){const pos=FORM[d.f][i].p,used=new Set(d.xi.filter(x=>x!=null));if(!d.opts[i]){let ids=pickW(P.filter(p=>p.pos===pos&&p.ovr>=72),5,used);if(ids.length<5)ids=ids.concat(pickW(P.filter(p=>NEAR[pos].includes(p.pos)&&p.ovr>=74),5-ids.length,new Set([...used,...ids])));d.opts[i]=ids}return d.opts[i]}
function autoDraft(d){
 if(d.step==='form'){d.f='433';d.step='cap';const ps=new Set(FORM[d.f].map(s=>s.p));d.capOpts=pickW(P.filter(p=>p.ovr>=85&&ps.has(p.pos)),5)}
 if(d.step==='cap'){const p=d.capOpts.map(i=>P[i]).sort((a,b)=>b.ovr-a.ovr)[0];d.xi[FORM[d.f].findIndex(s=>s.p===p.pos)]=p.id;d.step='pick'}
 if(d.step==='pick'){FORM[d.f].forEach((s,i)=>{if(d.xi[i]!=null)return;const used=new Set(d.xi.filter(x=>x!=null));let best=null,bv=-1;
   for(const id of draftOpts(d,i)){if(used.has(id))continue;const t=d.xi.slice();t[i]=id;const v=P[id].ovr+team(t,d.f).chem*.8;if(v>bv){bv=v;best=id}}d.xi[i]=best});
  d.step='play';const cl=CLUBS.slice().sort(()=>R()-.5);d.opps=DRAFT.tg.map((t,r)=>aiTeam(cl[r],t+Math.round(R()*2-1)))}}
ACT.m=(v,btn)=>{if(!localDev)return;const d=S.draft;
 switch(v){
 case'lgday':S.lgOff=(S.lgOff||0)+864e5;break;case'lgweek':S.lgOff=(S.lgOff||0)+7*864e5;break;case'lgreset':S.lgOff=0;break;
 case'c10k':S.coins+=1e4;break;case'c100k':S.coins+=1e5;break;case'c1m':S.coins+=1e6;break;case'c0':S.coins=0;break;
 case'pbronze':case'psilver':case'pgold':case'pprime':S.packs.push(v.slice(1));break;
 case'all':P.forEach(p=>S.owned[p.id]=1);break;
 case'xitop':{const ids=P.filter(p=>p.tw==null).sort((a,b)=>b.ovr-a.ovr).slice(0,160).map(p=>p.id);ids.forEach(id=>S.owned[id]=1);S.squad.xi=fitXI(S.squad.f,ids);toast('Top team picked');break}
 case'xibronze':{const ids=P.filter(p=>p.tw==null&&p.ovr<65).sort((a,b)=>b.ovr-a.ovr).slice(0,220).map(p=>p.id);ids.forEach(id=>S.owned[id]=1);S.squad.xi=fitXI(S.squad.f,ids);toast('Bronze team picked');break}
 case'sbc':S.sbc={};S.sbcDay=null;break;case'daily':S.daily='';S.ls=null;break;
 case'dfree':if(d)return toast('A draft is already running');S.draft={step:'form',f:null,xi:Array(11).fill(null),opts:{},round:0,wins:0};break;
 case'dauto':if(!d)return toast('Start a draft first');if(d.step==='play'||d.step==='done')return toast('Squad is already locked in');autoDraft(d);break;
 case'dwin':if(!d||d.step!=='play')return toast('Lock in a draft squad first');d.wins++;d.round++;if(d.round===4)d.step='done';break;
 case'dlose':if(!d||d.step!=='play')return toast('Lock in a draft squad first');d.step='done';break;
 case'dend':if(!d)return toast('No draft running');d.step='done';break;
 case'dreset':S.draft=null;break;
 case'swin':{const z=S.season;if(z.m<10){z.pts+=3;z.res.push('w');z.m++;z.opp=null}break}
 case'sfull':{const z=S.season;while(z.m<10){z.res.push(z.m<7?'w':'l');z.m++}z.pts=21;z.opp=null;break}
 case'sbad':{const z=S.season;while(z.m<10){z.res.push(z.m<2?'w':'l');z.m++}z.pts=6;z.opp=null;break}
 case'evfin':Object.values(S.evo.active).forEach(a=>{const e=EVOS.find(x=>x.id===a.e);for(const k in e.obj)a.prog[k]=e.obj[k]});ctab='evo';break;
 case'god':S.mod=Object.assign({},S.mod,{god:!(S.mod&&S.mod.god)});break;
 case'cupend':S.cup=null;break;
 case'wipe':if(!btn.dataset.c){btn.dataset.c=1;btn.textContent='Tap again to wipe';return}S=fresh();applyBoosts();save();shownCoins=0;break}
 save();setCoins();ACT.close();toast(v==='god'?'God mode '+(S.mod.god?'on':'off'):'Done');go(v[0]==='d'&&S.draft?'draft':v==='wipe'?'home':['swin','sfull','sbad'].includes(v)?'play':v==='evfin'?'club':cur)};
/* what the tools in public/studio get to work with. They are fetched only for ?studio and never by the game itself */
const labAPI=()=>({get M(){return M},GP,GP_FILE,gameplayUse,gameplayDefaults,E2C,E2GR,TKC,P,S,CLUBS,FORM,LABS,ACT,SFX,IN,VW,CAMV,matchSystems,mulberry,withSeed,startMatch,aiTeam,labSet,labStep,e2Tick,e2Show,g3Frame,g3Pose,g3Rig,e2Sync,g3W,g3Pt,queueMatchTime,pl,e2At,e2Ball,e2Feet,e2TkR,e2TkSkill,e2Decide,e2Tempo,e2Press,e2Control,e2OffLine,e2gy,e2dir,e2oy,e2h,e2Team,e2Hu,e2Restart,e2Later,e2Act,e2TkStart,strideLength,ctlFlags,setPose,staF,e2Out,e2Swing,camStep,hudSync,menOk,shapeRun,dressed:()=>{const q=M.g3&&M.g3.rb;return!!q&&[...M.pl,M.ref].every(p=>!p||p.gone||rbOf(q,p))}})
