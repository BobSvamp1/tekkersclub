/* ---------- account + cloud save ----------
   The server (src/worker.js) keeps one save per account with a revision number. Every local save marks
   the club as changed and uploads it a few seconds later with the revision this device last saw.
   If another device saved in between, the server answers "conflict" and the player picks which club to keep. */
var DEV=(()=>{try{let d=localStorage.getItem('tekkers-dev');if(!d){d='d'+Math.random().toString(36).slice(2,12);localStorage.setItem('tekkers-dev',d)}return d}catch(e){return'd0'}})(),clVersion=0,clT=0,clBusy=0,clState='',clConf=0;
function acSave(){
 try{
   localStorage.setItem(AK,JSON.stringify(AC));
   if(AC.user?.id){
     const {rev,at,dirty,up}=AC;
     localStorage.setItem(clubKey(AC.user.id)+':sync',JSON.stringify({rev,at,dirty,up}));
   }
   return true
 }catch{toastStorage();return false}
}
addEventListener('storage',e=>{if(e.key===AK&&localRead(AK)?.token!==AC.token)location.reload()});
async function api(p,m='GET',b,o={}){const session=AC;try{const r=await fetch('/api/'+p,{method:m,signal:globalThis.AbortSignal?.timeout?.(20000),headers:Object.assign({'content-type':'application/json'},AC.token?{authorization:'Bearer '+AC.token}:{}),body:b?JSON.stringify(b):undefined,keepalive:!!o.ka});
 let d={};try{d=await r.json()}catch(e){return{ok:false,st:502,d:{error:"server"}}}if(session!==AC)return{ok:false,st:401,d:{error:"signed_out"}};if(r.status===401&&AC.token&&p!=='login'&&p!=='delete'){clSignedOut()}return{ok:r.ok,st:r.status,d}}catch(e){return{ok:false,st:0,d:{error:'offline'}}}}
const clData=()=>{const o={};for(const k in S)if(k[0]!=='_'&&!['pq','mod','lgOff'].includes(k))o[k]=S[k];try{o.pr=myT().rating}catch(e){}return o};
window.CLM=()=>{if(!AC.token)return;clVersion++;if(!AC.dirty){AC.dirty=1;acSave()}clearTimeout(clT);clT=setTimeout(clPush,4000)};
async function clPush(force,ka){if(!AC.token||(!AC.dirty&&!force)||clBusy||clConf)return;clBusy=1;clState='saving';clPaint();const ev0=ECV,version=clVersion,session=AC,id=DEV+'.'+Math.random().toString(36).slice(2,10);
 /* remember every upload until one is confirmed: if the answer is lost, the save on the server is still recognised as ours */
 AC.up=[...(AC.up||[]).slice(-9),id];acSave();
 const r=await api('save','PUT',{base:AC.rev||0,data:clData(),dev:id},{ka});clBusy=0;if(AC!==session)return;
 if(r.ok){
   AC.rev=r.d.rev;AC.at=r.d.updated;AC.up=[];AC.dirty=+(version!==clVersion);acSave();clState='ok';
   if(AC.dirty){clearTimeout(clT);clT=setTimeout(clPush,250)}
   else if(r.d.w&&ECV===ev0&&!S.pq?.length)applyW(r.d.w);
 }
 else if(r.st===409)clConflict();
 else if(r.st===0){clState='off';clearTimeout(clT);clT=setTimeout(clPush,30000)}
 else if(r.st!==401){clState='err';clearTimeout(clT);clT=setTimeout(clPush,30000)}
 clPaint()}
