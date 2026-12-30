/* ---------- on the ball: little touches ahead, or the ball kept at the feet ---------- */
// Distances in metres, time in simulation seconds. More pace means a longer
// touch in open grass. A nearby opponent shortens the touch and shifts it away.
function e2Control(o,dri,sp,fx,fy){
 const e=o.e,tech=e2cl((dri-45)/50,0,1);
 const D=GP.dribble;let near=D.pressNear,side=0;
 for(const q of M.pl){
  if(q.gone||q.side===o.side)continue;
  const x=q.e.x-e.x,y=q.e.y-e.y,d=x*x+y*y;
  if(d<near*near){near=Math.sqrt(d);side=(x*fy-y*fx)/Math.max(.1,near)}
 }
 const pressure=e2cl((D.pressNear-near)/2.3,0,1),space=1-pressure;
 const sprint=e2cl((sp-3)/4,0,1)*space;
 const lead=.4+.22*(1-tech)+.44*sprint-.09*pressure;
 const interval=.27+.13*sprint+.085*(1-tech)-.095*pressure;
 return {lead,interval,tech,pressure,away:-side*pressure*(D.away+D.awayTech*tech)};
}
// Signed weight selects the boot. Record it with the player, never infer a
// new contact from render time during slow motion.
/* he wants to go somewhere else than he is going, at speed: one big, clear touch into the new direction */
function e2Effort(E,o,sp,fx,fy){const e=o.e,d=e.dd;if(e.eff&&(E.t<e.eff.t||E.t-e.eff.t>.72||E.t-e.eff.t>.42&&(!d||e.vx*d[0]+e.vy*d[1]>.8)))e.eff=null;if(!e.eff&&d&&sp>2.4&&d[0]*fx+d[1]*fy<GP.dribble.cut&&!(E.t-(e.effT??-9)<GP.dribble.cutPause)){const l=d[0]*fy-d[1]*fx;/* towards his left: the right boot brings it across */{const h0=Math.atan2(fx,fy),h1=Math.atan2(d[0],d[1]);let a=Math.atan2(Math.sin(h1-h0),Math.cos(h1-h0));/* right round: past the boot it lies at, never between his legs */if(Math.abs(a)>2.6)a=Math.abs(a)*(e.oc&&e.oc.q?-Math.sign(e.oc.q):l>0?1:-1);e.eff={t:E.t,s:l>0?1:-1,h0,a,w:Math.sign(a)||1}}e.effT=E.t}return e.eff}
const E2_TAP=.36;/* how far into its swing the boot meets the ball */
function e2Carry(E,o,dt,sp,fx,fy,control){
 const b=E.ball,e=o.e,{lead,interval,tech,pressure,away}=control;
 const dx=b.x-e.x,dy=b.y-e.y,along=dx*fx+dy*fy,across=dx*fy-dy*fx;
 const gap=Math.hypot(dx,dy),rel=(b.vx-e.vx)*fx+(b.vy-e.vy)*fy;
 const age=E.t-(e.tapAt??-1);
 /* it has run away from him: the grass takes the speed out of it until he is there, or he would follow it at the same pace for ever */
 if(gap>.92&&b.z<.18){const v=e2h(b.vx,b.vy),to=Math.max(.8,sp-2.8);if(v>to){const q=Math.max(to,v-9*dt)/v;b.vx*=q;b.vy*=q}}
 /* a touch belongs to a step: the boot that is swinging through takes it, when enough time has passed since the last one. In a sharp turn he does not
    wait, he drags the ball round with the next foot whatever the beat */
 const bt=o.ph/Math.PI-E2_TAP+.03,beat=Math.floor(bt),step=bt-beat<.32&&beat!==e.beat0,eff=e2Effort(E,o,sp,fx,fy);
 const side=(step?beat:beat+1)&1?-1:1,due=step&&age>=interval*.72||age>=Math.max(.42,interval*1.55)||eff&&age>=.16;
 if(due&&gap<.81&&along>-.29&&rel<.6&&b.z<.18){
  const reach=lead+.5*sp*dt;
  const push=e2cl((reach-along)/interval+.5*(E2C.FR+.007*sp*sp)*interval,-.85,2.4);
  const target=away+side*(.06-.025*pressure);
  const lateral=e2cl((target-across)/interval,-1.7,1.7)+e2rn()*(.34-.28*tech);
  const vx=e.dd?e.dd[0]:fx,vy=e.dd?e.dd[1]:fy;
  b.vx=vx*(sp+push)+fy*lateral;b.vy=vy*(sp+push)-fx*lateral;b.vz=0;
  e.beat0=beat;e.tapAt=E.t;e.boot=side;o.tap=side*(eff?1.9:1);if(eff&&o.pose==null)e.effB=side;
  /* push it on with the inside of the foot, or flick it on with the outside: skilled dribblers use the outside more */
  o.surf=lateral*side>.25||(tech>.55&&Math.random()<.18+.3*tech)?-1:1;
 }else if(age<.15){
  o.tap=e.boot*(1-age/.15)**2;
 }else if(gap<1&&along>0&&rel<.8&&b.z<.18){
  /* the boot is on its way before the touch, so it is there when the ball leaves */const n=(bt-beat-.7)/.3;if(n>0&&age>=interval*.72-.09)o.tap=side*e2cl(n*n*(3-2*n),0,1);
 }
}
/* The ball is led to a spot at his feet, never moved there. Sideways and from behind it can only gain on him as fast as a foot drags it, and a ball that
   has run on ahead of him slows down until he is there: it never comes rolling back by itself */
