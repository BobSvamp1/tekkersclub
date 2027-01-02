// The building (src/world/building.js) as the tracer wants it: node scene.mjs out.bin
import {readFileSync,writeFileSync} from 'node:fs';
const s=readFileSync(new URL('../../src/world/building.js',import.meta.url),'utf8');
const {B,GRMAT,GRAL,GREM}=(0,eval)('(()=>{'+s+';return{B:grBuild(),GRMAT,GRAL,GREM}})()');
const solid=B.Q.filter(q=>!q.g&&GRMAT[q.m]!=='glass'),lit=B.Q.filter(q=>q.lw),out=[];const i=(...v)=>{const b=Buffer.alloc(4*v.length);v.forEach((x,k)=>b.writeInt32LE(x,k*4));out.push(b)},f=(...v)=>{const b=Buffer.alloc(4*v.length);v.forEach((x,k)=>b.writeFloatLE(x,k*4));out.push(b)};
// probes: what falls on somebody who stands there, every metre, chest high
const pr=[];for(let z=-3;z<=3;z++)for(let x=-4;x<=4;x++)pr.push([x,1.25,z]);for(let z=-3;z<=13;z++)for(const x of[5.4,6.1,6.8])pr.push([x,1.25,z]);for(let z=6;z<=12;z++)for(let x=-3;x<=4;x++)pr.push([x,1.25,z]);for(let z=3;z<=7;z++)for(const x of[8,9,10])pr.push([x,1.25,z]);for(const[x,z]of[[6.1,14.2],[6.1,15.4],[6.1,17],[6.1,20],[6.1,26]])pr.push([x,1.25,z]);
i(solid.length*2,GRMAT.length,lit.length,pr.length);/* eye, at, fov, ap, foc */f(0,0,0,0,0,0,0,0,0);/* sky low and high */f(1.15,1.0);/* the sun, and how wide it is */f(-.55,.62,.56);f(5.2,.05,24);
GRMAT.forEach((m,k)=>{f(GRAL[k],.9,0,GREM[m]||0,0,0,0,0);i(0,m==='screen'?1:0,0,0)});
const a3=(a,b)=>a.map((v,k)=>v+b[k]);for(const q of solid){const p=q.o,b=a3(p,q.u),c=a3(b,q.v),d=a3(p,q.v);f(...p,...b,...c);i(q.m);f(...p,...c,...d);i(q.m)}
for(const q of lit)f(...q.o,...q.u,...q.v,...q.n,q.lw,q.lh);for(const p of pr)f(...p);
writeFileSync(process.argv[2],Buffer.concat(out));writeFileSync(process.argv[2]+'.json',JSON.stringify({S:B.S,H:B.H,lit:lit.map(q=>[q.lx,q.ly,q.lw,q.lh]),pr}));console.log(solid.length,'solid',lit.length,'lit',lit.reduce((a,q)=>a+q.lw*q.lh,0),'patches');