function clPaint(){const e=document.querySelector('.acst');if(e)e.textContent=clStatus()}
function clStatus(){if(!AC.token)return'';if(S.pq?.length)return 'Match results pending: '+S.pq.length;if(clState==='saving')return'Saving…';if(clState==='off')return'Offline. Saves when you are back online';if(clState==='err')return'Could not save. Trying again soon';if(AC.dirty)return'Changes not saved yet';return AC.at?'Saved '+ago(AC.at):'Saved'}
function ago(t){const s=Math.max(0,(Date.now()-t)/1e3);return s<60?'just now':s<3600?Math.round(s/60)+' min ago':s<86400?Math.round(s/3600)+' h ago':new Date(t).toLocaleDateString()}
function clSignedOut(){clearTimeout(clT);AC={};acSave();location.reload()}
const sumOf=d=>{const r=d.rec||{w:0,d:0,l:0},s=d.season||{};return{name:d.name||'Your club',div:s.div||10,n:Object.keys(d.owned||{}).length,coins:d.coins||0,games:r.w+r.d+r.l,rec:r}};
function clubBox(d,lab,when){const s=sumOf(d);return`<div class="acbox"><small>${lab}${when?' · '+when:''}</small><b>${esc(s.name)}</b><span>Division ${s.div} · ${s.n} players · ${fmt(s.coins)} coins</span><span>${s.games} matches: ${s.rec.w}W ${s.rec.d}D ${s.rec.l}L</span></div>`}
function clLoad(data,rev,at){
 try{
   const next={...data,pq:S.pq||[],_pack:S._pack||null,_failedMatches:S._failedMatches||[]};
   localStorage.setItem(KEY,JSON.stringify(next));
 }catch{toastStorage();return}
 clearTimeout(clT);AC.rev=rev;AC.at=at;AC.dirty=0;if(acSave())location.reload()
}
async function clConflict(){if(clConf)return;clConf=1;const r=await api('save');clConf=0;if(!r.ok||!r.d.data){clState='err';clPaint();clearTimeout(clT);clT=setTimeout(clPush,30000);return}
 if(AC.up?.includes(r.d.dev)){AC.rev=r.d.rev;AC.up=[];AC.dirty=1;acSave();clearTimeout(clT);clT=setTimeout(clPush,250);return}
 if(JSON.stringify(r.d.data)===JSON.stringify(clData())){AC.rev=r.d.rev;AC.dirty=0;acSave();clState='ok';clPaint();return}
 clChoose(r.d,'Your club was changed on another device','Pick the club to keep. The other one is replaced.')}
function clChoose(cl,h,sub){window._clC=cl;const d=sheet(`<h3>${h}</h3><p class="sub">${sub}</p>
 <div class="acpick"><button data-a="clUseCloud">${clubBox(cl.data,'Saved online',cl.updated?ago(cl.updated):'')}<i>Use this club</i></button>
 <button data-a="clUseLocal">${clubBox(S,'On this device','')}<i>Use this club</i></button></div>`);d.classList.add('acs')}
ACT.clUseCloud=()=>{const c=window._clC;if(c)clLoad(c.data,c.rev,c.updated)};
ACT.clUseLocal=async()=>{const c=window._clC;ACT.close();AC.rev=c?c.rev:AC.rev;AC.dirty=1;acSave();await clPush(true);if(!AC.dirty&&AC.token){toast('This club is now saved to your account');await pqFlush();resumePack()}};
// Start with a clean runtime on every account switch. Never offer another manager's club.
async function clAfterLogin(d){
 const key=clubKey(d.user.id),local=localRead(key);
 const session={token:d.token,user:d.user,rev:0,dirty:1};
 if(local&&d.save){
   const meta=localRead(key+':sync');
   if(meta&&Number.isInteger(meta.rev))Object.assign(session,{rev:meta.rev,at:meta.at,dirty:meta.dirty,up:meta.up});
 }
 if(d.save&&!local){
   const r=await fetch('/api/save',{signal:globalThis.AbortSignal?.timeout?.(20000),headers:{authorization:'Bearer '+d.token}}).then(x=>x.ok?x.json():null).catch(()=>null);
   if(!r?.data)return toast('Could not load your club. Sign in again when online.');
   try{localStorage.setItem(key,JSON.stringify({...r.data,pq:[],_pack:null}))}catch{return toastStorage()}
   session.rev=r.rev;session.at=r.updated;session.dirty=0;
 }
 clearTimeout(clT);AC=session;if(acSave())location.reload()
}
function closeAll(){document.querySelectorAll('#ov .sh').forEach(l=>{l.classList.remove('in');l.classList.add('bye');setTimeout(()=>l.remove(),320)})}
async function clBoot(){
 const bootVersion=ECV||0;const q=new URLSearchParams(location.search),rt=q.get('reset');if(rt){history.replaceState(null,'','/');acSheet('new',rt)}
 const wantN=q.get('notes');if(wantN)history.replaceState(null,'','/');
 if(!AC.token)return;const r=await api('me');if(!r.ok){if(r.st!==401){clState='off';setTimeout(()=>{if(AC.token&&!M)clBoot()},30000)}return}
 AC.user=r.d.user;acSave();pushRelink();if(wantN)setTimeout(()=>ACT.notes(),300);
 const sv=r.d.save;
 if(!sv){AC.dirty=1;acSave()}
 if(sv&&sv.rev>(AC.rev||0)){
   if(!AC.dirty)return clPull();
   await clConflict();if(AC.dirty&&sv.rev>(AC.rev||0))return;
 }
 if(r.d.w&&bootVersion===ECV){applyW(r.d.w);if(!M&&cur==='home'&&!busy)go('home')}
 await pqFlush();
 if(S._pack)resumePack();
 if(AC.dirty)await clPush();
 frLoad().then(()=>{if(cur==='home'&&AC.inc)go('home')})
}
async function clPull(){
 const g=await api('save');if(!g.ok||!g.d.data)return;
 if(AC.dirty||M||busy||packPending||S.pq?.length)return clConflict();
 clLoad(g.d.data,g.d.rev,g.d.updated)
}
addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&AC.token&&AC.dirty){clearTimeout(clT);clPush(false,JSON.stringify(S).length<60000)}
 else if(document.visibilityState==='visible'&&AC.token&&!clBusy&&!M)api('me').then(r=>{
   const sv=r.ok&&r.d.save;if(sv&&sv.rev>(AC.rev||0))AC.dirty?clConflict():clPull()
 })});
