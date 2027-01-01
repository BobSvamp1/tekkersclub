/* ---------- the match HUD: what the buttons say, short instructions, your rating. It only reads the match, it never steers it ---------- */
const HI=(()=>{const i=(p,x='')=>`<svg class="hi" viewBox="0 0 24 24" aria-hidden="true"${x}>${p}</svg>`;return{
 pass:i('<circle cx="5.500" cy="17.500" r="2.500"/><path d="M9 14.500 18.500 6M12 5.500h7v7"/>'),shoot:i('<path d="M3 19V5h18v14"/><circle cx="12" cy="14" r="3"/>'),skill:i('<path d="M4 19c8 0 3-7 8-7s2-6 7-6M15.500 2.500 19.500 6l-4 3.500"/>'),
 tackle:i('<path d="M12 3 19 5.500v6c0 4.500-3 7.500-7 9.500-4-2-7-5-7-9.500v-6z"/>'),slide:i('<path d="M3 19.500h18M5 14.500l8.500-2L20 6M13 5.500 7.500 9"/>'),keeper:i('<path d="M7 11V6.500a1.500 1.500 0 0 1 3 0V10M10 9V4.500a1.500 1.500 0 0 1 3 0V10M13 9.500V6a1.500 1.500 0 0 1 3 0v8.500c0 3.500-2 6-5 6s-4.500-1.500-5.500-4L4 12.500c-.5-1.500 1.500-2.500 2.500-1L7 12.500"/>'),swap:i('<path d="M4 8h14M14 4l4 4-4 4M20 16H6M10 12l-4 4 4 4"/>'),press:i('<path d="M4 4l6 6M10 4.500V10H4.500M20 20l-6-6M14 19.500V14h5.500"/>'),
 cross:i('<path d="M4 19C5 9 11 5 19 9.500M20 4v6h-6"/>'),short:i('<circle cx="5.500" cy="12" r="2.500"/><path d="M10.500 12H20M16 8l4 4-4 4"/>'),through:i('<path d="M3 12h17M16 8l4 4-4 4M9.500 4v4M9.500 16v4"/>'),call:i('<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4.500 4.500 0 0 1 0 6M18.500 6a9 9 0 0 1 0 12"/>'),
 pause:i('<path d="M8.500 5v14M15.500 5v14"/>'),cam:i('<path d="M3 7h11v10H3zM14 11l7-4v10l-7-4z"/>'),full:i('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'),move:i('<path d="M8 4v16M4.500 7.500 8 4l3.500 3.500M16 20V4M12.500 16.500 16 20l3.500-3.500"/>'),x:i('<path d="M6 6l12 12M18 6 6 18"/>')}})();
/* an instruction is one line. It is shown until you have done the thing twice (n), at most four times, and never longer than it takes to read */
const lrn=(k,add)=>{/* what is tried on the training pitch is not something the player has learned */if(M&&M.lab)return[9,9];const T=lrn.t||(lrn.t={});let v=T[k];if(!v){try{v=(localStorage.getItem('tk_lrn_'+k)||'0,0').split(',').map(Number)}catch(e){v=[0,0]}T[k]=v}if(add){v[add===2?0:1]++;try{localStorage.setItem('tk_lrn_'+k,v.join())}catch(e){}}return v};
function hint(k,html,n=2){if(!M||!M.el)return;const st=M.el.querySelector('.stage');if(!st)return;const v=lrn(k);if(v[0]>=n||v[1]>=2*n)return;lrn(k,1);let h=st.querySelector('.hin');if(!h){h=document.createElement('div');h.className='hin';h.setAttribute('role','status');st.append(h)}h.innerHTML=html;h.dataset.h=k;void h.offsetWidth;h.classList.add('on');clearTimeout(M.hinT);M.hinT=setTimeout(()=>h.classList.remove('on'),6500)}
const hintOff=k=>{const h=M&&M.el&&M.el.querySelector('.hin');if(h&&(!k||h.dataset.h===k))h.classList.remove('on')};
const hbt=(c,n)=>{const l=ctlLb(c);return l?`<b class="kc">${l}</b> ${n}`:`<b>${n}</b>`};
/* which buttons do something right now, and what. [label, icon] for a, b and c */
function hudNow(){const r=hudStd();if(!fcOn())return r;const[sit,B]=r,C=M.ctl,D=M.e2&&M.e2.dead,t=v=>v&&v[0],X=['Cross','cross'],Y=['Through','through'],LO=['Lofted','cross'],O={a:B.a,b:0,c:0,x:0,y:0};
 if(t(B.a)==='Call')return[sit,{...O,x:['Lob','cross'],y:Y}];
 if(sit==='cor')return[sit,{...O,x:X}];
 if(t(B.a)==='Tackle')return[sit,{a:['Contain','press'],b:B.a,x:['Slide','slide'],y:C.lock!=null?0:['Keeper','keeper'],c:B.b}];
 if(t(B.b)==='Switch')return[sit,{...O,c:B.b}];
 if(D)return[sit,{...O,b:B.b,x:D.k==='gk'?['Long','cross']:D.k==='fk'&&B.a?LO:0}];
 if(t(B.b)==='Shoot')return[sit,{...O,b:B.b,x:X,y:Y,c:B.c}];return[sit,{...O,b:B.b,c:B.c}]}
