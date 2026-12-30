/* ---------- live friendlies (beta): two people, two phones ----------
   The inviter's phone (host) runs the match. It sends about 22 pictures of the pitch a second; the friend's phone (guest) shows them a
   moment later and sends its stick and buttons back. The guest sees everything turned round, so both attack up the screen as side 0. */
const LV_PROTO=3,LV_FPS=22,LV_LAG=85,LV_WAIT=30;
var LV=null;
const lvOn=()=>!!(M&&M.on&&LV);
const LV_FLIP=new Set(['dive','low','reach','tip','point','header','nod','volley','bicycle','kick','throw','punt']);/* poses whose direction is left or right on the pitch */
async function lvConnect(){const L=LV;if(!L||L.done)return;const r=await api('live/ticket','POST',{room:L.room});if(LV!==L||L.done)return;
 if(!r.ok){if(r.d.error==='live_gone'||r.st===403||r.st===404)return lvFail('This invite is no longer open');return lvRetry()}
 L.role=r.d.role;L.with=r.d.with||L.with;let ws;try{ws=new WebSocket((location.protocol==='http:'?'ws://':'wss://')+location.host+'/api/live/ws?t='+r.d.ticket)}catch(e){return lvRetry()}
 L.ws=ws;L.pw=0;ws.onopen=()=>{L.up=1;L.tries=0};ws.onmessage=e=>{if(L===LV&&L.ws===ws){L.pw=0;if(e.data!=='pong')lvMsg(e.data)}};ws.onclose=()=>lvDown(ws)}
function lvDown(ws){const L=LV;if(L&&L.ws===ws&&!L.done){L.ws=null;L.up=0;L.peer=0;lvHold('Connection lost. Reconnecting');lvRetry()}}
/* a dead connection can look open for minutes (Wi-Fi to mobile data): a ping without any answer in 10 s means a new one is needed */
function lvBeat(){const L=LV,ws=L&&L.ws;if(!ws||ws.readyState!==1)return;if(L.pw&&Date.now()-L.pw>=10000){lvDown(ws);try{ws.close()}catch(e){}return}if(!L.pw)L.pw=Date.now();ws.send('ping')}
function lvRetry(){const L=LV;if(!L||L.done)return;L.tries=(L.tries||0)+1;if(!M&&L.tries>6)return lvFail('Could not connect');clearTimeout(L.rt);L.rt=setTimeout(lvConnect,Math.min(5000,600*L.tries))}
function lvSend(o){const L=LV;if(L&&L.ws&&L.ws.readyState===1){try{L.ws.send(typeof o==='string'?o:JSON.stringify(o))}catch(e){}}}
function lvClose(tell){const L=LV;if(!L)return;if(tell)lvSend({t:'bye'});L.done=1;clearTimeout(L.rt);clearInterval(L.pt);clearInterval(L.ht);const ws=L.ws;setTimeout(()=>{try{ws&&ws.close(1000)}catch(e){}},tell?150:0);if(tell)api('live/end','POST',{room:L.room});LV=null;const h=document.querySelector('.lvh');if(h)h.remove();frUnset()}
function lvFail(t){const sh=document.querySelector('.lvs');lvClose(0);if(sh)closeAll();toast(t)}
const lvBeta='<i class="beta">BETA</i>';
/* --- before the match --- */
async function lvReady(){if(!ONLINE()){toast('Sign in to play live');return false}if(M||LV){if(M)toast('Finish your match first');return false}if(typeof WebSocket==='undefined'){toast('This browser cannot play live');return false}try{if(AC.dirty)await clPush(1)}catch(e){}return true}
function lvSheet(u,txt){const sh=sheet(`<h3>Live match ${lvBeta}</h3><p class="sub lvt">${txt}</p><div class="lvw"><i></i><i></i><i></i></div><button class="btn2" data-a="lvCancel" style="width:100%">Cancel</button>`);sh.classList.add('lvs');
 const L=LV,ob=new MutationObserver(()=>{if(!sh.isConnected){ob.disconnect();if(L&&LV===L&&!M&&!L.go)lvClose(1)}});ob.observe($('#ov'),{childList:true})}
