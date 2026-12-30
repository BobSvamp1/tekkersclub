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
/* the way his body faces while he leads the ball. He knows where he is going: the shoulders come round while his legs are still braking, and a big turn goes
   over the side the ball is on (e.oc.way). The drawing turns him to it */
function e2Look(E,o,sp,fx,fy,dt){const e=o.e,d=e.dd,wr=a=>Math.atan2(Math.sin(a),Math.cos(a)),c=e.oc;let to=Math.atan2(fx,fy);
 if(d&&sp<6.5){let a=wr(Math.atan2(d[0],d[1])-to);if(Math.abs(a)>2.4&&c&&c.way)a=Math.abs(a)*c.way;to+=a*e2cl((6.5-sp)/2.6,.25,1)}
 /* the ball lies out to his side: his hips come round towards it, or no leg gets there */if(c&&E.own===o&&!e.skill&&sp<6.5){const X=E.ball.x-e.x,Y=E.ball.y-e.y,a=wr(Math.atan2(X,Y)-to),m=1.0;if(Math.abs(a)>m)to+=Math.sign(a)*(Math.abs(a)-m)*e2cl((e2h(X,Y)-.42)/.2,0,1)}
 if(e.look==null||E.t-(e.lookT??-9)>.06||E.t<e.lookT){e.look=to;e.lookV=0}
 let a=wr(to-e.look);if(Math.abs(a)>2.4&&c&&c.way&&Math.sign(a)!==c.way)a+=c.way*2*Math.PI;
 const top=8.5;/* rad a second: as fast as a man turns */e.lookV+=e2cl(e2cl(a*18+(e.wr||0)*.8,-top,top)-e.lookV,-90*dt,90*dt);e.look=wr(e.look+(Math.abs(e.lookV*dt)>Math.abs(a)?a:e.lookV*dt));e.lookT=E.t;o.look=e.look}
/* The ball is led to a spot at his feet, never moved there. Sideways and from behind it can only gain on him as fast as a foot drags it, and a ball that
   has run on ahead of him slows down until he is there: it never comes rolling back by itself */
function e2Lead(b,e,tx,ty,k,cap,dt){/* seen from the player: his own speed is in b.vx, b.vy and is added by e2Ball */const w=(1-Math.exp(-dt*k))/dt;let vx=(tx-b.x)*w,vy=(ty-b.y)*w;const r=e2h(vx,vy);if(r>cap){vx*=cap/r;vy*=cap/r}
 const sp=e2h(e.vx,e.vy);if(sp>1.2){const fx=e.vx/sp,fy=e.vy/sp,a=(b.x-e.x)*fx+(b.y-e.y)*fy,v=vx*fx+vy*fy,lo=-.6*sp;if(a>.9&&v<lo){vx+=fx*(lo-v);vy+=fy*(lo-v)}}
 // Foot guidance is an impulse. The ball integrator alone advances position.
 b.vx=e.vx+vx;b.vy=e.vy+vy;b.w=e2h(b.vx,b.vy)}
