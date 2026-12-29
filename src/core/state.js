/* ---------- state ---------- */
const AK='tekkers-acct',legacyKey='primexi-v2';
function localRead(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}}
var AC=localRead(AK)||{};
const clubKey=id=>legacyKey+':'+(id||'guest');
const KEY=clubKey(AC.user?.id);
// Record the original owner once. A signed-out legacy save has no proven owner.
if(!localRead('tekkers-migrated')){
 const old=localRead(legacyKey);
 try{
   if(AC.token&&AC.user?.id&&!localRead(KEY)&&old?.owned&&old.squad)
     localStorage.setItem(KEY,JSON.stringify(old));
   localStorage.setItem('tekkers-migrated','true');
 }catch{toastStorage()}
}
function toastStorage(){setTimeout(()=>toast('Device storage unavailable. Check your cloud save before leaving.'),200)}
function fresh(){const used=new Set(),lo=P.filter(p=>p.ovr<=61&&!p.sp&&p.tw==null);
 FORM['433'].forEach(s=>{const c=lo.filter(p=>p.pos===s.p&&!used.has(p.id));used.add(pick(c.length?c:lo.filter(p=>!used.has(p.id))).id)});
 while(used.size<18)used.add(pick(lo).id);
 const owned={};used.forEach(i=>owned[i]=1);
 return{coins:2000,owned,squad:(()=>{const xi=fitXI('433',[...used]);return{f:'433',xi,bench:[...used].filter(i=>!xi.includes(i)).slice(0,7)}})(),tac:{m:'bal',s:'bal'},name:'Tekkers FC',rec:{w:0,d:0,l:0},cup:null,draft:null,season:{div:10,m:0,pts:0,res:[],opp:null,best:10},evo:{active:{},done:{}},boost:{},club:{sh:'shield',pat:'plain',sym:'none',c1:'#0c9b5f',c2:'#f5c542',ab:''},mkt:{list:[],sold:[]},trophies:0,packs:['bronze','bronze'],daily:'',sbc:{},isNew:1}}
/* an old or damaged save must never stop the game from starting: a part of the wrong kind gets its starting value */
function mendSave(s,fresh){let f0;const f=()=>f0||(f0=fresh()),ob=v=>v&&typeof v==='object'&&!Array.isArray(v),num=(o,k,d)=>{if(!Number.isFinite(o[k]))o[k]=d};
 for(const k of['owned','squad','tac','rec','season','evo','boost','club','mkt','sbc'])if(!ob(s[k]))s[k]=f()[k];
 for(const k of['active','done'])if(!ob(s.evo[k]))s.evo[k]={};
 for(const k of['list','sold'])if(!Array.isArray(s.mkt[k]))s.mkt[k]=[];
 for(const k of['w','d','l'])num(s.rec,k,0);
 num(s,'coins',0);num(s,'trophies',0);if(typeof s.name!=='string'||!s.name.trim())s.name='Tekkers FC';
 const q=s.season;if(!(Number.isInteger(q.div)&&q.div>=1&&q.div<=10))q.div=10;num(q,'m',0);num(q,'pts',0);num(q,'best',q.div);if(!Array.isArray(q.res))q.res=[];if(q.opp&&!ob(q.opp))q.opp=null;
 s.packs=Array.isArray(s.packs)?s.packs.filter(k=>PACKS[k]):[];
 if(!FORM[s.squad.f])s.squad.f='433';if(!['def','bal','att'].includes(s.tac.m))s.tac.m='bal';if(!['bal','counter','wing','poss','long'].includes(s.tac.s))s.tac.s='bal';
 if(Object.keys(s.owned).filter(i=>P[i]).length<11)s.owned=Object.assign({},f().owned,s.owned);
 const c=s.cup;if(c&&!(Array.isArray(c.teams)&&c.teams.length===8&&c.teams.every(ob)&&Array.isArray(c.res)))s.cup=null;
 const d=s.draft;if(d&&!(Array.isArray(d.xi)&&d.xi.length===11&&(d.step==='form'||FORM[d.f])))s.draft=null;
 return s}
let S;
try{const v=JSON.parse(localStorage.getItem(KEY));if(v&&v.owned&&v.squad)S=Object.assign(fresh(),v,{isNew:0})}catch(e){}
if(!S){S=fresh();if(AC.token){AC.rev=0;AC.dirty=0}}
if(S.name==='Prime XI FC')S.name='Tekkers FC';
mendSave(S,fresh);
if(!Array.isArray(S.squad.xi)||S.squad.xi.length!==11||new Set(S.squad.xi).size<11||S.squad.xi.some(i=>!S.owned[i]||!P[i]))S.squad.xi=fitXI(S.squad.f,Object.keys(S.owned).map(Number).filter(i=>P[i]));
applyBoosts();
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toastStorage()}if(window.CLM)CLM()};
const myT=()=>team(S.squad.xi,S.squad.f,0,S.tac,null,S.focus,S.training);
const abbr=n=>{/* letters and digits only: half an emoji is drawn as a broken character on the badge */const w=n.trim().split(/\s+/).map(x=>x.match(/[\p{L}\p{N}]/gu)||[]).filter(x=>x.length);return(w.length>1?w.map(x=>x[0]):w[0]||['F','C']).slice(0,3).join('').toUpperCase()};
const myClub=()=>Object.assign({},S.club,{ab:S.club.ab||abbr(S.name)});
const me=()=>Object.assign(myClub(),{me:1,name:S.name,f:S.squad.f,xi:S.squad.xi.slice(),rating:myT().rating,tac:{...S.tac},bench:(benchClean(),S.squad.bench.slice())});