function hudStd(){const E=M.e2,C=M.ctl;if(!E||!C||M.rep||M.shot||M.over)return['',{}];const D=E.dead,lk=C.lock!=null,T=k=>({a:0,b:0,c:0,...k});
 const mate={a:['Call','call'],b:['Through','through'],c:['Lob','cross']},SH=['Shoot','shoot'],PA=['Pass','pass'];
 if(D){const k=D.k;if(['goal','ht','ft','so','mom'].includes(k))return['',T()];const mine=D.s===0&&(!lk||!D.taker||D.taker.id===C.lock);
  if(k==='pen')return D.s===0?mine?['pen',T({b:SH})]:['',T()]:lk&&!(C.me&&C.me.slot===0)?['',T()]:['save',T()];
  if(k==='out')return['',T(D.s===0&&!lk?{a:['Go on','pass']}:{})];
  if(mine){if(k==='corner')return['cor',T({b:['Cross','cross'],a:['Short','short']})];if(k==='throw')return['thr',T({a:['Throw','cross']})];if(k==='gk')return[D.gkh?'gkh':'gk',T({a:D.gkh?['Throw out','cross']:PA})];if(k==='fk')return D.y<42?['fk',T({b:SH,a:PA})]:['fkp',T({a:PA})];return[k==='ko'?'ko':'',T({a:PA})]}
  if(D.s===0)return['',T(lk?mate:{})];return['',T(lk?{}:{b:['Switch','swap']})]}
 const m=C.mode;if(m==='mate')return['',T(mate)];if(m==='cor')return['',T({b:SH,a:PA})];if(m==='att')return['att',T({a:PA,b:SH,c:C.me&&C.me.slot===0?0:['Skill','skill']})];
 return['def',T({a:['Tackle','tackle'],b:lk?['Press','press']:['Switch','swap'],c:['Slide','slide']})]}
