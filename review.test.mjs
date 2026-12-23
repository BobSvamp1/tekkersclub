// State that must not leak: between players, between play and set pieces, between a lost picture and the next one.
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

test('a substitute wears his own face, not that of the man he replaces',()=>{
  const {run}=client();
  const [was,want,got]=run(`(()=>{window.setup(5);const p=pl(0,5),was=g3LookOf(p).id,q=P.find(q=>q&&!M.sq[0].xi.includes(q.id)&&g3LookOf({id:q.id,lk:q.look}).id!==was);doSub(M,0,5,q.id);return[was,g3LookOf({id:q.id,lk:q.look}).id,g3LookOf(p).id]})()`);
  assert.notEqual(want,was);assert.equal(got,want);
});

test('a cross nobody met is chased like any other loose ball',()=>{
  const {run}=client();
  const [n,far]=run(`(()=>{window.setup(568);M.ctl=window.pad();const E=M.e2;E.dead=null;const tk=pl(0,7);
   for(const p of M.pl)if(p!==tk){p.e.x=8+p.slot*2;p.e.y=70;p.pose=null}tk.e.x=2;tk.e.y=30;Object.assign(E.ball,{x:2,y:30,z:0,vx:0,vy:0,vz:0});E.lt=tk;E.lts=0;
   E.pass={s:0,by:tk,to:pl(0,9),t:E.t-6,live:1,mode:'l',off:[],air:{x:34,y:8,t:E.t-3}};Object.assign(E.ball,{x:60,y:40,vx:0,vy:0});E.own=null;e2Targets(E);
   const ch=M.pl.filter(p=>p.e.role2==='chase');return[ch.length,Math.min(...ch.map(p=>Math.hypot(p.e.tx-60,p.e.ty-40)))]})()`);
  assert.ok(n>=2);assert.ok(far<4,'they run to a spot '+far.toFixed(0)+' m from the ball');
});

test('a button held when the game is paused does not fire when it goes on',()=>{
  const {run}=client();
  const r=run(`(()=>{window.setup(5);const el=M.el;M.el={querySelector:()=>null,append(){}};M.ctl=window.pad();M.ctl.charge=performance.now()-300;openPanel('pause');const paused=M.paused;inUp('b');const a=M.ctl.press;
   /* the same when a live match waits for the other phone */
   M.on='host';M.over=0;LV={with:'x'};M.ctl.charge=performance.now()-300;M.ctl2=window.pad();M.ctl2.press='b';M.paused=1;inUp('b');lvFree();const b=[M.paused,M.ctl.press,M.ctl2.press];LV=null;return[paused,a,...b]})()`);
  assert.deepEqual([...r],[1,null,0,null,null]);
});

test('live, on the guest: a shot held when the whistle goes is dropped, as it is for the host',()=>{
  const {run}=client();
  const r=run(`(()=>{window.setup(5);M.on='host';M.ctl=window.pad();M.ctl2=window.pad();LV={ev:[],buf:[],seq:0,peer:1,role:0,with:'x'};const E=M.e2;E.dead=null;const play=lvSnap(E);e2Restart('fk',1,30,40);const set=lvSnap(E);
   M.on='guest';M.ctl2=null;M.ctl=window.pad();LV={role:1,with:'x',buf:[],ev:[],off:0,fat:1000,ws:{readyState:1,send(){}}};const C=M.ctl;
   play.h=1000;LV.buf=[play];lvGuest(16,1100);C.charge=performance.now()-200;C.mode='att';const held=C.charge!=null;
   set.h=1040;LV.buf=[set];lvGuest(16,1140);const mode=C.mode,cleared=C.charge;inUp('b');const sent=C.press;
   /* pressed after the whistle it counts */
   C.charge=performance.now()-200;set.h=1080;LV.buf=[set];lvGuest(16,1180);const kept=C.charge!=null;LV=null;return[held,mode,cleared,sent,kept]})()`);
  assert.deepEqual([...r],[true,'att',null,null,true]);
});

