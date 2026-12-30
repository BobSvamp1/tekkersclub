/* ---------- the man on the ball decides ---------- */
/* Score viable passes only. Style never bypasses interception or reach checks. */
function e2PassBias(E,o,q,mode,x,y,d,ps){
 const s=o.side,style=M.tc[s].s,forward=(y-o.e.y)*e2dir(s);
 if(!q.slot||style==='bal')return 0;
 if(style==='poss')return mode==='g'&&d<=19?.032*ps*ps*(1+Math.max(0,M.tc[s].ps||0)*.4):d>25?-.012:0;
 if(style==='wing')return Math.abs(x-34)>18&&forward>-4&&Math.abs(o.e.x-34)<18?.052*ps:0;
 if(style==='counter'&&e2Break(E,s)&&forward>5)
  return ps*(mode==='t'?.064:.043)*Math.min(1,forward/12);
 if(style==='long'&&d>=22&&forward>14){
  const target=FORM[q.f][q.slot].p==='ST';
  return ps*(target?.066+.025*e2At(q).phy/100:.042);
 }
 return 0;
}
/* how much of a hurry a side is in, 0 to 1. A match breathes: spells of keeping the ball, and then it goes quickly. It follows from what is going on: they have just won it with the other
   side out of place, they are behind and the clock is running, they are ahead and have all the time in the world, how the coach wants to play, how tired they are */
function e2Tempo(E,s){const C=E.tem||(E.tem=[]),c=C[s];if(c&&E.t-c[0]<.5&&E.t>=c[0])return c[1];const st=(M.tc[s]||{}).s,d=M.g[s]-M.g[1-s],m=E.mt||M.min||0,late=e2cl((m-62)/25,0,1),wave=Math.sin(m*.21+s*2.4+(M.sq[s].xi[1]%7))*.13;
 let v=GP.ai.tempo+wave+(st==='poss'?-.14:st==='counter'?.06:st==='long'?.14:0)+(e2Break(E,s)?(st==='poss'?.16:.34):0)+((M.tc[s]||{}).at||0)*.08-late*.16*e2cl(d,-2,2);
 {let q=0,n=0;for(const x of M.sta&&M.sta[s]||[]){q+=x;n++}if(n)v-=.12*e2cl((78-q/n)/30,0,1)}
 v=e2cl(v,.08,1);C[s]=[E.t,v];return v}
