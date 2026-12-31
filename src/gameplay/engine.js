/* ================= Engine 2: real-time football. Players read the game and decide; the score is what happens on the pitch ================= */
/* metres and seconds; side 0 attacks towards y=0, side 1 towards y=105 */
/* how long your matches are, in minutes. Chosen in Settings, kept on this device. Against a friend it is always four */
const MLEN={v:(()=>{try{const v=+localStorage.getItem('tekkers-len');return[4,6,10].includes(v)?v:4}catch(e){return 4}})()};
const E2C={get SPD(){return GP.flow.speed},get HOLD(){return GP.flow.keeperHold},/* six seconds of real time */LEN:420,get PLAY(){return GP.flow.half},/* your matches: 2 x 2 minutes with stoppage time (290 / 1.22 = 238 s for 90'), more when you have chosen longer ones (MLEN) */GH:FRAME.height,GW:FRAME.half,BR:FRAME.ball,get G(){return GP.ball.gravity},FR:1.3,get DRAG(){return GP.ball.drag}};
const e2gy=s=>s?105:0,e2oy=s=>s?0:105,e2dir=s=>s?1:-1;
const e2h=(x,y)=>Math.sqrt(x*x+y*y),e2cl=(v,a,b)=>v<a?a:v>b?b:v,e2rn=()=>{let u=0;for(let i=0;i<4;i++)u+=Math.random();return(u-2)*1.73};
function e2Role(s,i){const r=slotPos(M.sq[s],i)||'CM';return r==='GK'?'GK':/B$|CB|WB/.test(r)?'DEF':/ST|CF|LW|RW/.test(r)?'ATT':'MID'}
function matchCard(p){
 const q=M.T?.[p.side]?.ps?.[p.slot];
 return q?.id===p.id?q:P[p.id]
}
function e2At(p){const q=matchCard(p),st=(P[p.id]&&P[p.id].mst)||q.st,sta=M.sta&&M.sta[p.side]?staF(M.sta[p.side][p.slot]):1,o=q.ovr||70;if(p.slot===0)return{pac:60,sho:30,pas:st[2]||60,dri:50,def:60,phy:70,gk:o,ovr:o,sta};
 return{pac:st[0]*sta,sho:st[1],pas:st[2],dri:st[3]*(.9+.1*sta),def:st[4]*(.9+.1*sta),phy:st[5],gk:30,ovr:o,sta}}
/* how dangerous a spot is for the side attacking it */
function e2V(s,x,y){const dg=e2h(x-34,y-e2gy(s));return .32*Math.exp(-dg/13)+.03*Math.exp(-dg/60)+.06*Math.max(0,1-dg/105)}
function e2Xg(s,x,y){const gy=e2gy(s),dy=Math.abs(y-gy),dx=x-34,a1=Math.atan2(dx-E2C.GW,dy),a2=Math.atan2(dx+E2C.GW,dy),th=Math.abs(a2-a1),d=e2h(dx,dy);return e2cl(th*.9*Math.exp(-d/24)*.78,0,.75)}
/* ---------- set-up ---------- */
/* how sharp the computer side is against you: 0 is a relaxed side, 1.3 the very best. Ratings say how good their players are; this is how well they play together:
   quicker feet and closer challenges, fewer loose passes and shots, better timed runs, a keeper who gets to more */
const HARD_DIV=[0,1.3,1.1,.9,.65,.45,.28,.14,.06,0,0],HARD_DRAFT=[.35,.65,1,1.3];
const e2Hard=s=>s===1&&M.ctl&&!M.ctl2?M.hard||0:0;
/* people on the pitch: M.ctl plays side 0 (this device), M.ctl2 side 1 (a friend, online). Everything below works for either side */
const e2CtlOf=s=>(s?M.ctl2:M.ctl)||null,e2Hu=p=>{const C=p?e2CtlOf(p.side):null;return!!C&&C.me===p};
/* in the career you are one man for the whole match (C.lock is his id) and the computer plays the other ten. e2Mine: the control that speaks for this player,
   null when he thinks for himself. e2Lone: the man you are, while the ball is in play: nobody counts on him to do a job */
const e2Mine=p=>{const C=p?e2CtlOf(p.side):null;return C&&(C.lock==null||C.me===p)?C:null},e2Lone=p=>{const C=e2CtlOf(p.side);return!!C&&C.lock!=null&&C.me===p&&!(M.e2&&M.e2.dead)};
function e2Start(s){M.hard=M.opt&&M.opt.hard||0;M.posC=[0,0];const E=M.e2={on:1,rem:0,ps:[[0,0],[0,0]],tid:0,t:0,mt:0,half:1,stop:0,own:null,lt:null,lts:s,ball:{x:34,y:52.5,z:0,vx:0,vy:0,vz:0},dead:null,poss:[0,0],chain:[],cool:0,ev:[],shot:null,lastPass:null,ref:{x:40,y:55}};
 M.q=[];M.act=null;M.carrier=null;M.loose=null;M.setup=0;
 for(const p of M.pl){p.e={x:p.x*68,y:p.y*105,vx:0,vy:0,role:e2Role(p.side,p.slot),cd:0,beat:0,tk:0,wait:0};p.force=null;p.pose=null;p.sprint=0;p.walk=0;shapeRun(p.e);shapeMan(p)}
 if(M.ref)M.ref.e={x:M.ref.x*68,y:M.ref.y*105,vx:0,vy:0};
 e2Restart('ko',s,34,52.5);feed(M,`Kick-off! ${esc(M.sq[s].name||M.sq[s].ab)} get us underway.`)}
/* team quality 0..1 from the average rating on the pitch */
const e2TQ=s=>{const T=M.pl.filter(p=>p.side===s&&!p.gone);return e2cl((T.reduce((t,p)=>t+(matchCard(p).ovr||65),0)/Math.max(1,T.length)-55)/35,0,1)};
const e2Team=s=>M.pl.filter(p=>p.side===s&&!p.gone);
const e2Base=p=>{const sl=FORM[p.f][p.slot];let x=sl.x/100,y=.5+sl.y/100*.46;if(p.side){x=1-x;y=1-y}return[x*68,y*105]};
