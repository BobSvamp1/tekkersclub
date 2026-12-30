/* ---------- reading the game: where everyone should be ---------- */
const e2Locked=p=>p.pose==='slide'||p.pose==='fall'||p.pose==='dive'||p.pose==='kneeslide'||p.pose==='celeb';
const e2Committed=p=>e2Locked(p)||p.pose==='stagger'||p.pose==='lunge'||p.pose==='header'||p.e.beat>0;
const e2Press=(o)=>{let d=99;for(const r of M.pl)if(!r.gone&&r.side!==o.side&&r.slot>0)d=Math.min(d,e2h(r.e.x-o.e.x,r.e.y-o.e.y));return e2cl(1-(d-1)/5,0,1)};
/* how far off the ball the second and the third man stay, measured in real matches (tools/lab): tight in front of goal, and the further out the more grass there is between them. They cut off
   the way on and are there if the first one is beaten; three men round the ball is what a playground looks like. A sharp side stands a little closer */
function e2Room(n,ul,lv){const A=GP.ai,c=n>1?e2cl(A.room2+ul*A.room2Far,8,12.8):e2cl(A.room1+ul*A.room1Far,5.2,9.4);return Math.min(c*(1.04-.12*Math.min(1,lv||0)),ul*(n>1?.62:.5))}
function e2Think(E,dt){if(M.km)return;if(targetsDue(E,dt))e2Targets(E);const o=E.own,me=e2Ctl(E,0),me2=M.ctl2?e2Ctl(E,1):null;
 /* somebody has asked for it: he looks up again at once */if(o&&M.ctl&&M.ctl.lock!=null&&M.ctl.call&&E.t<M.ctl.call.t&&o.side===0&&o!==me&&!o.e.skill)o.e.cd=Math.min(o.e.cd,.12);
 if(o&&o.e.skill){e2SkillRes(E,o);if(E.own!==o)return}
 if(o&&!e2Cushion(E)&&o!==me&&o!==me2&&o.e.cd<=0&&!E.kick&&!e2Locked(o)&&!o.e.skill&&(E.dead||!o.slot||e2Near(E,o,1.45)||e2h(E.ball.vx,E.ball.vy)>9)){if(o.e.kmRun&&e2KmRun(E,o))return;if(me&&!M.ctl2&&o.side===1&&e2Evade(E,o,me))return;const hd=e2Heed(E,o);if(hd)e2Act(E,o,hd);else if(e2KmWant(E,o))e2KmOpen(E,o);else{let c=e2Decide(E,o);/* he has heard you but cannot reach you yet: he keeps it a moment while you move, unless somebody is on him */const q=o.side===0&&M.ctl&&M.ctl.lock!=null&&M.ctl.call;if(q&&E.t<q.t0+1.4&&o.slot&&c.k==='pass'&&!c.cross&&c.to!==M.ctl.me&&e2Press(o)<.6)c={k:'hold',u:0};e2Act(E,o,e2Calm(E,o,c))}}
 if(o)e2KdSteer(E,o);
 if(o&&o.side===1&&!E.kick&&e2KdWant(E,o)){e2KdOpen(E,o);return}
 if(o&&!e2Nick(E))e2Tackles(E,dt)}
/* he has time: he takes the ball with him and looks up before he passes. Somebody on him, a cross, a man who has made his run or a return ball
   to the one who gave it cannot wait, and a clearly better pass is played when he sees it */
function e2Calm(E,o,c){const e=o.e;if(c.k!=='pass'||!o.slot||c.cross||!(E.t<e.set)||E.dead)return c;const pr=e2Press(o),left=(e.set-E.t)/(e.setT||1);if(pr>.62||left<pr)return c;
 const mv=c.to&&c.to.e.role2==='run'&&c.to.e.mv;if(mv&&(mv.k==='give'||left<.75))return c;
 E.col=[];e2Decide(E,o);const L=E.col;E.col=null;let b=null;for(const q of L)if(q.k==='shot'||q.k==='drib'&&q.ps>.62)if(!b||q.u>b.u)b=q;
 return b&&c.u-b.u<.05+.10*left?b:c.u>.12?c:{k:'hold',u:0}}
/* the computer's man on the ball reads your challenge: a good dribbler takes you on, the rest move it on early */
function e2Evade(E,o,me){if(o.slot===0||(o.e.evT||0)>E.t)return false;const dx=o.e.x-me.e.x,dy=o.e.y-me.e.y,d=e2h(dx,dy);if(d>3.2)return false;
 const cl=-(dx*me.e.vx+dy*me.e.vy)/(d||1);if(cl<1.5&&d>1.8)return false;o.e.evT=E.t+1.4;const a=e2At(o),da=e2At(me);
 if(Math.random()<e2cl(.25+(a.dri-70)/60+.12*e2Hard(1),.12,.8)){e2Act(E,o,{k:'skill',D:me,ps:e2cl(.4+(a.dri-da.def)/100*1.4+.1*e2Hard(1),.15,.85)});return true}
 const c=e2Decide(E,o);if(c&&c.k!=='dribble'&&c.k!=='carry'){e2Act(E,o,c);return true}return false}
