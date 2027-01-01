// The two control layouts, and the camera when you change it.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {webcrypto} from 'node:crypto';
const script=readFileSync(new URL('./public/index.html',import.meta.url),'utf8').split('<script>')[1].split('</script>')[0];
function client(){
  const timers=[],on={},noop=()=>{};
  const node=new Proxy(function(){},{get(_,k){
    if(k===Symbol.toPrimitive)return ()=>0;
    if(k==='getContext')return t=>t==='webgl2'?null:node;
    if(k==='querySelectorAll')return ()=>[];
    if(k==='contains'||k==='matches')return ()=>false;
    return node},apply(){return node},construct(){return node}});
  const listen=(k,f)=>(on[k]=on[k]||[]).push(f);
  const doc={hidden:false,documentElement:node,body:node,createElement:()=>node,querySelector:s=>s.includes('.sh.in')?null:node,querySelectorAll:()=>[],getElementById:()=>null,
    addEventListener:listen,removeEventListener:(k,f)=>{on[k]=(on[k]||[]).filter(x=>x!==f)}};
  const ctx={document:doc,navigator:{userAgent:''},location:{search:'',hostname:'test.invalid',reload:noop},localStorage:{getItem:()=>null,setItem:noop,removeItem:noop},
    matchMedia:node,requestAnimationFrame:noop,cancelAnimationFrame:noop,addEventListener:listen,ResizeObserver:node,MutationObserver:node,URLSearchParams,performance,crypto:webcrypto,setInterval:noop,clearInterval:noop,
    setTimeout:(f,ms)=>timers.push({f,ms}),clearTimeout:noop,fetch:()=>new Promise(noop),innerWidth:390,innerHeight:844,devicePixelRatio:1,history:node,console:{...console,warn:noop},CLM:noop};
  ctx.window=ctx;ctx.Math=Object.create(Math);
  const end=script.lastIndexOf('ntLoad();');
  new Function(...Object.keys(ctx),script.slice(0,end)+'\nwindow.runTest=s=>eval(s);\n'+script.slice(end))(...Object.values(ctx));
  const run=ctx.runTest;
  run(`S.snd=0;endMatch=()=>{M.over=1};window.setup=(seed,l=72,r=72)=>{Math.random=_rng=mulberry(seed);startMatch(aiTeam(CLUBS[0],l),aiTeam(CLUBS[1],r),{title:'test'},()=>({mode:'none',c:0,n:''}));M.paused=0;M.noKM=1;M.speed=1;M.q.at(-1).fn();M.min=20};
   window.pad=()=>({jx:0,jy:0,me:null,press:null,mode:'att'})`);
  return {run,timers,doc,ctx,on};
}


