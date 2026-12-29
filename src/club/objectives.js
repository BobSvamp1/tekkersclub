/* ---------- Team of the Week and weekly objectives ---------- */
const WOBJ={
 wins:{t:n=>`Win ${n} matches`,n:3,c:600},goals:{t:n=>`Score ${n} goals`,n:8,c:500},cs:{t:n=>`Keep ${n} clean sheets`,n:2,c:500},
 sp:{t:n=>`Score ${n} goals from set pieces`,n:2,c:600},fin:{t:n=>`Score ${n} finesse shot goals`,n:2,c:600},foc:{t:n=>`Score ${n} goals with a player on a focus instruction`,n:3,c:700},
 sub:{t:()=>'Score with a substitute',n:1,c:500},subw:{t:()=>'Make 3 substitutions and win',n:1,c:500},cb:{t:()=>'Win after trailing at half time',n:1,c:800},
 counter:{t:()=>'Win a match playing Counter',n:1,c:500},wing:{t:()=>'Win a match playing Wing play',n:1,c:500},poss:{t:()=>'Win a match playing Possession',n:1,c:500},long:{t:()=>'Win a match playing Long ball',n:1,c:500}};
function wkObjs(){const r=mulberry(7000+WK),k=Object.keys(WOBJ).filter(x=>x!=='wins').sort(()=>r()-.5);const sty=['counter','wing','poss','long'];let o=['wins'],hasS=0;for(const x of k){if(o.length>=5)break;if(sty.includes(x)){if(hasS)continue;hasS=1}o.push(x)}return o}
function wkState(){if(!S.wk||S.wk.w!==WK)S.wk={w:WK,prog:{},claimed:{},pick:0};return S.wk}
function wkTrack(M,w){const k=wkState(),tr=M.tr[0]||{},won=w===0,add=(id,v)=>{if(!v||!wkObjs().includes(id))return;const o=WOBJ[id],was=(k.prog[id]||0)>=o.n;k.prog[id]=Math.min(o.n,(k.prog[id]||0)+v);if(!was&&k.prog[id]>=o.n)done.push(o.t(o.n))},done=[];
 add('wins',won?1:0);add('goals',M.g[0]);add('cs',M.g[1]===0?1:0);add('sp',tr.sp);add('fin',tr.fin);add('foc',tr.foc);add('sub',tr.subg?1:0);add('subw',won&&M.subs[0]>=3?1:0);add('cb',won&&M.htg&&M.htg[0]<M.htg[1]?1:0);
 if(won)add(M.tc[0].s,1);return done}
const wkPack=()=>S.season.div>=8?'silver':'gold';
ACT.hubWk=()=>{const k=wkState(),ob=wkObjs(),all=ob.every(id=>k.claimed[id]);
 sheet(`<h3>Weekly objectives</h3><p class="sub">Five new objectives every Monday. Finish all of them for a bonus pack.</p><div class="wql">${ob.map(id=>{const o=WOBJ[id],pr=k.prog[id]||0,ok=pr>=o.n,cl=k.claimed[id];return`<div class="wq${cl?' cl':''}"><div><b>${o.t(o.n)}</b><span><i><s style="width:${pr/o.n*100}%"></s></i>${pr}/${o.n}</span></div>${cl?'<em>Claimed</em>':ok?`<button class="btn sm" data-a="wkClaim" data-v="${id}">+${fmt(o.c)}</button>`:`<em><i class="cn"></i>${fmt(o.c)}</em>`}</div>`}).join('')}
 <div class="wq big${k.pick?' cl':''}"><div><b>Complete all five</b><span>${PACKS[wkPack()].n}</span></div>${k.pick?'<em>Claimed</em>':all?'<button class="btn sm" data-a="wkPick">Claim</button>':'<em>Locked</em>'}</div></div>`)};
ACT.wkClaim=async id=>{const k=wkState(),o=WOBJ[id];if(!o||k.claimed[id]||(k.prog[id]||0)<o.n)return;if(ONLINE()){const x=await econ('wk',{id});if(!x.ok&&x.err!=='done')return toast(eMsg(x))}else S.coins+=o.c;k.claimed[id]=1;save();setCoins();SFX.coin();ACT.close();setTimeout(ACT.hubWk,30);go('home')};
ACT.wkPick=async()=>{const k=wkState();if(k.pick||!wkObjs().every(id=>k.claimed[id]))return;if(ONLINE()){const x=await econ('wkPick',{ids:wkObjs()});if(!x.ok)return toast(x.err==='not_ready'?'Finish all five objectives first':eMsg(x))}else S.packs.push(wkPack());k.pick=1;save();ACT.close();SFX.coin();toast(`${PACKS[wkPack()].n} added. Open it in the Store`);go('home')};
