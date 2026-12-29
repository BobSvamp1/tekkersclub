/* ---------- transfer market ---------- */
const dayNo=()=>{const d=new Date();return Math.floor((d.getTime()-d.getTimezoneOffset()*6e4)/864e5)};
const DEM={ST:1.25,LW:1.2,RW:1.2,CAM:1.15,CM:1.05,CDM:1,LM:1,RM:1,CB:1,LB:.9,RB:.9,GK:.8};
const rnd=v=>v<1000?Math.round(v/10)*10:v<10000?Math.round(v/50)*50:v<100000?Math.round(v/250)*250:Math.round(v/1000)*1000;
function baseMV(p){const o=p.ovr,v=p.sp?(o>=92?900000*Math.pow(1.3,o-92):200000*Math.pow(1.35,o-88)):o>=75?1200*Math.pow(1.28,o-75):o>=65?260+(o-65)*80:80+(o-50)*12;return v*DEM[p.pos]*(p.evo?1.15:1)*(p.tw!=null?2.2:1)}
const dn=(id,d)=>(hsh(id*31+d*7919)%1000)/1000;
const mv=(p,d=dayNo())=>{
 const base=rnd(baseMV(p.marketBase||p)*(.88+.24*(dn(p.id,d)+dn(p.id,d-1)+dn(p.id,d-2))/3));
 return rnd(base+Math.min(1500,base*.12)*(p.marketTraining?.picks.length||0))
};
// Build a transferable view from the catalog. Club Evolutions never enter scout prices or listings.
function marketCard(id,t){
 const p=P[id],base={...p,ovr:p.b0,st:p.s0,evo:0};
 return {...trained(base,{[id]:t}),marketBase:base,marketTraining:t}
}
const saleCard=id=>ONLINE()?marketCard(id,S.training?.[id]):P[id];
const offerCard=l=>marketCard(l.pid,l.training);
function transferInfo(p){
 const t=p.marketTraining;
 if(!t||(!t.picks.length&&!t.xp))return '';
 const gain=mv(p)-mv(p.marketBase);
 return `<p class="sub" style="color:var(--acc)">Training included · Level ${t.picks.length} · ${t.xp} XP${gain?' · +'+fmt(gain)+' value':''}</p>`
}
const trend=p=>{const a=mv(p),b=mv(p,dayNo()-1);return Math.round((a-b)/b*100)};
const trTag=p=>{const t=trend(p);return`<span class="trd ${t>=0?'up':'dn'}">${t>=0?'▲':'▼'}${Math.abs(t)}%</span>`};
const expT=(price,p)=>{const r=price/mv(p);return r>1.15?Infinity:120000*Math.pow(r/.8,14)*(p.sp?2.5:1)};
const fmtT=ms=>ms===Infinity?'unlikely to sell at this price':ms<9e4?'about a minute':ms<36e5?'about '+Math.round(ms/6e4)+' min':'about '+(ms/36e5).toFixed(1)+' h';
const listed=id=>S.mkt.list.some(l=>l.id===id);
const AVAIL={totw:8,bronze:70,silver:60,gold:45,prime:14,mythic:7};
const PUNL={bronze:10,silver:10,gold:10,prime:10} // every pack can be bought from the start; the price is the only gate;
const unl=k=>(S.season.best||10)<=PUNL[k];
let mf={g:'All',t:'All',s:'price'},stab='packs',LS=null;
const MG={GK:['GK'],DEF:['CB','LB','RB'],MID:['CDM','CM','CAM','LM','RM'],ATT:['LW','RW','ST']};
const offerPrice=(p,d=dayNo())=>rnd(mv(p,d)*(1+((hsh(p.id*13+d*31337)%21)-5)/100));
function mktOffers(){const d=dayNo();return P.filter(p=>!S.owned[p.id]&&!S.onMarket?.[p.id]&&hsh(p.id*7+d*104729)%100<(p.tw===WK?35:AVAIL[tier(p)])&&(mf.g==='All'||MG[mf.g].includes(p.pos))&&(mf.t==='All'||(mf.t==='Special'?p.sp||p.tw!=null:!p.sp&&p.tw==null&&tier(p)===mf.t.toLowerCase())))
 .map(p=>({p,price:offerPrice(p,d)})).sort((a,b)=>mf.s==='price'?a.price-b.price:b.p.ovr-a.p.ovr||a.price-b.price).slice(0,40)}
