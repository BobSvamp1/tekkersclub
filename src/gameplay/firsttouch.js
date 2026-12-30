/* ---------- a free ball: controlled, intercepted, headed or deflected ---------- */
/* when and where a ball in the air meets him, if both go on as they do: seconds, the metres it misses him by, its height then */
function e2AirMeet(E,p,off,zm){
 const b=E.ball,e=p.e,dx=e.x-b.x,dy=e.y-b.y,vx=b.vx-e.vx,vy=b.vy-e.vy,v2=vx*vx+vy*vy;
 if(v2<9||dx*dx+dy*dy>144)return null;
 const v=Math.sqrt(v2);let t=(dx*vx+dy*vy)/v2-off/v;
 /* zm: he goes to meet it before it has dropped below this */if(zm&&b.z>zm){const q=(b.vz+Math.sqrt(b.vz*b.vz+2*E2C.G*(b.z-zm)))/E2C.G;if(q<t)t=q}
 if(t<=0||t>.6)return null;
 /* how far his body is from where it ought to be: right behind the ball, on its own line */
 const mx=b.x+vx*t+vx/v*off-e.x,my=b.y+vy*t+vy/v*off-e.y;
 return{t,mx,my,miss:Math.sqrt(mx*mx+my*my),z:b.z+b.vz*t-.5*E2C.G*t*t}}
/* the ways to take a ball out of the air: how long before it he starts, how far behind it his body is, how fast he can still shift himself */
const AIRK={header:[.30,.55,2.6,720],nod:[.20,.40,3,540],chest:[.16,.22,1.7,540],thigh:[.16,.40,1.6,360]},
/* what he uses at which height. The men are drawn a third larger than the pitch is measured, and what the eye sees decides */
AIRH={leap:2.22,chest:1.2,thigh:.72},
/* he stoops for a lower one when you have asked for a header, when it comes too hard for his chest, or when there is a goal in it */
e2HeadZ=(E,p,bs)=>bs>=17||e2Ask(E,p)!=='ai'||e2h(p.e.x-34,p.e.y-e2gy(p.side))<16?1.3:1.6;
/* running, or bending down to it, his head is further in front of his feet */
const e2AirOff=(p,k,z)=>k==='nod'?.38+.04*Math.min(4,e2h(p.e.vx,p.e.vy))+Math.max(0,1.95-z)*1.05:AIRK[k][1];
/* He sees it coming, chooses, takes the last half step and starts in time, so that his head, chest or thigh is there when the ball is.
   Before this he only began when it had already reached him, and the ball turned round in the air a metre away from him */
function e2AirSee(E,p,dt){
 const e=p.e,A=e.am,b=E.ball;
 if(A){if(A.tid!==E.tid||p.pose!==A.k){e.am=null;return}
  const K=AIRK[A.k],m=e2AirMeet(E,p,A.off,A.zm);if(!m)return;A.off=e2AirOff(p,A.k,m.z);
  const v=Math.min(K[2],m.miss/Math.max(.03,m.t));if(m.miss>.02){e.x+=m.mx/m.miss*v*dt;e.y+=m.my/m.miss*v*dt}
  e2AirAt(p,b,A.off,m.z);/* a little earlier or later than he thought */p.pt+=e2cl((A.lead-m.t)*1000-p.pt,-7,7);return}
 if(p.pose||p===E.lt&&E.t-(E.kickT||0)<.45||e.hd===E.tid)return;
 let m=e2AirMeet(E,p,.42),zm=0;if(!m||m.t>.32||m.miss>.78||m.z<AIRH.thigh||m.z>2.85)return;
 const may=!e2ThrowMate(E,p)&&e2MayHead(E,p),bs=e2h(b.vx,b.vy);if(may&&m.z<1.62&&b.z>1.7&&e2HeadZ(E,p,bs)<1.5){/* it is dropping: a step forward, and he has it on his head after all */const q=e2AirMeet(E,p,.42,1.66);if(q&&q.miss<.95){m=q;zm=1.66}}
 const k=m.z>AIRH.leap?may?'header':null:may&&m.z>e2HeadZ(E,p,bs)?'nod':m.z>2.05?null:m.z>AIRH.chest?'chest':'thigh';
 if(!k)return;const K=AIRK[k];if(m.t>K[0]||m.t<.05)return;
 setPose(p,k,K[3],(b.x-e.x)*e2dir(p.side)<0?1:-1);p.pt=(K[0]-m.t)*1000;p.hc=K[0]*1000;e.am={tid:E.tid,k,lead:K[0],off:e2AirOff(p,k,m.z),zm};e2AirAt(p,b,e.am.off,m.z);
 /* he turns to it; a striker already half towards goal */
 let a=Math.atan2(-b.vx,-b.vy);if((k==='header'||k==='nod')&&e2h(e.x-34,e.y-e2gy(p.side))<17){const g=Math.atan2(34-e.x,e2gy(p.side)-e.y);a+=e2cl(Math.atan2(Math.sin(g-a),Math.cos(g-a)),-1.1,1.1)*.4}p.ay=a
}
/* where the ball is, seen from him, when they meet: the drawing brings his forehead or chest there */
function e2AirAt(p,b,off,z){const v=e2h(b.vx,b.vy)||1;p.air=[-b.vx/v*off,-b.vy/v*off,z]}
function e2AirHit(E,p,k){const b=E.ball;if(p.pose!==k){setPose(p,k,AIRK[k][3],b.x>p.e.x?1:-1);p.hc=AIRK[k][0]*1000;p.pt=p.hc*.8;p.ay=Math.atan2(-b.vx,-b.vy)}
 p.air=[b.x-p.e.x,b.y-p.e.y,b.z];p.e.am=null}
