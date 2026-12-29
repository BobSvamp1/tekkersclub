/* everyone runs to his new place */
function slotPosAll(){const m=new Map(),pt=$('#view .sq-c .pitch');if(!pt||!pt.getBoundingClientRect)return m;const o=pt.getBoundingClientRect();document.querySelectorAll('#view .sq-c .slot').forEach((e,i)=>{const id=S.squad.xi[i],r=e.getBoundingClientRect();if(id!=null)m.set(id,[r.left+r.width/2-o.left,r.top+r.height/2-o.top,e])});return m}
ACT.form=f=>{const was=slotPosAll();S.squad.xi=fitXI(f,S.squad.xi);S.squad.f=f;SELI=-1;save();go('squad');if(was.size&&!matchMotion.matches){/* the page itself stays put */const v=$('#view');for(const e of[v,...v.children])if(e.getAnimations)e.getAnimations().forEach(a=>a.cancel());v.classList.remove('fade','fr','fl');let k=0;for(const[id,[x,y,e]]of slotPosAll()){const a=was.get(id);if(e.animate)e.animate(a?[{translate:`${a[0]-x}px ${a[1]-y}px`},{translate:'0 0'}]:[{opacity:0},{opacity:1}],{duration:620,delay:k++*14,easing:'cubic-bezier(.3,.9,.3,1)',fill:'backwards'})}}const nf=$('#nform');if(nf)ACT.close()};
/* chemistry only (same rules as team()), cheap enough to try every candidate for a spot */
function chemCalc(xi,f){const sl=FORM[f],ps=xi.map(i=>i==null?null:P[i]),cc={},nc={},lc={};ps.forEach(p=>{if(!p)return;cc[p.club]=(cc[p.club]||0)+1;nc[p.nat]=(nc[p.nat]||0)+1;lc[p.lg]=(lc[p.lg]||0)+1});
 const ch=ps.map((p,i)=>!p||fit(p,sl[i].p)<1?0:Math.min(3,(cc[p.club]>=7?3:cc[p.club]>=4?2:cc[p.club]>=2?1:0)+(nc[p.nat]>=8?3:nc[p.nat]>=5?2:nc[p.nat]>=2?1:0)+(lc[p.lg]>=8?3:lc[p.lg]>=5?2:lc[p.lg]>=3?1:0)));
 return{ch,tot:ch.reduce((a,b)=>a+b,0)}}
