/* ---------- ball physics ---------- */
function e2Ball(E,dt){
 const bounce=integrateBall(E,dt,E2C,E2GR[M&&M.wx]||E2GR.dry,e2Cushion(E));
 if(bounce&&M&&E===M.e2&&!E.rep)SFX.bounce(bounce)
}
/* the grass: how it brakes a ball that skids (mu) and one that rolls (fr), and how lively it bounces (e) */
const E2GR={dry:{mu:3.9,fr:1.15,e:.64},rain:{mu:2.7,fr:.95,e:.66},snow:{mu:3.4,fr:2.1,e:.46}};
/* where the ball will be after t seconds (cheap forward simulation) */
function e2Pred(E,t){const b={...E.ball},n=Math.ceil(t/.05),dt=t/n||0;const F={tid:E.tid,ball:b};for(let i=0;i<n;i++)e2Ball(F,dt);return b}
