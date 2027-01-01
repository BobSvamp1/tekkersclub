/* ---------- tactics, bench and half-time ---------- */
const MENT={def:{n:'Defensive',d:'Sit deep and stay compact.'},bal:{n:'Balanced',d:'A bit of both.'},att:{n:'Attacking',d:'Push forward, leave space behind.'}};
const STY={bal:{n:'Balanced',d:'No set plan.'},counter:{n:'Counter',d:'Quick breaks. Needs pace up front.'},wing:{n:'Wing play',d:'Attack the flanks. Needs quick wingers.'},poss:{n:'Possession',d:'Keep the ball. Needs passers in midfield.'},long:{n:'Long ball',d:'Go direct. Needs strong strikers.'}};
function styleFit(ps,sl,k,rating){const av=(pos,si)=>{const v=ps.map((p,i)=>p&&pos.includes(sl[i].p)&&p.pos!=='GK'?p.st[si]:null).filter(x=>x!=null);return v.length?v.reduce((a,b)=>a+b,0)/v.length:null};
 let v=null;if(k==='counter')v=av(['ST','LW','RW','CAM'],0);else if(k==='wing'){const a=av(['LW','RW','LM','RM'],0),b=av(['LW','RW','LM','RM'],3);v=a==null?rating-12:(a+b)/2}else if(k==='poss')v=av(['CM','CDM','CAM'],2);else if(k==='long')v=av(['ST'],5)??av(['ST','CAM','LW','RW'],5);
 return v==null?0:clamp((v-rating-2)/70,-.12,.12)}
function applyTac(T,ps,sl,tac){if(!tac)return T;const m=tac.m||'bal',s=tac.s||'bal';
 if(m==='att'){T.att*=1.08;T.fin*=1.03;T.def*=.95}else if(m==='def'){T.att*=.93;T.fin*=.97;T.def*=1.06}
 const f=s==='bal'?0:styleFit(ps,sl,s,T.rating);T.fit=f;
 if(s==='counter'){T.att*=1+f*1.8;T.mid*=.985}else if(s==='wing'){T.att*=1+f*1.65;T.mid*=.99}else if(s==='poss'){T.mid*=1+f*1.65;T.att*=.99}else if(s==='long'){T.att*=1+f*1.5;T.fin*=1+f*.6;T.mid*=.975}
 T.tac={m,s};return T}
const tacFits=(xi,f)=>{const sl=FORM[f],ps=xi.map(i=>i==null?null:P[i]),r=team(xi,f).rating,o={};for(const k in STY)o[k]=k==='bal'?0:styleFit(ps,sl,k,r);return o};
function benchClean(){const b=(S.squad.bench||[]).slice(0,7);while(b.length<7)b.push(null);const seen=new Set();S.squad.bench=b.map(id=>id!=null&&S.owned[id]&&!S.squad.xi.includes(id)&&!listed(id)&&!seen.has(id)?(seen.add(id),id):null)}
const keepScroll=fn=>{const v=$('#view'),st=v.scrollTop;fn();v.classList.remove('fade');v.scrollTop=st};
const tacRe=()=>{const b=$('#ntac');if(b)b.innerHTML=tacHTML()};
ACT.tm=v=>{S.tac.m=v;save();keepScroll(()=>go('squad'));tacRe()};
ACT.ts=v=>{S.tac.s=v;save();keepScroll(()=>go('squad'));tacRe()};
function tacHTML(){const t=S.tac;
 return`<h2 class="h">Tactics</h2><div class="tacp"><small>Mentality</small><div class="chips wrap">${Object.entries(MENT).map(([k,v])=>`<button class="chip${t.m===k?' on':''}" data-a="tm" data-v="${k}">${v.n}</button>`).join('')}</div><p class="tdesc">${MENT[t.m].d}</p>
 <small>Style</small><div class="tstyles">${Object.entries(STY).map(([k,v])=>{return`<button class="tsty2${t.s===k?' on':''}" data-a="ts" data-v="${k}"><b>${v.n}</b><span>${{bal:'No set plan',counter:'Pace up front',wing:'Quick wingers',poss:'Passers',long:'Strong strikers'}[k]}</span></button>`}).join('')}</div></div>`}