function hudSync(now){ctlFlags();skHold(now);if(!M.ctl||!M.el||M.paused)return;const[sit,B]=hudNow(),key=sit+'|'+'abcxy'.split('').map(k=>B[k]?B[k][0]:'').join('|');
 if(M.hud!==key){M.hud=key;const pad=M.el.querySelector('.pad');padKeys();if(pad)for(const k of'abcxy'){const b=pad.querySelector(`[data-c=${k}]`),v=B[k];if(!b)continue;b.classList.toggle('no',!v);if(v){b.querySelector('span').textContent=v[0];const o=b.querySelector('svg');if(b.dataset.ic!==v[1]){b.dataset.ic=v[1];o.outerHTML=HI[v[1]]}}}}
 const was=M.hudS||'';if(sit!==was){M.hudS=sit;/* taken: that one you know now */if(['cor','pen','fk','fkp','thr'].includes(was)&&!M.e2.dead){lrn(was,2);if(was==='cor')hint('meet',`${hbt('b','Shoot')} as the ball arrives`)}if(was)hintOff(was);
  const H={cor:()=>`Aim with the stick, then ${hbt(fcOn()?'x':'b','Cross')}`,pen:()=>`Aim with the stick, hold ${hbt('b','Shoot')} for height`,save:()=>'Hold left or right to dive. Let go to stay in the middle',fk:()=>`Aim with the stick, hold ${hbt('b','Shoot')} for power`,fkp:()=>`Aim with the stick, then ${hbt('a','Pass')}`,thr:()=>`Point at a team-mate, then ${hbt('a','Throw')}`}[sit];if(H)hint(sit,H());
  else if(sit==='att'&&!S.skh&&(M.hudA=(M.hudA||0)+1)>1)hint('skill',IN.dev==='gp'?'Right stick: flick to a side to feint, pull back to turn':IN.dev==='touch'?`${hbt('c','Skill')}: tap for a trick, or draw one with your thumb`:`${hbt('c','Skill')}: tap for a trick, hold to turn away`,1)}
 const C=M.ctl;if(sit==='save'&&Math.abs(C.jx)>.5&&!M.hudV){M.hudV=1;lrn('save',2)}if(sit!=='save')M.hudV=0;if(C.mode==='att'&&C.skD!=null&&!lrn('skill')[0]){lrn('skill',2);hintOff('skill')}if(M.e2&&M.e2.shot)hintOff('meet');if((C.jx||C.jy)&&IN.dev==='key'&&!lrn('move')[0]){lrn('move',2);setTimeout(()=>hintOff('move'),1500)}
 if(M.cr&&CR.rating&&now-(M.myT||0)>700){M.myT=now;const b=M.el.querySelector('.myr b'),v=CR.rating();if(b&&v!=null){const t=v.toFixed(1);if(b.textContent!==t){const o=+b.textContent;b.textContent=t;b.parentNode.dataset.t=rTone(+t);if(o){b.classList.remove('up','dn');void b.offsetWidth;b.classList.add(v>o?'up':'dn')}}}}}
/* k: f free kick, o offside, y yellow, r red; s: whose free kick it is; who: his place in M.pl, when a card is shown */
function note(k,s,t,line,ix=-1){lvEv('fk',k,s,t,line,ix);if(M.speed>=4||!M.el)return;const st=M.el.querySelector('#stg');if(!st)return;let n=st.querySelector('.nte');if(!n){n=document.createElement('div');n.className='nte';n.setAttribute('role','status');st.append(n)}
 const col=s?'--kbl':'--kal',crd=k==='y'||k==='r';n.style.setProperty('--nc',`var(${col})`);n.style.setProperty('--cc',k==='r'?'#e5383b':'#ffd21f');
 n.innerHTML=`${crd?'<i class="nk"></i>':'<i class="nk w"><svg viewBox="0 0 32 32" fill="none" stroke="#fff" stroke-width="2.4" stroke-linejoin="round"><path d="M3 11h16l10-3v7l-7 1.5"/><circle cx="12.5" cy="18.5" r="7.5"/><circle cx="12.5" cy="18.5" r="2.2"/></svg></i>'}<div><b>${esc(t)}</b><p>${esc(line).replace('. ','<br>')}</p></div>`;
 n.classList.remove('on');void n.offsetWidth;n.classList.add('on');clearTimeout(M.ntT);M.ntT=setTimeout(()=>n.classList.remove('on'),crd?3400:2400);if(crd)vib(35)}
