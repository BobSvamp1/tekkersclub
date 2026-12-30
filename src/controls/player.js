function e2Ctl(E,sd=0){const C=e2CtlOf(sd);if(!C||E.dead||E.rep)return null;const o=E.own,b=E.ball;let me;
 /* the career: always the same man */if(C.lock!=null){me=M.pl.find(p=>p.side===sd&&p.id===C.lock&&!p.gone);if(!me){C.me=null;if(M.cr&&!M.cr.off&&!M.cr.sub){M.cr.off=1;M.cr.offM=M.min;setTimeout(()=>CR&&CR.sentOff(),2600)}return null}}
 /* who you are: the man on the ball, the man your pass is going to, otherwise whoever is best placed to win it back */
 const live=!o&&E.pass&&E.pass.live&&E.pass.s===sd,recv=C.lock!=null?live&&E.pass.to===me?me:null:live?e2Team(sd).find(p=>p.e.role2==='chase'&&p.slot)||(E.pass.to&&!E.pass.to.gone&&E.pass.to.slot?E.pass.to:null):null;
 if(C.lock!=null);else if(o&&o.side===sd)me=o;else if(recv)me=recv;
 else{const sc=p=>e2h(p.e.x-b.x,p.e.y-b.y)+((p.e.y-b.y)*e2dir(sd)>1?3:0),cur=C.me&&!C.me.gone&&C.me.side===sd&&C.me.slot?C.me:null;let bd=1e9,bp=null;
  for(const p of e2Team(sd)){if(p.slot===0||p.gone||e2Locked(p)||p===cur)continue;const d=sc(p);if(d<bd){bd=d;bp=p}}
  if(bp&&(!cur||C.sw||cur.pose==='fall'&&E.t>(C.lockT||0)&&bd<sc(cur)-GP.flow.switchLead)){me=bp;C.lockT=E.t+(C.sw?2.5:GP.flow.takeOver)}else if(bp&&E.t>(C.lockT||0)&&!cur.e.kmT&&!cur.e.csl&&!e2Locked(cur)&&bd<sc(cur)-GP.flow.switchLead){me=bp;C.lockT=E.t+GP.flow.takeOver}else me=cur;C.sw=0}
 if(!me)return null;if(!sd&&C.tagd&&C.tagd!==me&&C.tagd.tag&&C.tagd.tag.t==='You')C.tagd.tag=null;C.tagd=me;C.me=me;e2AimSee(C);const e=me.e,m=Math.hypot(C.jx,C.jy),att=me===o,/* a team-mate has it: the buttons ask him for the ball */mate=C.lock!=null&&!att&&!recv&&(o?o.side===sd:E.lts===sd);
 trackDirection(C,me,att,m,E.t);
 e2CtlLabels(mate?'mate':att||!!recv||/* knocked loose at his feet: the buttons wait until somebody has it */C.mode==='att'&&!o&&E.t<(E.scr||0),C);if(!sd){const b=M.el.querySelector('.pad [data-c=c]');if(b)b.classList.toggle('wt',att&&E.t<(C.skT||0))}
 if(recv&&!e2Locked(me)){
  if(C.lock!=null){if(m>.15)e2Recv(E,me,C.jx/m,C.jy/m,m)}
  else if(!E.pass.air&&me.slot&&e.role2==='chase'&&e.meetT===E.pass.t&&e.meetX!=null){
   // Bias the interception point inside one stride. Recompute from the
   // trajectory, never from last frame's offset. Release restores assistance.
   const travel=e2h(b.x-e.meetX,b.y-e.meetY),pace=e2h(b.vx,b.vy);
   const k=GP.pass.meet*e2cl((m-.15)/.85,0,1)*e2cl(travel/Math.max(1,pace*.25),0,1);
   e.tx=e2cl(e.meetX+k*C.jx/(m||1),.2,67.8);
   e.ty=e2cl(e.meetY+k*C.jy/(m||1),.2,104.8);
   e.dd=null;
  }
 }
 else if(!e2Locked(me)&&!recv){if(m>.15){let ux=C.jx/m,uy=C.jy/m;e.dd=[ux,uy];/* the ball is about to get away from him: he goes round by it, he does not leave it */if(E.own===me&&!E.kick&&!e.skill){const X=b.x-e.x,Y=b.y-e.y,d=e2h(X,Y),k=e2cl((d-GP.dribble.after)/.35,0,.85);if(k>0&&b.z<.5){ux+=(X/d-ux)*k;uy+=(Y/d-uy)*k}}e.tx=e.x+ux*6;e.ty=e.y+uy*6;e.run=e2Rn(C,m);e.jog=e2Jg(C,m);/* the stick is not a switch: from a walk with the ball at his feet up to a run, as far as it is pushed */e.sf=stickScale(m,C.spr,C.slw,e.run,e.jog);/* shielding he walks */if(C.slw&&E.own===me)e.sf*=.34}
  else if(att){e.tx=e.x;e.ty=e.y;e.run=0;e.jog=1;e.dd=null}}
 for(const p of e2Team(sd))p.e.slow=0;if(!(m>.15)||recv)e.sf=1;
 /* asked, and nobody found a way: say why nothing came */if(C.call&&E.t>C.call.t){C.call=null;if(mate&&!sd&&o)me.tag={t:'Covered',c:'#ffb08a',life:800,mv:1}}
 if(m<=.15&&C.lock!=null){/* let go: he stops and waits. Only a pass to his feet makes him take the last steps to it */if(!att&&!e2Locked(me)){const w=recv?e2Meet(E,me):null,d=w?e2h(w.x-e.x,w.y-e.y):9;e.dd=null;if(d<3.5){e.tx=w.x;e.ty=w.y;e.run=d/Math.max(.12,w.t)>3?1:0;e.jog=1-e.run}else{e.tx=e.x;e.ty=e.y;e.run=0;e.jog=1}}}
 else if(m<=.15){e2Contain(E,sd,me);if(!att&&!recv&&!e2Locked(me)&&!e.kmT&&!e.csl){/* the man you steer trots towards the ball and stops a step short of whoever has it */const dx=b.x-e.x,dy=b.y-e.y,d=e2h(dx,dy)||1,g=Math.max(0,d-(o?1.1:0));e.tx=e.x+dx/d*g;e.ty=e.y+dy/d*g;e.slow=1;e.run=0;e.jog=1;e.dd=null}}
 if(!att&&!recv&&!mate&&(C.con||C.rsh||C.hlp))e2Hold(E,sd,me,C);
 if(att&&e.skill){e.run=0;e.jog=1}
 else if(att&&C.burst&&E.t<C.burst.t&&!e2Locked(me)){const u=C.burst;e.dd=[u.ux,u.uy];e.tx=e.x+u.ux*6;e.ty=e.y+u.uy*6;e.run=1;e.jog=0}
 if(att&&!E.kick&&!(E.t<C.tgT)){/* show who Pass would find, red if he is offside */C.tgT=E.t+.15;const c=e2CtlPick(E,me,C);C.tgp=c.to||null;C.tgo=!!c.off}
 if(!sd&&att&&C.tgp&&!C.tgp.gone&&C.tgp!==me)C.tgp.tag={t:C.tgo?'Offside':P[C.tgp.id].last,c:C.tgo?'#ff7b7b':'#ffd24a',life:260,to:C.tgo?0:1};
 if(!sd&&!(me.tag&&me.tag.mv&&me.tag.life>80))me.tag=mate&&e2IsOff(E,me)?{t:'Offside',c:'#ff7b7b',life:260}:{t:'You',c:'#7fd3ff',life:400};/* the name of a trick stays up for a moment */
 /* pressed while the ball is on its way: played first time when it arrives */
 if(recv){if(C.press&&'ablt'.includes(C.press[0]))C.buf={k:C.press,t:E.t};C.press=null}else if(C.buf){if(att&&E.t-C.buf.t<1.3&&!C.press)C.press=C.buf.k;C.buf=null}
 if(att&&C.skD!=null&&!C.press&&inNow()-C.skD>SK_HOLD){C.skD=null;C.skUp=0;C.press='c3'}
 // Keep the chest/thigh pose until the ball has descended. A newer
 // command replaces a queued one, which expires on a possession change.
 if(att&&e2Cushion(E)&&C.press){
  C.late={k:C.press,t:E.t,id:E.tid};C.press=null
 }
 if(C.late){if(E.t-C.late.t>.6||!att||(C.late.id!=null&&C.late.id!==E.tid))C.late=null;else if(!C.press&&!E.kick&&!e2Locked(me)&&!e.skill&&!e2Cushion(E)){C.press=C.late.k;C.late=null}}
 /* the same buttons mean Pass and Skill with the ball: pressed just as you lose it, or while your own pass is on its way, they are not a tackle */
 if(att||recv)C.hadT=E.t;
 if(C.press){const k=C.press;C.press=null;
  if(mate)e2Call(E,me,C,k);
  else if(C.lock!=null&&!att&&k==='b'){C.hunt=E.t+3;me.tag={t:'Press!',c:'#ffd24a',life:900,mv:1}}
  if(mate);else if(att&&'ablt'.includes(k[0])&&!E.kick&&(e.skill||e2Locked(me)))C.late={k,t:E.t};
  if(mate);else if(att&&k==='c2'&&e.skill&&e.skill.hu==='tap')e2CtlSpin(E,me);
  else if(att&&k==='a'&&(C.charge!=null||E.kick&&E.kick.by===me&&E.kick.k==='shot')&&!e.skill&&e2FakeShot(E,me,C));
  else if(att&&k==='c:knock:')e2KnockOn(E,me);
  else if(att&&!E.kick&&!e2Locked(me)&&!e.skill){if(k==='a'){if(!sd)vib(7);e2CtlPass(E,me,C)}else if(k==='l'||k[0]==='t'){if(!sd)vib(7);e2CtlWant(E,me,C,k)}else if(k[0]==='c')e2CtlSkill(E,me,k);else if(k==='b'){if(!sd)vib(18);e2Act(E,me,{k:'shot',xg:e2Xg(sd,e.x,e.y),pw:C.pw!=null?C.pw:.6,aim:e2AimOf(C)[0],aimY:e2AimOf(C)[1]});C.pw=null}}
  else if(!att&&!recv&&!((k==='a'||k==='c')&&E.t-(C.hadT??-9)<.4)){if(k==='s'||k==='c')e2CtlSlide(E,me,C);else if(k==='a'){const o=E.own;if(o&&o.side!==sd&&e2h(o.e.x-e.x,o.e.y-e.y)<3&&!e2Committed(me)){e.kmT='lunge';e.kmTo=E.t+.6;e.tk=0;e.beat=0}else if(!e2Committed(me)){if(e2h(b.x-e.x,b.y-e.y)<2.2)e2TkStart(E,me,'lunge',1);else setPose(me,'lunge',380,1)}}else if(k==='b')C.sw=1}}
 if(e.kmT==='lunge'&&!e2Locked(me)){/* the last steps of a tackle go to the ball */if(E.t>=e.kmTo||!o||o.side===sd)e.kmT=null;else{e.tx=b.x+o.e.vx*.12;e.ty=b.y+o.e.vy*.12;e.run=1;e.jog=0;e.slow=0;e.dd=null}}

 return me}
