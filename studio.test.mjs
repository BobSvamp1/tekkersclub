import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const html=fs.readFileSync(new URL('./public/index.html',import.meta.url),'utf8');
import {client} from './tools/lab/lab.mjs';
/* the functions the studio and the game share */
const run=client(),pure=()=>run('({check:SCN.check,at:SCN.at,evalCam:SCN.evalCam})'),plain=x=>JSON.parse(JSON.stringify(x));

test('the studio is fetched for ?studio and for nobody else',()=>{
  assert.equal(html.split("src='/studio.js'").length-1,1);
  assert.match(html,/if\(\/\[\?&\]studio\\b\/\.test\(location\.search\)\)\{/);
});
test('a scene code from outside: wrong numbers are put right, unknown movements and broken cameras are left out',()=>{
  const{check}=pure();
  for(const x of[null,{},{v:2,men:[]},{v:1},{v:1,men:'x'}])assert.equal(check(x),null);
  const s=check({v:1,len:1e9,name:'x'.repeat(500),men:[{id:-4,path:'no',acts:[{t:1,k:'__proto__'},{t:2,k:'roar',s:NaN}]},{id:1,path:[{t:3,x:1e9,z:5},{t:1,x:2,z:3}]}],cams:[{t:0,e:[1],a:2},{t:0,e:[1,2,3],a:[4,5,6],v:999,fl:7}],fx:[{k:'constructor'},{k:'conf',t:1,s:2}]});
  assert.equal(s.len,40);assert.equal(s.name.length,60);assert.deepEqual(plain(s.men[0].acts),[{t:2,k:'roar',s:2}]);assert.deepEqual(plain(s.men[1].path.map(k=>k.t)),[1,3]);assert.equal(s.men[1].path[1].x,80);
  assert.equal(s.cams.length,1);assert.equal(s.cams[0].v,80);assert.equal(s.cams[0].fl,undefined);assert.deepEqual(plain(s.fx),[{t:1,k:'conf',s:2}]);assert.deepEqual(plain(check(s)),plain(s),'a second time changes nothing');
});
test('a path goes through its places without a jerk, and a camera that follows keeps its distance',()=>{
  const men=[{path:[{t:0,x:10,z:10},{t:1,x:16,z:12},{t:2,x:20,z:18},{t:4,x:20,z:18}]}],S={men,cams:[{t:0,e:[10,2,20],a:[10,1,10],v:30,fl:0}]},{at,evalCam}=pure(),L=men[0].path;
  for(const k of L){const q=at(L,k.t);assert.ok(Math.hypot(q.x-k.x,q.z-k.z)<1e-6)}
  let v=null;for(let t=0;t<4;t+=1/60){const q=at(L,t);if(v)assert.ok(Math.hypot(q.vx-v.vx,q.vz-v.vz)<.8,'jerk at '+t);v=q;const c=evalCam(S,t);assert.ok(Math.abs(c.e[0]-q.x)<1e-6&&Math.abs(c.e[2]-q.z-10)<1e-6)}
});
/* a scene in a match, without a picture */
const play=(kind,flip)=>JSON.parse(run(`(()=>{window.setup(33);for(let i=0;i<120;i++)e2Tick(1000/60);const E=M.e2;
 const S=SCN.check({v:1,len:4,slot:'goal',ball:[],fx:[],men:[{id:1,name:'a',side:0,path:[{t:0,x:44,z:92},{t:3,x:62,z:99}],acts:[{t:3,k:'roar',s:1}]},{id:2,name:'b',side:0,path:[{t:0,x:40,z:84},{t:3.5,x:60.5,z:97}],acts:[]},{id:3,name:'c',side:1,path:[{t:0,x:30,z:80}],acts:[{t:0,k:'rue',s:4}]}],cams:[{t:0,e:[56,4,104],a:[48,1,92],v:30}]}),
  me=pl(0,9),next={k:'ko',t:0,s:0,taker:pl(0,10),x:34,y:52.5},f=${flip?'{mx:1,mz:1}':'null'},out=[];
 E.own=null;E.kick=E.pass=E.shot=null;
 if('${kind}'==='mom'){E.dead={k:'mom',t:0,q:{h:'x'},p:me,X:v=>v,Y:47,d:5.4,next}}else{E.lt=me;e2Goal(E,0,34);E.dead.t=1.6}
 const D=E.dead;D.scd=1;SCN.begin(E,D,S,me,f);let far=0,n=0,t1=0;
 for(let i=0;i<1200;i++){const c=D.sc;if(c){n++;t1=c.t;const q=SCN.at(S.men[0].path,Math.min(c.t,S.len)),x=f?68-q.x:q.x,z=f?105-q.z:q.z;if(c.t>.02)far=Math.max(far,Math.hypot(me.e.x-x,me.e.y-z));out.sides=c.men.map(p=>p.side).join();out.dup=new Set(c.men).size}e2Tick(1000/60);if(n&&!D.sc&&E.dead!==D)break}
 return JSON.stringify({far,secs:n/60,t1,sides:out.sides,dup:out.dup,clean:M.pl.every(p=>!p.scn&&!p.cl),over:!D.sc,k:E.dead&&E.dead.k,fin:M.pl.every(p=>isFinite(p.e.x+p.e.y+p.e.vx))})})()`));
for(const[kind,flip]of[['mom',0],['goal',0],['goal',1]])test(`a scene in a match (${kind}${flip?', other goal and side':''}): he is where the scene says, in seconds of real time, and afterwards everybody is free again`,()=>{
  const r=play(kind,flip);assert.ok(r.far<.35,JSON.stringify(r));assert.ok(Math.abs(r.secs-4)<.15,JSON.stringify(r));assert.equal(r.sides,'0,0,1');assert.equal(r.dup,3);assert.ok(r.clean&&r.over&&r.fin,JSON.stringify(r));assert.equal(r.k,'ko');
});
test('the scenes that belong to the game are whole, and only their own places are taken over',()=>{
  const r=JSON.parse(run(`JSON.stringify({at:Object.keys(SCN.SL).filter(k=>SCN.get(k)),own:Object.keys(SCN.GAME).filter(k=>SCN.SL[k]),bad:Object.keys(SCN.GAME).filter(k=>{const s=SCN.check(SCN.GAME[k]);return!s||JSON.stringify(s.men.map(m=>[m.path,m.acts]))!==JSON.stringify(SCN.GAME[k].men.map(m=>[m.path,m.acts]))||s.cams.length!==SCN.GAME[k].cams.length})})`));
  assert.deepEqual(r.at.sort(),r.own.sort());assert.deepEqual(r.bad,[]);
});
test('nobody walks through anybody in the films, and only those who hold each other stand close',()=>{
  const r=JSON.parse(run(`JSON.stringify(Object.keys(SCN.GAME).filter(k=>k!=='walk').flatMap(k=>{const S=SCN.check(SCN.GAME[k]),bad=[];for(let t=0;t<=S.len;t+=1/30){const P=S.men.map(m=>SCN.at(m.path,t)),A=S.men.map(m=>SCN.actAt(m,t,S.len));for(let i=0;i<P.length;i++)for(let j=0;j<i;j++){const d=Math.hypot(P[i].x-P[j].x,P[i].z-P[j].z),hold=A[i]&&A[i].to===j||A[j]&&A[j].to===i;if(d<(hold?.44:.56))bad.push(k+' '+j+'-'+i+' '+t.toFixed(2)+' '+d.toFixed(2))}}return bad.slice(0,3)}))`));
  assert.deepEqual(r,[]);
});
test('every celebration is a film of its own, a late winner too, and there is none against the club that made him',()=>{
  const f=o=>run(`(()=>{window.setup(33);return SCN.goalSlot({s:1,scorer:pl(0,9),...${JSON.stringify(o)}}).join()})()`);
  assert.equal(f({cel:1}).replace('cel7,',''),'goal,cel1');for(let c=2;c<7;c++)assert.equal(f({cel:c}).replace('cel7,',''),'goal,cel'+c);assert.equal(f({cel:1,mute:1}),'goal');assert.equal(f({cel:1,s:0}),'');
});
test('a camera on a tripod stands still and keeps him in the picture; one held in the hand shakes a little, always the same way',()=>{
  const{evalCam,at,check}=pure(),men=[{id:1,path:[{t:0,x:20,z:80},{t:3,x:44,z:84},{t:5,x:44,z:84}]}],mk=o=>check({v:1,len:6,men,cams:[{t:0,e:[34,3,100],a:[20,1,80],v:30,...o}]});
  const T=mk({fl:0,tr:1});let last=null,rate=null;for(let t=0;t<6;t+=1/60){const c=evalCam(T,t),q=at(T.men[0].path,t);assert.deepEqual(plain(c.e),[34,3,100]);const an=(x,z)=>Math.atan2(x-34,100-z);let d=an(c.a[0],c.a[2]);assert.ok(Math.abs(d-an(q.x,q.z))<.05,'loses him at '+t);/* it speeds up and slows down softly */if(last!=null){const w=d-last;if(rate!=null)assert.ok(Math.abs(w-rate)<.0012,'jerks at '+t);rate=w}last=d}
  const amp=n=>{const S=mk({sh:n});let m=0;for(let t=0;t<8;t+=1/60){const c=evalCam(S,t);m=Math.max(m,Math.hypot(c.a[0]-20,c.a[1]-1,c.a[2]-80)/24.4*57.3)}return m},A=[1,2,3].map(amp);
  assert.ok(A[0]>.2&&A[0]<.8&&A[1]>A[0]*1.5&&A[2]>A[1]*1.2&&A[2]<2.2,A.join());assert.deepEqual(plain(evalCam(mk({sh:2}),2.5)),plain(evalCam(mk({sh:2}),2.5)));assert.deepEqual(plain(evalCam(mk({sh:3}),2.5,1).a),[20,1,80]);
  assert.equal(mk({tr:1}).cams[0].tr,undefined);assert.equal(mk({sh:9}).cams[0].sh,undefined);
});
test('one film for every screen: an older code with two views keeps the wide one',()=>{
  const c=pure().check({v:1,len:4,men:[{id:1,path:[{t:0,x:3,z:3}]}],cams:[{t:0,e:[1,2,3],a:[4,5,6],v:46,sh:1,d:{e:[7,8,9],a:[1,1,1],v:20}}]}).cams;
  assert.deepEqual(plain(c),[{t:0,e:[7,8,9],a:[1,1,1],v:20,sh:1}]);
});
test('he takes as many strides in the match as in the studio: the same run, the same legs',()=>{
  const r=JSON.parse(run(`(()=>{window.setup(500,72,72);const S=SCN.check(SCN.GAME.debs),E=M.e2,p=pl(0,9),h=1000/60;M.ctl=null;p.g3=null;E.dead={k:'mom',t:0,q:{},p,X:0,Y:0,d:5,next:{k:'throw',t:0}};SCN.begin(E,E.dead,S,p,null);
   let a0=null,a=0,b0=null,b=0,v=0,w=0;for(let i=0;i<60*S.len+5;i++){e2Tick(h,1000+i*h);if(!E.dead.sc)break;g3Pose(p,1000+i*h,h);a0??=p.g3.ph;a=p.g3.ph-a0;v=Math.max(v,Math.hypot(p.vx,p.vy*105/68))}
   const e2=M.e2,q={...p,g3:null,e:null};M.e2=null;for(let i=0;i<60*S.len;i++){const z=SCN.at(S.men[0].path,i/60);q.x=z.x/68;q.y=z.z/105;q.vx=z.vx/68000;q.vy=z.vz/105000;w=Math.max(w,Math.hypot(q.vx,q.vy*105/68));SCN.pose(q,S.men[0],i/60,z,[0,0,0]);g3Pose(q,1000+i*h,h);b0??=q.g3.ph;b=q.g3.ph-b0}M.e2=e2;
   return JSON.stringify({a,b,v:v/w})})()`)),m=JSON.stringify(r);
  assert.ok(r.b>15&&Math.abs(r.a/r.b-1)<.03,m);assert.ok(r.v>.94&&r.v<1.03,m);
});
/* the measuring page was called the same as the big letters behind a match poster in the game: it could not be touched, and ran out of the screen */
test('no tool has a name that the game already has a look for',async()=>{
 const fs=await import('node:fs'),css=fs.readFileSync(new URL('./public/index.html',import.meta.url),'utf8').match(/<style[^>]*>[\s\S]*?<\/style>/g).join('');
 for(const f of['perf.js','scenes.js','gameplay/main.js']){const s=fs.readFileSync(new URL('./public/studio/'+f,import.meta.url),'utf8');for(const m of s.matchAll(/(?:el|s|d|root)\.className='([^']+)'/g))for(const c of m[1].split(' '))assert.ok(!new RegExp('\\.'+c+'(?![\\w-])').test(css),f+': '+c)}
});
