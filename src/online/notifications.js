/* ---------- notifications: friend requests, accepted requests, friendlies against your team, league invites ---------- */
var NT={items:[],unread:0,t:0,fresh:new Set()};
async function ntLoad(){if(!AC||!AC.token)return;const r=await api('notes');if(!r.ok)return;const was=NT.unread;NT.items=r.d.items;NT.unread=r.d.unread;ntPaint();
 if(NT.t&&NT.unread>was){api('me').then(m=>{if(m.ok&&m.d.w)applyW(m.d.w)});vib(15);toast(NT.unread===1?'You have a new notification':`You have ${NT.unread} new notifications`)}NT.t=Date.now();if(document.querySelector('.nts'))ntOpen(true);else lvPop()}
function ntPaint(){const b=document.querySelector('#top .bell');if(!b)return;b.querySelector('.bdg').textContent=NT.unread>9?'9+':NT.unread||'';b.classList.toggle('on',NT.unread>0)}
function ntRow(n){const f=`<b>${esc(n.from)}</b>`,when=`<small>${ago(n.at)}</small>`;let txt='',btn='';
 if(n.k==='freq'){txt=`${f} wants to be friends`;btn=`<button class="btn sm" data-a="ntAcc" data-v="${esc(n.from)}">Accept</button><button class="btn2 sm" data-a="ntDec" data-v="${esc(n.from)}">Decline</button>`}
 else if(n.k==='fok'){txt=`${f} accepted your friend request`;btn=`<button class="btn2 sm" data-a="ntFr">See friends</button>`}
 else if(n.k==='fr'){const me=n.gb,th=n.ga;txt=`${f} played a friendly against your team. ${me>th?'Your team won':me<th?'Your team lost':'It ended'} ${me}–${th}`;btn=`<button class="btn2 sm" data-a="ntFr">Rematch</button>`}
 else if(n.k==='mk'){const p=P[n.pid];txt=`${n.from?`<b>${esc(n.from)}</b>`:'A scout'} bought <b>${esc(p?p.last:'your player')}</b> for ${fmt(n.price)}. You got ${fmt(n.net)} coins`;btn=`<button class="btn2 sm" data-a="ntMk">Transfer market</button>`}
 else if(n.k==='mkx'){const p=P[n.pid];txt=`Nobody bought <b>${esc(p?p.last:'your player')}</b>, so he is back in your club`;btn=''}
 else if(n.k==='live'){txt=`${f} wants to play you live`;btn=`<button class="btn sm" data-a="lvJoin" data-v="${esc(n.room)}:${esc(n.from)}">Join ${lvBeta}</button><button class="btn2 sm" data-a="lvNo" data-v="${esc(n.room)}">Not now</button>`}
 else if(n.k==='lg'){txt=`${f} invited you to the Friends League <b>${esc(n.name)}</b>`;btn=`<button class="btn sm" data-a="ntJoin" data-v="${esc(n.code)}:${n.id}">Join</button><button class="btn2 sm" data-a="ntDel" data-v="${n.id}">Dismiss</button>`}
 else return'';
 return`<div class="ntr${n.seen&&!NT.fresh.has(n.id)?'':' new'}"><i class="nti k-${n.k}"></i><div class="ntt"><p>${txt}</p>${when}<div class="ntb">${btn}</div></div></div>`}
function ntHTML(){return`<h3>Notifications</h3>${pushPitch()}${NT.items.length?`<div class="ntl">${NT.items.map(ntRow).join('')}</div>`:'<p class="sub">Nothing here yet. Friend requests, league invites and friendlies against your team show up here.</p>'}`}
function ntOpen(refresh){const p=document.querySelector('.nts .shp');if(p){p.innerHTML='<i class="grab"></i>'+ntHTML();return}if(refresh)return;sheet(ntHTML()).classList.add('nts')}
ACT.notes=async()=>{NT.fresh=new Set(NT.items.filter(n=>!n.seen).map(n=>n.id));ntOpen();if(NT.unread){api('notes/seen','POST');NT.unread=0;ntPaint()}ntLoad()};
ACT.ntAcc=async u=>{await ACT.frAcc(u);closeAll();ntLoad()};
ACT.ntDec=async u=>{await ACT.frDel(u);ntLoad()};
ACT.ntFr=()=>{closeAll();ACT.friends()};
ACT.ntMk=()=>{closeAll();stab='sell';MK.mine=null;go('store');mkLoad()};
ACT.ntDel=async id=>{await api('notes/del','POST',{id:+id});NT.items=NT.items.filter(n=>n.id!==+id);ntOpen(true)};
ACT.ntJoin=async v=>{const[c,id]=v.split(':');closeAll();await lgJoinWith(c);api('notes/del','POST',{id:+id})};
/* check for notifications only on the home screen: every 30 s there, and straight away when coming back to it */
function ntDue(){return document.visibilityState==='visible'&&cur==='home'&&Date.now()-(NT.t||0)>15000}
addEventListener('visibilitychange',()=>{if(ntDue())ntLoad()});
setInterval(()=>{if(document.visibilityState==='visible'&&(cur==='home'||cur==='friends')&&!M)ntLoad()},20000);
/* invite friends to a league from its lobby */
ACT.lgInv=async()=>{const l=lgCur();if(!l)return;const d=sheet(`<h3>Invite friends</h3><p class="sub">They get a notification with a button to join.</p><div class="plist lginv"><p class="note">Loading friends…</p></div>`);d.classList.add('lginvs');
 await frLoad();const box=d.querySelector('.lginv');if(!box)return;const inL=new Set(Object.values(l.members).map(m=>(m.name||'').toLowerCase()));const fs=(FR.d?FR.d.friends:[]).filter(f=>!inL.has(f.username.toLowerCase()));
 box.innerHTML=fs.length?fs.map(f=>`<div class="frr"><span><b>${esc(f.username)}</b><small>${esc(f.team?f.team.name:'')}</small></span><button class="btn sm" data-a="lgInvGo" data-v="${esc(f.username)}">Invite</button></div>`).join(''):`<p class="note">${FR.d&&FR.d.friends.length?'All your friends are already in this league.':'Add friends first under Friends on the home screen, or share the code '+esc(l.code)+'.'}</p>`};
ACT.lgInvGo=async(u,b)=>{const l=lgCur();b.classList.add('dis');const r=await api('lg/invite','POST',{id:l.id,username:u});if(!r.ok){b.classList.remove('dis');return toast(r.d.error==='started'?'The league has already started':errT(r))}b.textContent='Invited';b.dataset.a='';toast(`${u} was invited`)};
/* a second tap while the server is still answering the first does nothing */
for(const k of ['evPick','dStart','dClaim','sClaim','enter','mBuy','mkBuy','mkCancel','qs','sbcGo','lgClaim','wkClaim','wkPick','daily']){const f=ACT[k];let on=0;if(f)ACT[k]=async(...a)=>{if(on)return;on=1;try{return await f(...a)}finally{on=0}}}
