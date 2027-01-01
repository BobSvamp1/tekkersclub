/* ---------- broadcast camera: tilted perspective view that follows the ball ---------- */
let KB=16;const KY=1,PMG=24,GMG=10,CS=.8,CC=.6,CD=85,VZ=.95,CYF=.5;
function P2(x,y,z){if(M.g3&&M.g3.VP)return g3P(x,y,z);const G=M.geo,C=M.cam,dy=y*105-C.y,s=C.k*CD/Math.max(10,CD-dy*CC);return{X:G.W/2+(x*68-C.x)*s,Y:G.H*CYF+dy*CS*s-(z||0)*VZ*s,s}}
/* the ways to watch a match. E: how steep the camera looks down, z: how near, side: from the stand along the line, so that you attack to the right.
   Zoom and height can be moved a few steps from there. Kept on this device */
const CAMV=[['std','Classic','Behind your team',38,1,0],['near','Close','Nearer to the players',34,1.22,0],['far','High','More of the pitch',46,.80,0],['tv','Broadcast','Sideline with pass tracking',29,.93,1],['tvf','Sideline wide','Further away, more to see',33,.76,1],['top','Overview','Almost from above',64,.76,0]];
const VW=(()=>{let v={};try{v=JSON.parse(localStorage.getItem('tekkers-view')||'{}')||{}}catch(e){}const q=n=>Number.isFinite(n)?Math.max(-3,Math.min(3,Math.round(n))):0;return{v:CAMV.some(x=>x[0]===v.v)?v.v:'std',z:q(v.z),h:q(v.h)}})();
const vwSave=()=>{try{localStorage.setItem('tekkers-view',JSON.stringify(VW))}catch(e){}},vwOf=()=>CAMV.find(x=>x[0]===VW.v)||CAMV[0],vwE1=()=>vwOf()[3]+VW.h*3.2,/* the camera swings to a new height instead of jumping there */vwE=()=>M&&M.vwe!=null?M.vwe:vwE1(),vwZ=()=>vwOf()[4]*(1+VW.z*.08);
/* penalties are always seen from behind the ball */
const camSide=()=>{const E=M&&M.e2;return!!(E&&vwOf()[5]&&!M.hq&&!M.solo&&!M.rep&&!M.intro&&!M.preIntro&&!E.so&&!(E.dead&&E.dead.k==='pen')&&!(E.t-(E.penT??-9)<2.6))};
/* what the thumb means on the pitch: up is always up on the screen */
const camStick=(x,y)=>camSide()?[y,-x]:[x,y];
function matchLens(C,E,dt,active){
 const target=active&&E.pass?.live&&!E.pass.to?.gone?E.pass.to?.e:null;
 const b=E.ball;
 const range=target?Math.hypot(target.x-b.x,target.y-b.y):0;
 // Short exchanges and ricochets keep the lens steady.
 C.pull=lensPull(C.pull||0,dt,Math.hypot(b.vx,b.vy),range,active&&range>12&&!matchMotion.matches);
 return 1-C.pull*.4;
}
// Show more field along the touchline on a tall display. Keep the wide-screen crop.
function sideScale(G){return Math.min(G.W/(29+3*clamp((1-G.W/G.H)*2,0,1)),G.H/21)}
function camSideStep(G,C,b,dt,now){const E=M.e2,D=E.dead,me=M.ctl&&M.ctl.me,z=vwZ()*matchLens(C,E,dt,!D&&!M.carrier&&!M.rep&&!M.shot&&!camMe()&&VW.v==='tv'),mine=camMe(),cor=D&&D.k==='corner'?(M.corT=E.t,1):E.t-(M.corT??-9)<2.2&&!M.carrier&&!D,k=sideScale(G)*z*(cor?.86:M.zoomT&&now<M.zoomT?1.1:1);let x=b.x*68,y=b.y*105,run=null;if(D&&D.k==='goal'&&D.t>.8)run=D.scorer||null;if(run){x=run.x*68;y=run.y*105}
 const free=!M.carrier&&!D,s=M.carrier?M.carrier.side:M.carSide,g=1-Math.exp(-dt*.006);let lx=0,ly=0;
 if(!run){if(mine){const px=me.x*68,py=me.y*105;lx=clamp((x-px)*.3,-6,6);ly=clamp((y-py)*.3,-9,9);x=px;y=py}else{ly=VW.v==='tv'?(free?0:(s?1:-1)*1.15+clamp((M.carrier?.e?.vy||0)*.26,-2,2)):(s?1:-1)*3.5+(free?clamp(E.ball.vy*.15,-5,5):0);if(me&&M.ctl.lock!=null&&M.carrier!==me&&e2Free(D)){ly+=clamp((me.y*105-y)*.28,-9,9);lx=clamp((me.x*68-x)*.25,-6,6)}}}
 if(free&&!mine&&!run&&VW.v==='tv'){
  const dest=E.pass?.live&&!E.pass.to?.gone?E.pass.to?.e:null;
  lx+=passLook(E.ball.vx,dest?.x-E.ball.x,dest?4:1.2);
  const gap=dest?.y-E.ball.y;
  const long=dest?clamp((Math.abs(gap)-9)/12,0,1):0;
  ly+=passLook(E.ball.vy,gap,dest?6:1.6)+Math.sign(E.ball.vy)*long*5;
 }
 C.sx=(C.sx??lx)+(lx-(C.sx??lx))*g;C.sy=(C.sy??ly)+(ly-(C.sy??ly))*g;
 const hw=G.W/2/k,tx=34+(x+C.sx-34)*(cor?x>34?.62:.3:.74),ty=hw*2>118?52.5:cor?(y<52.5?hw*.4:105-hw*.4):clamp(y+C.sy,Math.min(52.5,hw-11),Math.max(52.5,116-hw)),f=1-Math.exp(-dt*.0034*Math.sqrt(M.speed||1));C.k+=(k-C.k)*(1-Math.exp(-dt*.004*(M.el.classList.contains('vwon')?2:1)));C.x+=(tx-C.x)*f;C.y+=(ty-C.y)*f;
 if(!run&&!mine){const mg=hw*.72;C.y=clamp(C.y,b.y*105-mg,b.y*105+mg)}}
