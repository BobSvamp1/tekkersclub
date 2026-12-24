/* Run with Node 24, no credentials, network or deployment required. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {webcrypto} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
import {registerHooks} from 'node:module';

const file = path => readFileSync(new URL('./'+path,import.meta.url),'utf8');
const script = file('public/index.html').split('<script>')[1].split('</script>')[0];
function client(storage=new Map(),initial='') {
  const timers = new Map(), noop=()=>{};
  const node = new Proxy(function(){},{
    get(_,k){
      if(k===Symbol.toPrimitive)return ()=>0;
      if(k==='querySelectorAll')return ()=>[];
      if(k==='contains'||k==='matches')return ()=>false;
      return node;
    },apply(){return node},construct(){return node}
  });
  const doc={documentElement:node,body:node,createElement:()=>node,querySelector:s=>s.includes('.sh.in')?null:node,
    querySelectorAll:()=>[],getElementById:()=>null,addEventListener:noop};
  const ctx={document:doc,navigator:{userAgent:''},location:{search:'',hostname:'test.invalid',reload:noop},
    localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},
    matchMedia:node,requestAnimationFrame:noop,addEventListener:noop,ResizeObserver:node,MutationObserver:node,
    URLSearchParams,performance,crypto:webcrypto,setInterval:noop,clearInterval:noop,
    setTimeout:(f,ms)=>{let id=Symbol();timers.set(id,{f,ms});return id},clearTimeout:id=>timers.delete(id),
    fetch:()=>new Promise(()=>{}),innerWidth:390,innerHeight:844,devicePixelRatio:1,history:node,console};
  ctx.window=ctx;
  const evaluate=src=>vm.runInNewContext(src,ctx,{timeout:3000});
  new vm.Script(script);
  const end=script.lastIndexOf('ntLoad();');
  evaluate(script.slice(0,end)+initial+`
    window.runTest=source=>eval(source);
  `+script.slice(end));
  return {run:ctx.runTest,storage,timers};
}
const login="AC={token:'mock',user:{id:'u1'},rev:0};";
test('a damaged save still starts the game, and a good save is left alone',()=>{
  const good=JSON.parse(client(new Map()).run('JSON.stringify(S)')),K='primexi-v2:guest';
  const boot=v=>{const m=new Map([['tekkers-migrated','true'],[K,JSON.stringify(v)]]);const c=client(m);
    c.run("for(const v of['home','squad','play','store','club'])VIEWS[v]();ctab='sbc';VIEWS.club();ctab='evo';VIEWS.club();stab='buy';VIEWS.store();ctab='players';stab='packs'");return JSON.parse(c.run('JSON.stringify(S)'))};
  for(const k of Object.keys(good))if(!['owned','squad'].includes(k))for(const v of[null,'x'])assert.equal(boot({...good,[k]:v}).squad.xi.length,11,k);
  for(const k of['tac','season','evo','mkt','rec','club'])boot({...good,[k]:{}});
  boot({...good,squad:{}});boot({...good,owned:{}});boot({...good,squad:{...good.squad,f:'999'}});boot({...good,packs:['zzz','gold']});boot({...good,cup:{tier:0}});boot({...good,draft:{step:'pick'}});
  const same=boot(good);for(const k of['owned','squad','tac','coins','name','packs','club','mkt','rec'])assert.deepEqual(same[k],good[k],k);
});
test('save acknowledgement cannot clear a later edit',async()=>{
  const {run}=client();
  await run(login+`AC.dirty=1;{let finish;api=()=>new Promise(r=>finish=r);
    const pending=clPush();S.name='Second edit';save();finish({ok:true,d:{rev:1}});
    window.pending=pending} pending`);
  assert.equal(run('AC.dirty'),1);
  assert.equal(run('AC.rev'),1);
});
test('failed market render does not re-fetch recursively',async()=>{
  const {run}=client();
  await run(login+`window.calls=0;cur='store';stab='buy';
    api=async()=>{if(++calls>6)return new Promise(()=>{});return {ok:false,st:503,d:{}}};mkLoad()`);
  assert.equal(run('calls'),2);
});
test('pack opens are locked before waiting for a response',()=>{
  const {run}=client();
  run(login+`window.calls=0;api=()=>{calls++;return new Promise(()=>{})};ACT.openOwn('0');ACT.openOwn('0')`);
  assert.equal(run('calls'),1);
});
test('push test does not call the boolean pack lock',async()=>{
  const {run}=client();
  await run(login+`api=async()=>({ok:true,d:{n:1,st:[201]}});ACT.pushTest()`);
  assert.equal(run('busy'),false);
});
test('temporary errors preserve queue, ordering and stable IDs',async()=>{
  const {run}=client();
  await run(login+`S.pq=[{mode:'season',w:0},{mode:'friendly',w:1}];
    window.sent=[];api=async(p,m,b)=>{sent.push(b);return {ok:false,st:503,d:{error:'server'}}};pqFlush()`);
  assert.equal(run('S.pq.length'),2);
  assert.equal(run('sent.length'),1);
  assert.ok(run('sent[0].tx'));
  await run('pqFlush()');
  assert.equal(run('sent[0].tx===sent[1].tx'),true);
  await run("api=async()=>({ok:true,d:{r:{c:0}}});pqFlush()");
  assert.equal(run('S.pq.length'),0);
});
test('a watched match never increments club statistics or pays out',async()=>{
  const {run}=client();
  await run(login+`window.calls=0;api=()=>{calls++};M={opt:{watch:1},g:[2,0],sq:[],q:[],el:document.body};
    endMatch()`);
  assert.equal(run('S.rec.w+S.rec.d+S.rec.l+calls'),0);
});

// Use the actual Worker routes and SQL schema. Replace only the host bindings.
registerHooks({
  resolve(id,context,next){
    if(id==='cloudflare:workers')return {url:'data:text/javascript,export class DurableObject {constructor(ctx){this.ctx=ctx}}',shortCircuit:true};
    return next(id,context);
  },
  load(url,context,next){
    if(url.endsWith('/src/catalog.json'))return {shortCircuit:true,format:'module',source:'export default '+file('src/catalog.json')};
    return next(url,context);
  }
});
globalThis.WebSocketRequestResponsePair??=class{constructor(a,b){this.a=a;this.b=b}};
const {Store,Live}=await import('./src/worker.js');
function server(t){
  const db=new DatabaseSync(':memory:');
  t.after(()=>db.close());
  const storage={
    sql:{exec(q,...args){
      if(!args.length && q.includes('CREATE TABLE'))return db.exec(q);
      const rows=db.prepare(q).all(...args);
      return {toArray:()=>rows};
    }},
    transactionSync(fn){
      db.exec('BEGIN');
      try{const value=fn();db.exec('COMMIT');return value}
      catch(e){db.exec('ROLLBACK');throw e}
    }
  };
  const ctx={storage,blockConcurrencyWhile(){}};
  const store=new Store(ctx,{});
  const u={id:'u1',created:Date.now(),username:'Test'};
  store.auth=async()=>({u});
  async function send(b,path='econ',method='POST'){
    const res=await store.handle(path,method,'',b,'local','https://test.invalid');
    return {status:res.status,...await res.json()};
  }
  return {db,store,u,send};
}
test('a lost response cannot pay twice, even across a new Store instance',async t=>{
  const {store,send}=server(t);
  const a={op:'match',mode:'season',w:0,tx:crypto.randomUUID()};
  const first=await send(a);
  assert.equal(first.status,200);
  const next=new Store(store.ctx,{});next.auth=store.auth;
  const again=await (await next.handle('econ','POST','',a)).json();
  assert.equal(again.repeated,true);
  assert.equal(again.w.coins,2150);
  assert.equal(again.w.season.m,1);
  assert.equal((await send({...a,w:1})).status,409);
});
test('pack retry returns original cards and current balance',async t=>{
  const {send}=server(t);
  for(const op of ['open','buy']){
    const a={op,k:'bronze',tx:crypto.randomUUID()};
    const first=await send(a);
    assert.equal(first.status,200);
    const later=await send({op:'match',mode:'friendly',w:0,tx:crypto.randomUUID()});
    const again=await send(a);
    assert.deepEqual(again.r,first.r);
    assert.deepEqual(again.w,later.w);
  }
});
test('receipt failure rolls back the wallet update',async t=>{
  const {db,send,u,store}=server(t);
  const original=store.wallet(u);
  db.exec("CREATE TRIGGER broken BEFORE INSERT ON receipts BEGIN SELECT RAISE(ABORT,'fail'); END");
  await assert.rejects(send({op:'open',k:'bronze',tx:crypto.randomUUID()}));
  assert.deepEqual(store.wallet(u),original);
});
test('invalid reward requests and missing transaction IDs are rejected',async t=>{
  const {send}=server(t);
  assert.equal((await send({op:'match',mode:'season',w:0})).status,400);
  assert.equal((await send({op:'match',mode:'season',w:3,tx:crypto.randomUUID()})).error,'bad_match');
  assert.equal((await send({op:'wkPick',ids:['wins','goals','cs','sp','fin']})).error,'not_ready');
  assert.equal((await send({op:'sbc',id:'pp',cards:[]})).error,'locked');
});
test('saves require the current revision and exclude device queues',async t=>{
  const {send,store,u}=server(t);
  const w=store.wallet(u);
  const data={owned:w.owned,squad:{xi:Object.keys(w.owned).slice(0,11)},pq:[{w:0}]};
  assert.equal((await send({base:0,data:structuredClone(data)},'save','PUT')).rev,1);
  assert.equal((await send({force:true,base:0,data},'save','PUT')).status,409);
  assert.equal((await send({},'save','GET')).data.pq,undefined);
});
test('league rewards require seven complete scheduled rounds and cannot be claimed twice',async t=>{
  const {db,send}=server(t);
  const doc={id:'lgTest',status:'done',members:{u1:{},u2:{}},order:['u1','u2'],
    start:Date.now()-7*86400000,fx:Array.from({length:7},()=>[['u1','u2']]),res:{}};
  const saveDoc=()=>db.prepare("INSERT OR REPLACE INTO leagues VALUES('lgTest','ABCDEF',?,1,0)").run(JSON.stringify(doc));
  const claim=()=>send({op:'lg',lid:'lgTest'});
  saveDoc();assert.equal((await claim()).error,'not_done');
  doc.fx.forEach((_,i)=>doc.res[i]=[{h:'u1',a:'u2',g:[2,1]}]);
  saveDoc();assert.equal((await claim()).r.rank,0);
  assert.equal((await claim()).error,'done');
});
test('legacy club stays with the original signed-in user',()=>{
  const storage=new Map();
  const boot=id=>{storage.set('tekkers-acct',JSON.stringify({token:id,user:{id}}));return client(storage)};
  const original=client().run('JSON.stringify({...S,name:"Original FC"})');
  storage.set('primexi-v2',original);
  assert.equal(boot('u1').run('S.name'),'Original FC');
  assert.equal(boot('u2').run('S.name'),'Tekkers FC');
  assert.equal(boot('u1').run('S.name'),'Original FC');
  assert.equal(storage.get('primexi-v2'),original);
});
test('a guest legacy club cannot be attached to a newly registered account',()=>{
  const storage=new Map([['primexi-v2',client().run('JSON.stringify({...S,name:"Private"})')]]);
  client(storage);
  storage.set('tekkers-acct',JSON.stringify({token:'abc',user:{id:'u3'}}));
  assert.equal(client(storage).run('S.name'),'Tekkers FC');
  assert.equal(JSON.parse(storage.get('primexi-v2')).name,'Private');
});
test('pack retries use a single transaction through network failure and reload',async()=>{
  const {run,storage}=client();
  await run(login+`api=async()=>({ok:false,st:0,d:{}});ACT.openOwn('0')`);
  const first=run('S._pack.tx');
  const next=client(storage);
  await next.run(login+`api=async(p,m,b)=>{window.retry=b;return {ok:false,st:503,d:{}}};resumePack()`);
  assert.equal(next.run('retry.tx'),first);
  assert.equal(next.run("Object.hasOwn(clData(),'_pack')"),false);
});
test('multiple connection events share one draining task',async()=>{
  const {run}=client();
  await run(login+`S.pq=[{mode:'cup',w:0}];window.calls=0;
    api=async()=>{calls++;return {ok:true,d:{r:{c:135}}}};
    Promise.all([pqFlush(),pqFlush(),pqFlush()])`);
  assert.equal(run('calls'),1);
  assert.equal(run('S.pq.length'),0);
});
test('rate limiting does not discard an offline result',async()=>{
  const {run}=client();
  await run(login+`S.pq=[{mode:'draft',w:1}];api=async()=>({ok:false,st:429,d:{error:'slow_down'}});pqFlush()`);
  assert.equal(run('S.pq.length'),1);
});
test('match report renders stored score without a simulation',()=>{
  const {run}=client();
  run(`LGV.id='league';LGC.league={members:{a:{club:{name:'A'}},b:{club:{name:'B'}}},
    res:{0:[{h:'a',a:'b',g:[3,2],sc:[[],[]]}]}};
    sheet=html=>{window.report=html};ACT.lgWatch('0:0')`);
  assert.match(run('report'),/3 – 2/);
  assert.equal(run('M'),null);
});
test('two sessions cannot mix a late save acknowledgement',async()=>{
  const {run}=client();
  await run(login+`AC.dirty=1;{let complete;api=()=>new Promise(r=>complete=r);
    window.p=clPush();AC={token:'new',user:{id:'u2'},rev:6,dirty:1};
    complete({ok:true,d:{rev:9}})} p`);
  assert.equal(run('AC.rev'),6);
  assert.equal(run('AC.dirty'),1);
});
test('test worker has separate storage and no production routes',()=>{
  const cfg=JSON.parse(file('wrangler.test.jsonc'));
  assert.notEqual(cfg.name,JSON.parse(file('wrangler.jsonc')).name);
  assert.equal(cfg.workers_dev,false);
  assert.equal(cfg.routes,undefined);
  assert.equal(cfg.durable_objects.bindings[0].script_name,undefined);
});
test('a newly registered club uploads its initial save without requiring a second edit',async()=>{
  const storage=new Map([['tekkers-acct',JSON.stringify({token:'abc',user:{id:'u3'},dirty:1,rev:0})]]);
  const {run}=client(storage);
  await run(`window.writes=[];api=async(p,m,b)=>{
    if(p==='me')return {ok:true,d:{user:{id:'u3'},save:null}};
    if(p==='save'&&m==='PUT'){writes.push(b);return {ok:true,d:{rev:1}}}
    return {ok:false,st:503,d:{}}
  };clBoot()`);
  assert.equal(run('writes.length'),1);
  assert.equal(run('writes[0].base'),0);
  assert.equal(run('writes[0].data.squad.xi.length'),11);
});
test('read-only market refresh cannot update the wallet after a newer action',async()=>{
  const {run}=client();
  await run(login+`{let resolve;api=async p=>p==='market'?{ok:true,d:{list:[]}}:new Promise(r=>resolve=r);
   window.m=mkLoad();ECV++;S.coins=777;
   resolve({ok:true,d:{w:{coins:111}}})} m`);
  assert.equal(run('S.coins'),777);
});
test('an accepted match can be retried after a client disconnect and restart',async t=>{
  const {send,store,u}=server(t);
  const storage=new Map([['tekkers-acct',JSON.stringify({token:'mock',user:u,rev:1})]]);
  const first=client(storage);
  first.run('S.pq=[{mode:"season",w:0}]');
  first.run('window').send=send;
  await first.run(`api=async(p,m,b)=>{await send(JSON.parse(JSON.stringify(b)));return {ok:false,st:0,d:{}}};pqFlush()`);
  assert.equal(store.wallet(u).season.m,1);
  const second=client(storage);
  second.run('window').send=send;
  await second.run(`api=async(p,m,b)=>({ok:true,d:await send(JSON.parse(JSON.stringify(b)))});pqFlush()`);
  assert.equal(second.run('S.pq.length'),0);
  assert.equal(second.run('S.coins'),2150);
  assert.equal(store.wallet(u).season.m,1);
});
test('a local SQLite backup restores the club, wallet and receipts together',async t=>{
  const {mkdtempSync,rmSync}=await import('node:fs');
  const {tmpdir}=await import('node:os');
  const {join}=await import('node:path');
  const dir=mkdtempSync(join(tmpdir(),'tekkers-test-'));
  const {db,send,store,u}=server(t);
  const a={op:'match',mode:'season',w:0,tx:crypto.randomUUID()};
  await send(a);
  const w=store.wallet(u);
  const data={name:'Local FC',owned:w.owned,squad:{xi:Object.keys(w.owned).slice(0,11)}};
  assert.equal((await send({base:0,data},'save','PUT')).rev,1);
  const snapshot=join(dir,'backup.sqlite');
  let restored;
  try{
    db.prepare('VACUUM INTO ?').run(snapshot);
    await send({...a,tx:crypto.randomUUID()});
    restored=new DatabaseSync(snapshot);
    assert.equal(restored.prepare('PRAGMA integrity_check').get().integrity_check,'ok');
    assert.deepEqual(JSON.parse(restored.prepare('SELECT w FROM wallets').get().w),w);
    assert.equal(JSON.parse(restored.prepare('SELECT data FROM saves').get().data).name,'Local FC');
    assert.equal(restored.prepare('SELECT tx FROM receipts').get().tx,a.tx);
    assert.equal(store.wallet(u).season.m,2);
  }finally{restored?.close();rmSync(dir,{recursive:true,force:true})}
});

test('branch previews use their own Store without live routes or external scripts',()=>{
  const cfg=JSON.parse(file('wrangler.jsonc'));
  assert.deepEqual(cfg.previews,{durable_objects:{bindings:[{name:'DB',class_name:'Store'},{name:'LIVE',class_name:'Live'}]}});
  assert.ok(cfg.migrations.some(m=>m.new_sqlite_classes?.includes('Store')));
  assert.match(file('src/worker.js'),/export class Store extends DurableObject/);
});

const economy=await import('./src/econ.js');
const epoch=Date.UTC(2026,11,21,12);
function reward(wallet,op,args={},now=epoch){
  const res=economy.act(wallet,op,args,{now});
  assert.ok(!res.err,op+' '+res.err);
  return res;
}
test('store prices, pack odds, login and season rewards agree with the client',()=>{
  const {run}=client();
  const read=expr=>JSON.parse(run('JSON.stringify('+expr+')'));
  for(const key of ['bronze','silver','gold','prime']){
    const {price,c,w,min}=economy.PACKS[key];
    assert.deepEqual(read('(( {price,c,w,min} )=>({price,c,w,min}))(PACKS.'+key+')'),JSON.parse(JSON.stringify({price,c,w,min})));
  }
  assert.deepEqual(read('DLY'),economy.DLY);
  assert.deepEqual(read('DMS'),economy.DMS);
  for(let div=1;div<=10;div++)for(const pts of [0,8,9,17,18,30]){
    const wallet=economy.newWallet(null,epoch);
    Object.assign(wallet.season,{div,pts,m:10});
    assert.deepEqual(reward(wallet,'season'),read('seasonReward({div:'+div+',pts:'+pts+'})'));
  }
});

// Budget comparison only. No spending, pack sales, objectives or random match results.
// Run ECON_REPORT=1 node --test stabilisering.test.mjs to print the scenarios.
test('30-day budgets reconcile the wallet with daily, match and season receipts',()=>{
  for(const record of ['wwwddlllll','wwwwwddlll','wwwwwwllll']){
    const wallet=economy.newWallet(null,epoch);
    const start=wallet.coins;
    let daily=0,matches=0,seasons=0,goldDay=null;
    for(let day=1;day<=30;day++){
      const now=epoch+86400000*(day-1);
      daily+=reward(wallet,'daily',{},now).c;
      for(let j=0;j<3;j++){
        const w={w:0,d:-1,l:1}[record[wallet.season.m]];
        matches+=reward(wallet,'match',{mode:'season',w},now).c;
        if(wallet.season.m===10)seasons+=reward(wallet,'season',{},now).c;
      }
      if(!goldDay&&wallet.coins>=economy.PACKS.gold.price)goldDay=day;
      assert.equal(wallet.coins,start+daily+matches+seasons);
      if(process.env.ECON_REPORT&&[7,14,30].includes(day))
        console.log(JSON.stringify({record,day,daily,matches,seasons,coins:wallet.coins,div:wallet.season.div,goldDay}));
    }
    assert.equal(wallet.season.m,0);
    assert.ok(wallet.packs.includes('gold'));
  }
});
test('cup and draft results match listed rewards and entry fees',()=>{
  const {run}=client(),{CUPS,BON,DRAFT}=JSON.parse(run('JSON.stringify({CUPS,BON,DRAFT})'));
  for(const [i,cup] of CUPS.entries()){
    const wallet=economy.newWallet(null,epoch);
    wallet.coins=50000;
    reward(wallet,'cupEnter',{i});
    assert.equal(wallet.coins,50000-cup.fee);
    for(const fraction of BON)assert.equal(reward(wallet,'match',{mode:'cup',w:0}).c,Math.round(cup.prize*fraction));
    if(cup.pk)assert.equal(wallet.packs.at(-1),cup.pk);
    if(process.env.ECON_REPORT)console.log(cup.n,wallet.coins-50000,cup.pk||'');
  }
  for(const [wins,prize] of DRAFT.rw.entries()){
    const wallet=economy.newWallet(null,epoch);
    wallet.coins=50000;
    reward(wallet,'draftEnter');
    assert.equal(wallet.coins,50000);
    reward(wallet,'match',{mode:'draft',w:1});
    reward(wallet,'draftClaim');
    const before=wallet.coins;
    reward(wallet,'draftEnter');
    assert.equal(wallet.coins,before-DRAFT.fee);
    for(let i=0;i<wins;i++)reward(wallet,'match',{mode:'draft',w:0});
    if(wins<4)reward(wallet,'match',{mode:'draft',w:1});
    assert.deepEqual(reward(wallet,'draftClaim'),prize);
  }
});

test('season pay agrees across all divisions, results and point thresholds',()=>{
  const {run}=client();
  const wallet=economy.newWallet(null,epoch);
  for(let div=1;div<=10;div++)for(let pts=0;pts<=27;pts++)for(const w of [0,-1,1]){
    wallet.mt=[];
    Object.assign(wallet.season,{div,pts,m:9,res:[]});
    const before=wallet.coins;
    const pay=reward(wallet,'match',{mode:'season',w});
    assert.deepEqual(pay,JSON.parse(run('JSON.stringify(seasonPay('+div+','+pts+','+w+'))')));
    assert.equal(wallet.coins-before,pay.c);
    const step=[[5,100],[10,150],[15,250]].find(([n])=>pts<n&&wallet.season.pts>=n);
    assert.equal(pay.bonus,step?.[1]);
    assert.equal(pay.milestone,step?.[0]);
  }
});
test('one season pays each milestone once and receipts survive the season reset',async t=>{
  const {send}=server(t);
  const win=()=>({op:'match',mode:'season',w:0,tx:crypto.randomUUID()});
  const payments=[];
  for(let i=0;i<10;i++){
    const a=win(),first=await send(a),retry=await send(a);
    assert.equal(first.status,200);
    assert.equal(retry.repeated,true);
    assert.deepEqual(retry.r,first.r);
    assert.equal(retry.w.coins,first.w.coins);
    payments.push({a,...first.r});
  }
  assert.deepEqual(payments.filter(x=>x.bonus).map(x=>x.bonus),[100,150,250]);
  const claim=await send({op:'season'});
  assert.equal(claim.w.coins,2000+1500+500+600);
  assert.equal(claim.w.season.pts,0);
  const old=await send(payments[1].a);
  assert.equal(old.w.season.m,0);
  assert.equal(old.w.coins,claim.w.coins);
  assert.equal((await send(win())).r.c,170);
  assert.equal((await send(win())).r.c,270);
});
test('season finish rewards increase towards promotion without changing the pack threshold',()=>{
  const wallet=economy.newWallet(null,epoch);
  const finish=(pts)=>{
    Object.assign(wallet.season,{div:10,m:10,pts});
    return reward(wallet,'season');
  };
  assert.deepEqual(finish(9),{c:360,p:[],o:'stay'});
  assert.deepEqual(finish(17),{c:552,p:[],o:'stay'});
  assert.deepEqual(finish(18),{c:600,p:['bronze'],o:'up'});
});
test('season UI shows all targets and only marks reached targets',()=>{
  const {run}=client();
  const html=run('seasonSteps({pts:9})');
  assert.equal((html.match(/class="reached"/g)||[]).length,1);
  for(const n of [100,150,250])assert.ok(html.includes('+'+n+' coins'));
  assert.match(run('S.pq=[{mode:"season"}];seasonSteps({pts:12})'),/Syncing/);
});

test('season XP and coins share one receipt, and an upgrade cannot spend twice',async t=>{
  const {store,u,send}=server(t);
  const [id,sub]=Object.keys(store.wallet(u).owned).map(Number);
  const match=()=>({op:'match',mode:'season',w:0,tx:crypto.randomUUID(),minutes:[[id,90,80],[sub,30,70]]});
  const m=match(),first=await send(m);
  assert.equal(first.r.xp,26);
  assert.equal((await send(m)).w.training[id].xp,20);
  assert.equal((await send({...m,minutes:[[id,90,70]]})).status,409);
  for(let i=0;i<8;i++)await send(match());
  const last=await send(match());
  assert.equal(last.w.training[sub].xp,60);
  const train={op:'train',id,stat:2,level:0};
  assert.equal((await send({...train,stat:-1})).error,'bad_stat');
  const applied=await send(train);
  assert.deepEqual(applied.w.training[id],{xp:100,picks:[2]});
  assert.equal((await send(train)).error,'not_ready');
  assert.deepEqual(store.wallet(u).training[id],applied.w.training[id]);
  assert.equal(applied.w.coins,last.w.coins);
});

test('legacy matches, friendlies, invalid minutes and unowned cards cannot award XP',()=>{
  const w=economy.newWallet(null,epoch);
  const ids=Object.keys(w.owned).map(Number),id=ids[0],other=economy.CAT.find(p=>!w.owned[p.id]).id;
  for(const minutes of [undefined,[[id,91,70]],[[id,60,101]],[[id,45,75],[id,40,75]],[[other,90,99]],ids.slice(0,12).map(k=>[k,90,70])])
    reward(w,'match',{mode:'season',w:0,minutes});
  reward(w,'match',{mode:'friendly',w:0,minutes:[[id,90,90]]});
  assert.deepEqual(economy.pubWallet(w).training,{});
  assert.equal(w.season.m,6);
});

test('catalog potential matches the UI and rare cards stop at one upgrade',()=>{
  const {run}=client();
  assert.deepEqual(JSON.parse(run('JSON.stringify(P.map(potential))')),economy.CAT.map(economy.potential));
  const w=economy.newWallet(null,epoch),id=economy.CAT.find(p=>p.sp).id;
  w.owned[id]=1;
  for(let n=0;n<6;n++)reward(w,'match',{mode:'season',w:0,minutes:[[id,90,83]]});
  assert.equal(w.training[id].xp,100);
  reward(w,'train',{id,stat:1,level:0});
  assert.equal(reward(w,'match',{mode:'season',w:0,minutes:[[id,90,90]]}).xp,0);
  assert.equal(economy.act(w,'train',{id,stat:1,level:1},{now:epoch}).err,'not_ready');
});

test('minutes follow substitutes and red cards, excluding injury time and opponents',()=>{
  const {run}=client();
  const result=run(`(()=>{
    const m={opt:{clubTraining:1},rat:{'0-1':7},pl:[{side:0,id:1},{side:1,id:2},{side:0,id:3}]};
    for(let i=1;i<=47;i++){m.min=i;countMinutes(m,1)}
    m.pl[0].id=4;
    for(let i=46;i<=93;i++){m.min=i;if(i===61)m.pl[2].gone=1;countMinutes(m,2)}
    return JSON.stringify(matchMinutes(m,[{s:0,id:4,r:8.1}]))
  })()`);
  assert.deepEqual(JSON.parse(result),[[1,45,70],[3,60,64],[4,45,81]]);
});

test('training stacks with Evolutions only on the club side, including at kickoff',()=>{
  const {run}=client();
  run(login+`S=fresh();window.pid=S.squad.xi[1];S.boost={[pid]:{o:2,st:[1,0,0,0,0,0],k:1}};applyBoosts();
    S.training={[pid]:{xp:110,picks:[0]}};window.side={me:1,...S.squad,tac:S.tac};
    M=newMS(side,side,1,{clubTraining:1})`);
  assert.equal(run('e2At({side:0,id:pid,slot:1}).pac-P[pid].s0[0]'),3);
  assert.equal(run('e2At({side:1,id:pid,slot:1}).pac-P[pid].s0[0]'),1);
  assert.equal(run('myT().ps[1].ovr-P[pid].b0'),3);
  assert.equal(run('newMS(side,side,1,{}).T[0].ps[1]===P[pid]'),true);
  assert.match(run('trainingList()'),/1 ready/);
  assert.match(run('trainingPanel(P[pid])'),/110 XP/);
  assert.match(run('trainingPanel(P[S.squad.xi[0]])'),/DIV/);
  assert.match(run('VIEWS.squad()'),/Player development/);
});

function marketFixture(t){
  const {db,store,u,send}=server(t),buyer={...u,id:'u2',username:'Buyer'};
  for(const a of [u,buyer])db.prepare('INSERT INTO users VALUES(?,?,?,?,?,?,?,?)').run(a.id,a.username,a.username.toLowerCase(),a.id+'@test.invalid','','',a.created,a.created);
  const w=store.wallet(u),b=store.wallet(buyer);
  const pid=Number(Object.keys(w.owned).find(k=>!b.owned[k])??Object.keys(w.owned)[0]);
  delete b.owned[pid];
  const training={xp:35,picks:[1,2]};
  w.training={[pid]:training};
  store.putWallet(u.id,w);store.putWallet(buyer.id,b);
  const as=a=>{store.auth=async()=>({u:a})};
  return {db,store,u,buyer,send,as,pid,training};
}
test('an actual manager transfer moves the server snapshot once and pays the seller net of fees',async t=>{
  const {store,u,buyer,send,as,pid,training}=marketFixture(t);
  assert.equal((await send({pid,price:200},'market/list')).error,'refresh_training');
  const listed=await send({pid,price:200,preview:JSON.stringify(training),training:{xp:999}},'market/list');
  assert.equal(listed.status,200);
  assert.equal(listed.w.training[pid],undefined);
  assert.equal(listed.w.owned[pid],undefined);
  assert.equal((await send({op:'aiBuy',id:pid,d:Math.floor(Date.now()/864e5)})).error,'owned');
  as(buyer);
  const [l]=(await send({},'market','GET')).list;
  assert.deepEqual(l.training,training);
  const bought=await send({id:l.id},'market/buy');
  assert.equal(bought.w.coins,1800);
  assert.deepEqual(bought.w.training[pid],training);
  assert.equal((await send({id:l.id},'market/buy')).error,'gone');
  assert.equal(store.wallet(u).coins,2190);
  as(u);
  assert.deepEqual((await send({},'market/mine','GET')).sold[0].training,training);
  const fresh=await send({op:'aiBuy',id:pid,d:Math.floor(Date.now()/864e5)});
  assert.equal(fresh.w.owned[pid],1);
  assert.equal(fresh.w.training[pid],undefined);
  assert.deepEqual(store.wallet(buyer).training[pid],training);
});
test('withdrawal and automatic expiry restore XP and picks without paying coins',async t=>{
  const {store,u,send,pid,training,db}=marketFixture(t);
  for(const cancel of [true,false]){
    await send({pid,price:200,preview:JSON.stringify(training)},'market/list');
    const [l]=(await send({},'market/mine','GET')).open;
    assert.deepEqual(l.training,training);
    if(cancel)await send({id:l.id},'market/cancel');
    else{db.exec("UPDATE market SET at=0 WHERE st='open'");store.mkSweep(true)}
    const w=store.wallet(u);
    assert.deepEqual(w.training[pid],training);
    assert.equal(w.owned[pid],1);
    assert.equal(w.onMarket[pid],undefined);
    assert.equal(w.coins,2000);
  }
});
test('market prices agree across all tiers and do not include local Evolutions',()=>{
  const {run}=client();
  const prices=run(`JSON.stringify(P.map(p=>mv(marketCard(p.id,{picks:[2],xp:50}),20999)))`);
  assert.deepEqual(JSON.parse(prices),economy.CAT.map(p=>economy.transferValue(p,20999,{picks:[2]})));
  run(login+`S=fresh();window.pid=S.squad.xi[1];S.boost={[pid]:{o:3,st:[5,0,0,0,0,0],k:1}};applyBoosts();
    S.training={[pid]:{xp:35,picks:[0,2]}}`);
  assert.equal(run('saleCard(pid).ovr-P[pid].b0'),2);
  assert.equal(run('saleCard(pid).st[0]-P[pid].s0[0]'),2);
  assert.equal(run('marketCard(pid).ovr'),run('P[pid].b0'));
  assert.match(run('transferInfo(saleCard(pid))'),/Level 2 · 35 XP/);
  assert.ok(run('mv(saleCard(pid))>mv(marketCard(pid))'));
});

test('season records survive retries and keep the original score, rating and minutes',async t=>{
  const {store,u,send}=server(t),w=store.wallet(u);
  const [a,b]=Object.keys(w.owned).map(Number);
  const m={op:'match',mode:'season',w:0,tx:crypto.randomUUID(),minutes:[[a,90,82,2,0,0],[b,35,70,0,1,0]]};
  const first=await send(m);
  assert.deepEqual(first.w.career[a],{apps:1,min:90,g:2,a:0,ratings:82,cs:0});
  assert.equal(first.w.career[b].a,1);
  assert.deepEqual((await send(m)).w.career,first.w.career);
  assert.equal((await send({...m,minutes:[[a,90,82,3,0,0]]})).status,409);
  for(const minutes of [[[a,90,65]],[[a,90,80,0,2,0]],[[a,90,70,1,0,0],[a,1,70,0,0,0]]]){
    const res=await send({...m,tx:crypto.randomUUID(),minutes});
    assert.deepEqual(res.w.career,first.w.career);
  }
  assert.deepEqual(store.wallet(u).career,first.w.career);
});
test('cup counts the losing side, with 60 keeper minutes required and no training XP',()=>{
  const w=economy.newWallet(null,epoch),id=economy.CAT.find(p=>p.pos==='GK').id;
  w.owned[id]=1;
  for(const [minutes,cs] of [[59,0],[60,1],[0,1]]){
    w.cup={tier:0,round:0};
    reward(w,'match',{mode:'cup',w:1,minutes:[[id,minutes,75,0,0,minutes]]});
    assert.equal(w.career[id].cs,cs);
  }
  assert.equal(w.career[id].apps,3);
  assert.equal(w.career[id].min,119);
  assert.equal(w.training?.[id],undefined);
  reward(w,'match',{mode:'friendly',w:0,minutes:[[id,90,80,1,0,90]]});
  assert.equal(w.career[id].apps,3);
});
test('report keeps a substituted scorer, a late assist and the actual keeper',()=>{
  const {run}=client();
  const report=run(`(()=>{
    const m={opt:{clubTraining:1},rat:{'0-1':8.3},pl:[{side:0,id:1,slot:1},{side:0,id:2,slot:0}],
      gid:[[1,1],[]],aid:[[3],[]],g:[2,0],out:[[1],[]],sq:[{xi:[2,3]}]};
    for(let i=1;i<=90;i++){m.min=i;countMinutes(m,i<=45?1:2)}
    const all=[{s:0,id:2,r:7},{s:0,id:3,r:7.5}];
    const clean=matchReport(m,all);m.g[1]=1;
    return JSON.stringify([clean,matchReport(m,all)[1][5]])
  })()`);
  assert.deepEqual(JSON.parse(report),[[[1,90,83,2,0,0],[2,90,70,0,0,90],[3,0,75,0,1,0]],0]);
});
test('sold players keep their club records, and realized profits follow ownership and fees',async t=>{
  const {store,u,buyer,send,as,pid,training}=marketFixture(t);
  const w=store.wallet(u);w.costs={[pid]:125};store.putWallet(u.id,w);
  await send({op:'match',mode:'season',w:0,minutes:[[pid,90,85,2,0,0]],tx:crypto.randomUUID()});
  const list=()=>send({pid,price:200,preview:JSON.stringify(store.wallet(u).training[pid])},'market/list');
  await list();
  const one=()=>send({},'market/mine','GET').then(x=>x.open[0].id);
  await send({id:await one()},'market/cancel');
  assert.equal(store.wallet(u).costs[pid],125);
  await list();const id=await one();as(buyer);
  const {w:b}=await send({id},'market/buy');
  assert.equal(b.costs[pid],200);
  assert.equal(b.career[pid],undefined);
  const seller=store.wallet(u);
  assert.equal(seller.career[pid].g,2);
  assert.equal(seller.costs[pid],undefined);
  assert.equal(seller.transfers.profit,65);
  assert.equal(seller.transfers.sales[0].net,190);
  const qs=await send({op:'qs',id:pid});
  assert.equal(qs.w.transfers.profit,economy.val(economy.card(pid))-200);
  assert.equal(qs.w.transfers.sales[0].source,'quick');
});
test('club records include former players, unknown costs never count as profit and sales stay bounded',()=>{
  const w=economy.newWallet(null,epoch);
  for(let i=0;i<55;i++)economy.recordSale(w,0,100,95,epoch+i,'scout');
  assert.equal(w.transfers.sales.length,50);
  assert.equal(w.transfers.priced,0);
  assert.equal(w.transfers.profit,0);
  const {run}=client();
  run(login+`S=fresh();delete S.owned[0];S.career={0:{apps:2,ratings:155,g:3,a:0,cs:0,min:120}};S.transfers=${JSON.stringify(w.transfers)}`);
  assert.match(run('recordLink()'),/3 goals/);
  assert.match(run('clubRecords()'),/Former/);
  assert.match(run('careerPanel(P[0])'),/7.8/);
  assert.match(run("recordTab='sales';clubRecords()"),/Paid — · Sold 100 · Net 95/);
});

/* live friendlies: who may enter which room, and what the room passes on */
function liveServer(t){
  const {db,store,u}=server(t);
  for(const [id,n] of [['u1','Test'],['u2','Friend'],['u3','Stranger']])db.prepare('INSERT INTO users(id,username,ulow,email,salt,hash,created) VALUES(?,?,?,?,?,?,?)').run(id,n,n.toLowerCase(),n+'@x.se','s','h',1);
  db.prepare('INSERT INTO friends(a,b,st,at) VALUES(?,?,1,1)').run('u1','u2');
  for(const id of ['u2','u3'])db.prepare('INSERT INTO saves(uid,data,rev,updated,pub) VALUES(?,?,1,1,?)').run(id,'{}','{"name":"X"}');
  const told=[];store.ctx.waitUntil=()=>{};store.env={LIVE:{idFromName:n=>n,get:n=>({tell:async m=>told.push([n,m.t])})}};
  const as=(id,name)=>async(path,b={},method='POST')=>{store.auth=async()=>({u:{id,username:name,created:1}});const r=await store.handle(path,method,'',b,'local','https://test.invalid');return {status:r.status,...await r.json()}};
  return {db,store,told,me:as('u1','Test'),friend:as('u2','Friend'),stranger:as('u3','Stranger')};
}
test('live: only friends can be invited, and only the two of them get into the room',async t=>{
  const {store,told,me,friend,stranger}=liveServer(t);
  assert.equal((await me('live/invite',{username:'Stranger'})).status,403);
  const {room}=await me('live/invite',{username:'Friend'});assert.match(room,/^[0-9a-f]{24}$/);
  const n=(await friend('notes',{},'GET')).items;assert.equal(n.length,1);assert.equal(n[0].room,room);assert.equal(n[0].from,'Test');
  assert.equal((await stranger('live/ticket',{room})).status,404);
  const a=await me('live/ticket',{room}),b=await friend('live/ticket',{room});
  assert.deepEqual([a.role,b.role,a.with,b.with],[0,1,'Friend','Test']);
  assert.deepEqual(store.liveTicket(a.ticket),{room,role:0});assert.equal(store.liveTicket(a.ticket),null,'a ticket works once');
  assert.equal((await friend('notes',{},'GET')).items.length,0,'joining clears the invite');
  await stranger('live/end',{room});assert.equal((await me('live/ticket',{room})).status,200,'outsiders cannot end it');
  await friend('live/end',{room});assert.equal((await me('live/ticket',{room})).status,404);
  assert.deepEqual(told,[]);
});
test('live: saying no, taking it back and old invites',async t=>{
  const {db,told,me,friend}=liveServer(t);
  let {room}=await me('live/invite',{username:'Friend'});await friend('live/end',{room});assert.deepEqual(told.at(-1),[room,'declined']);
  ({room}=await me('live/invite',{username:'Friend'}));const first=room;({room}=await me('live/invite',{username:'Friend'}));
  assert.deepEqual(told.at(-1),[first,'cancelled']);assert.equal((await friend('notes',{},'GET')).items.length,1,'one open invite at a time');
  db.prepare('UPDATE lives SET at=?').run(Date.now()-7e5);db.prepare('UPDATE notes SET at=?').run(Date.now()-7e5);
  assert.equal((await friend('notes',{},'GET')).items.length,0);assert.equal((await friend('live/ticket',{room})).status,404);
});
test('live: a result counts for both without a second notification',async t=>{
  const {db,me,friend}=liveServer(t);
  await me('friendly',{username:'Friend',ga:2,gb:1,live:1});
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM friendlies').get().n,1);assert.equal((await friend('notes',{},'GET')).items.length,0);
});
test('live room: passes messages to the other player only, with limits',()=>{
  const socks=[],ctx={setWebSocketAutoResponse(){},getTags:w=>w.tags,getWebSockets:r=>socks.filter(w=>w.readyState<3&&(r==null||w.tags.includes(r)))};
  const room=new Live(ctx,{}),mk=r=>{const w={tags:[r],readyState:1,got:[],send(m){this.got.push(m)},close(){this.readyState=3}};socks.push(w);return w};
  const a=mk('0'),b=mk('1');
  room.webSocketMessage(a,'{"t":"f"}');assert.deepEqual([a.got.length,b.got],[0,['{"t":"f"}']]);
  room.webSocketMessage(a,'x'.repeat(20000));assert.equal(b.got.length,1,'too large');
  for(let i=0;i<300;i++)room.webSocketMessage(b,'{}');assert.ok(a.got.length<=181,'flooding is cut off: '+a.got.length);
  a.got=[];b.readyState=3;room.webSocketClose(b,1006);assert.deepEqual(a.got,['{"t":"peer","on":0}']);
});