const lvText=t=>{const e=document.querySelector('.lvs .lvt');if(e)e.innerHTML=t};
function lvOpen(room,u){LV={room,with:u,role:null,ev:[],buf:[],seq:0};LV.pt=setInterval(lvBeat,5000);lvConnect()}
ACT.lvInvite=async(u,b)=>{if(b&&b.classList.contains('dis'))return;if(!await lvReady())return;if(b)b.classList.add('dis');const r=await api('live/invite','POST',{username:u});if(b)b.classList.remove('dis');if(!r.ok)return toast(r.d.error==='no_team'?`${u} has no saved team yet`:errT(r));
 closeAll();lvOpen(r.d.room,u);lvSheet(u,`Waiting for <b>${esc(u)}</b> to join. They got a notification. Keep the game open.`)};
ACT.lvJoin=async v=>{const[room,u]=v.split(':');if(!await lvReady())return;closeAll();NT.items=NT.items.filter(n=>n.room!==room);lvOpen(room,u);lvSheet(u,`Connecting to <b>${esc(u)}</b>…`)};
ACT.lvNo=async v=>{closeAll();NT.items=NT.items.filter(n=>n.room!==v);ntPaint();api('live/end','POST',{room:v})};
ACT.lvCancel=()=>{lvClose(1);closeAll()};
/* an invite pops up straight away wherever you are, except in a match */
function lvPop(){if(M||LV||document.querySelector('.lvp'))return;const n=NT.items.find(x=>x.k==='live'&&Date.now()-x.at<6e5&&!(lvPop.seen||(lvPop.seen=new Set())).has(x.room));if(!n)return;lvPop.seen.add(n.room);vib([30,60,30]);
 sheet(`<h3>Live match ${lvBeta}</h3><p class="sub"><b>${esc(n.from)}</b> wants to play you right now. You both control your own team.</p><button class="btn w" data-a="lvJoin" data-v="${esc(n.room)}:${esc(n.from)}">Join match</button><button class="btn2" data-a="lvNo" data-v="${esc(n.room)}" style="width:100%;margin-top:8px">Not now</button>`).classList.add('lvp')}
/* --- messages --- */
function lvMsg(x){const L=LV;if(!L)return;let m;try{m=JSON.parse(x)}catch(e){return}if(!m||typeof m!=='object')return;
 if(m.t==='hi'||m.t==='peer'){const on=m.t==='hi'?m.peer:m.on;L.peer=on?1:0;if(on){L.away=0;lvSend({t:'hello',v:LV_PROTO,on:M&&M.on?1:0})}else if(M&&M.on)lvHold(`${L.with} lost connection. Waiting`);return}
 if(m.t==='hello'){L.peer=1;if(m.v!==LV_PROTO){lvFail('You need the same version. Both reload the game and try again');return}
  if(!L.go){if(L.role===0&&!L.st)lvStart()}else if(M&&M.on){if(!m.on)return lvOver(`${L.with} left the match.`);lvFree()}return}
 if(m.t==='declined')return lvFail(`${L.with} can't play right now`);
 if(m.t==='cancelled')return M?lvOver('The match was cancelled.'):lvFail(`${L.with} took the invite back`);
 if(m.t==='bye')return M&&M.on?lvOver(`${L.with} left the match.`):lvFail(`${L.with} left`);
 if(m.t==='away'){if(M&&M.on&&!M.over){L.away=m.on;m.on?lvHold(`${L.with} is away. Waiting`):lvFree()}return}
 if(L.role===1){
  if(m.t==='start')return lvGuestStart(m);
  if(m.t==='go')return lvGo();
  if(m.t==='f'&&M&&M.on)return lvFrame(m);
  if(m.t==='end'&&M&&M.on)return lvGuestEnd(m)}
 else{
  if(m.t==='ready'){L.gr=1;if(L.hr)lvHostGo();return}
  if(m.t==='i'&&M&&M.ctl2)return lvInput(m)}}
const lvIds=(a,n)=>Array.isArray(a)?a.slice(0,n).map(i=>Number.isInteger(i)&&P[i]?i:null):[];
async function lvStart(){const L=LV;L.st=1;lvText(`<b>${esc(L.with)}</b> is here. Setting up…`);const d=await frFetch(L.with);if(LV!==L)return;if(!d)return lvFail('Could not load the teams');
 const A=me(),B=frTeam(d.team),wx=['day','dusk','night','rain'][wi([42,18,30,10])];lvSend({t:'start',wx,a:{xi:A.xi,f:A.f},b:{xi:B.xi,f:B.f}});lvBegin(A,B,d.team,wx)}