/* still on its way in: the ball is played at the nearest point, not as soon as it comes within reach */
const e2Closing=(b,p)=>{const dx=b.x-p.e.x,dy=b.y-p.e.y,d=e2h(dx,dy),A=p.e.am;if(A&&A.zm&&b.z<A.zm+.06&&d<.85)return false;return d>(A?A.off:.30)+.008*e2h(b.vx-p.e.vx,b.vy-p.e.vy)&&dx*(b.vx-p.e.vx)+dy*(b.vy-p.e.vy)<-1.5*d};
/* your players head the ball, or volley it, only when you have asked for it before it gets there: 'a' pass, 'b' shoot. Otherwise they bring it down.
   The one exception: an opponent's high ball into your own box is cleared, there is no Pass or Shoot to press then. 'ai': he decides himself */
const e2Ask=(E,p)=>{const C=e2Mine(p);if(!C)return'ai';if(C.buf&&E.t-C.buf.t<2.5)return C.buf.k==='b'?'b':'a';if(C.charge!=null)return'b';
 return E.lts!=null&&E.lts!==p.side&&Math.abs(p.e.y-e2oy(p.side))<18&&Math.abs(p.e.x-34)<22?'ai':null},
 /* nobody near him and nothing at stake: he lets it come down and takes it on the chest or the thigh */
 e2Free1=(E,p)=>{if(Math.min(Math.abs(p.e.y),Math.abs(105-p.e.y))<24)return false;for(const q of e2Team(1-p.side))if(q.slot&&e2h(q.e.x-p.e.x,q.e.y-p.e.y)<2.6)return false;return true},
 /* heading at this place: a shot only makes sense near the goal; further out he brings it down first and then shoots */
 e2MayHead=(E,p)=>{const k=e2Ask(E,p);return k==='ai'&&!e2Free1(E,p)||k==='a'||k==='b'&&e2h(p.e.x-34,p.e.y-e2gy(p.side))<17};
/* a throw-in to a team-mate is there to be brought down, not headed on (unless he can head it at goal) */
const e2ThrowMate=(E,p)=>!!(E.pass&&E.pass.live&&E.pass.throw&&E.pass.s===p.side&&e2h(p.e.x-34,p.e.y-e2gy(p.side))>14);
/* on his way into a volley: true when he has struck it */
function e2Volley(E,p,dt){const e=p.e,V=e.vp,b=E.ball,s=p.side,m=V.tid===E.tid&&p.pose===(V.ov?'bicycle':'kick')?e2AirMeet(E,p,V.off):null,d=e2h(b.x-e.x,b.y-e.y);
 if(V.tid!==E.tid||p.pose!==(V.ov?'bicycle':'kick')){e.vp=null;return false}
 if(m&&m.t>.012){const v=Math.min(2.4,m.miss/Math.max(.03,m.t));if(m.miss>.02){e.x+=m.mx/m.miss*v*dt;e.y+=m.my/m.miss*v*dt}
  V.off=V.ov?.05:.42+.30*e2cl((m.z-.3)/.9,0,1);if(p.kickTo&&!V.ov)p.kickTo.vol=m.z;e2AirAt(p,b,V.off,m.z);p.pt+=e2cl((V.lead-m.t)*1000-p.pt,-7,7);return false}
 e.vp=null;if(d>1.15||b.z>2.3||e2OffCall(E,p))return false;
 const k=V.k,hv=e2Mine(p),AV=hv&&Math.abs(hv.jx)>.3&&e2ShotAim(s,b.x,b.y,...e2AimOf(hv));if(AV){k.tx=AV;k.aimed=1}if(hv&&hv.pw!=null){k.pw=hv.pw;k.tz=e2ShotZ(k.pw)+Math.random()*.25}if(hv)hv.buf=hv.charge=hv.pw=null;p.pt=Math.max(p.pt,p.hc);p.air=[b.x-e.x,b.y-e.y,b.z];
 if(V.ov){tagP(p,'Overhead kick!',1);feed(M,`${nm(M,s,p.slot)} tries an overhead kick!`,'fl')}else if(Math.random()<.4)feed(M,`${nm(M,s,p.slot)} ${k.volley?'meets it on the volley!':'hits it first time!'}`,'fl');
 E.lt=p;E.lts=s;E.tid++;if(E.pass)E.pass.live=0;if(E.shot&&!E.shot.done)e2ShotEnd(E,'miss');E.kick=null;b.vz=0;SFX.kick(1);e2Launch(E,k);return true}
