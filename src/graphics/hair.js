/* ---- hair by hair, for the one or two men who stand right in front of the lens: the picture after a goal, the celebration, the pages with a player on them. Everybody else wears the light cut (men.js).
   Every strand is a narrow band that turns towards the eye. Where the light reaches it was worked out beforehand (scripts/makehuman/groom.py and beards.py) */
const HSVS=`#version 300 es
precision highp float;layout(location=0) in vec3 a0;layout(location=1) in vec2 i0;layout(location=2) in vec4 o0;layout(location=3) in vec3 a1;layout(location=4) in vec2 i1;layout(location=5) in vec4 o1;
uniform vec4 uH[3],uO;uniform mat4 uVP;uniform vec3 uEye;uniform float uWd,uPx,uFw;out vec3 vW,vT;out vec2 vI;out vec4 vO;out float vX,vG;
vec3 P(vec3 a){vec4 q=vec4(a*uO.w+uO.xyz,1.);q.x*=uFw;return vec3(dot(uH[0],q),dot(uH[1],q),dot(uH[2],q));}
void main(){if(i1.x<=i0.x){gl_Position=vec4(2.,2.,2.,1.);return;}float e=float(gl_VertexID>>1),s=float(gl_VertexID&1)*2.-1.;vec3 p=P(a0),q=P(a1),t=normalize(q-p+1e-9),c=mix(p,q,e),V=normalize(uEye-c),sd=normalize(cross(t,V));float r=mix(i0.x,i1.x,e),w=uWd*mix(.62,1.32,fract(i0.y*17.31+.21))*mix(1.,.28,smoothstep(.40,1.,r)),px=length(uEye-c)*uPx;
 /* thinner than a dot: some are left out, always the same ones, and the cut underneath shows between them */if(fract(i0.y*91.7+float(gl_InstanceID/7)*.6180)>uWd*mix(.62,1.32,fract(i0.y*17.31+.21))*mix(1.,.28,smoothstep(.40,1.,(i0.x+i1.x)*.5))/(length(uEye-mix(p,q,.5))*uPx)*1.6+.14){gl_Position=vec4(2.,2.,2.,1.);return;}
 vX=s;vG=clamp(w/px*1.3,.10,1.);c+=sd*s*max(w,px)*.5;vW=c;vT=t;vI=vec2(r,i0.y);vO=mix(o0,o1,e);gl_Position=uVP*vec4(c,1.);}`,HSFS=`#version 300 es
precision highp float;in vec3 vW,vT;in vec2 vI;in vec4 vO;in float vX,vG;uniform vec4 uH[3];uniform vec3 uHc,uSun,uSunC,uSky,uGnd,uEye;uniform float uExp,uNt;uniform vec2 uRes;out vec4 o;const vec3 LM=vec3(.3,.59,.11);
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec3 V=normalize(uEye-vW),T=normalize(vT);float id=vI.y,i2=fract(id*23.7),i3=fract(id*57.3),fa=smoothstep(.015,.15,dot(uHc,LM)),ao=mix(vO.w,pow(vO.w,.55),fa*.8);
 /* some redder, some paler, the tips bleached by the sun */vec3 hc=uHc*mix(3.,2.5,fa)*mix(.55+.24*fa,1.55-.28*fa,id)*mix(.70+.12*fa,1.30-.10*fa,vI.x*vI.x);hc=mix(hc,hc*vec3(1.30,.95,.70),i2*mix(.45,.28,fa));hc=mix(hc,hc*1.25+uHc*.35,step(.93,i3));
 vec3 L=uSun,l=vec3(uH[0].x*L.x+uH[1].x*L.y+uH[2].x*L.z,uH[0].y*L.x+uH[1].y*L.y+uH[2].y*L.z,uH[0].z*L.x+uH[1].z*L.y+uH[2].z*L.z),c=(hc+.005)*mix(uGnd,uSky,.62)*.86*smoothstep(0.,.7,ao)*1.25;
 float vi=smoothstep(.06-.16*fa,.95,ao+dot(vO.xyz*2.-1.,l)*1.6),tl=dot(T,L),tv=dot(T,V),sl=sqrt(max(0.,1.-tl*tl)),sh=(id-.5)*.16+(i3-.5)*.07,a=tl+tv,d1=a-.09+sh,d2=a+.13+sh;
 /* once white off the surface, once in its own colour from inside */float s1=exp(-d1*d1*90.)*mix(.10,.05,fa)*mix(.35,1.5,mix(i2,.5,fa*.6)),s2=exp(-d2*d2*mix(16.,11.,fa))*mix(.6,1.3,i3);c+=uSunC*1.3*vi*(hc*sl*(.62+.38*max(dot(normalize(L+V),V),0.))*.50+vG*(s1*(.5+id)+s2*pow(hc,vec3(.62))*.20)*sl);
 if(uNt>.5)c+=pow(1.-abs(tv),2.)*.03*(hc+.05)*ao;c=aces(c*uExp);{vec2 q=gl_FragCoord.xy/uRes-.5;c*=1.-.10*dot(q,q);float g=dot(c,LM);c=max(mix(vec3(g),c,.96),0.);}
 o=vec4(pow(c,vec3(1./2.2))*.965+.022,clamp(smoothstep(1.,.5,abs(vX)*.9),0.,1.));}`;
