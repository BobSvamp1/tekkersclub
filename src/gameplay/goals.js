/* ---------- lines, posts and goals ---------- */
function e2Lines(E){const b=E.ball,py=E.py==null?b.y:E.py,px=E.px??b.x,pz=E.pz??b.z;E.py=b.y;E.px=b.x;E.pz=b.z;if(E.dead&&E.dead.k==='out'){e2OutBall(b,px,py);E.px=b.x;E.py=b.y;return}if(E.dead){if(E.dead.k==='goal'||E.dead.k==='so'&&E.gnet){/* the net stops it */if(b.y<-1.9||b.y>106.9){const net=E.gnet;
 if(net&&!net.hit){
  net.hit=true;net.x=clamp(b.x,30.5,37.5)/68;net.height=clamp(b.z+G3C.BR,.3,1.98);
  M.net={...net,t:0};lvEv('n',net.s,net.power,net.x,net.height);SFX.net(.7+.5*net.power);
 }
 b.y=b.y<0?-1.9:106.9;b.vx*=.2;b.vy=0;b.vz=Math.min(b.vz,0)}if(Math.abs(b.x-34)>3.5&&(b.y<0||b.y>105)){b.x=34+Math.sign(b.x-34)*3.5;b.vx=0}}return}
 for(const gy of[0,105]){
   const hit=goalSegment(px,py,pz,b,gy,FRAME);
   if(!hit)continue;
   const s=gy===0?0:1;
   if(hit.on){e2Goal(E,s,hit.x);return}
   const edge=E2C.GW+FRAME.post,top=E2C.GH+FRAME.post-E2C.BR,reach=FRAME.post+E2C.BR;
   if(hit.part){
    b.x=hit.x;b.z=hit.z;
    const bar=hit.part!=='post';
    /* round iron: it comes back the way it hit it, fuller on the middle, off to the side at the edge */const sg=Math.sign(b.x-34)||1,f=bar?0:e2cl((Math.abs(b.x-34)-edge)/reach,-1,1)*sg,v0=e2h(b.vx,b.vy),g=bar?e2cl((b.z-top)/reach,-1,1):0;if(bar){b.vy*=-GP.ball.bar*(1-.35*Math.abs(g));b.vz=g*v0*.45-Math.abs(b.vz)*.25;b.z=Math.max(.1,top+g*reach)}else{const c=Math.sqrt(Math.max(0,1-f*f)),vy=b.vy;b.vy=-vy*GP.ball.post*(1-2*(1-c)*.6);b.vx=b.vx*.6+f*Math.abs(vy)*.62}b.y=gy===0?.3:104.7;E.px=b.x;E.py=b.y;E.pz=b.z;SFX.post();if(E.lts===0)vib(24);M.shkT=performance.now()+260;M.shkA=3;feed(M,pick(['Off the post!','Rattles the woodwork!','Off the bar!']),'fl');if(E.shot&&!E.shot.done)e2ShotEnd(E,'miss');return}
   if(E.shot&&!E.shot.done)e2ShotEnd(E,'miss');
   const att=s;if(E.lts===att)e2Out('gk',1-att,b.x<34?28:40,gy===0?5.5:99.5);else{M.co[att]++;feed(M,`Corner to ${esc(M.sq[att].ab)}.`,'fl');e2Out('corner',att,b.x<34?.6:67.4,gy===0?.6:104.4)}return}
 if(b.x<-.12||b.x>68.12){if(E.shot&&!E.shot.done)e2ShotEnd(E,'miss');const s=1-E.lts;e2Out('throw',s,b.x<0?.1:67.9,e2cl(b.y,1,104))}}
