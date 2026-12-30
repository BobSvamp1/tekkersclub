/* Tricks and shielding: the right stick read the way the big football games read it, the ball moved by the boots, legs that a man could have. By hand: node tools/lab/tricks.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import {client} from './tools/lab/lab.mjs';
import {probe} from './tools/lab/touch.mjs';
import {trickTable} from './tools/lab/tricks.mjs';
import {makeBench,checkScene} from './public/studio/gameplay/bench.js';
import {readStick,skillStars,skillFor,skillMove,skillNames,skillExit} from './src/match/gameplay/Skills.mjs';
const run=client();run(probe());const D=Math.PI/180,J=s=>JSON.parse(run(s));
/* a thumb: [degrees to his left, how far out, milliseconds] one after the other, for a man who faces `face` */
const thumb=(L,face=0,held={})=>{const S={},out=[];let t=0;for(const[a,m,ms]of L)for(const e=t+ms/1000;t<e-1e-9;t+=1/60){const r=readStick(S,Math.sin(face+a*D)*m,Math.cos(face+a*D)*m,face,t,held);if(r)out.push(r.join(' '))}return out};
const arc=(a,b,n=8)=>Array.from({length:n+1},(_,i)=>[a+(b-a)*i/n,1,17]),rest=[0,0,500];
test('the right stick is read from where he faces: flick, hold, roll, half and three quarters of a circle',()=>{
 for(const f of[0,90,180,-135].map(x=>x*D)){const is=(L,w,h)=>assert.deepEqual(thumb(L,f,h),w,JSON.stringify([L,w,f]));
  is([[90,1,80],rest],['body 1']);is([[-90,1,80],rest],['body -1']);is([[90,1,400],rest],['roll 1']);is([[-90,1,400],rest],['roll -1']);
  is([...arc(0,90),rest],['step 1']);is([...arc(0,-90),rest],['step -1']);is([...arc(90,0),rest],['rstep 1']);
  is([...arc(-90,-270,10),rest],['elas 1']);is([...arc(90,270,10),rest],['elas -1']);is([...arc(0,270,14),rest],['roul 1']);is([...arc(180,-90,14),rest],['roul -1']);
  is([[180,1,80],rest],['drag 0']);is([[180,1,80],[0,0,60],[90,1,80],rest],['drag 0','spin 1']);is([[0,1,80],[0,0,60],[-90,1,80],rest],['stop -1']);is([[0,1,80],rest],['roul 0']);
  is([[90,1,80],rest],['cro 1'],{lane:1});is([[0,1,80],rest],['knock 0'],{run:1});is([[90,.4,300],rest],[])}
});
test('the stars come from his dribbling, and what he has not learned becomes the nearest thing he has',()=>{
 assert.deepEqual([60,68,78,86,95].map(d=>skillStars(d)),[2,3,4,5,5]);assert.deepEqual([60,68,78,90].map(d=>skillStars(d,1)),[2,4,5,5]);
 for(const k of skillNames())for(let s=1;s<=5;s++)assert.ok(skillMove(skillFor(k,s)).star<=s,k+s);
 assert.deepEqual([skillFor('elas',5),skillFor('elas',3),skillFor('elas',2),skillFor('roul',2),skillFor('spin',3)],['elas','fgo','step','step','drag']);assert.equal(skillMove('constructor'),null);
 /* the way out: the stick where it can be done, otherwise the way of the trick */
 assert.ok(skillExit('body',1,null)>.4&&skillExit('body',-1,null)<-.4);assert.ok(Math.abs(skillExit('step',1,60*D)-60*D)<.01);assert.ok(skillExit('step',1,0)>.2,'straight on is a little to the side');assert.ok(Math.abs(Math.abs(skillExit('drag',1,0))-Math.PI)<.01);assert.ok(skillExit('stop',-1,90*D)<0);
});
test('every trick, to both sides, from standing to running: a boot moves the ball, the legs are possible, he never loses it on his own',()=>{
 const T=trickTable(run);for(const n in T){const r=T[n],m=n+' '+JSON.stringify({...r,why:r.why.slice(0,4),legs:r.legs.slice(0,4)});assert.equal(r.ran,r.N,m);assert.equal(r.lost,0,m);assert.ok(r.bare<8&&r.med<.03&&r.p90<.06,'boot: '+m);assert.ok(r.broken<2&&r.shins<1.5,'legs: '+m);assert.ok(r.time>.2&&r.time<.75,'time: '+m);assert.ok(r.clip<14,'through the ball: '+m)}
});
const scene=(o,f,n=60)=>`(()=>{window.setup(31,75,75);const E=M.e2,o=pl(0,9),e=o.e;E.dead=E.kick=E.pass=null;const q=M.T[0].ps[9];M.T[0].ps[9]={...q,st:q.st.map((v,i)=>i===3?${o.dri??92}:v)};for(const p of M.pl){p.pose=null;p.e.skill=null;if(p!==o&&p.slot){p.e.x=p.side?2:66;p.e.y=10+p.slot*7}}
 Object.assign(e,{x:34,y:60,vx:0,vy:${-(o.v??3)},lf:[0,-1],got:E.t});E.own=o;Object.assign(E.ball,{x:34,y:59.5,z:0,vx:0,vy:${-(o.v??3)},vz:0});const C=M.ctl={...window.pad(),me:o,jx:0,jy:-.7,mode:'att'};const R={};for(let i=0;i<${n};i++){${f};e2Tick(1000/60/1.22,i*13.7)}return JSON.stringify(R)})()`;