const J=(c,s)=>JSON.parse(c.run(s));
test('every button of the classic layout does what it says, with the ball, without it and in the career',()=>{
 const c=client(),r=J(c,`(()=>{window.setup(3);CTL.v='fc';IN.dev='gp';const E=M.e2,out={};E.dead=null;
  const hit=(mode,k,x)=>{const C=M.ctl={...window.pad(),mode,...x};fcDown(k);const p=C.press,ch=C.charge!=null,sk=C.skD!=null;ctlFlags();const f=[C.con,C.rsh,C.hlp,C.spr,C.slw].join('');fcUp(k);return[p,ch?'charge':'',sk?'skill':'',f,C.press].join('|')};
  for(const m of['att','def','mate'])for(const k of FC_PAD.concat('c'))out[m+'.'+k]=hit(m,k);
  out.career=[hit('def','rb',{lock:5}),hit('def','lb',{lock:5}),hit('def','c',{lock:5})];
  {const C=M.ctl={...window.pad()};fcDown('lb');fcDown('y');out.top=C.press;C.press=null;C.mode='def';ctlFlags();out.passHeld=C.rsh}
  return JSON.stringify(out)})()`);
 const is=(k,v)=>assert.equal(r[k],v,k+' '+JSON.stringify(r));
 is('att.a','a|||00000|a');is('att.x','l|||00000|l');is('att.y','t|||00000|t');
 assert.match(r['att.b'],/^\|charge\|\|00000\|b$/);assert.match(r['att.c'],/^\|\|skill\|00000\|c$/);is('att.rt','|||00010|');
 is('def.a','|||10000|');is('def.b','a|||00000|a');is('def.x','s|||00000|s');is('def.y','|||01000|');is('def.lb','b|||00000|b');is('def.rb','|||00100|');is('def.lt','|||10001|');is('def.c','b|||00000|b');
 is('mate.a','a|||00000|a');is('mate.x','l|||00000|l');is('mate.y','t|||00000|t');is('mate.b','|||00000|');
 assert.deepEqual(r.career.map(x=>x[0]),['b','|','b']);assert.equal(r.top,'tl');assert.equal(r.passHeld,0);
});
test('through balls go in front of the runner, lofted passes fly, and a cross comes down in the box',()=>{
 const c=client(),r=J(c,`(()=>{const out={t:[0,0,0],l:[0,0,0],tl:[0,0,0],x:[0,0,0],lead:9,air:0};
  for(const k of['t','l','tl','x'])for(let z=0;z<40;z++){window.setup(100+z,80,72);const E=M.e2,o=pl(0,k==='x'?6:7),q=pl(0,9);E.dead=E.kick=E.pass=null;for(const p of M.pl){p.pose=null;p.e.skill=null}
   const C=M.ctl={...window.pad(),gr:1};Object.assign(o.e,k==='x'?{x:61,y:16,vx:0,vy:-1}:{x:34,y:62,vx:0,vy:-1});if(k==='x'){Object.assign(pl(0,9).e,{x:30,y:14});Object.assign(pl(0,10).e,{x:36,y:12})}else Object.assign(q.e,{x:28,y:44,vx:0,vy:-6});
   E.own=o;E.ball.x=o.e.x;E.ball.y=o.e.y-.4;E.ball.z=0;C.me=o;o.e.got=E.t;const a=k==='x'?[-1,0]:[-6/19,-18/19];C.jx=a[0];C.jy=a[1];C.press=k==='x'?'l':k;e2Ctl(E,0);const K=E.kick;if(!K)continue;out[k][0]++;
   if(k!=='x'&&K.to===q&&k!=='l')out.lead=Math.min(out.lead,q.e.y-K.ty);if(k==='x'){if(K.cross&&Math.abs(K.ty)<14&&Math.abs(K.tx-34)<9)out.air++}
   let top=0;for(let i=0;i<200;i++){e2Tick(1000/60,i*16.7);top=Math.max(top,E.ball.z);if(E.dead||E.own&&E.own!==o)break}if(E.own&&E.own.side===0)out[k][1]++;out[k][2]=Math.max(out[k][2],+top.toFixed(1))}
  return JSON.stringify(out)})()`),m=JSON.stringify(r);console.log(m);
 for(const k of['t','l','tl','x'])assert.equal(r[k][0],40,m);assert.ok(r.lead>3,m);assert.equal(r.air,40,m);assert.ok(r.t[2]<1.2&&r.l[2]>2&&r.tl[2]>2&&r.x[2]>2,m);assert.ok(r.t[1]>18&&r.l[1]>14&&r.x[1]>8,m);
});
test('sprint is held, contain keeps him an arm away on the goal side, the keeper and a team-mate come when asked',()=>{
 const c=client(),r=J(c,`(()=>{const out={};
  const go=(set,n=150)=>{window.setup(40,76,76);const E=M.e2,o=pl(1,9),me=pl(0,3);E.dead=E.kick=E.pass=null;for(const p of M.pl){p.pose=null;p.e.skill=null;if(p!==o&&p!==me&&p.slot){p.e.x=p.side?60:14;p.e.y=p.side?30:70+p.slot}}{const g=e2GK(0);g.e.x=34;g.e.y=102}
   Object.assign(o.e,{x:34,y:70,vx:0,vy:0,got:E.t});Object.assign(me.e,{x:34,y:80,vx:0,vy:0});Object.assign(pl(0,6).e,{x:43,y:67});E.own=o;E.ball.x=34;E.ball.y=70.4;E.ball.z=0;const C=M.ctl={...window.pad(),mode:'def',me,gr:1,spr:0,...set};let near=99,far=0,gs=0,k=0,gk=99,hp=99,own=0;const G=e2GK(0),y0=G.e.y;
   for(let i=0;i<n;i++){C.me=me;e2Tick(1000/60,i*16.7);if(E.own!==o)break;own++;if(i>70){k++;const d=Math.hypot(me.e.x-o.e.x,me.e.y-o.e.y);near=Math.min(near,d);far=Math.max(far,d);if(me.e.y>o.e.y)gs++}if(i>84){let q=99;for(const p of e2Team(0))if(p.slot&&p!==me)q=Math.min(q,Math.hypot(p.e.x-o.e.x,p.e.y-o.e.y));hp=Math.min(hp,q)}}
   return{near:+near.toFixed(1),far:+far.toFixed(1),gs:k?gs/k:0,gk:+(y0-G.e.y).toFixed(1),hp:+hp.toFixed(1),own}};
  out.con=go({con:1});out.off=go({});out.rsh=go({rsh:1},110);{window.setup(42);const E=M.e2,o=pl(1,9),me=pl(0,3),q=pl(0,6);E.dead=null;E.own=o;for(const p of e2Team(0)){p.pose=null;p.e.x=60;p.e.y=20}Object.assign(o.e,{x:34,y:60,vx:0,vy:0});Object.assign(q.e,{x:42,y:60});e2Hold(E,0,me,{hlp:1});const d=[Math.hypot(q.e.tx-34,q.e.ty-60),q.e.run,q.e.ty>60];e2Hold(E,0,me,{hlp:1,lock:me.id});out.hlp=d}
  const run=set=>{window.setup(41);const E=M.e2,o=pl(0,9);E.dead=E.kick=E.pass=null;for(const p of M.pl)if(p!==o){p.e.x=2;p.e.y=p.side?20:90;p.pose=null}Object.assign(o.e,{x:34,y:90,vx:0,vy:0});E.own=o;E.ball.x=34;E.ball.y=89.6;const C=M.ctl={...window.pad(),me:o,jx:0,jy:-1,...set};for(let i=0;i<150;i++)e2Tick(1000/60,i*16.7);return Math.hypot(o.e.vx,o.e.vy)};
  out.v=[run({spr:1}),run({spr:0}),run({spr:0,slw:1}),run({})].map(v=>+v.toFixed(2));return JSON.stringify(out)})()`),m=JSON.stringify(r);console.log(m);
 assert.ok(r.con.near>.7&&r.con.far<4.5&&r.con.gs>.6,m);assert.ok(r.rsh.gk>r.off.gk+4,m);assert.ok(r.hlp[0]<2.2&&r.hlp[1]&&r.hlp[2],m);
 assert.ok(r.v[0]>r.v[1]+.4&&r.v[1]>r.v[2]+.4,m);assert.ok(Math.abs(r.v[0]-r.v[3])<.15,m);
});
test('the classic buttons reach the host in an online match, and nonsense does not',()=>{
 const c=client(),r=J(c,`(()=>{window.setup(5);M.ctl2=window.pad();const out=[];lvInput({t:'i',x:0,y:1,c:0,f:1|4|16|64,p:'t'});const C=M.ctl2;out.push([!!C.con,!!C.rsh,!!C.hlp,C.spr,!!C.gr,C.press]);C.press=null;lvInput({t:'i',x:0,y:1,c:0,f:'x',p:'zz'});out.push([!!C.con,C.spr,C.press]);lvInput({t:'i',x:0,y:1,c:0,f:16|32});out.push(C.spr);return JSON.stringify(out)})()`);
 assert.deepEqual(r,[[true,false,true,0,true,'t'],[false,null,null],1]);
});
test('set pieces work with the classic buttons: X swings in a corner, X at a goal kick goes long',()=>{
 const c=client(),r=J(c,`(()=>{const out=[];for(const[k,p]of[['corner','l'],['corner','t'],['gk','l'],['gk','a'],['fk','l'],['throw','l'],['ko','t']]){window.setup(77);const E=M.e2,C=M.ctl={...window.pad(),gr:1};C.jy=-1;const y=k==='gk'?99.5:k==='corner'?0:k==='ko'?52.5:70;e2Restart(k,0,k==='corner'||k==='throw'?68:34,y);let got=null,P=null;for(let i=0;i<900&&!got;i++){const D=E.dead;if(D&&D.arm&&D.t>=D.wait&&!P){C.press=p;P=1}e2Tick(1000/60,i*16.7);if(E.kick)got=E.kick;/* a throw leaves his hands without a kick */else if(k==='throw'&&P&&!E.dead&&!E.own&&E.lt)got={mode:'throw',by:E.lt,tx:E.ball.x,ty:E.ball.y}}out.push([k,p,got&&got.mode,got&&!!got.cross,got&&Math.round(Math.hypot(got.tx-(got.by.e.x),got.ty-got.by.e.y))])}return JSON.stringify(out)})()`),m=JSON.stringify(r);console.log(m);
 assert.equal(r[0][3],true,m);assert.equal(r[1][2],'g',m);assert.ok(r[2][2]==='l'&&r[2][4]>=33,m);assert.ok(r.every(x=>x[2]),m);assert.equal(r[4][2],'l',m);
});
test('a new camera glides or cuts, it never jerks: changing height, zoom and who it follows',()=>{
 const c=client(),r=J(c,`(()=>{window.setup(9);const E=M.e2;E.dead=null;M.over=0;M.rep=null;M.intro=null;M.preIntro=0;M.geo={W:412,H:892,dpr:2};M.cam={x:34,y:52,k:12};let won=0;M.el={classList:{contains:k=>k==='vwon'&&!!won,toggle(){}},querySelector:()=>null};const out={};VW.v='std';VW.z=VW.h=0;for(let i=0;i<300;i++)camStep(16);
  const e0=vwE();won=1;VW.v='top';let mx=0,p=vwE(),n=0;for(let i=0;i<120;i++){camStep(16);const e=vwE();mx=Math.max(mx,Math.abs(e-p));p=e;if(Math.abs(e-vwE1())>.5)n++}out.e=[e0,+mx.toFixed(1),+p.toFixed(1),n];
  VW.v='std';won=0;for(let i=0;i<300;i++)camStep(16);const me=pl(0,9);me.x=.9;me.y=.95;M.ball.x=.2;M.ball.y=.3;M.ctl={...window.pad(),lock:me.id,me};M.over=0;M.rep=null;M.intro=null;M.preIntro=0;E.dead=null;for(let i=0;i<300;i++)camStep(16);let q=[M.cam.x,M.cam.y],j=0;const st=()=>{camStep(16);j=Math.max(j,Math.hypot(M.cam.x-q[0],M.cam.y-q[1]));q=[M.cam.x,M.cam.y]};CAMK=1;for(let i=0;i<200;i++)st();const a=q.slice();CAMK=0;for(let i=0;i<200;i++)st();out.f=[+j.toFixed(1),Math.round(Math.hypot(a[0]-q[0],a[1]-q[1]))];return JSON.stringify(out)})()`),m=JSON.stringify(r);console.log(m);
 assert.ok(r.e[0]===38&&r.e[1]<4&&r.e[2]>=60&&r.e[3]<50,m);assert.ok(r.f[1]>25&&r.f[0]<r.f[1]*.16,m);
});

