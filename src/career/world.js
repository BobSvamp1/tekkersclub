/* ---------- the world ---------- */
const face0=()=>Array.from({length:640},(_,i)=>i);
function statLine(pos,o,r){return PROF[pos].map(d=>cl(Math.round(o+d+(r()*8-4)),15,99))}
let NMS=null;/* a face is a nation too. Great players come more often from the great football nations, now and then from anywhere */
let SF=null;/* the faces of the best: no two of them look the same, they meet in the national sides */function takeFace(F,r,t){if(!F.length)return Math.floor(r()*640);let i=F.length-1;for(let n=0;n<14;n++){const j=Math.floor(r()*F.length);i=j;if(t>=79&&SF&&SF.has(F[j]))continue;if(r()<1/(1+Math.exp((t-(NTB[NATIONS[P[F[j]].nat].n]||75)-3)/1.8)))break}if(t>=79&&SF)SF.add(F[i]);return F.splice(i,1)[0]}
function mkMan(r,pos,o,age,pot,fc){const q=P[fc],same=P.filter(x=>x.id<640&&x.nat===q.nat);let F='',L='';const big=pot>=79&&SF;for(let i=0;i<14;i++){F=pc(same,r).first;L=pc(same,r).last;if((!NMS||!NMS.has(F+' '+L))&&!(big&&SF.has(q.nat+L)))break}if(big)SF.add(q.nat+L);if(NMS)NMS.add(F+' '+L);return{f:F,l:L,n:q.nat,p:pos,o,a:age,t:Math.max(o,pot),fc,st:statLine(pos,o,r)}}
/* ---------- five countries, one world ----------
   w.na[b] is a country: cn which one, div its divisions, fx fixtures, res results, cup, rec records, yr year book. Its clubs stand together in w.cl; naOf(k) says which country club k plays in.
   C.div, C.cup and the like always speak of the country you are in; inNa(b, f) looks at another one for a moment */
const NAX=new WeakMap(),naTab=w=>{let t=NAX.get(w);if(!t||t.length!==w.cl.length||t.nb!==w.na.length){t=new Array(w.cl.length).fill(0);t.at=[];t.to=[];w.na.forEach((N,b)=>{const F=N.div.flat();for(const k of F)t[k]=b;t.at[b]=Math.min(...F);t.to[b]=Math.max(...F)});t.nb=w.na.length;NAX.set(w,t)}return t};
const naOf=k=>naTab(C)[k],cnOf=k=>C.na[naOf(k)].cn,inNa=(b,f)=>{const v=C.vb;C.vb=b;try{return f()}finally{C.vb=v}},eachNa=f=>C.na.forEach((_,b)=>inNa(b,()=>f(b)));
/* shuffled the same way in every browser */const mix=(a,r)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function addNation(w,cn,r){const K=CNT[cn],o=w.cl.length,N={cn,div:[[],[],[]],fx:[],res:[],cup:null},top=CLUBS.filter(c=>c.lg===cn).slice(0,8),t=mix(K.t,r),L=[];
 for(const c of top)L.push({n:c.n,ab:c.ab,c1:c.c1,c2:c.c2});
 const pal=mix(PAL,r);while(L.length<30){const n=t.pop(),s=pc(K.suf,r),[c1,c2]=pal[L.length%pal.length];L.push({n:K.pre?s+' '+n:n+' '+s,ab:n.normalize('NFD').replace(/[^A-Za-z]/g,'').slice(0,3).toUpperCase(),c1,c2})}
 const sh=Object.keys(EMB_SH),sy=['none',...Object.keys(EMB_SYM).filter(k=>k!=='none')];L.forEach((c,i)=>{c.sh=pc(sh,r);c.sym=r()<.7?pc(sy,r):'none';c.pat='plain';c.f=pc(Object.keys(FORM),r);c.sq=[];c.b=(r()*2-1)*3.2;w.cl.push(c);N.div[i<10?0:i<20?1:2].push(o+i)});w.na.push(N);
 const faces=mix(face0(),r);
 N.div.forEach((D,d)=>D.forEach(i=>{const c=w.cl[i];for(const pos in SQN)for(let k=0;k<SQN[pos];k++){const a=ri(r,18,34),o=cl(LVL[cn][d]+c.b+ga(r)*3.2-(k?1.5:0)-(a<21?3:0),40,93),t=o+Math.max(0,27-a)*(.4+r()*1.3);addMan(w,i,mkMan(r,pos,o,a,t,takeFace(faces,r,t)))}}))}
