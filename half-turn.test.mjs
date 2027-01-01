import test from 'node:test';
import assert from 'node:assert/strict';
import {client} from './tools/lab/lab.mjs';
/* a man without the ball at full pace, and the stick goes the other way: the real match, and the boots as they are drawn */
const run=client();
const turn=(o={})=>JSON.parse(run(`(()=>{const o=${JSON.stringify({seed:300,v:{},x:0,y:1,each:1,n:75,...o})};gameplayUse(gameplayConfig?{schema:'tekkers-gameplay',v:1,values:o.v}:null);window.setup(o.seed,76,76);
 const E=M.e2,p=pl(0,7),T=[];let now=1000;M.ctl={...window.pad(),me:p,gr:1};E.dead=E.kick=E.pass=E.shot=null;Object.assign(p.e,{x:34,y:80,vx:0,vy:0});
 for(let i=0;i<80+o.n;i++){for(const q of M.pl)if(q!==p){q.e.x=q.side?1:67;q.e.y=5+q.slot*8;q.e.vx=q.e.vy=0;q.pose=null}const b=i>=80;E.dead=E.own=null;p.e.tk=p.e.cd=9;Object.assign(M.ctl,{me:p,jx:b?o.x:0,jy:b?o.y:-1});Object.assign(E.ball,{x:34,y:b?100:20,z:0,vx:0,vy:0,vz:0});
  e2Tick(1000/60/E2C.SPD,now);now+=1000/60/E2C.SPD;if(i%o.each)continue;const O=g3Rig(p,g3Pose(p,now,1000/60/E2C.SPD*o.each)),g=p.g3,c=Math.cos(g.yaw),s=Math.sin(g.yaw),F=['ftL','ftR'].map(k=>{const x=O[k][12]-p.x*68,z=O[k][14]-p.y*105;return[x*c-z*s,O[k][13],x*s+z*c]});
  T.push({i,e:[p.e.x,p.e.y,p.e.vx,p.e.vy],yaw:g.yaw,m:g.mode||0,rv:g.rv?g.rv.t:0,k:g.rv?g.rv.k:'',F,hip:O.shorts[13],lean:O.torso[6]*c*0+Math.atan2(O.torso[4]*s+O.torso[6]*c,O.torso[5])})}
 return JSON.stringify(T)})()`));
const wr=a=>Math.atan2(Math.sin(a),Math.cos(a));
test('he sets a boot out in front, turns over it and runs on: never backwards, never with his legs crossed',()=>{const K=new Set;
 for(let seed=300;seed<306;seed++){const T=turn({seed}),R=T.filter(t=>t.rv);R.forEach(t=>K.add(t.k));assert.ok(R.length>12&&R.length<45,'the turn is there and is over: '+R.length);
  assert.ok(T.filter(t=>t.i>80).every(t=>t.m!==2),'no steps backwards');
  const gap=R.map(t=>Math.hypot(t.F[0][0]-t.F[1][0],t.F[0][2]-t.F[1][2]));assert.ok(Math.max(...gap)>.6,'a long way between his boots: '+Math.max(...gap));const X=Math.min(...R.map(t=>t.F[0][0]-t.F[1][0]));/* the boot in the air may pass in front of the one he turns on, as it does in the recording, but never through it */assert.ok(X>-.26,'not crossed: '+X);const near=Math.min(...R.map(t=>Math.hypot(...t.F[0].map((v,i)=>v-t.F[1][i]))));assert.ok(near>.12,'not through each other: '+near);
  assert.ok(Math.min(...R.map(t=>t.hip))<T[70].hip-.12,'low');
  let way=0;for(let i=1;i<R.length;i++){const d=wr(R[i].yaw-R[i-1].yaw);way+=d;assert.ok(Math.abs(d)<.45)}assert.ok(Math.abs(way)>2.4);assert.ok(Math.abs(wr(T.at(-1).yaw))<.1,'and faces where he runs')}
 assert.equal(K.size,2,'both recordings are used');
});
test('the picture is all it changes: the match moves him exactly as without it, with any number of the group',()=>{
 const a=turn().map(t=>t.e),off={'anim.half':0,'anim.lean':0,'anim.brake':0,'anim.sink':0};assert.deepEqual(turn({v:off}).map(t=>t.e),a);
 const base=JSON.stringify(turn().map(t=>t.F.concat(t.lean,t.hip)));for(const k in off)assert.notEqual(JSON.stringify(turn({v:{[k]:0}}).map(t=>t.F.concat(t.lean,t.hip))),base,k);
});
test('it follows his speed, not the pictures: at 30 and 20 a second he is as far into it',()=>{
 const A=new Map(turn().map(t=>[t.i,t]));for(const each of[2,3])for(const t of turn({each})){const b=A.get(t.i);/* which way round hangs on the foot that comes next, and may differ: how far round may not */if(t.rv&&b.rv)assert.ok(Math.abs(t.rv-b.rv)<4&&Math.abs(Math.abs(wr(t.yaw-Math.PI))-Math.abs(wr(b.yaw-Math.PI)))<.4,[each,t.i,t.rv,b.rv].join())}
});
test('he leans into the first steps, and not when he runs at an even pace',()=>{
 const lean=(v,a,b)=>{const T=turn({v}).slice(a,b);return T.reduce((s,t)=>s+t.lean,0)/T.length};
 assert.ok(lean({},6,18)-lean({'anim.lean':0},6,18)>.08);assert.ok(Math.abs(lean({},70,79)-lean({'anim.lean':0},70,79))<.05);
});
