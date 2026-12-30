// Is the match still the same match? Plays seeded matches and prints one fingerprint for each: where every man and the ball were, all the way.
//   node tools/lab/same.mjs [path/to/index.html]       run it before and after a change that should not change how it plays
// Three of the computer against itself (dry, rain, snow) and three with a stick, so that passes, shots, tricks and tackles by hand are in it too.
import {createHash} from 'node:crypto';
let clock=1000;Object.defineProperty(globalThis,'performance',{value:{now:()=>clock},configurable:true});
globalThis.__tick=()=>{clock+=1000/60};
const {client}=await import('./lab.mjs'),run=client(),N=+(process.env.MIN||30);
const play=(seed,wx,stick)=>run(`(()=>{window.setup(${seed},78,74);M.wx='${wx}';const E=M.e2;if(${stick}){M.ctl=window.pad();M.hard=.65}const q=mulberry(${seed}+5);let out='',now=0,g={};
 for(let i=0;i<60*150&&!M.over&&M.min<20+${N};i++){__tick();if(E.dead&&E.dead.k==='ht')e2Resume();
  const C=M.ctl;if(C){if(i%23===0){const a=q()*6.28,m=q()<.15?0:.4+.6*q();C.jx=Math.cos(a)*m;C.jy=-Math.abs(Math.sin(a))*m}if(i%41===0&&q()<.7){C.press=['a','b','c','c2','c3','l','t','s'][q()*8|0];C.pw=.3+.7*q();g[C.press]=1}}
  e2Tick(1000/60,now);now+=1000/60;if(M.km){try{e2KmPick(-1)}catch(e){M.km=null}M.paused=0}
  if(i%15===0)out+=E.ball.x+','+E.ball.y+','+E.ball.z+';'+M.pl.map(p=>p.e.x+','+p.e.y+','+(p.pose||'')).join(';')+'|'}
 return JSON.stringify([out.length,M.g.join('-'),out])})()`);
for(const[s,w,c]of[[11,'dry',0],[12,'rain',0],[13,'snow',0],[21,'dry',1],[22,'dry',1],[23,'rain',1]]){const r=JSON.parse(play(s,w,c));console.log(s,w,c?'stick':'computer',r[1],createHash('sha256').update(r[2]).digest('hex').slice(0,20))}
