import { matchLength, matchClamp } from '../core/Math.mjs';
import { strideLength } from '../animation/Locomotion.mjs';
import { steerVelocity } from '../physics/PlayerPhysics.mjs';
import { gameplayDefaults } from '../core/Tuning.mjs';
/* The ball at a man's feet is moved by his boots and by nothing else. Between two touches it rolls on the grass like any other ball.
   For every touch there is a plan (e.oc): which boot, at which moment, and which way the ball is to go. The plan is made as soon as the touch
   before it is over, so the leg knows where to be and when, and the drawing follows the same plan (p.tap, p.surf, p.tcx, p.tcy, p.tcn).
   If the thumb asks for something else the plan is made anew, and the next boot that can get there takes the ball. */
/* how long before the touch the leg sets out for the ball, seconds */
const TOUCH_SWING=.17;
const wrapTurn=a=>Math.atan2(Math.sin(a),Math.cos(a));
const easeTouch=v=>v<=0?0:v>=1?1:v*v*(3-2*v);
/* where in its step the boot meets the ball: at a walk well into the step, at a run early, while the other boot still carries him or has just left the grass */
export function contactPhase(gait){return .28-.30*gait}
/* where he will be in T seconds if the stick goes on as it does (e.wr: how fast it is being turned), by the very rule that moves him */
export function foreseeRunner(e,T){
 let x=e.x,y=e.y,v=[e.vx,e.vy];const n=Math.max(1,Math.ceil(T/.05)),h=T/n,wr=e.wr||0;let w=e.want;
 for(let i=0;i<n;i++){if(w&&wr){const a=wr*h,k=Math.cos(a),q=Math.sin(a);w=[w[0]*k+w[1]*q,w[1]*k-w[0]*q]}if(w&&e.lim)v=steerVelocity(v[0],v[1],w[0],w[1],e.lim,h);x+=v[0]*h;y+=v[1]*h}
 return {x,y,vx:v[0],vy:v[1]};
}
/* the way his body will face in T seconds: it takes time to come round (e2Look) */
export function foreseeLook(e,c,face,T){
 if(e.look==null)return face;
 let a=wrapTurn(face-e.look);if(Math.abs(a)>2.4&&c.way)a=c.way*Math.abs(a);
 return e.look+Math.sign(a)*Math.min(Math.abs(a),Math.max(0,T-.03)*7.5);
}
/* How hard a place is for a boot, from what a hip and a knee allow. f: metres in front of him, l: metres to his left, s: 1 the left boot, -1 the right.
   0 is easy, 1 a stretch, above that a leg cannot do it: across the leg he stands on, behind him, too far out */
export function legStrain(s,f,l){
 const out=l*s,cross=Math.max(0,-out-(.03+.13*matchClamp((f-.2)/.3,0,1)))/.11,wide=Math.max(0,out-.40)/.16,back=Math.max(0,.10-f)/.16,far=Math.max(0,matchLength(f,l)-.88)/.14;
 return cross+wide+back+far;
}
/* The first moment a boot can be at the ball. Every step has a boot in the air; it can be sent to the ball for most of the time it is off the ground,
   and he can quicken his step, but only so much. strain(s,t): how hard the ball will lie for that boot by then. An easy touch a step later is better than an impossible one now */
