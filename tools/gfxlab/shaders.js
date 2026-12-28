// WGSL for the graphics lab. One common part (camera, light, shadows, materials), then one small part per kind of surface.
const COMMON=`diagnostic(off,derivative_uniformity);
struct F{vp:mat4x4f,ivp:mat4x4f,eye:vec4f,sun:vec4f,sunC:vec4f,sky:vec4f,gnd:vec4f,fog:vec4f,res:vec4f,/* time, night, blades, wet */t:vec4f,/* shadows, ao, pbr, grass */on:vec4f,/* bloom, grade, dof, focus distance */po:vec4f,foc:vec4f,sm:array<mat4x4f,4>,lp:array<vec4f,4>,cf:vec4f,cr:vec4f,cu:vec4f};
@group(0) @binding(0) var<uniform> f:F;
@group(0) @binding(1) var smp:sampler;
@group(0) @binding(2) var scmp:sampler_comparison;
@group(0) @binding(3) var smap:texture_depth_2d_array;
@group(0) @binding(4) var aot:texture_2d<f32>;
@group(0) @binding(5) var det:texture_2d<f32>;
@group(0) @binding(6) var<storage,read> bones:array<vec4f>;
@group(0) @binding(7) var<storage,read> men:array<vec4f>;
const PI=3.14159265;
fn hash(p:vec2f)->f32{let q=vec2u(vec2i(floor(p+.5))+40000);var n=(q.x*1597334677u)^(q.y*3812015801u);n=(n^(n>>15u))*2246822519u;n=n^(n>>13u);return f32(n>>8u)/16777216.;}
fn vn(p:vec2f)->f32{let i=floor(p);var u=fract(p);u=u*u*(3.-2.*u);return mix(mix(hash(i),hash(i+vec2f(1,0)),u.x),mix(hash(i+vec2f(0,1)),hash(i+vec2f(1,1)),u.x),u.y);}
fn ign(p:vec2f)->f32{return fract(52.9829189*fract(dot(p,vec2f(.06711056,.00583715))));}
fn lin(c:vec3f)->vec3f{return pow(max(c,vec3f(0.)),vec3f(2.2));}
fn lum(c:vec3f)->f32{return dot(c,vec3f(.2126,.7152,.0722));}
/* the edge of a stand roof, for what lies outside the shadow maps */
fn stand(p:vec3f)->f32{let s=f.sun.xyz;let k=s.y/max(abs(s.xz),vec2f(.001));let e=vec2f(select(75.3-p.x,p.x+7.3,s.x<0.),select(99.,p.z+7.3,s.z<0.));let h=p.y+e*k-vec2f(16.6);return smoothstep(-.9,.9,h.x)*smoothstep(-.9,.9,h.y);}
fn shTap(l:i32,uv:vec2f,z:f32)->f32{return textureSampleCompareLevel(smap,scmp,uv,l,z);}
/* soft edges that widen with the distance to what throws the shadow */
fn shMap(l:i32,p:vec3f,n:vec3f,px:vec2f,soft:f32,bias:f32)->vec2f{let q=f.sm[l]*vec4f(p+n*bias,1.);let c=q.xyz/q.w;let uv=c.xy*vec2f(.5,-.5)+.5;if(q.w<=0.||any(uv<vec2f(.004))||any(uv>vec2f(.996))||c.z>1.){return vec2f(1.,0.);}
 let a=ign(px)*6.2831853;var bl=0.;var bn=0.;let R=soft;let dim=vec2f(textureDimensions(smap));
 for(var i=0;i<8;i++){let r=sqrt((f32(i)+.5)/8.)*R;let t=a+f32(i)*2.399963;let u=uv+vec2f(cos(t),sin(t))*r;let d=textureLoad(smap,vec2i(u*dim),l,0);if(d<c.z){bl+=d;bn+=1.;}}
 if(bn<.5){return vec2f(1.,1.);}
 let w=clamp((c.z-bl/bn)*f.foc.w*soft,.9/dim.x,R);var s=0.;for(var i=0;i<14;i++){let r=sqrt((f32(i)+.5)/14.)*w;let t=a+f32(i)*2.399963;s+=shTap(l,uv+vec2f(cos(t),sin(t))*r,c.z);}
 return vec2f(s/14.,1.);}
fn sunSh(p:vec3f,n:vec3f,px:vec2f)->f32{let st=stand(p);if(f.on.x<.5){return st;}let a=shMap(0,p,n,px,.010,.025);if(a.y>.5){return a.x*st;}let b=shMap(1,p,n,px,.0025,.10);return min(st,mix(1.,b.x,b.y));}
fn skyc(d:vec3f)->vec3f{let y=max(d.y,0.);var c=mix(f.fog.rgb,f.sky.rgb,pow(y,.5));let s=max(dot(d,f.sun.xyz),0.);if(f.t.y<.5){c+=f.sunC.rgb*(pow(s,8.)*.06+pow(s,220.)*.9);}return c;}
/* what a mirror would show: sky above, dark stands along the horizon, the pitch below */
fn env(r:vec3f,ro:f32)->vec3f{let up=smoothstep(-.12,.10+ro*.4,r.y);let wall=smoothstep(.55+ro*.3,.10,r.y);let st=mix(vec3f(.05,.06,.08),f.sky.rgb*.16,.5)*(1.-f.t.y*.6);var c=mix(skyc(normalize(vec3f(r.x,max(r.y,.02),r.z))),st,wall*.85);
 if(f.t.y>.5){/* the lamp rows light up in anything that shines */for(var i=0;i<4;i++){let l=normalize(f.lp[i].xyz-vec3f(34.,1.,52.5));c+=f.sunC.rgb*pow(max(dot(r,l),0.),mix(260.,14.,sqrt(ro)))*mix(6.,.5,sqrt(ro));}}
 return mix(f.gnd.rgb,c,up);}
fn ambi(n:vec3f)->vec3f{let u=n.y*.5+.5;return mix(f.gnd.rgb,f.sky.rgb*.55+f.fog.rgb*.45,u*u*(3.-2.*u));}
struct M{alb:vec3f,ro:f32,f0:vec3f,sheen:f32,sss:vec3f,ao:f32,back:vec3f};
fn ggx(nh:f32,a:f32)->f32{let a2=a*a;let d=nh*nh*(a2-1.)+1.;return a2/(PI*d*d);}
fn vis(nv:f32,nl:f32,a:f32)->f32{let k=a*.5;return .25/((nv*(1.-k)+k)*(nl*(1.-k)+k));}
fn one(m:M,N:vec3f,V:vec3f,L:vec3f,C:vec3f,s:f32)->vec3f{let nl0=dot(N,L);let nl=max(nl0,0.);let nv=max(dot(N,V),.001);let H=normalize(L+V);let nh=max(dot(N,H),0.);let vh=max(dot(V,H),0.);
 /* skin: light wraps round the edge, red furthest */let w=m.sss;let df=clamp((vec3f(nl0)+w)/((1.+w)*(1.+w)),vec3f(0.),vec3f(1.));
 let a=max(m.ro*m.ro,.02);let fr=m.f0+(1.-m.f0)*pow(1.-vh,5.);var c=m.alb*df*(1.-fr)*mix(vec3f(s),vec3f(s,s*s,s*s),step(.05,w.r)*.35)+fr*ggx(nh,a)*vis(nv,max(nl,.001),a)*nl*s*PI;
 /* cloth: fine fibres that catch the light along the outline (Charlie) */if(m.sheen>0.){let iv=1./.42;let sn=max(1.-nh*nh,.0078);let D=(2.+iv)*pow(sn,iv*.5)/(2.*PI);c+=m.alb*m.sheen*D/(4.*(nl+nv-nl*nv))*nl*s*PI;}
 c+=m.back*pow(max(dot(-V,L),0.),3.)*s;return c*C;}
fn shade(m:M,P:vec3f,N:vec3f,V:vec3f,px:vec2f)->vec3f{var ao=m.ao;if(f.on.y>.5){ao*=textureLoad(aot,vec2i(px*f.res.w),0).r;}
 if(f.on.z<.5){/* the light as it is in the game today */var s=stand(P);if(f.on.x>.5){s=sunSh(P,N,px);}if(N.y>.98&&P.y<.05){s=mix(.62,1.,s);}let nl=max((dot(N,f.sun.xyz)+.1)/1.1,0.);let H=normalize(f.sun.xyz+V);return m.alb*(mix(f.gnd.rgb,f.sky.rgb,N.y*.5+.5)*ao+f.sunC.rgb*nl*s)+f.sunC.rgb*pow(max(dot(N,H),0.),24.)*.02*s;}
 var c=vec3f(0.);if(f.t.y<.5){c+=one(m,N,V,f.sun.xyz,f.sunC.rgb,sunSh(P,N,px));}
 else{for(var i=0;i<4;i++){let d=f.lp[i].xyz-P;let l2=dot(d,d);let L=d/sqrt(l2);var s=1.;if(f.on.x>.5){let q=shMap(i,P,N,px,.0045,.05);s=q.x;}c+=one(m,N,V,L,f.sunC.rgb*f.lp[i].w*5200./l2,s);}}
 let nv=max(dot(N,V),.001);let R=reflect(-V,N);let fr=m.f0+(max(vec3f(1.-m.ro),m.f0)-m.f0)*pow(1.-nv,5.)*(1.-m.ro*.5);
 /* light that bounces between close surfaces keeps their colour */let mb=max(vec3f(ao),((ao*(2.0404*m.alb-.3324)-4.7951*m.alb+.6417)*ao+2.7552*m.alb+.6903)*ao);
 c+=m.alb*ambi(N)*mb*(1.+m.sheen*pow(1.-nv,3.)*1.5)+env(R,m.ro)*fr*clamp(ao+pow(nv+ao,exp2(-16.*m.ro-1.))-1.,0.,1.);return c;}
fn haze(c0:vec3f,P:vec3f)->vec3f{/* one broken pixel would spread through the blur */var c=c0;if(!(c.x>=0.&&c.y>=0.&&c.z>=0.&&c.x<1e4&&c.y<1e4&&c.z<1e4)){c=vec3f(0.02);}c=min(c,vec3f(60.));let d=length(f.eye.xyz-P);let k=1.-exp(-max(0.,d-20.)*f.fog.w);return mix(c,f.fog.rgb,k);}
fn mat0()->M{return M(vec3f(.5),.8,vec3f(.04),0.,vec3f(0.),1.,vec3f(0.));}
`;
// skinned men: the same skeleton and the same bodies as in the game
const SKIN=`
struct SI{@location(0) p:vec4f,@location(1) n:vec4f,@location(2) u:vec2f,@location(3) k:vec2f,@location(4) b:vec4u,@location(5) w:vec4f};
struct SO{@builtin(position) c:vec4f,@location(0) P:vec3f,@location(1) N:vec3f,@location(2) q:vec3f,@location(3) u:vec2f,@location(4) k:vec2f,@location(5) @interpolate(flat) z:i32,@location(6) @interpolate(flat) id:u32};
fn skin(i:SI,id:u32)->SO{let z=i32(i.p.w*32767.+.5);let n=i.n.xyz;var q=i.p.xyz*2.;let fat=men[id*24u+17u].w;let gl=men[id*24u+22u];
 if(z!=5&&z!=6&&z!=7&&z<10){let a=select(1.,1.-smoothstep(1.36,1.47,i.p.y*2.),z==1);let b=select(select(0.,smoothstep(.16,.27,abs(i.p.x*2.)),z<3),1.,z==0);q+=n*(fat*a*mix(1.,step(0.,fat),b)*select(1.,.3,z==8)+select(select(0.,gl.y*.006,z==4),gl.x*.0055,z==8));}
 let p=vec4f(q,1.);var a=vec4f(0.);var b=a;var c=a;let o=id*165u;for(var j=0;j<4;j++){let k=o+i.b[j]*3u;a+=bones[k]*i.w[j];b+=bones[k+1u]*i.w[j];c+=bones[k+2u]*i.w[j];}
 var r:SO;r.P=vec3f(dot(a,p),dot(b,p),dot(c,p));r.N=vec3f(dot(a.xyz,n),dot(b.xyz,n),dot(c.xyz,n));r.q=q;r.u=i.u;r.k=i.k*2.;r.z=z;r.id=id;return r;}
`;
const W={};
W.men=COMMON+SKIN+`
@group(1) @binding(0) var bt:texture_2d<f32>;@group(1) @binding(1) var bn:texture_2d<f32>;@group(1) @binding(2) var bm:texture_2d<f32>;@group(1) @binding(3) var kit:texture_2d_array<f32>;@group(1) @binding(4) var ha:texture_2d_array<f32>;@group(1) @binding(5) var hn:texture_2d_array<f32>;@group(1) @binding(6) var be:texture_2d<f32>;@group(1) @binding(7) var ht:texture_2d<f32>;
@vertex fn vs(i:SI,@builtin(instance_index) id:u32)->SO{var r=skin(i,id);r.c=f.vp*vec4f(r.P,1.);return r;}
@vertex fn vsS(i:SI,@builtin(instance_index) id:u32)->@builtin(position) vec4f{let l=id/64u;let r=skin(i,id%64u);return f.sm[l]*vec4f(r.P,1.);}
fn bump(P:vec3f,N:vec3f,u:vec2f,nm:vec3f)->vec3f{let dx=dpdx(P);let dy=dpdy(P);let ux=dpdx(u);let uy=dpdy(u);let r1=cross(dy,N);let r2=cross(N,dx);let T=r1*ux.x+r2*uy.x;let B=r1*ux.y+r2*uy.y;let im=inverseSqrt(max(max(dot(T,T),dot(B,B)),1e-20));/* down is up in WebGPU's picture: the frame is mirrored */return normalize(-T*im*nm.x+B*im*nm.y+N*nm.z);}
@fragment fn fsB(i:SO,@builtin(front_facing) ff:bool)->@location(0) vec4f{let o=i.id*24u;let V=normalize(f.eye.xyz-i.P);var N=normalize(i.N);let inn=dot(N,V)<-.15&&!ff;if(inn){N=-N;}
 let t=textureSampleBias(bt,smp,i.u,-.5).rgb;let mp=textureSample(bm,smp,i.u).rgb;let kt=textureSampleBias(kit,smp,i.k,i32(men[o+16u].w),-.8).rgb;var nm=textureSample(bn,smp,i.u).xyz*2.-1.;let sk=men[o+16u].rgb;let gl=men[o+22u].xy;let z=i.z;
 var m=mat0();var b:vec3f;let wr=dot(vec3f(abs(i.q.x),i.q.yz)-vec3f(.584,1.049,.079),vec3f(.632,-.679,.368));let hand=(z==4||z==8)&&wr>0.;let arm=z==4||z==8;let g=select(0.,gl.x,hand);let sl=select(0.,select(gl.y,0.,hand),arm);
 if(z==5){b=lin(t*men[o+8u].rgb)*.8;m.ro=.34;m.f0=vec3f(.05);}
 else if(arm||z==9){b=lin(t*sk/.62);if(g+sl>.5){b=lin(select(men[o+12u].rgb,men[o+11u].rgb,hand))*.88;m.sheen=.25;m.ro=.8;nm=vec3f(nm.xy*.35,nm.z);}else{m.sss=vec3f(.34,.16,.10);m.ro=.46;m.f0=vec3f(.03);}}
 else{var c=men[o+6u].rgb;if(z==1){c=kt;}else if(z==0){c=men[o+5u].rgb;}else if(z==2){c=men[o+3u].rgb;}
  var tr=mp.g;if(z==0||(z==2&&gl.y>.5)){tr=0.;}c=mix(c,select(men[o+4u].rgb,men[o+7u].rgb,z==3),tr);if(z==0){c=mix(c,men[o+14u].rgb,men[o+13u].z*smoothstep(.024,.021,abs(i.q.z-.004))*smoothstep(.115,.125,abs(i.q.x)));}
  b=lin(c*(mp.r*1.2)*select(1.,.4,inn))*.95;m.sheen=select(.30,.16,z==3);m.ro=.72;m.f0=vec3f(.035);
  /* knitted cloth: a fine weave up close, folds from the picture */let wv=i.k*vec2f(900.,450.);let fw=max(fwidth(wv.x),fwidth(wv.y));let we=(sin(wv.x*3.14)*sin(wv.y*3.14))*(1.-smoothstep(.35,.9,fw));b*=1.+.07*we;nm=vec3f(nm.xy*1.05,nm.z);}
 m.alb=mix(vec3f(lum(b)),b,.96);N=bump(i.P,N,i.u,nm);m.ao=mix(.75,1.,smoothstep(0.,.9,i.q.y));return vec4f(haze(shade(m,i.P,N,V,i.c.xy),i.P),1.);}
@fragment fn fsH(i:SO)->@location(0) vec4f{let o=i.id*24u;let V=normalize(f.eye.xyz-i.P);var N=normalize(i.N);if(dot(N,V)<-.2){N=-N;}let sk=men[o+16u].rgb;let hr=men[o+18u].rgb;let hl=men[o+18u].w;let sf=men[o+17u].rgb;let ly=vec2i(men[o+22u].zw);let bd=men[o+19u];let z=i.z;let lm=vec3f(.3,.59,.11);var m=mat0();
 if(z==6){m.alb=lin(textureSample(ha,smp,i.u,ly.y).rgb)*sf;m.sss=vec3f(.34,.16,.10);m.ro=.5;m.f0=vec3f(.03);return vec4f(haze(shade(m,i.P,N,V,i.c.xy),i.P),1.);}
 let t=textureSampleBias(ha,smp,i.u,ly.x,-.6);var n4=textureSample(hn,smp,i.u,ly.x);n4.b=clamp((1.-t.a)*2.008,0.,1.);var b=lin(t.rgb);var hg=0.;
 if(z==7||z==12){let hm=select(n4.b*smoothstep(.555,.525,i.u.y),1.,z==12);hg=hm;var r=dot(b,lm)*hl;r=select(min(1.+(r-1.)*.5,mix(1.,mix(2.1,1.12,smoothstep(.06,.42,dot(hr,lm))),smoothstep(.70,1.,hm))),pow(max(r,0.),.75),r<1.);if(r<1.){r=mix(r,1.,.5*smoothstep(.06,.32,dot(hr,lm)));}r=min(r,mix(1.35,9.,smoothstep(.012,.07,dot(hr,lm))));if(hm>.001){b=hr*max(r,.16)*mix(vec3f(1.),vec3f(1.05,.92,.78),clamp(1.-r,0.,1.)*.8);}
  if(z==7&&hm<.995){let q=vec2f(abs(i.u.x-.5),i.u.y);let fa=textureSampleBias(ha,smp,i.u,ly.y,-.6);var fc=lin(fa.rgb)*sf;var n2=textureSample(hn,smp,i.u,ly.y).rgb;n2.b=clamp((1.-fa.a)*2.008,0.,1.);var pl=lin(textureSampleLevel(ha,smp,vec2f(.75,.80),ly.y,3.).rgb)*sf;pl*=1.+(vn(i.q.xy*38.+i.q.zz*31.)-.5)*.07;
   fc=mix(fc,pl,smoothstep(0.,.12,n2.b));if(i.u.y>.583&&(i.u.x>.26||i.u.y<.62)){fc=pl;}n4=vec4f(mix(n2.xy,n4.xy,hm),n4.zw);
   if(bd.y>0.){var bu=clamp((i.u-vec2f(.25,.25976))/vec2f(.5,.375),vec2f(.005),vec2f(.995));let b2=vec2f(bu.x,.5+bu.y*.5);bu.y*=.5;let w1=vec4f(textureSampleBias(be,smp,bu,-.7).rgb,textureSampleBias(be,smp,b2,-.7).r);let rg=select(1.,smoothstep(.084,.066,q.x)*smoothstep(.420,.404,q.y),bd.z>.5);let d=clamp(dot(w1,men[o+20u])*bd.y*rg,0.,1.);fc=mix(fc*mix(vec3f(1.),vec3f(.74,.70,.68),d*.7),men[o+21u].rgb*(.8+.4*d),d*.94);hg=max(hg,d);}
   b=mix(fc,b,hm);}}
 else if(z==10){let d=length(i.u-vec2f(.263,.932));let g=dot(b,lm);if(d>.0175){b=mix(vec3f(g),b,.6)*.92;}}
 let nx=n4.xy*2.-1.;let nm=vec3f(nx,sqrt(max(.05,1.-dot(nx,nx))));N=bump(i.P,N,i.u,nm);m.alb=b;m.sss=vec3f(.34,.16,.10)*(1.-hg);m.ro=mix(.46,.80,hg);m.f0=vec3f(.03);if(z==10){m.ro=.12;m.sss=vec3f(0.);}
 return vec4f(haze(shade(m,i.P,N,V,i.c.xy),i.P),1.);}
@fragment fn fsL(i:SO)->@location(0) vec4f{let o=i.id*24u;let t=textureSampleBias(ht,smp,i.u,-.4);let al=clamp((t.a-.5)/max(fwidth(t.a),.08)+.5,0.,1.);if(al<.02){discard;}let hr=men[o+18u].rgb;let r=clamp(pow(dot(lin(t.rgb),vec3f(.3,.59,.11))*men[o+18u].w,.75),.2,1.4);var m=mat0();m.alb=hr*r;m.ro=.6;let V=normalize(f.eye.xyz-i.P);var N=normalize(i.N);if(dot(N,V)<0.){N=-N;}return vec4f(haze(shade(m,i.P,N,V,i.c.xy),i.P),al);}
`;
const SV=`struct VI{@location(0) p:vec3f,@location(1) n:vec3f,@location(2) u:vec2f,@location(3) c:vec3f};
struct O{col:vec4f,uv:vec4f,/* rough, emissive, ball, blend */k:vec4f,m:mat4x4f};@group(1) @binding(0) var<uniform> ob:O;@group(1) @binding(1) var tx:texture_2d<f32>;
struct VO{@builtin(position) c:vec4f,@location(0) P:vec3f,@location(1) N:vec3f,@location(2) u:vec2f,@location(3) v:vec3f,@location(4) o:vec3f};
@vertex fn vs(i:VI)->VO{var r:VO;let w=ob.m*vec4f(i.p,1.);r.P=w.xyz;r.N=(ob.m*vec4f(i.n,0.)).xyz;r.u=i.u;r.v=i.c;r.o=i.n;r.c=f.vp*w;return r;}
@vertex fn vsS(i:VI,@builtin(instance_index) id:u32)->@builtin(position) vec4f{return f.sm[id/64u]*ob.m*vec4f(i.p,1.);}
`;
W.obj=COMMON+SV+`
@fragment fn fs(i:VO)->@location(0) vec4f{let V=normalize(f.eye.xyz-i.P);var N=normalize(i.N);if(dot(N,V)<0.&&ob.k.z<.5){N=-N;}let t=textureSample(tx,smp,i.u*ob.uv.xy+ob.uv.zw);var b=t.rgb*ob.col.rgb*i.v;var m=mat0();m.ro=ob.k.x;
 if(ob.k.z>.5){let q=normalize(i.o);var mx=0.;let g=1.618;var D=array<vec3f,6>(vec3f(0,1,g),vec3f(0,-1,g),vec3f(1,g,0),vec3f(-1,g,0),vec3f(g,0,1),vec3f(g,0,-1));for(var j=0;j<6;j++){mx=max(mx,abs(dot(q,normalize(D[j]))));}b=mix(vec3f(.93),vec3f(.05,.06,.08),smoothstep(.905,.915,mx)*mix(1.,.35,smoothstep(.10,.32,length(fwidth(q)))))*(.9+.1*smoothstep(.83,.86,mx));m.ro=.38;m.f0=vec3f(.05);}
 b=lin(b);let em=b*ob.k.y;
 if(ob.k.z<.5&&ob.k.w<.5&&ob.k.y<.05){/* concrete, steel and paint are never one flat colour: streaks downwards, blotches, dust near the ground */let w=select(vec2f(i.P.x+i.P.z,i.P.y),i.P.xz,abs(N.y)>.6);let fp=max(fwidth(w.x),fwidth(w.y));var g=vn(w*.45)*.5+vn(w*2.1)*.3+mix(vn(w*11.),.5,smoothstep(.3,1.,fp*11.))*.2;if(abs(N.y)<.4){g=mix(g,vn(vec2f(w.x*3.,w.y*.25)),.45);}b*=.72+.56*g;m.ro=clamp(m.ro+(g-.5)*.25,.2,1.);
  /* it gets darker in under a roof */let e=max(max(-6.-i.P.x,i.P.x-74.),max(-6.-i.P.z,i.P.z-111.));m.ao*=mix(1.,.62,smoothstep(0.,17.,e)*smoothstep(18.,9.,i.P.y));}
 m.alb=b;var c=shade(m,i.P,N,V,i.c.xy)*select(1.,.65,f.t.y>.5&&i.P.y>1.4&&abs(i.P.x-34.)>40.)+em;return vec4f(haze(c,i.P),t.a);}
`;
W.ground=COMMON+SV+`
@fragment fn fs(i:VO)->@location(0) vec4f{let wp=i.P.xz;let V=normalize(f.eye.xyz-i.P);let t=lin(textureSample(tx,smp,i.u).rgb);let fp=max(length(dpdx(wp)),length(dpdy(wp)));
 let ln=smoothstep(.12,.36,min(t.r,t.b));let tu=smoothstep(.56,.8,t.g/(t.r+t.b+.05));var m=mat0();var N=vec3f(0.,1.,0.);
 let d1=textureSampleBias(det,smp,wp*vec2f(.20,.62),-.6).g/.504-1.;let d2=textureSampleBias(det,smp,mat2x2f(.8,-.6,.6,.8)*wp*.085+.37,0.).g/.504-1.;let d3=textureSampleBias(det,smp,mat2x2f(.6,-.8,.8,.6)*wp*vec2f(.62,1.5)+vec2f(.13,.71),-.6).g/.504-1.;
 let tuft=clamp(1.+d1*.9+d2*.35+d3*.95,.35,1.8);
 if(f.on.w<.5){let l=dot(t,vec3f(.3,.55,.15));let tt=clamp(1.+d1*.8+d2*.3+d3*.85,.4,1.7);var b=mix(mix(l*vec3f(.300,.435,.150),t*vec3f(.70,.60,.40),.12)*tt*1.02,t,ln);m.alb=mix(t,b,max(tu,ln));m.ro=.95;m.f0=vec3f(.02);return vec4f(haze(shade(m,i.P,N,V,i.c.xy),i.P),1.);}
 /* the mower bends the blades one way, then back: the stripes are the light in them, not paint, and swap sides when you see them from the other end */
 let inn=step(-1.5,wp.y)*step(wp.y,106.5);let zz=wp.y/5.25+(vn(wp*vec2f(.9,2.))-.5)*.05;let tri=abs(fract(zz*.5)-.5)*2.;let s=mix(1.,smoothstep(.47,.53,tri)*2.-1.,inn);let lean=vec3f(0.,0.,s);
 let vd=dot(V,lean);let ld=dot(f.sun.xyz,lean)*(1.-f.t.y);
 let a=vn(wp*.13)*.6+vn(mat2x2f(.8,-.6,.6,.8)*wp*.41+9.)*.4;let p2=vn(mat2x2f(.6,-.8,.8,.6)*wp*.07+4.)*.55+vn(wp*.23+17.)*.3+vn(wp*1.7+3.)*.15;let fine=mix(vn(wp*23.),.5,smoothstep(.35,1.,23.*fp));
 var g=mix(vec3f(.034,.098,.019),vec3f(.052,.116,.022),smoothstep(.25,.8,a));g*=.84+.34*p2;g=mix(g,vec3f(.13,.125,.045),smoothstep(.62,.95,vn(wp*3.7)*.5+vn(wp*9.1+3.)*.5)*.35);
 /* played on: thin and trodden in front of goal and in the middle */let gz=vec2f(wp.x-34.,min(wp.y,105.-wp.y));let wear=exp(-dot(gz*vec2f(.26,.36)-vec2f(0.,.7),gz*vec2f(.26,.36)-vec2f(0.,.7)))*.8+exp(-dot((wp-vec2f(34.,52.5))*vec2f(.05,.09),(wp-vec2f(34.,52.5))*vec2f(.05,.09)))*.18;let wk=smoothstep(.45,.85,wear+(vn(wp*2.3)*.6+vn(wp*6.1)*.4-.5)*.8)*wear;
 g=mix(g,vec3f(.115,.098,.045)*(.75+.5*fine),clamp(wk*.7,0.,.75));
 /* looking along the blades you see their sides, bright; against them the dark gaps between */
 g*=1.-vd*.17;g*=1.-.05*s;g*=1.+ld*.06;let gap=mix(1.,tuft*.92,.85);g*=gap;
 var out_=mix(g,t,clamp(1.-tu-ln,0.,1.));out_=mix(out_,vec3f(.62,.64,.60)*(.78+.24*tuft),ln*.94);
 m.alb=out_;m.ro=mix(.95,.8,ln);m.f0=vec3f(.012);m.ao=mix(clamp(.62+.4*tuft,.5,1.),1.,ln);m.sheen=.03*tu;m.back=vec3f(.030,.052,.004)*tu*tuft;
 let na=vec2f(dpdx(tuft),dpdy(tuft));N=normalize(vec3f((vn(wp*6.3)-.5)*.10+(fine-.5)*.16,1.,s*.10*tu+(vn(wp*5.1+9.)-.5)*.10));
 if(f.t.w>0.){m.alb*=mix(1.,.62,f.t.w);let pool=smoothstep(.46,.72,p2*.6+a*.4);m.ro=mix(m.ro,mix(.34,.14,pool),f.t.w);N=normalize(mix(N,vec3f(0.,1.,0.),f.t.w*.6*pool));m.f0=vec3f(.04);}
 let e=min(wp-vec2f(-4.4,-4.5),vec2f(72.4,109.5)-wp);let q=max(min(e.x,e.y),0.);m.ao*=1.-.42*exp(-q*q*.55);
 return vec4f(haze(shade(m,i.P,N,V,i.c.xy),i.P),1.);}
`;
// real blades, only where the camera is close enough to see one: a square of grass that follows the eye
W.blade=COMMON+`
struct VO{@builtin(position) c:vec4f,@location(0) P:vec3f,@location(1) N:vec3f,@location(2) h:f32,@location(3) v:vec3f};
@group(1) @binding(0) var gt:texture_2d<f32>;
@vertex fn vs(@builtin(vertex_index) vi:u32,@builtin(instance_index) id:u32)->VO{let n=u32(f.t.z);let cell=f.foc.z;let gx=vec2f(f32(id%n),f32(id/n))-f32(n)*.5;let c0=floor(f.foc.xy/cell)+gx;let r=vec2f(hash(c0),hash(c0+71.));let r2=hash(c0+191.);let wp=(c0+r)*cell;
 let tri=abs(fract(wp.y/5.25*.5)-.5)*2.;let s=select(-1.,1.,tri>.5);let uv=(wp+vec2f(f.cf.w))/vec2f(68.+2.*f.cf.w,105.+2.*f.cf.w);let t=lin(textureSampleLevel(gt,smp,uv,0.).rgb);let ln=smoothstep(.12,.36,min(t.r,t.b));
 let far=smoothstep(f32(n)*cell*.5,f32(n)*cell*.30,length(wp-f.foc.xy));let H=(.036+.034*r2)*far;let a=r.x*6.283;var side=vec3f(cos(a),0.,sin(a));/* turned a little towards the eye, so no blade is a hair line */let to=normalize(f.eye.xyz-vec3f(wp.x,0.,wp.y));side=normalize(mix(side,cross(vec3f(0.,1.,0.),to),.55));
 let k=array<vec2f,5>(vec2f(-1.,0.),vec2f(1.,0.),vec2f(-.72,.5),vec2f(.72,.5),vec2f(0.,1.))[vi];let w=.0052*(.8+.5*r.y);let bend=(vec3f(0.,0.,s)*.45+vec3f(sin(f.t.x*1.7+wp.x*.9)*.05+(r.y-.5)*.7,0.,(r2-.5)*.7))*H;
 var P=vec3f(wp.x,0.,wp.y)+side*k.x*w+vec3f(0.,k.y*H,0.)+bend*k.y*k.y;var o:VO;o.P=P;o.h=k.y;o.N=normalize(vec3f(0.,1.,0.)+cross(side,vec3f(0.,1.,0.))*.22+side*k.x*.2);let pv=vn(wp*.13)*.6+vn(wp*.41+9.)*.4;let tu=smoothstep(.56,.8,t.g/(t.r+t.b+.05));
 var g=mix(vec3f(.034,.104,.019),vec3f(.058,.130,.024),smoothstep(.2,.8,pv*.6+r2*.4));g=mix(g,vec3f(.16,.15,.055),step(.93,r.x)*.7);g*=1.-dot(to,vec3f(0.,0.,s))*.22;o.v=mix(g,vec3f(.66,.68,.63),ln*.95);if(max(tu,ln)<.5||far<.02){P.y=-5.;}o.c=f.vp*vec4f(P,1.);return o;}
@fragment fn fs(i:VO)->@location(0) vec4f{var m=mat0();m.alb=i.v*mix(.40,1.12,i.h);m.ro=1.;m.f0=vec3f(.004);m.ao=mix(.35,.9,i.h);m.back=i.v*vec3f(.8,1.1,.2)*.35;let V=normalize(f.eye.xyz-i.P);return vec4f(haze(shade(m,i.P,normalize(i.N),V,i.c.xy),i.P),1.);}
`;
W.fan=COMMON+`
@group(1) @binding(0) var tx:texture_2d<f32>;
struct VI{@location(0) i:vec4f,@location(1) c:vec4f,@location(2) s:vec4f};struct VO{@builtin(position) c:vec4f,@location(0) u:vec2f,@location(1) a:vec3f,@location(2) b:vec3f,@location(3) P:vec3f,@location(4) h:vec4f};
fn h(x:f32)->f32{return fract(sin(x*91.7)*4375.5);}
@vertex fn vs(v:VI,@builtin(vertex_index) vi:u32)->VO{let r=v.i.w;let calm=step(r,1.);let a=h(r+.13);let b=h(r+.57);let c=h(r+.91);let T=f.t.x;var pose=0.;let beat=T*(5.4+2.*a)+r*40.;if(c<.05){pose=5.;}else if(c<.14){pose=1.+step(0.,sin(beat));}pose*=calm;
 let who=floor(a*7.999);let col=pose+select(0.,6.,who>3.5);let row=who%4.;var flip=step(.5,c);let q0=v.i.xyz;var d=f.eye.xyz-q0;d.y=0.;let L=length(d);d/=max(L,.01);var pw=vec2f(clamp(q0.x,6.,62.),clamp(q0.z,6.,99.))-q0.xz;pw/=max(length(pw),.01);let ca=dot(pw,d.xz);let sa=dot(pw,vec2f(d.z,-d.x));let view=select(select(2.,1.,ca>-.62),0.,ca>.62);if(view==1.){flip=select(0.,1.,sa<0.);}
 let rt=vec3f(d.z,0.,-d.x);let up=normalize(vec3f(0.,1.,0.)+d*-.18*clamp((f.eye.y-q0.y)/max(L,1.),0.,1.2));let k=array<vec2f,4>(vec2f(-.5,0.),vec2f(.5,0.),vec2f(-.5,1.),vec2f(.5,1.))[vi];let s=1.94+.22*c;let lean=sin(T*(1.1+b)+r*20.)*.02;let q=q0+rt*(k.x*s*.6364+lean*k.y)+up*(k.y*s*.93+.04+sin(T*1.5+r*31.)*.01);
 var o:VO;o.u=vec2f((col+mix(k.x+.5,.5-k.x,flip))/12.,(view*4.+row+1.-k.y*.93)/12.);o.a=v.c.rgb;o.b=v.s.rgb;o.P=q;o.h=vec4f(k,b,h(r+.33));o.c=f.vp*vec4f(q,1.);return o;}
@fragment fn fs(i:VO)->@location(0) vec4f{let t=textureSample(tx,smp,i.u);let al=clamp((t.a-.45)/max(fwidth(t.a),.04)+.5,0.,1.);if(al<.04){discard;}let d=clamp(1.-t.g-t.b,0.,1.);let dark=mix(vec3f(.17,.18,.23),vec3f(.34,.30,.27),i.h.z);var b=lin(i.a*t.g+i.b*t.b+dark*d)*t.r*t.r*1.35;b*=mix(.30,1.,smoothstep(.12,.78,i.h.y));
 let st=stand(i.P);let e=max(max(-9.-i.P.x,i.P.x-77.),-9.-i.P.z);let deep=mix(1.,.62,smoothstep(0.,16.,e));/* a round body, lit from the pitch side and from above, not a flat card */let n=normalize(normalize(f.eye.xyz-i.P)*.6+vec3f(0.,.7,0.)+vec3f(i.h.x*.8,0.,0.));
 var c=b*(ambi(n)*deep*1.9+f.sunC.rgb*select(.85*st*max(dot(n,f.sun.xyz),.1),.16*deep,f.t.y>.5));if(f.on.z<.5){c=b*(ambi(n)*1.35+f.sunC.rgb*.35*st);}
 if(f.t.y>.5&&i.h.w>.975&&fract(f.t.x*.21+i.h.z*7.)<.5){let q=(i.h.xy-vec2f(.07,.6))*vec2f(1.,1.5);c+=vec3f(3.,3.4,4.2)*exp(-dot(q,q)*620.);}return vec4f(haze(c,i.P),al);}
`;
W.sky=COMMON+`@vertex fn vs(@builtin(vertex_index) i:u32)->@builtin(position) vec4f{let p=vec2f(f32((i<<1u)&2u),f32(i&2u))*2.-1.;return vec4f(p,1.,1.);}
fn fb(p0:vec2f)->f32{var p=p0;var s=0.;var a=.5;for(var i=0;i<5;i++){s+=a*vn(p);p=mat2x2f(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}
@fragment fn fs(@builtin(position) c:vec4f)->@location(0) vec4f{let n=vec2f(c.x/f.res.x*2.-1.,1.-c.y/f.res.y*2.);let q=f.ivp*vec4f(n,1.,1.);let d=normalize(q.xyz/q.w-f.eye.xyz);var s=skyc(d);if(d.y>.01&&f.t.y<.5){let p=d.xz/(d.y+.16)*1.15+f.t.x*.006;let a=fb(p);let b=fb(p+f.sun.xz*.22);let k=smoothstep(.50,.80,a);s=mix(s,mix(f.fog.rgb*.75,f.sunC.rgb*.42,clamp(.6+(a-b)*2.6,.2,1.1)),k*smoothstep(.01,.18,d.y)*.9);}return vec4f(s,1.);}`;
// depth only, for the ambient occlusion
const FS_ONLY='';
W.gtao=`struct F{vp:mat4x4f,ivp:mat4x4f,eye:vec4f,sun:vec4f,sunC:vec4f,sky:vec4f,gnd:vec4f,fog:vec4f,res:vec4f,t:vec4f,on:vec4f,po:vec4f,foc:vec4f,sm:array<mat4x4f,4>,lp:array<vec4f,4>,cf:vec4f,cr:vec4f,cu:vec4f};
@group(0) @binding(0) var<uniform> f:F;@group(0) @binding(1) var dt:texture_depth_2d;@group(0) @binding(2) var o:texture_storage_2d<rgba8unorm,write>;
fn P(p:vec2i,D:vec2i)->vec3f{let q=clamp(p,vec2i(0),D-1);let d=textureLoad(dt,q,0);let n=vec2f((f32(q.x)+.5)/f32(D.x)*2.-1.,1.-(f32(q.y)+.5)/f32(D.y)*2.);let w=f.ivp*vec4f(n,d,1.);return w.xyz/w.w;}
fn ign(p:vec2f)->f32{return fract(52.9829189*fract(dot(p,vec2f(.06711056,.00583715))));}
/* ground truth ambient occlusion (Jimenez et al. 2016): for a few directions, how high is the horizon on both sides? */
@compute @workgroup_size(8,8) fn cs(@builtin(global_invocation_id) id:vec3u){let D=vec2i(textureDimensions(dt));let O=vec2i(textureDimensions(o));if(any(vec2i(id.xy)>=O)){return;}let c=vec2i(id.xy)*2;let dc=textureLoad(dt,min(c,D-1),0);if(dc>=1.){textureStore(o,id.xy,vec4f(1.));return;}
 let p=P(c,D);let l=P(c-vec2i(2,0),D);let r=P(c+vec2i(2,0),D);let u=P(c-vec2i(0,2),D);let b=P(c+vec2i(0,2),D);let dx=select(p-l,r-p,length(r-p)<length(p-l));let dy=select(p-u,b-p,length(b-p)<length(p-u));var N=normalize(cross(dy,dx));let V=normalize(f.eye.xyz-p);if(dot(N,V)<0.){N=-N;}
 let dist=length(f.eye.xyz-p);let R=1.15;let px=clamp(R*f.res.z/dist,3.,130.);let nz=ign(vec2f(id.xy));let nz2=ign(vec2f(id.yx)+17.);var vis=0.;let S=3;let T=5;
 for(var s=0;s<S;s++){let a=(f32(s)+nz)/f32(S)*3.14159265;let dr=vec2f(cos(a),sin(a));let wd=normalize(P(c+vec2i(dr*6.),D)-p+dr.x*1e-5);/* the slice: the plane through the eye and this direction */let ax=normalize(cross(wd,V));let sd=cross(V,ax);let pn=N-ax*dot(N,ax);let pl=max(length(pn),1e-4);let gn=sign(dot(pn,sd))*acos(clamp(dot(pn,V)/pl,-1.,1.));var h=vec2f(-1.);
  for(var t=0;t<T;t++){let k=(f32(t)+nz2)/f32(T);let q=max(k*k*px,1.5+f32(t));let o2=vec2i(round(dr*q));for(var e=0;e<2;e++){let g=select(-1,1,e==0);let v=P(c+o2*g,D)-p;let L=length(v);let co=dot(v/max(L,1e-4),V);let fo=clamp(1.-(L-R*.45)/(R*.75),0.,1.);h[e]=max(h[e],mix(-1.,co,fo));}}
  let sg=sign(dot(wd,sd)+1e-6);var h1=-acos(clamp(h[1],-1.,1.));var h2=acos(clamp(h[0],-1.,1.));let g2=gn*sg;h1=g2+max(h1-g2,-1.5707963);h2=g2+min(h2-g2,1.5707963);vis+=pl*.25*(-cos(2.*h1-g2)+cos(g2)+2.*h1*sin(g2)-cos(2.*h2-g2)+cos(g2)+2.*h2*sin(g2));}
 let ao=clamp(vis/f32(S),0.,1.);textureStore(o,id.xy,vec4f(pow(ao,1.35),fract(dist*8.),dist/400.,1.));}`;
