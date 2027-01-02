const g3W=(x,y,z)=>{const g=M.g3,G=M.geo,m=g.VP,cx=m[0]*x+m[4]*y+m[8]*z+m[12],cy=m[1]*x+m[5]*y+m[9]*z+m[13],w=m[3]*x+m[7]*y+m[11]*z+m[15],iw=1/Math.max(.01,w);return{X:(cx*iw*.5+.5)*G.W,Y:(.5-cy*iw*.5)*G.H,s:G.H/(2*Math.tan(g.fy/2)*Math.max(.01,w)),w}};
/* the board behind a new signing: the club's badge and two sponsors, over and over. One tile of three by three, moved a step on every row */
const WALLW=.27,WALLH=.235;
function wallTile(c){const w=300,h=Math.round(w*WALLH/WALLW),cv=g3Cv(w*3,h*3),x=cv.getContext('2d'),F="'Big Shoulders TC','Arial Narrow',sans-serif",kt=c.kt||{},own=kt.sp&&BDG.get(kt.sp),bg=mixHex(c.c1,'#0c0f16',.88),nm=(kt.tx||'TEKKERS').slice(0,12),two=SPON[hsh((c.n||'').length*5+1)%SPON.length];
 x.fillStyle=bg;x.fillRect(0,0,cv.width,cv.height);x.textAlign='center';x.textBaseline='middle';
 const D=[(X,Y)=>crestCv(x,c,X-54,Y-62,108),(X,Y)=>{if(own){const W=own.im.naturalWidth||320,H=own.im.naturalHeight||120,q=Math.min(200/W,92/H);x.drawImage(spoIm(own,bg),X-W*q/2,Y-H*q/2,W*q,H*q);return}x.fillStyle='#eef0f4';x.font='900 66px '+F;x.fillText(nm,X,Y+3,214)},
  (X,Y)=>{x.fillStyle='#eef0f4';/* the maker's mark from the shirt */for(const d of[0,1]){x.beginPath();x.moveTo(X-31+d*30,Y+4);x.lineTo(X-9+d*30,Y-42);x.lineTo(X+9+d*30,Y-42);x.lineTo(X-13+d*30,Y+4);x.fill()}x.font='800 40px '+F;x.fillText(two,X,Y+34,200)}];
 for(let r=0;r<3;r++)for(let k=0;k<3;k++)D[(k+r)%3](w*(k+.5),h*(r+.5));return cv}
function wallDraw(g,use,dr){const L=M.wall,gl=g.gl;if(!g.wlM){/* a little darker towards the edges, and darkest where he keeps the light from it */const G=g3G(),N=36,R=3.6;for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){const x=(i/N*2-1)*R,y=(j/N*2-1)*R,q=Math.hypot(x*.8,y-.1),v=1-.62*clamp((q-.5)/2.4,0,1),s=Math.exp(-Math.pow((x-.13)/.40,2)-Math.pow(Math.max(0,y-.45)/.22,2)),c=v*(1-.42*s);G.p.push(x,y,0);G.n.push(0,0,1);G.u.push(x/(WALLW*3),-y/(WALLH*3));G.c.push(c,c,c)}for(let j=0;j<N;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+1,d=a+N+1,e=d+1;G.i.push(a,b,d,b,e,d)}g.wlM=g3Mesh(gl,G);g.wlT=g3Tex(gl,wallTile(M.crest),{rep:1,aniso:8})}
 use();const m=g3M();g3T(m,L.x,L.y,L.z);dr(g.wlM,m,{tex:g.wlT,spec:.03,gloss:10})}