/* what you hold down in defence. Contain: he stays goal-side of the man on the ball, an arm away, and leaves the tackle to you. The keeper comes out
   for as long as you ask him to. And the team-mate who is nearest closes in from the other side */
function e2Hold(E,sd,me,C){const o=E.own,b=E.ball,opp=o&&o.side!==sd,gy=e2oy(sd),at=(p,r,w)=>{const gx=34-o.e.x,dy=gy-o.e.y,l=e2h(gx,dy)||1,e=p.e;r=Math.min(r,l*.6);e.tx=e2cl(o.e.x+gx/l*r-dy/l*w+o.e.vx*.3,.5,67.5);e.ty=e2cl(o.e.y+dy/l*r+gx/l*w+o.e.vy*.3,.5,104.5);const d=e2h(e.tx-e.x,e.ty-e.y);e.run=d>1.8||e2h(o.e.vx,o.e.vy)>5?1:0;e.jog=d>.6||e.run?0:1;e.slow=0;e.dd=null};
 if(C.con&&!e2Locked(me)&&!me.e.csl&&!me.e.kmT){if(opp)at(me,GP.tackle.contain,0);else if(!o){const e=me.e,w=e2Meet(E,me);e.tx=w.x;e.ty=w.y;e.run=1;e.jog=0;e.slow=0;e.dd=null}}
 if(C.lock!=null)return;
 if(C.hlp&&opp){let q=null,bd=30;for(const p of e2Team(sd)){if(p===me||!p.slot||p.gone||e2Locked(p)||p.e.kmT)continue;const d=e2h(p.e.x-o.e.x,p.e.y-o.e.y);if(d<bd){bd=d;q=p}}if(q)at(q,1.4,((q.e.x-o.e.x)*-(gy-o.e.y)+(q.e.y-o.e.y)*(34-o.e.x))>0?1.4:-1.4)}
 if(C.rsh){const g=e2GK(sd);if(g&&g!==me&&!e2Locked(g)&&!(E.shot&&!E.shot.done)&&(opp||!o)){const e=g.e,X=opp?o.e.x+o.e.vx*.25:b.x+b.vx*.3,Y=opp?o.e.y+o.e.vy*.25:b.y+b.vy*.3,dx=X-34,dy=Y-gy,l=e2h(dx,dy)||1,r=Math.min(l-(opp?.5:0),24);e.tx=34+dx/l*r;e.ty=gy+dy/l*r;e.run=1;e.jog=0;e.rush=E.t}}}
