/* ---------- how a season is built ----------
   Nothing here is a fixed number: how many countries, divisions, clubs and matches there are is read out of the world.
   The whole world shares one calendar, cal(): evenings ['L', r] for the leagues and ['C', r] for the cups. It is as long as the longest league and the deepest cup.
   A shorter league spreads its rounds over it (rdOf: which round a division plays on a league evening, -1 for none), and all cups have their final on the same evening.
   A country N may carry lv (level of each division), up (how many go up from it), mt (how often everybody meets) and nc (no cup). Without them it is as in the game's own world */
const curN=()=>C.na[C.vb??naOf(C.my)]||C.na[0],lvN=(N,d)=>N.lv?N.lv[d]:LVL[N.cn][d],lastD=(N=curN())=>N.div.length-1,
 parentN=(d,N=curN())=>d>0&&d<N.div.length?(N.to?N.to[d]:d-1):-1,
 upN=(d,N=curN())=>parentN(d,N)>=0?N.up?N.up[d]:2:0,childN=(d,N=curN())=>N.div.map((_,i)=>i).filter(i=>parentN(i,N)===d&&upN(i,N)>0),dnN=(d,N=curN())=>childN(d,N).reduce((a,i)=>a+upN(i,N),0),
 tierN=(d,N=curN())=>{let t=0;for(let i=d;parentN(i,N)>=0;i=parentN(i,N))t++;return t},bottomN=(N=curN())=>{const t=Math.max(...N.div.map((_,i)=>tierN(i,N)));return N.div.map((_,i)=>i).filter(i=>tierN(i,N)===t)},
 legN=n=>n%2?n:n-1,rndN=(N,d)=>legN(N.div[d].length)*(N.mt?N.mt[d]:2),cupR=n=>n>1?Math.ceil(Math.log2(n)):0,cupN=N=>N.nc?0:cupR(N.div.reduce((a,D)=>a+D.length,0));
/* All changes are decided from the old standings, never from a partially moved table.
   A group sends its top clubs only to its own parent. Relegated clubs with a known
   regional preference fill that group's slots first, then the remaining slots in order. */
function divPlan(N,T){const move=new Map(T.flatMap((D,d)=>D.map(k=>[k,d])));const pref={...(N.pref||{})};
 for(let d=0;d<T.length;d++){const children=childN(d,N);if(!children.length)continue;
  const slots=children.flatMap(i=>Array(upN(i,N)).fill(i)),down=T[d].slice(-slots.length),left=slots.slice(),waiting=[];
  for(const i of children)for(const k of T[i].slice(0,upN(i,N))){move.set(k,d);if(children.length>1)pref[k]=i}
  for(const k of down){const a=left.indexOf(pref[k]);if(a>=0){move.set(k,left[a]);left.splice(a,1)}else waiting.push(k)}
  waiting.forEach((k,i)=>move.set(k,left[i]));
 }
 const div=T.map(()=>[]);T.forEach(D=>D.forEach(k=>div[move.get(k)].push(k)));
 return{move,div,pref};
}
const CALX=new WeakMap(),RDX={};
function cal(w=C){let a=CALX.get(w);if(a&&a.na===w.na.length)return a;const RL=Math.max(1,...w.na.flatMap(N=>N.div.map((_,d)=>rndN(N,d)))),RC=Math.max(0,...w.na.map(cupN));a=[];let c=0;for(let r=0;r<RL;r++){a.push(['L',r]);while(c<RC&&Math.max(0,Math.floor((c+1)*RL/(RC+1))-1)<=r)a.push(['C',c++])}while(c<RC)a.push(['C',c++]);a.RL=RL;a.RC=RC;a.na=w.na.length;CALX.set(w,a);return a}
const rdOf=(d,r,N=curN())=>{const R=rndN(N,d),L=cal().RL;if(R===L)return r;const k=R+','+L;if(!RDX[k]){const a=RDX[k]=new Array(L).fill(-1);for(let q=0;q<R;q++)a[R<2?L-1:Math.round(q*(L-1)/(R-1))]=q}return RDX[k][r]};
/* the cup round of this country on a cup evening, -1 when it has not begun */const cuOf=(r,N=curN())=>r-cal().RC+cupN(N);
const crn=(r,n=cupN(curN()))=>['Final','Semi-final','Quarter-final'][n-1-r]||'Round '+(r+1),cupNm=(cn=C.cn)=>{const K=cntIn(cn);return K.cup||K.n+' Cup'};
let pz=null,view=null,C=null,tab='home',tdiv=null,root=null,draft=null,busy2=0;
const rnd=mulberry,ri=(r,a,b)=>a+Math.floor(r()*(b-a+1)),ga=r=>(r()+r()+r()+r()-2)*1.4,cl=clamp,pc=(a,r)=>a[Math.floor(r()*a.length)];
const NI=n=>NATIONS.findIndex(x=>x.n===n),NAL={usa:'United States','united states of america':'United States',us:'United States',czechia:'Czech Republic','türkiye':'Turkey',turkiye:'Turkey','côte d’ivoire':'Ivory Coast',"côte d'ivoire":'Ivory Coast','cote d’ivoire':'Ivory Coast',"cote d'ivoire":'Ivory Coast','korea republic':'South Korea','republic of ireland':'Ireland','holland':'Netherlands','cabo verde':'Cape Verde','congo dr':'DR Congo','bosnia':'Bosnia and Herzegovina','ir iran':'Iran','china pr':'China','uae':'United Arab Emirates',curacao:'Curaçao'},NIx=n=>{const i=NI(n);if(i>=0)return i;const k=n.trim().toLowerCase().slice(0,40);return Object.prototype.hasOwnProperty.call(NAL,k)?NI(NAL[k]):NATIONS.findIndex(x=>x.n.toLowerCase()===k)};
const money=v=>'€'+(v>=1e6?(v/1e6).toFixed(v>=1e7?0:1)+'M':v>=1e4?Math.round(v/1e3)+'k':fmt(Math.round(v)));
const ord=n=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]||'th');
