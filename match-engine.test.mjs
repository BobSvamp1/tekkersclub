import {existsSync} from 'node:fs';
// Node 24. MATCHES=200 node match-engine.test.mjs for seeded offline trials.
// Trial fields: seed, target ratings, goals, shots, fouls, corners, xG, passes (attempted, completed per side), frames.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {webcrypto} from "node:crypto";
const file = path => readFileSync(new URL("./"+path,import.meta.url),"utf8");
const script = file('public/index.html').split('<script>')[1].split('</script>')[0];
function client(storage=new Map()) {
  const timers = new Map(), noop=()=>{};
  const node = new Proxy(function(){},{
    get(_,k){
      if(k===Symbol.toPrimitive)return ()=>0;
      if(k==='getContext')return type=>type==='webgl2'?null:node;
      if(k==='querySelectorAll')return ()=>[];
      if(k==='contains'||k==='matches')return ()=>false;
      return node;
    },apply(){return node},construct(){return node}
  });
  const doc={documentElement:node,body:node,createElement:()=>node,querySelector:s=>s.includes('.sh.in')?null:node,
    querySelectorAll:()=>[],getElementById:()=>null,addEventListener:noop};
  const ctx={document:doc,navigator:{userAgent:''},location:{search:'',hostname:'test.invalid',reload:noop},
    localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},
    matchMedia:()=>({matches:false,addEventListener:noop}),requestAnimationFrame:noop,addEventListener:noop,ResizeObserver:node,MutationObserver:node,
    URLSearchParams,performance,crypto:webcrypto,setInterval:noop,clearInterval:noop,
    setTimeout:(f,ms)=>{let id=Symbol();timers.set(id,{f,ms});return id},clearTimeout:id=>timers.delete(id),
    fetch:()=>new Promise(()=>{}),innerWidth:390,innerHeight:844,devicePixelRatio:1,history:node,console};
  ctx.window=ctx;ctx.Path2D=class{addPath(){}};ctx.DOMMatrix=class{};
  ctx.Math=Object.create(Math);
  const end=script.lastIndexOf('ntLoad();');
  new Function(...Object.keys(ctx),script.slice(0,end)+`
    window.runTest=source=>eval(source);
  `+script.slice(end))(...Object.values(ctx));
  return ctx.runTest;
}
const run=client();
const movesPath=new URL('public'+run('MOVES_URL'),import.meta.url);
const upright=run('G3C.PS')*(2/1.32); // original rig-space recovery height
run(`
 S.snd=0;endMatch=()=>{M.over=1};
 window.setup=(seed,l,r,speed)=>{
  Math.random=_rng=mulberry(seed);
  const a=aiTeam(CLUBS[0],l),b=aiTeam(CLUBS[1],r);
  startMatch(a,b,{title:'test'},()=>({mode:'none',c:0,n:''}));
  M.paused=0;M.noKM=1;M.speed=speed;M.q.at(-1).fn()
 };
 window.play=(seed,l,r)=>{
  window.setup(seed,l,r,8);
  let i=0;
  for(;i<11000&&!M.over;i++){
   if(M.e2.dead?.k==='ht')e2Resume();
   e2Tick(1000/60,i*1000/60)
  }
  if(!M.over)throw Error('Timeout '+seed+' '+M.min+' '+M.e2.dead?.k);
  return [seed,l,r,...M.g,...M.sh,...M.fo,...M.co,...M.xg,...M.e2.ps.flat(),i]
 };
`);
const count=Number(process.env.MATCHES||0);
for(let i=Number(process.env.OFFSET||0);i<count+Number(process.env.OFFSET||0);i++){
 const d=process.env.RATING_DELTA==null?[0,0,10,-10][i%4]:Number(process.env.RATING_DELTA)*(i%2?-1:1);
 console.log(JSON.stringify(run('window.play('+(i+100)+','+(75+d)+','+(75-d)+')')));
}
if(!count){
 test('1x through 8x advance identical physics at 30, 60 and 120 fps',()=>{
  let first;
  /* a match where the ball stays in play for these eight seconds: the pause after it has gone out is shorter when the match is fast-forwarded, on purpose */
  const seed=run(`(()=>{for(let s=714;s<790;s++){window.setup(s,75,75,1);let out=0;for(let i=0;i<480&&!out;i++){e2Tick(1000/60,i*1000/60);if(M.e2.dead&&M.e2.dead.k!=='ko')out=1}if(!out)return s}return 0})()`);assert.ok(seed);
  for(const fps of [30,60,120])for(const speed of [1,2,4,8]){
   const state=run(`(()=>{
    window.setup(${seed},75,75,${speed});
    for(let i=0;i<${fps*8/speed};i++)e2Tick(1000/${fps},i*1000/${fps});
    return [M.e2.t,M.e2.mt,M.e2.ball,...M.pl.map(p=>[p.e.x,p.e.y,p.drive,p.cut,p.ph,p.bumpX,p.bumpY])]
   })()`);
   assert.ok(Math.abs(state[0]-8*run('E2C.SPD'))<.02);
   assert.ok(state[1]>1.6&&state[1]<2.1,String(state[1])); // 2.1 minus the wait for the kick-off
   first??=state;
   assert.deepEqual(state,first,`${fps} fps at ${speed}x`);
  }
 });
 test('the clock stands still until the kick-off is taken, also after half-time and after a goal',()=>{
  const r=run(`(()=>{const out=[];window.setup(714,75,75,1);const E=M.e2;const hold=()=>{const a=E.mt;let n=0;while(E.dead&&E.dead.k==='ko'&&n++<2000){if(n<900)E.dead.t=0;e2Tick(1000/60,0);if(E.dead&&E.dead.k==='ko'&&E.mt!==a)return 'moved'}const c=E.mt;for(let i=0;i<60;i++)e2Tick(1000/60,0);return [a,n>900,E.mt>c]};
   out.push(hold());E.half=2;e2Resume();out.push(hold());E.mt=60;M.min=60;e2Restart('ko',0,34,52.5);out.push(hold());return out})()`);
  assert.deepEqual(r,[[0,true,true],[45,true,true],[60,true,true]]);
 });
 test('braking shortens the stride, lowers the hips and opens the arms before push-off',()=>{
  const [steady,stop,start,left,right]=run(`(()=>{
   window.setup(714,75,75,1);
   const p=pl(1,7);M.carrier=p;
   Object.assign(p,{pose:null,walk:0,vx:0,vy:5/105000,ph:0,x:.1,y:.3});
   for(const q of M.pl)if(q.side!==p.side)q.x=.9; // isolate balance from shielding
   function sample(dx,dz){
    p.g3=null;p.drive=p.cut=0;
    for(let i=0;i<18;i++)e2Balance(p,0,5,dx/60,5+dz/60,5,1/60,false,1-Math.exp(-.2));
    const J=g3Pose(p,500,16),O=g3Rig(p,J);
    return [J.step,J.drop,J.lean,J.ab,J.roll,J.abL,J.abR,O.ftR[13]];
   }
   return [sample(0,0),sample(0,-8),sample(0,8),sample(-8,0),sample(8,0)]
  })()`);
  assert.ok(stop[0]<steady[0]&&stop[1]>steady[1]&&stop[3]>steady[3]);
  assert.ok(stop[2]<steady[2]&&start[2]>steady[2]);
  assert.ok(left[4]>steady[4]&&right[4]<steady[4]);
  assert.ok(left[5]>left[6]&&right[6]>right[5]);
  for(const frame of [steady,stop,start,left,right]){
   assert.ok(frame.every(Number.isFinite));
   assert.ok(Math.abs(frame[7]-steady[7])<.001);
  }
 });
 test('a defender at arm’s length and a cut share one shielding arm',()=>{
  const [outside,inside,angle]=run(`(()=>{
   window.setup(714,75,75,1);
   const p=pl(1,7);M.carrier=p;
   Object.assign(p,{pose:null,walk:0,vx:0,vy:5/105000,x:.5,y:.5,ph:0,cut:-1,drive:-1,g3:null});
   Object.assign(pl(0,7),{x:.5+1.5/68,y:.5});
   const J=g3Pose(p,500,16);
   return [J.abL,J.abR,J.ab+J.abL]
  })()`);
  assert.equal(outside,.9);assert.equal(inside,0);assert.ok(angle<Math.PI/2);
 });
 test('both shoulders and forearms stay apart in mirrored running duels and replays',()=>{
  const results=run(`(()=>{
   window.setup(714,75,75,1);
   const p=pl(1,7),q=pl(0,7);M.carrier=p;M.pl=[p,q];
   let hands=9,elbows=9,shoulders=9;
   for(const replay of [false,true])for(const side of [-1,1])for(let i=0;i<16;i++){
    M.rep=replay?{rate:.28}:null;
    for(const r of M.pl)Object.assign(r,{vx:0,vy:5/105000,walk:0,ph:i*Math.PI/8,x:.5,y:.5,
     g3:{yaw:0,lean:0,roll:0,spd:5,mt:500},pose:null});
    q.x+=side*.72/68;q.ph+=Math.PI;
    const before=M.pl.map(r=>[r.x,r.y,r.vx,r.vy,r.ph]).flat();
    const a=g3Rig(p,g3Pose(p,500,16)),b=g3Rig(q,g3Pose(q,500,16));
    const gap=k=>side*(b[k+(side>0?'R':'L')][12]-a[k+(side>0?'L':'R')][12]);
    hands=Math.min(hands,gap('hn'));elbows=Math.min(elbows,gap('fa'));shoulders=Math.min(shoulders,gap('ua'));
    if(M.pl.map(r=>[r.x,r.y,r.vx,r.vy,r.ph]).flat().some((v,j)=>v!==before[j]))throw Error('physics drift');
   }
   return [hands,elbows,shoulders]
  })()`);
  assert.ok(results[0]>.16&&results[1]>.11&&results[2]>.23,JSON.stringify(results));
 });
 test('at contact a cut folds the shielding arm and a second opponent constrains the other side',()=>{
  const data=run(`(()=>{
   window.setup(714,75,75,1);
   const p=pl(1,7),q=pl(0,7),r=pl(0,6);M.pl=[p,q,r];M.carrier=p;
   Object.assign(p,{pose:null,walk:0,vx:0,vy:5/105000,x:.5,y:.5,ph:0,cut:-1,drive:-1,g3:null});
   Object.assign(q,{x:.501,y:.5});Object.assign(r,{x:.5-.72/68,y:.5});
   const J=g3Pose(p,500,16);r.pose='slide';
   const single=g3Pose(p,516,16);
   return [J.ab+J.abL,J.ab+J.abR,J.el,J.er,single.tuckL,single.tuckR||0]
  })()`);
  assert.ok(data[0]<.1&&data[1]<.1&&data[2]>1&&data[3]>1&&data[4]>0&&data[5]===0,JSON.stringify(data));
 });
 test('tackles, falls, touches and shots vary with the situation, stay whole, and never touch the match',()=>{
  const r=run(`(()=>{
   window.setup(714,75,75,1);const p=pl(1,7),q=pl(0,7);M.pl=[p,q];const got={};
   const go=(pose,ox,oy,ov,style)=>{const S=new Set();for(let n=0;n<8;n++){Object.assign(p,{x:.5,y:.5,vx:0,vy:5/105000,ph:0,pose:null,g3:{yaw:0,lean:0,roll:0,spd:5},kickTo:style?{x:.5,y:style==='short'?.4:.6,style,hit:105}:null});
     Object.assign(q,{x:.5+ox/68,y:.5+oy/105,vx:0,vy:ov/105000,pose:null});const before=JSON.stringify([p.x,p.y,p.vx,p.vy,q.x,q.y,E2C&&M.e2.ball]);
     g3Pose(p,500,16);Object.assign(p,{pose,pt:0,pd:900,dd:n%2?1:-1});
     for(let i=0;i<=20;i++){p.pt=i*45;const J=g3Pose(p,516+i*45,45),O=g3Rig(p,J);for(const k in O)if(O[k]&&O[k].length===16)for(const v of O[k])if(!Number.isFinite(v))throw Error('NaN '+pose+p.g3.vr+k)}
     if(JSON.stringify([p.x,p.y,p.vx,p.vy,q.x,q.y,E2C&&M.e2.ball])!==before)throw Error('match changed');S.add(p.g3.vr)}return[...S].sort()};
   got.front=go('lunge',.2,1.2,-3);got.beside=go('lunge',.9,.1,5);got.none=go('lunge',20,20,0);
   got.slideFront=go('slide',.2,1.5,-5);got.slideChase=go('slide',.2,1.5,5);got.fall=go('fall',.9,.3,3);got.stagger=go('stagger',.9,.3,3);
   got.trap=go('trap',20,20,0);got.shot=go('kick',20,20,0,'shot');got.toe=go('kick',.1,1.3,0,'shot');got.heel=go('kick',20,20,0,'short');return got})()`);
  for(const k of ['front','beside','none','slideFront','slideChase','fall','stagger','trap','shot'])assert.ok(r[k].length>=2,k+JSON.stringify(r[k]));
  assert.notDeepEqual(r.front,r.beside);assert.notDeepEqual(r.slideFront,r.slideChase);assert.deepEqual(r.toe,['toe']);assert.deepEqual(r.heel,['heel']);
 });
 test('a shot never goes through the keeper: it is saved off him or passes beside him, and a save comes back out clear of his body',()=>{
  const r=run(`(()=>{const R={goal:0,save:0,through:0,back:0,nan:0};
   for(let n=0;n<320;n++){if(n%80===0)window.setup(300+n,75,75,1);const E=M.e2,o=pl(0,9),K=pl(1,0);E.dead=null;E.shot=null;E.kick=null;E.pass=null;E.later=[];E.py=E.px=null;E.mt=10;E.half=1;
    for(const q of M.pl){q.pose=null;q.e.skill=null;q.e.vx=q.e.vy=0;if(q!==o&&q!==K){q.e.x=q.side?3:65;q.e.y=80}}
    const[x,y]=[[34,17],[34,25],[46,12],[37,8]][n%4];Object.assign(o.e,{x,y});Object.assign(E.ball,{x,y:y-.4,z:0,vx:0,vy:0,vz:0,cu:0});E.own=o;E.lt=o;E.lts=0;e2Shape(E,K,0);K.e.x=K.e.tx;K.e.y=K.e.ty;K.e.rush=null;
    /* wide enough to find the corners too: with nobody else back he comes out, and only what is out of his reach goes in */const u=Math.atan2(34-x,y)+(Math.random()-.5)*1.1;e2Act(E,o,{k:'shot',xg:.2,pw:.6,aim:Math.sin(u),aimY:-Math.cos(u)});let sh=null,res=null,hit=0;
    for(let i=0;i<110&&!res;i++){const b={...E.ball};e2Tick(16.67,i*16);if(E.shot)sh=E.shot;const c=E.ball;if(!Number.isFinite(c.x+c.vx+K.e.x+K.e.vx))R.nan++;
     if(sh&&sh.done)res=sh.res;else if(K.pose!=='dive'&&c.z<1.8){const vx=c.x-b.x,vy=c.y-b.y,l=vx*vx+vy*vy||1,t=Math.max(0,Math.min(1,((K.e.x-b.x)*vx+(K.e.y-b.y)*vy)/l));if(Math.hypot(b.x+vx*t-K.e.x,b.y+vy*t-K.e.y)<.3)hit=1}}
    if(res==='goal'){R.goal++;if(hit)R.through++}
    if(res==='save'){R.save++;if(E.own!==K&&!/^(dive|tip|low|reach)$/.test(K.pose||'')&&E.ball.vy<0)R.back++}}
   for(let n=0;n<60;n++){window.setup(700+n,75,75,1);e2Restart('pen',n%2,34,n%2?94:11,pl(n%2,9));for(let i=0;i<420;i++){e2Tick(16.67,i*16);if(!M.pl.every(p=>Number.isFinite(p.e.x+p.e.y))||!Number.isFinite(M.e2.ball.x))R.nan++}}
   return R})()`);
  assert.ok(r.goal>14&&r.save>100,JSON.stringify(r));assert.equal(r.through,0,JSON.stringify(r));assert.equal(r.back,0,JSON.stringify(r));assert.equal(r.nan,0,JSON.stringify(r));
 });
 test('keepers push shots behind for corners and never into their own net, and the computer works its way closer before it shoots',()=>{
  const r=run(`(()=>{const R={save:0,corner:0,own:0,kinds:{}};
   for(let n=0;n<240;n++){if(n%60===0)window.setup(500+n,75,75,1);const E=M.e2,o=pl(0,9),K=pl(1,0);E.dead=null;E.shot=null;E.kick=null;E.pass=null;E.later=[];E.py=E.px=null;E.mt=10;E.half=1;
    for(const q of M.pl){q.pose=null;q.e.skill=null;q.e.vx=q.e.vy=0;if(q!==o&&q!==K){q.e.x=q.side?3:65;q.e.y=80}}
    const[x,y]=[[34,19],[28,18],[41,17]][n%3];Object.assign(o.e,{x,y});Object.assign(E.ball,{x,y:y-.4,z:0,vx:0,vy:0,vz:0,cu:0});E.own=o;E.lt=o;E.lts=0;e2Shape(E,K,0);K.e.x=34;K.e.y=2.4;K.e.rush=null;const D=pl(1,3);D.e.x=30;D.e.y=6;
    const u=Math.atan2(34-x,y)+(n%2?1:-1)*(.12+Math.random()*.1);e2Act(E,o,{k:'shot',xg:.2,pw:.55,aim:Math.sin(u),aimY:-Math.cos(u)});let sh=null,sv=0,g=M.g[0];
    for(let i=0;i<260;i++){e2Tick(16.67,i*16);if(E.shot){if(!sh){D.e.x=65;D.e.y=80}sh=E.shot;o.e.x=5;o.e.y=80;o.e.rob=1e9}if(sh&&sh.done&&sh.res==='save'&&!sv){sv=1;R.save++}if(E.dead)break}o.e.rob=0;
    if(sv){const k=E.dead?E.dead.nk||E.dead.k:'-';R.kinds[k]=(R.kinds[k]||0)+1;if(k==='corner')R.corner++;if(M.g[0]>g)R.own++}}
   const far=[],near=[];window.setup(900,80,80,1);const E=M.e2,o=pl(0,9);E.own=o;for(const q of M.pl)if(q!==o&&q.side&&q.slot){q.e.x=6;q.e.y=60}
   for(const[y,L]of[[29,far],[12,near]])for(let n=0;n<60;n++){o.e.x=34;o.e.y=y;L.push(e2Decide(E,o).k==='shot'?1:0)}
   R.far=far.reduce((a,b)=>a+b,0)/60;R.near=near.reduce((a,b)=>a+b,0)/60;return R})()`);
  assert.ok(r.save>50&&r.corner/r.save>.15,JSON.stringify(r));assert.equal(r.own,0,JSON.stringify(r));assert.ok(r.far<.2&&r.near>.8,JSON.stringify(r));console.log(JSON.stringify(r));
 });
 test('no movement ever throws a player about: upright men stay upright, with and without the recordings',()=>{
  const f=readFileSync(movesPath);
  const r=run(`(()=>{const B=Uint8Array.from(${JSON.stringify([...f])}).buffer,bad=[],seen={};window.setup(820,75,75,1);
   for(const lib of[1,0]){if(lib)mvParse(B);else MVLIB=null;
    for(const slot of[0,7])for(const pose of['ready','spread','hold','punch','tip','catchHigh','scoop','lunge','stagger','barge','trap','chest','thigh','kick','clap','appeal','rue','dejected','cheer','body','skill','drag','fist'])for(const vr of pose==='lunge'?[0,1,2,3,4]:pose==='stagger'?[0,1,2,3]:[0])for(const sp of[0,4])for(const z of[0,.4])for(const side of[-1,1]){
     window.__vr=vr;const p=pl(1,slot);Object.assign(p,{x:.5,y:.4,vx:0,vy:sp/105000,pose:null,g3:null,dd:side,kickTo:pose==='kick'?{x:.5,y:.6,style:side>0?'power':'short',hit:105}:null});M.ball.z=z;let t=1000;
     const step=()=>{p.y+=p.vy*16;M.ball.x=.5+side*.012;M.ball.y=p.y+.008;t+=16;const J=g3Pose(p,t,16),O=g3Rig(p,J),h=O.head[13]-O.shorts[13];if(J.mv)seen[J.mv.key]=1;
      if(!(h>(pose==='scoop'&&lib?-.2:.30))||!(Math.abs(J.lean)<1.4)||!(Math.abs(J.drop)<.9)||!(O.shorts[13]<2.1))bad.push([lib,slot,pose,vr,sp,side,p.pt|0,h.toFixed(2),J.lean.toFixed(2),J.drop.toFixed(2)].join(' '))};
     for(let i=0;i<14;i++)step();p.pose=pose;p.pt=0;p.pd=pose==='kick'?340:700;for(;p.pt<p.pd;p.pt+=16)step();p.pose=null;for(let i=0;i<14;i++)step()}}
   window.__vr=null;MVLIB=null;return{bad:bad.slice(0,12),n:bad.length,seen:Object.keys(seen)}})()`);
  assert.equal(r.n,0,JSON.stringify(r.bad));for(const k of['tk0','tk1','tk2','tk4','gkr','gkpunch','gktip','gkspread'])assert.ok(r.seen.includes(k),k+' '+r.seen);
 });
 test('ground recovery carries knee bend into the next step and clears on a replay cut',()=>{
  const [first,end,cut]=run(`(()=>{
   window.setup(714,75,75,1);
   const p=pl(1,7);M.pl=[p];M.carrier=null;
   Object.assign(p,{vx:0,vy:0,walk:0,ph:0,x:.5,y:.5});
   setPose(p,'slide',920,1);p.pt=910;g3Pose(p,1000,10);
   p.pose=null;const first=g3Pose(p,1010,10).drop;
   for(let i=1;i<=24;i++)g3Pose(p,1010+i*10,10);
   const end=p.g3.rise;
   setPose(p,'fall',920,1);p.pt=910;g3Pose(p,1260,10);
   p.pose=null;M.rep={rate:.28};g3Pose(p,1270,10);
   return [first,end,p.g3.rise]
  })()`);
  assert.ok(first>.075&&end===0&&cut===0);
 });
 test('balance recovers when stationary and is unaffected by repeated render passes',()=>{
  const [first,second,rest]=run(`(()=>{
   window.setup(712,75,75,8);
   const p=pl(1,7);p.drive=-1;p.cut=.8;p.pose=null;
   const before=[p.drive,p.cut,p.ph,p.bumpX,p.bumpY];
   for(let i=0;i<8;i++)g3Pose(p,16*i,16);
   const after=[p.drive,p.cut,p.ph,p.bumpX,p.bumpY];
   for(let i=0;i<60;i++)e2Balance(p,0,0,0,0,0,1/60,false,1-Math.exp(-.2));
   return [before,after,[p.drive,p.cut]];
  })()`);
  assert.deepEqual(first,second);
  assert.ok(rest.every(v=>Math.abs(v)<.00001));
 });
 test('sprinting lengthens touches while pressure and higher DRI shorten them',()=>{
  const [jog,fast,elite,tight]=run(`(()=>{
   window.setup(714,75,75,1);
   const p=pl(1,7);Object.assign(p.e,{x:34,y:50});
   for(const q of M.pl)if(q.side!==p.side)q.e.x=1;
   const control=(d,v)=>e2Control(p,d,v,0,1);
   const open=[control(55,3),control(55,7),control(90,7)];
   Object.assign(pl(0,7).e,{x:35,y:50});
   return [...open,control(90,7)]
  })()`);
  assert.ok(fast.lead>jog.lead && fast.lead>elite.lead && elite.lead>tight.lead);
  assert.ok(tight.interval<elite.interval && elite.interval<fast.interval && tight.away<0);
 });
 test('a touch has a cooldown and losing possession cancels a sole drag',()=>{
  const [tap,fade,time,skill,pose]=run(`(()=>{
   window.setup(714,75,75,1);
   const p=pl(1,7),E=M.e2;E.own=p;E.t=1;
   Object.assign(p.e,{x:34,y:50,vx:0,vy:4,dd:[0,1]});
   Object.assign(E.ball,{x:34,y:50.4,z:0,vz:0,vx:0,vy:4});
   /* the plan of the touch (Dribbling.mjs) took the place of e2Carry: step on until the boot is there, then three steps more */
   const go=()=>{E.t+=1/60;p.e.x+=p.e.vx/60;p.e.y+=p.e.vy/60;p.ph+=.2;p.tap=0;e2Dribble(E,1/60);e2Ball(E,1/60)};
   p.e.tapAt=null;for(let i=0;i<40&&p.e.tapAt==null;i++)go();const first=p.tap,at=p.e.tapAt;go();go();go();
   const fade=p.tap,time=p.e.tapAt===at?1:0;p.e.skill={k:'drag'};p.pose='drag';E.own=pl(0,7);
   e2Move(E,1/60);
   return [first,fade,time,p.e.skill,p.pose]
  })()`);
  assert.ok(Math.abs(tap)===1 && fade/tap>0 && fade/tap<1);
  assert.deepEqual([time,skill,pose],[1,null,null]);
 });
 test('the selected boot tracks the ball and releases it outside reach',()=>{
  const values=run(`(()=>{
   window.setup(714,75,75,1);
   const p=pl(1,7);M.carrier=p;
   /* which boot, and where, comes from the plan of the touch: the drawing no longer guesses it from the step, and out of reach there is no plan */Object.assign(p,{pose:null,walk:0,vx:0,vy:4/105000,x:.5,y:.5,ph:1,surf:2,tcx:0,tcy:.45,tcn:0});
   return [null,'drag','body','stepover','stepover',null].map((pose,i)=>{
    Object.assign(p,{pose,pt:i===4?360:120,pd:480,dd:1,g3:null,tap:i===5?0:1});
    Object.assign(M.ball,{x:.5,y:.5+(i===5?1.2:.45)/105,z:0});
    const J=g3Pose(p,500,16),O=g3Rig(p,J);
    if(![...O.ftR,...O.ftL].every(Number.isFinite))throw Error('invalid foot');
    return (J.touch||J.carry)?.foot||0;
   })
  })()`);
  assert.deepEqual(values,[1,1,1,1,-1,0]);
 });
 test('shoulder contact shares closing speed by strength without killing forward momentum',()=>{
  const [gap,a,b,ay,by,light,heavy,recovery]=run(`(()=>{
   window.setup(714,75,75,1);
   const p=pl(1,7),q=pl(0,7),E=M.e2;
   M.pl=[p,q];E.dead=null;
   for(const r of M.pl)Object.assign(r.e,{x:30,y:50,vy:5,loadX:0,loadY:0});
   Object.assign(p.e,{vx:4,resistance:.8});
   Object.assign(q.e,{vx:-2,resistance:1.2,x:30.6});
   e2Contacts(E,1/60);
   const first=[q.e.x-p.e.x,p.e.vx,q.e.vx,p.e.vy,q.e.vy,p.bumpX,q.bumpX];
   q.e.x+=2;
   for(let i=0;i<60;i++)e2Contacts(E,1/60);
   return [...first,p.bumpX]
  })()`);
  assert.ok(Math.abs(gap-.72)<1e-8 && Math.abs(a-.4)<1e-8 && Math.abs(a-b)<1e-8);
  assert.deepEqual([ay,by],[5,5]);
  assert.ok(-light>heavy && heavy>0 && Math.abs(recovery)<.001);
 });
 test('exact overlaps separate, slides can reach closer and separating players keep their speed',()=>{
  const values=run(`(()=>{
   window.setup(17,75,75,1);
   const p=pl(1,7),q=pl(0,7);
   for(const r of [p,q])Object.assign(r.e,{x:0,y:0,vx:0,vy:0,resistance:1});
   q.pose='slide';e2Contact(p,q);
   const slide=q.e.x-p.e.x;
   q.pose=null;p.e.vx=-3;q.e.vx=2;e2Contact(p,q);
   return [slide,q.e.x-p.e.x,p.e.vx,q.e.vx]
  })()`);
  assert.deepEqual(values,[.46,.72,-3,2]);
 });
 test('tackling leg and shoulder reaction mirror when the player turns around',()=>{
  const [a,b]=run(`(()=>{
   window.setup(19,75,75,1);
   const p=pl(1,7),q=pl(0,7);
   Object.assign(p.e,{x:20,y:30,vx:0});Object.assign(q.e,{x:21,y:30});
   return [1,-1].map(sign=>{
    p.e.vy=sign*3;
    const J={yaw:sign>0?0:Math.PI,roll:0,lean:0,tw:0,drop:0,lift:0,ab:0,abL:0,abR:0,el:0,er:0,hp:0};
    g3Contact({bumpX:.5},J);
    return [e2TackleSide(p,q),J.roll,J.abL-J.abR,J.drop];
   })
  })()`);
  assert.ok(a[0]===-b[0] && a[1]===-b[1] && a[2]===-b[2] && a[3]===b[3] && a[3]>0);
 });
 test('a resolved challenge cannot be replaced by a delayed feint or a second ball win',()=>{
  assert.equal(run(`(()=>{
   window.setup(714,75,75,1);
   const p=pl(1,7),D=pl(0,7),E=M.e2;E.dead=null;E.own=p;E.t=4;
   for(const pose of ['slide','fall','lunge','stagger',null])for(const ok of [true,false]){
    Object.assign(D,{pose,pt:330,pd:920,dd:1});D.e.beat=pose?0:.3;
    p.e.skill={D,t:3.55,ok,side:1};
    e2SkillRes(E,p);
    if(E.own!==p||p.e.skill||D.pose!==pose||D.pt!==330||D.pd!==920)return false;
   }
   return true
  })()`),true);
 });
 test('keeper dives land and rise continuously in both directions at either end',()=>{
  const results=run(`(()=>{
   window.setup(714,75,75,1);
   const out=[];
   for(const z of [.62,.05])for(const team of [0,1])for(const dd of [-1,1]){/* a high ball, then one along the ground */
    const p=pl(team,0);M.ball.x=.5;M.ball.y=.52;M.ball.z=z;
    Object.assign(p,{vx:0,vy:0,walk:0,ph:0,x:.5,y:.5,g3:null});
    setPose(p,'dive',800,dd);
    let prev=0,jump=0,low=9,air=0,reach=0;
    for(let i=0;i<=100;i++){
     p.pt=8*i;
     if(i===100)p.pose=null;
     const O=g3Rig(p,g3Pose(p,1000+8*i,8)),h=O.head[13];
     if(i)jump=Math.max(jump,Math.abs(h-prev));
     if(i===45)reach=(O.head[12]-34)*dd;
     air=Math.max(air,Math.min(O.ftL[13],O.ftR[13]));
     prev=h;low=Math.min(low,h);
    }
    out.push([low,prev,jump,air,reach]);
   }
   return out
  })()`);
  assert.equal(results.length,8);
  for(const [i,[low,end,jump,air,reach]] of results.entries()){
   assert.ok(low<.9&&end>upright&&jump<(i<4?.19:.24)&&(i<4?air>.4:air<.3)&&reach>1.5,JSON.stringify(results));
  }
 });
 test('the net reacts at impact, scales with shot speed, pins seams and resets',()=>{
  const results=run(`(()=>{
   window.setup(715,75,75,1);
   const E=M.e2,out=[],g={gl:{bindBuffer(){},bufferSubData(){}}};
   for(const s of [0,1]){
    const gz=s*105,sign=s?1:-1,b=gz+sign*2.1,P=[];
    for(const y of [2,1,0])for(const x of [30.34,34,37.66])P.push(x,y,b);
    const n={gz,s:sign,b,BG:{p:P},nx:2,ny:2,back:{}};
    E.dead={k:'goal'};E.gnet={s,power:1,hit:false};M.net=null;
    Object.assign(E.ball,{x:34,y:gz+sign,z:.83});
    e2Lines(E);if(M.net)throw Error('early');
    E.ball.y=gz+sign*2;e2Lines(E);
    M.net.t=90;g3NetBulge(g,n);const hard=sign*(P[14]-b);
    M.net.power=.5;g3NetBulge(g,n);const soft=sign*(P[14]-b);
    const pinned=P.every((v,i)=>i%3!==2||i===14||v===b);
    M.net=null;g3NetBulge(g,n);
    out.push([hard,soft,pinned,P[14]===b]);
   }
   return out
  })()`);
  for(const [hard,soft,pinned,reset] of results)assert.ok(hard>.6&&Math.abs(hard-2*soft)<1e-6&&pinned&&reset);
 });
 test('a hard turn loads the planted leg and reduces flight on both sides',()=>{
  const results=run(`(()=>{
   window.setup(714,75,75,1);
   const p=pl(1,7);M.carrier=p;
   Object.assign(p,{vx:0,vy:6/105000,walk:0,pose:null,drive:0});
   return [0,-1,1].map(cut=>{
    p.cut=cut;p.ph=0;p.g3=null;
    const planted=g3Pose(p,500,16);
    p.ph=Math.PI/2;
    return [planted.drop,g3Pose(p,516,16).lift];
   })
  })()`);
  for(const [drop,lift] of results.slice(1)){
   assert.ok(drop>results[0][0]+.08&&lift<results[0][1]*.6);
  }
 });
 test('sliding defenders stay low on the supporting boot and forearm on both sides',()=>{
  const results=run(`(()=>{
   window.setup(714,75,75,1);
   const p=pl(1,7),out=[];window.__vr=0; // the one on the side
   for(const side of [-1,1])for(const speed of [0,5]){
    Object.assign(p,{vx:0,vy:speed/105000,walk:0,ph:1.6,x:.5,y:.5,g3:null});
    setPose(p,'slide',920,side);
    for(const pt of [230,300,365]){
     p.pt=pt;
     const O=g3Rig(p,g3Pose(p,pt,16)),suffix=side>0?'L':'R';
     out.push([O.shorts[13],O['ft'+suffix][13],O['fa'+suffix][13]]);
    }
   }
   window.__vr=null;return out
  })()`);
  for(const [hip,boot,arm] of results)assert.ok(hip<.33&&boot<.13&&arm<.19,JSON.stringify(results));
 });
 test('keeper gathers below the face, releases a short throw and leaves back passes at the feet',()=>{
  const result=run(`(()=>{
   window.setup(714,75,75,1);
   const E=M.e2,p=pl(1,0),out=[],pick=e2SetPass;
   try{
    e2Restart('gkh',1,p.e.x,p.e.y,p);
    e2Sync(E);
    const sample=t=>{
     p.pt=t;const O=g3Rig(p,g3Pose(p,t,16));
     return [O.hnL[13],O.head[13],Math.hypot(...[12,13,14].map(i=>O.hnL[i]-O.hnR[i])),p._hb]
    };
    out.push(sample(150),sample(980));
    e2SetPass=()=>({k:'pass',d:15,tx:p.e.x,ty:p.e.y+15,to:pl(1,3)});
    E.dead.t=1;e2Dead(E,1/60);e2Sync(E);
    out.push(p.pose,E.kick.throw,sample(p.kickTo.hit-1));
    M.carrier=null;out.push(sample(p.kickTo.hit+1)[3]);
    p.pose=null;M.carrier=p;out.push(sample(0)[3]);
    return out;
   }finally{e2SetPass=pick}
  })()`);
  for(const [hand,head,width,held] of result.slice(0,2)){
   assert.ok(held&&hand<head-.4&&hand>1.1&&width>.25&&width<.42,JSON.stringify(result));
  }
  assert.equal(result[2],'throw');assert.equal(result[3],1);
  assert.ok(result[4][0]>upright&&result[4][3]);
  assert.equal(result[5],false);assert.equal(result[6],false);
 });
 test('slides and falls keep a support point and rise smoothly on both sides',()=>{
  const results=run(`(()=>{
   window.setup(714,75,75,1);
   const p=pl(1,7),out=[];M.carrier=null;
   Object.assign(p,{vx:0,vy:0,walk:0,ph:0,x:.5,y:.5});
   for(const [pose,vr,max] of [['slide',0,.9],['slide',1,1.6],['slide',2,2.0],['slide',3,1.6],['fall','trip',.9]])for(const side of [-1,1]){
    window.__vr=vr;p.g3=null;
    setPose(p,pose,1000,side);
    let low=9,error=0,prev=0,jump=0;
    for(let i=0;i<=100;i++){
     p.pt=10*i;
     const O=g3Rig(p,g3Pose(p,1000+10*i,10)),h=O.head[13];
     const floor=Math.min(...['ftL','ftR','hnL','hnR','shL','shR','faL','faR'].map(k=>O[k][13]));
     error=Math.max(error,Math.abs(floor-.055));
     if(i)jump=Math.max(jump,Math.abs(h-prev));
     prev=h;low=Math.min(low,h);
    }
    out.push([low,prev,error,jump,max]);
   }
   window.__vr=null;return out
  })()`);
  for(const [low,end,error,jump,max] of results){
   assert.ok(low<max&&end>upright&&error<.001&&jump<.16,JSON.stringify(results));
  }
 });
 test('a high pass triggers anticipation, a single header and bent knees on landing',()=>{
  const values=run(`(()=>{
   window.setup(714,75,75,1);
   const p=pl(1,7),E=M.e2,b=E.ball;E.own=null;E.dead=null;E.lt=null;E.shot=null;E.t=2;E.tid=1;
   Object.assign(p.e,{x:34,y:50,vx:0,vy:0});p.pose=null;/* a man on him, or he would take it down */Object.assign(pl(0,5).e,{x:35.4,y:50.8});
   Object.assign(b,{x:34,y:46.85,z:2.55,vx:0,vy:10,vz:1});
   e2AirSee(E,p,1/60);const pose=p.pose;
   p.pt=290;const up=g3Pose(p,1000,16).lift;
   /* he heads it at the nearest point, half a metre in front of his feet, no longer as soon as it is within reach */b.y=49.5;e2Loose(E,1/60);
   const pt=p.pt,id=E.tid,contact=p.e.hd===id;
   e2Loose(E,1/60);
   p.pt=570;const land=g3Pose(p,1280,16);
   return [pose,up,pt,contact,id===E.tid,land.drop,land.lift]
  })()`);
  const [pose,up,pt,contact,once,drop,lift]=values;
  assert.ok(pose==='header'&&up>.35&&pt>=300&&contact&&once&&drop>.15&&lift===0,JSON.stringify(values));
 });
 test('broadcast look-ahead eases through possession changes and resets for replay',()=>{
  const [before,after,later,replay]=run(`(()=>{
   window.setup(71,75,75,1);M.preIntro=0;M.e2.dead=null;
   M.geo={W:390,H:580};M.cam={x:34,y:52.5,k:14};M.ball={x:.5,y:.5,z:0};
   M.carrier=pl(1,7);for(let i=0;i<60;i++)camStep(16);
   const before=M.cam.leadY;M.carrier=pl(0,7);camStep(16);const after=M.cam.leadY;
   for(let i=0;i<60;i++)camStep(16);const later=M.cam.leadY;
   M.rep={};camStep(16);return [before,after,later,M.cam.leadY]
  })()`);
  assert.ok(before>2.9&&after>2&&after<before&&later< -2.9&&replay===0);
 });
 test('card identities keep their build and haircut across teams, slots and substitutions',()=>{
  const results=run(`(()=>{
   window.setup(714,75,75,1);
   const p=pl(1,7),q=pl(0,4),types=new Set();
   q.id=p.id;q.lk=p.lk;
   const look=JSON.stringify(p.lk),a=g3Build(p),b=g3Build(q);
   const same=JSON.stringify(a)===JSON.stringify(b)&&a===g3Build(p);
   const unchanged=look===JSON.stringify(p.lk);
   const style=hairOf({id:p.id,look:{...p.lk}})===a.style;
   for(let id=0;id<100;id++){
    q.id=id;q.lk=P[id].look;const shape=g3Build(q);
    if(shape.id!==id)return [];
    types.add(shape.width);
   }
   return [same,unchanged,style,types.size]
  })()`);
  assert.deepEqual(results,[true,true,true,5]);
 });



 test('match motion asset stays within the NG14 uncompressed size budget',()=>{
  const bytes=readFileSync(movesPath).length;
  assert.ok(bytes<=403*1024,movesPath.pathname+' '+bytes+' bytes');
 });
 test('recorded movement: every frame is a valid turn, feet reach the grass and nothing jumps between frames',()=>{
  const f=readFileSync(movesPath);
  const r=JSON.parse(run(`(()=>{const s='${f.toString('base64')}',b=Uint8Array.from(atob(s),c=>c.charCodeAt(0));const h=mvParse(b.buffer);let bad=0;
   for(const k in h.clips){const c=h.clips[k];for(let i=0;i<c.n;i++)for(let j=0;j<15;j++){const o=(c.o+i)*62+j*4,l=Math.hypot(h.d[o],h.d[o+1],h.d[o+2],h.d[o+3])/32767;if(Math.abs(l-1)>.01)bad++}}
   window.setup(716,75,75,1);const out={bad,names:Object.keys(h.clips),nan:0,low:9,jump:0};
   for(const [pose,v] of [[null,0],[null,1.5],[null,4],[null,8],['kick',4],['fall',3],['header',2],['slide',6],['dive',0],['cheer',5]]){const p=pl(1,7);p.g3=null;p.pose=pose;p.pt=0;p.pd=pose==='kick'?300:900;p.dd=1;let last=null;
    for(let i=0;i<60;i++){const t=1000+i*16;p.vx=v/68000;p.vy=0;p.x+=p.vx*16;p.pt+=16;if(p.pt>=p.pd)p.pose=null;const J=g3Pose(p,t,16),O=g3Rig(p,J);for(const k in O)for(const q of O[k])if(!Number.isFinite(q))out.nan++;
     const y=Math.min(O.ftL[13],O.ftR[13]);if(i>20&&!pose)out.low=Math.min(out.low,y);const H=[O.head[12]-p.x*68,O.head[13],O.head[14]-p.y*105];if(last&&i>2)out.jump=Math.max(out.jump,Math.hypot(H[0]-last[0],H[1]-last[1],H[2]-last[2]));last=H}}
   MVLIB=null;return JSON.stringify(out)})()`));
  assert.equal(r.bad,0);assert.equal(r.nan,0);for(const k of['idle','alert','walk','jog','run','fast','back','side','drive','power','pass','loft','jump','fall','back2'])assert.ok(r.names.includes(k),k);
  assert.ok(r.low>.03&&r.low<.12,'feet '+r.low);assert.ok(r.jump<.45,'head jump '+r.jump);
 });
 test('hips oppose the shoulders and recovery blending never leaks across replay cuts',()=>{
  const [hip,tw,first,finished,replayed]=run(`(()=>{
   window.setup(715,75,75,1);
   const p=pl(1,7);M.carrier=p;
   Object.assign(p,{pose:null,walk:0,vx:0,vy:6/105000,ph:Math.PI/2,drive:0,cut:0});
   for(const q of M.pl)if(q.side!==p.side)q.x=2;
   const J=g3Pose(p,500,16);
   const pose=v=>Object.fromEntries(G3UPPER.map(k=>[k,v])),st={};
   p.pose='slide';g3Recover(st,pose(0),p,16,500,false);
   p.pose=null;let a=pose(1);g3Recover(st,a,p,16,516,false);
   let b=pose(1);g3Recover(st,b,p,130,646,false);
   p.pose='fall';g3Recover(st,pose(0),p,16,662,false);
   p.pose=null;let c=pose(1);g3Recover(st,c,p,16,678,true);
   return [J.hipYaw,J.tw,a.lean,b.lean,c.lean]
  })()`);
  assert.ok(hip*tw<0&&first>0&&first<.1&&finished===1&&replayed===1);
 });
 test('no clock debt during team panel, half time or replay',()=>{
  run('window.setup(9,75,75,8);M.paused=1;e2Tick(8000);M.paused=0;e2Half(M.e2);e2Tick(2000)');
  assert.equal(run('M.e2.t'),0);
  run('e2Resume();M.e2.rep={};const oldReplay=e2Replay;e2Replay=()=>{};e2Tick(2000);e2Replay=oldReplay;M.e2.rep=null;e2Tick(1000/60)');
  assert.equal(run('Math.round(M.e2.t*60)'),run('Math.floor(8*E2C.SPD+1e-9)'));
  run('e2Tick(10000)');
  assert.ok(run('M.e2.t<1.31'));
 });
 test('live statistics start neutral, include partial minutes and exclude dead time',()=>{
  run('window.setup(11,75,75,1);e2Tick(50)');
  assert.deepEqual(run('mStats(M)[0].slice(1,3)'),[50,50]);
  assert.deepEqual(run('mStats(M)[4].slice(1,3)'),[0,0]);
  assert.deepEqual(run('M.posC'),[0,0]);
  run('M.posC=[3,1];M.e2.poss=[3,1];e2Minute(M.e2);M.posC[1]++');
  assert.deepEqual(run('mStats(M)[0].slice(1,3)'),[60,40]);
 });
 test('a card and follow-up attempts do not count a restart twice',()=>{
  run(`window.setup(17,75,75,1);
   M.fo[1]++;cardEv(M,1,7,false);M.co[0]++;
   for(const sp of ['fk','pen','corner'])applyEv(M,{k:'chance',side:0,sh:9,as:null,res:'miss',sp,xg:.1})`);
  assert.deepEqual(run('[M.fo[1],M.co[0],M.cards[1],M.sh[0]]'),[1,1,1,3]);
 });
 test('fast mode avoids recording unusable replay frames and resumes at 2x',()=>{
  run('window.setup(10,75,75,8);M.g3={rdy:1};M.rec=[];M.last=100;loop(120);M.speed=2;loop(140)');
  assert.deepEqual(run('M.rec.map(f=>f.t)'),[140]);
 });
}
if(!count){
 test('wide attacks have separate near-post and pull-back runs on either flank',()=>{
  for(const side of [0,1])for(const wing of [-1,1]){
   const lanes=run(`(()=>{
    window.setup(24,75,75,1);
    const s=${side},w=${wing},gy=e2gy(s),dir=e2dir(s),E=M.e2;
    E.dead=null;
    const o=E.own=pl(s,10);
    o.e.x=34+w*24;o.e.y=gy-dir*6;
    for(const p of e2Team(s))if(p!==o)p.e.y=gy-dir*50;
    for(const slot of [7,8,9]){
     const p=pl(s,slot);
     Object.assign(p.e,{role:'ATT',x:34,y:gy-dir*(slot===9?10:17)});
    }
    pl(s,7).pose='fall';pl(s,8).gone=1;
    e2BoxRuns(E,o);
    if(pl(s,7).e.role2||pl(s,8).e.role2)return [];
    pl(s,8).gone=0;
    e2Targets(E);
    return ['near','cutback'].map(role=>{
     const p=e2Team(s).find(p=>p.e.role2===role);
     return [(p.e.tx-34)*w,(gy-p.e.ty)*dir,p.e.run]
    })
   })()`);
   assert.deepEqual(lanes,[[4,7,1],[-3,13,1]]);
  }
 });
 test('a parry must actually cross the line outside the post for a corner',()=>{
  for(const gy of [0,105])for(const wing of [-1,1]){
   const result=run(`(()=>{
    window.setup(18,75,75,1);
    const E=M.e2,b=E.ball;
    E.dead=null;E.lts=${gy===0?1:0};
    Object.assign(b,{x:34,y:${gy===0?1:104},z:1,vz:0});
    e2Parry(b,${gy},${wing});
    e2Lines(E);
    if(E.dead||M.co.some(Boolean))return [];
    for(let i=0;i<60&&!E.dead;i++){e2Ball(E,1/60);e2Lines(E)}
    return [E.dead?.nk,...M.co,...M.g]
   })()`);
   assert.deepEqual(result,['corner',+(gy===0),+(gy===105),0,0]);
  }
 });
}
if(!count){
 test('style changes immediately reweight safe outlets for both teams',()=>{
  for(const s of [0,1]){
   const scores=run(`(()=>{
    window.setup(23,75,75,1);
    const s=${s},E=M.e2,o=pl(s,6),q=pl(s,9);
    q.f='433';o.e.x=34;o.e.y=52;
    const pass=(style,x,d)=>{
     M.tc[s].s=style;
     return e2PassBias(E,o,q,'g',x,52+d*e2dir(s),d,.85)
    };
    return [pass('bal',34,10),pass('poss',34,10),pass('poss',34,32),
     pass('wing',59,8),pass('wing',34,8),pass('long',34,32),pass('long',34,9)]
   })()`);
   assert.equal(scores[0],0);
   assert.ok(scores[1]>0&&scores[2]<0&&scores[3]>scores[4]&&scores[5]>scores[6]);
  }
 });
 test('counter window starts on control even if a tackle already changed last touch',()=>{
  run(`window.setup(26,75,75,1);
   M.e2.dead=null;M.e2.t=10;M.e2.lts=1;e2Gain(M.e2,pl(1,6),0)`);
  assert.ok(run('e2Break(M.e2,1)&&!e2Break(M.e2,0)'));
  run('M.e2.t=14;e2Gain(M.e2,pl(1,7),0);M.e2.t=16');
  assert.equal(run('e2Break(M.e2,1)'),false);
  run("e2Gain(M.e2,pl(0,7),0);e2Restart('throw',0,1,55)");
  assert.equal(run('e2Break(M.e2,0)'),false);
 });
 test('wide slots use both flanks in every formation and defensive lines narrow',()=>{
  for(const f of ['433','442','4231','352']){
   const targets=run(`(()=>{
    window.setup(33,75,75,1);
    const E=M.e2,t=M.tc[0],f='${f}';
    E.own=null;E.ball.x=34;
    const target=(slot,att)=>{
     const p=pl(0,slot);p.f=f;e2Shape(E,p,att);return p.e.tx
    };
    t.s='wing';t.m='bal';
    const wings=FORM[f].flatMap((sl,i)=>/^[LR][WM]$/.test(sl.p)?[target(i,true)]:[]);
    const normal=target(1,false);t.m='def';
    return [...wings,normal,target(1,false)]
   })()`);
   assert.deepEqual(targets.slice(0,2),[5,63]);
   assert.ok(targets[3]>targets[2]);
  }
 });
 test('swapping positions updates roles and clears the old run',()=>{
  run("window.setup(28,75,75,1);pl(0,1).e.mv={k:'behind'};swapSlots(M,0,1,10)");
  assert.deepEqual(run('[pl(0,1).e.role,pl(0,10).e.role,pl(0,10).e.mv]'),['DEF','ATT',null]);
 });
}
if(!count){
 test('camera keeps ground and lofted passes in frame in both renderers',()=>{
  const misses=run(`(()=>{
   window.setup(24,75,75,1);M.preIntro=0;M.e2.dead=null;
   const bad=[];
   for(const [W,H] of [[320,460],[390,580],[800,380],[1024,768]])
   for(const webgl of [false,true])for(const speed of [1,2,4,8]){
    M.geo={W,H};M.cam={x:34,y:52.5,k:Math.min(W/27.5,H/36.5)};
    M.g3=webgl?{}:null;M.speed=speed;
    for(const dir of [-1,1])for(let i=0;i<=60;i++){
     const u=dir===1?i/60:1-i/60;
     M.ball={x:.01+.98*u,y:.99-.98*u,z:Math.sin(u*Math.PI)*2.5};
     Object.assign(M.e2.ball,{vx:dir*16,vy:-dir*25});
     camStep(16);if(webgl)g3Cam(M.g3,i*16);
     const pt=P2(M.ball.x,M.ball.y,M.ball.z*3.2);
     if(!(pt.X>4&&pt.X<W-4&&pt.Y>4&&pt.Y<H-4))bad.push([W,H,webgl,speed,i,pt]);
    }
   }
   return bad.slice(0,2)
  })()`);
  assert.deepEqual(misses,[]);
 });
 test('recorded strides follow motion and 3D rendering does not advance them',()=>{
  const [a,b,c,d]=run(`(()=>{
   window.setup(45,75,75,1);const p=pl(0,6);
   Object.assign(p.e,{vx:5,vy:0,tx:60,ty:50});p.pose=null;
   const a=p.ph;e2Move(M.e2,1/60);e2Sync(M.e2);const b=p.ph;
   g3Pose(p,100,16);g3Pose(p,116,16);return [a,b,p.ph,p.g3.ph]
  })()`);
  assert.ok(b>a);assert.equal(c,b);assert.equal(d,b);
 });
 test('boot reaches forward at release with mirrored strikes and a stable pivot',()=>{
  const results=run(`(()=>{
   window.setup(144,75,75,1);
   const p=pl(1,6),E=M.e2;
   Object.assign(p,{vx:0,vy:0,ph:0,pose:null});
   const list=[];
   for(const action of [{k:'pass',d:6},{k:'pass',d:25},{k:'pass',mode:'l'},{k:'pass',cross:1},{k:'shot'},{k:'clear'}]){
    e2Act(E,p,{...action,tx:p.e.x,ty:p.e.y+8});
    const style=p.kickTo.style,hit=p.kickTo.hit;
    for(const side of [1,-1]){
     Object.assign(p,{dd:side,g3:null,kickTo:{...p.kickTo,ft:side,x:p.x,y:p.y+.1}});/* the foot is chosen by where the ball lies now, so the test names the one it wants */
     const frames=[0,hit*.5,hit,hit+90,p.pd].map(pt=>{
      p.pt=pt;
      const J=g3Pose(p,pt,16),O=g3Rig(p,J);
      const boot=side>0?O.ftR:O.ftL,pivot=side>0?O.ftL:O.ftR;
      return [boot[14]-p.y*105,boot[13],pivot[12],pivot[13],pivot[14],J.tw,J.plantWeight]
     });
     list.push({style,hit,frames})
    }
   }
   return list
  })()`);
  const styles=[...new Set(results.map(r=>r.style))];
  assert.deepEqual(styles.filter(s=>!['shot','placed','power'].includes(s)),['short','driven','loft','cross','clear']);
  assert.ok(['shot','placed','power'].includes(results[8].style));
  for(const {hit,frames} of results){
   const [start,back,contact,finish,end]=frames;
   assert.ok(hit>=95&&hit<=220,String(hit));
   assert.ok(back[0]<0 && contact[0]>.16 && contact[1]>.05 && contact[1]<.14);
   assert.ok(Math.hypot(...contact.slice(2,5).map((v,i)=>v-finish[i+2]))<.002);
   assert.equal(start[6],0);assert.equal(end[6],0);
   assert.ok(frames.flat().every(Number.isFinite));
  }
  assert.ok(results[8].frames[3][1]>results[0].frames[3][1]+.25);
 });
 test('first touch steers the ball away from a close opponent',()=>{
  const r=run(`(()=>{
   const out=[];
   for(const side of [1,-1]){
    window.setup(321,80,80,1);
    const E=M.e2,p=pl(0,9),q=pl(1,4);
    Object.assign(p.e,{x:34,y:60,vx:0,vy:-3});Object.assign(q.e,{x:34+side*1.6,y:59.5,vx:0,vy:0});
    for(const o of e2Team(1))if(o!==q)Object.assign(o.e,{x:5,y:5});
    Object.assign(E.ball,{x:34,y:60.4,z:0,vx:0,vy:-9,vz:0});E.shot=null;E.pass=null;
    e2Gain(E,p,false);out.push([E.ball.vx*side,E.ball.vy,p.e.dd[0]*side])
   }
   return out
  })()`);
  for(const [awayX,vy,dd] of r){assert.ok(awayX<0,JSON.stringify(r));assert.ok(vy<0);assert.ok(dd<0)}
 });
 test('strikers pick laces from distance and a side-foot finish when placing it',()=>{
  const r=run(`(()=>{
   window.setup(77,85,85,1);
   const p=pl(0,9),b=M.e2.ball,a=e2At(p);
   Object.assign(b,{x:34,y:30});const far=e2ShotStyle(p,{tx:34,ty:0});
   Object.assign(b,{x:34,y:15});const near=e2ShotStyle(p,{tx:34,ty:0});
   Object.assign(b,{x:34,y:8});const close=e2ShotStyle(p,{tx:34,ty:0}),head=e2ShotStyle(p,{tx:34,ty:0,head:1});
   return {far,near,close,head,sho:a.sho}
  })()`);
  assert.equal(r.far,'power');assert.equal(r.head,'shot');assert.equal(r.close,'shot');
  assert.ok(r.near===(r.sho>=80?'placed':'shot'),JSON.stringify(r));
 });
 test('keeper catches, tips, punts and set position render with finite joints',()=>{
  const r=run(`(()=>{
   window.setup(55,75,75,1);
   const g=pl(1,0),out=[];
   for(const k of ['catchHigh','scoop','tip','punt','ready'])for(const dd of [1,-1])for(const u of [0,.2,.45,.7,.95]){
    Object.assign(g,{pose:k,pd:700,pt:700*u,dd,g3:null});const J=g3Pose(g,700*u,16),O=g3Rig(g,J);
    out.push([k,Object.values(J).filter(v=>typeof v==='number').every(Number.isFinite)&&[O.ftL,O.ftR].every(m=>m.every(Number.isFinite))])
   }
   return out
  })()`);
  for(const [k,ok] of r)assert.ok(ok,k);
 });
 test('a keeper with the ball in his hands throws it short and punts it long',()=>{
  const r=run(`(()=>{
   const seen=new Set();
   for(let seed=1;seed<40&&seen.size<2;seed++){
    window.setup(seed,75,75,1);
    const E=M.e2,g=e2GK(0);
    Object.assign(E.ball,{x:g.e.x,y:g.e.y,z:0,vx:0,vy:0,vz:0});
    e2Restart('gkh',0,g.e.x,g.e.y,g);
    for(let i=0;i<400&&E.dead;i++)e2Step(E,1/60);
    if(g.pose==='throw'||g.pose==='punt')seen.add(g.pose);
   }
   return [...seen]
  })()`);
  assert.ok(r.includes('punt')||r.includes('throw'),JSON.stringify(r));
 });
 test('a defender told to slide in goes to ground, and one told to hold him up stays goal-side',()=>{
  const r=run(`(()=>{
   window.setup(91,75,75,1);
   const E=M.e2,o=pl(1,9),q=pl(0,3);
   for(const p of M.pl)if(p!==o&&p!==q&&p.e)Object.assign(p.e,{x:p.side?60:8,y:p.side?20:90});
   Object.assign(o.e,{x:34,y:72,vx:0,vy:4});Object.assign(q.e,{x:34,y:76,vx:0,vy:0});Object.assign(E.ball,{x:34,y:72.4,z:0,vx:0,vy:4,vz:0});E.own=o;E.dead=null;E.shot=null;E.pass=null;
   q.e.kmT='slide';q.e.kmTo=E.t+2.2;let slid=false;
   for(let i=0;i<150&&!slid;i++){/* the clock goes on, as it does in a match: the touches are planned in time */E.t+=1/60;e2Step(E,1/60);slid=q.pose==='slide'}
   window.setup(91,75,75,1);
   const E2=M.e2,o2=pl(1,9),q2=pl(0,3);
   for(const p of M.pl)if(p!==o2&&p!==q2&&p.e)Object.assign(p.e,{x:p.side?60:8,y:p.side?20:90});
   Object.assign(o2.e,{x:34,y:72,vx:0,vy:2});Object.assign(q2.e,{x:34,y:78,vx:0,vy:0});Object.assign(E2.ball,{x:34,y:72.4,z:0,vx:0,vy:2,vz:0});E2.own=o2;E2.dead=null;E2.shot=null;E2.pass=null;
   q2.e.kmHold=E2.t+2.4;let lunged=false,goalSide=true;
   for(let i=0;i<90;i++){e2Step(E2,1/60);if(['slide','lunge'].includes(q2.pose))lunged=true;if(E2.own===o2&&q2.e.y<o2.e.y-.5)goalSide=false}
   return {slid,lunged,goalSide}
  })()`);
  assert.ok(r.slid,JSON.stringify(r));assert.ok(!r.lunged,JSON.stringify(r));assert.ok(r.goalSide,JSON.stringify(r));
 });
 test('boots hold their ground during a curving run in both directions',()=>{
  const slides=run(`(()=>{
   window.setup(714,75,75,1);
   const p=pl(1,7);M.carrier=p;
   return [-1,1].map(side=>{
    Object.assign(p,{pose:null,walk:0,g3:null,x:.5,y:.5,cut:.6*side,drive:0});
    const step=strideLength(5,0,p.cut);
    let anchor,slide=0;
    for(let i=-12;i<=12;i++){
     const yaw=side*.018*i,x=Math.sin(yaw),z=Math.cos(yaw);
     p.x+=x*step/6800;p.y+=z*step/10500;
     p.vx=x*5/68000;p.vy=z*5/105000;p.ph=(.5+i/100)*Math.PI*2;
     const J=g3Pose(p,500+i*5,5),b=g3Rig(p,J).ftL;
     /* the drawn stride: with the ball it runs a touch ahead of the simulation's count */if(Math.abs(J.cycle-Math.floor(J.cycle+.5))>J.stance||i<-6)continue;
     anchor??=[b[12],b[14]];
     slide=Math.max(slide,Math.hypot(b[12]-anchor[0],b[14]-anchor[1]));
    }
    return slide
   })
  })()`);
  for(const slide of slides)assert.ok(slide<.004,JSON.stringify(slides));
 });
 test('pictures between two simulation steps move evenly and leave the simulation alone',()=>{
  const r=run(`(()=>{
   window.setup(714,75,75,1);
   const E=M.e2,p=pl(0,7),out=[];E.on=1;E.rep=null;M.rep=null;M.over=0;M.on=null;E.rem=0;p.gone=0;
   const e=p.e;let same=true;e.x=20;
   for(let i=0;i<40;i++){
    E.rem+=1.4;while(E.rem>=1-1e-9){E.rem-=1;e2Mark(E);e.x+=.1;p.ph+=.2}e2Sync(E);
    const x=p.x,ph=p.ph,b=M.ball.x;e2Show(E,1);out.push(p.x*68);e2Show(E,0);same=same&&p.x===x&&p.ph===ph&&M.ball.x===b;
   }
   const d=out.slice(1).map((v,i)=>v-out[i]);return {same,min:Math.min(...d),max:Math.max(...d)}
  })()`);
  assert.ok(r.same);assert.ok(r.max-r.min<1e-6&&Math.abs(r.min-.14)<1e-6,JSON.stringify(r));
 });
 test('unchanged canvas dimensions never clear a rendered frame',()=>{
  const writes=run(`(()=>{
   const calls=[],cv=new Proxy({width:780,height:1160},{set(o,k,v){calls.push([k,v]);o[k]=v;return true}});
   sizeMatchCanvas(cv,390,580,2);
   sizeMatchCanvas(cv,390,590,2);
   sizeMatchCanvas(cv,390,590,2);
   return calls
  })()`);
  assert.deepEqual(writes,[['height',1180]]);
 });
 test('planted boots stay on the ground through the running support phase',()=>{
  const stats=run(`(()=>{
   window.setup(145,75,75,1);
   const p=pl(1,7);M.carrier=p;
   return [3.5,5,8].map(speed=>{
    const distance=1.05+.36*speed;
    Object.assign(p,{pose:null,vx:0,vy:speed/105000,x:.5,y:.5,g3:null});
    let min=10,max=0,start=null,slide=0,steps=0;
    for(let i=-20;i<=80;i++){
     p.ph=(.5+i/100)*Math.PI*2;p.y=.5+i*distance/10500;
     const J=g3Pose(p,1000+i*16,16),O=g3Rig(p,J),b=O.ftL;
     min=Math.min(min,b[13]);max=Math.max(max,b[13]);
     if(Math.abs(J.cycle)<J.stance){
      steps++;start??=b[14];slide=Math.max(slide,Math.abs(b[14]-start))
     }
    }
    return {min,max,slide,steps}
   })
  })()`);
  for(const v of stats){
   assert.ok(v.steps>10 && v.min>.055 && v.max>.28 && v.slide<.003,JSON.stringify(v));
  }
 });
 test('slow motion interpolates recorded frames without changing physics or bridging pauses',()=>{
  const state=run(`(()=>{
   window.setup(51,75,75,1);
   const E=M.e2;
   const frame=(t,x,ph)=>({t,c:null,b:[x,.5,0],p:M.pl.map(()=>[x,.5,ph,'kick',ph*10,200,1,0,0,null,ph*.25,-ph*.25,ph*.4,ph*.2,-ph*.1])});
   const before=JSON.stringify(E.ball);
   M.rep=E.rep={g:5000,tt:0,end:500,pass:1,ks:9000,rate:.62,fr:[frame(0,.4,0),frame(30,.42,2),frame(500,.65,4)]};
   E.gnet={s:1,hit:true,power:.75,height:1,x:.5};
   E.rep.fr[0].net=20;E.rep.fr[1].net=50;
   e2Replay(E,15/.62);
   if(Math.abs(M.net?.t-35)>1e-6||M.net.power!==.75)throw Error('net clock');
   const values=[M.ball.x,M.pl[0].x,M.pl[0].ph,M.pl[0].pt,M.pl[0].drive,M.pl[0].cut,M.pl[0].tap,M.pl[0].bumpX,M.pl[0].bumpY];
   e2Replay(E,100);
   return [...values,M.ball.x,M.pl[0].x,before===JSON.stringify(E.ball)]
  })()`);
  assert.deepEqual(state.map(v=>typeof v==='number'?+v.toFixed(5):v),[.41,.41,1,10,.25,-.25,.4,.2,-.1,.42,.42,true]);
 });
 test('flight cue is limited to loose, elevated balls',()=>{
  assert.equal(run(`(()=>{
   window.setup(52,75,75,1);
   let count=0;const c={save(){},restore(){},beginPath(){},ellipse(){count++},stroke(){}};
   const q={X:20,Y:20,s:10};M.carrier=null;flightMark(c,q,0);flightMark(c,q,3);
   M.carrier=M.pl[1];flightMark(c,q,3);return count
  })()`),1);
 });
}
if(!count){
 test('legacy graphics preference cannot bypass WebGL or restore the switch',()=>{
  const result=run(`(()=>{
   window.setup(85,75,75,8);
   const create=document.createElement,attempts=[];
   let removed=false;
   try{
    S.gfx='lo';
    document.createElement=()=>({getContext:type=>{attempts.push(type);return null},remove:()=>{removed=true}});
    g3Start(M.el);
   }finally{document.createElement=create;delete S.gfx}
   return [attempts,removed,M.g3,typeof ACT.gfxT,setHTML().includes('High quality graphics')]
  })()`);
  assert.deepEqual(result,[['webgl2'],true,null,'undefined',false]);
 });
 test('the full stadium fits one shadow map through camera pans and 8x zoom',()=>{
  // Exercise scene setup and frame submission with a mock GL driver.
  for(const weather of ['day','night','rain','snow']){
   const result=run(`(()=>{
    window.setup(86,75,75,8);M.wx='${weather}';M.preIntro=0;
    const gl=document.body;
    let options;
    const g=g3New({getContext:(kind,opts)=>{options=opts;return gl}});
    if(!options.preserveDrawingBuffer)return false;
    const fixed=Array.from(g.LVP);
    let extent=0;
    for(const x of [-27.1,95.1])for(const y of [0,16.4])for(const z of [-27.1,132.1]){
     for(let i=0;i<3;i++)extent=Math.max(extent,Math.abs(fixed[i]*x+fixed[i+4]*y+fixed[i+8]*z+fixed[i+12]));
    }
    let frames=0;
    for(const [W,H] of [[390,580],[800,380]]){
     M.geo={W,H,dpr:1};M.cam={x:34,y:52.5,k:Math.min(W/27.5,H/36.5)};
     for(const speed of [1,8,4,2]){
      M.speed=speed;M.ball.x=speed===8?.98:.02;M.ball.y=speed===8?.95:.05;
      for(let i=0;i<120;i++)camStep(16);
      g3Frame(1000+frames++*16);
      if(!fixed.every((v,i)=>v===g.LVP[i]))return false;
     }
    }
    return extent<.995&&extent>0
   })()`);
   assert.equal(result,true,weather);
  }
 });
}
if(!count){
test('offside: flag up for a man beyond the last defender, not from a throw-in',()=>{
 const r=run(`(()=>{const out=[];for(const [y,rk] of [[24,null],[33,null],[24,'throw']]){
  window.setup(18,75,75,1);const E=M.e2;E.dead=null;E.kick=null;E.pass=null;
  for(const p of e2Team(1))if(p.slot){p.e.y=p.slot<5?30:60}pl(1,0).e.y=1;
  for(const p of e2Team(0))if(p.slot)p.e.y=70;
  const o=pl(0,6),r=pl(0,9);o.e.x=40;o.e.y=44;r.e.x=40;r.e.y=y;E.own=o;Object.assign(E.ball,{x:40,y:43.6,z:0});E.rsK=rk;
  E.pass={s:0,by:o,to:r,t:E.t,live:1,off:e2OffList(E,o,rk)};E.own=null;e2Gain(E,r,0);
  out.push(E.dead?(E.dead.nk||E.dead.k)+E.dead.s:'play')}return out})()`);
 assert.deepEqual([...r],['fk1','play','play']);
});
test('kits: every rival is clearly different from your home kit, whatever you wear',()=>{
 const bad=run(`(()=>{const bad=[];const mine=['#0c9b5f','#c8102e','#ffffff','#111827','#1d4ed8','#facc15','#f97316','#38bdf8','#7c3aed','#ec4899','#7f1d1d','#9ca3af'];
  for(const c1 of mine)for(const pat of KIT_PATS)for(const c2 of ['#ffffff','#111827','#c8102e']){if(c1===c2)continue;const A={c1,c2,kits:{h:{pat,c1,c2,sl:c1,tr:c2,co:'v',sh:c2,so:c1,nu:c2,gk:'#ff8a1f'}}};
   for(const k of CLUBS){const B=aiTeam(k,65),[a,b]=kitPair(A,B),g=kitGap(a,b);if(!(g>=40)||kitD(a.body,b.shorts)<30||kitD(a.shorts,b.body)<22||kitD(a.gk,b.body)<30||kitD(b.gk,a.body)<30)bad.push([c1,c2,pat,b.body,Math.round(g)].join())}}
  return bad})()`);
 assert.equal(bad.length,0,bad.length+' '+[...bad].slice(0,12).join(' | '));
});
test('kits: two equally dark hues are a clash, and the referee is never dressed like a keeper',()=>{
 const r=run(`(()=>{const def=c=>({c1:c,c2:'#f5c542'}),[a,b]=kitPair(def('#0c9b5f'),def('#0e7490')),keep=M;let low=999;
  for(const c1 of ['#0c9b5f','#c8102e','#ffffff','#111827','#1d4ed8','#facc15','#f97316','#38bdf8','#7c3aed','#ec4899'])for(const k of CLUBS){M={kits:kitPair(def(c1),aiTeam(k,65))};const R=refKit();for(const q of M.kits)low=Math.min(low,kitD(R.body,q.gk))}
  M=keep;return [b.body,low]})()`);
 assert.notEqual(r[0],'#0e7490');assert.ok(r[1]>=28,'referee against keeper '+r[1]);
});
test('your matches run at normal speed, 2 x 2 minutes',()=>{
 const r=run(`(()=>{window.setup(3,75,75,1);M.ctl={jx:0,jy:0};return [M.speed,E2C.PLAY/E2C.SPD,!!ACT.mspd]})()`);
 assert.equal(r[0],1);assert.ok(r[1]>220&&r[1]<240);assert.equal(r[2],false);
});
test('kick-off: Pass finds the team-mate standing next to you, whichever way you lean',()=>{
 const r=run(`(()=>{const out=[];for(const [jx,jy] of [[0,0],[0,-1],[-1,0],[.7,-.7]])for(let n=0;n<5;n++){window.setup(20+n,75,75,1);M.ctl={jx:0,jy:0,me:null,press:null,mode:''};const E=M.e2;e2Restart('ko',0,34,52.5);const D=E.dead;let mate=null,got=null;
  for(let i=0;i<1500;i++){if(E.dead===D&&D.t>=D.wait){mate=D.mate;M.ctl.jx=jx;M.ctl.jy=jy;M.ctl.press='a'}e2Tick(16,i*16);if(!E.dead&&E.own&&E.own!==D.taker){got=E.own;break}}
  out.push(!!mate&&got===mate)}return out})()`);
 assert.equal([...r].length,20);assert.ok([...r].every(Boolean),[...r].join());
});
test('skill: tap, double tap and hold give different moves, and a spin needs a real dribbler',()=>{
 const r=run(`(()=>{const out=[];for(const [dri,c] of [[90,'c'],[90,'c2'],[90,'c3'],[62,'c'],[62,'c2'],[62,'c3']]){window.setup(31,75,75,1);M.ctl={jx:.4,jy:-.9,me:null,press:null,mode:''};const E=M.e2;E.dead=null;E.kick=null;
  const o=pl(0,9),q=matchCard(o);q.st=q.st.slice();q.st[3]=dri;const at=e2At;for(const p of M.pl){p.pose=null;if(p.side===1&&p.slot){p.e.x=4+p.slot*5;p.e.y=15}}o.e.x=34;o.e.y=45;const D=pl(1,3);D.e.x=34;D.e.y=43;E.own=o;Object.assign(E.ball,{x:34,y:44.6,z:0,vx:0,vy:0});M.ctl.press=c;e2Ctl(E);
  out.push(o.e.skill?o.e.skill.hu+':'+o.e.skill.k:'none')}return out})()`);
 assert.deepEqual([...r].map(x=>x.split(':')[0]),['tap','spin','turn','tap','tap','turn']);
 assert.equal(r[1],'spin:roul');assert.notEqual(r[4],'tap:roul');
});
test('drafts are played by you, and the computer gets sharper towards the final and Division 1',()=>{
 const r=run(`(()=>{const up=a=>a.every((v,i)=>!i||v>=a[i-1]);return [up(HARD_DRAFT),up(HARD_DIV.slice(1).reverse()),HARD_DIV[10],up(DRAFT.tg),M&&(M.ctl=null,M.hard=1,e2Hard(1)),(M.ctl={},e2Hard(1)),e2Hard(0)]})()`);
 assert.deepEqual([...r],[true,true,0,true,0,1,0]);
 assert.match(script,/M\.sq\[0\]\.me\|\|M\.sq\[0\]\.draft\|\|M\.opt\.cr\)&&!M\.ctl\)ACT\.mctl/);
});
test('back-pass: the keeper plays a team-mate\'s pass with his feet, but may catch a header',()=>{
 const r=run(`(()=>{const out=[];for(const hd of [0,1])for(let n=0;n<8;n++){window.setup(40+n,75,75,1);const E=M.e2;E.dead=null;E.kick=null;const g=e2GK(0),o=pl(0,3);for(const p of M.pl)if(p!==g){p.e.y=40;p.pose=null}
  g.e.x=34;g.e.y=101;E.own=null;E.lt=o;E.lts=0;E.tid=(E.tid||0)+1;Object.assign(E.ball,{x:34,y:100.6,z:hd?.9:0,vx:0,vy:1});E.pass={s:0,by:o,to:g,t:E.t,live:1,hd};e2Gain(E,g,!e2BackPass(E,g));out.push(E.dead&&E.dead.k==='gkh'?'hands':'feet')}return out})()`);
 assert.ok([...r].slice(0,8).every(x=>x==='feet'),[...r].join());assert.ok([...r].slice(8).every(x=>x==='hands'),[...r].join());
});
test('after a goal everyone is in place for the kick-off at once',()=>{
 const r=run(`(()=>{window.setup(51,75,75,1);const E=M.e2;E.dead=null;E.kick=null;E.lt=pl(0,9);E.ball.x=34;E.ball.y=1;M.rec=[];e2Goal(E,0,34);let wait=0;for(let i=0;i<900;i++){e2Tick(16,i*16);if(E.dead&&E.dead.k==='ko'){wait++;if(E.dead.t>=E.dead.wait)break}else if(wait)break}
  return wait*.016})()`);
 assert.ok(r>0&&r<1.2,'waited '+r);
});
test('shoot-out: ends exactly when it is decided',()=>{
 const r=run(`[[[3,0],[3,3]],[[3,0],[3,2]],[[4,4],[5,5]],[[5,4],[6,6]],[[5,4],[6,5]],[[2,4],[4,4]]].map(([s,k])=>soOver({s,k}))`);
 assert.deepEqual([...r],[true,false,false,true,false,true]);
});
test('live: the friend plays side 1 with his controls turned round, and the picture he gets is the mirror of the pitch',()=>{
 const r=run(`(()=>{window.setup(61,75,75,1);M.on='host';LV={ev:[],buf:[],seq:0,peer:1,role:0,with:'x'};M.ctl={jx:0,jy:0,me:null,press:null,mode:''};M.ctl2={jx:0,jy:0,me:null,press:null,mode:''};const E=M.e2;E.dead=null;E.kick=null;
  const o=pl(1,8);for(const p of M.pl){p.pose=null;if(p.side===0&&p.slot)p.e.y=20}o.e.x=20;o.e.y=50;E.own=o;Object.assign(E.ball,{x:20,y:50.4,z:0,vx:0,vy:0});
  const f0=lvSnap(E);lvInput({x:0,y:-1});for(let i=0;i<40;i++)e2Tick(16,i*16);const down=o.e.y>50.5,me2=M.ctl2.me===o;
  lvInput({x:0,y:0,p:'b',w:9});const pw=M.ctl2.pw;lvInput({x:NaN,y:'q',p:'nope'});const safe=M.ctl2.jx===0&&M.ctl2.jy===0;
  const i=M.pl.indexOf(o),a=f0.p[i];M.on=null;LV=null;M.ctl2=null;return [down,me2,pw,safe,a[0],a[1],f0.o===i]})()`);
 assert.deepEqual([...r],[true,true,1,true,2000,5000,true]);
});

