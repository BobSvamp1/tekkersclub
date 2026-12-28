export function targetsDue(E,dt){
 E.ai=(E.ai||0)-dt;
 if(E.ai>0)return false;
 E.ai=.1;
 return true;
}
export function offsideDistance(E,s,players,gy){
 const ds=[];
 for(const q of players)if(!q.gone&&q.side!==s)ds.push(Math.abs(q.e.y-gy));
 ds.sort((a,b)=>a-b);
 const ball=Math.min(Math.abs(E.ball.y-gy),E.own&&E.own.side===s?Math.abs(E.own.e.y-gy):99);
 return Math.min(52.5,ball,ds.length>1?ds[1]:0);
}

// Hold a support lane through small changes of direction. Only support
// runs are filtered; through runs, pressing and the ball stay immediate.
export function supportLane(e,x,y,time,carrier){
 const dt=time-e.laneAt;
 if(e.laneOwner===carrier&&dt>=0&&dt<.22){
  const w=1-Math.exp(-dt/.19);
  x=e.laneX+(x-e.laneX)*w;y=e.laneY+(y-e.laneY)*w;
 }
 e.laneOwner=carrier;e.laneAt=time;
 e.laneX=x;e.laneY=y;
}
