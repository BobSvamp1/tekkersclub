import { matchLength, matchClamp } from '../core/Math.mjs';
import { strideLength, e2Balance } from '../animation/Locomotion.mjs';
import { gameplayDefaults } from '../core/Tuning.mjs';
/* one step of a change of speed: quick to brake, slower to build up, and at speed the turn is wide. L: push, brake, sideways */
export function steerVelocity(vx,vy,wx,wy,L,dt){
 let ax=wx-vx,ay=wy-vy;const v=matchLength(vx,vy);
 if(v<.6){const l=L[0]*dt,am=matchLength(ax,ay);if(am>l){ax*=l/am;ay*=l/am}}
 else{const hx=vx/v,hy=vy/v,f=matchClamp(ax*hx+ay*hy,-L[1]*dt,L[0]*dt),s=matchClamp(-ax*hy+ay*hx,-L[2]*dt,L[2]*dt);ax=hx*f-hy*s;ay=hy*f+hx*s}
 return [vx+ax,vy+ay];
}
export function movePlayers(E,dt,players,primary,secondary,speedScale,fast,api,tune=gameplayDefaults()){
 const T=tune.move,B=tune.body,balanceGain=1-Math.exp(-dt*12);
 for(const p of players){if(p.gone)continue;const e=p.e,a=api.attributes(p);
  p.tap=0;p.look=null;p.dip=0;
  e.resistance=B.balance+matchClamp(a.phy,0,100)*B.balancePhy;
  e.loadX??=0;e.loadY??=0;
  if(p!==E.own&&e.skill){
   e.skill=null;
   if(['body','drag','stepover','spin','skill'].includes(p.pose))p.pose=null;
  }
  const kn=p.pose==='kneeslide',locked=kn||p.pose==='slide'||p.pose==='fall'||p.pose==='dive'||p.pose==='stagger'&&p.pt<170;
  let tx=e.tx==null?e.x:e.tx,ty=e.ty==null?e.y:e.ty;
  /* a man with nothing urgent to do walks when it is near, jogs when it is further and only runs when he is left behind */
  const calm=!locked&&!E.dead&&p.slot>0&&p!==E.own&&!e.run&&!e.role2&&!e.hug&&!(primary&&primary.me===p)&&!(secondary&&secondary.me===p);let near=0;
  if(calm){near=matchClamp((24-matchLength(e.x-E.ball.x,e.y-E.ball.y))/14,0,1);
   /* he never stands on one spot: a few steps this way and that, each at his own pace */
   const w=p.k*2.399,u=E.t*(.30+.05*(p.slot%4));tx+=(Math.sin(u+w)+.5*Math.sin(u*2.3+w*3))*1.15*(1-near*.6);ty+=(Math.cos(u*.83+w*1.7)+.5*Math.sin(u*1.9+w))*1.15*(1-near*.6);
   const k=1-Math.exp(-dt/(.55-.35*near));if(e.sx==null||matchLength(e.sx-e.x,e.sy-e.y)>25){e.sx=tx;e.sy=ty}e.sx+=(tx-e.sx)*k;e.sy+=(ty-e.sy)*k;tx=e.sx;ty=e.sy}else e.sx=null;
  const dx=tx-e.x,dy=ty-e.y,d=matchLength(dx,dy);
  const vmax=(T.base+a.pac/100*T.pace)*(e.slow?T.walk:e.run?1:e.jog?T.jog:T.cruise)*(primary&&primary.me===p||secondary&&secondary.me===p?e.sf??1:1)*(p.slot===0?tune.keeper.run:speedScale*(1+.05*api.difficulty(p.side)))*(p===E.own?(T.ballTop+a.dri/100*T.ballTopDri)*(api.human(p)?1-T.tire*matchClamp((E.t-(e.got||E.t)-2)/3,0,1):T.ballTopAI):1),acc=(T.accBase+a.pac/100*T.accPace+(e.run?T.accRun:0)+(api.human(p)?T.accYou+a.dri/100*T.accYouDri:0))*T.accScale;
  let wv=0;/* the man on the ball carrier goes all the way there: it may not hang on how far he happens to roll */const tight=e.role2==='press'&&!E.dead;if(!locked&&d>(tight?.06:.25))wv=tight&&d<.45?Math.min(vmax,Math.max(.5,Math.sqrt(2*T.stop*Math.max(0,d-.2)))):Math.min(vmax,Math.sqrt(2*T.stop*Math.max(0,d-.2)));/* he saves his legs: as fast as the distance asks for, no faster */if(e.eco&&!e.role2&&p!==E.own&&!E.dead&&!api.human(p))wv=Math.min(wv,6.1);else if(e.role2==='sup'&&!E.dead&&!api.human(p))wv=Math.min(wv,3.6+.8*d);
  /* backing off with his face to the ball: that has its own top speed */if(e.fb>E.t&&p!==E.own&&!api.human(p))wv=Math.min(wv,4.3);
  if(calm){/* sets off when it is worth it, and stops before he is quite there */if(d<.45)e.go=0;else if(d>1.15)e.go=1;const v=1+Math.max(0,d-1)*(.50+.55*near);wv=e.go?Math.min(wv,v,vmax):0}
  let wx=d>1e-6?dx/d*wv:0,wy=d>1e-6?dy/d*wv:0;
  /* personal space from team-mates */
  if(!locked&&p!==E.own)for(const q of players){if(q===p||q.gone||q.side!==p.side||e.hug&&q.e.hug)continue;const ox=e.x-q.e.x,oy=e.y-q.e.y,d2=ox*ox+oy*oy;if(d2<T.space*T.space&&d2>1e-8){const od=Math.sqrt(d2),f=(T.space-od)*T.spacePush;wx+=ox/od*f;wy+=oy/od*f}}
  if(!locked&&E.kick?.by===p&&E.kick.stride&&!E.kick.wt&&!E.dead&&!E.rsK){
   wx=E.kick.stride[0];wy=E.kick.stride[1];
  }
  /* in the middle of a trick his feet do as the trick says */if(!locked&&p===E.own&&e.skill&&e.skill.wish){wx=e.skill.wish[0];wy=e.skill.wish[1]}
  else if(p===E.own&&e.push>E.t&&e.cap){const w=matchLength(wx,wy);if(w>e.cap){wx*=e.cap/w;wy*=e.cap/w}}
  const prevX=e.vx,prevZ=e.vy;
  if(locked){const k=Math.exp(-dt*(kn?1.35:p.pose==='dive'?1.2:p.pose==='stagger'?1.5:3));e.vx*=k;e.vy*=k}
  else{let ax=wx-e.vx,ay=wy-e.vy;const am=matchLength(ax,ay);
   if(calm){const lim=(2.6+3.4*near)*dt*(am>wv+2?1.35:1);if(am>lim){ax*=lim/am;ay*=lim/am}}
   else{/* a man has weight. The first steps are the strongest, and the closer he is to his own top speed the less there is left to add (measured on professionals: the push falls
     in a straight line with speed). To brake is quicker than to build up, and at speed he cannot turn on the spot: the faster, the wider, the ball makes it wider still,
     and good feet make it tighter */
    const v=matchLength(e.vx,e.vy),top=(T.base+a.pac/100*T.pace)*speedScale,q=Math.min(1,v/top),hu=api.human(p),own=p===E.own,light=1-(a.phy-70)*T.weight;
    const up=(acc*T.push)*light*(1-T.fall*Math.pow(q,T.fallCurve)),dn=acc*T.brake*light,sd=acc*light*(T.turn-T.turnSpeed*q)*(own?T.turnBall+a.dri/100*T.turnBallDri:T.turnOff+a.dri/100*T.turnOffDri);
     let lag=1;if(e.late>E.t){lag=hu?.6:.3;ax*=lag;ay*=lag}
    if(own){/* what he wants and what he can: his boots plan the next touch by it */(e.want||(e.want=[0,0]))[0]=wx;e.want[1]=wy;const L=e.lim||(e.lim=[0,0,0]);const z=e.push>E.t||e.skill&&e.skill.wish?1.35:1;L[0]=up*z;L[1]=dn*z;L[2]=sd*z}
    const n=steerVelocity(e.vx,e.vy,e.vx+ax,e.vy+ay,own?[v<.6?e.lim[0]*lag:e.lim[0],e.lim[1],e.lim[2]]:[v<.6?up*lag:up,dn,sd],dt);ax=n[0]-e.vx;ay=n[1]-e.vy}
   e.vx+=ax;e.vy+=ay}
  /* Record stride in simulation time so both renderers and slow motion agree. */
  const speed=Math.sqrt(e.vx*e.vx+e.vy*e.vy);
  e2Balance(p,prevX,prevZ,e.vx,e.vy,speed,dt,locked,balanceGain);
  /* he stumbles on his feet: they go on stepping for as long as he moves, or he would hang there on one leg */
  if(!locked||p.pose==='stagger'){const h0=Math.floor(p.ph/Math.PI);p.ph+=speed*dt/strideLength(speed,p.drive,p.cut)*Math.PI*2;if(speed>3.4&&primary&&primary.me===p&&Math.floor(p.ph/Math.PI)!==h0&&!(fast))api.footstep(Math.min(1,speed/8.5))}
  e.x=matchClamp(e.x+e.vx*dt,-3.7,71.7);e.y=matchClamp(e.y+e.vy*dt,-3.7,108.7);/* the boards stop him */if(e.x===-3.7||e.x===71.7)e.vx=0;if(e.y===-3.7||e.y===108.7)e.vy=0}
}

// A pass commits the striking leg, not both legs. Preserve the approach
// velocity through an aligned pass. Brake harder when playing across the body.
export function passStride(e,k,T=gameplayDefaults().move){
 const speed=matchLength(e.vx,e.vy);
 if(speed<.7||k.k!=='pass'||k.throw||k.punt||k.cross||k.set||k.mode==='l')return null;
 const x=k.tx-e.x,y=k.ty-e.y,d=matchLength(x,y);
 if(!(d>1))return null;
 const facing=matchClamp((x*e.vx+y*e.vy)/(d*speed),-1,1);
 const retain=T.passKeep+T.passKeepFace*facing;
 return [e.vx*retain,e.vy*retain];
}