export function nextBoot(W,rate,after,rush,strain=null,best0=.2,from=-9){
 const top=Math.max(rate,3.2)*rush,base=Math.floor(W+.12);let best=null;
 for(let j=0;j<6;j++){
  const k=base+j,lo=Math.max(W,k-.12),hi=k+.44;/* this step is over before he wants it */if(k<from||lo>hi||W+after*rate*.65>hi)continue;
  let t=Math.max(after,(lo-W)/top);const go=W+t*Math.max(rate,2.6),at=Math.min(hi,Math.max(lo,Math.min(go,k+best0)));
  t=Math.max(t,(at-W)/top);const s=k&1?-1:1,q=strain?strain(s,t):0,cost=t+.16*Math.min(q,1)+Math.max(0,q-1)*.45;
  if(!best||cost<best.cost-1e-9)best={k,at,t,s,cost,strain:q};
 }
 return best;
}
/* The speed the ball has to leave the boot with to be in the right place at the next touch */
export function aimTouch(E,o,c,env,T,dt,Tune=gameplayDefaults()){
 const b=E.ball,e=o.e,D=Tune.dribble,{sp,gait,control,want,home,surface}=env;
 /* he is stopping: it goes to where he will stand */if(!want&&e.lim)T=Math.max(T,sp/e.lim[1]);
 const P=foreseeRunner(e,T),v2=matchLength(P.vx,P.vy);
 const face=want?Math.atan2(want[0],want[1])+(e.wr||0)*T:Math.atan2(home[0],home[1]);
 const now=Math.atan2(b.x-e.x,b.y-e.y),gap=matchLength(b.x-e.x,b.y-e.y);
 /* where he is really going at the next touch: on the way round he is not there yet */
 let head=v2>1?Math.atan2(P.vx,P.vy):face;const left=wrapTurn(face-head);if(want&&Math.abs(left)<D.around*Math.PI/180)head+=left*.45;else if(want)head=face;
 let turn=wrapTurn(head-now),most=D.around*Math.PI/180,part=0;
 /* right round is more than one touch: past the boot that has it, never between his legs */
 if(gap>.12&&Math.abs(turn)>most){if(c.way==null)c.way=Math.abs(turn)>2.5?(c.s>0?1:-1):Math.sign(turn);turn=c.way*most;part=1}else if(!part)c.way=null;
 let lead=D.front+D.frontRun*gait;
 if(part)lead=Math.max(.40,D.front*.92);else if(want)lead+=-.065*gait+c.A*.14+Math.max(0,c.A-.32)*.85+(c.x||0);else lead+=(c.x||0)*.7;
 const a=part?now+turn:head,sx=Math.sin(a),sy=Math.cos(a),side=part?0:c.s2*(.045+.055*gait)*(want?1:0)+control.away*.45;
 let X=P.x+sx*lead+sy*side,Y=P.y+sy*lead-sx*side,vx=0,vy=0;
 /* to a place where the next boot can take it, as his body will face then */
 if(want||sp>1){const h=foreseeLook(e,c,face,T),hs=Math.sin(h),hc=Math.cos(h),x=X-P.x,y=Y-P.y,f=Math.max(.34,x*hs+y*hc),l=c.s2*matchClamp((x*hc-y*hs)*c.s2,-.04,.30);X=P.x+hs*f+hc*l;Y=P.y+hc*f-hs*l}
 const shoot=()=>{const dx=X-b.x,dy=Y-b.y,d=matchLength(dx,dy);if(d<1e-6){vx=vy=0;return}
  const drag=surface.fr+Tune.ball.rollDrag*sp*sp;/* the ball rolls this step too, after he has moved */const U=T+dt;let v=d/U+.5*drag*U;
  /* it is to lie still there, not to roll past */if(!want&&sp<.8)v=Math.min(v,Math.sqrt(2*surface.fr*d));
  vx=dx/d*v;vy=dy/d*v};
 shoot();
 /* halfway there: it may not run into the leg he stands on */
 {const M2=foreseeRunner(e,T*.5),mx=b.x+vx*T*.5-M2.x,my=b.y+vy*T*.5-M2.y,m=matchLength(mx,my);
  if(m<D.clear&&(part||gap>D.clear)){const px=Math.cos(now),py=-Math.sin(now),s=Math.sign(mx*px+my*py)||c.way||c.s,q=(D.clear-m)*1.7;X+=px*s*q;Y+=py*s*q;shoot()}}
 const dx=vx-e.vx,dy=vy-e.vy,dv=matchLength(dx,dy),limit=part||c.hurry?D.hold:D.catchUp;
 if(dv>limit){vx=e.vx+dx*limit/dv;vy=e.vy+dy*limit/dv}
 /* and never so hard that he has to run after it */{const v=matchLength(vx,vy),m=Math.max((e.vx*vx+e.vy*vy)/(v||1),Math.max(matchLength(P.x-e.x,P.y-e.y)/T,v2*.7)*(c.calm??1))+D.over*(.5+.5*(c.calm??1));if(v>m){vx*=m/v;vy*=m/v}}
 return {vx,vy,head:a,part};
}
/* the boot and the side of it, from the way the ball is sent and the way he is facing. 1 inside, -1 outside, 2 the laces, 3 the sole */
export function bootSide(s,n,facing,slow){
 const r=wrapTurn(n-facing),a=Math.abs(r);
 if(a>2.65||slow&&a>1.9)return 3;
 if(a<.42)return 2;
 return r*s<0?1:-1;
}
/* the side he can really use: when that side of the boot would have to go where his leg does not reach, he puts the sole on top of the ball and drags it. x, y: the ball, seen from him */
export function easySide(s,n,facing,slow,x,y){
 const side=bootSide(s,n,facing,slow);if(side===3)return 3;
 const hs=Math.sin(facing),hc=Math.cos(facing),at=(X,Y)=>legStrain(s,X*hs+Y*hc,X*hc-Y*hs);
 const own=at(x,y),far=at(x-Math.sin(n)*.19,y-Math.cos(n)*.19);return far>(own>.25?own:Math.max(.35,own+.15))?3:side;
}
/* the way he pushes it: from the speed it had to the speed it gets. A light touch along the run is a push from behind, whatever its smallest correction says */
export function pushWay(b,q){
 const l=matchLength(q.vx,q.vy)||1;return Math.atan2(q.vx-b.vx+q.vx/l*1.2,q.vy-b.vy+q.vy/l*1.2);
}
/* He is on the ball. One call for each step of the match, after he has moved and before the ball does.
   env: sp, gait, control, want (the way he wants to go, or null), home (the way he faces when he stands), surface, load (how hard this touch is for him) */
