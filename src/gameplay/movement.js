/* ---------- movement: every player steers to a target with his own pace and acceleration ---------- */
function e2Contact(p,q){
 const impact=resolveContact(p,q,false,GP.body);
 if(impact>.42)SFX.body(impact)
}
function e2Contacts(E,dt){resolveBodies(E,dt,M.pl,e2Contact,GP.body)}
const movementAPI={
 attributes:p=>e2At(p),difficulty:s=>e2Hard(s),human:p=>e2Hu(p),
 footstep:v=>SFX.step(v)
};
function e2Move(E,dt){
 movePlayers(E,dt,M.pl,M.ctl,M.ctl2,GP.move.scale,M.speed>1,movementAPI,GP);
 e2Contacts(E,dt);e2StepRound(E,dt);e2Duel(E,dt);
}
/* the ball is at another man's feet: whoever does not go in for it steps round it, he does not run through it */
function e2StepRound(E,dt){const o=E.own,b=E.ball;if(!o||!o.slot||E.dead||b.z>.5)return;for(const q of M.pl){if(q===o||q.gone||!q.slot||e2Locked(q)||q.pose==='lunge'||q.e.kmT||e2Mine(q)&&!e2Idle(q))continue;
 const dx=q.e.x-b.x,dy=q.e.y-b.y,d=e2h(dx,dy);if(d>=.62)continue;let nx=dx/(d||1),ny=dy/(d||1);/* on the far side of the ball, seen from the man who has it */const ox=b.x-o.e.x,oy=b.y-o.e.y,ol=e2h(ox,oy)||1;nx+=ox/ol*.5;ny+=oy/ol*.5;const l=e2h(nx,ny)||1,m=Math.min(.62-d,3.4*dt);q.e.x+=nx/l*m;q.e.y+=ny/l*m;
 const v=(q.e.vx*nx+q.e.vy*ny)/l;if(v<0){q.e.vx-=nx/l*v*Math.min(1,dt*10);q.e.vy-=ny/l*v*Math.min(1,dt*10)}}}
