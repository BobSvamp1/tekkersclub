/* ---------- push notifications (when the game is closed) ---------- */
var PUSH={pending:false,on:false,checked:false};
function pushOK(){return 'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window}
function u8(s){s=s.replace(/-/g,'+').replace(/_/g,'/');const b=atob(s+'==='.slice((s.length+3)%4)),o=new Uint8Array(b.length);for(let i=0;i<b.length;i++)o[i]=b.charCodeAt(i);return o}
async function pushSub(){try{if(!pushOK())return null;const r=await navigator.serviceWorker.getRegistration();return r?await r.pushManager.getSubscription():null}catch(e){return null}}
async function pushCheck(){const sb=await pushSub();PUSH.on=!!(sb&&Notification.permission==='granted');PUSH.checked=true;return PUSH.on}
async function swReg(){if(!('serviceWorker' in navigator))return null;let reg=await navigator.serviceWorker.getRegistration();if(!reg)reg=await navigator.serviceWorker.register('/sw.js');
 return await Promise.race([navigator.serviceWorker.ready,new Promise(r=>setTimeout(()=>r(null),8000))])}
async function pushOn(){
 if(!pushOK()){if(isIOS()&&!isApp())return ACT.install();return toast('This browser cannot show notifications. Open tekkersclub.com in Chrome, Edge, Firefox or Safari')}
 let perm=Notification.permission;if(perm!=='granted')perm=await Notification.requestPermission();
 if(perm!=='granted'){toast(perm==='denied'?'Notifications are blocked for this site. Allow them in your browser or phone settings':'Notifications were not allowed');return false}
 if(PUSH.pending)return;PUSH.pending=true;let step='start';try{step='sw';const reg=await swReg();if(!reg)throw new Error('The notification service did not start. Reload the page and try again');
  step='key';const k=await api('push/key');if(!k.ok)throw new Error('Server: '+(k.d&&k.d.error||k.status||'no answer'));
  step='sub';let sb=await reg.pushManager.getSubscription();const key=u8(k.d.key);
  if(sb){const ok=sb.options&&sb.options.applicationServerKey&&new Uint8Array(sb.options.applicationServerKey).every((v,i)=>v===key[i]);if(!ok){await sb.unsubscribe();sb=null}}
  if(!sb)sb=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:key});
  step='save';const r=await api('push/sub','POST',sb.toJSON());if(!r.ok)throw new Error('Server: '+(r.d&&r.d.error||r.status||'no answer'));
  PUSH.on=true;S.pushAsk=1;save();toast('Notifications are on');return true}
 catch(e){toast(`Could not turn on notifications (${step}): ${String(e&&e.message||e).slice(0,90)}`);return false}finally{PUSH.pending=false}}
ACT.pushTest=async()=>{if(PUSH.pending)return;PUSH.pending=true;let r;try{r=await api('push/test','POST')}finally{PUSH.pending=false}if(!r.ok)return toast(r.d&&r.d.error==='slow_down'?'Too many tests. Wait a while':'Test failed: '+(r.d&&r.d.error||'no answer'));
 const st=(r.d.st||[]);toast(!r.d.n?'No device is signed up for notifications':st.every(x=>x>=200&&x<300)?'Test sent. It should arrive in a few seconds':'Push service answered '+st.join(', '))};
async function pushOff(){const sb=await pushSub();if(sb){try{await api('push/unsub','POST',{endpoint:sb.endpoint})}catch(e){}try{await sb.unsubscribe()}catch(e){}}PUSH.on=false}
/* after sign-in: a device that already allowed push is linked to the account that is now signed in */
async function pushRelink(){const sb=await pushSub();if(sb&&Notification.permission==='granted'&&AC.token){api('push/sub','POST',sb.toJSON());PUSH.on=true}}
function pushPitch(){if(PUSH.on||S.pushAsk)return'';const ios=isIOS()&&!isApp();if(!pushOK()&&!ios)return'';
 return`<div class="psh"><b>Get notified when the game is closed</b><p>${ios?'Add Tekkers Club to your home screen first, then turn on notifications there.':'Friend requests, league invites and sold players, straight to your phone.'}</p><div class="psh-b"><button class="btn sm" data-a="pushOn">${ios?'Show me how':'Turn on'}</button><button class="lnk" data-a="pushNo">Not now</button></div></div>`}
ACT.pushOn=async()=>{const ok=await pushOn();if(ok!==undefined&&$('.nts'))ntOpen()};
ACT.pushNo=()=>{S.pushAsk=1;save();if($('.nts'))ntOpen()};
ACT.pushT=async()=>{if(PUSH.on){await pushOff();toast('Notifications are off')}else await pushOn();const l=[...document.querySelectorAll('#ov .sh')].pop();if(l&&l.classList.contains('sets'))setOpen()};
function swMsg(e){const d=e.data||{};if(d.push&&AC.token)ntLoad();if(d.openNotes&&AC.token){/* the list covers the pitch */if(M&&!M.on)ACT.mpause();ACT.notes()}}
if('serviceWorker' in navigator)navigator.serviceWorker.addEventListener('message',swMsg);
