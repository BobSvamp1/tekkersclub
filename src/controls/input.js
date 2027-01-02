/* ---------- experiment: steer your own players. Left thumb moves, right thumb passes and shoots;
   without the ball you control the defender nearest the ball and can tackle or switch. ---------- */
ACT.mctl=()=>{if(!M||!M.e2)return;const on=!M.ctl;M.el.classList.toggle('ctlon',on);M.ctl=on?{jx:0,jy:0,me:null,press:null,mode:'',lock:M.opt&&M.opt.cr?M.opt.cr.id:null}:null;M.noKM=on?1:0;
 const old=M.el.querySelector('.pad');if(old)old.remove();const b=M.el.querySelector('[data-a=mctl]');if(b)b.classList.toggle('on',on);
 if(!on)return;e2KmSpd(1);M.kmSp=null;
 const el=document.createElement('div');el.className='pad';el.innerHTML=`<div class="joyz"></div><div class="joy"><i></i></div><div class="pbt">${['b','c','y','x','a'].map(k=>`<button data-c="${k}"><i></i>${HI.pass}<span></span></button>`).join('')}</div>`;M.el.append(el);M.el.classList.toggle('fc',fcOn());
 const joy=el.querySelector('.joy'),jon=v=>joy.classList.toggle('on',v),knob=joy.querySelector('i');let pid=null;
 const mv=ev=>{if(ev.pointerId!==pid||!M||!M.ctl)return;const r=joy.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,R=r.width*.42;let dx=(ev.clientX-cx)/R,dy=(ev.clientY-cy)/R;const m=Math.hypot(dx,dy);if(m>1){dx/=m;dy/=m}M.ctl.raw=[dx,dy];[M.ctl.jx,M.ctl.jy]=camStick(dx,dy);knob.style.transform=`translate(${dx*R}px,${dy*R}px)`};
 /* the stick comes to your thumb: it centres where you put it down */
 const jz=el.querySelector('.joyz');jz.addEventListener('pointerdown',ev=>{if(pid!=null)return;pid=ev.pointerId;try{jz.setPointerCapture(pid)}catch(_){}const z=el.getBoundingClientRect(),W=136;joy.style.left=Math.max(4,Math.min(z.width*.5-W/2,ev.clientX-z.left-W/2))+'px';joy.style.bottom=Math.max(-6,z.bottom-ev.clientY-W/2)+'px';jon(true);mv(ev);ev.preventDefault()});
 jz.addEventListener('pointermove',mv);
 const up=ev=>{if(ev.pointerId!==pid)return;pid=null;if(M&&M.ctl){M.ctl.jx=M.ctl.jy=0}jon(false);knob.style.transform='';joy.style.left=joy.style.bottom=''};
 jz.addEventListener('pointerup',up);jz.addEventListener('pointercancel',up);
 el.querySelectorAll('.pbt button').forEach(bt=>{
  bt.addEventListener('pointerdown',ev=>{ev.preventDefault();ev.stopPropagation();inDev(ev.pointerType==='mouse'?IN.dev:'touch');if(bt.dataset.c!=='a'||fcOn())bt.setPointerCapture(ev.pointerId);ctlDown(bt.dataset.c)});
  let at=null;if(bt.dataset.c==='c'){bt.addEventListener('pointerdown',ev=>{at=[ev.clientX,ev.clientY]});bt.addEventListener('pointermove',ev=>{const C=M&&M.ctl;if(at&&C&&C.mode==='att')skDrag(C,ev.clientX-at[0],ev.clientY-at[1],inNow())})}
  const rel=()=>{if(at){at=null;if(M&&M.ctl)skDragEnd(M.ctl,inNow())}ctlUp(bt.dataset.c)};
  bt.addEventListener('pointerup',rel);/* the phone took the touch away (a call, the app switcher): not a shot */bt.addEventListener('pointercancel',()=>{const C=M&&M.ctl;if(C){if(C.hd)delete C.hd[bt.dataset.c];if(bt.dataset.c==='b')C.charge=null;if(bt.dataset.c==='c')C.skD=null}})});
 jz.addEventListener('pointerdown',ev=>{if(ev.pointerType!=='mouse')inDev('touch')});inDev(IN.dev);
 M.hud=null};

