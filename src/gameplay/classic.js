/* ---------- match visuals: stat-driven movement, poses and PlayStyle moments ---------- */
const spdOf=p=>.00017*(.55+p.st[0]/100*.8)*(hasPS(p,'rap')?1.1:1);
function setPose(p,pose,d,dd){p.pose=pose;p.pt=0;p.pd=d;p.dd=dd||(R()<.5?-1:1)}
function tagP(p,txt,plus){if(!p)return;if(M.on==='host'&&p.side)lvEv('tag',M.pl.indexOf(p),txt,plus?1:0);p.tag={t:txt,c:plus?'#ffd24a':'#7fd3ff',life:1700}}
function psTag(p,k){if(!p)return 0;const v=hasPS(P[p.id],k);if(v){tagP(p,PS[k].n+(v===2?'+':''),v===2);return 1}return 0}
function vdust(x,y,n,col){if(!M.geo)return;const r=Math.random;for(let i=0;i<n;i++)M.dust.push({wx:x+(r()-.5)*.01,wy:y+(r()-.5)*.005,X:0,Y:0,vx:(r()-.5)*.03,vy:-r()*.022,r:1.6+r()*2.4,life:380+r()*300,ml:700,c:col||'rgba(120,160,90,.4)'})}
function dust(x,y,n,col){if(!M.geo)return;for(let i=0;i<n;i++)M.dust.push({wx:x+(R()-.5)*.012,wy:y+(R()-.5)*.006,X:0,Y:0,vx:(R()-.5)*.03,vy:-R()*.02,r:2+R()*3,life:500+R()*400,ml:900,c:col||'rgba(150,170,120,.32)'})}
/* ---------- team shape: blocks, pressing, support, runs, offside line ---------- */
const uOf=(s,y)=>s?y:1-y,yOf=(s,u)=>s?u:1-u;
function teamTargets(now){if(M.setup){const T=new Map(),K=M.ko;for(const p of M.pl){if(p.gone)continue;const sl=FORM[p.f][p.slot];let x=sl.x/100,y=.5+sl.y/100*.46;if(p.side){x=1-x;y=1-y}
  if(K){const own=p.side?-1:1;if(p===K.k){x=.5;y=.5+own*.011}else if(p===K.m){x=.5+K.mx*.04;y=.5+own*.075}
   else{if(own*(y-.5)<.015)y=.5+own*.015;if(p.side!==K.s){const dx=(x-.5)/.135,dy=(y-.5)/.087,r=dx*dx+dy*dy;if(r<1.25){const f=Math.sqrt(1.25/Math.max(r,.01));x=.5+(x-.5)*f;y=.5+(Math.abs(y-.5)<.01?own*.09:(y-.5)*f)}}}}
  T.set(p,{x,y})}return T}
 const b=M.ball,T=new Map(),flying=M.act&&(M.act.k==='pass'||M.act.k==='shot');
 const possSide=flying&&M.recv?M.recv.side:M.carrier?M.carrier.side:M.carSide;
 for(const s of[0,1]){const poss=possSide===s,ub=uOf(s,b.y),tac=(M.tc&&M.tc[s])||{m:'bal'},mb=tac.m==='att'?.04:tac.m==='def'?-.05:0,team=M.pl.filter(p=>p.side===s&&!p.gone),opp=M.pl.filter(p=>p.side!==s&&!p.gone&&p.slot>0);
  const oline=Math.max(.5,...opp.map(p=>uOf(s,p.y)));/* deepest opponent defender, seen from this team */
  const uDef=poss?clamp(.2+(ub-.2)*.58+mb,.16,.56):clamp(.13+(ub-.15)*.45+mb,.09,.44),L=poss?.44:.31,W=poss?1.14:.88,sh=(b.x-.5)*(poss?.14:.3);
  for(const p of team){const sl=FORM[p.f][p.slot];
   if(p.slot===0){const u=.022+clamp(ub*.04,0,.026);T.set(p,{x:clamp(.5+(b.x-.5)*.32,.4,.6),y:yOf(s,u)});continue}
   let n=clamp((100-sl.y-25)/58,0,1);if(poss&&['LB','RB','LM','RM'].includes(sl.p)&&ub>.45)n+=.16;
   let xf=sl.x/100;if(s)xf=1-xf;let x=.5+(xf-.5)*W+sh,u=uDef+n*L+Math.sin(now*.0009+p.k)*.008;
   if(poss&&!p.run&&n>.7)u=Math.min(u,oline-.012);
   T.set(p,{x:clamp(x,.04,.96),y:yOf(s,clamp(u,.04,.97))})}
  if(!poss&&!M.bdead){const out=team.filter(p=>p.slot>0).sort((a,c)=>Math.hypot(a.x-b.x,a.y-b.y)-Math.hypot(c.x-b.x,c.y-b.y)),gy=s?0:1;
   if(out[0])T.set(out[0],{x:b.x+(.5-b.x)*.02,y:b.y+(gy-b.y)*.025,press:1});
   if(out[1])T.set(out[1],{x:b.x+(.5-b.x)*.25,y:b.y+(gy-b.y)*.22});
   for(const p of out.slice(2)){const t=T.get(p),mk=opp.reduce((a,o)=>{const d=Math.hypot(o.x-t.x,o.y-t.y);return d<a.d?{d,o}:a},{d:.13,o:null}).o;if(mk){t.x+=(mk.x-t.x)*.2;t.y+=(mk.y+(gy-mk.y)*.06-t.y)*.2}}}
  else{const c=M.carrier&&M.carrier.side===s?M.carrier:null;
   if(c){const fw=s?1:-1,mates=team.filter(p=>p!==c&&p.slot>0&&p!==M.recv),spots=[[c.x+(c.x<.5?.17:-.17),c.y-fw*.05],[c.x+(c.x<.5?.06:-.06),c.y+fw*.16]];
    for(const sp of spots){let best=null,bd=.3;for(const p of mates){if(p._sup)continue;const d=Math.hypot(p.x-sp[0],p.y-sp[1]);if(d<bd){bd=d;best=p}}if(best){best._sup=1;const t=T.get(best);t.x+=(clamp(sp[0],.05,.95)-t.x)*.55;t.y+=(clamp(sp[1],.03,.97)-t.y)*.55}}
    mates.forEach(p=>p._sup=0);
    const cu=uOf(s,c.y);for(const p of mates){const sl=FORM[p.f][p.slot],fwdp=['ST','LW','RW','CAM'].includes(sl.p);
     if(p.run&&now>p.run.until)p.run=null;
     if(!p.run&&fwdp&&cu>.3&&cu<.82&&R()<.004){p.run={until:now+1400,x:clamp(p.x+(R()-.5)*.14,.1,.9)};p.sprint=1}
     if(p.run){T.set(p,{x:p.run.x,y:yOf(s,clamp(oline+.07,.1,.95))})}else if(p.sprint&&!p.force&&p!==M.recv)p.sprint=0}
    const pr=opp.reduce((a,o)=>Math.min(a,Math.hypot(o.x-c.x,o.y-c.y)),9);T.set(c,pr>.07?{x:c.x+(.5-c.x)*.05,y:yOf(s,clamp(cu+.07,.05,.95))}:{x:c.x+(c.x<.5?-.02:.02),y:c.y-fw*.01})}}}
 /* a keeper with the ball in his hands walks out towards the edge of his six-yard box, facing up the pitch */
 {const g=M.carrier;if(g&&g.slot===0&&!g.gone&&!M.sp)T.set(g,{x:clamp(.5+(g.x-.5)*.55,.38,.62),y:yOf(g.side,.095)})}
 if(M.sp)spApply(T,now);
 return T}
/* set pieces: where every player stands at corners, free kicks, penalties and throw-ins */
function spApply(T,now){const S=M.sp,s=S.s,d=1-s,Y=u=>yOf(s,u),att=M.pl.filter(p=>p.side===s&&!p.gone&&p.slot>0),def=M.pl.filter(p=>p.side===d&&!p.gone&&p.slot>0),gkD=pl(d,0),gkA=pl(s,0),sw=(p,a)=>Math.sin(now*.0021+p.k*3.1)*a,gy=s?1:0;
 if(S.k==='corner'||S.k==='fk'){const n=S.cx>.5?1:-1;
  if(!S.plan){const aer=p=>{const q=P[p.id],ps=FORM[p.f][p.slot].p;return q.st[5]+10*hasPS(q,'aer')+(ps==='ST'||ps==='CB'?9:0)+R()*6};
   const cand=att.filter(p=>p!==S.tk).sort((a,b)=>aer(b)-aer(a));if(S.hd){const i=cand.indexOf(S.hd);if(i>0){cand.splice(i,1);cand.unshift(S.hd)}}
   const box=S.k==='corner'?[[.5+n*.07,.957],[.5-n*.005,.946],[.5-n*.085,.95],[.5-n*.025,.9],[.5+n*.035,.915],[.5-n*.13,.918]]:[[.43,.878],[.5,.872],[.57,.878],[.46,.9],[.54,.9]];
   const edge=S.k==='corner'?[[.5+n*.09,.835],[.5-n*.1,.825]]:[[.36,.84],[.64,.84]],back=[[.4,.55],[.6,.52]],nb=S.k==='corner'?Math.min(5,cand.length-3):Math.min(4,cand.length-3);
   S.plan=new Map();cand.forEach((p,i)=>{const sp=i<nb?box[i]:i<nb+2?edge[i-nb]:back[(i-nb-2)%2];S.plan.set(p,{x:sp[0],u:sp[1],box:i<nb,i})});
   const free=def.filter(p=>!(M.wallP||[]).includes(p)),take=(x,y)=>{let bi=-1,bd=9;free.forEach((p,i)=>{const q=Math.hypot(p.x-x,p.y-y);if(q<bd){bd=q;bi=i}});return bi<0?null:free.splice(bi,1)[0]};
   S.mark=new Map();S.zone=new Map();
   const up=free.slice().sort((a,b)=>FORM[a.f][a.slot].y-FORM[b.f][b.slot].y)[0];if(up){free.splice(free.indexOf(up),1);S.zone.set(up,[.5+n*.04,.42])}
   if(S.k==='corner'){const np=take(.5+n*.06,Y(.98));if(np)S.zone.set(np,[.5+n*.058,.988]);const z6=take(.5,Y(.95));if(z6)S.zone.set(z6,[.5+n*.02,.955])}
   for(const [p,pl2] of S.plan){if(!pl2.box)continue;const m=take(pl2.x,Y(pl2.u));if(m)S.mark.set(m,p)}
   const ed=take(.5,Y(.84));if(ed)S.zone.set(ed,[.5-n*.03,.84]);
   for(const [p,pl2] of S.plan){if(pl2.box||pl2.u<.7)continue;const m=take(pl2.x,Y(pl2.u));if(m)S.mark.set(m,p)}
   free.forEach((p,i)=>S.zone.set(p,[.4+i*.2,.78]))}
  for(const [p,q] of S.plan){if(p.gone||p===S.tk)continue;if(p===S.hd&&S.hdS){T.set(p,{x:S.hdS[0]+sw(p,.005),y:Y(S.hdS[1]+sw(p,.003))});continue}let x=q.x+sw(p,.012),u=q.u+sw(p,.006);
   if(S.go&&q.box){const lx=S.land?S.land[0]:.5;u=Math.min(.975,u+.012);x+=(lx-x)*.1}T.set(p,{x,y:Y(u)})}
  for(const [m,a] of S.mark){if(m.gone||a.gone)continue;T.set(m,{x:a.x+(.5-a.x)*.12,y:a.y+(gy-a.y)*.15})}
  for(const [p,z] of S.zone){if(p.gone)continue;T.set(p,{x:z[0]+sw(p,.006),y:Y(z[1])})}
  if(gkD)T.set(gkD,{x:S.k==='corner'?.5+n*.012:.5+(M.ball.x-.5)*.18,y:Y(.992)});if(gkA)T.set(gkA,{x:.5,y:Y(.06)})}
 else if(S.k==='pen'){const all=att.concat(def).filter(p=>p!==S.tk).sort((a,b)=>a.x-b.x),N=all.length;all.forEach((p,i)=>{const t=N>1?i/(N-1):.5,x=.26+t*.48,u=.82-(Math.abs(t-.5)<.18?.035:0)-(i%2)*.015;T.set(p,{x,y:Y(u)})});
  if(gkD)T.set(gkD,{x:.5,y:Y(.997)});if(gkA)T.set(gkA,{x:.5,y:Y(.05)})}
 else if(S.k==='throw'){const tx=S.x?1:0,inw=S.x?-1:1,fw=s?1:-1,ty=S.y;
  if(!S.opts){const cand=att.filter(p=>p!==S.tk).sort((a,b)=>Math.hypot(a.x-tx,a.y-ty)-Math.hypot(b.x-tx,b.y-ty)).slice(0,3),spots=[[tx+inw*.07,ty+fw*.085],[tx+inw*.2,ty+fw*.01],[tx+inw*.1,ty-fw*.075]];
   S.opts=new Map();cand.forEach((p,i)=>S.opts.set(p,spots[i]));S.mark=new Map();const used=new Set();
   for(const [p,spt] of S.opts){let best=null,bd=.3;for(const o of def){if(used.has(o))continue;const q=Math.hypot(o.x-spt[0],o.y-spt[1]);if(q<bd){bd=q;best=o}}if(best){used.add(best);S.mark.set(best,p)}}}
  for(const [p,spt] of S.opts){if(p.gone)continue;T.set(p,{x:clamp(spt[0]+sw(p,.02),.03,.97),y:clamp(spt[1]+sw(p,.012),.02,.98)})}
  for(const [m,a] of S.mark){if(m.gone||a.gone)continue;T.set(m,{x:a.x+(.5-a.x)*.08,y:a.y+(gy>a.y?1:-1)*(.014+(m.k%1)*.02)})}}}
