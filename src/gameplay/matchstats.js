/* ---------- match engine ---------- */
const SW={ST:6,LW:3.2,RW:3.2,CAM:2.6,LM:1.6,RM:1.6,CM:1.2,CDM:.5,CB:.35,LB:.3,RB:.3,GK:0};
const AW={CAM:3,CM:2.5,LW:2.2,RW:2.2,LM:2.2,RM:2.2,ST:1.5,LB:1.2,RB:1.2,CDM:1,CB:.3,GK:.05};
const slotPos=(t,i)=>FORM[t.f][i].p;
function minuteEv(M){const[A,B]=M.T,pa=A.mid**2.6/(A.mid**2.6+B.mid**2.6),side=R()<pa?0:1,at=M.T[side],df=M.T[1-side],t=M.sq[side],md=M.mods[side],fo=t.foc||{};
 const pe=1+clamp((at.pac-df.dpac)/50,-.15,.28);
 const ld=M.g[side]-M.g[1-side],ease=ld>=2?Math.pow(.62,ld-1):1;
 /* the level of the two sides: good players make and finish more chances (matches the real-time engine) */
 if(M.lvl==null){const xs=[...M.sq[0].xi,...M.sq[1].xi].filter(i=>i!=null&&P[i]);M.lvl=clamp(.75*Math.exp(.038*(xs.reduce((t,i)=>t+(P[i].ovr||65),0)/Math.max(1,xs.length)-72)),.38,1.45)}
 if(R()<clamp(.088*Math.pow(at.att/df.def,1.4)*pe,.035,.19)*ease*M.lvl){
  const sh=wi(t.xi.map((id,i)=>{const p=P[id];return md[i]*SW[slotPos(t,i)]*(p.st[1]/70)**2*(p.pos==='GK'?0:1+(p.st[0]-70)/120)*(FOCW[fo[id]]||1)}));
  const as=R()<.75?wi(t.xi.map((id,i)=>{const p=P[id];return i===sh?0:md[i]*AW[slotPos(t,i)]*(p.st[2]/70)**2*(1+(p.st[3]-70)/150)*(1+.2*hasPS(p,'inc'))*(fo[id]==='inc'?1.7:1)})):null;
  const sp=P[t.xi[sh]],ty=shotType(sp,fo[sp.id]),gk=P[M.sq[1-side].xi[0]];
  const gp=clamp(.25*Math.pow(at.fin/df.def,1.3)*Math.pow(1.1*at.fin/df.gk,1.1)*shotMul(sp,ty,fo[sp.id],gk),.05,.55),sv=clamp(.55+(df.gk-at.fin)/90,.3,.75),r=R();
  return{side,k:'chance',xg:gp,res:r<gp?'goal':r<gp+(1-gp)*sv?'save':'miss',sh,as,ty}}
 if(R()<.03*clamp(at.att/df.def,.8,1.25))return setPiece(M,side);
 const d=1-side,dt=M.sq[d],dfo=dt.foc||{};
 if(R()<.027){const red=R()<.025;return{side,k:'card',red,p:wi(dt.xi.map((id,i)=>i===0||!M.mods[d][i]?0:(CW[slotPos(dt,i)]||1)*(M.yc[d+'-'+id]?1.5:1)*(1+.3*hasPS(P[id],'bru'))*(dfo[id]==='bru'?1.8:1)))}}
 if(R()<.0045){const s2=R()<.5?0:1,q=M.sq[s2];return{side:s2,k:'inj',p:wi(q.xi.map((id,i)=>i===0||M.mods[s2][i]<1?0:1))}}
 return{side,k:'none'}}