const fkTo=s=>s?`Free kick to ${M.B.ab}`:'Your free kick';
function banner(t){lvEv('b',t);const b=M.el.querySelector('.ban');b.textContent=t;b.classList.remove('on');void b.offsetWidth;b.classList.add('on')}
/* p: the scorer, whose card is shown at the foot of the picture while he runs */
function golCard(p){if(!p||!P[p.id])return'';const q=M.T&&matchCard(p),c=p.side&&q&&q.evo&&q.club!=null&&q.nat!=null?q:P[p.id];try{return`<div class="gc">${card(c).replace('loading="lazy"','loading="eager"')}</div>`}catch(e){return''}}
function celebrate(s,name,p){if(p&&p.side!==s)p=null;const ix=p?M.pl.indexOf(p):-1;lvEv('g',s,name,ix);let n=0;if(p){const G=M.gcn||(M.gcn={});const k=p.side+'-'+p.id;n=G[k]=(G[k]||0)+1}
 const g=M.el.querySelector('.gol');g.innerHTML=`${golCard(p)}<div class="gt"><b>Goal</b><span>${esc(name)}<i>${M.min}'</i></span>${p&&s===0&&M.fst?`<em>${esc(M.fst)}</em>`:n===2?'<em>Second goal</em>':n===3?'<em>Hat-trick</em>':n>3?`<em>${n} goals</em>`:''}</div>`;g.className='gol on s'+s+(p?' wc':'');setTimeout(()=>{g.className='gol'},p?4000:2100);
 const st=M.el.querySelector('#stg');st.classList.remove('shk');void st.offsetWidth;st.classList.add('shk');vib(50);M.zoomT=performance.now()+1700;M.flashT=performance.now()+(M.big&&M.big.v>1?4600:1800);
 if(!M.geo)return;const q=P2(.5,s?1:0),cols=s?[M.kits[1].body,M.kits[1].trim,'#fff']:['#f5c542','#fff','#3ee08f','#0c9b5f'];
 for(let i=0;i<150;i++)M.conf.push({x:q.X,y:q.Y,vx:(R()-.5)*.7,vy:(s?-1:1)*(R()*.45+.05)-(R()*.25),c:pick(cols),r:2+R()*3,a:R()*6,va:(R()-.5)*.02,life:1800+R()*900})}
const ease=t=>t<.5?2*t*t:1-(-2*t+2)**2/2;
ACT.rskip=()=>{if(M&&M.e2&&M.e2.rep){M.repSkip=1;return}if(M&&M.e2&&M.e2.dead&&M.e2.dead.k==='mom'){if(M.e2.dead.t>.5)M.e2.dead.t=99;return}if(M&&M.e2&&M.e2.dead&&M.e2.dead.k==='goal'&&!M.on){/* a press left over from the shot must not skip it */if(M.e2.dead.sc){if(M.e2.dead.sc.t>.5)M.e2.dead.skip=1}else if(M.e2.dead.t>2.2)M.e2.dead.t=Math.max(M.e2.dead.t,CELT);return}if(!M||!M.act)return;if(M.act.k==='rep')M.act.t=M.act.d;if(M.act.k==='intro'){M.act.t=M.act.d;M.pl.forEach(p=>{const sl=FORM[p.f][p.slot];let x=sl.x/100,y=.5+sl.y/100*.46;if(p.side){x=1-x;y=1-y}p.x=x;p.y=y;p.vx=p.vy=0;p.force=null;p.walk=0;p.faceCam=0});M.setup=1;if(M.cam){M.cam.x=34;M.cam.y=52.5}}};
/* the whole pitch, small, at the bottom of a wide screen: where everybody is, turned the way you look at the match */
const RAD={v:(()=>{try{return localStorage.getItem('tekkers-radar')!=='0'}catch(e){return true}})()};
function radDraw(c,W,H){if(!RAD.v||!M.e2||!M.ctl||M.shot||M.intro||M.preIntro||M.rep||M.over||M.hq||IN.dev==='touch'||W<860||H<460||W<H||M.el.querySelector('.hin'))return;
 const C=M.cam;if(!C||!C.eye||!C.at)return;const dx=C.at[0]-C.eye[0],dz=C.at[2]-C.eye[2],w=Math.round(clamp(W*.125,132,210)),h=Math.round(w*68/105),x0=Math.round((W-w)/2),y0=H-h-14,sd=Math.abs(dx)>Math.abs(dz);
 /* along: towards the right of the picture. up: away from the camera */
 const P=(x,y)=>{let u,v;if(sd){u=dx<0?1-y:y;v=dx<0?x:1-x}else{u=dz<0?1-y:y;v=dz<0?x:1-x}return[x0+clamp(u,0,1)*w,y0+clamp(v,0,1)*h]};
 c.save();c.globalAlpha=.62;c.fillStyle='#0a1124';c.fillRect(x0-5,y0-5,w+10,h+10);c.globalAlpha=.34;c.strokeStyle='#fff';c.lineWidth=1;
 const bw=w*16.5/105,bh=h*40.3/68;c.strokeRect(x0+.5,y0+.5,w-1,h-1);c.beginPath();c.moveTo(x0+w/2,y0);c.lineTo(x0+w/2,y0+h);c.stroke();c.beginPath();c.arc(x0+w/2,y0+h/2,w*9.15/105,0,7);c.stroke();c.strokeRect(x0+.5,y0+(h-bh)/2,bw,bh);c.strokeRect(x0+w-bw-.5,y0+(h-bh)/2,bw,bh);
 c.globalAlpha=1;const me=M.ctl.me,R=w/62;for(const s of[1,0]){const k=M.kits[s],col=kitD(k.body,'#0a1124')<34?k.trim:k.body;for(const p of M.pl){if(p.side!==s||p.gone||p===me)continue;const[x,y]=P(p.x,p.y);c.fillStyle=p.slot?col:k.gk;c.strokeStyle='rgba(4,8,20,.8)';c.lineWidth=1;c.beginPath();if(s){c.rect(x-R*.85,y-R*.85,R*1.7,R*1.7)}else c.arc(x,y,R,0,7);c.fill();c.stroke()}}
 if(me&&!me.gone){const[x,y]=P(me.x,me.y);c.fillStyle='#ffd24a';c.strokeStyle='#0a1124';c.lineWidth=1.2;c.beginPath();c.arc(x,y,R*1.35,0,7);c.fill();c.stroke()}
 {const[x,y]=P(M.ball.x,M.ball.y);c.fillStyle='#fff';c.strokeStyle='#0a1124';c.lineWidth=1;c.beginPath();c.arc(x,y,R*.75,0,7);c.fill();c.stroke()}
 c.restore()}
