/* ---------- PlayStyles and player instructions ---------- */
const PS={
 fin:{n:'Finesse Shot',d:'Curled, placed finishes. Scores more of his chances.',f:'Waits for the perfect moment and places it. Fewer shots, better ones.',sc:s=>s[1]*.6+s[3]*.4},
 pow:{n:'Power Shot',d:'Strikes it hard from anywhere.',f:'Shoots on sight. More shots from distance, a little less precise.',sc:s=>s[1]*.6+s[5]*.4},
 dead:{n:'Dead Ball',d:'Dangerous from free kicks and penalties.',f:'Takes every free kick, corner and penalty.',sc:s=>s[1]*.5+s[2]*.5},
 rap:{n:'Rapid',d:'Blistering pace.',f:'Runs in behind. Deadly against high lines and attacking teams.',sc:s=>s[0]},
 tech:{n:'Technical',d:'Beats players with close control.',f:'Takes players on and creates chances himself.',sc:s=>s[3]},
 inc:{n:'Incisive Pass',d:'Finds the killer ball.',f:'Plays the final pass instead of shooting.',sc:s=>s[2]},
 lng:{n:'Long Ball Pass',d:'Pinpoint long passing.',f:'Goes long to find runners. Best with Long ball style.',sc:s=>s[2]*.6+s[5]*.4},
 aer:{n:'Aerial',d:'Dominant in the air.',f:'Target man. Attacks every cross and corner.',sc:s=>s[5]},
 int:{n:'Intercept',d:'Reads the game and cuts out passes.',f:'Steps up to win the ball early. Can leave space behind.',sc:s=>s[4]},
 bru:{n:'Bruiser',d:'Physical and tough to beat.',f:'Gets stuck in. Wins more duels, picks up more cards.',sc:s=>s[4]*.5+s[5]*.5},
 far:{n:'Far Reach',d:'Covers every corner of the goal.',sc:s=>s[0]},
 refl:{n:'Quick Reflexes',d:'Point-blank saves.',sc:s=>s[3]},
 claim:{n:'Cross Claimer',d:'Commands his box at set pieces.',sc:s=>s[5]}};
const PSP={ST:['fin','pow','dead','rap','tech','aer'],LW:['fin','rap','tech','inc','dead'],RW:['fin','rap','tech','inc','dead'],LM:['rap','tech','inc','lng'],RM:['rap','tech','inc','lng'],CAM:['fin','tech','inc','dead','pow'],CM:['inc','lng','pow','tech','int'],CDM:['int','bru','lng','inc'],CB:['int','bru','aer','lng'],LB:['rap','int','inc','bru'],RB:['rap','int','inc','bru'],GK:['far','refl','claim']};
function calcPS(p){const s=p.s0,o=p.b0,c=PSP[p.pos].map((k,j)=>[k,PS[k].sc(s)-o+hsh(p.id*31+j*7)%9]).sort((a,b)=>b[1]-a[1]),h=hsh(p.id*13+5);
 const n=p.sp?3:p.tw!=null?Math.max(2,o>=84?3:2):o>=84?3:o>=75?2:o>=65?1+(h%2):h%3===0?1:0,plus=p.sp||p.tw!=null||o>=84;
 return c.slice(0,n).filter((x,j)=>j===0||x[1]>-4).map((x,j)=>[x[0],plus&&j===0?1:0])}
const psOf=p=>p.ps||(p.ps=calcPS(p));
const hasPS=(p,k)=>{const x=psOf(p).find(q=>q[0]===k);return x?1+x[1]:0};
const psChips=p=>{const L=psOf(p);return L.length?`<div class="pss">${L.map(([k,pl])=>`<span class="psc${pl?' plus':''}" title="${esc(PS[k].d)}">${PS[k].n}${pl?'<b>+</b>':''}</span>`).join('')}</div>`:''};
function psTeam(T,ps,sl,foc,tac){let a=0,m=0,d=0,g=0,pac=0,dp=0;
 ps.forEach((p,i)=>{if(!p)return;const pos=sl[i].p,fo=foc&&foc[p.id],att=(WA[pos]||0)>=.5,mid=(WM[pos]||0)>=.7,def=(WD[pos]||0)>=.8;
  for(const[k,pl]of psOf(p)){const x=pl?2:1,f=fo===k?2.4:1;
   if(k==='tech'&&att)a+=.007*x*f;if(k==='inc'&&(mid||att)){m+=.006*x*f;a+=.004*x*f}
   if(k==='rap'){if(att)pac+=1.5*x*f;if(def)dp+=1.5*x}
   if(k==='lng'){if(tac&&tac.s==='long')a+=.012*x*f;else m+=.003*x}
   if(k==='aer'&&att&&tac&&tac.s==='long')a+=.01*x*f;
   if((k==='int'||k==='bru')&&(def||mid))d+=(k==='bru'?.012:.009)*x*f;
   if(k==='far'||k==='refl')g+=.012*x}
  if(fo==='int')dp-=3;if(fo==='tech')m-=.003});
 T.att*=1+a;T.mid*=1+m;T.def*=1+d;T.gk*=1+g;T.pac+=pac/3;T.dpac+=dp/4;return T}