/* a tip is shown once on this device and then never again (kept apart from the club save, which can be reloaded from the server) */
function tipOnce(k){try{if(localStorage.getItem('tk_tip_'+k))return false;localStorage.setItem('tk_tip_'+k,'1');return true}catch(e){const T=tipOnce.t||(tipOnce.t={});if(T[k])return false;return T[k]=true}}
/* ---------- full screen, on a computer and on phones that allow it (Safari on iPhone does not): Settings, the button in a match, or F. The choice is remembered and used from the next kick-off ---------- */
const fsCan=()=>!!(document.fullscreenEnabled===true&&document.documentElement.requestFullscreen);
let fsWant=0;
function fsSet(on){if(!fsCan())return;fsWant=on?1:0;try{
 if(on&&!document.fullscreenElement)document.documentElement.requestFullscreen({navigationUI:'hide'}).then(()=>{
  if(!fsWant){document.exitFullscreen().catch(()=>{});return}
  /* where the browser allows it, Esc keeps pausing the game */
  try{navigator.keyboard&&navigator.keyboard.lock&&navigator.keyboard.lock(['Escape']).catch(()=>{})}catch(e){}}).catch(()=>{fsWant=0});
 else if(!on&&document.fullscreenElement)document.exitFullscreen().catch(()=>{})}catch(e){fsWant=0}}
const fsPref=v=>{try{if(v==null)return localStorage.getItem('tk_fs')==='1';localStorage.setItem('tk_fs',v?'1':'0')}catch(e){}return false};
ACT.fs=(v,b)=>{const on=!fsWant;fsPref(on);fsSet(on);if(b&&b.blur)b.blur()};
document.addEventListener('fullscreenchange',()=>{/* the switch in Settings follows */if(document.querySelector('#ov .sh.in.sets'))setOpen();if(document.fullscreenElement||!fsWant)return;fsWant=0;if(M&&!M.on&&!M.paused&&inPlay())inPause()});/* left with Esc in the middle of play */
/* ---------- input: touch, keyboard and gamepad all drive the same three buttons and one stick ---------- */
const IN={dev:window.matchMedia&&matchMedia('(hover:hover) and (pointer:fine)').matches===true?'key':'touch',keys:new Set(),gp:null,gpb:[],ps:0,nav:null,navT:0};
const shUp=()=>!!document.querySelector('#ov .sh:not(.bye)');
const inPlay=()=>!!(M&&M.ctl&&!M.paused&&!M.over&&M.el&&!M.el.querySelector('.htp')&&!(M.on&&shUp()));
/* a button goes down; shooting is held for power and goes on release */
/* the clock behind everything that is held or pressed twice. On the training pitch it can be the clock of the match itself, so that slow motion and a repeated sequence give the same answer */
const inNow=()=>M&&M.lab&&M.lab.clk!=null?M.lab.clk:performance.now();
/* you win the ball and the button under your thumb changes from Tackle to Shoot (or Pass): the tap that was already on its way is not a shot. A new press, a moment later, is */
function ctlStale(C,k){const n=inNow(),d=C.mode==='def',E=M.e2,o=E&&E.own,st=!d&&C.dk===k&&n-C.dkT<600&&o&&o===C.me&&!E.dead&&E.t-(o.e.got||0)<.35;if(d){C.dk=k;C.dkT=n}return!!st}
function inDown(c,f){const C=M&&M.ctl;if(M&&M.lab)M.lab.in0=performance.now();if(!C||!f&&ctlStale(C,c))return;if(c==='b'&&C.mode==='att'){C.charge=inNow();const bar=M.el.querySelector('.pad [data-c=b] i');const tick=()=>{if(!bar)return;if(!M||!M.ctl||M.ctl.charge==null){bar.style.transform='scaleY(0)';bar.parentNode.classList.remove('ch');return}bar.parentNode.classList.add('ch');bar.style.transform=`scaleY(${Math.min(1,(inNow()-M.ctl.charge)/(GP.shot.chargeTime*1000))})`;requestAnimationFrame(tick)};tick();return}
 /* Skill: a tap goes off on release, a second tap turns it into a spin, holding is a turn (fired from e2Ctl) */
 if(c==='c'&&C.mode==='att'){const n=inNow();if(C.skUp&&n-C.skUp<300){C.skUp=0;C.skD=null;C.press='c2'}else C.skD=n;return}
 C.press=c==='c'?'s':c}/* 's': pressed as Slide, never turns into a trick if you win the ball in between */
