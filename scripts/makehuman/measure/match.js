/* only for measuring: the light men in today's match. Nothing of this is in the game */
(()=>{
const FS=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
uniform vec3 uSun,uSunC,uSky,uGnd,uEye,uFogC;uniform float uFogD,uExp,uFog0,uWet,uNt;uniform vec2 uRes;`+LM_IN+`
float stand(vec3 p){float s=1.;vec2 k=uSun.y/max(abs(uSun.xz),vec2(.001)),e=vec2(uSun.x<0.?p.x+7.3:75.3-p.x,uSun.z<0.?p.z+7.3:99.);vec2 h=p.y+e*k-RFV;s*=smoothstep(-1.45,1.45,h.x)*smoothstep(-1.45,1.45,h.y);return s;}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec3 b,N,V=normalize(uEye-vW);float ao,al;int k_;man(b,N,ao,k_,al);bool sk=k_==0;if(k_==1)b*=.92;
 float nl=dot(N,uSun),nv=clamp(dot(N,V),0.,1.),s=stand(vW);vec3 amb=mix(uGnd,uSky,N.y*.5+.5)*.86,sunC=uSunC*1.30,k=sk?mix(vec3(.42,.32,.28),vec3(.68,.62,.59),uNt):vec3(mix(.22,.70,uNt)),w=clamp((vec3(nl)+k)/(1.+k),0.,1.);w=mix(w*w,w,.55);
 vec3 col=b*(amb*mix(.45,1.,ao)*mix(.62,1.,N.y*.5+.5)+sunC*w*s*(sk?.80:.88)*mix(1.,.86,uNt)*smoothstep(-.1,.7,ao));vec3 H=normalize(uSun+V);float nh=max(dot(N,H),0.);col+=sunC*s*max(nl,0.)*ao*(sk?.024*pow(nh,25.)*(1.+uWet*2.4):k_==3?(.035*pow(nh,14.)+(.115+.06*uWet)*pow(nh,54.)):.004*pow(nh,6.)*(1.+uWet*2.));col+=uSky*pow(1.-nv,3.)*(.010+b*.22)*ao;
 if(uNt>.5){vec3 e=normalize(vec3(-V.x,.62,-V.z));float q=pow(1.-nv,2.2)*smoothstep(.05,.75,dot(N,e));col+=q*(b*.91+.048)*vec3(1.10,1.22,1.38)*ao;}
 col=mix(col,uFogC,1.-exp(-max(0.,length(uEye-vW)-uFog0)*uFogD));col=aces(col*uExp);{vec2 q=gl_FragCoord.xy/uRes-.5;col*=1.-.10*dot(q,q);float g=dot(col,vec3(.3,.59,.11));col=max(mix(vec3(g),col,.96),0.);}
 o=vec4(pow(col,vec3(1./2.2))*.965+.022,al);}`;
const NM={Hips:'Pelvis',Spine:'Spine',Spine1:'Spine1',Spine2:'Spine2',Neck:'Neck',Head:'Head'};for(const[Q,l]of[['Left','L'],['Right','R']]){Object.assign(NM,{[Q+'Shoulder']:l+' Clavicle',[Q+'Arm']:l+' UpperArm',[Q+'ForeArm']:l+' Forearm',[Q+'Hand']:l+' Hand',[Q+'UpLeg']:l+' Thigh',[Q+'Leg']:l+' Calf',[Q+'Foot']:l+' Foot',[Q+'ToeBase']:l+' Toe0'});['Thumb','Index','Middle','Ring','Pinky'].forEach((f,i)=>[1,2,3].forEach(j=>NM[Q+'Hand'+f+j]=`${l} Finger${i}`+(j>1?j-1:'')))}
const im=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=u}),MEN=['elias','kwame','mateo'],X={n:0,tri:0,on:0};window.__mh=X;
const AT={shirt:[.375,0,.5625,.5625],low:[.375,.5625,.56,.28],band:[.945,.08,.03,.03]};
X.load=async()=>{for(const m of MEN){const b=await(await fetch('/w/mhl_'+m+'.bin')).arrayBuffer(),n=new DataView(b).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));X[m]={h,v:new Uint8Array(b,4+n,h.n*24),i:new Uint8Array(b,4+n+h.n*24,h.idx*2),c:await im('/w/mhl_'+m+'_c1024.webp'),nm:await im('/w/mhl_'+m+'_n1024.webp')}}};
function prep(g){const gl=g.gl;X.p=g3Prog(gl,[],FS,LM_VS);for(const m of MEN){const q=X[m];q.va=gl.createVertexArray();gl.bindVertexArray(q.va);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,q.v,gl.STATIC_DRAW);
 [[0,4,gl.SHORT,1,0],[1,4,gl.BYTE,1,8],[2,2,gl.UNSIGNED_SHORT,1,12],[4,4,gl.UNSIGNED_BYTE,2,16],[5,4,gl.UNSIGNED_BYTE,1,20]].forEach(([i,c,ty,k,of])=>{gl.enableVertexAttribArray(i);k===2?gl.vertexAttribIPointer(i,c,ty,24,of):gl.vertexAttribPointer(i,c,ty,true,24,of)});gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,q.i,gl.STATIC_DRAW);gl.bindVertexArray(null);
  gl.activeTexture(gl.TEXTURE0);q.tn=g3Tex(gl,q.nm,{aniso:4});q.tc={};for(const k of MEN){const c=g3Cv(1024,1024),x=c.getContext('2d');x.drawImage(q.c,0,0);if(k!==m)for(const a in AT){const[u,v,w,h]=AT[a].map(z=>z*1024);x.drawImage(X[k].c,u,v,w,h,u,v,w,h)}q.tc[k]=g3Tex(gl,c,{aniso:4})}
  const e=q.h.eye,bones=['',...q.h.bones.map(b=>NM[b.split(':')[1]]),'LEye','REye'],hd=1+q.h.bones.indexOf('mixamorig:Head');q.C=rbConst(g.sk,{bones,at:[[0,0,0],...q.h.at,e[0],e[1]],par:[-1,...q.h.par.map(p=>p+1),hd,hd]});q.hc=g3Hex(q.h.hair).map(v=>v**2.2)}}
const old=rbDraw,S=new Map();X.old=old;
rbDraw=function(g,q,men){if(!X.on)return old(g,q,men);const gl=g.gl;if(!X.p)prep(g);gl.useProgram(X.p.p);const U=X.p.U;skCommon(g,U);gl.uniform1i(U.uT,0);gl.uniform1i(U.uN,1);gl.disable(gl.CULL_FACE);gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);X.tri=0;
 for(const r of men){const p=r.p,w=g3W(p.x*68,1.2,p.y*105);r.hpx=w.s*2.4*(g.dpr||1);r.lod=r.hpx>260?1:r.hpx>100?2:3;const m=MEN[p.ref?1:(p.id*7+(p.id>>3))%3],kit=p.ref||p.slot===0?'kwame':p.side?'mateo':'elias',q2=X[m];let s=S.get(p);if(!s)S.set(p,s={B:new Float32Array(668),fist:.30});rbPose(g.sk,r,q2.C,s,r.hpx>200,null,null);
  gl.uniform4fv(U.uB,s.B.subarray(12,636));gl.uniform3fv(U.uHc,q2.hc);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,q2.tc[kit]);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,q2.tn);gl.bindVertexArray(q2.va);const l=q2.h.lod[X.lod??r.lod];gl.drawElements(gl.TRIANGLES,l.c,gl.UNSIGNED_SHORT,l.o*2);X.tri+=l.c/3}
 gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);gl.bindVertexArray(null);gl.activeTexture(gl.TEXTURE0)};
})()