/* Wide attacks: keep two distinct passing lanes, mirrored for either goal. */
function e2BoxRuns(E,o){
 const s=o.side,gy=e2gy(s),wing=Math.sign(o.e.x-34);
 if(!o.slot||Math.abs(o.e.x-34)<17||Math.abs(o.e.y-gy)>28)return;
 const runners=e2Team(s).filter(p=>p!==o&&p.slot&&!e2Locked(p)&&!e2Lone(p)&&
  (p.e.role==='ATT'||p.e.role==='MID')&&Math.abs(p.e.y-gy)<36);
 for(const [role,x,depth] of [['near',34+wing*4,7],['cutback',34-wing*3,13],['far',34-wing*7,7.5]]){
  const y=gy-e2dir(s)*depth;
  let best=-1,cost=28;
  runners.forEach((p,i)=>{
   const d=e2h(p.e.x-x,p.e.y-y)+(role!=='cutback'&&p.e.role!=='ATT'?4:0);
   if(d<cost){best=i;cost=d}
  });
  if(best<0)continue;
  const [p]=runners.splice(best,1),e=p.e;
  /* a run into the box is timed: he waits outside it, off the shoulder of his man, and goes when the cross is about to come. The near one cuts across in front, the far one bends round the back */
  const near=Math.abs(o.e.y-gy),go=E.kick&&E.kick.by===o||near<17||e2Press(o)>.75&&near<24||e.bxG>E.t;if(go&&!(e.bxG>E.t))e.bxG=E.t+1.6;
  const wx=role==='near'?34-wing*2:role==='far'?34-wing*12:x,wy=y-e2dir(s)*(role==='cutback'?5:8),X=go?x:wx;let Y=go?y:wy;
  const ly=gy-e2dir(s)*(e2OffLine({ball:E.ball,own:o},s)+.6);if((Y-ly)*e2dir(s)>0)Y=ly;
  const d=e2h(X-e.x,Y-e.y);Object.assign(e,{tx:X,ty:Y,run:go&&d>1||d>7?1:0,jog:go&&d>1||d>7?0:1,role2:role});
 }
}
/* Live tactics. Track controlled possession separately from the latest deflection. */
function e2Break(E,s){return E.control===s&&E.regain!=null&&E.t-E.regain<6}
function e2Outlet(E,p,style){
 const pos=FORM[p.f][p.slot].p;
 return (style==='wing'&&/^[LR][WM]$/.test(pos))||
  (style==='long'&&pos==='ST')||
  (style==='counter'&&e2Break(E,p.side)&&p.e.role==='ATT');
}
/* where a man can meet the ball. With a stick (ux,uy) he meets it where he is heading: pushed forward he lets it run on, pulled back he comes to it */
function e2Meet(E,p,ux=0,uy=0){const e=p.e,A=E.pass&&E.pass.live&&E.pass.air&&E.t<E.pass.air.t+.2?E.pass.air:null;if(A)return{x:A.x,y:A.y,t:Math.max(0,A.t-E.t),c:null};const v=e2Top(e2At(p));let b=null,bu=-9,l=null;
 for(let i=0;i<=24;i++){const t=i*.1,q=e2Pred(E,t);l=q;if(q.z>1.7||q.x<.5||q.x>67.5||q.y<.5||q.y>104.5)continue;const dx=q.x-e.x,dy=q.y-e.y,d=e2h(dx,dy);if(d>.6+v*Math.max(0,t-.1))continue;const c=d<.9?.6:(dx*ux+dy*uy)/d,u=c*.75-t;if(u>bu){bu=u;b={x:q.x,y:q.y,t,c}}}
 return b||{x:l.x,y:l.y,t:3,c:null}}
/* the man in front of the one who runs at him does not charge. He closes the distance quickly while it is long, then gives ground at the same pace with his face to the ball, a little
   inside so that the way past him is the one to the side line. He goes in when the ball runs away from the other man's foot, when he has support behind him and has waited long enough, and the nearer his own
   goal the less he gives away. Nobody can back off as fast as another man runs: when he is being outpaced he turns and runs with him (GP.ai.back) */
function e2Jockey(E,p,o,ux,uy,ul,D){const e=p.e,b=E.ball,dx=e.x-o.e.x,dy=e.y-o.e.y,d=e2h(dx,dy)||.01,al=dx*ux+dy*uy,v=e2h(o.e.vx,o.e.vy),fw=o.e.vx*ux+o.e.vy*uy,on=e.jy&&E.t-e.jy.t<.3?e.jy:null;
 /* in front of him, and he is coming */
 if(E.kick||o.e.skill||!o.slot||al<(on?.5:.72)*d||al<.55||fw<(on?.6:1.5)||d>12){e.jy=null;return}
 const J=on||(e.jy={t0:E.t,in:0});J.t=E.t;
 const near=e2cl((30-ul)/14,0,1),cov=D.some(q=>q!==p&&e2h(q.e.x-(e.x+ux*4),q.e.y-(e.y+uy*4))<6),touch=e2h(b.x-o.e.x,b.y-o.e.y)>.98||o.e.ft&&o.e.ft.x>.35;
 let gap=(GP.ai.gap+.16*e2cl(v-3,0,4)-(cov?.35:0))*(1-near)+1.25*near;
 /* he has shown him where he may go for long enough: now he steps in, and if nothing comes of it he backs off again */
 const wait=(cov?1.0:1.7)-.6*near;if(!J.in&&d<gap+.9&&(touch||(J.w=(J.w||0)+.1)>wait)&&(!e2Hu(o)||E.t>=(E.tkT||0))){J.in=E.t+.55;J.w=0}
 if(J.in){if(E.t<J.in)return;J.in=0}
 if(fw>GP.ai.back+.9&&d<gap+.4)return e2JockeyRun(e,o,ux,uy,gap);
 /* how fast he has to give ground: the nearer the other one comes, the more of his pace he takes over, so that they move at the same speed when the distance is right.
    Across: he stays in the way, a step to the inside */
 const back=e2cl(fw-1.35*(d-gap),-2.6,GP.ai.back),c=34-o.e.x,inn=Math.abs(c)>5?Math.sign(c)*.45*(1-near):0,sx=dx-al*ux-inn,sy=dy-al*uy,lx=o.e.vx-fw*ux-sx*2.2,ly=o.e.vy-fw*uy-sy*2.2,ll=e2h(lx,ly),m=ll>3.2?3.2/ll:1,
  wx=ux*back+lx*m,wy=uy*back+ly*m,w=e2h(wx,wy);
 if(w<.3){e.tx=e.x;e.ty=e.y}else{const D=.22+w*w/16.8;e.tx=e.x+wx/w*D;e.ty=e.y+wy/w*D}
 e.run=1;e.jog=0;e.fb=E.t+.18}
/* beaten for pace: he turns and runs towards his own goal, between him and it */
function e2JockeyRun(e,o,ux,uy,gap){e.fb=0;e.tx=o.e.x+ux*(gap+1)+o.e.vx*.7;e.ty=o.e.y+uy*(gap+1)+o.e.vy*.7;e.run=1;e.jog=0}
/* ---------- when a side goes for the ball, and when it waits ----------
   Nobody hunts the ball all over the pitch. A side has a height where it starts to press (its manager, the score and the clock decide it); below that it stands in its block, shuts the middle and lets
   the backs have it. From there it goes when there is something to go on: a pass backwards, a poor touch, a man shut in by the side line, or somebody who has stood on the ball for a long while.
   Then they go for a few seconds, and if they do not win it they drop off and get their breath back. Right after they have lost it they hunt it for a moment. x: how far the ball is from the goal of the side that has it */