/* the back-pass law: a keeper may not handle a ball a team-mate has kicked or thrown to him, so he plays it with his feet.
   It holds until an opponent or an outfield team-mate has touched the ball. A header back to him is fine */
const e2BackPass=(E,p)=>p.slot===0&&(E.bp===p.side||!!(E.pass&&E.pass.live&&E.pass.s===p.side&&!E.pass.hd&&E.pass.by!==p));
/* a free kick at goal goes past your own men, they step aside */
const e2Aside=(E,p)=>!!(E.shot&&!E.shot.done&&E.shot.fk&&E.shot.s===p.side&&p.slot&&E.t-E.shot.t<1.2);
function e2Loose(E,dt){const b=E.ball,bs=e2h(b.vx,b.vy);E.tid=E.tid||1;
 const shp=E.shot&&!E.shot.done&&E.shot.plan&&E.shot.plan.on?E.shot.plan.gk:null;
 if((b.z>.45||b.vz>2)&&bs>3&&!E.dead)for(const p of M.pl){
  if(!p.gone&&p.slot&&!e2Locked(p)&&!p.e.vp)e2AirSee(E,p,dt);
 }
 if(b.z<.9&&bs>3&&!E.dead&&!(E.shot&&!E.shot.done))for(const p of M.pl)if(p.slot&&!p.gone&&!p.e.vp&&p!==E.lt&&!e2Locked(p)&&(!(E.pass&&E.pass.live)||E.pass.s===p.side))e2PrepareTrap(E,p);
 let cand=null,cd=9;for(const p of M.pl){if(p.gone||p===shp||p.e.vp||e2Aside(E,p)||p.pose==='header'&&p.pt<505||e2Locked(p)&&p.pose!=='dive')continue;const gk=p.slot===0,inBox=gk&&!e2BackPass(E,p)&&Math.abs(b.y-e2oy(p.side))<16.5&&Math.abs(b.x-34)<20.2,hz=inBox?2.6:p.pose==='jump'?2.9:e2ThrowMate(E,p)?1.9:!gk&&!e2MayHead(E,p)?2.05:gk?bs<17?1.5:1.05:e2HeadZ(E,p,bs);if(b.z>hz)continue;
  if(p===E.lt&&E.t-(E.kickT||0)<.45||p.e.rob>E.t)continue;
  const d=e2h(b.x-p.e.x,b.y-p.e.y),reach=inBox?1.1:e2Hu(p)?GP.touch.reachYou:GP.touch.reachAI;if(!gk&&b.z>.45&&p.slot&&bs>3&&e2Closing(b,p))continue;if(d<reach&&d<cd&&p.e.tried!==E.tid+'_'+Math.floor(E.t*4)){cd=d;cand=p}}
 /* volleys and overhead kicks: an attacker in or near the box can hit a dropping ball first time. He sees it coming and draws his leg back, so that the boot is there when the ball is */
 if(bs>4)for(const p of M.pl){const e=p.e;if(p.gone||p.slot===0)continue;
  if(e.vp){if(e2Volley(E,p,dt))return;continue}
  if(p.pose||e2Aside(E,p)||p===E.lt&&E.t-(E.kickT||0)<.45||e.vo===E.tid||e2ThrowMate(E,p))continue;const s=p.side,gy=e2gy(s),dg=e2h(e.x-34,e.y-gy);if(dg>24||(e.y-gy)*e2dir(s)>0)continue;
  let m=e2AirMeet(E,p,.5);if(m&&m.z>1.35||b.z>2.1)m=e2AirMeet(E,p,.05);if(!m||m.miss>.8||m.z>2.1)continue;const ask=e2Ask(E,p),a=e2At(p),ov=m.z>1.35;
  /* a pass along the ground: struck first time, if you pressed Shoot before it came; the computer does it in front of goal */
  const low=m.z<.3;if(low){m.z=0;if(ask==='ai'){if(!E.pass||!E.pass.live||E.pass.s!==s||dg>15||e2Xg(s,e.x,e.y)<.1)continue}else{const C=e2Mine(p);if(!C||!C.buf||C.buf.k!=='b')continue}}else if(dg>22)continue;if(m.t>(ov?.56:.25)||m.t<(ov?.40:.1)||!ov&&m.z>1.3||ask!=='ai'&&(ask!=='b'||ov))continue;
  e.vo=E.tid;const ok=E.pass&&E.pass.live&&E.pass.s===s;if(ov&&(a.dri<78||Math.random()>.25)||ask==='ai'&&Math.random()>(low?.15+Math.max(0,a.sho-55)/100:(ok?.4:.12)+a.sho/400))continue;
  const gk=e2GK(1-s),sd=gk&&gk.e.x>34?-1:1,k={by:p,k:'shot',ty:gy,tx:34+sd*(1.2+Math.random()*2.2),tz:.2+Math.random()*1.7,volley:low?0:1,first:1,xg:e2Xg(s,e.x,e.y)*(ov?.55:low?.9:.75)*(.6+a.sho/200),t:0},lead=ov?.59:.26,dd=b.x>e.x?1:-1;
  e.am=null;e.vp={tid:E.tid,ov,k,lead,off:ov?.05:.5};if(ov){setPose(p,'bicycle',950,dd);p.ay=Math.atan2(e.x-34,e.y-gy)}else{p.kickTo={x:k.tx/68,y:gy/105,style:'power',hit:lead*1000,vol:m.z};setPose(p,'kick',lead*1000+290,dd)}p.pt=(lead-m.t)*1000;p.hc=lead*1000;e2AirAt(p,b,.5,m.z)}
 /* headers: a ball in the air at head height near a player */
 if(!cand&&b.z>1.3&&b.z<2.9&&bs>4){for(const p of M.pl){if(p.gone||p.slot===0||p.e.vp||e2Locked(p)||e2ThrowMate(E,p)||!e2MayHead(E,p)||e2Aside(E,p))continue;const d=e2h(b.x-p.e.x,b.y-p.e.y);if(d<.85&&p.e.hd!==E.tid&&!(p===E.lt&&E.t-(E.kickT??-1)<.45)&&!e2Closing(b,p)&&(b.z<AIRH.leap+.08||p.pose==='header'&&p.pt>170&&p.pt<470)){
   e2Header(E,E.pass&&E.pass.live&&E.pass.air?e2Aerial(E,p):p);p.e.hd=E.tid;return
  }}}
 if(!cand)return;const p=cand,a=e2At(p),rel=e2h(b.vx-p.e.vx,b.vy-p.e.vy),bp=e2BackPass(E,p),gk=p.slot===0&&!bp&&Math.abs(b.y-e2oy(p.side))<16.5&&Math.abs(b.x-34)<20.2,mine=E.pass&&E.pass.live&&E.pass.s===p.side,opp=E.lt&&E.lt.side!==p.side;
 if(e2OffCall(E,p))return;
 p.e.tried=E.tid+'_'+Math.floor(E.t*4);
 /* no dice: x is how hard it is for him, 1 is the most he can take. Up to that he has it, the closer to 1 the further it gets away from him; beyond it the ball
    comes off him, and the way it goes is given by where it hit him */
 const T=e2Take(E,p,{gk,bp,mine,opp,rel}),blk=!!(E.shot&&!E.shot.done&&!gk);
 /* a shot: only what is really in its way stops it */
 if(blk){const own=E.shot.s===p.side,late=e2cl((E.t-E.shot.t-.12)/.25,0,1);if(T.m>(own?.24:.27+.24*late*(.5+.5*e2cl((a.def-45)/50,0,1))))return}
 if(T.x<=1){p.e.rx=T.x;e2Gain(E,p,gk);p.e.rx=null;if(bp&&E.own===p)E.bp=p.side}
 else{E.bp=bp?p.side:null;const over=e2cl(T.x-1,0,1.2),keep=blk?.55:.16+.42*over,an=T.sd*(blk?.30+1.5*T.m:.22+1.1*T.m)*(over>.9&&!blk?.6:1),c=Math.cos(an),s=Math.sin(an),vx=b.vx*keep,vy=b.vy*keep;
  b.vx=vx*c-vy*s+p.e.vx*.3;b.vy=vx*s+vy*c+p.e.vy*.3;b.vz=blk?1.6+rel*.10*(1-T.m):Math.max(b.vz*.5,rel*.05);E.lt=p;E.lts=p.side;E.tid++;p.e.rob=E.t+.12+.2*over;/* he did get a boot to it, and it shows */if(!p.pose&&b.z<.6){p.kickTo={x:p.x+vx/40/68,y:p.y+vy/40/105,style:'short',hit:70};e2TrapOn(E,p,[0,-T.sd])}
  const sh0=blk?E.shot:null;if(E.shot&&!E.shot.done)e2ShotEnd(E,'miss');if(E.pass)E.pass.live=0;/* still on its way to goal: the keeper has to start all over again */if(sh0){const g=e2gy(sh0.s);if((g-b.y)*b.vy>0&&Math.abs(b.vy)>4){const X=b.x+b.vx*(g-b.y)/b.vy;if(Math.abs(X-34)<E2C.GW+.6){E.shot={...sh0,t:E.t,done:0,res:null,plan:null,defl:1,x0:b.x,y0:b.y,xg:.05};e2Plan(E)}}}}}