test('the ball stays with somebody: fewer passes, fewer headers, more time on the ball, and still goals',()=>{
 const c=client(),r=J(c,`(()=>{let n=0,loose=0,pass=0,ch=0,hold=[],g=0,sh=0;for(let z=0;z<6;z++){window.setup(900+z,78,78);M.min=0;const E=M.e2;let lk=null,own=null,os=0,ls=null,lsh=null;for(let i=0;i<60*400&&!M.over;i++){if(E.dead&&E.dead.k==='ht')e2Resume();e2Tick(1000/60,i*16.67);if(E.shot&&E.shot!==lsh){lsh=E.shot;sh++}if(E.dead){own=null;ls=null;continue}n++;const o=E.own;if(!o)loose++;if(o!==own){if(own&&own.slot)hold.push((i-os)/60);own=o;os=i}if(o){if(ls!=null&&ls!==o.side)ch++;ls=o.side}if(E.kick&&E.kick!==lk){lk=E.kick;if(lk.k==='pass')pass++}}g+=M.g[0]+M.g[1]}hold.sort((a,b)=>a-b);const T=n/3600;return JSON.stringify({pass:+(pass/T).toFixed(1),ch:+(ch/T).toFixed(1),loose:+(loose/n).toFixed(2),hold:+hold[hold.length>>1].toFixed(2),g,sh})})()`),m=JSON.stringify(r);console.log(m);
 assert.ok(r.pass<29&&r.pass>12&&r.loose<.46&&r.hold>.65&&r.ch<9&&r.sh>24&&r.g>=3,m);
});
test('a longer match runs the clock slower, never against a friend',()=>{
 const c=client(),r=J(c,`(()=>{const out=[];for(const[v,on]of[[4,0],[10,0],[10,'host']]){MLEN.v=v;window.setup(5);M.ctl=window.pad();M.on=on||undefined;const E=M.e2;E.dead=null;E.own=pl(0,5);E.mt=20;M.min=20;if(on){M.ctl2=window.pad();LV={ev:[],buf:[],seq:0,peer:1,role:0,with:'x'}}for(let i=0;i<30;i++)e2Tick(1000/60,i*16.7);out.push(E.mt-20);LV=null}return JSON.stringify(out)})()`);
 assert.ok(Math.abs(r[0]/r[1]-2.5)<.05&&Math.abs(r[0]-r[2])<.02,JSON.stringify(r));
});