test('on the pitch: the stick chooses the way out, a feint goes against the thumb, too hard a trick says how many stars it takes',()=>{
 const go=(k,o={},jx=0,jy=-.7)=>J(scene(o,`if(i===20)C.press='${k}';if(i>=20){C.jx=${jx};C.jy=${jy}}if(e.skill)R.k=e.skill.k;if(i===24&&o.tag)R.tag=o.tag.t;if(i===59){R.x=e.x-34;R.y=e.y-60;R.own=E.own===o}`));
 const a=go('c:step:r'),b=go('c:step:l'),m=JSON.stringify([a,b]);/* he faces up the pitch: his left is the low x */
 assert.ok(a.own&&b.own&&a.k==='step',m);assert.ok(b.x-a.x>.35,'against the thumb '+m);
 const c=go('c:step:r',{},.8,-.4);assert.ok(c.x>.3,'the left stick decides '+JSON.stringify(c));const d=go('c:drag:',{},0,.7);assert.ok(d.own&&d.y>-1.9,JSON.stringify(d));
 const h=go('c:elas:l',{dri:62});assert.ok(h.k!=='elas'&&/needs ★★★★★/.test(h.tag),JSON.stringify(h));assert.equal(go('c:nope:l').k,undefined);
});
test('Shoot and then Pass is a fake shot: nothing leaves his foot, neither while it is loaded nor just after it is let go',()=>{
 for(const late of[0,1]){const r=J(scene({},late?`if(i===20){C.pw=.5;C.press='b'}if(i===23)C.press='a'`:`if(i===20)C.charge=0;if(i===26)C.press='a'`).replace('e2Tick(','if(e.skill)R.k=e.skill.k;if(E.shot||E.pass)R.gone=1;if(i===58)R.own=E.own===o;e2Tick('));assert.deepEqual(r,{k:'fake',own:true},late+JSON.stringify(r))}
});
test('sprint and forward on the right stick: a long touch to run on to',()=>{
 const r=J(scene({v:6},`C.jy=-1;C.spr=1;if(i===30)C.press='c:knock:';if(i>30)R.d=Math.max(R.d||0,Math.hypot(E.ball.x-e.x,E.ball.y-e.y));else R.b=Math.max(R.b||0,Math.hypot(E.ball.x-e.x,E.ball.y-e.y));R.own=E.own===o`,110));assert.ok(r.d>r.b+.5,JSON.stringify(r));
});
test('shielding: held down he turns his back, keeps the ball on the far side and holds a man off longer, also on the move',()=>{
 const G=run('labAPI()'),B=makeBench(G);B.open();B.restart=0;const man=(s,i,x,y,a,st)=>({s,i,x,y,a,v:0,st}),go=(slw,jx)=>{let t=0,far=0,n=0;for(let z=1;z<=8;z++){B.load(checkScene({v:1,name:'t',wx:'dry',seed:z,ctl:9,off:0,hard:.8,men:[man(0,9,34,50,180,[80,60,70,75,40,70]),man(1,3,34,46.5,180,[70,50,60,60,80,78]),man(1,0,34,3,180)],ball:{own:[0,9]},cue:[]}));B.pause(0);const p=G.pl(0,9),q=G.pl(1,3);
  for(let i=0;i<420;i++){Object.assign(G.M.ctl,{slw,jx,jy:0});B.quick(1);const E=G.M.e2,b=E.ball,e=p.e;if(E.own!==p)break;t++;if(E.du&&E.du.k==='shield'&&E.du.t>.4){n++;if((b.x-e.x)*(q.e.x-e.x)+(b.y-e.y)*(q.e.y-e.y)<0)far++}}}return[t/480,far/Math.max(1,n)]};
 const on=go(1,.6),off=go(0,.6),still=go(1,0),m=JSON.stringify({on,off,still});B.close();assert.ok(on[0]>off[0]*1.5,m);assert.ok(on[1]>.95&&still[1]>.95,m);
});
test('a friend can ask for the same tricks, and nothing else gets through',()=>{
 const r=J(`(()=>{window.setup(5);M.ctl2={jx:0,jy:0,me:null,press:null,mode:'att'};const out=[];for(const p of['c:elas:l','c:drag:','c:knock:','c:elas:x','c:<b>:l','c:constructor:l','k:a:l']){M.ctl2.press=null;lvInput({x:0,y:0,p});out.push(M.ctl2.press)}return JSON.stringify(out)})()`);
 assert.deepEqual(r,['c:elas:l','c:drag:','c:knock:',null,null,null,null]);
});
test('the thumb on the Skill button and the direction keys draw tricks too',()=>{
 const r=J(`(()=>{window.setup(5);const o=pl(0,9),out=[];const up=camStick(0,-1);o.look=Math.atan2(up[0],up[1]);/* he runs up the screen, whatever the camera */let t=0;M.lab={clk:0};const C=()=>{M.lab.clk+=2000;return M.ctl={...window.pad(),me:o,mode:'att'}};
  {const c=C();c.skD=1;skDrag(c,40,0,M.lab.clk);skDragEnd(c,M.lab.clk+60);out.push(c.press,c.skD)}{const c=C();c.skD=1;skDrag(c,5,2,M.lab.clk);out.push(c.press,c.skD)}
  CTL.v='fc';IN.dev='key';{const c=C();IN.keys.clear();IN.keys.add('KeyW');inKeyStick();IN.keys.add('Space');const on=skKeyOn();IN.keys.add('KeyA');IN.skk=new Set(['KeyA']);skKeys();M.lab.clk+=60;IN.keys.delete('KeyA');IN.skk.clear();skKeys();inKeyStick();out.push(c.press,on&&Math.hypot(c.jx-up[0],c.jy-up[1])<.01);inRelease()}CTL.v='std';delete M.lab;return JSON.stringify(out)})()`);
 assert.deepEqual(r,['c:body:r',null,null,1,'c:body:l',true]);
});
