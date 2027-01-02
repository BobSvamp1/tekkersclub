/* ---------- the other clubs in the feed ----------
   Everybody else plays as well: the results, the tables and the scorers are there already (world.js). Here somebody writes about them.
   C.fw: {k: the clubs he follows (at most three, the club of his childhood from the start), m: who was their manager when the feed looked last}. Nothing is made up: a line is only used when it is true */
const FWN=3,fwL=()=>C.fw&&C.fw.k||(C.kc!=null&&C.cl[C.kc]?[C.kc]:[]),
/* accounts that live for football everywhere: [name, handle, the sign they have] */
FDG={world:['Around the Grounds','around_the_grounds','M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18'],pod:['Two Chairs, One Microphone','twochairs','M12 3.500a3 3 0 0 1 3 3V11a3 3 0 0 1-6 0V6.500a3 3 0 0 1 3-3zM5.500 11a6.500 6.500 0 0 0 13 0M12 17.500V21M8.500 21h7'],owl:['Football After Midnight','stillawake90','M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500zM16 5.500h4l-4 4h4']};
/* the match a club played on evening t: {m: [home, away, goals, goals, penalties], c: a cup match} */
function wfMatch(k,t){const K=cal()[t];if(!K)return null;const has=L=>L&&L.find(m=>m[0]===k||m[1]===k);if(K[0]==='L'){const d=C.div.findIndex(D=>D.includes(k)),q=rdOf(d,K[1]),m=q>=0&&has(C.res[d][q]);return m?{m,c:0}:null}const q=cuOf(K[1]),m=q>=0&&C.cup&&has(C.cup.r[q]);return m?{m,c:1}:null}
/* who he meets next */
const wfNext=()=>inNa(naOf(C.my),()=>{const n=C.end?null:next();return n&&!n.wait?n.h===C.my?n.a:n.h:null});
/* everything that can be said about one club tonight. Called inside its own country */
function wfIs(k,t){const d=C.div.findIndex(D=>D.includes(k));if(d<0)return null;const c=C.cl[k],T=table(d),pos=T.findIndex(x=>x.i===k),me=T[pos],N=T.length,all=rndN(curN(),d),left=all-me.p,M1=wfMatch(k,t),H=C.res[d].filter(Boolean).map(R0=>R0.find(m=>m[0]===k||m[1]===k)).filter(Boolean).reverse(),sg=m=>Math.sign(m[0]===k?m[2]-m[3]:m[3]-m[2]),run=v=>{let n=0;for(const m of H){if(sg(m)!==v)break;n++}return n},U=upN(d),Dn=dnN(d),co=coach(k),
 st=c.sq.filter(i=>C.pl[i]&&i!==C.me).sort((a,b)=>(C.sc[b]||0)-(C.sc[a]||0))[0],g=st!=null?C.sc[st]||0:0,own=C.div[d].includes(C.my),mp=own?T.findIndex(x=>x.i===C.my):-1,on=me.p>=5,done=left<=0&&me.p>0,
 W={club:c.n,ab:c.ab,lg:lgName(d,k),pos:ord(pos+1),pts:me.s,left,leftw:left,gapq:fdQ(T[0].s-me.s,'point'),mg:co?co.n.split(' ').pop():'The manager',sn:st!=null?C.pl[st].l:'',sg:fdQ(g,'goal'),l:meP().l,mine:myC().n,month:MOF[dOf(C.season,Math.max(0,t)).getUTCMonth()],cn:cntIn(C.cn).n},
 is={done,top:on&&pos===0,topt:on&&pos<Math.max(3,U),behind:T[0].s>me.s,mid:on&&!done&&pos>=Math.max(4,U+1)&&pos<N-Math.max(3,Dn+1),bott:on&&pos>=N-Math.max(2,Dn),early:me.p>0&&me.p<5,late:on&&!done&&left<=5,star:g>=5,press:!done&&!!co&&(c.pr||0)>.9,samelg:own&&on,above:own&&mp>pos,below:own&&mp>=0&&mp<pos,nextus:wfNext()===k,up:done&&U>0&&pos<U,down:done&&Dn>0&&pos>=N-Dn};if(done)is.mid=!is.topt&&!is.bott;
 let sc=null,op=null;if(M1){const m=M1.m,h=m[0]===k,gf=h?m[2]:m[3],ga0=h?m[3]:m[2],w=m[4]!=null?Math.sign(h?m[4]-m[5]:m[5]-m[4]):Math.sign(gf-ga0);op=h?m[1]:m[0];sc=m.slice(0,4);const lv=(C.cl[op].lv||0)-(c.lv||0),sw=w>0?run(1):0,sl=w<0?run(-1):0;
  Object.assign(W,{op:C.cl[op].n,sc:`${gf}–${ga0}`,hs:`${C.cl[m[0]].n} ${m[2]}–${m[3]} ${C.cl[m[1]].n}`,st:Math.max(sw,sl)});
  Object.assign(is,{won:w>0,lost:w<0,draw:w===0,home:h,away:!h,big:w>0&&gf-ga0>=3,heavy:w<0&&ga0-gf>=3,nil:gf+ga0===0,goals:gf+ga0>=5,cup:!!M1.c,pen:m[4]!=null,derby:derby(op)===k,shock:w>0&&lv>=5,flop:w<0&&lv<=-5,streakw:!M1.c&&sw>=3,streakl:!M1.c&&sl>=3})}
 return{is,W,I:{T,pos,is},sc,op,d,T,pos,st:W.st||0}}
