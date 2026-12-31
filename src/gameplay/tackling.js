/* ---------- challenges ---------- */
// Select the leading leg relative to the defender's approach, even when
// attacking the opposite end. Keep the choice fixed throughout the tackle.
function e2TackleSide(q,o){
 const e=q.e,slow=e.vx*e.vx+e.vy*e.vy<.36;
 const cross=(o.e.x-e.x)*(slow?e2dir(q.side):e.vy)-(o.e.y-e.y)*(slow?0:e.vx);
 return cross>0?-1:1;
}
/* e.rob: he has just been robbed and needs a moment before he can win it back by himself.
   And while your thumb is off the stick nobody in your team goes in for a tackle by himself: that is yours to decide */
const e2Off=C=>!!C&&e2h(C.jx,C.jy)<.15,e2Idle=q=>e2Off(e2Mine(q));
/* what they do instead: your team-mates stay a few steps off the man on the ball, between him and the goal, and give way as he comes */
function e2Contain(E,sd,me){const o=E.own;if(!o||o.side===sd)return;const gx=34-o.e.x,gy=e2oy(sd)-o.e.y,gl=e2h(gx,gy)||1;
 for(const p of e2Team(sd)){const e=p.e;if(!p.slot||p.gone||e.kmT||e.csl||e2Locked(p))continue;if(p===me)continue;const R=3.6;if(e2h(e.tx-o.e.x,e.ty-o.e.y)>=R)continue;
  let ux=gx/gl,uy=gy/gl;{const x=e.x-o.e.x,y=e.y-o.e.y,l=e2h(x,y)||1;ux+=x/l*.9;uy+=y/l*.9;const n=e2h(ux,uy);if(n>.2){ux/=n;uy/=n}else{ux=gx/gl;uy=gy/gl}}
  const r=Math.min(R,Math.max(1.2,gl*.6));e.tx=e2cl(o.e.x+ux*r+o.e.vx*.25,.5,67.5);e.ty=e2cl(o.e.y+uy*r+o.e.vy*.25,.5,104.5);e.run=e2h(e.tx-e.x,e.ty-e.y)>1.6||e2h(o.e.vx,o.e.vy)>4?1:0;e.jog=1-e.run;e.dd=null}}
/* when the computer goes in with a foot on the man you steer. Seldom, and for a reason: one challenge at a time from the whole team, then a breather.
   Running beside you he uses his shoulder first; in front of you he backs off and picks his moment. A ball that has got away from you he takes at once */
function e2MayTackle(E,q,o,dt){const e=q.e,dx=e.x-o.e.x,dy=e.y-o.e.y,d=e2h(dx,dy)||.01,v=e2h(o.e.vx,o.e.vy),b=E.ball,hd=Math.min(1,e2Hard(q.side));
 if(E.t-(e.jkT??-9)>.4)e.jk=0;e.jkT=E.t;e.jk=(e.jk||0)+dt;
 const loose=e2h(b.x-e.x,b.y-e.y)<e2h(b.x-o.e.x,b.y-o.e.y)-.05||o.e.ft&&o.e.ft.x>.35&&E.t-o.e.ft.t<o.e.ft.T;
 if(E.t<(E.tkT||0)&&!(loose&&E.t>(E.tkT||0)-.8))return false;if(loose)return true;
 const D=E.du&&E.du.o===o&&E.du.q===q?E.du:null;
 if(D&&D.k==='shield')return D.t>1.05-.35*hd;
 if(v>2.3){if((dx*o.e.vx+dy*o.e.vy)/(d*v)<.5)return!!D&&D.t>1.35-.35*hd;return e.jk>.18-.08*hd&&d<1.5}
 return e.jk>.45-.15*hd}
/* A challenge has no outcome until it happens. The tackling boot is a thing in the world: it goes out from his body along a line he has chosen, and what it
   meets first, the ball or a leg, is what it hits. What he can do (def, phy) decides how quickly it is there, how far it reaches, how well he reads where the
   ball is going and how much he can still correct, not whether he wins. The ball gets the speed the boot gives it and belongs to nobody until somebody has it.
   Aim follows the relative velocity and the available steering rate. */
