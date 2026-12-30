import { matchLength, matchClamp } from '../core/Math.mjs';
import { gameplayDefaults } from '../core/Tuning.mjs';

// Integrate in metres and seconds. Return an impact strength for the audio
// adapter so trajectory prediction can run without playing any sound.
export function integrateBall(E,dt,rules,surface,cushioned,T=gameplayDefaults().ball){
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
  const grip=Math.min(surface.mu*T.grip*hit*1.6,(speed-spin)*.4);
  const next=Math.max(0,speed-Math.max(grip,0)-hit*T.bounceLoss*Math.min(1,speed/6));
  b.vz=hit*matchClamp(surface.e-T.bounceFall*hit,.3,.7);
  spin+=T.spinUp*Math.max(grip,0);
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
  next=Math.max(0,speed-(surface.mu+T.rollDrag*speed*speed)*dt);
  spin+=T.spinUp*surface.mu*dt;
  if(spin>next)spin=next;
 }else{
  next=Math.max(0,speed-(surface.fr+T.rollDrag*speed*speed)*dt);
  spin=next;
 }
 b.w=spin;
 b.vx*=next/speed;
 b.vy*=next/speed;
 return 0;
}

// Both shot prediction and the live referee use the same segment, in metres.
// z is the height of the bottom of the ball. A shot is settled only when
// the trailing edge clears the line. Check the frame before that instant.
export function goalSegment(x,y,z,b,gy,frame){
 const sign=gy?1:-1,start=(y-gy)*sign,end=(b.y-gy)*sign;
 const r=frame.ball+frame.post;
 if(end<=start||end < -r||start>=frame.ball)return null;
 const dx=b.x-x,dy=end-start,dz=b.z-z;
 const finish=(frame.ball-start)/dy;
 const post=frame.half+frame.post,bar=frame.height+frame.post-frame.ball;
 let first=Infinity,part=null;
 // Ray against the two posts, crossbar and the rounded joints.
 function hit(u,v,du,dv,kind){
  const a=du*du+dy*dy+dv*dv,d=u*du+start*dy+v*dv;
  const c=u*u+start*start+v*v-r*r;
  const disc=d*d-a*c;
  if(disc<=0||d>=0&&c>=0)return;
  const t=Math.max(0,(-d-Math.sqrt(disc))/a);
  if(t>1||t>finish||t>=first)return;
  if(kind==='post'&&z+t*dz>bar)return;
  if(kind==='bar'&&Math.abs(x+t*dx-34)>post)return;
  first=t;part=kind;
 }
 if(Math.min(z,b.z)<=bar){
  hit(x-34-post,0,dx,0,'post');
  hit(x-34+post,0,dx,0,'post');
 }
 if(Math.max(z,b.z)>=bar-r){
  hit(0,z-bar,0,dz,'bar');
  hit(x-34-post,z-bar,dx,dz,'joint');
  hit(x-34+post,z-bar,dx,dz,'joint');
 }
 if(!part&&finish>1)return null;
 const f=part?first:Math.max(0,-start/dy);
 const X=x+dx*f,Z=z+dz*f;
 return {x:X,z:Z,f,part,on:!part&&Math.abs(X-34)<post&&Z<bar};
}
