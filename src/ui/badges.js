/* ---- club badges ----
   Every club in the world has a badge of its own: a charge that comes from its name, a shape, a way to divide the field and a layout.
   A badge is a short list of things to draw, so that the page (SVG) and the shirts, banners and big screens (canvas) show the same one. The charges are from game-icons.net (CC BY 3.0) */
const EM_S={heat:'M3 2.5H37V20C37 32 30 40 20 44.500 10 40 3 32 3 20Z',span:'M3 2.500H37V26.500C37 38 29.500 44.500 20 44.500S3 38 3 26.500Z',fren:'M3 2.500H37V35.500Q37 39.500 33 39.500H26Q21 39.500 20 44.500 19 39.500 14 39.500H7Q3 39.500 3 35.500Z',swis:'M3 5.500Q8.500 5.500 11.500 1.800 15.500 5 20 1.800 24.500 5 28.500 1.800 31.500 5.500 37 5.500V22C37 33 30 40 20 44.500 10 40 3 33 3 22Z',circ:'M20 3.500A19.500 19.500 0 1 1 20 42.500 19.500 19.500 0 1 1 20 3.500Z',oval:'M20 1.500C30 1.500 36.500 11 36.500 23S30 44.500 20 44.500 3.500 35 3.500 23 10 1.500 20 1.500Z',kite:'M20 1.500C26.500 5 32 6 38 6 38.500 24 32 36.500 20 45 8 36.500 1.500 24 2 6 8 6 13.500 5 20 1.500Z',goth:'M20 1C30 6 36.500 14 36.500 24V43.500H3.500V24C3.500 14 10 6 20 1Z',hexa:'M20 1.500 37.500 11.500V34.500L20 44.500 2.500 34.500V11.500Z',loze:'M20 .5 39 23 20 45.500 1 23Z',poli:'M3 6.500 8.500 2H31.500L37 6.500Q33.500 11.500 35 16.500 37.500 20 37 26C36 35 29 41 20 44.500 11 41 4 35 3 26Q2.500 20 5 16.500 6.500 11.500 3 6.500Z',flag:'M4.500 2H35.500V44.500L20 37.500 4.500 44.500Z',octa:'M12 3.500H28L39 14.500V31.500L28 42.500H12L1 31.500V14.500Z',crow:'M3 9 8 3 14 7.500 20 1.500 26 7.500 32 3 37 9V23C37 33.500 30 40.500 20 44.500 10 40.500 3 33.500 3 23Z'};
const EM_Y={heat:21,span:22,fren:21,swis:22,circ:23,oval:23,kite:21.5,goth:24,hexa:23,loze:23,poli:21.5,flag:20,octa:23,crow:23};
const emL=h=>{const n=parseInt(h.length===4?h.slice(1).replace(/./g,'$&$&'):h.slice(1,7),16);return(.299*(n>>16)+.587*(n>>8&255)+.114*(n&255))/255},emMix=(a,b,k)=>{const f=h=>{const n=parseInt(h.slice(1,7),16);return[n>>16,n>>8&255,n&255]},A=f(a),B=f(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*k).toString(16).padStart(2,'0')).join('')};
/* c1 and c2 are the club's; w is a white or a dark for what must be read when the two are too close */
function emOps(c,E){const[m,ly,sh,pt,fl]=E.split(','),S=EM_S[sh],cy=EM_Y[sh],O=[];let a=c.c1,b=c.c2;if(/i/.test(fl||''))[a,b]=[b,a];const near=Math.abs(emL(a)-emL(b))<.24,ink=emL(a)<.5?a:emL(b)<.5?b:'#161a26',w=near?(emL(a)<.6?'#f6f3ea':'#161a26'):b,dk=emMix(ink,'#05070d',.35);
 const sc=(k,o)=>O.push({d:S,t:[20*(1-k),cy*(1-k),k],...o}),rect=(x,y,W,H,f,q)=>O.push({d:`M${x} ${y}h${W}v${H}h${-W}Z`,f,in:1,...q});
 /* a charge, z units wide in the middle of (x, y). o: an outline in the colour of the field, so that it stands clear of a pattern */
 const ch=(x,y,z,f,q)=>{const B=EMB_BB[m]||[0,0,512,512],k=z/Math.max(B[2]-B[0],(B[3]-B[1])*.94);O.push({d:EM_M[m],f,t:[x-(B[0]+B[2])/2*k,y-(B[1]+B[3])/2*k,k],...q})};
 const tx=(s,x,y,z,f,q)=>O.push({x:s,X:x,Y:y,z,f,...q});
 const pat=(p,f,q)=>{const R=(x,y,W,H)=>rect(x,y,W,H,f,q),D=d=>O.push({d,f,in:1,...q});
  if(p==='half')R(20,0,20,46);else if(p==='bars')for(const x of[5.700,14.300,22.900,31.500])R(x,0,4.300,46);else if(p==='pins')for(let x=5;x<38;x+=5)R(x-.45,0,.9,46);else if(p==='hoop')for(const y of[8,18,28,38])R(0,y,40,5);
  else if(p==='sash')D('M-2 7 5 0 44 39 37 46Z');else if(p==='sinr')D('M42 7 35 0-4 39 3 46Z');else if(p==='quar')D('M20 0h20v23H20ZM0 23h20v23H0Z');else if(p==='chev')D('M0 34 20 20 40 34V42.500L20 28.500 0 42.500Z');
  else if(p==='cros')D('M16.700 0h6.600v46h-6.600ZM0 17.500h40v6.600H0Z');else if(p==='salt')D('M-2 3 2-1 42 41 38 47ZM42 3 38-1-2 41 2 47Z');else if(p==='pile')D('M3 0H37L20 40Z');else if(p==='rays'){let d='';for(let i=0;i<16;i+=2){const A=i*Math.PI/8,B=(i+1)*Math.PI/8,x=v=>(20+Math.cos(v)*34).toFixed(1)+' '+(cy+Math.sin(v)*34).toFixed(1);d+=`M20 ${cy}L${x(A)} ${x(B)}Z`}D(d)}
  else if(p==='chek'){let d='';for(let y=0;y<8;y++)for(let x=0;x<7;x++)if((x+y)%2)d+=`M${x*6-1} ${y*6}h6v6h-6Z`;D(d)}else if(p==='fess')R(0,16.500,40,13);else if(p==='pale')R(12.500,0,15,46)};
 const soft=emMix(a,near?w:b,.16);
 /* two rims and a line between them: the outer one is never so dark that it sinks into the page */
 const out=emL(b)<.17?(emL(a)>.17?a:w):b,rim=out===a?(emL(w)<.17?'#f6f3ea':w):out,frame=(f=a)=>{sc(1,{f:out});sc(.935,{f:out===a?w:emMix(ink,'#05070d',.2)});sc(.905,{f,cp:1})};
 if(ly==='ring'){const rd='M20 3.500A19.500 19.500 0 1 1 20 42.500 19.500 19.500 0 1 1 20 3.500Z',Rn=(r,o)=>O.push({d:rd,t:[20-20*r,23-23*r,r],...o}),inv=/v/.test(fl||''),f=near?emMix(a,'#05070d',.25):a;Rn(1,{f:rim});Rn(.95,{f});Rn(.655,{f:w});Rn(.615,{f:inv?w:soft,cp:1});if(pt&&!inv)pat(pt,emMix(a,w,.32));ch(20,23,pt==='rays'?15.500:17,inv?(emL(w)>.5?dk:a):w);
  const nm=(c.n||c.name||'').toUpperCase(),W=nm.split(' ');let A=nm,B='';if(W.length>1){let q=1,bs=99;for(let i=1;i<W.length;i++){const v=Math.abs(W.slice(0,i).join(' ').length-W.slice(i).join(' ').length);if(v<bs){bs=v;q=i}}A=W.slice(0,q).join(' ');B=W.slice(q).join(' ')}
  tx(A,20,23,A.length>11?3.900:A.length>9?4.300:4.800,w,{r:15.700});if(B)tx(B,20,23,B.length>11?3.900:B.length>9?4.300:4.800,w,{r:-15.700});for(const x of[4.900,35.100])O.push({d:'M0-1.500 1.500 0 0 1.500-1.500 0Z',f:w,t:[x,23,.8]});return O}
 if(ly==='full'){frame();if(pt)pat(pt,soft);ch(20,cy,sh==='loze'?20:sh==='kite'||sh==='goth'?23:25.500,w)}
 else if(ly==='chef'){frame();if(pt)pat(pt,soft);rect(0,0,40,14.200,w);rect(0,14.200,40,1.100,emMix(a,'#05070d',.4));tx(c.ab,20,12.600,8,emL(w)>.5?(emL(a)<.62?a:dk):a);ch(20,28,18.500,w)}
 else if(ly==='spli'){sc(1,{f:rim});sc(.935,{f:emMix(ink,'#05070d',.2)});sc(.905,{f:a,cp:1});rect(20,0,20,46,w);ch(20,cy,24,w,{cl:[0,20]});ch(20,cy,24,a,{cl:[20,40]})}
 else if(ly==='disc'){frame();pat(pt||'bars',w);const y=cy;O.push({d:'M0-1A1 1 0 1 1 0 1 1 1 0 1 1 0-1Z',f:w,t:[20,y,13]},{d:'M0-1A1 1 0 1 1 0 1 1 1 0 1 1 0-1Z',f:emL(a)>.62&&emL(w)>.62?dk:a,t:[20,y,12]});ch(20,y,15.500,w)}
 else if(ly==='ribb'){frame();if(pt)pat(pt,soft);ch(20,cy-5,20,w);const q=emL(w)>.5?w:'#f6f3ea',k=emL(a)<.62?a:dk;O.push({d:'M-.5 32.500 5 31V38L-.5 39.500 1.500 36ZM40.500 32.500 35 31V38L40.500 39.500 38.500 36Z',f:emMix(q,'#05070d',.32)},{d:'M3 30.500Q20 33.500 37 30.500V39.500Q20 42.500 3 39.500Z',f:q,s:emMix(k,'#05070d',.2),w:.8});tx(c.ab,20,39.300,7.300,k)}
 else if(ly==='base'){frame();const f=w;if(pt==='hill')O.push({d:'M0 36 10 27 16 32 26 25 40 35V46H0Z',f,in:1});else for(const[y,q]of[[30,1],[35,1],[40,1]])O.push({d:`M0 ${y}q5-3.400 10 0t10 0 10 0 10 0v2.600q-5 3.400-10 0t-10 0-10 0-10 0Z`,f,in:1});ch(20,16.800,sh==='loze'||sh==='goth'||sh==='kite'?16:19.500,w)}
 else if(ly==='over'){frame();pat(pt||'sash',w);const q=emL(a)>.62&&emL(w)>.62?dk:a;ch(20,cy,22,near?w:b,{s:q,w:3.200,u:1})}
 else if(ly==='mono'){frame();if(pt)pat(pt,soft);ch(20,14.200,15.500,w);O.push({d:'M4 24.500 20 21.800 36 24.500V26L20 23.300 4 26Z',f:w,in:1});tx(c.ab,20,36.200,c.ab.length>2?12.200:14,w)}
 return O}
