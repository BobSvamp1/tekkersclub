// Tricks: is a boot on the ball when it changes its mind, are the legs possible, where does he come out and how fast?
//   node tools/lab/tricks.mjs [path/to/index.html]     ONLY=elas  WHY=5
import {client} from './lab.mjs';
import {probe} from './touch.mjs';
import {meter} from '../../public/studio/gameplay/contact.js';
import {joints} from '../../public/studio/gameplay/anatomy.js';
/* every trick, to both sides, standing, jogging and running */
export function trickTable(run,{only,seeds=1}={}){const out={},names=JSON.parse(run('JSON.stringify(skillNames())'));
 for(const n of names){if(only&&n!==only)continue;const M=meter(),J=joints();let N=0,ran=0,lost=0,wait=0,vout=[],yaw=[];
  for(const v of[0,2.5,4.5,6.5])for(const sd of['l','r'])for(let z=0;z<3*seeds;z++){N++;
   const mag=v?Math.min(1,.25+v/7):0,W=[[24+z*7,-Math.PI/2,mag],[3,-Math.PI/2,mag],[60,-Math.PI/2,mag]],r=JSON.parse(run(`window.labRun(${JSON.stringify(W)},${JSON.stringify({seed:500+z,v,dri:92,legs:1,press:[24+z*7+1,`c:${n}:${sd}`]})})`));
   M.skip();let on=0,k0=0,end=0;for(const s of r.T){if(!s){lost++;M.skip();continue}if(s.sk)on||(on=1,k0=s.k);if(on&&!s.sk&&!end){end=s.k;ran++;wait+=s.k-k0}if(on&&(!end||s.k<end+30)){M.add(s);J.add(s.O,s.k+1000*z+(sd==='r'?100:0)+v*10000,s.tap)}if(end&&s.k===end+16){vout.push(Math.hypot(s.vx,s.vy));yaw.push(Math.atan2(s.vx,s.vy)*57.3)}}}
  const a=M.end(),b=J.end();out[n]={N,ran,lost,time:wait/60/Math.max(1,ran),touch:a.touches/N,med:a.med,p90:a.p90,bare:a.barePct,clip:a.clipPct,slide:a.slideMs,broken:b.badPct,shins:b.shinPct,min:b.min,max:b.max,v:vout.reduce((x,y)=>x+y,0)/Math.max(1,vout.length),why:a.why,legs:b.why}}
 return out}
if(process.argv[1]&&process.argv[1].endsWith('tricks.mjs')){const run=client();run(probe());const t=trickTable(run,{only:process.env.ONLY});console.log('trick   done  lost  time  touches gap cm p90  bare% clip% slide | broken% shins%  min  | out m/s | worst joints');
 for(const n in t){const r=t[n],f=(v,d=1,w=6)=>v.toFixed(d).padStart(w);console.log(n.padEnd(7)+`${r.ran}/${r.N}`.padStart(6),f(r.lost,0,4),f(r.time,2),f(r.touch),f(r.med*100),f(r.p90*100),f(r.bare,0),f(r.clip),f(r.slide,2),'|',f(r.broken),f(r.shins),f(r.min,3),'|',f(r.v),'|',Object.entries(r.max).filter(([k,v])=>v>6&&k!=='reach').map(([k,v])=>k+' '+v.toFixed(0)).join(' '));
  if(process.env.WHY){console.log('   ',r.why.slice(0,+process.env.WHY).join(' | '));console.log('   ',r.legs.slice(0,+process.env.WHY).map(q=>q.join('/')).join('  '))}}}