export function ballContact(E,o,env,dt,Tune=gameplayDefaults()){
 const b=E.ball,e=o.e,D=Tune.dribble,{sp,gait,control,want,home,surface}=env,d=matchLength(b.x-e.x,b.y-e.y);
 let c=e.oc;
 if(!c||E.t-c.seen>.06||E.t<c.seen)c=e.oc={s:1,s2:1,A:D.touch,n:1,tc:null,last:-9,u:null,way:null,looseAt:null,fresh:1,x:0,x2:0,y2:0};
 c.seen=E.t;
 /* the thumb goes round: he sees the bend coming. A flick is no bend */
 {const a=want?Math.atan2(want[0],want[1]):null,g=a==null||c.wa==null?0:wrapTurn(a-c.wa);c.wa=a;if(a==null||Math.abs(g)>.45){e.wr=0;c.wt=E.t}
  else if(Math.abs(g)>1e-4){/* however seldom the thumb is read */const h=matchClamp(E.t-(c.wt??E.t-dt),dt,.12);c.wt=E.t;e.wr=(e.wr||0)+(matchClamp(g/h,-3.5,3.5)-(e.wr||0))*(1-Math.exp(-h*12))}
  else if(E.t-(c.wt??0)>.1)e.wr=(e.wr||0)*Math.exp(-dt*12);
  /* a thumb that has just changed its mind may do it again: until it is steady he keeps the ball close */if(Math.abs(g)>1){c.jump=E.t-(c.flip??-9);c.flip=E.t}c.calm=E.t-(c.flip??-9)>.4?1:matchClamp((c.jump??9)/.6,.25,1)}
 if(d>D.reach){
  // A parallel run beside an unreachable ball is not possession.
  c.looseAt??=E.t;
  const away=((b.x-e.x)*(b.vx-e.vx)+(b.y-e.y)*(b.vy-e.vy))/d>-.8;/* he is getting to it: a little longer */
  if(E.t-c.looseAt>D.letGoTime*(away?1:3)||d>D.letGo||matchLength(b.vx-e.vx,b.vy-e.vy)>6&&d>D.reach){E.own=null;e.oc=null;return null}
 }else c.looseAt=null;
 const face=want?Math.atan2(want[0],want[1]):Math.atan2(home[0],home[1]),W=o.ph/Math.PI,rate=2*sp/strideLength(sp,o.drive,o.cut);
 const cp=contactPhase(gait),/* how the ball will lie for a boot if nobody touches it before */
  strain=(s,t)=>{const P=foreseeRunner(e,t),k=1-.5*surface.fr*t/Math.max(1,matchLength(b.vx,b.vy)),x=b.x+b.vx*(t+dt)*k-P.x,y=b.y+b.vy*(t+dt)*k-P.y,h=foreseeLook(e,c,face,t),/* the boot goes to the far side of the ball from where it is to be sent: that is the place his leg has to reach */v=Math.max(sp,2),nx=Math.sin(face)*v-b.vx,ny=Math.cos(face)*v-b.vy,n=matchLength(nx,ny),m=want&&n>1.5?.15/n:0,X=x-nx*m,Y=y-ny*m;return legStrain(s,X*Math.sin(h)+Y*Math.cos(h),X*Math.cos(h)-Y*Math.sin(h))+Math.max(0,matchLength(x,y)-.95)*4},
  plan=(after,hurry)=>{const q=nextBoot(W,rate,after,D.rush,strain,cp);c.s2=q.s;c.k=q.k;c.at=q.at;c.tc=E.t+q.t;c.from=E.t;c.hurry=hurry};
 /* does the plan still hold? */
 if(!c.act){
  let why=0;const tau=c.tc==null?9:c.tc-E.t;
  if(want){
   if(c.tc==null)why=1;
   else if(tau>D.react+(c.hurry?.04:0)&&(!c.hurry||E.t-c.from>.05)){/* where the ball will be when the boot gets there, seen from where he will be then. It was sent to a place that suited the way he went; has he changed his mind, it is wrong */
    const P=foreseeRunner(e,tau),k=1-.5*surface.fr*tau/Math.max(1,matchLength(b.vx,b.vy)),x=b.x+b.vx*(tau+dt)*k-P.x,y=b.y+b.vy*(tau+dt)*k-P.y,q=matchLength(P.vx,P.vy)||1,ff=face+(e.wr||0)*tau,h=[Math.sin(ff),Math.cos(ff)],lead=D.front+D.frontRun*gait,f=sp>1?(x*P.vx+y*P.vy)/q:1,dx=x-(P.vx/q*.6+h[0]*.4)*lead,dy=y-(P.vy/q*.6+h[1]*.4)*lead;c.err=matchLength(dx,dy);
    if(f<D.early||matchLength(dx,dy)>D.notice+Math.max(0,c.A-.2)+c.x)why=3}
  }else{
   /* where the ball comes to rest by itself, and where he does. Good enough: he leaves it alone */
   const v=matchLength(b.vx,b.vy),r=v/(2*surface.fr),q=e.lim?sp/(2*e.lim[1]):0,off=matchLength(b.x+b.vx*r-e.x-e.vx*q-home[0]*D.front,b.y+b.vy*r-e.y-e.vy*q-home[1]*D.front);
   if(c.tc==null||c.stop!==1?off>D.home&&!(c.hurry&&tau<.12):false)why=4;
   c.stop=1;
  }
  if(want)c.stop=0;
  if(why){c.why=why;plan(Math.max(c.fresh?.02:D.react,D.pause-(E.t-c.last)),1)}
 }
 /* he has just got it: the boot that took it is still on it */
 if(c.fresh&&d<.8&&(want||c.tc!=null)&&!c.act){const k=Math.floor(W+.2);c.k=k;c.s2=k&1?-1:1;c.at=W;c.tc=E.t;c.from=E.t;c.hurry=1;c.why=1}
 c.fresh=0;
 /* his steps go by the plan, so that the right boot is off the ground when it is needed */
 if(c.tc!=null&&!c.act){const left=Math.max(0,c.tc-E.t),was=c.W!=null&&W>=c.W&&W-c.W<.5?c.W:W,go=(c.at-was)*Math.min(1,dt/(left+dt));
  o.ph=Math.PI*(was+matchClamp(go,(W-was)*.4,Math.max(W-was,Math.max(rate,3.2)*D.rush*dt)))}
 c.W=o.ph/Math.PI;
 /* the boot is there */
 if(c.tc!=null&&!c.act&&E.t>=c.tc-dt*.5){
  c.s=c.s2;
  const hard=strain(c.s2,0);
  if(d>D.reach||hard>1.5&&(c.steps||0)<1&&d<D.reach*.7&&((b.x-e.x)*(b.vx-e.vx)+(b.y-e.y)*(b.vy-e.vy))/(d||1)<1){/* it is not: he has to catch it first, or it lies where his leg cannot go. Then he takes a step and gets it with the next */
   c.steps=(c.steps||0)+1;const q=nextBoot(W+.3,rate,.12,D.rush,strain,cp);c.s2=q.s;c.k=q.k;c.at=q.at;c.tc=E.t+q.t;c.from=E.t}
  else{c.steps=0;
   const k=c.k,off=want?wrapTurn(face-Math.atan2(e.vx,e.vy)):0,cut=sp>1&&Math.abs(off)>Math.acos(matchClamp(D.cut,-1,1));
   c.n=want&&sp>D.twoSpeed&&control.pressure<.35&&!c.hurry&&!env.first&&Math.abs(off)<.25&&Math.abs(e.wr||0)<.4?2:1;
   c.A=(D.touch+(c.n>1?D.touchTwo:D.touchStep)*gait)*(D.touchPoor-D.touchTech*control.tech)*(1-D.touchPress*control.pressure);
   // Miscontrol follows physical load rather than a lottery at each step.
   if(gait>.25&&env.load>D.heavy){c.n=1;c.A=D.heavyMin+D.heavyAdd*matchClamp((env.load-D.heavy)/.45,0,1)}
   c.x=env.first?env.first.x:0;
   /* the touch after this one is planned before the ball leaves: it is sent to that boot */
   const W2=c.W,hurried=c.hurry;
   const P=want?null:foreseeRunner(e,.25);if(P&&matchLength(P.vx,P.vy)<.4){c.next=null;c.s2=-c.s}
   else{/* his steps on the way to it, not the one he is taking now: from a standstill he is soon much quicker */const Q=foreseeRunner(e,.3),slow=Math.max((sp+matchLength(Q.vx,Q.vy))/2,1.8),r2=2*slow/strideLength(slow),t=(k+c.n+cp-W2)/r2;
    if(cut||!want){/* the sooner the better, and the slower the ball can go the better: he may change his mind again */let q=null,low=1e9;
     for(let w=cut?D.again:matchClamp(e.lim?sp/e.lim[1]:0,.2,.5),i=0;i<4;i++,w+=.07){const z=nextBoot(W2,Math.max(r2,3),w,D.rush,null,cp,k+1);if(!z)continue;c.s2=z.s;const m=aimTouch(E,o,c,env,z.t,dt,Tune),v=matchLength(m.vx,m.vy)+matchLength(m.vx-e.vx,m.vy-e.vy)*.35+z.t*5;if(v<low){low=v;q=z}}
     c.s2=q.s;c.next=[q.at,q.t,q.k]}
    else{c.next=[k+c.n+cp,Math.max(env.first?env.first.T:0,matchClamp(t,.14,.64)),k+c.n];c.s2=(k+c.n)&1?-1:1}}
   c.last=E.t;c.hurry=hurried;
   const T=c.next?c.next[1]:.5,q=aimTouch(E,o,c,env,T,dt,Tune),j=matchLength(q.vx-b.vx,q.vy-b.vy);
   /* a push is over at once. To turn a rolling ball he stays on it for a moment, and the boot goes with it */
   const long=Math.min(D.guide,Math.max(0,(j-2.2)*.02));
   c.act={t:E.t,T:long,v:[b.vx,b.vy],end:E.t+long};c.u=want?q.head:null;c.part=q.part;c.jolt=j;
   c.nn=j>.15?pushWay(b,q):face;const sf=!want&&sp<1?3:easySide(c.s,c.nn,e.look??Math.atan2(home[0],home[1]),sp<1.2,b.x-e.x,b.y-e.y),pre=c.pre;/* the side he had ready, if it still does */c.sf=pre&&pre.k===k&&Math.abs(wrapTurn(pre.n0-c.nn))<.7?pre.sf:sf;
   c.hit=1;c.x2=b.x;c.y2=b.y;
  }
 }
 let struck=0;
 if(c.act){
  const a=c.act;/* his body comes round and the boot cannot stay on it: then it lets go now, with all the push it had to give */if(E.t<a.end&&strain(c.s,dt*2)>.9)a.end=E.t;const left=a.end-E.t,T=(c.next?c.next[1]:.5)+Math.max(0,left),q=aimTouch(E,o,c,env,T,dt,Tune),f=left<dt*.5?1:Math.min(1,dt/(left+dt));
  b.vx+=(q.vx-b.vx)*f;b.vy+=(q.vy-b.vy)*f;b.vz=0;b.z=0;b.w=matchLength(b.vx,b.vy);if(want)c.u=q.head;
  c.x2=b.x+b.vx*dt;c.y2=b.y+b.vy*dt;struck=a.t===E.t?1:0;
  if(f===1){c.act=null;c.done=E.t;c.hurry=0;c.from=E.t;if(c.next){c.at=c.next[0];c.k=c.next[2];c.tc=E.t+c.next[1];if(q.part)c.hurry=1}else c.tc=null}
 }
 showTouch(E,o,c,env,dt,Tune);
 return struck?c:null;
}
/* What the drawing needs to know: which boot (the sign of p.tap) and how much of it belongs to the ball (its size), where it meets the ball, seen from him,
   and the way it pushes. It goes with the replay and to a friend's screen */