function e2Goal(E,s,x){let cr=null;const sh=E.shot,own=!sh||sh.s!==s;E.gnet={s,power:clamp(Math.abs(E.ball.vy)/26,.32,1),hit:false};
 if(E.so){if(sh)sh.done=1;M.net=null;M.goalT=performance.now();const b=E.ball;b.vx*=.35;b.vy*=.35;b.vz=Math.min(b.vz,.5);e2SoRes(E,1,s);return}
 if(sh&&!sh.done&&sh.s===s)e2ShotEnd(E,'goal');
 else{/* an own goal or a scramble: credit the last attacker who touched it */const q=E.lt&&E.lt.side===s?E.lt:sh&&sh.s===s&&E.t-sh.t<3?pl(s,sh.sh):E.chain.length&&E.chain[E.chain.length-1].side===s?E.chain[E.chain.length-1]:null;cr=q&&!q.gone?q:pl(s,9)&&!pl(s,9).gone?pl(s,9):e2Team(s).at(-1)||pl(s,9);applyEv(M,{k:'chance',side:s,sh:cr.slot,as:null,res:'goal',xg:.05})}
 $('#g'+s).textContent=M.g[s];sbGoal(s);M.net=null;M.goalT=performance.now();SFX.roar(M.on||!M.big||HS()===s?1:.5);ambLevel(.08);
 const scP=cr||M.pl.find(p=>p.side===s&&p.slot===(sh&&sh.s===s?sh.sh:-1))||E.lt;M.fst=M.big&&scP&&scP.side===0&&scP.id===M.cr.id&&!M.cr.ff?M.opt.cr.I.fg||'':'';if(M.fst)M.cr.ff=1;celebrate(s,scP?P[scP.id].last:'',scP,s===0&&scP&&scP.side===0&&M.g3&&!M.script&&!(M.speed>=4)&&!LV);
 /* it sinks in at different moments: first the ones who stood closest to it, and not in the same way for everyone. Then somebody claps his hands: come on */{const T=M.pl.filter(p=>p.side!==s&&p.slot>0&&!p.gone).map(p=>[p,e2h(p.e.x-34,p.e.y-e2gy(s))]).sort((a,b)=>a[1]-b[1]);T.forEach(([p,d],n)=>{if(n>1&&Math.random()>.7)return;e2Later(E,.12+n*.05+d*.012+Math.random()*.55,()=>{if(!e2Locked(p)&&!p.pose)setPose(p,n<3&&Math.random()<.6?'rue':'dejected',1600+Math.random()*1500)})});const c=T[T.length>>1];if(c)e2Later(E,3.4+Math.random(),()=>{if(!c[0].pose&&!e2Locked(c[0]))setPose(c[0],'clap',1500)})}
 const b=E.ball;b.vx*=.35;b.vy*=.35;b.vz=Math.min(b.vz,.5);E.dead={k:'goal',s:1-s,t:0,free:1,scorer:scP,all:M.fst?1:0,mute:M.big&&scP&&scP.side===0&&scP.id===M.cr.id&&M.opt.cr.I.mute?1:0,cx:scP&&scP.e.x<34?3:65,cy:s?101:4};E.own=null;E.pass=null;if(M.keep)mkSave()}
/* ---------- the ball is dead, but the moment is not over ----------
   k: what comes next. For a second or two the ball goes on by itself, into the boards, the net or the crowd, the players slow down and react, and you can walk where you like.
   A pass pressed when the ball is yours and nothing has happened: get on with it */
const /* in match seconds: about 1.4 to one on the clock on the wall */OUTT={get throw(){return GP.flow.throwIn},get gk(){return GP.flow.goalKick},get corner(){return GP.flow.corner},get fk(){return GP.flow.freeKick},get pen(){return GP.flow.penalty}},inNet=(x,m=0)=>Math.abs(x-34)<E2C.GW+m;
function e2Out(k,s,x,y){const E=M.e2;if(E.so)return e2Restart(k,s,x,y);const sh=E.shot,near=sh&&E.t-sh.t<2.2&&(k==='gk'||k==='corner');e2CtlClr(M.ctl);e2CtlClr(M.ctl2);E.pass=null;E.kick=null;E.own=null;E.bp=null;E.pend=null;E.control=s;E.lts=s;E.cor=null;
 E.dead={k:'out',nk:k,s,x,y,t:0,free:1,taker:null,near:near?1:0,by:near?M.pl.find(p=>p.side===sh.s&&p.slot===sh.sh):null,T:!M.ctl&&(M.speed>=4||M.script)?.2:OUTT[k]+(near?1.1:0)};if(k==='pen'&&M.keep)mkSave()}
