/* ---------- the 3D stage: the match engine's own stadium and players, wearing what you are designing ---------- */
let H3=null;
/* the engine draws whatever match M points at: borrow it for one call and hand it straight back */
const h3In=f=>{const m=M,kb=KB;M=H3.m;try{return f()}finally{M=m;KB=kb}};
const h3Off=()=>{const h=H3;H3=null;if(!h)return;cancelAnimationFrame(h.raf);try{const e=h.m.g3&&h.m.g3.gl.getExtension('WEBGL_lose_context');if(e)e.loseContext()}catch(e){}h.cv.remove()};
const h3Key=()=>{const d=HQ.d,s=d.st,k=d.kits.h;return JSON.stringify([s.seat,s.fans,s.tifo,s.tifo==='text'?s.tx:0,s.ad,s.tifo==='name'||s.ad!=='spons'?d.name:0,k.c1,k.tr,k.sl])},h3Gr=()=>HQ.d.st.gr+HQ.d.st.gt;
function h3Go(){const box=$('#view .ec-hs');if(!box||cur!=='hq'||!HQ||M)return;
 if(H3){if(H3.cv.parentElement!==box)box.prepend(H3.cv);h3Sync();return}
 if(H3===0||navigator.webdriver&&window.__no3d)return;
 const cv=document.createElement('canvas');cv.className='ec-h3';box.prepend(cv);
 const xi=S.squad.xi.filter((i,n)=>n>0&&i!=null&&P[i]),gk=S.squad.xi[0]!=null&&P[S.squad.xi[0]]?S.squad.xi[0]:xi[0],a=xi.includes(xi[9])?xi[9]:xi[0],b=xi.find(i=>i!==a)??a,d=HQ.d;
 const pl=(id,slot,x,yw,rk)=>({rk,side:0,slot,id,x:x/68,y:30/105,vx:0,vy:0,k:slot*2+x,ph:0,force:null,lk:P[id].look,spd:spdOf(P[id]),pose:null,pt:0,pd:1,dd:1,yw});
 H3={cv,spin:0,vs:0,cam:null,m:{hq:1,wx:'day',A:{name:d.name},B:{name:''},kits:[kitM(d.kits.h),kitM(d.kits.a)],st:d.st,pl:[pl(a,7,33.15,.3,5),pl(b,7,34.85,Math.PI-.3,0),pl(gk,0,34.85,-.3,3)],ball:{x:34/68,y:31.1/105,z:0},carrier:null,cam:{x:34,y:30,k:8},geo:{W:300,H:200,dpr:1},ctx:{canvas:document.createElement('canvas')},over:0,paused:0,flash:[],conf:[],dust:[],tag:null}};
 try{const g=h3In(()=>g3New(cv));if(!g)throw 0;g.t0-=5000}catch(e){h3Off();H3=0;setTimeout(()=>{H3=null},0);box.classList.add('no3d');hqDraw();return}
 H3.key=h3Key();H3.gr=h3Gr();box.classList.add('on3d');
 /* the phone took the picture away: show the flat drawings, and try the stage again a couple of times */
 cv.addEventListener('webglcontextlost',()=>{if(!H3||H3.cv!==cv)return;if(!document.hidden)g3SetLost(Math.min(2,g3Lost()+1));h3Off();box.classList.remove('on3d');box.classList.add('no3d');hqDraw();if(HQ&&(HQ.l3=(HQ.l3||0)+1)<3)g3Soon(600,()=>{if(!H3&&HQ&&cur==='hq'&&box.isConnected){box.classList.remove('no3d');h3Go()}})});
 const drag={x:null};cv.addEventListener('pointerdown',e=>{if(HQ&&HQ.tab==='kits'){drag.x=e.clientX;cv.setPointerCapture(e.pointerId)}});
 cv.addEventListener('pointermove',e=>{if(drag.x==null||!H3)return;const dx=(e.clientX-drag.x)*.012;drag.x=e.clientX;H3.spin+=dx;H3.vs=dx;H3.hot=performance.now()+1500});
 for(const n of['pointerup','pointercancel'])cv.addEventListener(n,()=>{drag.x=null});
 H3.drag=drag;h3Sync();const loop=now=>{if(!H3)return;if(cur!=='hq'||!HQ||M||!cv.isConnected)return h3Off();H3.raf=requestAnimationFrame(loop);if(document.hidden||now-(H3.last||0)<(now<(H3.hot||0)?14:30))return;h3Draw(now)};H3.raf=requestAnimationFrame(loop)}
