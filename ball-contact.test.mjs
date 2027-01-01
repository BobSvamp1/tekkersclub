/* The boot and the ball. A man alone, and a whole match, step for step with the legs as they are drawn: the ball changes its mind when a boot is on it, and only then.
   What is measured is in public/studio/gameplay/contact.js, the same numbers the studio shows. By hand: node tools/lab/touch.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import {client} from './tools/lab/lab.mjs';
import {CASES,table,probe} from './tools/lab/touch.mjs';
import {legTable} from './tools/lab/legs.mjs';
import {anatomy} from './public/studio/gameplay/anatomy.js';
import {makeBench,READY,checkScene} from './public/studio/gameplay/bench.js';
const run=client();run(probe());const G=run('labAPI()');
const all=table(run),bench=()=>{const B=makeBench(G);B.open();B.restart=0;return B};
const named=n=>READY.find(s=>s.name===n),man=(dri=80,v=0)=>({s:0,i:9,x:34,y:60,a:0,v,st:[80,70,70,dri,60,70]});
test('every situation: a boot is on the ball whenever it changes speed or direction',()=>{
 for(const n in all){const r=all[n],m=n+' '+JSON.stringify(r);if(n!=='stand still')assert.ok(r.touches>=(n==='stop'?3:4),m)/* slower, so he has stopped a touch sooner */;assert.ok(r.bare<(n==='wild'?8:2),'no boot near: '+m);assert.ok(r.med<.03&&r.med>-.08&&r.p90<.06,'distance: '+m)}
});
test('no boot goes through the ball, and it does not lie inside the leg he stands on',()=>{
 for(const n in all){const r=all[n],m=n+' '+JSON.stringify(r);assert.ok(r.clip<8,m);assert.ok(r.through<4,m);if(n!=='wild')assert.ok(r.behind<4,m)}
});
test('he stands on the other leg when he touches it, and it stays where it was put down',()=>{
 for(const n in all){if(n==='stand still')continue;const r=all[n],m=n+' '+JSON.stringify(r);assert.ok(r.prop>50,m);/* wild: a new way three times a second. The boot he stands on is let round rather than left behind on the wrong side of the other leg (1.1 before the legs had limits) */assert.ok(r.slide<(n==='wild'?1.6:n==='jog turn 180'?.85:.8)/* he turns less quickly with the ball now: a moment longer on the same boot */,m)}
});
test('alone with the ball he never loses it, and he comes round as fast as he did before the touches were planned',()=>{
 const was={45:[.07,.10],90:[.20,.28],135:[.25,.34],180:[.31,.40]};for(const n in all)assert.equal(all[n].lost,0,n);
 for(const a in was)['jog','run'].forEach((k,i)=>assert.ok(all[`${k} turn ${a}`].turnT<was[a][i]+.03,k+a+' '+all[`${k} turn ${a}`].turnT));
});
/* sharp turns and long bends, with the stick read once per picture as on a real screen */
test('at 20, 30, 60 and 120 pictures a second he keeps the ball as well, as close, with as many touches',async()=>{
 const B=bench();for(const kind of['turns','bend']){const R={};for(let z=1;z<=5;z++){const F=[];let a=-90;for(let i=0;i<60*10;i++){if(kind==='turns'){if(i%40===0&&i)a+=[45,90,135,180,-90,-135,-45,180][(i/40+z)%8]}else a+=Math.sin(i*.02+z)*3;const f=Array(14).fill(null);f[0]=Math.cos(a*Math.PI/180);f[1]=Math.sin(a*Math.PI/180);F.push(f)}
   B.load(checkScene({...named('Fri dribbling'),seed:z,men:[man(80,3)]}));B.frames=F;for(const fps of[120,60,30,20]){const r=await B.rate(fps,{kind:'live'}),o=R[fps]=R[fps]||{lost:0,touch:0,d:0,n:0};o.lost+=r.lost;o.touch+=r.touch;for(let j=0;j<r.T.length;j+=6)o.d+=Math.hypot(r.T[j]-r.T[j+3],r.T[j+1]-r.T[j+4]);o.n+=r.n}}
  const q=R[120],m=kind+JSON.stringify(R);for(const f in R){const r=R[f];assert.equal(r.lost,0,m);assert.ok(Math.abs(r.touch/q.touch-1)<.25,m);assert.ok(Math.abs(r.d/r.n/(q.d/q.n)-1)<.08,m)}}
 B.close();
});
test('a slow device spreads a bend over its steps, and a flick counts at once',()=>{
 const f=run('stickBetween'),d=a=>[Math.cos(a),Math.sin(a)];const[x,y]=f(d(0),d(.4),2,4);assert.ok(Math.abs(Math.atan2(y,x)-.2)<.01&&Math.abs(Math.hypot(x,y)-1)<1e-9);assert.deepEqual([...f(d(0),d(2.5),1,4)],d(2.5));assert.deepEqual([...f([0,0],d(1),1,4)],d(1));assert.deepEqual([...f(d(0),d(.4),4,4)],d(.4));
});
test('in a whole match the boots are on the ball too, whoever has it, and the studio can tell',async()=>{
 const B=bench();let bare=0,n=0,by={};for(const seed of[3,8]){B.load(checkScene({...READY.at(-1),seed,ctl:'none'}));B.pause(0);for(let i=0;i<60*40;i++)G.e2Tick(1000/60,0);const end=B.print(),r=await B.contact();assert.equal(B.print(),end,'measuring does not change the match');assert.ok(r.touches>20,JSON.stringify(r));bare+=r.bare/r.push;n++;assert.ok(r.med<.05,JSON.stringify(r.med));for(const k in r.by)by[k]=(by[k]||0)+r.by[k]}
 assert.ok(bare/n<.12,'without a boot '+bare/n);assert.ok(Object.keys(by).length>=6,'more than one way to touch it: '+JSON.stringify(by));B.close();
});
test('a friend and the replay get the same boot in the same place',()=>{
 const r=JSON.parse(run(`(()=>{window.setup(5,76,76);const E=M.e2,p=pl(0,7);E.dead=E.kick=E.pass=null;M.ctl={...window.pad(),me:p,jx:0,jy:-1};Object.assign(p.e,{x:34,y:60,vx:0,vy:-5});E.own=p;Object.assign(E.ball,{x:34,y:59.5,z:0,vx:0,vy:-5,vz:0});for(const q of M.pl)if(q!==p){q.e.x=2;q.e.cd=q.e.tk=9}
  LV={seq:0,ev:[]};let a=null,own=null;for(let i=0;i<80;i++){for(const q of M.pl)if(q!==p){q.e.x=2;q.e.cd=q.e.tk=9}e2Tick(13.7,i*13.7);const f=lvSnap(E).p[M.pl.indexOf(p)];if(Math.abs(p.tap)>.9&&i>30){a=f[7];own=[p.tap,p.surf,p.tcx,p.tcy,p.tcn,p.tcs,p.look,p.dip||0];break}}LV=null;M.ctl=null;return JSON.stringify({a,own})})()`));
 assert.equal(r.a.length,8);r.a.forEach((v,i)=>assert.ok(Math.abs(v-r.own[i])<.006,JSON.stringify(r)));
});
/* hip, knee and ankle against what a body can do (public/studio/gameplay/anatomy.js). A leg that is drawn to the ball but looks broken is worse than a boot that just misses it */
test('no leg looks broken: hips, knees and ankles stay within what they can do, and the shins keep apart',()=>{
 const T=legTable(run,{seeds:4});for(const n in T){const r=T[n],m=n+' '+JSON.stringify({...r,why:r.why.slice(0,6)}),w=n==='wild';assert.ok(r.badPct<(w?2.5:1.5),'broken: '+m);assert.ok(r.shinPct<(w?1.5:1.5),'shins: '+m);assert.ok(r.min>.028,'through each other: '+m);
  for(const k of['abd','turn','knee','roll'])assert.ok(r.max[k]<(w?10:7),k+': '+m)}
});
test('the measure itself: a leg straight down is easy, one across the other is not, and the knee may not point backwards',()=>{
 const I=(x,y,z,a=0)=>[1,0,0,0,0,Math.cos(a),Math.sin(a),0,0,-Math.sin(a),Math.cos(a),0,x,y,z,1],O=f=>({shorts:I(0,.95,0),thL:I(.1,.9,0),shL:I(f[0],.45,f[1]),ftL:I(f[2],.05,f[3]),thR:I(-.1,.9,0),shR:I(-.1,.45,.05),ftR:I(-.1,.05,0)}),big=q=>Math.max(...Object.values(anatomy(O(q)).over[0]));
 assert.ok(big([.1,.05,.1,0])<1);assert.ok(big([-.25,.05,-.5,0])>6,'across');assert.ok(big([.1,-.12,.1,0])>30,'backwards');assert.ok(anatomy(O([.1,.05,.1,0])).shins>.15);
});