function e2OutBall(b,px,py){const LX=[-4.1,72.1],LY=[-4.4,109.4];
 for(const L of LX)if((px-L)*(b.x-L)<=0&&px!==b.x&&b.z<1.05){b.x=L+(L<34?.05:-.05);b.vx*=-.34;b.vy*=.7;SFX.post&&Math.abs(b.vx)>1.5&&SFX.kick(.25)}
 for(const L of LY)if((py-L)*(b.y-L)<=0&&py!==b.y&&b.z<1.05){b.y=L+(L<50?.05:-.05);b.vy*=-.34;b.vx*=.7;Math.abs(b.vy)>1.5&&SFX.kick(.25)}
 for(const g of[0,105]){const d=g?b.y-105:-b.y,d0=g?py-105:-py;if(d<=0||d>2.05||!inNet(b.x,.06)||b.z>E2C.GH+.1)continue;
  if(d0<=0){/* he had stopped already: it only rolls in */if(d>1.85){b.y=g?106.85:-1.85;b.vy=0;b.vx*=.3}}
  else if(b.z>E2C.GH-.5&&b.vz<=0&&inNet(px,.06)&&d0<=2.05){b.z=E2C.GH+.1;b.vz=Math.abs(b.vz)*.22;b.vx*=.6;b.vy*=.55}
  else if(!inNet(px,.06)){b.x=34+Math.sign(px-34)*(E2C.GW+.1);b.vx*=-.18;b.vy*=.6}
  else if(d0>2.05){b.y=g?107.1:-2.1;b.vy*=-.15;b.vx*=.6}}
 /* somebody in the crowd keeps it */if(b.x<-10||b.x>78||b.y<-10.5||b.y>115.5){b.vx=b.vy=0;b.vz=0;b.z=Math.max(b.z,1.7);b.ax=1}}
function e2OutStep(E,D,dt){/* a foul that has to do with you is shown once more, close and slowly, when he has gone down */if(D.fo&&!D.fr&&D.t>.8){D.fr=1;if(e2RepFoul(E,D))return}for(const sd of[0,1]){const C=e2CtlOf(sd);if(!C)continue;if(C.press==='a'&&sd===D.s&&C.lock==null&&!D.near&&D.nk!=='pen'&&D.t>.6)D.T=Math.min(D.T,D.t)}
 if(!D.go2){/* the nearest man goes to fetch it */D.go2=1;D.nx=D.nk==='throw'?e2Team(D.s).filter(p=>p.slot>0&&!e2Locked(p)&&!e2MyMan(p)).sort((p,q)=>e2h(p.e.x-D.x,p.e.y-D.y)-e2h(q.e.x-D.x,q.e.y-D.y))[0]:D.nk==='gk'?e2GK(D.s):null}
 for(const p of M.pl){if(p.gone)continue;const e=p.e;e.hug=0;if(p===D.by&&D.t<2.1||p.slot===0&&p!==D.nx){e.tx=e.x;e.ty=e.y;e.run=0;e.jog=1;continue}e2Shape(E,p,p.side===D.s);e.run=0;e.jog=1;e.slow=1;if(p===D.nx){e.tx=D.x;e.ty=D.y;e.slow=D.nk==='gk'?1:0}}
 e2DeadCtl(E,D,dt);
 if(D.t>=D.T){for(const p of M.pl)if(p.e)p.e.slow=0;E.dead=null;e2Restart(D.nk,D.s,D.x,D.y)}}
/* the career: the man who is you, and nobody else moves him */
const e2MyMan=p=>{const C=e2CtlOf(p.side);return!!C&&C.lock!=null&&p.id===C.lock};
/* you can move while the ball is dead, whoever takes it. The one who takes it stands at the ball and aims; at a throw he may walk a few steps along the line.
   The rules hold for you too: ten yards from a free kick, your own half at a kick-off, outside the box at a penalty and at their goal kick */
