import test from 'node:test';
import assert from 'node:assert/strict';
import {client} from './tools/lab/lab.mjs';
import {spaceMap,mapAt} from './src/match/ai/SpaceMap.mjs';
const run=client(),J=s=>JSON.parse(run(`(()=>{const f=()=>{${s}};return JSON.stringify(f())})()`));

test('the space map: occupied near a man, open far away, sooner where he is already running, smooth between the squares',()=>{
 const T=spaceMap([{side:0,x:34,y:50,vx:0,vy:6,v:7},{side:1,x:10,y:20,vx:0,vy:0,v:7}]);
 assert.ok(mapAt(T[0],34,52)<1&&mapAt(T[0],5,5)>5);assert.ok(mapAt(T[0],34,60)<mapAt(T[0],34,40)-.3);assert.ok(mapAt(T[1],10,20)<mapAt(T[1],34,50));
 for(let y=1;y<104;y+=3)assert.ok(Math.abs(mapAt(T[0],20,y)-mapAt(T[0],20,y+.2))<.1);
 const again=spaceMap([{side:0,x:1,y:1,vx:0,vy:0,v:7}],T);assert.equal(again,T);assert.equal(mapAt(T[1],10,20),9);
});
test('a nature is his own, always the same, spread over the squad and never a goalkeeper thing',()=>{
 const r=J(`const c={},same=P.every(p=>!p||JSON.stringify(natOf(p.pos,p.st,p.first+p.last))===JSON.stringify(natOf(p.pos,p.st.slice(),p.first+p.last)));let n=0;for(const p of P){if(!p||p.pos==='GK')continue;n++;const q=natOf(p.pos,p.st,(p.first||'')+p.last);c[q?q.k:'-']=(c[q?q.k:'-']||0)+1}return{c,n,same,gk:natOf('GK',[1,2,3,4,5,6],'A')}`),m=JSON.stringify(r);
 assert.ok(r.same&&r.gk===null,m);for(const k of['shoot','thru','drib','safe','long','-'])assert.ok(r.c[k]>r.n*.06&&r.c[k]<r.n*.4,m);
});
test('the same moments, another man on the ball: he chooses what he is like, and the man you steer is left alone',()=>{
 const r=J(`const K=['-','shoot','thru','drib','safe','long'],R={};for(const k of K)R[k]={shot:0,t:0,l:0,safe:0,skill:0};let mine=0;for(let z=0;z<8;z++){window.setup(900+z*31,76,76);M.ctl=null;const E=M.e2;let now=1000;for(let i=0;i<9000&&!M.over;i++){e2Tick(16.67,now);now+=16.67;const o=E.own;if(i%14||!o||!o.slot||E.dead||E.kick)continue;const c0=P[o.id],old=NATC.get(c0),keep=Math.random,g0=_rng;
   for(const k of K){NATC.set(c0,k==='-'?null:{k,v:.8});const c=e2Decide(E,o),q=R[k];if(c.k==='shot')q.shot++;if(c.k==='skill')q.skill++;if(c.k==='pass'&&!c.cross){if(c.mode==='t')q.t++;if(c.mode==='l')q.l++;if(c.mode==='g'&&c.ps>.82)q.safe++}}
   if(o.side===0){M.ctl={me:o};if(e2Lean({k:'shoot',v:1},o,{k:'shot',u:.2},10,0))mine++;M.ctl=null}NATC.set(c0,old)}}return{R,mine}`),q=r.R,m=JSON.stringify(r);
 assert.ok(q.shoot.shot>q['-'].shot*1.3,m);assert.ok(q.thru.t>q['-'].t*1.12,m);assert.ok(q.drib.skill>q['-'].skill*1.3,m);assert.ok(q.safe.safe>q['-'].safe*1.1,m);assert.ok(q.long.l>q['-'].l*1.2,m);assert.equal(r.mine,0);
});
test('a side with the ball finds room: those without a task stand where the others are late, not on top of each other and never offside',()=>{
 const r=J(`let a=0,b=0,n=0,off=0,near=0;for(let z=0;z<6;z++){window.setup(300+z*17,78,78);M.ctl=null;const E=M.e2;let now=1000;for(let i=0;i<9000&&!M.over;i++){e2Tick(16.67,now);now+=16.67;if(i%30||!E.own||E.dead)continue;const s=E.own.side,L=e2Team(s).filter(p=>p.e.pk&&!p.e.role2);for(const p of L){n++;a+=e2Open(E,s,p.e.pk.x,p.e.pk.y);const h=p.e.hs||[p.e.x,p.e.y];b+=e2Open(E,s,h[0],h[1]);if((p.e.ty-(e2gy(s)-e2dir(s)*e2OffLine(E,s)))*e2dir(s)>.6)off++;for(const q of L)if(q!==p&&e2h(q.e.pk.x-p.e.pk.x,q.e.pk.y-p.e.pk.y)<3)near++}}}return{open:a/n,home:b/n,n,off:off/n,near:near/n}`),m=JSON.stringify(r);console.log(m);
 assert.ok(r.n>200&&r.open>r.home,m);assert.ok(r.off<.02&&r.near<.05,m);
});
