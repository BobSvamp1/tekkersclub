// Are the legs possible? Hip, knee and ankle of a man with the ball, in every situation of touch.mjs, against the limits in public/studio/gameplay/anatomy.js.
//   node tools/lab/legs.mjs [path/to/index.html]        ONLY=turn  WHY=1
import {client} from './lab.mjs';
import {CASES,probe} from './touch.mjs';
import {joints,LIMIT} from '../../public/studio/gameplay/anatomy.js';
export function legTable(run,{seeds=6,only}={}){const out={};for(const n in CASES){if(only&&!n.includes(only))continue;const c=CASES[n],J=joints();for(let i=0;i<seeds;i++){const r=JSON.parse(run(`window.labRun(${JSON.stringify(c.W)},${JSON.stringify({seed:300+i,v:(c.v||0)+i*.21,spr:c.spr||0,dri:[62,74,84,92][i%4],legs:1})})`));r.T.forEach(s=>s&&s.k>6&&J.add(s.O,s.k+i*1000,s.tap))}out[n]=J.end()}return out}
if(process.argv[1]&&process.argv[1].endsWith('legs.mjs')){const run=client();run(probe());const t=legTable(run,{only:process.env.ONLY}),K=Object.keys(LIMIT);console.log('situation'.padEnd(15)+'broken% shins%  min m | most over the limit: '+K.join('  '));
 for(const n in t){const r=t[n];console.log(n.padEnd(15)+r.badPct.toFixed(1).padStart(6)+r.shinPct.toFixed(1).padStart(8)+r.min.toFixed(3).padStart(8)+' | '+K.map(k=>r.max[k].toFixed(0).padStart(k.length+2)).join(''));if(process.env.WHY)console.log('   '+r.why.slice(0,+process.env.WHY>1?+process.env.WHY:14).map(w=>w.join('/')).join('  '))}}
