/* ---------- the server keeps coins, cards and packs; the game shows its copy ---------- */
const ONLINE=()=>!!(AC&&AC.token);
const EMSG={update_required:'Reload the game to update it',claim_first:'Claim your previous draft reward first',no_coins:'Not enough coins',locked:'That is still locked',done:'Already claimed',not_owned:'You no longer own that player',min_squad:'You need at least 11 players',slow_down:'Slow down a little and try again',limit:'Daily limit reached',requirements:'Requirements not met',offline:'No connection. Check your internet and try again',signed_out:'Sign in again to continue',owned:'Already in your club',no_pack:'That pack is gone',bad_day:'Prices changed. Refresh and try again'};
const eMsg=x=>EMSG[x.err]||'That did not work. Try again';
var ECV=0;async function econ(op,a={}){ECV++;const r=await api('econ','POST',Object.assign({op},a));ECV++;if(r.d&&r.d.w)applyW(r.d.w);if(!r.ok)return{ok:false,err:r.st===0?'offline':r.d.error,st:r.st,w:r.d&&r.d.w};return{ok:true,r:r.d.r}}
/* rewards and new cups are worked out from the results the server has, so queued results go first */
async function resultsIn(){if(!ONLINE()||!S.pq?.length)return true;await pqFlush();if(!S.pq?.length)return true;toast('Your last result is still being saved. Try again in a moment');return false}
function applyW(w){if(!w||!S)return;if(w.ls!==undefined)S.ls=w.ls;S.career=w.career||{};S.costs=w.costs||{};S.transfers=w.transfers||null;S.onMarket=w.onMarket||{};S.training=w.training||{};S.coins=w.coins;S.owned=w.owned;S.packs=w.packs.slice();const s=S.season;s.div=w.season.div;s.m=w.season.m;s.pts=w.season.pts;s.res=w.season.res.slice();s.best=w.season.best;s.titles=w.season.titles;S.lgDone=Object.assign(S.lgDone||{},w.lgDone);S.drafts=w.drafts||0;if(S.wk&&S.wk.pick&&w.wk&&w.wk.w===S.wk.w&&!w.wk.pick)S.wk.pick=0;if(S.wk&&S.wk.pick&&!w.wk)S.wk.pick=0;
 const sq=S.squad;if(!sq.xi||sq.xi.some(i=>i==null||!S.owned[i]))sq.xi=fitXI(sq.f,Object.keys(S.owned).map(Number));sq.bench=(sq.bench||[]).filter(i=>S.owned[i]&&!sq.xi.includes(i));
 try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toastStorage()}setCoins()}
let queueTask=null,queueTimer=0;
function pqFlush(){
 if(queueTask)return queueTask;
 if(!ONLINE()||!S.pq?.length)return Promise.resolve();
 clearTimeout(queueTimer);
 queueTask=drainMatches().finally(()=>{queueTask=null});
 return queueTask
}
async function drainMatches(){
 const session=AC;
 while(AC===session&&S.pq.length){
   const it=S.pq[0];
   if(it.mode==='none'){S.pq.shift();save();continue}
   if(!it.tx)it.tx=crypto.randomUUID();
   try{localStorage.setItem(KEY,JSON.stringify(S))}catch{toastStorage();return}
   const x=await econ('match',{mode:it.mode,w:it.w,tx:it.tx,minutes:it.minutes});
   if(session!==AC)return;
   if(!x.ok&&((x.st!==400&&x.st!==409)||x.err==='slow_down')){
     if(x.st!==401)queueTimer=setTimeout(pqFlush,x.st===429||x.err==='slow_down'?60000:30000);
     return
   }
   S.pq.shift();
   if(x.ok){it.xp=x.r.xp;it.ready=x.r.ready;it.reward=x.r.c;it.bonus=x.r.bonus;it.milestone=x.r.milestone}
   else{
     it.failed=x.err;
     S._failedMatches=[...(S._failedMatches||[]).slice(-19),it];
     toast('Match rejected: '+eMsg(x))
   }
   save()
 }
}
addEventListener('online',()=>pqFlush());
