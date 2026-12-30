/* ---------- custom databases ----------
   A football world of your own: a file with countries, clubs and players that a career can start from. The format is described in DATABASE.md.
   Everything here stays on the device: databases, badges, backups and the careers that use them are never sent anywhere (see cloud and cloudOk).
   Ids (n1, c12, p345) never change. The simulation only knows ids and numbers; names and pictures hang on them */
const DBF='tekkers-database',DBV=3,DB_MAX=24e6,DB_LIM={min:16,max:30,name:28,ab:3,db:32,na:24,div:8,c0:4,c1:24,cl:600,pl:18000,rds:46,mg:800},
/* each step makes a file of one version into the next. 1: always five countries (slot 0 to 4) with three divisions of ten clubs; the levels were known by the game and not written in the file */
DBMIG={1:j=>{const obj=v=>v&&typeof v==='object'&&!Array.isArray(v),q={...j,version:2};if(!Array.isArray(j.countries))return q;const cs=j.countries.slice(0,20).filter(obj);if(j.base!==undefined){q.countries=cs.map(({slot,nation,...n})=>n);return q}
 if(cs.length!==CNT.length||new Set(cs.map(n=>n.slot)).size!==CNT.length||cs.some(n=>!Number.isInteger(n.slot)||n.slot<0||n.slot>=CNT.length))throw Error('slots');
 q.countries=cs.sort((a,b)=>a.slot-b.slot).map(({slot,...n})=>({...n,nation:CNT[slot].nat,divisions:Array.isArray(n.divisions)?n.divisions.slice(0,9).map((x,i)=>({...(obj(x)?x:{}),level:LVL[slot][i]??50,...(i?{promoted:2}:{}),meetings:2})):n.divisions}));return q},2:j=>({...j,version:3})};
/* what holds when the file says nothing: how many go up from the smaller of two divisions, and how often everybody meets so that a season is long enough */
const dbProm=(a,b)=>clamp(Math.round(Math.min(a,b)*.18),1,3),dbMeet=n=>{let m=2;while(legN(n)*m<14&&m<6)m+=2;return m};
/* writes out everything that was left out, so that a database always says what it is */
function dbNorm(d){const by={};for(const c of d.clubs)(by[c.division]=by[c.division]||[]).push(c);for(const n of d.countries){const Z=n.divisions.map(x=>(by[x.id]||[]).length);n.divisions.forEach((x,i)=>{const L=by[x.id]||[];if(x.level==null)x.level=+clamp(L.reduce((a,c)=>a+c.strength,0)/Math.max(1,L.length),30,95).toFixed(1);if(x.meetings==null)x.meetings=dbMeet(Z[i]);if(!i)delete x.promoted;else if(x.promoted==null){const p=x.upTo?n.divisions.findIndex(y=>y.id===x.upTo):i-1;x.promoted=dbProm(Z[p]||Z[i-1],Z[i])}})}return d}
const dbUp=d=>{if(!d||d.version===DBV)return d;let q=d;for(let v=d.version;v<DBV;v++){if(!DBMIG[v])return d;q=DBMIG[v](q)}return dbNorm(q)};
const dbTx=(v,max)=>typeof v!=='string'?'':[...v.normalize('NFC').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g,' ').replace(/'/g,'’').replace(/[<>"`!\\{}|]/g,'').replace(/&(?! )/g,'').replace(/\s+/g,' ').trim()].slice(0,max).join('').trim();
const dbUid=()=>'db-'+Array.from(crypto.getRandomValues(new Uint8Array(9)),b=>b.toString(36).padStart(2,'0')).join('').slice(0,14);
/* the same words in the same order, whoever writes them: what the checksums are counted on */
