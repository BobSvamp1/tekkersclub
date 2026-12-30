/* What you see on top of the match: the camera, the layers that show what the engine believes, and moving men and ball about by hand. Everything is read from the match, nothing is changed in it */
import {dirOf} from './bench.js';
import {boots,gapTo,low,SIDE,FOOT,BALL} from './contact.js';
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),D=Math.PI/180;
export const LAYERS=[
 ['kropp','Spelarnas kroppar','#7fd3ff'],['boll','Bollens kollisionsyta','#ffffff'],['bana','Bollens beräknade bana','#ffc83d'],['spar','Bollens spår','#8d99b8'],
 ['rikt','Rörelseriktning','#5fd68a'],['mal','Målpositioner','#c79bff'],['roll','AI: uppgift och nästa steg','#ff9f5a'],['press','Markering och press','#ff7b6e'],
 ['pass','Passningsmål','#5fd68a'],['tack','Tacklingsräckvidd','#ff7b6e'],['ctl','Bollkontrollens räckvidd','#ffc83d'],['kon','Bollkontakt: fot, touch och stödfot','#ff5ad1'],['fot','Tacklingsmodellens fötter','#c98ab8'],
 ['anim','Animation','#dfe5f3'],['off','Offsidelinje','#dfe5f3']];
const COL=Object.fromEntries(LAYERS.map(l=>[l[0],l[2]])),ROLE={press:'pressar',press2:'pressar',cover:'täcker',mark:'markerar',wait:'väntar',chase:'jagar bollen',run:'löper i djupled',sup:'ger stöd',over:'överlappar',cov:'täcker upp',near:'mot främre stolpen',far:'mot bortre stolpen',cutback:'för snett bakåt',drop:'returyta',line:'på linjen',check:'möter bollen'};
export function makeView(G,B,on,hooks){
 const V={mode:'match',ed:0,cam:{a:[34,.9,60],y:0,p:.62,d:26,v:34},paths:null,sel:null};const M=()=>G.M,W=(x,h,y)=>G.g3W(x,h,y);
 V.start=()=>{const L=M().lab;L.draw=draw;L.eye=eye};
 V.set=m=>{V.mode=m;const L=M()&&M().lab;if(L)L.close=m==='near';if(m==='top')Object.assign(V.cam,{p:1.45,y:0,d:58,v:34});if(m==='free')Object.assign(V.cam,{p:.5,d:22,v:34})};
 let ft=0;
 function eye(now){if(V.mode!=='free'&&V.mode!=='top'&&!V.ed)return null;const c=V.cam,E=M().e2;if(!V.ed&&V.mode==='free'&&!V.panned){const k=1-Math.exp(-Math.min(100,now-ft)*.005),b=E.ball;c.a[0]+=(b.x-c.a[0])*k;c.a[2]+=(b.y-c.a[2])*k}ft=now;const q=Math.cos(c.p);return{e:[c.a[0]+Math.sin(c.y)*q*c.d,Math.max(.3,c.a[1]+Math.sin(c.p)*c.d),c.a[2]+Math.cos(c.y)*q*c.d],a:c.a,fov:c.v}}
 /* the stick means what the picture shows, also when the camera has been turned */
 V.stick=C=>{if((V.mode!=='free'&&V.mode!=='top')||!C||!C.raw)return;const[x,y]=C.raw,c=Math.cos(V.cam.y),s=Math.sin(V.cam.y);C.jx=x*c+y*s;C.jy=-x*s+y*c};
 /* ---------- drawing ---------- */
 function draw(c,rigs){const m=M(),E=m.e2,b=E.ball,L=m.lab;if(!m.g3)return;
  const ok=q=>q.w>.3,ln=(p,q,col,w=2,dash)=>{if(!ok(p)||!ok(q))return;c.strokeStyle=col;c.lineWidth=w;c.setLineDash(dash||[]);c.beginPath();c.moveTo(p.X,p.Y);c.lineTo(q.X,q.Y);c.stroke();c.setLineDash([])},
  poly=(P,col,w=2,dash,fill)=>{c.setLineDash(dash||[]);c.beginPath();let n=0;for(const p of P){if(!ok(p)){n=0;continue}n++?c.lineTo(p.X,p.Y):c.moveTo(p.X,p.Y)}if(fill){c.fillStyle=fill;c.fill()}c.strokeStyle=col;c.lineWidth=w;c.stroke();c.setLineDash([])},
  ring=(x,y,r,col,w=1.5,dash,h=.03,fill)=>{const P=[];for(let i=0;i<=24;i++){const a=i/24*6.2832;P.push(W(x+Math.sin(a)*r,h,y+Math.cos(a)*r))}poly(P,col,w,dash,fill)},
  arrow=(x0,y0,x1,y1,col,w=2)=>{const l=Math.hypot(x1-x0,y1-y0);if(l<.15)return;const ux=(x1-x0)/l,uy=(y1-y0)/l,h=Math.min(.35,l*.4),q=W(x1,.05,y1);ln(W(x0,.05,y0),q,col,w);ln(q,W(x1-ux*h-uy*h*.6,.05,y1-uy*h+ux*h*.6),col,w);ln(q,W(x1-ux*h+uy*h*.6,.05,y1-uy*h-ux*h*.6),col,w)},
  txt=(t,q,col='#fff',dy=0)=>{if(!ok(q))return;const w=c.measureText(t).width+8,y=q.Y+dy;c.fillStyle='rgba(6,10,20,.8)';c.fillRect(q.X-w/2,y-12,w,16);c.fillStyle=col;c.fillText(t,q.X,y)};
  c.save();c.font='600 12px system-ui,sans-serif';c.textAlign='center';c.textBaseline='alphabetic';c.lineJoin='round';
  if(L.cones)for(const[x,y]of L.cones){const q=W(x,0,y),t=W(x,.45,y),w=q.s*.16;if(!ok(q))continue;c.fillStyle='#ff7a1a';c.beginPath();c.moveTo(q.X-w,q.Y);c.lineTo(t.X,t.Y);c.lineTo(q.X+w,q.Y);c.closePath();c.fill()}
  const men=m.pl.filter(p=>!p.gone),o=E.own,near=p=>Math.hypot(p.e.x-b.x,p.e.y-b.y),T=G.GP;
  if(V.ed){edDraw(c,ring,arrow,txt,W);c.restore();return}
  if(V.paths)for(const p of V.paths){const P=[];for(let i=0;i<p.T.length;i+=12)P.push(W(p.T[i],p.T[i+2]+.06,p.T[i+1]));poly(P,p.col,2.5,p.dash)}
  if(on.spar){const P=[],t=B.trail;for(let i=0;i<t.length;i+=3)P.push(W(t[i],t[i+2]+.06,t[i+1]));poly(P,COL.spar,2)}
  if(on.bana&&!o){const F={tid:E.tid,ball:{...b}},P=[W(b.x,b.z+.06,b.y)];let top=0,dn=null;for(let i=0;i<150;i++){const z=F.ball.vz;G.e2Ball(F,1/60);top=Math.max(top,F.ball.z);if(!dn&&z<0&&F.ball.z<=0)dn=[F.ball.x,F.ball.y];if(i%4===3)P.push(W(F.ball.x,F.ball.z+.06,F.ball.y));if(Math.hypot(F.ball.vx,F.ball.vy)<.2)break}poly(P,COL.bana,2,[6,4]);if(dn&&top>.4)ring(dn[0],dn[1],.4,COL.bana)}
  if(on.kropp)for(const p of men){const r=(p.pose==='slide'||p.pose==='fall'?T.body.low:T.body.radius)/2;ring(p.e.x,p.e.y,r,p.side?'#ffb0a0':COL.kropp,1.5,null,.03,'rgba(127,211,255,.12)')}
  if(on.boll){ring(b.x,b.y,.11,COL.boll,2,null,b.z+.11);ring(b.x,b.y,T.tackle.ball,COL.boll,1,[3,3],b.z+.03)}
  if(on.rikt)for(const p of men){arrow(p.e.x,p.e.y,p.e.x+p.e.vx*.4,p.e.y+p.e.vy*.4,COL.rikt);if(p===o&&p.e.dd)arrow(p.e.x,p.e.y,p.e.x+p.e.dd[0]*1.6,p.e.y+p.e.dd[1]*1.6,'#fff',1.5)}
  if(on.mal)for(const p of men){if(p.e.tx==null||p===o)continue;const d=Math.hypot(p.e.tx-p.e.x,p.e.ty-p.e.y);if(d>40)continue;ln(W(p.e.x,.03,p.e.y),W(p.e.tx,.03,p.e.ty),p.side?'rgba(255,150,130,.7)':COL.mal,1.5,[4,4]);ring(p.e.tx,p.e.ty,.25,p.side?'#ff9684':COL.mal)}
  if(on.ctl){if(o){ring(o.e.x,o.e.y,T.dribble.reach,COL.ctl,1.5);ring(o.e.x,o.e.y,T.dribble.letGo,'#ff7b6e',1.5,[4,4]);ln(W(o.e.x,.04,o.e.y),W(b.x,.04,b.y),COL.ctl,2);const l=near(o);txt(l.toFixed(2).replace('.',',')+' m',W((o.e.x+b.x)/2,.04,(o.e.y+b.y)/2),l>T.dribble.reach?'#ff7b6e':'#fff',16)}else for(const p of men)if(p.slot&&near(p)<14)ring(p.e.x,p.e.y,G.e2Hu(p)?T.touch.reachYou:T.touch.reachAI,COL.ctl,1.5)}
  if(on.tack){for(const p of men){if(!p.slot||o&&p.side===o.side||near(p)>6)continue;const s=G.e2TkSkill(p);ring(p.e.x,p.e.y,T.tackle.reach+T.tackle.reachDef*s+T.tackle.ball,COL.tack,1.5);ring(p.e.x,p.e.y,T.tackle.slideReach+T.tackle.slideReachDef*s+T.tackle.ball,COL.tack,1,[4,5])}
   for(const t of E.tks||[]){const r=G.e2TkR(t),x=t.q.e.x+Math.sin(t.a)*r,y=t.q.e.y+Math.cos(t.a)*r;ln(W(t.q.e.x,.1,t.q.e.y),W(x,.1,y),'#ff9f5a',4);ring(x,y,T.tackle.ball,'#ff9f5a',2)}}
  if(on.fot){const F=[];for(const p of men){if(!p.slot||near(p)>8)continue;G.e2Feet(p,F);ring(F[0],F[1],T.tackle.leg,COL.fot,1.5);ring(F[2],F[3],T.tackle.leg,COL.fot,1.5)}}
  if(on.kon&&o&&o.slot){const r=(rigs||[]).find(r=>r.p===o),k=o.e.oc,bar=(a,z,col,w)=>ln(W(a[0],a[1],a[2]),W(z[0],z[1],z[2]),col,w);
   /* the ball's own way since the touches before, and where they were */
   const H=B.hits.filter(h=>h.n<=B.n).slice(-6),n0=H.length?B.n-H[0].n:0,t=B.trail,P=[];for(let i=Math.max(0,t.length/3-n0-1);i<t.length/3;i++)P.push(W(t[i*3],t[i*3+2]+.05,t[i*3+1]));poly(P,'#fff',2);
   H.forEach((h,i)=>{const w=W(h.x,.05,h.y);if(!ok(w))return;c.fillStyle=h.early?'#ffc83d':COL.kon;c.beginPath();c.arc(w.X,w.Y,i===H.length-1?6:4,0,7);c.fill();if(i>H.length-3)txt(FOOT(h.s)+' '+SIDE[h.sf],w,h.early?'#ffc83d':COL.kon,20)});
   if(k&&k.tc!=null&&!k.act){const u=k.tc-E.t;if(o.tcx!=null&&o.tap&&o.tcs){const w=[o.e.x+o.tcx,o.e.y+o.tcy];ring(w[0],w[1],.10,COL.kon,2,[3,3]);txt('om '+u.toFixed(2).replace('.',',')+' s',W(w[0],.04,w[1]),COL.kon,16)}}
   if(r){const F=boots(r.O),B3=[m.ball.x*68,m.ball.z*3.2+BALL,m.ball.y*105],G2=F.map(f=>gapTo(f,B3)),up=low(F[0])<low(F[1])?0:1,on2=o.tap?(o.tap>0?0:1):-1;
    F.forEach((f,i)=>bar(f[0],f[1],i===on2?COL.kon:i===up&&low(f)<.12?'#5fd68a':'#8d99b8',i===on2||i===up?5:3));
    const s=on2>=0?on2:G2[0]<G2[1]?0:1,cm=G2[s]*100;bar(F[s][1],B3,cm<3?'#5fd68a':'#fff',1.5);txt(`${s?'höger':'vänster'} fot ${cm<1?'på bollen':cm.toFixed(0)+' cm från bollen'}`,W(B3[0],B3[1],B3[2]),cm<3?'#5fd68a':'#fff',-16);
    if(up!==on2&&low(F[up])<.12)txt('stödfot',W(F[up][0][0],0,F[up][0][2]),'#5fd68a',14)}}
  if(on.press&&o){for(const p of men){if(p.side===o.side||!p.slot)continue;const r=p.e.role2;if(r==='press'||r==='press2'||r==='wait')ln(W(p.e.x,.04,p.e.y),W(o.e.x,.04,o.e.y),COL.press,r==='wait'?1.5:3,r==='wait'?[4,5]:null);else if(r==='mark'){let q=null,d=9;for(const x of men)if(x.side===o.side&&x!==o){const l=Math.hypot(x.e.x-p.e.x,x.e.y-p.e.y);if(l<d){d=l;q=x}}if(q){ln(W(p.e.x,.04,p.e.y),W(q.e.x,.04,q.e.y),'#ff9f5a',2);txt(d.toFixed(1).replace('.',',')+' m',W((p.e.x+q.e.x)/2,.04,(p.e.y+q.e.y)/2),'#ff9f5a')}}}
   const D2=men.filter(p=>p.side!==o.side&&p.slot&&p.e.role==='DEF').sort((x,z)=>x.e.x-z.e.x);poly(D2.map(p=>W(p.e.x,.04,p.e.y)),COL.press,2)}
  if(on.off&&!E.dead){const A=o?o.side:E.lts,y=G.e2gy(A)-G.e2dir(A)*G.e2OffLine(E,A);ln(W(0,.04,y),W(68,.04,y),COL.off,1.5,[8,6])}
  if((on.pass||on.roll)&&o&&!E.dead){const L2=options(E,o);if(on.pass)L2.filter(q=>q.k==='pass').slice(0,6).forEach((q,i)=>{const z=W(q.tx,.06,q.ty);ln(W(o.e.x,.06,o.e.y),z,i?'rgba(223,229,243,.6)':COL.pass,1+4*q.ps,q.mode==='l'?[4,5]:null);txt(Math.round(q.ps*100)+' %',z,i?'#fff':COL.pass)})}
  if(on.roll||on.anim)for(const p of men){const q=W(p.e.x,2.35,p.e.y);if(!ok(q)||q.s<9)continue;let y=0;if(on.roll){const t=p===o?intent(E,p):p.pose==='lunge'||p.pose==='slide'?'tacklar':ROLE[p.e.role2]||(p.e.run?'springer':p.e.jog?'håller position':'går');txt(t,q,p===o?'#fff':COL.roll);y=17}if(on.anim){const g=p.g3||{},k=g.tr?g.tr.k:g.mkey;txt((p.pose||'rörelse')+(k?' '+k:'')+(p.pose?' '+Math.round(100*p.pt/(p.pd||1))+' %':''),q,COL.anim,y)}}
  c.restore()}
 /* what he could do, thought through on the side four times a second: with dice of its own, and everything the thought wrote down put back, so that looking never changes the match */
 let op=null,opN=-99,opO=null;function options(E,o){if(op&&opO===o&&B.n>=opN&&B.n-opN<15)return op;const m=M(),R=Math.random,r=G.mulberry(7),tem=E.tem&&E.tem.slice(),map=E.map,col=E.col;Math.random=r;E.col=[];let L=[];try{G.withSeed(7,()=>G.e2Decide(E,o));L=E.col}catch(e){}finally{Math.random=R;E.col=col;if(tem)E.tem=tem;else delete E.tem;if(map)E.map=map;else delete E.map}opN=B.n;opO=o;return op=L.sort((a,b)=>b.u-a.u)}
 const DO={pass:'passa',shot:'skjuta',drib:'driva',skill:'finta',clear:'rensa',hold:'hålla i bollen'};
 function intent(E,o){if(E.kick&&E.kick.by===o)return E.kick.k==='shot'?'skjuter':E.kick.k==='clear'?'rensar':'passar'+(E.kick.to?' '+G.P[E.kick.to.id].last:'');if(G.e2Hu(o))return'du styr';if(o.e.skill)return'fintar';const q=options(E,o)[0];return q?'vill '+DO[q.k]+(q.k==='pass'&&q.to?' till '+G.P[q.to.id].last:''):'för bollen'}
 V.intent=intent;V.options=options;
 /* ---------- moving things ---------- */
 V.ground=(X,Y)=>{const g=M().g3,m=M().geo;if(!g||!g.V)return null;const V0=g.V,ty=Math.tan(g.fy/2),nx=(X/m.W*2-1)*ty*m.W/m.H,ny=(1-Y/m.H*2)*ty,d=[0,1,2].map(i=>-V0[2+i*4]+V0[i*4]*nx+V0[1+i*4]*ny);if(d[1]>-.01)return null;const k=-g.eye[1]/d[1];return[g.eye[0]+d[0]*k,g.eye[2]+d[2]*k]};
 const ballAt=S=>{if(S.ball.own){const q=S.men.find(m=>m.s===S.ball.own[0]&&m.i===S.ball.own[1]);if(q){const u=dirOf(q.a);return[q.x+u[0]*.46,q.y+u[1]*.46]}}return[S.ball.x,S.ball.y]};
 function edDraw(c,ring,arrow,txt,W){const S=B.sc;for(const q of S.men){const s=V.sel===q,u=dirOf(q.a),col=q.s?'#ff9684':'#7fd3ff';ring(q.x,q.y,.75,s?'#ffc83d':col,s?3:2);const l=1.3+q.v*.35;arrow(q.x+u[0]*.75,q.y+u[1]*.75,q.x+u[0]*l,q.y+u[1]*l,s?'#ffc83d':col,s?3:2);if(s){ring(q.x+u[0]*(l+.35),q.y+u[1]*(l+.35),.3,'#ffc83d',2,null,.03,'rgba(255,200,61,.4)')}txt((q.s?'B ':'H ')+q.i+(q.v?' · '+q.v.toFixed(1).replace('.',',')+' m/s':''),W(q.x,0,q.y),s?'#ffc83d':'#fff',26)}
  if(!S.ball.own){const s=V.sel==='ball',u=dirOf(S.ball.a);ring(S.ball.x,S.ball.y,.5,s?'#ffc83d':'#fff',s?3:2);if(S.ball.v>.1)arrow(S.ball.x,S.ball.y,S.ball.x+u[0]*S.ball.v*.3,S.ball.y+u[1]*S.ball.v*.3,'#fff')}}
 V.bind=el=>{const PT=new Map();let gs=null;const xy=e=>{const r=el.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
  const hit=(x,y)=>{const S=B.sc;let b=null,bd=1e9;if(V.sel&&V.sel!=='ball'){const q=V.sel,u=dirOf(q.a),l=1.65+q.v*.35,w=W(q.x+u[0]*l,0,q.y+u[1]*l);if(Math.hypot(w.X-x,w.Y-y)<20)return{k:'dir',q}}
   for(const q of S.men){const w=W(q.x,0,q.y),h=W(q.x,.9,q.y),d=Math.min(Math.hypot(w.X-x,w.Y-y),Math.hypot(h.X-x,h.Y-y));if(d<Math.max(20,w.s*.8)&&d<bd){bd=d;b={k:'man',q}}}{const p=ballAt(S),w=W(p[0],0,p[1]),d=Math.hypot(w.X-x,w.Y-y);if(d<Math.max(15,w.s*.4)&&d<bd-6)b={k:'ball',q:'ball'}}return b};
  const pan=(dx,dy)=>{const c=V.cam,s=c.d*2*Math.tan(c.v*D/2)/M().geo.H,cy=Math.cos(c.y),sy=Math.sin(c.y),f=1/Math.max(.35,Math.sin(c.p));c.a[0]=cl(c.a[0]-(dx*cy+dy*sy*f)*s,-10,78);c.a[2]=cl(c.a[2]-(-dx*sy+dy*cy*f)*s,-10,115);V.panned=1};
  el.addEventListener('contextmenu',e=>e.preventDefault());el.addEventListener('dblclick',()=>{V.panned=0});
  el.addEventListener('wheel',e=>{e.preventDefault();V.cam.d=cl(V.cam.d*Math.exp(e.deltaY*.0012),3,130)},{passive:false});
  el.addEventListener('pointerdown',e=>{e.preventDefault();try{el.setPointerCapture(e.pointerId)}catch(_){}const p=xy(e);PT.set(e.pointerId,p);if(PT.size===2){const[a,b]=[...PT.values()];gs={two:1,d:Math.hypot(a[0]-b[0],a[1]-b[1]),c:[(a[0]+b[0])/2,(a[1]+b[1])/2]};return}const h=V.ed?hit(...p):null;gs={x:p[0],y:p[1],lx:p[0],ly:p[1],h,mv:0,pan:e.button===2||e.shiftKey||V.mode==='top'||V.ed};if(h&&h.k!=='dir'){V.sel=h.q;hooks.pick()}});
  el.addEventListener('pointermove',e=>{if(!PT.has(e.pointerId)||!gs)return;const p=xy(e);PT.set(e.pointerId,p);if(gs.two){if(PT.size<2)return;const[a,b]=[...PT.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),q=[(a[0]+b[0])/2,(a[1]+b[1])/2];V.cam.d=cl(V.cam.d*gs.d/Math.max(20,d),3,130);pan(q[0]-gs.c[0],q[1]-gs.c[1]);gs.d=Math.max(20,d);gs.c=q;return}
   if(!gs.mv){if(Math.hypot(p[0]-gs.x,p[1]-gs.y)<5)return;gs.mv=1;if(gs.h)hooks.grab()}const g=V.ground(...p),S=B.sc;
   if(gs.h&&g){const x=Math.round(cl(g[0],-2,70)*10)/10,y=Math.round(cl(g[1],-2,107)*10)/10;if(gs.h.k==='dir'){const q=gs.h.q;q.a=Math.round((Math.atan2(g[0]-q.x,-(g[1]-q.y))/D+360)%360)}else if(gs.h.k==='man'){gs.h.q.x=x;gs.h.q.y=y}else{if(S.ball.own)S.ball={x,y,z:0,a:0,v:0,up:0};S.ball.x=x;S.ball.y=y}hooks.move()}
   else if(gs.pan)pan(p[0]-gs.lx,p[1]-gs.ly);else{V.cam.y-=(p[0]-gs.lx)*.007;V.cam.p=cl(V.cam.p+(p[1]-gs.ly)*.006,.06,1.5)}gs.lx=p[0];gs.ly=p[1]});
  const up=e=>{if(!PT.has(e.pointerId))return;PT.delete(e.pointerId);const g=gs;if(PT.size)return;gs=null;if(!g||g.two)return;if(g.mv&&g.h){/* the ball let go at a man's feet is his */if(g.h.k==='ball'){const S=B.sc,q=S.men.find(q=>Math.hypot(q.x-S.ball.x,q.y-S.ball.y)<1);if(q)S.ball={own:[q.s,q.i]}}hooks.drop()}else if(!g.mv&&!g.h&&V.ed){V.sel=null;hooks.pick()}};
  el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up)};
 return V}
