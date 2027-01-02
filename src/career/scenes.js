/* ---------- scenes: the match engine's own ground, a few men, a camera and a clock ----------
   Nothing is filmed. Whoever plays for the club stands there, in its shirt, in its own ground and in front of its own crowd. A phone that cannot show it gets the picture
   it had before */
let SC=null;
const scIn=f=>{const o=M,kb=KB;M=SC.m;try{return f()}finally{M=o;KB=kb}};
function scOff(){const h=SC;SC=null;if(!h)return;cancelAnimationFrame(h.raf);try{const e=h.m.g3&&h.m.g3.gl.getExtension('WEBGL_lose_context');if(e)e.loseContext()}catch(e){}h.cv.remove();unload()}
const kit0=c=>({body:c.c1,pc:c.c2,pat:c.pat||'plain',sl:c.c1,trim:c.c2,shorts:lum(c.c1)>.6?c.c2:c.c1,sock:c.c1,gk:'#f0b429',co:'crew',num:c.c2});
function scOn(box,o){if(M||!box||navigator.webdriver&&window.__no3d||matchMotion.matches)return false;stOff();scOff();let no=0;try{no=+localStorage.getItem('tekkers-scene')||0}catch(e){}if(no>1)return false;
 const nt=o.k>=NT0,c=clubObj(o.k),cv=document.createElement('canvas');cv.className='sc-cv';box.prepend(cv);if(o.wall)box.classList.add('wall');unload();plen=P.length;for(const i of o.men){P[PB+ +i]=toP(i,o.k);loaded.push(PB+ +i)}
 const pl=o.men.map((i,n)=>({rk:n%5,side:0,slot:P[PB+ +i].pos==='GK'?0:n+1,id:PB+ +i,x:.5,y:.25,vx:0,vy:0,k:n*2.3+.4,ph:0,force:null,lk:P[PB+ +i].look,spd:1e-4,pose:null,pt:0,pd:1,dd:1,yw:0}));
 SC={cv,box,t:0,o,men:pl,m:{hq:1,sce:1,wall:o.wall||null,bhide:1,wx:o.wx||'day',tod:o.tod||'day',A:c,B:{name:''},crest:c,kits:[kit0(c),kit0(c)],st:{...GRS[(o.k*7+C.seed)%GRS.length],seat:c.c1,fl:c.c2,net:'#ffffff',tifo:'name',ad:'mix',fans:'club',ar:nt?{lv:0,sd:(o.k*13)%60}:arFor(o.k),environment:nt?{}:envFor(o.k)},pl,ball:{x:.5,y:.3,z:.3},carrier:null,cam:{x:34,y:30,k:8},geo:{W:300,H:300,dpr:1},ctx:{canvas:document.createElement('canvas')},over:0,paused:0,flash:[],conf:[],dust:[],tag:null}};
 const S0=SC,h0=S0;try{const g=scIn(()=>g3New(cv));if(!g)throw 0;g.t0-=5000}catch(e){scOff();return false}
 S0.m.cr={id:PB+C.me};o.init(S0);
 cv.addEventListener('webglcontextlost',()=>{if(SC!==S0)return;if(!document.hidden)try{localStorage.setItem('tekkers-scene',(+localStorage.getItem('tekkers-scene')||0)+1)}catch(e){}scOff();if(box.isConnected)o.fail(box)});
 let last=0,ok=0;const loop=now=>{if(SC!==S0)return;if(!cv.isConnected||M)return scOff();S0.raf=requestAnimationFrame(loop);if(document.hidden||now-last<15)return;const dt=Math.min(50,now-(last||now));last=now;
  /* the first pictures are drawn unseen: hair and faces are still on their way in */const g=S0.m.g3,rdy=rbReady(g,h0.men)||ok>600;ok++;if(!S0.go&&rdy&&ok>12){S0.go=1;box.classList.add('on')}if(S0.go)S0.t+=dt;scStep(S0,now,dt)};S0.raf=requestAnimationFrame(loop);return true}