/* your slide: down he goes the moment you press, along the stick (or at the ball), and whatever he meets on the way is the tackle */
function e2CtlSlide(E,me,C){const e=me.e;if(e2Locked(me)||me.slot===0)return;const o=E.own,b=E.ball,m=Math.hypot(C.jx,C.jy);let ux,uy;
 if(m>.3){ux=C.jx/m;uy=C.jy/m}else{const tx=(o?o.e.x:b.x)-e.x,ty=(o?o.e.y:b.y)-e.y,l=e2h(tx,ty)||1;ux=tx/l;uy=ty/l}
 e.kmT=null;/* he goes where you point, not where the ball is; a little help when it is as good as right */{const w=e2TkAim(E,me,TKC.slide.T,1),a=Math.atan2(ux,uy),d=Math.atan2(Math.sin(w-a),Math.cos(w-a));e2TkStart(E,me,'slide',1,a+(Math.abs(d)<.6?d*.75:0))}}
/* Tricks. What you ask for with the right stick (readStick) is what he does, if he has the stars for it, otherwise the nearest thing he has learned.
   The button does it for you: tap for a feint past him, tap twice for a spin round him, hold to stop and turn away with the ball.
   Whether the defender goes the wrong way is decided by his dribbling, their defending, the distance and where the man has his weight (e2SkillFool) */
