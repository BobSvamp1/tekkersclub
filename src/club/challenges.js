/* ---------- squad building challenges ---------- */
const SBCS=[
{id:'bu',n:'Bronze Upgrade',d:'Swap eleven spare bronze players for one silver player.',c:11,rep:1,lim:3,div:10,tier:'bronze',req:[],rw:{p:['upS']}},
{id:'su',n:'Silver Upgrade',d:'Swap eleven silver players for one gold player.',c:11,rep:1,lim:2,div:8,tier:'silver',req:[],rw:{p:['upG']}},
{id:'cl',n:'Club Loyalty',d:'Show some love for one club.',c:11,div:9,req:[['same','club',3],['avg',62]],rw:{c:1500}},
{id:'np',n:'National Pride',d:'Build an eleven around one nation.',c:11,div:7,req:[['same','nat',4],['avg',68]],rw:{p:['silver']}},
{id:'ll',n:'League Lords',d:'Dominate a single league.',c:11,div:6,req:[['same','lg',7],['avg',72]],rw:{p:['gold']}},
{id:'rs',n:'Rising Stars',d:'Eleven gold players for a Gold Pack.',c:11,rep:1,lim:1,div:5,req:[['avg',76]],rw:{p:['gold']}},
{id:'pp',n:'Prime Path',d:'An elite eleven, including a true star.',c:11,rep:1,lim:1,div:3,req:[['avg',83],['min',86,1]],rw:{p:['prime']}}];
const sbcLeft=ch=>{if(!ch.lim)return 1e9;const t=today();if(!S.sbcDay||S.sbcDay.d!==t)S.sbcDay={d:t,n:{}};return ch.lim-(S.sbcDay.n[ch.id]||0)};
const sbcOpenOk=ch=>(S.season.best||10)<=ch.div;
const FLD={club:'club',nat:'nation',lg:'league'};
const rwText=rw=>(rw.p||[]).map(k=>`<span class="rwp pk-${PACKS[k].art||k}">${PACKS[k].n}</span>`).join('')+(rw.c?`<span class="rwc"><i class="cn"></i>${fmt(rw.c)}</span>`:'');
const reqShort=ch=>[ch.c+' players',ch.tier?'all '+ch.tier:''].concat(ch.req.map(([k,a,b])=>k==='avg'?'avg rating '+a+'+':k==='same'?b+' from one '+FLD[a]:b+'× '+a+'+')).filter(Boolean).join(' · ');
function sbcList(){return`<p class="sub" style="margin-top:14px">Trade in players you don't need for rewards. Players in your starting XI are never used. More challenges unlock as you climb the divisions.</p><div class="sbcs">${SBCS.map(ch=>{const done=S.sbc[ch.id]||0,fin=!ch.rep&&done,lk=!sbcOpenOk(ch),left=sbcLeft(ch),out=ch.rep&&left<=0;
 const tag=lk?`<span class="tag bad">Division ${ch.div}</span>`:fin?'<span class="tag ok">Completed</span>':ch.rep?`<span class="tag ${out?'bad':'mid'}">${out?'Back tomorrow':left+' left today'}</span>`:'<span class="tag mid">One-time</span>';
 return`<button class="sbc${fin||lk||out?' done':''}" data-a="sbcOpen" data-v="${ch.id}"><div class="sbt"><b>${ch.n}</b>${tag}</div><small>${ch.d}</small><small class="rqs">${reqShort(ch)}</small><div class="sbr">${rwText(ch.rw)}${ch.rw.p&&ch.rw.p[0].startsWith('up')?`<small>${PACKS[ch.rw.p[0]].rng.join('–')} rated</small>`:''}</div></button>`}).join('')}</div>`}
