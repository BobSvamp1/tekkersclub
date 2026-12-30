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

// The thumb is read once per picture. A slow device takes several steps per
// picture: then a stick on its way round is spread over them, or a bend would
// become a row of corners. A flick to somewhere else counts at once.
export function stickBetween(from,to,i,n){
 const a=Math.hypot(from[0],from[1]),b=Math.hypot(to[0],to[1]);
 if(n<2||i>=n||a<.3||b<.3||from[0]*to[0]+from[1]*to[1]<.5*a*b)return to;
 const u=i/n,x=from[0]/a*(1-u)+to[0]/b*u,y=from[1]/a*(1-u)+to[1]/b*u,l=Math.hypot(x,y),m=a+(b-a)*u;
 return [x/l*m,y/l*m];
}