const skTag=o=>{if(o.tag){o.tag.mv=1;o.tag.life=1100}},STAR=n=>'★'.repeat(n);
function e2StarNo(o,k){const t=skillMove(k).name+' needs '+STAR(skillMove(k).star);if(o.side){const C=e2CtlOf(1);if(C)C.msg=k;return}tagP(o,t);o.tag.c='#ff7b7b';skTag(o)}
function e2CtlSkill(E,o,g){const C=e2CtlOf(o.side),e=o.e;if(E.t<(C.skT||0))return false;const st=e2Stars(o);
 let D=null,dd=3.2;for(const q of e2Team(1-o.side)){if(q.slot===0||q.gone||e2Committed(q))continue;const d=e2h(q.e.x-e.x,q.e.y-e.y);if(d<dd){dd=d;D=q}}
 const sp=e2h(e.vx,e.vy),m=e2h(C.jx,C.jy),face=e.look!=null&&E.t-(e.lookT??-9)<.1?e.look:sp>.6?Math.atan2(e.vx,e.vy):e.lf?Math.atan2(e.lf[0],e.lf[1]):e2dir(o.side)>0?0:Math.PI,left=(x,y)=>x*Math.cos(face)-y*Math.sin(face);
 let want,th=0;if(g.includes(':')){const q=g.split(':');want=q[1];th=q[2]==='l'?1:q[2]==='r'?-1:0;if(!skillMove(want))return false}
 else want=g==='c2'?'roul':g==='c3'?'drag':st>=5&&(C.skK=(C.skK||0)+1)%2?'elas':st>=3&&(C.skJ=(C.skJ||0)+1)%2?'cro':'step';
 const mv=skillFor(want,st),M0=skillMove(mv);
 /* the side he comes out on. A feint goes the other way than the thumb, unless the left stick says something else; the rest goes where the thumb goes */
 let sd=0;if(th)sd=/^(body|step|rstep)$/.test(mv)?(/^(body|step|rstep)$/.test(want)?-th:th):th;
 if(!sd&&m>.25){const l=left(C.jx,C.jy)/m;if(Math.abs(l)>.12)sd=Math.sign(l)}
 if(!sd){let cr=0;for(const q of e2Team(1-o.side)){if(q.gone||!q.slot)continue;const x=q.e.x-e.x,y=q.e.y-e.y,l=e2h(x,y);if(l<9)cr-=left(x,y)/l/l}cr+=left(34-e.x,0)*.002;sd=cr>=0?1:-1}
 /* every trick soon after the last one is easier to read */
 C.skN=Math.max(0,(C.skN||0)-(E.t-(C.skL??E.t))/9);C.skL=E.t;const ps=e2SkillPs(o,D,M0.sort,C.skN);C.skN++;C.skT=E.t+GP.dribble.skillPause;
 e2Act(E,o,{k:'skill',D,ps,mv,sd});e.skill.hu=M0.sort;o.dd=sd;if(M0.sort==='turn'||mv===want)skTag(o);if(mv!==want&&g!=='c')e2StarNo(o,want);return true}
function e2SkillPs(o,D,g,n){if(!D)return 1;const a=e2At(o),da=e2At(D),tech=hasPS(P[o.id],'tech')?.08:0,cov=e2Team(1-o.side).filter(q=>q!==D&&q.slot&&!q.gone&&e2h(q.e.x-o.e.x,q.e.y-o.e.y)<4.5).length*.1;
 return e2cl(GP.dribble.skillBase+(a.dri-da.def)/100*GP.dribble.skillDri+(a.dri-72)/100*.7+tech-cov-n*.2-.1*e2Hard(D.side)+(g==='spin'?-.03+(a.dri-76)*.008:g==='turn'?.2:0),.06,g==='turn'?.9:.82)}
