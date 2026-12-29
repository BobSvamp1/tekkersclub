// Optional WebGL2 match pipeline. No game state, model changes or extra shadow maps.
window.TKUltra = (() => {
  const brdf = `
// GGX distribution, Schlick Fresnel and Smith masking for dielectric surfaces.
// Return reflected radiance relative to the engine's unit Lambert response.
vec3 ggx(vec3 base,vec3 n,vec3 v,vec3 l,float rough,float f0){
  vec3 h=normalize(v+l);
  float nl=max(dot(n,l),0.),nv=max(dot(n,v),.001),nh=max(dot(n,h),0.);
  float a=rough*rough,a2=a*a,d=nh*nh*(a2-1.)+1.;
  float k=(rough+1.)*(rough+1.)*.125;
  float f=f0+(1.-f0)*pow(clamp(1.-dot(v,h),0.,1.),5.);
  float spec=a2*f/(4.*d*d*mix(nv,1.,k)*mix(nl,1.,k));
  return nl*((1.-f)*base+spec);
}`;
  const vertex = `#version 300 es
out vec2 uv;
void main(){
  uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
  gl_Position=vec4(uv*2.-1.,0.,1.);
}`;
  const fragment = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 uv;
out vec4 outColor;
uniform sampler2D scene,depthMap;
uniform mat4 proj,view;
uniform vec3 eye,sun;
uniform vec2 pixel;
uniform vec4 lamps[4];
uniform vec4 settings; // focus distance, cinema, wet, lamp intensity
uniform vec2 roof;
vec3 ray(vec2 p){
  return vec3((p*2.-1.+proj[2].xy)/vec2(proj[0].x,proj[1].y),-1.);
}
// Include the oblique clip plane used to hide the near stand.
float distanceAt(vec2 p){
  float z=texture(depthMap,p).r;
  float den=z*2.-1.-dot(ray(p),vec3(proj[0].z,proj[1].z,proj[2].z));
  return z>=.999999||abs(den)<.000001?320.:clamp(proj[3].z/den,.05,320.);
}
vec3 world(vec2 p){return ray(p)*distanceAt(p);}
vec3 rgb(vec2 p){return texture(scene,p).rgb;}
float luma(vec3 x){return dot(x,vec3(.2126,.7152,.0722));}
float horizon(vec3 delta,vec3 n){
  float r2=dot(delta,delta);
  return max(0.,dot(delta,n)*inversesqrt(.0001+r2)-.13)*(1.-smoothstep(.01,.85,r2));
}
// Integrate air lighting up to the nearest visible surface. Lamp directions
// point from each real mast or rail toward the pitch.
vec3 air(vec3 dir,float len){
  float stepLen=min(len,135.)/10.;
  float glow=0.,sky=0.;
  float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
  for(int i=0;i<10;i++){
    vec3 p=eye+dir*((float(i)+jitter)*stepLen);
    float density=1.-smoothstep(8.,39.,p.y);
    vec2 h=p.y+(p.xz+7.3)*sun.y/max(abs(sun.xz),vec2(.01))-roof;
    sky+=density*smoothstep(-1.,1.,min(h.x,h.y));
    if(settings.w>0.)for(int j=0;j<4;j++){
      vec3 a=lamps[j].xyz;
      vec3 b=p-a;
      float r2=max(dot(b,b),.01);
      float cone=dot(b*inversesqrt(r2),normalize(vec3(34.,0.,52.5)-a));
      glow+=density*lamps[j].w*smoothstep(.82,.99,cone)/(1.+r2*.004);
    }
  }
  float forwardLight=pow(max(0.,dot(dir,sun)),6.);
  return stepLen*(vec3(1.,.86,.64)*sky*(.00026+.0011*forwardLight)*(1.-settings.w)
    +vec3(.69,.82,1.)*glow*settings.w*(.0028+.0022*settings.z));
}
void main(){
  vec3 pos=world(uv);
  vec3 n=cross(dFdx(pos),dFdy(pos));
  n*=inversesqrt(max(dot(n,n),1.e-14));
  vec3 c=rgb(uv),blur=c,bloom=vec3(0.);
  float count=1.,ao=0.,z=-pos.z;
  float radius=clamp(.17*proj[1].y/(z*pixel.y),1.5,20.);
  float focus=settings.x;
  float coc=settings.y*smoothstep(.10,.68,(z-focus)/max(focus,1.));
  float scale=clamp(.001/pixel.y,.6,2.);
  vec2 axis=vec2(1.,0.);
  for(int i=0;i<12;i++){
    axis=mat2(.8660254,.5,-.5,.8660254)*axis;
    vec2 d=axis*pixel;
    float ring=(i%2==0)?.52:1.;
    if(z<150.)ao+=horizon(world(uv+d*radius*ring)-pos,n);
    vec3 b=rgb(uv+d*ring*scale*10.);
    bloom+=b*smoothstep(.78,.97,luma(b));
    if(coc>.01){
      vec2 p=uv+d*ring*scale*5.*coc;
      float w=smoothstep(focus,focus*1.14,distanceAt(p));
      blur+=rgb(p)*w;count+=w;
    }
  }
  // Soften jagged diagonal edges on the single-sample colour target.
  vec3 a=rgb(uv+vec2(pixel.x,0.)),b=rgb(uv-vec2(pixel.x,0.));
  vec3 e=rgb(uv+vec2(0.,pixel.y)),f=rgb(uv-vec2(0.,pixel.y));
  float edge=smoothstep(.14,.55,length(vec2(luma(a-b),luma(e-f))));
  c=mix(c,(a+b+e+f)*.25,.25*edge);
  c=mix(c,blur/count,coc)*(1.-ao*.037);
  vec3 line=transpose(mat3(view))*pos;
  c+=air(normalize(line),length(line))+bloom*(.005+.007*settings.w);
  outColor=vec4(c,1.);
}`;
  function create(gl,compile,roof){
    const {p,U}=compile(gl,[],fragment,vertex);
    const lamps=new Float32Array(16);
    let fb,color,depth,width,height,disabled=false;
    function release(){
      if(fb)gl.deleteFramebuffer(fb);
      if(color)gl.deleteTexture(color);
      if(depth)gl.deleteTexture(depth);
      fb=color=depth=null;
    }
    function attach(texture,slot,format,filter){
      if(!texture)throw Error('Ultra texture allocation failed');
      gl.bindTexture(gl.TEXTURE_2D,texture);
      gl.texStorage2D(gl.TEXTURE_2D,1,format,width,height);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,filter);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,filter);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      gl.framebufferTexture2D(gl.FRAMEBUFFER,slot,gl.TEXTURE_2D,texture,0);
    }
    function begin(w,h){
      if(disabled||!w||!h)return false;
      if(fb&&width===w&&height===h){
        gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
        return true;
      }
      release();
      width=w;height=h;
      try{
        fb=gl.createFramebuffer();
        if(!fb)throw Error('Ultra framebuffer allocation failed');
        gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
        gl.activeTexture(gl.TEXTURE0);
        color=gl.createTexture();
        attach(color,gl.COLOR_ATTACHMENT0,gl.RGBA8,gl.LINEAR);
        depth=gl.createTexture();
        attach(depth,gl.DEPTH_ATTACHMENT,gl.DEPTH_COMPONENT24,gl.NEAREST);
        gl.bindTexture(gl.TEXTURE_2D,null);
        if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)
          throw Error('Unsupported Ultra target');
        return true;
      }catch(err){
        disabled=true;
        gl.bindFramebuffer(gl.FRAMEBUFFER,null);
        release();
        console.warn('Ultra post-processing disabled',err);
        return false;
      }
    }
    function present(g,cinema){
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.CULL_FACE);
      gl.useProgram(p);
      gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,color);
      gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,depth);
      gl.uniform1i(U.scene,0);gl.uniform1i(U.depthMap,1);
      gl.uniformMatrix4fv(U.proj,false,g.Pm);
      gl.uniformMatrix4fv(U.view,false,g.V);
      gl.uniform3fv(U.eye,g.eye);
      gl.uniform3fv(U.sun,g.W.sun);
      gl.uniform2fv(U.roof,roof);
      gl.uniform2f(U.pixel,1/width,1/height);
      const power=g.W.lamps?1:g.W.key.startsWith('dusk')?.45:g.W.wet?.2:0;
      gl.uniform4f(U.settings,Math.max(.5,g.dist),cinema?1:0,g.W.wet||0,power);
      if(!g.ultraLights){
        const masts=g.lights.filter(l=>l.n===1);
        const sources=masts.length?masts:g.lights;
        g.ultraLights=sources.slice(0,4);
        for(let i=0;i<g.ultraLights.length;i++){
          const l=g.ultraLights[i];
          lamps.set([l.x,l.y,l.z,1],4*i);
        }
      }
      gl.uniform4fv(U.lamps,lamps);
      gl.drawArrays(gl.TRIANGLES,0,3);
      gl.bindTexture(gl.TEXTURE_2D,null);gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D,null);gl.enable(gl.DEPTH_TEST);
    }
    return {begin,present,brdf};
  }
  return {create};
})();
