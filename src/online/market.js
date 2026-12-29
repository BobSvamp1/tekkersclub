/* ---------- real transfer market (online) ---------- */
var MK={list:null,mine:null,busy:0,failures:0,retryAt:0};
const marketError='<p class="note">Could not load the market.</p><button class="btn2" data-a="marketRetry">Retry</button>';
ACT.marketRetry=()=>mkLoad(true);
async function mkLoad(manual=false){
 if(!ONLINE()||MK.busy||(!manual&&Date.now()<MK.retryAt))return;
 MK.busy=1;const ev=ECV;
 try{
   const[a,b]=await Promise.all([api('market'),api('market/mine')]);
   if(a.ok)MK.list=a.d.list;
   if(b.ok){MK.mine=b.d;if(b.d.w&&ev===ECV)applyW(b.d.w)}
   MK.failures=a.ok&&b.ok?0:MK.failures+1;
   MK.retryAt=MK.failures?Date.now()+Math.min(120000,5000*2**(MK.failures-1)):0;
   if(cur==='store'&&(stab==='buy'||stab==='sell')&&!document.querySelector('#ov .sh.in'))keepScroll(()=>go('store'))
 }finally{MK.busy=0}
}
const mkFit=p=>(mf.g==='All'||MG[mf.g].includes(p.pos))&&(mf.t==='All'||(mf.t==='Special'?p.sp||p.tw!=null:!p.sp&&p.tw==null&&tier(p)===mf.t.toLowerCase()));
function mkChips(){const ch=(k,list)=>`<div class="chips">${list.map(x=>`<button class="chip${mf[k]===x[0]?' on':''}" data-a="mf" data-v="${k}:${x[0]}">${x[1]}</button>`).join('')}</div>`;
 return ch('g',[['All','All'],['GK','GK'],['DEF','DEF'],['MID','MID'],['ATT','ATT']])+ch('t',[['All','All'],['Bronze','Bronze'],['Silver','Silver'],['Gold','Gold'],['Special','Special']])+ch('s',[['price','Cheapest'],['ovr','Best rated']])}
const scoutPrice=p=>rnd(mv(p)*1.1);
/* managers' listings first; the scouts fill the list up to 40 players, so it is never empty and shrinks away as more people sell */
function mkBuyOnline(){if(!MK.list)mkLoad();const srt=(a,b)=>mf.s==='price'?a.price-b.price:(P[b.pid].b0+(b.training?.picks.length||0))-(P[a.pid].b0+(a.training?.picks.length||0))||a.price-b.price;
 const real=(MK.list||[]).filter(l=>!l.mine&&!S.onMarket?.[l.pid]&&P[l.pid]&&mkFit(offerCard(l))).sort(srt).slice(0,40);
 const have=new Set(real.map(l=>l.pid)),scouts=mktOffers().filter(o=>!have.has(o.p.id)).map(o=>({pid:o.p.id,price:scoutPrice(marketCard(o.p.id)),scout:1})).sort(srt).slice(0,Math.max(0,40-real.length));
 const row=l=>{const p=offerCard(l);return`<button class="prow mrow" data-a="${l.scout?'mView':'mkView'}" data-v="${l.scout?p.id:l.id}"><span class="rb t-${tier(p)}">${p.ovr}</span><span class="pf">${facePic(p)}</span><span class="pi"><b>${esc(p.first[0])}. ${esc(p.last)}</b><small>${l.scout?'<em class="sct">Scout</em> ':''}${p.pos}${l.training?.picks.length?' · +'+l.training.picks.length+' OVR':''} · ${l.scout?esc(CLUBS[p.club].n):'listed by '+esc(l.seller)}</small></span>${S.owned[p.id]?'<span class="tag mid">Owned</span>':trTag(p)}<span class="mpr${S.coins<l.price?' no':''}"><i class="cn"></i>${fmt(l.price)}</span></button>`};
 return`<p class="sub" style="margin-top:14px">Buy players listed by other managers. Players marked Scout are sold by the game's scouts, a little above market value.</p>${mkChips()}
 <div class="plist">${MK.list==null?(MK.failures?marketError:'<p class="note">Loading the market…</p>'):real.concat(scouts).map(row).join('')||'<p class="note">Nobody matches these filters right now.</p>'}</div>`}
