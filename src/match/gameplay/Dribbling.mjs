import { matchLength, matchClamp } from '../core/Math.mjs';
import { strideLength } from '../animation/Locomotion.mjs';
import { gameplayDefaults } from '../core/Tuning.mjs';
// Plan a rolling touch towards the next stride. Only e2Ball integrates position.
// A sharp cut or trap can keep the foot on the ball for several ticks.
export function rollingTouch(E,o,oc,hit,sp,gait,gx,gy,ld,control,hold,surface,dt,T=gameplayDefaults()){
 const b=E.ball,e=o.e,D=T.dribble,d=matchLength(b.x-e.x,b.y-e.y);
 oc.at=E.t;
 if(d>D.reach){
  // A parallel run beside an unreachable ball is not possession.
  oc.looseAt??=E.t;
  if(E.t-oc.looseAt>D.letGoTime||d>D.letGo||matchLength(b.vx-e.vx,b.vy-e.vy)>6){E.own=null;e.oc=null}
  return
 }
 oc.looseAt=null;
 const speedDelta=matchLength(b.vx-e.vx,b.vy-e.vy);
 // Intercept an overrun on the approaching stride, before the ball slips
 // behind the hips during acceleration. Preserve free roll between touches.
 const closing=sp>2.2 && (b.x-e.x)*gx+(b.y-e.y)*gy<D.early &&
   (b.vx-e.vx)*gx+(b.vy-e.vy)*gy<-.25 && E.t-oc.last>.075;
 if(!hit&&!hold&&!closing&&speedDelta<2.8&&E.t-oc.last<.68)return;
 // In a long curve at full pace the line of a two-step push grows old while he
 // turns. A touch along it would send the ball out to his side again and again.
 const old=!hit&&!hold&&!closing&&speedDelta>=2.8&&oc.u&&oc.u[0]*gx+oc.u[1]*gy<.985;
 if(closing||old){oc.n=1;oc.u=[gx,gy];o.tap=oc.s}
 const step=strideLength(sp,o.drive,o.cut)/Math.max(2*sp,1);
 const horizon=hold ? .075 : matchClamp(step*oc.n,.12,.64);
 // Roll toward the next contact foot. A two-step push returns to the
 // same boot, a one-step dribble crosses to the other boot.
 const nextFoot=oc.n===1&&!hold?-oc.s:oc.s;
 const side=nextFoot*(.045+.055*gait)+control.away*.45;
 // Aim at the reachable part of the next swing. The ball still has to
 // travel for this tick after player integration, so reserve that distance.
 // Preserve heavy touches beyond normal stride reach.
 const overshoot=Math.max(0,oc.A-.32)*.85;
 const lead=hold?ld:ld-.065*gait+oc.A*.14+overshoot-sp*dt;
 const ux=!hold&&oc.u?oc.u[0]:gx,uy=!hold&&oc.u?oc.u[1]:gy;
 const dx=e.x+gx*lead+gy*side-b.x,dy=e.y+gy*lead-gx*side-b.y;
 const drag=surface.fr+T.ball.rollDrag*sp*sp;
 const run=sp+.5*drag*horizon;
 let vx=(hold?e.vx:ux*run)+dx/horizon,vy=(hold?e.vy:uy*run)+dy/horizon;
 const dv=matchLength(vx-e.vx,vy-e.vy),limit=hold?D.hold:D.catchUp;
 if(dv>limit){vx=e.vx+(vx-e.vx)*limit/dv;vy=e.vy+(vy-e.vy)*limit/dv}
 b.vx=vx;b.vy=vy;b.w=matchLength(vx,vy);b.vz=0;b.z=0;
 oc.last=E.t;
}