/* a stage and a canvas that remember what is put on them */
const stage=`window.fake=()=>{const mk=()=>{const L={},c={L,style:{},className:'',classList:{add(){},remove(){},toggle(){}},addEventListener:(k,f)=>L[k]=f,remove(){c.gone=1},getContext:()=>null,querySelector:()=>null,insertBefore(){},append(){}};return c};
 const st=mk();st.isConnected=true;st.kids=[];st.append=e=>{st.note=e};st.insertBefore=e=>{st.cv=e};st.querySelector=s=>s==='canvas'?{nextSibling:null}:s==='.g3off'?st.note||null:null;document.createElement=mk;return st};`;
test('3D lost before the first picture was drawn is still started again',()=>{
  const {run,timers}=client();run(stage);
  const threw=run(`(()=>{window.setup(5);const st=window.st=window.fake(),mk=()=>({gl:{isContextLost:()=>false,getExtension:()=>null}});M.geo=M.cam=undefined;M.ctx={canvas:{}};window.n=0;g3New=cv=>{n=++window.n;const g=mk();g.cv=cv;M.g3=g;return g};var n;g3Start(st);
   try{st.cv.L.webglcontextlost({preventDefault(){}});return''}catch(e){return String(e)}})()`);
  assert.equal(threw,'');timers.at(-1).f();assert.equal(run('window.n'),2);assert.ok(run('!!M.g3'));
});
test('while the page is in the background no attempt to start 3D is used up',()=>{
  const {run,timers,doc,on}=client();run(stage);
  run(`window.setup(5);window.st=window.fake();window.n=0;g3New=()=>{window.n++;return null};g3Start(window.st)`);
  doc.hidden=true;for(let i=0;i<8;i++)timers.at(-1).f();
  assert.equal(run('window.n'),1);
  doc.hidden=false;for(const f of [...on.visibilitychange])try{f()}catch{}
  timers.filter(t=>t.ms===200).at(-1).f();assert.equal(run('window.n'),2);
});

test('the walk-out is the same when 3D needs a second try',()=>{
  const {run,timers}=client();run(stage);
  const look="[M.introE,M.pl.every(p=>p.x<-7/68),M.q.find(q=>q.k==='intro').d]";
  run(`window.go3=0;g3New=cv=>{if(!window.go3)return null;const g={cv,gl:{isContextLost:()=>false,getExtension:()=>null}};M.g3=g;return g};startMatch(aiTeam(CLUBS[0],70),aiTeam(CLUBS[1],70),{title:'t'},()=>({}))`);
  const again=timers.findLast(t=>t.ms===250);run('window.go3=1');again.f();
  assert.deepEqual([...run(look)],[6000,true,15000]);
});

test('hair and heads: old styles are let go, and a player holds one head slot',async()=>{
  const {run,ctx}=client(),b=readFileSync(new URL('./public/models/head.bin',import.meta.url));
  ctx.window.ab=b.buffer.slice(b.byteOffset,b.byteOffset+b.length);
  globalThis.Image=class{set src(v){queueMicrotask(()=>this.onload())}};
  const r=await run(`fetch=async()=>({ok:true,arrayBuffer:async()=>window.ab});hdLoad().then(h=>{const gl=new Proxy({},{get:(_,k)=>/^[A-Z]/.test(k)?1:()=>({})}),g={gl,sk:{hd:h},hdMax:3};
   for(let i=0;i<40;i++)hrMesh(g,'s'+i,0,{P:new Float32Array(3),N:new Float32Array(3),T:new Float32Array(3),U:new Float32Array(2),Q:new Float32Array(3),I:new Uint32Array(3)});
   G3SET={h:1,b:1,s:1};const p={k:1},ids=[211,614,42];for(const id of ids){g.sk={hd:h};p.hd=hdMake(g,p,{id,sk:'#c99a83',hr:'#222222'},h)}
   return[HRKEEP.size,HRKEEP.has('s390'),g.hdP.filter(s=>s.own===p).length,g.hdP.length]})`);
  delete globalThis.Image;assert.deepEqual([...r],[28,true,1,1]);
});

