/* Accounts, saves, economy and live rooms: the real Worker against a throw-away SQLite, and the real client in a VM.
   Run with Node 24, no credentials, network or deployment required. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {webcrypto} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
import {registerHooks} from 'node:module';

const file=path=>readFileSync(new URL('./'+path,import.meta.url),'utf8');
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
const worker=await import('./src/worker.js'),{Store}=worker,econ=await import('./src/econ.js');
const DAY=864e5;

function ctxFor(db){
  return {waitUntil(){},blockConcurrencyWhile(){},storage:{setAlarm:async()=>{},getAlarm:async()=>1,
    sql:{exec(q,...a){if(!a.length&&q.includes('CREATE TABLE'))return db.exec(q);const rows=db.prepare(q).all(...a);return{toArray:()=>rows}}},
    transactionSync(fn){db.exec('BEGIN');try{const v=fn();db.exec('COMMIT');return v}catch(e){db.exec('ROLLBACK');throw e}}}};
}
let ipN=0;
/* real accounts: every call goes through the real sign-in check */
function world(t){
  const db=new DatabaseSync(':memory:');t.after(()=>db.close());
  const store=new Store(ctxFor(db),{});
  const call=async(path,b={},token='',method='POST',ip='ip'+(++ipN))=>{
    const r=await store.handle(path,method,token?'Bearer '+token:'',b,ip,'https://test.invalid');
    return {status:r.status,...await r.json()}};
  async function join(name){
    const r=await call('register',{username:name,email:name+'@test.invalid',password:'password-'+name});assert.equal(r.status,200);
    const me=(path,b,method)=>call(path,b,r.token,method);
    return {id:r.user.id,name,token:r.token,me,tx:(op,x={})=>me('econ',{op,...x})};
  }
  const befriend=async(a,b)=>{await a.me('friends/add',{username:b.name});await b.me('friends/accept',{username:a.name})};
  return {db,store,call,join,befriend};
}
const saveOf=(w,x={})=>({owned:w.owned,squad:{f:'433',xi:Object.keys(w.owned).slice(0,11).map(Number),bench:[]},name:'Club',club:{c1:'#112233',c2:'#ffffff'},season:{},...x});

const script=file('public/index.html').split('<script>')[1].split('</script>')[0];
function client(storage=new Map()){
  const noop=()=>{},timers=[];
  const node=new Proxy(function(){},{get(_,k){if(k===Symbol.toPrimitive)return()=>0;if(k==='querySelectorAll')return()=>[];if(k==='contains'||k==='matches')return()=>false;return node},apply(){return node},construct(){return node}});
  const doc={documentElement:node,body:node,visibilityState:'visible',createElement:()=>node,querySelector:s=>s.includes('.sh.in')?null:node,querySelectorAll:()=>[],getElementById:()=>null,addEventListener:noop};
  const ctx={document:doc,navigator:{userAgent:''},location:{search:'',hostname:'test.invalid',host:'test.invalid',protocol:'https:',reload:noop},
    localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},
    matchMedia:node,requestAnimationFrame:noop,addEventListener:noop,ResizeObserver:node,MutationObserver:node,URLSearchParams,performance,crypto:webcrypto,
    setInterval:(f,ms)=>{timers.push({f,ms});return timers.length},clearInterval:noop,setTimeout:(f,ms)=>{timers.push({f,ms});return timers.length},clearTimeout:noop,
    fetch:()=>new Promise(()=>{}),innerWidth:390,innerHeight:844,devicePixelRatio:1,history:node,console};
  ctx.window=ctx;
  const end=script.lastIndexOf('ntLoad();');
  vm.runInNewContext(script.slice(0,end)+'window.runTest=source=>eval(source);'+script.slice(end),ctx,{timeout:5000});
  return {run:ctx.runTest,storage,timers,ctx};
}
const signIn="AC={token:'mock',user:{id:'u1',username:'Test'},rev:1};window.said=[];toast=t=>said.push(String(t));";