test("every nationality draws from multiple portrait sheets",()=>{
 const {run}=client();
 assert.ok(run(`[...new Set(P.map(p=>p.nat))].every(n=>new Set(P.filter(p=>p.nat===n&&PORTRAIT_IDS[p.id]<624).map(p=>Math.floor(PORTRAIT_IDS[p.id]/48))).size>=6)`));
});

test('each player has a unique rendered portrait across upgrades',()=>{
  const {run}=client();
  const ids=run('PORTRAIT_IDS');
  assert.equal(new Set(ids).size,640);
  const crops=new Set();
  for(const p of run('P')){
    assert.ok(Number.isInteger(ids[p.id])&&ids[p.id]>=0&&ids[p.id]<704);
    const photo=run('cardPhoto(P.find(p=>p.id==='+p.id+'))');
    const [,style,src]=photo.match(/style="([^"]+)" src="([^"]+)"/);
    assert.ok(!crops.has(src+style));
    crops.add(src+style);
  }
  assert.equal(crops.size,640);
  assert.ok(run(`P.every(p=>{
    const photo=cardPhoto(p),up={...p,evo:true,ovr:p.ovr+1};
    return card(up).includes(photo)&&mini(p,2).includes(photo)&&
      (p.pos==='GK'?GKK:SK).every(stat=>card(up).includes('</b>'+stat));
  })`));
  for(let i=0;i<13;i++){
    const image=readFileSync(new URL('./public/portraits/team-'+i+'.webp',import.meta.url));
    assert.equal(image.toString('ascii',8,16),'WEBPVP8X');
    assert.equal(image.readUIntLE(24,3)+1,1280);
    assert.equal(image.readUIntLE(27,3)+1,960);
  }
});