test('club editor: a lost 3D stage gives way to the drawings and is tried again',()=>{
  const {run,timers}=client();run(stage);
  const r=run(`(()=>{const st=window.fake(),set=new Set();const box={classList:{add:c=>set.add(c),remove:c=>set.delete(c)},prepend(e){box.cv=e},isConnected:true,getBoundingClientRect:()=>({width:300,height:200})};window.set=set;window.box=box;document.querySelector=s=>s==='#view .ec-hs'?box:null;hqInit();cur='hq';M=null;
   window.n=0;g3New=cv=>{window.n++;return M.g3={gl:{getExtension:()=>null,deleteTexture(){}},shirt:new Map(),t0:0}};h3Go();const a=[...set].join();if(box.cv.L.webglcontextlost)box.cv.L.webglcontextlost({});return[a,[...set].join(),H3===null]})()`);
  assert.deepEqual([...r],['on3d','no3d',true]);timers.filter(t=>t.ms===600).at(-1).f();
  assert.equal(run('window.n'),2);assert.equal(run('[...window.set].join()'),'on3d');
});

test('the crowd falls silent when the game is put away, and sound comes back after a phone call',()=>{
  const {run,doc,on}=client();const vis=()=>on.visibilitychange.forEach(f=>{try{f()}catch{}});
  run(`window.AC2=class{constructor(){this.state='running'}createDynamicsCompressor(){return{connect(){}}}resume(){if(this.state!=='closed')this.state='running';return Promise.resolve()}suspend(){this.state='suspended';return Promise.resolve()}};window.AudioContext=window.AC2;SND.on=true;ac()`);
  const st=()=>run('SND.ctx.state');assert.equal(st(),'running');
  doc.hidden=true;vis();assert.equal(st(),'suspended');run('ac()');assert.equal(st(),'suspended','a sound in the background may not wake it');
  doc.hidden=false;vis();assert.equal(st(),'running');
  run(`SND.ctx.state='interrupted';ac()`);assert.equal(st(),'running');
});

test('the offline copy is only made of answers that worked',async()=>{
  const sw=readFileSync(new URL('./public/sw.js',import.meta.url),'utf8'),h={},kept=[];
  const caches={open:async()=>({put:async(r,x)=>kept.push([r.url,x.status])}),match:async()=>undefined};
  let status=200;new Function('self','caches','fetch','location',sw)({addEventListener:(k,f)=>h[k]=f},caches,async()=>({ok:status<400,status,clone(){return this}}),{origin:'https://x.y'});
  for(status of[200,503]){let p;h.fetch({request:{method:'GET',url:'https://x.y/'},respondWith:q=>p=q});assert.equal((await p).status,status)}
  await new Promise(r=>setImmediate(r));assert.deepEqual(kept,[['https://x.y/',200]]);
});

test('first-time guide: opening the club editor ticks off its step and leaves the editor in peace',()=>{
  const {run}=client();
  const r=run(`(()=>{const el={style:{},className:'',innerHTML:'',querySelector:()=>({style:{}}),remove(){}},tg={closest:()=>null,getBoundingClientRect:()=>({left:0,top:0,bottom:40,width:100,height:40})};
   document.createElement=()=>el;document.querySelector=s=>s==='#ov'?{children:[]}:s==='#edx'?null:tg;M=null;busy=false;S.tour=1;cur='home';tourTick();const a=[S.tour,el.style.display];cur='hq';tourTick();tourTick();const b=[S.tour,el.style.display];cur='home';tourTick();return[...a,...b,S.tour,el.style.display]})()`);
  assert.deepEqual([...r],[1,'',2,'none',2,'']);
});

test('a notification opened during a match pauses it, and Join says why it cannot',async()=>{
  const {run}=client();
  run(`window.said=[];toast=t=>window.said.push(t);ACT.notes=()=>{window.notes=1};AC={token:'t',user:{username:'u'}};window.setup(5);openPanel=()=>{M.paused=1};swMsg({data:{openNotes:1}})`);
  assert.deepEqual([...run('[window.notes,M.paused]')],[1,1]);
  await run(`ACT.lvJoin('r:bob')`);assert.deepEqual([...run('window.said')],['Finish your match first']);
});
