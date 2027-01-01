/* Gameplay Studio (public/studio/gameplay): the numbers behind the match, the files they are kept in, and the bench that runs the same situation again */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {client} from './tools/lab/lab.mjs';
import {gameplayDefaults,gameplayConfig} from './src/match/core/Tuning.mjs';
import {CATS,PARAMS,BY,NOT} from './public/studio/gameplay/params.js';
import {flat,put,changed,compare,toFile,fromFile,history} from './public/studio/gameplay/profiles.js';
import {makeBench,READY,checkScene} from './public/studio/gameplay/bench.js';
import {makeView} from './public/studio/gameplay/view.js';
const html=fs.readFileSync(new URL('./public/index.html',import.meta.url),'utf8'),STD=flat(gameplayDefaults()),/* what the game is built with: the standard numbers with the game's own profile on top */BASE={...STD,...JSON.parse(fs.readFileSync(new URL('./src/gameplay/gameplay.json',import.meta.url),'utf8')).values};
const G=client()('labAPI()'),B=makeBench(G);B.open();B.restart=0;
const use=v=>G.gameplayUse({schema:'tekkers-gameplay',v:1,values:{...BASE,...v}});
/* where it ended, where everything was on the way there, and which duels there were */
let duels='';const seen=e=>{duels+=(e.du?e.du.k[0]+(e.du.t*10|0):'-')+B.print().toString(36)},end=()=>B.print()+duels;
/* a thumb that never keeps still, and all the buttons */
function play(S,secs=6,seed=3,keys='a,b,c,c2,c3,l,t,s',every=40){duels='';B.load(checkScene(S));B.pause(0);const q=G.mulberry(seed),K=keys.split(',');let a=-1.57;for(let i=0;i<secs*60;i++){const C=G.M.ctl;if(C){a+=(q()-.5)*.6+Math.sin(i*.03)*.05;const m=q()<.02?0:.7+.3*Math.sin(i*.05);C.jx=Math.cos(a)*m;C.jy=Math.sin(a)*m;if(i%every===every-10){C.press=K[q()*K.length|0];C.pw=.3+q()*.7}}G.e2Tick(1000/60,0);if(i%10===0)seen(G.M.e2)}return end()}
const named=n=>READY.find(s=>s.name===n),full=o=>({...READY.at(-1),...o});