function e2EngageLine(E,ds){const t=M.tc?.[ds]||{},pr=t.pr||0,late=M.g[ds]<M.g[1-ds]?M.min>70?14:5:0;return e2cl(GP.ai.pressLine-GP.ai.pressTactic*pr-(t.m==='att'?10:0)+(t.m==='def'?9:0)-late-3*Math.min(1,e2Hard(ds)),16,62)}
function e2Engaged(E,ds){const K=E.eg&&E.eg[ds];return!!K&&(K.zone||E.t<K.until)}
function e2Engage(E,o,near){const ds=1-o.side,t=M.tc?.[ds]||{},pr=t.pr||0,K=(E.eg||(E.eg=[]))[ds]||(E.eg[ds]={zone:0,until:-9,rest:-9,o:null,y:0}),x=Math.abs(o.e.y-e2oy(o.side)),dir=e2dir(o.side),ln=e2EngageLine(E,ds),e=o.e,b=E.ball;
 K.zone=x>ln-(K.zone?5:0)?1:0;
 /* a new man has it: which way did the ball go? */
 let back=0;if(K.o!==o){back=K.o&&K.o.side===o.side&&(e.y-K.y)*dir<-7;K.o=o;K.n=(K.n||0)+1}K.y=e.y;
 if(E.t<K.until){/* he is still standing there with it: they stay on him */if(E.t+.12>=K.until&&(E.t-(e.got??E.t)>4||near<2.6)){K.until=E.t+.5;return}if(E.t+.12>=K.until)K.rest=E.t+GP.ai.pressRest-3.5*pr;return}
 if(K.zone)return;
 const C=e2CtlOf(ds);if(C&&C.hunt>E.t){K.until=E.t+.3;return}
 if(E.t-(E.possT||0)<(t.m==='def'||pr<-.35?0:1.6+1.4*pr+(t.m==='att'?.5:0))&&x>22){K.until=E.t+.2;return}
 if(E.t<K.rest||near>19)return;
 const will=.42+.4*pr+(t.m==='att'?.2:t.m==='def'?-.25:0)+.12*Math.min(1,e2Hard(ds)),luck=(K.n*.618034+ds*.37)%1,held=E.t-(e.got??E.t);
 const why=e2h(b.x-e.x,b.y-e.y)>1.25||e.ft&&e.ft.x>.45?1:back&&luck<will?2:held<.4&&(e.x<8||e.x>60)&&x>20&&luck<will*.7?3:held>(near<9?3.6:5.5)-2*pr?4:/* they have had it for a good while: on the next pass somebody loses his patience */held<.4&&E.t-Math.max(E.possT||0,K.rest)>4&&luck<will?5:0;
 if(why){K.until=E.t+(why===4?2.4:GP.ai.pressTime)+1.5*Math.max(0,pr);K.why=why}}