const tkc=(...K)=>{const o={};['T','Tk','R','Rk','hold','steer','sk'].forEach((n,i)=>Object.defineProperty(o,n,{get:()=>GP.tackle[K[i]]}));return o},
TKC={get ball(){return GP.tackle.ball},get leg(){return GP.tackle.leg},
 lunge:tkc('time','timeDef','reach','reachDef','hold','steer','steerDef'),
 slide:tkc('slideTime','slideTimeDef','slideReach','slideReachDef','slideHold','slideSteer','slideSteerDef')},
/* how good he is at it, 0 to 1. A midfielder or forward can get a foot in too */
e2TkSkill=q=>{const a=e2At(q);return e2cl((Math.max(a.def,(a.def+a.ovr)/2)-42)/44,0,1)},
/* how hard it is to put him off balance, in m/s of a blow: strength and balance, less in a sharp turn or when he is already stumbling */
e2Stab=o=>{const a=e2At(o);return(GP.tackle.stable+GP.tackle.stableDri*e2cl((a.dri*.5+a.phy*.5-50)/45,0,1))*(1-.28*Math.min(1,Math.abs(o.cut||0)))*(o.pose==='wobble'?.72:1)*(o.pose==='stagger'?.55:1)};
/* where his two feet are, near enough: they swing past each other with his stride */
function e2Feet(o,out){const e=o.e,sp=e2h(e.vx,e.vy),l=sp>.5?[e.vx/sp,e.vy/sp]:e.dd||e.lf||[0,e2dir(o.side)],sw=.40*Math.min(1,sp/5)*Math.sin(o.ph);
 out[0]=e.x+l[1]*.13+l[0]*sw;out[1]=e.y-l[0]*.13+l[1]*sw;out[2]=e.x-l[1]*.13-l[0]*sw;out[3]=e.y+l[0]*.13-l[1]*sw;return out}
const TKF=[0,0,0,0];
/* he goes in. k: lunge or slide; mine: you pressed the button; a: the way he throws himself, otherwise at the ball */
function e2TkStart(E,q,k,mine,a){const c=TKC[k],s=e2TkSkill(q),b=E.ball,o=E.own&&E.own.side!==q.side?E.own:null,T=c.T-c.Tk*s;
 const t={q,k,mine,s,t:0,T,R:c.R+c.Rk*s,steer:c.steer+c.sk*s,err:0,a:a==null?e2TkAim(E,q,T*.8,s,k):a,fix:a!=null,bx:b.x,by:b.y,hit:0,man:0,bk:0,vic:o};
 if(o){const v=e2h(o.e.vx,o.e.vy),dx=q.e.x-o.e.x,dy=q.e.y-o.e.y;t.bk=v>1&&dx*o.e.vx+dy*o.e.vy<-.6*v*(e2h(dx,dy)||1)?1:0}
 const ux=Math.sin(t.a),uy=Math.cos(t.a),sp=Math.max(0,q.e.vx*ux+q.e.vy*uy);
 if(k==='slide'){const v=Math.max(sp,GP.tackle.slideMin)+GP.tackle.slidePush;q.e.vx=ux*v;q.e.vy=uy*v;q.e.dd=[ux,uy];dust(q.x,q.y,5)}else{q.e.vx+=ux*1.1;q.e.vy+=uy*1.1}
 if(q.e.rnd>E.t){t.man=2;q.e.rnd=0}t.fx=q.e.x+ux*.28;t.fy=q.e.y+uy*.28;q.e.kmT=null;(E.tks||(E.tks=[])).push(t);
 /* the leg on the side where the ball is */const v0=e2h(q.e.vx,q.e.vy),side=v0>1.5?((b.x-q.e.x)*q.e.vy-(b.y-q.e.y)*q.e.vx)/v0:0;setPose(q,k,k==='slide'?920:420,k==='lunge'&&Math.abs(side)>.15?side>0?-1:1:o?e2TackleSide(q,o):1);e2TkShow(t);return t}