/* ---------- accounts ---------- */
test('changing the password signs out other devices and stops their notifications',async t=>{
  const {db,store,join}=world(t),a=await join('Anna');
  db.prepare("INSERT INTO push(endpoint,uid,p256dh,auth,at) VALUES('https://fcm.googleapis.com/x',?,'k','a',1)").run(a.id);
  const tok='ab'.repeat(32),h=Buffer.from(await webcrypto.subtle.digest('SHA-256',new TextEncoder().encode(tok))).toString('hex');
  db.prepare('INSERT INTO resets VALUES(?,?,?)').run(h,a.id,Date.now()+1e5);
  const r=await (await store.handle('reset','POST','',{token:tok,password:'another-pass'},'x','')).json();
  assert.ok(r.token);assert.equal((await a.me('me',{},'GET')).status,401);
  assert.equal(db.prepare('SELECT COUNT(*) n FROM push').get().n,0);
});
test('a reset link works once, also when it is sent twice at the same moment',async t=>{
  const {db,store,join}=world(t),a=await join('Anna');
  const tok='cd'.repeat(32),h=Buffer.from(await webcrypto.subtle.digest('SHA-256',new TextEncoder().encode(tok))).toString('hex');
  db.prepare('INSERT INTO resets VALUES(?,?,?)').run(h,a.id,Date.now()+1e5);
  const go=p=>store.handle('reset','POST','',{token:tok,password:p},'x','').then(r=>r.status);
  assert.deepEqual((await Promise.all([go('first-pass'),go('second-pass')])).sort(),[200,400]);
});
test('two sign-ups for one name at the same moment: one wins, the other is told why',async t=>{
  const {call}=world(t),go=()=>call('register',{username:'Same',email:'same@test.invalid',password:'password1'});
  const r=await Promise.all([go(),go()]);
  assert.deepEqual(r.map(x=>x.status).sort(),[200,409]);
});
test('the password check of delete cannot be used to guess the password',async t=>{
  const {join}=world(t),a=await join('Anna');let last;
  for(let i=0;i<12;i++)last=await a.me('delete',{password:'wrong'+i});
  assert.equal(last.status,429);
});
test('a flood of requests does not grow the limiter without end',async t=>{
  const {store}=world(t);
  for(let i=0;i<5000;i++)store.limited('1.1.1.1','login',12,9e5);
  assert.ok(store.hits.get('login:1.1.1.1').length<=13);
  assert.equal(store.limited('1.1.1.1','login',12,9e5),true);
  for(let i=0;i<6000;i++)store.limited('ip'+i,'login',12,9e5);
  assert.ok(store.hits.size<=5001);
  for(let i=0;i<13;i++)store.limited('9.9.9.9','login',12,9e5);
  for(let i=0;i<4000;i++)store.limited('new'+i,'login',12,9e5);
  assert.equal(store.limited('9.9.9.9','login',12,9e5),true,'filling the table does not lift a block');
});
test('deleting an account also takes it out of the leagues',async t=>{
  const {db,join}=world(t),a=await join('Anna'),b=await join('Bertil');
  const lg=lobby(a,'lgA','ABCDEF');assert.equal((await a.me('lg/put',{doc:lg,ver:0})).status,200);
  lg.members[b.id]=member(b);assert.equal((await b.me('lg/put',{doc:lg,ver:1})).status,200);
  const lg2=lobby(b,'lgB','BCDEFG');assert.equal((await b.me('lg/put',{doc:lg2,ver:0})).status,200);
  assert.equal((await b.me('delete',{password:'password-Bertil'})).status,200);
  assert.equal(db.prepare('SELECT COUNT(*) n FROM league_members WHERE uid=?').get(b.id).n,0);
  const left=db.prepare('SELECT id,doc FROM leagues').all();
  assert.deepEqual(left.map(x=>x.id),['lgA']);
  assert.ok(!left[0].doc.includes('Bertil'),'the name is gone');
  assert.equal((await a.me('lg/mine',{},'GET')).status,200);
});
test('a league that is running goes on when a manager deletes the account',async t=>{
  const {db,join}=world(t),a=await join('Anna'),b=await join('Bertil');
  const l=await started(a,b);
  await b.me('delete',{password:'password-Bertil'});
  const d=(await a.me('lg/get',{id:l.id}));
  assert.equal(d.status,200);assert.ok(!JSON.stringify(d.doc).includes('Bertil'));
  assert.equal(Object.keys(d.doc.members).length,2);
  const n=structuredClone(d.doc);n.members[a.id].team.f='442';
  assert.equal((await a.me('lg/put',{doc:n,ver:d.ver})).status,200);
});

