// The ball and the boots: does the ball only change its mind when a boot is on it?
//   node tools/lab/touch.mjs [path/to/index.html]
// One man alone, no opponent. Every step is drawn, and the boot that is measured is the drawn one.
import {readFileSync} from 'node:fs';
import {client} from './lab.mjs';
import {meter} from '../../public/studio/gameplay/contact.js';
const D=Math.PI/180,UP=-Math.PI/2;
export const CASES={
 'stand still':{W:[[150,UP,0]]},'walk':{W:[[200,UP,.3]]},'slow dribble':{W:[[200,UP,.55]],v:2.5},'fast dribble':{W:[[200,UP,1]],v:4},'sprint':{W:[[240,UP,1]],v:6,spr:1},
 'start':{W:[[30,UP,0],[110,UP,1]]},'stop':{W:[[70,UP,1],[90,UP,0]],v:5.5},
 ...Object.fromEntries([[45],[90],[135],[180]].flatMap(([a])=>[['jog',.6,3],['run',1,5.5]].map(([n,m,v])=>[`${n} turn ${a}`,{W:[[60,UP,m],[90,UP+a*D,m]],v,turn:60}]))),
 'left 90':{W:[[60,UP,1],[90,UP-90*D,1]],v:5.5,turn:60},'zigzag':{W:Array.from({length:7},(_,i)=>[36,UP+(i&1?-50:50)*D,1]),v:5},'circle':{W:Array.from({length:240},(_,i)=>[1,UP+i*2.2*D,1]),v:5},'wild':{W:Array.from({length:14},(_,i)=>[22,UP+[0,120,-60,170,40,-130,90,-20,180,60,-90,150,10,-160][i]*D,1]),v:4}};
/* what one run looked like: every change of the ball's speed the grass did not make, and how far the nearest boot was from it */
export const look=(T,turn=0)=>{const m=meter(turn);for(const s of T)m.add(s);return m.end()};
export function table(run,{seeds=4,only}={}){const out={};for(const n in CASES){if(only&&!n.includes(only))continue;const c=CASES[n],A=[];for(let i=0;i<seeds;i++){const r=JSON.parse(run(`window.labRun(${JSON.stringify(c.W)},${JSON.stringify({seed:300+i,v:(c.v||0)+i*.13,spr:c.spr||0,dri:[62,74,84,92][i%4]})})`));A.push(look(r.T,c.turn))}
  const S=k=>A.reduce((a,r)=>a+(r[k]||0),0);const gaps=A.flatMap(r=>r.gaps).sort((a,b)=>a-b);out[n]={touches:S('touches')/seeds,med:gaps[gaps.length>>1]||0,p90:gaps[Math.floor(gaps.length*.9)]||0,bare:S('push')?100*S('bare')/S('push'):0,behind:100*S('behind')/S('n'),through:100*S('through')/S('n'),slide:S('slide')/Math.max(1,S('stand')),clip:100*S('clip')/S('n'),prop:100*S('prop')/Math.max(1,S('touches')),far:100*S('far')/S('n'),lost:S('lost'),turnT:c.turn?S('turnT')/seeds:null}}return out}
export const show=r=>{console.log('situation'.padEnd(15)+'touches  gap cm  p90   bare %  behind%  clip%  inBoot%  slide  prop%  far%  lost  turned s');for(const n in r){const q=r[n];console.log(n.padEnd(15)+[q.touches.toFixed(1).padStart(7),(q.med*100).toFixed(1).padStart(7),(q.p90*100).toFixed(1).padStart(5),q.bare.toFixed(0).padStart(7),q.behind.toFixed(1).padStart(8),q.clip.toFixed(1).padStart(8),q.through.toFixed(1).padStart(6),q.slide.toFixed(2).padStart(6),q.prop.toFixed(0).padStart(5),q.far.toFixed(0).padStart(5),String(q.lost).padStart(5),q.turnT==null?'':q.turnT.toFixed(2).padStart(9)].join(' '))}};
export const probe=()=>readFileSync(new URL('./touch.js',import.meta.url),'utf8');
if(process.argv[1]&&process.argv[1].endsWith('touch.mjs')){const run=client();run(probe());show(table(run,{only:process.env.ONLY}))}