function benchHTML(){benchClean();const b=S.squad.bench,n=b.filter(x=>x!=null).length;
 return`<h2 class="h">Bench <small>${n}/7</small></h2><div class="bench">${b.map((id,i)=>`<button class="bslot" data-a="bslot" data-v="${i}">${id==null?'<div class="mini empty"><b>+</b><span>SUB</span></div>':mini(trained(P[id]),0)}</button>`).join('')}</div>`}
ACT.bslot=i=>{i=+i;const b=S.squad.bench,cur=b[i],l=Object.keys(S.owned).map(Number).filter(id=>!S.squad.xi.includes(id)&&!listed(id)).map(id=>trained(P[id])).sort((a,c)=>c.ovr-a.ovr);
 sheet(`<h3>Substitute ${i+1}</h3>${cur!=null?`<button class="btn2 w" data-a="bset" data-v="${i}:-1" style="margin-bottom:10px">Clear this spot</button>`:''}<div class="plist">${l.map(p=>{const at=b.indexOf(p.id);return`<button class="prow${at===i?' cur':''}" data-a="bset" data-v="${i}:${p.id}"><span class="rb t-${tier(p)}">${p.ovr}</span><span class="pf">${facePic(p)}</span><span class="pi"><b>${esc(p.first[0])}. ${esc(p.last)}</b><small>${p.pos} · ${esc(CLUBS[p.club].n)}</small></span>${flag(p.nat,'fl2')}<span class="tag ${at===i?'mid':at>=0?'mid':'ok'}">${at===i?'Current':at>=0?'Swap':'Add'}</span></button>`}).join('')||'<p class="note">No spare players. Try the market.</p>'}</div>`)};
ACT.bset=v=>{const[i,id]=v.split(':').map(Number),b=S.squad.bench;if(id<0)b[i]=null;else{const j=b.indexOf(id);if(j>=0)[b[i],b[j]]=[b[j],b[i]];else b[i]=id}save();ACT.close();keepScroll(()=>go('squad'))};
/* half time */
/* match state: tactics vs tactics, cards, knocks, AI decisions */
const CW={CB:1.5,CDM:1.6,LB:1.3,RB:1.3,CM:1.1,LM:.9,RM:.9,CAM:.7,LW:.6,RW:.6,ST:.7,GK:0};
const tacName=t=>t.s==='bal'&&t.m==='bal'?'Balanced':t.s==='bal'?MENT[t.m].n:t.m==='bal'?STY[t.s].n:`${STY[t.s].n} · ${MENT[t.m].n}`;
function avgSt(T,f,poss,si){const sl=FORM[f],v=T.ps.map((p,i)=>p&&poss.includes(sl[i].p)?p.st[si]:null).filter(x=>x!=null);return v.length?v.reduce((a,b)=>a+b,0)/v.length:null}
function vsTac(T,O,fT,fO){const t=T.tac||{m:'bal',s:'bal'},o=O.tac||{m:'bal',s:'bal'};let a=1,m=1,d=1;
 if(t.s==='counter'){a*=o.m==='att'?1.08:o.m==='def'?.94:1;if(o.s==='poss')a*=1.03}
 if(t.s==='poss'){if(o.m==='def'){m*=1.03;a*=1.04}if(o.s==='counter')d*=.97}
 if(t.s==='wing'){const w=avgSt(T,fT,['LW','RW','LM','RM'],0),fb=avgSt(O,fO,['LB','RB'],0);a*=w==null?.96:fb==null?1.06:1+clamp((w-fb)/110,-.07,.07)}
 if(t.s==='long'){const st=avgSt(T,fT,['ST'],5)??avgSt(T,fT,['CAM','LW','RW'],5),cb=avgSt(O,fO,['CB'],5);if(st!=null&&cb!=null)a*=1+clamp((st-cb)/110,-.07,.07);if(o.m==='att')a*=1.03}
 if(t.m==='att'&&o.m==='att')a*=1.03;if(t.m==='def'&&o.m==='def')a*=.95;
 T.att*=a;T.fin*=Math.sqrt(a);T.mid*=m;T.def*=d;return T}