const SK_HOLD=180;
function inUp(c){const C=M&&M.ctl;if(c==='c'&&C&&C.skD!=null){const n=inNow(),long=n-C.skD>SK_HOLD;C.skD=null;C.skUp=long?0:n;C.press=long?'c3':'c';return}if(c!=='b'||!C||C.charge==null)return;C.pw=Math.max(.3,Math.min(1,(inNow()-C.charge)/(GP.shot.chargeTime*1000)));C.charge=null;C.press='b'}
/* ---- two ways to hold it. Simple: three buttons, and he sprints by himself. Classic: the layout of the big football games, where pass, shot, cross and
   through ball each have a button, sprint is held, and in defence there is contain, tackle, slide and the keeper coming out. Kept on this device */
const CTL=(()=>{let v={};try{v=JSON.parse(localStorage.getItem('tekkers-ctl')||'{}')||{}}catch(e){}return{v:v.v==='fc'?'fc':'std',spr:v.spr==='auto'?'auto':'hold'}})(),fcOn=()=>CTL.v==='fc';
const ctlSave=()=>{try{localStorage.setItem('tekkers-ctl',JSON.stringify(CTL))}catch(e){}};
const FC_PAD=['a','b','x','y','lb','rb','lt','rt'],FC_KEY={KeyK:'a',KeyL:'b',KeyJ:'x',KeyI:'y',Space:'c',KeyQ:'lb',KeyE:'rb',KeyU:'lt',ShiftLeft:'rt',ShiftRight:'rt'};
const ctlBt=c=>fcOn()?FC_KEY[c]:IN_BT[c],ctlDown=k=>fcOn()?fcDown(k):inDown(k),ctlUp=k=>fcOn()?fcUp(k):inUp(k);
/* hd: what is held right now. Contain and the keeper only count when you pressed them without the ball, so that a pass you hold on to is not an order to defend */
function fcDown(k){const C=M&&M.ctl;if(!C||ctlStale(C,k))return;const H=C.hd||(C.hd={}),D=M.e2&&M.e2.dead,ball=C.mode==='att'||C.mode==='cor'||C.mode==='mate',mate=C.mode==='mate',P=v=>{C.press=v};
 if(k==='a'){if(ball||D)P('a');else H.a=1}
 else if(k==='b'){if(mate)return;if(ball&&D&&D.k==='gk')P('l');else if(ball)inDown('b',1);else P('a')}
 else if(k==='x')P(ball?'l':'s');
 else if(k==='y'){if(ball)P(H.lb?'tl':'t');else H.y=1}
 else if(k==='c'){if(C.mode==='att')inDown('c',1);else if(!ball)P('b')}
 else{H[k]=1;if(!ball&&(k==='lb'&&C.lock==null||k==='rb'&&C.lock!=null))P('b')}}
function fcUp(k){const C=M&&M.ctl;if(!C)return;if(C.hd)delete C.hd[k];if(k==='b'||k==='c')inUp(k)}
/* the right stick: tricks, read from the way he faces (readStick in src/match/gameplay/Skills.mjs). Without the ball it changes player.
   LB and RB held and the left stick pulled back is a drag back too. sx, sy: the stick on the screen */
const skFace=C=>{const me=C.me,e=me&&me.e;if(!e)return 0;return me.look!=null?me.look:e2h(e.vx,e.vy)>.6?Math.atan2(e.vx,e.vy):e.lf?Math.atan2(e.lf[0],e.lf[1]):me.side?0:Math.PI};
function skRead(C,sx,sy,now,held){const v=sx||sy?camStick(sx,sy):[0,0],S=C.rs||(C.rs={}),r=readStick(S,v[0],v[1],skFace(C),now/1000,held);if(r){C.press=`c:${r[0]}:${r[1]>0?'l':r[1]<0?'r':''}`}return r}
function fcStick(x,y,now){const C=M.ctl,m=Math.hypot(x,y);
 if(C.mode==='att'){const H=C.hd||{};C.rsU=m>.35?1:0;
  if(H.lb&&H.rb){const j=Math.hypot(C.jx,C.jy);if(j>.5&&!C.lsB&&Math.abs(Math.atan2(Math.sin(Math.atan2(C.jx,C.jy)-skFace(C)),Math.cos(Math.atan2(C.jx,C.jy)-skFace(C))))>2){C.lsB=1;C.press='c:drag:'}}else C.lsB=0;
  skRead(C,x,y,now,{lane:H.lb&&!H.rb,run:H.rt});return}
 C.rs=null;if(m<.35){C.rsU=0;return}if(m<.65||C.rsU)return;C.rsU=1;if(C.mode==='def'&&C.lock==null)C.press='b'}