test('the referee keeps out of the way of the ball and the players',()=>{
 const c=client(),r=J(c,`(()=>{let n=0,ball=0,man=0,sp=0,far=0;for(let z=0;z<4;z++){window.setup(500+z,78,78);M.ref=M.ref||{x:.6,y:.5};const E=M.e2;M.ref.e={x:44,y:60,vx:0,vy:0};M.ref.force=null;for(let i=0;i<60*60&&!M.over;i++){e2Tick(1000/60,i*16.7);if(E.dead||E.dead===undefined)continue;const e=M.ref.e;if(M.ref.force||i<120)continue;n++;const d=Math.hypot(e.x-E.ball.x,e.y-E.ball.y);if(d<2)ball++;if(d>34)far++;let m=9;for(const p of M.pl)if(!p.gone&&p.slot)m=Math.min(m,Math.hypot(e.x-p.e.x,e.y-p.e.y));if(m<.9)man++;sp=Math.max(sp,Math.hypot(e.vx,e.vy))}}return JSON.stringify({n,ball:+(ball/n).toFixed(4),man:+(man/n).toFixed(4),far:+(far/n).toFixed(3),sp:+sp.toFixed(1)})})()`),m=JSON.stringify(r);console.log(m);
 assert.ok(r.n>4000&&r.ball<.012&&r.man<.012&&r.far<.1&&r.sp<8,m);
});
test('a calmer game is not a slower man: at full tilt he covers as much ground a second as before',()=>{
 const c=client(),r=J(c,`(()=>{window.setup(41);const E=M.e2,o=pl(0,9);E.dead=E.kick=E.pass=null;for(const p of M.pl)if(p!==o){p.e.x=2;p.e.y=p.side?20:90;p.pose=null}Object.assign(o.e,{x:34,y:95,vx:0,vy:0});E.own=o;E.ball.x=34;E.ball.y=94.6;M.ctl={...window.pad(),me:o,jx:0,jy:-1};let t=0;for(let i=0;i<150;i++){e2Tick(1000/60,i*16.7);if(!t&&95-o.e.y>10)t=i/60}return JSON.stringify([Math.hypot(o.e.vx,o.e.vy)*E2C.SPD,t])})()`);
 /* 9.4 to 11 until the profile of 1 January 2027, where a slower man is what was asked for */assert.ok(r[0]>8&&r[0]<9.4&&r[1]<1.45,JSON.stringify(r));
});

