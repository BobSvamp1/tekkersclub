import { matchLength, matchClamp } from '../core/Math.mjs';
import { strideLength } from '../animation/Locomotion.mjs';
import { foreseeRunner } from './Dribbling.mjs';
/* Tricks. A trick is a short list of things the boots do, one after the other, and the ball is moved by them and by nothing else, as in Dribbling.mjs.
   Everything is written for a man who comes out of it to his left (side 1) and is turned over for the other side.
   on: the boot. 1 the one on the side he comes out on, -1 the other. t: seconds from the start. with: 1 inside, -1 outside, 2 laces, 3 sole
   to: where the ball is to be at the next thing he does, [in front of him, to his left], seen the way he faces by then
   way: a boot that goes through the air and does not touch it: [seconds from the start of this swing, in front, to his left, up], with the ball straight in front of him (free: wherever the ball is)
   out: when he takes it with him, and with which boot. That touch is an ordinary one, the next is planned as always
   turn: how far round he goes, in degrees (a number, or 'out': to the way he comes out). lean: how much he drops his shoulder first. pace: how much of his speed he keeps
   ang: the way he comes out if the stick does not say, in degrees to his left. free: how far the stick may move it. star: what it asks for. sort: tap, spin or turn (how a beaten man is left) */
const SKILL_BOOK={
 body:{star:1,sort:'tap',name:'Body feint',do:[{t:.24,on:-1,free:1,way:[[0,.10,-.16,.08],[.13,.24,-.36,.07],[.24,.22,-.42,0]]}],out:.36,by:-1,ang:38,free:100,lean:1,pace:.9},
 step:{star:2,sort:'tap',name:'Step-over',do:[{t:.32,on:-1,way:[[0,.16,-.12,.10],[.08,.38,.16,.20],[.15,.62,.06,.17],[.22,.56,-.22,.11],[.28,.32,-.36,.06],[.32,.18,-.36,0]]}],out:.46,by:1,ang:38,free:100,lean:.8,pace:.85},
 rstep:{star:2,sort:'tap',name:'Reverse step-over',do:[{t:.32,on:-1,way:[[0,.20,-.30,.10],[.09,.48,-.30,.13],[.17,.62,-.02,.17],[.24,.42,.16,.18],[.32,.12,-.10,0]]}],out:.46,by:1,ang:38,free:100,lean:.6,pace:.85},
 roll:{star:2,sort:'tap',name:'Ball roll',do:[{t:.10,on:-1,with:3,to:[.42,.30]}],out:.36,by:1,ang:12,free:70,slide:2.4,pace:.7},
 cro:{star:3,sort:'tap',name:'La Croqueta',do:[{t:.09,on:-1,with:1,to:[.42,.20]}],out:.27,by:1,ang:30,free:60,slide:1.6,pace:.8},
 fgo:{star:3,sort:'tap',name:'Feint and go',do:[{t:.16,on:-1,way:[[0,.20,-.06,.10],[.08,.44,-.10,.20],[.16,.30,-.40,.02]]},{t:.32,on:-1,with:1,to:[.44,.16]}],out:.48,by:1,ang:45,free:80,lean:1,pace:.7},
 elas:{star:5,sort:'tap',name:'Elastico',do:[{t:.10,on:-1,with:-1,to:[.46,-.30]}],out:.27,by:-1,ang:42,free:70,lean:.9,pace:.75},
 roul:{star:3,sort:'spin',name:'Roulette',do:[{t:.12,on:-1,with:3,to:[.30,.04]},{t:.38,on:1,with:3,to:[.34,.06]}],out:.64,by:-1,ang:18,free:60,turn:360,pace:.55,slide:.7},
 drag:{star:1,sort:'turn',name:'Drag back',do:[{t:.12,on:-1,with:3,to:[.36,.02]}],out:.44,by:1,ang:180,free:70,turn:'out',pace:0},
 spin:{star:4,sort:'turn',name:'Drag back spin',do:[{t:.12,on:-1,with:3,to:[.34,-.06]}],out:.40,by:-1,ang:100,free:30,turn:'out',pace:0},
 stop:{star:4,sort:'turn',name:'Stop and turn',do:[{t:.10,on:-1,with:3,to:[.38,.0]}],out:.32,by:-1,ang:90,free:30,turn:'out',pace:.1},
 fake:{star:1,sort:'tap',name:'Fake shot',do:[{t:.30,on:-1,free:1,way:[[0,-.16,-.14,.20],[.14,-.34,-.16,.42],[.24,.10,-.14,.20],[.30,.24,-.14,.16]]}],out:.38,by:-1,ang:55,free:110,pace:.5,lean:-.5}
};
const SKILL_TAU=2*Math.PI,SKILL_DEG=Math.PI/180;
const skillWrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),skillEase=v=>v<=0?0:v>=1?1:v*v*(3-2*v);
export function skillMove(k){return Object.hasOwn(SKILL_BOOK,k)?SKILL_BOOK[k]:null}
export function skillNames(){return Object.keys(SKILL_BOOK)}
/* one to five, as on the card: what his dribbling is good for. extra: a dribbler by nature has one more */
export function skillStars(dri,extra=0){return Math.min(5,(dri>=86?5:dri>=78?4:dri>=68?3:2)+(extra&&dri>=66?1:0))}
/* the best he has of what was asked for: a trick he has not learned becomes the nearest one he has */
export function skillFor(k,stars){
 const down={elas:'fgo',fgo:'step',cro:'roll',roul:'step',spin:'drag',stop:'drag',step:'body',rstep:'body',roll:'body'};
 while(SKILL_BOOK[k].star>stars&&down[k])k=down[k];return k;
}
export function skillLength(k){const m=SKILL_BOOK[k];return m?m.out:.42}
/* The right stick, read the way the big football games read it: from where the man faces, not from the screen.
   A flick to a side: body feint. Held to a side: ball roll. From the front round to a side: step-over, from a side to the front: the other way round.
   From one side round the back to the other: elastico (feint and go). Three quarters of a turn: roulette. Back: drag back, and then to a side: a turn that way.
   Forward, then to a side: stop and turn. Forward alone: roulette, or a long touch ahead while he sprints.
   x, y: the stick on the pitch, face: the way he faces, now: seconds. Gives [trick, side of the thumb] or null; side 1 is his left */
