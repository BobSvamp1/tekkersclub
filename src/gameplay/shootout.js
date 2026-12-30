/* ---------- penalty shoot-out, played by you ---------- */
function e2SoStart(E,done){for(const p of M.pl){p.pose=null;p.e.skill=null}E.so={s:[0,0],k:[0,0],log:[[],[]],first:Math.random()<.5?0:1,done,nx:.9};if(M.kept&&M.kept.so){Object.assign(E.so,M.kept.so);E.so.end=soOver(E.so);M.kept=null}mkSave();E.kick=null;E.shot=null;E.pass=null;E.own=null;E.later=[];E.dead={k:'so',t:0};M.over=0;M.paused=0;
 const h=document.createElement('div');h.className='sohud';M.el.querySelector('.stage').append(h);e2SoHud(E);setClk('PENS');M.ctl.lock=null;/* everybody's penalties are yours */M.ctl.jx=M.ctl.jy=0;M.ctl.press=null;M.ctl.charge=null}
const soOver=S=>{const{s,k}=S;if(k[0]<=5&&k[1]<=5&&(k[0]<5||k[1]<5))return s[0]+5-k[0]<s[1]||s[1]+5-k[1]<s[0];return k[0]===k[1]&&k[0]>=5&&s[0]!==s[1]};
const soTurn=S=>S.k[0]===S.k[1]?S.first:S.k[0]<S.k[1]?0:1;
function e2SoHud(E){const S=E.so,h=M.el.querySelector('.sohud');if(!h)return;const n=Math.max(5,S.k[0],S.k[1]),row=i=>`<div class="${!S.end&&soTurn(S)===i?'on':''}"><span>${esc(M.sq[i].ab)}</span><p>${Array.from({length:n},(_,j)=>`<i class="${S.log[i][j]==null?'':S.log[i][j]?'y':'n'}"></i>`).join('')}</p><b>${S.s[i]}</b></div>`;h.innerHTML=row(0)+row(1)}
/* between kicks: show the result for a moment, then the next taker is on the spot */
function e2So(E,D){const S=E.so;if(D.t<S.nx)return;if(S.end){if(!S.fin){S.fin=1;E.dead={k:'ft'};S.done(S.s)}return}
 const s=soTurn(S),T=e2Team(s).filter(p=>p.slot>0).sort((p,q)=>P[q.id].st[1]-P[p.id].st[1]),tk=T[S.k[s]%T.length];E.shot=null;E.gnet=null;E.own=null;E.kick=null;S.nx=1.7;e2Restart('pen',s,34,e2gy(s)-e2dir(s)*11,tk);E.dead.snap=1;E.dead.wait=s?2.3:1.1;e2SoHud(E);banner(s?'Your keeper':esc(P[tk.id].last))}
function e2SoPlaces(E,D,tk){for(const p of M.pl){if(p===tk||p.slot===0||p.gone)continue;p.e.tx=34+(p.side?1:-1)*(4+p.slot*1.5);p.e.ty=52.5+(p.slot%2?1:-1)*.6;p.e.run=0;p.e.jog=1}const o=e2GK(D.s);if(o){o.e.tx=34;o.e.ty=e2oy(D.s)}}
function e2SoRes(E,ok,s){const S=E.so;if(E.dead&&E.dead.k==='so')return;S.k[s]++;S.log[s].push(ok?1:0);if(ok)S.s[s]++;S.end=soOver(S);S.nx=S.end?2.4:1.7;mkSave();E.dead={k:'so',t:0,free:1};E.own=null;E.pass=null;e2SoHud(E);banner(ok?'Goal':'No goal');
 if(ok)SFX.roar();else SFX.ooh();const tk=E.lt;if(tk&&tk.side===s&&!e2Locked(tk))setPose(tk,ok?'fist':'rue',1300);if(!s===!ok||0)vib(20)}
/* pass in the direction you are pushing, to the team-mate who is most likely to get it */
function e2CtlPass(E,o,C){e2Act(E,o,e2CtlPick(E,o,C))}
/* Cross or a lofted ball (l), a through ball (t), a through ball over the top (tl). The stick says who and where */
function e2CtlWant(E,o,C,w){if(o.slot&&w==='l'){const g=e2dir(o.side),gy=e2gy(o.side),up=(gy-o.e.y)*g,m=e2h(C.jx,C.jy),sd=Math.sign(34-o.e.x)||1;
  /* out wide in their half and not turned back: into the box. Straight ahead is the middle, further across is the far post, up is closer to goal */
  if(Math.abs(o.e.x-34)>12&&up<34&&!(m>.3&&C.jy*g/m<-.5)&&e2Team(o.side).some(q=>q!==o&&q.slot&&!q.gone&&Math.abs(q.e.y-gy)<24&&Math.abs(q.e.x-34)<17)){const a=m>.3?C.jx*sd:.35,x=34+sd*(-2.5+7*e2cl(a,0,1)),y=gy-g*(8.5-3*e2cl(m>.3?C.jy*g:0,0,1));if(e2h(x-o.e.x,y-o.e.y)>10){e2Swing(E,o,x,y);return}}}
 e2Act(E,o,e2WantPick(E,o,C,w))}