function scStep(h,now,dt){const r=h.cv.getBoundingClientRect();if(!r.width)return;const m=h.m;m.geo.W=r.width;m.geo.H=r.height;m.geo.dpr=Math.min(r.width*r.height>26e4?2:3,window.devicePixelRatio||1);for(const p of h.men)if(p.pose){p.pt+=dt;if(p.pt>=p.pd)p.pose=null}h.o.step(h,h.t,dt,r.width/r.height);for(const p of h.men){p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.g3)p.g3.yaw=p.yw}scIn(()=>g3Frame(now));for(const p of h.men)if(p.g3)p.g3.action=p.pose}
const scE=u=>{u=cl(u,0,1);return u*u*(3-2*u)},scM=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u),scCam=(m,e,a,f)=>{m.cam.eye=e;m.cam.at=a;m.cam.fov=f};
/* the picture everybody knows: in front of the sponsors' board, in the club's training top, with the shirt in his hands and the photographers in front of him */
const kitTr=c=>{const far=h=>{const a=g3Hex(h),b=g3Hex(c.c1);return Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])>.42},b=[c.c2,'#2b3a63','#8b94a6'].find(h=>far(h)&&lum(h)>.10&&lum(h)<.62)||'#8b94a6',t=lum(c.c1)<.08&&lum(b)<.3?'#ffffff':c.c1;return{body:b,pc:t,pat:'plain',sl:b,trim:t,shorts:'#171b26',sock:b,gk:b,co:'crew',num:t,ns:1}};
const SIGNW={x:34,y:1.5,z:28.75,lt:{sun:[-.42,.60,.86],sc:[.98,.95,.91],sky:[.40,.42,.47],gnd:[.22,.22,.25],fog:'#0c0f16',fd:0,ex:1.02,clr:[.02,.025,.04]}},CUPAT=[[0,.12],[-.80,-.30],[.82,-.34],[-1.52,-.02],[1.56,-.06],[-.40,-1.06],[.44,-1.10],[-1.20,-1.00],[1.26,-1.04],[-2.16,-.58],[2.20,-.62]];
/* a scene from the studio, on one of these two stages: the men in the order they come */
const scPlay=(h,S,t,ar,cup)=>{const u=t/1000,m=h.m,c=SCN.evalCam(S,u),A=[];if(c){scCam(m,c.e,c.a,c.v);m.cam.dof=c.b?{d:c.f,k:c.b}:null}const eye=m.cam.eye||[34,2,34];S.men.forEach((q,i)=>{const p=h.men[i];if(!p)return;const z=SCN.at(q.path,Math.min(u,S.len));if(u>=S.len)z.vx=z.vz=0;p.x=z.x/68;p.y=z.z/105;p.vx=z.vx/68000;p.vy=z.vz/105000;A[i]=SCN.pose(p,q,u,z,eye,null,S.len,h.men)});SCN.props(m,h.men,A,u,cup);const f=S.fx.find(x=>x.k==='crowd'&&u>=x.t&&u<x.t+x.s);if(f)m.flashT=performance.now()+200;return A};
const scSign=()=>({k:C.my,men:[C.me],wall:SIGNW,sc:SCN.get('sign'),
 init(h){const p=h.men[0],m=h.m;m.kits=[kitX(m.crest,'h'),kitTr(m.crest)];p.side=1;p.x=34/68;p.y=30/105;p.yw=0;p.mood='happy';p.cl='hold';m.hold={p,sw:0,h:null,wd:.232,dn:.19,fw:.27};h.lt=m.wall.lt},
 step(h,t,dt,ar){const p=h.men[0],m=h.m,g=m.g3,tall=ar<1;if(g&&g.rbErr){if(!h.bad){h.bad=1;setTimeout(()=>{if(SC===h){scOff();h.o.fail(h.box)}},0)}return}
  /* somebody takes a picture now and then: the light jumps a little and dies away */if(t>(h.fl||900)){h.fl=t+1700+Math.random()*2600;h.ft=t;try{noise(.03,{vol:.05,fq:3600,q:.8,att:.002});noise(.04,{vol:.035,fq:2300,q:.8,at:.07,att:.002})}catch(e){}}
  if(g&&g.W){const f=h.ft==null?0:.30*Math.exp(-(t-h.ft)/130);if(f>.004||h.lit){h.lit=f>.004;g.W={...g.W,sc:h.lt.sc.map(v=>v*(1+f))}}}
  if(h.o.sc&&h.o.sc.cams.length){scPlay(h,h.o.sc,t,ar);const e=m.cam.eye;m.ball.x=e[0]/68;m.ball.y=e[2]/105;m.ball.z=(e[1]-.2)/3.2;return}
  m.hold.sw=Math.sin(t*.0013)*.004;const u=scE(t/7000),sx=tall?0:-.52/* on a wide screen he stands to the right and his name to the left */,x=34+sx*.55+Math.sin(t*.00021)*.05,d=(tall?4.25:3.42)-.22*u,e=[x,1.80,30+d];/* he looks into the lens */m.ball.x=e[0]/68;m.ball.y=e[2]/105;m.ball.z=(e[1]-.2)/3.2;scCam(m,e,[34+sx,tall?1.50:1.69,30],tall?34:30)},
 fail(b){b.classList.add('no')}});