function e2Decide(E,o,only){const e=o.e,a=e2At(o),s=o.side,dir=e2dir(s),opp=e2Team(1-s),mates=e2Team(s).filter(q=>q!==o),press=e2Press(o),gk=o.slot===0;
 const at0=(M.tc[s]||{}).at||0,/* a side told to attack takes the chance sooner, one told to be careful keeps the ball a little longer */chainT=E.t-(E.possT||E.t),risk=e2cl((chainT-6+at0*7)/12+Math.max(0,at0)*.25,0,1),vis=(a.pas*.6+a.ovr*.4)/100,hd=e2Hard(s),/* sharper sides see the pass, play forward and are not afraid to lose it high up */nz=()=>e2rn()*(1-.6*hd)*.022*Math.pow(Math.max(.05,1.15-vis),1.6),tq=.25+.5*e2TQ(s),near=e2h(e.x-34,e.y-e2gy(s))<34,lose=(x,y)=>((GP.ai.lose+GP.ai.loseTeam*tq-.08*risk*(1-tq*.7))*e2V(1-s,x,y)+.004+.012*tq)*(1-.5*hd)*(near?1-.45*tq:1),cur=e2V(s,e.x,e.y);
 const tem=e2Tempo(E,s),pat=1-tem;
 const nat=only||e2Hu(o)?null:e2Nature(o),dgn=e2h(e.x-34,e.y-e2gy(s));let best={k:'hold',u:cur*(.9-press*.3)-press*lose(e.x,e.y)*.4+nz()};const take=c=>{if(nat)c.u+=e2Lean(nat,o,c,dgn,press);if(E.col)E.col.push(c);if(c.u>best.u)best=c};
 const dg=e2h(e.x-34,e.y-e2gy(s)),/* getting into the box is worth something in itself */box=(x,y)=>dg>12&&Math.abs(y-e2gy(s))<14.5&&Math.abs(x-34)<13?(GP.ai.box+.06*hd+.095*tq+.03*risk)*(1-e2cl((14-dg)/4,0,1)):0;
 if(!gk&&only!=='pass'&&dg<33){const xg=e2Xg(s,e.x,e.y)*(1-.5*e2Block(o))*(.72+a.sho/100*.5)*(1-.3*press);const far=dg<11?1:Math.exp(-(dg-11)/(5.8+e2cl((a.sho-70)/8,0,2.5)));take({k:'shot',u:xg*(GP.ai.shoot+GP.ai.shootTeam*tq)*far*(1+.6*risk+.3*at0)+(dg<12?.03:0)+(dg<27&&a.sho>78?.012:0)+(press>.7&&dg<22?.015:0)+nz(),xg})}
 const vr=7.6;
 const noOff=/^(throw|corner|gk|ko)$/.test(E.rsK||''),oln=noOff?0:e2OffLine(E,s);
 for(const q of mates){if(e2Locked(q))continue;const qoff=!noOff&&e2IsOff(E,q,oln);if(qoff&&!(e2Hu(o))&&Math.random()<.8)continue;const qa=e2At(q),qv=e2Top(qa);
  for(const mode of q.e.role==='ATT'||q.e.role==='MID'?['g','l','t']:['g','l']){
   let tx=q.e.x,ty=q.e.y;if(mode==='t'){const qs=e2h(q.e.vx,q.e.vy),L=8+((q.k||1)*13)%6;if(qs>4&&q.e.vy*dir>2){const tt=e2cl(e2h(q.e.x-e.x,q.e.y-e.y)/14,.6,2);tx=e2cl(q.e.x+q.e.vx*tt,4,64);ty=e2cl(q.e.y+q.e.vy*tt,2.5,102.5)}else{tx=e2cl(q.e.x+(34-q.e.x)*.15,4,64);ty=e2cl(q.e.y+dir*L,2.5,102.5)}if((ty-q.e.y)*dir<3)continue}
   let d=e2h(tx-e.x,ty-e.y);if(d<4||d>(gk?62:mode==='g'?42:58))continue;if(mode==='l'&&d<16)continue;
   const v0=mode==='l'?e2cl(GP.pass.loft+d*GP.pass.loftDist,GP.pass.loftMin,GP.pass.loftMax):e2PassV(d),tb=d/(mode==='l'?v0*.92:v0*Math.max(.62,.83-.005*d));
   if(mode==='g'){tx=e2cl(q.e.x+q.e.vx*tb*.7,1,67);ty=e2cl(q.e.y+q.e.vy*tb*.7,1,104);d=e2h(tx-e.x,ty-e.y)}
   const tr=e2h(tx-q.e.x,ty-q.e.y)/qv,/* a defender has to turn when somebody goes past him at speed */rl=mode==='t'&&q.e.mv&&q.e.mv.tid?.25+.35*e2Read(q):0;let mm=9;
   for(const r of opp){const rx=r.e.x,ry=r.e.y,rv=r.slot===0?6:(GP.move.base+e2At(r).pac/100*GP.move.pace*.9)*GP.move.scale;
    if(mode==='g'){const ux=tx-e.x,uy=ty-e.y,L2=ux*ux+uy*uy,u=e2cl(((rx-e.x)*ux+(ry-e.y)*uy)/L2,0,1),px=e.x+ux*u,py=e.y+uy*u,t=u*tb,m=e2h(rx-px,ry-py)-(.75+rv*Math.max(0,t-GP.ai.cutReact));if(m<mm)mm=m}
    const to=e2h(rx-tx,ry-ty)/rv,m2=(to+(r.slot?rl:0)-Math.max(tr,mode==='g'?0:tb))*5.5+(mode==='g'?1.2:0);if(m2<mm)mm=m2}
   if(mode!=='g'&&tr>tb+.8)continue;if(mm<-.6&&press<.75&&!gk&&!(e2Hu(o))&&!(mm>-1.5&&M.ctl&&M.ctl.call&&M.ctl.me===q&&s===0))continue;
   const acc=1-(100-a.pas)/100*d/(mode==='l'?55:80)-press*(.04+.3*(1-a.pas/100)),ps=e2cl(.5+mm*.3,.02,.97)*e2cl(acc,.3,1);
   let dOp=9;for(const r of opp)dOp=Math.min(dOp,e2h(r.e.x-tx,r.e.y-ty));const pr=e2cl(1-(dOp-1)/6,0,1);
   const va=e2V(s,tx,ty)*(1-.35*pr)*(mode==='t'?1.2:1)+(q.slot===0?-.01:0)+(ty-e.y)*dir*.0014*(1+1.3*hd+(at0<0?.7:1.3)*at0),u=ps*(va+(mode==='l'?0:box(tx,ty)))-(1-ps)*lose(tx,ty)+nz()-(mode==='l'?.013+.022*pat+(d>32?.008:0):0)+/* nothing on in front: back or across to a free man, and start again */(mode==='g'&&(ty-e.y)*dir<3&&q.slot?.012*pat*ps*(1-pr)*(1+.8*press)*(near?.4:1):0)-(gk&&mode==='l'&&d>40?.004:0)
    /* he does not give it away for nothing: a pass that will probably be lost has to be worth a lot, a ball into space most of all when nobody is running there */
    -Math.max(0,(mode==='t'?.76+.10*pat:.70)+.15*tq-ps)*(mode==='g'?.11:.17)*(gk?.5:1)-(mode==='t'?.006*pat:0)-(mode==='t'&&!(q.e.role2==='run')?.045*(1-.5*Math.min(1,Math.max(0,(40-Math.abs(ty-e2gy(s)))/25))):0);
   /* Prefer a clear pull-back to a free runner over forcing a narrow shot. */
   const pull=mode==='g'&&q.e.role2==='cutback'&&Math.abs(e.x-34)>14&&
    (e.y-ty)*dir>1&&Math.abs(ty-e2gy(s))<17&&Math.abs(tx-34)<10&&mm>0;
   // Reward a safe outlet under pressure and an onside runner after a regain.
   // Apply only to autonomous decisions, never to manual pass targeting.
   const forward=(ty-e.y)*dir;
   let outlet=0;
   if(!only&&!qoff&&q.slot&&ps>.55&&mm>0){
    if(mode==='g'&&d<21&&forward>-6)outlet=.018*press*ps*(1-pr);
    if(forward>5&&e2Break(E,s)&&q.e.role2==='run')outlet+=.023*ps*(1-pr);
   }
   take({k:'pass',mode,off:qoff,to:q,tx,ty,u:u+outlet+e2PassBias(E,o,q,mode,tx,ty,d,ps)+e2RunBias(E,q,mode,ps,(ty-e.y)*dir)+e2CallBias(q,mode,ps)+(pull?.085*ps*(1-pr):0)+Math.min(.012,(E.t-(e.got||E.t))*.004)/* the far side is empty: the ball gets there before they do */+(dOp>8&&Math.abs(tx-e.x)>22&&ps>.6?.010*vis*(1+(at0>0?0:.4)):0),d,ps})}}
 if(!gk&&(e.x<14||e.x>54)&&Math.abs(e.y-e2gy(s))<32){for(const q of mates){if(q.slot===0||e2Locked(q)||!noOff&&e2IsOff(E,q,oln))continue;const qy=Math.abs(q.e.y-e2gy(s)),qx=Math.abs(q.e.x-34);if(qy>17||qx>13)continue;let dOp=9;for(const r of opp)dOp=Math.min(dOp,e2h(r.e.x-q.e.x,r.e.y-q.e.y));const qa=e2At(q),win=e2cl(.35+(dOp-1)*.12+(qa.phy-70)/150+(hasPS(P[q.id],'aer')?.12:0),.08,.8),xg=e2Xg(s,q.e.x,q.e.y)*.55;
   take({k:'pass',mode:'l',cross:1,to:q,tx:q.e.x+(Math.random()-.5)*1.5,ty:q.e.y,d:e2h(q.e.x-e.x,q.e.y-e.y),u:win*(xg*2.1+.045+(M.tc[s].s==='wing'?.045:0))+(1-win)*.02-(1-win)*lose(e.x,e.y)*.3+nz()})}}
 if(!gk&&only!=='pass'){const g=Math.atan2(34-e.x,(e2gy(s)-e.y));for(const off of[0,-.55,.55,-1.15,1.15,-1.9,1.9]){const an=g+off,ux=Math.sin(an),uy=Math.cos(an),L=5,x=e2cl(e.x+ux*L,1.5,66.5),y=e2cl(e.y+uy*L,1,104);
   let sp=9;for(const r of opp)sp=Math.min(sp,e2h(r.e.x-x,r.e.y-y)-1.4);const ps=e2cl(.55+.08*hd+sp*.11+(a.dri-70)/100*.75-press*.3,.04,.95);take({k:'drib',ux,uy,u:ps*(e2V(s,x,y)+box(x,y))-(1-ps)*lose(e.x,e.y)*.85+nz()-.002+uy*dir*(.004+.008*hd)})}}
 /* a trick to get past the man in front */
 if(!gk&&only!=='pass'&&a.dri>=60&&!e.skill&&E.t-(e.skT||0)>1.6){const g=Math.atan2(34-e.x,(e2gy(s)-e.y));let D=null,dd=2.9;for(const r of opp){if(r.slot===0||e2Committed(r))continue;const rx=r.e.x-e.x,ry=r.e.y-e.y,d=e2h(rx,ry);if(d<dd&&(rx*Math.sin(g)+ry*Math.cos(g))>.2){dd=d;D=r}}
  if(D){const da=e2At(D),tech=hasPS(P[o.id],'tech'),ps=e2cl(.27+(a.dri-da.def)/100*1.2+(tech?.12:0)+(a.dri-75)/100*.4,.08,.86),x=e.x+Math.sin(g)*6,y=e.y+Math.cos(g)*6;if(ps>.42)take({k:'skill',D,ps,u:ps*e2V(s,x,y)*1.12-(1-ps)*lose(e.x,e.y)*1.4-.006*pat-Math.max(0,.56-ps)*.12+nz()+(a.dri>84?.004:0)})}}
 if(!gk&&press>.72&&((e.role==='DEF'&&(e.y-e2oy(s))*dir<30)||(tq<.45&&(e.y-e2oy(s))*dir<34)))take({k:'clear',u:.012+(.45-tq)*.06+nz()*.5});
 return best}
