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
const {Store}=await import('./src/worker.js');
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
  assert.deepEqual(cfg.previews,{durable_objects:{bindings:[{name:'DB',class_name:'Store'}]}});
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

test('form uses five appearances, limits single games and recovers on rest without rewriting ratings',()=>{
  const w=economy.newWallet(null,epoch),[id,other]=Object.keys(w.owned).map(Number);
  const play=(rating,minutes=90,pid=id)=>{
    reward(w,'match',{mode:'season',w:0,minutes:[[pid,minutes,rating,0,0,0]]});
    return w.matchForm[id].delta;
  };
  assert.deepEqual([play(100),play(85),play(79)],[0,1,3]);
  assert.equal(play(70,90,other),1);
  assert.deepEqual(w.matchForm[id].recent,[100,85,79]);
  play(45,5);
  play(66);
  play(64);
  assert.deepEqual(w.matchForm[id].recent,[85,79,45,66,64]);
  const before=JSON.stringify(w.matchForm);
  reward(w,'match',{mode:'friendly',w:0,minutes:[[id,90,100,0,0,0]]});
  assert.equal(JSON.stringify(w.matchForm),before);
});

test('poor confidence improves with rest, short cameos do not trigger strong form',()=>{
  const w=economy.newWallet(null,epoch),[a,b]=Object.keys(w.owned).map(Number);
  const match=minutes=>reward(w,'match',{mode:'season',w:1,minutes});
  for(let i=0;i<3;i++)match([[a,90,50,0,0,0],[b,5,100,0,0,0]]);
  assert.equal(w.matchForm[a].delta,-2);
  assert.equal(w.matchForm[b].delta,0);
  match([[b,90,65,0,0,0]]);
  assert.equal(w.matchForm[a].delta,-1);
  for(let i=0;i<3;i++)match([[b,90,65,0,0,0]]);
  assert.equal(w.matchForm[a].delta,0);
  assert.deepEqual(w.matchForm[a].recent,[50,50,50]);
});

test('form stays with a withdrawn listing, resets on sale and is not applied twice on retry',async t=>{
  const {store,u,buyer,send,as,pid}=marketFixture(t);
  const m={op:'match',mode:'season',w:0,minutes:[[pid,90,90,1,0,0]],tx:crypto.randomUUID()};
  await send(m);await send(m);
  assert.deepEqual(store.wallet(u).matchForm[pid].recent,[90]);
  const list=async()=>{
    await send({pid,price:200,preview:JSON.stringify(store.wallet(u).training[pid])},'market/list');
    return (await send({},'market/mine','GET')).open[0].id;
  };
  const cancel=await send({id:await list()},'market/cancel');
  assert.deepEqual(cancel.w.matchForm[pid].recent,[90]);
  const id=await list();as(buyer);
  const result=await send({id},'market/buy');
  assert.equal(result.status,200);
  assert.equal(result.w.matchForm[pid],undefined);
  assert.equal(store.wallet(u).matchForm[pid],undefined);
  assert.equal(store.wallet(u).career[pid].apps,1);
});

test('form affects only club matches, leaves card rarity, training and valuation alone',()=>{
  const {run}=client();
  run(login+`S=fresh();window.pid=S.squad.xi[1];S.training={[pid]:{xp:35,picks:[0]}};
    window.valueBefore=mv(saleCard(pid));window.side={me:1,...S.squad,tac:S.tac};
    S.matchForm={[pid]:{delta:3,recent:[78,81,93]}};M=newMS(side,side,1,{clubTraining:1})`);
  assert.equal(run('myT().ps[1].ovr-P[pid].ovr'),4);
  assert.equal(run('e2At({side:0,id:pid,slot:1}).pac-P[pid].st[0]'),5);
  assert.equal(run('e2At({side:1,id:pid,slot:1}).pac-P[pid].st[0]'),0);
  assert.equal(run('trained(P[pid]).ovr-P[pid].ovr'),1);
  assert.equal(run('mv(saleCard(pid))===valueBefore'),true);
  assert.equal(run('newMS(side,side,1,{}).T[0].ps[1]===P[pid]'),true);
  assert.equal(run('tier(matchReady(P[pid]))===tier(P[pid])'),true);
  assert.match(run('VIEWS.squad()'),/On fire form/);
  assert.match(run('VIEWS.club()'),/On fire form/);
  assert.match(run('careerPanel(P[pid])'),/9\.3.*8\.1.*7\.8/s);
  assert.doesNotMatch(run('card(saleCard(pid))'),/formmark/);
  assert.equal(run('matchReady({...P[pid],ovr:98}).ovr'),99);
});