/* where he thinks the ball will be when his foot gets there: the good ones read it, the others go for where it is */
function e2TkAim(E,q,t,s,kind,elapsed=0){
 const b=E.ball,dx=b.x-q.e.x,dy=b.y-q.e.y,vx=b.vx-q.e.vx*.9,vy=b.vy-q.e.vy*.9;
 // The boot can meet a nearby ball well before the leg is straight.
 // Predict to the first reachable point, keeping the original steering limit.
 if(kind==='lunge'){
  const c=TKC.lunge,T=c.T-c.Tk*s,R=c.R+c.Rk*s;
  let lo=0,hi=t;
  for(let i=0;i<5;i++){
   const h=(lo+hi)*.5,u=e2cl((elapsed+h-.03)/(T-.03),0,1);
   const reach=.28+(R-.28)*u*(2-u)+TKC.ball;
   if((dx+vx*h)**2+(dy+vy*h)**2<=reach*reach)hi=h;else lo=h;
  }
  t+=(hi-t)*e2cl((2-e2h(dx,dy))/.8,0,1);
 }
 const w=t*(.35+.65*s);
 return Math.atan2(dx+vx*w,dy+vy*w)
}
const e2TkR=t=>{/* the leg is drawn up first, then it goes */const u=e2cl((t.t-.03)/(t.T-.03),0,1);return .28+(t.R-.28)*u*(2-u)};
/* the drawing brings his boot to exactly where it is here */
function e2TkShow(t){const r=e2TkR(t),q=t.q;q.air=[Math.sin(t.a)*r,Math.cos(t.a)*r,0];q.ay=0;q.hc=0}
/* the first moment, 0 to 1, at which two things that move past each other in one step are closer than r. -1: never */

function e2TkRun(E,dt){const L=E.tks;if(!L||!L.length)return;if(E.dead&&!E.dead.free){L.length=0;return}
 for(let i=L.length-1;i>=0;i--){const t=L[i],q=t.q,b=E.ball,c=TKC[t.k];
  if(q.pose!==t.k||q.gone){L.splice(i,1);continue}
  /* the ball has been played on and is out of his reach: he sees it and pulls his foot back, instead of kicking a man who no longer has it */
  if(t.k==='lunge'&&!t.hit&&t.vic&&E.own!==t.vic&&e2h(b.x-t.fx,b.y-t.fy)>GP.tackle.pull&&t.t<t.T){L.splice(i,1);q.e.beat=.12;continue}
  t.t+=dt;/* he can still correct it a little on the way */
  if(!t.hit&&!t.fix&&t.t<t.T){const w=e2TkAim(E,q,Math.max(0,t.T-t.t),t.s,t.k,t.t)+t.err-t.a,d=Math.atan2(Math.sin(w),Math.cos(w)),m=t.steer*dt;t.a+=e2cl(d,-m,m)}
  const r=e2TkR(t),X=q.e.x+Math.sin(t.a)*r,Y=q.e.y+Math.cos(t.a)*r,vx=(X-t.fx)/dt,vy=(Y-t.fy)/dt;
  // Sweep from the initial boot position too, even on the first tick.
  /* what does it meet first? */
  let first=2,man=null;if(!t.hit&&b.z<.55&&!(E.dead&&E.dead.free)){const s=e2Sweep(t.fx-t.bx,t.fy-t.by,X-b.x,Y-b.y,TKC.ball);if(s>=0)first=s}
  if(!t.man)for(const o of M.pl){if(o.side===q.side||o.gone||!o.slot||o.pose==='fall'||Math.abs(o.e.x-q.e.x)>2.4||Math.abs(o.e.y-q.e.y)>2.4)continue;const F=e2Feet(o,TKF);
   for(let f=0;f<4;f+=2){const s=e2Sweep(t.fx-F[f]+o.e.vx*dt,t.fy-F[f+1]+o.e.vy*dt,X-F[f],Y-F[f+1],TKC.leg);if(s>=0&&s<first-(man?0:1e-6)){first=s;man=o}}}
  if(man)e2TkMan(E,t,man,vx,vy);else if(first<=1){
   // Use the relative position at impact for the normal, not the end
   // of the frame where a fast boot may already have passed the ball.
   const hx=b.x+(t.fx-t.bx)*(1-first)+(X-b.x)*first;
   const hy=b.y+(t.fy-t.by)*(1-first)+(Y-b.y)*first;
   e2TkBall(E,t,vx,vy,hx,hy,dt);
  }
  t.fx=X;t.fy=Y;t.bx=b.x;t.by=b.y;e2TkShow(t);if(E.dead)return;
  if(t.t>t.T+c.hold){L.splice(i,1);if(!t.hit&&t.man!==1){/* nothing there: he is off balance, longer the worse he is at it */q.e.beat=(t.k==='slide'?GP.tackle.slideMiss:GP.tackle.miss)+GP.tackle.missPoor*(1-t.s);if(E.own&&E.own.side!==q.side&&e2h(E.own.e.x-q.e.x,E.own.e.y-q.e.y)<1.8){rt(M,E.own.side,E.own.slot,.03);psTag(E.own,'tech')||tagP(E.own,'Skinned him')}}else q.e.beat=t.k==='slide'?.12:.05}
 }}