/* what is special tonight is rather said than what could be said on any */
Object.assign(FDS,{done:30,shock:6,flop:5,pen:5,nextus:4,boss:20,top:1.2,bott:.8,press:.8,star:.6,down:10,up:10});
function wfPost(a,k,key,row,Q,r,o={}){const q=fdPick(key,row,Q.is,r,o.must);if(!q)return null;const B=Q.is.won?'won':Q.is.lost?'lost':Q.is.draw?'draw':'any',rp=o.rp||(q.c&&!/\b(won|lost|draw|big|heavy|shock|flop|streak[wl])\b/.test(q.c.replace(/!\w+/g,''))?'any':B),p=fdPost(a,k,q,Q.W,r,{L:1,I:Q.I,sc:Q.sc||[],...o,rp:['w.'+rp,WREP[rp]]});
 if(p.i&&p.i[0]==='score'&&p.i.length<5)delete p.i;/* as many as there are people who care about that club */p.l=Math.max(3,Math.round(p.l*Math.exp(cl(((C.cl[k].lv||strOf(C.my))-strOf(C.my))*.085,-3,4))));return p}
/* one of the clubs he follows */
function wfClub(k,r,n,t){return inNa(naOf(k),()=>{const Q=wfIs(k,t),out=[];if(!Q)return out;const F=C.fw=C.fw||{k:fwL(),m:{}},mi=C.cl[k].mi??null,was=F.m[k];F.m[k]=mi;
 if(was!==undefined&&was!==mi&&mi!=null){const B={...Q,is:{boss:1}};const p=wfPost('fan:'+Math.floor(r()*60),k,'w.fan',WFAN,B,r,{must:1,rp:'boss'});if(p)out.push(p)}
 if(!Q.sc&&!Q.is.done&&r()<.6)return out;const kid=k===C.kc;
 for(let i=0;i<n;i++){const u=r();let p=null;if(u<.17&&Q.sc)p=wfPost('club',k,'w.club',WCLUB,Q,r);else if(u<.32&&Q.sc){const S=C.cl[k].sq.filter(j=>C.pl[j]&&!human(j)).sort((a,b)=>C.pl[b].o-C.pl[a].o).slice(0,5),id=S[Math.floor(r()*S.length)];if(id!=null)p=wfPost('mate:'+id,k,'w.star',WSTAR,Q,r,{n:`${C.pl[id].f} ${C.pl[id].l}`})}else if(kid&&u<.5)p=wfPost('fan:'+Math.floor(r()*60),k,'w.kc',WKC,Q,r);
  p=p||wfPost('fan:'+Math.floor(r()*60),k,'w.fan',WFAN,Q,r,{must:1});if(p&&!out.some(q=>q.x===p.x||q.a===p.a))out.push(p)}return out})}