function stepRef(dt){const r=M.ref,b=M.ball;if(!r)return;if(r.pose){r.pt+=dt;if(r.pt>=r.pd)r.pose=null}const tx=r.force?r.force[0]:clamp(b.x+(b.x<.5?.13:-.13),.05,.95),ty=r.force?r.force[1]:clamp(b.y+.06,.06,.94),dx=tx-r.x,dy=ty-r.y,d=Math.hypot(dx,dy),v=Math.min(M.introE&&(M.intro||M.preIntro)?.00226/68:.00016,d*.004);/* he walks out at the same pace as the teams */r.vx+=((d?dx/d*v:0)-r.vx)*Math.min(1,dt*.01);r.vy+=((d?dy/d*v:0)-r.vy)*Math.min(1,dt*.01);r.x+=r.vx*dt;r.y+=r.vy*dt;r.ph+=Math.hypot(r.vx,r.vy)*dt*230}

function refCard(M,d,p,red){if(!M.ref||!M.pl)return;const q=pl(d,p);if(!q)return;M.ref.force=[q.x+.04,q.y+.03];M.ref.cardc=red?'#e5383b':'#f5c542';setPose(M.ref,'card',1700);setTimeout(()=>{if(M&&M.ref)M.ref.force=null},1800)}
function wall(d){const b=M.ball,gx=.5,gy=d?0:1,dx=gx-b.x,dy=gy-b.y,L=Math.hypot(dx*68,dy*105)||1,ux=dx*68/L,uy=dy*105/L,wx=b.x+ux*9.15/68,wy=b.y+uy*9.15/105,px=-uy,py=ux;
 M.wallP=M.pl.filter(p=>p.side===d&&p.slot>0&&!p.gone).sort((a,c)=>Math.hypot(a.x-wx,a.y-wy)-Math.hypot(c.x-wx,c.y-wy)).slice(0,4);M.wallP.forEach((p,i)=>{const o=(i-1.5)*.75;p.force=[wx+px*o/68,wy+py*o/105]})}
function kickoff(s){const b=M.ball;M.pl.forEach(p=>{p.force=null;p.pose=null;p.sprint=0});M.loose=null;const t=M.sq[s],i=t.xi.findIndex((id,j)=>slotPos(t,j)==='ST'),c0=pl(s,i<0?10:i),c=c0.gone?nearest(s):c0;
 M.carrier=null;M.carSide=s;M.setup=1;const far=Math.hypot(b.x-.5,b.y-.5)>.05;if(!far){b.x=.5;b.y=.5;b.z=0}
 /* a proper kick-off: everyone back in his own half, opponents outside the circle, two men on the ball, whistle, ball played back */
 const own=s?-1:1,mates=M.pl.filter(p=>p.side===s&&p.slot>0&&!p.gone&&p!==c),mate=mates.sort((p,q)=>Math.hypot(p.x-.5,p.y-(.5+own*.07))-Math.hypot(q.x-.5,q.y-(.5+own*.07)))[0];
 M.ko={s,k:c,m:mate,mx:R()<.5?-1:1};
 M.q.unshift({k:'place',x:.5,y:.5,d:far?1300:10,hl:1,pop:far?1:0},{k:'kow',d:far?5200:2600,hl:1},{k:'call',fn:()=>{M.carrier=c;M.carSide=s;SFX.whistle(1)}},{k:'wait',d:380,hl:1},
  ...(mate?[{k:'pass',to:mate,style:'short',hl:1,ko:1}]:[]),{k:'call',fn:()=>{M.setup=0;M.ko=null}})}
function distribute(a){const g=a.g;if(!g||M.carrier!==g){a.d=0;a.k='wait';return}const gs=g.side,os=1-gs,q=P[g.id],kic=q.st[2],tc=(M.tc&&M.tc[gs])||{},otc=(M.tc&&M.tc[os])||{},
  mates=M.pl.filter(p=>p.side===gs&&p.slot>0&&!p.gone),opps=M.pl.filter(p=>p.side===os&&p.slot>0&&!p.gone),near=(L,x,y)=>L.slice().sort((p,o)=>Math.hypot(p.x-x,p.y-y)-Math.hypot(o.x-x,o.y-y))[0],gn=p=>esc(P[p.id].last);
 if(!mates.length||!opps.length){a.d=0;a.k='wait';return}
 const pShort=clamp(.46+(tc.s==='poss'?.24:tc.s==='long'?-.2:0)+(tc.m==='def'?-.06:0)-(otc.m==='att'?.12:0)+(kic-70)/300,.12,.78);
 if(R()<pShort){const back=mates.filter(p=>uOf(gs,p.y)<.42).sort((p,o)=>Math.hypot(p.x-g.x,p.y-g.y)-Math.hypot(o.x-g.x,o.y-g.y)).slice(0,3),to=back.length?back[Math.floor(R()*back.length)]:near(mates,g.x,g.y);
  if(R()<clamp(.9+(kic-70)/250-(otc.m==='att'?.07:0),.72,.97)){Object.assign(a,{k:'pass',to,style:'short',d:700});feed(M,`${gn(g)} rolls it out to ${gn(to)}.`,'fl')}
  else{const D=near(opps,to.x,to.y);Object.assign(a,{k:'pass',to:D,icpt:1,d:600});feed(M,`${gn(g)} plays it short, but ${gn(D)} reads it!`)}}
 else{const lu=.42+R()*.18,lx=.22+R()*.56,ly=yOf(gs,lu),T=near(mates,lx,ly),D=near(opps,lx,ly),aer=p=>{const z=P[p.id];return z.st[5]+8*hasPS(z,'aer')},
   pWin=clamp(.54+(kic-70)/250+(aer(T)-aer(D))/90+(tc.m==='att'?.03:0)-(otc.m==='def'?.03:0)+(R()-.5)*.2,.25,.78),win=R()<pWin,to=win?T:D,lo=win?D:T;
  lo.force=[lx+(R()-.5)*.02,ly];lo.sprint=1;Object.assign(a,{k:'pass',to,force:[lx,ly],style:'long',clr:1,duel:lo});feed(M,win?`${gn(g)} goes long. ${gn(T)} wins the header.`:`${gn(g)} goes long, but ${gn(D)} beats ${gn(T)} in the air.`,'fl')}}
