/* how much is at stake, 0 to 3, what it is called and what they paint on the banner */
function weight(n){const op=n.h===C.my?n.a:n.h,q=C.rk&&C.rk[op],R={v:0,w:'',tx:''},put=(v,w,tx)=>{if(v>R.v){R.v=v;R.w=w;R.tx=tx||''}};let two=0;
 if(q&&q.v>=1.5)put(q.v>=2.4&&q.w!=='Your former club'?2:1,q.w==='Your former club'?q.w:'Rivals');
 if(op===C.kc)put(1,'Your childhood club');
 if(derby(op)===C.my){put(2,'Derby','This is our town');two=1}
 if(n.k==='C'){const q=n.r-cupN(curN())+3;if(q>=0)put(q+1,['Quarter-final','Semi-final','Cup final'][q],['','One more step','Bring it home'][q])}
 else if(n.r>=rndN(curN(),myDiv())-3){/* three rounds left or fewer, and one match can still turn it */const d=myDiv(),T=table(d),i=T.findIndex(x=>x.i===C.my),s=j=>T[j]?T[j].s:-99,v=n.r===rndN(curN(),d)-1?3:2,U=upN(d),Dn=dnN(d),Z=T.length,near=(a,b)=>Math.abs(a-b)<=3;let w=null;
  if(d===0&&(i===0?near(s(0),s(1)):near(s(0),s(i))))w=['Title decider','For the title'];else if(U&&(i<U?near(s(i),s(U)):near(s(i),s(U-1))))w=['Promotion','Going up'];else if(Dn&&(i>=Z-Dn?near(s(i),s(Z-Dn-1)):near(s(i),s(Z-Dn))))w=['Relegation battle','We stay up'];
  if(w)put(two||R.v>1?3:v,w[0],w[1])}
 return R}
const ntWeight=N=>({v:N.where==='q'?N.i===3?1:0:N.i<3?1:Math.min(3,N.i-2),w:'',tx:'',tf:1});
/* the moments of his own: the first match, the way back, the old club. m: 2 they shout his name, 1 applause, 0 nothing, -1 whistles */
function momOf(n,ro,home,op){const m=meP(),L=C.log,c=myC().n,sub=!ro.start,e=home?0:1,N=L.reduce((a,x)=>a+(x[3]===op?1:0),0);
 if(!L.some(x=>x[3]===C.my)&&!(C.lg0&&C.hist.some(h=>h.k===C.my)))return{h:'Debut',t:C.deb?`${m.f} ${m.l}, first match for ${c}`:`${m.f} ${m.l}, ${m.a} years old`,m:sub?2:1,sub,e};
 if(C.bk>=3)return{h:'Back from injury',t:`${m.f} ${m.l}, ${C.bk} matches out`,m:2,sub,e};
 if(N>=5){const i=L.findLastIndex?L.findLastIndex(x=>x[3]===op):L.map(x=>x[3]).lastIndexOf(op);if(!L.slice(i+1).some(x=>x[4]===op)){const v=supV(op);return{h:'The old club',t:`${N} matches for ${C.cl[op].n}`,m:v<25?-1:v>=60?2:v>=40?1:0,sub,e:home?1:0}}}
 return null}