/* what has happened in football tonight, the most remarkable first: [what, how remarkable, club, words, match, other] */
function wfFacts(t,r){const F=[],my=C.my,put=(k,w,c,W,o={})=>F.push({k,w:w*(.6+r()*.8),c,W,...o}),K=cal()[t],home=naOf(my);if(!K)return F;
 eachNa(b=>{const near=b===home?1.5:fwL().some(k=>naOf(k)===b)?1.2:1,cn=cntIn(C.cn).n;
  C.div.forEach((D,d)=>{if(d>1&&b!==home)return;const z=near*(d?.45:1),q=K[0]==='L'?rdOf(d,K[1]):-1,R0=q>=0&&C.res[d][q],T=table(d),lg=lgName(d,D[0]),I={T,pos:0},n=T[0]?T[0].p:0,left=rndN(curN(),d)-n;if(!R0)return;
   for(const m of R0){const[h,a,x,y]=m;if(h===my||a===my)continue;const w=x>y?h:a,l=x>y?a:h,W={club:C.cl[w].n,op:C.cl[l].n,hs:`${C.cl[h].n} ${x}–${y} ${C.cl[a].n}`,lg,cn},o={sc:[h,a,x,y],I},df=(C.cl[l].lv||0)-(C.cl[w].lv||0);if(x!==y&&df>=6)put('shock',z*(1+df/8),w,W,o);if(Math.abs(x-y)>=5)put('rout',z*Math.abs(x-y)/3,w,W,o);if(x+y>=7&&Math.abs(x-y)<4)put('fest',z*1.6,w,W,o);if(x!==y&&!d&&derby(h)===a)put('derby',z*.5,w,W,o)}
   if(d)return;const A=T[0],B=T[1];if(!B)return;const wa=C.cl[A.i].n,wb=C.cl[B.i].n,gap=A.s-B.s,W={lg,cn,left};
   if(left<=0){put('champ',z*6,A.i,{...W,club:wa,pts:A.s},{I});return}
   if(n>=6&&gap>=2)put('lead',z*.5,A.i,{...W,club:wa,pts:A.s,gap:fdQ(gap,'point')},{I});if(n>=8&&gap<2&&left<=10)put('race',z*.8,A.i,{...W,club:wa,op:wb,gapw:gap?'one point':'nothing'},{I});
   for(const x of T){let s=0,v=null;for(const R1 of C.res[d].filter(Boolean).slice().reverse()){const m=R1.find(m=>m[0]===x.i||m[1]===x.i);if(!m)continue;const g=Math.sign(m[0]===x.i?m[2]-m[3]:m[3]-m[2]);if(v==null)v=g;if(g!==v||!g)break;s++}const co=coach(x.i),c={...W,club:C.cl[x.i].n,st:s,pl:x.p,mg:co?co.n.split(' ').pop():'The manager'};if(x.i===my)continue;if(v>0&&s>=5)put('runw',z*s/7,x.i,c,{I});if(v<0&&s>=5)put('runl',z*s/7,x.i,c,{I});if(x.p>=8&&!x.l)put('unb',z*.9,x.i,c,{I});if(x.p>=7&&!x.w)put('winl',z*.9,x.i,c,{I})}
   if(n>=6){let best=null,teen=null;for(const k of D)for(const i of C.cl[k].sq){const g=C.sc[i]||0,m=C.pl[i];if(!m||+i===C.me||human(i))continue;if(!best||g>best[1])best=[m,g,k];if(m.a<=19&&g>=Math.max(4,n*.4)&&(!teen||g>teen[1]))teen=[m,g,k]}const say1=(k,w,x)=>put(k,w,x[2],{...W,pn:x[0].f+' '+x[0].l,pc:C.cl[x[2]].n,pg:x[1],pa:x[0].a},{I});if(best&&best[1]>=6)say1('scor',z*.6,best);if(teen)say1('teen',z*.8,teen)}});
  if(K[0]==='C'&&C.cup){const q=cuOf(K[1]),R0=q>=0&&C.cup.r[q];if(R0){if(C.cup.w!=null&&R0.length===1&&C.cup.w!==my)put('cup',near*4,C.cup.w,{club:C.cl[C.cup.w].n,cn});for(const m of R0)if(m[4]!=null&&m[0]!==my&&m[1]!==my){const w=m[4]>m[5]?m[0]:m[1];put('cupk',near*.5,w,{club:C.cl[w].n,cn,hs:`${C.cl[m[0]].n} ${m[2]}–${m[3]} ${C.cl[m[1]].n}`},{sc:m.slice(0,4)})}}}});
 /* managers who came and went: as the news has it */for(const x of(C.news||[]).slice(0,8))if(x.s===C.season&&x.d>=t&&x.b!==2&&/ (sack|steps down|takes over)/.test(x.t)&&!x.t.includes(myC().n))put('boss',1.4,my,{nw:x.t.replace(/\.$/,'')});
 return F.sort((a,b)=>b.w-a.w)}