/* on a phone the Skill button is the right stick as well: put the thumb on it and draw the trick */
function skDrag(C,dx,dy,now){const m=Math.hypot(dx,dy),R=34;if(m>14)C.skD=null;const k=Math.min(1,m/R)/(m||1);C.rsD=[dx*k,dy*k];skRead(C,dx*k,dy*k,now,{})}
/* a thumb that lies still, and a flick that waits for the next one: they are read with every picture */
function skHold(now){const C=M&&M.ctl,S=C&&C.rs;if(!S||C.mode!=='att'||C.press||IN.dev==='gp'||!S.on&&!S.pend)return;if(S.on)skRead(C,...(C.rsK||C.rsD||[0,0]),inNow(),{});else skRead(C,0,0,inNow(),{})}
function skDragEnd(C,now){C.rsD=null;if(C.rs&&C.rs.on)skRead(C,0,0,now,{})}
function ctlFlags(){const C=M&&M.ctl;if(!C)return;if(!fcOn()){C.con=C.rsh=C.hlp=C.slw=C.gr=0;C.spr=null;return}const H=C.hd||{};C.con=H.a||H.lt?1:0;C.rsh=H.y?1:0;C.hlp=H.rb?1:0;C.slw=H.lt?1:0;C.gr=1;C.spr=IN.dev==='touch'||CTL.spr==='auto'?null:H.rt?1:0}
/* does he run flat out: by himself with the stick right out, or while Sprint is held */
const e2Rn=(C,m)=>C.slw?0:C.spr==null?m>.75?1:0:C.spr&&m>.3?1:0,e2Jg=(C,m)=>e2Rn(C,m)||C.spr!=null&&!C.slw&&m>.6?0:1;
const FC_LB={key:{a:'K',b:'L',x:'J',y:'I',c:'Space',lb:'Q',rb:'E',lt:'U',rt:'Shift',p:'Esc'},gp:{a:'A',b:'B',x:'X',y:'Y',c:'RS',lb:'LB',rb:'RB',lt:'LT',rt:'RT',p:'☰'},ps:{a:'✕',b:'○',x:'□',y:'△',c:'R',lb:'L1',rb:'R1',lt:'L2',rt:'R2',p:'☰'}};
/* what is written on the button that does this now */
const ctlLb=k=>{const d=IN.dev==='gp'&&IN.ps?'ps':IN.dev,L=(fcOn()?FC_LB:IN_LB)[d];if(!L)return null;if(fcOn()&&k==='c'&&M&&M.ctl&&M.ctl.mode!=='att')return L[M.ctl.lock!=null?'rb':'lb'];return L[k]};
const padKeys=()=>{const pad=M&&M.el&&M.el.querySelector('.pad');if(pad)pad.querySelectorAll('.pbt button').forEach(b=>{const l=ctlLb(b.dataset.c);if(l)b.dataset.k=l;else delete b.dataset.k})};
/* show the controls of whatever you are using */
const IN_LB={key:{a:'J',b:'K',c:'L',p:'Esc'},gp:{a:'A',b:'B',c:'X',p:'☰'},ps:{a:'✕',b:'○',c:'□',p:'☰'}};
const pxHint=k=>{const g=IN.dev==='gp',a=IN.ps?'✕':'A';return k==='tear'?g?`Hold ${a} to tear it open`:matchMedia('(pointer:fine)').matches?'Drag across the top or press Enter':'Swipe across the top to tear it open':g?`Press ${a} to continue`:IN.dev==='key'?'Click or press Enter to continue':'Tap to continue'};
function inDev(d){IN.dev=d;nuHints();document.querySelectorAll('.pxhint[data-h]').forEach(e=>{e.textContent=pxHint(e.dataset.h)});if(!M||!M.el)return;const pad=M.el.querySelector('.pad');if(!pad)return;const L=IN_LB[d==='gp'&&IN.ps?'ps':d];M.el.dataset.dev=d;padKeys();const t=M.el.querySelector('[data-a=mpause]');if(t&&t.dataset.a==='mpause'){if(L)t.dataset.k=L.p;else delete t.dataset.k}
 M.hud=null;if(d==='key')hint('move','Move with <b class="kc">W A S D</b> or the arrow keys',1)}
