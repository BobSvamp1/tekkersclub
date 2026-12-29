/* ================= Friends League =================
   One shared league per group of friends. Everyone starts with the same budget, buys players from a
   league-only market (each player can belong to one manager), sets a lineup and tactics, and one round
   is played every day at the league's kick-off time. Results are deterministic: the same lineups and the
   same seed give the same score on every device, so any client may compute a round and save it.

   Storage goes through NET. NET_LOCAL keeps everything on this device (AI managers stand in for friends).
   NET_DB is the online version for the artifact's shared database; the paths it will use:
     leagues/{id}                 league settings, member list, fixtures          (owner writes)
     leagues/{id}/teams/{uid}     a manager's squad, coins, lineups per round      (that manager writes)
     leagues/{id}/claims/{pid}    who owns a player                                (first writer wins)
     leagues/{id}/results/{r}     a played round                                   (any member, idempotent)
     codes/{CODE}                 invite code -> league id
   Swapping NET_LOCAL for NET_DB is the only change the screens need. */
const LG_HOURS=[17,18,19,20,21],LG_BUD=[50000,100000,250000],LG_MAX=[4,6,8,10];
/* rewards grow with the number of managers; the server uses the same table */
function lgReward(rank,n){n=Math.max(2,Math.min(10,n|0));if(rank===0)return{c:800*n,p:n<=3?['silver']:n<=6?['gold']:['gold','silver']};if(rank===1&&n>=3)return{c:450*n,p:n>=6?['silver']:[]};if(rank===2&&n>=5)return{c:300*n,p:[]};return{c:150*n,p:[]}}
const lgN=l=>(l.order||Object.keys(l.members||{})).length;
const localDev=['localhost','127.0.0.1','[::1]'].includes(location.hostname);
const lgNow=()=>Date.now()+(localDev?S.lgOff||0:0);
const myUid=()=>{if(typeof AC!=='undefined'&&AC&&AC.user&&AC.token)return AC.user.id;if(!S.uid){S.uid='u'+Math.random().toString(36).slice(2,10);save()}return S.uid};
const NET_LOCAL={key:'primexi-net:'+KEY,
 _l(){try{return JSON.parse(localStorage.getItem(this.key))||{lg:{}}}catch(e){return{lg:{}}}},_s(d){try{localStorage.setItem(this.key,JSON.stringify(d))}catch(e){}},
 async mine(u){return Object.values(this._l().lg).filter(l=>l.members[u])},
 async get(id){return this._l().lg[id]||null},
 async byCode(c){return Object.values(this._l().lg).find(l=>l.code===c)||null},
 async put(l){const d=this._l();d.lg[l.id]=l;this._s(d);return l},
 async remove(id){const d=this._l();delete d.lg[id];this._s(d)}};
const NET_ON={_v:{},
 async mine(){const r=await api('lg/mine');if(!r.ok){const e=new Error(r.d.error);e.st=r.st;throw e}return r.d.map(x=>{this._v[x.doc.id]=x.ver;return x.doc})},
 async get(id){const r=await api('lg/get','POST',{id});if(!r.ok)return null;this._v[id]=r.d.ver;return r.d.doc},
 async byCode(c){const r=await api('lg/code','POST',{code:c});if(!r.ok)return null;this._v[r.d.doc.id]=r.d.ver;return r.d.doc},
 async put(l){const r=await api('lg/put','POST',{doc:l,ver:this._v[l.id]||0});if(r.ok){this._v[l.id]=r.d.ver;return l}const e=new Error(r.d.error);e.st=r.st;e.why=r.d.why;throw e},
 async remove(id){await api('lg/del','POST',{id})}};
const NET=new Proxy({},{get:(_,k)=>{const n=typeof AC!=='undefined'&&AC&&AC.token?NET_ON:NET_LOCAL;return n[k].bind(n)}});
let LGC={};/* cache of loaded leagues for rendering */
const lgPrice=p=>Math.max(150,Math.round(baseMV(Object.assign({},p,{ovr:p.b0,evo:0}))/50)*50);
const lgSell=p=>Math.round(lgPrice(p)*.8/50)*50;
const lgCode=()=>Array.from({length:6},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random()*32)]).join('');
const lgTeam0=c=>({coins:c,own:[],xi:Array(11).fill(null),bench:Array(7).fill(null),f:'433',tac:{m:'bal',s:'bal'},foc:{},lu:{}});
function lgKick(l,r){return l.start+r*864e5}
function lgNextRound(l,t=lgNow()){if(l.status!=='active')return-1;for(let r=0;r<l.fx.length;r++)if(lgKick(l,r)>t)return r;return-1}
/* a season is one week: 7 rounds, one a day. Everyone meets everyone in turn; small leagues go round again with home and away swapped */
const LG_ROUNDS=7;
function lgSchedule(ids){const a=ids.slice();if(a.length%2)a.push(null);const n=a.length,base=[];
 for(let r=0;r<n-1;r++){const fx=[];for(let i=0;i<n/2;i++){const h=a[i],w=a[n-1-i];if(h&&w)fx.push(r%2?[w,h]:[h,w])}base.push(fx);a.splice(1,0,a.pop())}
 const out=[];for(let r=0;r<LG_ROUNDS;r++){const c=Math.floor(r/base.length),fx=base[r%base.length];out.push(c%2?fx.map(([h,w])=>[w,h]):fx.map(x=>x.slice()))}return out}
