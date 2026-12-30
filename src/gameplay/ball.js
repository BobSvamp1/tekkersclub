/* ---------- ball physics ---------- */
function e2Ball(E,dt){
 const bounce=integrateBall(E,dt,E2C,E2GR[M&&M.wx]||E2GR.dry,e2Cushion(E),GP.ball);
 if(bounce&&M&&E===M.e2&&!E.rep)SFX.bounce(bounce)
}
/* the grass: how it brakes a ball that skids (mu) and one that rolls (fr), and how lively it bounces (e) */
const e2Grass=k=>({get mu(){return GP.ball[k+'Skid']},get fr(){return GP.ball[k+'Roll']},get e(){return GP.ball[k+'Bounce']}}),E2GR={dry:e2Grass('dry'),rain:e2Grass('rain'),snow:e2Grass('snow')};
/* where the ball will be after t seconds (cheap forward simulation) */
function e2Pred(E,t){const b={...E.ball},n=Math.ceil(t/.05),dt=t/n||0;const F={tid:E.tid,ball:b};for(let i=0;i<n;i++)e2Ball(F,dt);return b}
