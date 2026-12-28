import { matchClamp } from '../core/Math.mjs';
export function e2Balance(p,vx,vz,nx,nz,sp,dt,locked,a){
 const x=vx+nx,z=vz+nz,len=Math.sqrt(x*x+z*z);
 const gain=locked||len<.01?0:Math.min(1,sp/1.5)/(len*dt);
 const drive=matchClamp(((nx-vx)*x+(nz-vz)*z)*gain/8,-1,1);
 const cut=matchClamp(((nx-vx)*z-(nz-vz)*x)*gain/8,-1,1);
 p.drive=(p.drive||0)*(1-a)+drive*a;
 p.cut=(p.cut||0)*(1-a)+cut*a;
}
export function strideLength(speed,drive=0,cut=0){
 return (1.05+.36*speed)*(1-.16*Math.max(0,-drive)-.12*Math.abs(cut));
}

// Retain the captured arm swing for jogging and close control. The sprint
// overlay adds amplitude but gives way to the balance pose in a sharp cut.
export function armDrive(run,cut,carrier){
 const turn=Math.min(1,Math.abs(cut));
 return (.32+.48*run)*(1-.32*turn)*(carrier?.78:1);
}

export function approachAlert(previous,target,seconds){
 return previous==null?target:previous+(target-previous)*(1-Math.exp(-Math.max(0,seconds)/.24));
}