const FOCW={fin:.9,pow:1.45,rap:1.25,tech:1.2,inc:.65,aer:1.1};
function shotType(p,fo){if(fo==='fin'||fo==='pow')return R()<.85?fo:'n';const fi=hasPS(p,'fin'),po=hasPS(p,'pow'),ae=hasPS(p,'aer');
 if((fo==='aer'&&R()<.45)||(ae&&R()<.28))return'head';const c=[];if(fi)c.push('fin');if(po)c.push('pow');return c.length&&R()<.5?pick(c):R()<.12?'head':'n'}
function shotMul(p,ty,fo,gk){let k=1;const g=k2=>gk?hasPS(gk,k2):0;
 if(ty==='fin')k=(hasPS(p,'fin')===2?1.26:hasPS(p,'fin')?1.16:1.03)*(fo==='fin'?1.12:1)*(1-.05*g('far'));
 else if(ty==='pow')k=(hasPS(p,'pow')===2?1.16:hasPS(p,'pow')?1.09:1)*(fo==='pow'?.94:1)*(1-.05*g('refl'));
 else if(ty==='head')k=(hasPS(p,'aer')===2?1.3:hasPS(p,'aer')?1.2:.88)*(1-.06*g('claim'));
 return k}
function setTaker(M,s){const t=M.sq[s],fo=t.foc||{};let b=-1,bv=-1;t.xi.forEach((id,i)=>{if(i===0||!M.mods[s][i])return;const p=P[id],v=p.st[1]*.5+p.st[2]*.5+hasPS(p,'dead')*8+(fo[id]==='dead'?100:0);if(v>bv){bv=v;b=i}});return b}
function setPiece(M,side){const t=M.sq[side],d=1-side,dt=M.sq[d],gk=P[dt.xi[0]],fo=t.foc||{},at=M.T[side],df=M.T[d];
 const r=R(),ti=setTaker(M,side),tk=P[t.xi[ti]];
 if(r<.72){const sh=wi(t.xi.map((id,i)=>{if(i===0||!M.mods[side][i]||i===ti)return 0;const p=P[id];return(p.st[5]/70)**2*(1+hasPS(p,'aer')*1.2)*(fo[id]==='aer'?2:1)}));
  const sp=P[t.xi[sh]],dph=dt.xi.filter((id,i)=>['CB','CDM'].includes(slotPos(dt,i))).map(id=>P[id].st[5]),dv=dph.length?dph.reduce((a,b)=>a+b,0)/dph.length:65;
  const gp=clamp(.12*Math.pow(sp.st[5]/dv,1.5)*shotMul(sp,'head',fo[sp.id],gk)*(1+.03*hasPS(tk,'dead')),.04,.32);const q=R();
  return{side,k:'chance',sp:'corner',ty:'head',sh,as:ti,xg:gp,res:q<gp?'goal':q<gp+(1-gp)*.45?'save':'miss'}}
 if(r<.93){const gp=clamp(.06+(tk.st[1]-70)*.0035+.045*hasPS(tk,'dead')+(fo[tk.id]==='dead'?.01:0)-(df.gk-70)*.002,.03,.24),q=R();
  return{side,k:'chance',sp:'fk',ty:'fk',sh:ti,as:null,xg:gp,res:q<gp?'goal':q<gp+(1-gp)*.6?'save':'miss'}}
 const gp=clamp(.74+(tk.st[1]-df.gk)*.004+.04*hasPS(tk,'dead'),.6,.9),q=R();
 return{side,k:'chance',sp:'pen',ty:'pen',sh:ti,as:null,xg:gp,res:q<gp?'goal':q<gp+(1-gp)*.75?'save':'miss'}}
function aiFocus(t){const o={};t.xi.forEach((id,i)=>{const p=P[id],L=psOf(p).filter(x=>PS[x[0]].f);if(i>0&&L.length&&R()<.5)o[id]=(L.find(x=>x[1])||pick(L))[0]});return o}
ACT.foc=v=>{const[i,id,k]=v.split(':');S.focus=S.focus||{};if(k)S.focus[id]=k;else delete S.focus[id];save();ACT.close();keepScroll(()=>go('squad'));setTimeout(()=>ACT.slot(i),30)};
function focusHTML(p,i){if(!p||p.pos==='GK')return'';const L=psOf(p).filter(x=>PS[x[0]].f);const cur=(S.focus||{})[p.id];
 if(!L.length)return`<div class="instr"><small>Player instruction · ${esc(p.last)}</small><p class="tdesc">No PlayStyles yet, so no special instructions. Better cards come with more.</p></div>`;
 return`<div class="instr"><small>Player instruction · ${esc(p.last)}</small><div class="chips wrap"><button class="chip${!cur?' on':''}" data-a="foc" data-v="${i}:${p.id}:">Balanced</button>${L.map(([k,pl])=>`<button class="chip${cur===k?' on':''}" data-a="foc" data-v="${i}:${p.id}:${k}">${PS[k].n}${pl?'+':''}</button>`).join('')}</div><p class="tdesc">${cur?PS[cur].f:'Plays his natural game and uses his PlayStyles when he sees fit.'}</p></div>`}
