/* ---------- duels, body against body ----------
   run: two men side by side at speed lean on each other. Every half second or so one of them puts his shoulder in, and strength decides, with balance
   (his dribbling) on the side of the man on the ball: he shrugs it off, stumbles and keeps it, or loses it. Steer into the shoulder and you put your weight behind it.
   shield: he has slowed down with a man close to him. He turns his back on him and holds the ball on the far side, for as long as he is strong enough. */
const e2Weight=(p,ball)=>{const a=e2At(p);return ball?a.phy*.65+a.dri*.35:a.phy*.75+a.def*.25+4*hasPS(P[p.id],'bru')};
/* how much a man you steer leans towards the other: 1 straight into him, -1 away */
function e2Into(p,q){const C=e2CtlOf(p.side);if(!C||C.me!==p)return .15;const m=e2h(C.jx,C.jy);if(m<.2)return 0;const dx=q.e.x-p.e.x,dy=q.e.y-p.e.y,d=e2h(dx,dy)||1;return(C.jx*dx+C.jy*dy)/(m*d)}
const e2Wobble=(p,dir,ms)=>{if(!p.pose||p.pose==='trap')setPose(p,'wobble',ms||620,dir||1)};
function e2Duel(E,dt){const o=E.own;let D=E.du;if(!o||!o.slot||E.dead||E.kick||E.so||o.e.skill||e2Locked(o)||o.pose==='stagger'){E.du=null;return}
 const CS=e2CtlOf(o.side),hold=!!(CS&&CS.me===o&&CS.slw)/* Shield is held down: LT, L2 */;const vo=e2h(o.e.vx,o.e.vy);let q=null,bd=hold?GP.body.shieldHold:2.7;for(const p of e2Team(1-o.side)){const kp=D&&D.q===p&&D.k==='shield';if(p.gone||!p.slot||(kp?e2Locked(p):e2Committed(p))||e2Idle(p)||p.e.rob>E.t||p.e.csl)continue;const d=e2h(p.e.x-o.e.x,p.e.y-o.e.y)-(D&&D.q===p?.25:0);if(d<bd){bd=d;q=p}}
 if(!q){E.du=null;return}
 const dx=q.e.x-o.e.x,dy=q.e.y-o.e.y,d=e2h(dx,dy)||.01,vq=e2h(q.e.vx,q.e.vy),fx=vo>.3?o.e.vx/vo:0,fy=vo>.3?o.e.vy/vo:0,along=dx*fx+dy*fy,same=vq>.3?(q.e.vx*fx+q.e.vy*fy)/vq:0,on=D&&D.o===o&&D.q===q;
 let k=null;if(hold&&vo<3.4&&!(E.t-(o.e.shT||-9)<1&&!(on&&D.k==='shield')))k='shield';else if(vo>2.3&&vq>2&&same>.55&&d<GP.body.shoulder+(on&&D.k==='run'?.25:0)&&Math.abs(along)<.85)k='run';else if(vo<(on&&D.k==='shield'?2.2:1.6)&&d<(on&&D.k==='shield'?GP.body.shieldKeep:GP.body.shieldNear)&&!(E.t-(o.e.shT||-9)<2.5&&!(on&&D.k==='shield')))k='shield';
 if(!k){E.du=null;return}
 if(!on||D.k!==k){D=E.du={k,o,q,t:0,nb:k==='run'?.22+Math.random()*.15:.35,n:0};if(k==='shield'){const w=e2Weight(o,1)-e2Weight(q);D.max=GP.body.shieldTime+GP.body.shieldStrong*e2cl((w+22)/44,0,1);D.hold=0;D.w=w;/* he has to get round him first */q.e.tk=Math.max(q.e.tk,.45)}}
 if(k==='run'||d<1.9)D.t+=dt;const ux=dx/d,uy=dy/d,C=e2CtlOf(o.side);
 if(k==='shield'){if(hold&&!D.hold){/* asked for, he gets his body in the way properly */D.hold=1;D.max+=GP.body.shieldAsk}/* round goes the ball, away from him */const f=o.e.lf||(o.e.lf=[-ux,-uy]),h=Math.atan2(f[0],f[1]),w=Math.atan2(-ux,-uy);let a=Math.atan2(Math.sin(w-h),Math.cos(w-h));a=e2cl(a,-7*dt,7*dt);f[0]=Math.sin(h+a);f[1]=Math.cos(h+a);
  if(D.t>D.max){/* too strong for him in the end: he leans him off the ball and gets a foot round him */o.e.shT=E.t;q.e.rnd=E.t+.9;q.e.tk=0;E.du=null;return}
  /* the man behind him leans in and gets an elbow back */
  if(D.t>D.nb&&d<1.05){D.nb=D.t+.5+Math.random()*.25;D.n++;const i=.32+.2*e2cl(-D.w/30,0,1),j=.32+.2*e2cl(D.w/30,0,1);o.e.loadX-=ux*i;o.e.loadY-=uy*i;q.e.loadX+=ux*j;q.e.loadY+=uy*j;o.e.vx-=ux*i*1.1;o.e.vy-=uy*i*1.1;q.e.vx+=ux*j*1.4;q.e.vy+=uy*j*1.4;if(M.ctl&&(M.ctl.me===o||M.ctl.me===q))vib(8)}
  return}
 /* shoulder to shoulder: both lose a little pace while it lasts */
 {const a=Math.exp(-dt*GP.body.drag),b=Math.exp(-dt*(along<0?0:.6));o.e.vx*=a;o.e.vy*=a;q.e.vx*=b;q.e.vy*=b}
 if(d<.84){const m=(.84-d)*.5*Math.min(1,dt*14);o.e.x-=ux*m;o.e.y-=uy*m;q.e.x+=ux*m;q.e.y+=uy*m}
 if(D.t<D.nb||d>1.2)return;D.nb=D.t+.42+Math.random()*.22;D.n++;
 const lx=-fy,ly=fx,sg=Math.sign(dx*lx+dy*ly)||1,sx=lx*sg,sy=ly*sg,/* from o towards q, square to the run */
  edge=e2cl((e2Weight(q)-e2Weight(o,1))/GP.body.strength,-.9,.9)+GP.body.lean*e2Into(q,o)-GP.body.lean*e2Into(o,q)+.12*e2Hard(q.side)-.10*e2Hard(o.side)+(o.pose==='wobble'?.3:0)/* already off balance */+(e2Hu(o)&&!e2Hu(q)?.17+/* the longer he runs with it, the heavier his legs */e2cl((E.t-(o.e.got||E.t)-1.5)*.07,0,.3):0),/* no dice: who is moving into whom, and who has the foot on that side on the ground when they meet */push0=e2cl(((q.e.vx*-sx+q.e.vy*-sy)-(o.e.vx*sx+o.e.vy*sy))*.16,-.38,.38),foot0=.17*(Math.cos(q.ph)-Math.cos(o.ph))*sg,r=edge+push0+foot0,hit=.35+.3*Math.min(1,Math.abs(r)),mine=M.ctl&&(M.ctl.me===o||M.ctl.me===q),side=-e2TackleSide(q,o);
 SFX.kick(.25);if(mine)vib(r>.3?22:10);
 if(r<-GP.body.bounceOff){/* he bounces off */q.e.vx+=sx*2.6;q.e.vy+=sy*2.6;q.e.vx*=.72;q.e.vy*=.72;q.e.loadX+=sx*.9;q.e.loadY+=sy*.9;setPose(q,'stagger',440,-side);q.e.beat=.45+.3*Math.random();q.e.tk=.9;tagP(o,'Strength');rt(M,o.side,o.slot,.03);E.du=null;return}
 o.e.loadX-=sx*hit*Math.max(.4,.6+r);o.e.loadY-=sy*hit*Math.max(.4,.6+r);q.e.loadX+=sx*hit*Math.max(.3,.6-r);q.e.loadY+=sy*hit*Math.max(.3,.6-r);
 if(r<.24)return;
 /* knocked out of his stride. With balance he stays on his feet with the ball a little further away, otherwise it is there to be won */
 const push=GP.body.shove+1.6*r;o.e.vx-=sx*push;o.e.vy-=sy*push;o.e.vx*=.84;o.e.vy*=.84;q.e.tk=Math.max(q.e.tk,.35);
 const bal=e2At(o).dri,limit=GP.body.lose+(bal-75)/110+(e2Hu(o)?.12:0);
 if(r<limit){e2Wobble(o,sg,620);if(e2Hu(o))o.e.ft={t:E.t,x:.18+.3*e2cl((86-bal)/36,0,1),ux:fx,uy:fy,T:.45};return}
 setPose(o,'stagger',460,side);o.e.rob=E.t+.45;E.scr=E.t+.5;E.own=null;E.lt=q;E.lts=q.side;E.tid++;E.chain=[];E.du=null;rt(M,q.side,q.slot,.07);rt(M,o.side,o.slot,-.03);psTag(q,'bru')||q.side===0&&tagP(q,'Won the duel');SFX.tackle();
 /* the ball goes the way the winner is running */const b=E.ball;b.vx=q.e.vx*.95+sx*.9;b.vy=q.e.vy*.95+sy*.9;b.vz=0}