/* How hard is this ball to take? m: how far to the side of him it comes, sd: which side. What he can take is a speed: more with better feet (or, against the other
   side's pass, a better eye for it), less at a stretch, in the air, at full pace, with a man on him or when he has only just seen it */
function e2Take(E,p,{gk,bp,mine,opp,rel}){const b=E.ball,e=p.e,a=e2At(p),hu=e2Hu(p),dx=b.x-e.x,dy=b.y-e.y,vx=b.vx-e.vx,vy=b.vy-e.vy,v=rel||1,cr=(dx*vy-dy*vx)/v,m=Math.min(e2h(dx,dy),Math.abs(cr)),sd=cr>0?-1:1,sp=e2h(e.vx,e.vy);
 if(E.pass&&E.pass.live&&E.pass.ko&&E.pass.to===p)return{x:0,m,sd};
 if(gk){const A=(26+a.gk*.13)*(1-.38*e2cl((m-.35)/.75,0,1));return{x:rel/A,m,sd}}
 const S=e2cl(((mine||!opp?a.dri:(a.def*2+a.dri)/3)-45)/50,0,1);const Q=GP.touch;let A=(mine||!opp?Q.own:Q.against)+Q.tech*S+(hu?Q.you:0);
 A*=1-Q.stretch*e2cl((m-.22)/(hu?.75:.46),0,1);/* at a stretch */
 A*=1-Q.sprint*e2cl((sp-3)/5,0,1);/* flat out */
 if(b.z>.45){let n=9;for(const q of e2Team(1-p.side))if(!q.gone)n=Math.min(n,e2h(q.e.x-e.x,q.e.y-e.y));A*=(b.z>AIRH.chest||b.z<AIRH.thigh?.82:.70)*(n<1.4&&b.z>1.05?.62:1)}
 {let n=9;for(const q of e2Team(1-p.side))if(!q.gone&&q.slot)n=Math.min(n,e2h(q.e.x-e.x,q.e.y-e.y));if(n<1.1)A*=.86}
 /* he has to see it first */const seen=E.t-(E.kickT||-9),need=Q.react-.14*S;if(opp&&seen<need)A*=.35+.65*seen/need;
 if(bp)A*=1.35;if(e2ThrowMate(E,p))A*=1.3;
 return{x:rel/A*(1+e2rn()*.03),m,sd}}
