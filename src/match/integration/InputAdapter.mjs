// Capture a directional cut once, then track the stick without retriggering.
export function trackDirection(C,me,att,m,time){
 if(!att||m<=.4){C.hx=null;return}
 const ux=C.jx/m,uy=C.jy/m;
 if(C.hx==null||C.hp!==me){
  C.hx=ux;C.hy=uy;C.hp=me;
  return;
 }
 if(ux*C.hx+uy*C.hy<.72&&time-(C.cutT??-9)>1.1){
  C.cutT=time;C.hx=ux;C.hy=uy;
 }
 C.hx+=(ux-C.hx)*.12;
 C.hy+=(uy-C.hy)*.12;
}

// Blend the automatic run threshold on touch sticks. A physical sprint
// button remains authoritative. Scale against the current gait's speed cap.
export function stickScale(m,sprint,slow,run,jog){
 if(sprint!=null||slow)return run?1:Math.min(1,Math.max(.26,.26+.74*(m-.18)/.52));
 const t=Math.max(0,Math.min(1,(m-.15)/.85));
 const speed=.16+.84*t*(.75+.25*t);
 return Math.min(1,speed/(run?1:jog?.74:.88));
}