function aiTac(sq,opp){const me=team(sq.xi,sq.f,1),op=team(opp.xi,opp.f,opp.me||opp.draft?0:1),fits=tacFits(sq.xi,sq.f);
 const c=Object.keys(STY).filter(k=>k!=='bal').sort((a,b)=>fits[b]-fits[a]);
 let s=fits[c[0]]>.015?c[0]:'bal';if(R()<.25)s=fits[c[1]]>.015?c[1]:'bal';
 const d=me.rating-op.rating;let m=d>=3?(R()<.65?'att':'bal'):d<=-3?(R()<.6?'def':'bal'):pick(['bal','bal','bal','att','def']);
 if(m==='def'&&fits.counter>-.03&&R()<.6)s='counter';
 const ot=opp.tac||{};if(ot.m==='att'&&fits.counter>-.02&&R()<.4)s='counter';if(ot.m==='def'&&fits.poss>-.02&&R()<.35)s='poss';
 if(opp.f==='352'&&fits.wing>-.02&&R()<.35)s='wing';
 return{m,s}}
function aiBench(t){if(t.bench&&t.bench.some(x=>x!=null))return t.bench.filter(x=>x!=null);const used=new Set(t.xi),r=t.rating||70;
 return['GK','CB','LB','CM','CAM','RW','ST'].map(pos=>{let b=null,bv=1e9;for(const p of P){if(used.has(p.id)||p.tw!=null)continue;const v=Math.abs(p.ovr-(r-2))+(p.pos===pos?0:NEAR[pos].includes(p.pos)?5:40)+R()*4;if(v<bv){bv=v;b=p}}used.add(b.id);return b.id})}
function prepSide(t,o){const u=t.me||t.draft||t.lg;return Object.assign({},t,{xi:t.xi.slice(),bench:u?(t.bench||[]).filter(x=>x!=null):aiBench(t),tac:t.plan?{...t.plan}:u?{...(t.tac||S.tac)}:aiTac(t,o),foc:t.foc?{...t.foc}:u?{...(S.focus||{})}:aiFocus(t)})}
function newMS(a,b,live,opt){const M={opt,sq:[a,b],tc:[{...a.tac},{...b.tac}],mods:[Array(11).fill(1),Array(11).fill(1)],subs:[0,0],win:[0,0],sta:[Array(11).fill(100),Array(11).fill(100)],aiWin:[0,1].map(()=>[58+Math.floor(R()*10),70+Math.floor(R()*12)]),out:[[],[]],yc:{},g:[0,0],sh:[0,0],ot:[0,0],xg:[0,0],co:[0,0],fo:[0,0],sv:[0,0],cards:[0,0],mom:[],gmin:[],rat:{},scor:[[],[]],min:0,ht:0,live,st0:[a.xi.slice(),b.xi.slice()],tr:[{},{}],wx:opt&&opt.wx?opt.wx:live?['day','dusk','night','rain','snow'][wi([38,18,28,11,5])]:'day',/* in a career the calendar decides: the time of the year, how much snow lies there and if it falls */szn:opt&&opt.szn||null,sn:opt&&opt.sn||null,fall:opt&&opt.szn?opt.fall?1:0:1};
 /* wx is the weather, and 'night' a clear night; tod the time of day: day, dusk or night *//* 'dusk' is drawn, or sent by a friend's phone, as one word: a dry match at sunset */const dk=M.wx==='dusk';if(dk)M.wx='day';M.tod=opt&&opt.tod||(M.wx==='night'?'night':dk?'dusk':'day');
 const mo=localDev&&live&&!(opt&&opt.wx)&&S.mod;if(mo){if(mo.tod)M.tod=mo.tod;if(mo.wx)M.wx=mo.wx==='clear'?'day':mo.wx;if(M.wx==='day'||M.wx==='night')M.wx=M.tod==='night'?'night':'day'}
 recalc(M);return M}
