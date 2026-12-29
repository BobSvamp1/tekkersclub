/* ---------- helpers: rules ---------- */
const tier=p=>p.clubTier||baseTier(p);
const baseTier=p=>p.tw!=null?'totw':p.sp?(p.ovr>=92?'mythic':'prime'):p.ovr>=75?'gold':p.ovr>=65?'silver':'bronze';
const grp=p=>p.tw!=null?'totw':p.sp?'prime':p.ovr>=75?'gold':p.ovr>=65?'silver':'bronze';
const fit=(p,pos)=>p.pos===pos?1:NEAR[pos].includes(p.pos)?.9:(pos==='GK'||p.pos==='GK')?.35:.7;
const val=p=>rnd(baseMV(p)*.2);
const statCol=v=>v>=80?'#3ee08f':v>=70?'#b8e04a':v>=60?'#f5c542':'#ff7a45';
const FST={'433':{n:'Wing play',a:1.04,m:1,d:.98},'442':{n:'Balanced',a:1.02,m:.98,d:1.02},'4231':{n:'Control',a:1,m:1.04,d:1.01},'352':{n:'Midfield overload',a:1.01,m:1.05,d:.97}};
const WA={ST:1,LW:.9,RW:.9,CAM:.7,LM:.5,RM:.5,CM:.25},WM={CM:1,CDM:.9,CAM:.9,LM:.7,RM:.7,LW:.3,RW:.3,ST:.15,LB:.2,RB:.2},WD={CB:1,LB:.9,RB:.9,CDM:.8,CM:.3,LM:.25,RM:.25};
function comp(p,k){const s=p.st;if(p.pos==='GK')return k==='gk'?.3*s[0]+.3*s[3]+.25*s[5]+.15*s[1]:p.ovr*.3;if(k==='gk')return p.ovr*.35;
 return k==='cre'?.3*s[0]+.35*s[3]+.2*s[2]+.15*s[5]:k==='fin'?.75*s[1]+.25*s[3]:k==='mid'?.45*s[2]+.3*s[3]+.15*s[5]+.1*s[4]:k==='def'?.55*s[4]+.25*s[5]+.2*s[0]:s[0]}
// Derived cards are only used by this club. Keep the catalog, Evolutions and sale values intact.
function potential(p){
 const levels=p.sp||p.tw!=null?1:p.b0>=85?2:p.b0>=75?3:p.b0>=65?5:7;
 return Math.min(99-p.b0,levels)
}
function trained(p,training=S.training){
 const picks=training?.[p?.id]?.picks;
 if(!p||!picks?.length)return p;
 const st=p.st.slice();
 for(const i of picks)st[i]=Math.min(99,st[i]+2);
 return {...p,st,ovr:Math.min(99,p.ovr+picks.length),clubTier:tier(p)}
}
function team(xi,f,ai,tac,mods,foc,training){const sl=FORM[f],ps=xi.map(i=>i==null?null:training?trained(P[i],training):P[i]),fl=ps.filter(Boolean),cc={},nc={},lc={};
 fl.forEach(p=>{cc[p.club]=(cc[p.club]||0)+1;nc[p.nat]=(nc[p.nat]||0)+1;lc[p.lg]=(lc[p.lg]||0)+1});
 const ch=ps.map((p,i)=>!p?0:ai?2:fit(p,sl[i].p)<1?0:Math.min(3,(cc[p.club]>=7?3:cc[p.club]>=4?2:cc[p.club]>=2?1:0)+(nc[p.nat]>=8?3:nc[p.nat]>=5?2:nc[p.nat]>=2?1:0)+(lc[p.lg]>=8?3:lc[p.lg]>=5?2:lc[p.lg]>=3?1:0)));
 const mul=ps.map((p,i)=>{if(!p)return 0;const ft=fit(p,sl[i].p);return(ft===1?1:ft>=.9?.97:ft>=.7?.9:.4)*(.94+.03*ch[i])*(mods?mods[i]:1)});
 const line=(W,k)=>{let a=0,w=0;ps.forEach((p,i)=>{const wt=W[sl[i].p]||0;if(!p||!wt)return;a+=comp(p,k)*mul[i]*wt;w+=wt});return w?a/w:50};
 const fs=FST[f]||{n:'',a:1,m:1,d:1};
 return applyTac(psTeam({ps,ch,chem:ch.reduce((a,b)=>a+b,0),rating:fl.length?Math.round(fl.reduce((a,p)=>a+p.ovr,0)/fl.length):0,style:fs.n,
  gk:ps[0]?comp(ps[0],'gk')*mul[0]:40,def:line(WD,'def')*fs.d,mid:line(WM,'mid')*fs.m,att:line(WA,'cre')*fs.a,fin:line(WA,'fin')*fs.a,pac:line(WA,'pac'),dpac:line(WD,'pac')},ps,sl,foc,tac),ps,sl,tac)}
function fitXI(f,ids){const sl=FORM[f],ps=ids.map(i=>P[i]),used=new Set(),out=Array(11).fill(null);
 sl.forEach((s,i)=>{let b=null;for(const p of ps)if(!used.has(p.id)&&p.pos===s.p&&(!b||p.ovr>b.ovr))b=p;if(b){out[i]=b.id;used.add(b.id)}});
 sl.forEach((s,i)=>{if(out[i]!=null)return;let b=null,bv=-1;for(const p of ps){if(used.has(p.id))continue;const v=p.ovr*fit(p,s.p);if(v>bv){bv=v;b=p}}out[i]=b.id;used.add(b.id)});
 return out}