test('squad and bench cards show three current attributes for each natural position',()=>{
 const {run}=client();
 assert.ok(run(`Object.keys(PROF).every(pos=>{
  const p={...P[0],pos,st:[91,82,73,64,55,46]};
  const html=mini(p,2);
  return MINI_STATS[pos]?.length===3&&new Set(MINI_STATS[pos]).size===3&&
   (html.match(/<small>/g)||[]).length===3&&
   miniStats(p).every(([label,value])=>html.includes('<b>'+value+'</b><small>'+label+'</small>'));
 })`));
 for(const [pos,expected] of [['GK','DIV 91,HAN 82,REF 64'],['ST','PAC 91,SHO 82,DRI 64'],['CB','PAC 91,DEF 55,PHY 46']]){
  assert.equal(run(`miniStats({pos:'${pos}',st:[91,82,73,64,55,46]}).map(pair=>pair.join(' ')).join(',')`),expected);
 }
});

test('every portrait has its own small file, used by both card sizes',()=>{
 const {run}=client();
 for(const id of run('PORTRAIT_IDS')){
  const f=readFileSync(new URL('./public/portraits/hi/'+id+'.webp',import.meta.url));
  assert.equal(f.toString('ascii',8,16),'WEBPVP8X');
  assert.ok(f.length<60000);
 }
 assert.ok(run(`P.every(p=>{const photo=cardPhoto(p);return photo.includes('/portraits/hi/'+PORTRAIT_IDS[p.id]+'.webp')&&card(p).includes(photo)&&mini(p,2).includes(photo)})`));
});