function e2Targets(E){const b=E.ball,o=E.own,A=o?o.side:E.pass&&E.pass.live?E.pass.s:E.lts;
 for(const p of M.pl){if(p.gone){p.e.tx=-10;p.e.ty=52.5;continue}if(p===o)continue;p.e.run=0;p.e.jog=1;p.e.role2=null}
 /* a free ball: each side sends whoever gets there first */
 if(!o){const pts=[];for(let i=0;i<=22;i++){const t=i*.11;pts.push([t,e2Pred(E,t)])}
  for(const s of[0,1]){let best=null,bt=9,bp=null;for(const p of e2Team(s)){if(e2Locked(p)||e2Lone(p)||E.pass&&E.pass.live&&E.pass.off&&E.pass.to!==p&&E.pass.off.includes(p))continue;const a=e2At(p),gk=p.slot===0,v=(GP.move.base+a.pac/100*GP.move.pace)*(gk?1:GP.move.scale);
    for(const[t,q]of pts){if(q.z>(gk?2.5:1.9))continue;if(gk&&(Math.abs(q.y-e2oy(s))>16.5||Math.abs(q.x-34)>20))continue;if(e2h(q.x-p.e.x,q.y-p.e.y)<=.7+v*Math.max(0,t-.12)){const tt=t*(E.pass&&E.pass.to===p?.6:1);if(tt<bt){bt=tt;best=p;bp=q}break}}}
   /* a pass meant for you, with your thumb on the stick: it is yours, the others stay away unless you have no chance of it */
   {const q=E.pass&&E.pass.live&&E.pass.s===s?E.pass.to:null;if(q&&!q.gone&&e2Lone(q)&&!e2Locked(q)){const w=e2Meet(E,q),C=e2CtlOf(s);if((e2h(C.jx,C.jy)>.15||e2h(w.x-q.e.x,w.y-q.e.y)<3.5)&&w.t<(best&&best.slot?bt:9)+1.1)continue}}
   if(!best){let d=99;for(const p of e2Team(s)){if(p.slot===0||e2Lone(p))continue;const dd=e2h(p.e.x-b.x,p.e.y-b.y);if(dd<d){d=dd;best=p;bp=b}}}
   /* their pass will get there first, and we are not pressing: nobody runs after it */
   if(best&&best.slot&&E.pass?.live&&E.pass.s!==s&&!E.pass.air&&!E.pass.throw&&E.pass.to&&!E.pass.to.gone&&!e2Engaged(E,s)&&bt>e2Meet(E,E.pass.to).t-.05)continue;
   if(best){best.e.tx=bp.x;best.e.ty=bp.y;best.e.run=1;best.e.jog=0;best.e.role2='chase';
    // Share the team's interception forecast. Keep the unsteered anchor
    // separate from the movement target so stick offsets cannot accumulate.
    if(E.pass?.live&&E.pass.s===s&&!E.pass.air){
     best.e.meetX=bp.x;best.e.meetY=bp.y;best.e.meetT=E.pass.t;
    }}}}
 /* a ball swung in to a spot: the man it is meant for and the nearest defender go and meet it there. The keeper only comes for one close to his line */
 if(!o&&E.pass&&E.pass.live&&E.pass.air&&E.t<E.pass.air.t+.35){/* once it has come down and nobody met it, it is a loose ball like any other */const q=E.pass,A=q.air,dn=Math.abs(A.y-e2gy(q.s));for(const p of M.pl)if(p.e.role2==='chase'&&(p.slot||dn>5.5||p.side===q.s))p.e.role2=null;
  const go=(p,d)=>{if(!p)return;const dy=e2dir(q.s)*d;p.e.tx=A.x;p.e.ty=A.y+dy;p.e.run=e2h(p.e.tx-p.e.x,p.e.ty-p.e.y)>.6?1:0;p.e.jog=1-p.e.run;p.e.role2='chase'};
  const cor=E.cor&&E.cor.tk===q.by?E.cor:null,left=A.t-E.t;
  /* he times his run: held back until he will meet the ball at speed */if(cor)for(const o of cor.L){const p=o.p,e=p.e;if(p.gone||!p.slot||e2Locked(p)||e.role2)continue;const[x,y]=o.r?[o.r.x,e2gy(q.s)-e2dir(q.s)*o.r.d]:e2CorAt(o,q.s,null),d=e2h(x-e.x,y-e.y);e.tx=x;e.ty=y;e.run=(o.r||o.m)&&d>Math.max(.8,5.2*(left-.2))?1:0;e.jog=1-e.run;e.role2='drop'}
  go(q.to&&!q.to.gone&&!e2Locked(q.to)?q.to:null,0);if(cor&&q.to&&q.to.e.role2==='chase'){const e=q.to.e;if(e2h(e.tx-e.x,e.ty-e.y)<6*(left-.15)){e.run=0;e.jog=1}}const L=e2Team(1-q.s).filter(p=>p.slot&&!e2Locked(p)).sort((p,r)=>e2h(p.e.x-A.x,p.e.y-A.y)-e2h(r.e.x-A.x,r.e.y-A.y));go(L[0],.6);go(L[1],1.3);
  /* the others in the box close in on goal for whatever drops */for(const p of e2Team(q.s))if(p!==q.to&&p!==q.by&&p.slot&&!p.e.role2&&!e2Locked(p)&&Math.abs(p.e.y-e2gy(q.s))<15&&Math.abs(p.e.x-34)<16){p.e.tx=p.e.x+(34-p.e.x)*.35;p.e.ty=e2gy(q.s)-e2dir(q.s)*(4.5+p.slot%3*1.8);p.e.run=0;p.e.jog=1;p.e.role2='drop'}
  const g=e2GK(1-q.s);if(g&&!g.e.role2&&!e2Locked(g)){g.e.tx=34+e2cl(A.x-34,-7,7)*.4;g.e.ty=e2gy(q.s)-e2dir(q.s)*.8;g.e.run=1;g.e.jog=0;g.e.role2='line'}}
 for(const p of M.pl){if(p.gone||p===o||p.e.role2)continue;const aw=e2cl(((P[p.id].ovr||70)-48)/45,.1,1);if(p.e.tx!=null&&Math.random()>.35+.65*aw)continue;e2Shape(E,p,p.side===A)}
 /* pressing the man on the ball: the closest goes, the next covers */
 if(o){const D=e2Team(1-o.side).filter(p=>p.slot>0&&!e2Locked(p)&&!e2Lone(p)).sort((p,q)=>e2h(p.e.x-o.e.x,p.e.y-o.e.y)-e2h(q.e.x-o.e.x,q.e.y-o.e.y)),gy=e2oy(1-o.side);
  const ux=34-o.e.x,uy=gy-o.e.y,ul=e2h(ux,uy)||1;
  const hu=e2Hu(o),/* the side a person plays for: his team-mates get the same room */hs=!!e2CtlOf(o.side),lead=hu?GP.ai.shoulder+.12*e2Hard(1):.25;
  /* the men who cover stand between him and the goal; those he has already run past do not count */
  const og=e2h(34-o.e.x,gy-o.e.y),side1=p=>e2h(34-p.e.x,gy-p.e.y)<og-.5,past=hu&&D[0]&&!side1(D[0]);
  const lv=e2Hard(1-o.side);/* weak sides see it late and send one man, good ones two */if(hu&&ul<28+20*Math.min(1,lv/.5)){const c=e2Room(1,ul,lv),X=o.e.x+ux/ul*c,Y=o.e.y+uy/ul*c,G=D.slice(1).filter(side1).sort((p,q)=>e2h(p.e.x-X,p.e.y-Y)-e2h(q.e.x-X,q.e.y-Y)).slice(0,lv<.2?1:2);if(G.length)D.splice(1,D.length-1,...G,...D.slice(1).filter(p=>!G.includes(p)))}
  e2Engage(E,o,D[0]?e2h(D[0].e.x-o.e.x,D[0].e.y-o.e.y):99);const go=e2Engaged(E,1-o.side);
  /* waiting: they keep their places and nobody comes closer than he has to. The nearest stands in the way of the pass into the middle, moves with the ball and watches it */
  if(!go)D.forEach((p,i)=>{const e=p.e,m=i?6.5:8.5;let x=e.tx,y=e.ty;if(!i){const d0=e2h(x-o.e.x,y-o.e.y),X=o.e.x+ux/ul*10,Y=o.e.y+uy/ul*10,w=d0<48?.85:0;x+=(X-x)*w;y+=(Y-y)*w}
   let dx=x-o.e.x,dy=y-o.e.y,l=e2h(dx,dy);if((dx*ux+dy*uy)/ul<2&&l<m+4){/* he is on the wrong side of the ball */dx=ux/ul*m+dx*.3;dy=uy/ul*m;l=e2h(dx,dy)}if(l<m){const k=m/(l||1);dx*=k;dy*=k;x=o.e.x+dx;y=o.e.y+dy}
   if(!i||l<m+.1){e.tx=e2cl(x,2,66);e.ty=e2cl(y,2,103);const q=e2h(e.tx-e.x,e.ty-e.y),c=e2h(e.x-o.e.x,e.y-o.e.y);e.run=0;e.jog=1;if(!i)e.role2='wait';if(c<m+3&&q<7)e.fb=E.t+.18}});
  if(go&&D[0]){const p=D[0],d=e2h(p.e.x-o.e.x,p.e.y-o.e.y);p.e.tx=o.e.x+ux/ul*(d>4?1.2:.7)+o.e.vx*lead;p.e.ty=o.e.y+uy/ul*(d>4?1.2:.7)+o.e.vy*lead;p.e.run=1;p.e.jog=0;p.e.role2='press';
   if(hu){const v=e2h(o.e.vx,o.e.vy);if(v>2.4&&d<7){const fx=o.e.vx/v,fy=o.e.vy/v,x=p.e.x-o.e.x,y=p.e.y-o.e.y,al=x*fx+y*fy;
     /* he has not got in front: up beside you, shoulder to shoulder, on the side he is on. In front: a step and a half off, giving way until he goes */
     if(al<1.1){const sg=(x*-fy+y*fx)<0?-1:1;p.e.tx=o.e.x-fy*sg*.78+o.e.vx*.5+fx*.9;p.e.ty=o.e.y+fx*sg*.78+o.e.vy*.5+fy*.9}
     }}
   e2Jockey(E,p,o,ux/ul,uy/ul,ul,D)}
  if(go&&D[1]&&e2h(D[1].e.x-o.e.x,D[1].e.y-o.e.y)<(hu?20:14)&&Math.abs(o.e.y-gy)<(hu?50:40)){const p=D[1],c=hu?past?Math.min(4-2.2*Math.min(1,e2Hard(1-o.side)/.6),ul*.45):e2Room(1,ul,lv):hs?Math.max(6,e2Room(1,ul,lv)):6;/* he reads the pace of the man on the ball and drops in time, not when he already has him in his lap */const ld=hu?past?.3:1.05:0;p.e.tx=o.e.x+ux/ul*c+o.e.vx*ld;p.e.ty=o.e.y+uy/ul*c+o.e.vy*ld;p.e.run=1;p.e.jog=0;p.e.role2='cover'}
  /* in midfield a second man goes too when the ball has been held for a while: sooner the better the side */
  /* the man they fear most: whoever stands with him stays there */const fm=hu?e2Team(o.side).find(q=>q!==o&&q.slot&&e2Threat(E,q)>.34):null,p2=D.slice(1,4).find(q=>!q.gone&&!(fm&&e2h(q.e.x-fm.e.x,q.e.y-fm.e.y)<4.5&&e2h(fm.e.x-o.e.x,fm.e.y-o.e.y)>6));
  if(go&&hu&&p2&&ul>27&&E.t-(o.e.got||E.t)>3.4-1.3*Math.min(1.4,e2Hard(1-o.side))&&e2h(p2.e.x-o.e.x,p2.e.y-o.e.y)<16){const p=p2,sx=p.e.x>o.e.x?1:-1;p.e.tx=o.e.x+sx*1.1+o.e.vx*lead;p.e.ty=o.e.y+uy/ul*.5+o.e.vy*lead;p.e.run=1;p.e.jog=0;p.e.role2='press2'}
  if(hu&&D[2]&&D[2].e.role2!=='press2'&&ul<30+14*Math.min(1,lv+.6*e2Threat(E,o))){const p=D[2],c=Math.min(ul*.62,past?9:e2Room(2,ul,lv));const ld=past?0:1;p.e.tx=o.e.x+ux/ul*c+o.e.vx*ld;p.e.ty=o.e.y+uy/ul*c+o.e.vy*ld;p.e.run=1;p.e.jog=0;p.e.role2='cover'}
  /* near goal: one goes, one covers, one stands in the way of the shot. The rest leave him to them and pick up a man each */
  if(ul<(hu?34:32)){const G=1-o.side,near=q=>e2h(q.e.x-34,q.e.y-gy),men=e2Team(o.side).filter(p=>p!==o&&p.slot&&near(p)<27).sort((a,b)=>near(a)-near(b)),free=D.slice(1).filter(p=>!p.e.role2);
   for(const m of men){let d=null,bd=15;for(const p of free){const v=e2h(p.e.x-m.e.x,p.e.y-m.e.y);if(v<bd){bd=v;d=p}}if(!d)continue;free.splice(free.indexOf(d),1);const mx=34-m.e.x,my=gy-m.e.y,ml=e2h(mx,my)||1;d.e.tx=m.e.x+mx/ml*GP.ai.mark;d.e.ty=m.e.y+my/ml*GP.ai.mark;d.e.run=e2h(d.e.tx-d.e.x,d.e.ty-d.e.y)>1.5?1:0;d.e.jog=1-d.e.run;d.e.role2='mark'}
   for(const p of free){const dx=p.e.tx-o.e.x,dy=p.e.ty-o.e.y,l=e2h(dx,dy);const off=hs?e2Room(2,ul,lv)-.5:6;if(l<off){const vx=l>.3?dx/l:p.slot%2?1:-1,vy=l>.3?dy/l:0;p.e.tx=e2cl(o.e.x+vx*off,3,65);p.e.ty=e2cl(o.e.y+vy*off,1,104)}}}
  // Press as a tactical choice. A higher squad rating should not also
  // switch on an extra defensive line or assign extra markers.
  {const ds=1-o.side,tac=M.tc?.[ds]||{},pr=tac.pr||0;
   const high=tac.m==='att'||pr>.35;
   const hi=pr>-.35&&(high||tac.m!=='def'&&(E.t-(E.possT??E.t)<4||e2Press(o)>.4));
   const inHalf=Math.abs(o.e.y-e2oy(o.side))<52+pr*16;
   if(go&&hi&&inHalf){const opts=e2Team(o.side).filter(p=>p!==o&&p.slot>0).sort((p,q)=>e2h(p.e.x-o.e.x,p.e.y-o.e.y)-e2h(q.e.x-o.e.x,q.e.y-o.e.y)).slice(0,(high?2:1)+(pr>.6?1:0)),free=D.slice(1).filter(p=>!p.e.role2);
    opts.forEach((m,i)=>{const d=free.sort((p,q)=>e2h(p.e.x-m.e.x,p.e.y-m.e.y)-e2h(q.e.x-m.e.x,q.e.y-m.e.y))[0];if(!d)return;free.splice(free.indexOf(d),1);const ux=o.e.x-m.e.x,uy=o.e.y-m.e.y,ul=e2h(ux,uy)||1;/* goal side and a step towards the ball: close enough to go with him, but not glued to the pass */const vx=34-m.e.x,vy=gy-m.e.y,vl=e2h(vx,vy)||1;d.e.tx=m.e.x+ux/ul*.7+vx/vl*1.7;d.e.ty=m.e.y+uy/ul*.7+vy/vl*1.7;d.e.run=e2h(d.e.tx-d.e.x,d.e.ty-d.e.y)>1.5?1:0;d.e.jog=1-d.e.run;d.e.role2='mark'})}}
  /* the man who has hurt them has a shadow: the nearest free defender stays goal side of him before the ball comes, the closer the more there is to fear. Good sides do it at once, poor ones when they have learned */
  {const ds=1-o.side,lv=Math.min(1,e2Hard(ds));let m=null,tv=.34;for(const p of e2Team(o.side)){if(p===o||!p.slot||p.gone)continue;const v=e2Threat(E,p)*(.55+.45*lv)+(e2Lone(p)?.35*lv:0);if(v>tv&&e2h(p.e.x-34,p.e.y-gy)<46){tv=v;m=p}}
   if(m&&!D.some(p=>p.e.role2==='mark'&&e2h(p.e.tx-m.e.x,p.e.ty-m.e.y)<2.6)){const mx=34-m.e.x,my=gy-m.e.y,ml=e2h(mx,my)||1,v0=p=>e2h(p.e.x-m.e.x,p.e.y-m.e.y);let d=null,bd=16;for(const p of D){/* one who covers open grass takes him if he stands right by him */if(p===D[0]||p.e.role2&&p.e.role2!=='mark'&&!((p===D[2]||p===D[1])&&p.e.role2==='cover'&&v0(p)<5))continue;const v=e2h(p.e.x-(m.e.x+mx/ml*2),p.e.y-(m.e.y+my/ml*2));if(v<bd){bd=v;d=p}}
    if(d){const g=2.6-1.3*Math.min(1,tv),bx=o.e.x-m.e.x,by=o.e.y-m.e.y,bl=e2h(bx,by)||1;d.e.tx=m.e.x+mx/ml*g+bx/bl*.5+m.e.vx*.35;d.e.ty=m.e.y+my/ml*g+by/bl*.5+m.e.vy*.35;const q=e2h(d.e.tx-d.e.x,d.e.ty-d.e.y);d.e.run=q>1.4?1:0;d.e.jog=1-d.e.run;d.e.role2='mark'}}}
  /* just lost it, high up: the ones who are near do not turn and run, they hunt it for a few seconds, one at the man and one in the way of his easiest pass. A matter of the side's idea of football:
     a coach who wants to press does it longer and with more men, one who sits deep does not do it at all */
  {const ds=1-o.side,tac=(M.tc&&M.tc[ds])||{},pr=tac.pr||0,C=e2CtlOf(o.side),since=E.t-(E.possT||0),will=tac.m==='def'||pr<-.35?0:2.2+1.6*pr+(tac.s==='poss'?.6:0)+(tac.m==='att'?.5:0),high=Math.abs(o.e.y-e2oy(ds));
   if(since<will*(C?.55+.45*Math.min(1.2,e2Hard(ds)):1)&&high>38){const L=D.filter(p=>!p.e.role2&&p.e.role!=='DEF'&&e2h(p.e.x-o.e.x,p.e.y-o.e.y)<13).slice(0,pr>.35?2:1),T=e2Team(o.side).filter(q=>q!==o&&q.slot&&e2h(q.e.x-o.e.x,q.e.y-o.e.y)<17).sort((p,q)=>e2h(p.e.x-o.e.x,p.e.y-o.e.y)-e2h(q.e.x-o.e.x,q.e.y-o.e.y));
    L.forEach((p,i)=>{const t=T[i];/* in the line of the pass, close enough to go for it */p.e.tx=t?o.e.x+(t.e.x-o.e.x)*.42:o.e.x+uy/ul*1.4;p.e.ty=t?o.e.y+(t.e.y-o.e.y)*.42:o.e.y-ux/ul*1.4;p.e.run=1;p.e.jog=0;p.e.role2='press2'})}}
  /* you asked the team to press: two more go */
  {const C=e2CtlOf(1-o.side);if(C&&C.lock!=null&&C.hunt>E.t)D.slice(1,3).forEach((p,i)=>{const w=i?1:-1;p.e.tx=o.e.x+ux/ul*.8+uy/ul*w*.9+o.e.vx*.3;p.e.ty=o.e.y+uy/ul*.8-ux/ul*w*.9+o.e.vy*.3;p.e.run=1;p.e.jog=0;p.e.role2='press2'})}
  /* those he has run past, and those who only stand near: one is on him already. They do not run home on his heels in a bunch but in a lane of their own, into the room between the lines and in front of the box */
  if(hs)for(const p of D){const e=p.e;if(e.role2||p===D[0]&&go)continue;const dx=e.x-o.e.x,dy=e.y-o.e.y,d=e2h(dx,dy),R=e2Room(2,ul,lv)-1;if(d>=R)continue;
   const sg=Math.abs(dx)>1?Math.sign(dx):e.tx>=o.e.x?1:-1,w=e2cl((R-d)/4,0,1),X=e2cl(o.e.x+sg*(R+1),4,64);e.tx+=(X-e.tx)*w;}
  e2Holes(E,o,D);e2BoxRuns(E,o);
  /* the others: runs, overlaps and three men to pass to, without cancelling the box runs */
  const dir=e2dir(o.side);e2Mates(E,o);
  /* a team-mate never runs on top of the man you steer, or into the room he needs: he pulls away to the side and takes his man along */
  if(hu)for(const p of e2Team(o.side)){if(p===o||!p.slot||e2Locked(p)||p.e.role2==='over'&&Math.abs(p.e.x-o.e.x)>2.5||p.e.role2==='run'&&(p.e.y-o.e.y)*dir>1)continue;const dx=p.e.x-o.e.x+(p.e.vx-o.e.vx)*.3,d=e2h(dx,p.e.y-o.e.y),R=ul<20?6.5:8.5;if(d<R){const w=o.e.x+(dx<0?-1:1)*11,x=w<4||w>64?o.e.x-(dx<0?-1:1)*11:w;p.e.tx=x;p.e.ty=e2cl(p.e.y*.5+(o.e.y+dir*2.5)*.5,3,102);p.e.run=d<5?1:0;p.e.jog=1-p.e.run}}
  e2Onside(E,o.side)}
 /* they do not stand and watch while a pass is on its way: they are already moving for the man who gets it */
 else{const q=E.pass,c=q&&q.live&&!q.air&&!q.throw&&q.to;if(c&&!c.gone&&c.slot&&!E.dead){e2Mates(E,c);e2Onside(E,c.side)}}}
