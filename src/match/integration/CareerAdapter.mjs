export function recordGain(E,p,pv,c,me,hooks){
 if(!me||me.id!==c.id)return;
 if(p===me){
  c.touch++;
  if(hooks?.touch)hooks.touch();
  if(pv?.live&&pv.s===1)c.int++;
  else if(E.lts!=null&&E.lts!==0&&E.lt!==me)c.tk++;
 }else if(pv&&pv.by===me){
  c.ps++;
  if(p.side===0){
   c.ok++;
   const up=(pv.y0??p.e.y)-p.e.y;
   if(up>8)c.prog++;
   if(p.e.y<24&&up>6)c.key++;
  }
 }
 if(hooks?.tell)hooks.tell();
}