/* ---------- friends ---------- */
test('an underscore in a name does not touch the notifications of similar names',async t=>{
  const {join,db}=world(t),me=await join('Anna'),x=await join('bob_1'),y=await join('bobx1');
  await x.me('friends/add',{username:'Anna'});await y.me('friends/add',{username:'Anna'});
  await me.me('friends/accept',{username:'bob_1'});
  assert.deepEqual((await me.me('notes',{},'GET')).items.map(n=>n.from),['bobx1']);
  await me.me('friends/remove',{username:'bob_1'});
  assert.deepEqual((await me.me('notes',{},'GET')).items.map(n=>n.from),['bobx1']);
});
test('a friend\'s team is small and well-formed whatever that friend uploads',async t=>{
  const {join,befriend,db}=world(t),a=await join('Anna'),b=await join('Bertil');await befriend(a,b);
  const w=(await b.me('me',{},'GET')).w,bad=saveOf(w,{club:{c1:'#112233',c2:'#ffffff',ab:'X'.repeat(9000),junk:'y'.repeat(3e5)},tac:{m:'z'.repeat(5e4),s:{a:1}},pr:77});
  bad.boost={[bad.squad.xi[0]]:{o:'<img>',st:'no'},[bad.squad.xi[1]]:{o:3,st:[1,2,0,0,0,0],k:1}};bad.focus={[bad.squad.xi[0]]:'f'.repeat(4e4)};bad.squad.f='constructor';
  assert.equal((await b.me('save',{base:0,data:bad},'PUT')).status,200);
  const r=await a.me('friend',{username:'Bertil'});assert.equal(r.status,200);
  assert.ok(JSON.stringify(r).length<6000,'size '+JSON.stringify(r).length);
  assert.deepEqual(r.team.tac,{m:'bal',s:'bal'});assert.equal(r.team.f,'433');
  assert.deepEqual(r.team.boost,{[bad.squad.xi[1]]:{o:3,st:[1,2,0,0,0,0],k:1}});
  assert.equal(r.team.club.c1,'#112233');
  // teams stored before this check are cleaned when they are read
  db.prepare('UPDATE saves SET pub=? WHERE uid=?').run(JSON.stringify({name:'Old',club:{junk:'y'.repeat(1e5)},f:'433',xi:[],tac:null}),b.id);
  assert.ok(JSON.stringify(await a.me('friends',{},'GET')).length<3000);
  assert.deepEqual((await a.me('friend',{username:'Bertil'})).team.tac,{m:'bal',s:'bal'});
});
test('a normal club reaches a friend unchanged',async t=>{
  const {join,befriend}=world(t),a=await join('Anna'),b=await join('Bertil');await befriend(a,b);
  const {run}=client();run("hqInit();cur='hq';HQ.d.name='New FC';HQ.d.st.tifo='text';HQ.d.st.tx='Forza';ACT.hqSet('k|c1|#c8102e');ACT.hqSave();S.tac={m:'att',s:'wing'}");
  const d=JSON.parse(run('JSON.stringify(clData())')),w=(await b.me('me',{},'GET')).w;d.squad.xi=Object.keys(w.owned).slice(0,11).map(Number);d.focus={[d.squad.xi[2]]:'fin'};
  await b.me('save',{base:0,data:structuredClone(d)},'PUT');
  const {team}=await a.me('friend',{username:'Bertil'});
  assert.deepEqual(team.club,d.club);assert.deepEqual(team.tac,d.tac);assert.deepEqual(team.foc,d.focus);assert.equal(team.name,'New FC');
});

/* ---------- leagues ---------- */
const team0=()=>({coins:100,own:[],xi:Array(11).fill(null),bench:Array(7).fill(null),f:'433',tac:{m:'bal',s:'bal'},foc:{},lu:{}});
const member=a=>({name:a.name,club:{name:a.name+' FC',c1:'#112233',c2:'#ffffff'},team:team0()});
const lobby=(a,id,code)=>({id,code,name:'Cup',owner:a.id,created:1,coins:100,kick:20,max:6,status:'lobby',start:0,order:[],fx:[],res:{},claims:{},members:{[a.id]:member(a)}});
async function started(a,b,id='lgS',code='STARTS'){
  const l=lobby(a,id,code);assert.equal((await a.me('lg/put',{doc:l,ver:0})).status,200);
  l.members[b.id]=member(b);assert.equal((await b.me('lg/put',{doc:l,ver:1})).status,200);
  l.order=Object.keys(l.members).sort();l.fx=Array.from({length:7},()=>[l.order.slice()]);l.status='active';l.start=Date.now()+1000;
  assert.equal((await a.me('lg/put',{doc:l,ver:2})).status,200);return l}
