/* ---------- seasons and divisions ---------- */
const DIVS=[null,[88,10000],[85,7500],[82,5500],[79,4500],[76,3800],[73,2700],[70,1900],[66,1300],[61,900],[55,600]];
const PROMO=18,RELEG=9;
const divCol=d=>d<=3?'#c58bff':d<=6?'#ffcc4d':d<=8?'#d5dee5':'#e09a5f';
const DMET=d=>d<=3?['#f3e2ff','#b46bff','#3f1275','#2a0f52']:d<=6?['#fff3b8','#d9a933','#6d4a0c','#3a2a05']:d<=8?['#ffffff','#b9c2ca','#56606b','#28303a']:['#ffe0c2','#c27a43','#5e2e10','#3a1c08'];
const divBadge=d=>{const[m1,m2,m3,p1]=DMET(d),n=d<=3?3:d<=6?2:1,S1='M50 3 92 18v36c0 27-18 43-42 55C26 97 8 81 8 54V18Z',S2='M50 11.5 84.5 24v30c0 22-14.5 35.5-34.5 46C30 89.5 15.5 76 15.5 54V24Z';
 return`<svg viewBox="0 0 100 112" class="dbg"><defs><linearGradient id="dm${d}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${m1}"/><stop offset=".3" stop-color="${m2}"/><stop offset=".52" stop-color="${m3}"/><stop offset=".72" stop-color="${m1}"/><stop offset="1" stop-color="${m2}"/></linearGradient><radialGradient id="dp${d}" cx=".5" cy=".28" r=".85"><stop offset="0" stop-color="${p1}"/><stop offset="1" stop-color="#070b1a"/></radialGradient></defs>
 <path d="${S1}" fill="url(#dm${d})"/><path d="M50 3 92 18v7L50 10.5 8 25v-7Z" fill="#fff" opacity=".35"/><path d="${S2}" fill="url(#dp${d})"/><path d="${S2}" fill="none" stroke="${m2}" stroke-width="1.4" opacity=".7"/>
 <text x="50" y="35" text-anchor="middle" font-family="Big Shoulders TC,Arial Narrow,sans-serif" font-weight="800" font-size="9.5" letter-spacing="2.2" fill="${m1}">DIVISION</text>
 <text x="50" y="74" text-anchor="middle" font-family="Big Shoulders TC,Arial,sans-serif" font-weight="800" font-size="${d>9?36:42}" fill="#fff" style="paint-order:stroke" stroke="${p1}" stroke-width="2">${d}</text>
 <g fill="${m1}">${Array.from({length:n},(_,k)=>{const y=82+k*5.5;return`<path d="M41 ${y}l9 4.2 9-4.2v2.6l-9 4.2-9-4.2Z"/>`}).join('')}</g></svg>`};