/* pause and carry on with the same button */
function inPause(){if(!M||M.over)return;/* a sheet on top of it is closed first */if(shUp()){ACT.close();return}if(inPlay()){ACT.mpause();setTimeout(()=>{if(M&&M.paused&&!IN.nav)inNavStart()},420)}else if(M.paused&&M.pmode==='pause'&&M.el.querySelector('.htp')){inNavOff();ACT.htGo()}}
const IN_DIR={KeyW:[0,-1],ArrowUp:[0,-1],KeyS:[0,1],ArrowDown:[0,1],KeyA:[-1,0],ArrowLeft:[-1,0],KeyD:[1,0],ArrowRight:[1,0]},IN_BT={KeyJ:'a',KeyK:'b',KeyL:'c'};
function inKeyStick(){const C=M&&M.ctl;if(!C)return;let x=0,y=0;for(const k of IN.keys){if(IN.skk&&IN.skk.has(k))continue;const d=IN_DIR[k];if(d){x+=d[0];y+=d[1]}}x=Math.sign(x);y=Math.sign(y);const m=Math.hypot(x,y)||1;C.raw=[x/m,y/m];[C.jx,C.jy]=camStick(x/m,y/m)}
/* the picture has been turned while the thumb was down */const e2StickAgain=()=>{const C=M.ctl;if(C&&C.raw&&(C.jx||C.jy))[C.jx,C.jy]=camStick(...C.raw)};
const inType=t=>!!(t&&t.closest&&t.closest('input,textarea,select,[contenteditable=true]'));
function inKeyDown(e){if(e.code==='Escape'&&inType(e.target)&&!M){e.target.blur();return}if(e.ctrlKey||e.metaKey||e.altKey||inType(e.target))return;const c=e.code;if(c==='KeyV'&&!e.repeat&&inPlay()&&M.cr){ACT.camMode();return}
 if(c==='KeyF'&&!e.repeat&&fsCan()){e.preventDefault();ACT.fs();return}
 if(c==='Escape'){if(e.repeat)return;if(M){if(shUp()||inPlay()||M.paused&&M.pmode==='pause'){e.preventDefault();inPause()}}else inBack();return}
 if(inPlay()){const mv=IN_DIR[c],b=ctlBt(c);if(!mv&&!b){if(c==='Space'||c==='Enter'){e.preventDefault();if(!e.repeat&&M.e2&&(M.e2.rep||M.shot))ACT.rskip()}return}
  e.preventDefault();if(e.repeat)return;if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();if(IN.dev!=='key')inDev('key');IN.keys.add(c);
  if(mv&&skKeyOn()){(IN.skk||(IN.skk=new Set())).add(c);skKeys();return}
  if(mv)inKeyStick();else if(M.e2&&(M.e2.rep||M.shot)){if(b.length<2)ACT.rskip()}else ctlDown(b);return}
 if(M&&!M.paused&&!M.over&&!M.el.querySelector('.htp')&&(c==='Space'||c==='Enter'||c==='KeyJ')){e.preventDefault();if(!e.repeat)ACT.rskip();return}
 if((c==='KeyQ'||c==='KeyE')&&!e.repeat&&tabStep(c==='KeyQ'?-1:1)){e.preventDefault();return}
 if(c==='Enter'&&!e.repeat&&!M&&cur==='home'&&!(IN.nav&&IN.nav.isConnected)&&!document.querySelector('#ov>*,#tour,#gate,#md')&&(!document.activeElement||document.activeElement===document.body)){const b=document.querySelector(document.body.classList.contains('cron')?'#cr [data-a=crPlay]':'#view [data-prim]');if(b){e.preventDefault();b.click();return}}
 if(IN.tap&&(c==='Enter'||c==='Space')){e.preventDefault();if(!e.repeat)IN.tap();return}
 if(c.startsWith('Arrow')){const d=IN_DIR[c];if(d[1]&&!inList().length&&inScroll(d[1]*90)){e.preventDefault();return}if(inNavMove(d[0],d[1]))e.preventDefault()}
 else if(c==='Enter'&&IN.nav&&IN.nav.isConnected&&document.activeElement!==IN.nav){e.preventDefault();if(!e.repeat)IN.nav.click()}}