/* the boot on the ball */
function e2TkBall(E,t,vx,vy,X,Y,dt){const q=t.q,b=E.ball,o=E.own&&E.own.side!==q.side?E.own:null,qa=e2At(q);t.hit=1;
 const bvx=b.vx,bvy=b.vy,rx=vx-bvx,ry=vy-bvy,rl=e2h(rx,ry)||1;let nx=b.x-X,ny=b.y-Y;const nl=e2h(nx,ny);if(nl<.02){nx=rx/rl;ny=ry/rl}else{nx/=nl;ny/=nl}/* pushed through the ball, not against its far side */if(nx*rx+ny*ry<0){nx=rx/rl;ny=ry/rl}
 /* how full he hits it: 1 in the middle, 0 only just */
 const full=e2cl((nx*rx+ny*ry)/rl,0,1),vn=rx*nx+ry*ny,tx=rx-vn*nx,ty=ry-vn*ny;
 /* a tackle blocks and pushes, it is no kick: the ball leaves with most of the speed of the boot, not with more */const im=t.k==='slide'?GP.tackle.slideBlock:GP.tackle.block;let wx=bvx+vn*im*nx+tx*.3,wy=bvy+vn*im*ny+ty*.3;
 /* the other man has his boot against it as well: a block tackle. The ball goes where the stronger push sends it, or squirts out at the side */
 if(o){const F=e2Feet(o,TKF),near=Math.min(e2h(F[0]-b.x,F[1]-b.y),e2h(F[2]-b.x,F[3]-b.y)),vo=-(o.e.vx*nx+o.e.vy*ny);if(near<.40&&vo>.5){const oa=e2At(o),P=(vx*nx+vy*ny)*(.55+.45*qa.phy/100)*(.6+.4*t.s)*(.5+.5*full),Q=vo*(.55+.45*oa.phy/100)*(.75+.35*oa.dri/100),s=P/(P+Q||1),sd=(tx*ny-ty*nx)>=0?1:-1,g=2.2*(1-Math.abs(s-.5)*2)+1;
   wx=nx*(P*s*1.1-Q*(1-s)*1.1)+ny*sd*g;wy=ny*(P*s*1.1-Q*(1-s)*1.1)-nx*sd*g}}
 /* a good tackler does not just kick it away: he hooks it or takes it with him, the better he hits it */
 const c=(.25+.75*t.s)*full*(t.k==='slide'?GP.tackle.slideHook:GP.tackle.hook),ux=Math.sin(t.a),uy=Math.cos(t.a);/* past the other man, and slow enough to run on to */{const h=o?(o.e.x-b.x)*uy-(o.e.y-b.y)*ux>0?-1:1:0,gx=q.e.vx*.72+ux*.5+uy*h*1.3,gy=q.e.vy*.72+uy*.5-ux*h*1.3;wx+=(gx-wx)*c;wy+=(gy-wy)*c}
 // A square standing tackle cushions the ball with the inside of the boot.
 // Preserve deflections and slides. A loose ball must still be collected.
 if(t.k==='lunge'&&o&&!t.bk){
  const dv=e2h(wx,wy);
  const soften=e2cl((full-.35)/.5,0,1)*(.28+.45*t.s)*Math.max(0,1-2.5/(dv||1));
  wx*=1-soften;wy*=1-soften;
 }
 const l=e2h(wx,wy),m=l>GP.tackle.maxOut?GP.tackle.maxOut/l:1;wx*=m;wy*=m;SFX.tackle();SFX.kick(Math.min(.7,.2+rl*.05));if(M.ctl&&(q===M.ctl.me||o===M.ctl.me))vib(16);
 /* only brushed: he has it still, a little out of his stride */
 if(o&&full<.45&&e2h(wx-o.e.vx,wy-o.e.vy)<1.7){const h=e2h(wx,wy)||1;o.e.ft={t:E.t,x:.25,ux:wx/h,uy:wy/h,T:.34};return}
 if(E.shot&&!E.shot.done)e2ShotEnd(E,'miss');if(E.pass)E.pass.live=0;
 if(o){if(E.kick&&E.kick.by===o)E.kick=null;if(o.e.skill)o.e.skill=null;o.e.rob=E.t+(e2Hu(o)?.36:e2Hu(q)?.60:.45)+.25*(1-e2At(o).dri/100);/* he needs a moment to see that it is gone and to stop his own weight */o.e.late=E.t+.34-.12*e2At(o).dri/100;rt(M,q.side,q.slot,.07);rt(M,o.side,o.slot,-.041);psTag(q,hasPS(P[q.id],'bru')?'bru':'int')||q.side===0&&t.mine&&tagP(q,'Clean tackle');if(!o.pose||o.pose==='trap'){o.pose=null;/* the ball is gone from under his foot */if(rl>4.5)e2Wobble(o,t.a>0?1:-1,420)}}
 E.own=null;E.lt=q;E.lts=q.side;E.tid++;E.chain=[];E.du=null;E.scr=E.t+.5;E.tkc={q,t:E.t+1.1};q.e.rob=E.t+.17-.08*t.s;b.vx=wx;b.vy=wy;b.vz=Math.max(0,(1-full)*rl*.22-.2);b.z=Math.max(b.z,0);b.x+=nx*.03;b.y+=ny*.03}