let SB=null;
function sbcCheck(ch,sel){const ps=sel.map(i=>P[i]),out=[{t:`Exactly ${ch.c} players (now ${ps.length})`,ok:ps.length===ch.c}];
 if(ch.tier)out.push({t:`All players ${ch.tier}`,ok:ps.length>0&&ps.every(p=>tier(p)===ch.tier)});
 for(const[k,a,b]of ch.req){
  if(k==='avg'){const r=ps.length?Math.round(ps.reduce((s,p)=>s+p.ovr,0)/ps.length):0;out.push({t:`Average rating ${a}+ (now ${r||'–'})`,ok:ps.length===ch.c&&r>=a})}
  if(k==='same'){const m={};ps.forEach(p=>m[p[a]]=(m[p[a]]||0)+1);const mx=Math.max(0,...Object.values(m));out.push({t:`At least ${b} from the same ${FLD[a]} (now ${mx})`,ok:mx>=b})}
  if(k==='min'){const n=ps.filter(p=>p.ovr>=a).length;out.push({t:`At least ${b} player${b>1?'s':''} rated ${a}+ (now ${n})`,ok:n>=b})}}
 return out}
const sbcAvail=ch=>Object.keys(S.owned).map(Number).filter(i=>!S.squad.xi.includes(i)&&!listed(i)&&(!ch.tier||tier(P[i])===ch.tier)).map(i=>P[i]).sort((a,b)=>a.ovr-b.ovr);
function sbcRender(){const box=$('#sbx');if(!box||!SB)return;const{ch,sel}=SB,chk=sbcCheck(ch,sel),ok=chk.every(c=>c.ok),av=sbcAvail(ch),sp=box.closest('.shp'),st=sp.scrollTop;
 box.innerHTML=`<h3>${ch.n}</h3><div class="sbr">${rwText(ch.rw)}</div><ul class="rq">${chk.map(c=>`<li class="${c.ok?'y':''}">${c.t}</li>`).join('')}</ul>
 <div class="selr">${sel.length?sel.map(i=>{const p=P[i];return`<button class="selc" data-a="sbcT" data-v="${i}"><span class="rb t-${tier(p)}">${p.ovr}</span><small>${esc(p.last)}</small></button>`}).join(''):'<span class="emp">Tap players below, or use Auto-fill</span>'}</div>
 <div class="two"><button class="btn2" data-a="sbcAuto">Auto-fill</button><button class="btn${ok?'':' dis'}" data-a="sbcGo">Submit</button></div>
 <h4 class="rd">Available players (${av.length})</h4><div class="plist">${av.map(p=>{const on=sel.includes(p.id);return`<button class="prow${on?' cur':''}" data-a="sbcT" data-v="${p.id}"><span class="rb t-${tier(p)}">${p.ovr}</span><span class="pf">${facePic(p)}</span><span class="pi"><b>${esc(p.first[0])}. ${esc(p.last)}</b><small>${p.pos} · ${esc(CLUBS[p.club].n)} · ${LEAGUES[p.lg]}</small></span>${flag(p.nat,'fl2')}<span class="tag ${on?'ok':'mid'}">${on?'Added':'Add'}</span></button>`}).join('')||'<p class="note">No eligible players yet. Open some packs.</p>'}</div>`;
 sp.scrollTop=st}
ACT.sbcOpen=id=>{const ch=SBCS.find(c=>c.id===id);if(!sbcOpenOk(ch))return toast(`${ch.n} unlocks in Division ${ch.div}`);if(ch.rep&&sbcLeft(ch)<=0)return toast('Daily limit reached. Come back tomorrow');if(!ch.rep&&S.sbc[id])return toast('Already completed');SB={ch,sel:[]};sheet('<div id="sbx"></div>');sbcRender()};
ACT.sbcT=id=>{id=+id;const s=SB.sel,j=s.indexOf(id);if(j>=0)s.splice(j,1);else{if(s.length>=SB.ch.c)return toast(`This challenge takes ${SB.ch.c} players`);s.push(id)}sbcRender()};
ACT.sbcAuto=()=>{const ch=SB.ch,av=sbcAvail(ch),n=ch.c,same=ch.req.find(r=>r[0]==='same'),avg=ch.req.find(r=>r[0]==='avg'),mn=ch.req.find(r=>r[0]==='min'),cost=x=>x.reduce((a,i)=>a+P[i].ovr,0);
 const build=base=>{const rest=av.filter(p=>!base.includes(p.id)),need=n-base.length;if(need<0||rest.length<need)return null;const tgt=avg?(avg[1]-.5)*n:0,bs=cost(base);
  for(let k=0;k+need<=rest.length;k++){const w=rest.slice(k,k+need);if(bs+w.reduce((a,p)=>a+p.ovr,0)>=tgt)return base.concat(w.map(p=>p.id))}return null};
 let base=[];if(mn){const c=av.filter(p=>p.ovr>=mn[1]).slice(0,mn[2]);if(c.length<mn[2])return toast('Not enough suitable players');base=c.map(p=>p.id)}
 let best=null;
 if(same){const g={};av.forEach(p=>{if(!base.includes(p.id))(g[p[same[1]]]=g[p[same[1]]]||[]).push(p)});for(const k in g){if(g[k].length<same[2])continue;const r=build(base.concat(g[k].slice(0,same[2]).map(p=>p.id)));if(r&&(!best||cost(r)<cost(best)))best=r}}
 else best=build(base);
 if(!best)return toast('Not enough suitable players yet');SB.sel=best;sbcRender()};
