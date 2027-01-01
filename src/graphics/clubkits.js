/* ---------- your stadium: grass, stands, tifo, boards, flags and nets (S.club.st) ---------- */
const ST_GR=['stripes','wide','checks','diagonal','circles','plain'],ST_GT={classic:['#3b9c52','#34904a'],deep:['#2d8445','#257338'],bright:['#4cb262','#41a356'],autumn:['#6e9a4c','#628c43']};
const ST_SEAT=['#161c30','#0b0d12','#3a3f4f','#7f1d1d','#0b1a3a','#14532d','#4c1d95','#9a3412'];
/* the side whose ground it is. On your travels the stands belong to the others */
const HS=()=>M&&M.opt&&M.opt.away&&!M.on?1:0;
const ST_DEF={gr:'stripes',gt:'classic',seat:'#161c30',fans:'mix',tifo:'name',tx:'',ad:'spons',fl:'#ffc83d',net:'#f0f4fa'};
function stGet(c){const d={...ST_DEF},x=c&&c.st;if(!x||typeof x!=='object')return d;
 if(ST_GR.includes(x.gr))d.gr=x.gr;if(ST_GT[x.gt])d.gt=x.gt;['seat','fl','net'].forEach(k=>{if(HEX.test(x[k]))d[k]=x[k]});
 if(['mix','club'].includes(x.fans))d.fans=x.fans;if(['off','name','text'].includes(x.tifo))d.tifo=x.tifo;if(['spons','club','mix'].includes(x.ad))d.ad=x.ad;
 if(x.environment&&typeof x.environment==='object')d.environment=x.environment;
 if(x.ar&&ARV[x.ar.lv]&&x.ar.sd>=0)d.ar={lv:x.ar.lv,sd:x.ar.sd|0};if(typeof x.tx==='string')d.tx=x.tx.slice(0,18);if(d.tifo==='text'&&(!d.tx.trim()||badName(d.tx)))d.tifo='name';return d}
/* ---------- club kits: stored on S.club.kits.h / .a, filled in from the badge colours when missing ---------- */
const KIT_COLS=['#ffffff','#e5e7eb','#9ca3af','#4b5563','#111827','#0b1a3a','#1d4ed8','#38bdf8','#0e7490','#14532d','#0c9b5f','#84cc16','#facc15','#f5c542','#f97316','#c8102e','#7f1d1d','#ec4899','#7c3aed','#8b5e34'];
const KIT_CO=['v','crew','polo'],HEX=/^#[0-9a-f]{6}$/i;
function kitDef(c,w){const c1=HEX.test(c.c1)?c.c1:'#1d4ed8',c2=HEX.test(c.c2)?c.c2:'#ffffff';
 if(w==='a'){const b=lum(c1)>.55?'#1b2340':'#f4f5f7';return{pat:'plain',c1:b,c2:c1,sl:b,tr:c1,co:'crew',sh:b,so:b,nu:c1,gk:'#b9f23d'}}
 return{pat:'plain',c1,c2,sl:c1,tr:c2,co:'v',sh:'#14171d',so:c1,nu:c2,gk:'#ff8a1f'}}
/* a kit from any club object (yours, a friend's or a league rival's); bad values fall back to the defaults */
function kitGet(c,w){const d=kitDef(c||{},w),x=c&&c.kits&&c.kits[w];if(!x||typeof x!=='object')return d;
 for(const k in d){const v=x[k];if(k==='pat'?KIT_PATS.includes(v):k==='co'?KIT_CO.includes(v):HEX.test(v))d[k]=v}return d}
const kitM=k=>({body:k.c1,pc:k.c2,pat:k.pat,sl:k.sl,trim:k.tr,shorts:k.sh,sock:k.so,gk:k.gk,co:k.co,num:k.nu});
const colD=(a,b)=>{const p=parseInt(a.slice(1),16),q=parseInt(b.slice(1),16);return Math.hypot((p>>16)-(q>>16),(p>>8&255)-(q>>8&255),(p&255)-(q&255))};
/* how different two colours look to the eye (CIE Lab), not how far apart their RGB numbers are */
const LABC={};function kitLab(h){if(LABC[h])return LABC[h];const n=parseInt(h.slice(1),16),l=[n>>16,n>>8&255,n&255].map(v=>{v/=255;return v>.04045?((v+.055)/1.055)**2.4:v/12.92}),f=t=>t>.008856?Math.cbrt(t):7.787*t+16/116,
 x=f((l[0]*.4124+l[1]*.3576+l[2]*.1805)/.95047),y=f(l[0]*.2126+l[1]*.7152+l[2]*.0722),z=f((l[0]*.0193+l[1]*.1192+l[2]*.9505)/1.08883);return LABC[h]=[116*y-16,500*(x-y),200*(y-z)]}
