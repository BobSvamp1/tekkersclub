import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {client} from './tools/lab/lab.mjs';

test('the clear goal opening accounts for the whole ball at either end',()=>{
  const run=client();
  const results=run(`(()=>{
    const results=[];
    for(const gy of [0,105])for(const [x,z,expected] of [
      [34,2.20,'goal'],[34,2.25,'frame'],[34,2.58,'out'],
      [37.54,.4,'goal'],[37.57,.4,'frame'],[30.43,.4,'frame'],
      [30.46,.4,'goal'],[38,.4,'out']
    ]){
      window.setup(714);
      const E=M.e2,b=E.ball,s=gy?1:-1;
      E.dead=E.shot=E.own=null;
      E.lt=pl(gy?1:0,9);E.lts=E.lt.side;
      Object.assign(b,{x,y:gy+s*.13,z,vx:0,vy:s*10,vz:0});
      E.py=gy-s*.1;E.px=x;
      let actual='none';
      e2Goal=()=>actual='goal';e2Out=()=>actual='out';
      e2Lines(E);
      if(b.vy*s<0)actual='frame';
      results.push({gy,x,z,expected,actual});
    }
    return results;
  })()`);
  for(const r of results)assert.equal(r.actual,r.expected,JSON.stringify(r));
});

test('each ground uses the same ball, frame and camera scale',()=>{
  const run=client();
  run('window.setup(714)');
  for(const lv of [0,1,2]){
    const values=run(`(()=>{
      M.st={ar:{lv:${lv},sd:0}};
      return [arOf().lv,G3C.BR,E2C.BR,E2C.GW*2,G3C.GH-FRAME.post,
        sideScale({W:390,H:844}),sideScale({W:1440,H:900})];
    })()`);
    assert.deepEqual(values,[lv,.11,.11,7.32,2.44,390/32,900/21]);
  }
});

test('keeper and referee agree on angled shots, and the whole ball must cross',()=>{
 const run=client();
 const rows=run(`(()=>{
  const rows=[];
  for(const gy of [0,105])for(const [x,vx,expected] of [[37.49,10,'goal'],[37.61,-10,'frame'],[34,0,'goal']]){
   window.setup(714);const E=M.e2,b=E.ball,s=gy?1:-1;
   E.dead=E.kick=E.own=null;E.lt=pl(gy?1:0,9);E.lts=E.lt.side;
   Object.assign(b,{x,y:gy-s*.03,z:.5,vx,vy:s*24,vz:0});
   E.px=x;E.py=b.y;E.pz=b.z;E.shot={s:E.lts,t:E.t};
   e2Plan(E);const plan=E.shot.plan;E.shot=null;
   e2Ball(E,1/60);
   let result='none';e2Goal=()=>result='goal';e2Out=()=>result='out';e2Lines(E);
   if(b.vy*s<0)result='frame';
   rows.push([result,expected,plan.on]);
  }
  return rows})()`);
 for(const [result,expected,on] of rows){
  assert.equal(result,expected);
  assert.equal(on,expected==='goal');
 }
 for(const gy of [0,105]){
  const sign=gy?1:-1;
  const segment=(y,z,endZ)=>run(`goalSegment(34,${gy-sign*.25},${z},{x:34,y:${gy+sign*y},z:${endZ}},${gy},FRAME)`);
  assert.equal(segment(.07,.1,.1),null);
  assert.equal(segment(.12,.1,.1).on,true);
  assert.equal(segment(.3,2.1,2.5).part,'bar');
 }
});

test('restore a penalty during the stoppage and with the chosen taker, once',()=>{
 const run=client();
 for(const side of [0,1]){
  const data=run(`(()=>{
   window.setup(714);M.keep='audit';const s=${side},y=s?94:11;
   let saved;localStorage.setItem=(k,v)=>{if(k===MKEY)saved=JSON.parse(v)};
   e2Out('pen',s,34,y);
   const waiting=saved.e.pen.s;
   e2Restart('pen',s,34,y,pl(s,7));
   const tk=saved.e.pen.taker;mkResume(saved);
   const E=M.e2,D=E.dead;
   const result=[waiting,D.k,D.s,D.y,D.taker.id===tk];
   E.dead=null;E.shot={pen:1,sh:7,s,t:E.t,xg:.76};
   e2ShotEnd(E,'miss');result.push(!saved.e.pen);
   return result})()`);
  assert.deepEqual(data,[side,'pen',side,side?94:11,true,true]);
 }
});

test('falling defender yields to a close team-mate after the manual lock expires',()=>{
 const run=client();
 const slots=run(`(()=>{
  const out=[];
  for(const [pose,lockT] of [['fall',0],['fall',12],['slide',0]]){
   window.setup(714);const E=M.e2,cur=pl(0,3),near=pl(0,4);
   E.dead=E.kick=E.pass=null;E.t=10;E.own=pl(1,9);
   for(const p of M.pl){p.pose=null;p.e.x=5;p.e.y=10}
   Object.assign(E.ball,{x:34,y:50});Object.assign(E.own.e,{x:34,y:50});
   Object.assign(near.e,{x:34,y:51});Object.assign(cur.e,{x:34,y:62});cur.pose=pose;
   const C=M.ctl={...window.pad(),mode:'def',me:cur,lockT};
   e2Ctl(E);out.push(C.me.slot);
  }
  return out})()`);
 assert.deepEqual(slots,[4,3,3]);
});

test('overlapping opponents cannot send a first touch or a player to NaN',()=>{
 const values=client()(`(()=>{
  window.setup(714);const E=M.e2,p=pl(0,7),q=pl(1,5);
  E.dead=E.kick=E.own=null;
  for(const e of [p.e,q.e,E.ball])Object.assign(e,{x:34,y:45,vx:0,vy:0,z:0});
  e2Gain(E,p,false);
  return [E.ball.vx,E.ball.vy,p.e.tx,p.e.ty];
 })()`);
 assert.ok(values.every(Number.isFinite));
});

test('the scenes outside the match keep the taller men their cameras were built around',()=>{
  const run=client();
  run('window.setup(714)');
  assert.deepEqual(run(`(()=>{const pitch=G3C.PS,m=M;M={hq:1};const scene=G3C.PS;M=null;const none=G3C.PS;M=m;return [pitch,scene,none]})()`),[1.14,1.32,1.14]);
});

test('signing: the contract keeps its size under the pen, and he holds the shirt he will play in',()=>{
  const src=fs.readFileSync(new URL('./public/index.html',import.meta.url),'utf8');
  /* .pen is the shoot-out panel: its layout may never land on the contract */
  assert.doesNotMatch(src,/classList\.add\('pen'\)/);assert.match(src,/\.sgng \.cr-sig path/);
  const run=client();
  const bad=run(`(()=>{const out=[],d=(a,b)=>{const p=g3Hex(a),q=g3Hex(b);return Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])};
    for(const[c1,c2]of[['#c8102e','#ffffff'],['#ffffff','#1746d1'],['#101418','#ffffff'],['#1d2b4f','#101418'],['#8b94a6','#ffffff'],['#2b3a63','#ffd200']]){const k=CR._.kitTr({c1,c2});if(d(k.body,c1)<.42)out.push(['top like the shirt',c1,k.body]);if(d(k.body,k.trim)<.2)out.push(['trim lost',c1,k.trim])}
    return out})()`);
  assert.deepEqual([...bad],[]);
});
