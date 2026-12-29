/* ---------- a match for points is kept as it goes ----------
   Closing the game or reloading the page does not undo a match that is going badly: it goes on from the same minute and score.
   The same thing saves you when the phone closes the game by itself. */
const MKEY=KEY+'.match',MK_F=['tc','mods','subs','sta','aiWin','out','yc','g','sh','ot','xg','co','fo','sv','cards','mom','gmin','rat','scor','min','ht','htg','st0','tr','gid','aid','minutes','keeperMinutes','pf','of','posC'];
const mkId=(B,opt)=>opt&&opt.keep?[opt.keep,B.name,B.xi.join('.')].join('|'):null;
function mkRead(id){if(!id)return null;try{const d=JSON.parse(localStorage.getItem(MKEY));return d&&d.v===1&&d.id===id&&d.sq&&d.sq.every(q=>q.xi.length===11&&FORM[q.f]&&q.xi.concat(q.bench).every(i=>P[i]))?d:null}catch(e){return null}}
function mkSave(){const E=M&&M.e2;if(!E||!M.keep||M.cr&&M.cr.sub||M.over&&!E.so)return;const d={v:1,id:M.keep,wx:M.wx,tod:M.tod,sq:M.sq.map(t=>({xi:t.xi,bench:t.bench,f:t.f,foc:t.foc})),m:{},cr:M.cr||undefined,e:{half:E.half,mt:E.mt,stop:E.stop,st1:E.st1,st2:E.st2,ps:E.ps,poss:E.poss,hb:E.dead&&E.dead.k==='ht'?1:0,s:E.dead&&E.dead.k==='goal'?E.dead.s:E.own?E.own.side:E.lts||0},so:E.so?{s:E.so.s,k:E.so.k,log:E.so.log,first:E.so.first}:null};for(const k of MK_F)if(M[k]!==undefined)d.m[k]=M[k];
 const D=E.dead;
 if(!E.so&&D&&(D.k==='pen'||D.k==='out'&&D.nk==='pen')){
  d.e.pen={s:D.s,taker:D.taker?.id};
 }
 try{localStorage.setItem(MKEY,JSON.stringify(d));M.saveWarning=false}
 catch{if(!M.saveWarning){M.saveWarning=true;toastStorage()}}}
const mkDrop=()=>{try{localStorage.removeItem(MKEY)}catch(e){}};
/* straight to the kick-off, in the minute where it stopped */
function mkResume(d){const e=d.e;M.preIntro=0;M.introE=0;M.intro=null;M.cam=null;M.cam=M.geo?{x:34,y:52.5,k:Math.min(M.geo.W/88,M.geo.H/118)}:null;M.pl.forEach(p=>{const[x,y]=e2Base(p);p.x=x/68;p.y=y/105;p.force=null;p.walk=0;p.gone=M.mods[p.side][p.slot]===0?1:0});if(M.ref){M.ref.x=.58;M.ref.y=.56;M.ref.force=null}M.setup=1;
 e2Start(e.s?1:0);const E=M.e2;Object.assign(E,{half:e.half,mt:e.mt,stop:e.stop,st1:e.st1,st2:e.st2,ps:e.ps,poss:e.poss});M.posC=d.m.posC;if(e.hb){E.mt=45;M.min=45;e2Restart('ko',1,34,52.5)}
 else if(!d.so&&e.pen&&(e.pen.s===0||e.pen.s===1)){
  const s=e.pen.s,tk=e2Team(s).find(p=>p.slot&&p.id===e.pen.taker&&!p.gone);
  e2Restart('pen',s,34,e2gy(s)-e2dir(s)*11,tk);
 }
 $('#g0').textContent=M.g[0];$('#g1').textContent=M.g[1];recalc(M);feed(M,`The match goes on from ${M.min}'.`,'fl')}