/* the second tap: the feint he has only just begun becomes a spin */
function e2CtlSpin(E,o){const C=e2CtlOf(o.side),k=o.e.skill;if(e2Stars(o)<skillMove('roul').star){e2StarNo(o,'roul');return}if(!k.wait&&E.t-k.t>.14)return;Object.assign(k,{k:'roul',hu:'spin',ok:null,i:null,pi:null,last:null,wait:1,t:E.t,t0:E.t,ps:e2SkillPs(o,k.D,'spin',Math.max(0,C.skN-1))});tagP(o,skillMove('roul').name,1);skTag(o)}
/* he pretends to shoot: Pass while the shot is being wound up */
function e2FakeShot(E,o,C){const K=E.kick;if(K){if(K.by!==o||K.k!=='shot'||K.set||K.pen||E.dead||K.t<.03)return false;E.kick=null;o.pose=null;o.kickTo=null}C.charge=null;C.pw=null;C.skT=0;return e2CtlSkill(E,o,'c:fake:')}
/* a long touch ahead of him, to run on to */
function e2KnockOn(E,o){const e=o.e,sp=e2h(e.vx,e.vy);if(sp<2.5||e.skill||E.kick)return false;e.ft={t:E.t,x:1.5+.12*sp,ux:e.vx/sp,uy:e.vy/sp,T:.95};if(e.oc)e.oc.tc=Math.min(e.oc.tc??E.t+.1,E.t+.12);return true}
/* where he comes out of it: the next touch is an ordinary one, from the boot that is there, and his next steps are his best */
function e2SkillOut(E,o,k){const C=e2CtlOf(o.side),e=o.e,m=skillMove(k.k);if(!m)return;const a=k.h0+k.exit,ux=Math.sin(a),uy=Math.cos(a),s=m.by*k.side,W=o.ph/Math.PI;
 if(C&&C.me===o){C.burst={ux,uy,t:E.t+(k.hu==='turn'?.22:.34)};C.hx=null}else{e.tx=e.x+ux*8;e.ty=e.y+uy*8;e.run=1;e.jog=0}e.dd=[ux,uy];e.push=E.t+(k.ok?.42:.22);/* his first steps out of it: this fast at the most, or as fast as he came */e.cap=Math.max(k.v0,k.hu==='spin'?GP.dribble.spinOut:k.hu==='turn'?GP.dribble.turnOut:GP.dribble.skillOut);
 e.oc={s,s2:s,A:GP.dribble.touch,n:1,k:k.n??Math.floor(W),at:W,tc:E.t,from:E.t-.1,last:-9,hurry:1,why:1,u:null,way:null,looseAt:null,fresh:0,x:0,x2:0,y2:0,seen:E.t,W,steps:1}}
/* your set pieces: the taker waits for you; Pass picks a team-mate in the direction you push, Shoot (hold for power) goes for goal */
/* your corner: the stick puts the marker where the ball should come down, Cross swings it in, Short plays it to the man beside you */
function e2CorAim(C,s,cx){/* as you see it: up is closer to goal, sideways along it */
 const u=e2cl(C.jy*e2dir(s),-1,1);return{x:34+e2cl(C.jx,-1,1)*9,y:e2gy(s)-e2dir(s)*(8-(u>0?3.5:6)*u)}}

/* swings in a ball that comes down at head height on the spot; whoever is best placed there attacks it */
function e2SwingTo(s,tk,x,y){const v=p=>e2h(p.e.x-x,p.e.y-y)-(P[p.id].st[5]-70)*.05-(hasPS(P[p.id],'aer')?1.5:0);return e2Team(s).filter(p=>p.slot&&p!==tk&&!e2Locked(p)).sort((p,q)=>v(p)-v(q))[0]||null}
function e2Swing(E,tk,x,y){const s=tk.side,g=e2gy(s),dx=x-tk.e.x,dy=y-tk.e.y;/* which way is goalwards, seen along the flight */const bend=Math.sign(dx*(g-y)-dy*(34-x))||1;
 e2Act(E,tk,{k:'pass',mode:'l',cross:1,air:1,bend,to:e2SwingTo(s,tk,x,y),tx:x,ty:y,d:e2h(dx,dy)})}
/* call for the ball: to feet, into space or over the top. The man on the ball plays it if he can, and does not think long about it */
/* the ball is on its way to you and your thumb is on the stick: you run where you point, and are helped the last bit onto the ball.
   Point clearly away from it and you leave it */