function e2WantPick(E,o,C,w,mn){const e=o.e,s=o.side,g=e2dir(s),gy=e2gy(s),m=e2h(C.jx,C.jy),lob=w==='l',dx=m>.2?C.jx/m:e.dd?e.dd[0]:0,dy=m>.2?C.jy/m:e.dd?e.dd[1]:g,ln=/^(throw|corner|gk|ko)$/.test(E.rsK||'')?0:e2OffLine(E,s),O=e2Team(1-s).filter(q=>!q.gone);let B=null,bs=-9;
 for(const q of e2Team(s)){if(q===o||!q.slot||q.gone||e2Locked(q))continue;let x,y;const d0=e2h(q.e.x-e.x,q.e.y-e.y),qs=e2h(q.e.vx,q.e.vy);if(d0>60)continue;
  if(lob){const t=e2cl(d0/16,.6,2);x=q.e.x+q.e.vx*t*.8;y=q.e.y+q.e.vy*t*.8}else if(qs>3&&q.e.vy*g>1){const t=e2cl(d0/GP.pass.runLead,.7,GP.pass.runMax);x=q.e.x+q.e.vx*t;y=q.e.y+q.e.vy*t;if((y-q.e.y)*g<5)y=q.e.y+g*5}else{x=q.e.x+(34-q.e.x)*.12;y=q.e.y+g*8}
  /* not so far that it is the keeper's */if(!lob&&(gy-y)*g<9)y=Math.max((gy-q.e.y)*g-3,9)<(gy-q.e.y)*g?gy-g*9:q.e.y+g*2;x=e2cl(x,3,65);y=e2cl(y,2.5,102.5);
  const vx=x-e.x,vy=y-e.y,d=e2h(vx,vy)||1;if(d<(mn||(lob?11:6)))continue;const al=(vx*dx+vy*dy)/d,am=((q.e.x-e.x)*dx+(q.e.y-e.y)*dy)/(d0||1);let op=9;for(const r of O)op=Math.min(op,e2h(r.e.x-x,r.e.y-y)/(r.slot?7.2:6));
  const mine=e2h(q.e.x-x,q.e.y-y)/7.2,v=Math.max(al,am)*3.2+e2cl((op-mine)*.5,-.5,.5)-(e2IsOff(E,q,ln)?.6:0)-Math.max(0,d-(lob?32:24))*.02+(lob?0:e2cl(vy*g*.012,-.3,.3));if(Math.max(al,am)<.3)continue;if(v>bs){bs=v;B={k:'pass',mode:w==='t'?'t':'l',to:q,tx:x,ty:y,d}}}
 if(B)return B;
 /* he is too close for a ball in front of him: play it to his feet, never blind past him */if(!mn&&m>.2){const c=e2CtlPick(E,o,C);if(c.to&&((c.tx-e.x)*dx+(c.ty-e.y)*dy)/(e2h(c.tx-e.x,c.ty-e.y)||1)>.5)return lob&&c.d>11?{...c,mode:'l',cross:0,air:0}:c}
 const d=mn||(lob?26:17);return{k:'pass',mode:w==='t'?'t':'l',to:null,tx:e2cl(e.x+dx*d,1,67),ty:e2cl(e.y+dy*d,1,104),d}}
function e2CtlPick(E,o,C){const thr=E.rsK==='throw';E.col=[];e2Decide(E,o,'pass');let L=(E.col||[]).filter(c=>c.k==='pass');E.col=null;const e=o.e,m=Math.hypot(C.jx,C.jy);
 const g=e2dir(o.side);let dx=m>.2?C.jx/m:e.dd?e.dd[0]:0,dy=m>.2?C.jy/m:e.dd?e.dd[1]:g;
 /* crosses and through balls have buttons of their own: Pass keeps it on the ground when there is somebody that way */
 if(C.gr&&!thr&&!E.dead&&o.slot){const G=L.filter(c=>c.mode==='g');if(G.some(c=>((c.tx-e.x)*dx+(c.ty-e.y)*dy)/(e2h(c.tx-e.x,c.ty-e.y)||1)>.5))L=G}
 let best=null,bs=-9,alt=null,av=-9;for(const c of L){const tx=c.tx-e.x,ty=c.ty-e.y,tl=e2h(tx,ty)||1,al=(tx*dx+ty*dy)/tl;if(thr&&tl>e2ThrowR(o))continue;if(al<GP.pass.cone){/* nobody that way: the man closest to it, out to square */const v=al-tl*.01+(c.ps||.5)*.2-(c.off?.45:0);if(al>-.1&&v>av){av=v;alt=c}continue}const sc=al*(m>.2?GP.pass.aim:1.6)+(c.ps||.5)*GP.pass.safe-Math.max(0,tl-22)*.012+(c.mode==='t'?.1:0)-(c.off?.45:0)-(thr?Math.max(0,tl-14)*.05:0)+(c.to&&c.to===C.tgp?.4:0);if(sc>bs){bs=sc;best=c}}
 if(!best)best=alt;if(!best){const d=thr?10:16;best={k:'pass',mode:'g',to:null,tx:e2cl(e.x+dx*d,1,67),ty:e2cl(e.y+dy*d,1,104),d}}
 return best}