function winner(s){let b=null,bv=-1;for(const p of M.pl){if(p.side!==s||p.slot===0||p.gone)continue;const d=Math.hypot(p.x-M.ball.x,p.y-M.ball.y);if(d>.2)continue;const q=P[p.id],v=(q.st[4]+8*hasPS(q,'int')+6*hasPS(q,'bru'))/(1+d*14);if(v>bv){bv=v;b=p}}return b||nearest(s)}
function nextMinute(){M.sp=null;M.bdead=0;M.held=null;M.bhide=0;M.pl.forEach(p=>{if(p.faceX)p.faceX=0});
 if(M.min===45&&!M.ht){M.ht=1;M.htg=[...M.g];banner('Half time');SFX.whistle(2);M.q.push({k:'wait',d:1300,hl:1},M.script?{k:'call',fn:()=>{kickoff(1);feed(M,'The second half is underway.')}}:{k:'call',fn:openHT});return}
 if(M.min>=90){endMatch();return}
 if(M.carrier&&M.carrier.slot===0&&!M.carrier.gone){M.q.push({k:'dist',g:M.carrier,d:900});return}
 M.min++;setClk(M.min+"'");tire(M);if(!M.script)aiTick(M);
 const ev=M.script?JSON.parse(JSON.stringify(M.script[M.min]||{k:'none',side:R()<.5?0:1})):minuteEv(M),s=ev.side;M.posC[s]++;{const v=ev.k==='chance'?.55+Math.min(.45,(ev.xg||.1)*1.6):ev.k==='card'?.25:.12+R()*.22;M.mom[M.min]=(s?-1:1)*v;if(ev.k==='none'){if(R()<.045)M.co[s]++;if(R()<.21)M.fo[1-s]++}}$('#pb').style.width=(M.posC[0]/(M.posC[0]+M.posC[1])*100).toFixed(1)+'%';
 if(M.carSide!==s){const D=winner(s),bx=M.ball.x;if(M.carrier&&M.carrier.side!==s&&M.carrier.slot===0)M.q.push({k:'clear',s,d:900});else if(M.carrier&&M.carrier.side!==s&&M.carrier.slot>0&&(bx<.22||bx>.78)&&R()<.45)M.q.push({k:'outt',s,d:600});else if(D&&M.carrier&&!M.carrier.gone&&M.carrier.slot>0&&M.carrier.side!==s&&R()<.55)M.q.push({k:'tackle',by:D,d:640});else M.q.push({k:'pass',to:D,d:380,icpt:1})}
 const hs=s,adv=(g,hl)=>M.q.push({k:'adv',s,goal:g,n:0});
 if(ev.k==='chance'&&ev.sp==='pen'){adv(.78);const tk=pl(s,ev.sh),spot=[.5,s?1-11/105:11/105];
  M.q.push({k:'carry',d:3600,dist:.1,sprint:1,box:1,hl:1,hs},{k:'foul',d:620,hl:1,hs},{k:'call',fn:()=>{SFX.whistle(2);banner('Penalty!');feed(M,`PENALTY to ${esc(M.sq[s].ab)}! ${nm(M,s,ev.sh)} steps up.`,'rc');M.sp={k:'pen',s,tk}}},
   {k:'place',x:spot[0],y:spot[1],d:1100,tk,clear:1,hl:1,hs},{k:'wait',d:900,hl:1,hs},{k:'call',fn:()=>{const g=pl(1-s,0);if(g)setPose(g,'ready',2400)}},{k:'wait',d:900,hl:1,hs},{k:'meet',p:tk,d:1200,hl:1,hs},{k:'shot',ev,d:560,hl:1,hs})}
 else if(ev.k==='chance'&&ev.sp==='fk'){adv(.72);const tk=pl(s,ev.sh);
  M.q.push({k:'foul',d:620,hl:1,hs},{k:'call',fn:()=>{SFX.whistle(1);banner('Free kick');feed(M,`Free kick in a dangerous position. ${nm(M,s,ev.sh)} stands over it.`)}},
   {k:'place',here:1,fk:s+1,d:500,tk,hl:1,hs},{k:'call',fn:()=>{wall(1-s);M.sp={k:'fk',s,tk,cx:M.ball.x>.5?1:0};
    /* the taker walks to a spot a few metres behind the ball, slightly to the side, and waits there */
    const b0=M.ball,sx2=b0.x>.5?1:-1;tk.fkSpot=[clamp(b0.x+sx2*.02,.04,.96),clamp(b0.y-(s?1:-1)*.026,.02,.98)];tk.force=tk.fkSpot;tk.sprint=0;tk.walk=0}},
   {k:'until',d:3800,fn:()=>Math.hypot(tk.x-tk.fkSpot[0],tk.y-tk.fkSpot[1])<.008,hl:1,hs},{k:'call',fn:()=>{tk.force=[tk.x,tk.y];tk.vx=tk.vy=0}},{k:'wait',d:900,hl:1,hs},
   {k:'call',fn:()=>{tk.walk=1}},{k:'meet',p:tk,keep:1,d:1600,hl:1,hs},{k:'call',fn:()=>{tk.walk=0}},{k:'shot',ev,d:760,hl:1,hs,wall:1})}
 else if(ev.k==='chance'&&ev.sp==='corner'){adv(.68);const tk0=pl(s,ev.as),tk=tk0&&!tk0.gone?tk0:nearest(s),hd0=pl(s,ev.sh),hd=hd0&&!hd0.gone&&hd0!==tk?hd0:nearest(s,tk),cx=R()<.5?0:1,ax=cx?.993:.007,ay=s?.996:.004,o=cx?1:-1,oy=s?1:-1,curl=R()<.5?1:-1;
  const cr={k:'pass',to:hd,style:'cross',dead:1,corner:1,curl,d:1050,hl:1,hs};
  M.q.push({k:'block',cx,d:520,hl:1,hs},{k:'call',fn:()=>{banner('Corner');feed(M,`Corner for ${esc(M.sq[s].ab)}. ${nm(M,s,ev.as)} to take.`);M.bhide=1;const n=cx?1:-1,head=ev.ty==='head',zs=head?[[.5+n*.045,.958],[.5-n*.05,.955],[.5+n*.008,.946],[.5-n*.012,.905]]:[[.5-n*.01,.9],[.5+n*.01,.848],[.5-n*.06,.93]],z=zs[Math.floor(R()*zs.length)],Tx=z[0]+(R()-.5)*.012,Tu=z[1]+(R()-.5)*.006;
   M.sp={k:'corner',s,cx,tk,hd,hdT:[Tx,Tu],hdS:[clamp(Tx+(R()<.5?-1:1)*(.025+R()*.03),.36,.64),Tu-(.05+R()*.03)]};if(tk){tk.force=[ax+o*.03,ay+oy*.02];tk.sprint=1}}},
   {k:'wait',d:1000,hl:1,hs},{k:'call',fn:()=>{const B=M.ball;B.x=ax;B.y=ay;B.z=0;M.bhide=0}},{k:'wait',d:1600,hl:1,hs},
   {k:'meet',p:tk,at:[ax+o*.007,ay+oy*.005],d:900,hl:1,hs},{k:'call',fn:()=>{const T=M.sp&&M.sp.hdT;cr.force=T?[T[0],yOf(s,T[1])]:[.5,yOf(s,.92)]}},cr,{k:'shot',ev,d:420,hl:1,hs})}
 else if(ev.k==='chance'){adv(.6);const A=ev.as!=null?pl(s,ev.as):null,Sh=pl(s,ev.sh),sp=P[Sh.id],ap=A?P[A.id]:null,head=ev.ty==='head';
  if(A&&A!==Sh)M.q.push({k:'pass',to:A,d:430,near:1,hl:1,hs});
  if(ap&&A!==Sh&&(hasPS(ap,'tech')||ap.st[3]>=82)&&R()<.45)M.q.push({k:'skill',d:680,hl:1,hs});
  const box=[.3+R()*.4,s?.84+R()*.08:.08+R()*.08];
  if(head)M.q.push({k:'pass',to:Sh,d:820,force:[.4+R()*.2,s?.9:.1],style:'cross',hl:1,hs});
  else{const st=ap&&A!==Sh?(hasPS(ap,'inc')&&R()<.75?'through':hasPS(ap,'lng')&&R()<.65?'long':'short'):'short';
   if(A!==Sh)M.q.push({k:'pass',to:Sh,d:st==='through'?420:st==='long'?720:500,force:box,style:st,hl:1,hs});
   M.q.push({k:'meet',p:Sh,d:900,hl:1,hs});
   if((hasPS(sp,'tech')||sp.st[3]>=85)&&R()<.4)M.q.push({k:'skill',d:620,hl:1,hs});
   else if((hasPS(sp,'rap')||sp.st[0]>=88)&&R()<.5)M.q.push({k:'carry',d:520,dist:.06,sprint:1,hl:1,hs})}
  M.q.push({k:'shot',ev,d:ev.ty==='pow'?380:ev.ty==='fin'?640:ev.ty==='head'?420:540,hl:1,hs})}
 else{if(ev.k==='card'){const fo=pl(1-s,ev.p);M.q.push({k:'foul',by:fo,d:640,card:1},{k:'call',fn:()=>applyEv(M,ev)},{k:'place',here:1,d:500},{k:'meet',auto:1,d:1200})}
  else if(ev.k==='inj'){M.q.push({k:'call',fn:()=>{const v=pl(ev.side,ev.p);if(v){setPose(v,'fall',2200,R()<.5?-1:1);v.force=null}}},{k:'wait',d:900},{k:'call',fn:()=>applyEv(M,ev)})}
  const c=M.carrier;if(c&&c.side===s&&c.slot>0&&!c.gone){const cp=P[c.id];
   if((hasPS(cp,'tech')||cp.st[3]>=78)&&R()<.14+(cp.st[3]-70)/110)M.q.push({k:'skill',d:900});
   else if((hasPS(cp,'rap')||cp.st[0]>=86)&&R()<.25)M.q.push({k:'carry',d:620,dist:.12+R()*.08,sprint:1});
   else if(R()<.3)M.q.push({k:'carry',d:520,dist:.05+R()*.05});
   if(cp.st[3]<62&&R()<.1)M.q.push({k:'touch',d:460})}
  M.q.push({k:'pass',dyn:1,d:520+R()*140});
  if(ev.k==='none'&&R()<.045&&c&&c.side===s){const mates=M.pl.filter(p=>p.side===s&&p!==c&&!p.gone&&p.slot>0);if(mates.length)flavour(c,pick(mates))}}}
