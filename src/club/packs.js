ACT.daily=async()=>{if(!dlyState().can||busy)return;let r;if(ONLINE()){const x=await econ('daily');if(!x.ok){ACT.close();return toast(x.err==='done'?'Already claimed today':eMsg(x))}r=x.r}
 else{const d=dlyDay(Date.now()),ls=S.ls||{d:-9,n:0};ls.n++;ls.d=d;S.ls=ls;const q=DLY[(ls.n-1)%7],ms=dlyMs(ls.n),pp=q.p.slice();if(ms)pp.push(ms);S.coins+=q.c;S.packs.push(...pp);r={c:q.c,p:pp,n:ls.n,day:(ls.n-1)%7+1,ms}}
 S.daily=today();save();setCoins();ACT.close();const k=r.p[0];S._dk=k;if(cur==='store')go('store');
 sheet(`<div class="dlr"><small class="dls">Day ${r.day}${r.n>1?` · ${r.n} days logged in`:''}</small><h3>${esc(PACKS[k].n)}</h3><div class="dlp">${packArt(k)}</div>${r.c?`<p class="dlc">+${fmt(r.c)} coins</p>`:''}${r.ms?`<div class="dlx"><div class="dmp">${packArt(r.ms)}</div><div><b>Milestone: ${r.n} days</b><small>${esc(PACKS[r.ms].n)} added to your packs</small></div></div>`:''}<button class="btn" data-a="dlyOpen">Open now</button><button class="btn ghost" data-a="close">Later</button></div>`)};
ACT.dlyOpen=()=>{const i=S.packs.lastIndexOf(S._dk);ACT.close();if(i>=0)ACT.openOwn(i)};
ACT.buy=v=>{const[k,ok]=String(v).split(':'),d=PACKS[k];if(!unl(k))return toast(`${d.n}s unlock in Division ${PUNL[k]}`);if(S.coins<d.price)return toast('Not enough coins yet');
 if(!ok)return sheet(`<div class="bask"><div class="bask-k">${packArt(k)}</div><div><small>Confirm purchase</small><h3>Buy a ${esc(d.n)}?</h3><p class="bask-p"><i class="cn"></i>${fmt(d.price)} coins</p><p class="note">${d.c} players. You will have ${fmt(S.coins-d.price)} coins left.</p></div></div>
 <div class="two"><button class="btn2" data-a="close">Cancel</button><button class="btn" data-a="buy" data-v="${k}:ok">Buy</button></div>`);
 if(busy||packPending)return;closeAll();if(ONLINE())return requestPack('buy',k);
 S.coins-=d.price;save();setCoins();openPack(k)};
let packPending=false;
ACT.openOwn=async i=>{
 if(busy||packPending)return;
 if(ONLINE()){if(S._pack)return resumePack();const k=S.packs[+i];if(k)return requestPack('open',k);return}
 const k=S.packs.splice(+i,1)[0];if(!k)return;save();openPack(k)
};
function resumePack(){if(S._pack&&!M&&!busy&&!packPending)return requestPack(S._pack.op,S._pack.k)}
async function requestPack(op,k){
 if(packPending||busy)return;
 packPending=true;
 const job=S._pack||{op,k,tx:crypto.randomUUID()};
 S._pack=job;
 try{
   try{localStorage.setItem(KEY,JSON.stringify(S))}catch{toastStorage();return}
   const x=await econ(job.op,{k:job.k,tx:job.tx});
   if(!x.ok){
     if(x.st===400||x.st===409){delete S._pack;save()}
     return toast(eMsg(x))
   }
   return openPack(job.k,x.r.cards)
 }finally{packPending=false}
}
ACT.enter=async i=>{i=+i;const u=CUPS[i],rt=myT().rating;if(rt<u.min||rt>u.max)return toast(rt<u.min?`Your squad needs rating ${u.min}+`:`Squad too strong · max rating ${u.max}`);if(S.coins<u.fee)return toast('Not enough coins for the entry fee');if(ONLINE()){if(!await resultsIn())return;let x=await econ('cupEnter',{i});const c=x.w&&x.w.cup;/* same cup, nothing played: it was paid and the answer got lost. Anything else is an old cup */if(x.err==='in_cup'&&!(c&&c.tier===i&&c.round===0)){await econ('cupQuit');x=await econ('cupEnter',{i})}if(!x.ok&&x.err!=='in_cup')return toast(eMsg(x))}else{S.coins-=u.fee;setCoins()}const cl=CLUBS.slice().sort(()=>R()-.5).slice(0,7);S.cup={tier:i,teams:[{me:1}].concat(cl.map(k=>aiTeam(k,u.t+Math.round(R()*6-3)))),round:0,res:[]};save();go('play')};
ACT.abandon=(v,b)=>{if(!b.dataset.c){b.dataset.c=1;b.textContent='Tap again to abandon';return}if(ONLINE())econ('cupQuit');S.cup=null;save();go('play')};
ACT.endcup=()=>{S.cup=null;save();go('play')};
ACT.friendly=()=>{const k=pick(CLUBS),opp=aiTeam(k,myT().rating+Math.round(R()*8-4));
 startMatch(me(),opp,{title:'Friendly',back:'home'},r=>({c:r.w===0?80:r.w===1?10:30,n:'Friendly reward',mode:'friendly'}))};