/* after a change: new shirts at once, a new pitch or new stands only when something there changed */
function h3Sync(){if(!H3||!HQ)return;const d=HQ.d,m=H3.m,g=m.g3,pt=hqSub()==='col'?HQ.part:null;m.st=d.st;m.A.name=d.name;
 m.kits[0]=kitM(d.kits[HQ.kw]);m.pl[1].gone=pt==='gk'?1:0;m.pl[2].gone=pt==='gk'?0:1;m.crest=hqClub();m.bhide=HQ.tab!=='kits';
 for(const t of g.shirt.values())g.gl.deleteTexture(t);g.shirt.clear();for(const p of m.pl)p._c=p._k=null;H3.hot=performance.now()+1500;
 const k=h3Key(),gr=h3Gr();if(k===H3.key&&gr===H3.gr)return;clearTimeout(H3.tm);
 H3.tm=setTimeout(()=>{if(!H3||!HQ)return;const all=k!==H3.key;H3.key=k;H3.gr=gr;const kw=m.kits[0];m.kits[0]=kitM(HQ.d.kits.h);h3In(()=>{drawStatic();if(all)h3Scene(g);else{g.gl.deleteTexture(g.tGround);g.tGround=g3Tex(g.gl,m.bg,{aniso:16});etcGround(g,m.bg)}});m.kits[0]=kw;m.bg=null},all0(k)?90:0)}
const all0=k=>H3&&k!==H3.key;
/* build the stands again and give the old ones back to the graphics card */
function h3Scene(g){const gl=g.gl,old=g.res;g.res=[];const kinds=['Texture','Buffer','VertexArray'];for(const k of kinds)gl['create'+k]=function(){const o=Object.getPrototypeOf(gl)['create'+k].call(gl);g.res.push([k,o]);return o};
 const T=['tGround','tDet','tNrm'].map(k=>g[k]);try{g3Scene(g)}finally{for(const k of kinds)delete gl['create'+k]}
 for(const t of T)gl.deleteTexture(t);if(old)for(const[k,o]of old)gl['delete'+k](o)}
/* where the camera stands for each thing you can edit: eye, target, lens */
function h3Cam(asp){const t=HQ.tab,q=hqSub(),w=asp<1.500;
 if(t==='kits'){const z=w?1:.92;return q==='co'?[[34,2.250,30+4.300*z],[34,2.020,30],24]:[[34,1.750,30+(w?8:7)],[34,w?1.330:1.300,30],26]}
 if(t==='badge')return[[34,7,76],[34,9,0],38];
 return{gr:w?[[34,74,132],[34,0,50],38]:[[34,50,116],[34,0,52],40],tifo:[[34,8,33],[34,6.500,-10],w?52:40],ad:[[27,2.600,16],[42,1.100,-5],44],fans:[[52,9,50],[2,6,8],46],goal:HQ.last==='fl'?[[62.500,2.300,6.200],[67.600,1.350,0],36]:[[43.500,3.200,12],[33.600,1.250,-.5],w?48:42]}[q]}
function h3Draw(now){const m=H3.m,cv=H3.cv,r=cv.getBoundingClientRect(),dt=Math.min(60,now-(H3.last||now));H3.last=now;if(!r.width)return;m.geo.W=r.width;m.geo.H=r.height;m.geo.dpr=Math.min(2,window.devicePixelRatio||1);/* a small picture, but sharp */
 const T=h3Cam(r.width/r.height),C=H3.cam||(H3.cam={e:T[0].slice(),a:T[1].slice(),f:T[2]}),still=matchMotion.matches,f=still?1:1-Math.exp(-dt*.005);
 for(let i=0;i<3;i++){C.e[i]+=(T[0][i]-C.e[i])*f;C.a[i]+=(T[1][i]-C.a[i])*f}C.f+=(T[2]-C.f)*f;
 if(Math.abs(T[0][2]-C.e[2])+Math.abs(T[0][1]-C.e[1])>.05)H3.hot=now+200;
 if(H3.drag.x==null&&!still){H3.spin+=H3.vs;H3.vs*=.92;if(Math.abs(H3.vs)<.002)H3.vs=0}
 const sw=still||HQ.tab==='kits'?0:Math.sin(now*.00016)*(HQ.tab==='badge'?5:hqSub()==='gr'?7:1.200);
 m.cam.eye=[C.e[0]+sw,C.e[1],C.e[2]];m.cam.at=C.a;m.cam.fov=C.f;
 const base=[.32,Math.PI-.32,-.32];m.pl.forEach((p,i)=>{p.yw=base[i]+H3.spin;if(p.g3)p.g3.yaw=p.yw});
 h3In(()=>g3Frame(now))}