test('every number of the engine is in the studio with a name, a text and limits that hold what the game has, and nothing else is there',()=>{
 assert.deepEqual(PARAMS.map(p=>p.id).sort(),Object.keys(BASE).sort());assert.equal(CATS.length,10);
 for(const p of PARAMS){assert.ok(p.n&&p.t&&p.u&&p.g,p.id);assert.ok(p.min<p.max&&p.step>0&&BASE[p.id]>=p.min&&BASE[p.id]<=p.max,p.id);assert.equal(put({},BASE,p.id,BASE[p.id])[p.id],undefined)}
 for(const k in NOT)assert.ok(CATS.some(c=>c.id===k)&&NOT[k].length);
});
test('the file the game is built with is whole, inside the limits, and a broken one can never stop the match',()=>{
 const f=JSON.parse(fs.readFileSync(new URL('./src/gameplay/gameplay.json',import.meta.url),'utf8'));assert.equal(f.schema,'tekkers-gameplay');for(const[id,v]of Object.entries(f.values)){assert.ok(BY[id],id);assert.ok(v>=BY[id].min&&v<=BY[id].max,id)}
 const D=gameplayDefaults();for(const x of[null,undefined,5,{},{schema:'x',values:{'move.base':1}},{schema:'tekkers-gameplay'},{schema:'tekkers-gameplay',values:{'move.base':'7','move.nope':1,'__proto__.x':1,'constructor.name':2,'move.pace':NaN,nodot:3}}])assert.deepEqual(gameplayConfig(x),D);
 assert.equal(gameplayConfig({schema:'tekkers-gameplay',values:{'move.base':6}}).move.base,6);
});
test('the tools stay out of the game: the page only knows the address of the studio',()=>{
 assert.ok(!html.includes('Sprinthastighet, alla')&&!html.includes('tk-gameplay-1'));assert.equal(html.split('gameplayUse(').length-1,1,'nothing in the game lays another profile on by itself');
});
test('the standard profile, and all numbers written out, play exactly like the game',()=>{
 const S=full({ctl:'auto',seed:8}),a=play(S,25,4);use({});assert.equal(play(S,25,4),a);G.gameplayUse(JSON.parse(toFile('x',{},BASE,'full')));assert.equal(play(S,25,4),a);
 use({'move.scale':1.2});assert.notEqual(play(S,25,4),a);use({});assert.equal(play(S,25,4),a,'and back again');
});
test('the same buttons from the same start give the same match, step for step, in every ready situation',()=>{
 for(const S of READY){play(S,7,5);const h=B.print(),n=B.n,log=JSON.stringify(B.log);assert.ok(n>400,S.name);B.replay();B.quick(n);assert.equal(B.print(),h,S.name);assert.equal(JSON.stringify(B.log),log);B.seek(100);const p=B.print();B.seek(n);B.seek(100);assert.equal(B.print(),p,S.name+': there and back')}
});
test('a saved run is worth the same tomorrow: a page opened anew plays it to the same end',()=>{
 const S=full({seed:6});play(S,12,2);const h=B.print(),f=JSON.parse(JSON.stringify(B.frames)),C=makeBench(client()('labAPI()'));C.open();C.load(checkScene(S));C.take(f);C.quick(f.length);assert.equal(C.print(),h);
});
test('the picture rate changes nothing in the match: 15, 30, 45, 60 and 120 pictures give the same run when the buttons are the same',async()=>{
 play(named('En mot en'),7,9);const f=B.frames.slice(),ref=await B.rate(60);assert.equal(ref.n,f.length);for(const fps of[15,30,45,120]){const r=await B.rate(fps);assert.equal(B.differ(ref,r).first,-1,fps+' pictures')}
 /* read once per picture, as on a real screen, the thumb is a little late: that is a difference, and the bench has to show it */const l=await B.rate(15,{kind:'live'});assert.ok(B.differ(ref,l).first>=0);assert.equal(B.frames.length,f.length);
});
test('looking does not touch: what the layers work out leaves the match as it was',()=>{
 const S=named('Anfall mot etablerat försvar');play({...S,ctl:'none'},6);const h=B.print(),V=makeView(G,B,{},{});B.each=e=>{if(e.own&&!e.dead){V.options(e,e.own);V.intent(e,e.own)}};try{play({...S,ctl:'none'},6);assert.equal(B.print(),h)}finally{B.each=null}
});
test('the log says why he lost the ball',()=>{
 play(named('Glidtackling bakifrån'),2);const l=B.log.find(l=>l.k==='lost');assert.ok(l&&/träffade (benet|bollen)/.test(l.why),JSON.stringify(B.log));
});
test('profiles: only changes are kept, limits hold, undo and redo, and a file comes back as it went out',()=>{
 let v=put({},BASE,'move.scale',1.2);v=put(v,BASE,'ball.gravity',999);assert.deepEqual(v,{'move.scale':1.2,'ball.gravity':BY['ball.gravity'].max});assert.equal(put(v,BASE,'nope',1),v);assert.deepEqual(changed(v,BASE).sort(),['ball.gravity','move.scale']);
 const back=fromFile(toFile('Snabb & stark',v,BASE),BASE);assert.deepEqual(back.profile,{name:'Snabb & stark',values:v});assert.deepEqual(back.notes,[]);const all=JSON.parse(toFile('x',v,BASE,'full'));assert.equal(Object.keys(all.values).length,PARAMS.length);assert.deepEqual(fromFile(JSON.stringify(all),BASE).profile.values,v);
 assert.deepEqual(compare({},v,BASE).map(x=>x[0]).sort(),['ball.gravity','move.scale']);
 const H=history();H.mark({a:1});H.mark({a:2});assert.deepEqual(H.undo({a:3}),{a:2});assert.deepEqual(H.redo({a:2}),{a:3});assert.deepEqual(H.undo({a:3}),{a:2});assert.deepEqual(H.undo({a:2}),{a:1});assert.equal(H.undo({a:1}),null);
 H.clear();H.mark({a:1},'x');H.mark({a:2},'x');H.close();H.mark({a:3},'x');assert.deepEqual(H.can,[2,0],'one drag of a slider is one step back');
});
test('a file from outside is never trusted',()=>{
 for(const t of['','{','[]','null','{"schema":"annat"}','{"schema":"tekkers-gameplay","v":99,"values":{}}','{"schema":"tekkers-gameplay","v":1}','{"schema":"tekkers-gameplay","v":1,"values":[1]}','x'.repeat(3e5)])assert.ok(fromFile(t,BASE).error,t.slice(0,40));
 const r=fromFile('{"schema":"tekkers-gameplay","v":1,"name":" ","values":{"move.base":1e9,"move.pace":"5","__proto__":3,"constructor":4,"x.y":1,"ball.drag":0.02}}',BASE);assert.equal(r.profile.name,'Importerad profil');assert.deepEqual(r.profile.values,{'move.base':BY['move.base'].max,'ball.drag':.02});assert.ok(r.notes.length>=3);
 for(const x of[null,5,{},{v:1},{v:2,men:[]},{v:1,men:[{s:3,i:1}]}])assert.equal(checkScene(x),null);const s=checkScene({v:1,name:'x'.repeat(200),wx:'hagel',ctl:7,men:[{s:0,i:9,x:1e9,y:NaN,v:-4,st:[1,2]},{s:0,i:9},{s:1,i:0,st:[999,0,50,50,50,50]}],ball:{own:[1,5],v:1e9},cue:[{k:'explode',s:0,i:9},{k:'shot',s:0,i:9,t:-1}],cones:[[1],[5,500]]});
 assert.equal(s.name.length,60);assert.equal(s.wx,'dry');assert.equal(s.ctl,'auto');assert.equal(s.men.length,2);assert.deepEqual([s.men[0].x,s.men[0].y,s.men[0].v,s.men[0].st],[71,52,0,undefined]);assert.deepEqual(s.men[1].st,[99,1,50,50,50,50]);assert.equal(s.ball.v,40);assert.deepEqual(s.cue,[{t:0,k:'shot',s:0,i:9}]);assert.deepEqual(s.cones,[[5,105]]);assert.deepEqual(checkScene(s),s);
 for(const q of READY)assert.deepEqual(checkScene(q),checkScene(checkScene(q)),q.name);
});
/* ---------- every control does something ----------
   Each number is turned up and down, and the match has to go another way in at least one situation where it matters */
