import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {advanceMatch} from './src/match/core/MatchEngine.mjs';
import {queueMatchTime,takeMatchStep} from './src/match/core/FixedStep.mjs';
import {dispatchDue} from './src/match/core/MatchState.mjs';
import {resolveContact} from './src/match/physics/ContactSolver.mjs';
import {integrateBall} from './src/match/physics/BallPhysics.mjs';
import {advanceStrike} from './src/match/gameplay/Strike.mjs';
import {trackDirection} from './src/match/integration/InputAdapter.mjs';
import {recordGain} from './src/match/integration/CareerAdapter.mjs';
import {markFrame,syncFrame,showFrame} from './src/match/integration/RendererAdapter.mjs';
import {offsideDistance} from './src/match/ai/Positioning.mjs';

test('shipped inline script is current',()=>{
 execFileSync(process.execPath,['scripts/build-match.mjs','--check'],{cwd:new URL('.',import.meta.url)});
});

test('one second produces 60 ticks regardless of frame rate, stalls are capped',()=>{
 for(const rate of [30,60,90,144]){
  const state={t:0,rem:0};
  let ticks=0;
  for(let i=0;i<rate;i++){
   queueMatchTime(state,1000/rate,1,1);
   while(takeMatchStep(state))ticks++;
  }
  assert.equal(ticks,60);
  queueMatchTime(state,5000,1,1);
  while(takeMatchStep(state))ticks++;
  assert.equal(ticks,66);
 }
});

test('a queued action cannot run a newly scheduled action on the same tick',()=>{
 let count=0;
 const E={later:[{t:0,f(){E.later.push({t:0,f(){count++}})}}]};
 dispatchDue(E,1/60);
 assert.equal(count,0);
 dispatchDue(E,1/60);
 assert.equal(count,1);
});

test('recheck ownership within a tick, including after a cancelled strike',()=>{
 const E={own:{side:1},kick:{},poss:[0,0],lts:1};
 const order=[];
 const api={};
 for(const k of ['stop','think','pursuit','move','dribble','strike','ball','tackle','loose','keeper','lines','possession','referee']){
  api[k]=()=>{
   order.push(k);
   if(k==='dribble')E.kick=null;
   if(k==='tackle')E.own=null;
   if(k==='loose')E.own={side:0};
  };
 }
 advanceMatch(E,[],1/60,api);
 assert.deepEqual(order,['stop','think','pursuit','move','dribble','ball','tackle','loose','keeper','lines','possession','referee']);
 assert.deepEqual(E.poss,[1,0]);
});

test('restart leading to replay stops simulation immediately',()=>{
 const E={dead:{k:'ko'}};
 advanceMatch(E,[],1/60,{stop(){},restart(){E.rep=true}});
 assert.equal(E.rep,true);
});

test('one impulse and one stored contact even if the ball moves on launch',()=>{
 const p={slot:1,kickTo:{},pose:'kick',pt:90};
 const E={ball:{x:1,y:2,z:0},own:p,kick:{by:p,t:1/60}};
 let hits=0;
 advanceStrike(E,1/60,()=>false,()=>true,()=>{hits++;E.ball.x=9});
 assert.equal(hits,1);
 assert.equal(E.kick,null);
 assert.deepEqual(p.kickTo.contact,[1,2]);
});

test('prediction and live physics can share the integrator without audio',()=>{
 const state={ball:{x:0,y:0,z:.01,vx:1,vy:0,vz:-4}};
 const other=structuredClone(state);
 const args=[1/60,{G:9.81,DRAG:.01},{fr:1,mu:3,e:.64}];
 assert.ok(integrateBall(state,...args,false)>0);
 assert.equal(integrateBall(other,...args,true),0);
 assert.equal(other.ball.vz,0);
 assert.ok(state.ball.vz>0);
});

test('collision preserves tangential velocity and separates bodies',()=>{
 const player=(x,vx,vy)=>({e:{x,y:0,vx,vy,resistance:1,loadX:0,loadY:0}});
 const a=player(0,2,3),b=player(.5,-2,4);
 resolveContact(a,b);
 assert.deepEqual([a.e.vy,b.e.vy],[3,4]);
 assert.equal(b.e.x-a.e.x,.72);
});

test('interpolated frame restores world and screen coordinates',()=>{
 const p={e:{x:20,y:10,vx:1,vy:0},ph:0};
 const M={pl:[p],ball:{}};
 const E={on:true,rem:.5,ball:{x:10,y:15,z:0}};
 markFrame(E,M);
 p.e.x+=.2;
 E.ball.x+=.3;
 syncFrame(E,M);
 const screen=[p.x,M.ball.x];
 showFrame(E,true,M);
 assert.ok(p.x<screen[0]&&M.ball.x<screen[1]);
 showFrame(E,false,M);
 assert.deepEqual([p.x,M.ball.x],screen);
 assert.equal(p.e.x,20.2);
});

test('input direction and career hooks work without DOM or storage',()=>{
 const c={jx:1,jy:0},me={id:1};
 trackDirection(c,me,true,1,0);
 c.jx=-1;
 trackDirection(c,me,true,1,1);
 assert.equal(c.cutT,1);
 const stats={id:1,touch:0,int:0};
 recordGain({},me,{live:true,s:1},stats,me,null);
 assert.deepEqual(stats,{id:1,touch:1,int:1});
});