/* the country he starts in is the first one; the others are there from the first day */
function newWorld(cn,seed){const r=rnd(seed),w=wire({v:VER,seed,na:[],season:1,t:0,pl:{},nid:1,cl:[],news:[],sc:{},as:{}});NMS=new Set();SF=new Set();for(const c of[cn,...CNT.map((_,i)=>i).filter(i=>i!==cn)])addNation(w,c,r);settle(w,r);season(w);return w}
function addMan(w,k,m){const id=w.nid++;w.pl[id]=m;w.cl[k].sq.push(id);return id}
/* everybody plays everybody twice */
function rounds(ids,mt=2){const a=ids.slice();if(a.length%2)a.push(null);const n=a.length,out=[];for(let q=0;q<n-1;q++){const m=[];for(let i=0;i<n/2;i++){const x=a[i],y=a[n-1-i];if(x!=null&&y!=null)m.push((i?i%2:q%2)?[y,x]:[x,y])}out.push(m);a.splice(1,0,a.pop())}return Array.from({length:mt},(_,i)=>i%2?out.map(m=>m.map(([x,y])=>[y,x])):out).flat()}
const fixtures=(w,N,r)=>{N.fx=N.div.map((D,d)=>rounds(D.slice().sort(()=>r()-.5),N.mt?N.mt[d]:2));N.res=N.div.map(()=>[]);/* the best clubs come in one round later, as many as it takes to make the rest come out even */const F=N.div.flat();N.cup=N.nc?{in:[],bye:[],r:[],w:null}:{in:F.slice().sort(()=>r()-.5),bye:F.slice(0,2**cupR(F.length)-F.length),r:[],w:null}};
function season(w){const r=rnd(w.seed+w.season*977);w.t=0;w.ap={};w.rt={};w.sc={};w.as={};for(const i in w.pl)delete w.pl[i].w;for(const N of w.na)fixtures(w,N,r);ntFill(w)}
const meP=()=>C.pl[C.me],myC=()=>C.cl[C.my],myDiv=()=>C.div.findIndex(D=>D.includes(C.my));
const lgName=(d,k)=>{const K=cntIn(k!=null?cnOf(k):C.cn);return K.lg+' '+K.dn[d]};
/* the best eleven for a formation */
let XC=null;const XS={};function pickXI(k){if(XC){const x=XC[k];if(x)return x.slice();return(XC[k]=pickXI0(k)).slice()}return pickXI0(k)}
/* what a man is worth to this manager is the same in every position, so it is worked out once a man and not once for each of the eleven places */
function pickXI0(k,rot=0){const c=C.cl[k],co=C.co&&C.co[c.mi],ids=c.sq.filter(i=>C.pl[i]&&i!==C.me),N=ids.length,men=ids.map(i=>C.pl[i]),val=men.map(m=>m.o+(m.z||0)*1.3+suits(m,co)),tired=men.map((m,n)=>rot&&(C.ap[ids[n]]||0)>2?rot*3*Math.max(0,hsh(ids[n]*31+C.season*977+C.t*131)/4294967296-.4):0),used=new Uint8Array(N),out=[];
 FORM[c.f].forEach((s,j)=>{let b=-1,bv=-1;const at={};for(let n=0;n<N;n++){if(used[n])continue;const m=men[n],q=at[m.p]??(at[m.p]=fit({pos:m.p},s.p)),v=val[n]*q-(m.x?45:0)-(j?tired[n]:0);if(v>bv){bv=v;b=n}}out[j]=b<0?null:ids[b];if(b>=0)used[b]=1});return out}