test('catalogue portraits use original images without mirroring',()=>{
 const {run}=client();
 const sheet=readFileSync(new URL('./public/portraits/extra-1.webp',import.meta.url));
 assert.equal(sheet.readUIntLE(24,3)+1,1280);
 assert.equal(sheet.readUIntLE(27,3)+1,1280);
 assert.ok(run("P.every(p=>!facePic(p).includes('scaleX'))"));
});
test('starting over replaces the club on the server and cannot collect a reward twice',async t=>{
  const {db,store,u,buyer,send,pid,training}=marketFixture(t);
  const {run}=client(),mine=()=>JSON.parse(run('JSON.stringify(fresh())'));
  const old=store.wallet(u);
  Object.assign(old,{coins:90000,packs:['prime'],season:{div:3,m:4,pts:9,res:[],best:3,titles:2},daily:Date.now(),ls:{d:5,n:4},lgDone:{x1:1},drafts:2,career:{[pid]:{a:1}}});
  store.putWallet(u.id,old);
  assert.equal((await send({pid,price:200,preview:JSON.stringify(training)},'market/list')).status,200);
  db.prepare('INSERT INTO saves(uid,data,rev,updated) VALUES(?,?,?,?)').run(u.id,'{"owned":{},"squad":{},"name":"Old"}',41,1);
  db.prepare('INSERT INTO friends VALUES(?,?,1,1)').run(u.id,buyer.id);
  const cheat={...mine(),coins:9e6,packs:['prime','prime'],season:{div:1,titles:9},name:'My Club'};
  const r=await send({data:cheat},'club/reset');
  assert.equal(r.status,200);
  assert.equal(r.rev,42);
  assert.equal(r.w.coins,2000);
  assert.deepEqual(r.w.packs,['bronze','bronze']);
  assert.equal(r.w.season.div,10);
  assert.equal(r.w.season.titles,0);
  assert.deepEqual(r.w.career,{});
  assert.deepEqual(r.w.onMarket,{});
  assert.deepEqual(r.w.ls,{d:5,n:4});
  assert.deepEqual(r.w.lgDone,{x1:1});
  assert.equal(r.w.drafts,2); // no new free draft
  const saved=await send({},'save','GET');
  assert.equal(saved.rev,42);
  assert.equal(saved.data.name,'My Club');
  assert.equal(saved.data.coins,2000);
  assert.equal(saved.data.season.div,10);
  assert.deepEqual(saved.data.owned,r.w.owned);
  assert.ok(saved.data.squad.xi.every(i=>saved.data.owned[i]));
  assert.equal(db.prepare('SELECT COUNT(*) n FROM market WHERE seller=?').get(u.id).n,0);
  assert.equal(db.prepare('SELECT COUNT(*) n FROM friends').get().n,1);
  assert.equal(store.wallet(buyer).coins,2000);
  // an upload from a device that has not heard about it is turned away
  assert.equal((await send({base:41,data:cheat},'save','PUT')).error,'conflict');
  assert.equal((await send({data:{}},'club/reset')).error,'bad_save');
});
test('the reset button asks the server first and erases nothing when that fails',async()=>{
  const storage=new Map(),{run}=client(storage);
  await run(login+`S.name='Keep FC';S.coins=777;save();window.sent=[];api=async(p,m,b)=>{sent.push([p,b]);return{ok:false,st:0,d:{error:'offline'}}};ACT.resetAsk()`);
  assert.equal(run('sent.length'),0);
  await run('ACT.resetAsk()');
  assert.equal(run('sent[0][0]'),'club/reset');
  assert.equal(run('S.coins'),777);
  assert.equal(run('clConf'),0);
  await run(`api=async(p,m,b)=>({ok:true,st:200,d:{rev:8,updated:5,data:{...b.data,coins:2000}}});S.pq=[{mode:'season',w:1}];ACT.resetAsk();ACT.resetAsk()`);
  const club=JSON.parse(storage.get(run('KEY')));
  assert.equal(club.coins,2000);
  assert.equal(club.name,'Keep FC');
  assert.deepEqual(club.pq,[]);
  assert.equal(run('AC.rev'),8);
  assert.equal(run('AC.dirty'),0);
});
test('a badge from another club can only bring colours, never markup',async()=>{
  const {run}=client();
  const svg=run(`crest({c1:'#fff"/><img src=x onerror=alert(1)>',c2:'red',ab:'<b>',sh:'shield',sym:'nope',pat:'cross'})`);
  assert.ok(!svg.includes('<img')&&!svg.includes('<b>'));
  for(const sh of run('Object.keys(EMB_SH)'))for(const sym of run('Object.keys(EMB_SYM)'))
    assert.ok(run(`crest({c1:'#112233',c2:'#ffffff',ab:'TC',sh:'${sh}',sym:'${sym}'})`).includes('</svg>'));
});
test('every tab and option of the club editor renders and saves',async()=>{
  const {run}=client();
  run("hqInit();cur='hq'");
  for(const tab of ['badge','kits','stadium'])for(const q of run(`Object.keys(HQ_SUB.${tab})`)){
    const h=run(`HQ.tab='${tab}';HQ.sub={${tab}:'${q}'};VIEWS.hq()`);
    assert.ok(h.includes('data-a="hq')&&!h.includes('undefined'),tab+' '+q);
  }
  run("HQ.d.name='New FC';ACT.hqSet('k|c1|#c8102e');ACT.hqSave()");
  assert.equal(run('S.name'),'New FC');
  assert.equal(run('S.club.kits.h.c1'),'#c8102e');
});