/* the cup: in his hands, his face, and then it goes up and everything goes off. U: when, in ms */
const CUPU=2850;
const scCup=q=>{const nt=q.k==='gold',n=meP().n,k=nt?NT0+n:C.my,X=(nt?ntXI(n):pickXI(C.my)).filter(i=>i!=null&&i!==C.me);const men=[C.me,...X.slice().sort((a,b)=>(C.fr&&C.fr[b]?C.fr[b][0]:0)-(C.fr&&C.fr[a]?C.fr[a][0]:0)).slice(0,10)];
 return{k,men,wx:'night',tod:'night',sc:SCN.get('cup'),
 init(h){/* he is in the middle; five close to him and the rest behind, everybody turned a little towards the cup */const m=h.m,c=m.crest;m.flP=[[31.0,.3,17.5],[37.0,.3,17.5],[29.6,.3,14.5],[38.4,.3,14.5]];h.men.sort((a,b)=>(a.slot===0?1:0)-(b.slot===0?1:0)||(a.id===m.cr.id?-1:b.id===m.cr.id?1:0));h.men.forEach((p,i)=>{const[x,z]=CUPAT[i];p.x=(34+x)/68;p.y=(24+z)/105;p.yw=p.b=Math.atan2(-x*.36,1.6);p.face=1;p.scn=1;if(p.g3)p.g3.yaw=p.yw});
  /* those at the sides have an arm round the next man while they wait */const T=[[3,1,'sideR'],[4,2,'sideL'],[9,3,'sideR'],[10,4,'sideL'],[5,1,'back'],[6,2,'back']];for(const[a,b,w]of T)if(h.men[a]&&h.men[b])h.men[a].ho={q:h.men[b],k:w,w:1,l:.04};
  h.men[0].lift=0;setPose(h.men[0],'trophy',1e9);m.tro={p:h.men[0],c:nt||q.k==='cup'||q.n===0?'gold':q.n===1?'silver':'bronze',s:q.k==='cup'?1.15:1.3};m.tro0=m.tro;h.cf=[c.c1,c.c2,'#f5c542','#ffffff']},
 step(h,t,dt,ar){const m=h.m;
  if(h.o.sc&&h.o.sc.cams.length){const A=scPlay(h,h.o.sc,t,ar,{c:m.tro0.c,s:m.tro0.s});if(!h.a&&A.some(a=>a&&a.k==='cup')){h.a=1;m.flare=3;h.box.classList.add('boom');try{SFX.roar();vib([40,60,90])}catch(e){}}if(h.a)m.flashT=performance.now()+900;return}
  const U=CUPU,p0=h.men[0];/* down for a moment, and then up */p0.lift=t<U?0:cl((t-U)/330,0,1);p0.tip=0;p0.face=t>U-900?2:1;
  h.men.forEach((p,i)=>{if(!i)return;const o=p.ho,w=o?t<U-250?1:cl((U+150+i*25-t)/400,0,1):0;p.tc=w>.01?{...o,w}:null;if(t<U-900)p.face=1;else p.face=2;
   if(t<U-900)return;/* they bend their knees and wait for it */if(!h.r&&i%2&&!o)setPose(p,'clap',1500,1)});if(t>U-900)h.r=1;
  if(t>U&&!h.a){h.a=1;h.a0=t;m.flare=3;h.box.classList.add('boom');h.men.forEach((p,i)=>{if(i){setPose(p,'cheer',2500+i*170,[3,2,1][i%3]);if(p.g3)p.g3.chT=0}});try{SFX.roar();vib([40,60,90])}catch(e){}}
  if(h.a){m.flashT=performance.now()+900;/* paper in the air, and a new load now and then */const u=(t-h.a0)/1000;m.conf3={t:u<14?u:(u-14)%12,x:34,z:24,c:h.cf,n:900,w:ar<1?.5:1};
   h.men.forEach((p,i)=>{if(!i)return;if(!p.pose&&t>(p.nx||0)){const L=[['cheer',2900,2],['fist',2100,1],['cheer',3300,3],['clap',2000,1]],q=L[(i*3+(p.n=(p.n||0)+1))%L.length];setPose(p,q[0],q[1],q[2]);if(p.g3)p.g3.chT=0;p.nx=t+q[1]+200+i*60}});
   /* now and then it comes down for a breath, and up again */const c=(t-U-9500)%7000;if(t>U+9500&&c<1500)p0.lift=1-scE(Math.min(c/420,(1500-c)/420))*.8}
  /* the films has its cuts; after them the camera goes slowly to and fro. On a tall screen it stands further away */const u=t/1000,c=SCN.evalCam(SCN.cupC,u),tall=ar<1,sw=u>11?Math.sin((u-11)*.22)*1.5:0;/* on a wide screen the words are to the left, and they to the right of them */if(!tall&&u>=6.45){c.e[0]-=1.5;c.a[0]-=1.5}scCam(m,[tall?c.a[0]+(c.e[0]+sw-c.a[0])*.4:c.e[0]+sw,c.e[1],c.e[2]],c.a,tall?c.v*(u>CUPU/1000?1.22:1.1):c.v);m.cam.dof=c.b?{d:Math.max(.9,c.f-(u<1.55?.28:0)),k:c.b}:null},
 fail(b){b.classList.add('no')}}};