/* use base cards (no evolutions from anyone's main club) while a league round is simulated */
function withBase(fn){const ch=[];for(const k in S.boost||{}){const p=P[k];if(p){ch.push([p,p.ovr,p.st]);p.ovr=p.b0;p.st=p.s0.slice()}}try{return fn()}finally{ch.forEach(([p,o,s])=>{p.ovr=o;p.st=s})}}
function lgSide(l,u,r){const m=l.members[u],t=m.team,keys=Object.keys(t.lu||{}).map(Number).filter(k=>k<=r).sort((a,b)=>b-a),lu=keys.length?t.lu[keys[0]]:{xi:t.xi,f:t.f,tac:t.tac,foc:t.foc};
 let xi=lu.xi.slice();const own=new Set(t.own);xi=xi.map(id=>id!=null&&own.has(id)?id:null);
 if(xi.some(x=>x==null)){const free=t.own.filter(id=>!xi.includes(id)).map(id=>P[id]);FORM[lu.f].forEach((sl,i)=>{if(xi[i]!=null)return;let b=null,bv=-1;for(const p of free){if(xi.includes(p.id))continue;const v=p.b0*fit(p,sl.p);if(v>bv){bv=v;b=p}}if(b)xi[i]=b.id})}
 const short=xi.filter(x=>x==null).length;if(short){const taken=new Set(Object.keys(l.claims).map(Number));FORM[lu.f].forEach((sl,i)=>{if(xi[i]!=null)return;const y=P.find(p=>p.tw==null&&!p.sp&&p.b0<=54&&p.pos===sl.p&&!taken.has(p.id)&&!xi.includes(p.id))||P.find(p=>p.tw==null&&p.b0<=54&&!xi.includes(p.id));xi[i]=y.id})}
 const bn=(lu.bench||t.bench||[]).filter(id=>id!=null&&own.has(id)&&!xi.includes(id));for(const id of t.own.filter(id=>!xi.includes(id)&&!bn.includes(id)).sort((a,b)=>P[b].b0-P[a].b0)){if(bn.length>=7)break;bn.push(id)}
 return Object.assign({},m.club,{name:m.club.name,lg:1,xi,f:lu.f,bench:bn.slice(0,7),tac:{...lu.tac},foc:{...(lu.foc||{})},short})}
function lgPlayRound(l,r){if(l.res[r])return;const seed=lgSeed(l,r);
 l.res[r]=l.fx[r].map(([h,a],k)=>{const A=lgSide(l,h,r),B=lgSide(l,a,r);
  if(A.short>=11||B.short>=11)return{h,a,g:[B.short>=11&&A.short<11?3:0,A.short>=11&&B.short<11?3:0],ff:1};
  const q=withSeed(seed+k*104729,()=>withBase(()=>quick(A,B)));return{h,a,g:q.g.slice(),sc:q.scor}})}
function lgSeed(l,r){return hsh(l.id.split('').reduce((a,c)=>a*31+c.charCodeAt(0)|0,7)+r*7919)}
ACT.lgWatch=v=>{
 const[r,k]=v.split(':').map(Number),l=lgCur(),x=l?.res?.[r]?.[k];if(!x)return;
 const side=(id,i)=>'<h4>'+esc(l.members[id]?.club?.name||'Club')+'</h4><p>'+esc(x.sc?.[i]?.join(', ')||'—')+'</p>';
 sheet('<h3>Round '+(r+1)+' · '+esc(x.g.join(' – '))+'</h3>'+side(x.h,0)+side(x.a,1)+'<p class="note">Official result. Video replay unavailable.</p>')
};
function lgSync(l){if(l.status!=='active')return false;let ch=false;for(let r=0;r<l.fx.length;r++){if(lgKick(l,r)>lgNow())break;if(!l.res[r]){lgBotsTurn(l,r);lgPlayRound(l,r);ch=true}}
 if(Object.keys(l.res).length>=l.fx.length&&l.status!=='done'){l.status='done';ch=true}return ch}
function lgTable(l){const t={};for(const u of l.order)t[u]={u,p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0};
 for(const r in l.res)for(const x of l.res[r]){const A=t[x.h],B=t[x.a];if(!A||!B)continue;A.p++;B.p++;A.gf+=x.g[0];A.ga+=x.g[1];B.gf+=x.g[1];B.ga+=x.g[0];
  if(x.g[0]>x.g[1]){A.w++;B.l++;A.pts+=3}else if(x.g[0]<x.g[1]){B.w++;A.l++;B.pts+=3}else{A.d++;B.d++;A.pts++;B.pts++}}
 return Object.values(t).sort((a,b)=>b.pts-a.pts||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf||a.u.localeCompare(b.u))}