test('the crowd atlas ships and the intro can be skipped',()=>{
  const f=readFileSync(new URL('public/models/fans2.webp',import.meta.url));
  assert.equal(f.subarray(8,12).toString(),'WEBP');assert.ok(f.length<480*1024);
  const h=readFileSync(new URL('public/index.html',import.meta.url),'utf8');
  assert.ok(h.includes("'/models/fans2.webp'"));assert.match(h,/\.mx\.intr \.rpl\{opacity:1\}/);
});



test('3D is tried again when it cannot start or is lost',()=>{
  const h=readFileSync(new URL('public/index.html',import.meta.url),'utf8');
  assert.match(h,/webglcontextlost/);assert.match(h,/g3Start\(stg,n\+1\)/);
});

test('no program may read a shadow map (Pixel 10 loses its graphics)',()=>{
  const h=readFileSync(new URL('public/index.html',import.meta.url),'utf8');
  assert.doesNotMatch(h,/uniform sampler2DShadow|texture\(uSh|TEXTURE_COMPARE_MODE|createFramebuffer/);
});


test('there is no 2D match: without a 3D picture the match stands still and says why',()=>{
  const html=readFileSync(new URL('public/index.html',import.meta.url),'utf8');
  assert.doesNotMatch(html,/function (draw|drawPl|drawBg|scenery)\(/);
  assert.match(html,/if\(!M\.g3&&!M\.on\)\{requestAnimationFrame\(loop\);return\}/);
  assert.match(html,/data-a="g3try"/);
});

test('your corner: the ring decides where the ball comes down, from both flags and at both ends',()=>{
  const r=run(`(()=>{const out=[];for(const s of[0,1])for(const left of[1,0]){window.setup(90+s+left*2,78,78,1);const E=M.e2;M.min=20;E.dead=null;const C={jx:0,jy:0,me:null,press:null,mode:''};M.ctl=s?{jx:0,jy:0,me:null,press:null,mode:''}:C;M.ctl2=s?C:null;
   const f=s?-1:1,lx=left?.6:67.4;e2Restart('corner',s,lx,e2gy(s)?104.4:.6);C.w=0;let z=null,A=null;
   for(let i=0;i<900;i++){/* sideways on the stick: the far post */C.jx=lx<34?1:-1;if(!A&&E.dead&&E.dead.k==='corner'&&E.dead.arm&&i>200){A=e2CorAim(C,s,lx);C.press='b'}e2Tick(1000/60,i*16.7);if(E.pass&&E.pass.air){z=E.pass.air;break}}
   out.push([!!z&&(z.x-34)*(lx<34?1:-1)>4,!!z&&Math.hypot(z.x-A.x,z.y-A.y)<4.5,Math.abs(Math.abs(A.y-e2gy(s))-8)<1e-9&&Math.abs(A.x-34)===9])}M.ctl=M.ctl2=null;return out})()`);
  assert.deepEqual(r,Array(4).fill([true,true,true]));
  const L=run('[20,34,45].map(d=>{const V=e2Lob(d,.1),F={ball:{x:0,y:0,z:.1,vx:V[0],vy:0,vz:V[1]}};while(F.ball.x<d)e2Ball(F,1/60);return F.ball.z})');
  for(const z of L)assert.ok(z>1.3&&z<2.7,String(z));
});

test('a corner is ready at once, with one job each and nobody on top of anyone else',()=>{
  const r=run(`(()=>{const out=[];for(const ctl of[0,1])for(const s of[0,1])for(const lx of[.6,67.4])for(const gone of[0,2]){window.setup(70+s,78,78,1);const E=M.e2;M.min=20;for(let i=0;i<200;i++)e2Tick(1000/60,0);E.dead=null;E.own=null;E.shot=null;
   if(gone){pl(0,4).gone=1;pl(1,9).gone=1}M.ctl=ctl&&!s?{jx:0,jy:0,me:null,press:null,mode:''}:null;e2Restart('corner',s,lx,e2gy(s)?104.4:.6);const t0=E.t;let i=0;while(E.dead&&!E.dead.set&&i++<300)e2Tick(1000/60,0);e2Tick(1000/60,0);
   const L=M.pl.filter(p=>!p.gone);let near=99;for(const p of L)for(const q of L)if(p!==q)near=Math.min(near,e2h(p.e.x-q.e.x,p.e.y-q.e.y));
   const jobs=E.dead.plan.map(o=>o.p),out2=L.filter(p=>p.slot&&p!==E.dead.taker);
   out.push([(E.t-t0)/E2C.SPD<.6,near>.7,new Set(jobs).size===jobs.length&&out2.every(p=>jobs.includes(p)),out2.every(p=>p.side!==s||Math.abs(p.e.y-e2gy(s))>4)])}M.ctl=null;return out})()`);
  assert.deepEqual(r,Array(16).fill([true,true,true,true]));
});

test('a held shot goes harder and higher, and over the bar only in the red',()=>{
  const z=run('[.3,.45,.6,.75,.88,1].map(e2ShotZ)');for(let i=1;i<z.length;i++)assert.ok(z[i]>z[i-1]);
  assert.ok(z[0]<.4&&z[4]<2.4&&z[5]>2.9,JSON.stringify(z));
});
test('nobody runs sideways and the crowd faces the pitch',()=>{
  const h=readFileSync(new URL('public/index.html',import.meta.url),'utf8');
  assert.match(h,/&&sp<\(pm===1\?3\.5:2\.8\)/);assert.match(h,/view=ca>\.62\?0\.:ca>-\.62\?1\.:2\./);
});
const newC='({jx:0,jy:0,me:null,press:null,mode:""})';
test('pausing right after the half-time whistle opens the half-time panel, so the second half always starts',()=>{
  assert.equal(run(`(()=>{window.setup(5,75,75,1);M.e2.dead={k:'ht',t:0};const q=M.el;M.el={querySelector:()=>null,append(){}};try{ACT.mpause()}catch(e){}M.el=q;return M.pmode})()`),'ht');
});
test('a Switch or Slide pressed before your restart never plays the ball for you',()=>{
  const r=run(`(()=>{const out=[];for(const [k,key] of [['gkh','b'],['gkh','s'],['gk','b'],['fk','s'],['gk','a']]){window.setup(5,75,75,1);M.ctl=${newC};const E=M.e2;E.dead=null;E.kick=null;E.own=null;const g=e2GK(0);
   if(k==='gkh'){g.e.x=34;g.e.y=101;e2Restart(k,0,34,101,g)}else e2Restart(k,0,30,k==='gk'?99.5:60);const D=E.dead;for(let i=0;i<30;i++)e2Tick(16,0);M.ctl.press=key;for(let i=0;i<(k==='gkh'?250:560)&&E.dead===D;i++)e2Tick(16,0);out.push(E.dead===D);M.ctl=null}return out})()`);
  assert.deepEqual(r,[true,true,true,true,false]);
});
test('a goal kick is taken even when the place in goal is empty after a red card',()=>{
  assert.equal(run(`(()=>{window.setup(5,75,75,1);const E=M.e2;cardEv(M,0,4,true);swapSlots(M,0,0,4);E.kick=null;e2Restart('gk',0,28,99.5);const D=E.dead;for(let i=0;i<900&&E.dead;i++)e2Tick(16,0);return !E.dead&&!!D.taker})()`),true);
});
test('the man who celebrates is the man on the scoresheet, also after a deflection',()=>{
  const r=run(`(()=>{const out=[];for(let n=0;n<4;n++){window.setup(70+n,75,75,1);const E=M.e2;E.dead=null;E.kick=null;const s=n%2;E.shot={s,sh:7,done:1,t:E.t-(n>1?1:60),xg:.1};E.chain=n>1?[]:[pl(s,6)];E.lt=pl(1-s,3);E.ball.y=e2gy(s);e2Goal(E,s,34);const sc=E.dead.scorer;out.push(sc.side===s&&M.sq[s].xi[sc.slot]===M.gid[s][0]&&sc.slot===(n>1?7:6))}return out})()`);
  assert.deepEqual(r,[true,true,true,true]);
});
test('the advertising boards stop a player',()=>{
  const r=run(`(()=>{window.setup(5,75,75,1);const E=M.e2;E.dead=null;const p=pl(0,7);const out=[];for(const [tx,ty] of [[-30,50],[99,50],[34,-30],[34,140]]){for(let i=0;i<600;i++){p.e.tx=tx;p.e.ty=ty;p.e.run=1;p.pose=null;e2Move(E,1/60)}out.push(p.e.x,p.e.y)}return out})()`);
  assert.ok(r.every((v,i)=>v>-4.2&&v<(i%2?109.2:72.2)),r.join());
});
test('a ball an opponent has won is not kicked off his feet',()=>{
  assert.equal(run(`(()=>{window.setup(5,75,75,1);const E=M.e2;E.dead=null;const o=pl(0,7),q=pl(1,4);o.e.x=34;o.e.y=50;q.e.x=34.6;q.e.y=50;E.own=q;q.e.cd=9;q.e.got=E.t;Object.assign(E.ball,{x:34.6,y:50.3,z:0,vx:0,vy:0});E.kick={by:o,t:.01,k:'pass',mode:'g',tx:20,ty:30};e2Tick(17,0);return E.own===q&&!E.kick})()`),true);
});
test('Pass with nobody in front goes to the man beside you, not into empty space',()=>{
  assert.equal(run(`(()=>{window.setup(5,75,75,1);const E=M.e2;E.dead=null;E.kick=null;E.rsK=null;M.ctl=${newC};const o=pl(0,9);for(const p of M.pl){p.pose=null;p.e.vx=p.e.vy=0;p.e.x=p.side?5:34;p.e.y=p.side?20+p.slot:90}o.e.x=20;o.e.y=40;const m=pl(0,7);m.e.x=38;m.e.y=41;M.ctl.jy=-1;const c=e2CtlPick(E,o,M.ctl);M.ctl=null;return c.to===m})()`),true);
});
test('nobody is offside when a wide free kick can be taken',()=>{
  assert.equal(run(`(()=>{let off=0;for(let n=0;n<6;n++)for(const s of[0,1]){window.setup(700+n,78,78,1);const E=M.e2;M.ctl=${newC};M.ctl2=${newC};E.dead=null;E.kick=null;e2Restart('fk',s,8,s?83:22);for(let i=0;i<1500&&!E.dead.arm;i++)e2Tick(16,0);if(E.dead?.k!=='fk')throw Error('not waiting');off+=(e2OffList(E,E.dead.taker,'fk')||[]).length;M.ctl=M.ctl2=null}return off})()`),0);
});
test('a charge does not survive a pause, and a touch the phone takes away is not a shot',()=>{
  const h=readFileSync(new URL('public/index.html',import.meta.url),'utf8');
  assert.match(h,/M\.ctl&&\(M\.paused&&!M\.km\|\|!M\.g3&&!M\.on\)\)\{[^}]*e2CtlClr\(M\.ctl\);e2CtlClr\(M\.ctl2\)/);
  assert.doesNotMatch(h,/addEventListener\('pointercancel',rel\)/);
});
test('a header is timed by pressing Shoot as the ball arrives, also while the button is still down',()=>{
  assert.deepEqual(run(`(()=>{window.setup(5,75,75,1);M.ctl=${newC};const E=M.e2,p=pl(0,9),n=performance.now(),out=[];for(const [b,c] of [[null,null],[{k:'b',t:E.t},null],[null,n-100],[null,n-2000]]){M.ctl.buf=b;M.ctl.charge=c;out.push(e2Timed(E,p))}M.ctl=null;return out})()`),[false,true,true,false]);
});

test('nobody can hold up a set piece for ever, live or not',()=>{
  const r=run(`(()=>{const out=[];for(const on of['host',null])for(const k of['corner','pen','throw']){window.setup(31,78,78,1);const E=M.e2;M.min=20;E.dead=null;M.ctl={jx:0,jy:0,me:null,press:null,mode:''};M.ctl2=on?{jx:0,jy:0,me:null,press:null,mode:''}:null;M.on=on;LV={ev:[],seq:0};
   e2Restart(k,1-(on?0:1),k==='pen'?34:.6,k==='pen'?e2gy(on?1:0)+(e2gy(on?1:0)?-11:11):k==='throw'?50:e2gy(on?1:0)?104.4:.6);let t=null;for(let i=0;i<60*30;i++){e2Tick(1000/60,i*16.7);if(t==null&&!(E.dead&&E.dead.k===k))t=E.t}out.push(t==null?0:t>14&&t<27?1:t)}M.on=null;M.ctl=M.ctl2=null;return out})()`);
  assert.deepEqual(r,[1,1,1,1,1,1]);
});
test('after a goal the scorer runs off to celebrate, his team-mates gather round him, and all of it is over at the kick-off',()=>{
  const r=run(`(()=>{const out=[];for(const cel of[1,2,3,4])for(const s of[0,1])for(const[x,y]of[[30,9],[63,6],[34,24]]){window.setup(50+s,78,78,1);const E=M.e2;M.min=20;for(let i=0;i<200;i++)e2Tick(1000/60,0);const q=pl(s,9);E.dead=null;E.kick=null;E.pass=null;E.shot=null;q.pose=null;q.e.x=x;q.e.y=s?105-y:y;E.lt=q;E.lts=s;E.chain=[];E.ball.y=e2gy(s);e2Goal(E,s,35);const D=E.dead;D.cel=cel;
   let slid=0,run=0,fast=0,px=null,py,ring=0,sep=99,ko=0;for(let i=0;i<60*20;i++){e2Tick(1000/60,i*16.7);const sc=D.scorer;if(sc.pose==='kneeslide')slid=1;if(E.dead===D){if(px!=null){const d=e2h(sc.e.x-px,sc.e.y-py);run+=d;if(d>.35)fast=1}px=sc.e.x;py=sc.e.y}if(E.dead===D){const L=M.pl.filter(p=>p.pose==='huddle'&&p!==sc);if(L.length>ring)ring=L.length;if(D.up&&D.t>D.up+1.4&&L.length)sep=Math.min(sep,...L.map(p=>e2h(p.e.x-sc.e.x,p.e.y-sc.e.y)))}else{ko=E.dead?E.dead.k==='ko':1;break}}
   out.push([slid===(cel===1?1:0),run>(cel===1||cel===4?5:16)&&!fast,ring>=2,sep>.25&&sep<2,!!ko,M.pl.every(p=>!p.e.hug&&p.pose!=='huddle'&&p.yw==null)])}return out})()`);
  assert.deepEqual(r,Array(24).fill([true,true,true,true,true,true]));
});
test('penalties, free kicks, corners and goal kicks are taken with a run-up',()=>{
  const r=run(`(()=>{const out=[];for(const ctl of[0,1])for(const[k,x,y]of[['pen',34,11],['fk',26,24],['fk',30,60],['corner',.6,.6],['gk',28,99.5]]){window.setup(61,78,78,1);const E=M.e2;M.min=20;for(let i=0;i<100;i++)e2Tick(1000/60,0);E.dead=null;E.own=null;E.shot=null;E.kick=null;M.ctl=ctl?{jx:0,jy:0,me:null,press:null,mode:''}:null;e2Restart(k,0,x,y);const D=E.dead;let far=0,v=0,t0=null,ball=1;
   for(let i=0;i<60*20;i++){const tk=D.taker;if(ctl&&D.t>=D.wait&&D.arm&&D.ru==null&&!D.go)M.ctl.press=k==='gk'?'a':'b';if(D.ru!=null&&t0==null){t0=E.t;far=e2h(tk.e.x-x,tk.e.y-y)}if(D.ru!=null&&E.dead===D){v=e2h(tk.e.vx,tk.e.vy);if(e2h(E.ball.x-x,E.ball.y-y)>.1)ball=0}e2Tick(1000/60,i*16.7);if(E.dead!==D)break}
   out.push([far>1.8,v>2.4,ball,E.dead!==D&&E.t-t0<2.6,D.taker.yw==null])}M.ctl=null;return out})()`);
  assert.deepEqual(r,Array(10).fill([true,true,1,true,true]));
});
test('the keeper cannot keep the ball: after six seconds he sends it long, from his hands and from his feet',()=>{
  const r=run(`(()=>{const out=[];for(const hand of[1,0])for(let z=0;z<4;z++){window.setup(40+z,78,78,1);const E=M.e2;M.min=20;for(let i=0;i<200;i++)e2Tick(1000/60,0);E.dead=null;E.own=null;E.shot=null;E.kick=null;M.ctl={jx:0,jy:0,me:null,press:null,mode:''};
   const g=pl(0,0);g.pose=null;g.e.x=34;g.e.y=99;for(const q of M.pl)if(q.side)q.e.y=Math.min(q.e.y,60);E.ball.x=34;E.ball.y=99;E.ball.z=0;if(hand)e2Restart('gkh',0,34,99,g);else{E.own=g;g.e.got=E.t}
   const t0=E.t;let t=null,far=0,cnt=0;for(let i=0;i<60*14;i++){if(!hand&&t==null)for(const q of M.pl)if(q.side)q.e.y=Math.min(q.e.y,60);e2Tick(1000/60,i*16.7);if(g.tag&&g.tag.t==='2')cnt=1;if(t==null&&E.pass&&E.pass.by===g){t=(E.t-t0)/E2C.SPD;far=E.pass.mode==='l'}if(t!=null)break}
   out.push([t!=null&&t>5.5&&t<8.5,!!far,cnt])}M.ctl=null;return out})()`);
  assert.deepEqual(r,Array(8).fill([true,true,1]));
});
test('a lighter 3D mode is left again after five calm matches',()=>{
  const r=run(`(()=>{const m={},old=globalThis.localStorage;const f=new Function('localStorage',g3Lost.toString().replace(/^/,'const g3Lost=')+';const g3SetLost='+g3SetLost+';'+g3Calm+';g3SetLost(2);const o=[];for(let i=0;i<10;i++){g3Calm();o.push(g3Lost())}return o');return f({getItem:k=>k in m?m[k]:null,setItem:(k,v)=>{m[k]=String(v)},removeItem:k=>{delete m[k]}})})()`);
  assert.deepEqual(r,[2,2,2,2,1,1,1,1,1,0]);
});


test('a substitute gets his own skin and his own name on the shirt, and Edit club repaints shorts, sleeves and socks',()=>{
  assert.equal(run(`(()=>{window.setup(5,75,75,1);const p=pl(0,9);p._k=[1];doSub(M,0,9,P.find(q=>!M.sq[0].xi.includes(q.id)&&q.pos==='ST').id);return p._k})()`),null);
  const h=readFileSync(new URL('public/index.html',import.meta.url),'utf8');
  assert.match(h,/function g3Shirt\([^\n]*key=[^;]*p\.id/);assert.match(h,/for\(const p of m\.pl\)p\._c=p\._k=null;H3\.hot/);
});
test('a keeper who tips the ball behind gets up before he points at the corner',()=>{
  assert.deepEqual(run(`(()=>{window.setup(5,75,75,1);const E=M.e2,k=pl(1,0),o=[];E.dead=null;setPose(k,'dive',1200,1);e2Restart('corner',0,.6,.6);for(let i=0;i<150;i++){e2Tick(16,0);if(o[o.length-1]!==k.pose)o.push(k.pose)}return o.filter(Boolean).slice(0,2)})()`),['dive','point']);
});
test('the scorer\'s card: shown for the right player, counted per match, and mirrored for a live guest',()=>{
 const r=run(`(()=>{window.setup(5,75,75,1);const a=pl(0,9),out=[];const h=golCard(a);out.push(h.includes('data-pid="'+a.id+'"'),golCard(null)==='',M.pl.indexOf(M.pl[(3+11)%22])===14);return out})()`);
 assert.deepEqual([...r],[true,true,true]);
 assert.match(script,/lvEv\('g',s,name,ix\)/);assert.match(script,/a\[3\]>=0&&a\[3\]<22\?M\.pl\[\(a\[3\]\+11\)%22\]:null/);
});
test('standing still on the ball: even a weak defender gets a foot in, while a moment to look up stays free',()=>{
 const r=JSON.parse(run(`(()=>{const T=[];for(let z=0;z<20;z++){window.setup(400+z,75,75,1);const E=M.e2,o=pl(0,9),q=pl(1,9);E.dead=E.kick=E.shot=E.pass=null;for(const p of M.pl)if(p!==o&&p!==q){p.e.x=2;p.e.y=p.slot*8}
   M.ctl={jx:0,jy:0,me:o,press:null,mode:''};Object.assign(o.e,{x:34,y:60,vx:0,vy:0,lf:[0,-1],got:E.t});Object.assign(q.e,{x:34,y:55.5,vx:0,vy:2,beat:0,rob:0,tk:0});Object.assign(E.ball,{x:34,y:59.5,z:0,vx:0,vy:0});E.own=o;let i=0;for(;i<900&&E.own===o&&!E.dead;i++){for(const p of M.pl)if(p!==o&&p!==q){p.e.x=2;p.e.y=p.slot*8}e2Tick(1000/60/1.4,1000+i*12)}T.push(+(i/60).toFixed(1))}M.ctl=null;return JSON.stringify(T.sort((a,b)=>a-b))})()`));
 assert.ok(r[0]>.45&&r[10]<9,JSON.stringify(r));
});
 test('cards follow fixed rules: a slide from behind without the ball is always booked, an ordinary foul never is',()=>{
  const go=(k,qy,vy)=>JSON.parse(run(`(()=>{const R={n:0,won:0,foul:0,y:0};for(let z=0;z<40;z++){window.setup(9+z,75,75,1);const E=M.e2,q=M.pl.find(p=>p.side===0&&p.slot===5),o=M.pl.find(p=>p.side===1&&p.slot===9);M.yc={};M.pf={};E.dead=E.kick=E.pass=E.shot=null;q.pose=o.pose=null;for(const p of M.pl)if(p!==q&&p!==o){p.e.x=p.side===0&&p.slot?34:4;p.e.y=80}
    Object.assign(o.e,{x:34,y:50,vx:0,vy:4,dd:[0,1]});Object.assign(q.e,{x:34,y:${qy},vx:0,vy:${vy}});Object.assign(E.ball,{x:34,y:50.7,z:0,vx:0,vy:4,vz:0});E.own=o;e2TkStart(E,q,'${k}',1);
    for(let i=0;i<40&&!E.dead;i++){for(const p of[q,o]){p.e.x+=p.e.vx/60;p.e.y+=p.e.vy/60;if(p.pose)p.pt+=1000/60}if(E.own===o)E.ball.y=o.e.y+.7;else{E.ball.x+=E.ball.vx/60;E.ball.y+=E.ball.vy/60}E.t+=1/60;e2TkRun(E,1/60)}
    R.n++;if(M.fo[0])R.foul++;else if(E.own!==o)R.won++;if(Object.keys(M.yc).length)R.y++}return JSON.stringify(R)})()`));
  const back=go('slide',48.2,6),front=go('slide',52.9,0),stand=go('lunge',48.9,5.5),fs=go('lunge',52,0),m=JSON.stringify({back,front,stand,fs});
  assert.ok(back.foul>30&&back.y===back.foul,m);assert.ok(front.won>28&&front.y===0,m);assert.ok(fs.won>34&&fs.foul===0,m);assert.equal(stand.y,0,m);assert.ok(stand.won<6,m);
  // last man: red for the slide from behind, yellow for any other foul; third foul: yellow
  const last=run(`(()=>{const q=M.pl.find(p=>p.side===0&&p.slot===5),o=M.pl.find(p=>p.side===1&&p.slot===9);o.e.y=80;for(const p of M.pl)if(p.side===0&&p!==q)p.e.y=30;const a=e2Thru(q,o);M.pf={};
   return [a,e2Card(M,q,1,1,1,1)[0],e2Card(M,q,0,1,0,0)[0],e2Card(M,q,0,0,0,0),e2Card(M,q,0,0,0,0)[0]]})()`);
  assert.deepEqual(last,[true,2,1,[1,'Third foul'],0]);
 });
 test('a live guest sees the free kick and the card from his own side',()=>{
  const r=run(`(()=>{window.setup(9,75,75,1);const out=[],old=note;note=(...a)=>out.push(a);try{
   lvEvent(['fk','f',0,'Your free kick','Vera: late tackle',-1]);
   lvEvent(['fk','y',1,'Yellow card','Obeng: late slide tackle. Free kick to ABC',4]);
   lvEvent(['fk','r',0,'Red card','Vera: slide tackle from behind. Penalty to you',-1]);
   lvEvent(['fk','f',1,'Penalty','Obeng: late tackle',-1])}finally{note=old}
   return {out,ab:M.B.ab,yc:Object.keys(M.yc),p:M.pl[15].side+'-'+M.pl[15].id}})()`);
  assert.deepEqual(r.out[0].slice(0,4),['f',1,'Free kick to '+r.ab,'Vera: late tackle']);
  assert.deepEqual(r.out[1].slice(0,4),['y',0,'Yellow card','Obeng: late slide tackle. Your free kick']);
  assert.deepEqual(r.out[2].slice(0,4),['r',1,'Red card','Vera: slide tackle from behind. Penalty']);
  assert.deepEqual(r.out[3].slice(0,3),['f',0,'Penalty']);assert.deepEqual(r.yc,[r.p]);
 });
test('robbed: he cannot win it straight back by himself, and nobody tackles for you while the stick is at rest',()=>{
 const r=run(`(()=>{window.setup(9,75,75,1);M.ctl={jx:0,jy:0,me:null,press:null,mode:''};const E=M.e2,o=pl(0,9),q=pl(1,4);const idle=(M.ctl.me=o,e2Idle(o));M.ctl.jx=.8;const act=e2Idle(o),mate=e2Idle(pl(0,8)),ai=e2Idle(q);M.ctl.jx=0;
  const R=Math.random;let back=0;for(const p of M.pl){p.pose=null;p.e.skill=null;if(p!==o&&p!==q){p.e.x=3;p.e.y=p.side?8:97}}
  o.e.x=34;o.e.y=45;q.e.x=34;q.e.y=44.2;E.dead=null;E.kick=null;E.own=q;o.e.tk=0;o.e.beat=0;M.ctl.jx=1;o.e.rob=E.t+1;for(let i=0;i<40;i++){o.e.tk=0;e2Tackles(E,.016);if(E.own!==q)back++}return [idle,act,mate,ai,back]})()`);
 assert.deepEqual([...r],[true,false,false,false,0]);
});
test('a match for points goes on where it stopped when the page is reloaded, also with ten men and in the shoot-out',()=>{
  const r=run(`(()=>{mkDrop();const A=Object.assign(aiTeam(CLUBS[0],75),{me:1}),B=aiTeam(CLUBS[1],75),go=(b=B,k='season 5 3 7')=>{startMatch(A,b,{title:'t',ko:1,keep:k},()=>({mode:'none',c:0,n:''}));const kept=!!M.kept;M.preIntro=0;M.paused=0;for(const q of M.q.splice(0))if(q.k==='call')q.fn();return kept};
   const first=go();M.g=[1,2];M.min=63;const E=M.e2;E.half=2;E.mt=63.4;E.st1=1;M.subs=[2,0];M.mods[1][4]=0;const xi=M.sq[0].xi.slice();E.own=pl(1,9);mkSave();
   const again=go(),e=M.e2,o=[first,again,M.g.join(),M.min,e.half,e.mt,M.subs[0],pl(1,4).gone,M.sq[0].xi.join()===xi.join(),e.dead.k,e.dead.s];
   const other=go(aiTeam(CLUBS[2],75)),next=(mkRead(mkId(B,{keep:'season 5 4 7'}))===null);
   go(B,'cup 1 2');const E2=M.e2;E2.half=2;E2.mt=95;M.min=95;e2SoStart(E2,()=>{});e2SoRes(E2,0,0);E2.dead=null;e2SoRes(E2,1,0);go(B,'cup 1 2');const k=M.kept;e2SoStart(M.e2,()=>{});o.push(other,next,M.e2.so.k.join(),M.e2.so.s.join());mkDrop();return o})()`);
  assert.deepEqual([...r],[false,true,'1,2',63,2,63.4,2,1,true,'ko',1,false,true,r[13],r[14]]);
  assert.match(r[13],/^[12],0$/);
});

test('a shot goes where the stick points, and good shooters are closer to it',()=>{
  const r=run(`(()=>{const A=(x,y,jx,jy)=>{const v=e2ShotAim(0,x,y,jx,jy);return v==null?null:v-34};
   const spread=st=>{window.setup(3,st,st,1);for(let i=0;i<4000&&!M.e2;i++)tick(16,i*16);const E=M.e2;if(!M.ctl)M.ctl={jx:0,jy:0,me:null};let n=0,q=0;for(let i=0;i<400;i++){E.dead=null;E.shot=null;E.kick=null;const o=pl(0,9);o.e.x=34;o.e.y=16;o.e.vx=o.e.vy=0;Object.assign(E.ball,{x:34,y:16,z:0,vx:0,vy:0,vz:0});E.own=o;e2Act(E,o,{k:'shot',xg:.2,pw:.6,aim:.4,aimY:-.9});const k=E.kick;E.kick=null;e2ShotStart(E,k,e2At(o),0);if(E.shot.plan){n++;q+=(E.shot.plan.x-k.tx)**2}}return Math.sqrt(q/n)};
   return [A(34,16,0,-1),A(34,16,.3,-.95),A(34,16,.7,-.7),A(34,16,-.7,-.7),A(52,14,-.79,-.61),A(52,14,0,-1),A(34,16,0,0),spread(55),spread(88)]})()`);
  assert.ok(Math.abs(r[0])<.01);assert.ok(r[1]>1&&r[1]<2.2);assert.ok(r[2]>3&&r[2]<3.5);assert.ok(Math.abs(r[2]+r[3])<.01);
  assert.ok(Math.abs(r[4])<.3);assert.ok(r[5]>2.5);assert.equal(r[6],null);assert.ok(r[8]<.6&&r[7]<1.2&&r[8]<r[7],r.slice(7).join());
});

test('the keeper comes off his line and saves what is hit straight at him, a better keeper saves more',()=>{
  const r=run(`(()=>{const rate=(g,jx)=>{window.setup(7,75,g,1);for(let i=0;i<4000&&!M.e2;i++)tick(16,i*16);const E=M.e2,o=pl(0,9),gk=e2GK(1);let n=0,y=0;for(let i=0;i<500;i++){E.dead=null;E.shot=null;E.kick=null;M.pl.forEach(p=>{p.pose=null;p.e.vx=p.e.vy=0;if(p.slot){p.e.x=p.side?34:60;p.e.y=p.side?10:60}});o.e.x=34;o.e.y=17;E.own=o;Object.assign(E.ball,{x:34,y:17,z:0,vx:0,vy:0,vz:0});e2Shape(E,gk,0);gk.e.x=gk.e.tx;gk.e.y=y=gk.e.ty;e2Act(E,o,{k:'shot',xg:.2,pw:.6,aim:jx,aimY:-.8});const k=E.kick;E.kick=null;e2ShotStart(E,k,e2At(o),0);if(E.shot.plan)n+=E.shot.plan.save?1:0}return[n/500,y]};
   return [...rate(75,0),rate(75,.3)[0],rate(60,.3)[0],rate(90,.3)[0]]})()`);
  assert.ok(r[0]>.85,'straight '+r[0]);assert.ok(r[1]>2.5&&r[1]<4,'line '+r[1]);assert.ok(r[2]<r[0]);assert.ok(r[3]<r[2]&&r[2]<r[4],r.slice(2).join());
});

test('the whistle waits for the attack to be played out, but not for ever, and goes at once in midfield',()=>{
 const r=run(`(()=>{const out=[];
  const go=(half,y,keep)=>{window.setup(5,75,75,1);for(let i=0;i<120;i++)e2Tick(1000/60,i*17);const E=M.e2;E.dead=null;E.shot=null;E.kick=null;E.pass=null;E.half=half;E.st1=E.st2=1;E.stop=2;E.mt=(half===1?45:90)+2;M.min=Math.floor(E.mt);
   const o=pl(0,9);const hold=()=>{E.own=o;o.pose=null;o.e.x=E.ball.x=30;o.e.y=E.ball.y=y;o.e.vx=o.e.vy=E.ball.vx=E.ball.vy=0;E.dead=null;E.shot=null;E.kick=null;E.pass=null};hold();let n=0;const done=()=>E.half!==half||M.over||E.dead&&/ht|ft/.test(E.dead.k);
   for(;n<4000&&!done();n++){if(n<keep)hold();else if(n===keep){E.own=pl(1,5);E.own.e.x=E.ball.x=30;E.own.e.y=E.ball.y=20;E.dead=E.shot=E.kick=E.pass=null}else if(!E.dead){E.shot=E.kick=E.pass=null;E.own=pl(1,5);E.own.e.x=E.ball.x;E.own.e.y=E.ball.y=20}e2Tick(1000/60/E2C.SPD,n*17)}
   return[n,+(E.half===half?E.mt:47).toFixed(1)]};
  for(const h of[1,2])out.push(go(h,75,0+9999),go(h,20,300),go(h,20,9999));return out})()`);
 for(const[mid,att,ever]of[r.slice(0,3),r.slice(3)]){assert.ok(mid[0]<80,'midfield '+mid);assert.ok(att[0]>300&&att[0]<380,'attack '+att);assert.ok(ever[0]>1200&&ever[0]<2100,'limit '+ever)}
});

test('nobody in your team tackles unless you press the button, with the stick at rest or not, and Tackle still works',()=>{
 const sim=idle=>run(`(()=>{let tk=0,own=0,near=0,n=0,close=0;for(const sd of[3,8,21,34,55]){window.setup(sd,78,78,1);const old=e2TkStart;
   e2TkStart=function(E,q,k,mine,a){if(q.side===0&&!mine)tk++;return old(E,q,k,mine,a)};
   M.ctl={jx:0,jy:0,me:null,press:null,mode:''};const E=M.e2;for(let i=0;i<60*70;i++){const o=E.own;if(o&&o.side===1&&!E.dead){own++;const me=M.ctl.me;if(${idle}){M.ctl.jx=M.ctl.jy=0;M.ctl.press=null}else if(me){const x=o.e.x-me.e.x,y=o.e.y-me.e.y,l=Math.hypot(x,y)||1;M.ctl.jx=x/l;M.ctl.jy=y/l}
     if(me&&o.slot){const d=Math.hypot(o.e.x-me.e.x,o.e.y-me.e.y);n++;if(d<1.3)close++}}else{M.ctl.jx=M.ctl.jy=0;/* start again after a stop, and give the ball away */if(i%40===0){if(!o||E.dead||o.side===0)M.ctl.press='a';if(o&&o.side===0&&!E.dead&&!E.kick){const w=pl(1,8);E.ball.x=w.e.x;E.ball.y=w.e.y;E.own=w;e2Gain(E,w,0)}}}e2Tick(1000/60,i*1000/60)}e2TkStart=old}
   return [tk,own,close/Math.max(1,n)]})()`);
 const a=sim(true),b=sim(false);assert.ok(a[1]>1500,String(a[1]));assert.equal(a[0],0);assert.equal(b[0],0,'nor while you steer');assert.ok(b[2]>a[2]*1.4);
 const p=run(`(()=>{window.setup(9,75,75,1);M.ctl={jx:0,jy:0,me:null,press:null,mode:''};const E=M.e2,o=pl(0,9),q=pl(1,4);for(const p of M.pl){p.pose=null;p.e.skill=null;if(p!==o&&p!==q){p.e.x=3;p.e.y=p.side?8:97}}
  o.e.x=34;o.e.y=45;q.e.x=34;q.e.y=44.2;E.dead=null;E.kick=null;E.own=q;M.ctl.me=o;o.e.tk=0;o.e.beat=0;let n=0;const old=e2TkStart;E.ball.x=34;E.ball.y=44.6;e2TkStart=function(){n++};M.ctl.press='a';e2Ctl(E,0);e2Tackles(E,.016);e2TkStart=old;return n})()`);
 assert.equal(p,1);
});
test('thumb off the stick: the man you steer jogs slowly towards the ball',()=>{
 const r=run(`(()=>{const out=[];for(const own of[1,0]){window.setup(9,75,75,1);M.ctl={jx:0,jy:0,me:null,press:null,mode:''};const E=M.e2,o=pl(0,9),q=pl(1,4);for(const p of M.pl){p.pose=null;p.e.skill=null;if(p!==o&&p!==q){p.e.x=p.side?3:65;p.e.y=p.side?8:100}}
  o.e.x=34;o.e.y=60;o.e.vx=o.e.vy=0;q.e.x=34;q.e.y=44;E.dead=null;E.kick=null;E.pass=null;E.ball.x=34;E.ball.y=44;E.ball.z=E.ball.vx=E.ball.vy=E.ball.vz=0;M.ctl.me=o;let v=0;for(let i=0;i<90;i++){E.own=own?q:null;q.e.x=34;q.e.y=own?44:4;q.e.vx=q.e.vy=0;E.ball.x=34;E.ball.y=44;e2Ctl(E,0);e2Move(E,1/60);v=Math.max(v,Math.hypot(o.e.vx,o.e.vy))}
  out.push(M.ctl.me===o,o.e.y<58&&o.e.y>50,v>1.5&&v<4.2)}return out})()`);
 assert.deepEqual([...r],[true,true,true,true,true,true]);
});
test('your men bring a high ball down, and head it only when you pressed Pass or Shoot before it came; the computer heads as before',()=>{
 const go=(press,y,side=0)=>run(`(()=>{let head=0,got=0,shot=0,first=null;for(let n=0;n<12;n++){window.setup(40+n,78,78,1);const E=M.e2,s=${side},p=pl(s,9),by=pl(s,7),Y=${y};M.ctl={jx:0,jy:0,me:null,press:null,mode:'att'};for(const q of M.pl){q.pose=null;q.e.skill=null;if(q!==p&&q.slot){q.e.x=3;q.e.y=60}}
  p.e.x=34;p.e.y=s?105-Y:Y;p.e.vx=p.e.vy=0;E.dead=null;E.kick=null;E.own=null;E.shot=null;E.lt=by;E.lts=s;E.kickT=E.t-1;E.tid=(E.tid||1)+1;const b=E.ball;b.x=22;b.y=p.e.y;b.z=1.6;b.vx=12;b.vy=0;b.vz=5.1;E.pass={s,by,to:p,t:E.t,live:1,air:{x:34,y:p.e.y,t:E.t+1},off:null};
  if(${JSON.stringify(press)})M.ctl.buf={k:${JSON.stringify(press)},t:E.t};let d=0;
  for(let i=0;i<120&&!d;i++){E.t+=1/60;p.e.vx=p.e.vy=0;p.e.x=34;e2Ball(E,1/60);if(p.pose==='nod'||p.pose==='header')d=1;if(E.shot&&!E.shot.done)shot++;if(!d&&!E.own)e2Loose(E,1/60);if(p.pose==='nod'||p.pose==='header'){d=1;for(let j=0;j<30&&E.lt!==p;j++){E.t+=1/60;e2Ball(E,1/60);e2Loose(E,1/60)}if(E.shot&&!E.shot.done)shot++}if(E.own===p){got++;d=2}}if(d===1)head++}return [head,got,shot]})()`);
 const none=go(null,10),mid=go(null,45),pass=go('a',45),pbox=go('a',10),shoot=go('b',9),ai=go(null,45,1),ai2=go(null,16,1);
 assert.equal(none[0],0);assert.equal(mid[0],0);assert.ok(none[1]>=8&&mid[1]>=8,JSON.stringify([none,mid]));assert.ok(pass[0]>=10,'asked for a pass '+JSON.stringify(pass));assert.ok(pbox[0]>=10&&pbox[2]===0,JSON.stringify(pbox));assert.ok(shoot[0]+shoot[2]>=10&&shoot[2]>=8,JSON.stringify(shoot));assert.ok(ai[1]>=8,'alone in midfield he takes it down '+JSON.stringify(ai));assert.ok(ai2[0]+ai2[2]>=8,JSON.stringify(ai2));
});

test('a ball out of the air is met by the head, the chest or the boot, not turned round a metre away',()=>{
 const f=readFileSync(movesPath);
 const r=run(`(()=>{const raw=Uint8Array.from(atob('${f.toString('base64')}'),c=>c.charCodeAt(0));mvParse(raw.buffer);const out=[],at=(m,o)=>[0,1,2].map(i=>m[12+i]+m[i]*o[0]+m[4+i]*o[1]+m[8+i]*o[2]);
  for(const[k,z,vy,ang]of[['header',2.5,0,0],['header',2.35,3,1.2],['nod',2,0,0],['nod',1.9,3,-1],['chest',1.4,0,0],['kick',.8,2,1.2],['kick',1.05,0,-2]]){window.setup(714,88,75,1);const E=M.e2,b=E.ball,p=pl(1,9),vol=k==='kick',man=pl(0,5),C={};M.ctl=null;E.own=E.dead=E.shot=E.kick=E.lt=null;E.lts=1;E.t=2;E.tid=1;
   for(const q of M.pl)if(q!==p){q.e.x=q.side?1:67;q.e.y=5+q.slot*8;q.e.vx=q.e.vy=0;q.pose=null}
   const Y=vol?92:30,T=.75,v=13,ux=Math.sin(ang),uy=Math.cos(ang);Object.assign(p.e,{x:34,y:Y,vx:0,vy,cd:9,vo:-1});p.pose=null;E.pass={live:1,s:1,by:pl(1,3),off:[],to:p};
   Object.assign(b,{x:34+ux*v*T,y:Y+vy*T+uy*v*T,z,vx:-ux*v,vy:-uy*v,vz:.5*E2C.G*T,w:0});let now=1000,R=null;const R0=Math.random;Math.random=()=>.1;
   for(let i=0;i<70&&!R;i++){if(k!=='chest'&&!vol)Object.assign(man.e,{x:p.e.x+1.6,y:p.e.y-1.2,cd:9,tk:9});E.t+=1/60;b.z+=b.vz/60;b.vz-=E2C.G/60;b.x+=b.vx/60;b.y+=b.vy/60;p.e.vx=0;p.e.vy=vy;p.e.y+=vy/60;if(p.pose)p.pt+=1000/60;const c={...b},id=E.tid;e2Loose(E,1/60);p.ph+=vy/60/strideLength(vy||1,0,0)*Math.PI*2;e2Sync(E);now+=16.67;const O=g3Rig(p,g3Pose(p,now,16.67));
    if(E.tid!==id||E.own===p){const q=vol?[at(O.ftL,[0,0,.09]),at(O.ftR,[0,0,.09])]:[k==='chest'?at(O.torso,[0,.30,.27]):at(O.head,[0,.12,.24])];R=Math.min(...q.map(a=>Math.hypot(a[0]-c.x,a[2]-c.y,a[1]-c.z-.14)))}}
   Math.random=R0;out.push([k,z,p.pose,R==null?9:+R.toFixed(2)])}MVLIB=null;return out})()`);
 for(const[k,z,pose,d]of r)assert.ok(pose===k&&d<.27,JSON.stringify(r.map(q=>[...q])));
});

test('Shoot pressed while a pass is on its way: he strikes it first time, and a pass without it is still taken down',()=>{
 const r=run(`(()=>{const out=[];for(const press of[1,0])for(let z=0;z<8;z++){window.setup(200+z,80,80,1);const E=M.e2,b=E.ball,p=pl(0,9),by=pl(0,7);M.ctl={jx:.3,jy:-.6,me:p,press:null,mode:'att',gr:1};E.own=E.dead=E.shot=E.kick=null;E.lt=by;E.lts=0;E.tid=9;for(const q of M.pl)if(q!==p){q.e.x=q.side?2:66;q.e.y=40+q.slot*4;q.pose=null}
   Object.assign(p.e,{x:34+(z%5-2)*3,y:14,vx:0,vy:0,cd:9});p.pose=null;Object.assign(b,{x:p.e.x+11,y:16,z:0,vz:0,vx:-13.5,vy:-2.4,w:4});E.pass={s:0,by,to:p,t:E.t,live:1,off:[],y0:30};if(press){M.ctl.buf={k:'b',t:E.t};M.ctl.pw=.5}
   let held=0,shot=0;for(let i=0;i<80&&!shot;i++){E.t+=1/60;e2Ball(E,1/60);p.e.vx=p.e.vy=0;if(!E.own)e2Loose(E,1/60);if(E.own===p)held=1;if(E.shot)shot=1}out.push([press,shot,held])}return out})()`);
 assert.ok(r.filter(q=>q[0]&&q[1]&&!q[2]).length>=7,JSON.stringify(r.map(q=>[...q])));assert.ok(r.filter(q=>!q[0]).every(q=>!q[1]),JSON.stringify(r.map(q=>[...q])));
});

test('your clock waits for set pieces and celebrations, and runs in open play and in the computer\'s own matches',()=>{
 const r=run(`(()=>{const out=[];for(const you of[1,0])for(const k of['fk','corner','throw','goal']){window.setup(31,78,78,1);const E=M.e2;M.ctl=you?{jx:0,jy:0,me:null,press:null,mode:''}:null;E.dead=null;E.mt=20;M.min=20;if(k==='goal')E.dead={k:'goal',t:0,s:0,gy:0};else e2Restart(k,0,k==='throw'?.6:k==='corner'?.6:30,k==='corner'?.6:25);
   const a=E.mt;let n=0;for(;n<30&&E.dead&&E.dead.k===k;n++)e2Tick(1000/60,n*16);out.push(E.mt>a)}window.setup(31,78,78,1);const E=M.e2;M.ctl={jx:0,jy:0,me:null,press:null,mode:''};E.dead=null;E.kick=null;E.mt=20;E.own=pl(1,5);const a=E.mt;for(let i=0;i<10;i++)e2Tick(1000/60,i*16);out.push(E.mt>a);return out})()`);
 assert.deepEqual([...r],[false,false,false,false,true,true,true,true,true]);
});
test('your shot goes where you aim, also with a man on your back, and the corner beats the middle',()=>{
 const r=run(`(()=>{const A=e2At,out=[];for(const aim of[.75,0]){let g=0,sq=0,nn=0;for(let i=0;i<240;i++){if(i%80===0){window.setup(100+i,75,75,1);M.ctl={jx:0,jy:0,me:null,press:null,mode:''}}const E=M.e2,p=pl(0,9),q=pl(1,4),K=pl(1,0);for(const r of M.pl){r.pose=null;r.e.skill=null;r.e.vx=r.e.vy=0;if(r!==p&&r!==K&&r.slot){r.e.x=r.side?3:65;r.e.y=60}}
  p.e.x=34;p.e.y=22;p.e.vy=-6.5;K.e.x=34;K.e.y=2;q.e.x=34.9;q.e.y=22.6;E.dead=null;E.own=p;E.kick=null;E.shot=null;E.ball.x=34;E.ball.y=21.6;E.ball.z=0;E.ball.cu=0;e2At=r=>{const a={...A(r)};if(r===p){a.sho=88;a.phy=70}if(r===K)a.gk=70;return a};
  e2Act(E,p,{k:'shot',xg:.1,pw:.6,aim:Math.sin(aim),aimY:-Math.cos(aim)});const k=E.kick,tx=k.tx;E.kick=null;e2Launch(E,k);const P=E.shot&&E.shot.plan;if(P){nn++;sq+=(P.x-tx)**2;if(P.on&&!P.save)g++}e2At=A}out.push(Math.sqrt(sq/nn),g/240)}return out})()`);
 assert.ok(r[0]<.7&&r[2]<.7,JSON.stringify([...r]));assert.ok(r[1]>r[3]*2,JSON.stringify([...r]));
});

test('a direct free kick: the wall stands in a straight line, your own men leave the lane to goal and never stop the shot',()=>{
 const r=run(`(()=>{let bad=0,lane=0,n=0,own=0,wide=0;for(let i=0;i<12;i++){window.setup(60+i,80,75,1);const E=M.e2;M.min=20;M.ctl={jx:0,jy:0,me:null,press:null,mode:''};const X=22+i*2,Y=19+i%4*2;for(const p of M.pl)if(p.slot&&p.side===0&&p.slot>6){p.e.x=X+(p.slot-8)*1.5;p.e.y=Y-6}
   E.dead=null;E.kick=null;E.own=null;e2Restart('fk',0,X,Y);const D=E.dead;for(let j=0;j<60*11&&E.dead===D&&!(D.arm&&D.t>4.5);j++)e2Tick(1000/60,j*16);if(E.dead!==D||!D.wall)continue;n++;
   const L=Math.hypot(34-X,Y),ux=(34-X)/L,uy=-Y/L,F=p=>(p.e.x-X)*ux+(p.e.y-Y)*uy,S=p=>(p.e.x-X)*uy-(p.e.y-Y)*ux;const f=D.wall.map(F);if(Math.max(...f)-Math.min(...f)>.4)bad++;const l=D.wall.map(S).sort((a,b)=>a-b);if(l[2]-l[0]>1.7||l[2]-l[0]<.9)wide++;
   for(const p of M.pl)if(p.side===0&&p.slot&&p!==D.taker&&F(p)>0&&F(p)<L&&Math.abs(S(p))<1.8)lane++;
   const u=Math.atan2(34-X,Y);M.ctl.jx=Math.sin(u+.3);M.ctl.jy=-Math.cos(u+.3);M.ctl.pw=.7;M.ctl.press='b';for(let j=0;j<120;j++){e2Tick(1000/60,j*16);if(E.shot&&!E.shot.done&&E.own&&E.own.side===0)own++}
   for(let j=0;j<30&&E.dead;j++)e2Tick(1000/60,j*16);if(!E.dead&&D.wall.some(p=>p.e.hug))bad+=10}return [n,bad,wide,lane,own]})()`);
 assert.ok(r[0]>=9,JSON.stringify([...r]));assert.deepEqual([...r].slice(1),[0,0,0,0]);
});
test('a goal is celebrated by the crowd, not out in the middle among the opponents',()=>{
 const r=run(`(()=>{const out=[];for(let i=0;i<18;i++){window.setup(80+i,78,78,1);const E=M.e2,p=pl(0,9);M.ctl={jx:0,jy:0,me:null,press:null,mode:''};M.celL=1+i%6;p.e.x=[34,41,25,48,20,36][i%6];p.e.y=[8,14,20][i%3];p.e.vx=0;p.e.vy=-5;E.own=null;E.kick=null;E.dead={k:'goal',t:0,s:1,cy:0,scorer:p};for(let j=0;j<60*6;j++){E.dead.t=Math.min(E.dead.t,E.dead.up?E.dead.up+1:99);e2Tick(1000/60,j*16);if(!E.dead||E.dead.k!=='goal')break}out.push([E.dead&&E.dead.cel,Math.round(p.e.x),Math.round(p.e.y)])}return out})()`);
 for(const[c,x,y]of r)assert.ok((x<11||x>57||y<7)&&y<46,JSON.stringify(r.map(q=>[...q])));
});

test('the computer throws the ball in once, and it leaves his hands as his arms come through',()=>{
 const r=run(`(()=>{const out=[];for(let i=0;i<8;i++){window.setup(300+i,78,78,1);const E=M.e2;M.min=20;for(let j=0;j<120;j++)e2Tick(1000/60,0);E.dead=null;E.kick=E.pass=E.own=null;for(const q of M.pl)q.pose=null;e2Restart('throw',i%2,i%3?-.1:68.1,40);const D=E.dead,tk=D.taker;let up=0,back=0,at=null,l=0;for(let j=0;j<60*12;j++){e2Tick(1000/60,j*16.7);if(tk.pose==='throwin'){if(!tk.pt)up++;if(tk.pt<l)back++;l=tk.pt}if(E.pass&&at==null){at=(tk.pt||0)/900;break}}out.push([up>5,back,at>.4&&at<.68])}return out})()`);
 assert.deepEqual(r,Array(8).fill([true,0,true]));
});
test('with the ball in his hands your keeper goes where you push, never leaves the penalty area, and can still play it',()=>{
 const r=run(`(()=>{const out=[];for(const[jx,jy]of[[1,0],[-1,0],[0,-1],[0,1],[.7,-.7],[0,0]]){window.setup(77,78,78,1);const E=M.e2;M.min=20;for(let i=0;i<60;i++)e2Tick(1000/60,0);E.dead=null;E.own=E.kick=E.shot=E.pass=null;M.ctl={jx,jy,me:null,press:null,mode:''};const g=pl(0,0);g.pose=null;g.e.x=34;g.e.y=99;g.e.vx=g.e.vy=0;e2Restart('gkh',0,34,99,g);const D=E.dead;let far=0,ok=1,near=1,v=0;
  for(let i=0;i<60*5;i++){e2Tick(1000/60,i*16.7);if(E.dead!==D)break;far=Math.max(far,e2h(g.e.x-34,g.e.y-99));v=Math.max(v,e2h(g.e.vx,g.e.vy));if(g.e.x<34-20.16||g.e.x>34+20.16||g.e.y<105-16.5||g.e.y>105)ok=0;if(e2h(E.ball.x-g.e.x,E.ball.y-g.e.y)>.5)near=0}
  const held=E.dead===D;M.ctl.press='a';let gone=0;for(let i=0;i<90;i++){e2Tick(1000/60,9000+i*16.7);if(E.dead!==D)gone=1}out.push([Math.round(far),ok,near,held,gone,Math.round(v)])}M.ctl=null;return out})()`);
 for(const[i,q]of r.entries()){assert.ok(i===5?q[0]===0:q[0]>=(i===3?4:9),JSON.stringify(r.map(q=>[...q])));assert.deepEqual([...q].slice(1,5),[1,1,true,1],JSON.stringify(r.map(q=>[...q])))}
});
test('the ball is never pulled to a foot: whoever has it, it moves no faster than it can be rolled',()=>{
 const r=run(`(()=>{let top=0,n=0,jump=0;for(let z=0;z<8;z++){window.setup(910+z,80,80,1);const E=M.e2;M.ctl={jx:0,jy:0,me:null,press:null,mode:''};let P=null;for(let i=0;i<60*120&&!M.over;i++){if(E.dead&&E.dead.k==='ht')e2Resume();if(i%40===0){M.ctl.jx=Math.random()*2-1;M.ctl.jy=Math.random()*2-1}M.ctl.press=E.dead?'a':null;const o0=E.own,d0=E.dead,k0=E.kick;e2Tick(1000/60/1.4,i*11.9);const o=E.own,b=E.ball;if(E.dead||d0||E.rep){P=null;continue}if(P&&o&&o===o0&&o.slot&&(k0===E.kick)){n++;const v=e2h(b.x-P[0],b.y-P[1])*60;if(v>top)top=v;if(v>22)jump++}P=[b.x,b.y]}}M.ctl=null;return[n,Math.round(top),jump]})()`);
 assert.ok(r[0]>10000&&r[2]<=r[0]*.0005&&r[1]<30,JSON.stringify([...r]));
});
test('the ball stays with the man who has it, yours and theirs, while he runs, turns and stops',()=>{
 const r=run(`(()=>{const D=[[],[]];for(let z=0;z<8;z++){window.setup(400+z,80,80,1);const E=M.e2;M.ctl={jx:0,jy:-1,me:null,press:null,mode:''};let an=0;for(let i=0;i<60*150&&!M.over;i++){if(E.dead&&E.dead.k==='ht')e2Resume();if(i%35===0)an+=(Math.random()-.5)*(i%3?2:6);const q=i%300<40?0:1;M.ctl.jx=Math.sin(an)*q;M.ctl.jy=Math.cos(an)*q;M.ctl.press=E.dead?'a':null;const o0=E.own;e2Tick(1000/60/1.4,i*11.9);const o=E.own;if(E.dead||!o||o!==o0||!o.slot)continue;D[o.side].push(e2h(E.ball.x-o.e.x,E.ball.y-o.e.y))}}M.ctl=null;return D.map(d=>{d.sort((a,b)=>a-b);return[d.length,d[d.length>>1],d[d.length*.9|0],d[d.length*.98|0]].map(v=>+v.toFixed(2))})})()`);
 const m=JSON.stringify(r.map(q=>[...q]));assert.ok(r[0][0]>5000&&r[0][2]<1&&r[0][3]<1.4,m);assert.ok(r[1][0]>5000&&r[1][1]<.9&&r[1][2]<2&&r[1][3]<2.8,m);
});
test('weather and time of day: a saved match keeps both, and the test menu is not in the real game',()=>{
 const r=run(`(()=>{const a=aiTeam(CLUBS[0],70),b=aiTeam(CLUBS[1],70),f=o=>{const m=newMS(a,b,1,o);return[m.wx,m.tod]};S.mod={tod:'dusk',wx:'snow'};const q=[f({wx:'rain',tod:'night'}),f({wx:'night'}),f({wx:'day',tod:'dusk'})];let odd=0;for(let i=0;i<200;i++)if(f({})[0]==='snow')odd++;odd=odd>40?1:0;const c=S.coins;ACT.modSet('tod:day');q.push([S.mod.tod,odd]);S.mod=null;return q})()`);
 assert.deepEqual(r.map(q=>[...q]),[['rain','night'],['night','night'],['day','dusk'],['dusk',0]]);
});
test('sunset comes up by itself in ordinary matches, always dry, and a match sent as sunset is one',()=>{
 const r=run(`(()=>{const a=aiTeam(CLUBS[0],70),b=aiTeam(CLUBS[1],70),n={};for(let i=0;i<1500;i++){const m=newMS(a,b,1,{}),k=m.wx+'/'+m.tod;n[k]=(n[k]||0)+1}const d=newMS(a,b,1,{wx:'dusk'}),o=newMS(a,b,1,{wx:'day'});return[Object.keys(n).sort().join(),n['day/dusk']/1500,d.wx,d.tod,o.tod,wxName(d)]})()`);
 assert.equal(r[0],'day/day,day/dusk,night/night,rain/day,snow/day');assert.ok(r[1]>.13&&r[1]<.23,r[1]);assert.deepEqual([...r].slice(2,5),['day','dusk','day']);assert.match(r[5],/Sunset/);
});
test('setting off, pulling up and turning are recorded movements that start, end and never touch the match',()=>{
 const f=readFileSync(movesPath);
 const r=JSON.parse(run(`(()=>{const s='${f.toString('base64')}',b=Uint8Array.from(atob(s),c=>c.charCodeAt(0));mvParse(b.buffer);window.setup(400,80,80,1);const q=pl(0,9),out={};
  const go=(name,V)=>{Object.assign(q,{x:.5,y:.5,g3:null,pose:null,drive:0,cut:0});M.carrier=q;M.ball.x=.5;M.ball.y=name==='start'?.45:.55;const S=[];let vx=0,vy=0,t=1000,nan=0,gap=0,max=0;for(const[n,wx,wy]of V)for(let i=0;i<n;i++){const ox=vx,oy=vy,ax=wx-vx,ay=wy-vy,a=Math.hypot(ax,ay),l=.25;if(a>l){vx+=ax/a*l;vy+=ay/a*l}else{vx=wx;vy=wy}
    e2Balance(q,ox,oy,vx,vy,Math.hypot(vx,vy),1/60,false,1-Math.exp(-12/60));q.ph=(q.ph||0)+Math.hypot(vx,vy)/60/strideLength(Math.hypot(vx,vy))*6.283;q.vx=vx/68000;q.vy=vy/105000;q.x+=vx/60/68;q.y+=vy/60/105;t+=11.9;const k=JSON.stringify([q.x,q.y,q.ph,M.e2.ball.x]);
    const J=g3Pose(q,t,11.9),O=g3Rig(q,J);if(JSON.stringify([q.x,q.y,q.ph,M.e2.ball.x])!==k)throw Error('match changed');for(const k in O)for(const v of O[k])if(!Number.isFinite(v))nan++;const T=q.g3.tr;if(T){gap++;max=Math.max(max,gap);if(S[S.length-1]!==T.k)S.push(T.k)}else gap=0}out[name]=[S,nan,max,!!q.g3.tr]};
  go('start',[[20,0,0],[90,0,-6]]);go('stop',[[60,0,6.5],[90,0,0]]);go('turn',[[60,0,6.5],[90,6.5,0]]);go('half',[[60,0,6.5],[110,0,-6.5]]);go('straight',[[60,0,6]]);MVLIB=null;return JSON.stringify(out)})()`));
 for(const k in r){assert.equal(r[k][1],0);assert.equal(r[k][3],false,k);assert.ok(r[k][2]<75,k+r[k][2])}
 const m=JSON.stringify(r);assert.match(r.start[0].join(),/st[AB]/,m);assert.match(r.stop[0].join(),/spA/,m);assert.match(r.turn[0].join(),/tu[AB]/,m);assert.match(r.half[0].join(),/tuC/,m);
});
test('the computer touches the ball in step with the boot that swings through',()=>{
 const r=run(`(()=>{let ok=0,n=0;for(const sd of[412,413,414]){window.setup(sd,80,80,1);const E=M.e2;for(let i=0;i<60*120&&!M.over;i++){if(E.dead&&E.dead.k==='ht')e2Resume();const o=E.own,t=o&&o.e.tapAt;e2Tick(1000/60/1.4,i*11.9);if(o&&E.own===o&&o.slot&&!e2Hu(o)&&t!=null&&o.e.tapAt!==t&&o.e.tapAt!=null){n++;/* the boot that takes it is the one in the air in that step: it was a share of the touches at one point of the step, now it is every touch */const W=o.ph/Math.PI,k=Math.floor(W+.2);if((k&1?-1:1)===o.e.boot&&W-k<.6)ok++}}}return[n,ok/n]})()`);
 assert.ok(r[0]>60&&r[1]>.97,JSON.stringify([...r]));
});
test('your first touch: a good player kills the ball, a poor one lets a hard pass run, and it is the same every time',()=>{
 const r=run(`(()=>{const f=(ovr,v)=>{window.setup(400,ovr,75,1);const E=M.e2,q=pl(0,9);E.dead=E.kick=E.shot=E.pass=null;for(const o of M.pl)if(o!==q){o.e.x=2;o.e.y=o.slot*8}Object.assign(q.e,{x:34,y:52,vx:0,vy:0});Object.assign(E.ball,{x:33.6,y:52,z:0,vx:v,vy:0,vz:0});E.own=null;M.ctl={jx:0,jy:-1,me:q,press:null,mode:''};e2Gain(E,q,false);const x=q.e.ft?q.e.ft.x:0,k=q.trk;M.ctl=null;return[x,k]};return[f(90,20)[0],f(75,20)[0],f(58,20)[0],f(58,8)[0],f(58,20)[0],f(75,14)[1]]})()`);
 const m=JSON.stringify([...r]);assert.ok(r[0]===0&&r[1]>.1&&r[2]>r[1]&&r[3]<r[2]&&r[2]===r[4]&&r[2]<=1,m);assert.equal(r[5],3,m);
});
test('after taking a ball down he stands on from where the touch left his feet: no foot is dragged back',()=>{
 const f=readFileSync(movesPath);
 const r=JSON.parse(run(`(()=>{const s='${f.toString('base64')}',b=Uint8Array.from(atob(s),c=>c.charCodeAt(0));mvParse(b.buffer);const out=[];
  for(const[bx,by,py]of[[-3,-9,5],[0,-6,3],[0,-9,0]]){const V=[];for(let z=0;z<5;z++){window.setup(400+z,78,75,1);const E=M.e2,q=pl(0,9);E.dead=E.kick=E.shot=null;const clear=()=>{for(const o of M.pl)if(o!==q){o.e.x=2+o.side*2;o.e.y=o.slot*8;o.e.vx=o.e.vy=0}};clear();Object.assign(q.e,{x:34,y:50,vx:0,vy:py});Object.assign(E.ball,{x:34-bx*.45,y:50+(py-by)*.45,z:0,vx:bx,vy:by,vz:0});E.own=null;E.lt=pl(0,5);E.pass={s:0,by:E.lt,to:q,t:E.t,live:1,mode:'g'};M.ctl={jx:0,jy:0,me:q,press:null,mode:''};
   let t=1000,L=null,way=0,n=0;for(let i=0;i<130;i++){clear();e2Tick(1000/60/1.4,t);t+=11.9;const O=g3Rig(q,g3Pose(q,t,11.9)),W=['ftL','ftR'].map(k=>[O[k][12],O[k][14],O[k][13]]);if(E.own===q&&q.pose!=='trap'&&Math.hypot(q.e.vx,q.e.vy)<.1&&n++<40&&L)/* over the grass, that is: a boot he lifts to stand comfortably is a step, not a drag */W.forEach((w,j)=>{if(Math.min(w[2],L[j][2])<.09)way+=Math.hypot(w[0]-L[j][0],w[1]-L[j][1])});L=W}M.ctl=null;V.push([n,+way.toFixed(2)])}V.sort((a,b)=>a[1]-b[1]);out.push(V[2])}MVLIB=null;return JSON.stringify(out)})()`));
 for(const[n,w]of r)assert.ok(n>10&&w<.22,JSON.stringify(r));
});
test('duels: strength and balance decide shoulder to shoulder, and a man who shields the ball keeps it longer',()=>{
 const r=JSON.parse(run(`(()=>{const set=(p,phy,dri)=>{const c=matchCard(p);c.st=c.st.slice();c.st[5]=phy;c.st[3]=dri;c.st[4]=70};
  const go=(op,od,qp,into)=>{let lost=0,wob=0,off=0,n=0;for(let z=0;z<160;z++){window.setup(400+z,75,75,1);const E=M.e2,o=pl(0,9),q=pl(1,4);E.dead=E.kick=E.shot=E.pass=null;M.pl=[o,q];set(o,op,od);set(q,qp,60);M.ctl={jx:into||0,jy:-1,me:o,press:null,mode:''};Object.assign(o.e,{x:34,y:70,vx:0,vy:-5});Object.assign(q.e,{x:34.85,y:70,vx:0,vy:-5,beat:0,rob:0});Object.assign(E.ball,{x:34,y:69.4,z:0,vx:0,vy:-5});E.own=o;E.du=null;
    for(let i=0;i<80&&E.own===o&&o.pose!=='wobble'&&q.pose!=='stagger';i++){E.t+=1/60;o.e.vx=q.e.vx=0;o.e.vy=q.e.vy=-5;q.e.x=o.e.x+.85;q.e.y=o.e.y;e2Duel(E,1/60)}n++;if(E.own!==o)lost++;else if(o.pose==='wobble')wob++;else if(q.pose==='stagger')off++}M.ctl=null;return[lost/n,wob/n,off/n]};
  const hold=(op,qp)=>{let T=0;for(let z=0;z<60;z++){window.setup(400+z,75,75,1);const E=M.e2,o=pl(0,9),q=pl(1,4);E.dead=E.kick=E.shot=E.pass=null;set(o,op,75);set(q,qp,60);for(const p of M.pl)if(p!==o&&p!==q){p.e.x=2;p.e.y=p.slot*8}M.ctl={jx:0,jy:0,me:o,press:null,mode:''};Object.assign(o.e,{x:34,y:60,vx:0,vy:0,lf:[0,-1]});Object.assign(q.e,{x:34,y:57,vx:0,vy:1,beat:0,rob:0,tk:0});Object.assign(E.ball,{x:34,y:59.5,z:0,vx:0,vy:0});E.own=o;let i=0;for(;i<400&&E.own===o;i++){for(const p of M.pl)if(p!==o&&p!==q){p.e.x=2;p.e.y=p.slot*8}e2Tick(1000/60/1.4,1000+i*12)}T+=i/60}M.ctl=null;return T/60};
  return JSON.stringify([go(90,75,60),go(60,60,90),go(75,75,75),go(75,75,75,1),go(60,92,85),hold(90,65),hold(58,88)])})()`)),m=JSON.stringify(r);
 assert.ok(r[0][0]<.08&&r[0][2]>r[1][2]&&r[1][0]>r[0][0]+.1,m);assert.ok(r[3][0]+r[3][1]<r[2][0]+r[2][1],'into '+m);assert.ok(r[4][1]>r[4][0],'balance '+m);assert.ok(r[5]>r[6]+.2,'shield '+m);
});
test('with your thumb off the stick your men do not start a duel, and a wobble keeps him running',()=>{
 const r=run(`(()=>{window.setup(400,75,75,1);const E=M.e2,o=pl(1,9),q=pl(0,4);E.dead=E.kick=E.shot=E.pass=null;M.ctl={jx:0,jy:0,me:q,press:null,mode:''};Object.assign(o.e,{x:34,y:50,vx:0,vy:5});Object.assign(q.e,{x:34.9,y:50,vx:0,vy:5,beat:0,rob:0});Object.assign(E.ball,{x:34,y:50.5,z:0});for(const p of M.pl)if(p!==o&&p!==q)p.e.x=2;E.own=o;e2Duel(E,1/60);const a=!!E.du;M.ctl.jy=1;e2Duel(E,1/60);const b=!!E.du;M.ctl=null;o.pose=null;e2Wobble(o,1,600);const y=o.e.y;for(let i=0;i<20;i++){o.e.ty=o.e.y+8;o.e.tx=34;o.e.run=1;e2Move(E,1/60)}let bad=0;for(let i=0;i<=20;i++){o.pt=i*30;o.vy=5/105000;const O=g3Rig(o,g3Pose(o,500+i*16,16));for(const k in O)for(const v of O[k])if(!Number.isFinite(v))bad++}return[a,b,o.e.y-y>1.2,bad]})()`);
 assert.deepEqual([...r],[false,true,true,0]);
});
test('the computer uses its shoulder before its feet: a man who runs with the ball is not lunged at all the time',()=>{
 const r=run(`(()=>{let own=0,tk=0,du=0;for(let z=0;z<8;z++){window.setup(500+z,80,80,1);const E=M.e2,C=M.ctl={jx:0,jy:-1,me:null,press:null,mode:''},P=new Map();let ld=null;for(let i=0;i<60*150&&!M.over;i++){if(E.dead&&E.dead.k==='ht')e2Resume();const o=E.own;C.press=E.dead?'a':null;if(o&&o.side===0){const gx=34-o.e.x,gy=e2gy(0)-o.e.y,l=Math.hypot(gx,gy)||1;C.jx=gx/l;C.jy=gy/l;if(l<20&&!E.dead&&!E.kick)C.press='b'}else if(C.me&&o){const dx=o.e.x-C.me.e.x,dy=o.e.y-C.me.e.y,l=Math.hypot(dx,dy)||1;C.jx=dx/l;C.jy=dy/l}
  e2Tick(1000/60/1.4,1000+i*12);if(E.own&&E.own.side===0&&!E.dead)own++;for(const p of M.pl)if(p.side===1){if(p.pose!==P.get(p)&&/lunge|slide|barge/.test(p.pose||'')&&o&&o.side===0)tk++;P.set(p,p.pose)}const D=E.du;if(D&&D.o.side===0&&D.k==='run'){if(!ld||ld.q!==D.q)du++;ld=D}else ld=null}M.ctl=null}const m=own/3600;return[tk/m,du/m]})()`);
 assert.ok(r[0]<24&&r[1]>8,JSON.stringify([...r]));
});
test('the keeper picks the save after the shot, is on time, and his hands are at the ball',()=>{
 const f=readFileSync(movesPath);
 const r=JSON.parse(run(`(()=>{const s='${f.toString('base64')}',b=Uint8Array.from(atob(s),c=>c.charCodeAt(0));mvParse(b.buffer);const out={};
  for(const side of[0,1])for(const[nm,off,z,d,v]of[['low',.85,.15,16,20],['scoop',.1,.15,16,19],['catch',.1,1.1,16,19],['reach',.95,1.1,16,20],['up',.1,2.1,18,20],['dive',2.4,.3,18,20]]){let hand=[],kinds=new Set();for(let z0=0;z0<24;z0++){window.setup(900+z0,78,78,1);M.ctl=null;const E=M.e2,g=pl(1-side,0),gy=e2oy(1-side),dir=gy<52?1:-1,sg=z0%2?1:-1;E.dead=E.kick=E.pass=E.shot=E.own=null;const clear=()=>{for(const o of M.pl)if(o!==g){o.e.x=o.side?4:64;o.e.y=20+o.slot*6}};clear();
    const t=d/v;Object.assign(g.e,{x:34,y:gy+dir*1.6,vx:0,vy:0,rush:null});g.pose=null;Object.assign(E.ball,{x:34,y:g.e.y+dir*d,z:.1,vx:off*sg/t,vy:-dir*v*1.12,vz:(z-.1+.5*E2C.G*t*t)/t*1.04,cu:0});E.lt=pl(side,9);E.lts=side;E.tid++;E.shot={s:side,sh:9,t:E.t,x0:34,y0:E.ball.y,xg:.2,ty:'shot'};e2Plan(E);const p=E.shot.plan;if(!p||!p.on)continue;p.save=true;p.lean=0;
    let now=1000;for(let i=0;i<110;i++){clear();const live=E.shot&&!E.shot.done,q=[E.ball.x,E.ball.y,E.ball.z],k0=g.pose;e2Tick(1000/60/1.4,now);now+=11.9;const O=g3Rig(g,g3Pose(g,now,11.9));for(const k in O)for(const v of O[k])if(!Number.isFinite(v))throw Error('nan '+k);if(live&&(!E.shot||E.shot.done)){kinds.add(k0);hand.push(Math.min(...['hnL','hnR'].map(k=>{const m=O[k];return Math.hypot(m[12]-m[4]*.1-q[0],m[13]-m[5]*.1-q[2]-.14,m[14]-m[6]*.1-q[1])})));break}}}
   hand.sort((a,b)=>a-b);out[nm+side]=[[...kinds].join(),hand.length,+(hand[hand.length>>1]||9).toFixed(2)]}MVLIB=null;return JSON.stringify(out)})()`)),m=JSON.stringify(r);
 for(const s of[0,1]){assert.match(r['low'+s][0],/low/,m);assert.match(r['scoop'+s][0],/scoop/,m);assert.match(r['catch'+s][0],/catch/,m);assert.match(r['reach'+s][0],/reach/,m);assert.match(r['up'+s][0],/catchHigh|tip|punch/,m);assert.match(r['dive'+s][0],/dive/,m)}
 for(const k in r)assert.ok(r[k][1]>8&&r[k][2]<1.05,k+m);
});
test('packs and long dialogs can be used with nothing but a controller',()=>{
 const src=readFileSync(new URL('public/index.html',import.meta.url),'utf8');
 const step=src.slice(src.indexOf('function inPadStep('),src.indexOf('function inPadLoop('));
 /* the pack is asked before the menus, and the press that bought it does not open it */
 assert.ok(step.indexOf('IN.tear.step(')>0&&step.indexOf('IN.tear.step(')<step.indexOf('inNavMove('));assert.match(step,/if\(hit\(0\)\)IN\.tearA=1/);assert.match(step,/IN\.tap&&\(hit\(0\)/);assert.match(step,/inScroll\(/);
 const r=run(`(()=>{const d=IN.dev;IN.ps=0;IN.dev='gp';const a=[pxHint('tear'),pxHint('tap')];IN.dev='touch';const b=pxHint('tap');IN.dev=d;return[...a,b]})()`);
 assert.deepEqual([...r],['Hold A to tear it open','Press A to continue','Tap to continue']);
});

test('team-mates off the ball: men to pass to, runs that stay onside, a return for the passer and a full back on the outside',()=>{
 const r=JSON.parse(run(`(()=>{const out={sup:0,fwd:0,n:0,off:[0,0],runs:[0,0],give:0,over:0,wide:0,max:0};
  for(const[lv,k]of[[88,0],[60,1]])for(let z=0;z<22;z++){window.setup(600+z,lv,lv,1);const E=M.e2,seen=new Set();let t=1000;for(let i=0;i<60*70&&!M.over;i++){if(E.dead&&E.dead.k==='ht')e2Resume();e2Tick(1000/60,t);t+=16.67;const o=E.own;if(!o||E.dead||!o.slot)continue;const s=o.side;
    for(const q of[0,1]){const L=E.rn&&E.rn[q]||[];out.max=Math.max(out.max,L.length);for(const p of L){const m=p.e.mv;if(m&&m.k==='behind'&&!seen.has(m)){seen.add(m);out.runs[k]++}if(m&&m.k==='give'&&!seen.has(m)){seen.add(m);out.give++}if(m&&m.k==='behind'&&e2IsOff(E,p))out.off[k]++}const v=E.ov&&E.ov[q];if(v&&!seen.has(v)){seen.add(v);out.over++}}
    if(k===0&&i%6===0&&E.t-(o.e.got||0)>.8){out.n++;const O=e2Team(1-s),ok=(E.sup&&E.sup[s].L||[]).filter(l=>e2Clear(O,o.e.x,o.e.y,l.p.e.x,l.p.e.y)>.2);if(ok.length)out.sup++;if(ok.some(l=>l.k==='fwd'))out.fwd++}}}
  return JSON.stringify(out)})()`)),m=JSON.stringify(r);console.log(m);
 assert.ok(r.max<=2&&r.runs[0]>12&&r.give>8&&r.over>4,m);assert.ok(r.sup/r.n>.6,m);
 /* good players time it: fewer frames beyond the line for each run */assert.ok(r.off[0]/r.runs[0]<r.off[1]/r.runs[1]+2,m);
});

test('Pass or Skill pressed just as you lose the ball, or while your pass is on its way, is not a tackle or a slide',()=>{
 const r=run(`(()=>{const out=[];for(const k of['a','c'])for(const wait of[.1,.6]){window.setup(9,75,75,1);M.ctl={jx:.5,jy:0,me:null,press:null,mode:''};const E=M.e2,o=pl(0,9),q=pl(1,4);for(const p of M.pl){p.pose=null;p.e.skill=null;if(p!==o&&p!==q){p.e.x=3;p.e.y=p.side?8:97}}
  Object.assign(o.e,{x:34,y:45,tk:0,beat:0});Object.assign(q.e,{x:34,y:43.6});E.dead=E.kick=E.pass=null;E.own=o;e2Ctl(E,0);E.own=q;E.t+=wait;M.ctl.press=k;e2Ctl(E,0);out.push(o.e.kmT||(o.pose==='slide'?'slide':'-'));o.e.kmT=o.e.csl=null}
  const E=M.e2,o=pl(0,9);o.pose=null;E.own=null;E.pass={s:0,by:pl(0,8),to:o,t:E.t,live:1,mode:'g'};M.ctl.press='c';e2Ctl(E,0);out.push(M.ctl.me===o&&o.pose!=='slide');M.ctl=null;return out.join()})()`);
 assert.equal(r,'-,lunge,-,slide,true');
});

test('the ball rolls on when it is dead: it hits the boards, nobody can score or take it, and then it is taken from where it should be',()=>{
 const r=run(`(()=>{const out=[];for(const[nm,b]of[['throw',{x:67,y:50,vx:14,vy:-3,z:.1,vz:1}],['throw',{x:1,y:30,vx:-20,vy:4,z:.2,vz:6}],['gk',{x:30,y:1.5,vx:-2,vy:-24,z:.4,vz:4}],['gk',{x:34.5,y:1.2,vx:.3,vy:-22,z:2.9,vz:2.2}],['corner',{x:42,y:103,vx:3,vy:15,z:0,vz:0}],['gk',{x:38.2,y:2,vx:-.8,vy:-16,z:0,vz:0}]]){window.setup(61,78,78,1);const E=M.e2;M.min=20;for(let i=0;i<100;i++)e2Tick(1000/60,0);E.dead=E.own=E.kick=E.pass=E.shot=null;E.py=E.px=null;for(const p of M.pl){p.pose=null}E.lts=0;Object.assign(E.ball,b);const g=M.g.join();let D=null,mx=0,jump=0,P=null,rest=0,T=0,stop=0,bad=0;
  for(let i=0;i<60*12;i++){e2Tick(1000/60,i*16.7);const d=E.dead;if(d&&d.k==='out'){D=d;T++;mx=Math.max(mx,E.ball.x-68,-E.ball.x,-E.ball.y,E.ball.y-105);if(E.own)bad=1;if(!isFinite(E.ball.x+E.ball.y+E.ball.z))bad=2;if(P)jump=Math.max(jump,e2h(E.ball.x-P[0],E.ball.y-P[1]));P=[E.ball.x,E.ball.y]}else if(D){rest=d?d.k:0;if(d&&d.k===nm&&d.t>1.05){stop=e2h(E.ball.x-d.x,E.ball.y-d.y)<.7;break}if(!d)break}}
  out.push([nm,rest,Math.round(T/6)/10,+mx.toFixed(1),+jump.toFixed(2),stop?1:0,bad,M.g.join()===g?0:1])}return JSON.stringify(out)})()`);const R=JSON.parse(r);console.log(r);
 for(const x of R){assert.equal(x[1],x[0],String(x));assert.ok(x[2]>=1&&x[2]<=3&&x[3]>.6&&x[3]<13&&x[4]<.95,String(x));assert.equal(x[6]+x[7],0,String(x));if(x[0]!=='corner')assert.equal(x[5],1,String(x))}});
test('you can walk where you like while the ball is dead, but the rules hold: ten yards, your own half, outside the box',()=>{
 const r=run(`(()=>{const out=[];for(const lock of[0,1])for(const[k,s,x,y]of[['fk',1,34,60],['gk',1,28,5.5],['throw',1,67.9,60],['throw',0,.1,40],['pen',1,34,94],['ko',1,34,52.5],['fk',0,30,50]]){window.setup(66,78,78,1);const E=M.e2;M.min=20;for(let i=0;i<100;i++)e2Tick(1000/60,0);E.dead=E.own=E.kick=E.pass=E.shot=null;const you=pl(0,7);M.ctl={jx:0,jy:0,me:null,press:null,mode:'',...(lock?{lock:you.id}:{})};
  you.e.x=40;you.e.y=70;e2Restart(k,s,x,y,k==='gk'?null:s?pl(1,9):pl(0,3));const D=E.dead;let still=0,go=0,min=99,rule=1,me=null,sw=0;for(let i=0;i<60*6&&E.dead===D;i++){D.t=Math.min(D.t,.45);const C=M.ctl;if(i<40){C.jx=C.jy=0}else{const m=C.me;if(m&&m!==D.taker){const dx=x-m.e.x,dy=y-m.e.y,l=Math.hypot(dx,dy)||1;C.jx=dx/l;C.jy=dy/l}}if(i===30)me=C.me&&[C.me.e.x,C.me.e.y,C.me];if(i===200&&!lock&&s){const a=C.me;C.press='b';e2Tick(1000/60,i*16.7);sw=C.me!==a?1:0;continue}
   e2Tick(1000/60,i*16.7);const m=C.me;if(m&&m!==D.taker&&i>40){if(me&&m===me[2])go=Math.max(go,e2h(m.e.x-me[0],m.e.y-me[1]));if(i>160&&i<200||i>330){const d=e2h(m.e.x-x,m.e.y-y);min=Math.min(min,d);if(k==='ko'&&m.e.y<52.4)rule=0;if(k==='gk'&&Math.abs(m.e.x-34)<20&&m.e.y<16.2)rule=0;if(k==='pen'&&m.e.y>89)rule=0}}}
  out.push([lock,k,s,+go.toFixed(1),+min.toFixed(1),rule,sw,M.ctl.me===you?1:0,M.ctl.me===D.taker?1:0])}M.ctl=null;return JSON.stringify(out)})()`);const R=JSON.parse(r);console.log(r);
 for(const[lock,k,s,go,min,rule,sw,you,tk]of R){const t=[lock,k,s,go,min,rule,sw,you,tk].join();if(!lock&&!s){assert.equal(go,0,t);continue}assert.ok(go>(k==='fk'?1:3)||k==='pen'||k==='ko',t);assert.ok(rule,t);if(lock)assert.ok(you,t);if(s&&(k==='fk'||k==='pen'))assert.ok(min>8.6,t);if(s&&k==='throw')assert.ok(min>1.6,t);if(!lock&&s)assert.ok(sw,t)}});
test('camera choices: the thumb always points the way of the screen, penalties are seen from behind, and the ordinary view is as it was',()=>{
 const r=JSON.parse(run(`(()=>{window.setup(71,78,78,1);M.min=20;const E=M.e2,o={};for(let i=0;i<100;i++)e2Tick(1000/60,0);E.dead=null;M.geo={W:900,H:420};M.cam={x:34,y:52,k:12};M.intro=M.preIntro=null;const keep={...VW};M.ctl={jx:0,jy:0,me:null,press:null,mode:''};
  VW.v='std';VW.z=VW.h=0;o.def=[vwE(),vwZ(),camSide(),camStick(.6,-.8).join()];
  VW.v='tv';o.tv=[camSide(),camStick(1,0).map(v=>v+0).join(),camStick(0,-1).map(v=>v+0).join()];
  let bad=0;for(let i=0;i<60*40;i++){e2Tick(1000/60,i*16.7);camStep(16.7);const C=M.cam;if(!isFinite(C.x+C.y+C.k)||C.x<5||C.x>62||C.y<0||C.y>105)bad++;if(!E.dead&&Math.abs(C.y-E.ball.y)>900/2/C.k)bad++}o.bad=bad;
  E.penT=null;E.dead={k:'pen',t:0};o.pen=[camSide()];E.dead=null;E.penT=E.t;o.pen.push(camSide());E.penT=E.t-3;o.pen.push(camSide());
  M.ctl.raw=[1,0];M.ctl.jx=1;M.ctl.jy=0;e2StickAgain();o.again=[M.ctl.jx+0,M.ctl.jy].join();ACT.vwPick('nope');o.v=VW.v;for(let i=0;i<9;i++)ACT.vwStep('z|1');o.z=VW.z;Object.assign(VW,keep);M.ctl=null;M.geo=null;return JSON.stringify(o)})()`));
 assert.deepEqual(r,{def:[38,1,false,'0.6,-0.8'],tv:[true,'0,-1','-1,0'],bad:0,pen:[false,false,true],again:'0,-1',v:'tv',z:3},JSON.stringify(r));
});
test('the match HUD only offers what does something right now, and an instruction goes away once you know it',()=>{
 const r=JSON.parse(run(`(()=>{window.setup(72,78,78,1);M.min=20;const E=M.e2,o={};for(let i=0;i<100;i++)e2Tick(1000/60,0);const set=(k,s,y=60,lock)=>{E.dead=E.own=E.kick=E.pass=null;M.ctl={jx:0,jy:0,me:null,press:null,mode:'',...(lock?{lock}:{})};if(k)E.dead={k,s,x:34,y,t:0,taker:pl(s,9)};else M.ctl.mode=s?'def':'att';const[n,B]=hudNow();return[n,...'bca'.split('').map(c=>B[c]?B[c][0]:'-')].join()};
  o.att=set('',0);o.def=set('',1);o.pen=set('pen',0);o.save=set('pen',1);o.cor=set('corner',0);o.thr=set('throw',0);o.fk=set('fk',0,25);o.far=set('fk',0,70);o.opp=set('fk',1);o.goal=set('goal',0);const y=pl(0,7).id;o.cmine=set('fk',0,25,pl(0,9).id);o.cmate=set('fk',0,25,y);o.copp=set('fk',1,60,y);o.cdef=set('',1,60,y);E.dead=null;M.ctl=null;
  lrn.t={};let n=0;for(let i=0;i<9;i++){const v=lrn('zz');if(v[0]<2&&v[1]<4){n++;lrn('zz',1)}}o.n=n;return JSON.stringify(o)})()`));
 assert.deepEqual(r,{att:'att,Shoot,Skill,Pass',def:'def,Switch,Slide,Tackle',pen:'pen,Shoot,-,-',save:'save,-,-,-',cor:'cor,Cross,-,Short',thr:'thr,-,-,Throw',fk:'fk,Shoot,-,Pass',far:'fkp,-,-,Pass',opp:',Switch,-,-',goal:',-,-,-',cmine:'fk,Shoot,-,Pass',cmate:',Through,Lob,Call',copp:',-,-,-',cdef:'def,Press,Slide,Tackle',n:4},JSON.stringify(r));
});

test('one kind of player: the old bodies and faces are gone, and the files for the new ones are there and carry their own version',async()=>{
  const {readdirSync,existsSync}=await import('node:fs'),{createHash}=await import('node:crypto');const d=new URL('public/models/men/',import.meta.url),h=readFileSync(new URL('public/index.html',import.meta.url),'utf8'),L=readdirSync(d).sort(),x=createHash('sha256');
  for(const f of L)x.update(readFileSync(new URL(f,d)));assert.equal(h.match(/RBQ='\?v=([0-9a-f]+)'/)[1],x.digest('hex').slice(0,8),'the files have changed: put the new number in RBQ');
  for(const f of['models/player.bin','models/head.bin','models/face2.webp','models/facemap.webp','models/cloth.webp','portraits/face','looks.webp'])assert.ok(!existsSync(new URL('public/'+f,import.meta.url)),f);
  assert.doesNotMatch(h,/player\.bin|head\.bin|facemap|portraits\/face\/|looks\.webp|g3DrawPl|tekkers-man|#ifdef HEAD|textureLod\(|textureGrad\(/);
  const cuts=run('RBHK'),faces=[...run('RBK'),'x','y'];assert.ok(cuts.length===15&&faces.length===18);for(const k of faces)for(const f of[k+'.bin',k+'c.webp',k+'n.webp',k+'h.webp',k+'m.webp'])assert.ok(L.includes(f),f);for(const k of cuts)for(const f of['h_'+k+'.bin','h_'+k+'.webp','h_'+k+'r.webp'])assert.ok(L.includes(f),f);for(const k of run('HSC'))assert.ok(L.includes('s_'+k+'.bin'),k);for(const k of run('HSB'))assert.ok(L.includes('d_'+k+'.bin'),k);for(const f of['body.bin','moves.bin','beards.bin','body.webp','bodyn.webp','eye.webp','boots.webp','beards.webp','cuts.webp','heads.webp'])assert.ok(L.includes(f),f);
  /* a beard, a face and the strands of a beard all count the points of the one head: files from different days do not fit together */{const b=readFileSync(new URL('body.bin',d)),n=b.readUInt32LE(0),H=JSON.parse(b.subarray(4,4+n)).H;assert.equal(readFileSync(new URL('beards.bin',d)).length,H.n*9);for(const k of faces)assert.equal(readFileSync(new URL(k+'.bin',d)).length,H.n*12,k)}
  /* a look from before finds a cut and a face */assert.equal(run("'tduackvsnregqfhj'.split('').every(c=>RBHK.includes(rbCutOf({rh:c})))&&'abcdefghijklmnopqrstuvxyz'.split('').every(c=>RBK.includes(rbFaceOf(c)))"),true);
  /* the bones they are moved by: sixteen, and each way back is a turn and a move */assert.deepEqual(run('[RIG.bones.length,RIG.inv.length,RIG.inv.filter((v,i)=>i%16===15).every(v=>v===1),RIG.inv.every(Number.isFinite)]'),[16,256,true,true]);
  assert.deepEqual(JSON.parse(run("(()=>{window.setup(716,75,75,1);const p=pl(1,7),O=g3Rig(p,g3Pose(p,500,16));return JSON.stringify(RIG.bones.filter(k=>!O[k]))})()")),[]);
  /* every portrait gets a head that exists */assert.equal(run('P.slice(0,640).every(p=>{const m=rbMan({id:p.id,side:0,slot:5},g3LookOf({id:p.id}));return RBHK.includes(m.h)&&RBFK.includes(m.f)&&RBK.includes(m.g)})'),true);
});
test('the match waits for the players, asks again for a file that did not come, and says so when it takes long',()=>{
  const r=run(`(()=>{window.setup(5,75,75,1);const o=[],s0=[rbPrep,g3Note,g3Start,g3Free],stg={classList:{remove(){}}},g=M.g3={cv:{parentElement:stg},rb:{ok:0,todo:[],bad:0}},N=[];let n=0;rbPrep=()=>{n++;return null};g3Note=(s,k)=>N.push(k);g3Start=()=>N.push('start');g3Free=()=>{M.g3=null};
   o.push(menOk(0),menOk(100),N.length);o.push(menOk(900),N.at(-1));g.rb.bad=6;menOk(1000);o.push(N.at(-1));g.rb.ok=1;o.push(menOk(1100),N.at(-1),menOk(1200),n);
   M.on='host';const g2=M.g3={cv:{parentElement:stg},rb:null};o.push(menOk(0));M.on=null;/* it cannot be drawn: twice more from the start, then the note with the button */M.menN=0;for(let i=0;i<3;i++){M.g3={cv:{parentElement:stg},rbErr:'x'};menOk(0);o.push(N.at(-1))}[rbPrep,g3Note,g3Start,g3Free]=s0;M.g3=null;return o})()`);
  assert.deepEqual([...r],[false,false,0,false,1,3,true,0,true,5,true,'start','start',2]);
});

test('tackles, falls, headers and the keeper\'s hands play the recordings, and the ball leaves the glove that throws it',()=>{
 const f=readFileSync(movesPath);
 const r=JSON.parse(run(`(()=>{const s='${f.toString('base64')}',b=Uint8Array.from(atob(s),c=>c.charCodeAt(0));mvParse(b.buffer);const out={};
  for(const[pose,slot,D,vr]of[['slide',7,900,0],['fall',7,1900,'trip'],['header',7,720,0],['nod',7,360,0],['chest',7,420,0],['scoop',0,700,0],['catchHigh',0,800,0],['throw',0,880,0],['punt',0,1000,0]])for(const side of[0,1])for(const dd of[-1,1]){window.setup(820,75,75,1);window.__vr=vr;const p=pl(side,slot);Object.assign(p,{x:.5,y:.4,vx:0,vy:0,pose:null,g3:null,dd,kickTo:{x:.5,y:.6,style:'short',hit:383}});let t=1000,last=null,jump=0,up=0,low=9,end=0,one='';
   const step=()=>{t+=16;const O=g3Rig(p,g3Pose(p,t,16));for(const k in O)for(const v of O[k])if(!Number.isFinite(v))throw Error('nan '+pose);const m=p._jm||null,H=[O.head[12],O.head[13],O.head[14]];if(last)jump=Math.max(jump,Math.hypot(H[0]-last[0],H[1]-last[1],H[2]-last[2]));last=H;low=Math.min(low,O.shorts[13]);end=O.head[13]};
   for(let i=0;i<14;i++)step();p.pose=pose;p.pt=0;p.pd=D;for(;p.pt<D;p.pt+=16){step();const o=g3Pose(p,t,0).mv;up=Math.max(up,o.up);one=o.one||one}p.pose=null;for(let i=0;i<40;i++)step();out[pose+side+dd]=[+jump.toFixed(2),up,+low.toFixed(2),+end.toFixed(2),one]}
  window.__vr=null;MVLIB=null;return JSON.stringify(out)})()`)),m=JSON.stringify(r);
 for(const k in r){assert.ok(r[k][0]<.42,k+m);assert.equal(r[k][1],1,k+m);assert.ok(r[k][3]>1.4,k+m)}
 for(const k of['slide01','fall01'])assert.ok(r[k][2]<.45,k+m);
 assert.equal(r.throw01[4],'hnR');
});
/* one challenge, from a given spot at a given pace, on a man running with the ball. luck: what the small error of the foot is drawn from */
const duelTk=(o)=>JSON.parse(run(`(()=>{const C=${JSON.stringify(o)},out=[];for(const luck of C.luck){window.setup(77,75,75,1);const E=M.e2,q=pl(0,4),o=pl(1,9);let s=luck*7919+13;Math.random=()=>{s=(s*16807)%2147483647;return s/2147483647};const set=(p,d)=>{const c=matchCard(p);c.st=c.st.slice();c.st[4]=d;c.st[5]=75;c.st[3]=C.dri||75;c.ovr=d};set(q,C.def||75);
  E.dead=E.kick=E.pass=E.shot=null;for(const p of M.pl){p.pose=null;if(p!==q&&p!==o){p.e.x=4;p.e.y=20+p.slot*4;p.e.vx=p.e.vy=0}}
  Object.assign(o.e,{x:34,y:50,vx:0,vy:C.vo,dd:[0,1],got:E.t-1});Object.assign(q.e,{x:34+C.x,y:50+C.y,vx:C.vx||0,vy:C.vy||0});o.ph=C.ph||0;Object.assign(E.ball,{x:34,y:50+(C.b||.6),z:0,vx:0,vy:C.vo,vz:0});E.own=o;e2TkStart(E,q,C.k||'lunge',1);const t=E.tks[0];let hit=0,left=0,r={};
  for(let i=1;i<=40&&!E.dead;i++){for(const p of[q,o]){p.e.x+=p.e.vx/60;p.e.y+=p.e.vy/60;if(p.pose){p.pt+=1000/60;if(p.pt>=p.pd)p.pose=null}}if(E.own===o)E.ball.y=o.e.y+(C.b||.6);else{E.ball.x+=E.ball.vx/60;E.ball.y+=E.ball.vy/60}E.t+=1/60;const h=t.hit;e2TkRun(E,1/60);if(t.hit&&!h){hit=i;left=E.own===null?1:E.own===q?2:0;r.v=Math.hypot(E.ball.vx,E.ball.vy);r.a=Math.atan2(E.ball.vx,E.ball.vy)}}
  out.push({hit,left,man:t.man,foul:M.fo[0],pose:o.pose,v:+(r.v||0).toFixed(2),a:+(r.a||0).toFixed(2)})}return JSON.stringify(out)})()`));
test('a tackle has no dice in it: the same situation comes out the same, whatever the luck',()=>{
 const L=[1,2,3,4,5,6,7,8,9,10,11,12];assert.deepEqual(duelTk({x:.9,y:1.2,vo:4,luck:[1]}),duelTk({x:.9,y:1.2,vo:4,luck:[1]}));
 for(const[n,c]of Object.entries({front:{x:0,y:2,vo:3},side:{x:1.05,y:.9,vo:4,vy:3},behind:{x:.05,y:-1.1,vo:5,vy:5.5},away:{x:1.7,y:0,vo:6}})){const r=duelTk({...c,luck:L}),k=r.map(x=>[!!x.hit,x.left,x.man,x.foul].join()),same=k.filter(x=>x===k[0]).length;assert.ok(same>=11,n+JSON.stringify(r))}
});
test('what the boot meets first decides: the ball comes loose, the man first is a foul, and nobody is handed the ball',()=>{
 const f=duelTk({x:0,y:2,vo:3,luck:[1,2,3]}),b=duelTk({x:.05,y:-1.1,vo:5,vy:5.5,luck:[1,2,3]}),a=duelTk({x:1.7,y:0,vo:6,luck:[1,2,3]}),m=JSON.stringify({f,b,a});
 assert.ok(f.every(x=>x.hit&&x.left===1&&!x.foul),m);assert.ok(b.every(x=>!x.hit&&x.man===1&&x.foul===1),m);assert.ok(a.every(x=>!x.hit&&!x.foul),m);
});
test('free kicks come seldom and for a reason you can see: few in a match, no leg kicked after the ball has gone, and the reason in words',()=>{
 const r=JSON.parse(run(`(()=>{const F=[],A=e2Foul,out={};e2Foul=function(E,q,o,z){F.push([z.gone?1:0,z.slide?1:0]);return A(E,q,o,z)};try{for(let z=0;z<5;z++){window.setup(900+z*17,78,78,1);M.ctl=null;M.min=0;const E=M.e2;let now=1000;for(let i=0;i<60*420&&!M.over&&M.min<90;i++){if(E.dead&&E.dead.k==='ht')e2Resume();e2Tick(1000/60,now);now+=1000/60}}}finally{e2Foul=A}
  out.n=F.length/5;out.gone=F.filter(x=>x[0]).length;out.why=[e2FoulWhy('Vera',{}),e2FoulWhy('Vera',{behind:1}),e2FoulWhy('Vera',{slide:1}),e2FoulWhy('Vera',{slide:1,behind:1}),e2FoulWhy('Vera',{gone:1}),e2FoulWhy('Vera',{hard:1})];
  /* he has passed it: a standing tackle on its way is called off */window.setup(77,75,75,1);const E=M.e2,q=pl(0,4),o=pl(1,9);E.dead=E.kick=E.shot=null;for(const p of M.pl){p.pose=null;if(p!==q&&p!==o){p.e.x=4;p.e.y=20+p.slot*4}}Object.assign(o.e,{x:34,y:50,vx:0,vy:4});Object.assign(q.e,{x:34.2,y:51.6,vx:0,vy:-3});Object.assign(E.ball,{x:34,y:50.6,z:0,vx:0,vy:4});E.own=o;e2TkStart(E,q,'lunge',1);E.own=null;E.ball.x=37;e2TkRun(E,1/60);out.off=E.tks.length;return JSON.stringify(out)})()`));
 assert.ok(r.n>.2&&r.n<4,JSON.stringify(r));assert.ok(r.gone<=2,JSON.stringify(r));assert.equal(new Set(r.why).size,6);assert.ok(r.why.slice(0,5).every(x=>x.includes('Vera')));assert.equal(r.off,0);
});
test('both had a foot in for the ball: he stumbles and play goes on, but a leg kicked with the ball further away, from behind or far too hard is a foul',()=>{
 const r=JSON.parse(run(`(()=>{const hit=(ball,v,o2={})=>{window.setup(77,75,75,1);M.ctl=null;const E=M.e2,q=pl(0,4),o=pl(1,9);E.dead=E.kick=E.pass=E.shot=null;for(const p of M.pl)p.pose=null;Object.assign(o.e,{x:34,y:50,vx:0,vy:0});Object.assign(q.e,{x:34.8,y:50,vx:0,vy:0});Object.assign(E.ball,{x:34.2-ball,y:50,z:0,vx:0,vy:0});E.own=o;const t=e2TkStart(E,q,'lunge',1);t.fx=34.2;t.fy=50;t.bk=o2.bk||0;/* the same man every time: how steady he is decides how he takes it, and the squad drawn depends on the tests before this one */const mc=matchCard(o),st0=mc.st,own=P[o.id]&&P[o.id].mst;if(own)P[o.id].mst=null;mc.st=[80,65,80,78,49,70];e2TkMan(E,t,o,-v,0);mc.st=st0;if(own)P[o.id].mst=own;return[M.fo[0],o.pose]};return JSON.stringify([hit(.3,13),hit(.9,13),hit(.3,13,{bk:1}),hit(.3,30),hit(.9,6),hit(.3,9.5,{bk:1})])})()`));
 assert.deepEqual(r,[[0,'stagger'],[1,'fall'],[1,'fall'],[1,'fall'],[0,'wobble'],[0,'wobble']],JSON.stringify(r));
});
test('a foul that has to do with you is shown again, and then the free kick is taken from where it was',()=>{
 const r=JSON.parse(run(`(()=>{window.setup(77,75,75,1);M.ctl={jx:0,jy:0,me:pl(0,9),press:null,mode:''};const E=M.e2,q=pl(1,4),o=pl(0,9);E.dead=E.kick=E.pass=E.shot=null;Object.assign(o.e,{x:30,y:60,vx:0,vy:-4});Object.assign(q.e,{x:30.8,y:60,vx:-3,vy:0});e2Sync(E);M.rec=[];const fr=t=>({t,b:[M.ball.x,M.ball.y,0],c:null,p:M.pl.map(p=>[p.x,p.y,p.ph,p.pose,0,0,1,0,0,null,0,0,0,0,0,null,null,null])});for(let i=0;i<60;i++)M.rec.push(fr(1000+i*16));e2Foul(E,q,o,{at:[30,60]});const fo=!!E.dead.fo;for(let i=0;i<30;i++)M.rec.push(fr(1960+i*16));M.g3={};const go=e2RepFoul(E,E.dead);let n=0;while(E.rep&&n++<400)e2Replay(E,1000/60);M.g3=null;const D=E.dead,x=[!!fo,!!go,n,!!M.rep,D&&D.nk,D&&Math.round(D.x),D&&Math.round(D.y)];M.ctl=null;return JSON.stringify(x)})()`));
 assert.deepEqual([r[0],r[1],r[3],r[4],r[5],r[6]],[true,true,false,'fk',30,60],JSON.stringify(r));assert.ok(r[2]>90&&r[2]<240,'pictures '+r[2]);
});
test('what he can do shows in the tackle itself: a good defender is there sooner and reaches a ball the poor one misses',()=>{
 const at=def=>duelTk({x:.9,y:1.2,vo:3,def,luck:[1,2,3,4,5,6]}),n=r=>r.reduce((a,x)=>a+(x.hit||30),0),good=at(92),poor=at(48);assert.ok(n(good)<n(poor),JSON.stringify([good,poor]));
 let g=0,p=0;for(const d of[1.45,1.55,1.65,1.75]){g+=duelTk({x:d,y:.6,vo:1,def:92,luck:[1,2,3]}).filter(x=>x.hit).length;p+=duelTk({x:d,y:.6,vo:1,def:48,luck:[1,2,3]}).filter(x=>x.hit).length}assert.ok(g>p+1,g+' '+p);
 /* a slide sends it further than a standing tackle */const sl=duelTk({x:1.5,y:.6,vo:3,k:'slide',luck:[1,2,3]}),st=duelTk({x:1.0,y:.9,vo:3,luck:[1,2,3]});assert.ok(sl.every(x=>x.hit)&&sl[0].v>st[0].v,JSON.stringify([sl,st]));
});
/* a ball along the ground towards a man standing at 34,50; off: how far to the side of him it passes, v: its speed when it gets there */
const takeAt=o=>JSON.parse(run(`(()=>{const C=${JSON.stringify(o)},out=[];for(const luck of C.luck||[1,2,3,4,5,6,7,8,9,10]){window.setup(77,75,75,1);M.ctl=null;const E=M.e2,q=pl(0,5),by=pl(C.opp?1:0,8);let s=luck*7919+13;Math.random=()=>{s=(s*16807)%2147483647;return s/2147483647};const c=matchCard(q);c.st=c.st.slice();c.st[3]=c.st[4]=C.sk||75;E.dead=E.kick=E.shot=null;for(const p of M.pl){p.pose=null;if(p!==q){p.e.x=4;p.e.y=20+p.slot*4}p.e.vx=p.e.vy=0}
  Object.assign(q.e,{x:34,y:50,vx:0,vy:C.run||0,rob:0,tried:null});Object.assign(E.ball,{x:34+(C.off||0),y:53,z:0,vx:0,vy:-C.v,vz:0,cu:0});E.own=null;E.lt=by;E.lts=by.side;E.kickT=E.t-(C.ago||.8);E.pass={s:by.side,by,to:C.opp?pl(1,9):q,t:E.kickT,live:1,mode:'g'};
  let r='past';for(let i=0;i<40;i++){E.t+=1/60;E.ball.y-=C.v/60;e2Loose(E,1/60);if(E.own){r='has';break}if(E.lt===q){r='off';break}}out.push([r,r==='has'?+(q.e.ft?q.e.ft.x:0).toFixed(2):+Math.hypot(E.ball.vx,E.ball.vy).toFixed(1)])}return JSON.stringify(out)})()`));
test('taking a pass has no dice in it: pace, reach and feet decide, and the same ball is taken the same way',()=>{
 const n=(r,k)=>r.filter(x=>x[0]===k).length,go=o=>takeAt(o);for(const o of[{v:7},{v:12},{v:23,off:.5},{v:16,off:.5,opp:1},{v:10,opp:1},{v:9,off:1.2}]){const r=go(o),k=Math.max(...['has','off','past'].map(x=>n(r,x)));assert.ok(k>=9,JSON.stringify([o,r]))}
 assert.equal(n(go({v:8}),'has'),10);assert.equal(n(go({v:9,off:1.2}),'past'),10);
 /* harder, or at a stretch: it gets further away, and in the end it comes off him */const a=go({v:7})[0],b=go({v:17})[0],c=go({v:32})[0];assert.ok(a[0]==='has'&&b[0]==='has'&&b[1]>a[1]&&c[0]==='off',JSON.stringify([a,b,c]));
 assert.equal(go({v:17,off:.55})[0][0],'off');
});
test('good feet take what poor feet cannot, and a defender needs time and a short reach to cut a pass out',()=>{
 const lim=o=>{let v=4;while(v<34&&takeAt({...o,v,luck:[1]})[0][0]==='has')v++;return v};
 assert.ok(lim({sk:92})>=lim({sk:55})+4,lim({sk:92})+' '+lim({sk:55}));assert.ok(lim({opp:1})>lim({opp:1,off:.5})+3);assert.ok(lim({opp:1})>lim({opp:1,ago:.02})+2);
});

test('core: a pending ground pass cannot kick a distant ball or a team-mate’s ball',()=>{
 const rows=run(`[.6,4,8,-1].map(d=>{
  window.setup(5,75,75,1);const E=M.e2,o=pl(0,7);E.dead=null;E.rsK=null;E.own=o;
  Object.assign(o.e,{x:34,y:50,vx:0,vy:0,cd:9,got:E.t});
  Object.assign(E.ball,{x:34+(d<0?.45:d),y:50,z:0,vx:0,vy:0,vz:0});
  e2Act(E,o,{k:'pass',mode:'g',tx:20,ty:30,d:24});
  if(d<0){E.own=pl(0,4);Object.assign(E.own.e,{x:34,y:50,cd:9,got:E.t})}
  const before=E.kickT;
  for(let i=0;i<42&&E.kick;i++)e2Tick(1000/60/E2C.SPD,i*14);
  return E.kickT!==before
 })`);
 assert.deepEqual(rows,[true,false,false,false]);
});
test('core: chest control uses one ball height all the way to the ground',()=>{
 const [err,mid,end]=run(`(()=>{
  window.setup(45,75,75,1);const E=M.e2,p=pl(0,7);
  E.dead=E.kick=null;Object.assign(p.e,{x:30,y:40,vx:0,vy:0});
  M.ctl={me:p,jx:0,jy:0,lock:p.id};
  Object.assign(E.ball,{x:30,y:40.32,z:1.35,vx:2,vy:1,vz:-1});
  e2Gain(E,p,0);let err=0,mid;
  for(let i=0;i<40;i++){e2Sync(E);err=Math.max(err,Math.abs(E.ball.z-M.ball.z*3.2));
   if(i===12)mid=E.ball.z;e2Tick(1000/60/E2C.SPD,i*14)}
  M.ctl=null;return [err,mid,E.ball.z]
 })()`);
 assert.ok(err<1e-6&&mid>.8&&mid<1.35&&end===0,JSON.stringify([err,mid,end]));
});
test('core: a sprint touch sends the ball ahead and it coasts between touches',()=>{
 /* the touch comes when the planned boot is there, not at a fixed phase: the test waits for it */
 const [warp,lead,free,n]=run(`(()=>{
  window.setup(77,75,75,1);const E=M.e2,p=pl(0,7),e=p.e,b=E.ball;
  E.dead=E.kick=null;E.own=p;M.ctl={me:p,jx:0,jy:1};p.ph=1;
  Object.assign(e,{x:30,y:40,vx:0,vy:7,dd:[0,1]});
  Object.assign(b,{x:30,y:40.42,vx:0,vy:6.6,z:0,vz:0});
  let warp=0,lead=0,free=0,n=0,was=null;
  for(let i=0;i<40;i++){E.t+=1/60;e.y+=7/60;p.ph+=.15;const x=b.x,y=b.y,v=b.vy;e2Dribble(E,1/60);warp=Math.max(warp,Math.hypot(b.x-x,b.y-y));
   if(e.tapAt===E.t)was=E.t;if(was===E.t){lead=Math.max(lead,b.vy-e.vy);n++}else if(!e.oc.act&&(was==null||E.t-was>.12))free=Math.max(free,Math.abs(b.vy-v));e2Ball(E,1/60)}
  M.ctl=null;return [warp,lead,free,n]
 })()`);
 assert.ok(warp<1e-8&&lead>.25&&free<1e-8&&n>0,JSON.stringify([warp,lead,free,n]));
});

test('core: ground kick rig reaches the ball at five angles and three speeds',()=>{
 const f=readFileSync(movesPath);

const result=run(`(()=>{
const raw=Uint8Array.from(atob('${f.toString('base64')}'),c=>c.charCodeAt(0));mvParse(raw.buffer);
let out=[];
for(const speed of [0,3,6])for(const ang of [-1.4,-.6,0,.6,1.4]){
window.setup(714,80,80,1);const E=M.e2,p=pl(1,9),b=E.ball;E.own=p;E.dead=E.kick=E.rsK=null;
Object.assign(p.e,{x:34,y:40,vx:0,vy:speed,dd:[0,1]});Object.assign(b,{x:34,y:40.45,vx:0,vy:speed,z:0,vz:0});let O;
for(let i=0;i<55;i++){
E.t+=1/60;p.e.y+=speed/60;p.ph+=speed/60/strideLength(speed||1,0,0)*Math.PI*2;
if(i===35)e2Act(E,p,{k:'pass',mode:'g',tx:34+12*Math.sin(ang),ty:p.e.y+12*Math.cos(ang),d:12});else if(p.pose)p.pt+=1000/60;
if(E.own)e2Dribble(E,1/60);const x=b.x,y=b.y;
if(E.kick)e2StrikeStep(E,1/60);
e2Ball(E,1/60);e2Sync(E);O=g3Rig(p,g3Pose(p,1000+i*14,14));
if(!E.own){if(!p.kickTo?.contact)throw Error("pass failed");out.push(+Math.min(...[O.ftL,O.ftR].map(m=>Math.hypot(m[12]+.09*m[8]-x,m[14]+.09*m[10]-y,m[13]+.09*m[9]-.11))).toFixed(3));break}
}}
return out})()`);

 assert.equal(result.length,15);
 assert.ok(result.every(v=>v>=.10&&v<=.19),JSON.stringify(result));
});

test('core: a controlled 90 degree cut has one integrator and is independent of render rate',()=>{
 const rows=run(`[30,60,120].map(fps=>{
  window.setup(714,75,75,1);
  const E=M.e2,p=pl(0,7),e=p.e,b=E.ball;
  E.own=p;E.dead=E.kick=E.rsK=null;
  for(const q of M.pl)if(q!==p)Object.assign(q.e,{x:1,y:8*q.slot,tk:30});
  M.ctl={me:p,lock:p.id,jx:0,jy:-1,mode:'att',press:null};
  Object.assign(e,{x:34,y:75,vx:0,vy:-5,dd:[0,-1]});
  Object.assign(b,{x:34,y:74.55,z:0,vx:0,vy:-5,vz:0});
  let maxWarp=0,steps=0,retained=true;
  const dribble=e2Dribble;
  try {
   e2Dribble=(state,dt)=>{
    const x=b.x,y=b.y;
    dribble(state,dt);
    maxWarp=Math.max(maxWarp,Math.hypot(b.x-x,b.y-y));steps++;
   };
   for(let i=0;i<fps*3;i++){
    M.ctl.jx=i>=fps*2?1:0;M.ctl.jy=i>=fps*2?0:-1;
    e2Tick(1000/fps,i*1000/fps);
    if(E.own!==p)retained=false;
   }
   return [maxWarp,steps,retained,e.x,e.y,b.x,b.y]
  } finally {e2Dribble=dribble;M.ctl=null}
 })`);
 assert.ok(rows[0][0]<1e-8&&rows[0][1]>150&&rows[0][2],JSON.stringify(rows));
 assert.deepEqual(rows[1],rows[0]);assert.deepEqual(rows[2],rows[0]);
});

test('broadcast: measured boot to ball centre at straight dribble contacts',()=>{
 const f=readFileSync(movesPath);

const result=(run(`(()=>{
const raw=Uint8Array.from(atob('${f.toString('base64')}'),c=>c.charCodeAt(0));mvParse(raw.buffer);
let out=[];
for(const speed of [2,3,4,5,6,7,8]){
 window.setup(714,80,80,1);const E=M.e2,p=pl(0,9),b=E.ball;E.own=p;E.dead=E.kick=E.rsK=null;
 M.ctl={me:p,lock:p.id,jx:0,jy:-1,mode:'att',press:null};
 Object.assign(p.e,{x:34,y:80,vx:0,vy:-speed,dd:[0,-1]});Object.assign(b,{x:34,y:79.55,vx:0,vy:-speed,z:0,vz:0});
 for(const q of M.pl)if(q!==p)q.e.x=1;
 const row=[];
 for(let i=0;i<240;i++){
  E.t+=1/60;p.e.y-=speed/60;p.ph+=speed/60/strideLength(speed,0,0)*Math.PI*2;
  p.tap=0;e2Dribble(E,1/60);e2Ball(E,1/60);e2Sync(E);
  const J=g3Pose(p,1000+i*16.67,16.67),O=g3Rig(p,J);
  if(p.e.tapAt===E.t&&i>35){
   /* to the nearest point of the boot from the heel to the toes: the old measure took one point behind the toes, and a boot that touched with the tip looked too far away */const ds=[O.ftL,O.ftR].map(m=>Math.min(...[-.05,0,.03,.06,.09,.12,.15].map(z=>Math.hypot(m[12]+z*m[8]-b.x,m[14]+z*m[10]-b.y,m[13]+z*m[9]-.11))));
   row.push(Math.min(...ds))
  }
 }
 out.push([speed,row.length,row.reduce((a,r)=>a+r,0)/row.length]);
 M.ctl=null
}
return out})()`));
 for(const [speed,count,gap] of result){
  assert.ok(count>=5&&gap>.09&&gap<.19,JSON.stringify({speed,count,gap}));
 }
});

test('match: lateral input steers a team receiver without losing the pass',()=>{
 const rows=run(`[-1,0,1].map(jx=>{
 window.setup(714,75,75,1);
 const E=M.e2,p=pl(0,7),e=p.e,b=E.ball,o=pl(0,8);
 E.own=E.dead=E.kick=E.rsK=null;
 for(const q of M.pl)if(q!==p)Object.assign(q.e,{x:1,y:8*q.slot,tk:30});
 Object.assign(e,{x:34,y:55,vx:0,vy:0});
 Object.assign(b,{x:34,y:70,z:0,vx:0,vy:-13,vz:0});
 E.lt=o;E.lts=0;E.pass={s:0,by:o,to:p,t:E.t,live:1};
 M.ctl={me:p,lock:null,jx,jy:0,mode:'att',press:null};
 e2Targets(E);let res=[];
 for(let i=0;i<120;i++){
  e2Tick(1000/60,i*1000/60);
  if(i===0||i===20)res.push(e.tx,e.x);
  if(E.own)break;
 }
 res.push(E.own===p);M.ctl=null;return res
})`);
 const [left,neutral,right]=rows;
 assert.ok(rows.every(r=>r[4]&&Math.abs(r[2]-34)<.5));
 assert.ok(left[3]<neutral[3]-.1&&right[3]>neutral[3]+.1);
});
test('match: short passes and loose balls do not pump TV zoom',()=>{
 const [short,loose,long]=run(`[8,0,34].map(d=>{
   window.setup(714,75,75,1);const E=M.e2,C={};
   matchMotion.matches=false;
   Object.assign(E.ball,{x:34,y:70,vx:0,vy:-20});
   E.pass=d?{live:1,to:{e:{x:34,y:70-d}}}:null;
   let zoom;for(let i=0;i<60;i++)zoom=matchLens(C,E,1000/60,true);
   return zoom
 })`);
 assert.equal(short,1);assert.equal(loose,1);assert.ok(long>.94&&long<.98);
});
test('match: knee compression takes time and does not change while paused',()=>{
 const values=run(`(()=>{
  window.setup(714,75,75,1);const p=pl(0,7);p.g3={mvdt:1/60};p.drive=-1;p.cut=0;
  const step=()=>{g3Balance({drop:0,lift:0,ab:0,yaw:0},p,5,0,0);return p.g3.kneeLoad};
  const first=step();p.g3.mvdt=0;const paused=step();p.g3.mvdt=1/60;
  const second=step();p.drive=0;return [first,paused,second,step()];
 })()`);
 const [a,b,c,d]=values;
 assert.ok(a>0&&a<.5&&a===b&&c>a&&d<c&&d>0,JSON.stringify(values));
});

test('flow: pass through contact with actual boot transforms across 288 deliveries',()=>{
 const f=readFileSync(movesPath);

const rows=run(`(()=>{
const prev=MVLIB;const raw=Uint8Array.from(atob('${f.toString('base64')}'),c=>c.charCodeAt(0));mvParse(raw.buffer);
let out=[];for(const fps of [30,60,120])
for(const speed of [0,1.5,3,4.5,6,7.5])for(const ang of Array.from({length:16},(_,i)=>(i-8)*Math.PI/8)){
 window.setup(714,80,80,1);const E=M.e2,p=pl(0,9),b=E.ball;E.own=p;E.dead=E.kick=E.rsK=null;
 for(const q of M.pl)if(q!==p)Object.assign(q.e,{x:1,y:8*q.slot,tk:30});
 Object.assign(p.e,{x:34,y:65,vx:0,vy:-speed,dd:[0,-1]});Object.assign(b,{x:34,y:64.52,vx:0,vy:-speed,z:0,vz:0});
 M.ctl={me:p,lock:p.id,jx:0,jy:0,mode:'att',press:null};
 const dr=e2Dribble;let warp=0,loss=0;
 e2Dribble=(E,dt)=>{const a=b.x,z=b.y;dr(E,dt);warp=Math.max(warp,Math.hypot(a-b.x,z-b.y))};
 e2Sync(E);g3Rig(p,g3Pose(p,1000,14));
 e2Act(E,p,{k:'pass',mode:'g',tx:34+12*Math.sin(ang),ty:p.e.y-12*Math.cos(ang),d:12});
 for(let i=0;i<30;i++){
 e2Tick(1000/fps,1000+i*1000/fps);const O=g3Rig(p,g3Pose(p,1000+i*1000/fps,1000/fps));
 if(!E.kick){const [x,y]=p.kickTo.contact||[0,0];out.push([speed,ang,fps,p.pt-p.kickTo.hit,warp,Math.min(...[p.g3.kd>0?O.ftR:O.ftL].map(m=>Math.hypot(m[12]+.09*m[8]-x,m[14]+.09*m[10]-y,m[13]+.09*m[9]-.11)))].map(a=>+a.toFixed(3)));break}
 }
 e2Dribble=dr;M.ctl=null
}

 MVLIB=prev;
 return out})()`);
 assert.equal(rows.length,288);
 for(const row of rows){
  const [speed,angle,fps,lag,warp,gap]=row;
  assert.ok(lag>=0&&lag<=1000/fps+1&&warp===0&&gap>=.10&&gap<.22,JSON.stringify(row));
 }
});
}

test('a defender in front of a dribbler gives ground with his face to the ball, then goes in; outpaced he turns and runs',()=>{
 const go=sp=>run(`(()=>{
  window.setup(5,76,76);const E=M.e2,o=pl(0,9),k=pl(1,3);E.dead=E.kick=E.pass=E.shot=E.du=null;E.tkT=0;
  const park=()=>{for(const p of M.pl)if(p!==o&&p!==k&&p.slot)Object.assign(p.e,{x:p.side?66:2,y:60+p.slot*3,vx:0,vy:0})};
  for(const p of M.pl){p.pose=null;p.e.skill=null;p.e.jy=null}
  Object.assign(o.e,{x:33,y:62,vx:0,vy:-${sp},dd:[0,-1],got:E.t-1,ft:null,oc:null});Object.assign(k.e,{x:34,y:50,vx:0,vy:0,tk:0,rob:0});
  E.own=o;E.lt=o;E.lts=0;E.possT=E.t-9;Object.assign(E.ball,{x:33,y:61.5,z:0,vx:0,vy:-${sp},vz:0,cu:0});
  const C=M.ctl={jx:0,jy:0,me:o,lock:o.id,press:null,mode:'att',gr:1};let backing=0,near=99,top=0,went=0,early=0;
  for(let i=0;i<270&&!E.dead;i++){
   C.me=o;const g=Math.atan2(34-o.e.x,-o.e.y);C.jx=Math.sin(g)*Math.min(1,${sp}/7);C.jy=Math.cos(g)*Math.min(1,${sp}/7);o.e.sf=${sp}/8;park();
   e2Tick(1000/60,i*16.67);if(E.own!==o||k.pose==='lunge'){went=i/60;break}
   const v=-k.e.vy,d=e2h(o.e.x-k.e.x,o.e.y-k.e.y);if(v>1){backing+=1/60;near=Math.min(near,d);if(k.e.fb>E.t)top=Math.max(top,v)}
   if(i>45&&v<-4)early++;
  }
  M.ctl=null;return [backing,near,top,went,early]
 })()`);
 const [slow,quick]=[go(3.5),go(8)];
 /* he backs for more than a second, never closer than a stride, no faster than a man can run backwards, and does go in in the end */
 assert.ok(slow[0]>1&&slow[1]>1&&slow[2]<4.6&&slow[3]>2&&slow[4]===0,JSON.stringify(slow));
 assert.ok(quick[0]>1&&quick[4]===0,JSON.stringify(quick));
});

test('a side waits in its block while the backs pass it about, and goes when there is something to go on; managers differ',()=>{
 const go=t=>run(`(()=>{let n=0,close=0,sum=0;for(let z=0;z<4;z++){window.setup(300+z*7,76,76);const E=M.e2;Object.assign(M.tc[1],${t});const C=M.ctl={jx:0,jy:0,me:null,press:null,mode:''};let prev=null,got=0;
  for(let i=0;i<4200;i++){const me=C.me,o=E.own;C.jx=C.jy=0;if(E.dead){if(i%40===0)C.press='a'}else if(o&&o===me){if(prev!==o)got=E.t;
    if(E.t-got>1.5&&!E.kick){let b=null,bv=-99;for(const q of e2Team(0)){if(q===o||!q.slot||q.gone)continue;const d=e2h(q.e.x-o.e.x,q.e.y-o.e.y);if(d<6||d>28)continue;let nd=99;for(const p of e2Team(1))if(!p.gone)nd=Math.min(nd,e2h(p.e.x-q.e.x,p.e.y-q.e.y));const v=Math.min(nd,9)+(q.e.role==='DEF'?3:0)-(q.e.y<45?6:0);if(v>bv){bv=v;b=q}}
     if(b){const l=e2h(b.e.x-o.e.x,b.e.y-o.e.y);C.jx=(b.e.x-o.e.x)/l;C.jy=(b.e.y-o.e.y)/l;C.press='a';got=E.t}}else C.jy=-.25}prev=o;
   e2Tick(1000/60,i*16.67);if(E.dead||!E.own||E.own.side||!E.own.slot||E.own.e.y<68)continue;const u=E.own.e;let d=99;for(const p of e2Team(1))if(p.slot&&!p.gone)d=Math.min(d,e2h(p.e.x-u.x,p.e.y-u.y));n++;sum+=d;if(d<4)close++}}
  M.ctl=null;return [n,close/n,sum/n]})()`);
 const deep=go("{m:'def',pr:-.5}"),plain=go('{}'),high=go("{m:'att',pr:.7}"),m=JSON.stringify({deep,plain,high});
 assert.ok(deep[1]<.15&&plain[1]<.4&&plain[1]>.02&&plain[2]>6,m);assert.ok(high[1]>plain[1]+.15,m);
});

test('a throw-in is a throw: no higher than a house, no longer than his arms, and it still finds a team mate',()=>{
 const r=run(`(()=>{const H=[],R=[];let lost=0;for(let z=0;z<24;z++){window.setup(500+z*13,72,72);M.ctl=null;const E=M.e2;let now=1000;for(let i=0;i<150;i++){e2Tick(1000/60,now);now+=1000/60}
  const s=z%2;E.own=null;E.kick=E.pass=E.shot=null;E.lts=1-s;e2Out('throw',s,z%4<2?.1:67.9,15+((z*37)%75));let rel=0,top=0;
  for(let i=0;i<840;i++){e2Tick(1000/60,now);now+=1000/60;if(!rel&&E.pass&&E.pass.throw){rel=1;const t=E.pass.to;if(t)R.push(e2h(t.e.x-E.ball.x,t.e.y-E.ball.y))}if(rel){top=Math.max(top,E.ball.z);if(E.own){if(E.own.side!==s)lost++;break}}}
  if(rel)H.push(top)}
  const V=[5,12,20,24].map(d=>e2ThrowV({slot:3,e:{},id:pl(0,3).id,c:pl(0,3).c},d)[0]);return{n:H.length,top:Math.max(...H),far:Math.max(...R),lost,V}})()`),m=JSON.stringify(r);
 assert.ok(r.n>20&&r.top<4.5&&r.far<27&&r.lost<5,m);assert.ok(r.V.every((v,i)=>v>8&&v<17&&(!i||v>=r.V[i-1])),m);
});

test('a man who keeps hurting them gets a shadow goal side of him before the ball comes, and a good side sees it sooner',()=>{
 const go=(thr,hard)=>run(`(()=>{let near=0,n=0;for(let z=0;z<6;z++){window.setup(700+z*11,76,76,1);const E=M.e2,m=pl(0,10),o=pl(0,6);M.hard=${hard};M.ctl={jx:0,jy:0,me:o,press:null,mode:''};E.dead=E.kick=E.pass=E.shot=null;
  e2Gain(E,o,0);E.possT=E.t-9;if(${thr})e2Feared(E,m.id,${thr});
  for(let i=0;i<150&&!E.dead;i++){o.e.x=34;o.e.y=44;o.e.vx=o.e.vy=0;m.e.x=24+z*3;m.e.y=34;m.e.vx=m.e.vy=0;E.own=o;o.e.got=E.t-5;E.kick=null;M.ctl.me=o;e2Tick(1000/60,1000+i*16.67);if(i<30)for(const q of M.pl)if(q!==o&&q!==m&&q.e.tx!=null){q.e.x=q.e.tx;q.e.y=q.e.ty}if(i<90)continue;
   let d=99;for(const q of e2Team(1))if(q.slot&&q.e.y<m.e.y-.3)d=Math.min(d,e2h(q.e.x-m.e.x,q.e.y-m.e.y));near+=d;n++}}M.ctl=null;M.hard=0;return near/n})()`);
 const calm=go(0,0),feared=go(1.2,0),good=go(1.2,.9),m=JSON.stringify({calm,feared,good});console.log(m);
 assert.ok(feared<calm-1&&good<=feared+.4&&good<3,m);
});

test('midfielders the ball has gone past run home, they do not stroll',()=>{
 const r=run(`(()=>{window.setup(41,76,76,1);const E=M.e2,o=pl(0,10),q=e2Team(1).find(p=>p.e.role==='MID');M.ctl=null;E.dead=E.kick=E.pass=E.shot=null;e2Gain(E,o,0);E.possT=E.t-9;o.e.x=34;o.e.y=24;q.e.x=20;q.e.y=36;q.e.vx=q.e.vy=0;q.e.hs=null;let top=0;
  for(let i=0;i<60&&!E.dead;i++){o.e.x=34;o.e.y=24;E.own=o;E.kick=null;o.e.got=E.t;e2Tick(1000/60,1000+i*16.67);top=Math.max(top,-q.e.vy)}return[q.e.y,top]})()`);
 assert.ok(r[1]>4.8&&r[0]<33.5,JSON.stringify(r));
});