const segS=()=>`<div class="seg"><button class="${stab==='packs'?'on':''}" data-a="stab" data-v="packs">Packs</button><button class="${stab==='buy'?'on':''}" data-a="stab" data-v="buy">Buy</button><button class="${stab==='sell'?'on':''}" data-a="stab" data-v="sell">Sell${(ONLINE()?(MK.mine?MK.mine.open.length:0):S.mkt.list.length)?' ('+(ONLINE()?MK.mine.open.length:S.mkt.list.length)+')':''}</button></div>`;
ACT.stab=v=>{stab=v;if(ONLINE()&&v!=='packs'){mkLoad()}go('store')};ACT.mktGo=()=>{stab='buy';go('store')};
ACT.mf=v=>{const[k,x]=v.split(':');mf[k]=x;go('store')};
function mktBuyHTML(){const o=mktOffers(),ch=(k,list)=>`<div class="chips">${list.map(x=>`<button class="chip${mf[k]===x[0]?' on':''}" data-a="mf" data-v="${k}:${x[0]}">${x[1]}</button>`).join('')}</div>`;
 return`<p class="sub" style="margin-top:14px">New players are listed every day and prices move daily. Buy low, sell high.</p>${ch('g',[['All','All'],['GK','GK'],['DEF','DEF'],['MID','MID'],['ATT','ATT']])}${ch('t',[['All','All'],['Bronze','Bronze'],['Silver','Silver'],['Gold','Gold'],['Special','Special']])}${ch('s',[['price','Cheapest'],['ovr','Best rated']])}
 <div class="plist">${o.map(({p,price})=>`<button class="prow mrow" data-a="mView" data-v="${p.id}"><span class="rb t-${tier(p)}">${p.ovr}</span><span class="pf">${facePic(p)}</span><span class="pi"><b>${esc(p.first[0])}. ${esc(p.last)}</b><small>${p.pos} · ${esc(CLUBS[p.club].n)}</small></span>${trTag(p)}<span class="mpr${S.coins<price?' no':''}"><i class="cn"></i>${fmt(price)}</span></button>`).join('')||'<p class="note">Nothing today. Check back tomorrow.</p>'}</div>`}
ACT.mView=id=>{const p=ONLINE()?marketCard(+id):P[+id],price=ONLINE()?scoutPrice(p):offerPrice(p);sheet(`<div class="det"><div class="dcard tilt">${card(p,'shine')}</div><div class="dinfo"><h3>${esc(p.first)} ${esc(p.last)}</h3><p>${flag(p.nat,'fl2')} ${NATIONS[p.nat].n}</p><p>${esc(CLUBS[p.club].n)}</p><p>${LEAGUES[CLUBS[p.club].lg]}</p><p>Value ${fmt(mv(p))} ${trTag(p)}</p>${ONLINE()?'<p>Sold by the <em class="sct">Scout</em></p>':''}</div></div>
 <div class="bars">${p.st.map((v,i)=>`<div class="bar"><span>${(p.pos==='GK'?GKK:SK)[i]}</span><i><s style="width:${v}%;background:${statCol(v)}"></s></i><b>${v}</b></div>`).join('')}</div>
 <button class="btn w${S.coins<price?' dis':''}" data-a="mBuy" data-v="${p.id}">Buy now · <i class="cn"></i>${fmt(price)}</button>`)};
/* every player purchase asks first: it is easy to tap a row by mistake */
function buyAsk(p,price,act,v,coinTxt,extra){sheet(`<div class="bask"><div class="bask-c">${card(p)}</div><div><small>Confirm purchase</small><h3>Buy ${esc(p.first[0])}. ${esc(p.last)}?</h3><p class="bask-p"><i class="cn"></i>${fmt(price)} ${coinTxt||'coins'}</p>${extra||''}</div></div>
 <div class="two"><button class="btn2" data-a="close">Cancel</button><button class="btn" data-a="${act}" data-v="${v}:ok">Buy</button></div>`)}