function inKeyUp(e){const c=e.code;if(!IN.keys.delete(c))return;if(IN.skk&&IN.skk.delete(c)){skKeys();return}if(ctlBt(c)==='c'&&IN.skk&&IN.skk.size){IN.skk.clear();skKeys();inKeyStick()}if(IN_DIR[c])inKeyStick();else ctlUp(ctlBt(c))}
/* with Skill held down the direction keys draw the trick, as the right stick does: he goes on the way he ran */
const skKeyOn=()=>{const C=M&&M.ctl;return!!(C&&C.mode==='att'&&[...IN.keys].some(k=>ctlBt(k)==='c'))};
function skKeys(){const C=M&&M.ctl;if(!C)return;let x=0,y=0;for(const k of IN.skk){const d=IN_DIR[k];x+=d[0];y+=d[1]}C.skD=null;C.rsK=x||y?[x/Math.hypot(x,y),y/Math.hypot(x,y)]:null;skRead(C,...(C.rsK||[0,0]),inNow(),{})}
function inRelease(){IN.keys.clear();if(IN.skk)IN.skk.clear();if(M&&M.ctl){M.ctl.jx=M.ctl.jy=0;M.ctl.charge=null;M.ctl.skD=null;M.ctl.hd=null}}
/* menus without a mouse: move a frame between the things you can press, nearest in that direction */
const inSeen=el=>{const r=el.getBoundingClientRect();if(r.width<8||r.height<8||el.disabled)return null;const x=r.left+r.width/2,y=r.top+r.height/2;if(x<0||y<0||x>innerWidth||y>innerHeight)return null;const t=document.elementFromPoint(x,y);return t&&(t===el||el.contains(t))?{el,x,y,r}:null};
const inList=()=>[...document.querySelectorAll('button,a[href],input,[data-a]')].filter(e=>!e.matches('.stage,.joyz')).map(inSeen).filter(Boolean);
function inFocus(el){if(IN.nav&&IN.nav!==el)IN.nav.classList.remove('gpn');IN.nav=el;if(!el){IN.navP=null;if(IN.fr)IN.fr.style.display='none';return}IN.navP=null;el.scrollIntoView&&el.scrollIntoView({block:'nearest',inline:'nearest'});if(!IN.fr){IN.fr=document.createElement('div');IN.fr.id='gpf';document.body.append(IN.fr)}if(!IN.frR)IN.frR=requestAnimationFrame(inFrame)}
/* the frame sits on top of the page, so slanted buttons don't clip it, and finds its place again when a panel is redrawn */
function inFrame(){IN.frR=0;if(!IN.nav||inPlay()){if(IN.nav)inFocus(null);return}
 if(!IN.nav.isConnected){const o=IN.navP;if(!o)return inFocus(null);const L=inList(),same=L.filter(x=>x.el.dataset.a===o.a&&(x.el.dataset.v||'')===o.v),C=same.length?same:L,b=C.reduce((m,x)=>{const d=Math.hypot(x.x-o.x,x.y-o.y);return!m||d<m.d?{d,x}:m},null);if(b)IN.nav=b.x.el;else if((IN.lost=(IN.lost||0)+1)>40){IN.lost=0;return inFocus(null)}}
 else IN.lost=0;
 if(IN.nav.isConnected){const r=IN.nav.getBoundingClientRect(),st=IN.fr.style;IN.navP={x:r.left+r.width/2,y:r.top+r.height/2,a:IN.nav.dataset.a,v:IN.nav.dataset.v||''};/* a slanted side marks itself, a square frame would lie across the picture */const own=IN.nav.matches('.mdo')||IN.nav.matches('.tkband');if(own)IN.nav.classList.add('gpn');st.display=r.width&&!own&&/* something was opened on top of it */(IN.nav.closest('#ov')||!document.querySelector('#ov>*:not(.bye)'))?'block':'none';st.transform=`translate(${r.left-4}px,${r.top-4}px)`;st.width=r.width+8+'px';st.height=r.height+8+'px'}
 IN.frR=requestAnimationFrame(inFrame)}