/* a cup of our own: a foot, a stem with a knot, a wide bowl and two handles. Drawn between the hands of the one who carries it */
const TROC={gold:[1.0,.66,.17],silver:[.86,.88,.93],bronze:[.86,.55,.34]};
function troMesh(g){if(g.troM)return g.troM;const G=g3G(),pr=[[0,.001],[0,.088],[.022,.092],[.030,.078],[.045,.060],[.062,.030],[.088,.022],[.108,.024],[.118,.037],[.130,.037],[.140,.024],[.158,.030],[.180,.062],[.215,.098],[.262,.122],[.318,.133],[.372,.138],[.384,.146],[.392,.146],[.392,.134],[.330,.120],[.250,.090],[.200,.040],[.195,.001]].map(([y,q])=>[y,q,q]);g3Add(G,g3Lathe(pr,56));
 for(const s of[-1,1]){const N=12,K=7,T=g3G(),c=u=>{const a=-1.25+u*2.75;return[s*(.108+.098*Math.cos(a*.92)+.012),.268+.098*Math.sin(a)]};for(let i=0;i<=N;i++){const u=i/N,[x,y]=c(u),[x1,y1]=c(Math.min(1,u+.02)),[x0,y0]=c(Math.max(0,u-.02)),l=Math.hypot(x1-x0,y1-y0)||1,nx=-(y1-y0)/l,ny=(x1-x0)/l,q=.0105;for(let k=0;k<=K;k++){const b=k/K*Math.PI*2;T.p.push(x+nx*Math.cos(b)*q,y+ny*Math.cos(b)*q,Math.sin(b)*q);T.n.push(0,0,0);T.u.push(0,0);T.c.push(1,1,1)}}
  for(let i=0;i<N;i++)for(let k=0;k<K;k++){const a=i*(K+1)+k,b=a+1,d=a+K+1,e=d+1;if(s>0)T.i.push(a,b,d,b,e,d);else T.i.push(a,d,b,b,d,e)}g3Norm(T);g3Add(G,T)}
 const B=g3G();g3Add(B,g3Lathe([[-.052,.001],[-.052,.098],[-.046,.102],[-.004,.098],[0,.094],[0,.001]].map(([y,q])=>[y,q,q]),28));return g.troM=[g3Mesh(g.gl,G),g3Mesh(g.gl,B)]}