test('a league cannot carry markup, foreign names or broken entries to the other managers',async t=>{
  const {join}=world(t),a=await join('Anna'),b=await join('Bertil'),x='"><img src=x onerror=alert(1)>';
  for(const f of [l=>l.max=x,l=>l.kick=x,l=>l.coins=x,l=>l.id='lg'+x,l=>l.members[a.id].club=null,l=>l.members[a.id].team={},l=>l.members[a.id].team.f='constructor']){
    const l=lobby(a,'lgX','QQQQQQ');f(l);assert.equal((await a.me('lg/put',{doc:l,ver:0})).status,400,f+'')}
  const l=lobby(a,'lgY','YYYYYY');l.members[a.id].name='Bertil';assert.equal((await a.me('lg/put',{doc:l,ver:0})).status,200);
  assert.equal((await a.me('lg/get',{id:'lgY'})).doc.members[a.id].name,'Anna','you play under your own name');
  const bot={...member({name:'Nora'}),bot:1},m=structuredClone(l);m.members['bot'+x]=bot;
  assert.equal((await a.me('lg/put',{doc:m,ver:1})).status,403);
  const big=structuredClone(l);big.members[b.id]={...member(b),junk:'x'.repeat(5e5)};
  assert.equal((await b.me('lg/put',{doc:big,ver:1})).status,403,'one manager cannot fill the league');
  const extra=structuredClone(l);extra.members[b.id]=member(b);extra.junk='x'.repeat(1e5);
  assert.equal((await b.me('lg/put',{doc:extra,ver:1})).status,200);
  assert.equal((await a.me('lg/get',{id:'lgY'})).doc.junk,undefined);
});
test('a league saved before these checks can still be played',async t=>{
  const {db,join}=world(t),a=await join('Anna'),b=await join('Bertil'),l=await started(a,b);
  Object.assign(l.members[b.id],{name:'Old Name',club:{name:'B',ab:'TOOLONG',c1:'#112233',c2:'#ffffff'},extra:1});l._sy=1;
  db.prepare('UPDATE leagues SET doc=? WHERE id=?').run(JSON.stringify(l),l.id);
  const n=structuredClone(l);n.members[a.id].team.f='442';
  assert.equal((await a.me('lg/put',{doc:n,ver:3})).status,200);
  const m=structuredClone(n);m.members[b.id].team.f='352';delete m._sy;
  assert.equal((await b.me('lg/put',{doc:m,ver:4})).status,200);
});
test('a round result with a broken scorer list is refused',async t=>{
  const {db,join}=world(t),a=await join('Anna'),b=await join('Bertil'),l=await started(a,b);
  l.start=Date.now()-1000;db.prepare('UPDATE leagues SET doc=? WHERE id=?').run(JSON.stringify(l),l.id);
  const r=(sc)=>{const n=structuredClone(l);n.res[0]=[{h:l.order[0],a:l.order[1],g:[1,0],sc}];return n};
  assert.equal((await b.me('lg/put',{doc:r('x'),ver:3})).status,403);
  assert.equal((await b.me('lg/put',{doc:r([['x'.repeat(9999)],[]]),ver:3})).status,403);
  assert.equal((await b.me('lg/put',{doc:r([["Berg 12'"],[]]),ver:3})).status,200);
});
test('leagues made by the real client pass every check, from lobby to the last round',async t=>{
  const {db,join}=world(t),a=await join('Anna'),b=await join('Bertil');
  const mk=u=>{const c=client();c.ctx.srv=async(p,m='GET',x)=>{const r=await u.me(p,x&&structuredClone(JSON.parse(JSON.stringify(x))),m);return{ok:r.status===200,st:r.status,d:Array.isArray(r)?r:Object.keys(r).every(k=>k==='status'||/^\d+$/.test(k))?Object.keys(r).filter(k=>k!=='status').map(k=>r[k]):r}};
    c.run(signIn+`AC.user={id:'${u.id}',username:'${u.name}'};api=srv`);return c};
  const A=mk(a),B=mk(b);
  await A.run(`(async()=>{const u=myUid(),l={id:'lg'+Date.now().toString(36)+'abc',code:lgCode(),name:'Our League',owner:u,created:Date.now(),coins:LG_BUD[1],kick:20,max:6,status:'lobby',start:0,order:[],fx:[],res:{},claims:{},members:{[u]:Object.assign(lgMgr(),{team:lgTeam0(LG_BUD[1])})}};await NET.put(l);LGC[l.id]=l;LGV.id=l.id;window.code=l.code})()`);
  await B.run(`lgJoinWith('${A.run('code')}')`);await new Promise(r=>setTimeout(r,30));assert.equal(B.run('Object.keys(lgCur().members).length'),2);
  await A.run('lgOpen(LGV.id)');await A.run('ACT.lgBot()');await A.run('ACT.lgStart()');
  assert.equal(A.run('lgCur().status'),'active',A.run('said.join()'));
  await B.run('lgOpen(LGV.id)');await B.run("ACT.lgF('442')");await B.run("ACT.lgTm('att')");
  await B.run("ACT.lgBuy(P.filter(p=>p.tw==null&&!p.sp&&p.ovr<60)[0].id+':1')");
  assert.equal(B.run('lgMe(lgCur()).team.own.length'),1,B.run('said.join()'));
  const row=db.prepare('SELECT doc FROM leagues').get(),d=JSON.parse(row.doc);d.start=Date.now()-6.5*DAY;
  db.prepare('UPDATE leagues SET doc=?').run(JSON.stringify(d));
  await A.run('LGC={};lgOpen(LGV.id)');assert.equal(A.run('lgCur().status'),'done',A.run('said.join()'));
  const x=await b.tx('lg',{lid:d.id});assert.equal(x.status,200);
});
test('a finished league does not count against how many you can start',async t=>{
  const {db,join}=world(t),a=await join('Anna');
  for(let i=0;i<20;i++){db.prepare('INSERT INTO leagues VALUES(?,?,?,1,1)').run('old'+i,'OLD'+i,JSON.stringify({status:'done',members:{[a.id]:{}}}));db.prepare('INSERT INTO league_members VALUES(?,?)').run('old'+i,a.id)}
  assert.equal((await a.me('lg/put',{doc:lobby(a,'lgN','NNNNNN'),ver:0})).status,200);
});
test('the owner cannot delete a finished league before the others have their prize',async t=>{
  const {db,join}=world(t),a=await join('Anna'),b=await join('Bertil'),l=await started(a,b);
  l.start=Date.now()-7*DAY;l.status='done';for(let r=0;r<7;r++)l.res[r]=[{h:l.order[0],a:l.order[1],g:[1,0]}];
  db.prepare('UPDATE leagues SET doc=? WHERE id=?').run(JSON.stringify(l),l.id);
  assert.equal((await a.tx('lg',{lid:l.id})).status,200);
  assert.equal((await a.me('lg/del',{id:l.id})).status,200);
  assert.deepEqual(Object.keys(await a.me('lg/mine',{},'GET')),['status'],'gone for the owner');
  assert.equal((await b.tx('lg',{lid:l.id})).status,200,'still paid to the other');
});