test('All store and reward packs use a shipped foil wrapper with the right count',()=>{
  const {run}=client();
  for(const [k,d] of Object.entries(run('PACKS'))){
    const path='packs/'+(d.art||k)+'.webp';
    const bytes=readFileSync(new URL('./public/'+path,import.meta.url));
    assert.equal(bytes.toString('ascii',8,12),'WEBP');
    for(const big of [false,true]){
      const html=run('packArt('+JSON.stringify(k)+','+big+')');
      assert.ok(html.includes('src="/'+path+'"'));
      assert.ok(html.includes(d.n+', '+d.c+' player'));
      if(d.mini)assert.match(html,/MINI<\/b><small>2 PLAYERS/);
    }
  }
});

test('Foil tears in either direction, ignores cancelled swipes and accepts the keyboard',()=>{
  for(const direction of [-1,1,0]){
    const {run}=client();
    const opened=run(`(()=>{
      const listeners={},log=[];
      window.addEventListener=(k,f)=>listeners[k]=f;
      window.removeEventListener=k=>delete listeners[k];
      const element=()=>({style:{setProperty(){}},firstChild:{style:{}},append(){},before(){},remove(){},setAttribute(){}});
      document.createElement=element;
      const pack={...element(),offsetWidth:200,offsetHeight:374,getBoundingClientRect:()=>({left:50,right:250,top:100,bottom:474})};
      const lift={...element(),querySelector:()=>pack,closest:()=>({classList:{add:k=>log.push(k)}})};
      tearOpen({ ...element(),addEventListener,removeEventListener,querySelector:()=>null },lift,null);
      return {listeners,log};
    })()`);
    const send=(type,clientX,clientY=112)=>opened.listeners[type]({type,clientX,clientY,pointerId:1,preventDefault(){},stopImmediatePropagation(){},key:'Enter'});
    if(direction){
      /* over the middle of the pack nothing happens */
      send('pointerdown',150,300);send('pointermove',150+direction*190,300);send('pointerup',150+direction*190,300);
      assert.equal(opened.log.length,0);
      send('pointerdown',150);
      send('pointermove',150+direction*100);
      send('pointercancel',150+direction*100);
      assert.equal(opened.log.length,0);
      send('resize');
      send('pointerdown',150);
      send('pointermove',150+direction*10);
      send('pointerup',150+direction*10);
    }else send('keydown');
    assert.equal(opened.log.join(','),'open');
    assert.deepEqual(Object.keys(opened.listeners),[]);
  }
});