async function lvGuestStart(m){const L=LV;if(L.st)return;L.st=1;const d=await frFetch(L.with);if(LV!==L)return;if(!d)return lvFail('Could not load the teams');const xa=lvIds(m.a&&m.a.xi,11),xb=lvIds(m.b&&m.b.xi,11);
 if(xa.length<11||xb.length<11||xa.concat(xb).some(i=>i==null)||!FORM[m.a.f]||!FORM[m.b.f])return lvFail('Could not load the teams');
 const A=Object.assign(me(),{xi:xb,f:m.b.f,bench:[]}),B=Object.assign(frTeam(d.team),{xi:xa,f:m.a.f,bench:[]});lvBegin(A,B,d.team,['day','dusk','night','rain','snow'].includes(m.wx)?m.wx:'day')}
function lvBegin(A,B,team2,wx){const L=LV;L.go=1;closeAll();frSet(team2);A.bench=[];B.bench=[];B.draft=1;const u=L.with;
 startMatch(A,B,{on:L.role?'guest':'host',wx,title:'Live · vs '+u,back:'friends'},r=>{frUnset();if(!L.role)api('friendly','POST',{username:u,ga:r.ga,gb:r.gb,live:1}).then(x=>{if(x.ok)FR.d=x.d});return{c:0,mode:'none',n:`Live match against ${u}. No coins at stake, just bragging rights.`}});
 M.on=L.role?'guest':'host';const b=M.el.querySelector('.pmx [data-a=pmGo]');if(b){b.textContent='Waiting for '+u;b.dataset.a='';b.classList.add('dis')}
 M.q=[];M.preIntro=0;M.pl.forEach(p=>{const sl=FORM[p.f][p.slot];let x=sl.x/100,y=.5+sl.y/100*.46;if(p.side){x=1-x;y=1-y}p.x=x;p.y=y;p.force=null;p.walk=0});if(M.ref){M.ref.x=.58;M.ref.y=.56;M.ref.force=null}
 M.el.querySelector('.vs').classList.add('off');L.hr=1;if(L.role)setTimeout(()=>lvSend({t:'ready'}),900);else if(L.gr)lvHostGo()}
function lvHostGo(){const L=LV;if(!L||L.gone||!M)return;L.gone=1;setTimeout(()=>{if(LV===L&&M){lvSend({t:'go'});lvGo()}},2200)}
function lvGo(){const L=LV;if(!M||!M.on||M.e2)return;ACT.pmGo();M.live=1;M.setup=0;e2Start(0);ACT.mctl();M.ctl.jx=M.ctl.jy=0;
 if(L.role===0){M.ctl2={jx:0,jy:0,me:null,press:null,mode:''};L.ht=setInterval(lvHostSend,1000/LV_FPS)}
 const bt=M.el.querySelector('.mctl [data-a=mpause]');if(bt){bt.dataset.a='lvLeave';bt.classList.add('tx');bt.textContent='Leave';bt.setAttribute('aria-label','Leave match');delete bt.dataset.k;bt.insertAdjacentHTML('beforebegin',GEAR('hb'))}
 const tg=document.createElement('div');tg.className='lvtag';tg.innerHTML=`Live ${lvBeta}`;M.el.querySelector('.stage').append(tg);M.last=null}
/* --- waiting for each other --- */
function lvHold(txt){const L=LV;if(!L||!M||!M.on||M.over||M.resultsShown)return;M.paused=1;let h=M.el.querySelector('.lvh');if(!h){h=document.createElement('div');h.className='lvh';M.el.append(h);L.hold=Date.now()}h.innerHTML=`<b>${esc(txt)}</b><span></span><button class="btn2" data-a="lvLeave" data-c="1">Leave match</button>`;
 clearInterval(L.hi);const tick=()=>{const e=M&&M.el&&M.el.querySelector('.lvh span');if(!e||LV!==L){clearInterval(L.hi);return}const n=LV_WAIT-Math.floor((Date.now()-L.hold)/1000);if(n<=0){clearInterval(L.hi);lvOver('The match was abandoned.')}else e.textContent=n+' s'};tick();L.hi=setInterval(tick,500)}
