/* ---------- the big pictures: him on the first screen and on the career's own page, and three of your team for the club ----------
   Taken once by the game's own camera, in hard light from one side and without a background, and kept on this device only */
const HRK='tekkers-shot-',HRL={sun:[.755,.434,.491],sc:[1.58,1.50,1.40],sky:[.45,.48,.55],gnd:[.16,.16,.19],ex:.84},HRC1=[[34,1.35,37.4],[34,1.66,30],11.8,-.30],HRT=[[34,1.45,38.6],[34,1.72,30],10.2,0],HRM={};
const hrPic=(w,k)=>{const q=HRM[w]||(HRM[w]=localRead(HRK+w)||{});return q.k===k&&q.u||null},hrPut=(w,k,u)=>{HRM[w]={k,u};try{localStorage.setItem(HRK+w,JSON.stringify({k,u}))}catch(e){/* no room for it: it lives until the game is closed */}};
const hrMood=()=>{const q=moodOf();return q?'-'+q.k:''},hrKey=()=>'1|'+picKey();
/* the sheet he stands in front of: his club's first colour, a shade darker than the shirt. A white club gets its second, or the shirt would be lost in it */
const sheetC=(k,W=C)=>{const c=ob(k,W),l=lum(c.c1),h=l>.80?lum(c.c2)<.72?c.c2:'#d9dfdd':l<.09?'#23272b':c.c1;return tkRead(l<=.80&&l>=.09?mixHex(h,'#000000',.14):h)};
const sheetOn=k=>{const h=k!=null?sheetC(k):TKY;root.style.setProperty('--k',k!=null?deep(k):'#1a1d1b');root.style.setProperty('--pa',h);root.style.setProperty('--pi',tkInk(h))};
let hrB=0;
/* one picture at a time. A screen that is opened meanwhile takes the stage from it: then it waits its turn and is taken again */
async function hrTake(w,k,mk){if(navigator.webdriver&&window.__no3d)return null;for(let n=0,t=0;n<3&&t<120;t++){const u0=hrPic(w,k);if(u0)return u0;if(M)return null;let no=0;try{no=XB||localStorage.getItem('tekkers-still')}catch(e){}if(no)return null;if(hrB||phB||ST||SC){await new Promise(r=>setTimeout(r,250));continue}
  n++;hrB=phB=1;let u=null;try{u=await mk()}catch(e){}try{stOff()}catch(e){}hrB=phB=0;if(u){hrPut(w,k,u);return u}}return null}
const hrMan=(look,club,l,num,o)=>async()=>stOn(null,look,{club,l,num})?stPhoto(HRC1,900,1200,{lt:HRL,rk:6,n:60,max:420000,...o}):null;
/* three of the eleven, shoulder to shoulder in the club's own shirt. Or one, for whoever has no player yet. They are men from the list of players: the place the stage
   keeps there for its own man is given back at once, for the club goes on dealing and picking from that list meanwhile */
const hrTeam=(ids,club)=>async()=>{if(!stOn(null,lookOf(3),{club,l:'',num:''}))return null;delete P[SID];P.length=ST.len;const m=ST.m,p0=m.pl[0],AT=ids.length<3?[[0,0,-.30]]:[[0,.34,0],[-.50,-.10,.30],[.50,-.10,-.30]];if(club)m.kits[0]=kitX(club,'h');m.crest=club;m.cr=null;m.pl=ids.slice(0,3).map((id,i)=>({...p0,id,slot:i+1,k:1.3+i*2.1,x:(34+AT[i][0])/68,y:(30+AT[i][1])/105,yw:AT[i][2]}));return ids.length<3?stPhoto(HRC1,900,1200,{lt:HRL,n:60,max:420000}):stPhoto(HRT,1400,1050,{lt:HRL,n:60,max:640000})};
/* the one on his own page, in the mood he is in. It is put in place when it is ready */
async function heroShot(){const m=C&&meP();if(!m||!m.lk||pz||view||tab!=='home'||!root||root.hidden)return;const w='man'+hrMood(),k=hrKey();if(hrPic(w,k))return;const q=moodOf(),u=await hrTake(w,k,hrMan(m.lk,clubObj(C.my),m.l,m.num,q&&MDP[q.k]||null));if(!u||k!==hrKey()||!CR.on||M||tab!=='home'||view)return;const i=root.querySelector('.wd-m');if(i){i.classList.add('sw');setTimeout(()=>{i.src=u;i.className='wd-m'},200)}}