const EMT={};`Kingsport:QueenCrown,full,swis
Ravensmoor:Raven,spli,heat
Harbour City:Anchor,disc,heat,bars
Westbridge:ArchBridge,base,poli
Ashford:Horseshoe,mono,hexa
Northgate:MedievalGate,ring,circ
Castleford:Castle,over,span,sash
Redbrook:Fox,chef,heat
Brackmoor:WarAxe,ribb,heat
Calder Vale:HuntingHorn,chef,span,pins
Dunmere:Rabbit,ribb,swis,rays
Eastwick:FleurDeLys,full,span,rays
Fernley:Deer,spli,circ
Grimstead:Boar,disc,flag,quar
Hartcombe:StagHead,base,heat,hill
Ironbeck:Anvil,mono,fren,pins
Langmoor:HorseHead,ring,circ,rays,v
Marlfield:Wheat,base,flag,hill
Netherby:Windmill,ring,circ
Oakhurst:Oak,over,heat,hoop
Pemburn:Flame,chef,fren
Quarryside:Mining,disc,span,half
Rookhope:WhiteTower,full,loze
Stanmere:Emerald,spli,kite
Thornwick:ThornyVine,disc,oval,half
Wexcombe:Bee,base,goth
Yarrowgate:Key,mono,crow,rays
Saltmarsh:Seagull,base,oval,hill
Millbrook:WaterMill,mono,flag
Coldwater:WaterDrop,ring,circ,,v
Montaña CF:Mountains,ring,circ,,v
Costa:Sailboat,over,flag,hoop
Deportivo Luna:Moon,chef,span
Olivar:Olive,ribb,swis,pale
Alcázar:ElvenCastle,full,span
Mirador:Watchtower,spli,circ
Unión Brava:ChargingBull,disc,flag,half
Sporting Arena:SpiralShell,base,heat
Villaluna:FalconMoon,mono,fren,rays
Puerto Claro:ShipWheel,base,goth,hill
Monteviejo:Mountaintop,mono,crow
Rioalto:Salmon,ring,circ
Santa Brisa:Feather,over,heat,chev
Valdemora:FruitTree,chef,fren
Torreluz:Lighthouse,ribb,fren
Castroviento:CenturionHelmet,full,loze,pins
Cala Norte:PolarStar,spli,kite
Arenal Verde:PalmTree,disc,oval,chek
Olmedal:Squirrel,spli,hexa
Peñarosa:Rose,disc,octa,hoop
Fuente Clara:Lotus,base,oval
Altamar:Seahorse,mono,flag,pins
Navaluz:Sun,ring,circ,rays,v
Ribadoro:Crown,over,oval,sinr
Montelar:Campfire,chef,heat,pins
Zafiro:CutDiamond,ribb,span,rays
Sierra Alba:Pegasus,full,kite
Las Dunas:Cactus,ribb,heat,pale
Campoluna:Owl,full,goth,chev
Vegasol:Sunflower,spli,poli
Azzurra:Waves,spli,kite
Torrente:BigWave,disc,oval,hoop
Pietralta:Bridge,base,goth
Lago:Heron,mono,crow,pins
Collina:Lion,ring,circ,rays
Marenna:Dolphin,base,span
Ventura:Fire,chef,fren,pins
Pro Aquila:EagleEmblem,ribb,fren,rays
Montefiore:FlowerEmblem,full,loze
Roccadoro:JewelCrown,ribb,span,pale
Valchiara:Feather,full,kite,chev
Portoluna:SmallFishingSailboat,spli,hexa
Castelvento:StoneTower,disc,octa,salt
Campofiero:Bull,base,oval,hill
Pratoverde:Clover,mono,flag,rays
Acquaforte:Trident,ring,circ,,v
Serralta:CrossedSwords,over,oval,sash
Borgomare:TripleShells,chef,heat
Fontebella:Swan,base,goth
Collealto:Goat,chef,span
Roccasole:HeraldicSun,ribb,heat
Terranera:Olive,full,goth
Villargento:RingingBell,spli,poli
Pontemare:TowerBridge,disc,fren,bars
Lunaria:WolfHowl,base,swis
Vallombra:Snake,mono,span
Solaro:Sunbeams,ring,circ
Monteluce:Torch,mono,hexa,pins
Granfiume:CirclingFish,ring,circ,rays,v
Isolabella:NautilusShell,over,span,hoop
Rheinwald:OakLeaf,over,oval,cros
Nordhafen:Lighthouse,chef,heat
Eichenberg:Acorn,ribb,span
Hochland:RamProfile,full,kite
Waldberg:BearHead,spli,hexa
Kesselheim:Gears,disc,octa,bars
Grünfeld:Clover,base,oval
Dunkelsee:DoubleFish,mono,flag
Steinbrück:StoneBridge,ring,circ,,v
Falkenau:EagleHead,mono,span,pins
Rotental:GriffinSymbol,ring,circ,rays
Silberbach:FlyingTrout,over,poli,hoop
Lindenhof:LindenLeaf,chef,span,pins
Nebelstadt:Church,ribb,heat,rays
Eisenfurt:FlatHammer,full,goth,salt
Kaltwasser:Snowflake2,spli,poli
Goldenau:Beehive,disc,flag,pale
Hirschfeld:DeerHead,base,swis,hill
Wolfsgrund:WolfHead,disc,swis,half
Tannenau:PineTree,base,crow
Morgenau:Rooster,mono,hexa,rays
Adlerau:HawkEmblem,ring,circ,,v
Dornheim:BoarEnsign,over,span,chev
Sonnfeld:SunRadiations,chef,fren
Weissbach:Goose,ribb,swis,pale
Kronstein:ImperialCrown,full,octa
Ahornau:MapleLeaf,spli,heat
Moorburg:Crossbow,full,poli,rays
Blauensee:WaveCrest,spli,circ
Hafenau:Anchor,disc,heat,chek
Storsjö:SeaDragon,disc,fren,half
Ljusvik:Torch,base,swis
Fjordby:Drakkar,mono,span,rays
Kaleva:CrossedAxes,ring,circ
Bergby:VikingHelmet,ribb,swis,rays
Sundvik:DoubleFish,chef,span
Havfjell:BigWave,ribb,heat,pale
Ilvesmaa:LynxHead,full,goth
Tallvik:PineTree,spli,poli
Granstrand:Forest,full,octa,rays
Björkdal:BirchTrees,spli,heat
Norrsund:PolarStar,disc,swis,chek
Åkervik:Wheat,base,crow,hill
Stenholma:BattleAxe,mono,hexa
Älvnäs:Salmon,ring,circ,,v
Hultaby:Squirrel,over,span,sinr
Kråksund:CrowDive,chef,fren
Myrfors:Heron,ribb,swis
Sjöhamn:Sailboat,chef,heat,pins
Lillhamra:ThorHammer,ribb,fren,rays
Vinterås:Snowflake1,full,poli
Ekhamn:Acorn,spli,circ
Bergsjö:Mountains,disc,heat,hoop
Skogsund:FoxHead,base,poli
Näsvik:Seagull,mono,fren,pins
Solhamra:Sunflower,ring,circ,rays
Storforsa:Waterfall,over,flag,sash
Isälven:PolarBear,ring,circ,,v
Kvarnsjö:Windmill,over,heat,cros
Fjällbo:Ram,chef,span`.split('\n').forEach(l=>{const i=l.indexOf(':');EMT[l.slice(0,i)]=l.slice(i+1)});
/* which badge: found by the place in the club's name. Only the game's own clubs have one; what people make in the club editor is theirs */
const emKs=Object.keys(EMT).sort((a,b)=>b.length-a.length),emMemo=new Map(),emKey=n=>{n=String(n||'');if(!emMemo.has(n)){if(emMemo.size>400)emMemo.clear();emMemo.set(n,emKs.find(k=>n.includes(k))||'')}return emMemo.get(n)};
for(const k of CLUBS)k.em=emKey(k.n);
const emOf=c=>{const k=c.em||(Array.isArray(c.sq)?emKey(c.n):'');return typeof k==='string'&&Object.prototype.hasOwnProperty.call(EMT,k)?EMT[k]:null},emCl=c=>({n:String(c.n||c.name||'').slice(0,28),ab:String(c.ab||'').slice(0,4),c1:hexOr(c.c1,'#0c9b5f').slice(0,7),c2:hexOr(c.c2,'#f5c542').slice(0,7)}),EM_F="'Big Shoulders TC','Saira Condensed','Arial Narrow',sans-serif",emSvg=new Map();
function emDraw(c,E){c=emCl(c);const key=[c.n,c.ab,c.c1,c.c2,E].join('|');let t=emSvg.get(key);if(!t){const O=emOps(c,E);let df='',b='';const cp=O.find(o=>o.cp),f=v=>+(+v).toFixed(4),tr=o=>o.t?` transform="translate(${f(o.t[0])} ${f(o.t[1])}) scale(${f(o.t[2])})"`:'';if(cp)df+=`<clipPath id="@"><path d="${cp.d}"${tr(cp)}/></clipPath>`;
  O.forEach((o,i)=>{let q;if(o.x!=null){const st=`font-family="${EM_F}" font-weight="800" font-size="${o.z}" fill="${o.f}" text-anchor="middle"`;if(o.r){const dn=o.r<0,R0=Math.abs(o.r)+(dn?.4:-.4)*o.z;df+=`<path id="@p${i}" d="M${f(20-R0)} 23A${f(R0)} ${f(R0)} 0 0 ${dn?0:1} ${f(20+R0)} 23"/>`;q=`<text ${st} letter-spacing=".3"><textPath href="#@p${i}" startOffset="50%">${esc(o.x)}</textPath></text>`}else q=`<text ${st} x="${o.X}" y="${o.Y}">${esc(o.x)}</text>`}
   else{q=`<path d="${o.d}" fill="${o.f}"${tr(o)}${o.s?` stroke="${o.s}" stroke-width="${f(o.u?o.w/o.t[2]:o.w)}" stroke-linejoin="round" paint-order="stroke"`:''}/>`;if(o.cl){df+=`<clipPath id="@c${i}"><path d="M${o.cl[0]} 0H${o.cl[1]}V46H${o.cl[0]}Z"/></clipPath>`;q=`<g clip-path="url(#@c${i})">${q}</g>`}if(o.in&&cp)q=`<g clip-path="url(#@)">${q}</g>`}b+=q});
  t=`<svg viewBox="0 0 40 46" class="crs"><defs>${df}</defs>${b}</svg>`;if(emSvg.size>240)emSvg.clear();emSvg.set(key,t)}return t.replace(/@/g,'em'+(EU++)+'_')}