ACT.mBuy=async v=>{const[id,ok]=String(v).split(':'),p=ONLINE()?marketCard(+id):P[+id],price=ONLINE()?scoutPrice(p):offerPrice(p);if(!ok&&!S.owned[p.id]&&S.coins>=price)return buyAsk(p,price,'mBuy',p.id,'coins',`<p class="note">You will have ${fmt(S.coins-price)} coins left.</p>`);if(S.owned[p.id])return toast('Already in your club');if(S.coins<price)return toast('Not enough coins');if(ONLINE()){const x=await econ('aiBuy',{id:p.id,d:dayNo()});if(!x.ok)return toast(eMsg(x))}else{S.coins-=price;S.owned[p.id]=1;save();setCoins()}closeAll();SFX.card(4);toast(`${p.last} joined your club`);go('store')};
function mktSellHTML(){return`<p class="sub" style="margin-top:14px">List players for coins. Near the market value they sell fast. Ask too much and nobody bites. A 5% fee is taken from every sale.</p>
 <button class="btn w" data-a="mPick">List a player</button>
 <h2 class="h">Listed <small>${S.mkt.list.length}/10</small></h2><div class="plist">${S.mkt.list.map(l=>{const p=P[l.id];return`<div class="prow"><span class="rb t-${tier(p)}">${p.ovr}</span><span class="pf">${facePic(p)}</span><span class="pi"><b>${esc(p.last)}</b><small>${fmt(l.price)} · ${fmtT(expT(l.price,p))}</small></span><span></span><button class="btn2 sm" data-a="mCancel" data-v="${p.id}">Cancel</button></div>`}).join('')||'<p class="note">Nothing listed right now.</p>'}</div>
 ${S.mkt.sold.length?`<h2 class="h">Recently sold</h2><div class="plist">${S.mkt.sold.map(x=>{const p=P[x.id];return`<div class="prow"><span class="rb t-${tier(p)}">${p.ovr}</span><span class="pf">${facePic(p)}</span><span class="pi"><b>${esc(p.last)}</b><small>Sold for ${fmt(x.price)} · you got ${fmt(x.net)}</small></span><span></span><span class="tag ok">Sold</span></div>`}).join('')}</div>`:''}`}
ACT.mPick=()=>{const l=Object.keys(S.owned).map(Number).map(saleCard).filter(p=>!S.squad.xi.includes(p.id)&&!listed(p.id)&&!evoOf(p.id)).sort((a,b)=>b.ovr-a.ovr);
 sheet(`<h3>List a player</h3><p class="sub">Starting XI players and players in an Evolution can't be listed.${ONLINE()?' Other managers and the scouts can buy the players you list.':''}</p><div class="plist">${l.map(p=>`<button class="prow" data-a="mList" data-v="${p.id}"><span class="rb t-${tier(p)}">${p.ovr}</span><span class="pf">${facePic(p)}</span><span class="pi"><b>${esc(p.first[0])}. ${esc(p.last)}</b><small>${p.pos} · value ${fmt(mv(p))}</small></span><span></span><span class="tag mid">List</span></button>`).join('')||'<p class="note">No players free to list.</p>'}</div>`)};