function startAct(a){a.t=0;const b=M.ball;
 /* nobody kicks a ball that is not at his feet: if it has run away from him, he steps up to it first */
 if((a.k==='pass'||a.k==='shot')&&!a.near&&!M.rep){const kp=a.k==='pass'?(a.throwin||a.icpt?null:M.carrier):(a.ev&&a.ev.ty!=='head'?pl(a.ev.side,a.ev.sh):null);
  if(kp&&!kp.gone&&kp.slot>0&&!M.gkb&&!M.held&&b.z<.3&&Math.hypot((kp.x-b.x)*68,(kp.y-b.y)*105)>1.3){const cp=Object.assign({},a,{near:1});for(const k in a)delete a[k];Object.assign(a,{k:'meet',p:kp,keep:1,d:800,hl:cp.hl,hs:cp.hs,t:0});M.q.unshift(cp);return startAct(a)}}
 /* never shoot from metres away: get the ball to the shooter first */
 if(a.k==='shot'&&!a.prep&&a.ev&&a.ev.sp!=='pen'){const sh0=pl(a.ev.side,a.ev.sh);if(sh0&&!sh0.gone&&Math.hypot((sh0.x-b.x)*68,(sh0.y-b.y)*105)>2.4){a.prep=1;M.q.unshift(Object.assign({},a,{prep:1}));const hl=a.hl,hs=a.hs,hdr=a.ev.ty==='head';for(const k in a)delete a[k];Object.assign(a,{k:'pass',to:sh0,d:hdr?760:420,style:hdr?'cross':'short',hl,hs,t:0})}}if(a.k==='rep'){const g=M.goalT||0,fr=(M.rec||[]).filter(f=>f.t>=g-3100&&f.t<=g+700);if(fr.length<20||M.speed>=4){a.d=0;return}
  M.rep={fr,t0:fr[0].t,tt:fr[0].t,end:fr[fr.length-1].t,g,ox:50,oy:50,save:{b:{...M.ball},c:M.carrier,pl:M.pl.map(p=>({x:p.x,y:p.y,ph:p.ph,pose:p.pose,pt:p.pt,pd:p.pd,dd:p.dd,vx:p.vx,vy:p.vy,force:p.force}))}};a.d=1e9;
  const gl=M.el.querySelector('.gol');if(gl)gl.className='gol';M.conf=[];M.btr=[];const r=M.el.querySelector('.rpl');r.classList.add('on');const cv=M.el.querySelector('.stage canvas');cv.classList.remove('hlz','zoom');cv.classList.add('rpz');return}
 if(a.hl&&!M.recOn&&a.k!=='wait'&&a.k!=='call'){M.rec=[];M.recOn=1}if(!a.hl)M.recOn=0;if(a.hl&&a.hs!=null&&!M.hlz){M.hlz=1;const cv=M.el.querySelector('.stage canvas');if(cv){cv.style.transformOrigin='50% '+(a.hs?'84%':'16%');cv.classList.add('hlz')}}
 const quiet=M.speed>=4&&!a.hl;
 if(a.k==='call'){a.fn();a.d=0;return}
 if(a.k==='intro'){M.intro={t:0};M.preIntro=0;const rowX=i=>M.introE?.02+i*.021:.29+i*.042;M.pl.forEach(p=>{p.walk=M.introE?.6:1;p.force=[rowX(p.slot),(p.side===1)===!!M.introE?.482:.518]});if(M.ref){M.ref.force=[M.introE?.262:.245,.5]}/* already on their way out: eight metres to go, at a walk */if(!M.introE&&M.g3){for(const p of M.pl){p.x=p.force[0]-.125;p.y=p.force[1];p.vx=p.vy=0}if(M.ref){M.ref.x=M.ref.force[0]+.30;M.ref.y=.5;M.ref.force=[.80,.5]}}ambLevel(.1);return}
 if(a.k==='adv'){const c=M.carrier;if(!c||c.side!==a.s||c.slot===0&&a.n>3){a.d=0;if(!c||c.side!==a.s)return}
  const prog=c?(c.side?c.y:1-c.y):1;if(!c||prog>=a.goal||a.n>=9){a.d=0;return}
  const mates=M.pl.filter(p=>p.side===c.side&&p!==c&&!p.gone&&p.slot>0),fw=p=>c.side?p.y-c.y:c.y-p.y,ahead=mates.filter(p=>fw(p)>.05&&Math.hypot(p.x-c.x,p.y-c.y)<.38);
  M.q.unshift({k:'adv',s:a.s,goal:a.goal,n:a.n+1});
  if(ahead.length&&(R()<.7||c.slot===0||a.n>5)){const to=ahead[wi(ahead.map(p=>1+fw(p)*4))];Object.assign(a,{k:'pass',to,d:460+R()*140,style:'short',adv:0})}
  else{Object.assign(a,{k:'carry',d:560,dist:.08+R()*.06,sprint:hasPS(P[c.id],'rap')?1:0})}}
 if(a.k==='pass'&&a.dyn){const c=M.carrier,s0=c?c.side:M.carSide,mates=M.pl.filter(p=>p.side===s0&&p!==c&&!p.gone),bx=M.ball.x,by=M.ball.y,nearM=mates.filter(p=>Math.hypot(p.x-bx,p.y-by)<.36),pool=nearM.length?nearM:mates;
  let to=pool[wi(pool.map(p=>p.slot===0?.15:1+(s0?p.y:1-p.y)))],style='short';const cp=c?P[c.id]:null;
  if(cp&&hasPS(cp,'lng')&&R()<.4){const far=mates.filter(p=>p.slot>0&&Math.abs(p.x-c.x)>.35&&Math.hypot(p.x-c.x,p.y-c.y)<.7);if(far.length){to=pick(far);style='long';a.d=760}}
  else if(cp&&hasPS(cp,'inc')&&R()<.4){const fwd=mates.filter(p=>p.slot>0&&(s0?p.y>c.y+.1:p.y<c.y-.1)&&Math.hypot(p.x-c.x,p.y-c.y)<.45);if(fwd.length){to=pick(fwd);style='through';a.d=440}}
  a.to=to;a.style=style}
 if(a.k==='place'){a.fx=b.x;a.fy=b.y;a.tx=a.here?clamp(b.x,.12,.88):a.x;a.ty=a.here?(a.fk?(a.fk>1?clamp(b.y,.735,.8):clamp(b.y,.2,.265)):b.y):a.y;if(a.fk)a.tx=clamp(a.tx,.3,.7);a.lift=a.here?0:.12;M.carrier=null;M.recv=null;M.loose=null;if(a.pop)M.bhide=1;
  if(a.tk){const dir=a.tk.side?-1:1;a.tk.force=[clamp(a.tx+(a.tx<.5?-.02:.02)*(a.ty<.02||a.ty>.98?1:0),0,1),clamp(a.ty+dir*.03,-.01,1.01)]}
  if(a.clear){const s=a.tk.side,gk=pl(1-s,0);if(gk)gk.force=[.5,s?.995:.005];}return}
 if(a.k==='dist')distribute(a);
 if(a.k==='clear'){const g=M.carrier;if(g&&g.slot===0){const gs=g.side,lu=.5+R()*.18,lx=.28+R()*.44,ly=yOf(gs,lu),D=M.pl.filter(p=>p.side===a.s&&p.slot>0&&!p.gone).sort((x,y)=>Math.hypot(x.x-lx,x.y-ly)-Math.hypot(y.x-lx,y.y-ly))[0];Object.assign(a,{k:'pass',to:D,force:[lx,ly],style:'long',clr:1})}else Object.assign(a,{k:'pass',to:winner(a.s),icpt:1})}
 if(a.k==='pass'&&a.icpt&&M.carrier&&a.to&&M.carrier.side!==a.to.side&&M.carrier.slot>0){const f=M.carrier,mates=M.pl.filter(p=>p.side===f.side&&p!==f&&p.slot>0&&!p.gone&&Math.hypot(p.x-f.x,p.y-f.y)<.35);if(mates.length){const m=pick(mates),k2=.45+R()*.2,ix=f.x+(m.x-f.x)*k2,iy=f.y+(m.y-f.y)*k2,it=M.pl.filter(p=>p.side===a.to.side&&p.slot>0&&!p.gone).sort((x,y)=>Math.hypot(x.x-ix,x.y-iy)-Math.hypot(y.x-ix,y.y-iy))[0];if(it){a.to=it;a.force=[ix,iy]}}}
 if(a.k==='outt'){const c=M.carrier;if(!c){a.d=0;return}const sd=b.x<.5?0:1,lx=sd?1.022:-.022,fwd=c.side?1:-1;a.fx=b.x;a.fy=b.y;a.tx=lx;a.ty=clamp(b.y+fwd*(.025+R()*.04),.04,.96);a.lift=.04;setPose(c,'kick',280,lx<.5?-1:1);M.carrier=null;M.recv=null;M.loose=null;
  const s=a.s,ty=a.ty,th=M.pl.filter(p=>p.side===s&&p.slot>0&&!p.gone).sort((x,y)=>Math.hypot(x.x-lx,x.y-ty)-Math.hypot(y.x-lx,y.y-ty))[0];
  M.q.unshift({k:'call',fn:()=>{feed(M,`Throw-in to ${esc(M.sq[s].ab)}.`,'fl');M.sp={k:'throw',s,x:sd,y:ty,tk:th}}},{k:'pick',p:th,d:2600},{k:'wait',d:650},{k:'throw',p:th,d:390});M.carSide=s;return}
 if(a.k==='pick'){if(!a.p||a.p.gone){a.d=0;return}a.p.sprint=1;return}
 if(a.k==='throw'){if(!a.p||M.held!==a.p){a.d=0;return}setPose(a.p,'throwin',720);return}
 if(a.k==='meet'){if(a.auto)a.p=nearest(M.carSide);if(!a.p||a.p.gone){a.d=0;return}a.p.force=[b.x,b.y];M.carrier=null;return}
 if(a.k==='foul'){const c=M.carrier;if(!c){a.d=0;return}const D=a.by&&!a.by.gone?a.by:nearest(1-c.side);if(!D){a.d=0;return}a.c=c;a.D=D;D.force=[c.x,c.y];D.sprint=1;return}
 if(a.k==='block'){const c=M.carrier;a.D=nearest(1-(c?c.side:M.carSide));a.fx=b.x;a.fy=b.y;const s=c?c.side:M.carSide;a.tx=a.cx<.5?.12+R()*.1:.78+R()*.1;a.ty=s?1.03:-.03;a.lift=.35;M.carrier=null;M.recv=null;if(c)setPose(c,'kick',260,a.tx<c.x?-1:1);if(a.D){setPose(a.D,'slide',520,a.tx<a.D.x?-1:1);a.D.vx=(b.x-a.D.x)*.003;a.D.vy=(b.y-a.D.y)*.003}SFX.kick(1.2);return}
 if(a.k==='carry'||a.k==='skill'||a.k==='touch'){const c=M.carrier;if(!c||c.slot===0){a.d=0;return}a.c=c;const dir=c.side?1:-1;
  if(a.k==='carry'){c.force=a.box?[clamp(.5+(c.x-.5)*.4,.25,.75),c.side?.88:.12]:[clamp(c.x+(R()-.5)*.1,.06,.94),clamp(c.y+dir*a.dist,.05,.95)];if(a.sprint){c.sprint=1;if(!psTag(c,'rap')&&a.hl)tagP(c,'Burst of pace')}}
  if(a.k==='skill')skStart(a,c,dir);
  if(a.k==='touch'){M.carrier=null;a.bx=b.x+(R()-.5)*.04;a.by=b.y+dir*.06;c.force=[a.bx,a.by]}
  return}
 if(a.k==='tackle'){const c=M.carrier,D=a.by;if(!c||!D||c.gone){a.d=0;M.q.unshift({k:'pass',to:D||nearest(1-M.carSide),d:380,icpt:1});return}a.c=c;D.force=[c.x,c.y];D.sprint=1;return}
 if(a.k==='pass'){if(!a.to){a.d=0;return}const from=M.carrier;if(!quiet)SFX.kick(a.style==='long'||a.style==='cross'?1:.6);if(a.style==='long'||a.style==='cross')(M.rings=M.rings||[]).push({x:b.x,y:b.y,t:performance.now(),k:.7});ambLevel(.05+.05*(a.to.side?a.to.y:1-a.to.y)**2);
  if(from){const dl=Math.hypot(from.x-a.to.x,from.y-a.to.y);if(a.throwin){}else if(from.slot===0&&dl<.32&&!a.icpt){setPose(from,'throw',420);a.lift=.2}else setPose(from,'kick',from.slot===0?420:300,from.x<(a.force?a.force[0]:a.to.x)?1:-1);if(a.style==='through')psTag(from,'inc');if(a.style==='long'||(a.style==='cross'&&!a.dead))psTag(from,'lng');if(a.dead)psTag(from,'dead')}
  if(a.icpt){psTag(a.to,'int')||(a.hl&&tagP(a.to,'Interception'))}
  if(a.force)a.to.force=a.force;M.loose=null;a.fx=b.x;a.fy=b.y;a.tx=a.force?a.force[0]:a.to.x;a.ty=(a.force?a.force[1]:a.to.y)+(a.to.side?.012:-.012);if(a.curl){const mx=(a.fx+a.tx)/2,my=(a.fy+a.ty)/2,dx=a.tx-a.fx,dy=a.ty-a.fy,L=Math.hypot(dx,dy)||1;a.cx=mx-dy/L*a.curl*.06;a.cy=my+dx/L*a.curl*.06}if(a.corner&&M.sp){M.sp.go=1;M.sp.land=[a.tx,a.ty]}
  if(from&&!a.force&&!a.icpt){const pa=P[from.id].st[2];if(pa<78){const e=(78-pa)/100*.09;a.tx+=(R()-.5)*2*e;a.ty+=(R()-.5)*e}}
  a.pa=from&&from.slot>0&&!a.dead&&!a.throwin&&!a.icpt?P[from.id].st[2]:0;
  if(a.force&&a.to&&!a.corner){const r=a.to,rd=Math.hypot(a.tx-r.x,a.ty-r.y),rdm=Math.hypot((a.tx-r.x)*68,(a.ty-r.y)*105),reach=rd*Math.min(1,(6.3+4.4*(r.spd/.00017-.55)/.8)*1.05*(a.d||600)/1000/Math.max(.01,rdm));if(rd>reach+1e-9){if(a.style==='cross'){a.d=Math.min(1700,rd/(r.spd*1.5)*1.1);r.sprint=1}else{const k=reach/rd;a.tx=r.x+(a.tx-r.x)*k;a.ty=r.y+(a.ty-r.y)*k;r.force=[a.tx,a.ty-(r.side?.012:-.012)]}}}
  const L=Math.hypot(a.tx-a.fx,a.ty-a.fy);if(!a.hl||!a.force)a.d=a.style==='long'||a.style==='cross'?clamp(520+L*900,650,1250):clamp(240+L*1100,300,1000);else a.d=Math.max(a.d,clamp(260+L*1000,320,1100));
  /* a good passer zips it along the grass, a poor one floats it or lets it run off line */
  if(a.pa&&a.style!=='cross'){const q=a.pa;a.d=Math.round(a.d*clamp(1+(80-q)/100*.85,.84,1.32));if(q<72&&a.cx==null&&L>.08){const mx=(a.fx+a.tx)/2,my=(a.fy+a.ty)/2,dx=a.tx-a.fx,dy=a.ty-a.fy,w=(Math.random()<.5?-1:1)*(72-q)/100*.35*L;a.cx=mx-dy/L*w;a.cy=my+dx/L*w}}
  a.lift=a.style==='long'||a.style==='cross'?1+L:a.style==='through'?.02:L>.3?.5:a.pa&&a.pa<68?.16:.05;a.trail=a.style==='through'||a.style==='long'||a.style==='cross';if(a.throwin){a.lift=.2;a.z0=.85;a.trail=0}
  M.carrier=null;M.recv=a.to;if(a.style==='through'&&a.to)a.to.sprint=1;
  if((a.corner||a.dead||a.throwin)&&from){from.sprint=0;from.force=null;from.walk=1;setTimeout(()=>{if(from)from.walk=0},2800)}
  {const nx=M.q[0];a.hh=a.style==='cross'&&!!(nx&&nx.k==='shot'&&nx.ev&&nx.ev.ty==='head');if(a.hh){a.lift=.55+L*.45;a.zE=.95;a.zq=1;if(a.to&&!a.corner){a.to.force=[a.tx,a.ty-(a.to.side?.012:-.012)];a.to.sprint=1}}}
  if(a.corner&&a.force&&a.to){const r=a.to,dist=Math.hypot(a.force[0]-r.x,a.force[1]-r.y),walk=r.spd*.95,run=r.spd*1.3,need=dist/(a.d*.8),spr=need>walk;M.recv=null;r.force=null;a.run={p:r,spr,t0:clamp(1-dist/((spr?run:walk)*.93)/a.d,.12,.8)}}}
 if(a.k==='shot'){const ev=a.ev,s=ev.side,g=pl(1-s,0),sh=pl(s,ev.sh);M.pend=ev;const so=sh&&sh.slot>0?P[sh.id].st[1]:70;if(sh&&ev.ty!=='head'&&ev.sp!=='pen')a.d=Math.round(a.d*clamp(1+(80-so)/100*.9,.8,1.35));SFX.kick(ev.ty==='pow'?2.2:1.6);{const nw=performance.now(),pw=ev.ty==='pow';const kf=clamp((so-55)/35,0,1);M.hitT=nw+(pw?95:60)*(.6+kf*.6);M.shkT=nw+320;M.shkA=(pw?6:3.5)*(.5+kf*.8);(M.rings=M.rings||[]).push({x:b.x,y:b.y,t:nw,k:(pw?1.5:1.1)*(.7+kf*.5)})}ambLevel(.13);a.fx=b.x;a.fy=b.y;M.carrier=null;M.recv=null;a.g=g;a.trail=1;
  if(ev.ty==='head'&&(M.hdz||b.z)>.3){b.z=M.hdz||b.z;a.z0=b.z;a.hd=1}M.hdz=0;
  if(sh){if(ev.ty==='head'){if(sh.pose!=='jump'){setPose(sh,'jump',560);psTag(sh,'aer')}}else{setPose(sh,'kick',300,R()<.5?-1:1);if(ev.ty==='fin'||ev.ty==='pow')psTag(sh,ev.ty);if(ev.sp==='fk'||ev.sp==='pen')psTag(sh,'dead')}}
  if(ev.res==='goal'){const xc=.5+(R()<.5?-1:1)*(.006+R()*.036);a.ty=s?1.015:-.015;const gl=s?1:0,k=Math.abs(gl-a.fy)>.01?(a.ty-a.fy)/(gl-a.fy):1;a.tx=clamp(a.fx+(xc-a.fx)*k,.456,.544);a.lift=ev.ty==='pow'?.25:ev.ty==='head'?.35:.45}
  else if(ev.res==='save')svPlan(a,g,ev)
  else{const xc=.5+(R()<.5?-1:1)*(.068+R()*.06);a.ty=s?1.04:-.04;const gl=s?1:0,k=Math.abs(gl-a.fy)>.01?(a.ty-a.fy)/(gl-a.fy):1;a.tx=a.fx+(xc-a.fx)*k;a.lift=R()<.5?1.2:.3}
  if(a.hd)a.lift=Math.min(a.lift,.08);
  if(ev.ty==='fin'||ev.sp==='fk'){const mx=(a.fx+a.tx)/2,my=(a.fy+a.ty)/2,dx=a.tx-a.fx,dy=a.ty-a.fy,L=Math.hypot(dx,dy)||1,cu=(R()<.5?-1:1)*(ev.sp==='fk'?.09:.07)*Math.min(1,L*3);a.cx=mx-dy/L*cu;a.cy=my+dx/L*cu;
   /* a goal must cross the line between the posts: straighten the curl until it does */
   if(ev.res!=='save'){const gy=s?1:0,inG=ev.res==='goal';let ok=0;for(let k=0;k<6&&!ok;k++){ok=1;for(let i=1;i<=120;i++){const e=i/120,u=1-e,x=u*u*a.fx+2*u*e*a.cx+e*e*a.tx,y=u*u*a.fy+2*u*e*a.cy+e*e*a.ty;if((s?y>=gy:y<=gy)){ok=inG?Math.abs(x-.5)<.046:Math.abs(x-.5)>.062;break}}if(!ok){a.cx=mx+(a.cx-mx)*.5;a.cy=my+(a.cy-my)*.5}}if(!ok){a.cx=null;a.cy=null}}}
  a.gd=a.tx<g.x?-1:1;a.dive=!a.sv&&(ev.res!=='miss'||R()<.5);if(a.wall&&M.wallP){M.wallP.forEach(p=>setPose(p,'jump',520));setTimeout(()=>{if(M&&M.wallP){M.wallP.forEach(p=>p.force=null);M.wallP=null}},700)}}}