function e2Recv(E,me,ux,uy,m){const e=me.e,w=e2Meet(E,me,ux,uy),dx=w.x-e.x,dy=w.y-e.y,d=e2h(dx,dy),bd=e2h(E.ball.x-e.x,E.ball.y-e.y),c=d>.01?(dx*ux+dy*uy)/d:1;
 const near=1-e2cl((w.t-.25)/1.1,0,1),k=d<1.1?1:c>.25?.62+.38*near:c>-.45?.42+.5*near:bd<5?.45*near:0;if(k<=0){e.dd=[ux,uy];e.tx=e.x+ux*6;e.ty=e.y+uy*6;{const C=e2CtlOf(me.side)||{};e.run=e2Rn(C,m);e.jog=e2Jg(C,m)}return}
 let vx=ux*(1-k)+dx/(d||1)*k,vy=uy*(1-k)+dy/(d||1)*k;const l=e2h(vx,vy)||1;vx/=l;vy/=l;const L=k>.8?d:6;e.tx=e.x+vx*L;e.ty=e.y+vy*L;/* he runs if he has to */const hurry=d/Math.max(.12,w.t)>3;e.run=(hurry||e2Rn(e2CtlOf(me.side)||{},m)&&d>1.2)?1:0;e.jog=1-e.run;e.dd=d<1.1?null:[vx,vy]}
/* a team-mate with the ball who hears you: he plays it if it can be done at all, the way you asked for first, otherwise the best way there is.
   The longer you have waited the more he dares */
function e2Heed(E,o){const C=e2CtlOf(o.side);if(!C||C.lock==null||!C.call||E.t>C.call.t)return null;const me=C.me;if(!me||me===o||me.gone||e2Locked(me)||!o.slot&&E.dead)return null;const col=E.col;E.col=[];e2Decide(E,o,'pass');const L=E.col.filter(c=>c.k==='pass'&&c.to===me&&!c.off);E.col=col;if(!L.length)return null;
 const w=C.call.k,late=(E.t-C.call.t0)/3,q=c=>c.ps+(c.mode===w?.24:0)-(c.mode==='l'&&w!=='l'?.12:0)-(c.cross?.1:0);L.sort((a,b)=>q(b)-q(a));const c=L[0];if(c.ps<.36-.22*late)return null;C.call=null;return c}
function e2Call(E,me,C,k){if(E.t<(C.callT||0))return;C.callT=E.t+1;C.call={k:k==='b'||k[0]==='t'?'t':k==='a'?'g':'l',t:E.t+3,t0:E.t};me.tag={t:k==='b'||k[0]==='t'?'Through!':k==='a'?'Here!':'Over the top!',c:'#ffd24a',life:900,mv:1};if(E.own)E.own.e.cd=Math.min(E.own.e.cd,.06);SFX.tap&&SFX.tap()}
function e2CallBias(q,mode,ps){const C=e2CtlOf(q.side);if(!C||C.lock==null||C.me!==q)return 0;const c=C.call;return ps*(.014+(c&&M.e2.t<c.t?.075+(c.k===mode?.03:0):0))}
function e2CtlLabels(att,C=M.ctl){if(!C)return;const mode=att==='cor'||att==='mate'?att:att?'att':'def',lock=C.lock!=null;if(C.mode===mode)return;C.mode=mode;C.charge=null;C.skD=null;if(C!==M.ctl)return;M.hud=null}
/* the last three seconds are counted down over his head */
function e2Count(p,lf){const n=Math.ceil(lf/E2C.SPD);if(n>0&&n<4&&p.side===0)p.tag={t:String(n),c:'#ffd24a',life:600,mv:1}}
/* waited too long: he hits it long towards the man furthest up who is onside */
function e2Hoof(E,p,hand){p.tag=null;const s=p.side,dir=e2dir(s),ln=e2OffLine(E,s),up=q=>(q.e.y-p.e.y)*dir,L=e2Team(s).filter(q=>q!==p&&q.slot&&!e2Locked(q)&&!e2IsOff(E,q,ln)&&up(q)>18).sort((a,b)=>Math.abs(up(a)-46)-Math.abs(up(b)-46)),q=L[0],x=q?q.e.x:34,y=q?q.e.y:p.e.y+dir*45;
 e2Act(E,p,{k:'pass',mode:'l',...(hand?{punt:1}:{}),to:q||null,tx:x,ty:y,d:e2h(x-p.e.x,y-p.e.y)})}