/* AI managers for testing on one device */
const BOTN=['Lukas','Nora','Elias','Maja','Oskar','Alva','Leo','Ebba','Hugo','Wilma','Noah','Saga'];
function lgAddBot(l){const used=new Set(Object.values(l.members).map(m=>m.club.name)),k=CLUBS.filter(c=>!used.has(c.n))[Math.floor(Math.random()*CLUBS.length/2)]||CLUBS[0],id='bot'+Math.random().toString(36).slice(2,7);
 const n=BOTN.filter(x=>!Object.values(l.members).some(m=>m.name===x))[0]||'AI';l.members[id]={name:n,bot:1,club:{name:k.n,ab:k.ab,c1:k.c1,c2:k.c2,sh:'shield',em:emKey(k.n)},team:lgTeam0(l.coins)}}
function lgBotBuild(l,u){const m=l.members[u],t=m.team,f=pick(Object.keys(FORM));t.f=f;const per=t.coins/11*(.85+Math.random()*.25);
 FORM[f].forEach((sl,i)=>{if(t.xi[i]!=null)return;let b=null,bv=-1;for(const p of P){if(p.tw!=null||l.claims[p.id]!=null||p.pos!==sl.p)continue;const pr=lgPrice(p);if(pr>Math.min(per*1.2,t.coins))continue;const v=p.b0+Math.random()*3;if(v>bv){bv=v;b=p}}
  if(b){t.coins-=lgPrice(b);t.own.push(b.id);t.xi[i]=b.id;l.claims[b.id]=u}});
 t.tac={m:pick(['bal','bal','att','def']),s:pick(['bal','counter','wing','poss','long'])}}
function lgBotsTurn(l,r){for(const u in l.members){const m=l.members[u];if(!m.bot)continue;if(!m.team.own.length)lgBotBuild(l,u);m.team.tac.m=Math.random()<.3?pick(['bal','att','def']):m.team.tac.m}}
/* --------- actions --------- */
let LGV={id:null,tab:'table',mk:{g:'All',sort:'rating'}};
async function lgMut(fn,id=LGV.id,fetch=()=>NET.get(id)){for(let i=0;i<4;i++){let l=i===0?LGC[id]:null;if(!l){l=await fetch();if(!l){toast('League not found');return null}}
 const c=JSON.parse(JSON.stringify(l));delete c._sy;if(fn(c)===false){LGC[id]=l;return null}
 try{await NET.put(c);LGC[id]=c;S.lgIds=S.lgIds||[];if(c.members[myUid()]&&!S.lgIds.includes(id)){S.lgIds.push(id);save()}return c}
 catch(e){if(e.st===409){LGC[id]=null;continue}toast(e.st===0?'No connection. Try again':e.why==='early'?'That round has not kicked off yet':'Could not save that change');return null}}
 toast('The league is busy. Try again');return null}
async function lgOpen(id){const l=await NET.get(id);if(!l)return toast('League not found');LGC[id]=l;if(lgSync(JSON.parse(JSON.stringify(l))))await lgMut(x=>{if(!lgSync(x))return false},id);LGV.id=id;if(!['table','matches','team','market'].includes(LGV.tab))LGV.tab='table';go('league')}
async function lgRefreshMine(){let ls=[];try{ls=await NET.mine(myUid())}catch(e){return 0}let ch=0;for(const l of ls){LGC[l.id]=l;if(lgSync(JSON.parse(JSON.stringify(l)))){await lgMut(x=>{if(!lgSync(x))return false},l.id);ch=1}}S.lgIds=ls.map(l=>l.id);return ch}
const lgCur=()=>LGC[LGV.id];
const lgMe=l=>l.members[myUid()];
const lgMgr=()=>({name:(AC&&AC.user&&AC.user.username)||S.name,club:Object.assign({name:S.name},myClub())});
function lgBenchHTML(t){const b=(t.bench||[]).concat(Array(7).fill(null)).slice(0,7).map(id=>id!=null&&t.own.includes(id)&&!t.xi.includes(id)?id:null),n=b.filter(x=>x!=null).length;
 return withBase(()=>`<h2 class="h">Bench <small>${n}/7</small></h2><div class="bench">${b.map((id,i)=>`<button class="bslot" data-a="lgBslot" data-v="${i}">${id==null?'<div class="mini empty"><b>+</b><span>SUB</span></div>':mini(P[id],0)}</button>`).join('')}</div><p class="note" style="margin-top:6px">Injuries? Your best-fit sub comes on.</p>`)}
ACT.lgBslot=i=>{i=+i;const l=lgCur();if(!l)return;const t=lgMe(l).team,b=(t.bench||[]).concat(Array(7).fill(null)).slice(0,7),cur=b[i],ls=t.own.filter(id=>!t.xi.includes(id)).map(id=>P[id]).sort((a,c)=>c.b0-a.b0);
 sheet(withBase(()=>`<h3>Substitute ${i+1}</h3>${cur!=null?`<button class="btn2 w" data-a="lgBset" data-v="${i}:-1" style="margin-bottom:10px">Clear this spot</button>`:''}<div class="plist">${ls.map(p=>{const at=b.indexOf(p.id);return`<button class="prow${at===i?' cur':''}" data-a="lgBset" data-v="${i}:${p.id}"><span class="rb t-${tier(p)}">${p.ovr}</span><span class="pf">${facePic(p)}</span><span class="pi"><b>${esc(p.first[0])}. ${esc(p.last)}</b><small>${p.pos} · ${esc(CLUBS[p.club].n)}</small></span>${flag(p.nat,'fl2')}<span class="tag ${at>=0?'mid':'ok'}">${at===i?'Current':at>=0?'Swap':'Add'}</span></button>`}).join('')||'<p class="note">No spare players. Try the market.</p>'}</div>`))};