/* how he takes it down, from where the ball comes and where he is going. 0: the inside of the boot, cushioned. 1: under the sole, standing still.
   2: it comes from behind, the outside of the boot helps it on its way. 3: hips open, across the body to the far foot, and he is facing the other way */
function e2TrapKind(p,b,ux,uy,sp,going,sv){const l=e2h(b.vx,b.vy);if(l<.5)return[0,1];const ix=b.vx/l,iy=b.vy/l,on=ix*ux+iy*uy,cr=ix*uy-iy*ux,foot=cr>0?-1:1;if(sp<1.4&&!going)return[sv<10?1:0,foot];return[on>.55?2:on>-.45?3:0,foot]}
/* the career: what your own man does counts towards his rating, not only the goals */
function crGain(E,p,pv){recordGain(E,p,pv,M.cr,M.ctl&&M.ctl.me,CR)}
/* a ball along the ground is on its way to him: he sees it early and sets his body for it (e.rcv, 0 to 1) */
function e2PrepareTrap(E,p){const b=E.ball,e=p.e,dx=e.x-b.x,dy=e.y-b.y,vx=b.vx-e.vx,vy=b.vy-e.vy,v2=vx*vx+vy*vy;if(v2<12||dx*dx+dy*dy>240)return;const t=(dx*vx+dy*vy)/v2;if(t<=0)return;const m2=(dx-t*vx)**2+(dy-t*vy)**2,R0=e2Hu(p)?GP.touch.reachYou:GP.touch.reachAI;if(m2>R0*R0*.9)return;
 const eta=t-Math.sqrt((R0*R0-m2)/v2);if(eta>.75)return;e.rcv=e2cl((.75-eta)/.4,0,1);e.rce=eta;e.rcT=E.t}