addEventListener('online',()=>{if(AC.dirty)clPush();if(S._pack)resumePack()});
/* sign-in screens */
const ERR={bad_username:'Username: 3–16 letters, numbers or _',bad_email:'Enter a valid email address',bad_password:'Password needs at least 8 characters',username_taken:'That username is taken',name_blocked:'That name is not allowed. Pick another one',email_taken:'An account already uses this email. Sign in instead',wrong_login:'Wrong username, email or password',slow_down:'Too many tries. Wait a little and try again',offline:'No connection. Check your internet and try again',mail_off:'Password reset by email is not switched on yet',reset_expired:'This reset link has expired. Ask for a new one',server:'Something went wrong on our side. Try again'};
const errT=r=>ERR[r.d.error]||'Something went wrong. Try again';
function acSheet(mode,tok){closeAll();setTimeout(()=>{const d=sheet(acHTML(mode,tok));d.classList.add('acs');const i=d.querySelector('input');if(i&&matchMedia('(pointer:fine)').matches)i.focus()},mode==='new'?0:330)}
function acHTML(mode,tok){const tabs=mode==='in'||mode==='up'?`<div class="seg"><button type="button" class="${mode==='in'?'on':''}" data-a="acMode" data-v="in">Sign in</button><button type="button" class="${mode==='up'?'on':''}" data-a="acMode" data-v="up">Create account</button></div>`:'';
 const f=(n,lab,t,ac,extra='')=>`<label class="lbl">${lab}<input name="${n}" type="${t}" autocomplete="${ac}" autocapitalize="off" spellcheck="false" ${extra}></label>`;
 let body='';
 if(mode==='in')body=f('login','Username or email','text','username')+f('password','Password','password','current-password')+`<button class="btn w" type="submit">Sign in</button><button type="button" class="aclink" data-a="acMode" data-v="forgot">Forgot password?</button>`;
 if(mode==='up')body=f('username','Username','text','username','maxlength="16"')+f('email','Email','email','email')+f('password','Password','password','new-password')+`<button class="btn w" type="submit">Create account</button><p class="acfine">Your email is only used to reset your password. Read the <button type="button" class="aclink in" data-a="privacy">privacy policy</button>.</p>`;
 if(mode==='forgot')body=`<p class="sub">Enter the email you signed up with. We'll send you a link to choose a new password.</p>`+f('email','Email','email','email')+`<button class="btn w" type="submit">Send link</button><button type="button" class="aclink" data-a="acMode" data-v="in">Back to sign in</button>`;
 if(mode==='new')body=`<p class="sub">Choose a new password for your account.</p><input type="hidden" name="token" value="${esc(tok||'')}">`+f('password','New password','password','new-password')+`<button class="btn w" type="submit">Save password</button>`;
 const h={in:'Your account',up:'Your account',forgot:'Reset password',new:'New password'}[mode];
 const lead=mode==='in'||mode==='up'?`<p class="sub">Sign in to save your club online and play on your phone and your computer.</p>`:'';
 return`<h3>${h}</h3>${lead}${tabs}<form class="acf" data-m="${mode}" novalidate><p class="acerr" role="alert"></p>${body}</form>`}