const man=(s,i,x,y,a=0,v=0,st)=>({s,i,x,y,a,v,...(st?{st}:{})}),sc=o=>({v:1,name:'t',wx:'dry',seed:5,ctl:'auto',off:0,hard:.45,men:[],ball:{x:34,y:60},cue:[],...o}),bad=[60,45,50,30,40,50],good=[90,95,95,95,95,90];
const shots=(st,gk,k='shot')=>[0,1,2,3,4,5].map(i=>[sc({seed:i*7+1,ctl:'none',men:[man(1,9,[34,24,44,30,38,20][i],105-[17,14,14,24,12,19][i],180,0,st),man(0,0,34,102.6,0,0,gk)],ball:{own:[1,9]},cue:[{t:.3,k,s:1,i:9}]}),3,1]);
const ATT=named('Anfall mot etablerat försvar'),SET={
 match:[[full({seed:5,hard:.9}),40,5],[full({seed:3,ctl:'none',hard:.9}),40,3],[full({seed:9,ctl:9}),40,9],[full({seed:4,ctl:'none',pr:1,sta:40}),60,4],[full({seed:6,ctl:'none',hard:.9}),60,8],[full({seed:12,hard:.6}),60,12]],
 rain:[[full({wx:'rain',seed:1}),20,1]],snow:[[full({wx:'snow',seed:2}),20,2]],
 dri:[[named('Fri dribbling'),6,3,'c'],[sc({men:[man(0,9,34,60,0,4,bad),man(1,3,33,52,180)],ball:{own:[0,9]}}),6,4,'c'],[sc({men:[man(0,7,34,80,0,5,bad),man(1,3,35.5,81,0,5)],ball:{own:[0,7]}}),6,7,'c,c2,c3'],[ATT,6,15,'c,c3'],[named('En mot en'),6,6,'c,c2,c3',60],[sc({men:[man(0,7,34,80,0,6,[99,40,40,20,40,40])],ball:{own:[0,7]}}),8,2,'c']],
 slip:[[sc({men:[man(0,7,34,70,0,6,bad),man(1,3,40,50,180)],ball:{x:34,y:68.6,a:0,v:9}}),5,2,'c'],[sc({men:[man(0,7,34,60,0,0,bad)],ball:{x:34.2,y:59,a:40,v:14,up:1.5}}),4,6,'c'],...[8,9,10,11].map(k=>[sc({men:[man(0,7,34,60,90*k,5.5,bad)],ball:{own:[0,7]}}),6,k,'c3'])],
 lob:[[sc({ctl:8,men:[man(0,8,34,50,180,0,bad),man(0,6,34,74)],ball:{x:34,y:72,a:0,v:13,up:7.5,to:[0,8]}}),4,2,'c'],[sc({ctl:8,men:[man(0,8,34,50,180,0,bad),man(1,6,35,49)],ball:{x:34,y:66,a:0,v:17,to:[0,8]}}),4,2,'c'],[sc({ctl:8,men:[man(0,8,34,50,180,6,bad),man(0,6,34,30)],ball:{x:34,y:36,a:180,v:16,to:[0,8]}}),4,8,'c'],[named('Hård passning att ta emot'),5,3,'c']],
 pass:[[named('Passning och mottagning'),8,4,'a,t,l',45],[ATT,8,5,'a,t,l',45],[{...ATT,seed:2},8,6,'l,t',45]],
 /* a man on the run far up the field, and a through ball to him */far:[[sc({ctl:7,men:[man(0,7,34,76),man(0,9,42,50,0,6,good),man(1,0,34,3,180)],ball:{own:[0,7]}}),4,2,'t',12]],
 cross:[[{...named('Inlägg'),ctl:'none',cue:[{t:.3,k:'cross',s:0,i:7}]},4,1],[sc({ctl:'none',men:[man(0,7,45,12),man(0,9,36,10),man(1,0,34,3,180)],ball:{own:[0,7]},cue:[{t:.3,k:'cross',s:0,i:7}]}),4,1],[sc({ctl:'none',men:[man(0,7,66,30),man(0,9,20,18),man(1,0,34,3,180)],ball:{own:[0,7]},cue:[{t:.3,k:'cross',s:0,i:7}]}),4,1]],
 cr2:[1,2,3,4,5,6].map(k=>[sc({seed:k,ctl:'none',men:[man(0,7,60,12),man(0,9,30+k,13,0,3,good),man(0,10,26,16,0,3,good),man(1,3,34,20,180,0,bad),man(1,0,34,3,180)],ball:{own:[0,7]},cue:[{t:.5,k:'cross',s:0,i:7}]}),4,k]),
 aim:[[named('Skott utanför straffområdet'),5,2,'b'],[named('Friläge'),6,3,'b'],...[1,2,3].map(k=>[sc({seed:k,ctl:9,men:[man(0,9,30+k*2,19,180,0,[60,60+k*8,60,60,50,60]),man(0,6,34,36),man(1,3,32+k*2,18.4)],ball:{x:34,y:34,a:0,v:13,to:[0,9]}}),4,4,'b',12]),...[1,2,3].map(k=>[sc({seed:k,ctl:9,men:[man(0,9,32+k,17,180,0,[60,80,60,60,50,80]),man(0,7,60,20),man(1,3,31+k,14)],ball:{x:58,y:16,a:275,v:15,up:6.5,to:[0,9]}}),4,4,'b',12])],
 ai:shots(good,[60,60,60,60,60,60]),aiBad:[...shots([60,60,60,60,60,60],[75,75,75,75,75,75]),...shots([60,42,60,60,60,60],[60,60,60,60,60,60]),...shots([60,78,60,60,60,60],[92,92,92,92,92,92])],
 few:[1,2,3,4].flatMap(k=>[[{...ATT,seed:k,ctl:'none',hard:.9},16,k],[sc({seed:k,ctl:'none',men:[man(0,9,26+k*4,24,0,3),man(0,10,44,20),man(1,3,34,12,180),man(1,4,40,14,180),man(1,0,34,3,180)],ball:{own:[0,9]}}),6,k]]),
 post:[[sc({ctl:'none',men:[man(0,6,10,80)],ball:{x:37.72,y:14,a:0,v:20,z:.2}}),2,1],[sc({ctl:'none',men:[man(0,6,10,80)],ball:{x:34,y:10,a:0,v:18,z:2.2,up:1.7}}),2,1],...[2.1,2.15,2.25,2.35,2.4,2.45,2.5].map(z=>[sc({ctl:'none',men:[man(0,6,10,80)],ball:{x:34,y:4,a:0,v:20,z,up:.8}}),2,1])],
 tk:[['tackle',1.9,-1.4,270],['tackle',0,-2.2,180],['slide',2.2,-2.3,250],['slide',.2,2.2,0],['tackle',2.6,.5,270],['slide',4,-1,270],['slide',.5,2.6,0],['slide',1.6,1.8,330],['slide',-.3,2.1,0],['tackle',.3,1.4,0],['slide',5,0,270],['slide',3,3,300]].map(([k,dx,dy,a],i)=>[sc({seed:i+3,ctl:'none',men:[man(0,7,34,62,0,4,i%2?good:bad),man(1,4,34+dx,62+dy,a,k==='slide'&&dy>0?6:0,i%3?bad:good),man(1,0,34,3)],ball:{own:[0,7]},cue:[{t:.12+i*.03,k,s:1,i:4}]}),3,1]),
 body:[[sc({ctl:7,men:[man(0,7,33.4,80,0,5),man(1,3,34.5,80.2,0,5)],ball:{own:[0,7]}}),6,2,'c',500],[sc({ctl:'none',seed:3,men:[man(0,7,33.4,80,0,5,bad),man(1,3,34.5,80.2,0,5,good),man(1,0,34,3)],ball:{own:[0,7]}}),6,2],[sc({ctl:'none',seed:4,men:[man(0,7,33.4,80,0,5,good),man(1,3,34.5,80.2,0,5,bad),man(1,0,34,3)],ball:{own:[0,7]}}),6,2]],
 set:[['throw',{x:66,y:50,a:90,v:12}],['gk',{x:44,y:8,a:0,v:12}],['fk',{own:[0,9]}]].map(([,ball],i)=>[full({seed:i+20}),1,1])};