/* the boot, or the shin behind it, on the other man's leg */
function e2TkMan(E,t,o,vx,vy){const q=t.q,b=E.ball,/* both had a foot in for the ball: that is a duel, not a kick */duel=t.k==='lunge'&&!t.bk&&!t.hit&&E.own===o&&e2h(b.x-t.fx,b.y-t.fy)<GP.tackle.contest;t.man=1;const rx=vx-o.e.vx,ry=vy-o.e.vy,v=e2h(rx,ry),J=v*(t.k==='slide'?1.05:.62)*(.72+.38*e2At(q).phy/100)*/* the ball has taken the sting out of it */(t.hit?t.k==='slide'?.75:.5:duel?.7:1),S=e2Stab(o),x=J/S,sd=(rx*o.e.vy-ry*o.e.vx)>0?1:-1,has=E.own===o;
 /* what it does to him */
 o.e.vx+=rx*.10*Math.min(1.5,x);o.e.vy+=ry*.10*Math.min(1.5,x);if(M.ctl&&(q===M.ctl.me||o===M.ctl.me))vib(x>1?28:12);if(x<GP.tackle.wobble)return;
 const k=x<(t.bk&&t.k==='lunge'?GP.tackle.nudge:GP.tackle.stagger)?'wobble':x<(duel?GP.tackle.fair:GP.tackle.fall)?'stagger':'fall';/* nobody goes down in a duel without a whistle, and a nudge from behind only makes him stumble with the ball */
 /* the referee looks at what happened. Ball first and then the man is a fair tackle, unless it comes from straight behind or far too hard. The man first is a foul
    when it stops him; if he just stumbles and still has the ball, play goes on. Standing up and from the front or the side it takes more: he has to go down (late), and when the foot
    was on its way to a ball that was there to be won, he has to be mown down (fair). From behind and with a slide there is no such allowance */
 const wild=x>GP.tackle.wild,foul=!(E.dead&&E.dead.free)&&(t.hit?wild||t.bk&&t.k==='slide'&&x>GP.tackle.behind:t.k==='slide'||t.bk?k!=='wobble':x>(duel?GP.tackle.fair:GP.tackle.late));
 if(k==='wobble')e2Wobble(o,sd,560);else setPose(o,k,k==='fall'?(foul?1900:1000):460,sd);if(k!=='wobble')dust(o.x,o.y,k==='fall'?8:3);
 if(foul){e2Foul(E,q,o,{slide:t.k==='slide',behind:t.bk,ugly:t.k==='slide'&&t.bk&&!t.hit,gone:!has,hard:t.hit,at:[t.fx,t.fy]});return}
 if(has&&k!=='wobble'){/* he goes over, the ball runs on */if(E.kick&&E.kick.by===o)E.kick=null;b.vx=o.e.vx*.8+vx*.12;b.vy=o.e.vy*.8+vy*.12;b.vz=0;E.own=null;E.lt=o;E.lts=o.side;E.tid++;E.chain=[];E.du=null;E.scr=E.t+.5;o.e.rob=E.t+.35;if(!t.hit)q.e.rob=E.t+.2}}
