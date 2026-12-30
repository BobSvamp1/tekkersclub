/* What a keeper can get to: metres to the side, height, seconds until the ball is level with him. First he has to see it (a man in the way, a ball hit first time or a
   header take him by surprise, and moving the wrong way costs him), then his arms go, then he pushes off. m: how much further he reaches than he needs to.
   No luck but a hundredth of a second in his reaction */
function e2GkCan(E,gk,off,z,t,sh){const g=e2cl((e2At(gk).gk-50)/45,0,1.1),b=E.ball,e=gk.e,h=.17*Math.min(.9,e2Hard(gk.side));const K=GP.keeper;let rt=K.react-K.reactGk*g-.03*h;
 let blind=0;if(sh&&!sh.pen)for(const p of M.pl){if(p===gk||p.gone||!p.slot||p===E.lt)continue;const dx=e.x-b.x,dy=e.y-b.y,l=e2h(dx,dy)||1,al=((p.e.x-b.x)*dx+(p.e.y-b.y)*dy)/l,sd=Math.abs((p.e.x-b.x)*dy-(p.e.y-b.y)*dx)/l;if(al>1&&al<l-1.5&&sd<.45)blind=Math.max(blind,.075*(1-sd/.6))}
 rt+=blind;if(sh&&(sh.ty==='vol'||sh.ty==='head'))rt+=.025;if(sh&&sh.defl)rt+=.06;if(b.cu&&b.ct===E.tid)rt+=.12*Math.abs(b.cu);if(Math.abs(e.vx)>.6&&e.vx*off<0)rt+=Math.min(.10,.028*Math.abs(e.vx));rt+=e2rn()*.010;
 const T=Math.max(0,t-rt),d=Math.abs(off),reach=Math.min(K.arm+Math.min(1,T/.12)*(K.arms+K.armsGk*g)+(K.push+K.pushGk*g+h*4)*Math.max(0,T-.08),K.max+K.maxGk*g+Math.max(0,T-.5)*3.2),need=d+Math.max(0,z-1.95)*K.high+(z<.35&&d>.9?.14:0)+(z>1.2&&d>1.6?.10:0)+/* one that is really struck is past his hand before it is all the way out */(d>.8?K.fast*Math.max(0,e2h(b.vx,b.vy)-25):0);
 return{m:reach-need,rt,hold:(K.hold+K.holdGk*g)*(1-.55*e2cl(d/2.2,0,1))*(z>1.75?.9:1)}}
/* where to put it: he looks at the keeper and takes the corner that is furthest out of his reach, and that he trusts himself to hit. Good finishers go closer to the post */
function e2Corner(E,o,gk){const b=E.ball,gy=e2gy(o.side),S=e2cl((e2At(o).sho-45)/50,0,1),d=e2h(34-b.x,gy-b.y),v=20+9*S;let best=null,bv=-1e9;
 for(const sd of[-1,1])for(const z of[.3,1.75]){const x=34+sd*(E2C.GW-.55-.55*(1-S)-d*.012),D=e2h(x-b.x,gy-b.y),u=(gk.e.y-b.y)/((gy-b.y)||1),X=b.x+(x-b.x)*e2cl(u,0,1),t=D*e2cl(u,.05,1)/v,G=e2GkCan(E,gk,X-gk.e.x,z,t),turn=Math.abs((x-o.e.x)*o.e.vy-(gy-o.e.y)*o.e.vx)/(D*8);
  const q=-G.m-(z>1?.30+.5*(1-S):0)-turn*.35+e2rn()*.18*(1.3-S);if(q>bv){bv=q;best=[x+e2rn()*.12,z+Math.abs(e2rn())*.12]}}return best}