/* follow the ball or follow you: the picture glides across when the camera changes its mind, also when it does so by itself at a dead ball */
function camStep(dt){const C=M.cam;if(!M.geo||!C)return;const o=C.of,cut=M.cutT,me=camMe(),sd=M.cSide;if(o){C.x-=o.x;C.y-=o.y}const x=C.x,y=C.y;camStep1(dt);
 /* a camera has weight: a pass sets it going, it does not throw it. Its speed follows what it wants a few hundredths of a second behind. Never after a cut, in a replay or
    when the ball would get near the edge of the picture */
 {const ok=M.e2&&!M.rep&&!M.km&&!M.intro&&!M.preIntro&&M.cutT===cut&&M.cSide===sd&&M.cMe===me&&dt>0&&dt<60&&Math.abs(C.x-x)+Math.abs(C.y-y)<4;
  if(!ok)C.v=null;else{const wx=(C.x-x)/dt,wy=(C.y-y)/dt,v=C.v||(C.v={x:wx,y:wy}),k=1-Math.exp(-dt*.009*Math.sqrt(M.speed||1));v.x+=(wx-v.x)*k;v.y+=(wy-v.y)*k;
   const X=x+v.x*dt,Y=y+v.y*dt,o=Math.max(Math.abs(M.ball.x*68-X)/(M.geo.W/2/C.k),(Math.abs(M.ball.y*105-Y)+M.ball.z*2)/(M.geo.H/2/C.k)),w=1-clamp((o-.4)/.25,0,1);C.x+=(X-C.x)*w;C.y+=(Y-C.y)*w}}
 if(M.cMe!==me){if(M.cMe!=null&&M.cutT===cut&&M.cSide===sd){const q=C.of||(C.of={x:0,y:0});q.x+=x-C.x;q.y+=y-C.y}M.cMe=me}
 const f=C.of;if(f){const k=M.cutT!==cut?0:Math.exp(-dt*.007);f.x*=k;f.y*=k;C.x+=f.x;C.y+=f.y;if(Math.abs(f.x)+Math.abs(f.y)<.02)C.of=null}
 /* seen from the side: whatever it glides from, the ball stays in the picture */if(M.cSide&&M.e2&&!M.e2.dead&&!M.rep){const m=M.geo.W/2/C.k*.95,y=M.ball.y*105;C.y=clamp(C.y,y-m,y+m)}}