function troDraw(g,rigs,use,dr){const T=M.tro,q=rigs.find(q=>q.p===T.p);if(!q)return;const a=q.p._hL||g3Pt(q.O.hnL,0,-.07,.01),b=q.p._hR||g3Pt(q.O.hnR,0,-.07,.01),sc=T.s||1.25,w=q.p.lift||0,up=clamp((w-.25)/.6,0,1),yw=Math.atan2(-(b[2]-a[2]),b[0]-a[0]),m=g3M();g3T(m,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);g3RY(m,yw);g3RX(m,.12*(1-up)-.06*up);g3S(m,sc);g3T(m,0,-.255,0);use();const gl=g.gl,[A,B]=troMesh(g);gl.disable(gl.CULL_FACE);troMetal(g,A,m,T.c);use();dr(B,m,{col:[.05,.05,.06],spec:.5,gloss:40});{const k=M.kits[0],t=g.last*.001,R=ribMesh(g),c=[k.body,kitD(k.body,k.trim)>30?k.trim:'#ffffff'];dr(R[0],m,{col:g3Hex(c[0]),spec:.25,gloss:18,wv:[t,.022,1,7]});dr(R[1],m,{col:g3Hex(c[1]),spec:.25,gloss:18,wv:[t+1.3,.020,1,6]})}gl.enable(gl.CULL_FACE)}
function g3Frame(now){const g=M.g3,gl=g.gl,G=M.geo,W=g.W,b=M.ball,dt=Math.min(50,now-(g.last||now));g.last=now;g.dtc=dt;g.frame++;
 /* keep it smooth: if frames run long, render fewer pixels */
 if(dt>0&&!document.hidden&&!M.paused&&!g.noAuto){/* noAuto: the measuring (public/studio/perf.js) keeps every picture alike */g.ft=g.ft?g.ft*.95+dt*.05:16;if(g.frame%45===0&&g.frame>90&&g.ft>20&&GFX.v!=='high'){if(g.po&&!g.noPost)g.poOut=g.poOut||now;else if(g.q)g.q=0;else if(Math.min(g.cap||2,g.dpr||2)>(G.W*G.H>7e5?.7:1.05))g.cap=Math.max(G.W*G.H>7e5?.65:1,Math.min(g.dpr||2,2)*.8)}}
 g3More(g,now);g3Size(G.W,G.H);
 if(!M.hq&&g.cv.className!=='g3c '+M.ctx.canvas.className)g.cv.className='g3c '+M.ctx.canvas.className;
 g3Cam(g,now);const t=(now-g.t0)/1000;
 /* who is on screen */
 const vis=p=>{/* nobody blocks the lens */if(M.shot&&!M.pcam&&Math.hypot(p.x*68-g.eye[0],p.y*105-g.eye[2])<(M.intro?1.3:3.8))return false;const q=g3W(p.x*68,1,p.y*105);const pd=80+q.s*1.6;return q.w>.2&&q.X>-pd&&q.X<G.W+pd&&q.Y>-pd-60&&q.Y<G.H+pd+60};
 const list=M.pl.filter(p=>!p.gone);if(M.ref)list.push(M.ref);
 const rigs=[],turn=g.frame&3;for(let i=0;i<list.length;i++){const p=list[i],on=vis(p),o=p._rg,off=o&&o.g===g&&!o.on;/* well outside the picture a body is worked out every fourth frame, with the time that has passed; the one on the ball always */
  if(off&&!on&&!M.shot&&(i&3)!==turn&&p!==M.carrier&&p!==M.held&&p.pose!=='throwin'){o.dt+=dt;rigs.push(o);continue}
  const J=g3Pose(p,now,off?o.dt+dt:dt);rigs.push(p._rg={p,J,O:g3Rig(p,J),on,g,dt:0})}
 /* ball: rolls with its movement; sits in the keeper's hands when he holds it */
 const tin=rigs.find(r=>r.p.pose==='throwin'&&(r.p.pt||0)/(r.p.pd||1)<.53),hold=tin?tin.p:M.held||(M.carrier&&M.carrier._hb?M.carrier:null);let bx=b.x*68,by=b.z*3.2+G3C.BR,bz=b.y*105;
 g.hk=(g.hk||0)+((hold?1:0)-(g.hk||0))*Math.min(1,dt*(tin?.02:hold&&hold.slot===0&&GKSV[hold.pose]?.045:.014));if(hold){const r=rigs.find(r=>r.p===hold);if(r){const a=g3Pt(r.O[r.J.mv&&r.J.mv.one||'hnL'],0,tin?-.085:-.02,tin?0:.02),c2=g3Pt(r.O[r.J.mv&&r.J.mv.one||'hnR'],0,tin?-.085:-.02,tin?0:.02),fw=tin?0:G3C.BR*(r.J.grip?.26:.35),hx=(a[0]+c2[0])/2+Math.sin(r.J.yaw)*fw,hy=(a[1]+c2[1])/2,hz=(a[2]+c2[2])/2+Math.cos(r.J.yaw)*fw;g.hp=[hx,hy,hz]}}if(g.hk>.002&&g.hp){const k=g.hk*g.hk*(3-2*g.hk);bx+=(g.hp[0]-bx)*k;by+=(g.hp[1]-by)*k;bz+=(g.hp[2]-bz)*k}
 /* dribbling: the ball is pushed ahead with the right foot every stride, runs on, and the player catches it up again */
 {const ca=M.carrier,st=ca&&ca.g3;let want=0,vx2=bx,vz2=bz;if(!M.e2&&ca&&!hold&&!ca.ref&&st&&st.ft&&!ca.pose&&b.z<.05){const gx=bx-ca.x*68,gz=bz-ca.y*105,gap=Math.hypot(gx,gz),v=Math.hypot(ca.vx*68000,ca.vy*105000);
   if(gap<1.8&&v>1.2&&gap>.05){want=1;const sw=st.ft[1].sw;if(sw>=0&&(st.psw==null||st.psw<0||sw<st.psw))st.tch=now;st.psw=sw;const T=clamp(.42-.035*v,.16,.42),u=clamp((now-(st.tch||now))/(2*T*1000),0,1),r=.5+2.2*u*Math.pow(1-u,1.5);vx2=ca.x*68+gx/gap*r;vz2=ca.y*105+gz/gap*r}}
  if(want)g.bv=[vx2-bx,vz2-bz];g.dw=(g.dw||0)+((want?1:0)-(g.dw||0))*Math.min(1,dt*.012);if(g.dw>.002&&g.bv){bx+=g.bv[0]*g.dw;bz+=g.bv[1]*g.dw}}
 if(g.lb){const dx=bx-g.lb[0],dz=bz-g.lb[2],d=Math.hypot(dx,dz);if(d>1e-4&&d<3){const ax=dz/d,az=-dx/d,/* a ball that skids turns less than it moves, one that is cut under turns backwards */E=M.e2,sw=E&&!M.rep&&!E.own&&E.ball.w!=null?clamp(E.ball.w/Math.max(1,Math.hypot(E.ball.vx,E.ball.vy)),-.6,1):1,an=d/G3C.BR*sw,co=Math.cos(an),si=Math.sin(an),ic=1-co,Rm=g3M();
  Rm[0]=co+ax*ax*ic;Rm[1]=az*si;Rm[2]=ax*az*ic;Rm[4]=-az*si;Rm[5]=co;Rm[6]=ax*si;Rm[8]=ax*az*ic;Rm[9]=-ax*si;Rm[10]=co+az*az*ic;g.bR=g3Mul(Rm,g.bR);if(g.frame%120===0){const m=g.bR;let l=Math.hypot(m[0],m[1],m[2]);for(let i=0;i<3;i++)m[i]/=l;l=Math.hypot(m[4],m[5],m[6]);for(let i=4;i<7;i++)m[i]/=l;l=Math.hypot(m[8],m[9],m[10]);for(let i=8;i<11;i++)m[i]/=l}}}
 g.lb=[bx,by,bz];const showBall=!(M.intro&&!M.intro.g)&&!M.bhide;const bm=g3Cp(g.bR);bm[12]=bx;bm[13]=by;bm[14]=bz;/* Keep the ball legible at wide zoom without changing its collision radius. */
 let shadowRadius=G3C.BR;
 if(showBall&&M.e2&&!hold){
  const radius=clamp(2.35/Math.max(.01,g3W(bx,by,bz).s),G3C.BR,.185);
  shadowRadius=radius;bm[13]+=radius-G3C.BR;g3S(bm,radius)
 }else g3S(bm,G3C.BR);
 const pr=g.pr,I=g3M();gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);
 /* ---- main pass ---- */
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,g.cv.width,g.cv.height);if(M.solo&&!M.opq)gl.clearColor(0,0,0,0);else gl.clearColor(W.clr[0],W.clr[1],W.clr[2],1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);
 const use=pp=>{gl.useProgram(pp.p);const U=pp.U;skCommon(g,U);if(!pp.c){pp.c={};gl.uniform1i(U.uTex,0)}pp.c.tex=undefined;return pp};
 let cur=null;const set=(k,v,f)=>{if(cur.c[k]===v)return;cur.c[k]=v;const L=cur.U[k];if(L==null)return;f(L,v)},f1=(L,v)=>gl.uniform1f(L,v),f3=(L,v)=>gl.uniform3fv(L,v),f4=(L,v)=>gl.uniform4fv(L,v),WV0=[0,0,0,0];
 const dr=(m,mt,o)=>{o=o||{};gl.uniformMatrix4fv(cur.U.uM,false,mt||I);set('uCol',o.col||WH,f3);set('uCol2',o.col2||o.col||WH,f3);set('uSplit',o.split==null?-1:o.split,f1);set('uSpec',o.spec==null?.25:o.spec,f1);set('uGloss',o.gloss||24,f1);set('uRim',o.rim||0,f1);set('uEm',o.em||0,f1);set('uWrap',o.wrap||0,f1);set('uA',o.a==null?1:o.a,f1);set('uWv',o.wv||WV0,f4);
  const tx=o.tex||null;if(cur.c.tex!==tx){cur.c.tex=tx;gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tx||g.white);set('uTexOn',tx?1:0,f1)}const uv=o.uvt||UV1;if(cur.c.uvt!==uv){cur.c.uvt=uv;gl.uniform4fv(cur.U.uUVT,uv)}
  gl.bindVertexArray(m.vao);gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_INT,0)},WH=[1,1,1],UV1=[1,1,0,0];
 if(M.solo){skDraw(g,rigs);if(M.wrap){/* a bandage with an ice pack on the knee */if(!g.wrM){const G=g3G();g3Add(G,g3Lathe([[-.095,.060],[-.09,.066],[-.055,.070],[-.02,.075],[.02,.078],[.055,.080],[.075,.079],[.08,.070]].map(([y,q])=>[y,q,q*1.06]),20));const I=g3G();g3Add(I,g3Lathe([[-.05,.001],[-.045,.030],[-.01,.044],[.03,.040],[.05,.012],[.052,.001]].map(([y,q])=>[y,q,q*.55]),14));g.wrM=[g3Mesh(gl,G),g3Mesh(gl,I)]}const O=rigs[0].O.shR,m=g3Cp(O);cur=use(pr.m);gl.disable(gl.CULL_FACE);dr(g.wrM[0],m,{col:[.93,.93,.90],spec:.05});const i=g3Cp(O);g3T(i,0,.012,.075);dr(g.wrM[1],i,{col:[.45,.68,.92],spec:.9,gloss:50,rim:.3});gl.enable(gl.CULL_FACE)}gl.bindVertexArray(null);return}
 if(M.room){grDraw(g,rigs,pp=>{cur=use(pp||pr.m)},dr);gl.bindVertexArray(null);if(M.cam.dof)dofDraw(g);return}
 if(M.wall){wallDraw(g,()=>{cur=use(pr.m)},dr);skDraw(g,rigs);if(M.hold)hsDraw(g,()=>{cur=use(pr.m)},dr);gl.bindVertexArray(null);return}
 /* ground with contact shadows and the carrier ring */
 cur=use(pr.g);{const U=cur.U;const p=g.pitch;
 if(p&&U._pitch!==p){
  U._pitch=p;
  gl.uniform4f(U.uField,p.variation,p.exposed,p.slurry,p.lineWear);
  gl.uniform4f(U.uCare,1.-p.density,p.loss,p.traffic,1);
 }
 gl.uniform1f(U.uWet,p&&!W.snow?Math.max(W.wet||0,p.water*.52):W.wet||0);gl.uniform1f(U.uNight,W.lamps?1:0);gl.uniform1f(U.uSnow,W.snow||0);gl.uniform1f(U.uWorn,p?p.traffic*(.84+.16*Math.min(1,(M.min||0)/90)):M.hq?.15:M.e2&&!M.intro?.45+.55*Math.min(1,(M.min||0)/90):.45);{const c=g.bdC||[.2,.3,.6];gl.uniform4f(U.uBd,c[0],c[1],c[2],W.lamps?1:W.wet?.6:0)}gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,g.tDet);gl.uniform1i(U.uDet,2);gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,g.tNrm);gl.uniform1i(U.uNrm,3);gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,g.tNz);gl.uniform1i(U.uNz,4);gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,g.tSno||g.white);gl.uniform1i(U.uSno,5);gl.uniform1f(U.uFine,g3Fine(g));gl.uniform3fv(U.uDetM,g.detM);/* how light the two passes of the cut are painted */{const l=c=>{const q=g3Hex(c).map(v=>v**2.2);return q[0]*.3+q[1]*.55+q[2]*.15},[a,b]=ST_GT[(M.st||ST_DEF).gt]||ST_GT.classic;gl.uniform2f(U.uCut,l(b),l(a))}}
 dr(g.mGround,null,{tex:g.tGround,spec:.025,gloss:6});
 shDraw(g,rigs,showBall?[bx,bm[13],bz,shadowRadius]:null);
 /* what is solid is drawn from the lens outwards, so that nothing is worked out that somebody stands in front of: the men, the ball, the boards, the crowd, the stands and the sky last.
    (The grass comes first all the same: the shadows are laid straight on it.) */
 /* players */
 skDraw(g,rigs);
 if(M.tro)troDraw(g,rigs,()=>{cur=use(pr.m)},dr);
 /* ball */
 if(showBall){cur=use(pr.b);dr(g.mBall,bm,{col:W.snow?[1,.41,.075]:[.97,.97,.96],spec:.27,gloss:42,rim:.082})}
 cur=use(pr.m);if(W.lamps)gl.uniform3fv(cur.U.uSunC,W.sc);dr(g.mP,null,{spec:.6,gloss:60});dr(g.mBd,null,{spec:.2});dr(g.mL,null,{col:[1,.97,.9],em:W.em});
 {const Q=g.bdQ;if(Q.static)dr(Q.static,null,{tex:Q.T[0],spec:.035});else{const T=Q.T,k=Math.floor(t/16),f=t/16-k,own=T[0],cur1=T[1+k%Math.max(1,T.length-1)]||own,e=M.hq?1:1-.75*Math.exp(-Math.pow((f>.5?f-1:f)*60,2));{const c=Q.c.get(cur1);if(c)g.bdC=c.map(v=>(Math.pow(v,2.2)*.95+.02)*e)}const o={tex:null,em:(.20+W.em*(W.lamps?.26:.15))*e,col:[e*.86,e*.86,e*.86],spec:.12,gloss:30};if(M.hq)for(const[tx,m]of Q.own){o.tex=tx;dr(m,null,o)}else{o.tex=cur1;dr(Q.all,null,o);if(Q.us){o.tex=own;dr(Q.us,null,o)}}}}
 /* corner flags wave a little */
 {const fc=g3Hex((M.st||ST_DEF).fl||'#ffd24a');gl.disable(gl.CULL_FACE);for(const[x,z]of[[0,0],[68,0],[0,105],[68,105]]){/* a scene may be filmed from just behind the flag: then the cloth would fill the picture */if((M.shot==='scn'||M.real)&&g.eye&&Math.hypot(g.eye[0]-x,g.eye[2]-z)<3.8)continue;const m=g3M();g3T(m,x,1.47,z);g3RY(m,Math.sin(t*2.4+x)*.5+(x?Math.PI:0)*.25);g3T(m,.2,0,0);g3RY(m,Math.sin(t*5+z)*.25);dr(g.P.card,g3S(m,1,2.1,4.4),{col:fc})}gl.enable(gl.CULL_FACE)}
 /* crowd */
 {/* who is on his feet: those whose side has scored. In a small ground without a visitors' end everybody claps a little */const E=M.e2,D=E&&E.dead,on=M.flashT&&now<M.flashT||BGW(),s=M.on||M.hq?-1:M.over?(M.big&&M.g[0]!==M.g[1]?M.g[0]>M.g[1]?0:1:-1):D&&D.k==='goal'?1-D.s:D&&D.k==='mom'?D.f?1-HS():HS():-1,h=s<0||s===HS(),k=Math.exp(-dt*.0012);g.cheer=Math.max((g.cheer||0)*k,on?h?1:g.aw>-99?0:.42:0);g.chA=Math.max((g.chA||0)*k,on&&(s<0||!h)?1:0);if(D&&D.k==='mom'&&D.q.m<0)g.cheer*=.86}if(g.fan)fanDraw(g,t,dt);else{cur=use(pr.i);gl.uniform1f(cur.U.uT,t);gl.uniform1f(cur.U.uCheer,g.cheer);set('uCol',WH,f3);set('uCol2',WH,f3);set('uSplit',-1,f1);set('uSpec',.05,f1);set('uGloss',8,f1);set('uRim',0,f1);set('uEm',0,f1);set('uA',1,f1);gl.uniform1f(cur.U.uTexOn,0);gl.uniform4fv(cur.U.uUVT,[1,1,0,0]);
 gl.bindVertexArray(g.crowd.vao);gl.drawElementsInstanced(gl.TRIANGLES,g.crowd.n,gl.UNSIGNED_INT,0,g.crowd.inst)}
 /* stands, roofs, posts, boards */
 /* at night the lamps point at the pitch; the stands only get what spills over */
 const stL=v=>{if(W.lamps)gl.uniform3f(v,W.sc[0]*.21,W.sc[1]*.22,W.sc[2]*.28)};cur=use(pr.m);stL(cur.U.uSunC);dr(g.mS,null,{spec:.08,gloss:10});dr(g.mR,null,{spec:.05});dr(g.ban.m,null,{col:[.8,.8,.82],tex:g.ban.t,spec:.04});dr(g.mX,null,{spec:.25,gloss:30});dr(g.mW,null,{col:[1,.9,.72],em:W.lamps?.9:.10,spec:.5,gloss:60});if(g.forest){cur=use(pr.forest);stL(cur.U.uSunC);gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);dr(g.forest.mesh,null,{tex:g.forest.tex,spec:0});gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);cur=use(pr.m)}if(g.mO){dr(g.mO,null,{spec:.03});dr(g.mOW,null,{col:[1,.86,.62],em:W.lamps||M.tod==='dusk'?.8:.06,spec:.4,gloss:50})}{const st=scrTex(g,now);if(st)dr(g.mScr,null,{tex:st,em:W.lamps?.55:.42,spec:0})}if(g.tifo){/* up for the walk-out only: rolled together when the camera leaves the teams, and then it stays away */const f=g.tifo,st=!M.e2||M.hq||M.preIntro||M.intro&&!M.intro.g;f.k=st?1:f.k==null?0:Math.max(0,f.k-dt/1300);if(f.k>0){const k=f.k*f.k*(3-2*f.k),m=g3M();g3T(m,0,f.ya,f.za);g3S(m,1,k,k);g3T(m,0,-f.ya,-f.za);gl.disable(gl.CULL_FACE);dr(f.m,m,{tex:f.t,spec:.05,wv:[t,.13,0,26]});gl.enable(gl.CULL_FACE)}}
 if(!g.pitch?.local)fanFlags(g,t,dr);if(W.lamps)gl.uniform3fv(cur.U.uSunC,W.sc);
 skyDraw(g,t);
 bgDraw(g,t);
 /* nets last, see-through */
 cur=use(pr.m);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.disable(gl.CULL_FACE);const nc=g3Hex((M.st||ST_DEF).net||'#ffffff');
 const nt=M.rep||M.shot||M.hq?g.tNetR:g.tNet;for(const n of g.nets){g3NetBulge(g,n);dr(n.m,null,{tex:nt,col:nc,a:1,spec:0,em:.22});dr(n.back,null,{tex:nt,col:nc,a:1,spec:0,em:.22})}
 gl.depthMask(true);gl.disable(gl.BLEND);flakeDraw(g,dt);if(M.conf3)confDraw(g);gl.bindVertexArray(null);dofDraw(g);postDraw(g);
 g3Over(now,rigs)}