const GL={fin:['curls a finesse shot into the far corner','bends it beyond the keeper\'s reach','opens up his body and places it perfectly'],pow:['lashes a thunderbolt into the net','smashes it in from 25 yards','rifles it into the roof of the net'],head:['rises highest and powers a header in','attacks the ball and heads it home','glances a header into the far corner'],fk:['curls the free kick over the wall and in','whips the free kick into the top corner'],pen:['converts the penalty, sending the keeper the wrong way','smashes the penalty into the top corner']};
const nm=(M,s,i)=>esc(P[M.sq[s].xi[i]].last);
function rt(M,s,i,d){if(M.cr&&!s&&M.sq[0].xi[i]===M.cr.id){/* duels, counted for his own rating */if(d===.07||d===.08)M.cr.dw++;else if(d===-.03||d===-.041)M.cr.dl++}const k=s+'-'+M.sq[s].xi[i];M.rat[k]=(M.rat[k]??6.4)+d}
function applyEv(M,ev){const s=ev.side;
 if(ev.k==='card'){cardEv(M,1-s,ev.p,ev.red);return}
 if(ev.k==='inj'){injEv(M,s,ev.p);return}
 M.sh[s]++;if(ev.res!=='miss')M.ot[s]++;M.xg[s]+=ev.xg!=null?ev.xg:.1;if(!M.e2){if(ev.sp==='corner')M.co[s]++;if(ev.sp==='pen'||ev.sp==='fk')M.fo[1-s]++}if(ev.res==='save')M.sv[1-s]++;if(ev.res==='goal'&&M.live)M.gmin.push([M.min,s]);const sh=nm(M,s,ev.sh),gk=nm(M,1-s,0);
 if(ev.res==='goal'){M.g[s]++;rt(M,s,ev.sh,1.3);if(ev.as!=null)rt(M,s,ev.as,.75);rt(M,1-s,0,-.35);for(let i=1;i<5;i++)rt(M,1-s,i,-.1);
  M.scor[s].push(P[M.sq[s].xi[ev.sh]].last+' '+M.min+"'");(M.gid=M.gid||[[],[]])[s].push(M.sq[s].xi[ev.sh]);if(ev.as!=null)(M.aid=M.aid||[[],[]])[s].push(M.sq[s].xi[ev.as]);(M.duo=M.duo||[[],[]])[s].push([M.sq[s].xi[ev.sh],ev.as!=null?M.sq[s].xi[ev.as]:null]);
  const sp0=P[M.sq[s].xi[ev.sh]],ss=sp0.st,fo=(M.sq[s].foc||{})[sp0.id];M.tr=M.tr||[{},{}];const tr=M.tr[s];if(ev.sp)tr.sp=(tr.sp||0)+1;if(ev.ty==='fin')tr.fin=(tr.fin||0)+1;if(fo)tr.foc=(tr.foc||0)+1;if(M.st0&&!M.st0[s].includes(sp0.id))tr.subg=(tr.subg||0)+1;
  feed(M,`GOAL! ${sh} ${pick(GL[ev.ty]&&R()<.85?GL[ev.ty]:ss[0]>=84?['races clear of the defence and finishes','burns his marker and slots it home']:ss[5]>=80?['muscles through and buries it','bundles it in at the far post']:['slots it past the keeper','finishes with a cool side-foot','scrambles it over the line','tucks it into the bottom corner','fires low through the keeper\'s legs'])}.${ev.as!=null?(ev.sp==='corner'?' Corner from ':' Assist: ')+nm(M,s,ev.as)+'.':''}`,'goal')}
 else if(ev.res==='save'){rt(M,1-s,0,.35);{const gs=P[M.sq[1-s].xi[0]].st;feed(M,ev.sp==='pen'?`PENALTY SAVED! ${gk} guesses right and keeps out ${sh}.`:ev.sp==='fk'?`${gk} tips ${sh}'s free kick over the bar.`:ev.ty==='head'?`${sh} meets the corner with a header, but ${gk} claws it away.`:`${gs[3]>=80?pick(['Incredible reflexes!','Point-blank stop!']):pick(['What a save!','Denied!','Big stop!'])} ${gk} keeps out ${sh}${ev.ty==='pow'?"'s thunderbolt":ev.ty==='fin'?"'s curler":''}.`)}}
 else{rt(M,s,ev.sh,ev.sp==='pen'?-.6:-.1);feed(M,`${sh} ${pick(ev.sp==='pen'?['sends the penalty over the bar','drags the penalty wide']:ev.sp==='fk'?['curls the free kick into the wall','bends the free kick just wide']:ev.ty==='head'?['heads the corner just over','glances a header wide']:ev.ty==='fin'?['curls it just past the post','bends one inches wide']:ev.ty==='pow'?['smashes it into row Z','rattles the crossbar from distance']:['fires just wide','blazes it over the bar','hits the post','drags it wide of the far post'])}.`)}}
function feed(M,txt,cls=''){if(!M.el)return;const f=M.el.querySelector('.feed');if(!f)return;f.insertAdjacentHTML('afterbegin',`<p class="${cls}"><i>${M.min}'</i><span>${txt}</span></p>`);if(f.children.length>25)f.lastElementChild.remove()}
function quick(a,b){a=prepSide(a,b);b=prepSide(b,a);const M=newMS(a,b);
 for(;M.min<90;){if(M.min===45&&!M.ht){M.ht=1;M.htg=[...M.g];[0,1].forEach(s=>aiHT(M,s))}M.min++;tire(M);aiTick(M);const ev=minuteEv(M);if(ev.k!=='none')applyEv(M,ev)}
 let w=M.g[0]>M.g[1]?0:M.g[1]>M.g[0]?1:-1,pen=null;if(w<0){const x=3+Math.floor(R()*3);pen=R()<.5?[x+1,x]:[x,x+1];w=pen[0]>pen[1]?0:1}
 return{g:M.g,pen,w,scor:M.scor}}