function e2Foul(E,q,o,{slide,behind,ugly,gone,hard,at}){const how=e2FoulWhy(P[o.id].last,{slide,behind,gone,hard});if(Math.random()<.7)e2Later(E,.55,()=>{if(!e2Locked(q))setPose(q,'appeal',1600)});SFX.whistle(1);const pen=Math.abs(o.e.y-e2oy(q.side))<16.5&&Math.abs(o.e.x-34)<20.16;M.fo[q.side]++;rt(M,q.side,q.slot,-.05);
 const [card,why]=e2Card(M,q,ugly,e2Thru(q,o),how);if(card)cardEv(M,q.side,q.slot,card===2);
 {const off=M.mods[q.side][q.slot]===0,wn=P[q.id].last,go=pen?`Penalty to ${o.side?M.B.ab:'you'}`:fkTo(o.side);note(card?off?'r':'y':'f',o.side,card?card===2?'Red card':off?'Second yellow: sent off':'Yellow card':pen?'Penalty':fkTo(o.side),card?`${wn}: ${why===how?why:why.toLowerCase()+(why==='Third foul'?', '+how:'')}. ${go}`:`${wn}: ${how}`,card?M.pl.indexOf(q):-1)}
 if(pen){feed(M,`PENALTY! ${nm(M,q.side,q.slot)} brings down ${nm(M,o.side,o.slot)}.`,'fl');e2Out('pen',o.side,34,e2gy(o.side)-e2dir(o.side)*11)}/* what the replay needs to know */
 else{feed(M,`Free kick to ${esc(M.sq[o.side].ab)}. ${nm(M,q.side,q.slot)} brings him down.`,'fl');e2Out('fk',o.side,o.e.x,o.e.y)}
 if(E.dead&&!M.on&&(card||pen||e2Hu(q)||e2Hu(o)))E.dead.fo={g:M.rec&&M.rec.length?M.rec[M.rec.length-1].t:0,at:at||[o.e.x,o.e.y],q:M.pl.indexOf(q),o:M.pl.indexOf(o)}}
/* what he did, in words that say what you should have seen. n: the name of the man who was hit */
const e2FoulWhy=(n,{slide,behind,gone,hard})=>hard?'got the ball, but went in far too hard':gone?`too late, ${n} had already played the ball`:slide?behind?`slid into ${n} from behind`:`slid into ${n}, not the ball`:behind?`kicked ${n} from behind`:`hit ${n}’s leg, not the ball`;
/* what he sees before he goes in. d: how much too far away the ball will be when his foot is there; leg: the other man's leg is in the way; open: how far the ball
   is from the nearest foot of the man who has it. A poor defender believes he reaches further than he does */