function recalc(M){const ai=M.sq.map(t=>t.me||t.draft||t.lg?0:1),b=[0,1].map(s=>team(M.sq[s].xi,M.sq[s].f,ai[s],M.tc[s],M.mods[s].map((m,i)=>m*staF(M.sta[s][i])),M.sq[s].foc,s===0&&M.opt?.clubTraining&&M.sq[s].me?S.training:null));
 if(M.wx==='rain')b.forEach(t=>{t.mid*=t.tac&&t.tac.s==='poss'?.96:.98});if(M.wx==='snow')b.forEach(t=>{t.pac-=3;t.dpac-=3});
 M.T=[0,1].map(s=>{const t=vsTac(Object.assign({},b[s]),b[1-s],M.sq[s].f,M.sq[1-s].f),red=M.mods[s].filter(x=>x===0).length;if(red){const k=Math.pow(.93,red);t.att*=k;t.mid*=k;t.def*=k}return t});
 if(localDev&&M.live&&S.mod&&S.mod.god){const T=M.T[0];['att','mid','def','gk','fin'].forEach(k=>T[k]*=1.35)}}
const staF=v=>v>=GP.flow.tiredFrom?1:1-(GP.flow.tiredFrom-v)*GP.flow.tiredLoss;
function tire(M){for(const s of[0,1]){const q=M.sq[s],t=M.tc[s],k=(t.m==='att'?1.15:t.m==='def'?.9:1)*(t.s==='counter'||t.s==='wing'?1.08:t.s==='poss'?.94:1)*(1+(t.pr||0)*.08);
 q.xi.forEach((id,i)=>{if(!M.mods[s][i])return;M.sta[s][i]=Math.max(0,M.sta[s][i]-(i===0?GP.flow.tireKeeper:GP.flow.tire*(1.3-P[id].st[5]/200)*k))})}if(M.min%5===0)recalc(M)}
const canSub=(M,s)=>M.subs[s]<3;
const benchOf=(M,s)=>{const q=M.sq[s];return(q.bench||[]).filter(id=>id!=null&&!q.xi.includes(id)&&!M.out[s].includes(id))};
function doSub(M,s,i,id,ai){const q=M.sq[s],out=q.xi[i];q.xi[i]=id;M.out[s].push(out);M.subs[s]++;M.mods[s][i]=1;M.sta[s][i]=100;if(M.pl){const p=pl(s,i);if(p){p.id=id;p.lk=P[id].look;p.spd=spdOf(P[id]);p._c=null;p._k=null;p.g3=null;p.look3=null}}
 feed(M,`${s?esc(q.ab)+' substitution':'Substitution'}: ${esc(P[id].last)} replaces ${esc(P[out].last)}.`,'sub');
 let bj=-1,bf=fit(P[id],slotPos(q,i))+.05;if(ai)M.mods[s].forEach((m,j)=>{if(m!==0)return;const f=fit(P[id],slotPos(q,j));if(f>bf){bf=f;bj=j}});
 if(bj>=0){const ps=slotPos(q,bj);swapSlots(M,s,i,bj);feed(M,`${esc(P[id].last)} fills the gap at ${ps}.`,'sub')}recalc(M)}