ACT.lgBset=async v=>{const[i,id]=v.split(':').map(Number);ACT.close();await lgMut(l=>{const t=lgMe(l).team;t.bench=(t.bench||[]).concat(Array(7).fill(null)).slice(0,7);if(id<0)t.bench[i]=null;else{const j=t.bench.indexOf(id);if(j>=0)[t.bench[i],t.bench[j]]=[t.bench[j],t.bench[i]];else t.bench[i]=id}lgSnap(l)});lgRe()};
function lgSnap(l){const me=lgMe(l),r=lgNextRound(l);if(r<0)return;me.team.lu[r]={xi:me.team.xi.slice(),bench:(me.team.bench||[]).slice(),f:me.team.f,tac:{...me.team.tac},foc:{...me.team.foc}}}
const lgRe=()=>keepScroll(()=>go('league'));
ACT.lgHub=async()=>{LGV.id=null;go('league');if(await lgRefreshMine()||cur==='league')go('league')};
ACT.lgNew=()=>{sheet(`<h3>Create a league</h3><p class="sub">Everyone starts with the same budget and builds a squad from scratch. A season lasts one week: 7 rounds, one every day at kick-off. With an odd number of managers a computer team joins so nobody sits out.</p>
 <label class="lgf"><span>League name</span><input id="lgn" maxlength="24" value="${esc(S.name.length>17?S.name:S.name+' League')}"></label>
 <h4 class="rd">Starting budget</h4><div class="chips wrap" id="lgb">${LG_BUD.map((b,i)=>`<button class="chip${i===1?' on':''}" data-a="lgPickB" data-v="${b}">${fmt(b)}</button>`).join('')}</div>
 <h4 class="rd">Daily kick-off</h4><div class="chips wrap" id="lgk">${LG_HOURS.map(h=>`<button class="chip${h===20?' on':''}" data-a="lgPickK" data-v="${h}">${h}:00</button>`).join('')}</div>
 <h4 class="rd">Managers</h4><div class="chips wrap" id="lgm">${LG_MAX.map(n=>`<button class="chip${n===6?' on':''}" data-a="lgPickM" data-v="${n}">Up to ${n}</button>`).join('')}</div>
 <button class="btn w" data-a="lgCreate" style="margin-top:18px">Create league</button>`)};
const lgPickIn=(id,v,b)=>{b.parentNode.querySelectorAll('.chip').forEach(x=>x.classList.toggle('on',x===b))};
ACT.lgPickB=(v,b)=>lgPickIn('lgb',v,b);ACT.lgPickK=(v,b)=>lgPickIn('lgk',v,b);ACT.lgPickM=(v,b)=>lgPickIn('lgm',v,b);
ACT.lgCreate=async()=>{const nm=($('#lgn').value||'').trim().slice(0,24)||'Friends League';if(badName(nm))return toast('That league name is not allowed');const b=+$('#lgb .on').dataset.v,k=+$('#lgk .on').dataset.v,mx=+$('#lgm .on').dataset.v,u=myUid();
 for(let i=0;i<3;i++){const l={id:'lg'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),code:lgCode(),name:nm,owner:u,created:Date.now(),coins:b,kick:k,max:mx,status:'lobby',start:0,order:[],fx:[],res:{},claims:{},
  members:{[u]:Object.assign(lgMgr(),{team:lgTeam0(b)})}};
  try{await NET.put(l)}catch(e){if(e.message==='code_taken')continue;return toast(e.st===0?'No connection. Try again':'Could not create the league')}
  LGC[l.id]=l;S.lgIds=S.lgIds||[];S.lgIds.push(l.id);save();ACT.close();LGV.tab='table';LGV.id=l.id;return go('league')}};
ACT.lgJoin=()=>{sheet(`<h3>Join a league</h3><p class="sub">Enter the six-letter code from the league's creator.</p><label class="lgf"><span>League code</span><input id="lgc" maxlength="6" style="text-transform:uppercase;letter-spacing:.3em" autocomplete="off"></label><button class="btn w" data-a="lgJoinGo" style="margin-top:14px">Join</button>`)};
ACT.lgJoinGo=()=>lgJoinWith(($('#lgc').value||'').trim().toUpperCase());
async function lgJoinWith(c){const l=await NET.byCode(c);if(!l)return toast('No league with that code');const u=myUid();LGC[l.id]=l;
 if(!l.members[u]){if(l.status!=='lobby')return toast('That league has already started');if(Object.keys(l.members).length>=l.max)return toast('That league is full');
  const r=await lgMut(x=>{if(x.members[u])return;if(x.status!=='lobby'||Object.keys(x.members).length>=x.max)return false;x.members[u]=Object.assign(lgMgr(),{team:lgTeam0(x.coins)})},l.id,()=>NET.byCode(c));if(!r&&!LGC[l.id].members[u])return toast('Could not join. The league may have started or be full')}
 ACT.close();lgOpen(l.id)}