/* the same simulation as quick(), but it keeps every minute's event so the match can be watched later */
function quickRec(a,b){a=prepSide(a,b);b=prepSide(b,a);const M=newMS(a,b),evs=[];
 for(;M.min<90;){if(M.min===45&&!M.ht){M.ht=1;M.htg=[...M.g];[0,1].forEach(s=>aiHT(M,s))}M.min++;tire(M);aiTick(M);const ev=minuteEv(M);evs[M.min]=JSON.parse(JSON.stringify(ev));if(ev.k!=='none')applyEv(M,ev)}
 return{g:M.g.slice(),evs}}

let M=null;
/* match stats: what the half-time and full-time screens show */
function possession(M){const [a,b]=M.posC;return a+b?a/(a+b):.5}
function mStats(M){const pc=possession(M),sh=[pc,1-pc],mn=Math.max(1,M.min),sd=M.pseed||(M.pseed=1+R()*997),nz=k=>(Math.sin(sd*k)*43758.5453)%1,st=s=>(M.tc[s]||{}).s;
 const pas=M.e2&&M.e2.ps?[0,1].map(s=>M.e2.ps[s][0]):[0,1].map(s=>Math.round(mn*10.4*sh[s]*(st(s)==='poss'?1.15:st(s)==='long'?.82:1)*(.95+Math.abs(nz(s+3))*.1)));
 const acc=M.e2&&M.e2.ps?[0,1].map(s=>Math.round(100*M.e2.ps[s][1]/Math.max(1,M.e2.ps[s][0]))):[0,1].map(s=>Math.round(clamp(70+(M.T[s].mid-58)*.5+(st(s)==='poss'?4:st(s)==='long'?-7:0)+nz(s+7)*3,60,93)));
 const P0=Math.round(pc*100);
 return[['Possession',P0,100-P0,'%'],['Shots',M.sh[0],M.sh[1]],['On target',M.ot[0],M.ot[1]],['Expected goals',M.xg[0],M.xg[1],'xg'],['Passes',pas[0],pas[1]],['Pass accuracy',acc[0],acc[1],'%'],['Corners',M.co[0],M.co[1]],['Fouls',M.fo[0],M.fo[1]],...(M.e2?[['Offsides',(M.of||[0,0])[0],(M.of||[0,0])[1]]]:[]),['Cards',M.cards[0],M.cards[1]],['Saves',M.sv[0],M.sv[1]]]}
function momHTML(M,full){const N=full?90:45,m=M.mom||[],W=300,H=60,bw=W/N;let bars='';
 for(let i=1;i<=N;i++){const v=(m[i]||0)*.6+((m[i-1]||0)+(m[i+1]||0))*.2;if(!v)continue;const h=Math.min(1,Math.abs(v))*(H/2-4),x=(i-1)*bw;
  bars+=`<rect x="${(x+.35).toFixed(2)}" y="${(v>0?H/2-h:H/2).toFixed(2)}" width="${Math.max(.6,bw-.7).toFixed(2)}" height="${h.toFixed(2)}" fill="var(${v>0?'--kal':'--kbl'})" opacity="${(.5+Math.min(.5,Math.abs(v)*.5)).toFixed(2)}"/>`}
 /* a goal stands as a pole on its side of the line, with the minute on it. Two close together: the later one is taller */let lx=[-99,-99];const gl=(M.gmin||[]).map(([mi,s])=>{const x=(Math.min(mi,N)-.5)/N*100,up=x-lx[s]<7;lx[s]=x;return`<i class="mg s${s}${up?' up':''}" style="left:${x.toFixed(1)}%"><b>${mi}</b></i>`}).join(''),tk=full?["0'","30'","60'","90'"]:["0'","15'","30'","45'"];
 return`<div class="mom"><span>${(M.gmin||[]).length?'Goals and momentum':'Momentum'}</span><div class="mof"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><line x1="0" y1="${H/2}" x2="${W}" y2="${H/2}" stroke="rgba(255,255,255,.16)" stroke-width="1"/>${full?`<line x1="${W/2}" y1="0" x2="${W/2}" y2="${H}" stroke="rgba(255,255,255,.22)" stroke-dasharray="2 3"/>`:''}${bars}</svg>${gl}</div><div class="mtk">${tk.map(t=>`<i>${t}</i>`).join('')}</div></div>`}