const xiRating=xi=>{const v=xi.filter(x=>x!=null).map(id=>trained(P[id]).ovr);return v.length?Math.round(v.reduce((a,b)=>a+b,0)/v.length):0};
let slotSort='fit';
ACT.slotSort=v=>{slotSort=v;ACT.slot(SLOTI,1)};
let SLOTI=0;
function trainingState(p){
 const {xp,picks}=S.training?.[p.id]||{xp:0,picks:[]},level=picks.length,cap=potential(p);
 return {xp,level,cap,label:level>=cap?'Fully trained':xp>=100?Math.floor(xp/100)+' ready':xp+' / 100 XP'}
}
function trainingLink(p){
 if(!ONLINE())return '';
 const n=p?0:Object.keys(S.owned).filter(id=>S.training?.[id]?.xp>=100).length;
 return `<button class="cta" data-a="training" data-v="${p?.id??'all'}"><span><small>${p?esc(p.last):'Player development'}</small><b>Training · ${p?trainingState(p).label:n?n+' ready':'Squad XP'}</b></span>${arrow}</button>`
}
function trainingList(){
 const players=Object.keys(S.owned).map(id=>P[id]).filter(Boolean);
 players.sort((a,b)=>trainingState(b).xp-trainingState(a).xp||b.ovr-a.ovr);
 return `<h3>Training</h3><p class="sub">Earn XP in Seasons. A full match earns 15 XP, plus 3 for a 7.0 rating or 5 for 8.0 and above. Substitutes earn a share for minutes played.</p>
 <div class="plist">${players.map(p=>{
  const q=trained(p),t=trainingState(p);
  return `<button class="prow" data-a="training" data-v="${p.id}"><span class="rb t-${tier(p)}">${q.ovr}</span><span class="pf">${facePic(p)}</span><span class="pi"><b>${esc(p.last)}</b><small>${p.pos} · Potential ${Math.min(99,p.ovr+t.cap)}</small></span><b style="color:var(--${t.xp>=100?'acc':'mute'});font-size:12px">${t.label}</b></button>`
 }).join('')}</div>`
}
function trainingPanel(p){
 const t=trainingState(p),q=trained(p),max=t.level>=t.cap,ready=!max&&t.xp>=100,labels=p.pos==='GK'?GKK:SK;
 return `<h3>${esc(p.first)} ${esc(p.last)}</h3>
 <p class="sub">${p.pos} · ${q.ovr} OVR · Potential ${Math.min(99,p.ovr+t.cap)} · Level ${t.level}/${t.cap}</p>
 <div style="background:var(--bd);border-radius:8px;overflow:hidden;height:7px;margin:12px 0"><div style="background:var(--acc);height:100%;width:${max?100:Math.min(t.xp,100)}%"></div></div>
 <b style="color:var(--acc)">${t.label}${ready?' · '+t.xp+' XP':''}</b>
 <p class="sub">${max?'This player has reached his training limit.':(ready?'Choose a stat to spend 100 XP.':'Earn 100 XP in Seasons to train.')+' Each level adds '+(q.ovr<99?'1 OVR and ':'')+'up to 2 points to one stat. Choices are permanent.'}</p>
 <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:14px 0">${q.st.map((v,i)=>`<button class="btn2" data-a="train" data-v="${p.id}:${i}:${t.level}" ${ready&&v<99?'':'disabled'}>${labels[i]} ${v}${ready&&v<99?' → '+Math.min(99,v+2):''}</button>`).join('')}</div>
 <p class="sub">Boosts apply in Seasons and Cups. The buyer gets all training upgrades and unspent XP. Each level raises market value by 12% of the base price, up to 1,500 coins per level.</p>
 ${careerPanel(p)}<button class="btn2" data-a="training" data-v="all">All players</button>`
}
ACT.training=id=>{
 if(id!=='all'&&!S.owned[id])return;
 const html=id==='all'?trainingList():trainingPanel(P[id]);
 const panel=document.querySelector('#ov .sh.in .shp');
 if(panel){panel.innerHTML='<i class="grab"></i>'+html;panel.scrollTop=0}
 else sheet(html)
};
let trainingBusy=false;
ACT.train=async v=>{
 if(trainingBusy||!ONLINE())return;
 const [id,stat,level]=v.split(':').map(Number),session=AC;
 if(!S.owned[id]||trained(P[id]).st[stat]>=99)return;
 trainingBusy=true;
 try{
  const x=await econ('train',{id,stat,level});
  if(AC!==session)return;
  if(!x.ok)return toast(x.err==='not_ready'?'Check your latest XP before training.':eMsg(x));
  save();
  const open=document.querySelector('#ov .sh.in .shp [data-a="train"]');
  if(open&&open.dataset.v.split(':')[0]===String(id))ACT.training(String(id));
  if(cur==='squad')go('squad');
  toast(P[id].last+' · '+trained(P[id]).ovr+' OVR')
 }finally{trainingBusy=false}
};
ACT.slot=(i,re)=>{i=+i;SLOTI=i;const f=S.squad.f,pos=FORM[f][i].p,xi=S.squad.xi,base=chemCalc(xi,f),r0=xiRating(xi);
 /* what the eleven would look like with each candidate in this spot (a player already in the eleven swaps places) */
 const tryXI=id=>{const x=xi.slice(),j=x.indexOf(id);if(j>=0)[x[i],x[j]]=[x[j],x[i]];else x[i]=id;return x};
 const l=Object.keys(S.owned).map(Number).filter(id=>!listed(id)).map(id=>{const p=trained(P[id]),x=tryXI(id),c=chemCalc(x,f);return{p,ft:fit(p,pos),dc:c.tot-base.tot,my:c.ch[i],dr:xiRating(x)-r0}});
 l.sort(slotSort==='chem'?(a,b)=>b.dc-a.dc||b.p.ovr-a.p.ovr:slotSort==='ovr'?(a,b)=>b.p.ovr-a.p.ovr||b.dc-a.dc:(a,b)=>b.ft-a.ft||b.p.ovr-a.p.ovr);
 const sgn=v=>v>0?'+'+v:v<0?'−'+(-v):'±0',dots=n=>`<span class="cdx">${[0,1,2].map(k=>`<i class="${k<n?'on':''}"></i>`).join('')}</span>`;
 const html=`${trainingLink(P[xi[i]])}${focusHTML(P[xi[i]],i)}<h3>Choose your ${pos}</h3><p class="sub" style="margin:-4px 0 10px">Team chemistry now <b>${base.tot}/33</b>. The number on the right shows how it changes.</p>
 <div class="chips">${[['fit','Best fit'],['chem','Chemistry'],['ovr','Rating']].map(([k,n])=>`<button class="chip${slotSort===k?' on':''}" data-a="slotSort" data-v="${k}">${n}</button>`).join('')}</div>
 <div class="plist">${l.map(({p,ft,dc,my,dr})=>{const at=xi.indexOf(p.id),cur=at===i;return`<button class="prow${cur?' cur':''}" data-a="${cur?'close':xi[i]==null?'assign':'slotCmp'}" data-v="${i}:${p.id}"><span class="rb t-${tier(p)}">${p.ovr}</span><span class="pf">${facePic(p)}</span><span class="pi"><b>${esc(p.first[0])}. ${esc(p.last)}</b><small>${p.pos}${cur?' · <em class="cw">Current</em>':at>=0?' · <em class="cw">Swap</em>':''}${ft<1?` · <em class="cbad">${ft>=.9?'Similar':'Off pos'}</em>`:''} · ${esc(CLUBS[p.club].n)}</small></span>${flag(p.nat,'fl2')}<span class="cdl">${cur?dots(my):`<b class="${dc>0?'up':dc<0?'dn':''}">${sgn(dc)}</b>${dots(my)}`}</span></button>`}).join('')}</div>`;
 if(re===1){const sp=document.querySelector('#ov .sh.in .shp');if(sp){const st=sp.scrollTop;sp.innerHTML='<i class="grab"></i>'+html;sp.scrollTop=st;return}}
 sheet(html)};