ACT.acMode=m=>{const p=document.querySelector('.acs .shp');if(p)p.innerHTML='<i class="grab"></i>'+acHTML(m)};
ACT.account=()=>acSheet('in');
document.addEventListener('submit',async e=>{const f=e.target.closest('.acf');if(!f)return;e.preventDefault();if(f.dataset.busy)return;
 const v=Object.fromEntries(new FormData(f)),m=f.dataset.m,er=f.querySelector('.acerr'),bt=f.querySelector('[type=submit]');
 const busy=x=>{f.dataset.busy=x?1:'';if(!x)delete f.dataset.busy;bt.classList.toggle('dis',!!x)};er.textContent='';busy(1);
 let r;
 if(m==='in')r=await api('login','POST',{login:v.login,password:v.password});
 if(m==='up'&&badName(v.username)){er.textContent=ERR.name_blocked;busy(0);return}
 if(m==='up')r=await api('register','POST',{username:v.username,email:v.email,password:v.password});
 if(m==='forgot')r=await api('forgot','POST',{email:v.email});
 if(m==='new')r=await api('reset','POST',{token:v.token,password:v.password});
 busy(0);if(!r.ok){er.textContent=errT(r);return}
 if(m==='forgot'){f.innerHTML=`<p class="sub">If an account uses that email, a link is on its way. Check your inbox and spam folder.</p><button type="button" class="btn w" data-a="acMode" data-v="in">Back to sign in</button>`;return}
 await clAfterLogin(r.d);if(m==='new')toast('Password changed. You are signed in')});
ACT.signOut=async()=>{if(AC.dirty)await clPush();await pushOff();await api('logout','POST');clSignedOut()};
ACT.dlData=async()=>{const r=await api('export');if(!r.ok)return toast(errT(r));
 const url=URL.createObjectURL(new Blob([JSON.stringify(r.d,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='tekkersclub-data.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),4000);toast('Your data was downloaded')};
ACT.delAcc=()=>{closeAll();setTimeout(()=>{sheet(`<h3>Delete account</h3><p class="sub">This deletes your account and the club saved online. The club on this device stays. Enter your password to confirm.</p><form class="acdel" novalidate><p class="acerr" role="alert"></p><label class="lbl">Password<input name="password" type="password" autocomplete="current-password"></label><button class="btn w dngb" type="submit">Delete my account</button></form>`).classList.add('acs')},330)};
document.addEventListener('submit',async e=>{const f=e.target.closest('.acdel');if(!f)return;e.preventDefault();const r=await api('delete','POST',{password:new FormData(f).get('password')});
 if(!r.ok){f.querySelector('.acerr').textContent=errT(r);return}clSignedOut()});
function acRow(){if(!AC.token)return`<div class="sgrp"><button class="srow2" data-a="account"><span><b>Sign in or create account</b><small>Save your club online and play on any device</small></span><i class="chev"></i></button></div>`;
 return`<div class="sgrp"><div class="srow2"><span><b>${esc((AC.user||{}).username||'Signed in')}</b><small class="acst">${clStatus()}</small></span></div><button class="srow2" data-a="signOut"><span><b>Sign out</b><small>${esc((AC.user||{}).email||'')}</small></span><i class="chev"></i></button><button class="srow2" data-a="dlData"><span><b>Download my data</b><small>Everything stored about your account, as a file</small></span><i class="chev"></i></button><button class="srow2" data-a="delAcc"><span><b>Delete account</b><small>Removes your account and online save</small></span><i class="chev"></i></button></div>`}
/* the match is 1.6 MB of bodies, faces and moves: fetched while you look around in the menus, so the first team sheet does not wait for it */
setTimeout(function pre(){if(M||rbWarm.on)return;const c=navigator.connection;if(c&&c.saveData)return;if(document.hidden||document.getElementById('gate')){setTimeout(pre,4000);return}mvLoad();rbWarm();if(matchMedia('(pointer:coarse)').matches)fanPack();else(new Image).src='/models/fans2.webp'},5000);
clBoot();