ACT.lgBot=async()=>{const l=lgCur();if(!l||l.status!=='lobby')return;if(Object.keys(l.members).length>=l.max)return toast('The league is full');await lgMut(x=>{if(x.status!=='lobby'||Object.keys(x.members).length>=x.max)return false;lgAddBot(x)});go('league')};
ACT.lgStart=async()=>{const l=lgCur();if(!l||l.owner!==myUid()||l.status!=='lobby')return;if(Object.keys(l.members).length<2)return toast('You need at least two managers');
 const r=await lgMut(x=>{if(x.status!=='lobby')return false;if(Object.keys(x.members).length%2)lgAddBot(x);const ids=Object.keys(x.members);x.order=ids.slice().sort();x.fx=lgSchedule(x.order);const d=new Date(lgNow());d.setHours(x.kick,0,0,0);if(d.getTime()-lgNow()<3*36e5)d.setDate(d.getDate()+1);x.start=d.getTime();x.status='active';
  for(const u of ids)if(x.members[u].bot)lgBotBuild(x,u)});if(!r)return;LGV.tab='team';go('league');toast('The league has started. Build your squad before the first kick-off')};
ACT.lgTab=v=>{LGV.tab=v;go('league')};
ACT.lgBack=()=>ACT.lgHub();
ACT.lgCopy=async()=>{const l=lgCur();try{await navigator.clipboard.writeText(l.code);toast('Code copied')}catch(e){toast('Code: '+l.code)}};
ACT.lgF=async f=>{await lgMut(l=>{lgMe(l).team.f=f;lgSnap(l)});lgRe()};
ACT.lgTm=async v=>{await lgMut(l=>{lgMe(l).team.tac.m=v;lgSnap(l)});lgRe()};
ACT.lgTs=async v=>{await lgMut(l=>{lgMe(l).team.tac.s=v;lgSnap(l)});lgRe()};
ACT.lgSlot=i=>{i=+i;const l=lgCur(),t=lgMe(l).team,pos=FORM[t.f][i].p,ls=t.own.map(id=>P[id]).sort((a,b)=>fit(b,pos)-fit(a,pos)||b.b0-a.b0);
 sheet(`<h3>Choose your ${pos}</h3>${ls.length?'':'<p class="sub">You have no players yet. Buy some on the league market.</p>'}<div class="plist">${ls.map(p=>{const at=t.xi.indexOf(p.id),ft=fit(p,pos);return`<button class="prow${at===i?' cur':''}" data-a="lgAssign" data-v="${i}:${p.id}"><span class="rb t-${tier(Object.assign({},p,{ovr:p.b0}))}">${p.b0}</span><span class="pf">${facePic(p)}</span><span class="pi"><b>${esc(p.first[0])}. ${esc(p.last)}</b><small>${p.pos} · ${esc(CLUBS[p.club].n)}</small></span><span></span><span class="tag ${at===i?'mid':ft===1?'ok':ft>=.9?'mid':'bad'}">${at===i?'Current':at>=0?'Swap':ft===1?'Natural':ft>=.9?'Similar':'Off pos'}</span></button>`}).join('')}</div><button class="btn2 w" data-a="lgTab" data-v="market" style="margin-top:12px">Go to the league market</button>`)};
ACT.lgAssign=async v=>{const[i,id]=v.split(':').map(Number);ACT.close();await lgMut(l=>{const t=lgMe(l).team,j=t.xi.indexOf(id);if(j>=0)[t.xi[i],t.xi[j]]=[t.xi[j],t.xi[i]];else t.xi[i]=id;lgSnap(l)});lgRe()};
ACT.lgMg=v=>{LGV.mk.g=v;lgRe()};ACT.lgMs=v=>{LGV.mk.sort=v;lgRe()};
/* what it would cost, at the cheapest, to get to eleven players after signing someone */
function lgFill(l,n,skip){if(n<=0)return 0;return P.filter(q=>q.tw==null&&!q.sp&&l.claims[q.id]==null&&q.id!==skip).map(lgPrice).sort((a,b)=>a-b).slice(0,n).reduce((a,b)=>a+b,0)}
function lgReserve(l,t,skip){return lgFill(l,11-(t.own.length+1),skip)}
ACT.lgBuy=async v=>{const[id0,ok]=String(v).split(':'),id=+id0;const l=lgCur(),u=myUid(),p=P[id],pr=lgPrice(p);if(!l||l.status==='done')return;const t=lgMe(l).team;
 if(l.claims[id]!==u&&l.claims[id]==null){const rs=lgReserve(l,t,id);if(t.coins-pr<rs&&t.coins>=pr)return toast(`Keep ${fmt(rs)} coins so you can still complete your eleven`)}
 if(l.claims[id]===u)return ACT.lgSellAsk(id);if(l.claims[id]!=null)return toast('Another manager owns him');if(t.coins<pr)return toast('Not enough league coins');if(t.own.length>=23)return toast('Your league squad is full (23)');
 if(!ok)return withBase(()=>buyAsk(p,pr,'lgBuy',id,'league coins',`<p class="note">You will have ${fmt(t.coins-pr)} league coins left${t.own.length<10?`, and need ${10-t.own.length} more player${10-t.own.length>1?'s':''} after him`:''}.</p>`));
 closeAll(); let why='',sl=-1;const r=await lgMut(x=>{const tt=lgMe(x).team;if(x.claims[id]!=null){why='Someone just signed him';return false}if(tt.coins<pr){why='Not enough league coins';return false}
  tt.coins-=pr;tt.own.push(id);x.claims[id]=u;sl=FORM[tt.f].findIndex((s,i)=>tt.xi[i]==null&&fit(p,s.p)===1);if(sl>=0)tt.xi[sl]=id;lgSnap(x)});
 if(!r){if(why)toast(why);return lgRe()}SFX.coin();toast(`${p.last} signed${sl>=0?' and put in your XI':''}`);lgRe()};