/* standing still with a man at your back, and Contain held down: the thumb has something else to do */
const rest=()=>{const C=G.M.ctl;if(C)Object.assign(C,{jx:0,jy:0,raw:[0,0],hd:null})},put9=(S,secs,f)=>{rest();B.load(checkScene(S.men&&S.v?S:sc(S)));B.pause(0);duels='';for(let i=0;i<secs*60;i++){if(f)f(G.M.ctl,i);G.e2Tick(1000/60,0);if(i%6===0)seen(G.M.e2)}return end()};
const special={
 /* somebody has given the ball a push: how far may it go, and for how long, before it is nobody's */
 loose(){let t='';for(let i=0;i<14;i++)t+=put9({ctl:9,off:1,men:[man(0,9,34,60,0,0,bad),man(1,3,60,20)],ball:{own:[0,9]}},2,(C,k)=>{C.jx=0;C.jy=i%2?-1:0;if(k===30){const b=G.M.e2.ball,o=G.pl(0,9).e;b.x=o.x+(i<7?.95:1.25);b.y=o.y;b.vx=o.vx+(i<7?1.2+i*.4:(i-9)*.4);b.vy=o.vy}});return t},
 recv(i){let t='';for(let k=0;k<(i?8:1);k++){const[S,f]=[[{men:[man(0,8,34,50,180,0,bad)],ball:{x:34,y:62,a:0,v:12,up:6.2,to:[0,8]}}],[{off:1,men:[man(0,8,34,60,0,5,[80,50,50,30,50,50]),man(1,6,35.2,44+k*2,180)],ball:{x:34,y:67,a:0,v:15,to:[0,8]}},C=>{C.jx=0;C.jy=-1}],[{men:[man(0,8,34,60,0,8,[99,50,50,50,50,50])],ball:{x:34+(k%4-1)*3,y:66+(k>>2)*4,a:-(k%4-1)*8,v:17+k,to:[0,8]}},C=>{C.jx=0;C.jy=-1}]][i];t+=put9({ctl:8,...S},2.2,f)}return t},
 aimed(){let t='';for(let i=0;i<36;i++)t+=put9({seed:i+1,ctl:9,men:[man(0,9,26+i*5%17,8+i*7%17,0,0,[60,60+i*7%36,60,60,60,60]),man(1,0,34+(i%3-1),2.6,180,0,[55+i*13%44].concat([1,1,1,1,1]))],ball:{own:[0,9]}},1.7,(C,k)=>{C.jx=[-.6,-.3,0,.3,.6][i%5];C.jy=-.8;if(k===8){C.pw=.3+i*3%8*.08;C.press='b'}});return t},
 behind(){let t='';for(const dx of[-1.2,-.8,-.5,-.2,0,.2,.5,.8,1.2])for(const dy of[.8,1.2,1.6,2,2.4])for(const a of[-25,0,25])for(const v of[2,3,4.5])t+=put9({ctl:'none',men:[man(0,7,34,62,0,v,bad),man(1,4,34+dx,62+dy,a,6.5,good),man(1,0,34,3)],ball:{own:[0,7]},cue:[{t:.08,k:'slide',s:1,i:4}]},.7);return t},
 miss(){let t='';for(const dx of[3,3.4,3.8,4.2,4.6,-3.2,-3.6,-4])t+=put9({ctl:9,hard:1.3,men:[man(0,9,34,62,180,0,bad),man(1,4,34+dx,61.5,dx>0?270:90,0,bad),man(1,0,34,3)],ball:{own:[0,9]},cue:[{t:.1,k:'slide',s:1,i:4}]},4);return t},
 /* he stands still and the ball lies a little way from its place: does he put it right? */
 still(){let t='';for(let i=0;i<8;i++)t+=put9({ctl:9,men:[man(0,9,34,60)],ball:{own:[0,9]}},1.5,(C,k)=>{if(k===40){const b=G.M.e2.ball,o=G.pl(0,9).e;b.x+=.1+i%4*.07;b.y+=i>3?.1:0;b.vx=b.vy=0}});return t},
 /* he keeps turning in front of a man who wants the ball, and has it back at once whenever he loses it */
 again(){let t='';for(let k=1;k<5;k++)t+=put9({seed:k,ctl:9,hard:1.3,men:[man(0,9,34,60,0,0,good),man(1,3,34,57.5,180,0,good),man(1,0,34,3)],ball:{own:[0,9]}},10,(C,i)=>{const a=(i/120|0)*2.1+k,E=G.M.e2,p=G.pl(0,9),b=E.ball;C.jx=Math.cos(a)*.4;C.jy=Math.sin(a)*.4;if(E.own!==p&&!E.dead){E.own=p;b.x=p.e.x;b.y=p.e.y-.5;b.z=b.vx=b.vy=b.vz=0}});return t},
 high(){let t='';for(let i=0;i<90;i++)t+=put9({seed:i+1,ctl:9,men:[man(0,9,28+i*5%13,13+i*7%10,0,0,[60,85,60,60,60,60]),man(1,0,34,2.6,180,0,[60+i%30,1,1,1,1,1])],ball:{own:[0,9]}},1.6,(C,k)=>{C.jx=[-.35,-.2,.2,.35][i%4];C.jy=-.8;if(k===8){C.pw=.84+i%13*.008;C.press='b'}});return t},
 slides(){let t='';for(const[dx,dy,a]of[[0,-3.4,180],[.6,-3.2,180],[1.2,-3,190],[2,-2.8,215],[2.4,-2.4,230],[2.6,-1.8,250],[-1.4,-2.6,160],[-2.4,-2.2,130],[.4,2.4,0],[.9,2.2,340],[1.4,2.4,330],[.25,1.9,0]])for(const k of['slide','tackle'])for(const st of[good,bad])t+=put9({ctl:'none',men:[man(0,7,34,62,0,4,st),man(1,4,34+dx,62+dy,a,dy>0?6:2,st===good?bad:good),man(1,0,34,3)],ball:{own:[0,7]},cue:[{t:.1,k,s:1,i:4}]},1.6);return t},
 late(){let t='';for(let i=0;i<48;i++)t+=put9({ctl:'none',men:[man(0,7,34,62,0,0),man(0,8,34+(i%6)*.16-.4,60.75-(i%4)*.15,90,i%3*2,i%2?bad:good),man(1,4,34+(i%5)*.12-.24,59.6,180,3+i%4,i%2?good:bad)],ball:{own:[0,7]},cue:[{t:.06,k:i%2?'slide':'tackle',s:1,i:4}]},.8);return t},
 /* standing tackles from every side and at every pace: legs, ball and both at once */
 duel(){let t='';for(const dx of[-.5,-.25,-.1,.1,.3])for(const dy of[-2,-1.5,1.1,1.6])for(const a of[0,180])for(const v of[4,7])t+=put9({ctl:'none',men:[man(0,7,34,62,a,5,bad),man(1,4,34+dx,62+dy,dy>0?0:180,v,good),man(1,0,34,3)],ball:{own:[0,7]},cue:[{t:.05,k:'tackle',s:1,i:4}]},.7);return t},
 /* the ball is played just as the foot is on its way */
 gone(){let t='';for(let i=0;i<24;i++){let n=0;t+=put9({ctl:'none',men:[man(0,7,34,62,0,2,good),man(1,4,34+(i%4)*.15-.2,62+(i%2?1.2:-1.2),i%2?0:180,3+i%4,good),man(1,0,34,3)],ball:{own:[0,7]},cue:[{t:.05,k:'tackle',s:1,i:4}]},.7,()=>{const E=G.M.e2;if(E.tks&&E.tks.length&&!E.tks[0].hit&&n++===1+i%3){E.own=null;const b=E.ball,m=.45+(i%6)*.25,k=E.tks[0];b.x=k.fx+m;b.y=k.fy;b.vx=6;b.vy=0}})}return t},
 saves(){let t='';for(let i=0;i<300;i++)t+=put9({seed:i+1,ctl:'none',men:[man(1,9,i>55?31+i%7:25+i*7%19,105-(i<16||i>55?3+i*3%11:9+i*5%16),180,0,[60,1+i*11%95,60,60,60,60]),man(0,0,34+(i%3-1),102.4,0,0,[(i>55?20:55)+i*13%44].concat([1,1,1,1,1]))],ball:{own:[1,9]},cue:[{t:.2,k:'shot',s:1,i:9}]},1.7);return t},
 press(){let t='';for(let k=1;k<5;k++)t+=put9(full({seed:k,ctl:'none',pr:[1,-1,0,0][k-1],hard:.9}),k>2?90:50)+(G.M.e2.eg||[]).map(k=>k&&(k.rest-k.until).toFixed(2));return t},
 shield(){return put9({ctl:9,men:[man(0,9,34,50,180,0,bad),man(1,3,34,48.6,180,0,good)],ball:{own:[0,9]}},7)+put9({ctl:9,off:1,men:[man(0,9,34,50,180,0,good),man(1,3,34,48,180,0,bad)],ball:{own:[0,9]}},6)+put9({ctl:9,men:[man(0,9,34,50,180,0,good),man(1,3,34,48,180,0,bad)],ball:{own:[0,9]}},6)+put9({ctl:9,hard:1.3,men:[man(0,9,34,50,0,0,good),man(1,3,34,48.6,180,0,good)],ball:{own:[0,9]}},4)},
 contain(){B.load(checkScene(sc({ctl:3,men:[man(0,3,34,50),man(1,9,34,40,180,3),man(0,0,34,102)],ball:{own:[1,9]}})));B.pause(0);for(let i=0;i<200;i++){const C=G.M.ctl;C.con=1;C.jx=.3;C.jy=-.4;G.e2Tick(1000/60,0)}return B.print()},
 charge(){rest();B.load(checkScene(named('Friläge')));B.pause(0);const C=()=>G.M.ctl;for(let i=0;i<200;i++){if(i===20)C().charge=G.M.lab.clk;if(i===45){C().pw=Math.max(.3,Math.min(1,(G.M.lab.clk-C().charge)/(G.GP.shot.chargeTime*1000)));C().charge=null;C().press='b'}G.e2Tick(1000/60,0)}return B.print()},
 dead(k){rest();B.load(checkScene(sc({ctl:'none',men:[man(0,7,30,60),man(0,9,34,50),man(1,3,36,40),man(1,0,34,3),man(0,0,34,102)],ball:{own:[0,7]}})));B.pause(0);const m=G.M,e=m.e2;e.t+=0;G.e2Out(k,0,...({throw:[.1,50],gk:[34,99],corner:[.6,.6],fk:[34,30],pen:[34,11]}[k]));for(let i=0;i<420;i++)G.e2Tick(1000/60,0);return B.print()},
 hold(){rest();B.load(checkScene(sc({ctl:'auto',men:[man(0,0,34,102),man(0,3,30,90),man(1,9,34,80)],ball:{own:[0,3]}})));B.pause(0);G.e2Restart('gkh',0,34,102,G.pl(0,0));for(let i=0;i<900;i++){G.M.ctl.jx=G.M.ctl.jy=0;G.e2Tick(1000/60,0)}return B.print()}};