function wxDraw(c,W,H){if(M.wx!=='rain'&&(M.wx!=='snow'||M.fall===0))return;const t=performance.now();c.save();
 /* three depths, one path each: far drops are short, faint and slow, near ones long and fast. A bigger window gets more of them */
 const k=clamp(W*H/3.3e5,.8,2.4),near=M.shot?1.5:1;
 if(M.wx==='rain')for(const[n,v,l,w,a]of[[90,.62,8,.8,.20],[60,1.0,16,1,.30],[16,1.7,34,1.5,.20]]){c.strokeStyle=`rgba(210,224,242,${a})`;c.lineWidth=w;c.beginPath();for(let i=0;i<n*k;i++){const q=H+l*2,y=(i*71.317+(i%7)*133.1+t*v)%q-l,x=(i*137.508+(i%5)*61.7-y*.2+t*.02)%W;c.moveTo(x<0?x+W:x,y);c.lineTo((x<0?x+W:x)-l*.2*near,y+l*near)}c.stroke()}
 else for(const[n,v,r,a]of[[70,.032,1,.75],[36,.055,1.7,.85],[8,.095,3.1,.42]]){c.fillStyle=`rgba(255,255,255,${a})`;c.beginPath();for(let i=0;i<n*k;i++){const x=((i*97.31+(i%6)*41.3+Math.sin(t*.0009+i*1.7)*16+t*v*.35)%(W+8))-4,y=((i*53.17+(i%4)*117+t*v)%(H+8))-4;c.moveTo(x+r*near,y);c.arc(x,y,r*near,0,7)}c.fill()}
 c.restore()}
document.addEventListener('visibilitychange',()=>{if(M)M.last=null});
/* nobody walks out before everybody is dressed. With a friend on the line the match has its own time and cannot wait */
function menOk(now){const g=M.g3;if(!g||g.rdy||M.on)return true;const stg=g.cv.parentElement;if(g.rbErr){/* this device would not draw them: once more from the start, then say so */G3WHY='men';g3Fail(g.rbErr.slice(0,120));g3SetLost(Math.min(2,g3Lost()+1));g3Free();M.bg=null;if(M.cam)M.cam.eye=null;if(!stg)return false;stg.classList.remove('g3v');M.menN=(M.menN||0)+1;if(M.menN<3)g3Start(stg,1);else g3Note(stg,2);return false}
 const L=[...M.pl.filter(p=>!p.gone),M.ref].filter(Boolean).map(p=>({p})),t=performance.now();do{rbPrep(g,L)}while(g.rb&&g.rb.C&&g.rb.todo.length&&performance.now()-t<22);const q=g.rb;if(q&&q.ok&&!q.mip){g.rdy=1;g3At('match');if(stg)g3Note(stg,0);return true}
 g.w0=g.w0||now;if(stg&&now-g.w0>700)g3Note(stg,q&&q.bad>4?3:1);return false}