const e2TrapMs=k=>k===3?470:k===2?350:400,
e2TrapOn=(E,p,k)=>{p.trk=k[0];setPose(p,'trap',e2TrapMs(k[0]),k[1]);p.pt=30};
function e2Gain(E,p,gk){if(e2OffCall(E,p))return;if(M.cr)crGain(E,p,E.pass);if(p.slot>0||E.bp!==p.side)E.bp=null;p.e.tapAt=null;p.e.skill=null;p.tap=0;const b=E.ball,a=e2At(p),pv=E.pass;if(E.pend!=null){if(E.pend===p.side&&E.ps)E.ps[p.side][1]++;E.pend=null}E.tid++;
 if(E.shot&&!E.shot.done)e2ShotEnd(E,gk?'save':'miss');
 if(pv&&pv.live){if(pv.s===p.side){if(pv.by!==p)rt(M,pv.by.side,pv.by.slot,.02);E.chain.push(pv.by)}else{rt(M,p.side,p.slot,.06);rt(M,pv.by.side,pv.by.slot,-.04);if(Math.random()<.25)feed(M,`${nm(M,p.side,p.slot)} reads it and cuts out the pass.`,'fl');psTag(p,'int')}pv.live=0}
 if(E.control!==p.side){E.chain=[];E.possT=E.t;E.regain=E.t;E.control=p.side}E.own=p;E.lt=p;E.lts=p.side;p.e.got=E.t;
 if(gk&&(b.z>.4||Math.random()<.8)&&!E.dead){e2Restart('gkh',p.side,p.e.x,p.e.y,p);return}
 const z0=b.z;E.cushion=z0>.6&&!gk?{owner:p,id:E.tid}:null;p.e.oc=null;{const k=z0>AIRH.chest?'chest':z0>AIRH.thigh?'thigh':null;if(k)e2AirHit(E,p,k);p.e.am=null}
 /* he looks up before he plays it on: a little over half a second to a second and a half, less for a side that goes long or breaks */
 {const S0=(M.tc&&M.tc[p.side]||{}).s,f=1.55-1.15*e2Tempo(E,p.side);p.e.setT=(GP.ai.look+Math.random()*GP.ai.lookAdd)*f;p.e.set=E.t+p.e.setT}
 /* first touch: good players kill it, poor ones let it run, above all when it comes hard or out of the air */
 const rx=p.e.rx??.4,heavy=rx>.74,sp=e2h(p.e.vx,p.e.vy),tech=e2cl((a.dri-45)/50,0,1);
 p.trk=null;p.e.ft=p.e.lf=null;
 if(e2Hu(p)&&!gk){const C=e2CtlOf(p.side),m=Math.hypot(C.jx,C.jy),sv=e2h(b.vx-p.e.vx,b.vy-p.e.vy);let ux,uy;if(m>.2){ux=C.jx/m;uy=C.jy/m}else if(sp>1){ux=p.e.vx/sp;uy=p.e.vy/sp}else{const l=e2h(b.vx,b.vy)||1;ux=-b.vx/l;uy=-b.vy/l}
  const kind=e2TrapKind(p,b,ux,uy,sp,m>.2,sv);
  /* no luck in it: his dribbling against the pace of the ball, a ball out of the air and a man at his back. From 86 up it dies at his feet */
  let x=0;if(!E.dead&&!(E.pass&&E.pass.throw)){let nd=9;for(const q of e2Team(1-p.side))if(!q.gone)nd=Math.min(nd,e2h(q.e.x-p.e.x,q.e.y-p.e.y));const Q=GP.touch;x=e2cl(e2cl((Q.dead-a.dri)/36,0,1)*(Q.base+Q.speed*e2cl((sv-7)/14,0,1)+(z0>.45?Q.air:0)+(nd<2.2?Q.near:0)/* flat out, or turning a hard ball back where it came from: harder. Ease off as it arrives */+Q.fast*e2cl((sp-5.2)/2.5,0,1)+Q.turn*e2cl(sv/12,0,1)*e2cl(-(ux*(b.vx-p.e.vx)+uy*(b.vy-p.e.vy))/(sv||1)-.1,0,1))*(m>.2||sp>1?1:.6),0,1)}
  p.e.cd=.15+.12*x;if(x>.04)p.e.ft={t:E.t,x,ux,uy,T:GP.touch.time+GP.touch.timeAdd*x};if(x>.62&&p.side===0)tagP(p,'Heavy touch');p.e.lf=[ux,uy];
  if(m>.2){b.vx=ux*(sp*.9+.6);b.vy=uy*(sp*.9+.6)}else{b.vx=p.e.vx*.5;b.vy=p.e.vy*.5}b.vz=0;if(!E.cushion)b.z=Math.min(b.z,.3);if(z0<AIRH.thigh){p.kickTo={x:(p.e.x+ux*3)/68,y:(p.e.y+uy*3)/105,style:'short',hit:70};e2TrapOn(E,p,kind)}return}
 /* a directional first touch: into the run and towards goal, and away from the nearest opponent when he is close */
 const g=Math.atan2(34-p.e.x,e2gy(p.side)-p.e.y);let dx=Math.sin(g),dy=Math.cos(g);if(sp>1){dx=dx*.6+p.e.vx/sp;dy=dy*.6+p.e.vy/sp}
 let nq=null,nd=4.5;for(const q of e2Team(1-p.side)){if(q.gone)continue;const d=e2h(q.e.x-p.e.x,q.e.y-p.e.y);if(d<nd){nd=d;nq=q}}
 if(nq&&nd>1e-6){const w=(4.5-nd)/4.5*(.6+1.2*tech);dx+=(p.e.x-nq.e.x)/nd*w;dy+=(p.e.y-nq.e.y)/nd*w}
 const dl=e2h(dx,dy)||1,ux=dx/dl,uy=dy/dl,k=heavy?1.8+(rx-.74)*8:(nq?.5:.8)+tech*.9+.4*rx;
 const ix=b.vx,iy=b.vy,turn=Math.sign(ix*uy-iy*ux)||1,bend=Math.abs(Math.atan2(ix*uy-iy*ux,ix*ux+iy*uy));
 b.vx=ux*(sp*.85+k);b.vy=uy*(sp*.85+k);b.vz=0;if(!E.cushion)b.z=Math.min(b.z,.3);p.e.dd=[ux,uy];p.e.tx=p.e.x+ux*6;p.e.ty=p.e.y+uy*6;
 {const x=heavy?.50+(rx-.74)*1.8:(1-tech)*.35*(.4+rx);if(x>.05)p.e.ft={t:E.t,x,ux,uy,T:GP.touch.time+GP.touch.timeAdd*x}}p.e.cd=heavy?.55:(.12+(1-a.dri/100)*.25)*(e2Press(p)>.75?.5:1);if(heavy&&p.side===0&&rx>.86)tagP(p,'Heavy touch');
 if(z0<AIRH.thigh){p.kickTo={x:(p.e.x+ux*3)/68,y:(p.e.y+uy*3)/105,style:'short',hit:70};const k=e2TrapKind(p,{vx:ix,vy:iy},ux,uy,sp,true,e2h(ix-p.e.vx,iy-p.e.vy));e2TrapOn(E,p,[k[0],turn])}}
