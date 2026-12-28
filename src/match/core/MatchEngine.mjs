import { advancePlayers, dispatchDue } from './MatchState.mjs';
// One simulation tick. Re-read ownership after every phase. A touch may
// cancel a kick, and a tackle may immediately open a loose-ball contest.
export function advanceMatch(E,players,dt,systems){
 advancePlayers(players,dt);
 systems.stop(E);
 if(E.wallP&&!E.dead){
  for(const p of E.wallP){p.e.hug=0;p.yw=null}
  E.wallP=null;
 }
 dispatchDue(E,dt);
 if(E.dead){
  systems.restart(E,dt);
  if(E.rep)return;
 }else if(!E.so){
  if(systems.think(E,dt))return;
 }else if(E.shot&&!E.shot.done&&E.t-E.shot.t>2.6){
  systems.miss(E);
 }
 systems.pursuit(E);
 systems.move(E,dt);
 if(E.own)systems.dribble(E,dt);
 if(E.kick)systems.strike(E,dt);
 if(!E.dead||E.dead.free){
  systems.ball(E,dt);
  systems.tackle(E,dt);
  if(!E.own&&!E.kick&&!E.so&&E.dead?.k!=='out')systems.loose(E,dt);
  systems.keeper(E,dt);
  systems.lines(E);
 }else if(E.dead.hold)systems.placeBall(E,dt);
 if(!E.dead||E.dead.gkh){
  const side=E.own?E.own.side:E.lts;
  E.poss[side]++;
  systems.possession(side);
 }
 systems.referee(E,dt);
}