/* skill moves: what a dribbler can pull off depends on his dribbling */
const SKN={body:'Body feint',drag:'Sole drag',step:'Step-over',cro:'La Croqueta',elas:'Elastico',roul:'Roulette',nut:'Nutmeg!',rain:'Rainbow flick'},SKD={step:1150,cro:820,elas:900,roul:1100,nut:1150,rain:1250};
function skStart(a,c,dir){const q=P[c.id],dr=q.st[3],tech=hasPS(q,'tech'),D=nearest(1-c.side,null),dD=D?Math.hypot(D.x-c.x,D.y-c.y):9;
 const pool=['cro','step'];if(dr>=78||tech)pool.push('elas','step');if(dr>=83||tech)pool.push('roul');if((dr>=83||tech)&&dD<.12)pool.push('nut');if((dr>=87||tech>1)&&dD<.12)pool.push('rain');
 a.mv=pool[Math.floor(R()*pool.length)];a.sd=R()<.5?-1:1;a.dir=dir;a.x0=c.x;a.y0=c.y;a.d=SKD[a.mv];a.D=D&&dD<.2?D:null;
 /* the defender closes him down, so the trick has someone to beat */
 if(a.D){a.D.force=[clamp(c.x+(R()-.5)*.01,.04,.96),clamp(c.y+dir*.045,.03,.97)];a.D.sprint=1}
 c.force=[c.x,c.y+dir*.004];c.sprint=0;
 if(a.mv==='nut'||a.mv==='rain'){const L=a.D;a.bt=[clamp(L.x+(L.x-c.x)*.4,.04,.96),clamp(L.y+dir*(a.mv==='rain'?.06:.05),.03,.97)]}
 tagP(c,SKN[a.mv],dr>=88||tech>1)}
function skTick(a,t){const c=a.c,b=M.ball,sd=a.sd,dir=a.dir,D=a.D,mv=a.mv;if(!mv)return;
 const foot=(lat,fw)=>{b.x+=(c.x+lat-b.x)*.45;b.y+=(c.y+dir*fw-b.y)*.45;b.z*=.6},go=(lx,fy)=>{c.force=[clamp(a.x0+lx,.04,.96),clamp(a.y0+dir*fy,.03,.97)]},once=(k,fn)=>{if(!a['_'+k]){a['_'+k]=1;fn()}};
 const beat=(at,fallP)=>{if(D&&t>at)once('lunge',()=>{setPose(D,'lunge',420,sd);D.force=null;D.sprint=0;if(R()<fallP)setTimeout(()=>{if(M&&D.pose!=='fall'){setPose(D,'fall',900,sd);dust(D.x,D.y,6)}},260)})};
 if(mv==='step'){/* two step-overs on the spot, then away the other way */
  if(t<.55){once('p',()=>setPose(c,'stepover',a.d*.55,sd));go(0,.004);foot(0,.013);if(D&&t>.25)D.force=[clamp(a.x0+sd*.025,.04,.96),D.force?D.force[1]:D.y]}
  else{once('go',()=>{c.sprint=1;SFX.kick(.4)});go(-sd*.065,.065);foot(-sd*.004,.016)}beat(.55,.35)}
 else if(mv==='cro'){/* ball slipped from one foot to the other, then a burst */
  if(t<.3){go(0,.003);foot(sd*.007,.01)}else if(t<.45){once('p',()=>setPose(c,'skill',300,-sd));foot(-sd*.012,.01)}else{once('go',()=>{c.sprint=1;SFX.kick(.35)});go(-sd*.06,.05);foot(-sd*.004,.015)}beat(.42,.25)}
 else if(mv==='elas'){/* out with the outside of the foot, snapped back inside */
  if(t<.28){once('p',()=>setPose(c,'skill',a.d*.4,sd));go(sd*.006,.004);foot(sd*.017,.008)}else if(t<.42){foot(-sd*.017,.01)}else{once('go',()=>{c.sprint=1;SFX.kick(.4)});go(-sd*.06,.06);foot(-sd*.004,.016)}beat(.3,.45)}
 else if(mv==='roul'){/* a full spin, dragging the ball round with the sole */
  once('p',()=>setPose(c,'spin',a.d*.75,sd));const k=Math.min(1,t/.75),th=k*Math.PI*2;go(sd*.045*Math.sin(Math.PI*k*.9),.06*k);
  if(t<.75){b.x=c.x+Math.sin(th)*sd*.011;b.y=c.y+dir*Math.cos(th)*.011;b.z=0}else{once('go',()=>c.sprint=1);go(sd*.04,.1);foot(0,.015)}beat(.25,.3)}
 else if((mv==='nut'||mv==='rain')&&a.bt){/* through his legs, or over his head, and round him to collect it */
  const T=a.bt,rain=mv==='rain',t0=.12,t1=rain?.7:.5;
  if(t>=t0&&a.bx0==null){a.bx0=b.x;a.by0=b.y}
  if(t<t0){once('p',()=>setPose(c,'kick',260,sd));foot(0,.01)}
  else if(t<t1){once('k',()=>{SFX.kick(rain?.5:.7);c.sprint=1;if(D&&rain&&R()<.6)setTimeout(()=>{if(M)setPose(D,'jump',520)},120);if(D){D.force=null;D.sprint=0}});const k=(t-t0)/(t1-t0),e=rain?k:1-(1-k)**2;b.x=a.bx0+(T[0]-a.bx0)*e;b.y=a.by0+(T[1]-a.by0)*e;b.z=rain?.95*Math.sin(Math.PI*k):0}
  else{b.z=0;once('land',()=>{if(rain)M.bounce={t:0};if(D&&!rain&&R()<.5)setPose(D,'dejected',900)})}
  if(t>=t0){const around=D?[D.x-sd*.035,D.y]:T,past=Math.hypot(c.x-T[0],c.y-T[1])<.05||dir*(c.y-(D?D.y:T[1]))>0;c.force=past?[T[0],T[1]]:around;c.sprint=1}
  if(t>.9&&Math.hypot(c.x-b.x,c.y-b.y)<.05)foot(0,.012);if(t>.94&&Math.hypot(c.x-b.x,c.y-b.y)>.03&&(a.ext=(a.ext||0)+1)<120)a.t=a.d*.94}
 else{go(0,.02);foot(0,.012)}}
