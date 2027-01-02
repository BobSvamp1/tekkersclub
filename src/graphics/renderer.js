/* what every shader wants to know. A program keeps its values, so the weather is told once and the camera once a frame */
function skCommon(g,U){const gl=g.gl,W=g.W;if(U._w!==W){U._w=W;gl.uniformMatrix4fv(U.uLVP,false,g.LVP);gl.uniform3fv(U.uSun,W.sun);gl.uniform3fv(U.uSunC,W.sc);gl.uniform3fv(U.uSky,W.sky);gl.uniform3fv(U.uGnd,W.gnd);gl.uniform3fv(U.uFogC,g3Hex(W.fog).map(v=>v**2.2));gl.uniform1f(U.uFogD,W.fd);gl.uniform1f(U.uExp,W.ex);gl.uniform1f(U.uWet,W.wet||0);if(U.uNt)gl.uniform1f(U.uNt,W.lamps?1:0)}
 if(U._f===g.frame)return;U._f=g.frame;gl.uniformMatrix4fv(U.uVP,false,g.VP);gl.uniform3fv(U.uEye,g.eye);gl.uniform1f(U.uFog0,g.dist);gl.uniform2f(U.uRes,g.cv.width,g.cv.height)}
function g3New(cv,safe){
 // Mobile compositors may present the HUD between pitch frames. Keep the
 // previous colour buffer available until the next complete draw.
 const gl=cv.getContext('webgl2',{antialias:!safe,alpha:!!M.solo,preserveDrawingBuffer:true,depth:true,stencil:false,powerPreference:safe?'default':'high-performance'})||/* asked for nothing in particular: the last chance on a device that says no to the rest */(safe?cv.getContext('webgl2'):null);if(!gl||gl.isContextLost()===true)return null;
 const g={gl,cv,t0:performance.now(),frame:0};if(safe){g.q=0;g.cap=XB&&!M.solo?Math.min(devicePixelRatio||1,Math.sqrt(1.5e6/Math.max(1,innerWidth*innerHeight))):1.5}g3At('shaders');gl.vertexAttrib3f(4,1,1,1);
 {const A=arOf(),hi=q=>A===AR0?16.6:!q.r?1.2:arRoof(A,q)*(q.a!=null&&q.b-q.a<.6?.55:1);RF=[hi(A.W),hi(A.N)]}
 /* all that a match is drawn with is asked for at once, also what is needed first when somebody scores: nothing is left to be made while the ball rolls */
 const ask=(d,f,v)=>g3Prog(gl,d,f,v,1);ask([]);if(!M.solo&&!M.wall){ask(['GROUND']);ask(['BALL']);ask(['INST']);ask([],RBFS,RBVS);ask([],FANFS,FANVS);ask([],SKYFS,SKYVS);ask([],SHFS,SHVS);ask([],SBFS,SBVS);ask([],BGFS,BGVS);if(g.q!==0&&GFX.v!=='smooth')ask([],POFS,POVS)}
 g.pr={m:g3Prog(gl,[]),g:g3Prog(gl,['GROUND']),b:g3Prog(gl,['BALL']),i:g3Prog(gl,['INST'])};
 g.tNz=noiseTex(gl);g.white=g3Tex(gl,(()=>{const c=g3Cv(2,2),x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,2,2);return c})());
 const WS={day:{sun:[-.55,.76,-.4],sc:[1.53,1.38,1.18],sky:[.73,.84,1.01],gnd:[.42,.45,.38],fog:'#aebccb',fd:.0014,ex:1.02,em:.12,clr:[.62,.72,.84]},
  night:{sun:[.25,.9,.36],sc:[2.28,2.38,2.54],sky:[.14,.18,.29],gnd:[.04,.05,.06],fog:'#0a1430',fd:.0016,ex:1.0,lamps:1,em:2.1,clr:[.02,.03,.07]},
  rain:{sun:[-.35,.88,-.3],sc:[1.10,1.15,1.23],sky:[.60,.67,.78],gnd:[.17,.19,.17],fog:'#59636f',fd:.007,ex:1.2,em:.5,wet:1,clr:[.34,.38,.43]},
  snow:{sun:[-.45,.82,-.35],sc:[1.7,1.72,1.85],sky:[.62,.67,.76],gnd:[.42,.44,.48],fog:'#c4ccd7',fd:.0019,ex:.95,em:.35,snow:1,clr:[.75,.79,.85]},
  /* the sun is low behind the stand: long shadows, warm light, a blue sky above to fill in, and the floodlights just switched on */
  dusk:{sun:[-.72,.50,-.46],sc:[2.24,1.58,1.04],sky:[.55,.63,.88],gnd:[.36,.32,.30],fog:'#c79a80',fd:.0019,ex:1.02,em:1.1,clr:[.72,.50,.42]},
  duskrain:{sun:[-.55,.72,-.42],sc:[1.42,1.18,1.02],sky:[.46,.45,.55],gnd:[.17,.17,.17],fog:'#6b5f64',fd:.007,ex:1.18,em:1.1,wet:1,clr:[.42,.37,.39]},
  dusksnow:{sun:[-.62,.62,-.40],sc:[1.95,1.62,1.45],sky:[.55,.55,.72],gnd:[.40,.38,.42],fog:'#b9a3a4',fd:.0032,ex:.95,em:1.0,snow:1,clr:[.70,.60,.62]},
  nightrain:{sun:[.25,.9,.36],sc:[2.15,2.28,2.55],sky:[.11,.15,.28],gnd:[.04,.05,.06],fog:'#121a2c',fd:.0045,ex:1.02,lamps:1,em:2.1,wet:1,clr:[.04,.05,.09]},
  nightsnow:{sun:[.25,.9,.36],sc:[2.14,2.20,2.34],sky:[.16,.19,.29],gnd:[.12,.13,.17],fog:'#1c2436',fd:.0024,ex:1.0,lamps:1,em:2.0,snow:1,clr:[.09,.11,.17]}};
 const nt=(!M.hq||M.sce)&&wxNt(),bad=M.wx==='rain'||M.wx==='snow',key=nt?bad?'night'+M.wx:'night':M.tod==='dusk'&&(!M.hq||M.sce)?bad?'dusk'+M.wx:'dusk':M.wx,W=WS[key]||WS.day;W.key=key;/* how much of the pitch is white */if(W.snow)W.snow=clamp(M.sn||.55,.2,.68);
 if(M.solo||M.wall)Object.assign(W,M.solo||M.wall.lt,{key:'solo'});const l=Math.hypot(...W.sun);W.sun=W.sun.map(v=>v/l);g.W=W;g.LVP=g3ArenaLight(W.sun);
 g3At('stadium');M.g3=g;
 // Preserve the kit designer and legacy matches without a stadium assignment.
 if(!M.hq&&!M.solo&&!M.wall&&M.st?.environment){
  g.pitch=groundProfile(M.st,M.wx,M.groundConditions||{load:szn().load});
 }
 if(!M.solo&&!M.wall){drawStatic();g3Scene(g)}g3Parts(g);skInit(g);g3At('players');g.bR=g3M();g.lb=null;return g}