W.blur=`@group(0) @binding(1) var i:texture_2d<f32>;@group(0) @binding(2) var o:texture_storage_2d<rgba8unorm,write>;@group(0) @binding(3) var dt:texture_depth_2d;@group(0) @binding(0) var<uniform> k:vec4f;
fn z(p:vec2i,D:vec2i)->f32{let d=textureLoad(dt,clamp(p*2,vec2i(0),D-1),0);return k.x*k.y/(k.y-d*(k.y-k.x));}
@compute @workgroup_size(8,8) fn cs(@builtin(global_invocation_id) id:vec3u){let O=vec2i(textureDimensions(o));let D=vec2i(textureDimensions(dt));let c=vec2i(id.xy);if(any(c>=O)){return;}let zc=z(c,D);var s=0.;var w=0.;for(var y=-2;y<=2;y++){for(var x=-2;x<=2;x++){let q=clamp(c+vec2i(x,y),vec2i(0),O-1);let a=exp(-abs(z(q,D)-zc)*(9./max(zc*.05,.4)))*exp(-f32(x*x+y*y)*.16);s+=textureLoad(i,q,0).r*a;w+=a;}}textureStore(o,id.xy,vec4f(s/max(w,1e-4),0.,0.,1.));}`;
const FSQ=`struct VO{@builtin(position) c:vec4f,@location(0) u:vec2f};@vertex fn vs(@builtin(vertex_index) i:u32)->VO{let p=vec2f(f32((i<<1u)&2u),f32(i&2u));var o:VO;o.c=vec4f(p*vec2f(2.,-2.)+vec2f(-1.,1.),0.,1.);o.u=p;return o;}@group(0) @binding(0) var s:sampler;@group(0) @binding(1) var t:texture_2d<f32>;`;
W.down=FSQ+`@fragment fn fs(i:VO)->@location(0) vec4f{let p=1./vec2f(textureDimensions(t));var c=textureSample(t,s,i.u).rgb*.125;for(var k=0;k<4;k++){let a=vec2f(f32(k%2)*2.-1.,f32(k/2)*2.-1.);c+=textureSample(t,s,i.u+a*p).rgb*.125;c+=textureSample(t,s,i.u+a*p*2.).rgb*.03125;}for(var k=0;k<4;k++){let a=array<vec2f,4>(vec2f(2.,0.),vec2f(-2.,0.),vec2f(0.,2.),vec2f(0.,-2.))[k];c+=textureSample(t,s,i.u+a*p).rgb*.0625;}/* one lone bright pixel must not flicker */return vec4f(min(c,vec3f(24.)),1.);}`;
W.up=FSQ+`@fragment fn fs(i:VO)->@location(0) vec4f{let p=1./vec2f(textureDimensions(t));var c=textureSample(t,s,i.u).rgb*.25;for(var k=0;k<4;k++){let a=vec2f(f32(k%2)*2.-1.,f32(k/2)*2.-1.);c+=textureSample(t,s,i.u+a*p).rgb*.0625;}for(var k=0;k<4;k++){let a=array<vec2f,4>(vec2f(1.,0.),vec2f(-1.,0.),vec2f(0.,1.),vec2f(0.,-1.))[k];c+=textureSample(t,s,i.u+a*p).rgb*.125;}return vec4f(c,.62);}`;
W.post=FSQ+COMMON.replace('diagnostic(off,derivative_uniformity);','').slice(0,COMMON.indexOf('@group(0) @binding(0)')-'diagnostic(off,derivative_uniformity);'.length)+`
@group(0) @binding(2) var bl:texture_2d<f32>;@group(0) @binding(3) var<uniform> f:F;@group(0) @binding(4) var dt:texture_depth_2d;
fn ign(p:vec2f)->f32{return fract(52.9829189*fract(dot(p,vec2f(.06711056,.00583715))));}
fn aces(x:vec3f)->vec3f{return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),vec3f(0.),vec3f(1.));}
/* AgX (Troy Sobotka), the short form by Benjamin Wrensch: bright colours go towards white instead of clipping */
fn agx(c:vec3f)->vec3f{var v=mat3x3f(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104)*c;v=clamp((log2(max(v,vec3f(1e-10)))+12.47393)/16.5,vec3f(0.),vec3f(1.));let x2=v*v;let x4=x2*x2;v=15.5*x4*x2-40.14*x4*v+31.96*x4-6.868*x2*v+.4298*x2+.1191*v-.00232;
 /* our own look: contrast, a little more colour, cool in the shade and warm in the light */let l=dot(v,vec3f(.2126,.7152,.0722));v=pow(max(v,vec3f(0.)),vec3f(f.cu.x));v=mix(vec3f(dot(v,vec3f(.2126,.7152,.0722))),v,f.cu.y);v*=mix(vec3f(.97,1.,1.05),vec3f(1.03,1.005,.965),smoothstep(.2,.75,l));
 v=mat3x3f(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116)*v;return clamp(v,vec3f(0.),vec3f(1.));}
fn zl(p:vec2i)->f32{let d=textureLoad(dt,clamp(p,vec2i(0),vec2i(textureDimensions(dt))-1),0);return f.cr.x*f.cr.y/(f.cr.y-d*(f.cr.y-f.cr.x));}
fn coc(z:f32)->f32{return clamp((z-f.po.w)/z*f.cr.z,-f.cr.w,f.cr.w);}
@fragment fn fs(i:VO)->@location(0) vec4f{let px=1./f.res.xy;var c=textureSampleLevel(t,s,i.u,0.).rgb;
 if(f.po.z>.5){/* the long lens of a tv camera: what is not in focus goes soft */let c0=abs(coc(zl(vec2i(i.c.xy))));var w=1.;var a=c;let r0=ign(i.c.xy)*6.283;for(var k=0;k<44;k++){let r=sqrt((f32(k)+.5)/44.)*f.cr.w;let g=r0+f32(k)*2.399963;let o=vec2f(cos(g),sin(g))*r;let q=vec2i(i.c.xy+o);let z=zl(q);let cq=abs(coc(z));let e=smoothstep(r-1.,r+1.,select(min(cq,c0*1.5+.5),cq,z<f.po.w));a+=textureSampleLevel(t,s,i.u+o*px,0.).rgb*e;w+=e;}c=a/w;}
 else{/* a touch of sharpness, as from a good camera */let n=textureSampleLevel(t,s,i.u+vec2f(0.,px.y),0.).rgb+textureSampleLevel(t,s,i.u-vec2f(0.,px.y),0.).rgb+textureSampleLevel(t,s,i.u+vec2f(px.x,0.),0.).rgb+textureSampleLevel(t,s,i.u-vec2f(px.x,0.),0.).rgb;let k=f.po.y*.16;let m=min(c,n*.25)*.5;c=max(c+(c-n*.25)*k*2.2,m);}
 if(f.po.x>0.){c=mix(c,textureSampleLevel(bl,s,i.u,0.).rgb,f.po.x);}c*=f.eye.w;var o:vec3f;if(f.po.y>.5){let q=i.u-.5;c*=1.-.34*dot(q,q)*1.6;o=agx(c);o+=(ign(i.c.xy+fract(f.t.x)*61.)-.5)*.016;}else{o=pow(aces(c*.95),vec3f(1./2.2))*.965+.022;}
 return vec4f(o,1.);}`;
if(typeof module!=='undefined')module.exports=W;
