import { matchClamp } from '../core/Math.mjs';
// Ankle target and toe offset are in rig space. PS converts metres.
export function constrainBoot(t,toe,ball,weight,PS){
    const dx=ball[0]-t[0]-toe[0],dy=ball[1]-t[1]-toe[1],dz=ball[2]-t[2]-toe[2];
    const distance=Math.sqrt(dx*dx+dy*dy+dz*dz);
    if(distance>.001){
     const shift=weight*matchClamp(distance-.155/PS,-.045/PS,.24/PS)/distance;
     t[0]+=dx*shift;t[1]=Math.max(.055,t[1]+dy*shift);t[2]+=dz*shift
    }
}