ACT.playcup=()=>{const c=S.cup,al=alive(c,c.round),oi=al[al.indexOf(0)^1],u=CUPS[c.tier];
 startMatch(me(),c.teams[oi],{keep:`cup ${c.tier} ${c.round}`,clubTraining:1,ko:1,title:u.n+' · '+RN[c.round],back:'play'},r=>{const out=[];
  for(let m=0;m<al.length/2;m++){const a=al[2*m],b=al[2*m+1];
   if(a===0||b===0)out.push({ga:r.ga,gb:r.gb,pen:r.pen,w:r.w===0?0:oi});
   else{const q=quick(c.teams[a],c.teams[b]);out.push({ga:q.g[0],gb:q.g[1],pen:q.pen,w:q.w===0?a:b})}}
  c.res[c.round]=out;let coins=0,n='';
  if(r.w===0){const rd=c.round;coins=Math.round(u.prize*BON[rd]);c.round++;n=RN[rd]+' won';
   if(c.round===3){c.done='won';if(u.pk&&!ONLINE())S.packs.push(u.pk);S.trophies++;M.fan={col:u.col,kicker:u.n,title:'Champions!',html:`<div class="fbadge" style="--c:${u.col}">${trophy()}</div>`,sub:`+${fmt(coins)} coins${u.pk?' and a '+PACKS[u.pk].n:''}`};n='Champions!'+(u.pk?` A ${PACKS[u.pk].n} is waiting in the Store.`:'')}}
  else{c.done='lost';n='Knocked out of the cup'}
  return{c:coins,n,mode:'cup'}})};
function aiTeam(k,t){const f=pick(Object.keys(FORM)),used=new Set();
 const xi=FORM[f].map(sl=>{let b=null,bv=1e9;for(const p of P){if(used.has(p.id)||p.tw!=null)continue;const v=Math.abs(p.ovr-t)+(p.pos===sl.p?0:NEAR[sl.p].includes(p.pos)?6:40)+R()*4;if(v<bv){bv=v;b=p}}used.add(b.id);return b.id});
 return{name:k.n,ab:k.ab,c1:k.c1,c2:k.c2,sh:'shield',em:emKey(k.n),f,xi,rating:team(xi,f,1).rating,tac:{m:'bal',s:'bal'}}}

document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;if(performance.now()-suppress<450&&!b.closest('.peek')||b.closest('.sh.bye'))return;if(b.dataset.a!=='snd')SFX.tap();const f=ACT[b.dataset.a];if(f)f(b.dataset.v,b)});

/* ---------- packs ---------- */
function roll(k){const d=PACKS[k],out=[],used=new Set();
 for(let i=0;i<d.c;i++){const tg=TIERS[wi(d.w)];let pool=i===0&&d.min?P.filter(p=>p.ovr>=d.min&&!p.sp&&p.tw==null):P.filter(p=>grp(p)===tg);
  if(d.rng)pool=pool.filter(p=>p.ovr>=d.rng[0]&&p.ovr<=d.rng[1]);pool=pool.filter(p=>!used.has(p.id));const p=pool[wi(pool.map(p=>p.sp?Math.pow(.75,p.ovr-88)*(p.ovr>=92?.3:1):p.ovr>=75?Math.pow(.72,p.ovr-75):1))];used.add(p.id);out.push(p.id)}
 return out.sort((a,b)=>(P[b].tw!=null)-(P[a].tw!=null)||P[b].sp-P[a].sp||P[b].ovr-P[a].ovr)}