ACT.hqPart=v=>{HQ.part=v;hqRe()};
/* drawing the previews */
function hqCv(cv){const r=cv.getBoundingClientRect(),dp=Math.min(3,window.devicePixelRatio||1);cv.width=Math.max(1,Math.round(r.width*dp));cv.height=Math.max(1,Math.round(r.height*dp));const c=cv.getContext('2d');c.setTransform(dp,0,0,dp,0,0);return[c,r.width,r.height]}
function shirtDraw(c,k,cx,y0,sc,back,num){c.save();c.translate(cx,y0);c.scale(sc,sc);c.lineJoin='round';const OL='rgba(6,10,20,.55)';
 const sleeve=sd=>{c.beginPath();c.moveTo(sd*30,8);c.lineTo(sd*54,30);c.lineTo(sd*43,46);c.lineTo(sd*30,34);c.closePath();c.fillStyle=k.sl;c.fill();c.strokeStyle=OL;c.lineWidth=1.4;c.stroke();c.strokeStyle=k.tr;c.lineWidth=3.4;c.beginPath();c.moveTo(sd*52.4,32.6);c.lineTo(sd*44.6,43.6);c.stroke()};
 sleeve(-1);sleeve(1);
 const torso=()=>{c.beginPath();c.moveTo(-31,8);c.lineTo(-11,1);c.quadraticCurveTo(0,back?6:13,11,1);c.lineTo(31,8);c.lineTo(29,96);c.quadraticCurveTo(0,99,-29,96);c.closePath()};
 torso();c.fillStyle=k.c1;c.fill();torso();if(back)kitPat(c,kitM(k),31,0,-62,0,0,98);else kitPat(c,kitM(k),-31,0,62,0,0,98);
 torso();const g=c.createLinearGradient(-31,0,31,98);g.addColorStop(0,'rgba(255,255,255,.18)');g.addColorStop(.5,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(0,0,0,.22)');c.fillStyle=g;c.fill();c.strokeStyle=OL;c.lineWidth=1.4;c.stroke();
 c.fillStyle=k.tr;c.strokeStyle=k.tr;
 if(back){c.lineWidth=3;c.beginPath();c.moveTo(-11,2);c.quadraticCurveTo(0,7,11,2);c.stroke();c.font='900 34px Barlow Condensed,Arial Narrow,sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineWidth=3;c.strokeStyle=shd(k.nu,-.65);c.strokeText(num,0,46);c.fillStyle=k.nu;c.fillText(num,0,46)}
 else if(k.co==='crew'){c.lineWidth=3.4;c.beginPath();c.moveTo(-11,1.6);c.quadraticCurveTo(0,13.6,11,1.6);c.stroke()}
 else if(k.co==='polo'){c.beginPath();c.moveTo(-14,0);c.lineTo(-1,3);c.lineTo(-7,15);c.closePath();c.moveTo(14,0);c.lineTo(1,3);c.lineTo(7,15);c.closePath();c.fill();c.fillRect(-1.2,4,2.4,18);c.fillStyle=k.c1;c.beginPath();c.arc(0,10,1.1,0,7);c.arc(0,16,1.1,0,7);c.fill()}
 else{c.beginPath();c.moveTo(-11,1);c.lineTo(0,17);c.lineTo(11,1);c.lineTo(7.5,1);c.lineTo(0,11.5);c.lineTo(-7.5,1);c.closePath();c.fill()}
 c.restore()}
function kitDraw(c,k,cx,y0,sc,back,num){shirtDraw(c,k,cx,y0,sc,back,num);c.save();c.translate(cx,y0);c.scale(sc,sc);const OL='rgba(6,10,20,.55)';
 c.beginPath();c.moveTo(-28,102);c.lineTo(28,102);c.lineTo(31,128);c.lineTo(3,128);c.lineTo(0,120);c.lineTo(-3,128);c.lineTo(-31,128);c.closePath();c.fillStyle=k.sh;c.fill();c.strokeStyle=OL;c.lineWidth=1.4;c.stroke();
 for(const sd of[-1,1]){c.fillStyle=k.so;c.beginPath();c.rect(sd*17-7,136,14,34);c.fill();c.stroke();c.fillStyle=k.tr;c.fillRect(sd*17-7,138,14,4);c.fillStyle='#15171c';c.beginPath();c.ellipse(sd*17+sd*3,172,10,4.6,0,0,7);c.fill()}
 c.restore()}
function hqDraw(){if(!HQ)return;const d=HQ.d;
 const no3=$('#view .ec-hs.no3d'),kc=no3&&HQ.tab==='kits'&&$('#view .hqkit');if(kc){const[c,w,h]=hqCv(kc),k=d.kits[HQ.kw],sc=Math.min(h/182,w/250);kitDraw(c,k,w*.3,h*.02,sc,0,'');kitDraw(c,k,w*.7,h*.02,sc,1,'10')}
 document.querySelectorAll('#view canvas[data-kp]').forEach(cv=>{const[c,w,h]=hqCv(cv),k={...d.kits[HQ.kw],pat:cv.dataset.kp};shirtDraw(c,k,w/2,h*.08,h/112,0,'')});
 document.querySelectorAll('#view canvas[data-kc]').forEach(cv=>{const[c,w,h]=hqCv(cv),k={...d.kits[HQ.kw],co:cv.dataset.kc,pat:'plain'};c.save();c.beginPath();c.rect(0,0,w,h);c.clip();shirtDraw(c,k,w/2,h*.1,h/38,0,'');c.restore()});
 document.querySelectorAll('#view canvas[data-gr]').forEach(cv=>{const[c,w,h]=hqCv(cv),[ga,gb]=ST_GT[d.st.gt]||ST_GT.classic,g=cv.dataset.gr;c.fillStyle=gb;c.fillRect(0,0,w,h);c.fillStyle=ga;
  if(g==='stripes'||g==='wide'){const n=g==='wide'?3:6;for(let i=0;i<n;i++)if(i%2===0)c.fillRect(0,i*h/n,w,h/n)}else if(g==='checks'){for(let i=0;i<6;i++)for(let j=0;j<6;j++)if((i+j)%2===0)c.fillRect(j*w/6,i*h/6,w/6+.5,h/6+.5)}
  else if(g==='diagonal'){c.save();c.translate(w/2,h/2);c.rotate(Math.PI/4);for(let i=-6;i<6;i+=2)c.fillRect(-w,i*h/8,2*w,h/8);c.restore()}else if(g==='circles'){for(let r=Math.max(w,h);r>0;r-=h/8){c.fillStyle=Math.round(r/(h/8))%2?ga:gb;c.beginPath();c.arc(w/2,h/2,r,0,7);c.fill()}}
  c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=1.2;c.strokeRect(w*.12,h*.1,w*.76,h*.8);c.beginPath();c.moveTo(w*.12,h/2);c.lineTo(w*.88,h/2);c.stroke();c.beginPath();c.arc(w/2,h/2,h*.14,0,7);c.stroke()});
 const sc=no3&&HQ.tab==='stadium'&&$('#view .hqst');if(sc){const[c,w,h]=hqCv(sc);stDraw(c,w,h,d.st,d.kits.h,d.name)}}
/* small top-down stadium for the preview: same colours and patterns as the match */
function stDraw(c,w,h,st,k,name){const m=Math.min(w/120,h/150),ox=(w-120*m)/2,oy=(h-150*m)/2;c.save();c.translate(ox,oy);c.scale(m,m);
 const rnd=mulberry(7),fc=st.fans==='club'?[k.c1,k.c1,k.c1,k.tr,k.sl,'#d9dde8']:[k.c1,k.tr,'#d9dde8','#2b3350','#c9ccd6','#e53950','#1e6bd6','#3a3f4f'];
 c.fillStyle=st.seat;c.fillRect(0,0,120,150);for(let y=2;y<150;y+=3.2)for(let x=1.5;x<120;x+=2.6){if(rnd()<.12)continue;c.fillStyle=fc[Math.floor(rnd()*fc.length)];c.fillRect(x,y,1.5,1.5)}
 if(st.tifo!=='off'){c.fillStyle=k.c1;c.fillRect(22,3,76,12);c.fillStyle=k.tr;for(let i=0;i<19;i++)if(i%2)c.fillRect(22+i*4,3,4,1.4),c.fillRect(22+i*4,13.6,4,1.4);const tx=(st.tifo==='text'?st.tx:name||'').toUpperCase().slice(0,18);let fs=8;c.font=`900 italic ${fs}px Barlow Condensed,Arial Narrow,sans-serif`;const mw=c.measureText(tx).width;if(mw>70)c.font=`900 italic ${fs*70/mw}px Barlow Condensed,Arial Narrow,sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(tx,60,9.4)}
 c.fillStyle='#262c38';c.fillRect(10,18,100,116);
 const ads=st.ad==='club'?[name]:st.ad==='mix'?['TEKKERS CLUB',name,'XI ENERGY',name,'VOLTA',name]:['TEKKERS CLUB','XI ENERGY','NORDLIGA','VOLTA','KICKR'],adc=[['#0b1234','#ffc83d'],['#a81d33','#fff'],['#1a4fa8','#fff'],['#e0a92a','#1a1203'],['#111','#36d6ff']];
 const brd=(x,y,bw,bh,i)=>{const t=ads[i%ads.length],own=t===name,[bg,fg]=own?(i%2?[k.tr,k.c1]:[k.c1,k.tr]):adc[i%adc.length];c.fillStyle=bg;c.fillRect(x,y,bw,bh)};
 for(let i=0;i<6;i++){brd(14+i*15.4,20,15,2,i);brd(14+i*15.4,130,15,2,i+3)}for(let i=0;i<7;i++){brd(11,24+i*15,2,14.6,i+1);brd(107,24+i*15,2,14.6,i+4)}
 const [ga,gb]=ST_GT[st.gt]||ST_GT.classic;c.save();c.beginPath();c.rect(15,24,90,104);c.clip();c.fillStyle=gb;c.fillRect(15,24,90,104);c.fillStyle=ga;
 const X=v=>20+v*80/68,Y=v=>28+v*96/105,sx=80/68,sy=96/105;
 if(st.gr==='stripes'||st.gr==='wide'){const hh=st.gr==='wide'?10.5:5.25;for(let i=-2;i<24;i++)if(i%2===0)c.fillRect(15,Y(i*hh),90,hh*sy)}
 else if(st.gr==='checks'){for(let i=-2;i<23;i++)for(let j=-1;j<9;j++)if((i+j)%2===0)c.fillRect(X(j*8.5),Y(i*5.25),8.5*sx+.2,5.25*sy+.2)}
 else if(st.gr==='diagonal'){c.translate(60,76);c.rotate(Math.PI/4);for(let i=-16;i<16;i+=2)c.fillRect(-90,i*5*sy,180,5*sy)}
 else if(st.gr==='circles'){for(let r=70;r>0;r-=6){c.fillStyle=(r/6|0)%2?ga:gb;c.beginPath();c.ellipse(X(34),Y(52.5),r*sx,r*sy,0,0,7);c.fill()}}
 c.restore();
 c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=.5;c.strokeRect(X(0),Y(0),68*sx,105*sy);c.beginPath();c.moveTo(X(0),Y(52.5));c.lineTo(X(68),Y(52.5));c.stroke();c.beginPath();c.ellipse(X(34),Y(52.5),9.15*sx,9.15*sy,0,0,7);c.stroke();
 for(const top of[1,0]){c.strokeRect(X(34-20.16),top?Y(0):Y(105-16.5),40.32*sx,16.5*sy);c.strokeRect(X(34-9.16),top?Y(0):Y(105-5.5),18.32*sx,5.5*sy);c.strokeStyle=st.net;c.lineWidth=1.2;c.strokeRect(X(34-3.66),top?Y(-2):Y(105),7.32*sx,2*sy);c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=.5}
 for(const [fx,fy] of[[0,0],[68,0],[0,105],[68,105]]){c.fillStyle=st.fl;c.beginPath();c.moveTo(X(fx),Y(fy));c.lineTo(X(fx)+3.4,Y(fy)+1.2);c.lineTo(X(fx),Y(fy)+2.4);c.fill()}
 c.restore()}
document.addEventListener('input',e=>{const k=e.target.dataset.hq;if(!k||!HQ)return;if(k==='tx')HQ.d.st.tx=e.target.value;else HQ.d[k]=e.target.value;
 const o=$('#view .ec-hc');if(o)o.innerHTML=hqOver();const hv=$('#view .ec-hv');if(hv)hv.hidden=!hqDirty();const hh=$('#view .ec-hh');if(hh)hh.innerHTML=hqHead();hqDraw();h3Sync()});
