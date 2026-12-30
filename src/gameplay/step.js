/* ---------- the main step ---------- */
function e2Tick(dt,now){const E=M.e2;if(!E||M.paused)return;if(M.on==='guest'&&!M.over){lvGuest(dt,now);return}if(M.kmSlow)e2KmSlow(E);if(M.over){e2Anim(dt);return}
 if(E.rep){e2Replay(E,dt);return}
 if(E.dead?.k==='ht')return;
 /* Fractional 60 Hz ticks carry over between frames. Cap catch-up after a stall. */
 if(M.lab&&M.lab.clock)M.lab.clock(E,dt);else queueMatchTime(E,dt,M.speed||1,E2C.SPD);
 const N=Math.floor(E.rem+1e-9),sticks=N?[M.ctl,M.ctl2].filter(Boolean).map(C=>({C,to:[C.jx,C.jy],from:C.was||[C.jx,C.jy]})):[];let I=0;
 try{while(takeMatchStep(E)){I++;for(const s of sticks)[s.C.jx,s.C.jy]=stickBetween(s.from,s.to,I,N);
  /* the clock stands still until the kick-off is taken: at the start, after half-time and after a goal. In your own matches it also waits while a goal is celebrated and for every free kick, corner, penalty, throw-in and goal kick */if(!(E.dead&&(E.dead.k==='ko'||E.dead.k==='mom'||M.ctl&&!E.dead.gkh&&E.dead.k!=='gkh')))E.mt+=90/(60*(M.ctl?E2C.PLAY*(M.on?1:MLEN.v/4):E2C.LEN))*(E.mt>=(E.half===1?45:90)+E.stop?.25:1);
  const mn=Math.floor(E.mt+1e-9);
 if(!E.so&&mn>M.min&&(E.half===1?M.min<45+E.stop:M.min<90+E.stop)){M.min=mn;tire(M);aiTick(M);recalc(M);e2Minute(E);mkSave()}
 const live=!E.so&&E.mt>=(E.half===1?45:90)+E.stop&&!e2Time(E);if(!E.so&&E.half===1&&E.mt>=45+E.stop&&!E.dead&&!live){E.rem=0;e2Half(E);return}
 if(!E.so&&E.half===2&&E.mt>=90+E.stop&&!E.dead&&!live){E.dead={k:'ft'};endMatch();return}
  if(!M.paused){e2Mark(E);e2KeeperWait(E);if(M.lab)labStep(E);else e2Step(E,1/60)}
  if(M.paused||M.over||E.rep||M.km){E.rem=0;break}
 }}finally{for(const s of sticks){[s.C.jx,s.C.jy]=s.to;s.C.was=s.to}}
 if(M.cr&&CR&&CR.step)CR.step(E);
 e2Sync(E);e2Anim(dt)}
/* somebody is on his way to a goal: the ball in their last forty metres or so, or a break with hardly anyone left behind it */
function e2Attack(E){const b=E.ball,o=E.own,q=E.pass;if(E.shot&&!E.shot.done||E.kick)return true;
 if(!o&&!(q&&q.live))return Math.min(e2h(b.x-34,b.y),e2h(b.x-34,b.y-105))<26;
 const s=o?o.side:q.s,gy=e2gy(s),d=Math.abs(b.y-gy);if(o&&o.slot===0)return false;if(d<42)return true;
 return d<62&&e2Team(1-s).filter(p=>p.slot&&!p.gone&&Math.abs(p.e.y-gy)<d-1).length<=3}
/* time is up: like any referee he lets the attack be played out, and blows when it has come to nothing. Not for ever, though */
function e2Time(E){if(E.dead)return false;const h=E.half;if(!E.late||E.late.h!==h)E.late={h,t:E.t,c:E.t};const L=E.late,b=E.ball,box=Math.min(b.y,105-b.y)<20&&Math.abs(b.x-34)<24;
 if(e2Attack(E))L.c=E.t;if(E.shot&&!E.shot.done)return false;return E.t-L.c>.7||E.t-L.t>(box?32:24)}