function e2DeadCtl(E,D,dt){if(E.so)return;const k=D.k==='out'?'out':D.k;for(const sd of[0,1]){const C=e2CtlOf(sd);if(!C)continue;const press=D.pr&&D.pr[sd]||C.press;if(D.pr)D.pr[sd]=null;let me=null;
  if(C.lock!=null)me=M.pl.find(p=>p.side===sd&&p.id===C.lock&&!p.gone);
  else if(k==='out'||D.s!==sd){const ok=p=>p&&p.side===sd&&p.slot>0&&!p.gone&&!e2Locked(p),L=e2Team(sd).filter(ok).sort((p,q)=>e2h(p.e.x-D.x,p.e.y-D.y)-e2h(q.e.x-D.x,q.e.y-D.y));D.me=D.me||[];me=ok(D.me[sd])?D.me[sd]:ok(C.me)?C.me:L[0];if(press==='b'&&(D.s!==sd)&&L.length>1){const j=L.indexOf(me);me=L[j<0||j>3?0:(j+1)%Math.min(5,L.length)];D.mv&&(D.mv[sd]=null)}D.me[sd]=me}
  if(!me||me===D.taker)continue;C.press=null;
  if(C.me&&C.me!==me&&C.me.tag&&C.me.tag.t==='You')C.me.tag=null;if(!sd&&C.tagd&&C.tagd!==me&&C.tagd.tag&&C.tagd.tag.t==='You')C.tagd.tag=null;C.me=me;C.tagd=me;
  const own=D.s===sd,ask=C.lock!=null&&own&&k!=='out'&&k!=='pen'&&k!=='ko'&&k!=='corner';e2CtlLabels(ask?'mate':0,C);
  /* the career: ask the one who takes it for the ball. It holds until he has taken it */if(ask){if(press&&'abcslt'.includes(press[0]))e2Call(E,me,C,press);if(C.call)C.call.t=Math.max(C.call.t,E.t+1.2)}
  const e=me.e,m=e2h(C.jx,C.jy);D.mv=D.mv||[];if(!sd&&!(me.tag&&me.tag.mv&&me.tag.life>80))me.tag=k==='fk'&&own&&e2IsOff(E,me)?{t:'Offside',c:'#ff7b7b',life:260}:{t:'You',c:'#7fd3ff',life:400};
  if(e2Locked(me))continue;
  if(m>.15){D.mv[sd]=me;const ux=C.jx/m,uy=C.jy/m;e.tx=e.x+ux*6;e.ty=e.y+uy*6;e.run=e2Rn(C,m);e.jog=e2Jg(C,m);e.slow=0;if(me.pose==='rue'||me.pose==='point'||me.pose==='clap'||me.pose==='appeal')me.pose=null}
  else if(D.mv[sd]===me||C.lock!=null&&k!=='corner'&&k!=='ko'||k==='out'){e.tx=e.x;e.ty=e.y;e.run=0;e.jog=1}else continue;
  e.hug=0;me.yw=null;if(D.wall&&D.wall.includes(me))D.wall=D.wall.filter(p=>p!==me);
  if(k==='out')continue;/* the rules */const out=(R)=>{const d=e2h(e.x-D.x,e.y-D.y);if(d<R){const a=d>.05?Math.atan2(e.x-D.x,e.y-D.y):0;e.tx=D.x+Math.sin(a)*(R+.6);e.ty=D.y+Math.cos(a)*(R+.6)}else{/* how near the way he is going comes to it */const wx=e.tx-e.x,wy=e.ty-e.y,f=e2cl(((D.x-e.x)*wx+(D.y-e.y)*wy)/(wx*wx+wy*wy||1),0,1),q=e2h(e.x+wx*f-D.x,e.y+wy*f-D.y);/* he brakes in time */const vr=Math.max(0,-((e.x-D.x)*e.vx+(e.y-D.y)*e.vy)/d);if(q<R&&d<R+.4+vr*vr/11){/* along the edge */const a=Math.atan2(e.x-D.x,e.y-D.y),tx=Math.cos(a),ty=-Math.sin(a),v=(e.tx-e.x)*tx+(e.ty-e.y)*ty;e.tx=e.x+tx*v+Math.sin(a)*.05;e.ty=e.y+ty*v+Math.cos(a)*.05}}};
  if(k==='ko'){const sg=Math.sign(e2oy(sd)-52.5);if((e.ty-52.5)*sg<.6)e.ty=52.5+sg*.6;if(!own)out(9.3)}
  else if(k==='pen'){const g=e2gy(D.s),dr=e2dir(D.s);if((g-e.ty)*dr<17.4)e.ty=g-dr*17.4;out(9.15)}
  else if(k==='gkh'){if(!own&&(e.ty-e2oy(D.s))*e2dir(D.s)<17&&Math.abs(e.tx-34)<20.4)e.ty=e2oy(D.s)+e2dir(D.s)*17}
  else if(!own){if(k==='gk'){const g=e2oy(D.s),dr=e2dir(D.s);if((e.ty-g)*dr<17&&Math.abs(e.tx-34)<20.6){if((e.y-g)*dr>=16.4||Math.abs(e.x-34)<20.2)e.ty=g+dr*17.2;else e.tx=34+Math.sign(e.x-34)*20.8}}else out(k==='throw'?2:9.15)}
  e.tx=e2cl(e.tx,-2.5,70.5);e.ty=e2cl(e.ty,-2.5,107.5)}}
