import { matchLength, matchClamp } from '../core/Math.mjs';
import { strideLength, e2Balance } from '../animation/Locomotion.mjs';
export function movePlayers(E,dt,players,primary,secondary,speedScale,fast,api){
 const balanceGain=1-Math.exp(-dt*12);
 for(const p of players){if(p.gone)continue;const e=p.e,a=api.attributes(p);
  p.tap=0;
  e.resistance=.65+matchClamp(a.phy,0,100)*.007;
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
  const vmax=(5.2+a.pac/100*4.8)*(e.slow?.42:e.run?1:e.jog?.74:.88)*(primary&&primary.me===p||secondary&&secondary.me===p?e.sf??1:1)*(p.slot===0?.98:speedScale*(1+.05*api.difficulty(p.side)))*(p===E.own?(.78+a.dri/100*.18)*(api.human(p)?1-.09*matchClamp((E.t-(e.got||E.t)-2)/3,0,1):.92):1),acc=(5+a.pac/100*3+(e.run?1:0)+(api.human(p)?2+a.dri/100*3:0))*1.32;
  let wv=0;if(!locked&&d>.25)wv=Math.min(vmax,Math.sqrt(2*8.4*Math.max(0,d-.2)));/* he saves his legs: as fast as the distance asks for, no faster */if(e.eco&&!e.role2&&p!==E.own&&!E.dead&&!api.human(p))wv=Math.min(wv,6.1);else if(e.role2==='sup'&&!E.dead&&!api.human(p))wv=Math.min(wv,3.6+.8*d);
  /* backing off with his face to the ball: that has its own top speed */if(e.fb>E.t&&p!==E.own&&!api.human(p))wv=Math.min(wv,4.3);
  if(calm){/* sets off when it is worth it, and stops before he is quite there */if(d<.45)e.go=0;else if(d>1.15)e.go=1;const v=1+Math.max(0,d-1)*(.50+.55*near);wv=e.go?Math.min(wv,v,vmax):0}
  let wx=d>1e-6?dx/d*wv:0,wy=d>1e-6?dy/d*wv:0;
  /* personal space from team-mates */
  if(!locked&&p!==E.own)for(const q of players){if(q===p||q.gone||q.side!==p.side||e.hug&&q.e.hug)continue;const ox=e.x-q.e.x,oy=e.y-q.e.y,d2=ox*ox+oy*oy;if(d2<2.2*2.2&&d2>1e-8){const od=Math.sqrt(d2),f=(2.2-od)*1.4;wx+=ox/od*f;wy+=oy/od*f}}
  if(!locked&&E.kick?.by===p&&E.kick.stride&&!E.kick.wt&&!E.dead&&!E.rsK){
   wx=E.kick.stride[0];wy=E.kick.stride[1];
  }
  const prevX=e.vx,prevZ=e.vy;
  if(locked){const k=Math.exp(-dt*(kn?1.35:p.pose==='dive'?1.2:p.pose==='stagger'?1.5:3));e.vx*=k;e.vy*=k}
  else{let ax=wx-e.vx,ay=wy-e.vy;const am=matchLength(ax,ay);
   if(calm){const lim=(2.6+3.4*near)*dt*(am>wv+2?1.35:1);if(am>lim){ax*=lim/am;ay*=lim/am}}
   else{/* a man has weight. The first steps are the strongest, and the closer he is to his own top speed the less there is left to add (measured on professionals: the push falls
     in a straight line with speed). To brake is quicker than to build up, and at speed he cannot turn on the spot: the faster, the wider, the ball makes it wider still,
     and good feet make it tighter */
    const v=matchLength(e.vx,e.vy),top=(5.2+a.pac/100*4.8)*speedScale,q=Math.min(1,v/top),hu=api.human(p),own=p===E.own,light=1-(a.phy-70)*.0015;
    const up=(acc*1.5)*light*(1-.90*Math.pow(q,1.05)),dn=acc*1.5*light,sd=acc*light*(1.55-.62*q)*(own?.74+a.dri/100*.32:.92+a.dri/100*.12);
     if(e.late>E.t){const k=hu?.6:.3;ax*=k;ay*=k}
    if(v<.6){const l=up*dt;if(am>l){ax*=l/am;ay*=l/am}}
    else{const hx=e.vx/v,hy=e.vy/v;let f=ax*hx+ay*hy,s=-ax*hy+ay*hx;f=matchClamp(f,-dn*dt,up*dt);s=matchClamp(s,-sd*dt,sd*dt);ax=hx*f-hy*s;ay=hy*f+hx*s}}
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
export function passStride(e,k){
 const speed=matchLength(e.vx,e.vy);
 if(speed<.7||k.k!=='pass'||k.throw||k.punt||k.cross||k.set||k.mode==='l')return null;
 const x=k.tx-e.x,y=k.ty-e.y,d=matchLength(x,y);
 if(!(d>1))return null;
 const facing=matchClamp((x*e.vx+y*e.vy)/(d*speed),-1,1);
 const retain=.57+.32*facing;
 return [e.vx*retain,e.vy*retain];
}