function e2TkSee(E,q,o,k){const c=TKC[k],s=e2TkSkill(q),T=c.T-c.Tk*s,b=E.ball,ux0=q.e.vx,uy0=q.e.vy,bx=b.x+b.vx*T-q.e.x-ux0*T,by=b.y+b.vy*T-q.e.y-uy0*T,d=e2h(bx,by)||.01,R=(c.R+c.Rk*s+(k==='slide'?.55:.12))*(1+.14*(1-s)),F=e2Feet(o,TKF);let leg=false,open=9;
 for(let f=0;f<4;f+=2){const x=F[f]+(o.e.vx-ux0)*T-q.e.x,y=F[f+1]+(o.e.vy-uy0)*T-q.e.y,al=(x*bx+y*by)/d;if(al>0&&al<d-.10&&Math.abs(x*by-y*bx)/d<TKC.leg+.05)leg=true;open=Math.min(open,e2h(F[f]-b.x,F[f+1]-b.y))}
 return{d:d-R,leg,open,dq:d,s}}
function e2Tackles(E,dt){const o=E.own;if(!o||(E.dead&&E.dead.gkh))return;const hu=e2Hu(o);
 for(const q of e2Team(1-o.side)){const kt=q.e.kmT&&E.t<q.e.kmTo?q.e.kmT:null;if(q.slot===0||q.e.kmHold>E.t&&!kt||e2Committed(q)||q.e.tk>0&&!kt)continue;
  if(!kt&&(q.e.rob>E.t||/* in a side you play yourself nobody puts a foot in unless you press Tackle or Slide: the others only stand in the way, lean in and pick up what runs loose */e2Mine(q)))continue;
  const d=e2h(q.e.x-o.e.x,q.e.y-o.e.y);if(d>3.2)continue;
  if(kt){/* pressed early: he takes the step first and puts his foot in when he gets there */const V=e2TkSee(E,q,o,kt==='slide'?'slide':'lunge');if(V.d<=0||kt!=='slide'&&e2Hu(q)&&q.e.kmTo-E.t<=.14)e2TkStart(E,q,kt==='slide'?'slide':'lunge',e2Hu(q));continue}
  if(o.e.skill&&o.e.skill.hu&&o.e.skill.D===q)continue;/* shoulder to shoulder he uses his body, not his feet */if(E.du&&E.du.k==='run'&&E.du.q===q&&E.du.t<1.3)continue;
  if(E.tks&&E.tks.length)continue;/* one at a time */
  /* straight behind a man who runs there is a leg in the way of the ball. He follows him, and waits until he is beside him or the ball has got away */{const v=e2h(o.e.vx,o.e.vy);if(v>1.5&&(q.e.x-o.e.x)*o.e.vx+(q.e.y-o.e.y)*o.e.vy<-.5*v*d&&e2h(E.ball.x-o.e.x,E.ball.y-o.e.y)<1.1&&!(q.e.rnd>E.t))continue}
  const V=e2TkSee(E,q,o,'lunge'),hd=e2Hard(q.side),rnd=q.e.rnd>E.t;if(rnd)V.leg=false;
  if(hu){if(V.d>0||V.leg||!rnd&&!e2MayTackle(E,q,o,dt))continue;E.tkT=E.t+(E.du&&E.du.k==='shield'?2.0:1.9)-.35*Math.min(1,hd)}
  else{/* he waits for the ball to come away from the other man's foot; close to his own goal, or when he has been waiting, he cannot be as choosy */
   if(E.t-(q.e.jkT??-9)>.4)q.e.jk=0;q.e.jkT=E.t;if(d<1.9)q.e.jk=(q.e.jk||0)+dt;const got=E.t-(o.e.got||-9),need=.52+/* he has just taken it and has it close: no opening unless the touch was poor */(got<.7&&!(o.e.ft&&o.e.ft.x>.35)?.16:0)-.10*V.s-.22*Math.min(1,(q.e.jk||0)/.8)-(Math.abs(o.e.y-e2oy(q.side))<30?.10:0);
   if(V.d>0||V.leg||V.open<need&&!rnd){/* he is getting away: the last way to stop him is off his feet */const Z=V.d>.15&&!V.leg&&!(q.e.slT>E.t)&&!((E.slS||[])[q.side]>E.t)&&e2h(o.e.vx,o.e.vy)>5&&Math.abs(o.e.y-e2oy(q.side))<30&&V.s>.5&&V.open>.62&&/* not through him: only from where he can see the ball */(q.e.x-o.e.x)*o.e.vx+(q.e.y-o.e.y)*o.e.vy>-.35*e2h(o.e.vx,o.e.vy)?e2TkSee(E,q,o,'slide'):null;if(!Z||Z.d>-.12||Z.leg||M.yc[q.side+'-'+q.id])continue;q.e.slT=E.t+40;/* and not the whole back line one after the other */(E.slS||(E.slS=[0,0]))[q.side]=E.t+25;e2TkStart(E,q,'slide');q.e.tk=1.4;continue}}
  e2TkStart(E,q,'lunge');q.e.jk=0;q.e.tk=GP.tackle.pause-.4*V.s;return}}