/* the cuts and beards that have them: the shortest look the same without */
const HSC=['kort','crop','sidbena','bakat','mittbena','lang','lockar','knut','mohawk','afro','twists','cornrows'],HSB=[2,3,4,5,7,8,9];
/* one file of strands on the card. mv: how far the face under each root lies from the head all share (a beard sits on his own chin) */
function hsLoad(g,b,mv){const gl=g.gl,[h,o]=rbHd(b),H=g.rb.b.H;let rt=null,n0=0;const end=h.strands.reduce((a,s)=>Math.max(a,s[1]+s[2]*12),0);if(mv)rt=new Uint16Array(b.slice(o+end));const S=h.hs*32767;
 return{ho:h.ho,s:S,wd:h.wd,parts:h.strands.map(([nm,of,pts,seg])=>{const D=new Uint8Array(b.slice(o+of,o+of+pts*12));if(mv){const V=new Int16Array(D.buffer),F=new Int16Array(mv.buffer),B=H.v,N=(pts-1)/seg,k=1.1/S;for(let i=0;i<N;i++){const v=rt[n0+i];for(let c=0;c<3;c++){const d=(F[v*24+c]-((B[v*24+c*2]|B[v*24+c*2+1]<<8)<<16>>16))*k;if(d)for(let j=0;j<seg;j++)V[(i*seg+j)*6+c]=clamp(V[(i*seg+j)*6+c]+d,-32767,32767)}}n0+=N}
   const vao=gl.createVertexArray(),vb=gl.createBuffer();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,D,gl.STATIC_DRAW);[[0,3,gl.SHORT,0],[1,2,gl.UNSIGNED_BYTE,6],[2,4,gl.UNSIGNED_BYTE,8],[3,3,gl.SHORT,12],[4,2,gl.UNSIGNED_BYTE,18],[5,4,gl.UNSIGNED_BYTE,20]].forEach(([i,c,ty,of])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,c,ty,true,12,of);gl.vertexAttribDivisor(i,1)});gl.bindVertexArray(null);return{nm,vao,vb,n:pts-1}})}}
const hsFree=(gl,x)=>{for(const p of x.parts){gl.deleteVertexArray(p.vao);gl.deleteBuffer(p.vb)}};
/* which of them stand so near that it shows, and are their strands here? They are fetched when they are wanted for the first time. Returns what each of them has */
function hsNear(g,q,men){const q2=q.hs||(q.hs=new Map()),R=new Map();if(XB||g3Lost()||g.gl.isContextLost())return R;const nr=r=>r.hpx>(M.pcam?480:700);for(const r of men.filter(r=>nr(r)||r.p===M.hsw).sort((a,b)=>b.hpx-a.hpx).slice(0,M.solo?3:2)){const s=rbOf(q,r.p),w={};const get=(k,f,mv)=>{const e=q2.get(k);if(e){e.u=g.frame;return e.x||null}const n={u:g.frame};q2.set(k,n);rbKeep(f,()=>rbRaw(f)).then(b=>{if(!g.gl.isContextLost())n.x=hsLoad(g,b,mv)}).catch(()=>{n.no=1});return null};
  if(HSC.includes(s.cut))w.h=get('s_'+s.cut,'s_'+s.cut);if(HSB.includes(s.bn))w.b=get('d_'+s.bn+rbKey(r.p),'d_'+s.bn,s.V);/* only asked for, he is not near yet */if(nr(r))R.set(r,w)}
 if(q2.size>5)for(const[k,e]of q2)if(e.x&&g.frame-e.u>240){hsFree(g.gl,e.x);q2.delete(k)}return R}
const hsReady=q=>!q.hs||[...q.hs.values()].every(e=>e.x||e.no);
function hsStrands(g,q,L){const gl=g.gl,K=q.hp||(q.hp=g3Prog(gl,[],HSFS,HSVS)),U=K.U;gl.useProgram(K.p);skCommon(g,U);gl.disable(gl.CULL_FACE);gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);if(M.solo){gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.ONE,gl.ZERO,gl.ONE,gl.ONE)}const hd=q.C.hd*12;
 /* how wide a dot is, a metre away */gl.uniform1f(U.uPx,2/(g.Pm?g.Pm[5]:3)/g.cv.height);
 for(const[r,w]of L){const s=rbOf(q,r.p);if(!w.h&&!w.b)continue;gl.uniform4fv(U.uH,s.hm);gl.uniform1f(U.uFw,s.hl);for(const[x,c,wd]of[[w.h,s.hx,.00013],[w.b,s.bc,.00011]]){if(!x)continue;gl.uniform4f(U.uO,...x.ho,x.s);gl.uniform3fv(U.uHc,c);if(x===w.b)gl.uniform1f(U.uFw,1);for(const p of x.parts){gl.uniform1f(U.uWd,wd*x.wd*(p.nm==='line'?.6:1));gl.bindVertexArray(p.vao);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,p.n)}}}
 if(M.solo)gl.disable(gl.BLEND);gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);gl.bindVertexArray(null)}