function lvFree(){const L=LV;if(!L||!M||!M.on)return;clearInterval(L.hi);const h=M.el.querySelector('.lvh');if(h)h.remove();if(M.e2&&!L.ended){if(M.paused){e2CtlClr(M.ctl);e2CtlClr(M.ctl2)}M.paused=0;M.last=null;L.fat=performance.now();L.buf=[]}}
function lvOver(txt){const L=LV;if(!M||!M.on){lvClose(0);return}if(M.over||(L&&L.ended))return;M.paused=1;if(L){clearInterval(L.hi);clearInterval(L.ht)}let h=M.el.querySelector('.lvh');if(!h){h=document.createElement('div');h.className='lvh';M.el.append(h)}h.innerHTML=`<b>${esc(txt)}</b><span>No result was saved.</span><button class="btn w" data-a="lvBye">Back to friends</button>`;const g=LV;lvClose(1);if(g){}M.el.append(h)}
ACT.lvBye=()=>{lvClose(1);ACT.mclose()};
ACT.lvLeave=(v,b)=>{if(b&&!b.dataset.c){b.dataset.c=1;const o=b.textContent;b.textContent='Tap again to leave';setTimeout(()=>{if(b.isConnected){delete b.dataset.c;b.textContent=o}},3000);return}ACT.lvBye()};
document.addEventListener('visibilitychange',()=>{if(M&&M.on&&LV&&!M.over){lvSend({t:'away',on:document.hidden?1:0});if(document.hidden)M.paused=1;else if(LV.peer&&!LV.away&&!M.el.querySelector('.lvh'))lvFree()}});
/* --- host: send the pitch --- */
const r2=v=>Math.round(v*100)/100;
function lvEv(...a){if(M&&M.on==='host'&&LV)LV.ev.push(a)}
const LV_AIR=new Set(['lunge','slide','header','nod','chest','thigh','bicycle','kick']);
function lvSnap(E){const D=E.dead,C=M.ctl2,ix=p=>p?M.pl.indexOf(p):-1,b=E.ball;
 const p=M.pl.map(p=>{const e=p.e;if(p.gone)return 0;const a=[Math.round(e.x*100),Math.round(e.y*100),Math.round(e.vx*50),Math.round(e.vy*50),r2(p.ph%(Math.PI*200)),r2(p.drive||0),r2(p.cut||0),p.look!=null?[r2(p.tap||0),p.surf||0,r2(p.tcx||0),r2(p.tcy||0),r2(p.tcn||0),r2(p.tcs||0),r2(p.look),r2(p.dip||0)]:r2(p.tap||0),r2(p.bumpX||0),r2(p.bumpY||0)];if(p.pose){a.push(p.pose,Math.round(p.pt),p.pd,p.dd||0);if(p.kickTo)a.push([r2(p.kickTo.x||0),r2(p.kickTo.y||0),p.kickTo.style||'',p.kickTo.hit||0,r2(p.kickTo.vol||0)]);/* a ball out of the air: where it meets him */if(p.air&&LV_AIR.has(p.pose)){if(a.length<15)a.push(0);a.push([r2(p.air[0]),r2(p.air[1]),r2(p.air[2]),r2(p.ay||0),Math.round(p.hc||0)])}}return a});
 return{t:'f',n:++LV.seq,h:Math.round(performance.now()),p,b:[r2(b.x),r2(b.y),r2(b.z),r2(b.vx),r2(b.vy)],r:M.ref&&M.ref.e?[r2(M.ref.e.x),r2(M.ref.e.y),r2(M.ref.e.vx),r2(M.ref.e.vy)]:0,o:ix(E.own),l:E.lts,g:M.g,m:M.clkT||'',mn:M.min,q:LV.cut||0,
  d:D?[D.k,D.s==null?0:D.s,ix(D.taker),D.t>=(D.wait||0)?1:0,r2(D.x||0),r2(D.y||0),D.gkh?1:0]:0,
  c:C?[ix(C.me),C.mode,ix(C.tgp),C.tgo?1:0,E.t<(C.skT||0)?1:0]:0}}