/* ---------- economy ---------- */
test('an evolution is paid once when the answer is lost, and once on a double tap',async t=>{
  const {store,join}=world(t),a=await join('Anna'),w=store.wallet({id:a.id,created:Date.now()});
  w.coins=9000;store.putWallet(a.id,w);const id=+Object.keys(w.owned)[0],tx=webcrypto.randomUUID();
  assert.equal((await a.tx('evo',{e:'rt',id,tx})).w.coins,6500);
  const again=await a.tx('evo',{e:'rt',id,tx});assert.equal(again.repeated,true);assert.equal(again.w.coins,6500);
  assert.equal((await a.tx('evo',{e:'rt',id:id+1,tx})).status,409);
  assert.equal((await a.tx('evo',{e:'rt',id})).status,200,'a game that has not been reloaded yet still works');
  const {run}=client();
  await run(signIn+`window.sent=[];S.coins=9e4;window.pid=+Object.keys(S.owned)[0];api=async(p,m,b)=>{if(p==='econ')sent.push(b);await 0;return{ok:false,st:0,d:{error:'offline'}}};
    Promise.all([ACT.evPick('rt:'+pid),ACT.evPick('rt:'+pid)])`);
  assert.equal(run('sent.length'),1);
  await run("ACT.evPick('rt:'+pid)");
  assert.equal(run('sent.length'),2);assert.ok(run('sent[0].tx'));assert.equal(run('sent[0].tx===sent[1].tx'),true);
});
test('receipts are kept for half a year, also those written before they had a date',async t=>{
  const {db,store,join}=world(t),a=await join('Anna'),tx=webcrypto.randomUUID();
  await a.tx('match',{mode:'friendly',w:0,tx});
  const old=db.prepare('INSERT INTO receipts(uid,tx,action,result,at) VALUES(?,?,?,?,?)');
  old.run(a.id,'old','','{}',Date.now()-200*DAY);old.run(a.id,'undated','','{}',null);
  await store.alarm();
  assert.deepEqual(db.prepare('SELECT tx FROM receipts ORDER BY tx').all().map(x=>x.tx).sort(),['undated',tx].sort());
  assert.ok(db.prepare("SELECT at FROM receipts WHERE tx='undated'").get().at>Date.now()-1e4);
});
test('an old database gets the new columns, twice without harm',async t=>{
  const db=new DatabaseSync(':memory:');t.after(()=>db.close());
  db.exec("CREATE TABLE receipts(uid TEXT NOT NULL, tx TEXT NOT NULL, action TEXT NOT NULL, result TEXT NOT NULL, PRIMARY KEY(uid,tx));INSERT INTO receipts VALUES('u','t','a','{}')");
  new Store(ctxFor(db),{});new Store(ctxFor(db),{});
  assert.equal(db.prepare('SELECT at FROM receipts').get().at,null);
});
test('rewards wait for match results that are still on their way',async()=>{
  for(const [set,go] of [["S.draft={step:'done',wins:4,xi:[]}",'ACT.dClaim()'],["S.season.m=10",'ACT.sClaim()'],["S.coins=1e5;CUPS[0].min=0;CUPS[0].max=99",'ACT.enter(0)']]){
    const {run}=client();
    await run(signIn+`S.pq=[{mode:'draft',w:0,tx:'a'}];${set};window.sent=[];api=async(p,m,b)=>{if(p==='econ')sent.push(b.op);return{ok:false,st:503,d:{error:'server'}}};${go}`);
    assert.deepEqual(JSON.parse(run('JSON.stringify(sent)')),['match'],go);
  }
});
test('a draft reward whose answer was lost does not lock the draft for good',async()=>{
  const {run}=client();
  await run(signIn+`S.draft={step:'done',wins:1,xi:[]};api=async()=>({ok:false,st:400,d:{error:'no_draft'}});ACT.dClaim()`);
  assert.equal(run('S.draft'),null);
  // the other way round: the server still holds a finished draft this device knows nothing about
  const b=client();
  await b.run(signIn+`S.draft=null;S.coins=99999;S.drafts=1;window.ops=[];window.left=1;api=async(p,m,x)=>{if(p!=='econ')return{ok:false,st:0,d:{}};ops.push(x.op);
    if(x.op==='draftEnter'&&left)return{ok:false,st:400,d:{error:'claim_first'}};if(x.op==='draftClaim'){left=0;return{ok:true,st:200,d:{r:{c:1000,p:[]}}}}return{ok:true,st:200,d:{r:{c:-15000}}}};ACT.dStart()`);
  assert.deepEqual(JSON.parse(b.run('JSON.stringify(ops)')),['draftEnter','draftClaim','draftEnter']);
  assert.equal(b.run('S.draft.step'),'form');
});
test('a cup left over on the server is not mistaken for the cup just entered',async t=>{
  const {store,join}=world(t),a=await join('Anna'),w=store.wallet({id:a.id,created:Date.now()});w.coins=20000;store.putWallet(a.id,w);
  await a.tx('cupEnter',{i:0});await a.tx('match',{mode:'cup',w:0,tx:webcrypto.randomUUID()});
  const c=client();c.ctx.srv=async(p,m,b)=>{const r=await a.me(p,JSON.parse(JSON.stringify(b||{})),m);return{ok:r.status===200,st:r.status,d:r}};
  await c.run(signIn+`api=srv;S.coins=2e4;S.cup=null;CUPS[2].min=0;CUPS[2].max=99;ACT.enter(2)`);
  const s=store.wallet({id:a.id});assert.deepEqual(s.cup,{tier:2,round:0});
  const paid=s.coins;c.run('S.cup=null');await c.run('ACT.enter(2)');
  assert.equal(store.wallet({id:a.id}).coins,paid,'a lost answer does not cost the fee twice');
});