function seasonOpp(){const s=S.season;if(!s.opp){const n=S.rec.w+S.rec.d+S.rec.l,ez=s.div===10&&n<2?(n?52:49):0;s.opp=aiTeam(pick(CLUBS),ez||DIVS[s.div][0]+Math.round(R()*4-2));save()}return s.opp}
const SEASON_STEPS = [[5, 100], [10, 150], [15, 250]];
function seasonPay(div, before, result) {
  const level = 10 - div;
  const base = result === 0 ? 150 + 20 * level : result < 0 ? 75 + 5 * level : 25;
  const after = before + (result === 0 ? 3 : result < 0 ? 1 : 0);
  const step = SEASON_STEPS.find(([pts]) => before < pts && pts <= after);
  return step ? { c: base + step[1], bonus: step[1], milestone: step[0] } : { c: base };
}
function seasonCoins(s, outcome) {
  const percent = outcome === 'down' ? 30 + 2 * s.pts
    : outcome === 'stay' ? 60 + 4 * Math.max(0, s.pts - RELEG) : 100;
  return Math.round(DIVS[s.div][1] * percent / 100);
}
const seasonOutcome=s=>s.div===1&&s.pts>=PROMO?'champ':s.pts>=PROMO&&s.div>1?'up':s.pts<RELEG&&s.div<10?'down':'stay';
function seasonReward(s){const o=seasonOutcome(s),c=seasonCoins(s,o),p=o==='champ'?['prime']:o==='up'?[s.div>=9?'bronze':s.div>=7?'silver':'gold']:o==='stay'&&s.div<=3?['gold']:[];return{c,p,o}}
const sdots=s=>`<div class="sdots">${Array.from({length:10},(_,i)=>`<i class="${s.res[i]||(i===s.m?'nx':'')}">${s.res[i]?s.res[i].toUpperCase():i+1}</i>`).join('')}</div>`;
function seasonSteps(s){
 const pending=S.pq?.some(it=>it.mode==='season');
 return `<div class="season-steps">${SEASON_STEPS.map(([pts,coins])=>{
  const hit=s.pts>=pts;
  return `<span class="${hit?'reached':''}">${hit?'✓ ':''}${pts} pts<b>+${coins} coins</b></span>`
 }).join('')}</div><p class="sub" style="margin:5px 0 0">${pending?'Syncing results…':'Bonuses included in match earnings when you reach each target.'}</p>`
}
function seasonHTML(){const s=S.season;
 if(s.m>=10){const rw=seasonReward(s),T={champ:'Division champions!',up:`Promoted to Division ${s.div-1}!`,down:`Relegated to Division ${s.div+1}`,stay:`You stay in Division ${s.div}`}[rw.o];
  return`<h2 class="h">Season</h2><div class="seas" style="--c:${divCol(s.div)}"><div class="sh1">${divBadge(s.div)}<div><small>Season complete · ${s.pts} pts</small><b>${T}</b></div></div>${sdots(s)}<div class="sbr" style="margin:12px 0 0">${rwText(rw)}</div><button class="cta" data-a="sClaim"><span><small>Claim rewards</small><b>Start next season</b></span>${arrow}</button></div>`}
 const o=seasonOpp(),need=Math.max(0,PROMO-s.pts),left=10-s.m;
 return`<h2 class="h">Season</h2><div class="seas" style="--c:${divCol(s.div)}"><div class="sh1">${divBadge(s.div)}<div><small>Matchday ${s.m+1}/10</small><b>Division ${s.div}</b></div><div class="pts"><b>${s.pts}</b><span>pts</span></div></div>
 <div class="pbar2"><s style="width:${Math.min(100,s.pts/30*100).toFixed(1)}%"></s>${s.div<10?`<i class="rl" style="left:${RELEG/30*100}%"></i>`:''}<i class="pr" style="left:${PROMO/30*100}%"></i></div>
 <div class="plg"><span>${s.div<10?'Relegation below '+RELEG:'No relegation'}</span><span>${s.div>1?'Promotion '+PROMO:'Title '+PROMO}</span></div>
 ${sdots(s)}${seasonSteps(s)}<p class="sub" style="margin:10px 0 0">${need===0?(s.div>1?'Promoted! Keep winning for coins.':'Champions!'):need>left*3?'Keep playing for match and season rewards.':`${need} pts to ${s.div>1?'promotion':'the title'}, ${left} to play.`}</p>
 <button class="cta" data-a="sPlay"><span><small>Matchday ${s.m+1} · rated ${o.rating}</small><b>vs ${esc(o.name)}</b></span>${arrow}</button></div>`}
ACT.sPlay=()=>{const s=S.season;if(s.m>=10)return;const o=seasonOpp();
 startMatch(me(),o,{keep:`season ${s.div} ${s.m} ${s.pts}`,clubTraining:1,hard:HARD_DIV[s.div],title:`Division ${s.div} · Match ${s.m+1}/10`,back:'play'},r=>{const pay=seasonPay(s.div,s.pts,r.w),pts=r.w===0?3:r.w<0?1:0;s.pts+=pts;s.res.push(r.w===0?'w':r.w<0?'d':'l');s.m++;s.opp=null;
  return{...pay,mode:'season',n:s.m>=10?'Season over! See your result under Play.':`+${pts} point${pts===1?'':'s'} · ${s.pts} pts after ${s.m} of 10`}})};
ACT.sClaim=async()=>{const s=S.season;if(s.m<10)return;let rw;if(ONLINE()){if(!await resultsIn())return;const x=await econ('season');if(!x.ok)return toast(eMsg(x));rw=x.r;if(rw.o==='champ')S.trophies++}else{rw=seasonReward(s);S.coins+=rw.c;S.packs.push(...rw.p);
 if(rw.o==='champ'){S.trophies++;s.titles=(s.titles||0)+1}if(rw.o==='up')s.div--;if(rw.o==='down')s.div++;s.best=Math.min(s.best||10,s.div)}
 s.m=0;s.pts=0;s.res=[];s.opp=null;save();setCoins();go('play');const sub=`+${fmt(rw.c)} coins${rw.p.length?' and a '+PACKS[rw.p[0]].n:''}`;
 if(rw.o==='up'||rw.o==='champ')fanfare({col:divCol(s.div),kicker:rw.o==='champ'?'Division 1 title':'Promoted',title:rw.o==='champ'?'Champions!':`Division ${s.div}`,html:`<div class="fbadge">${divBadge(s.div)}</div>`,sub});
 else toast((rw.o==='down'?'Relegated. ':'')+sub)};