function lvHostSend(){const L=LV;if(!L||!M||M.on!=='host'||!M.e2||M.paused||!L.peer||L.ws&&L.ws.bufferedAmount>60000)return;const f=lvSnap(M.e2);if(M.ctl2&&M.ctl2.msg){L.ev.push(['spin',M.ctl2.msg]);M.ctl2.msg=0}if(L.ev.length){f.e=L.ev.splice(0,30)}lvSend(f)}
function lvInput(m){const C=M.ctl2,n=v=>Number.isFinite(v)?Math.max(-1,Math.min(1,v)):0;let x=-n(m.x),y=-n(m.y);const k=Math.hypot(x,y);if(k>1){x/=k;y/=k}C.jx=x;C.jy=y;const f=Number.isInteger(m.f)?m.f:0;C.con=f&1;C.rsh=f&2;C.hlp=f&4;C.slw=f&8;C.spr=f&16?f&32?1:0:null;C.gr=f&64;
 if(m.c){if(C.charge==null)C.charge=performance.now()}else C.charge=null;
 if(typeof m.p==='string'&&(['a','b','c','c2','c3','s','l','t','tl'].includes(m.p)||/^c:[a-z]{3,5}:[lr]?$/.test(m.p))){if(m.p==='b'){C.pw=Number.isFinite(m.w)?Math.max(.3,Math.min(1,m.w)):.6;C.charge=null}C.press=m.p}}
/* --- guest: show it, turned round --- */
function lvFrame(m){const L=LV,now=performance.now();if(!Array.isArray(m.p)||m.p.length!==M.pl.length)return;if(m.n<=(L.ln||0))return;L.ln=m.n;const off=now-m.h;/* follow the quickest frames, forget slowly in case the clocks drift */L.off=L.off==null||off<L.off?off:L.off+Math.min(.25,(off-L.off)*.02);L.fat=now;L.buf.push(m);if(L.buf.length>40)L.buf.shift();
 if(m.e)for(const a of m.e)L.ev.push([m.h,a])}
function lvEvent(a){const E=M.e2;switch(a[0]){
 case'b':if(typeof a[1]==='string')banner(a[1].slice(0,24));break;
 case'fk':{const k='foyr'.includes(a[1])?a[1]:'f',s=a[2]?0:1,q=a[5]>=0&&a[5]<22?M.pl[(a[5]+11)%22]:null,l=String(a[4]||'').slice(0,90).split(/(?:^|\. )(?=Free kick to |Your free kick|Penalty to )/)[0],t=String(a[3]||'').slice(0,30);
  if(q&&k==='y')M.yc[q.side+'-'+q.id]=1;note(k,s,k==='f'?/^Penalty/.test(t)?'Penalty':fkTo(s):t,k==='f'?l:`${l.replace(/\.$/,'')}. ${/Penalty to/.test(a[4])?'Penalty':fkTo(s)}`);break}
 case'g':celebrate(a[1]?0:1,String(a[2]||'').slice(0,24),a[3]>=0&&a[3]<22?M.pl[(a[3]+11)%22]:null);sbGoal(a[1]?0:1);M.goalT=performance.now();break;
 case's':if(['kick','whistle','roar','ooh','net','post','tackle','glove','bounce','body'].includes(a[1]))SFX[a[1]](Number(a[2])||1);break;
 case'n':M.net={s:a[1]?0:1,power:+a[2]||.5,x:1-(+a[3]||.5),height:+a[4]||.5,hit:true,t:0};break;
 case'spin':{const p=M.ctl&&M.ctl.me;if(p)p.tag={t:skillMove(a[1])?skillMove(a[1]).name+' needs '+STAR(skillMove(a[1]).star):'Not one of his tricks',c:'#ff7b7b',life:1100,mv:1};break}
 case'tag':{const p=M.pl[(a[1]+11)%22];if(p&&typeof a[2]==='string')p.tag={t:a[2].slice(0,24),c:a[3]?'#ffd24a':'#7fd3ff',life:1200,mv:1};break}}}