ACT.mkView=id=>{const l=(MK.list||[]).find(x=>x.id===+id);if(!l)return toast('That listing is gone');const p=offerCard(l);
 sheet(`<div class="det"><div class="dcard tilt">${card(p,'shine')}</div><div class="dinfo"><h3>${esc(p.first)} ${esc(p.last)}</h3><p>${flag(p.nat,'fl2')} ${NATIONS[p.nat].n}</p><p>${esc(CLUBS[p.club].n)}</p><p>Value ${fmt(mv(p))} ${trTag(p)}</p><p>Listed by <b>${esc(l.seller)}</b></p></div></div>${transferInfo(p)}
 <div class="bars">${p.st.map((v,i)=>`<div class="bar"><span>${(p.pos==='GK'?GKK:SK)[i]}</span><i><s style="width:${v}%;background:${statCol(v)}"></s></i><b>${v}</b></div>`).join('')}</div>
 ${S.owned[p.id]?'<p class="note">You already have him in your club.</p>':`<button class="btn w${S.coins<l.price?' dis':''}" data-a="mkBuy" data-v="${l.id}">Buy now · <i class="cn"></i>${fmt(l.price)}</button>`}`)};
ACT.mkBuy=async v=>{const[id,ok]=String(v).split(':'),l=(MK.list||[]).find(x=>x.id===+id);if(!l)return;const p=offerCard(l);if(S.coins<l.price)return toast('Not enough coins');
 if(!ok)return buyAsk(p,l.price,'mkBuy',l.id,'coins',transferInfo(p)+`<p class="note">Sold by ${esc(l.seller)}. You will have ${fmt(S.coins-l.price)} coins left.</p>`);
 const r=await api('market/buy','POST',{id:l.id});if(r.d&&r.d.w)applyW(r.d.w);closeAll();
 if(!r.ok){toast(r.d.error==='gone'?'Too late, someone else bought him':r.d.error==='owned'?'Already in your club':errT(r));MK.list=null;return go('store')}
 MK.list=MK.list.filter(x=>x.id!==l.id);SFX.card(4);toast(`${p.last} joined your club`);go('store')};
function mkSellOnline(){if(!MK.mine)mkLoad();const m=MK.mine||{open:[],sold:[]};
 return`<p class="sub" style="margin-top:14px">List players for other managers to buy. Training and XP go to the buyer. Evolutions stay with you. Listed players count as duplicates in packs. If no manager buys him within an hour, the game's scouts may buy him when the price is close to his value. Listings end after 3 days, and a 5% fee is taken from every sale.</p>
 <button class="btn w" data-a="mPick">List a player</button>
 <h2 class="h">Listed <small>${m.open.length}/10</small></h2><div class="plist">${MK.mine==null?(MK.failures?marketError:'<p class="note">Loading…</p>'):m.open.map(l=>{const p=offerCard(l);const left=Math.max(0,l.at+3*864e5-Date.now());return`<div class="prow"><span class="rb t-${tier(p)}">${p.ovr}</span><span class="pf">${facePic(p)}</span><span class="pi"><b>${esc(p.last)}</b><small>${fmt(l.price)} · ends in ${left>864e5?Math.ceil(left/864e5)+' days':Math.ceil(left/36e5)+' h'}</small></span><span></span><button class="btn2 sm" data-a="mkCancel" data-v="${l.id}">Cancel</button></div>`}).join('')||'<p class="note">Nothing listed right now.</p>'}</div>
 ${m.sold.length?`<h2 class="h">Recently sold</h2><div class="plist">${m.sold.map(x=>{const p=offerCard(x);return`<div class="prow"><span class="rb t-${tier(p)}">${p.ovr}</span><span class="pf">${facePic(p)}</span><span class="pi"><b>${esc(p.last)}</b><small>${x.to?'Bought by '+esc(x.to):'Bought by a scout'} · you got ${fmt(x.net)}</small></span><span></span><span class="tag ok">Sold</span></div>`}).join('')}</div>`:''}`}
ACT.mkCancel=async id=>{const r=await api('market/cancel','POST',{id:+id});if(r.d&&r.d.w)applyW(r.d.w);if(!r.ok)toast('That listing has already ended');else toast('Listing cancelled. The player is back in your club');MK.mine=null;MK.list=null;go('store')};
async function mkListGo(){const p=P[LS.id],price=LS.price;const r=await api('market/list','POST',{pid:p.id,price,preview:LS.preview});if(r.d&&r.d.w)applyW(r.d.w);
 if(!r.ok){if(r.d.error==='refresh_training'){ACT.close();return toast('Training changed. Review the card before listing.')}if(r.d.error==='bad_price')return toast(`Pick a price between ${fmt(r.d.lo)} and ${fmt(r.d.hi)}`);return toast(r.d.error==='too_many'?'You can list up to 10 players':r.d.error==='min_squad'?'You need at least 11 players':errT(r))}
 LS=null;ACT.close();toast(p.last+' is on the market');stab='sell';MK.mine=null;MK.list=null;go('store')}
setInterval(()=>{if(ONLINE()&&cur==='store'&&(stab==='buy'||stab==='sell')&&document.visibilityState==='visible'&&!document.querySelector('#ov .sh.in')){mkLoad()}},40000);