/* two places in the formation swap players; a sent-off player's empty place can be moved too (as in FIFA) */
function swapSlots(M,s,a,b){if(a===b)return;const q=M.sq[s];[q.xi[a],q.xi[b]]=[q.xi[b],q.xi[a]];for(const A of[M.mods[s],M.sta[s]])[A[a],A[b]]=[A[b],A[a]];
 if(M.pl){const pa=M.pl.find(p=>p.side===s&&p.slot===a),pb=M.pl.find(p=>p.side===s&&p.slot===b);if(pa)pa.slot=b;if(pb)pb.slot=a;
  for(const p of [pa,pb])if(p?.e){p.e.role=e2Role(s,p.slot);p.e.mv=null;p.e.role2=null}
  if(M.e2)M.e2.ai=0
 }recalc(M)}
function aiSubs(M,s,max,only,ht){const q=M.sq[s],d=M.g[s]-M.g[1-s];let n=0;if(!canSub(M,s,ht))return 0;
 const cand=q.xi.map((id,i)=>{if(i===0&&only==null)return null;if(!s&&M.opt&&M.opt.cr&&id===M.opt.cr.id)return null;/* the career: you stay on */if((only!=null&&i!==only)||M.mods[s][i]===0)return null;const r=M.rat[s+'-'+id]??6.4,pos=slotPos(q,i);let sc=0;
  if(M.mods[s][i]<1)sc=100;else if(only==null){if(M.yc[s+'-'+id]&&CW[pos]>=1.1&&R()<.6)sc=8;if(r<6.1)sc=Math.max(sc,(6.3-r)*12);const st=M.sta[s][i];if(i>0&&st<58)sc=Math.max(sc,(62-st)*.8);if(d<0&&['ST','LW','RW','CAM','LM','RM'].includes(pos)&&R()<.45)sc=Math.max(sc,4)}
  return sc>3?{i,sc:sc+R()*2}:null}).filter(Boolean).sort((a,b)=>b.sc-a.sc);
 for(const c of cand){if(n>=max||M.subs[s]>=3)break;const pos=slotPos(q,c.i),bl=benchOf(M,s);if(!bl.length)break;
  let best=null,bv=-1;for(const id of bl){const p=P[id];const v=p.ovr*fit(p,pos)+(d<0&&CW[pos]<1?p.st[1]*.05:0);if(v>bv){bv=v;best=id}}
  const cur=P[q.xi[c.i]];if(M.mods[s][c.i]>=1&&(fit(P[best],pos)<.9||bv<cur.ovr*fit(cur,pos)*staF(M.sta[s][c.i])-4))continue;
  doSub(M,s,c.i,best,1);n++}
 return n}
function aiLate(M,s){const q=M.sq[s];if(q.me||q.draft)return;if(q.lg){if(M.min>=68){const t=M.tc[s],d=M.g[s]-M.g[1-s],m0=t.m;if(d<0)t.m='att';else if(d>0&&R()<.5)t.m='def';if(t.m!==m0){feed(M,`${esc(q.ab)} change tactics: ${tacName(t)}.`,'tc');recalc(M)}}return}const t=M.tc[s],d=M.g[s]-M.g[1-s];
 if(M.min>=68&&(t.fx==null||R()<.45+t.fx)){const m0=t.m;if(d<0)t.m='att';else if(d>0&&R()<.5)t.m='def';if(t.m!==m0){feed(M,`${esc(q.ab)} change tactics: ${tacName(t)}.`,'tc');recalc(M)}}
 aiSubs(M,s,2)}