/* the same six seconds with the ball at his feet */
function e2KeeperWait(E){const p=E.own;if(!p||p.slot||E.dead||E.kick||E.so||!e2Mine(p)||p.e.got==null)return;const lf=E2C.HOLD-(E.t-p.e.got);e2Count(p,lf);if(lf<=0&&!e2Locked(p)){const C=e2Mine(p);C.press=C.charge=null;p.e.got=E.t;e2Hoof(E,p,0)}}
/* the run-up, for penalties, free kicks, corners and goal kicks: true when he has reached the ball and strikes it */
function e2RunUp(E,D,tk){if(D.ru==null){D.ru=E.t;tk.yw=null}const e=tk.e;return(D.x-e.x)*D.bx+(D.y-e.y)*D.by<.42+e2h(e.vx,e.vy)*.1||E.t-D.ru>2.4}
function e2CtlSet(E,D,tk){const sd=D.s;let C=e2CtlOf(sd);/* he is on his way: what was pressed and where the stick was then is what counts */if(D.ru!=null){if(!e2RunUp(E,D,tk))return true;C=D.sh}else if(C.press){/* the buttons of the classic layout */const k=C.press,l=k==='l';C.want=l||k[0]==='t'?k:null;if(C.want)C.press=D.k==='pen'?null:D.k==='corner'?l?'b':'a':'a'}if(!sd&&C.tagd&&C.tagd!==tk&&C.tagd.tag&&C.tagd.tag.t==='You')C.tagd.tag=null;C.tagd=tk;C.me=tk;e2CtlLabels(D.k==='corner'?'cor':1,C);if(!sd)tk.tag={t:'You',c:'#7fd3ff',life:400};
 if(D.ctlThrow){if(E.t-D.ctlThrow.t<.48)return true;const c=D.ctlThrow.c;D.ctlDone=1;D.go=1;E.dead=null;E.own=tk;E.kick={by:tk,t:0,k:'pass',mode:'l',throw:1,to:c.to,tx:c.tx,ty:c.ty};return true}
 /* penalties, free kicks and corners wait for a fresh press once the taker is ready */
 if(!D.arm){D.arm=1;D.armT=E.t;if(D.k==='pen'||D.k==='fk'||D.k==='corner')e2CtlClr(C);else C.press=C.press==='a'?'a':null/* a Switch or Slide from before never makes the keeper shoot */}if(C.press!=='a'&&C.press!=='b')C.press=null;
 if(D.k==='throw'){tk.pose='throwin';tk.pd=900;tk.pt=0}
 /* kick-off: Pass goes to the man standing next to you; pull the stick back to play it to the midfield instead */
 const km=D.k==='ko'&&D.mate&&!D.mate.gone&&C.jy*-e2dir(sd)<.5?D.mate:null;if(km&&!sd){km.tag={t:P[km.id].last,c:'#ffd24a',life:260,to:1};tk.tag=null/* the names would overlap; the yellow ring shows who you are */}
 if(D.k==='pen'&&!sd)M.aimP=e2PenAim(C,C.charge!=null?Math.max(.3,Math.min(1,(inNow()-C.charge)/(GP.shot.chargeTime*1000))):.3);if(D.k==='pen'&&C.press&&C.press!=='b')C.press=null;
 if(D.k==='corner'){if(!sd){M.corA=e2CorAim(C,sd,D.x);const q=D.short;if(q&&!q.gone)q.tag={t:'Short',c:'#7fd3ff',life:260};const t=e2SwingTo(sd,tk,M.corA.x,M.corA.y);if(t&&t!==q)t.tag={t:P[t.id].last,c:'#ffd24a',life:260,to:1}}if(C.press!=='a'&&C.press!=='b')C.press=null}
 /* no time-wasting: the keeper has six seconds with the ball in his hands, any other set piece about eleven. Then it is taken as he stands. The clock is stopped at a kick-off, so that one may wait, unless there is an opponent at the other end */
 {const lim=D.gkh?E2C.HOLD:15,lf=lim-(E.t-D.armT);if(!E.so&&!D.ctlThrow&&(D.k!=='ko'||M.on==='host'))e2Count(tk,lf);if(D.gkh&&lf<=0&&D.t>=D.wait){C.press=C.charge=null;D.ctlDone=1;D.go=1;E.dead=null;E.own=tk;e2Hoof(E,tk,1);return true}}
 if((M.on==='host'||D.k!=='ko'&&!E.so)&&!D.ctlThrow&&E.t-D.armT>15&&D.t>=D.wait){C.charge=null;C.press=D.k==='pen'||D.k==='corner'?'b':'a'}
 if(!C.press||C.charge!=null){D.t=Math.min(D.t,D.wait);return true}
 if(D.ru==null&&!D.gkh&&!D.nr){D.sh={...C};C.press=null;C.pw=null;e2RunUp(E,D,tk);return true}
 if(D.k==='corner'){const k=C.press,A=e2CorAim(C,sd,D.x),q=D.short&&!D.short.gone&&!e2Locked(D.short)?D.short:null;C.press=null;C.pw=null;D.ctlDone=1;D.go=1;E.dead=null;E.own=tk;if(!sd)M.corA=null;
  if(k==='a'&&q)e2Act(E,tk,{k:'pass',mode:'g',to:q,tx:q.e.x,ty:q.e.y,d:e2h(q.e.x-tk.e.x,q.e.y-tk.e.y)});else{e2Swing(E,tk,A.x,A.y);feed(M,`${nm(M,sd,tk.slot)} swings in the corner.`,'fl')}return true}
 const k=C.press;C.press=null;D.ctlDone=1;D.go=1;E.dead=null;E.own=tk;
 if(k==='b'&&D.k!=='throw'&&D.k!=='ko'){const pw=C.pw!=null?C.pw:.6;C.pw=null;
  if(D.k==='pen'){const A=e2PenAim(C,pw);if(!sd)M.aimP=null;e2PenKick(E,tk,A.x,A.z,pw);return true}
  e2Act(E,tk,{k:'shot',set:1,xg:e2Xg(sd,D.x,D.y)*.55,pw,aim:e2AimOf(C)[0],aimY:e2AimOf(C)[1]});
  if(D.wall)D.wall.forEach(p=>setPose(p,'jump',520));return true}
 const w=C.want;C.want=null;const c=w&&D.k!=='throw'&&D.k!=='ko'?e2WantPick(E,tk,C,w,(D.gkh||D.k==='gk')&&w==='l'?33:0):e2CtlPick(E,tk,C);
 if(D.k==='throw'){D.ctlDone=0;D.go=0;E.dead=D;E.own=null;D.ctlThrow={c,t:E.t};setPose(tk,'throwin',900);return true}
 if(D.gkh){e2Act(E,tk,c.d<32?{...c,throw:1,mode:'l'}:{...c,punt:1,mode:'l'});return true}
 if(D.k==='fk'&&c.to&&e2h(c.tx-34,c.ty-e2gy(sd))<20&&e2h(c.tx-tk.e.x,c.ty-tk.e.y)>16){e2Act(E,tk,{...c,mode:'l',cross:1,air:1});return true}
 if(D.k==='ko')SFX.whistle(1);
 e2Act(E,tk,km?{k:'pass',mode:'g',to:km,tx:km.e.x,ty:km.e.y+.3,d:e2h(km.e.x-tk.e.x,km.e.y-tk.e.y)}:c);if(km&&E.kick)E.kick.ko=1;return true}