test('offside line uses the second active defender or the ball',()=>{
 const players=[2,10,20].map(y=>({side:1,e:{y}}));
 const E={ball:{y:25}};
 assert.equal(offsideDistance(E,0,players,0),10);
 players[0].gone=true;
 assert.equal(offsideDistance(E,0,players,0),20);
 E.ball.y=8;
 assert.equal(offsideDistance(E,0,players,0),8);
});

import {passLook,lensPull} from './src/match/integration/BroadcastCamera.mjs';
import {armDrive,approachAlert} from './src/match/animation/Locomotion.mjs';
import {rollingTouch} from './src/match/gameplay/Dribbling.mjs';
test('broadcast lead respects direction and eases off on short passes',()=>{
 assert.ok(passLook(20,2,7)<2);
 assert.ok(passLook(-20,25,7)<0);
 assert.equal(passLook(100,50,7),7);
 assert.equal(passLook(0,20,7),0);
});
test('the lens and ready pose respond in elapsed time at 30, 60 and 120 fps',()=>{
 const samples=[30,60,120].map(fps=>{
  let zoom=0,pose=0;
  for(let i=0;i<fps;i++){
   zoom=lensPull(zoom,1000/fps,20,32,true);
   pose=approachAlert(pose,.8,1/fps);
  }
  assert.ok(zoom>.12&&zoom<=.13&&pose>.75&&pose<=.8);
  assert.ok(lensPull(zoom,100,20,32,false)<zoom);
  return [zoom,pose];
 });
 for(const sample of samples)for(const [i,n] of sample.entries())assert.ok(Math.abs(n-samples[0][i])<1e-10);
 assert.ok(armDrive(1,0,false)>armDrive(0,0,false));
 assert.ok(armDrive(1,0,false)>armDrive(1,1,true));
});
test('one-step touches cross to the other foot, a sprint returns to the same foot',()=>{
 for(const n of [1,2])for(const s of [-1,1]){
  const p={e:{x:0,y:0,vx:0,vy:5}};
  const E={own:p,t:1,ball:{x:0,y:.45,vx:0,vy:5}};
  rollingTouch(E,p,{n,s,A:.15},true,5,.65,0,1,.56,{away:0},false,{fr:1.15},1/60);
  assert.equal(Math.sign(E.ball.vx),n===1?-s:s);
  assert.equal(E.ball.y,.45);
 }
});

import {resolveBodies} from './src/match/physics/ContactSolver.mjs';
import {passStride} from './src/match/physics/PlayerPhysics.mjs';
import {stickScale} from './src/match/integration/InputAdapter.mjs';
import {supportLane} from './src/match/ai/Positioning.mjs';
test('flow: three bodies separate without repeated contact feedback',()=>{
 const players=[0,.55,1.1].map((x,i)=>({side:i%2,e:{x,y:1,vx:0,vy:1,resistance:1,loadX:0,loadY:0}}));
 let calls=0;
 resolveBodies({},1/60,players,(p,q)=>{calls++;resolveContact(p,q)});
 const [a,b,c]=players.map(p=>p.e.x);
 assert.equal(calls,2);assert.ok(b-a>.70&&c-b>.70);
 assert.ok(Math.abs(a+b+c-1.65)<1e-8);
});
test('flow: keep momentum through forward passes, brake on a cutback',()=>{
 const e={vx:6,vy:0,x:20,y:10};
 const speed=tx=>passStride(e,{k:'pass',tx,ty:10})[0];
 assert.ok(speed(30)>5&&speed(10)<2);
 assert.equal(passStride(e,{k:'shot',tx:30,ty:10}),null);
});
test('flow: automatic sprint has no speed discontinuity',()=>{
 const speed=m=>stickScale(m,null,false,m>.75,m<=.75)*(m>.75?1:.74);
 for(let i=151;i<=1000;i++){
  const dv=speed(i/1000)-speed((i-1)/1000);
  assert.ok(dv>=0&&dv<.002);
 }
 assert.equal(speed(1),1);
});
test('flow: support keeps its lane until a carrier change',()=>{
 const e={};supportLane(e,10,5,0,1);supportLane(e,20,5,.1,1);
 assert.ok(e.laneX>10&&e.laneX<15);
 supportLane(e,30,7,.2,2);assert.equal(e.laneX,30);
});
test('flow: an unreachable ball rolling alongside the runner becomes free',()=>{
 const o={e:{x:1,y:2,vx:4,vy:0}},E={t:1,own:o,ball:{x:1,y:3.3,vx:4,vy:0}},oc={};
 const tick=()=>rollingTouch(E,o,oc,true,4,.5,1,0,.5,{away:0},false,{fr:1},1/60);
 tick();assert.equal(E.own,o);E.t+=.25;tick();assert.equal(E.own,null);
});
test('flow: skid resistance never reverses a slow rolling ball',()=>{
 const ball={x:1,y:1,vx:.06,vy:0,vz:0,z:0,w:0};
 integrateBall({ball},1/60,{}, {mu:6,fr:1},false);
 assert.equal(ball.vx,0);
});
