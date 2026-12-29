import test from 'node:test';
import assert from 'node:assert/strict';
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
      Object.assign(b,{x,y:gy+s*.02,z,vx:0,vy:s*10,vz:0});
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