/* you pressed Shoot just as the cross arrived */
const e2Timed=(E,p)=>{const C=e2Mine(p);return!!(C&&(C.buf&&C.buf.k==='b'&&E.t-C.buf.t<.55||/* still holding it down counts too */C.charge!=null&&inNow()-C.charge<400))};
/* a cross into a crowd: who is in the right place, how high he gets, who was on his way to it and who has his body in front. The best placed man wins it */
function e2Aerial(E,p0){const b=E.ball,L=M.pl.filter(p=>!p.gone&&p.slot&&!e2Locked(p)&&p!==E.lt&&e2MayHead(E,p)&&(b.z<AIRH.leap+.08||p.pose==='header')&&e2h(b.x-p.e.x,b.y-p.e.y)<.8);if(L.length<2)return p0;const v=e2h(b.vx,b.vy)||1;
 let best=p0,bv=-9;for(const p of L){const a=e2At(p),dx=b.x-p.e.x,dy=b.y-p.e.y,d=e2h(dx,dy),run=(p.e.vx*dx+p.e.vy*dy)/(d||1),/* between the ball and where it is going */front=-(dx*b.vx+dy*b.vy)/v;
  const q=(a.phy-70)/45+(hasPS(P[p.id],'aer')?.22:0)-.9*Math.max(0,d-.35)+e2cl(run*.05,-.1,.22)+.35*e2cl(front,-.5,.6)+(p.pose==='header'?.18:0)+(E.pass&&p===E.pass.to?.12:0)+(e2Timed(E,p)?.30:0)-(p.pose==='wobble'?.3:0)+e2rn()*.04;if(q>bv){bv=q;best=p}}return best}