/* the lit boards: whose name is where changes, the boards do not. All with the same name go in one drawing */
function boardSets(g){const gl=g.gl,T=[...new Set(g.boards.map(b=>b.t))],one=L=>L.length?g3Mesh(gl,L.reduce((G,b)=>g3Add(G,b.G),g3G())):null;if(g.pitch?.local)return{T,static:one(g.boards)};return{T,c:new Map(g.boards.map(b=>[b.t,b.c]).reverse()),all:one(g.boards.filter((b,i)=>i%11!==2)),us:one(g.boards.filter((b,i)=>i%11===2)),own:M.hq?T.map(t=>[t,one(g.boards.filter(b=>b.t===t))]):null}}
/* how small the smallest pixel on the grass is, in metres: it lies in one of the corners of the picture. A little less is said, never more */
function g3Fine(g){const V=g.V,e=g.eye,t=Math.tan(g.fy/2),r=t*g.cv.width/g.cv.height;let w=1e9;for(let i=0;i<4;i++){const x=i&1?r:-r,y=i&2?t:-t,d=V[4]*x+V[5]*y-V[6];if(d<-1e-4)w=Math.min(w,e[1]/-d)}return w*2*t/g.cv.height*.92}
function g3NetBulge(g,n){
 const gl=g.gl,N=M.net,on=N&&((N.s===1)===(n.gz===105));
 if(!on&&!n.dirty)return;
 n.dirty=on?1:0;
 const P=n.BG.p,nx=n.nx,ny=n.ny;
 const age=on?N.t:0,mx=on?N.x*68:34,my=N?.height??.9;
 const strength=(N?.power??1)*1.24;
 // A travelling, damped pulse. Keep all four seams fixed to the frame.
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
  const k=(j*(nx+1)+i)*3;
  P[k+2]=n.b;
  if(!on||!i||!j||i===nx||j===ny)continue;
  const r=Math.hypot(P[k]-mx,(P[k+1]-my)*1.4),t=age-38*r;
  if(t<=0)continue;
  const pulse=Math.sin(t*.016)*Math.exp(-t/210)*(1-g3Ramp(age,680,900));
  P[k+2]+=n.s*strength*pulse*Math.exp(-.45*r*r);
 }
 gl.bindBuffer(gl.ARRAY_BUFFER,n.back.pb);gl.bufferSubData(gl.ARRAY_BUFFER,0,new Float32Array(P))}