test('a tackle you press at the right moment wins the ball, from behind it rarely does, and nobody loses the ball to a man who only stands there',()=>{
 const c=client(),r=J(c,`(()=>{const out={};
  for(const[nm,dx,dy,vy,press]of[['front',0,2.4,0,1],['side',1.1,1,4,1],['behind',0,-1.6,6,1],['still',1.2,1,0,0],['onto',.5,3,0,2]]){let won=0;for(let z=0;z<60;z++){window.setup(z*7+1,74,76);const E=M.e2,o=pl(1,9),me=pl(0,3);E.dead=E.kick=E.pass=E.shot=null;
   for(const p of M.pl){p.pose=null;p.e.skill=null;if(p!==o&&p!==me&&p.slot){p.e.x=p.side?3:65;p.e.y=20+p.slot*3}}
   Object.assign(o.e,{x:34,y:50,vx:0,vy:4.5,got:E.t-1,cd:9});Object.assign(me.e,{x:34+dx,y:50+dy,vx:0,vy});E.own=o;Object.assign(E.ball,{x:34,y:50.5,z:0,vx:0,vy:4.5,vz:0});/* his steps start somewhere else every time: his touches follow them now, and sixty times the same step was one case, not sixty */o.ph=z*.37;const C=M.ctl={...window.pad(),mode:'def',me,gr:1};
   for(let i=0;i<110;i++){C.me=me;o.e.cd=9;const X=E.ball.x-me.e.x,Y=E.ball.y-me.e.y,L=Math.hypot(X,Y)||1;C.jx=press?X/L:0;C.jy=press?Y/L:0;if(press===1&&i===6)C.press='a';e2Tick(1000/60,i*16.7);if(E.dead)break;if(E.own&&E.own.side===0){won++;break}if(i>75&&E.own===o)break}}out[nm]=won/60}
  return JSON.stringify(out)})()`),m=JSON.stringify(r);
 assert.ok(r.front>.6&&r.side>.5&&r.onto>.7,m);assert.ok(r.behind<.45,m);assert.ok(r.still<.15,m);
});