function aiTick(M){M.aiWin.forEach((w,s)=>{if(w.includes(M.min))aiLate(M,s)})}
function aiHT(M,s){const q=M.sq[s];if(q.me||q.draft)return;const t=M.tc[s],o0={...t},d=M.g[s]-M.g[1-s],fits=tacFits(q.xi,q.f),om=(s===1&&M.tac0?M.tac0:M.tc[1-s]).m;
 const best=Object.keys(STY).filter(k=>k!=='bal'&&k!=='counter').sort((a,b)=>fits[b]-fits[a])[0];
 if(d<0){if(d<=-2||R()<.8)t.m='att';if(t.s==='counter'&&R()<.7)t.s=fits[best]>0?best:'bal'}
 else if(d>0){if(d>=2?R()<.6:R()<.4)t.m='def';if(t.m==='def'&&fits.counter>-.03&&R()<.6)t.s='counter'}
 else{if(M.sh[s]+1<M.sh[1-s]&&R()<.5&&t.m!=='att')t.m=t.m==='def'?'bal':'att';if(om==='att'&&fits.counter>-.02&&R()<.4)t.s='counter';if(om==='def'&&fits.poss>-.02&&R()<.4)t.s='poss'}
 /* some managers have one way to play, whatever the score is */if(t.fx!=null&&R()>.4+t.fx){t.m=o0.m;t.s=o0.s}
 if(t.m!==o0.m||t.s!==o0.s)feed(M,`${esc(q.ab)} change tactics: ${tacName(t)}.`,'tc');
 if(!q.lg)aiSubs(M,s,2,null,1);recalc(M)}
function cardEv(M,d,p,red){if(M.cards){M.cards[d]++;if(!M.e2)M.fo[d]++}const q=M.sq[d],id=q.xi[p],key=d+'-'+id;
 if(red||M.yc[key]){M.mods[d][p]=0;rt(M,d,p,-1.2);const left=11-M.mods[d].filter(x=>x===0).length;
  feed(M,`${red?'Straight red card!':'Second yellow!'} ${nm(M,d,p)} is sent off. ${esc(q.ab)} are down to ${left} men.`,'rc');
  if(M.pl){const g=pl(d,p);g.gone=1;if(M.carrier===g)M.carrier=nearest(d,g);SFX.whistle(2)}recalc(M)}
 else{M.yc[key]=1;rt(M,d,p,-.25);feed(M,`Yellow card for ${nm(M,d,p)} after a cynical foul.`,'yc')}refCard(M,d,p,red||M.mods[d][p]===0);if(M.keep)mkSave()}
function injEv(M,s,p){const q=M.sq[s];M.mods[s][p]=.8;rt(M,s,p,-.2);feed(M,`${nm(M,s,p)} goes down injured.`,'rc');recalc(M);
 if(M.live&&s===0&&!M.script&&!M.on&&!M.opt.cr){if(canSub(M,0)&&benchOf(M,0).length)openPanel('inj',p);else feed(M,`${nm(M,s,p)} has to play on, clearly hampered.`)}
 else if(!aiSubs(M,s,1,p))feed(M,`${nm(M,s,p)} plays on, clearly hampered.`)}