/* the keeper sees where it is going and decides if he can get there */
function e2Plan(E){const sh=E.shot,b=E.ball,gs=1-sh.s,gk=e2GK(gs),gy=e2oy(gs);if(!gk)return;const F={tid:E.tid,ball:{...b}};let t=0,cr=null,at=null;const ky=gk.e.y;
 const dt=1/60;
 for(;t<2.5;t+=dt){
  const {x,y,z}=F.ball;e2Ball(F,dt);
  if(!at&&(y-ky)*(F.ball.y-ky)<=0&&Math.abs(b.y-gy)>Math.abs(ky-gy)+1){
   const f=(ky-y)/(F.ball.y-y||1);
   at={x:x+(F.ball.x-x)*f,z:z+(F.ball.z-z)*f,t:t+dt*f};
  }
  cr=goalSegment(x,y,z,F.ball,gy,FRAME);
  if(cr){cr.t=t+dt*cr.f;break}
 }
 if(!cr){sh.plan=null;return}const on=cr.on;sh.plan={on,x:cr.x,z:cr.z,t:cr.t,gk};if(!on)return;if(!gk.pose&&!sh.pen&&cr.t>.2)setPose(gk,'ready',Math.round(Math.min(cr.t,.9)*1000));
 const q=at||cr,sp=e2h(b.vx,b.vy),G=e2GkCan(E,gk,(q.x-gk.e.x)*Math.max(.3,Math.abs(b.vy)/(sp||1)),q.z,q.t,sh),p0=sh.plan;p0.m=G.m;p0.save=G.m>=0;p0.mo=.7+.6*e2cl(-G.m,0,1);
 /* clean in both hands, and not more than they can take: he holds it. Otherwise it comes off his gloves, or his fingertips */p0.catch=G.m>GP.keeper.catchAt&&sp*(1-.2*Math.min(1,q.t))<G.hold;p0.rt=E.t+G.rt;if(sh.pen)p0.rt=E.t+.15;
 /* the ball never goes through him. From close range he throws himself at it on reflex; and one that is not stopped has to pass beside him:
    he is caught leaning the other way, or, when there is no time even for that, it simply hits him */
 if(at&&at.z<2.15){const p=sh.plan,sq=Math.max(.3,Math.abs(b.vy)/(sp||1)),off=(at.x-gk.e.x)*sq;p.at=E.t+at.t;p.sq=sq;p.rt=Math.min(p.rt,E.t+Math.max(.03,at.t-.24));if(!p.save&&Math.abs(off)<1.05){const go=off>0?-1:1,need=(.92-Math.abs(off))/sq;if(need/Math.max(.05,at.t)>GP.keeper.block){p.save=true;p.catch=false}else{p.lean=go;p.leanTo=gk.e.x+go*Math.max(0,need)}}}
}
/* Direct a stretched save outside the post. A central block can still rebound. */
function e2Parry(b,gy,side){
 const depth=Math.abs(b.y-gy),wide=34+side*(E2C.GW+2.2),d=e2h(wide-b.x,depth)||1,t=e2cl(Math.max(depth/3.4,Math.abs(wide-b.x)/GP.keeper.parry),.35,1.7);
 /* it comes off his gloves upwards and a little forward of him, and is clear of him before it is level with him */
 b.vx=(wide-b.x)/t*1.12;b.vy=(gy-b.y)/t*1.12;b.vz=Math.max(4.4,E2C.G*t*.42);
}
/* pushed over: high enough when it gets to the bar */
function e2TipOver(b,gy){const depth=Math.max(.4,Math.abs(b.y-gy)),t=depth/3.2;b.z=Math.max(b.z,2.12);b.vx*=.12;b.vy=Math.sign(gy-b.y||1)*3.4;b.vz=(E2C.GH+.45-b.z)/t+.5*E2C.G*t}
/* from his feet to his gloves at full stretch */
const GKLEN=2.7;
/* how long before the ball he may leave the ground when it will pass within his reach: still on his way down, gloves just short of it */
const gkLate=off=>e2cl((off-.7)*.05,-.03,.10);
/* which save: from where the ball will pass him and how high. Each has its own moment when the hands are at the ball, and starts that long before it.
   low: a step aside and down on one knee. scoop: straight at his feet. catch: at the chest, hands out to meet it. reach: one step and an arm out.
   catchHigh and tip: up in the air for it. [pose, seconds to the hands, length in ms] */