/* the team as a block: the back line steps up and drops with the ball, the shape stretches about 35 m in front of it */
/* offside: beyond the ball and the second-last opponent, in their half. Returned as a distance from the defending goal */
function e2OffLine(E,s){return offsideDistance(E,s,M.pl,e2gy(s))}
const E2OFF=.35;/* level is onside, and the attacker gets the benefit of a shoulder */
const e2IsOff=(E,p,ln)=>p.slot>0&&!p.gone&&Math.abs(p.e.y-e2gy(p.side))<(ln==null?e2OffLine(E,p.side):ln)-E2OFF;
/* who is offside when the ball is played. No offside from throw-ins, corners and goal kicks */
function e2OffList(E,o,rk){if(rk==='throw'||rk==='corner'||rk==='gk'||rk==='ko')return null;const ln=e2OffLine(E,o.side),L=e2Team(o.side).filter(p=>p!==o&&e2IsOff(E,p,ln));return L.length?L:null}
/* flag up if he plays the ball */
function e2OffCall(E,p){const q=E.pass;if(E.dead||!q||!q.live||q.s!==p.side||!q.off||!q.off.includes(p))return false;q.live=0;E.pend=null;const s=p.side,x=e2cl(p.e.x,1,67),y=e2cl(p.e.y,2,103);
 (M.of=M.of||[0,0])[s]++;SFX.whistle(1);note('o',1-s,'Offside',`${P[p.id].last} went too early. ${fkTo(1-s)}`);feed(M,`Offside. ${nm(M,s,p.slot)} went too early.`,'fl');if(!e2Locked(p)&&!p.pose)setPose(p,'appeal',1200);if(E.shot&&!E.shot.done)e2ShotEnd(E,'miss');e2Out('fk',1-s,x,y);return true}
