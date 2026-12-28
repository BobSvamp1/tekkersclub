export function e2Cushion(E){
 const c=E.cushion;
 return c&&c.owner===E.own&&c.id===E.tid&&!E.dead
}
export function advanceStrike(E,dt,locked,near,launch){
 const k=E.kick,p=k.by,b=E.ball;
 const restart=k.throw||k.punt||k.set||E.rsK||E.so;
 const ground=p.slot&&!restart;
 if(ground&&e2Cushion(E)&&E.own===p&&p.kickTo){
  k.t=Math.max(k.t,.065);
  if(p.pose==='kick')p.pt=Math.min(p.pt,Math.max(0,p.kickTo.hit-k.t*1000));
  return
 }
 if((k.t-=dt)>1e-9)return;
 E.kick=null;
 if(E.own&&E.own!==p)return;
 if(ground&&(p.gone||locked(p)||b.z>.52||!near(E,p,1.05))){
  if(E.own===p)E.own=null;
  p.e.cd=Math.max(p.e.cd,.1);
  return
 }
 if(p.pose==='kick'&&p.kickTo){
  // Use the pre-impulse point even if rendering skipped the contact tick.
  p.kickTo={...p.kickTo,contact:[b.x,b.y],hit:p.pt}
 }
 launch(E,k)
}