const GKSV={low:[.34,1050],scoop:[.24,700],catch:[.22,620],reach:[.27,900],catchHigh:[.24,800],tip:[.20,760],punch:[.17,650]},gkSaving=p=>!!GKSV[p.pose];
function e2GkSave(E,pl,gk,dx,z,ta){const ax=Math.abs(dx),k=z<.55?ax<.36?'scoop':'low':z<1.5?ax<.42?'catch':'reach':pl.catch||z<1.75?'catchHigh':z>2?'tip':'punch',[lead,D]=GKSV[k],wait=ta-lead;
 
 pl.sv=[k,D,dx<0?-1:1,lead];if(wait>.04){pl.svAt=E.t+wait;setPose(gk,'ready',Math.round(wait*1000)+60,gk.dd)}else e2SaveNow(E,gk,pl,ta)}
function e2SaveNow(E,gk,pl,ta){const[k,D,d,lead]=pl.sv;pl.svAt=0;setPose(gk,k,D,d);if(ta<lead)gk.pt=Math.max(0,(lead-Math.max(0,ta))*1000*.8)}
/* where the ball will pass him, bend and drag and all. Worked out once a step while it is on its way */
function e2GkX(E,gk){const b=E.ball;if(!b.vy||(gk.e.y-b.y)*b.vy<=0)return b.vy?b.x+b.vx*(gk.e.y-b.y)/b.vy:b.x;if(!b.cu)return b.x+b.vx*(gk.e.y-b.y)/b.vy;
 const sh=E.shot;if(sh&&sh.gxT===E.t&&sh.gxY===gk.e.y)return sh.gx;const F={tid:E.tid,ball:{...b}};let x=b.x,y=b.y;for(let i=0;i<75;i++){x=F.ball.x;y=F.ball.y;e2Ball(F,.02);if((F.ball.y-gk.e.y)*(y-gk.e.y)<=0){const f=(gk.e.y-y)/((F.ball.y-y)||1);x+=(F.ball.x-x)*f;break}}
 if(sh){sh.gxT=E.t;sh.gxY=gk.e.y;sh.gx=x}return x}