/* does this device manage every picture on its fast screen? Judged over two seconds: if more than one in twelve comes late it goes back to an even every other, and stays there */
function g3Full(g,real){if(g.full===undefined)g.full=GFX.v==='high'||GFX.v!=='smooth'&&typeof matchMedia==='function'&&matchMedia('(hover:hover) and (pointer:fine)').matches?1:0;if(!g.full||g.ri<6.3)return false;
 if(!M.paused&&!document.hidden){g.fn=(g.fn||0)+1;if(real>g.ri*1.5)g.fl8=(g.fl8||0)+1;if(g.fn>=240){if((g.fl8||0)*12>g.fn)g.full=0;g.fn=g.fl8=0}}return!!g.full}
function loop(now){/* Gameplay Studio draws fewer pictures on purpose, to see what the match is like at 15 or 30 a second */if(M&&M.lab&&M.lab.skip&&M.lab.skip(now)){requestAnimationFrame(loop);return}if(M&&M.ctl&&(M.paused&&!M.km||!M.g3&&!M.on)){/* a shot being charged ends with the pause */e2CtlClr(M.ctl);e2CtlClr(M.ctl2)}if(M&&M.ctl&&M.el){const pd=M.el.querySelector('.pad');if(pd){const h=M.paused&&!M.km?'none':'';if(pd.style.display!==h)pd.style.display=h}}if(!M||M.dead||M.resultsShown)return;const real=Math.max(0,now-(M.last??now));M.last=now;
 if(document.hidden||(M.paused&&!M.km&&M.geo&&now-M.pauseDraw<200&&/* choosing a camera: the picture has to follow every step */!M.el.classList.contains('vwon'))){requestAnimationFrame(loop);return}
 M.pauseDraw=M.paused?now:undefined;
 if(!M.g3&&!M.on){requestAnimationFrame(loop);return}
 if(!menOk(now)){requestAnimationFrame(loop);return}
 const dt=Math.min(50,real);sbTick(now);
 if(M.e2&&M.e2.on)e2Tick(real,now);else if(!(M.hitT&&now<M.hitT))tick(dt,now);if(M.geo){camStep(dt);if(M.e2)e2Show(M.e2,1);hudSync(now);if(M.g3){const g=M.g3;/* 60 and 90 Hz get every picture. So does a computer with a screen of 120 or 144, and a phone that is set to High, for as long as it keeps up (g3Full). Otherwise every other */if(g.raf)g.ri=g.ri?g.ri*.9+Math.min(40,now-g.raf)*.1:now-g.raf;g.raf=now;if(!g.last||!(g.ri<9.6)||g3Full(g,real)||now-g.last>12.5){if(M.cr&&CR&&CR.shoot)CR.shoot(now);g3Frame(now)}}}
 if(!M.rep&&!M.paused&&M.live&&(!M.e2||M.speed<4)&&!M.on&&!(/* the goal is on tape: while they celebrate nothing more is recorded, or the attack would be gone before the replay */M.e2&&M.e2.dead&&M.e2.dead.k==='goal'&&now-(M.goalT||0)>950)){(M.rec=M.rec||[]).push({t:now,net:M.net?.t,b:[M.ball.x,M.ball.y,M.ball.z],c:M.carrier,p:M.pl.map(p=>[p.x,p.y,p.ph,p.pose,p.pt,p.pd,p.dd,p.vx,p.vy,p.kickTo,p.drive,p.cut,p.tap,p.bumpX,p.bumpY,p.pose&&p.g3&&p.g3.vp===p.pose&&p.g3.vpt<=p.pt+1?p.g3.vr:null,p.pose&&p.air?[p.air,p.ay,p.hc]:null,/* the boot and the ball: see Dribbling.mjs */p.look!=null||p.tap?[p.surf,p.tcx,p.tcy,p.tcn,p.tcs,p.look,p.dip]:null])});while(M.rec.length&&now-M.rec[0].t>6000)M.rec.shift()}if(M.e2)e2Show(M.e2,0);requestAnimationFrame(loop)}