test('a club from before the switch comes from the stored save, never from what the phone sends',async t=>{
  const {db,store,join}=world(t),a=await join('Anna'),b=await join('Bertil');
  db.prepare('UPDATE users SET created=1').run();db.prepare('DELETE FROM wallets').run();
  const w=store.wallet({id:'x',created:Date.now()}),stored=saveOf(w,{coins:1234,packs:[]});
  db.prepare('INSERT INTO saves(uid,data,rev,updated) VALUES(?,?,3,1)').run(a.id,JSON.stringify(stored));
  const cheat=saveOf(w,{coins:3e6,packs:Array(50).fill('prime')});
  assert.equal((await a.me('save',{base:3,data:structuredClone(cheat)},'PUT')).w.coins,1234);
  const r=await b.me('save',{base:0,data:structuredClone(cheat)},'PUT');
  assert.equal(r.w.coins,2000);assert.deepEqual(r.w.packs,['bronze','bronze']);
});
test('a request that is too large is refused before it is read',async()=>{
  let read=0;const req={url:'https://test.invalid/api/save',method:'PUT',headers:new Headers({'content-length':'9000000'}),text:async()=>{read++;return''}};
  const r=await worker.default.fetch(req,{DB:{idFromName(){},get:()=>({handle:()=>new Response('{}')})}});
  assert.equal(r.status,413);assert.equal(read,0);
});
test('lists that are read often use an index',async t=>{
  const {db}=world(t),plan=(q,...a)=>db.prepare('EXPLAIN QUERY PLAN '+q).all(...a).map(x=>x.detail).join('; ');
  for(const [q,n] of [["SELECT a,b,ga,gb,at FROM friendlies WHERE a=? OR b=? ORDER BY id DESC LIMIT 400",2],["SELECT * FROM friends f WHERE f.a=? OR f.b=?",2],["SELECT id FROM notes WHERE uid=? ORDER BY id DESC LIMIT 50",1],["SELECT 1 FROM market WHERE seller=? AND st='open'",1]])
    assert.ok(!/^SCAN|; SCAN/.test(plan(q,...Array(n).fill('u'))),q+' -> '+plan(q,...Array(n).fill('u')));
});
test('every focus the game knows reaches a friend',()=>{
  assert.ok(client().run("Object.keys(PS).every(k=>/^\\w{1,16}$/.test(k))"));
});
test('formations and tactics are the same list on the server and in the game',async()=>{
  const {run}=client(),k=x=>JSON.parse(run(`JSON.stringify(Object.keys(${x}))`)).sort();
  assert.deepEqual([...econ.FORMS].sort(),k('FORM'));assert.deepEqual([...econ.MENTS].sort(),k('MENT'));assert.deepEqual([...econ.STYLES].sort(),k('STY'));
});

test('the Worker only exports what Cloudflare accepts: a handler and classes',()=>{
  for(const [k,v] of Object.entries(worker))assert.ok(k==='default'||typeof v==='function',k);
});

