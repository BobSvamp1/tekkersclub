/* ---------- friends: add each other, look at each other's teams, play friendlies ----------
   A friendly is played against the friend's last saved line-up (their cloud save), so they don't need to be online. */
var FR={d:null,busy:0,at:0},FRT=null,frBoost=null;
async function frLoad(){if(!AC.token)return;FR.busy=1;const r=await api('friends');FR.busy=0;if(r.ok){FR.d=r.d;FR.at=Date.now();AC.inc=r.d.incoming.length;acSave()}return r}
ACT.friends=async()=>{go('friends');if(AC.token){await frLoad();if(cur==='friends')go('friends')}};
const frWhen=t=>ago(t);
function frCrest(c){try{return crest(Object.assign({c1:'#1d4ed8',c2:'#ffffff'},c||{}))}catch(e){return''}}
VIEWS.friends=()=>{
 const head=`<div class="lghero frh"><b>Friends</b><p>Add friends by username, look at their teams and play friendlies against them. They don't need to be online.</p></div>`;
 if(!AC.token)return head+`<div class="frempty"><p>Sign in to add friends. Your club is saved to your account at the same time.</p><button class="btn w" data-a="account">Sign in or create account</button></div>`;
 const d=FR.d;
 const add=`<form class="fradd" novalidate><input name="u" placeholder="Friend's username" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="17"><button class="btn sm" type="submit">Add</button></form><p class="frme">Your username: <b>${esc(AC.user.username)}</b></p>`;
 if(!d)return head+add+`<p class="note">${FR.busy?'Loading friends…':'Could not load friends. Check your connection.'}</p>`;
 const inc=d.incoming.length?`<h2 class="h">Friend requests</h2><div class="plist">${d.incoming.map(x=>`<div class="frr"><span><b>${esc(x.username)}</b><small>wants to be friends</small></span><button class="btn sm" data-a="frAcc" data-v="${esc(x.username)}">Accept</button><button class="btn2 sm" data-a="frDel" data-v="${esc(x.username)}">Decline</button></div>`).join('')}</div>`:'';
 const fl=d.friends.length?d.friends.map(x=>{const t=x.team,h=x.h2h;return`<div class="frc"><div class="frt"><span class="frcr">${t?frCrest(t.club):''}</span><span class="frn"><b>${esc(t?t.name:x.username)}</b><small>${esc(x.username)}${t?` · Division ${t.div}`:''}</small></span>${t&&t.rating?`<span class="frrt"><b>${t.rating}</b><small>Rating</small></span>`:''}</div>
  <div class="frh2h"><span>Head to head</span><i class="fxw">${h.w}W</i><i class="fxd">${h.d}D</i><i class="fxl">${h.l}L</i></div>
  <div class="frbt">${t?`<button class="btn2 sm" data-a="frView" data-v="${esc(x.username)}">View team</button><button class="btn sm" data-a="frPlay" data-v="${esc(x.username)}">Play friendly</button><button class="btn sm lvb" data-a="lvInvite" data-v="${esc(x.username)}">Invite to live match ${lvBeta}</button>`:`<p class="note" style="margin:0">${esc(x.username)} has no saved team yet.</p>`}</div>
  <button class="frx" data-a="frRm" data-v="${esc(x.username)}" aria-label="Remove ${esc(x.username)}">Remove</button></div>`}).join(''):`<p class="note">No friends yet. Add one by username.</p>`;
 const out=d.outgoing.length?`<h2 class="h">Waiting for answer</h2><div class="plist">${d.outgoing.map(x=>`<div class="frr"><span><b>${esc(x.username)}</b><small>request sent ${frWhen(x.at)}</small></span><button class="btn2 sm" data-a="frDel" data-v="${esc(x.username)}">Cancel</button></div>`).join('')}</div>`:'';
 const rec=d.recent.length?`<h2 class="h">Recent friendlies</h2><div class="plist">${d.recent.map(g=>{const my=g.mine?g.ga:g.gb,th=g.mine?g.gb:g.ga,res=my>th?'w':my<th?'l':'d';return`<div class="frg"><i class="fx${res}">${res.toUpperCase()}</i><span>${g.mine?`You vs ${esc(g.vs)}'s team`:`${esc(g.vs)} played your team`}</span><b>${my} – ${th}</b><small>${frWhen(g.at)}</small></div>`}).join('')}</div>`:'';
 return head+add+inc+`<h2 class="h">Your friends</h2>${fl}`+out+rec};
