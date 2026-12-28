// Mutates the existing match snapshot. Pose clocks use ms, cooldowns seconds.
export function advancePlayers(players,dt){
 for(const p of players){
  if(p.pose && (p.pt+=dt*1000)>=p.pd)p.pose=null;
  if(p.tag && (p.tag.life-=dt*1000)<=0)p.tag=null;
  p.e.cd-=dt;
  p.e.beat-=dt;
  p.e.tk-=dt;
  p.e.wait-=dt;
 }
}
export function dispatchDue(state,dt){
 if(!state.later?.length)return;
 const due=[];
 state.later=state.later.filter(task=>{
  if((task.t-=dt)>0)return true;
  due.push(task);
  return false;
 });
 for(const task of due)task.f();
}