/* penalties. The stick puts the marker where you want the ball, holding Shoot lifts it (all the way is over the bar).
   Facing one, the stick decides where your keeper goes when the ball is struck: left, right, or let go to stay in the middle */
function e2PenAim(C,pw){const x=e2cl(C.jx,-1,1);return{x:34+Math.sign(x)*Math.pow(Math.abs(x),.8)*(E2C.GW-.35),z:.25+Math.pow(e2cl((pw-.3)/.7,0,1),1.2)*2.75}}
function e2PenKick(E,tk,tx,tz,pw){const s=tk.side;E.dead=null;E.penT=E.t;E.own=tk;e2Act(E,tk,{k:'shot',set:1,xg:.76});if(!E.kick)return;Object.assign(E.kick,{by:tk,k:'shot',tx,ty:e2gy(s),tz,xg:.76,pen:1,pw:null});tk.kickTo={...tk.kickTo,x:tx/68,y:e2gy(s)/105}}
/* called when the keeper has to go: which way, and does he get there */
function e2PenDive(E,sh,pl){const gk=pl.gk,a=e2At(gk),off=pl.x-34,side=Math.abs(off)<.95?0:Math.sign(off);let g;
 if(e2Mine(gk)){const j=e2Mine(gk).jx;g=Math.abs(j)>.3?Math.sign(j):0}
 else{const r=Math.random();g=r<.3+.14*e2Hard(gk.side)?side:r<.86?(Math.random()<.5?-1:1):0}
 /* the right way, and does he get there? He has gone early, so it is a question of how far into the corner it is, how high and how hard */const vk=e2h(E.ball.vx,E.ball.vy),gq=e2cl((a.gk-50)/45,0,1.1),rch=2.35+.62*gq-Math.max(0,vk-22)*.055-Math.max(0,pl.z-1.3)*.55-(pl.z<.25?.08:0);pl.m=rch-Math.abs(off);pl.save=g===side&&(side===0||pl.m>=0);pl.catch=pl.save&&side===0&&vk<24;pl.wrong=0;
 if(g){if(!pl.save&&g!==side)pl.wrong=g;setPose(gk,'dive',900,g);if(!pl.save&&g===side)pl.mo=.55}else if(pl.save)setPose(gk,pl.z>1.7?'jump':'hold',700)}