const strOf=k=>{const x=pickXI(k);let s=0,n=0;for(const i of x)if(i){s+=C.pl[i].o;n++}return n?s/n:50};
const po=(l,R0)=>{let k=0,p=Math.exp(-l),s=p,u=R0();while(u>s&&k<9){k++;p*=l/k;s+=p}return k};
/* how the men of an eleven are playing at the moment */const zOf=k=>{let z=0;for(const i of pickXI(k))if(i)z+=C.pl[i].z||0;return z/11};
function simGoals(h,a,R0,part0=1){const A=coach(h),B=coach(a),/* two sides that want forward make an open match */part=part0*Math.exp(((A?trt(A)[0]-50:0)+(B?trt(B)[0]-50:0))/50*.07),d=strOf(h)-strOf(a)+(zOf(h)-zOf(a))*1.6+((C.co[C.cl[h].mi]||{}).q||0)-((C.co[C.cl[a].mi]||{}).q||0);return[po(1.42*Math.exp(d/13)*part,R0),po(1.14*Math.exp(-d/13)*part,R0)]}
function credit(k,n,X){const x=X||pickXI(k),W=x.map((i,j)=>i?SW[FORM[C.cl[k].f][j].p]*(C.pl[i].st[1]/70)**2:0),A=x.map((i,j)=>i?AW[FORM[C.cl[k].f][j].p]:0),out=[];for(let g=0;g<n;g++){const i=x[wi(W)],a=Math.random()<.7?x[wi(A)]:null;C.sc[i]=(C.sc[i]||0)+1;out.push(i);if(a&&a!==i)C.as[a]=(C.as[a]||0)+1}return out}
function simOne(h,a,ko){let[x,y]=simGoals(h,a,Math.random),p=null;const X=rotXI(h),Y=rotXI(a),gx=credit(h,x,X),gy=credit(a,y,Y),d0=strOf(h)-strOf(a);tally(h,X,d0,x,y,gx);tally(a,Y,-d0,y,x,gy);if(ko&&x===y)p=Math.random()<.5?[5,4]:[3,4];return p?[h,a,x,y,p[0],p[1]]:[h,a,x,y]}
/* every man who played gets an appearance and a mark, and carries his form and his knocks into the next match */
function tally(k,X,d,gf,ga0,G,mark){for(const i of X){const m=i&&C.pl[i];if(!m)continue;let g=0;for(const q of G||[])if(+q===+i)g++;const back='GCLR'.includes(m.p[0])&&!'LW,RW,CM,CAM,CDM'.split(',').includes(m.p),v=mark&&mark[i]!=null?mark[i]:cl(6.5+d*.02+(m.o-strOf(k))*.035+Math.sign(gf-ga0)*.22+g*.85+(back&&!ga0?.4:back?-.14*ga0:0)+(Math.random()+Math.random()-1)*.8,4.2,10);
 C.ap[i]=(C.ap[i]||0)+1;C.rt[i]=(C.rt[i]||0)+Math.round(v*10);if(+i===C.me)continue;m.z=+cl((m.z||0)*.8+(v-6.65)*.5,-2.2,2.2).toFixed(1);if(!m.z)delete m.z;if(Math.random()<.011)m.x=1+Math.floor(Math.random()**2*8)}}
const avgOf=i=>C.ap[i]?C.rt[i]/C.ap[i]/10:0;
function table(d){const T={};C.div[d].forEach(i=>T[i]={i,p:0,w:0,d:0,l:0,f:0,a:0,s:0});for(const R0 of C.res[d])if(R0)for(const[h,a,x,y]of R0){const H=T[h],A=T[a];H.p++;A.p++;H.f+=x;H.a+=y;A.f+=y;A.a+=x;if(x>y){H.w++;H.s+=3;A.l++}else if(y>x){A.w++;A.s+=3;H.l++}else{H.d++;A.d++;H.s++;A.s++}}
 return Object.values(T).sort((x,y)=>y.s-x.s||y.f-y.a-x.f+x.a||y.f-x.f||x.i-y.i)}
/* who meets whom in the next round of the cup */
function cupPairs(){const u=C.cup;if(u.cur)return u.cur;const a=u.in.filter(i=>u.r.length||!u.bye.includes(i));u.cur=[];for(let i=0;i+1<a.length;i+=2)u.cur.push([a[i],a[i+1]]);return u.cur}
/* what comes next for your club; null when the season is over */
function next(){const K=cal();for(let t=C.t;t<K.length;t++){const[k,r]=K[t],q=k==='L'?rdOf(myDiv(),r):cuOf(r);let f=null;if(q>=0)f=k==='L'?C.fx[myDiv()][q].find(m=>m.includes(C.my)):t===C.t?cupPairs().find(m=>m.includes(C.my)):null;if(f)return{t,k,r:q,h:f[0],a:f[1]};if(t===C.t){play(null);t=C.t-1}else return{t:C.t,wait:1}}return null}
/* one evening: your match, if you had one, and all the others */
function play(mine){const[k,r]=cal()[C.t],home=C.vb??naOf(C.my),is=(h,a)=>mine&&mine[0]===h&&mine[1]===a;for(const i in C.pl){const m=C.pl[i];if(m.x&&!--m.x)delete m.x}
 XC={};try{eachNa(b=>{if(k==='L')C.fx.forEach((D,d)=>{const q=rdOf(d,r);if(q>=0)C.res[d][q]=D[q].map(([h,a])=>is(h,a)?mine:simOne(h,a))});
 else if(cuOf(r)>=0){const u=C.cup,res=cupPairs().map(([h,a])=>is(h,a)?mine:simOne(h,a,1)),win=res.map(m=>(m[4]!=null?m[4]>m[5]:m[2]>m[3])?m[0]:m[1]);u.r.push(res);u.in=[...(u.r.length===1?u.bye:[]),...win].sort(()=>Math.random()-.5);u.cur=null;if(u.in.length===1){u.w=u.in[0];if(b===home)say(`${C.cl[u.w].n} win the ${cntIn(C.cn).cup||'cup'}`)}}})}finally{XC=null}
 if(k==='L')eachNa(()=>C.div.forEach((_,d)=>{if(rdOf(d,r)>=0)board(d)}));C.t++}
const say=(t,b)=>{C.news.unshift({s:C.season,d:C.t,t,b:b||0});C.news.length=Math.min(C.news.length,40)};
