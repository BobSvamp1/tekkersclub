/* Profiles: which numbers differ from the game, and the files they are kept in. Nothing here touches the page or the match, so it can be tested on its own.
   A profile: {id,name,values:{'move.scale':1.05}} with only what was changed. base: what the game itself plays with, {'move.base':5.2,...} */
import {PARAMS,BY} from './params.js';
export const SCHEMA='tekkers-gameplay',VERSION=1,MAX_FILE=2e5;
export const flat=G=>{const o={};for(const g in G)for(const k in G[g])o[g+'.'+k]=G[g][k];return o};
/* no 0.30000000000000004 in a file or on the screen */
export const tidy=v=>+(+v).toPrecision(12);
const same=(a,b)=>Math.abs(a-b)<1e-12;
export const changed=(values,base)=>PARAMS.filter(p=>p.id in values&&!same(values[p.id],base[p.id])).map(p=>p.id);
export const full=(values,base)=>({...base,...values});
export const slim=(values,base)=>Object.fromEntries(changed(values,base).map(id=>[id,values[id]]));
/* one value written into a profile; back at what the game has, it is no longer a change */
export function put(values,base,id,v){const p=BY[id],n={...values};if(!p||!Number.isFinite(+v))return values;v=tidy(Math.min(p.max,Math.max(p.min,+v)));if(same(v,base[id]))delete n[id];else n[id]=v;return n}
/* what a and b do differently: [id, value in a, value in b] */
export const compare=(a,b,base)=>PARAMS.map(p=>[p.id,p.id in a?a[p.id]:base[p.id],p.id in b?b[p.id]:base[p.id]]).filter(([,x,y])=>!same(x,y));
/* kind 'profile': only the changes. 'full': every number, to be put in the game as src/gameplay/gameplay.json */
export function toFile(name,values,base,kind='profile'){const V=kind==='full'?full(slim(values,base),base):slim(values,base);
 return JSON.stringify({schema:SCHEMA,v:VERSION,name:String(name).slice(0,60),values:Object.fromEntries(PARAMS.filter(p=>p.id in V).map(p=>[p.id,tidy(V[p.id])]))},null,1)+'\n'}
/* a file from outside. Gives {profile,notes} or {error}. Nothing in it is trusted: names are looked up, numbers are kept inside their limits, and what was put right is told */
export function fromFile(text,base){
 if(typeof text!=='string'||text.length>MAX_FILE)return{error:'Filen är för stor för att vara en gameplayprofil.'};
 let d;try{d=JSON.parse(text)}catch(e){return{error:'Filen går inte att läsa. Den är inte giltig JSON.'}}
 if(!d||typeof d!=='object'||d.schema!==SCHEMA)return{error:'Det här är ingen gameplayprofil från Gameplay Studio.'};
 d=migrate(d);if(!d)return{error:'Profilen är gjord i en nyare version av Gameplay Studio. Ladda om sidan och försök igen.'};
 if(!d.values||typeof d.values!=='object'||Array.isArray(d.values))return{error:'Profilen saknar värden.'};
 const notes=[];let values={},unknown=0;
 for(const[id,v]of Object.entries(d.values).slice(0,2000)){const p=Object.hasOwn(BY,id)?BY[id]:null;if(!p){unknown++;continue}if(typeof v!=='number'||!Number.isFinite(v)){notes.push(`${p.n}: inget tal, hoppades över`);continue}
  if(v<p.min||v>p.max)notes.push(`${p.n}: ${tidy(v)} ändrades till ${v<p.min?p.min:p.max}`);values=put(values,base,id,v)}
 if(unknown)notes.push(unknown===1?'1 okänd parameter hoppades över':unknown+' okända parametrar hoppades över');
 return{profile:{name:typeof d.name==='string'&&d.name.trim()?d.name.trim().slice(0,60):'Importerad profil',values},notes}}
/* older files are brought up to date here, one version at a time. v 1 is the first */
function migrate(d){const v=d.v;if(!Number.isInteger(v)||v<1||v>VERSION)return null;return d}
/* undo and redo, for any small thing that can be kept whole */
export function history(max=200){let U=[],R=[];return{mark(x,tag){const l=U.at(-1);if(!(tag&&l&&l.tag===tag&&l.open))U.push({x:JSON.stringify(x),tag,open:1});if(U.length>max)U.shift();R=[]},close(){if(U.length)U.at(-1).open=0},undo(x){const l=U.pop();if(!l)return null;R.push(JSON.stringify(x));return JSON.parse(l.x)},redo(x){const l=R.pop();if(l==null)return null;U.push({x:JSON.stringify(x)});return JSON.parse(l)},clear(){U=[];R=[]},get can(){return[U.length,R.length]}}}