/* the same badge on a canvas, w wide */
function emCanvas(x,c,E,X,Y,w){c=emCl(c);const O=emOps(c,E),cp=O.find(o=>o.cp),put=o=>{if(o.t){x.translate(o.t[0],o.t[1]);x.scale(o.t[2],o.t[2])}};x.save();x.translate(X,Y);x.scale(w/40,w/40);x.lineJoin='round';
 for(const o of O){x.save();if(o.x!=null){x.fillStyle=o.f;x.font=`800 ${o.z}px ${EM_F}`;x.textAlign='center';if(!o.r)x.fillText(o.x,o.X,o.Y);else{const dn=o.r<0,R0=Math.abs(o.r)+(dn?.4:-.4)*o.z,W=[...o.x].map(k=>x.measureText(k).width+.3);let a=-W.reduce((p,q)=>p+q,0)/2;[...o.x].forEach((k,i)=>{const h=(a+W[i]/2)/R0;a+=W[i];x.save();x.translate(20+Math.sin(h)*R0,23+(dn?1:-1)*Math.cos(h)*R0);x.rotate(dn?-h:h);x.fillText(k,0,0);x.restore()})}}
  else{if(o.in&&cp){x.save();const m=new Path2D();m.addPath(new Path2D(cp.d),new DOMMatrix([cp.t[2],0,0,cp.t[2],cp.t[0],cp.t[1]]));x.restore();x.clip(m)}if(o.cl){x.beginPath();x.rect(o.cl[0],0,o.cl[1]-o.cl[0],46);x.clip()}put(o);const d=new Path2D(o.d);if(o.s){x.strokeStyle=o.s;x.lineWidth=o.u?o.w/o.t[2]:o.w;x.stroke(d)}x.fillStyle=o.f;x.fill(d)}
  x.restore()}x.restore()}