const pick=id=>{const[g,k]=id.split('.'),S=SET;
 if(id==='shot.chargeTime')return['charge'];if(id==='dribble.letGo'||id==='dribble.letGoTime')return['loose'];if(id==='tackle.contain')return['contain'];if(/^body\.shield/.test(id))return['shield'];if(id==='keeper.high')return['high'];if(/^touch\.(air|near|fast)$/.test(id))return[['recv',{air:0,near:1,fast:2}[k]]];if(id==='dribble.home')return['still'];if(id==='tackle.pause')return['again'];if(id==='tackle.late')return['late'];if(id==='tackle.nudge')return['duel'];if(id==='tackle.pull')return['gone','duel'];if(id==='tackle.behind')return['behind'];if(id==='tackle.slideMiss')return['miss'];if(id==='ai.pressTactic'||id==='ai.pressRest')return['press'];if(id==='flow.keeperHold')return['hold'];const d={throwIn:'throw',goalKick:'gk',corner:'corner',freeKick:'fk',penalty:'pen'}[k];if(g==='flow'&&d)return[['dead',d]];
 if(g==='ball')return/^rain/.test(k)?S.rain:/^snow/.test(k)?S.snow:/post|bar/.test(k)?S.post:[...S.pass,...S.lob,...S.match];if(g==='move'||g==='dribble')return[...S.dri,...S.slip,...S.match];if(g==='touch')return[...S.lob,...S.slip,...S.pass,...S.match];
 if(g==='pass')return/^cross/.test(k)?[...S.cross,...S.cr2]:/^run/.test(k)?[...S.far,...S.pass,...S.match]:[...S.pass,...S.match];if(g==='shot')return/^head/.test(k)?[...S.cross,...S.cr2,...S.match]:/^(err|power|curl|lift)/.test(k)?[...S.ai,...S.aiBad,...S.aim,...S.match]:[...S.aim,...S.ai,...S.match];
 if(g==='tackle')return k==='pause'?[...S.dri,...S.slip,[named('En mot en'),9,5,'c',900],[named('Två mot en'),9,5,'c',900],...S.match]:[...S.tk,'slides'];if(g==='body')return[...S.body,...S.tk,...S.match];if(g==='keeper')return['saves','aimed',...S.match];return/room1/.test(k)?[...S.match,...S.few,...[1,2,3,4,5,6].map(q=>[{...ATT,seed:q,hard:1.2},14,q,'c',300])]:[...S.match,...S.few]};