function camStep1(dt){const G=M.geo,C=M.cam,now=performance.now();{const e=vwE1();M.vwe=M.vwe==null||M.cSide!==camSide()?e:Math.abs(e-M.vwe)<.02?e:M.vwe+(e-M.vwe)*(1-Math.exp(-dt*.007))}const zf=M.el&&M.el.classList.contains('vwon')?2:1;let b=M.ball;if(!G||!C)return;if(M.e2&&M.e2.dead&&M.e2.dead.k==='out'&&!M.rep)/* it does not follow the ball up into the stand */b={x:clamp(b.x,-.02,1.02),y:clamp(b.y,-.02,1.02),z:Math.min(b.z,1)};
 const kb=Math.min(G.W/27.5,G.H/36.5),kw=Math.min(G.W/88,G.H/118),e3=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
 /* the walk-out is shot like a broadcast: a wide establishing shot, a tracking shot along the line-up, then the match camera */
 if(M.preIntro||M.intro){let it=M.intro?M.intro.t:0;const E=M.introE||0;let x,y,k,sh;
  if(it<2500){const u=e3(it/2500);x=34;y=55-u*2.5;k=kw*(1+.22*u);sh=0}
  /* 3D: follow the two files across the pitch before the line-up shot */
  else if(it<2500+E){let n=0,sx=0;for(const p of M.pl){if(p.x*68>-8.5){sx+=p.x*68;n++}}x=clamp(n?sx/n+3:8,8,40);y=51.2;k=kb*1.08;sh=3}
  else if((it-=E)<7100){const u=e3((it-2500)/3200);x=CAMX0+u*(CAMX1-CAMX0);y=52.5;k=kb*1.3;sh=1}
  else{x=34;y=52.5;k=kb;sh=2}
  if(M.camShot!==sh){if(M.camShot!=null&&!M.shot)M.cutT=now;M.camShot=sh}C.x=x;C.y=y;C.k=k;return}
 {const v=camSide();if(M.cSide!==v){if(M.cSide!=null){M.cutT=now;C.x=v?34+(b.x*68-34)*.74:b.x*68;C.y=b.y*105;C.k=v?sideScale(G)*vwZ():kb;C.pull=0;C.leadX=C.leadY=0;C.sx=C.sy=null;M.corV=null;if(M.ctl)e2StickAgain()}M.cSide=v;M.el.classList.toggle('side',v)}if(v){camSideStep(G,C,b,dt,now);return}}
 const fw=(M.carrier?M.carrier.side:M.carSide)?1:-1;let tx=b.x*68,ty=b.y*105+(M.rep?0:fw*3)-b.z*2,kt=M.rep?kb*1.38:(M.zoomT&&now<M.zoomT)?kb*1.42:M.hlz?kb*1.14:kb;
 if(M.sp&&!M.rep){const S=M.sp;if(S.k==='corner'){const n=S.cx>.5?1:-1,ak=M.act&&M.act.k;tx=S.go?b.x*68:ak==='meet'?S.cx*68-n*12:34+n*7;ty=yOf(S.s,.9)*105;kt=kb*.92}else if(S.k==='pen'){tx=34;ty=yOf(S.s,.86)*105;kt=kb*1.05}else if(S.k==='fk'){tx=(b.x*68+34)/2;ty=(b.y*105+yOf(S.s,.97)*105)/2;kt=kb*.88}}
 /* a key moment: pull back so the man on the ball and everyone he can pick are in shot, above the choice panel */
 if(M.km&&!M.rep){const ps=[M.km.o,...M.km.opts.filter(x=>x.q).map(x=>x.q)];let x0=99,x1=-99,y0=199,y1=-99;for(const p of ps){x0=Math.min(x0,p.x*68);x1=Math.max(x1,p.x*68);y0=Math.min(y0,p.y*105);y1=Math.max(y1,p.y*105)}
  kt=Math.min(kb*1.1,G.W/(x1-x0+16),G.H*.62/((y1-y0+12)*CS));tx=(x0+x1)/2;ty=(y0+y1)/2+G.H*.09/(kt*CS)}
 /* Anticipate a free ball using current velocity. Replays use recorded positions only. */
 const live=M.e2&&!M.km&&!M.rep&&!M.sp&&!M.over;
 const speed=live?M.speed:1;
 if(live){
  if(M.ctl)kt*=1.1;
  const E=M.e2,free=!M.carrier&&!E.dead;
  const gain=1-Math.exp(-dt*.008*Math.sqrt(speed));
  const to=free&&E.pass?.live&&!E.pass.to?.gone?E.pass.to?.e:null;
  kt*=matchLens(C,E,dt,free&&!camMe()&&!M.shot&&VW.v==='std');
  const leadX=free?passLook(E.ball.vx,to?.x-E.ball.x,6):M.ctl?M.ctl.jx*2.5:0;
  const leadY=fw*(M.ctl&&M.carrier&&M.carrier.side===0?5.5:3)+(free?passLook(E.ball.vy,to?.y-E.ball.y,7):0);
  /* the career: lean towards the man you are, so that you see him more often */
  const mn=M.ctl&&(M.ctl.lock!=null||E.dead)&&M.ctl.me&&M.carrier!==M.ctl.me&&e2Free(E.dead)?M.ctl.me:null,mx=mn?clamp((mn.x*68-tx)*.3,-6,6):0,my=mn?clamp((mn.y*105-ty)*.25,-8,8):0;
  if(camMe()){/* you in the middle, leaning a little towards the ball. As far away as always */const p=M.ctl.me,px=p.x*68,py=p.y*105,lx=clamp((b.x*68-px)*.3,-5,5),ly=clamp((b.y*105-py)*.3,-9,9);C.leadX=(C.leadX??0)*(1-gain)+(lx+M.ctl.jx*1.5)*gain;C.leadY=(C.leadY??0)*(1-gain)+(ly+M.ctl.jy*1.5)*gain;tx=px+C.leadX;ty=py+C.leadY}
  else{C.leadX=(C.leadX??0)*(1-gain)+(leadX+mx)*gain;
  C.leadY=(C.leadY??0)*(1-gain)+(leadY+my)*gain;
  tx+=C.leadX;ty+=C.leadY-fw*3}
  kt*=1-(speed>=8?.23:speed>=4?.15:speed>=2?.06:0);
 }
 if(!live)C.pull=C.leadX=C.leadY=0;
 /* a goal: the ordinary camera goes with the scorer */
 let run=null;if(live){const D=M.e2.dead;if(D&&D.k==='goal'&&D.t>.8)run=D.scorer||M.pl.find(p=>p.pose==='cheer'||p.pose==='kneeslide');if(run){tx=run.x*68;ty=run.y*105-(G.H>G.W?1:0)}}
 /* corners: the same angle as always, first the man at the flag, then across to the box, where the camera waits for the ball */
 let cor=null;if(live){const E=M.e2,D=E.dead,cd=D&&D.k==='corner'&&(D.set||D.free);if(cd&&!M.corV){M.corV={x:D.x,g:D.y<52.5?0:105,tk:D.taker,t:E.t,cut:1}}const V=M.corV;
  if(V){if(cd)V.t=E.t;if(D&&D.k!=='corner'||E.t-V.t>2.6||E.own&&E.own!==V.tk||!D&&Math.abs(b.y*105-V.g)>24)M.corV=null;else{cor=V;const L=V.x<34;kt=kb;ty=V.g?88:10.5;tx=L?31.5:36.5;
    if(V.cut){V.cut=0;C.k=kb*vwZ();C.x=L?11:57;C.y=ty;V.t0=E.t}if(cd&&E.t-V.t0<.42)tx=L?11:57}}}else M.corV=null;
 if(!M.rep)kt*=vwZ();const f=1-Math.exp(-dt*(M.rep?.006:.0032*Math.sqrt(speed)));C.k+=(kt-C.k)*(1-Math.exp(-dt*.003*zf));const hw=G.W/2/C.k;
 const cx=cor?tx:hw*2>80?34:clamp(tx,hw-9,68-hw+9),/* a tall screen near your own goal: stop earlier, or the lower half is only the back of the stand */cy=clamp(ty,2,G.H>G.W*1.3?Math.min(103,105-.24*G.H/kb):103);C.x+=(cx-C.x)*f;C.y+=(cy-C.y)*f;
 if((live||M.rep)&&!M.km&&!cor&&!run&&!camMe()){
  const marginX=hw*.63,marginY=G.H*.29/C.k;
  const x=b.x*68,y=b.y*105-b.z*2;
  C.x=clamp(C.x,x-marginX,x+marginX);C.y=clamp(C.y,y-marginY,y+marginY);
 }
}
/* the career has two cameras: one goes with the ball, the other with you. The choice is remembered. Corners, penalties and kick-offs are always shown with the ball */
const e2Free=D=>!D||D.k==='out'&&D.nk!=='pen'||(D.k==='throw'||D.k==='gk'||D.k==='fk')&&D.taker!==(M.ctl&&M.ctl.me);
let CAMK=0;try{CAMK=localStorage.getItem('tekkers-cam')==='me'?1:0}catch(e){}
const camMe=()=>!!(CAMK&&M&&M.ctl&&M.ctl.lock!=null&&M.ctl.me&&!M.ctl.me.gone&&M.e2&&e2Free(M.e2.dead)&&!M.rep&&!M.over),camTxt=()=>CAMK?'Follow me':'Follow ball';
const camKeep=()=>{try{localStorage.setItem('tekkers-cam',CAMK?'me':'ball')}catch(e){}const b=M&&M.el&&M.el.querySelector&&M.el.querySelector('.camb');if(b)b.setAttribute('aria-label','Camera: '+camTxt())};
ACT.camMode=()=>{if(!M||!M.cr)return;CAMK=CAMK?0:1;camKeep()};
let CAMX0=13,CAMX1=44;
function softCut(x,X0,Y0,W,H,pattern){
 // Opposite passes lay the grass in opposite directions. Bake the response
 // to the fixed match light into the existing map, including the club's cut.
 const pitch=M.g3.pitch,light=M.g3.W,[sx,,sz]=light.sun,contrast=light.lamps?.32:light.wet?.44:1;
 const diagonal=pattern==='diagonal',round=pattern==='circles',check=pattern==='checks';
 /* what the stripes fade into where nobody tends them, in the colour of the season */const dull=[55,150,78].map((v,i)=>{const q=szn().grass;return v+(Math.round(g3Hex(q[0])[i]*255)-v)*(M.szn?q[1]:0)});
 const along=diagonal?(sx+sz)*Math.SQRT1_2:check?(sx-sz)*.7:sx;
 const k=6,w=81*k,h=118*k,a=document.createElement('canvas');a.width=w;a.height=h;const c=a.getContext('2d',{willReadFrequently:true});c.imageSmoothingEnabled=true;c.drawImage(x.canvas,X0,Y0,W,H,0,0,w,h);
 let S;try{S=c.getImageData(0,0,w,h)}catch(e){return}if(!S||!S.data)return;const D=c.createImageData(w,h),r=mulberry(41+(pitch?.seed||0)),L=new Float32Array(4096).map(()=>r()-.5);
 const n=(u,v)=>{const i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j,p=f*f*(3-2*f),q=g*g*(3-2*g),t=(a,b)=>L[(a&63)+(b&63)*64];return(t(i,j)*(1-p)+t(i+1,j)*p)*(1-q)+(t(i,j+1)*(1-p)+t(i+1,j+1)*p)*q};
 for(let y=0;y<h;y++)for(let X=0;X<w;X++){const dx=(n(X*.035,y*.09)*.5+n(X*.21,y*.33)*.5+(r()-.5)*.5),dy=(n(X*.03+20,y*.05)*.5+n(X*.19+9,y*.27)*.5+(r()-.5)*.5),sx=Math.max(0,Math.min(w-1,Math.round(X+dx))),sy=Math.max(0,Math.min(h-1,Math.round(y+dy))),i=(y*w+X)*4,j=(sy*w+sx)*4;const px=sx/k-6.5,pz=sy/k-6.5,cx=px-34,cz=pz-52.5;
  const bend=pitch?pitch.irregularity*(1.3*n(px*.105,pz*.08)+.4*n(px*.44,pz*.27)):0;
  let pass=Math.floor((pz+bend)/(pattern==='wide'?10.5:5.25)),dir=along;
  if(check)pass+=Math.floor(px/8.5);
  if(diagonal)pass=Math.floor((cz-cx)*Math.SQRT1_2/5);
  if(round){const radius=Math.hypot(cx,cz);pass=Math.ceil((radius-70)/6);dir=(light.sun[0]*cz-light.sun[2]*cx)/Math.max(3,radius)}
  const cut=pattern==='plain'?0:(pass&1?1:-1)*dir*contrast*.055;
  const patch=n(px*.18+11,pz*.23+5),tone=1+cut+.075*patch+.045*n(px*.76,pz*.82);
  if(pitch){
   // Blend broad drainage contours and smaller tufts into the existing diffuse map.
   const broad=n(px*.051+17,pz*.067+9),chop=n(px*.76,pz*.82);
   const v=pitch.variation,level=1+(broad*.24+patch*.19+chop*.1)*v;
   const band=(.16+.84*pitch.maintenance),lightness=1+cut*band+.035*patch;
   for(let channel=0;channel<3;channel++){
    const flat=dull[channel];
    const value=S.data[j+channel],base=value+(flat-value)*(1-band);
    D.data[i+channel]=base*level*lightness;
   }
   D.data[i+3]=255;continue;
  }
  D.data[i]=S.data[j]*(tone+.11*patch);D.data[i+1]=S.data[j+1]*tone;D.data[i+2]=S.data[j+2]*(tone-.10*patch);D.data[i+3]=255}
 c.putImageData(D,0,0);x.save();x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.filter='blur('+(KB*.07)+'px)';x.beginPath();x.rect(X0,Y0,W,H);x.clip();x.drawImage(a,X0,Y0,W,H);x.restore()}