/* if a team-mate is standing right by a free ball while the chosen player is still far away, the near one takes it */
function closerMate(p){if(!p||M.sp)return p;const b=M.ball,dp=Math.hypot(p.x-b.x,p.y-b.y);if(dp<.06)return p;let best=p,bd=.028;for(const q of M.pl){if(q===p||q.gone||q.side!==p.side||q.slot===0)continue;const d=Math.hypot(q.x-b.x,q.y-b.y);if(d<bd){bd=d;best=q}}return best}
/* keeper saves: the ball is aimed at where his hands will be, so they really meet */
const GK_REACH=.028;
/* where a keeper's hands are, relative to his feet: dx across the pitch, z as ball height */
function gkHand(g){
 if(g.pose==='hold')return{dx:0,z:.54};const dv=g.pose==='dive',u=dv?clamp(g.pt/g.pd,0,1):1,r=Math.min(1.35,u*4),L=dv?Math.sin(Math.PI*Math.min(1,u*1.6))*(2+.8*hasPS(P[g.id],'far')):0;
 return{dx:2.078*VZ*Math.sin(r)/68,z:.3125*(L+7*Math.cos(r))/3.2}}
function svPlan(a,g,ev){a.ty=g.y;a.lift=.3;M.recv=null;g.force=[g.x,g.y];
 let ty=R()<(ev.ty==='head'?.45:.28)?'catch':R()<.45?'dcatch':'parry';if(ev.ty==='pow'&&ty==='dcatch'&&R()<.6)ty='parry';
 if(ty!=='catch'){let dd=R()<.5?-1:1;const room=d=>d>0?.548-g.x:g.x-.452;if(room(dd)<GK_REACH+.006)dd=-dd;
  if(room(dd)>=GK_REACH+.006){const D=Math.min(.02,(room(dd)-GK_REACH)*(.3+R()*.7)),cx=g.x+dd*(D+GK_REACH);a.sv={ty,dd,D,cx};a.tx=cx;a.zE=.33;return}}
 const cx=clamp(g.x+(R()-.5)*.012,.45,.55);g.force=[cx,g.y];a.sv={ty:'catch',cx};a.tx=cx;a.zE=.5;a.lift=.12}
function svTick(a,t){const g=a.g,v=a.sv;if(!g)return;
 if(v.ty==='catch'){if(!v.p&&t>.5){v.p=1;setPose(g,'ready',Math.max(150,a.d*.55))}a.tx=g.x;a.ty=g.y;return}
 if(!v.p&&t>=1-330/a.d){v.p=1;g.force=null;setPose(g,'dive',900,v.dd);g.dvx=v.dd*v.D/269.5}
 if(v.p&&g.pose==='dive'){const h=gkHand(g);a.tx=g.x+v.dd*h.dx;a.ty=g.y;a.zE=h.z}}
function endAct(a){
 if(a.k==='rep'){const R0=M.rep;M.rep=null;if(R0&&R0.save){const sv=R0.save;Object.assign(M.ball,sv.b);M.carrier=sv.c;M.pl.forEach((p,i)=>Object.assign(p,sv.pl[i]))}M.btr=[];M.el.querySelector('.rpl').classList.remove('on');const cv=M.el.querySelector('.stage canvas');cv.classList.remove('rpz','hlz');cv.style.transformOrigin='50% 50%';return}
 if(a.c){a.c.force=null;a.c.sprint=0}
 if(a.k==='touch'&&a.c){M.carrier=a.c}
 if(a.k==='pick'&&a.p){M.held=a.p;a.p.sprint=0;a.p.force=[a.p.x,a.p.y];a.p.faceX=a.p.x<.5?1:-1}
 if(a.k==='throw'&&a.p){const th=a.p,S=M.sp;let to=null,bv=-1;if(S&&S.opts)for(const [p] of S.opts){if(p.gone)continue;const od=Math.min(...M.pl.filter(o=>o.side!==th.side&&!o.gone).map(o=>Math.hypot(o.x-p.x,o.y-p.y)));const v=od+R()*.03;if(v>bv){bv=v;to=p}}if(!to)to=nearest(th.side,th);M.held=null;M.carrier=th;M.q.unshift({k:'pass',to,d:560,throwin:1},{k:'call',fn:()=>{th.force=null;th.faceX=0;M.sp=null}})}
 if(a.k==='parry'){M.bounce={t:0}}
 if(a.k==='place'&&a.pop){const B=M.ball;B.x=a.tx;B.y=a.ty;B.z=0;M.bhide=0}
 if(a.k==='intro'){M.intro=null;M.pl.forEach(p=>{p.walk=0;p.faceCam=0})}
 if(a.k==='skill'){if(a.D){a.D.force=null;a.D.sprint=0}if(a.c){M.carrier=a.c}}
 if(a.k==='tackle'&&a.by){a.by.force=null;a.by.sprint=0}
 if(a.k==='pass'&&a.hj){M.hdz=M.ball.z;if(a.to){M.loose=null;M.carrier=a.to;M.carSide=a.to.side}}
 if(a.k==='pass'&&a.to&&a.lift>.6&&!a.hj){const dd=Math.hypot(a.to.x-M.ball.x,a.to.y-M.ball.y);if(dd<.05){const op=nearest(1-a.to.side);if(op&&Math.hypot(op.x-a.to.x,op.y-a.to.y)<.05){setPose(a.to,'jump',480);setPose(op,'jump',480)}else setPose(a.to,'chest',320)}else M.bounce={t:0}}
 if(a.k==='pass'&&a.duel){a.duel.force=null;a.duel.sprint=0}
 if(a.k==='pass'&&a.to){M.carSide=a.to.side;M.recv=null;a.to.sprint=0;if(Math.hypot(a.to.x-M.ball.x,a.to.y-M.ball.y)>.035&&!a.hj){M.loose=a.to;M.looseT=0;M.carrier=null}else{M.carrier=a.to;if(!a.to.pose&&!(a.lift>.6)&&a.to.slot>0)setPose(a.to,'trap',300,M.ball.x>a.to.x?1:-1);
   /* heavy first touch: the poorer his control, the more often the ball gets away a few metres */
   const nx=M.q[0],dr=P[a.to.id].st[3];if(a.to.slot>0&&!a.hh&&!a.corner&&!a.icpt&&(!nx||(nx.k!=='shot'&&nx.k!=='foul'&&nx.k!=='tackle'))&&Math.random()<clamp((78-dr)/70,0,.38)){const dx=a.tx-a.fx,dy=a.ty-a.fy,L2=Math.hypot(dx,dy)||1,k=.038+Math.random()*.025,B0=M.ball;M.carrier=null;SFX.kick(.35);if(a.hl&&a.to.side===0)tagP(a.to,'Heavy touch');M.q.unshift({k:'parry',fx:B0.x,fy:B0.y,tx:clamp(B0.x+dx/L2*k+(Math.random()-.5)*.02,.03,.97),ty:clamp(B0.y+dy/L2*k,.03,.97),lift:.1,z0:0,d:420},{k:'meet',p:a.to,keep:1,d:1200})}}}
 if(a.k==='meet'&&a.chasers)a.chasers.forEach(p=>{p.force=null;p.sprint=0});
 if(a.k==='meet'&&a.p){a.p.force=null;M.carrier=a.p;M.bdead=0;M.carSide=a.p.side;M.loose=null;if(a.ko)M.setup=0}
 if(a.k==='foul'&&a.D){a.D.force=null;a.D.sprint=0}
 if(a.k==='place'&&a.tk&&!a.clear){a.tk.force=null}
 if(a.k==='place'&&a.clear){M.pl.forEach(p=>{if(p!==a.tk&&p.slot>0)p.force=p.force})}
 if(a.k==='shot'){const ev=a.ev,s=ev.side;M.pend=null;M.recv=null;M.sp=null;M.bhide=0;M.held=null;M.pl.forEach(p=>{p.force=null;p.sprint=0});M.recOn=0;applyEv(M,ev);setTimeout(()=>{if(M&&M.el){const cv=M.el.querySelector('.stage canvas');if(cv)cv.classList.remove('hlz');M.hlz=0}},ev.res==='goal'?1600:500);
  if(ev.res==='goal'){SFX.roar();ambLevel(.08);$('#g'+s).textContent=M.g[s];sbGoal(s);M.net={s,t:0,x:M.ball.x};M.goalT=performance.now();
   M.pl.filter(p=>p.side!==s&&p.slot>0&&!p.gone&&R()<.6).forEach(p=>setPose(p,'dejected',1800+R()*900));const sc=pl(s,ev.sh);if(sc){const cx=R()<.5?.05:.95,cy=s?.96:.04;sc.force=[cx,cy];sc.sprint=1;setPose(sc,R()<.35?'kneeslide':'celeb',3600);M.pl.filter(p=>p.side===s&&p!==sc&&p.slot>0&&!p.gone).sort((x,y)=>Math.hypot(x.x-sc.x,x.y-sc.y)-Math.hypot(y.x-sc.x,y.y-sc.y)).slice(0,3).forEach((p,i)=>{p.force=[cx+(cx<.5?1:-1)*(.04+i*.03),cy+(s?-1:1)*(.03+i*.02)];p.sprint=1;setPose(p,'celeb',3000)})}
   celebrate(s,P[M.sq[s].xi[ev.sh]].last,pl(s,ev.sh));M.q.unshift({k:'wait',d:2300,hl:1},{k:'rep',hl:1,hs:s},{k:'call',fn:()=>kickoff(1-s)})}
  else{SFX.ooh();ambLevel(.06);const g=pl(1-s,0);if(ev.res==='save'){if(!psTag(g,'far'))psTag(g,'refl');M.carSide=1-s;M.recv=null;const v=a.sv||{ty:'catch'};
    if(v.ty==='catch'){M.carrier=g;M.ball.z=0;M.q.unshift({k:'call',fn:()=>setPose(g,'hold',1100)},{k:'wait',d:900,hl:1})}
    else if(v.ty==='dcatch'){M.carrier=null;M.gkb={g,dd:v.dd};SFX.kick(.5);const left=g.pose==='dive'?Math.max(0,g.pd-g.pt):0;M.q.unshift({k:'wait',d:left+300,hl:1},{k:'call',fn:()=>{M.gkb=null;M.carrier=g;M.ball.z=0;setPose(g,'hold',1100)}},{k:'wait',d:800,hl:1})}
    else{M.carrier=null;SFX.kick(.9);const B=M.ball,att=M.pl.filter(p=>p.side===s&&!p.gone);let rx=.5,ry=.9,bs=-1;for(let i=0;i<6;i++){const x=clamp(B.x+v.dd*(.03+R()*.06),.3,.7),y=s?1-(.06+R()*.07):.06+R()*.07,d=Math.min(9,...att.map(p=>Math.hypot(p.x-x,p.y-y)));if(d>bs){bs=d;rx=x;ry=y}}const D=M.pl.filter(p=>p.side===g.side&&p.slot>0&&!p.gone).sort((p,q)=>Math.hypot(p.x-rx,p.y-ry)-Math.hypot(q.x-rx,q.y-ry))[0],dD=D?Math.hypot(D.x-rx,D.y-ry):9;
     /* a defender on the spot cleans it up; otherwise the keeper gets up and gathers it */
     if(D&&dD<.11)M.q.unshift({k:'parry',fx:B.x,fy:B.y,tx:rx,ty:ry,lift:.2+R()*.2,z0:B.z,d:520,hl:1},{k:'meet',p:D,d:1600,hl:1,chase:s},{k:'wait',d:300,hl:1});
     else M.q.unshift({k:'parry',fx:B.x,fy:B.y,tx:rx,ty:ry,lift:.2+R()*.2,z0:B.z,d:520,hl:1},{k:'meet',p:g,d:2600,hl:1,chase:s},{k:'call',fn:()=>setPose(g,'hold',1000)},{k:'wait',d:700,hl:1})}}else{M.carSide=1-s;M.carrier=null;M.bdead=1;{const sp2=pl(s,ev.sh);if(sp2&&!sp2.gone){sp2.force=[clamp(sp2.x+sp2.vx*350,.02,.98),clamp(sp2.y+sp2.vy*350,.02,.98)];sp2.sprint=0;setTimeout(()=>{if(M&&!sp2.pose)setPose(sp2,'rue',1500,1)},250);M.q.unshift({k:'wait',d:500,hl:1},{k:'place',x:.5+(R()-.5)*.12,y:s?1-5.5/105:5.5/105,d:1600,tk:g,hl:1,pop:1},{k:'call',fn:()=>{sp2.force=null}},{k:'meet',p:g,d:900,hl:1})}else M.q.unshift({k:'wait',d:500,hl:1},{k:'place',x:.5+(R()-.5)*.12,y:s?1-5.5/105:5.5/105,d:1600,tk:g,hl:1,pop:1},{k:'meet',p:g,d:900,hl:1})}}}}}
