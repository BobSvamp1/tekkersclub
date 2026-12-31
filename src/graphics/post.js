/* ---------- after the picture is drawn: a faint glow round what is bright, and a little darker towards the corners, as in a television picture ---------- */
/* The tone (aces in lighting.js) is set in every shader, so the picture here is finished and only light is added. One copy of the canvas, its own smaller sizes (mipmaps) as the soft
   picture, and one pass over it. No surface to draw on beside the canvas: a phone has lost its graphics over that. The first thing to go when a device cannot keep up (g3Frame),
   and with "Smooth" graphics it is never made */
const POVS=`#version 300 es
uniform vec2 uD;out vec2 u;out vec4 a,b,c,d;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);u=p*.5+.5;a=u.xyxy+vec4(4.,2.,-2.,4.)*uD.xyxy;b=u.xyxy-vec4(4.,2.,-2.,4.)*uD.xyxy;c=u.xyxy+vec4(14.,-7.,7.,14.)*uD.xyxy;d=u.xyxy-vec4(14.,-7.,7.,14.)*uD.xyxy;gl_Position=vec4(p,0.,1.);}`,
POFS=`#version 300 es
precision highp float;in vec2 u;in vec4 a,b,c,d;out vec4 o;uniform sampler2D uT;uniform vec4 uK;
/* only what is brighter than uK.x counts, fully from uK.y. The bias picks the smaller sizes: the pixels lie one to one, so it is the size itself */
vec3 lit(vec2 p,float b){vec3 s=texture(uT,p,b).rgb;return s*smoothstep(uK.x,uK.y,max(s.r,max(s.g,s.b)));}
void main(){vec3 g=lit(u,2.)*.12+(lit(a.xy,3.)+lit(a.zw,3.)+lit(b.xy,3.)+lit(b.zw,3.))*.13
 +(lit(c.xy,4.)+lit(c.zw,4.)+lit(d.xy,4.)+lit(d.zw,4.))*.10;
 vec2 q=u-.5;float v=1.-uK.w*smoothstep(.10,.52,dot(q,q));o=vec4(g*uK.z*v,v);}`;
function postDraw(g){if(g.noPost||!g.q||GFX.v==='smooth'||M.solo||M.wall)return;const gl=g.gl,L=g.W,W=g.cv.width,H=g.cv.height,/* it goes out over a second, so that nobody sees the picture jump */on=g.poOut?1-(performance.now()-g.poOut)/1000:1;if(on<=0){g.noPost=1;return}
 try{const P=g.po||(g.po={vao:gl.createVertexArray(),p:g3Prog(gl,[],POFS,POVS)});gl.activeTexture(gl.TEXTURE0);
  if(P.W!==W||P.H!==H){if(P.t)gl.deleteTexture(P.t);gl.bindTexture(gl.TEXTURE_2D,P.t=gl.createTexture());for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_NEAREST],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);gl.copyTexImage2D(gl.TEXTURE_2D,0,gl.RGB,0,0,W,H,0);P.W=W;P.H=H}
  else{gl.bindTexture(gl.TEXTURE_2D,P.t);gl.copyTexSubImage2D(gl.TEXTURE_2D,0,0,0,0,0,W,H)}
  gl.generateMipmap(gl.TEXTURE_2D);const nt=L.lamps,s=H/720;/* as wide a glow on every screen */
  gl.useProgram(P.p.p);gl.bindVertexArray(P.vao);gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.SRC_ALPHA);
  gl.uniform1i(P.p.U.uT,0);gl.uniform2f(P.p.U.uD,s/W,s/H);if(nt)gl.uniform4f(P.p.U.uK,.60,.95,.22*on,.13*on);else if(L.snow)gl.uniform4f(P.p.U.uK,.93,1.01,.05*on,.13*on);else gl.uniform4f(P.p.U.uK,.76,.98,.16*on,.13*on);
  gl.drawArrays(gl.TRIANGLES,0,3);if(!P.ok){P.ok=1;if(gl.getError())g.noPost=1}}
 catch(e){/* the picture is whole without it */g.noPost=1}
 gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.bindVertexArray(null)}