const e2Near=(E,o,d)=>e2h(E.ball.x-o.e.x,E.ball.y-o.e.y)<d;
/* a trick: what the boots do is in src/match/gameplay/Skills.mjs */
function e2SkillBall(E,o,dt,env){
 const e=o.e,k=e.skill,m=skillMove(k.k);
 /* he starts it when the ball is where a boot gets to it: until then he runs on with it as always */
 if(k.wait){const b=E.ball,X=b.x-e.x,Y=b.y-e.y,d=e2h(X,Y),f=X*Math.sin(k.h0)+Y*Math.cos(k.h0);if(d<.80&&f>.12&&!(e.oc&&e.oc.act)||E.t-k.t0>.30){k.wait=0;k.t=E.t;k.v0=e2h(e.vx,e.vy);e.oc=null}else return false}
 const C=e2CtlOf(o.side),mine=C&&C.me===o,j=mine?e2h(C.jx,C.jy):0;
 if(!m.free||E.t-k.t<m.out-.06)k.exit=k.ang!=null?k.ang:skillExit(k.k,k.side,j>.3?Math.atan2(Math.sin(Math.atan2(C.jx,C.jy)-k.h0),Math.cos(Math.atan2(C.jx,C.jy)-k.h0)):null);
 e.wr=0;k.wish=skillWish(E,o,m,k,E.t-k.t);
 const r=skillStep(E,o,env,dt,GP);if(r<0){e.skill=null;e.oc=null;return false}
 const u=(E.t-k.t)/m.out,h=skillFace(m,k,E.t-k.t);e.look=Math.atan2(Math.sin(h),Math.cos(h));e.lookV=0;e.lookT=E.t;o.look=e.look;
 /* the shoulder goes down the way he pretends to go */if(m.lean)o.dip=-m.lean*k.side*Math.sin(Math.PI*e2cl(u*1.12,0,1));
 if(k.hit===E.t){e.tapAt=E.t;e.boot=k.last.s;if(e2Hu(o)&&o.side===0&&!(M.speed>1))SFX.touch()}
 return true;
}
// Ground contact is resolved once per simulation tick, independent of rendering.
function e2StrikeStep(E,dt){advanceStrike(E,dt,e2Locked,e2Near,e2Launch)}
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
 /* pulled up: the ball stays in front of him, the way he came */const du=E.du&&E.du.k==='shield'&&E.du.o===o,lf=du||!e.dd&&e2Hu(o)?e.lf:null;if(du&&lf&&sp<=(E.du.hold?3.6:2.6)){/* his back to the man, the ball on the far side of him, under the sole or the inside of the boot. Where the stick goes he goes, slowly, still turned away */
  e.skill=null;const d0=e.dd;e.dd=null;e2Look(E,o,sp,lf[0],lf[1],dt);e.dd=d0;
  const hit=ballContact(E,o,{sp,gait:0,control:e2Control(o,e2At(o).dri,sp,lf[0],lf[1]),want:null,home:lf,surface:E2GR[M.wx]||E2GR.dry,load:0,first:null},dt,GP);if(!E.own)return;
  if(hit)e.tapAt=E.t;b.vz=0;b.z=0;if(!e2Hu(o)||!d0){const D2=GP.dribble.front;e.tx=b.x-lf[0]*D2;e.ty=b.y-lf[1]*D2;return}e.tx=e.x+d0[0]*6;e.ty=e.y+d0[1]*6;return}
 const fx=sp>.5?e.vx/sp:(e.dd?e.dd[0]:lf?lf[0]:0),fy=sp>.5?e.vy/sp:(e.dd?e.dd[1]:lf?lf[1]:e2dir(o.side));if(sp>.5)(e.lf||(e.lf=[0,0])).splice(0,2,fx,fy);
 const x=e.x+fx*.42,y=e.y+fy*.42;
 if(e2h(b.x-x,b.y-y)>3.4||b.z>1.2){E.own=null;return}
 if(E.kick&&E.kick.by===o&&/^(corner|fk|pen|gk)$/.test(E.rsK||'')){/* it lies still by the flag until he strikes it, or it would roll out */b.vx=b.vy=0;return}
 if(E.kick&&E.kick.by===o){/* the ball is a stride away: he gets to it first, with the leg drawn back */const k=E.kick;if(!E.dead&&o.slot&&!k.throw&&!e2Near(E,o,1.05)&&(k.wt=(k.wt||0)+dt)<.4){k.t=Math.max(k.t,.07);if(o.pose==='kick'&&o.kickTo)o.pt=Math.min(o.pt,Math.max(0,(o.kickTo.hit||105)-k.t*1000));e.tx=b.x;e.ty=b.y;e.run=1;e.jog=0;return}
  if(!e2Near(E,o,1.05))return;
  e2Lead(b,e,x,y,19,5.5,dt);return}
 if(e.skill&&e2SkillBall(E,o,dt,{surface:E2GR[M.wx]||E2GR.dry}))return;
 const control=e2Control(o,e2At(o).dri,sp,fx,fy);
 e2Look(E,o,sp,fx,fy,dt);
 /* the way he wants to go. Without one he stops with the ball in front of him, the way he came. The first touch comes on top: how far it gets away from him */
 const going=!e.dd&&!e2Hu(o)&&sp>1,/* the computer has not made up its mind yet: he goes on the way he runs */want=going?[fx,fy]:e.dd&&(!e2Hu(o)||e2h(e.dd[0],e.dd[1])>.1)?e.dd:null,gait=e2cl((sp-1.6)/5,0,1),T=e.ft;if(T&&!(E.t-T.t<T.T))e.ft=null;
 const home=want||e.lf||[fx,fy],load=.34*gait+.36*control.pressure+.32*Math.abs(o.cut||0)+.22*Math.max(0,o.drive||0)-.36*control.tech;
 const hit=ballContact(E,o,{sp,gait,control,want,home,surface:E2GR[M.wx]||E2GR.dry,load,first:T&&!T.used?T:null},dt,GP);
 if(!E.own)return;
 if(hit){if(T)T.used=1;e.tapAt=E.t;e.boot=hit.s;if(sp>2.2&&e2Hu(o)&&o.side===0&&!(M.speed>1))SFX.touch()}
 const ah=e2h(b.x-e.x,b.y-e.y);
 /* it has run away from him: after it. Standing with nowhere to go he keeps it in front of him */
 if(ah>1.1||going){e.tx=b.x+b.vx*.25;e.ty=b.y+b.vy*.25}
 else if(!e.dd){const h=e.lf||[fx,fy];if(e2h(b.vx,b.vy)<1.5){e.tx=b.x-h[0]*D.front;e.ty=b.y-h[1]*D.front}}
 else{e.tx=e.x+e.dd[0]*6;e.ty=e.y+e.dd[1]*6}
}