const labD=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),kitD=(a,b)=>labD(kitLab(a),kitLab(b));
/* how much of the shirt the second colour covers */
const KIT_MIX={stripes:.5,hoops:.5,halves:.5,quarters:.5,checks:.5,fade:.45,pinstripes:.2,sash:.25,chevron:.2,band:.25,panels:.3};
function kitShirt(k){const m=KIT_MIX[k.pat]||0,a=kitLab(k.body),b=kitLab(k.pc||k.body),c=kitLab(k.sl||k.body);return a.map((v,i)=>(v*(1-m)+b[i]*m)*.8+c[i]*.2)}
/* contrast between two teams from the match camera: the shirt as a whole, and any big area in the same colour counts against it */
function kitGap(a,b){const cs=k=>[k.body,...((KIT_MIX[k.pat]||0)>=.3?[k.pc]:[])];let mn=999;for(const x of cs(a))for(const y of cs(b))mn=Math.min(mn,kitD(x,y));const p=kitShirt(a),q=kitShirt(b);/* two hues that are equally dark run together on small players, teal on green for example */return Math.min(labD(p,q)-clamp((24-Math.abs(p[0]-q[0]))*.45,0,10),mn+15)}
/* the whole outfit: black shirt and green shorts against green shirt and black shorts is the same two colours from the match camera.
   So their shirt also has to differ from your shorts, their shorts from your shirt, and neither may vanish into the grass */
function kitGapAll(a,b){return Math.min(kitGap(a,b),kitD(a.body,b.shorts)+8,kitD(a.shorts,b.body)+14,kitD(b.body,'#6fa04a')+10)}
/* you always wear your home kit. The other side wears home, then away, then a third kit, whichever is first clearly different.
   Each is also tried in one colour from collar to socks, which is the easiest to read */
/* a kit with a picture of its own (career databases) keeps the picture's name in tx */
const kitX=(t,w)=>{const k=kitM(kitGet(t,w)),h=t&&t.kt&&t.kt[w];if(h)k.tx=h;return k};
function kitPair(A,B){const ka=kitX(A,'h'),OK=52,cand=['h','a'].flatMap(w=>{const k=kitX(B,w);return[k,{...k,shorts:k.body,sock:k.body}]});let kb=cand.find(k=>kitGapAll(ka,k)>=OK);
 if(!kb){const third=['#f5f5f5','#dc2626','#1d4ed8','#facc15','#111827','#7c3aed','#f97316','#38bdf8','#ec4899'].map(c=>({body:c,pc:c,pat:'plain',sl:c,trim:lum(c)>.55?'#111827':'#ffffff',shorts:c,sock:c,gk:'#b9f23d',co:'crew',num:lum(c)>.55?'#111827':'#ffffff'}));kb=third.find(k=>kitGapAll(ka,k)>=OK)||[...cand,...third].reduce((m,k)=>kitGapAll(ka,k)>kitGapAll(ka,m)?k:m)}
 /* socks and sleeves in your shirt colour would undo it */
 if(kitD(ka.body,kb.sock||kb.body)<40)kb.sock=kb.body;if(kitD(ka.body,kb.sl||kb.body)<40)kb.sl=kb.body;
 /* keepers stand out from both teams and from each other */
 const gk=(k,o)=>{const no=[ka.body,kb.body,o].filter(Boolean),d=c=>Math.min(...no.map(n=>kitD(n,c)));return d(k.gk)>=40?k.gk:['#b9f23d','#ff8a1f','#ec4899','#22d3ee','#a78bfa','#facc15'].reduce((m,c)=>d(c)>d(m)?c:m,k.gk)};ka.gk=gk(ka,null);kb.gk=gk(kb,ka.gk);return[ka,kb]}
/* the referee wears black unless a team is dark, then yellow, pink or light blue */
function refKit(){if(!M.refK){const T=(M.kits||[]).flatMap(k=>[k.body,(KIT_MIX[k.pat]||0)>=.3?k.pc:null]).filter(Boolean),gs=(M.kits||[]).map(k=>k.gk).filter(Boolean),d=c=>Math.min(99,...T.map(t=>kitD(t,c)),/* nor may he be taken for a keeper */...gs.map(t=>kitD(t,c)+12)),b=['#1d2026','#f7d21e','#f0509a','#38c6f0'],c=b.find(x=>d(x)>=45)||b.reduce((m,x)=>d(x)>d(m)?x:m);
 M.refK=c==='#1d2026'?{body:c,trim:'#e9c443',shorts:c,sock:c,gk:c}:{body:c,trim:'#1d2026',shorts:'#1d2026',sock:'#1d2026',gk:c}}return M.refK}
const g3Walk=()=>{M.introE=5000;M.pl.forEach(p=>{p.x=(-.6-(10-p.slot)*1.4)/68;p.y=.5+(p.side?-.0115:.0115);p.force=[p.x,p.y]});M.ref.x=1.5/68;M.ref.force=[M.ref.x,.5]};