const wxName=M=>{const n=M.tod==='night',k=M.tod==='dusk'?'Sunset':'Night';return M.wx==='rain'||M.wx==='snow'?(M.wx==='rain'?'☂ Rain':'❄ Snow')+(n||M.tod==='dusk'?' · '+k.toLowerCase():''):n||M.wx==='night'?'☾ Night · floodlights':M.tod==='dusk'?'☀ Sunset':'☀ Day'},wxNt=()=>M.wx==='night'||M.tod==='night';
function startMatch(A,B,opt,cb){
 const kid=mkId(B,opt),kept=mkRead(kid)||opt&&opt.resume||null;if(kept&&kept.wx)opt={...opt,wx:kept.wx,tod:kept.tod};
 A=prepSide(A,B);B=prepSide(B,A);if(kept)[A,B].forEach((t,i)=>Object.assign(t,kept.sq[i]));const ms=newMS(A,B,1,opt);ms.keep=kid;if(kept){Object.assign(ms,kept.m);recalc(ms)}const TA=ms.T[0],TB=ms.T[1];if(opt&&opt.script)ms.script=opt.script;
 const[ka,kbk]=kitPair(A,B),kb=kbk.body;
 M=Object.assign(ms,{preIntro:1,A,B,opt,cb,posC:[1,1],q:[],act:null,ball:{x:.5,y:.5,z:0},carrier:null,carSide:0,recv:null,pend:null,speed:1,conf:[],dust:[],net:null,ref:{x:.58,y:.56,vx:0,vy:0,ph:0,lk:{s:1,h:0,hs:1,b:0},slot:5,side:2,k:3,spd:.00016,ref:1},over:0,paused:0,kept,
  kits:[ka,kbk],st:stGet(opt&&opt.away?B:A),pl:[]});if(opt&&opt.cr)M.cr={id:opt.cr.id,touch:0,ps:0,ok:0,key:0,prog:0,int:0,tk:0,dw:0,dl:0,sh:0,sot:0,pd:0,pg:0,rd:0,rg:0,...(kept&&kept.cr||null)};M.big=opt&&opt.cr&&opt.cr.I&&opt.cr.I.big||null;M.tac=M.tc[0];
 [A,B].forEach((t,s)=>t.xi.forEach((id,i)=>M.pl.push({side:s,slot:i,id,f:t.f,x:.5,y:.5,vx:0,vy:0,k:R()*9,ph:0,force:null,lk:P[id].look,spd:spdOf(P[id]),pose:null,pt:0,pd:1,dd:1,tag:null,sprint:0})));
 M.pl.forEach(p=>{p.x=-.03-p.slot*.009;p.y=.5+(p.side?.011:-.011);p.walk=1;p.force=[p.x,p.y]});M.ref.x=-.02;M.ref.y=.5;M.ref.force=[-.02,.5];M.flash=[];
 document.body.classList.add('mxon');const el=document.createElement('div');el.className='mx';el.style.setProperty('--ka',ka.body);el.style.setProperty('--kb',kb);{/* bars on the dark panels: a dark team is shown in its light trim, never in the other team's colour */const lt=(k,o)=>lum(k.body)>=.2?k.body:[k.trim,'#f5f5f5','#9aa6c4','#f5c542'].find(c=>lum(c)>.4&&(!o||kitD(c,o)>=30))||'#9aa6c4',b1=lum(kbk.body)>=.2?kbk.body:null,al=lt(ka,b1);el.style.setProperty('--kal',al);el.style.setProperty('--kbl',lt(kbk,al))}M.el=el;
 const ink=i=>lum(el.style.getPropertyValue(i?'--kbl':'--kal').trim()||'#000000')>.56?'#0b1129':'#fff';
 el.innerHTML=`<div class="mtitle">${esc(opt.title)}</div><div class="sb"><div class="clk"><b id="clk"></b><em id="clkx"></em></div><div class="tm a" style="--kc:var(--kal);--ki:${ink(0)}">${crest(A)}<span>${esc(A.ab)}</span><u></u></div><div class="scb"><b id="g0">0</b><b id="g1">0</b></div><div class="tm b" style="--kc:var(--kbl);--ki:${ink(1)}">${crest(B)}<span>${esc(B.ab)}</span><u></u></div>${opt&&opt.cr?'<div class="myr" aria-label="Your rating"><span>You</span><b></b></div>':''}</div>
 <div class="pbar"><s id="pb" style="width:50%"></s></div>
 <div class="stage" id="stg" data-a="rskip"><canvas></canvas><div class="wxl">${wxName(M)}</div><div class="rpl"><b><i></i>Replay</b><span>Tap to skip</span></div><div class="gol"></div><div class="ban"></div><div class="pen"></div>
 <div class="vs"><div>${crest(A)}${esc(A.name)}<small>Rating ${TA.rating}</small><small class="vtac">${tacName(M.tc[0])}</small></div><b>VS</b><div>${crest(B)}${esc(B.name)}<small>Rating ${TB.rating}</small><small class="vtac">${tacName(M.tc[1])}</small></div><div class="vsr">${[['Attack','att'],['Midfield','mid'],['Defence','def'],['Keeper','gk'],['Pace','pac']].map(([n,k])=>{const a=Math.min(99,Math.round(TA[k])),b=Math.min(99,Math.round(TB[k]));return`<p><b class="${a>b?'hi':''}">${a}</b><span>${n}</span><b class="${b>a?'hi':''}">${b}</b></p>`}).join('')}</div></div></div>
 <div class="feed"></div><div class="mctl">${opt&&opt.cr?`<button class="hb camb" data-a="camMode" aria-label="Camera: ${camTxt()}">${HI.cam}</button>`:''}<button class="hb fsb" data-a="fs" aria-label="Full screen" title="Full screen (F)">${HI.full}</button><button class="hb" data-a="mpause" aria-label="Pause">${HI.pause}</button></div>`;if(fsCan())el.classList.add('fson');
 el.insertAdjacentHTML('beforeend','<div class="pmx"></div>');M.paused=1;
 $('#ov').append(el);pmRender();
 const stg=el.querySelector('#stg'),cv=stg.querySelector('canvas');M.ctx=cv.getContext('2d');M.g3=null;try{g3Start(stg)}catch(e){console.warn(e);M.g3=null}M.introE=0;
 /* 3D walk-out: two files come out of the tunnel, last in the line-up first, at a walking pace */
 if(M.g3)g3Walk();
 M.ro=new ResizeObserver(()=>{const W=stg.clientWidth,H=stg.clientHeight,dpr=Math.min(2,devicePixelRatio||1);if(!W||!H)return;if(!M.g3)sizeMatchCanvas(cv,W,H,dpr);M.geo={W,H,dpr,w:W,h:H,ox:0,oy:0};if(!M.cam)M.cam={x:30,y:56,k:Math.min(W/88,H/118)};});M.ro.observe(stg);
 ambStart();M.q.push({k:'wait',d:1800,hl:1},{k:'call',fn:()=>{el.querySelector('.vs').classList.add('off');feed(M,`The teams walk out at ${esc((opt&&opt.away?B:A).name)}'s ground.`,'fl')}},{k:'intro',d:9000+(M.introE||0),hl:1},{k:'call',fn:()=>{e2Start(0);e2Mom();mkSave();if((M.sq[0].me||M.sq[0].draft||M.opt.cr)&&!M.ctl)ACT.mctl()}});
 if(opt&&opt.lab)M.q=[{k:'call',fn:()=>{el.querySelector('.vs').classList.add('off');labOpen()}}];
 if(kept){M.q=[{k:'call',fn:()=>{el.querySelector('.vs').classList.add('off');mkResume(kept);if(!kept.id)e2Mom();if(!M.ctl)ACT.mctl()}}]}
 requestAnimationFrame(loop)}
function home(p,t){const sl=FORM[p.f][p.slot];let x=sl.x/100,y=.5+sl.y/100*.46;if(p.side){x=1-x;y=1-y}
 const gk=p.slot===0,b=M.ball,push=(b.y-.5)*.5*(gk?.25:1);
 x+=(b.x-.5)*.22*(gk?.3:1)+Math.sin(t*.0011+p.k)*.012;y+=push+Math.cos(t*.0009+p.k*1.3)*.012;
 return{x:clamp(x,.04,.96),y:clamp(y,.02,.98)}}
const pl=(s,i)=>M.pl.find(p=>p.side===s&&p.slot===i);
function nearest(s,ex){let b=null,bd=9;for(const p of M.pl){if(p.side!==s||p.slot===0||p===ex||p.gone)continue;const d=Math.hypot(p.x-M.ball.x,p.y-M.ball.y);if(d<bd){bd=d;b=p}}return b}