/* a header out of midfield is meant for somebody: the nearest man who is likely to get it */
function e2HeadTo(E,p){E.col=[];const c=e2Decide(E,p,'pass'),L=(E.col||[]).filter(q=>q.k==='pass'&&!q.cross&&q.to.slot&&q.d<20&&!q.off&&q.ps>.5);E.col=null;if(Math.abs(p.e.y-e2oy(p.side))<20||!L.length)return c;L.sort((a,b)=>b.ps-b.d*.012-a.ps+a.d*.012);return{...L[0],hd:1}}
function e2Header(E,p){if(e2OffCall(E,p))return;const b=E.ball,s=p.side,a=e2At(p),dg=e2h(p.e.x-34,p.e.y-e2gy(s)),aer=hasPS(P[p.id],'aer');
 // Contact happens now. Preserve a jump already in flight, or nod a low ball.
 const jk=p.pose==='header'?'header':'nod';e2AirHit(E,p,jk);p.pt=Math.max(p.pt,AIRK[jk][0]*1000);
 const wasOpp=E.lts!==s;E.kickT=E.t;E.lt=p;E.lts=s;E.tid++;if(E.pass)E.pass.live=0;SFX.kick(.7);
 if(E.shot&&!E.shot.done)e2ShotEnd(E,'miss');
 const ask=e2Ask(E,p);
 if(dg<17&&ask!=='a'&&(p.e.y-e2gy(s))*e2dir(s)<0){/* attacking header at goal */const gk=e2GK(1-s),hc=e2Mine(p),AH=hc&&Math.abs(hc.jx)>.3&&e2ShotAim(s,b.x,b.y,...e2AimOf(hc)),sd=gk&&gk.e.x>34?-1:1,k={by:p,k:'shot',ty:e2gy(s),tx:AH||34+sd*(3.2-.8*e2cl(dg/14,0,1)),tz:b.z>1.9&&dg<9?.35:1.2,head:1,xg:e2Xg(s,p.e.x,p.e.y)*(.45+a.phy/300+(aer?.12:0)),t:0};/* a header with a man on your back rarely goes where you want it */if(E.pass&&E.pass.air){let n=0;for(const q of e2Team(1-s))if(q.slot&&!q.gone&&e2h(q.e.x-p.e.x,q.e.y-p.e.y)<2)n++;const tm=e2Timed(E,p),w=(.55+.5*Math.min(2,n))*(1.35-a.phy/200)*(tm?.34:1);if(tm){tagP(p,'Perfect timing',1);const C=e2CtlOf(s);C.buf=C.charge=null}/* it wants to go on the way it came: turning it takes a clean contact */k.tx+=(Math.sign(b.vx)*1.0*Math.min(1,Math.abs(b.vx)/12)+e2rn()*.55)*w;k.tz+=(.45+.35*Math.abs(e2rn()))*w}
  if(hc)hc.buf=null;E.kick=null;b.vz=0;e2Launch(E,k);return}
 /* defensive or midfield header: away from danger or to a team-mate */
 const hC=ask==='a'?e2Mine(p):null,c=hC?e2CtlPick(E,p,hC):e2HeadTo(E,p);if(hC)hC.buf=null;let tx,ty;if(c.k==='pass'&&(hC||c.hd||c.u>0)){tx=c.tx;ty=c.ty}else{tx=e2cl(p.e.x+(Math.random()-.5)*20,4,64);ty=e2cl(p.e.y+e2dir(s)*(14+Math.random()*10),3,102)}
 /* under pressure close to his own goal he is happy to put it behind for a corner */
 const oy=e2oy(s),behind=!hC&&E.lt===p&&Math.abs(p.e.y-oy)<11&&Math.abs(p.e.x-34)<18&&wasOpp&&Math.random()<.5;if(behind){const w=p.e.x<34?-1:1;tx=34+w*Math.max(E2C.GW+3,Math.abs(p.e.x-34)+3);ty=oy-e2dir(s)*3}
 const d=e2h(tx-p.e.x,ty-p.e.y),v=e2cl(6+d*.35,8,15),T=d/v;b.vx=(tx-p.e.x)/d*v;b.vy=(ty-p.e.y)/d*v;b.vz=E2C.G*T*.35;E.rsK=null;E.pass=c.k==='pass'&&!behind?{s,by:p,to:c.to,t:E.t,live:1,hd:1,off:e2OffList(E,p)}:null}
