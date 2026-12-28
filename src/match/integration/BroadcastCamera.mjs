import { matchClamp } from '../core/Math.mjs';

// A pass has a finite destination. Do not pan past a nearby receiver or
// follow an obsolete target when a defender changes the ball's direction.
export function passLook(velocity,gap,limit){
 const v=matchClamp(velocity*.24,-limit,limit);
 if(!Number.isFinite(gap)||velocity*gap<=0)return v;
 return Math.sign(gap)*Math.min(Math.abs(gap)*.72,limit,
  .54*Math.abs(v)+.27*Math.abs(gap));
}

// Lens motion has its own time constant. Quick touches must not pump zoom.
// This value is a relative pullback, never a change to input or physics.
export function lensPull(previous,dt,speed,range,active){
 const pace=matchClamp((speed-6)/14,0,1);
 const space=matchClamp((range-8)/22,0,1);
 const target=active ? .046*pace+.084*space : 0;
 const gain=1-Math.exp(-Math.max(0,dt)/(target>previous?230:690));
 return previous+(target-previous)*gain;
}