function countMinutes(m,half){
 if(!m.opt?.clubTraining||m.min>(half===1?45:90))return;
 const minutes=m.minutes??={};
 for(const p of m.pl)if(p.side===0&&!p.gone){
  minutes[p.id]=(minutes[p.id]||0)+1;
  if(p.slot===0){const keepers=m.keeperMinutes??={};keepers[p.id]=(keepers[p.id]||0)+1}
 }
}
function matchMinutes(m,all){
 return Object.entries(m.minutes||{}).map(([key,min])=>{
  const id=+key,r=all.find(p=>p.s===0&&p.id===id)?.r??m.rat['0-'+id]??6.4;
  return [id,min,Math.round(clamp(r,4.5,10)*10)]
 })
}
function matchReport(m,all){
 // Include stoppage-time substitutes even if no complete minute elapsed.
 const rows=matchMinutes(m,all),seen=new Set(rows.map(r=>r[0]));
 for(const id of [...m.sq[0].xi,...m.out[0]])if(id!=null&&!seen.has(id)){
  const r=all.find(p=>p.s===0&&p.id===id)?.r??m.rat['0-'+id]??6.4;
  rows.push([id,0,Math.round(clamp(r,4.5,10)*10)]);seen.add(id)
 }
 return rows.map(([id,min,r])=>[id,min,r,(m.gid?.[0]||[]).filter(x=>x===id).length,
  (m.aid?.[0]||[]).filter(x=>x===id).length,m.g[1]===0?(m.keeperMinutes?.[id]||0):0])
}
/* the clock on the match graphic. 'mm:ss' or a word, and after a plus the minutes added on; an opponent on an older version sends 45+1' */
function setClk(t){t=String(t||'');if(M.clkT===t)return;M.clkT=t;const m=/^(\d+:\d\d)\+(\d+)$/.exec(t),a=m?m[1]:t.slice(0,8),x=m?'+'+m[2]:'',c=$('#clk'),e=$('#clkx');if(!c||!e)return;
 c.innerHTML=/^\d+:\d\d$/.test(a)?[...a].map(d=>d===':'?':':`<i>${d}</i>`).join(''):esc(a);if(M.clkX!==x){M.clkX=x;e.textContent=x;e.classList.toggle('on',!!x)}}
function clkText(E){if(E.so)return'PENS';if(E.dead&&E.dead.k==='ht')return'HT';const h=E.half===1?45:90,t=Math.max(E.half===1?0:45,E.mt),m=Math.floor(t+1e-9),sc=Math.floor((t-m)*60);return String(m).padStart(2,'0')+':'+String(Math.max(0,sc)).padStart(2,'0')+(m>=h&&E.stop?'+'+E.stop:'')}
/* ten times a second is plenty for a clock */
function sbTick(now){const E=M.e2;if(!M.el||now-(M.sbT||0)<100)return;M.sbT=now;const on=!!E&&!M.intro&&!M.preIntro;if(M.sbOn!==on){M.sbOn=on;M.el.classList.toggle('play',on)}{const c=!!E&&!!E.dead&&E.dead.k==='goal'&&!M.over;if(M.celOn!==c){M.celOn=c;M.el.classList.toggle('cel',c)}}if(!E||M.over)return;if(M.on!=='guest')setClk(clkText(E));
 const r=[0,0];for(const p of M.pl)if(p.gone)r[p.side]++;const k=r.join();if(M.sbR!==k){M.sbR=k;M.el.querySelectorAll('.sb u').forEach((u,i)=>u.innerHTML='<i></i>'.repeat(Math.min(4,r[i])))}}
