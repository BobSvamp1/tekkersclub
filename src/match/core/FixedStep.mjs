// Frame time is in ms, simulation time in seconds.
export function queueMatchTime(state,ms,speed,rate){
 state.rem+=Math.min(100,Math.max(0,ms))*.06*speed*rate;
}
export function takeMatchStep(state){
 if(!(state.rem>=1-1e-9))return false;
 state.rem-=1;
 state.t+=1/60;
 return true;
}