const youthMatch={op:'match',mode:'season',w:0};
function youthReport(w,country='SE'){
  reward(w,'academy',{action:'scout',country});
  for(let i=0;i<5;i++)reward(w,'match',youthMatch);
  return economy.pubWallet(w).academy.report;
}
test('scouting counts five distinct Seasons receipts and survives stale saves',async t=>{
  const {send,store,u}=server(t);
  const old=store.wallet(u);
  const scout={op:'academy',action:'scout',country:'SE'};
  assert.equal((await send({...scout,country:'constructor'})).status,400);
  assert.equal((await send(scout)).status,200);
  assert.equal((await send(scout)).error,'scout_busy');
  const match={...youthMatch,tx:crypto.randomUUID()};
  await send({...match,mode:'friendly',tx:crypto.randomUUID()});
  await send(match);
  const retry=await send(match);
  assert.ok(retry.repeated);
  assert.equal(retry.w.academy.scout.games,1);
  for(let i=0;i<3;i++)await send({...match,tx:crypto.randomUUID()});
  const result=await send({...match,tx:crypto.randomUUID()});
  assert.match(result.r.academyNote,/Scout report/);
  const report=result.w.academy.report;
  assert.equal(report.length,3);
  assert.equal(new Set(report.map(y=>y.name)).size,3);
  assert.doesNotMatch(JSON.stringify(result),/ceiling|lower|upper|"late"/);
  const data={owned:old.owned,squad:{xi:Object.keys(old.owned).slice(0,11)},academy:{report:[]}};
  assert.equal((await send({base:0,data},'save','PUT')).rev,1);
  assert.deepEqual((await send({},'save','GET')).data.academy.report,report);
});
test('academy enforces five places and guards stale release and report actions',()=>{
  const w=economy.newWallet(),owned=structuredClone(w.owned);
  const attempt=(action,id)=>economy.act(w,'academy',{action,id},{now:epoch});
  for(const y of youthReport(w,'BR')){
    assert.ok(attempt('sign',y.id).ok);
    assert.ok(attempt('sign',y.id).err);
  }
  const [a,b,c]=youthReport(w,'NG');
  assert.ok(attempt('sign',a.id).ok);
  assert.ok(attempt('sign',b.id).ok);
  assert.equal(attempt('sign',c.id).err,'academy_full');
  assert.ok(attempt('dismiss',[a.id,b.id,c.id].join(',')).err);
  assert.ok(attempt('release',a.id).ok);
  assert.ok(attempt('release',a.id).err);
  assert.ok(attempt('dismiss',c.id).ok);
  assert.deepEqual(w.owned,owned);
});
test('focus gives an extra point, estimates narrow and development stops at potential',()=>{
  const w=economy.newWallet(),[y]=youthReport(w,'AR');
  reward(w,'academy',{action:'sign',id:y.id});
  const focus={action:'focus',id:y.id,stat:3};
  assert.ok(economy.act(w,'academy',{...focus,stat:6},{now:epoch}).err);
  reward(w,'academy',focus);
  const ceiling=w.academy.squad[0].ceiling;
  let previous=y;
  for(let i=1;i<=150;i++){
    if(w.season.m===10)reward(w,'season');
    reward(w,'match',youthMatch,epoch+i*120000);
    const p=economy.pubWallet(w).academy.squad[0];
    assert.ok(p.low>=previous.low && p.low<=ceiling && p.high<=previous.high && p.high>=ceiling);
    if(i===3)assert.deepEqual(p.stats,y.stats.map((v,j)=>v+(j===3?2:1)));
    if(i>=20)assert.equal(p.low,p.high);
    assert.ok(p.stats.every(v=>v<=99));
    previous=p;
  }
  assert.equal(previous.ovr,ceiling);
  assert.equal(previous.xp,0);
});
test('academy renders countries, report and individual focus controls',()=>{
  const {run}=client(),w=economy.newWallet();
  run(login+"S=fresh();ctab='academy'");
  assert.equal(run("VIEWS.club().match(/yaScout/g).length"),5);
  const [y]=youthReport(w,'ES');
  const render=()=>run("applyW("+JSON.stringify(economy.pubWallet(w))+");VIEWS.club()");
  assert.match(render(),/Sign for free/);
  reward(w,'academy',{action:'sign',id:y.id});
  const view=render();
  assert.equal(view.match(/yaFocus/g).length,6);
  assert.deepEqual(view.match(/.{0,30}(?:NaN|undefined).{0,30}/g),null);
});