function e2Block(o){let n=0;const gy=e2gy(o.side);for(const r of M.pl){if(r.gone||r.side===o.side||r.slot===0)continue;const ux=34-o.e.x,uy=gy-o.e.y,L2=ux*ux+uy*uy,u=((r.e.x-o.e.x)*ux+(r.e.y-o.e.y)*uy)/L2;if(u<0||u>1)continue;const d=e2h(r.e.x-(o.e.x+ux*u),r.e.y-(o.e.y+uy*u));if(d<1.4)n+=1-d/1.4}return e2cl(n*.55,0,1)}
/* height at the goal for a held shot: along the ground, into the net at waist and head height, under the bar at about four fifths, over it when you hold too long */
const e2ShotZ=pw=>{const SHOT_MAX=GP.shot.over,u=e2cl((pw-.3)/.7,0,1);return .2+(FRAME.height-2*FRAME.ball-.23)*Math.pow(u/SHOT_MAX,1.35)+(u>SHOT_MAX?(u-SHOT_MAX)/(1-SHOT_MAX)*1.5:0)};
/* where you are aiming: the angle between the stick and the middle of the goal, seen from the ball. Straight at the goal is the middle,
   a little to the side is a little to the side, and about 40 degrees is right inside the post. Null with the stick at rest */