test('the tap that won the ball is not a shot, the next one is; and a through ball back to a man close by goes to his feet',()=>{
 const c=client(),r=J(c,`(()=>{CTL.v='fc';IN.dev='gp';window.setup(5,76,76);const E=M.e2,me=pl(0,6),out={};E.dead=E.kick=E.pass=null;const C=M.ctl={...window.pad(),me,mode:'def',gr:1};E.own=pl(1,9);
  fcDown('b');out.tackle=C.press;C.press=null;fcUp('b');E.own=me;me.e.got=E.t;C.mode='att';fcDown('b');out.stale=C.charge!=null;fcUp('b');out.p1=C.press;E.t+=.5;fcDown('b');out.fresh=C.charge!=null;fcUp('b');out.p2=C.press;C.press=null;
  out.feet=0;for(let z=0;z<20;z++){window.setup(60+z,76,76);const E=M.e2,o=pl(0,7),q=pl(0,4);E.dead=E.kick=E.pass=null;for(const p of M.pl)if(p!==o&&p!==q&&p.slot){p.e.x=p.side?60:62;p.e.y=20+p.slot*2}Object.assign(o.e,{x:34,y:60,vx:0,vy:0,got:E.t-1});Object.assign(q.e,{x:35,y:69,vx:0,vy:0});E.own=o;E.ball.x=34;E.ball.y=60.4;const C=M.ctl={...window.pad(),me:o,mode:'att',gr:1,jx:0,jy:1};const w=e2WantPick(E,o,C,'t');if(w.to===q&&Math.hypot(w.tx-q.e.x,w.ty-q.e.y)<3)out.feet++}
  return JSON.stringify(out)})()`),m=JSON.stringify(r);
 assert.equal(r.tackle,'a',m);assert.equal(r.stale,false,m);assert.equal(r.p1,null,m);assert.equal(r.fresh,true,m);assert.equal(r.p2,'b',m);assert.ok(r.feet>17,m);
});
test('the boot is on the ball when a pass leaves, also at a run',()=>{
 const c=client(),bin=readFileSync(new URL('./public/models/moves.bin',import.meta.url)).toString('base64'),r=J(c,`(()=>{const s='${bin}',b=Uint8Array.from(atob(s),c=>c.charCodeAt(0));mvParse(b.buffer);const out={};
  for(const[nm,vx,vy,dx,dy]of[['still',0,0,2,-8],['fwd',0,-5,3,-9],['side',4.5,-1,1,-9],['long',0,-4,6,-19]]){const A=[];for(let z=0;z<7;z++){window.setup(50+z,76,76);const E=M.e2,p=pl(0,6),q=pl(0,7);E.dead=E.kick=E.pass=E.shot=null;M.ctl={...window.pad(),me:p,gr:1};
   const clear=()=>{for(const o of M.pl)if(o!==p&&o!==q){o.e.x=o.side?4:64;o.e.y=8+o.slot*5;o.e.vx=o.e.vy=0}q.e.x=p.e.x+dx;q.e.y=p.e.y+dy;q.e.vx=q.e.vy=0;p.e.cd=9;M.ctl.me=p;M.ctl.jx=vx/6;M.ctl.jy=vy/6};
   Object.assign(p.e,{x:34,y:60,vx,vy,got:E.t});E.own=p;Object.assign(E.ball,{x:34,y:59.6,z:0,vx,vy,vz:0});let now=1000;const step=()=>{e2Tick(1000/60/E2C.SPD,now);now+=13.7;return g3Rig(p,g3Pose(p,now,13.7))};
   for(let i=0;i<30+z*2;i++){clear();step()}clear();e2Act(E,p,{k:'pass',mode:'g',to:q,tx:q.e.x,ty:q.e.y,d:Math.hypot(dx,dy)});for(let i=0;i<40;i++){const K=E.kick,O=step();if(K&&!E.kick){const f=O[(p.g3.kd||p.dd)<0?'ftL':'ftR'];A.push(Math.hypot(f[12]-E.ball.x+E.ball.vx/60,f[14]-E.ball.y+E.ball.vy/60));break}}}out[nm]=[A.length,A.sort((a,b)=>a-b)[A.length>>1]]}
  MVLIB=null;return JSON.stringify(out)})()`),m=JSON.stringify(r);
 for(const k in r)assert.ok(r[k][0]>=5&&r[k][1]<.3,m);
});