ACT.sbcGo=async()=>{const{ch,sel}=SB;if(!sbcCheck(ch,sel).every(c=>c.ok))return toast('Requirements not met yet');
 if(ch.rep&&sbcLeft(ch)<=0)return toast('Daily limit reached');if(ONLINE()){const x=await econ('sbc',{id:ch.id,cards:sel});if(!x.ok)return toast(eMsg(x));S.sbc[ch.id]=(S.sbc[ch.id]||0)+1;if(ch.lim){sbcLeft(ch);S.sbcDay.n[ch.id]=(S.sbcDay.n[ch.id]||0)+1}save();ACT.close();SB=null;toast(ch.n+' completed!');const f=(x.r.p||[])[0];if(f){const i=S.packs.lastIndexOf(f);setTimeout(()=>ACT.openOwn(i),380)}else go('club');return}sel.forEach(i=>delete S.owned[i]);S.sbc[ch.id]=(S.sbc[ch.id]||0)+1;if(ch.lim){sbcLeft(ch);S.sbcDay.n[ch.id]=(S.sbcDay.n[ch.id]||0)+1}if(ch.rw.c)S.coins+=ch.rw.c;const ps=(ch.rw.p||[]).slice(),first=ps.shift();S.packs.push(...ps);save();setCoins();ACT.close();SB=null;
 toast(ch.n+' completed!');if(first)setTimeout(()=>openPack(first),380);else go('club')};
ACT.detail=id=>{const p=S.owned[id]?trained(P[+id]):P[+id],k=CLUBS[p.club],lb=p.pos==='GK'?GKK:SK,inxi=S.squad.xi.includes(p.id);
 sheet(`<div class="det"><div class="dcard tilt">${card(p,'shine')}</div><div class="dinfo"><h3>${esc(p.first)} ${esc(p.last)}</h3><p>${flag(p.nat,'fl2')} ${NATIONS[p.nat].n}</p><p><span style="width:18px;height:21px;display:inline-block">${crest(k)}</span> ${esc(k.n)}</p><p>${LEAGUES[k.lg]}</p><p>${p.pos} · ${p.tw!=null?'Team of the Week '+(p.tw+1):tier(p)[0].toUpperCase()+tier(p).slice(1)}</p><p>${p.pos==='GK'?'':xtra(p).sm+'★ skills · '}${xtra(p).wf}★ weak foot</p></div></div>${psChips(p)}
 <div class="bars">${p.st.map((v,i)=>`<div class="bar"><span>${lb[i]}</span><i><s style="width:${v}%;background:${statCol(v)}"></s></i><b>${v}</b></div>`).join('')}</div>
 ${S.owned[p.id]&&ONLINE()?careerPanel(p):''}${S.owned[p.id]?trainingLink(p):''}${detailActs(p)}`)};
ACT.qs=async(id,b)=>{if(b.disabled)return;if(!b.dataset.c){b.dataset.c=1;b.textContent='Tap again to confirm';b.classList.add('warn');return}
 const p=P[+id];if(Object.keys(S.owned).length<=11)return toast('You need at least 11 players');if(ONLINE()){const x=await econ('qs',{id:p.id});if(!x.ok)return toast(eMsg(x));ACT.close();toast('+'+fmt(x.r.c)+' coins');return go('club')}delete S.owned[p.id];S.coins+=val(p);save();setCoins();ACT.close();toast('+'+fmt(val(p))+' coins');go('club')};