function tick(dt,now){const b=M.ball;let a=M.act;
 if(a&&a.k==='rep'&&!M.paused){const RP=M.rep,slow=RP.tt>RP.g-650&&RP.tt<RP.g+250;RP.tt+=dt*(slow?.28:.6);if(RP.tt>=RP.end)a.t=a.d=1;const fr=RP.fr,tt=RP.tt;let i=0;while(i<fr.length-1&&fr[i+1].t<tt)i++;const f=fr[i];b.x=f.b[0];b.y=f.b[1];b.z=f.b[2];M.carrier=f.c;M.pl.forEach((p,j)=>{const q=f.p[j];p.x=q[0];p.y=q[1];p.ph=q[2];p.pose=q[3];p.pt=q[4];p.pd=q[5];p.dd=q[6];p.vx=q[7];p.vy=q[8]});
  tickFx(dt*.5);
  if(a.t>=a.d){M.act=null;endAct(a)}return}
 if(M.paused)return;
 let mul=a&&a.hl?1:M.speed,gdt=dt*mul;
 if(M.loose&&!a){const L0=M.loose,L=closerMate(L0);if(L!==L0){L0.force=null;M.loose=L}L.force=[b.x,b.y+(L.side?-.01:.01)];M.looseT=(M.looseT||0)+gdt;if(Math.hypot(L.x-b.x,L.y-b.y)<.03||M.looseT>3000){L.force=null;M.carrier=L;M.carSide=L.side;M.loose=null}}
 if(!M.over&&!M.loose){if(!a){if(M.q.length){a=M.act=M.q.shift();startAct(a);mul=a.hl?1:M.speed;gdt=dt*mul}else nextMinute()}
  if(a){a.t+=gdt;const t=clamp(a.t/(a.d||1),0,1);
   if(a.k==='intro'&&M.intro){M.intro.t=a.t;const it=a.t;
    if(it>3900+(M.introE||0)&&!M.intro.l){M.intro.l=1;M.pl.forEach(p=>{p.faceCam=1;p.vx=p.vy=0});SFX.roar();vib(30);M.flashT=performance.now()+1600}
    if(it>7100+(M.introE||0)&&!M.intro.g&&M.g3){/* cut from the row straight to the kick-off, with everyone in his place: no empty pitch in between */ACT.rskip();M.cutT=now;if(M.ref){M.ref.force=null;M.ref.x=40/68;M.ref.y=55/105}}
    else if(it>7100+(M.introE||0)&&!M.intro.g){M.intro.g=1;M.pl.forEach(p=>{p.faceCam=0;p.walk=0;p.force=null});if(M.ref)M.ref.force=null;M.setup=1}}
   if((a.k==='place'&&!a.pop)||a.k==='block'||a.k==='outt'||a.k==='parry'){const e=a.k==='block'||a.k==='parry'?1-(1-t)**2:ease(t);b.x=a.fx+(a.tx-a.fx)*e;b.y=a.fy+(a.ty-a.fy)*e;b.z=a.lift*Math.sin(Math.PI*t)+(a.z0||0)*(1-t)}
   if(a.k==='kow'){if(a.t>600&&!a.ok){const T0=teamTargets(now);let ok=1;for(const [p,q] of T0)if(Math.hypot(p.x-q.x,p.y-q.y)>.03){ok=0;break}if(ok)a.t=a.d}}
   if(a.k==='meet'&&a.p&&!a.at&&!a.ko&&!a.keep&&a.p.slot>0&&!a.auto){const q=closerMate(a.p);if(q!==a.p){a.p.force=null;a.p=q}}
   if(a.k==='until'&&a.fn&&a.fn())a.t=a.d;
  /* a penalty run only ends once the carrier is well inside the box */
  if(a.k==='carry'&&a.box&&a.c&&Math.abs(a.c.x-.5)<.25&&(a.c.side?a.c.y>.862:a.c.y<.138))a.t=a.d;
  if(a.k==='meet'&&a.p&&a.chase!=null){if(!a.chasers)a.chasers=M.pl.filter(p=>p.side===a.chase&&!p.gone&&p.slot>0&&Math.hypot(p.x-b.x,p.y-b.y)<.32).sort((p,q)=>Math.hypot(p.x-b.x,p.y-b.y)-Math.hypot(q.x-b.x,q.y-b.y)).slice(0,2);
   for(const p of a.chasers){const dx=b.x-p.x,dy=b.y-p.y,d=Math.hypot(dx,dy);if(d>.042){p.force=[b.x-dx/d*.038,b.y-dy/d*.038];p.sprint=1}else{p.force=[p.x,p.y];p.sprint=0}}
   a.p.sprint=1;if(!a.lg&&Math.hypot(a.p.x-b.x,a.p.y-b.y)<.055){a.lg=1;setPose(a.p,'lunge',380,b.x>a.p.x?1:-1)}}
  if(a.k==='meet'&&a.p){if(a.at){a.p.force=a.at;if(Math.hypot(a.p.x-a.at[0],a.p.y-a.at[1])<.008)a.t=a.d}else{a.p.force=[b.x,b.y+(a.p.side?-1:1)*(a.keep?.007:.012)];if(Math.hypot(a.p.x-b.x,a.p.y-b.y)<(a.keep?.016:.03))a.t=a.d}}
   if(a.k==='pick'&&a.p){a.p.force=[b.x,b.y];if(Math.hypot(a.p.x-b.x,a.p.y-b.y)<.01)a.t=a.d}
   if(a.k==='foul'&&a.D&&a.c){a.D.force=[a.c.x,a.c.y];const dd=Math.hypot((a.D.x-a.c.x)*68,(a.D.y-a.c.y)*105)<1.6?0:1;if(!a.s1&&dd&&t>.5&&(a.wt=(a.wt||0)+gdt)<900){a.t=a.d*.5;a.c.vx*=.85;a.c.vy*=.85}if(!a.s1&&(t>.55||!dd)){a.s1=1;setPose(a.D,'slide',600,a.c.x>a.D.x?1:-1);a.D.vx=(a.c.x-a.D.x)*.004;a.D.vy=(a.c.y-a.D.y)*.004;if(Math.hypot((a.D.x-a.c.x)*68,(a.D.y-a.c.y)*105)<3)setPose(a.c,'fall',1100,a.c.x>a.D.x?1:-1);dust(a.c.x,a.c.y,8);M.carrier=null;a.c.force=null;if(!M.skip&&M.speed<4)SFX.whistle(1)}}
   if(a.k==='pass'||a.k==='shot'){const e=a.k==='shot'?(a.ev.ty==='pow'?1-(1-t)**3:1-(1-t)**2):(a.lift>.6?t:t*(1.5-.5*t));if(a.cx!=null){const u=1-e;b.x=u*u*a.fx+2*u*e*a.cx+e*e*a.tx;b.y=u*u*a.fy+2*u*e*a.cy+e*e*a.ty}else{b.x=a.fx+(a.tx-a.fx)*e;b.y=a.fy+(a.ty-a.fy)*e}b.z=a.lift*Math.sin(Math.PI*t)+(a.z0||0)*(1-t)+(a.zE||0)*(a.zq?e*e:e)}
   if(a.k==='pass'&&a.hh&&a.to&&!a.hj&&t>=1-280/a.d){a.hj=1;setPose(a.to,'jump',600);psTag(a.to,'aer')}
   if(a.k==='pass'&&a.run&&!a.run.go&&t>=a.run.t0){a.run.go=1;a.run.p.force=[a.force[0],a.force[1]];a.run.p.sprint=a.run.spr?1:0}
   if(a.k==='shot'&&a.sv)svTick(a,t);
   if(a.k==='shot'&&a.g&&a.dive&&t>.42&&a.g.pose!=='dive'){a.g.dvx=clamp((a.tx-a.g.x)/450,-.00011,.00011);setPose(a.g,'dive',900,a.gd)}
   if(a.k==='skill'&&a.c)skTick(a,t);
   if(a.k==='tackle'&&a.c&&a.by){const D=a.by,dd=Math.hypot((D.x-a.c.x)*68,(D.y-a.c.y)*105)<1.8?0:1;if(!a.s1&&dd&&t>.8&&(a.wt=(a.wt||0)+gdt)<900){a.t=a.d*.8;D.force=[a.c.x,a.c.y];D.sprint=1;a.c.vx*=.85;a.c.vy*=.85}if(!a.s1&&(t>.85||!dd)){a.s1=1;const bru=hasPS(P[D.id],'bru');setPose(D,bru?'barge':'slide',bru?350:620,a.c.x>D.x?1:-1);D.vx=(a.c.x-D.x)*.004;D.vy=(a.c.y-D.y)*.004;bru?psTag(D,'bru'):psTag(D,'int')||(a.hl&&tagP(D,'Tackle'));
     if(Math.hypot((D.x-a.c.x)*68,(D.y-a.c.y)*105)<3)setPose(a.c,'fall',850,a.c.x>D.x?1:-1);dust(a.c.x,a.c.y,8);M.carrier=D;M.carSide=D.side;if(!M.skip&&M.speed<4)SFX.kick(.4)}}
   if(a.k==='touch'&&!M.carrier){const k=clamp(a.t/(a.d*.5),0,1);b.x+=(a.bx-b.x)*.2*k;b.y+=(a.by-b.y)*.2*k}
   if(a.t>=a.d){M.act=null;endAct(a)}}}
 const flying=M.act&&(M.act.k==='pass'||M.act.k==='shot'),c=M.carrier;
 if(M.bounce){M.bounce.t+=gdt;const bt=M.bounce.t;b.z=bt<520?Math.abs(Math.sin(bt/520*Math.PI*2))*.25*(1-bt/520):0;if(bt>=520||c)M.bounce=null}
 if(M.gkb&&!flying){const k=M.gkb,g=k.g,h=gkHand(g);b.x=g.x+k.dd*h.dx;b.y=g.y;b.z=h.z}
 if(M.held&&!flying){const h=M.held;b.x=h.x+(h.faceX||0)*.004;b.y=h.y;b.z=0}
 if(c&&!flying&&!M.hdz&&!(M.act&&M.act.k==='skill'&&M.act.mv)){const sp=Math.hypot(c.vx,c.vy),fx=sp>1e-6?c.vx/sp:0,fy=sp>1e-6?c.vy/sp:(c.side?1:-1);{const tx=c.x+fx*.012,ty=c.y+fy*.012+(sp<1e-6?(c.side?.01:-.01):0),dx=tx-b.x,dy=ty-b.y,d=Math.hypot(dx,dy),mv=Math.min(d,Math.max(sp+(d>.03?.00011:.00007),Math.hypot(M.bvx||0,M.bvy||0)*Math.exp(-gdt/110))*gdt);if(d>1e-7){b.x+=dx/d*mv;b.y+=dy/d*mv}}b.z=0}
 const TG=M.over?null:teamTargets(now);
 for(const p of M.pl){if(p.gone)continue;let t;
  if(p===M.recv&&flying&&M.act.k==='pass')t={x:M.act.tx,y:M.act.ty};else if(p===M.recv&&p!==M.carrier)t={x:b.x,y:b.y};else if(p.force)t={x:p.force[0],y:p.force[1]};else{t=(TG&&TG.get(p))||home(p,now);t={x:clamp(t.x,.025,.975),y:clamp(t.y,.01,.99)}}
  const locked=p.pose==='slide'||p.pose==='fall'||p.pose==='dive'||p.pose==='barge';
  if(p.pose){p.pt+=gdt;if(p.pt>=p.pd)p.pose=null}
  if(locked){p.vx*=Math.pow(.992,gdt);p.vy*=Math.pow(.992,gdt);if(p.pose==='dive'){p.vx=(p.dvx!=null?p.dvx:p.dd*.00008)*(1-p.pt/p.pd);p.vy=0}}
  else{let sx=0,sy=0;if(p!==M.carrier&&p!==M.recv&&!p.force)for(const o of M.pl){if(o===p||o.gone)continue;const ox=p.x-o.x,oy=p.y-o.y,od=Math.hypot(ox,oy);if(od<.045&&od>1e-6){const f=(.045-od)/.045;sx+=ox/od*f;sy+=oy/od*f}}
   /* speeds in metres per second, the same in every direction: top speed from pace, a jog for shape-keeping, a sprint only when it matters */
   const dxm=(t.x-p.x+sx*.04)*68,dym=(t.y-p.y+sy*.04)*105,dm=Math.hypot(dxm,dym),pf=(p.spd/.00017-.55)/.8,vmax=(6.3+4.4*pf)/1000*(p.slot===0&&!p.ref?.85:1),urg=p.force||p===M.recv||p===M.carrier||p.sprint||(M.act&&M.act.k==='kow');
   let vt;if(M.introE&&M.intro&&p.walk)vt=Math.min(.0019,dm*.0032);else if(p.walk)vt=Math.min(M.intro&&M.g3?.00235:vmax*(p.walk<.9?p.walk:.6),dm*.0032);else if(urg)vt=Math.min(vmax*(p.sprint?1.12:1),dm*.004);else vt=Math.min(vmax,(1.6+dm*.62)/1000,dm*.0032);
   /* close enough: stand still instead of hunting back and forth around the spot */
   if(dm<(urg?.06:.14))vt=0;
   const tx=dm>1e-6?dxm/dm*vt/68:0,ty=dm>1e-6?dym/dm*vt/105:0,k=Math.min(1,gdt*.0056);p.vx+=(tx-p.vx)*k;p.vy+=(ty-p.vy)*k}
  p.x=clamp(p.x+p.vx*gdt,M.introE&&(M.intro||M.preIntro)?-.35:-.03,1.03);p.y=clamp(p.y+p.vy*gdt,-.03,1.03);if(p.slot===0&&M.carrier===p&&!M.intro){p.x=clamp(p.x,.22,.78);p.y=p.side?Math.min(p.y,.15):Math.max(p.y,.85)}const sp=Math.hypot(p.vx,p.vy);p.ph+=sp*gdt*230;
  {const g1=Math.max(1,gdt),ax=(p.vx-(p.pvx||0))/g1,ay=(p.vy-(p.pvy||0))/g1;p.pvx=p.vx;p.pvy=p.vy;p.acx=(p.acx||0)*.85+ax*.15;p.acy=(p.acy||0)*.85+ay*.15;if(!p.pose&&sp>p.spd*.45&&p.acx*p.vx+p.acy*p.vy<-p.spd*p.spd*.004&&Math.random()<gdt*.03)vdust(p.x,p.y,2);
  if(p===M.carrier&&p.slot>0&&!p.pose){const nw=performance.now();if(!p.strT||nw-p.strT>1600){let o=null,od=1.7;for(const q of M.pl){if(q.side===p.side||q.gone||q.slot===0||q.pose)continue;const d2=Math.hypot((q.x-p.x)*68,(q.y-p.y)*105);if(d2<od){od=d2;o=q}}
   if(o){p.strT=nw;const ph=P[p.id].st[5],oh=P[o.id].st[5],dx=o.x-p.x,dy=o.y-p.y,dl=Math.hypot(dx,dy)||1;
    if(ph-oh>=7){setPose(o,'stagger',520,dx>0?1:-1);o.vx+=dx/dl*.00028;o.vy+=dy/dl*.00028;vdust(o.x,o.y,3);if(!psTag(p,'bru')&&M.speed<4&&ph>=80)tagP(p,'Strength')}
    else if(oh-ph>=7){setPose(p,'stagger',420,dx>0?-1:1);vdust(p.x,p.y,2)}}}};if(p===M.carrier&&sp>p.spd*.3){const hd=Math.atan2(p.vy*105,p.vx*68),nw=performance.now();if(!p.hdt||nw-p.hdt>250){if(p.hd!=null){let dA=Math.abs(hd-p.hd);if(dA>Math.PI)dA=2*Math.PI-dA;if(dA>1.3&&!p.pose&&(!p.turnT||nw-p.turnT>600)){p.turnT=nw;vdust(p.x,p.y,4)}}p.hd=hd;p.hdt=nw}}else{p.hd=null;p.hdt=0}}
  if(p.sprint&&sp>p.spd*.9&&R()<gdt*.02)dust(p.x,p.y,1);
  if(p.pose==='slide'&&p.pt<p.pd*.85&&sp>p.spd*.12){if(R()<gdt*.05)dust(p.x+p.vx*60,p.y+p.vy*60,1,R()<.5?'rgba(120,95,55,.6)':'rgba(110,170,80,.6)');const sk=M.skid||(M.skid=[]),l=sk[sk.length-1];if(!l||l.p!==p||Math.hypot((l.x-p.x)*68,(l.y-p.y)*105)>.35)sk.push({p,x:p.x,y:p.y,a:Math.atan2(p.vy*105*CS,p.vx*68),life:5000});if(sk.length>300)sk.shift()}
  if(p.tag){p.tag.life-=dt;if(p.tag.life<=0)p.tag=null}}
 if(!isFinite(b.x)||!isFinite(b.y)||!isFinite(b.z)){const c2=M.carrier||M.pl.find(p=>!p.gone&&p.slot>0);b.x=c2?c2.x:.5;b.y=c2?c2.y:.5;b.z=0}
 stepRef(gdt);tickFx(dt)}