document.addEventListener('submit',async e=>{const f=e.target.closest('.fradd');if(!f)return;e.preventDefault();const i=f.querySelector('input'),u=i.value.trim().replace(/^@/,'');if(!u)return;
 if(u.toLowerCase()===AC.user.username.toLowerCase())return toast("That's you");
 const r=await api('friends/add','POST',{username:u});if(!r.ok)return toast(r.d.error==='no_user'?'No player with that username':errT(r));
 FR.d=r.d;const now=r.d.friends.some(x=>x.username.toLowerCase()===u.toLowerCase());toast(now?`You and ${u} are now friends`:`Friend request sent to ${u}`);go('friends')});
const frAct=(p,ok)=>async u=>{const r=await api(p,'POST',{username:u});if(!r.ok)return toast(errT(r));FR.d=r.d;AC.inc=r.d.incoming.length;acSave();if(ok)toast(ok(u));go('friends')};
ACT.frAcc=frAct('friends/accept',u=>`You and ${u} are now friends`);
ACT.frDel=frAct('friends/remove');
ACT.frRm=(u,b)=>{if(!b.dataset.c){b.dataset.c=1;b.textContent='Tap again to remove';return}frAct('friends/remove',u=>`${u} removed`)(u)};
/* a friend's team, with their upgraded players applied while it is on screen or on the pitch */
function frSet(t){frUnset();frBoost=[];const ids=[...t.xi,...(t.bench||[])].filter(x=>x!=null&&P[x]);
 for(const id of ids){const p=P[id],b=t.boost&&t.boost[id];frBoost.push([p,p.ovr,p.st.slice(),p.evo]);if(b){p.ovr=Math.min(99,p.b0+b.o);p.st=p.s0.map((v,i)=>Math.min(99,v+(b.st[i]||0)));p.evo=b.k}else{p.ovr=p.b0;p.st=p.s0.slice();p.evo=0}}}
function frUnset(){if(!frBoost)return;frBoost=null;applyBoosts()}
function frTeam(t){const f=FORM[t.f]?t.f:'433',xi=t.xi.map(id=>id!=null&&P[id]?id:null);
 FORM[f].forEach((sl,i)=>{if(xi[i]!=null)return;const y=P.find(p=>p.tw==null&&!p.sp&&p.b0<=55&&p.pos===sl.p&&!xi.includes(p.id));xi[i]=y?y.id:null});
 const bench=(t.bench||[]).filter(id=>id!=null&&P[id]&&!xi.includes(id));
 const c=Object.assign({c1:'#1d4ed8',c2:'#ffffff'},t.club||{});
 return Object.assign({},c,{name:t.name,ab:c.ab||abbr(t.name),f,xi,bench,tac:Object.assign({m:'bal',s:'bal'},t.tac||{}),foc:t.foc||{}})}
async function frFetch(u){const r=await api('friend','POST',{username:u});if(!r.ok){toast(r.d.error==='no_team'?`${u} has no saved team yet`:errT(r));return null}return r.d}
ACT.frView=async u=>{const d=await frFetch(u);if(!d)return;frSet(d.team);const t=frTeam(d.team),T=team(t.xi,t.f,0,t.tac,null,t.foc);FRT={u,d,t:Date.now()};
 const sh=sheet(`<div class="frvh"><span class="frcr">${frCrest(t)}</span><div><h3>${esc(t.name)}</h3><p class="sub">${esc(u)} · Division ${d.team.div} · ${FN[t.f]||t.f} · updated ${ago(d.updated)}</p></div></div>
 ${sqbarHTML(T)}${pitchHTML(t.f,t.xi,T,'frNo')}
 ${t.bench.length?`<h4 class="rd">Bench</h4><div class="frbench">${t.bench.map(id=>mini(P[id],0)).join('')}</div>`:''}
 <button class="btn w" data-a="frPlay" data-v="${esc(u)}" style="margin-top:14px">Play friendly</button>`);sh.classList.add('frs');
 const ob=new MutationObserver(()=>{if(!sh.isConnected){ob.disconnect();if(!M||M.over||M.dead)frUnset()}});ob.observe($('#ov'),{childList:true})};
ACT.frNo=()=>{};
ACT.frPlay=async u=>{const d=FRT&&FRT.u===u&&Date.now()-(FRT.t||0)<6e4?FRT.d:await frFetch(u);if(!d)return;closeAll();frSet(d.team);const B=frTeam(d.team);
 startMatch(me(),B,{title:'Friendly · vs '+u,back:'friends'},r=>{frUnset();api('friendly','POST',{username:u,ga:r.ga,gb:r.gb}).then(x=>{if(x.ok)FR.d=x.d});return{c:0,mode:'none',n:`Friendly against ${u}'s team. No coins at stake, just bragging rights.`}})};