function e2Line(E,s){/* deepest outfield defender of side s, as distance from his own goal */let d=105;for(const p of e2Team(s)){if(p.slot===0)continue;d=Math.min(d,Math.abs(p.e.y-e2oy(s)))}return d}
function e2Shape(E,p,att){const e=p.e,b=E.ball,s=p.side,dir=e2dir(s),oy=e2oy(s),gy=e2gy(s),sl=FORM[p.f][p.slot],tac=(M.tc&&M.tc[s])||{m:'bal'},mb=(tac.m==='att'?5:tac.m==='def'?-6:0)+(tac.at||0)*1.5+(tac.ln||0)*(att?2.5:tac.ln<0?3.6:6);
 if(p.slot===0){const dg=e2h(b.x-34,b.y-oy),o=E.own;
  if(o&&o.side!==s&&dg<GP.keeper.rushFrom&&dg>3&&!E.dead){const cov=e2Team(s).some(q=>q.slot>0&&!q.gone&&Math.abs(q.e.y-oy)<Math.abs(o.e.y-oy)-1&&Math.abs(q.e.x-o.e.x)<5);
   if(!cov){const rd=Math.min(dg-2.2,dg*GP.keeper.rush+GP.keeper.rushAdd),ux=(o.e.x-34)/dg,uy=(o.e.y-oy)/dg;e.tx=34+ux*rd;e.ty=oy+uy*rd;e.run=1;e.jog=0;p.e.rush=E.t;return}}
  /* set position: when they are attacking his goal he sits on his heels, weight forward, hands ready */
  if(o&&o.side!==s&&dg<28&&!E.dead&&(!p.pose||p.pose==='ready'))setPose(p,'ready',260);
  /* they are within range: he comes off his line and stands between the ball and the middle of the goal, so there is less of it to aim at */
  if(o&&o.side!==s&&dg<30&&!E.dead){const dep=e2cl(GP.keeper.out-Math.abs(dg-17)*GP.keeper.outFall,1.4,GP.keeper.out),ux=(b.x-34)/Math.max(dg,1),uy=Math.abs(b.y-oy)/Math.max(dg,1);e.tx=34+e2cl(ux*dep*1.1,-2.9,2.9);e.ty=oy+dir*Math.max(.9,uy*dep);e.jog=1;e.run=0;return}
  const dep=e2cl(dg*.09,1,att?10:5),k=dep/Math.max(dg,1);e.tx=34+(b.x-34)*Math.min(.5,k*1.2);e.ty=oy+dir*dep;e.jog=1;e.run=0;return}
 /* the block has weight: it does not turn round for every pass or every ball that is lost and won again. Back it goes quickly, forward it grows */
 const K=E.blk||(E.blk=[]),B=K[s]&&E.t-K[s].t<1&&E.t>=K[s].t?K[s]:K[s]={t:E.t,bo:Math.abs(b.y-oy),x:b.x,a:att?1:0};if(E.t>B.t||E.dead){const h=E.t-B.t,q=Math.abs(b.y-oy);B.bo=E.dead?q:B.bo+(q-B.bo)*(1-Math.exp(-h/(q<B.bo?.3:.8)));B.x=E.dead?b.x:B.x+(b.x-B.x)*(1-Math.exp(-h/.36));B.a=E.dead?att?1:0:e2cl(B.a+(att?h/1.5:-h/.7),0,1);B.t=E.t;
  /* the line reads the man on the ball. Nobody on him and his head up: the ball over the top is on, so they drop off. A man on him, his back to them, or the ball going backwards: they step up and squeeze */
  let ln=0;const o=E.own,P0=E.pass;if(!E.dead&&!att){if(o&&o.side!==s&&o.slot){const pr=e2Press(o),v=e2h(o.e.vx,o.e.vy),f=(v>1?o.e.vy/v:o.e.dd?o.e.dd[1]:0)*-dir;ln=pr<.3&&f>.2?-3.6:pr>.6||f<-.35?3.2:0}else if(P0&&P0.live&&P0.s!==s&&(P0.mode==='g'||P0.air))ln=(E.ball.vy*-dir)<-3?3.4:0;if(B.bo<30)ln=Math.min(0,ln)*.4}
  B.ln=(B.ln||0)+(ln-(B.ln||0))*(1-Math.exp(-h/.55))}
 const a=B.a*B.a*(3-2*B.a),mx=(x,y)=>y+(x-y)*a,G=GP.ai,L=e2cl(B.bo*mx(G.followDef,G.follow)+mx(G.lineDef,G.lineAtt)+mb+(att?0:B.ln||0),11,mx(52,38)),depth=e2cl((75-sl.y)/58,0,1.05)*mx(G.depth,G.depthDef),fromOwn=L+depth;
 let ty=oy+dir*fromOwn,xs=p.side?100-sl.x:sl.x,tx=34+(xs/100*68-34)*mx(G.width,G.widthDef)+(B.x-34)*mx(G.shift,G.shiftDef);
 /* Use the actual slot so a wide midfielder can provide width in a 3-5-2. */
 const lane=xs/100*68-34,wide=/^[LR][WM]$/.test(sl.p);
 if(!att&&tac.m==='def')tx=34+(tx-34)*.86;
 if(att){
  if(sl.p==='CDM')ty-=dir*3;
  if(sl.p==='CAM')ty+=dir*3;
  if(p.f==='352'&&wide)ty+=dir*4;
  if(tac.s==='wing'&&wide)tx=34+Math.sign(lane)*29;
  if(tac.s==='poss'&&e.role==='MID')tx+=(b.x-tx)*.21;
  if(tac.s==='long'&&sl.p==='ST'){tx=34+lane*.65;ty+=dir*6}
  if(tac.s==='counter'&&e.role==='ATT'&&e2Break(E,s)){ty+=dir*9;e.run=1;e.jog=0}
 }
 /* attackers stay level with the last defender, ready to run in behind */
 if(att&&(e.role==='ATT'||sl.y<30)){const ln=e2Line(E,1-s),lineY=e2gy(s)-e2dir(s)*ln;if((ty-lineY)*dir>-1.6)ty=lineY-dir*1.6;}
 /* four men, one line: the backs hold nearly the same height */
 if(!att&&e.role==='DEF'){const c=oy+dir*(L+e2cl((75-74)/58,0,1)*30);ty+=(c-ty)*.55}
 if(!att&&e.role==='DEF'){const sg=Math.sign(oy-b.y)||1;if((ty-b.y)*sg<2.5&&Math.abs(oy-b.y)>4)ty=b.y+sg*Math.min(2.5,Math.abs(oy-b.y)*.5)}
 tx=e2cl(tx,3,65);ty=e2cl(ty,2,103);
 /* defending: pick up a runner in your zone, goal side */
 if(!att){let m=null,md=e.role==='ATT'?0:8.5;for(const q of e2Team(1-s)){if(q===E.own||q.slot===0)continue;const d=e2h(q.e.x-tx,q.e.y-ty);if(d<md){md=d;m=q}}
  if(m){const ux=34-m.e.x,uy=oy-m.e.y,ul=e2h(ux,uy)||1,mx=m.e.x+ux/ul*1.6,my=m.e.y+uy/ul*1.6,w=(e.role==='DEF'?.3:.18)*(Math.abs(b.y-oy)<32?1.5:1);tx+=(mx-tx)*w;ty+=(my-ty)*w*(e.role==='DEF'&&(my-ty)*dir>0?.4:1);if(e2h(tx-e.x,ty-e.y)>5){e.run=1;e.jog=0}}}
 /* he keeps his place in the block, he does not chase it: far from the ball it has to move a good step before he does */
 {const z=e2cl((e2h(b.x-e.x,b.y-e.y)-9)/22,0,1)*3.2,h=e.hs;if(h&&E.t-h[2]<.6&&h[3]===att&&!E.dead&&e2h(tx-h[0],ty-h[1])<z){tx=h[0];ty=h[1];h[2]=E.t}else e.hs=[tx,ty,E.t,att]}
 /* nobody sprints for ninety minutes. Flat out only when it is needed: they are behind the ball and have to get back, or a break is on. Otherwise a steady run */
 if(e2h(tx-e.x,ty-e.y)>(e2h(b.x-e.x,b.y-e.y)>30?17:12)){const late=!att&&(b.y-e.y)*-dir>4||att&&e2Break(E,s)&&e.role==='ATT';e.run=1;e.jog=0;e.eco=late?0:1}else e.eco=0
 /* the ball has gone past him: he turns and runs home, he does not stroll back. The nearer it is to their goal the more it matters. A forward stays up unless they are a good side */
 /* and the line runs back with a ball that comes at it, level or nearly level with it: walking home is how a man gets in behind */
 if(!att&&!E.dead&&e.role==='DEF'&&Math.abs(b.y-oy)<45&&(e.y-b.y)*dir>-7&&b.vy*-dir>3.2-.8*Math.min(1,e2Hard(s))&&(ty-e.y)*-dir>2.5){e.run=1;e.jog=0;e.eco=0}
 if(!att&&!E.dead&&e.role!=='DEF'){const lv=Math.min(1,e2Hard(s)),up=(e.y-b.y)*dir;if(up>1.5-lv&&Math.abs(b.y-oy)<34+14*lv&&(e.role==='MID'?(ty-e.y)*-dir>5-2.5*lv:lv>.5&&up<9&&(ty-e.y)*-dir>4)){e.run=1;e.jog=0;e.eco=0}}
 /* a short way back with the play in front of him: he backs off and keeps his eyes on it. Far to go, or somebody running past him: he turns round and runs */
 if(!att&&!E.dead&&e.role!=='ATT'&&(ty-e.y)*-dir>.8){const l=e2h(tx-e.x,ty-e.y),bd=e2h(b.x-e.x,b.y-e.y);if(l<(e.fb>E.t?9:6.5)&&(b.y-e.y)*dir>3&&bd>5&&bd<34&&!e2Team(1-s).some(q=>q!==E.own&&q.slot&&(q.e.y-e.y)*-dir>-1.5&&Math.abs(q.e.x-e.x)<9&&q.e.vy*-dir>4))e.fb=E.t+.18}
 e.tx=tx;e.ty=ty}