ACT.lgSellAsk=id=>{const p=P[+id];sheet(`<h3>Sell ${esc(p.last)}?</h3><p class="sub">You get ${fmt(lgSell(p))} league coins back, and any manager can then sign him.</p><button class="btn w" data-a="lgSellGo" data-v="${p.id}">Sell for ${fmt(lgSell(p))}</button>`)};
ACT.lgSellGo=async id=>{id=+id;const p=P[id];ACT.close();const r=await lgMut(l=>{const t=lgMe(l).team;if(!t.own.includes(id))return false;t.own=t.own.filter(x=>x!==id);t.xi=t.xi.map(x=>x===id?null:x);delete l.claims[id];t.coins+=lgSell(p);lgSnap(l)});if(r)toast(`${p.last} sold`);lgRe()};
ACT.lgClaim=async()=>{const l=lgCur();if(!l||l.status!=='done')return;S.lgDone=S.lgDone||{};if(S.lgDone[l.id])return;const rank=lgTable(l).findIndex(x=>x.u===myUid()),rw=lgReward(rank,lgN(l));
 if(ONLINE()){const x=await econ('lg',{lid:l.id});if(!x.ok)return toast(x.err==='done'?'Already claimed':eMsg(x));S.lgDone[l.id]=1;save();SFX.win();toast(`+${fmt(x.r.c)} coins and ${x.r.p.length} pack${x.r.p.length>1?'s':''} for your club`);return go('league')}S.lgDone[l.id]=1;S.coins+=rw.c;S.packs.push(...rw.p);save();setCoins();SFX.win();toast(`+${fmt(rw.c)} coins and ${rw.p.length} pack${rw.p.length>1?'s':''} for your club`);go('league')};
