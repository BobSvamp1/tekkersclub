// What the match costs the processor, without a graphics card: the match itself, the bodies of all 23 men and their bones, in milliseconds and in kilobytes of garbage a picture.
//   node --expose-gc --max-semi-space-size=128 tools/lab/perf.mjs [path/to/index.html]      PICS=1500 for a longer run
// It prints a fingerprint of the match and one of every bone in every picture, so that two versions can be laid beside each other: a change made only for speed gives the same two.
// What the graphics card does is measured in the browser: ?studio=prestanda (public/studio/perf.js)
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {client} from './lab.mjs';
const run=client(),N=+(process.env.PICS||900),real=performance.now.bind(performance);
globalThis.__now=real;globalThis.__gc=()=>globalThis.gc&&globalThis.gc();globalThis.__heap=()=>process.memoryUsage().heapUsed;
const b=readFileSync(new URL('../../public/models/men/'+run("typeof RBBODY==='string'?RBBODY:'body'")+'.bin',import.meta.url));globalThis.__body=b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength);
const one=(seed,wx)=>JSON.parse(run(`(()=>{const real=performance.now;window.setup(${seed},78,74);M.wx='${wx}';M.speed=1;const n=new Uint32Array(__body,0,1)[0],h=JSON.parse(new TextDecoder().decode(new Uint8Array(__body,4,n))),K={h:RIG},C=rbConst(K,h),E=M.e2;
 M.geo={W:1280,H:720,dpr:1};const q=new Map(),nul=()=>{},seen=(l,...v)=>{if(ck)for(const a of v){if(typeof a==='number')hb=mix(hb,a);else for(let j=0;j<a.length;j+=3)hb=mix(hb,a[j])}},gl=new Proxy({},{get:(o,k)=>typeof k==='string'&&k===k.toUpperCase()?1:k==='uniform4fv'||k==='uniform4f'?seen:nul}),U=new Proxy({},{get:()=>1}),g={gl,W:{sun:[-.55,.76,-.4],lamps:0},VP:g3M(),frame:0,sh:{m:{},p:{p:1,U},s:{p:1,U},b:new Float32Array(384),L:[]}};
 const T={sim:0,pose:0,bones:0,shade:0},F=[],H=new Float64Array(8),bits=new Uint32Array(H.buffer);let ck=0,hs=2166136261,hb=2166136261,now=1e6,i=0,ga=0;const mix=(h,v)=>{H[0]=v;h=Math.imul(h^bits[0],16777619);return Math.imul(h^bits[1],16777619)};
 const pic=on=>{now+=1000/60;if(E.dead&&E.dead.k==='ht')e2Resume();let a=__now();e2Tick(1000/60,now);if(M.km){try{e2KmPick(-1)}catch(e){M.km=null}M.paused=0}let b=__now();const s=b-a;T.sim+=on*s;e2Show(E,1);g.frame++;const R=[];a=__now();for(const p of M.pl.concat(M.ref)){if(!p||p.gone)continue;const J=g3Pose(p,now,1000/60);R.push(p._rg={p,J,O:g3Rig(p,J),on:true,g,dt:0,shk:1})}b=__now();T.pose+=on*(b-a);const c=b-a;
  a=__now();for(const r of R){let s=q.get(r.p);if(!s)q.set(r.p,s={B:new Float32Array(668),fist:.35});rbPose(K,r,C,s,true,[34,1,50],null)}b=__now();T.bones+=on*(b-a);const d=b-a;ck=on&&i%50===0;a=__now();shDraw(g,R,[34,.11,50,.11]);b=__now();T.shade+=on*(b-a);if(on){F.push(s+c+d+b-a);if(window.__top)window.__top.push([s+c+d+b-a,s,c,d,b-a,i])}
  if(on&&i%10===0){hs=mix(mix(hs,E.ball.x),E.ball.y);for(const r of R){hs=mix(hs,r.p.x);for(const k in r.O){const m=r.O[k];for(let j=0;j<16;j+=3)hb=mix(hb,m[j])}const B=q.get(r.p).B;for(let j=0;j<660;j+=7)hb=mix(hb,B[j])}}e2Show(E,0)};
 for(i=0;i<240;i++)pic(0);__gc();for(i=0;i<40;i++){const h=__heap();pic(0);ga+=Math.max(0,__heap()-h)/40960}for(i=0;i<${N};i++)pic(1);F.sort((a,b)=>a-b);
 return JSON.stringify({...Object.fromEntries(Object.entries(T).map(([k,v])=>[k,v/${N}])),all:F.reduce((a,b)=>a+b)/${N},p99:F[Math.floor(${N}*.99)],kb:ga,match:hs>>>0,bones:hb>>>0,bonesMs:T.bones/${N}})})()`));
console.log('seed weather   match ms  bodies ms  bones ms  shade ms    all ms    99 % ms  garbage KB   fingerprints: match, bones');
for(const[s,w]of[[11,'dry'],[12,'rain'],[13,'dry']]){const r=one(s,w);console.log(String(s).padEnd(5)+w.padEnd(8)+[r.sim,r.pose,r.bonesMs,r.shade,r.all,r.p99].map(v=>v.toFixed(3).padStart(10)).join('')+r.kb.toFixed(0).padStart(11)+'   '+r.match.toString(16)+' '+r.bones.toString(16))}