/* what can be scrolled in the middle of the screen, the innermost first */
function inScroll(d){let e=document.elementFromPoint(innerWidth/2,innerHeight/2);for(;e;e=e.parentElement){if(e.scrollHeight>e.clientHeight+4&&(e===document.scrollingElement||/auto|scroll/.test(getComputedStyle(e).overflowY))){const t=e.scrollTop;e.scrollTop+=d;if(e.scrollTop!==t)return true}}return false}
function inNavOff(){inFocus(null)}
function inNavStart(){let L=inList();/* the buttons are further down than the screen reaches: bring them up */if(!L.length){const w=[...document.querySelectorAll('#ov button')].filter(e=>!e.disabled&&e.offsetParent).sort((a,b)=>b.matches('.btn')-a.matches('.btn'))[0];if(w){w.scrollIntoView({block:'nearest'});L=inList()}}const b=L.find(o=>o.el.matches('.btn.w'))||L.find(o=>o.el.matches('.btn'))||L.find(o=>!o.el.matches('.fsb'))||L[0];inFocus(b?b.el:null);return!!b}
function inNavMove(dx,dy){{const r=IN.nav;if(dx&&r&&r.type==='range'&&r.isConnected){r.value=+r.value+dx*(r.max-r.min)/20;r.dispatchEvent(new Event('input',{bubbles:true}));return true}}const cur=IN.nav&&IN.nav.isConnected?inSeen(IN.nav):null;if(!cur)return inNavStart();
 const find=()=>{const w=IN.nav.getBoundingClientRect(),c=inSeen(IN.nav)||{x:w.left+w.width/2,y:w.top+w.height/2,r:w};let best=null,bs=1e9;for(const o of inList()){if(o.el===IN.nav||IN.nav.contains(o.el)||o.el.contains(IN.nav))continue;const vx=o.x-c.x,vy=o.y-c.y,al=vx*dx+vy*dy;if(al<6)continue;const off=dx?Math.max(0,o.r.top-c.r.bottom,c.r.top-o.r.bottom):Math.max(0,o.r.left-c.r.right,c.r.left-o.r.right),sc=al+off*3+Math.abs(dx?vy:vx)*.35+(dy>0&&o.el.closest('.cr-n')?5e3:0);if(sc<bs){bs=sc;best=o}}return best};
 let b=find();if(dy){/* nothing further on screen, or a long jump: let the list scroll first */let p=IN.nav.parentElement;while(p&&!(p.scrollHeight>p.clientHeight+4&&/auto|scroll/.test(getComputedStyle(p).overflowY)))p=p.parentElement;if(p&&(!b||!p.contains(b.el))){for(let n=0;n<5;n++){const t=p.scrollTop;p.scrollTop+=dy*Math.min(240,p.clientHeight*.5);if(p.scrollTop===t)break;const q=find();if(q){b=q;if(p.contains(q.el))break}}}}
 if(b)inFocus(b.el);return true}
