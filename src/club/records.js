const recordTabs={g:'Goals',a:'Assists',apps:'Games',min:'Minutes',cs:'Clean sheets',sales:'Sales'};
let recordTab='g';
function careerRows(key){
 return Object.entries(S.career||{}).filter(([id,c])=>P[id]&&c[key]>0)
  .sort((a,b)=>b[1][key]-a[1][key]||a[1].apps-b[1].apps||a[0]-b[0])
}
function recordLink(){
 const top=careerRows('g')[0];
 return `<button class="cta" data-a="ctab" data-v="records"><span><small>${top?'Top scorer · '+esc(P[top[0]].last)+' · '+top[1].g+' goals':'Player stats & sales'}</small><b>Club records</b></span>${arrow}</button>`
}
function careerPanel(p){
 const c=S.career?.[p.id],stats=[['Games',c?.apps||0],['Minutes',fmt(c?.min||0)],['Avg rating',c?.apps?(c.ratings/10/c.apps).toFixed(1):'—'],['Goals',c?.g||0],['Assists',c?.a||0],p.pos==='GK'?['Clean sheets',c?.cs||0]:['Goals + assists',(c?.g||0)+(c?.a||0)]];
 const owned=S.owned[p.id],paid=S.costs?.[p.id];
 return `<h2 class="h">Club career <small>Seasons & Cups</small></h2>
 <div class="clubnums">${stats.map(([k,v])=>`<div><b>${v}</b><small>${k}</small></div>`).join('')}</div>
 ${owned?`<p class="sub">Bought for ${paid==null?'—':fmt(paid)} · Market value ${fmt(mv(saleCard(p.id)))} coins</p>`:''}`
}
const profitText=n=>n==null?'—':(n>0?'+':'')+fmt(n);
function clubRecords(){
 const k=recordTab,book=S.transfers,rows=careerRows(k),sales=k==='sales';
 const tabs=Object.entries(recordTabs).map(([v,label])=>`<button class="chip${v===k?' on':''}" data-a="recordTab" data-v="${v}">${label}</button>`).join('');
 const head=sales?`<p class="sub">Lifetime trading profit <b style="color:var(--gold)">${book?.priced?profitText(book.profit):'—'}</b> · After fees, only sales with a known purchase price. Latest 50 sales shown.</p>`:
 `<p class="sub">Seasons & Cups since 3.4 · Includes former players.${k==='cs'?' Keep a team shutout and play at least 60 minutes in goal.':''}</p>`;
 const body=sales?(book?.sales||[]).map(x=>{
  const p=P[x.id],date=new Date(x.at).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'2-digit'});
  return `<button class="ledger" data-a="career" data-v="${p.id}"><div><b>${esc(p.last)}</b><small>${date} · ${x.source==='quick'?'Quick sell':x.source==='scout'?'Scout':'Manager'}</small><small>Paid ${x.cost==null?'—':fmt(x.cost)} · Sold ${fmt(x.price)} · Net ${fmt(x.net)}</small></div><strong>${profitText(x.cost==null?null:x.net-x.cost)}<small>Profit</small></strong></button>`
 }).join(''):rows.map(([id,c],i)=>{
  const p=P[id];
  return `<button class="ledger" data-a="career" data-v="${id}"><span class="pf">${facePic(p)}</span><div><b>${esc(p.first[0])}. ${esc(p.last)}</b><small>${p.pos} · ${c.apps} games · ${(c.ratings/10/c.apps).toFixed(1)} avg${S.owned[id]?'':S.onMarket?.[id]?' · Listed':' · Former'}</small></div><strong>${fmt(c[k])}<small>${recordTabs[k]}</small></strong></button>`
 }).join('');
 return `<h2 class="h">Club records</h2><div class="chips" style="flex-wrap:wrap">${tabs}</div>${head}<div class="plist">${body||`<p class="note">${sales?'Your next sale will appear here.':'No records yet for '+recordTabs[k].toLowerCase()+'.'}</p>`}</div>`
}
ACT.recordTab=v=>{if(Object.hasOwn(recordTabs,v)){recordTab=v;go('club')}};
ACT.career=id=>{const p=P[id];sheet(`<h3>${esc(p.first)} ${esc(p.last)}</h3>${careerPanel(p)}<button class="btn2 w" data-a="close">Back to records</button>`)};
ACT.ctab=v=>{ctab=v;go('club')};
ACT.hubSbc=()=>{ctab='sbc';go('club')};
ACT.hubEvo=()=>{ctab='evo';go('club')};