/* FIFA-style comparison: the player in the spot against the one you're thinking of bringing in */
ACT.slotCmp=v=>{const[i,id]=v.split(':').map(Number),f=S.squad.f,pos=FORM[f][i].p,xi=S.squad.xi,a=trained(P[xi[i]]),b=trained(P[id]);if(!a)return ACT.assign(v);
 const x2=xi.slice(),j=x2.indexOf(id);if(j>=0)[x2[i],x2[j]]=[x2[j],x2[i]];else x2[i]=id;
 const c1=chemCalc(xi,f),c2=chemCalc(x2,f),r1=xiRating(xi),r2=xiRating(x2),gk=a.pos==='GK',same=(a.pos==='GK')===(b.pos==='GK'),L=gk?GKK:SK;
 const d=(n,o)=>n>o?`<em class="up">+${n-o}</em>`:n<o?`<em class="dn">−${o-n}</em>`:'<em>=</em>',dots=n=>`<span class="cdx">${[0,1,2].map(k=>`<i class="${k<n?'on':''}"></i>`).join('')}</span>`;
 const fitT=p=>{const ft=fit(p,pos);return ft===1?'':`<small class="cbad">${ft>=.9?'Similar position':'Out of position'}</small>`};
 sheet(`<h3>Compare · ${pos}</h3><div class="cmp">
  <div class="cmp-p"><small>In the team</small><div class="cmp-c">${card(a)}</div>${dots(c1.ch[i])}${fitT(a)}</div>
  <div class="cmp-vs">VS</div>
  <div class="cmp-p"><small>${j>=0?'Swaps places':'Coming in'}</small><div class="cmp-c">${card(b)}</div>${dots(c2.ch[i])}${fitT(b)}</div></div>
 <div class="cmp-rows">
  <div class="cmp-r big"><b>${a.ovr}</b><span>Rating</span><b>${b.ovr}</b>${d(b.ovr,a.ovr)}</div>
  ${same?L.map((k,n)=>{const va=a.st[n],vb=b.st[n],mx=Math.max(va,vb,1);return`<div class="cmp-r"><b>${va}</b><span>${k}<i class="cmp-bar"><s class="l"><u style="width:${va/mx*100}%"></u></s><s class="r${vb>va?' up':vb<va?' dn':''}"><u style="width:${vb/mx*100}%"></u></s></i></span><b>${vb}</b>${d(vb,va)}</div>`}).join(''):'<p class="note">Goalkeeper and outfield stats can\'t be compared.</p>'}
 </div>
 <div class="cmp-team"><div><small>Team rating</small><b>${r1} → ${r2}</b>${d(r2,r1)}</div><div><small>Team chemistry</small><b>${c1.tot} → ${c2.tot}</b>${d(c2.tot,c1.tot)}</div></div>
 <div class="two"><button class="btn2" data-a="close">Back</button><button class="btn" data-a="slotDo" data-v="${i}:${id}">${j>=0?'Swap them':'Bring him in'}</button></div>`)};
ACT.slotDo=v=>{closeAll();setTimeout(()=>ACT.assign(v),0)};
ACT.assign=v=>{const[i,id]=v.split(':').map(Number),xi=S.squad.xi,j=xi.indexOf(id);if(j>=0)[xi[i],xi[j]]=[xi[j],xi[i]];else{const bj=(S.squad.bench||[]).indexOf(id);if(bj>=0)S.squad.bench[bj]=xi[i];xi[i]=id}save();ACT.close();go('squad');
 [i,j].forEach(k=>{if(k>=0){const s=document.querySelectorAll('.slot')[k];if(s)s.classList.add('pop')}})};
ACT.filt=v=>{cf=v;go('club')};