/* ---------- saves ---------- */
test('an upload whose answer was lost is not reported as another device',async t=>{
  const {join}=world(t),a=await join('Anna'),storage=new Map();
  let drop=0;const srv=async(p,m='GET',b)=>{const r=await a.me(p,b?JSON.parse(JSON.stringify(b)):{},m);if(drop&&p==='save'&&m==='PUT'){drop=0;return{ok:false,st:0,d:{error:'offline'}}}return{ok:r.status===200,st:r.status,d:r}};
  const boot=()=>{const c=client(storage);c.ctx.srv=srv;c.run("api=srv;window.asked=0;clChoose=()=>{asked++}");return c};
  storage.set('tekkers-acct',JSON.stringify({token:a.token,user:{id:a.id,username:'Anna'},rev:0,dirty:1}));
  let c=boot();await c.run('api("me").then(r=>{applyW(r.d.w);save()})');await c.run('clPush()');assert.equal(c.run('AC.rev'),1);
  c.run("S.name='Renamed';save()");drop=1;await c.run('clPush()');
  // changed again before the next try, in the same visit
  c.run("S.name='Second';save()");await c.run('clPush()');await new Promise(r=>setTimeout(r,20));
  assert.equal(c.run('asked'),0,'same device, no question');await c.run('clPush()');
  assert.equal((await a.me('save',{},'GET')).data.name,'Second');assert.equal(c.run('AC.dirty'),0);
  c.run("S.name='Third';save()");drop=1;await c.run('clPush()');c.run("S.name='Renamed';save()");
  // the app is closed here and opened again
  const rev=c.run('AC.rev');c=boot();assert.equal(c.run('AC.rev'),rev);await c.run('clBoot()');
  assert.equal(c.run('asked'),0);assert.equal(c.run('AC.dirty'),0);
  assert.equal((await a.me('save',{},'GET')).data.name,'Renamed');
  // a real change from somewhere else still asks
  const s=await a.me('save',{},'GET');s.data.name='Other phone';assert.equal((await a.me('save',{base:s.rev,data:s.data,dev:'dother'},'PUT')).status,200);
  c.run("S.name='Mine';save()");await c.run('clPush()');await new Promise(r=>setTimeout(r,20));
  assert.equal(c.run('asked'),1);
});

/* ---------- live matches ---------- */
test('live: a connection that has gone silent is replaced',async()=>{
  const c=client();
  c.ctx.WebSocket=class{constructor(){this.readyState=1;this.sent=[];(c.ctx.socks??=[]).push(this)}send(m){this.sent.push(m)}close(){this.closed=1}};
  await c.run(signIn+`api=async()=>({ok:true,st:200,d:{ticket:'t',role:0,with:'B'}});lvOpen('room','B');lvConnect()`);
  const s=c.ctx.socks.at(-1),n=c.ctx.socks.length;s.onopen();
  const beat=c.run('lvBeat');
  beat();assert.deepEqual(s.sent,['ping']);s.onmessage({data:'pong'});assert.equal(c.run('LV.pw'),0);beat();beat();assert.ok(!s.closed);
  c.run('LV.pw-=60000');beat();
  assert.equal(s.closed,1);
  const again=c.timers.filter(x=>x.f===c.run('lvConnect')).at(-1);assert.ok(again,'it connects again');
  await again.f();assert.equal(c.ctx.socks.length,n+1);assert.equal(c.run('LV.ws===socks.at(-1)'),true);
  s.onclose();assert.equal(c.run('LV.ws===socks.at(-1)'),true,'the old one closing late changes nothing');
});