const e2Shielding=(E,o,q)=>{const D=E.du;return!!D&&D.k==='shield'&&D.o===o&&D.q===q};
/* The simulation takes whole steps of 1/60 s but runs 1.4 times faster than the clock, so a picture falls between two steps:
   one or two of them per picture, and everybody jerked. e2Mark remembers the step before, e2Show places players and ball between
   the two for the picture (and for the replay's recording) and puts the true values back afterwards. */
function e2Mark(E){markFrame(E,M)}
function e2Show(E,on){showFrame(E,on,M)}
function e2Sync(E){syncFrame(E,M);/* men in a scene from the studio are drawn at the pace they have on the clock on the wall, the way the studio shows them */for(const p of M.pl)if(p.scn){p.vx*=E2C.SPD;p.vy*=E2C.SPD;p.drive=null;p.cut=0}}
function e2Anim(dt){tickFx(dt);if(M.ref&&M.ref.pose){M.ref.pt+=dt;if(M.ref.pt>=M.ref.pd)M.ref.pose=null}}
function e2RefMove(E,dt){const r=M.ref&&M.ref.e;if(!r)return;const b=E.ball;let tx,ty;if(M.ref.force){tx=M.ref.force[0]*68;ty=M.ref.force[1]*105}else{/* the side he follows from changes only when the play has really moved over */if(r.sd==null||b.x<27)r.sd=1;else if(b.x>41)r.sd=-1;tx=e2cl(b.x+r.sd*12,8,60);ty=e2cl(b.y+(E.lts?-9:9),10,95)}
 const dx=tx-r.x,dy=ty-r.y,d=e2h(dx,dy),v=d>2?Math.min(7,d*.8):0;let wx=d?dx/d*v:0,wy=d?dy/d*v:0;
 /* he is never in the way: he gives the ball, the players and the line of a pass room, and steps aside to the nearer side */
 if(!M.ref.force&&!E.dead){const off=(x,y,R,k)=>{let ax=r.x-x,ay=r.y-y,l=e2h(ax,ay);if(l>=R)return;if(l<.05){ax=1;ay=0;l=1}const q=(1-l/R)*k;wx+=ax/l*q;wy+=ay/l*q};off(b.x+b.vx*.35,b.y+b.vy*.35,8.5,9);for(const p of M.pl)if(!p.gone&&p.slot)off(p.e.x+p.e.vx*.3,p.e.y+p.e.vy*.3,3.8,11);const q=E.pass&&E.pass.live&&E.pass.to;const near=!q&&E.own?e2Team(E.own.side).filter(p=>p!==E.own&&p.slot&&!p.gone&&e2h(p.e.x-b.x,p.e.y-b.y)<24&&e2h(p.e.x-b.x,p.e.y-b.y)>4):[];for(const p of near){const lx=p.e.x-b.x,ly=p.e.y-b.y,L=lx*lx+ly*ly,u=e2cl(((r.x-b.x)*lx+(r.y-b.y)*ly)/L,0,1);off(b.x+lx*u,b.y+ly*u,2.4,4)}if(q){const lx=q.e.x-b.x,ly=q.e.y-b.y,L=lx*lx+ly*ly,u=L>1?e2cl(((r.x-b.x)*lx+(r.y-b.y)*ly)/L,0,1):0;off(b.x+lx*u,b.y+ly*u,4.5,8)}const l=e2h(wx,wy);if(l>7.4){wx*=7.4/l;wy*=7.4/l}}
 r.vx+=(wx-r.vx)*Math.min(1,dt*3);r.vy+=(wy-r.vy)*Math.min(1,dt*3);r.x+=r.vx*dt;r.y+=r.vy*dt}
