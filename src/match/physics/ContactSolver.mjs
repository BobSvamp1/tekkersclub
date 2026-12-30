import { gameplayDefaults } from '../core/Tuning.mjs';
// Resolve contact in pitch metres, once per simulation tick. Only the
// closing component is shared, so a player can still run past a shoulder.
export function resolveContact(p,q,positionOnly=false,B=gameplayDefaults().body){
 const a=p.e,b=q.e,dx=b.x-a.x,dy=b.y-a.y,d2=dx*dx+dy*dy;
 if(d2>=B.radius*B.radius)return;
 const low=p.pose==='slide'||q.pose==='slide'||p.pose==='fall'||q.pose==='fall';
 const limit=low?B.low:B.radius;
 if(d2>=limit*limit)return;
 const d=Math.sqrt(d2),rx=a.vx-b.vx,ry=a.vy-b.vy;
 // Exact overlap after a restart has no usable normal. Prefer approach velocity.
 const speed=d<1e-6?Math.hypot(rx,ry):0;
 const nx=d>=1e-6?dx/d:speed?rx/speed:1,ny=d>=1e-6?dy/d:speed?ry/speed:0;
 const closing=Math.max(0,rx*nx+ry*ny);
 const ma=a.resistance,mb=b.resistance,wa=mb/(ma+mb),wb=1-wa;
 const depth=limit-d;
 a.x-=nx*depth*wa;a.y-=ny*depth*wa;b.x+=nx*depth*wb;b.y+=ny*depth*wb;
 if(positionOnly||!closing)return;
 a.vx-=nx*closing*wa;a.vy-=ny*closing*wa;
 b.vx+=nx*closing*wb;b.vy+=ny*closing*wb;
 if(low||p.side===q.side)return;
 const impact=Math.min(1,closing*B.impact);
 a.loadX-=nx*impact*wa;a.loadY-=ny*impact*wa;
 b.loadX+=nx*impact*wb;b.loadY+=ny*impact*wb;
 return impact;
}
export function resolveBodies(E,dt,players,contact,B=gameplayDefaults().body){
 let overlaps=0;const near=B.radius-.005;
 const active=!E.dead||E.dead.free;
 const decay=Math.exp(-dt*10),blend=1-Math.exp(-dt*22);
 for(let i=0;i<players.length;i++){
  const p=players[i],a=p.e;
  if(p.gone)continue;
  if(!active||p.pose==='dive'){
   p.bumpX=p.bumpY=a.loadX=a.loadY=0;continue;
  }
  for(let j=i+1;j<players.length;j++){
   const q=players[j];
   if(q.gone||q.pose==='dive'||a.hug&&q.e.hug||Math.abs(a.x-q.e.x)>=B.radius)continue;
   const dx=a.x-q.e.x,dy=a.y-q.e.y;
   if(dx*dx+dy*dy>=B.radius*B.radius)continue;
   overlaps++;
   contact(p,q);
  }
  // Soften the initial jolt and let the shoulders recover over several steps.
  const scale=1/Math.max(1,Math.hypot(a.loadX,a.loadY));
  p.bumpX=(p.bumpX||0)*(1-blend)+a.loadX*scale*blend;
  p.bumpY=(p.bumpY||0)*(1-blend)+a.loadY*scale*blend;
  a.loadX*=scale*decay;a.loadY*=scale*decay;
 }
 // One pair can push a third player through a previously solved contact.
 // Reproject only crowded frames. Never repeat the impulse or contact sound.
 if(overlaps>1)for(let pass=0;pass<3;pass++){
  let changed=false;
  for(let i=players.length-1;i>0;i--){
   const p=players[i];
   if(p.gone||p.pose==='dive')continue;
   for(let j=i-1;j>=0;j--){
    const q=players[j];
    if(q.gone||q.pose==='dive'||p.e.hug&&q.e.hug)continue;
    const dx=p.e.x-q.e.x,dy=p.e.y-q.e.y;
    if(dx*dx+dy*dy>=near*near)continue;
    const x=q.e.x,y=q.e.y;
    resolveContact(q,p,true,B);
    if(x!==q.e.x||y!==q.e.y)changed=true;
   }
  }
  if(!changed)break;
 }
}
export function e2Sweep(ax,ay,bx,by,r){const dx=bx-ax,dy=by-ay,c=ax*ax+ay*ay-r*r;if(c<=0)return 0;const a=dx*dx+dy*dy,h=ax*dx+ay*dy;if(a<1e-9||h>=0)return-1;const D=h*h-a*c;if(D<0)return-1;const s=(-h-Math.sqrt(D))/a;return s<=1?s:-1}