function statsHTML(M,full){const rows=mStats(M),p=rows[0];
 const rw=rows.slice(1).map(([n,a,b,u])=>{const pct=u==='%',fa=u==='xg'?a.toFixed(1):a,fb=u==='xg'?b.toFixed(1):b,mx=Math.max(a,b)||1,wa=pct?a:a/mx*100,wb=pct?b:b/mx*100;
  return`<div class="srow"><b class="${a>b?'w':''}">${fa}${pct?'<i>%</i>':''}</b><div><span>${n}</span><p><i class="l"><s style="width:${wa.toFixed(1)}%"></s></i><i class="r"><s style="width:${wb.toFixed(1)}%"></s></i></p></div><b class="${b>a?'w':''}">${fb}${pct?'<i>%</i>':''}</b></div>`}).join('');
 return`<div class="poss"><div><b>${p[1]}<i>%</i></b><span>${esc(M.sq[0].ab)}</span></div><div class="pl"><span>Possession</span><i><s style="width:${p[1]}%"></s></i></div><div><b>${p[2]}<i>%</i></b><span>${esc(M.sq[1].ab)}</span></div></div>${momHTML(M,full)}<div class="srows">${rw}</div>`}
function hsbHTML(M,lab){const sc=s=>(M.scor[s]||[]).map(t=>`<p>${esc(t)}</p>`).join(''),any=M.scor[0].length||M.scor[1].length;
 const v=s=>{const k=tkRead((M.el.style.getPropertyValue(s?'--kbl':'--kal')||'').trim()||'#2c322f');return tkPaper(k)};return`<div class="hsb">${[0,1].map(s=>`<div class="t" style="${v(s)}">${crest(M.sq[s])}<b>${esc(M.sq[s].name)}</b><strong>${M.g[s]}</strong></div>`).join('')}<small>${lab}</small></div>${any?`<div class="hgs"><div>${sc(0)}</div><i></i><div>${sc(1)}</div></div>`:''}`}
/* full time: one word on a sheet, and the score */
function resHead(M,w,pen,col){const W=w===0?'Victory':w===1?'Defeat':'Draw';return`<section class="rsh" style="${tkPaper(w===0?col||TKY:'#cfd6d2')}">${tkEnv(w===0?'net':w===1?'dressing':'seats')}${tkPrint(W)}<h1><span class="sr">${W}. </span>${M.g[0]}<i>–</i>${M.g[1]}</h1>${pen?`<p>${pen[0]}–${pen[1]} on penalties</p>`:''}<div class="rsh-t">${[0,1].map(s=>`<div>${crest(M.sq[s])}<b>${esc(M.sq[s].name)}</b><p>${M.scor[s].map(esc).join('<br>')}</p></div>`).join('')}</div></section>`}
/* the line-ups before kick-off */
function pmRender(){const el=M&&M.el.querySelector('.pmx');if(!el)return;if(M.opt.cr){el.innerHTML=CR.pre(M);return}const me=M.pmTab==='me',s=me?0:1,t=M.sq[s],T=M.T[s],star=t.xi.map(id=>P[id]).sort((a,b)=>b.ovr-a.ovr)[0];
 el.innerHTML=`<div class="pmc">${tkHead(me?TKY:tkOther(t),t.ab||t.name,esc(M.opt.title||'Match'),esc(t.name),`<p>${FN[t.f]||t.f}, ${tacName(M.tc[s])}</p><i class="pm-c">${crest(t)}</i><button class="tkband" data-a="pmGo">${M.kept?`Continue, ${M.g[0]}–${M.g[1]} in ${M.min}'`:'Kick off'}</button>`,'tunnel')}
 <div class="pmstat"><div><small>Rating</small><b>${T.rating}</b></div><div><small>Chemistry</small><b>${T.chem}<i>/33</i></b></div><div><small>Attack</small><b>${Math.min(99,Math.round(T.att))}</b></div><div><small>Midfield</small><b>${Math.min(99,Math.round(T.mid))}</b></div><div><small>Defence</small><b>${Math.min(99,Math.round(T.def))}</b></div></div>
 <div class="seg htab"><button class="${me?'':'on'}" data-a="pmTab" data-v="op">Opponent</button><button class="${me?'on':''}" data-a="pmTab" data-v="me">Your XI</button></div>
 ${pitchHTML(t.f,t.xi,T,me?'pmMe':'oppSlot')}
 <p class="pmk">${me?'Your best player':'Danger man'}: <b>${esc(star.first)} ${esc(star.last)}</b> · ${star.ovr} ${star.pos}</p><p class="pmhint">Hold a card to inspect it</p></div>`;
 el.querySelectorAll('.slot').forEach((q,i)=>{q.style.animationDelay=(i*55)+'ms'})}
ACT.pmTab=v=>{if(!M)return;M.pmTab=v;pmRender()};ACT.oppSlot=()=>{};ACT.pmMe=()=>{};
ACT.pmGo=()=>{if(!M)return;if(fsPref())fsSet(true);const el=M.el.querySelector('.pmx');if(el){el.classList.add('out');setTimeout(()=>el.remove(),260)}M.paused=0;tone(660,.06,{type:"triangle",vol:.04})};
ACT.htTab=v=>{if(!M)return;M.htTab=v;htRender();const c=M.el.querySelector('.htc');if(c)c.scrollTop=0};
