import { matchLength, matchClamp } from '../core/Math.mjs';

// Integrate in metres and seconds. Return an impact strength for the audio
// adapter so trajectory prediction can run without playing any sound.
export function integrateBall(E,dt,rules,surface,cushioned){
 const b=E.ball;
 if(b.cu&&b.ct===E.tid&&b.z>0){
  const c=Math.cos(b.cu*dt),s=Math.sin(b.cu*dt),x=b.vx;
  b.vx=x*c-b.vy*s;
  b.vy=x*s+b.vy*c;
 }
 if(b.z>0||b.vz>0){
  b.vz-=rules.G*dt;
  const speed=Math.hypot(b.vx,b.vy,b.vz);
  const drag=Math.exp(-rules.DRAG*speed*dt);
  b.vx*=drag;
  b.vy*=drag;
  b.vz*=drag;
 }
 b.x+=b.vx*dt;
 b.y+=b.vy*dt;
 b.z+=b.vz*dt;
 if(b.z>0)return 0;
 if(cushioned){
  b.vz=0;
  E.cushion=null;
 }
 b.z=0;
 const speed=matchLength(b.vx,b.vy);
 let spin=b.w??speed;
 if(b.vz<-.8){
  const hit=-b.vz;
  const grip=Math.min(surface.mu*.115*hit*1.6,(speed-spin)*.4);
  const next=Math.max(0,speed-Math.max(grip,0)-hit*.10*Math.min(1,speed/6));
  b.vz=hit*matchClamp(surface.e-.011*hit,.3,.7);
  spin+=1.5*Math.max(grip,0);
  if(speed>0){
   b.vx*=next/speed;
   b.vy*=next/speed;
  }
  b.w=Math.min(spin,next);
  return hit>2.6?Math.min(1,(hit-2)/9):0;
 }
 b.vz=0;
 if(speed===0){b.w=0;return 0}
 // Skidding ends when the speed of the surface of the ball catches up.
 let next;
 if(spin<speed-.05){
  next=Math.max(0,speed-(surface.mu+.012*speed*speed)*dt);
  spin+=1.5*surface.mu*dt;
  if(spin>next)spin=next;
 }else{
  next=Math.max(0,speed-(surface.fr+.012*speed*speed)*dt);
  spin=next;
 }
 b.w=spin;
 b.vx*=next/speed;
 b.vy*=next/speed;
 return 0;
}