export function readStick(S,x,y,face,now,held={}){
 const m=matchLength(x,y),dir=r=>{const a=Math.abs(r);return a<.7?'f':a>2.3?'b':r>0?'l':'r'},sd=r=>r>=0?1:-1;
 if(S.pend&&now-S.pend.t>.32){const p=S.pend;S.pend=null;if(p.d==='f')return['roul',0]}
 if(!S.on){
  if(m<.6)return null;
  S.on=1;S.face=face;S.r0=S.r=skillWrap(Math.atan2(x,y)-face);S.sum=0;S.t=now;S.done=0;
  if(held.lane&&(dir(S.r)==='l'||dir(S.r)==='r')){S.done=1;return['cro',sd(S.r)]}
  if(held.run&&dir(S.r)==='f'){S.done=1;return['knock',0]}
  if(dir(S.r)!=='b'||S.pend)return null;
  /* back is back at once, no waiting to see what comes after it */S.back=1;return null;
 }
 if(m>=.35){
  const r=skillWrap(Math.atan2(x,y)-S.face);if(m>=.5){S.sum+=skillWrap(r-S.r);S.r=r}
  if(S.done)return null;const d=dir(S.r);
  if(Math.abs(S.sum)>3.8){S.done=1;S.pend=null;return['roul',sd(S.sum)]}
  if(Math.abs(S.sum)<.45&&now-S.t>.17&&!S.pend){if(d==='l'||d==='r'){S.done=1;return['roll',sd(S.r)]}if(d==='b'){S.done=1;S.pend={d:'b',t:now};return['drag',0]}}
  return null;
 }
 S.on=0;S.back=0;if(S.done)return null;
 const s=Math.abs(S.sum),a=dir(S.r0),b=dir(S.r),mid=Math.abs(skillWrap(S.r0+S.sum/2)),side=d=>d==='l'||d==='r';
 if(s>2&&side(a)&&side(b)&&a!==b){S.pend=null;return mid>1.57?['elas',sd(S.r)]:['step',sd(S.r)]}
 if(s>.7&&side(b)&&a==='f'){S.pend=null;return['step',sd(S.r)]}
 if(s>.7&&side(a)&&b==='f'){S.pend=null;return['rstep',sd(S.r0)]}
 const p=S.pend;S.pend=null;
 if(p&&side(b))return[p.d==='b'?'spin':'stop',sd(S.r)];
 if(side(b))return['body',sd(S.r)];
 if(b==='b'){if(p&&p.d==='b')return null;S.pend={d:'b',t:now};return['drag',0]}
 if(p&&p.d==='b')return null;
 S.pend={d:'f',t:now};return null;
}
/* the way he comes out: the stick if it says something he can do from here, otherwise the way the trick goes. In radians to his left */
export function skillExit(k,side,stick){
 const m=SKILL_BOOK[k],a=m.ang*side,f=m.free;if(stick==null)return a*SKILL_DEG;
 let d=stick/SKILL_DEG;if(m.ang===180){return Math.abs(d)>=180-f?stick:a*SKILL_DEG}
 /* straight on: a little to the side all the same, or he would run into the man */
 if(Math.abs(d)<20&&m.free>=80)d=a*.55;
 return matchClamp(d,Math.max(-f,a-150),Math.min(f===30?a+30:f,a+150))*SKILL_DEG;
}
/* the way he faces t seconds into it, and the way he wants to run: along f, to his left l */
export function skillFace(m,k,t){
 const u=skillEase((t-.05)/Math.max(.1,m.out-.03)),a=m.turn==='out'?k.exit*skillEase((t-.10)/Math.max(.1,m.out-.12)):m.turn?m.turn*SKILL_DEG*k.side*u:0;return k.h0+a;
}
export function skillWish(E,o,m,k,t){
 const e=o.e,b=E.ball,c=Math.cos(k.h0),s=Math.sin(k.h0),v=k.v0*m.pace,first=m.do.find(q=>q.with),air=m.do[0].way&&(!first||t<first.t),X=b.x-e.x,Y=b.y-e.y;
 let f=v,l=(m.slide||0)*k.side*skillEase(t/.12);
 /* a feint is made beside the ball: he keeps it where he can take it afterwards */
 if(air){const F=X*s+Y*c,L=X*c-Y*s,bf=b.vx*s+b.vy*c,bl=b.vx*c-b.vy*s;f=matchClamp(bf+(F-.32)*6,0,Math.max(k.v0,1.2)+1.6);/* and puts his weight on the side he pretends to go */l+=matchClamp(bl+(L-(m.lean>0?.20*m.lean*Math.sin(Math.PI*matchClamp(t/m.out,0,1)):0)*k.side)*6,-2,2)}
 if(m.turn==='out'&&t>.16){f*=.4;const q=k.exit,w=skillEase((t-.16)/.22)*1.8;f+=Math.cos(q)*w;l+=Math.sin(q)*w}
 return [f*s+l*c,f*c-l*s];
}
/* One step of a trick. env: gait, surface. Gives 1 as long as it goes on, 0 when it is time to take the ball with him, -1 when he has lost it */
export function skillStep(E,o,env,dt,Tune){
 const e=o.e,b=E.ball,k=e.skill,m=SKILL_BOOK[k.k],t=E.t-k.t,d=matchLength(b.x-e.x,b.y-e.y);if(d>1.25)return -1;
 if(t>=m.out-dt*.5){return 0}
 if(k.i==null){k.i=0;k.last=null}
 const face=skillFace(m,k,t),sp=matchLength(e.vx,e.vy),L=m.do,rate=Math.max(2*sp/strideLength(sp),3.4)*Tune.dribble.rush;
 /* his steps: the boot that is wanted is off the ground when it is wanted */
 const q=k.i<L.length?L[k.i]:null,nt=q?q.t:m.out,ns=(q?q.on:m.by)*k.side,W=o.ph/Math.PI,was=k.W!=null&&W>=k.W&&W-k.W<.5?k.W:W;
 if(k.pi!==k.i){k.pi=k.i;let n=Math.floor(was+.35);while((n&1?-1:1)!==ns)n++;if(k.last&&k.last.s===ns&&was<k.n+.44)n=k.n;k.n=n}
 {const left=Math.max(0,nt-t),at=Math.max(was,k.n+(q&&q.way?.42:.22)),go=(at-was)*Math.min(1,dt/(left+dt));o.ph=Math.PI*(was+Math.min(go,rate*dt));k.W=o.ph/Math.PI}
 /* the boot is there */
 if(q&&t>=q.t-dt*.5){
  k.i++;const s=q.on*k.side;
  if(q.with){const nx=k.i<L.length?L[k.i].t:m.out,T=Math.max(.06,nx-t),P=foreseeRunner(e,T),h=skillFace(m,k,t+T),x=P.x+Math.sin(h)*q.to[0]+Math.cos(h)*q.to[1]*k.side-b.x,y=P.y+Math.cos(h)*q.to[0]-Math.sin(h)*q.to[1]*k.side-b.y,D=matchLength(x,y)||1e-6,U=T+dt,v=D/U+.5*env.surface.fr*U,vx=x/D*v,vy=y/D*v;
   k.last={t:E.t,s,sf:q.with,n:Math.atan2(vx-b.vx,vy-b.vy),x:b.x,y:b.y};b.vx=vx;b.vy=vy;b.vz=0;b.z=0;b.w=matchLength(vx,vy);k.hit=E.t;
  }else k.last={t:E.t,s,air:1};
 }
 showSkill(E,o,k,m,t,dt,env);
 return 1;
}
/* what the drawing needs: the same numbers as for any touch. p.surf 4: the boot is in the air on a way of its own, p.tcs says how high */
export function showSkill(E,o,k,m,t,dt,env){
 const b=E.ball,e=o.e,L=m.do,q=k.i<L.length?L[k.i]:null,l=k.last,age=l?E.t-l.t:9;
 const from=k.i?L[k.i-1].t:0,past=l&&!l.air?1-skillEase(age/.11):0;let to=0;
 if(q){const start=q.way?from:Math.max(from,q.t-.17);to=skillEase((t-start+dt)/Math.max(dt,q.way?Math.min(.10,(q.t-start)*.5):q.t-start)*1.1)}
 else{const start=Math.max(from,m.out-.17);to=skillEase((t-start+dt)/Math.max(dt,m.out-start)*1.1)}
 if(l&&!l.air&&past>to){const g=Math.min(.12,age*2.2);o.tcx=l.x+Math.sin(l.n)*g+b.vx*0-e.x;o.tcy=l.y+Math.cos(l.n)*g-e.y;/* a sole stays on top of it while it rolls */if(l.sf===3){const w=Math.min(1,age/.10);o.tcx=l.x+(b.x-l.x)*Math.min(1,.85*w+.15)-e.x;o.tcy=l.y+(b.y-l.y)*Math.min(1,.85*w+.15)-e.y}
  o.tcn=l.n;o.surf=l.sf;o.tcs=0;o.tap=l.s*past;return}
 if(!(to>0)){o.tap=0;return}
 if(q&&q.way){const u=t-from,G=q.way;let i=1;while(i<G.length-1&&G[i][0]<u)i++;const A=G[i-1],B=G[i],w=matchClamp((u-A[0])/(B[0]-A[0]),0,1),at=n=>{/* a round way, not corners */const p0=G[Math.max(0,i-2)][n],p1=A[n],p2=B[n],p3=G[Math.min(G.length-1,i+1)][n];return .5*(2*p1+(p2-p0)*w+(2*p0-5*p1+4*p2-p3)*w*w+(3*p1-p0-3*p2+p3)*w*w*w)};
  /* round the ball where it lies, and down again beside him */const h=skillFace(m,k,t),X=b.x-e.x,Y=b.y-e.y,z=q.free?0:1-skillEase((u-q.t+from+.10)/.10),f=at(1)+z*matchClamp(X*Math.sin(h)+Y*Math.cos(h)-.32,-.06,.22),s=at(2)*k.side+z*matchClamp(X*Math.cos(h)-Y*Math.sin(h),-.22,.22);o.tcx=Math.sin(h)*f+Math.cos(h)*s;o.tcy=Math.cos(h)*f-Math.sin(h)*s;o.tcs=Math.max(0,at(3));o.tcn=h;o.surf=4;o.tap=q.on*k.side*to;return}
 const nt=q?q.t:m.out,tau=Math.max(0,nt-t),P=foreseeRunner(e,tau),r=Math.max(0,1-.5*env.surface.fr*tau/Math.max(1,matchLength(b.vx,b.vy)));
 o.tcx=b.x+b.vx*(tau+dt)*r-P.x;o.tcy=b.y+b.vy*(tau+dt)*r-P.y;
 const h=skillFace(m,k,nt);let n;
 if(q)n=h+Math.atan2(q.to[1]*k.side*1.5,.12);else n=k.h0+k.exit;
 o.tcs=1;o.tcn=skillWrap(n);const s=(q?q.on:m.by)*k.side,a=skillWrap(n-h);o.surf=q?q.with:Math.abs(a)>1.9?3:Math.abs(a)<.42?2:a*s<0?1:-1;o.tap=s*to;
}