function e2Lead(b,e,tx,ty,k,cap,dt){/* seen from the player: his own speed is in b.vx, b.vy and is added by e2Ball */const w=(1-Math.exp(-dt*k))/dt;let vx=(tx-b.x)*w,vy=(ty-b.y)*w;const r=e2h(vx,vy);if(r>cap){vx*=cap/r;vy*=cap/r}
 const sp=e2h(e.vx,e.vy);if(sp>1.2){const fx=e.vx/sp,fy=e.vy/sp,a=(b.x-e.x)*fx+(b.y-e.y)*fy,v=vx*fx+vy*fy,lo=-.6*sp;if(a>.9&&v<lo){vx+=fx*(lo-v);vy+=fy*(lo-v)}}
 // Foot guidance is an impulse. The ball integrator alone advances position.
 b.vx=e.vx+vx;b.vy=e.vy+vy;b.w=e2h(b.vx,b.vy)}
const e2Near=(E,o,d)=>e2h(E.ball.x-o.e.x,E.ball.y-o.e.y)<d;
function e2SkillBall(E,o,dt){
 const b=E.ball,e=o.e,m=e.skill,u=e2cl((E.t-m.t)/skTime(m),0,1);
 const wave=Math.sin(Math.PI*u),s=m.side;
 let front=.39,across=0;
 switch(m.k){
  case 'drag':front-=.35*wave;across=s*.29*u;break;
  case 'roul':front-=.48*wave;across=s*.3*Math.sin(2*Math.PI*u);break;
  case 'cro':across=s*.27*Math.cos(Math.PI*u);break;
  case 'elas':across=-s*.24*Math.sin(2*Math.PI*u);break;
  case 'step':front+=.06*wave;break;
  case 'body':across=s*.12*u;break;
  default:front+=.16*wave;
 }
 e2Lead(b,e,e.x+front*m.fx+across*m.fy,e.y+front*m.fy-across*m.fx,21,5.5,dt);
 b.z=b.vz=0;
}
// Ground contact is resolved once per simulation tick, independent of rendering.
function e2StrikeStep(E,dt){advanceStrike(E,dt,e2Locked,e2Near,e2Launch)}
function e2RollingTouch(E,o,oc,hit,sp,gait,gx,gy,ld,control,hold,dt){
 rollingTouch(E,o,oc,hit,sp,gait,gx,gy,ld,control,hold,E2GR[M.wx]||E2GR.dry,dt,GP)
}
function e2Dribble(E,dt){
 const o=E.own,e=o.e,b=E.ball,sp=e2h(e.vx,e.vy),D=GP.dribble;
 if(E.dead&&E.dead.gkh)return;
 // The ball falls in world space. Keep the receiver underneath, without
 // allowing a ground touch, a skill or a kick while it is still high.
 if(e2Cushion(E)){
  if(e2h(b.x-e.x,b.y-e.y)>1.35){E.own=null;E.cushion=null;return}
  b.vx=e.vx+(e.x-b.x)*2;b.vy=e.vy+(e.y-b.y)*2;
  return
 }
 /* pulled up: the ball stays in front of him, the way he came */const du=E.du&&E.du.k==='shield'&&E.du.o===o,lf=du||!e.dd&&e2Hu(o)?e.lf:null;if(du&&lf&&sp<=2.2){e2Lead(b,e,e.x+lf[0]*D.shield,e.y+lf[1]*D.shield,11,4,dt);b.vz=0;b.z=0;if(!e2Hu(o)||!e.dd)return;e.tx=e.x+e.dd[0]*6;e.ty=e.y+e.dd[1]*6;return}
 const fx=sp>.5?e.vx/sp:(e.dd?e.dd[0]:lf?lf[0]:0),fy=sp>.5?e.vy/sp:(e.dd?e.dd[1]:lf?lf[1]:e2dir(o.side));if(sp>.5)(e.lf||(e.lf=[0,0])).splice(0,2,fx,fy);
 const x=e.x+fx*.42,y=e.y+fy*.42;
 if(e2h(b.x-x,b.y-y)>D.tapOut||b.z>1.2){E.own=null;return}
 if(E.kick&&E.kick.by===o&&/^(corner|fk|pen|gk)$/.test(E.rsK||'')){/* it lies still by the flag until he strikes it, or it would roll out */b.vx=b.vy=0;return}
 if(E.kick&&E.kick.by===o){/* the ball is a stride away: he gets to it first, with the leg drawn back */const k=E.kick;if(!E.dead&&o.slot&&!k.throw&&!e2Near(E,o,1.05)&&(k.wt=(k.wt||0)+dt)<.4){k.t=Math.max(k.t,.07);if(o.pose==='kick'&&o.kickTo)o.pt=Math.min(o.pt,Math.max(0,(o.kickTo.hit||105)-k.t*1000));e.tx=b.x;e.ty=b.y;e.run=1;e.jog=0;return}
  if(!e2Near(E,o,1.05))return;
  e2Lead(b,e,x,y,19,5.5,dt);return}
 if(e.skill){e2SkillBall(E,o,dt);return}
 const control=e2Control(o,e2At(o).dri,sp,fx,fy);
 const mine=e2Hu(o);if(mine||o.slot&&sp>=1.4){/* everybody leads the ball the same way, steered or not. The beat of the touch: the boot swinging through is far enough forward when a third of its step is done (E2_TAP). There the ball is nearest, and from there it runs on: quicker than he is, slowed by the grass, until he has caught up with it again.
     In space and at speed he touches it every other step, always with the same boot; in tight places at every step */const bt=o.ph/Math.PI-E2_TAP,bn=Math.floor(bt),gait=e2cl((sp-1.6)/5,0,1);let oc=e.oc,hit=0;if(oc&&!(E.t-oc.at<.06)){/* he stood still, or lost it and won it back: nothing left of the old touch */oc=e.oc=null}
  if(!oc||bn-oc.b>=oc.n||bn<oc.b){hit=1;const n=sp>D.twoSpeed&&control.pressure<.35&&!e.eff&&!e.ft&&!(e.dd&&e.dd[0]*fx+e.dd[1]*fy<.97)?2:1;oc=e.oc={u:oc?oc.u:null,tk:oc?oc.tk:null,f:oc?oc.f:1,sf:oc?oc.sf:1,k:oc?oc.k:0,b:bn,n,A:(D.touch+(n>1?D.touchTwo:D.touchStep)*gait)*(D.touchPoor-D.touchTech*control.tech)*(1-D.touchPress*control.pressure),s:bn&1?-1:1,looseAt:oc?.looseAt,last:-1};e.tapAt=E.t;e.boot=oc.s;
   // Miscontrol follows physical load rather than a lottery at each step.
   const load=.34*gait+.36*control.pressure+.32*Math.abs(o.cut||0)+.22*Math.max(0,o.drive||0)-.36*control.tech;
   if(gait>.25&&load>D.heavy){oc.n=1;oc.A=D.heavyMin+D.heavyAdd*e2cl((load-D.heavy)/.45,0,1)}}
  let ld=D.front+D.frontRun*gait,gx=fx,gy=fy,big=0;
  /* Between two touches the ball rolls straight on, where the last one sent it; it does not follow him round like something on a string (oc.u: that line).
     In a curve he touches it at every step, and each touch sends it to where he will be at the next one */
  {const hd=Math.atan2(fx,fy),wr=a=>Math.atan2(Math.sin(a),Math.cos(a)),st=e.dd?wr(Math.atan2(e.dd[0],e.dd[1])-hd):0;
   e.om=(e.om||0)+((e.hd0==null||E.t-(e.hdT||0)>.06?0:e2cl(wr(hd-e.hd0)/dt,-6,6))-(e.om||0))*(1-Math.exp(-dt*14));e.hd0=hd;e.hdT=E.t;
   if(hit){const T=e2cl(oc.n*Math.PI/Math.max(4,2*Math.PI*sp/strideLength(sp,o.drive,o.cut)),.12,.5),tn=Math.sign(st)===Math.sign(e.om)||Math.abs(st)<.08?e.om*T:e.om*T*.5,a=e2cl(Math.abs(tn)<Math.abs(st)*.35?st*.35:tn,-1.1,1.1),X=e.x+sp*T*Math.sin(hd+a*.5)+ld*Math.sin(hd+a)-b.x,Y=e.y+sp*T*Math.cos(hd+a*.5)+ld*Math.cos(hd+a)-b.y,l=e2h(X,Y)||1,o0=oc.u?wr(Math.atan2(X,Y)-Math.atan2(oc.u[0],oc.u[1])):0;
    oc.u=[X/l,Y/l];if(Math.abs(o0)>.10){/* with the inside, or with the outside of the boot */oc.f=oc.s;oc.sf=o0*oc.s>0?-1:1;oc.k=e2cl(Math.abs(o0)*2,.3,1);oc.tk=E.t}}
   else if(oc.n>1&&bn===oc.b&&Math.abs(st)>.2)/* he had pushed it on for two steps, but wants to go somewhere else: he gets to it at the next one */oc.n=1;
   if(oc.tk!=null&&E.t-oc.tk<.14){o.tap=oc.f*(1.05+.65*oc.k*(1-Math.pow((E.t-oc.tk)/.14,2)));o.surf=oc.sf}}
  /* a sharp turn: he reaches out and takes the ball with him, ahead of his own body */
  let F=e2Effort(E,o,sp,fx,fy);/* as soon as the ball is on its new way the foot has done its work */const F1=F?.09+.07+.06*Math.abs(F.a):0;if(F&&E.t-F.t>F1+.05)F=null;if(F&&e.dd){if(!F.f){F.f=Math.floor(o.ph/Math.PI)&1?-1:1;F.sf=F.f===F.s?1:-1}const u=e2cl((E.t-F.t)/(F1+.05),0,1),k=e2cl(Math.min(u/.35,(1-u)/.2),0,1);big=F.f*k;{/* it goes round him in an arc, at the pace of a foot that takes it along */const q=e2cl((E.t-F.t-.09)/(F1-.09),0,1),h=F.h0+F.a*q*q*(3-2*q);gx=Math.sin(h);gy=Math.cos(h);oc.u=[gx,gy];/* right round: he drags it back past his standing foot, close to him */ld*=1-.5*Math.sin(Math.PI*q)*e2cl((Math.abs(F.a)-1.2)/1.4,0,1)}ld+=(.10+.10*(1-control.tech))*k}
  /* the first touch: how far it gets away from him depends on how good he is and how hard it came. He has it back when the touch is over */
  const T=e.ft;if(T){const u=(E.t-T.t)/T.T;if(u>=1||u<0)e.ft=null;else{const k=Math.sin(Math.PI*Math.pow(u,.6)),d=.7*(1-u);gx+=(T.ux-gx)*d;gy+=(T.uy-gy)*d;const l=e2h(gx,gy)||1;gx/=l;gy/=l;ld+=T.x*k}}
  e2RollingTouch(E,o,oc,hit,sp,gait,gx,gy,ld,control,!!(F||e.ft||sp<1.6),dt);
  if(!E.own)return;
  if(sp>1.4&&hit){if(!o.tap)o.tap=oc.s;if(mine&&o.side===0&&sp>2.2&&!(M.speed>1))SFX.touch()}if(Math.abs(big)>.1){o.tap=Math.sign(big)*(1.05+Math.abs(big)*.95);o.surf=e.eff?e.eff.sf||1:1}}
 else if(sp<1.4){
  e2Lead(b,e,x+fy*control.away,y-fx*control.away,D.still+D.stillTech*control.tech,3.2,dt);
  b.vz=0;b.z=0;
  if(Math.abs(control.away)>.05)o.tap=Math.sign(control.away)*.65;
 }else e2Carry(E,o,dt,sp,fx,fy,control);
 const ah=e2h(b.x-e.x,b.y-e.y);
 if(ah>1.1||!e.dd){e.tx=b.x+b.vx*.25;e.ty=b.y+b.vy*.25}
 else{e.tx=e.x+e.dd[0]*6;e.ty=e.y+e.dd[1]*6}
}