function lvGuest(dt,now){const L=LV,E=M.e2;if(!L||!E)return;lvPadStep(now);
 if(!L.buf.length){if(L.fat&&now-L.fat>1800&&!M.over&&!L.ended)lvHold(`Waiting for ${L.with}`);return}
 if(now-L.fat>1800&&!L.ended){lvHold(`Waiting for ${L.with}`);return}
 const T=now-L.off-LV_LAG,B=L.buf;while(B.length>2&&B[1].h<=T)B.shift();while(L.ev.length&&L.ev[0][0]<=T)lvEvent(L.ev.shift()[1]);
 const f=B[0],n=B[1]&&B[1].q===f.q?B[1]:f,gap=n.h-f.h,cut=L.cq!==f.q;if(cut){L.cq=f.q;if(L.cq&&M.cam){M.cutT=now;M.corV=null;M.cam.x=68-f.b[0];M.cam.y=105-f.b[1]}}
 const u=gap>0?clamp((T-f.h)/gap,0,1):0,mix=(a,b)=>a+(b-a)*u,ex=gap>0?0:clamp((T-f.h)/1000,0,.12);/* no newer picture yet: carry on the way they were going, briefly */
 M.pl.forEach((p,i)=>{const j=(i+11)%22,a=f.p[j],c=n.p[j]||a,e=p.e;if(!a){p.gone=1;return}p.gone=0;const jump=Math.hypot(c[0]-a[0],c[1]-a[1])>250,m=(k,s=1)=>jump?a[k]*s:mix(a[k],c[k])*s;
  e.vx=-m(2)/50;e.vy=-m(3)/50;e.x=68-m(0)/100+e.vx*ex;e.y=105-m(1)/100+e.vy*ex;const wrap=c[4]<a[4]-3;p.ph=wrap?a[4]:mix(a[4],c[4]);p.drive=mix(a[5],c[5]);p.cut=mix(a[6],c[6]);{const T=a[7];if(Array.isArray(T)){[p.tap,p.surf]=T;p.tcx=-T[2];p.tcy=-T[3];p.tcn=T[4]+Math.PI;p.tcs=T[5];p.look=T[6]+Math.PI;p.dip=T[7]||0}else{p.tap=T;p.look=null;p.dip=0}}p.bumpX=-m(8);p.bumpY=-m(9);
  if(a[10]){p.pose=a[10];p.pt=c[10]===a[10]&&c[11]>=a[11]?mix(a[11],c[11]):a[11]+ex*1000;p.pd=a[12];p.dd=LV_FLIP.has(a[10])?-a[13]:a[13];p.kickTo=a[14]?{x:1-a[14][0],y:1-a[14][1],style:a[14][2],hit:a[14][3],vol:a[14][4]||0}:null;{const v=a[15];if(Array.isArray(v)){p.air=[-v[0],-v[1],v[2]];p.ay=v[3]+Math.PI;p.hc=v[4]}else p.air=null}}else p.pose=null;
  if(p.tag){p.tag.life-=dt;if(p.tag.life<=0)p.tag=null}});
 const b=E.ball,far=Math.hypot(n.b[0]-f.b[0],n.b[1]-f.b[1])>3.5,mb=k=>far?f.b[k]:mix(f.b[k],n.b[k]);b.vx=-mb(3);b.vy=-mb(4);b.x=68-mb(0)+b.vx*ex;b.y=105-mb(1)+b.vy*ex;b.z=Math.max(0,mb(2));
 if(M.ref&&M.ref.e&&f.r&&n.r){const r=M.ref.e;r.x=68-mix(f.r[0],n.r[0]);r.y=105-mix(f.r[1],n.r[1]);r.vx=-f.r[2];r.vy=-f.r[3]}
 const at=k=>k>=0?M.pl[(k+11)%22]:null;E.own=at(f.o);E.lts=1-f.l;const D=f.d;E.dead=D?{k:D[0],s:1-D[1],taker:at(D[2]),rdy:D[3],x:68-D[4],y:105-D[5],gkh:D[6],t:1,free:1}:null;E.t+=dt/1000;
 /* as on the host (e2Restart): what was held or pressed when the whistle went is not for the set piece */const wk=D&&D[0]!=='gkh'?D[0]+D[1]:'';if(L.wk!==wk){L.wk=wk;if(wk)e2CtlClr(M.ctl)}
 M.min=f.mn;setClk(f.m);if(M.g[0]!==f.g[1]||M.g[1]!==f.g[0]){M.g=[f.g[1],f.g[0]];$('#g0').textContent=M.g[0];$('#g1').textContent=M.g[1]}
 const C=M.ctl;if(C&&f.c){const w=at(f.c[0]);if(C.me&&C.me!==w&&C.me.tag&&C.me.tag.t==='You')C.me.tag=null;C.me=w;C.tgp=at(f.c[2]);C.tgo=!!f.c[3];if(!E.dead||E.dead.s===0||C.mode!=='')e2CtlLabels(f.c[1]==='cor'?'cor':f.c[1]==='att',C);
  const wt=M.el.querySelector('.pad [data-c=c]');if(wt)wt.classList.toggle('wt',C.mode==='att'&&!!f.c[4]);
  if(w&&!(w.tag&&w.tag.mv&&w.tag.life>80))w.tag={t:'You',c:'#7fd3ff',life:300};
  if(!E.dead&&C.mode==='att'&&C.tgp&&C.tgp!==w)C.tgp.tag={t:C.tgo?'Offside':P[C.tgp.id].last,c:C.tgo?'#ff7b7b':'#ffd24a',life:200};
  const ko=E.dead&&E.dead.k==='ko'&&E.dead.s===0&&C.tgp;if(ko&&w)w.tag=null}
 const cr=E.dead&&E.dead.k==='corner'&&E.dead.s===0;M.corA=cr&&E.dead.rdy&&C?e2CorAim(C,0,E.dead.x):null;if(!!M.corG!==!!cr)M.corG=cr
 /* the same names as the host sees: the man who comes short and the one the ball is meant for */
 if(M.corA&&E.dead.taker){const tk=E.dead.taker,q=e2CorShort(0,tk),t=e2SwingTo(0,tk,M.corA.x,M.corA.y);if(q)q.tag={t:'Short',c:'#7fd3ff',life:260};if(t&&t!==q)t.tag={t:P[t.id].last,c:'#ffd24a',life:260,to:1}}
 const pk=E.dead&&E.dead.k==='pen'?E.dead.s?'d':'a':'';if(M.pk!==pk){M.pk=pk;M.el.classList.toggle('pkd',pk==='d');M.el.classList.toggle('pka',pk==='a');}
 M.aimP=pk==='a'&&C?e2PenAim(C,C.charge!=null?Math.max(.3,Math.min(1,(now-C.charge)/900)):.3):null;
 e2Sync(E);e2Anim(dt)}