function e2ShotAim(s,x,y,jx,jy){const m=e2h(jx,jy);if(!(m>.22))return null;const f=Math.max(.5,(e2gy(s)-y)*e2dir(s)),up=jy*e2dir(s);let u=Math.atan2(jx,up)-Math.atan2(34-x,f);if(u>Math.PI)u-=2*Math.PI;else if(u<-Math.PI)u+=2*Math.PI;
 if(Math.abs(u)>1.9)u=Math.sign(jx||u);/* running away from goal: only left or right counts */return 34+Math.sign(u)*Math.pow(Math.min(1,Math.abs(u)/GP.shot.angle),.9)*GP.shot.width}
/* the thumb often leaves the stick a moment before the button: the last direction still counts */
function e2AimOf(C){if(!C)return[0,0];if(e2h(C.jx,C.jy)>.22)return[C.jx,C.jy];return C.aj&&inNow()-C.aj.t<320?[C.aj.x,C.aj.y]:[0,0]}
const e2AimSee=C=>{if(e2h(C.jx,C.jy)>.22)C.aj={x:C.jx,y:C.jy,t:inNow()}};
/* the time from the decision to the strike: a short pass is a flick of the ankle, a long one or a shot needs the leg drawn back. Quicker with a man on him */
function e2Wind(o,c){const W=GP.pass,t=c.k==='shot'?GP.shot.wind:c.k==='clear'?.15:c.cross||c.mode==='l'?W.windLoft:c.mode==='t'||(c.d||0)>15?W.windLong:W.wind;return t-(e2Press(o)>.7?W.windHurry:0)}
function e2Act(E,o,c){const e=o.e;e.cd=(GP.ai.think+Math.random()*GP.ai.thinkAdd)*(1-.4*e2Hard(o.side));
 if(c.k==='skill'){const st=e2Stars(o),pool=['body','step','roll','step','cro','roul','stop','elas'].filter(k=>skillMove(k).star<=st),k=c.mv||pool[Math.floor(Math.random()*pool.length)],face=e.look!=null&&E.t-(e.lookT??-9)<.1?e.look:e2h(e.vx,e.vy)>.6?Math.atan2(e.vx,e.vy):e.lf?Math.atan2(e.lf[0],e.lf[1]):Math.atan2(34-e.x,e2gy(o.side)-e.y);
  /* sw: the clock of the match, for as long as he waits for the ball to come to his boot */
  e.skill={k,t:E.t,t0:E.t,wait:1,D:c.D,ok:null,ps:c.ps,side:c.sd||(Math.random()<.5?-1:1),h0:face,v0:e2h(e.vx,e.vy),exit:0,fx:Math.sin(face),fy:Math.cos(face)};e.skT=E.t;e.cd=.6;
  /* the computer goes for the goal, on the side he has picked */if(!e2Hu(o)){const g=Math.atan2(34-e.x,e2gy(o.side)-e.y);e.skill.ang=skillExit(k,e.skill.side,skillMove(k).ang>=90?null:Math.atan2(Math.sin(g+e.skill.side*.75-face),Math.cos(g+e.skill.side*.75-face)))}
  if(o.side===0||Math.random()<.5)tagP(o,skillMove(k).name,1);e.run=0;e.jog=1;return}
 if(c.k==='drib'){e.dd=[c.ux,c.uy];e.tx=e.x+c.ux*7;e.ty=e.y+c.uy*7;e.run=e2Press(o)<.4&&c.u>.05?1:0;e.jog=0;return}
 if(c.k==='hold'){const s=o.side,dir=e2dir(s);let bx=0,by=0;for(const r of e2Team(1-s)){const d=e2h(r.e.x-e.x,r.e.y-e.y);if(d<6){bx-=(r.e.x-e.x)/d;by-=(r.e.y-e.y)/d}}const l=e2h(bx,by);e.dd=l?[bx/l,by/l]:[0,dir];e.tx=e.x+e.dd[0]*3;e.ty=e.y+e.dd[1]*3;e.run=0;e.jog=1;e.cd=.22;return}
 const k={by:o,t:c.punt?.44:c.throw&&!o.slot?.40:e2Wind(o,c),...c};if(c.cross)k.cross=1;if(c.k==='shot'){const gk=e2GK(1-o.side),side=gk&&gk.e.x>34?-1:1,sd=c.aim!=null&&Math.abs(c.aim)>.3?Math.sign(c.aim):side;if(c.aim!=null||c.pen||!gk){k.tx=34+sd*(E2C.GW-.5-Math.random()*1.0);k.tz=.25+Math.random()*Math.random()*1.9}else{const q=e2Corner(E,o,gk);k.tx=q[0];k.tz=q[1]}k.ty=e2gy(o.side);if(c.aim!=null&&!c.pen){const X=e2ShotAim(o.side,E.ball.x,E.ball.y,c.aim,c.aimY||0);k.tx=X!=null?X:34+side*2.2;/* no direction at all: the open side */k.aimed=1}if(c.pw!=null&&!c.pen)k.tz=e2ShotZ(c.pw)+Math.random()*.25}
 if(c.k==='clear'){const s=o.side;k.tx=e2cl(e.x+(Math.random()-.5)*30,6,62);k.ty=e2cl(e.y+e2dir(s)*(35+Math.random()*15),5,100);k.mode='l'}
 if(o.slot&&!E.dead&&!E.rsK&&!E.so)k.stride=passStride(e,k,GP.move);
 E.kick=k;e.dd=null;e.tx=e.x;e.ty=e.y;
 /* a player you have made prefers one foot: he uses it when he can, and is less sure with the other */let kd=(k.tx||e.x)>e.x?1:-1;{const cu=o.slot&&custOf(o.id);if(cu&&cu.ft&&cu.ft!=='B'){const st=cu.ft==='L'?-1:1;if(kd!==st){if(Math.abs((k.tx??e.x)-e.x)<.42*Math.abs((k.ty??e.y)-e.y))kd=st;else k.wk=1}}}
 // This step already counts toward the wind-up, before the pose clock advances.
 const style=k.k==='shot'?e2ShotStyle(o,k):k.k==='clear'?'clear':k.cross?'cross':k.mode==='l'?'loft':k.d>15?'driven':'short';
 o.kickTo={x:(k.tx??e.x)/68,y:(k.ty??e.y)/105,style,hit:(Math.ceil(k.t*60)-1)*1000/60};if(c.pw!=null)o.kickTo.pw=c.pw;{const cu=o.slot&&custOf(o.id);if(cu&&(cu.ft==='L'||cu.ft==='R'))o.kickTo.ft=kd}
 setPose(o,o.slot===0&&c.throw?'throw':o.slot===0&&c.punt?'punt':'kick',o.slot===0?(c.punt?1000:c.throw?880:420):Math.round(o.kickTo.hit+205),kd)}
