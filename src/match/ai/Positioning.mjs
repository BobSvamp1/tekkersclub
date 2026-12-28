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