/* through on goal: nobody but this man left between him and the keeper */
const e2Thru=(q,o)=>{const gy=e2oy(q.side),m=Math.abs(o.e.y-gy);return m<38&&Math.abs(o.e.x-34)<21&&!e2Team(q.side).some(p=>p!==q&&p.slot&&Math.abs(p.e.y-gy)<m-.5&&Math.abs(p.e.x-o.e.x)<16)};
/* the rules for cards, with no luck in them. Off his feet from straight behind without the ball: always a foul, always yellow, red if the man was through on goal.
   Any other foul on a man who is through: yellow. A player's third foul: yellow */
function e2Card(M,q,ugly,thru,how){const k=q.side+'-'+q.id,n=(M.pf=M.pf||{})[k]=(M.pf[k]||0)+1;
 if(ugly)return[thru?2:1,thru?'Slide tackle from behind, last man':'Slide tackle from behind'];if(thru)return[1,'Fouled the man through on goal'];if(n===3)return[1,'Third foul'];
 return[0,how]}
/* your own tackle is decided by what you see, not by a dice: can his foot get to the ball? 0 out of reach, 1 right in front of it.
   shut: the other man's body is in the way. Then you foul him or bounce off, so go round him first */
function e2Reach(E,q,o,slide){const b=E.ball,bx=b.x-q.e.x,by=b.y-q.e.y,dq=e2h(bx,by)||.01,ox=o.e.x-q.e.x,oy=o.e.y-q.e.y,al=(ox*bx+oy*by)/dq,sd=Math.abs(ox*by-oy*bx)/dq,db=e2h(b.x-o.e.x,b.y-o.e.y);
 return{r:e2cl(((slide?2.1:1.6)-dq)/.65,0,1),shut:al>0&&al<dq-.12&&sd<.34,near:dq<db,loose:db>.75,dq}}
/* you run on to a ball that is closer to you than to him, with nobody in between: it is yours, no button needed */
function e2Nick(E){const o=E.own;if(!o||!o.slot||E.dead||E.kick||o.e.skill||E.t-(o.e.got||0)<.35)return false;const C=e2CtlOf(1-o.side),q=C&&C.me;if(!q||!q.slot||q.gone||e2Committed(q)||q.e.rob>E.t||e2h(C.jx,C.jy)<.15||E.ball.z>.6)return false;
 const R=e2Reach(E,q,o),b=E.ball;if(R.dq>.62||R.shut||R.dq>e2h(b.x-o.e.x,b.y-o.e.y)-.10||((b.x-q.e.x)*C.jx+(b.y-q.e.y)*C.jy)<-.1)return false;
 E.own=null;E.lt=q;E.lts=q.side;E.tid++;E.chain=[];o.e.rob=E.t+.7;E.du=null;rt(M,q.side,q.slot,.05);rt(M,o.side,o.slot,-.03);SFX.kick(.4);if(M.ctl&&q===M.ctl.me)vib(16);E.own=q;e2Gain(E,q,0);return true}