function e2Keeper(E,dt){const sh=E.shot;if(!sh||sh.done||!sh.plan||!sh.plan.on)return;const pl=sh.plan,gk=pl.gk,b=E.ball;if(gk.gone)return;
 if(pl.at){const left=pl.at-E.t;if(gk.pose!=='dive'&&!gk.e.rush||left<.35)gk.e.vy*=Math.exp(-dt*9);
  if(left>0&&gk.pose!=='dive'){if(pl.lean)gk.e.vx=e2cl((pl.leanTo-gk.e.x)/Math.max(.05,left),-5.2,5.2);
   else if(pl.save&&pl.go){/* gets his body behind it */const o=e2GkX(E,gk)-gk.e.x;const k=pl.sv?pl.sv[0]:'',m=pl.dvAt?1.85:k==='low'?.5:k==='reach'?.62:.15;gk.e.vx=e2cl(Math.sign(o)*Math.max(0,Math.abs(o)-m)/Math.max(.05,left),-GP.keeper.shuffle,GP.keeper.shuffle)}}}
 if(E.t>=pl.rt&&!pl.go&&sh.pen){pl.go=1;e2PenDive(E,sh,pl)}
 if(E.t>=pl.rt&&!pl.go){pl.go=1;/* judge the ball where it reaches him, not where it would cross the line behind him */
  const kx0=b.vy?e2cl(e2GkX(E,gk),gk.e.x-5,gk.e.x+5):pl.x,dx=(kx0-gk.e.x)*(pl.sq||1),left0=b.vy?(gk.e.y-b.y)/b.vy:0;
  const near=e2h(sh.x0!=null?sh.x0-gk.e.x:99,sh.y0!=null?sh.y0-gk.e.y:99)<8||(gk.e.rush&&E.t-gk.e.rush<1.2);
  if(near&&(pl.save||!pl.lean)&&Math.abs(dx)<(pl.save?1.05:3)&&pl.z<1.4){setPose(gk,'spread',700);if(!pl.save)pl.mo=.4}
  else if(Math.abs(dx)>1.05+(pl.save?e2cl((left0-.12)*3,0,pl.z>1.7?.1:.75):0)){/* beaten: either the ball is out of his reach, or it is past him before he is down. Never through him */pl.late=!pl.save&&Math.abs(dx)<2.6?1:0;e2GkDive(E,pl,gk,dx>0?1:-1);gk.dvx=dx}
  else if(!pl.save){/* straight at him but it still goes in: he had already leaned the other way */pl.wrong=pl.lean?pl.lean:dx>0?-1:1;e2GkDive(E,pl,gk,pl.wrong)}
  else{const ta=b.vy?Math.max(0,(gk.e.y-b.y)/b.vy):.2,F={tid:E.tid,ball:{...b}};for(let i=0;i<ta/.02&&i<60;i++)e2Ball(F,.02);e2GkSave(E,pl,gk,F.ball.x-gk.e.x,F.ball.z,ta)}}
 /* he may still have moved: the last moment decides which side */
 if(pl.svAt&&E.t>=pl.svAt){const ta=b.vy?Math.max(0,(gk.e.y-b.y)/b.vy):0;const off=e2GkX(E,gk)-gk.e.x;if(Math.abs(off)>1.1&&ta>.05){/* too far to the side to reach from where he stands: he has to go */pl.svAt=0;pl.sv=null;e2GkDive(E,pl,gk,off>0?1:-1)}else{pl.sv[2]=off<0?-1:1;e2SaveNow(E,gk,pl,ta)}}
 if(pl.dvAt&&E.t>=pl.dvAt){const ta=b.vy?(gk.e.y-b.y)/b.vy:0,off=e2GkX(E,gk)-gk.e.x;if(!pl.save&&!pl.wrong&&!pl.late&&ta>.05&&Math.abs(off)<GKLEN+.1){/* he has shuffled across: now the ball would go through him, so he is late instead */pl.late=1;pl.dvAt=E.t+Math.max(0,ta-gkLate(Math.abs(off)));pl.dvD=800}
  else if(!pl.save&&pl.late&&ta>gkLate(Math.abs(off))+.02)pl.dvAt=E.t+ta-gkLate(Math.abs(off));/* the ball has slowed down on its way: he waits for it */
  else{pl.dvAt=0;e2DiveNow(gk,pl,ta)}}
 /* where the ball passes the keeper (he usually stands off his line): a save dives right to it, a miss ends just short */
 const gy=e2oy(1-sh.s),kx=b.vy?e2cl(e2GkX(E,gk),gk.e.x-5,gk.e.x+5):pl.x;
 if(pl.go&&gk.pose==='dive'){const left=Math.max(.12,sh.t+pl.t-E.t-.05),ko=kx-gk.e.x,dd=pl.dvDir||Math.sign(gk.dd)||(ko<0?-1:1),tx=pl.wrong?(sh.pen?34+pl.wrong*2.3:gk.e.x+pl.wrong*2):pl.save?/* the gloves go to the ball, not the boots */kx-dd*e2cl(ko*dd,1.62,2.45):kx-(pl.dir||(pl.dir=Math.sign(kx-gk.e.x||1)))*(sh.pen&&Math.abs(kx-34)<2.9?pl.mo:GKLEN+pl.mo*.25),need=!pl.save&&!pl.wrong&&(pl.late&&(gk.e.y-b.y)*b.vy>0||(tx-gk.e.x)*pl.dir<0)?0:tx-gk.e.x;gk.e.vx=e2cl(need/left,pl.save?-14:-9,pl.save?14:9);gk.e.vy=0}
 /* the spot on its way where it meets him: just in front of his chest, or at his gloves */
 const fy=gk.e.y+(gy===0?1:-1)*.28,n=e2h(b.vx,b.vy)||1,al=((gk.e.x-b.x)*b.vx+(gk.e.y-b.y)*b.vy)/n,cr=Math.abs((gk.e.x-b.x)*b.vy-(gk.e.y-b.y)*b.vx)/n,dv=gk.pose==='dive',fr=gk.pose==='hold'||gk.pose==='catch'||gk.pose==='scoop'?.68:.54,
  tk=b.vy*(gy-b.y)<=0?9:dv?(fy-b.y)/b.vy:(al-fr)/n,atK=tk<=dt&&tk>-.12&&(dv?Math.abs(b.x+b.vx*tk-gk.e.x)<2.9:cr<1.25);
 if(!pl.save&&!sh.pen&&!E.dead&&pl.at&&b.z<1.85){/* it was going past him but he is in the way after all */if(al<n*dt+fr&&al>-.1&&!dv&&cr<.42){pl.save=true;pl.catch=false;pl.body=1}}
 if(pl.save&&(atK||pl.body||Math.abs(b.y-gy)<1.4&&Math.abs(b.x-pl.x)<1.5)){if(atK){b.x+=b.vx*tk;b.y+=b.vy*tk;b.z=Math.max(0,b.z+b.vz*tk)}
  /* the save: the ball comes off the keeper where he is */
  pl.svAt=0;/* nobody holds a ball that passes more than an arm away from him while he stands: he gets a hand to it */if(pl.catch&&gk.pose!=='dive'&&Math.abs(b.x-gk.e.x)>.9)pl.catch=false;if(pl.catch){if(gk.pose!=='dive'&&!/^(low|scoop|catch|catchHigh)$/.test(gk.pose||''))setPose(gk,b.z>1.55?'catchHigh':b.z<.45?'scoop':'hold',b.z>1.55?750:b.z<.45?650:700);E.ball.vx=E.ball.vy=E.ball.vz=0;SFX.glove(1);e2ShotEnd(E,'save');if(E.so){b.x=gk.e.x;b.y=gk.e.y-e2dir(1-gk.side)*.35;b.z=1.1;E.dead.free=0;E.dead.hold=[b.x,b.y,1.1];return}E.own=gk;E.lt=gk;E.lts=gk.side;e2Restart('gkh',gk.side,gk.e.x,gk.e.y,gk);return}
  if((b.z>1.95||b.z>1.5&&(pl.m??1)<.45)&&Math.abs(b.y-gy)<5.5&&Math.abs(b.x-34)<E2C.GW+.3){/* tipped over the bar: out for a corner */if(gk.pose!=='dive'&&gk.pose!=='tip')setPose(gk,'tip',700,b.x>gk.e.x?1:-1);
   e2TipOver(b,gy);gk.e.vx*=.3;gk.e.vy=0;E.kickT=E.t;E.lt=gk;E.lts=gk.side;E.tid++;e2ShotEnd(E,'save');rt(M,gk.side,0,.12);return}
  if(b.z>1.75&&gk.pose!=='dive'&&!gkSaving(gk))setPose(gk,'punch',650,0);
  for(const p of e2Team(gk.side))if(p!==gk&&p.slot>0&&!e2Locked(p)&&e2h(p.e.x-gk.e.x,p.e.y-gk.e.y)<22&&Math.random()<.45)e2Later(E,.6+Math.random()*.6,()=>{if(!e2Locked(p))setPose(p,'clap',1600)});
  SFX.glove(1.3);if(!sh.s)vib(16);
  const dir=-e2dir(1-sh.s);/* off his hands: the fuller he had it, the more of the pace is gone; it goes to the side he met it on */const v0=e2h(b.vx,b.vy),ox=b.x-gk.e.x,full=e2cl((pl.m??.3)/.6,0,1);b.vy=v0*(GP.keeper.rebound-.10*full)*-Math.sign(b.vy);b.vx=e2cl(ox*4+Math.sign(ox||1)*(2+.10*v0),-9,9);b.vz=1.6+.08*v0+1.2*(1-full);const side=(gk.pose==='low'||gk.pose==='reach')&&Math.abs(ox)>.25,wide=(gk.pose==='dive'||side)&&Math.abs(b.y-gy)<6&&((pl.m??1)<.55||Math.abs(ox)>(gk.pose==='dive'?1.05:.6));if(!atK&&!pl.body)b.y=gy===0?.6:104.4;gk.e.vx*=.3;gk.e.vy=0;/* clear of him before his arms and legs come after it */if(Math.abs(b.vy)<GP.keeper.reboundMin-.7)b.vy=(gy===0?1:-1)*GP.keeper.reboundMin;if(!gk.pose||gk.pose==='ready')setPose(gk,b.z<1.35?'spread':'jump',b.z<1.35?600:480);
  /* off his gloves at full stretch it goes on, round the post; off his body it comes back out, to the side */
  if(wide)e2Parry(b,gy,wide?(ox<0?-1:1):pl.x<34?-1:1);else if(Math.abs(pl.x-34)>1.05){const o=(Math.abs(ox)>.12?ox:pl.x-34)<0?-1:1;b.vx=o*(5+.12*v0);if(dv)b.vz=Math.max(b.vz,3)}
  E.kickT=E.t;E.lt=gk;E.lts=gk.side;E.tid++;e2ShotEnd(E,'save');rt(M,gk.side,0,.1)}}