/* The sun is fixed for the match. Fit the full stadium once so pans and
   changes in zoom never move the shadow texels across the pitch. */
function g3ArenaLight(sun){
 const center=[34,8,52.5],distance=150;
 const view=g3Look(center.map((v,i)=>v+distance*sun[i]),center,[0,0,-1]);
 /* Pitch half-size + 9 m run-off + 18.1 m stands + padding on each side.
    Project the box onto each light-space axis to preserve map resolution. */
 const extent=i=>63*Math.abs(view[i])+11*Math.abs(view[i+4])+82*Math.abs(view[i+8]);
 const x=extent(0),y=extent(1),z=extent(2);
 return g3Mul(g3Ortho(-x,x,-y,y,distance-z,distance+z),view)
}
function g3Free(){const g=M&&M.g3;if(!g)return;try{const e=g.gl.getExtension('WEBGL_lose_context');if(e)e.loseContext()}catch(e){}g.cv.remove();M.g3=null}
// A canvas dimension assignment clears its buffer even if the value is
// unchanged. Resize both layers immediately before drawing, never after paint.
function sizeMatchCanvas(cv,W,H,dpr){
 const w=Math.round(W*dpr),h=Math.round(H*dpr);
 if(cv.width!==w)cv.width=w;
 if(cv.height!==h)cv.height=h;
}
/* graphics: auto, high or smooth, remembered on this device */
const GFX={v:(()=>{try{return localStorage.getItem('tk_gfx')||'auto'}catch(e){return'auto'}})()};
ACT.gfx=()=>{const o=['auto','high','smooth'];GFX.v=o[(o.indexOf(GFX.v)+1)%3];g3SetLost(0);G3SAFE=0;try{localStorage.setItem('tk_gfx',GFX.v)}catch(e){}setOpen()};
/* more pixels when the phone can take it. Tried once, in a quiet moment of a match, and only kept when the pictures come as fast as before;
   should the 3D be lost while it is being tried, it is never tried again on that device */
const RES={get v(){try{return localStorage.getItem('tk_res')||''}catch(e){return''}},set v(x){try{localStorage.setItem('tk_res',x)}catch(e){}}};
if(RES.v==='try')RES.v='no';
if(typeof addEventListener==='function')addEventListener('pagehide',()=>{if(RES.v==='try')RES.v=''});
function g3More(g,now){const D=devicePixelRatio||1,top=Math.min(D,2.6);if(GFX.v==='smooth'||!M.e2||M.hq||!g.q||D<2.2||M.geo.W*M.geo.H>7e5||RES.v==='no')return;
 if(RES.v==='yes'){if(!g.cap)g.cap=top;return}
 if(g.tr){if(now-g.tr.t<1200){g.tr.n=0;g.tr.s=0;return}if(M.paused||document.hidden)return;g.tr.n++;g.tr.s+=g.dtc;if(g.tr.n<150)return;const ok=g.tr.s/g.tr.n<g.tr.f*1.12+.4;g.tr=null;if(ok)RES.v='yes';else{RES.v='no';g.cap=0}return}
 const w=g.wt||(g.wt={n:0,s:0});if(!M.paused&&!document.hidden){w.n++;w.s+=g.dtc}if(w.n>420&&M.e2.dead&&!g.cap){const f=w.s/w.n;if(f>19){w.n=0;w.s=0;return}RES.v='try';g.cap=top;g.tr={t:now,f,n:0,s:0}}}
function g3Size(W,H){
 const g=M.g3;if(g.q===undefined){g.q=GFX.v!=='smooth';if(GFX.v==='smooth')g.cap=1}if(!g.cap&&W*H>7e5)g.cap=Math.max(1,Math.min(2,Math.sqrt(3.2e6/(W*H))));/* big windows: about 3 million pixels at most */const d=Math.min(devicePixelRatio||1,M.solo&&!M.opq?Math.max(g.cap||2,2):g.cap||2);
 sizeMatchCanvas(g.cv,W,H,d);
 sizeMatchCanvas(M.ctx.canvas,W,H,M.geo.dpr);
 g.dpr=d;
}
/* the broadcast camera: same framing as the 2D camera (C.x, C.y, C.k), seen from above the near stand */