/* a free ball keeps rolling and slows down on the grass instead of stopping dead when an action ends */
{const _tk=tick;tick=function(dt,now){const b=M&&M.ball;if(!b||M.paused||(M.act&&M.act.k==='rep'))return _tk(dt,now);const x0=b.x,y0=b.y;_tk(dt,now);if(!M||M.dead&&!M.ball)return;
 const a=M.act,gdt=dt*(a&&a.hl?1:M.speed);if(!(gdt>0))return;const dx=b.x-x0,dy=b.y-y0,mps=Math.hypot(dx*68,dy*105)/gdt*1000;
 if(mps>45){M.bvx=M.bvy=0;return}
 const free=!M.carrier&&!M.held&&!M.bhide&&!M.gkb&&b.z<.02&&!M.over&&!(a&&/^(place|wait|intro|kow|rep|pen)$/.test(a.k));
 if(dx===0&&dy===0){if(free&&(M.bvx||M.bvy)){const k=Math.exp(-gdt/170);M.bvx*=k;M.bvy*=k;if(Math.hypot(M.bvx*68,M.bvy*105)*1000<.25)M.bvx=M.bvy=0;else{b.x=clamp(b.x+M.bvx*gdt,-.04,1.04);b.y=clamp(b.y+M.bvy*gdt,-.04,1.04)}}else if(!free)M.bvx=M.bvy=0}
 else{const k=Math.exp(-gdt/170),pv=Math.hypot((M.bvx||0)*68,(M.bvy||0)*105),ov=Math.hypot(dx*68,dy*105)/gdt;
  /* an action that ends with the ball still moving: keep its roll instead of letting it stop on the spot */
  if(free&&pv*k>.0015&&ov<pv*k*.6){const nx=M.bvx*k,ny=M.bvy*k;b.x=clamp(b.x+nx*gdt-dx,-.04,1.04);b.y=clamp(b.y+ny*gdt-dy,-.04,1.04);M.bvx=nx;M.bvy=ny}else{M.bvx=dx/gdt;M.bvy=dy/gdt}}}}
function tickFx(dt){for(const f of M.conf){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=.0009*dt;f.vx*=.995;f.a+=f.va*dt;f.life-=dt}M.conf=M.conf.filter(f=>f.life>0);
 for(const d of M.dust){d.X+=d.vx*dt;d.Y+=d.vy*dt;d.r+=dt*.006;d.life-=dt}M.dust=M.dust.filter(d=>d.life>0);if(M.skid){for(const k of M.skid)k.life-=dt;M.skid=M.skid.filter(k=>k.life>0)}if(M.net){M.net.t+=dt;if(M.net.t>900)M.net=null}}