const e2GK=s=>M.pl.find(p=>p.side===s&&p.slot===0&&!p.gone);
/* how many stars he has for tricks: his dribbling, and one more for a Technical player */
const e2Stars=o=>skillStars(matchCard(o).st[3],hasPS(P[o.id],'tech'));
/* Does he fall for it? He does when he has his weight the wrong way: when he comes in fast, when he is already moving to the other side, when the trick is done at the right
   distance, not on top of him and not three metres off. How good the two are moves the line (ps, from their skills), it does not draw lots */
function e2SkillFool(E,o,k){const D=k.D;if(!D)return 1;const dx=o.e.x-D.e.x,dy=o.e.y-D.e.y,d=e2h(dx,dy)||1,cl=(D.e.vx*dx+D.e.vy*dy)/d,lat=(D.e.vx*dy-D.e.vy*dx)/d*(k.side||1);
 return k.ps-.5+e2cl(.055*(cl-1.2),-.12,.24)+e2cl(lat*.05,-.12,.15)-.28*Math.max(0,Math.abs(d-1.35)-.55)+(D.pose==='wobble'?.12:0)+e2rn()*.03}
function e2SkillRes(E,o){const e=o.e,k=e.skill,D=k.D;if(k.wait||E.t-k.t<skillLength(k.k)-.009)return;e.skill=null;if(k.ok==null){k.fool=e2SkillFool(E,o,k);k.ok=k.fool>0}
 if(E.own===o)e2SkillOut(E,o,k);
 // The challenge may already have been settled during the feint.
 if(!D||D.gone||e2Committed(D)||E.own!==o)return;
 const s=o.side,dir=e2dir(s),side=k.side;
 if(k.ok){/* past him: wrong-footed defender, burst away at an angle */const hu=k.hu;D.e.beat=hu?{tap:.8,spin:1.25,turn:.7}[hu]:1.3;D.e.tk=hu?D.e.beat:1.1;const falls=hu!=='turn'&&k.fool>(hu==='spin'?.30:.38)&&e2h(D.e.vx,D.e.vy)>2.5;setPose(D,falls?'fall':'stagger',falls?1050:480,-side);rt(M,s,o.slot,.08);if(hu)return;
  e.cd=.45;if(Math.random()<.3)feed(M,`${nm(M,s,o.slot)} ${pick(['leaves his man on the floor','dances past','skins','turns inside out'])} ${nm(M,D.side,D.slot)}.`,'fl')}
 else{/* he has read it: he goes in, and what his boot meets decides */rt(M,s,o.slot,-.03);if(!e2Mine(D)&&!(E.tks&&E.tks.length))e2TkStart(E,D,'lunge')}}