/* what only a whole match can show, and where it is read instead */
const WHOLE={'flow.half':'E2C.PLAY','flow.tire':'GP.flow.tire','flow.tireKeeper':'GP.flow.tireKeeper','shot.weak':'k.wk?Z.weak','body.impact':'B.impact',/* a foot and a leg at the same ball at the same moment: see match-engine, 'both had a foot in for the ball' */'tackle.fair':'GP.tackle.fair','tackle.contest':'GP.tackle.contest'};
test('every control in the studio reaches the match',()=>{
 /* on the standard numbers, which the situations below were picked for */const mem=new Map(),run=x=>typeof x==='string'?special[x]():typeof x[0]==='string'?special[x[0]](x[1]):play(...x),still=[];
 for(const p of PARAMS){if(p.cat==='anim')continue;/* only how he looks: see half-turn.test.mjs */if(WHOLE[p.id]){assert.ok(html.includes(WHOLE[p.id]),p.id);continue}let hit=false;const b=STD[p.id];
  for(const x of pick(p.id)){const k=JSON.stringify(x);if(!mem.has(k)){use(STD);mem.set(k,run(x))}for(const v of[b-(b-p.min)*.6,b+(p.max-b)*.5]){if(v===b)continue;use({...STD,[p.id]:p.id==='ai.runs'?Math.round(v):v});if(run(x)!==mem.get(k)){hit=true;break}}if(hit)break}
  use(STD);if(!hit)still.push(p.id)}
 assert.deepEqual(still,[]);
});
/* found with the studio: at full pace in a long curve the touch went on along the line he had left, and the ball ran out to his side */
test('alone in a long curve at full pace he keeps the ball, and it still runs further from a poor dribbler',()=>{
 use({});const run9=dri=>{let n=0,d=0,t=0;for(let z=1;z<=6;z++){const S=named('Fri dribbling');rest();B.load(checkScene({...S,seed:z,men:[man(0,9,34,66,0,0,[80,70,70,dri,60,70])]}));B.pause(0);const q=G.mulberry(z);let a=-1.5;for(let i=0;i<60*30;i++){const e=G.pl(0,9).e,C=G.M.ctl;a+=(q()-.5)*.25+Math.sin(i*.02)*.03;let x=Math.cos(a),y=Math.sin(a);if(e.x<10&&x<0||e.x>58&&x>0)x=-x;if(e.y<20&&y<0||e.y>85&&y>0)y=-y;C.jx=x;C.jy=y;G.e2Tick(1000/60,0);const b=G.M.e2.ball;d+=Math.hypot(b.x-e.x,b.y-e.y);t++}n+=B.log.filter(l=>l.k==='lost').length}return[n,d/t]};
 const g=run9(92),m=run9(79),p=run9(35);assert.equal(g[0]+m[0],0);assert.ok(p[1]>g[1]*1.07,JSON.stringify([g,m,p]));
});
test('after a goal the camera and the match come back: from the start when a situation is over, to a kick-off in a whole match',()=>{
 use({});rest();B.load(checkScene(named('Friläge')));const m=G.M;m.cam=m.cam||{};m.shot='goal';m.rep={};m.cam.eye=[1,2,3];B.reset();assert.equal(m.shot,null);assert.equal(m.rep,null);assert.equal(m.cam.eye,null);
 rest();B.load(checkScene(full({ctl:'none'})));B.pause(0);for(let i=0;i<300;i++)G.e2Tick(1000/60,0);const e=G.M.e2;e.dead=e.kick=null;e.own=null;e.lt=G.pl(0,9);e.lts=0;Object.assign(e.ball,{x:34,y:3,z:.3,vx:0,vy:-24,vz:0});let goal=0,back=0;for(let i=0;i<60*40&&!back;i++){G.M.rec=Array(50).fill({t:0});G.e2Tick(1000/60,0);if(e.dead&&e.dead.k==='goal')goal=1;if(goal&&!e.dead&&!e.rep)back=B.n}assert.ok(goal&&back,JSON.stringify([goal,back,e.dead&&e.dead.k]));
});