/* a goal on the match graphic */
function sbGoal(s){const g=$('#g'+s);if(!g)return;const t=M.el.querySelector('.tm.'+(s?'b':'a'));for(const[e,c]of[[g,'pop'],[t,'hit']]){if(!e)continue;e.classList.remove(c);void e.offsetWidth;e.classList.add(c)}}
function e2Minute(E){countMinutes(M,E.half);const p=E.poss,t=p[0]+p[1]||1;E.poss=[0,0];$('#pb').style.width=(possession(M)*100).toFixed(1)+'%';M.mom[M.min]=(p[0]>p[1]?1:-1)*(.12+Math.abs(p[0]-p[1])/t*.4)}
function e2Half(E){E.half=2;E.stop=0;M.ht=1;M.htg=[...M.g];banner('Half time');SFX.whistle(2);E.dead={k:'ht',t:0};M.carrier=null;E.own=null;mkSave();
 setTimeout(()=>{if(M?.e2!==E||E.dead?.k!=='ht')return;if(M.on){setTimeout(()=>{if(M?.e2===E)e2Resume()},2200)}else if(M.script)e2Resume();else openHT()},1300)}
function e2Resume(){const E=M.e2;if(!E)return;E.mt=45;M.min=45;e2Restart('ko',1,34,52.5);feed(M,'The second half is underway.');mkSave()}
/* stoppage time is announced near the end of each half */
function e2Stop(E){if(E.half===1&&M.min===44&&!E.st1){E.st1=1;E.stop=1+Math.floor(Math.random()*2);feed(M,`${E.stop} minute${E.stop>1?'s':''} added on.`,'fl')}if(E.half===2&&M.min===89&&!E.st2){E.st2=1;E.stop=2+Math.floor(Math.random()*3);feed(M,`${E.stop} minutes added on.`,'fl')}}
const matchSystems={
 stop:e2Stop,restart:e2Dead,
 think(E,dt){e2Think(E,dt);return M.km},
 miss(E){e2ShotEnd(E,'miss')},
 pursuit(E){
 /* he has knocked it loose: he goes after it himself */{const c=E.tkc;if(c){if(E.own||E.dead||E.t>c.t||c.q.gone||e2Locked(c.q))E.tkc=null;else if(!e2Mine(c.q)){const w=e2Meet(E,c.q),e=c.q.e;e.tx=w.x;e.ty=w.y;e.run=1;e.jog=0;e.slow=0;e.dd=null}}}
 },
 move:e2Move,dribble:(E,dt)=>e2Dribble(E,dt),strike:e2StrikeStep,
 ball:e2Ball,tackle:e2TkRun,loose:e2Loose,keeper:e2Keeper,lines:e2Lines,
 placeBall(E,dt){
 const b=E.ball;
 if(E.dead.b0){const D=E.dead,h=D.hold,a=D.b0,u=Math.min(1,D.t/D.bt),v=u*(2-u),d=e2h(a[0]-h[0],a[1]-h[1]);b.x=a[0]+(h[0]-a[0])*v;b.y=a[1]+(h[1]-a[1])*v;b.z=a[2]*(1-v)+(D.k==='throw'?1.1:.25)*Math.sin(Math.PI*u)*Math.min(1,d/4);b.vx=b.vy=b.vz=0}
 else if(E.dead.hold){const h=E.dead.hold;b.x+=(h[0]-b.x)*Math.min(1,dt*6);b.y+=(h[1]-b.y)*Math.min(1,dt*6);b.z+=((h[2]||0)-b.z)*Math.min(1,dt*6);b.vx=b.vy=b.vz=0}
 },
 possession(side){M.posC[side]++},
 referee:e2RefMove
};
function e2Step(E,dt){
 /* penalties: only show the controls that do something */
 {const D=E.dead,pk=M.ctl?D&&D.k==='pen'?M.ctl.lock!=null?e2Mine(D.taker)?'a':'':D.s?'d':'a':E.so?'d':'':'';if(M.pk!==pk){M.pk=pk;if(M.el&&M.el.classList){M.el.classList.toggle('pkd',pk==='d');M.el.classList.toggle('pka',pk==='a')}}}
 advanceMatch(E,M.pl,dt,matchSystems);
}