/* the dive is timed so his hands are at full stretch when the ball arrives: he sets his feet first and only
   leaves the ground about 0.3 s before it reaches him, so he is never already getting up when the save happens */
function e2GkDive(E,pl,gk,dir){const b=E.ball,ta=b.vy?(gk.e.y-b.y)/b.vy:.3,lead=pl.late?gkLate(Math.abs(e2GkX(E,gk)-gk.e.x)):.3,wait=e2cl(ta-lead,0,1.5),D=Math.round(Math.max(800,(Math.min(ta,Math.max(lead,.05))+.25)/.45*1000));
 pl.dvD=D;pl.dvDir=dir;if(wait>.04){pl.dvAt=E.t+wait;setPose(gk,'ready',Math.round(wait*1000)+60)}else{pl.dvAt=0;e2DiveNow(gk,pl,ta)}}
/* no time to push off: he is already on his way, so that his gloves are there when the ball is */
function e2DiveNow(gk,pl,ta){const far=Math.abs(gk.e.x-pl.x)>1.75;setPose(gk,'dive',pl.dvD,pl.dvDir*(far?2:1));if(pl.save&&ta<.3)gk.pt=Math.min(170,(.3-ta)*1000)}
/* who is dangerous today: everybody sees who has had the chances and who has scored */
const e2Threat=(E,p)=>{const T=E.thr&&E.thr.get(p.id);return T?e2cl(T,0,1):0};
const e2Feared=(E,id,v)=>{if(id==null)return;const T=E.thr||(E.thr=new Map());T.set(id,(T.get(id)||0)+v)};
function e2ShotEnd(E,res){const sh=E.shot;if(!sh||sh.done)return;sh.done=1;sh.res=res;if(!E.so&&!sh.pen)e2Feared(E,sh.pid,res==='goal'?.55:.18);if(M.cr&&!sh.s&&(res==='goal'||res==='save')&&M.sq[0].xi[sh.sh]===M.cr.id)M.cr.sot++;if(E.so){if(res!=='goal')e2SoRes(E,0,sh.s);return}const ev={k:'chance',side:sh.s,sh:sh.sh,as:res==='goal'?sh.as:null,res,xg:sh.xg,ty:sh.ty,sp:sh.sp};applyEv(M,ev);
 if(sh.pen&&res!=='goal'&&M.keep)mkSave();
 if(res==='save'){SFX.ooh();const sc=M.pl.find(p=>p.side===sh.s&&p.slot===sh.sh);if(sc&&Math.random()<.5&&!e2Locked(sc))setPose(sc,'rue',1300)}
 if(res==='miss'&&sh.xg>.05){SFX.ooh();const sc=M.pl.find(p=>p.side===sh.s&&p.slot===sh.sh);if(sc&&!e2Locked(sc))setPose(sc,'rue',1300);const mt=sc&&e2Team(sh.s).filter(p=>p!==sc&&p.slot>0&&!e2Locked(p)&&e2h(p.e.x-sc.e.x,p.e.y-sc.e.y)<25)[0];if(mt&&Math.random()<.5)e2Later(E,.8,()=>{if(!e2Locked(mt))setPose(mt,'clap',1500)})}}