/* the guest's stick and buttons */
function lvPadStep(now){const L=LV,C=M.ctl;if(!C)return;if(C.skD!=null&&!C.press&&now-C.skD>SK_HOLD){C.skD=null;C.skUp=0;C.press='c3'}
 const x=r2(C.jx),y=r2(C.jy),c=C.charge!=null?1:0,f=(C.con?1:0)|(C.rsh?2:0)|(C.hlp?4:0)|(C.slw?8:0)|(C.spr!=null?16:0)|(C.spr?32:0)|(C.gr?64:0),k=x+','+y+','+c+','+f,p=C.press;if(!p&&(k===L.ik?now-(L.it||0)<250:now-(L.it||0)<30))return;L.ik=k;L.it=now;const m={t:'i',x,y,c};if(f)m.f=f;if(p){m.p=p;C.press=null;if(p==='b'){m.w=C.pw!=null?r2(C.pw):.6;C.pw=null;vib(18)}}lvSend(m)}
/* --- full time --- */
function lvHostEnd(){const L=LV;if(!L||M.on!=='host')return;L.ended=1;clearInterval(L.ht);lvHostSend();const o={};for(const k of['g','sh','ot','xg','co','fo','sv','cards','mom','gmin','scor','posC','min'])o[k]=M[k];o.of=M.of||[0,0];o.ps=M.e2.ps||[[0,0],[0,0]];o.rat=M.rat;lvSend({t:'end',o})}
function lvGuestEnd(m){const L=LV,o=m.o||{};if(L.ended)return;L.ended=1;const sw=a=>Array.isArray(a)&&a.length===2?[a[1],a[0]]:null,num=a=>{a=sw(a);return a&&a.every(Number.isFinite)?a:[0,0]};setTimeout(()=>{if(!M||!M.on)return;
 for(const k of['g','sh','ot','xg','co','fo','sv','cards','posC'])M[k]=num(o[k]);M.of=num(o.of);M.min=90;const ps=sw(o.ps);if(ps&&ps.every(a=>Array.isArray(a)&&a.every(Number.isFinite)))M.e2.ps=ps;M.mom=(Array.isArray(o.mom)?o.mom:[]).slice(0,100).map(v=>-v||0);M.gmin=(Array.isArray(o.gmin)?o.gmin:[]).slice(0,40).filter(Array.isArray).map(([a,b])=>[+a||0,b?0:1]);const sc=sw(o.scor)||[[],[]];M.scor=sc.map(a=>(Array.isArray(a)?a:[]).slice(0,30).map(t=>String(t).slice(0,40)));
 M.rat={};for(const k in o.rat||{}){const q=/^([01])-(\d+)$/.exec(k);if(q&&Number.isFinite(o.rat[k]))M.rat[(1-q[1])+'-'+q[2]]=o.rat[k]}
 $('#g0').textContent=M.g[0];$('#g1').textContent=M.g[1];const h=M.el.querySelector('.lvh');if(h)h.remove();M.paused=0;endMatch()},LV_LAG+60)}