async function graduateFixture(t){
  const f=marketFixture(t),{store,u,send}=f,w=store.wallet(u);
  const [y]=youthReport(w,'BR');
  reward(w,'academy',{action:'sign',id:y.id});
  const youth=w.academy.squad[0];
  youth.xp=85;
  store.putWallet(u.id,w);
  const req={op:'academy',action:'promote',id:y.id,ceiling:99,origin:{n:'Wrong'}};
  assert.equal((await send(req)).error,'save_club');
  const data={name:'Hackås FC',club:{ab:'HFC',c1:'#123456',c2:'#abcdef',sh:'hex',sym:'star'},
    owned:w.owned,squad:{xi:Object.keys(w.owned).slice(0,11).map(Number)}};
  assert.equal((await send({base:0,data},'save','PUT')).rev,1);
  const result=await send(req);
  assert.equal(result.status,200);
  const pid=result.r.pid;
  return {...f,youth,req,pid,data,w:result.w};
}
test('promotion preserves the actual prospect and cannot issue a second card',async t=>{
  const {w,youth,req,pid,send,store,u}=await graduateFixture(t);
  assert.ok(pid>2**32 && w.owned[pid] && !economy.card(pid));
  assert.equal(w.academy.squad.length,0);
  const {graduate:g,xp}=w.training[pid];
  assert.equal(xp,85);
  assert.equal(g.origin.n,'Hackås FC');
  assert.equal(g.origin.sh,'hex');
  for(const k of ['age','name','ovr','stats','pos','seed','ceiling'])assert.deepEqual(g[k],youth[k]);
  assert.equal((await send(req)).error,'missing_youth');
  assert.equal((await send({op:'qs',id:pid})).status,400);
  assert.equal(Object.keys(store.wallet(u).owned).length,Object.keys(w.owned).length);
});
test('graduate earns awards and XP, transfers once and keeps lifetime records across clubs',async t=>{
  const {send,pid,store,u,as,buyer}=await graduateFixture(t);
  const play=()=>send({...youthMatch,tx:crypto.randomUUID(),minutes:[[pid,90,94,3,1,0]]});
  assert.equal((await play()).w.training[pid].xp,105);
  const w=(await send({op:'train',id:pid,level:0,stat:2})).w;
  const snapshot=w.training[pid],price=100;
  assert.equal(snapshot.xp,5);
  assert.equal(snapshot.graduate.career.hatTricks,1);
  assert.equal(snapshot.graduate.career.stars,1);
  assert.equal((await send({pid,price},'market/list')).error,'refresh_training');
  const list=()=>send({pid,price,preview:JSON.stringify(snapshot)},'market/list');
  assert.equal((await list()).status,200);
  as(buyer);
  const [l]=(await send({},'market','GET')).list;
  as(u);
  assert.deepEqual(l.training,snapshot);
  const {run}=client();
  run(login+'MK.list='+JSON.stringify([l]));
  assert.ok(run("mkBuyOnline().includes('Academy')"));
  assert.equal(run("offerCard(MK.list[0]).ovr"),snapshot.graduate.ovr+1);
  assert.equal((await send({id:l.id},'market/cancel')).status,200);
  assert.deepEqual(store.wallet(u).training[pid],snapshot);
  await list();
  as(buyer);
  const [again]=(await send({},'market','GET')).list;
  const bought=await send({id:again.id},'market/buy');
  assert.deepEqual(bought.w.training[pid],snapshot);
  assert.equal((await send({id:again.id},'market/buy')).error,'gone');
  const after=(await play()).w;
  assert.equal(after.career[pid].apps,1);
  assert.equal(after.training[pid].graduate.career.apps,2);
  assert.equal(after.training[pid].graduate.career.g,6);
  assert.equal(store.wallet(u).career[pid].apps,1);
  assert.equal(store.wallet(u).training[pid],undefined);
  run('applyW('+JSON.stringify(economy.pubWallet(store.wallet(u)))+');recordTab="sales"');
  assert.ok(run('clubRecords().includes('+JSON.stringify(snapshot.graduate.name.split(' ')[1])+')'));
});
test('graduate survives reload, plays in the XI and travels in the saved friendly lineup only',async t=>{
  const {w,pid,send,data,db}=await graduateFixture(t);
  const {run,storage}=client(new Map([['tekkers-acct',JSON.stringify({token:'mock',user:{id:'u1'}})]]));
  const length=run('P.length');
  run(login+'applyW('+JSON.stringify(w)+');S.squad.xi[1]='+pid+';save()');
  assert.equal(run('P.length'),length);
  assert.ok(run("VIEWS.club().includes('homegrown') && VIEWS.squad().includes('homegrown')"));
  assert.ok(run("!sbcAvail({}).some(p=>p.id==="+pid+")"));
  assert.equal(run('potential(P['+pid+'])'),w.training[pid].graduate.ceiling-w.training[pid].graduate.ovr);
  const again=client(storage);
  assert.ok(again.run('S.squad.xi[1]==='+pid+' && S.owned['+pid+'] && VIEWS.club().includes("ACADEMY")'));
  data.squad.xi[1]=pid;
  data.training={[pid]:{graduate:{name:'Fake'}}};
  assert.equal((await send({base:1,data},'save','PUT')).rev,2);
  const pub=JSON.parse(db.prepare('SELECT pub FROM saves WHERE uid=?').get('u1').pub);
  assert.deepEqual(pub.graduates[pid],w.training[pid]);
  assert.equal(Object.keys(pub.graduates).length,1);
  assert.ok(client().run('const t='+JSON.stringify(pub)+';frSet(t);frTeam(t).xi.includes('+pid+')'));
});
test('a graduate returns on expiry without an AI payout or lost training',async t=>{
  const {w,pid,send,store,u,db}=await graduateFixture(t);
  const preview=JSON.stringify(w.training[pid]);
  assert.equal((await send({pid,price:50,preview},'market/list')).status,200);
  db.prepare("UPDATE market SET at=?,chk=0 WHERE st='open'").run(Date.now()-86400000);
  store.mkSweep(true);
  assert.ok(store.wallet(u).onMarket[pid]);
  db.exec("UPDATE market SET at=0 WHERE st='open'");
  store.mkSweep(true);
  const after=store.wallet(u);
  assert.equal(after.owned[pid],1);
  assert.deepEqual(after.training[pid],w.training[pid]);
  assert.equal(after.coins,w.coins);
});