test('he plays the ball with the foot it lies at, and across to his left with the inside of the right',()=>{
 const r=J(client(),`(()=>{const out={};for(const[nm,fx,fy,ball,dx,dy]of[['R',0,-1,.3,-1,-10],['L',0,-1,-.3,1,-10],['Rin',0,-1,0,-8,-3],['Lin',0,-1,0,8,-3],['Rdown',0,1,.3,0,10],['Rside',1,0,.3,10,0]]){let n=0;for(let z=0;z<14;z++){window.setup(50+z,76,76);const E=M.e2,p=pl(z%2,3+z%7),q=pl(z%2,10),yaw=Math.atan2(fx,fy);E.dead=E.kick=E.pass=null;M.ctl=null;
   Object.assign(p.e,{x:34,y:52,vx:0,vy:0,cd:9,dd:[fx,fy]});E.own=p;Object.assign(E.ball,{x:34+fx*.35-fy*ball,y:52+fy*.35+fx*ball,z:0,vx:0,vy:0,vz:0});let now=1000;for(let i=0;i<12;i++){e2Sync(E);g3Pose(p,now+=16,16);p.g3.yaw=yaw}
   e2Act(E,p,{k:'pass',mode:'g',to:q,tx:34+dx,ty:52+dy,d:Math.hypot(dx,dy)});g3Pose(p,now+=16,16);if(p.g3.kd>0)n++}out[nm]=n}return JSON.stringify(out)})()`),m=JSON.stringify(r);
 for(const k in r)assert.ok(k[0]==='R'?r[k]===14:r[k]===0,m);
});

test('buttons that are faded out in a match cannot be pressed: they lay on top of Settings in the pause menu',()=>{
 const html=readFileSync(new URL('./public/index.html',import.meta.url),'utf8'),css=html.slice(0,html.indexOf('<script>'));
 for(const sel of['.mx:has(.pmx) .mctl,','.mx:is(.cine,.cel) :is(.pad,.mctl'] ){const i=css.indexOf(sel);assert.ok(i>0,sel);const body=css.slice(css.indexOf('{',i),css.indexOf('}',i));assert.match(body,/visibility:hidden/,sel)}
});

test('the first screen: the slanted side marks itself with a controller, the cards are left alone, and the settings are on it',()=>{
  const css=readFileSync(new URL('src/ui/css/cover.css',import.meta.url),'utf8'),js=readFileSync(new URL('src/ui/start.js',import.meta.url),'utf8'),inp=readFileSync(new URL('src/controls/input.js',import.meta.url),'utf8');
  assert.doesNotMatch(css,/\.cards i i|\.card /,'reaches into the cards and pulls number, flag and face out of place');
  assert.match(js,/lk\('settings','Settings'\)/);
  assert.match(inp,/matches\('\.mdo'\)/);assert.match(css,/\.mdo:is\(\.gpn,:focus-visible\)::after/);
});