ACT.mList=id=>{const p=saleCard(+id);if(S.squad.xi.includes(p.id))return toast('Take him out of your starting XI first');if(!ONLINE()&&S.mkt.list.length>=10)return toast('You can list up to 10 players');document.querySelectorAll('#ov .sh').forEach(x=>x.remove());LS={id:p.id,price:mv(p),preview:JSON.stringify(p.marketTraining||null)};sheet('<div id="lsx"></div>');lsRender()};
function lsRender(){const b=$('#lsx');if(!b||!LS)return;const p=saleCard(LS.id),m=mv(p),r=LS.price/m,e=expT(LS.price,p);
 b.innerHTML=`<h3>List ${esc(p.last)}</h3>${transferInfo(p)}${P[p.id].evo?'<p class="sub">Evolution boosts stay with your club.</p>':''}<div class="lsr"><div class="lsc">${card(p)}</div><div><small>Market value ${trTag(p)}</small><b><i class="cn"></i>${fmt(m)}</b><small>Your price</small><b class="lsp ${r>1.15?'hi':r<.95?'lo':''}"><i class="cn"></i>${fmt(LS.price)}</b><small>You get ${fmt(Math.round(LS.price*.95))} after the fee</small><small class="${e===Infinity?'bad':''}">Expected to sell: ${fmtT(e)}</small></div></div>
 <div class="pstep">${[-10,-2,2,10].map(x=>`<button class="btn2 sm" data-a="lsAdj" data-v="${x}">${x>0?'+':''}${x}%</button>`).join('')}</div>
 <div class="pstep three">${[['.9','Quick sale'],['1','Fair price'],['1.15','Greedy']].map(([f,l])=>`<button class="chip" data-a="lsSet" data-v="${f}">${l}</button>`).join('')}</div>
 <button class="btn w" data-a="lsGo" style="margin-top:14px">List for ${fmt(LS.price)}</button>`}
/* rounding to price steps can swallow a small change (2% of 1,100 rounds back to 1,100), so always move at least one step */
const pStep=v=>v<1000?10:v<10000?50:v<100000?250:1000;
ACT.lsAdj=v=>{v=+v;const o=LS.price;let n=rnd(o*(1+v/100));if(n===o)n=v>0?o+pStep(o):o-pStep(o-1);LS.price=Math.max(50,rnd(n));lsRender()};
ACT.lsSet=v=>{LS.price=rnd(mv(saleCard(LS.id))*+v);lsRender()};
ACT.lsGo=()=>{if(!LS)return;if(ONLINE())return mkListGo();const p=P[LS.id];S.mkt.list.push({id:LS.id,price:LS.price,t:Date.now()});LS=null;save();ACT.close();toast(p.last+' is on the market');stab='sell';go('store')};
ACT.mCancel=id=>{S.mkt.list=S.mkt.list.filter(l=>l.id!==+id);save();document.querySelectorAll('#ov .sh').forEach(x=>x.remove());toast('Listing cancelled');go(cur)};
function mktTick(){if(ONLINE()||!S.mkt||!S.mkt.list.length)return;const now=Date.now(),sold=[];
 S.mkt.list=S.mkt.list.filter(l=>{const p=P[l.id],e=expT(l.price,p),dt=now-(l.chk||l.t);l.chk=now;if(e!==Infinity&&R()<1-Math.exp(-dt/e)){sold.push(l);return false}return true});
 if(!sold.length){save();return}
 sold.forEach(l=>{delete S.owned[l.id];const net=Math.round(l.price*.95);S.coins+=net;S.mkt.sold.unshift({id:l.id,price:l.price,net,t:now})});S.mkt.sold=S.mkt.sold.slice(0,15);save();setCoins();
 toast(sold.length===1?`${P[sold[0].id].last} sold for ${fmt(sold[0].price)}`:`${sold.length} players sold`);if(cur==='store'&&!document.querySelector('#ov .sh'))go('store')}
setInterval(mktTick,5000);
function detailActs(p){p=saleCard(p.id);const inxi=S.squad.xi.includes(p.id),l=S.mkt.list.find(x=>x.id===p.id),h=`<div class="mvb"><span>Market value</span><b><i class="cn"></i>${fmt(mv(p))}</b>${trTag(p)}</div>`;
 if(l)return h+`<p class="sub" style="text-align:center">Listed for ${fmt(l.price)} · ${fmtT(expT(l.price,p))}</p><button class="btn2 w" data-a="mCancel" data-v="${p.id}">Cancel listing</button>`;
 if(inxi)return h+`<button class="btn2 w" disabled>In your starting XI</button>`;
 if(evoOf(p.id))return h+`<button class="btn2 w" disabled>Busy with an Evolution</button>`;
 return h+`<div class="two"><button class="btn" data-a="mList" data-v="${p.id}">List on market</button><button class="btn2" data-a="qs" data-v="${p.id}">Quick sell ${fmt(val(p))}</button></div>`}