/* charges that you can put on your own badge too */
const EM_OWN={SeaDragon:'Sea dragon',WolfHead:'Wolf',WolfHowl:'Howling wolf',BearHead:'Bear',StagHead:'Stag',DeerHead:'Deer',Lion:'Lion',GriffinSymbol:'Griffin',EagleHead:'Eagle head',EagleEmblem:'Eagle',HawkEmblem:'Hawk',Raven:'Raven',Rooster:'Rooster',Swan:'Swan',Owl:'Owl',Fox:'Fox',LynxHead:'Lynx',PolarBear:'Polar bear',RamProfile:'Ram',Bull:'Bull',Boar:'Boar',HorseHead:'Horse',Pegasus:'Pegasus',Bee:'Bee',Dolphin:'Dolphin',Salmon:'Salmon',Drakkar:'Longship',VikingHelmet:'Helmet',CrossedAxes:'Axes',CrossedSwords:'Swords',ThorHammer:'Hammer',Anvil:'Anvil',Castle:'Fortress',Lighthouse:'Lighthouse',Windmill:'Windmill',ArchBridge:'Bridge',ShipWheel:'Wheel',Trident:'Trident',HeraldicSun:'Sun',Moon:'Moon',PolarStar:'North star',Snowflake2:'Snowflake',FleurDeLys:'Lily',Rose:'Rose',Clover:'Clover',OakLeaf:'Oak leaf',Oak:'Oak',PineTree:'Fir'};
for(const k in EM_OWN){const B=EMB_BB[k],z=18/Math.max(B[2]-B[0],B[3]-B[1]);EMB_SYM[k]=()=>`<path transform="translate(${(20-(B[0]+B[2])/2*z).toFixed(2)} ${(15.5-(B[1]+B[3])/2*z).toFixed(2)}) scale(${z.toFixed(5)})" stroke-width="${(1.1/z).toFixed(1)}" d="${EM_M[k]}"/>`;EMB_SN[k]=EM_OWN[k]}
/* rim in the second colour, a dark hairline, then the field with its pattern */
/* badges from a picture of your own (career databases): only what the editor has opened and drawn again itself */
const BDG=new Map();let DXP=null,DXI=null,DXL=null;const bdOf=c=>{const k=DXL&&Array.isArray(c.sq)&&DXL(c.id)||c.bd;return typeof k==='string'&&BDG.get(k)||null};
function crest(c){const U=bdOf(c);if(U)return`<svg viewBox="0 0 40 46" class="crs"><image href="${U.url}" width="40" height="46"/></svg>`;const E=emOf(c);if(E)return emDraw(c,E);const sh=EMB_SH[c.sh]||EMB_SH.shield,id='ec'+(EU++),c1=hexOr(c.c1,'#0c9b5f'),c2=hexOr(c.c2,'#f5c542'),pat=c.pat||'plain',sym=EMB_SYM[c.sym]?c.sym:'none',hs=sym!=='none';let pt='';
 if(pat==='halves')pt=`<rect x="20" y="0" width="22" height="46" fill="${c2}"/>`;
 if(pat==='stripes')pt=[6.5,14.5,22.5,30.5].map(x=>`<rect x="${x}" y="0" width="4" height="46" fill="${c2}"/>`).join('');
 if(pat==='hoops')pt=[9,19,29,39].map(y=>`<rect x="0" y="${y}" width="40" height="5" fill="${c2}"/>`).join('');
 if(pat==='sash')pt=`<path d="M-4 12 6 2 44 40 34 50Z" fill="${c2}"/>`;
 if(pat==='quarters')pt=`<path d="M20 0h20v23H20ZM0 23h20v23H0Z" fill="${c2}"/>`;
 if(pat==='chevron')pt=`<path d="M-2 40 20 25 42 40V50L20 35-2 50Z" fill="${c2}"/>`;
 if(pat==='cross')pt=`<path d="M16.500 0h7v46h-7ZM0 17h40v7H0Z" fill="${c2}"/>`;
 return`<svg viewBox="0 0 40 46" class="crs"><defs><clipPath id="${id}"><path d="${sh}" transform="translate(2.300 2.600) scale(.885)"/></clipPath></defs><path d="${sh}" fill="${c2}"/><path d="${sh}" fill="#000" opacity=".5" transform="translate(1.840 2.070) scale(.908 .91)"/><g clip-path="url(#${id})"><path d="M0 0H40V46H0Z" fill="${c1}"/>${pt}<path d="M20 0V46H44V0Z" fill="#000" opacity=".13"/><path d="M0 0H40V9C28 13 12 13 0 9Z" fill="#fff" opacity=".1"/></g>${hs?`<g fill="${c2}" stroke="${c1}" stroke-width="1.100" paint-order="stroke" stroke-linejoin="round">${EMB_SYM[sym](c1)}</g>`:''}<text x="20" y="${hs?36:28.8}" text-anchor="middle" font-family="'Big Shoulders TC','Saira Condensed','Arial Narrow',sans-serif" font-weight="800" font-size="${hs?10:15}" fill="${c2}" stroke="${c1}" stroke-width="1.800" stroke-linejoin="round" paint-order="stroke">${esc(c.ab||'')}</text><path d="${sh}" fill="none" stroke="#000" stroke-opacity=".28" stroke-width=".7"/></svg>`}
