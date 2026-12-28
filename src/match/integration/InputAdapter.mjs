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