ACT.lgLeave=async()=>{const l=lgCur();if(!l)return;if(l.owner===myUid()&&l.status!=='active'){await NET.remove(l.id);delete LGC[l.id];S.lgIds=(S.lgIds||[]).filter(x=>x!==l.id);save();LGV.id=null;ACT.close();return go('league')}toast('You can leave once the season is over')};
/* --------- views --------- */
const lgWhen=t=>{const d=new Date(t),n=new Date(lgNow()),dd=Math.round((new Date(d).setHours(0,0,0,0)-new Date(n).setHours(0,0,0,0))/864e5);return(dd===0?'Today':dd===1?'Tomorrow':d.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'}))+' '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
const lgLeft=t=>{const ms=t-lgNow();if(ms<=0)return'now';const h=Math.floor(ms/36e5),m=Math.floor(ms%36e5/6e4);return h?`${h} h ${m} min`:`${m} min`};
const lgCrest=m=>crest(Object.assign({sh:'shield'},m.club,m.bot?{em:emKey(m.club.name)}:null));
VIEWS.league=()=>{const l=LGV.id&&LGC[LGV.id];if(!l)return lgHubHTML();if(!l._sy&&lgSync(JSON.parse(JSON.stringify(l)))){l._sy=1;lgMut(x=>{if(!lgSync(x))return false}).then(r=>{if(r&&cur==='league')lgRe()})}const me=lgMe(l);if(!me){LGV.id=null;return lgHubHTML()}
 const nr=lgNextRound(l),head=`<div class="lgh"><button class="lgbk" data-a="lgBack" aria-label="All leagues">‹</button><div><b>${esc(l.name)}</b><small>${l.status==='lobby'?'Waiting to start':l.status==='done'?'Season finished':nr>=0?`Round ${nr+1} of ${l.fx.length} · kick-off ${lgWhen(lgKick(l,nr))}`:'Final round played'}</small></div><button class="lgcode" data-a="lgCopy">${esc(l.code)}</button></div>`;
 if(l.status==='lobby'){const ms=Object.values(l.members),own=l.owner===myUid();
  return head+`<div class="lgbox"><p>Share the code <b>${esc(l.code)}</b> with your friends. When everyone is in, the creator starts the league and the first round is played the next day at ${esc(l.kick)}:00.</p></div>
  <h2 class="h">Managers <small>${ms.length}/${esc(l.max)}</small></h2><div class="plist">${ms.map(m=>`<div class="prow lgmr"><span class="lgcr">${lgCrest(m)}</span><span class="pi"><b>${esc(m.club.name)}</b><small>${esc(m.name)}${m.bot?' · AI manager':''}</small></span></div>`).join('')}</div>
  <div class="lgrules"><span>Budget <b>${fmt(l.coins)}</b></span><span>Kick-off <b>${esc(l.kick)}:00 daily</b></span><span>Rounds <b>${LG_ROUNDS}</b></span></div>
  <button class="btn w" data-a="lgInv" style="margin-top:12px">Invite friends</button>
  ${own?`<button class="btn2 w" data-a="lgBot" style="margin-top:10px">Add an AI manager</button><button class="btn w" data-a="lgStart" style="margin-top:10px">Start the league</button><button class="btn2 w" data-a="lgLeave" style="margin-top:10px">Delete league</button>`:'<p class="note">Waiting for the creator to start the league.</p>'}`}
 const tabs=`<div class="seg lgtabs">${[['table','Table'],['matches','Matches'],['team','My team'],['market','Market']].map(([k,n])=>`<button class="${LGV.tab===k?'on':''}" data-a="lgTab" data-v="${k}">${n}</button>`).join('')}</div>`;
 let body='';const T=lgTable(l),rank=T.findIndex(x=>x.u===myUid());
 if(l.status==='done'){const rw=lgReward(rank,lgN(l)),got=S.lgDone&&S.lgDone[l.id];body+=`<div class="lgfin"><small>Final position</small><b>${rank+1}<sup>${['st','nd','rd'][rank]||'th'}</sup></b><div class="sbr">${rwText(rw)}</div>${got?'<p class="note">Rewards collected.</p>':'<button class="btn w" data-a="lgClaim">Collect rewards for your club</button>'}</div>`}
 else if(nr>=0){const fx=l.fx[nr].find(x=>x.includes(myUid()));if(fx){const o=l.members[fx[0]===myUid()?fx[1]:fx[0]];body+=`<div class="lgnext"><span class="lgcr">${lgCrest(o)}</span><div><small>Next match · in ${lgLeft(lgKick(l,nr))}</small><b>vs ${esc(o.club.name)}</b><small>${esc(o.name)}${o.bot?' · AI':''}</small></div><button class="btn sm" data-a="lgTab" data-v="team">Lineup</button></div>`}}
 if(LGV.tab==='table')body+=`<div class="lgt"><div class="lgtr hd"><span>#</span><span>Club</span><span>P</span><span>W</span><span>D</span><span>L</span><span>GD</span><span>Pts</span></div>${T.map((x,i)=>{const m=l.members[x.u];return`<div class="lgtr${x.u===myUid()?' me':''}"><span>${i+1}</span><span class="lgtc"><i>${lgCrest(m)}</i><em>${esc(m.club.name)}<small>${esc(m.name)}</small></em></span><span>${x.p}</span><span>${x.w}</span><span>${x.d}</span><span>${x.l}</span><span>${x.gf-x.ga>0?'+':''}${x.gf-x.ga}</span><b>${x.pts}</b></div>`}).join('')}</div>
  <div class="lgrw"><b>Season rewards</b>${(()=>{const n=lgN(l),k=n>=5?3:n>=3?2:1;return [...Array(k)].map((_,i)=>`<div><span>${i+1}${['st','nd','rd'][i]}</span><div class="sbr">${rwText(lgReward(i,n))}</div></div>`).join('')+(n>k?`<div><span>${k===1?'2nd':'Rest'}</span><div class="sbr">${rwText(lgReward(k,n))}</div></div>`:'')})()}<p class="note" style="margin:6px 0 0">Bigger league, bigger prizes.</p></div>`;
 if(LGV.tab==='matches')body+=l.fx.map((fx,r)=>`<div class="lgrd${r===nr?' nx':''}"><div class="lgrh"><b>Round ${r+1}</b><span>${l.res[r]?'Played':lgWhen(lgKick(l,r))}</span></div>${fx.map(([h,a],k)=>{const x=l.res[r]&&l.res[r][k],H=l.members[h],A=l.members[a],mine=h===myUid()||a===myUid();
  return`<div class="lgfx${mine?' me':''}"><span>${esc(H.club.name)}</span><b>${x?x.g[0]+' – '+x.g[1]:'vs'}</b><span>${esc(A.club.name)}</span>${x&&x.sc&&(x.sc[0].length||x.sc[1].length)?`<small>${esc(x.sc[0].join(', '))}</small><small>${esc(x.sc[1].join(', '))}</small>`:x&&x.ff?'<small class="ff">Forfeit: no players</small>':''}${x&&!x.ff?`<button class="lgw" data-a="lgWatch" data-v="${r}:${k}">Match report</button>`:''}</div>`}).join('')}</div>`).join('');
 if(LGV.tab==='team'){const t=me.team,Tm=withBase(()=>team(t.xi,t.f,0,t.tac)),n=t.xi.filter(x=>x!=null).length;
  body+=`<div class="lgbud"><div><small>League coins</small><b><i class="cn"></i>${fmt(t.coins)}</b></div><div><small>Squad</small><b>${t.own.length}/23</b></div><div><small>Rating</small><b>${n?Tm.rating:'–'}</b></div></div>
  ${n<11?`<div class="lgbox warn"><p>${11-n} empty spot${11-n>1?'s':''} in your XI. If you leave them empty, the game fills them at kick-off: first with players you've signed but not picked, then with weak youth players. Sign players in the Market and tap a spot to pick them.</p></div>`:''}
  <div class="chips">${Object.keys(FORM).map(f=>`<button class="chip${t.f===f?' on':''}" data-a="lgF" data-v="${f}">${FN[f]}</button>`).join('')}</div>${pitchHTML(t.f,t.xi,Tm,'lgSlot')}${lgBenchHTML(t)}
  <h2 class="h">Tactics</h2><div class="tacp"><small>Mentality</small><div class="chips wrap">${Object.entries(MENT).map(([k,v])=>`<button class="chip${t.tac.m===k?' on':''}" data-a="lgTm" data-v="${k}">${v.n}</button>`).join('')}</div><small>Style</small><div class="chips wrap">${Object.entries(STY).map(([k,v])=>`<button class="chip${t.tac.s===k?' on':''}" data-a="lgTs" data-v="${k}">${v.n}</button>`).join('')}</div></div>
  <p class="note">Changes apply from the next round.</p>`}
 if(LGV.tab==='market'){const t=me.team,g=LGV.mk.g,MGp={All:null,GK:['GK'],DEF:['CB','LB','RB'],MID:['CDM','CM','CAM','LM','RM'],ATT:['LW','RW','ST']};
  let ls=P.filter(p=>p.tw==null&&(!MGp[g]||MGp[g].includes(p.pos)));ls.sort(LGV.mk.sort==='price'?(a,b)=>lgPrice(a)-lgPrice(b):(a,b)=>b.b0-a.b0);
  const afford=LGV.mk.sort==='afford',rsv=lgReserve(l,t,null);if(afford)ls=ls.filter(p=>lgPrice(p)<=t.coins-rsv&&l.claims[p.id]==null).sort((a,b)=>b.b0-a.b0);
  body+=`<div class="lgbud"><div><small>League coins</small><b><i class="cn"></i>${fmt(t.coins)}</b></div><div><small>Squad</small><b>${t.own.length}/23</b></div></div>
  ${t.own.length<11?`<p class="note" style="margin:0 0 10px">You need ${11-t.own.length} more player${11-t.own.length>1?'s':''} for a full eleven. The cheapest ones cost about <b>${fmt(lgFill(l,11-t.own.length,null))}</b> together, so keep that much.</p>`:''}
  <div class="chips">${Object.keys(MGp).map(k=>`<button class="chip${g===k?' on':''}" data-a="lgMg" data-v="${k}">${k}</button>`).join('')}</div>
  <div class="chips">${[['rating','Best rated'],['afford','I can afford'],['price','Cheapest']].map(([k,n])=>`<button class="chip${LGV.mk.sort===k?' on':''}" data-a="lgMs" data-v="${k}">${n}</button>`).join('')}</div>
  <div class="plist">${ls.slice(0,60).map(p=>{const o=l.claims[p.id],mine=o===myUid(),pr=lgPrice(p),tp=tier(Object.assign({},p,{ovr:p.b0}));return`<button class="prow${o!=null&&!mine?' off':''}" data-a="lgBuy" data-v="${p.id}"><span class="rb t-${tp}">${p.b0}</span><span class="pf">${facePic(p)}</span><span class="pi"><b>${esc(p.first[0])}. ${esc(p.last)}</b><small>${p.pos} · ${esc(CLUBS[p.club].n)}</small></span><span></span><span class="tag ${mine?'ok':o!=null?'bad':pr<=t.coins-rsv?'mid':'bad'}">${mine?'Yours':o!=null?esc(l.members[o]?l.members[o].name:'Taken'):fmt(pr)}</span></button>`}).join('')}</div>`}
 return head+tabs+body};
function lgHubHTML(){const ls=(S.lgIds||[]).map(id=>LGC[id]).filter(Boolean);
 return`<div class="lghero"><b>Friends League</b><p>Create a league, share the code and build a squad from the same budget as your friends. One round every day at kick-off. The final table pays out packs and coins to your real club.</p><div class="lgact"><button class="btn" data-a="lgNew">Create league</button><button class="btn2" data-a="lgJoin">Join with code</button></div></div>
 <h2 class="h">Your leagues</h2>${ls.length?`<div class="plist">${ls.map(l=>{const T=l.status!=='lobby'?lgTable(l):[],rk=T.findIndex(x=>x.u===myUid()),nr=lgNextRound(l);return`<button class="prow lgli" data-a="lgGo" data-v="${esc(l.id)}"><span class="pi"><b>${esc(l.name)}</b><small>${l.status==='lobby'?`Lobby · ${Object.keys(l.members).length}/${esc(l.max)} managers`:l.status==='done'?`Finished · you were ${rk+1}${['st','nd','rd'][rk]||'th'}`:`${rk+1}${['st','nd','rd'][rk]||'th'} place · next kick-off ${nr>=0?lgWhen(lgKick(l,nr)):'soon'}`}</small></span><span></span><span class="tag mid">${esc(l.code)}</span></button>`}).join('')}</div>`:'<p class="note">No leagues yet. Start one or join a friend\'s.</p>'}
 <p class="note">Share the code with friends. Bots can fill empty spots.</p>`}
ACT.lgGo=id=>lgOpen(id);