/* which sort of answer */
const WFK={shock:'match',rout:'match',fest:'match',derby:'match',cupk:'match',lead:'table',race:'table',runw:'table',unb:'table',champ:'table',cup:'table',runl:'low',winl:'low',scor:'man',teen:'man',boss:'boss'};
/* the evening after a round */
function wfRound(r,t){const out=[],my=C.my,add=p=>{if(p)out.push(p)};
 const L=fwL().filter(k=>k!==my&&C.cl[k]);L.forEach((k,i)=>{if(r()<(i?.7:.94))wfClub(k,r,k===C.kc&&r()<.45?2:1,t).forEach(add)});
 const ten=C.fl&&C.fl.wk||[],F=wfFacts(t,r).filter(f=>!ten.includes(f.k+f.c)&&!L.includes(f.c)),n=1+(r()<.5?1:0),acc=['world','pod','owl'];const used=[];
 for(const f of F){if(used.length>=n)break;if(used.some(x=>x.k===f.k))continue;const a=acc.splice(Math.floor(r()*acc.length),1)[0],q=wfPost(a,f.c,'w.'+f.k,WORLD[f.k],{is:{},W:f.W,I:f.I?{...f.I,pos:Math.max(0,f.I.T.findIndex(x=>x.i===f.c)),is:{}}:null,sc:f.sc},r,{must:1,rp:WFK[f.k]});if(q){add(q);used.push(f)}}
 if(C.fl)C.fl.wk=[...used.map(f=>f.k+f.c),...ten].slice(0,6);
 /* his own league: who is just above and just below, and the next one they meet */
 if(!C.end&&r()<.7){const T=table(myDiv()),i=T.findIndex(x=>x.i===my),op=wfNext(),say1=(k,row,key,x)=>{const Q=wfIs(k,t);if(!Q||!Q.sc||Q.op===my||Q.is.cup)return;Object.assign(Q.is,x);if(key==='w.nextop')Q.W={...Q.W,op:Q.W.club};add(wfPost('fan:'+Math.floor(r()*60),my,key,row,Q,r,{rp:'any',L:1,I:{T,pos:i,is:Q.is}}))};
  if(op!=null&&naOf(op)===naOf(my)&&r()<.55)say1(op,WORLD.nextop,'w.nextop',{});else if(T[i]&&T[i].p>=5){const up=i>0&&(i===T.length-1||r()<.6),x=T[up?i-1:i+1];if(x)say1(x.i,WORLD.near,'w.near',{ab:up,be:!up})}}
 return out}
/* who he follows. C.kc comes by itself, and may be taken away */
function fwSheet(b=naOf(C.my)){b=+b;const L=fwL(),full=L.length>=FWN;inNa(b,()=>sheet(`<h3>Teams you follow</h3><p class="sub">Their results and supporters turn up on Blabber. Up to ${['no','one','two','three'][FWN]} clubs.</p>${L.length?`<div class="cr-dl fw-m">${L.map(k=>`<button data-a="crFwT" data-v="${k}|${b}">${cb(k,'s')}<span>${esc(C.cl[k].n)}${k===C.kc?'<small>Your childhood club</small>':''}</span><b>Unfollow</b></button>`).join('')}</div>`:''}${full?'<p class="sub">Unfollow one to make room for another.</p>':`${natSel().replace(/data-a="crWo"/g,'data-a="crFw"').replace(/ class="on"/,' class=""').replace(`data-v="${b}"`,`data-v="${b}" aria-current="true"`)}<div class="cr-dl">${C.div.map((D,d)=>`<h4>${esc(lgName(d,D[0]))}</h4>${D.filter(k=>k!==C.my&&!L.includes(k)).sort((x,y)=>C.cl[x].n.localeCompare(C.cl[y].n)).map(k=>`<button data-a="crFwT" data-v="${k}|${b}">${cb(k,'s')}<span>${esc(C.cl[k].n)}</span><b>Follow</b></button>`).join('')}`).join('')}</div>`}<button class="btn2 w" data-a="close" style="margin-top:14px">Done</button>`))}
function fwTog(k){const F=C.fw=C.fw||{k:fwL(),m:{}},L=F.k.slice(),i=L.indexOf(k);if(i>=0){L.splice(i,1);delete F.m[k]}else if(L.length<FWN&&C.cl[k]){L.push(k);F.m[k]=C.cl[k].mi??null}F.k=L;keep();return i<0}
const fwBar=()=>{const L=fwL().filter(k=>C.cl[k]);return`<button class="fd-w" data-a="crFw">${L.length?`<span>${L.map(k=>cb(k,'s')).join('')}</span><b>${L.map(k=>esc(C.cl[k].n)).join(', ')}</b>`:'<b>Follow other teams</b>'}<em>${L.length?'Edit':'Choose'}</em></button>`};