const old=op=>C.log.some(x=>x[3]===op),firstG=()=>!C.fg?'First senior goal':!C.log.some(x=>x[3]===C.my&&x[10]>0)&&!(C.lg0&&C.hist.some(h=>h.k===C.my&&h.g))?`First goal for ${myC().n}`:'';
const mates=k=>C.cl[k].sq.filter(i=>C.fr&&C.fr[i]&&C.fr[i][0]>=5&&!human(i)).sort((a,b)=>C.fr[b][0]-C.fr[a][0]);
/* the people you will meet */
function meet(op){const out=[],q=C.rk&&C.rk[op];if((C.sup||{})[op]!=null&&C.log.some(x=>x[3]===op)){const v=supV(op);out.push(`<div>${cb(op)}<span><b>Back at your old club</b>${v>=68?'They still sing your name':v<25?'Expect whistles every time you touch the ball':v>=46?'They remember you with a smile':esc(C.cl[op].n)}</span></div>`)}if(q&&q.v>=1.5&&q.w!=='Your former club')out.push(`<div>${cb(op)}<span><b>${esc(q.w)}</b>${esc(C.cl[op].n)}</span></div>`);for(const i of mates(op).slice(0,2))out.push(row(i,op,`Former team-mate, ${C.fr[i][0]} matches together`));if(C.riv&&C.cl[op].sq.includes(+C.riv))out.push(row(C.riv,op,`Your rival, ${C.sc[C.riv]||0} goals`));const P0=Object.entries(C.rp||{}).filter(([i,x])=>x.v>=2&&+i!==+C.riv&&C.cl[op].sq.includes(+i)).sort((a,b)=>b[1].v-a[1].v)[0];if(P0)out.push(row(P0[0],op,esc(P0[1].w)));return out.slice(0,3)}
/* the match, as a poster: two colours, two badges and you in the middle */
const sk=(v,c='')=>`<i class="cr-sg ${c}" style="--v:${Math.round(v)}"></i>`;
const poster=(h,a,top,pic,mid,rt)=>`<div class="cr-hero" style="--a:${deep(h,.24)};--b:${deep(a,.24)}"><p>${top}</p>${h>=NT0?'':stake(h===C.my?a:h)}<div class="l">${cb(h,'xl')}<b>${esc(ob(h).n)}</b>${rt?`<small>${rt[0]}</small>`:''}</div>${pic?`<img src="${pic}" alt="">`:''}<strong>${mid||(pic?'':'vs')}</strong><div class="r">${cb(a,'xl')}<b>${esc(ob(a).n)}</b>${rt?`<small>${rt[1]}</small>`:''}</div></div>`;
const SHR=['Prospect','Substitute','Rotation','First team','Key player','Captain'];
/* his last ratings as a curve */
const spark=L=>{const q=L.slice(-6),n=q.length;if(!n)return'<b>–</b>';const v=q[n-1],pt=q.map((y,i)=>[n>1?4+i*48/(n-1):28,25-cl((y-4.5)/5,0,1)*22]);return`<b class="c-${tone(v)}">${v.toFixed(1)}</b>${n<2?'':`<svg viewBox="0 0 56 28" aria-hidden="true"><polyline points="${pt.map(p=>p.map(x=>x.toFixed(1)).join()).join(' ')}"/><circle cx="${pt[n-1][0]}" cy="${pt[n-1][1].toFixed(1)}" r="3.500"/></svg>`}`};
/* what a week can be spent on, drawn */
const AIC={0:'M12 21a7.500 7.500 0 100-15 7.500 7.500 0 000 15zM12 9.500V14l3 2M9.500 3h5',1:'M3 19V6h18v13M3 10h18M3 14h18M8 6v13M13 6v13M18 6v13',2:'M4 17c4-9 9-10 14-7M18 5v5.500h-5.500M4.500 20.500h.01',3:'M12 4l5 14H7zM9.300 13h5.400M4 20h16',4:'M12 3l7.500 3v5.500c0 4.500-3 7.700-7.500 9.500-4.500-1.800-7.500-5-7.500-9.500V6z',5:'M7 8v8M17 8v8M4 10v4M20 10v4M7 12h10',rest:'M19.500 14.500A8 8 0 019.500 4.500a8 8 0 1010 10z',team:'M8.500 11a3 3 0 100-6 3 3 0 000 6zM16.500 11.500a2.500 2.500 0 100-5M3 19c.4-3.200 2.600-5 5.500-5s5.100 1.800 5.500 5M16 14.200c2.700 0 4.500 1.600 5 4.300',tv:'M4 6h16v11H4zM9 21h6M12 17v4',art:'M12 3.500l2.500 5.600 6 .7-4.500 4.100 1.200 6L12 16.900 6.800 19.900l1.200-6-4.500-4.100 6-.7z'};