function inBack(){if(document.getElementById('dbe')&&!document.querySelector('#ov .sh:not(.bye)')){ACT.deBack();return true}const L=inList(),b=L.find(o=>/^(close|hqBack|lgBack|back|mclose)$/i.test(o.el.dataset.a||'')||/^(back|close)$/i.test(o.el.getAttribute('aria-label')||''));if(b){b.el.click();return true}if(!M&&document.body.classList.contains('cron')&&!document.querySelector('#ov>*,#md')){const c=document.querySelector('#cr [data-a=crBack],#cr .cr-h [data-a=mode]');if(c){c.click();return true}}/* most dialogs have no close button: the backdrop closes them */if(document.querySelector('#ov .sh:not(.bye)')){ACT.close();return true}return false}
/* gamepad: left stick or d-pad, A pass / tackle, B shoot / switch, X skill / slide, shoulder buttons switch, Start pauses */
function inPad(){let L=[];try{L=[...navigator.getGamepads()].filter(g=>g&&g.connected)}catch(e){return null}if(!L.length)return null;const act=L.find(g=>g.buttons.some(b=>b.pressed)||Math.hypot(g.axes[0]||0,g.axes[1]||0)>.5);if(act)IN.gpi=act.index;return L.find(g=>g.index===IN.gpi)||L[0]}
function inPadStep(now){const g=inPad();if(!g){if(IN.gpOn){IN.gpOn=0;IN.gpb=[];if(IN.dev==='gp'){inRelease();inDev('touch');if(inPlay())inPause()}}return}
 IN.gpOn=1;IN.gp=g;const B=i=>{const b=g.buttons[i];return!!(b&&(b.pressed||b.value>.5))},was=IN.gpb,cur=g.buttons.map((b,i)=>B(i)),hit=i=>cur[i]&&!was[i],off=i=>!cur[i]&&was[i];IN.gpb=cur;
 let x=g.axes[0]||0,y=g.axes[1]||0,m=Math.hypot(x,y);if(m<.2)x=y=0;else{const k=Math.min(1,(m-.2)/.7)/m;x*=k;y*=k}
 const dx=(cur[15]?1:0)-(cur[14]?1:0),dy=(cur[13]?1:0)-(cur[12]?1:0);if(dx||dy){const k=Math.hypot(dx,dy);x=dx/k;y=dy/k}
 const any=cur.some((v,i)=>v&&!was[i])||x||y;if(any&&IN.dev!=='gp'){IN.ps=/054c|playstation|dualshock|dualsense|wireless controller/i.test(g.id)?1:0;inDev('gp')}
 if(IN.dev!=='gp')return;/* somebody else reads it for a while: the training ground */if(IN.own){IN.own(hit,x,y,g,now);return}if(hit(9)){inPause();return}if(hit(8)&&inPlay()&&M.cr){ACT.camMode();return}
 if(inPlay()){const C=M.ctl;C.raw=[x,y];[C.jx,C.jy]=camStick(x,y);if(M.e2&&(M.e2.rep||M.shot)){if(hit(0)||hit(1))ACT.rskip();return}
  if(fcOn()){FC_PAD.forEach((k,i)=>{if(hit(i))fcDown(k);if(off(i))fcUp(k)});fcStick(g.axes[2]||0,g.axes[3]||0,now);return}
  if(C.mode==='att')skRead(C,g.axes[2]||0,g.axes[3]||0,now,{});
  if(hit(0))inDown('a');if(hit(1))inDown('b');if(off(1))inUp('b');if(hit(2)||hit(3))inDown('c');if(off(2)||off(3))inUp('c');if((hit(4)||hit(5))&&C.mode==='def')inDown('b');return}
 if(M&&!M.paused&&!M.over&&!M.el.querySelector('.htp')){if(hit(0)||hit(1))ACT.rskip();return}
 const dt=Math.min(50,now-(IN.padT||now));IN.padT=now;
 if(IN.tear){/* the A that bought the pack does not tear it: it has to be pressed anew */if(hit(0))IN.tearA=1;if(!cur[0])IN.tearA=0;IN.tear.step(!!(cur[0]&&IN.tearA),Math.abs(x)>Math.abs(y)?x:0,dt);return}
 if(IN.tap&&(hit(0)||hit(1))){IN.tap();return}
 {const ry=g.axes[3]||0,list=Math.abs(y)>.5&&!inList().length;if(Math.abs(ry)>.25||list){inScroll((Math.abs(ry)>.25?ry:y)*dt*1.1);if(list)return}}
 /* menus: one step per push, repeats while held */
 const ax=Math.abs(x)>Math.abs(y)?Math.sign(x)*(Math.abs(x)>.5):0,ay=ax?0:Math.sign(y)*(Math.abs(y)>.5);
 if(ax||ay){if(!IN.navH||now>IN.navT){inNavMove(ax,ay);IN.navT=now+(IN.navH?130:380);IN.navH=1}}else IN.navH=0;
 if((hit(4)||hit(5))&&tabStep(hit(4)?-1:1))return;
 if(hit(0)){if(IN.nav&&IN.nav.isConnected&&inSeen(IN.nav))IN.nav.click();else inNavStart()}
 if(hit(1)&&!(M&&M.paused&&M.pmode==='pause'&&(inPause(),1)))inBack()}
function inPadLoop(now){IN.raf=0;try{inPadStep(now)}catch(e){}if(IN.gpOn)IN.raf=requestAnimationFrame(inPadLoop)}
const inPadStart=()=>{IN.gpOn=1;if(!IN.raf)IN.raf=requestAnimationFrame(inPadLoop)};
window.addEventListener('keydown',inKeyDown);window.addEventListener('keyup',inKeyUp);window.addEventListener('blur',inRelease);
window.addEventListener('gamepadconnected',inPadStart);window.addEventListener('pointerdown',()=>{if(IN.nav)inNavOff()},true);
