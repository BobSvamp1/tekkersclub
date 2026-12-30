// Our own matches as positions, five times a second, for shape.py.   N=14 OUT=/tmp/ours.json node tools/lab/shape.mjs
import {writeFileSync} from 'node:fs';
const N=+(process.env.N||4),OUT=process.env.OUT||'/tmp/ours.json',S0=+(process.env.S0||1),UP=+(process.env.UP||0);if(process.env.F)process.argv[2]=process.env.F;
const {client}=await import('./lab.mjs');const run=client();const G=[];
for(let g=0;g<N;g++){const r=run(`(()=>{const sd=${S0+g}*97,q=mulberry(sd);window.setup(sd,76,76);M.ctl=null;M.min=2;const E=M.e2,F=[],P0=M.pl.map(p=>({s:p.side,sl:p.slot,r:p.e.role,ps:FORM[p.f][p.slot].p})),PS=[];let now=1000,last=null,k=0,own=null;
 for(let i=0;i<60*360&&!M.over&&M.min<90;i++){if(M.min>40)M.min=5;e2Tick(1000/60,now);now+=1000/60;const o=E.own;if(E.pass&&E.pass!==last&&E.pass.live){last=E.pass;const t=E.pass.to;if(t)PS.push([+E.t.toFixed(1),E.pass.s,+E.ball.x.toFixed(1),+E.ball.y.toFixed(1),+t.e.x.toFixed(1),+t.e.y.toFixed(1)])}
  if(E.t>=k*.2){k=Math.floor(E.t/.2)+1;F.push([+E.t.toFixed(2),E.dead?0:1,+E.ball.x.toFixed(2),+E.ball.y.toFixed(2),+E.ball.z.toFixed(2),...M.pl.flatMap(p=>p.gone?[null,null]:[+p.e.x.toFixed(2),+p.e.y.toFixed(2)])])}}
 return JSON.stringify({P:P0,F,PS,g:M.g,min:M.min,gy0:e2gy(0)})})()`);G.push(JSON.parse(r));console.log(g,G[g].F.length,G[g].g,G[g].min,G[g].PS.length,G[g].gy0)}
writeFileSync(OUT,JSON.stringify(G));