export function showTouch(E,o,c,env,dt,Tune){
 const b=E.ball,e=o.e,D=Tune.dribble;
 const past=c.act?1:c.done!=null?1-easeTouch((E.t-c.done)/.13):0,tau=c.tc==null?9:c.tc-E.t;
 let to=0;if(!c.act&&tau<TOUCH_SWING){const q=1-tau/TOUCH_SWING,age=(E.t-c.from+dt)/Math.max(dt,c.tc-c.from);to=easeTouch(Math.min(q*1.25,age*1.1))}
 if(!past&&!to){o.tap=0;c.pre=null;return}
 if(to>=past){
  const k=Math.max(0,1-.5*env.surface.fr*tau/Math.max(1,matchLength(b.vx,b.vy)));/* where they meet, seen from where he is then: ball and man move together, so the boot comes up behind the ball and does not wait ahead of it */const P=foreseeRunner(e,tau);o.tcx=b.x+b.vx*(tau+dt)*k-P.x;o.tcy=b.y+b.vy*(tau+dt)*k-P.y;
  /* the same sum the touch itself will do, so the boot comes from the right side */
  if(!c.pre||E.t-c.pre.t>.03){const s=c.s,s2=c.s2,way=c.way;c.s=s2;c.s2=-s2;const q=aimTouch(E,o,c,env,.28,dt,Tune);c.s=s;c.s2=s2;c.way=way;const go=env.want?Math.atan2(env.want[0],env.want[1]):Math.atan2(env.home[0],env.home[1]),face=foreseeLook(e,c,go,tau),n=pushWay(b,q),was=c.pre&&c.pre.k===c.k?c.pre:null,keep=was&&Math.abs(wrapTurn(was.n0-n))<.7;
   c.pre={t:E.t,k:c.k,n0:keep?was.n0:n,n:was?was.n+wrapTurn(n-was.n)*.6:n,sf:keep?was.sf:!env.want&&env.sp<1?3:easySide(s2,n,face,env.sp<1.2,o.tcx,o.tcy)}}
  o.tcs=1;o.tcn=c.pre.n;o.surf=c.pre.sf;o.tap=c.s2*to;
 }else{
  /* it follows the ball a hand's breadth and lets go */
  const t=c.act?0:E.t-c.done,g=Math.min(.13,t*2.2);o.tcx=c.x2+Math.sin(c.nn)*g+(c.act?0:e.vx*t*.5)-e.x;o.tcy=c.y2+Math.cos(c.nn)*g+(c.act?0:e.vy*t*.5)-e.y;o.tcs=0;o.tcn=c.nn;o.surf=c.sf;o.tap=c.s*past;
 }
}