/* team management panel: half time, pause, injury */
function openPanel(mode,sel){if(!M||M.over||M.el.querySelector('.htp'))return;/* paused just after the half-time whistle: that is the half-time panel */if(mode==='pause'&&M.e2?.dead?.k==='ht')mode='ht';M.paused=1;M.pmode=mode;M.injP=mode==='inj'?sel:null;M.selOut=null;M.mv=null;M.htTab=null;M.injAsk=0;M.pwin=0;e2CtlClr(M.ctl);/* a button still held when the panel opens must not fire when play goes on */M.tac0={...M.tac};const el=document.createElement('div');el.className='htp m-'+mode;M.el.append(el);htRender()}
function openHT(){openPanel('ht')}
ACT.mpause=()=>{if(M&&M.on&&!M.over){/* nobody can stop a match against a friend */inRelease();ACT.settings();return}if(!M||M.over||M.paused||M.on)return;openPanel('pause')};
const subOK=()=>M.subs[0]<3;
const staBar=v=>`<i class="stb" title="Fitness"><s style="width:${Math.round(v)}%;background:${v>=60?'#dfe5f3':v>=40?'#ffc83d':'#ff5a5a'}"></s></i>`,rTone=v=>v>=8?'a':v>=7?'b':v>=6?'c':'d';
/* the frame every panel in a match has: what it is, the score, and below it the way back to the match, always in reach */
const htWrap=(M,t,lab,body,go)=>`<div class="htc"><header class="hth"><b>${t}</b>${GEAR('htg')}</header>${hsbHTML(M,lab)}${body}</div><footer class="htf"><button class="btn w" data-a="htGo">${go}</button></footer>`;
function htRender(){const el=M.el.querySelector('.htp');if(!el)return;if(M.opt.cr){el.innerHTML=CR.pause(M);return}const A=M.sq[0],bench=benchOf(M,0),rt2=id=>(M.rat['0-'+id]??6.4).toFixed(1),ok=subOK(),md=M.pmode;
 const bdg=(id,i)=>(M.mods[0][i]===0?'<i class="bdg r"></i>':M.yc['0-'+id]?'<i class="bdg y"></i>':'')+(M.mods[0][i]>0&&M.mods[0][i]<1?'<i class="bdg i">Injured</i>':'');
 const out=M.selOut!=null?P[A.xi[M.selOut]]:null,ps0=out?slotPos(A,M.selOut):'';
 const pk=out?`<div class="hro"><small>Coming off</small><b>${esc(out.last)}</b><span>${ps0}, ${out.ovr}</span>${staBar(M.sta[0][M.selOut])}</div><div class="hrs">${bench.slice().sort((x,y)=>fit(P[y],ps0)*100+P[y].ovr-fit(P[x],ps0)*100-P[x].ovr).map(id=>{const p=P[id],ft=fit(p,ps0);return`<button class="hrw in" data-a="htIn" data-v="${id}"><i class="ps">${p.pos}</i><span class="pf">${facePic(p)}</span><span class="nm"><b>${esc(p.last)}</b><small class="${ft===1?'ok':ft>=.9?'mid':'bad'}">${ft===1?'Natural position':ft>=.9?'Similar position':'Out of position'}</small></span><em class="ov${p.ovr>out.ovr?' up':''}">${p.ovr}</em></button>`}).join('')}</div>`:'';
 const injI=M.injP,tab=M.htTab||(md==='ht'?'stats':'team'),tabs=`<div class="htt" role="tablist">${[['team','Team'],['tac','Tactics'],['stats','Match stats']].map(([k,n])=>`<button role="tab" aria-selected="${tab===k}" class="${tab===k?'on':''}" data-a="htTab" data-v="${k}">${n}</button>`).join('')}</div>`;
 if(md==='inj'&&M.selOut!=null&&!M.injAsk){M.injAsk=1}
 const mvB=(i,gone)=>M.mv==null?(gone?'<span></span>':`<button class="hx" data-a="htMv" data-v="${i}" aria-label="Change position">${HI.move}</button>`):i===M.mv?`<button class="hx on" data-a="htMvX" aria-label="Cancel">${HI.x}</button>`:`<button class="hx on tx" data-a="htMvTo" data-v="${i}">Here</button>`;
 const why=!bench.length?'The bench is empty':M.subs[0]>=3?'All substitutions used':`${3-M.subs[0]} substitution${M.subs[0]===2?'':'s'} left`;
 const team=out?pk+`<button class="btn2 w" data-a="htCancel" style="margin-top:12px">Back to the team</button>`
  :`<p class="hts${M.mv!=null?'':' cols'}">${M.mv!=null?`Pick a new place for <b>${esc(P[A.xi[M.mv]].last)}</b>. The two players swap.`:`${why}<span>Rating</span>`}</p><div class="hrs">${A.xi.map((id,i)=>{const p=P[id],gone=M.mods[0][i]===0,rt=M.rat['0-'+id]??6.4;return`<div class="hrw${gone?' off':''}${i===injI?' hurt':''}"><i class="ps">${slotPos(A,i)}</i><span class="pf">${facePic(p)}</span><span class="nm"><b>${esc(p.last)}${bdg(id,i)}</b>${gone?'<small>Sent off</small>':`<small>${p.ovr}${staBar(M.sta[0][i])}</small>`}</span>${gone?'<span></span>':`<em class="rt t-${rTone(rt)}">${rt.toFixed(1)}</em>`}${mvB(i,gone)}${M.mv!=null||!ok||gone||!bench.length?'<span></span>':`<button class="hx tx${i===injI?' go':''}" data-a="htOff" data-v="${i}" aria-label="Substitute ${esc(p.last)}">Sub</button>`}</div>`}).join('')}</div>`;
 const tac=`<p class="hts">${esc(M.sq[1].name)} play <b>${tacName(M.tc[1])}</b></p><h4 class="rd">Mentality</h4><div class="htc3">${Object.entries(MENT).map(([k,v])=>`<button class="${M.tac.m===k?'on':''}" data-a="htm" data-v="${k}">${v.n}</button>`).join('')}</div><h4 class="rd">Style</h4><div class="htc3">${Object.entries(STY).map(([k,v])=>`<button class="${M.tac.s===k?'on':''}" data-a="hts" data-v="${k}">${v.n}</button>`).join('')}</div>`;
 el.innerHTML=htWrap(M,md==='ht'?'Half time':md==='inj'?'Injury':'Paused',md==='ht'?'HT':M.min+"'",`${md==='inj'&&injI!=null?`<p class="injn"><b>${esc(P[A.xi[injI]].last)}</b> is hurt and plays at reduced strength until he is replaced.</p>`:''}${tabs}${tab==='stats'?statsHTML(M,0):tab==='tac'?tac:team}`,md==='ht'?'Start second half':md==='inj'?'Play on':'Resume')}