/* ---------- service worker ---------- */
function sw(){
  const on={},store=new Map(),key=r=>new URL(typeof r==='string'?r:r.url,'https://test.invalid').href;
  const cache={put:async(r,res)=>{store.set(key(r),res)},addAll:async()=>{}};
  const ctx={self:{addEventListener:(k,f)=>on[k]=f,skipWaiting(){},clients:{claim(){}}},URL,Response,location:{origin:'https://test.invalid'},
    caches:{open:async()=>cache,match:async r=>store.get(key(r))?.clone(),keys:async()=>[]},fetch:async()=>{throw new Error('offline')}};
  vm.runInNewContext(file('public/sw.js'),ctx);
  const get=async(path,mode='no-cors')=>{let p=null;const w=[];on.fetch({request:{url:'https://test.invalid'+path,method:'GET',mode},respondWith:x=>p=x,waitUntil:x=>w.push(x)});const r=await p;await Promise.all(w);await new Promise(r=>setImmediate(r));return r};
  return {ctx,store,get};
}
test('service worker: an error page never replaces the game that works offline',async()=>{
  const {ctx,store,get}=sw();
  ctx.fetch=async()=>new Response('game 1');await get('/','navigate');
  ctx.fetch=async()=>new Response('down',{status:503});assert.equal((await get('/','navigate')).status,503);
  ctx.fetch=async()=>{throw new Error('offline')};
  assert.equal(await (await get('/','navigate')).text(),'game 1');
});
test('service worker: every way into the game shows the newest version offline, and links are not stored',async()=>{
  const {ctx,store,get}=sw();store.set('https://test.invalid/',new Response('installed long ago'));
  ctx.fetch=async()=>new Response('new game');await get('/','navigate');await get('/?reset=secret','navigate');await get('/?notes=1','navigate');
  ctx.fetch=async()=>{throw new Error('offline')};
  assert.equal(await (await get('/?notes=1','navigate')).text(),'new game');
  assert.equal(await (await get('/','navigate')).text(),'new game');
  assert.ok(![...store.keys()].some(k=>k.includes('reset')||k.includes('notes')));
});
test('service worker: a picture that is missing offline is an error, not the web page',async()=>{
  const {ctx,store,get}=sw();store.set('https://test.invalid/',new Response('page'));
  const r=await get('/portraits/1.webp').catch(()=>null);assert.ok(!r||r.type==='error');
  ctx.fetch=async()=>new Response('<!doctype html>',{headers:{'content-type':'text/html'}});await get('/portraits/2.webp');
  assert.ok(!store.has('https://test.invalid/portraits/2.webp'));
});
test('a player on the bench who goes straight into the eleven after an evolution changes places, he is not in the team twice',()=>{
  const {run}=client();
  const r=JSON.parse(run("(()=>{const pos=FORM[S.squad.f].map(s=>s.p),q=P.find(p=>!S.owned[p.id]&&pos.includes(p.pos));S.owned[q.id]=1;const old=S.squad.xi.slice();S.squad.bench=[q.id];ACT.evXI(q.id);const out=old.find(x=>!S.squad.xi.includes(x));return JSON.stringify({q:q.id,xi:S.squad.xi,bench:S.squad.bench,out})})()"));
  assert.ok(r.xi.includes(r.q));assert.deepEqual(r.bench,[r.out]);
});
test('the letters on the badge come from the letters of the name, also with emoji in it',()=>{
  const {run}=client(),f=n=>run('abbr('+JSON.stringify(n)+')');
  assert.deepEqual(['Åre Älvsborg 🏔️','Tekkers FC','Ravens',"O'Brien XI",'⚽🔥','东京 FC'].map(f),['ÅÄ','TF','RAV','OX','FC','东F']);
});
test('three places for careers: each has its own newest, the first is the one that was there before, and all of them leave with the account',async t=>{
  const {db,store,join}=world(t),a=await join('Anna'),b=await join('Bertil');
  await a.me('career',{data:{v:1,season:4},at:100},'PUT');assert.equal((await a.me('career/1',{data:{v:1,season:2},at:50},'PUT')).status,200);assert.equal((await a.me('career/2',{data:{v:1,season:9},at:70},'PUT')).status,200);
  assert.deepEqual((await a.me('careers',{},'GET')).list.map(x=>[x.slot,x.at]),[[0,100],[1,50],[2,70]]);assert.deepEqual((await b.me('careers',{},'GET')).list,[]);
  assert.equal((await a.me('career',{},'GET')).data.season,4);assert.equal((await a.me('career/1',{},'GET')).data.season,2);assert.equal((await b.me('career/1',{},'GET')).data,null);
  assert.equal((await a.me('career/1',{data:{v:1,season:1},at:40},'PUT')).status,409);assert.equal((await a.me('career/1',{data:{v:1,db:{}},at:90},'PUT')).status,400);assert.notEqual((await a.me('career/7',{data:{v:1},at:90},'PUT')).status,200);
  assert.deepEqual((await a.me('export',{},'GET')).careers.map(x=>x.season),[2,9]);
  await a.me('career/1',{data:null,at:1},'PUT');assert.deepEqual((await a.me('careers',{},'GET')).list.map(x=>x.slot),[0,2]);assert.equal((await a.me('career',{},'GET')).data.season,4);
  store.forget(a.id,'anna');assert.equal(db.prepare('SELECT COUNT(*) n FROM career_slots').get().n,0);
});
test('a career is kept on the account: the newest wins, one player never sees another, and it leaves with the account',async t=>{
  const {db,store,join}=world(t),a=await join('Anna'),b=await join('Bertil'),W0=JSON.stringify((await a.me('me',{},'GET')).w);
  assert.equal((await a.me('career',{},'GET')).data,null);
  assert.equal((await a.me('career',{data:{v:1,season:2},at:200},'PUT')).status,200);
  assert.equal((await a.me('career',{data:{v:1,season:1},at:100},'PUT')).status,409);
  assert.equal((await a.me('career',{},'GET')).data.season,2);assert.equal((await b.me('career',{},'GET')).data,null);
  assert.equal((await a.me('career',{data:'x',at:300},'PUT')).status,400);for(const x of[{db:{id:'x'}},{dbx:{}}])assert.equal((await a.me('career',{data:{v:1,season:3,...x},at:400},'PUT')).status,400);
  assert.equal((await a.me('career',{data:{x:'y'.repeat(900001)},at:300},'PUT')).status,413);
  assert.equal((await a.me('export',{},'GET')).career.season,2);
  assert.equal(JSON.stringify((await a.me('me',{},'GET')).w),W0,'the wallet is not touched');
  assert.equal((await a.me('career',{data:null,at:1},'PUT')).status,200);assert.equal((await a.me('career',{},'GET')).data,null);
  await a.me('career',{data:{v:1},at:400},'PUT');store.forget(a.id,'anna');assert.equal(db.prepare('SELECT COUNT(*) n FROM careers').get().n,0);
});