ACT.htm=v=>{M.tac.m=v;htRender()};ACT.hts=v=>{M.tac.s=v;htRender()};
ACT.htOff=i=>{if(!subOK())return toast('No substitutions available');M.selOut=+i;htRender();const c=M.el.querySelector('.htc');if(c)c.scrollTop=c.scrollHeight};
ACT.htCancel=()=>{M.selOut=null;htRender()};
ACT.htMv=i=>{M.mv=+i;M.selOut=null;htRender()};ACT.htMvX=()=>{M.mv=null;htRender()};
ACT.htMvTo=j=>{if(!M||M.mv==null)return;const a=M.mv,A=M.sq[0],id=A.xi[a];j=+j;M.mv=null;swapSlots(M,0,a,j);feed(M,`${esc(P[id].last)} moves to ${slotPos(A,j)}.`,'sub');htRender()};
const closePanel=()=>{const el=M.el.querySelector('.htp');if(el)el.remove();M.selOut=null;M.mv=null;M.paused=0;M.pmode=null};
ACT.htIn=id=>{if(!M||M.selOut==null||!subOK())return;if(M.selOut===M.injP)M.injP=null;doSub(M,0,M.selOut,+id);SFX.whistle(1);M.selOut=null;htRender()};
ACT.injOn=()=>{if(!M)return;feed(M,`${esc(P[M.sq[0].xi[M.selOut]].last)} plays on, clearly hampered.`);closePanel()};
ACT.htGo=()=>{if(!M||!M.paused)return;if(M.pmode==='inj'&&M.injP!=null)feed(M,`${esc(P[M.sq[0].xi[M.injP]].last)} plays on, clearly hampered.`);const ht=M.pmode==='ht',ch=M.tac.m!==M.tac0.m||M.tac.s!==M.tac0.s;
 if(ch)feed(M,`Tactics change: ${tacName(M.tac)}.`,'tc');if(ht){aiHT(M,1);if(M.opt.cr)aiHT(M,0)}recalc(M);closePanel();if(ht){if(M.e2)e2Resume();else M.q.push({k:'call',fn:()=>{kickoff(1);feed(M,'The second half is underway.')}})}};
