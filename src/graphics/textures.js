/* ---- textures the phone can keep packed: ETC2, worked out in the background when a match loads. A quarter of the memory with see-through
   parts, an eighth without, and faster to read. Runs in a worker; it may not use anything from outside itself */
function etcWork(){
 const T=[[2,8],[5,17],[9,29],[13,42],[18,60],[24,80],[33,106],[47,183]],
  AT=[[-3,-6,-9,-15,2,5,8,14],[-3,-7,-10,-13,2,6,9,12],[-2,-5,-8,-13,1,4,7,12],[-2,-4,-6,-13,1,3,5,12],[-3,-6,-8,-12,2,5,7,11],[-3,-7,-9,-11,2,6,8,10],[-4,-7,-8,-11,3,6,7,10],[-3,-5,-8,-11,2,4,7,10],[-2,-6,-8,-10,1,5,7,9],[-2,-5,-8,-10,1,4,7,9],[-2,-4,-8,-10,1,3,7,9],[-2,-5,-7,-10,1,4,6,9],[-3,-4,-7,-10,2,3,6,9],[-1,-2,-3,-10,0,1,2,9],[-4,-6,-8,-9,3,5,7,8],[-3,-5,-7,-9,2,4,6,8]],
  R=new Int32Array(16),G=new Int32Array(16),B=new Int32Array(16),A=new Int32Array(16),S=[[],[],[],[]];
 for(let i=0;i<16;i++){const x=i>>2,y=i&3;S[x<2?0:1].push(i);S[y<2?2:3].push(i)}/* pixels go down the columns */
 const cl=v=>v<0?0:v>255?255:v;let bL=0,bH=0,bT=0,bE=0;
 /* one half of a block: base colour given, which table and which step for each pixel */
 const half=(s,r,g,b)=>{let mx=0;for(let k=0;k<8;k++){const i=s[k],d=Math.abs((R[i]-r)*.3+(G[i]-g)*.59+(B[i]-b)*.11);if(d>mx)mx=d}
  let t0=0;while(t0<7&&T[t0][1]<mx*.92)t0++;bE=1e9;for(let t=Math.max(0,t0-1);t<=Math.min(7,t0+1);t++){const a=T[t][0],c=T[t][1];let e=0,l=0,h=0;
   for(let k=0;k<8;k++){const i=s[k],dr=R[i],dg=G[i],db=B[i];let be=1e9,bi=0;for(let m=0;m<4;m++){const v=m===0?a:m===1?c:m===2?-a:-c,x=cl(r+v)-dr,y=cl(g+v)-dg,z=cl(b+v)-db,q=x*x*.3+y*y*.59+z*z*.11;if(q<be){be=q;bi=m}}e+=be;l|=(bi&1)<<i;h|=(bi>>1)<<i}
   if(e<bE){bE=e;bT=t;bL=l;bH=h}}};
 const rgb=(o,p)=>{let best=1e9;for(let f=0;f<2;f++){const a=S[f*2],b=S[f*2+1],c=[0,0,0,0,0,0];for(let k=0;k<8;k++){c[0]+=R[a[k]];c[1]+=G[a[k]];c[2]+=B[a[k]];c[3]+=R[b[k]];c[4]+=G[b[k]];c[5]+=B[b[k]]}for(let k=0;k<6;k++)c[k]/=8;
   const q=c.map(v=>Math.min(31,Math.round(v*31/255))),d=[q[3]-q[0],q[4]-q[1],q[5]-q[2]],df=d.every(v=>v>=-4&&v<=3),n=df?q:c.map(v=>Math.min(15,Math.round(v*15/255))),x=df?n.map(v=>v<<3|v>>2):n.map(v=>v*17);
   half(a,x[0],x[1],x[2]);const e1=bE,t1=bT,l1=bL,h1=bH;half(b,x[3],x[4],x[5]);const e=e1+bE;if(e<best){best=e;const l=l1|bL,h=h1|bH;
    if(df){o[p]=n[0]<<3|d[0]&7;o[p+1]=n[1]<<3|d[1]&7;o[p+2]=n[2]<<3|d[2]&7}else{o[p]=n[0]<<4|n[3];o[p+1]=n[1]<<4|n[4];o[p+2]=n[2]<<4|n[5]}
    o[p+3]=t1<<5|bT<<2|(df?2:0)|f;o[p+4]=h>>8&255;o[p+5]=h&255;o[p+6]=l>>8&255;o[p+7]=l&255}if(best<6)break}
  /* a smooth change of colour across the block: three corners say it all, so soft light on the grass does not turn into rings */
  {const F=[],K=[R,G,B];let e=0;for(let k=0;k<3;k++){const C=K[k],mx=k===1?127:63;let m=0,gx=0,gy=0;for(let i=0;i<16;i++){m+=C[i];gx+=((i>>2)-1.5)*C[i];gy+=((i&3)-1.5)*C[i]}m/=16;gx/=20;gy/=20;const O=m-1.5*(gx+gy),q=v=>Math.max(0,Math.min(mx,Math.round(v*mx/255))),x=k===1?v=>v<<1|v>>6:v=>v<<2|v>>4,a=q(O),h=q(O+4*gx),v=q(O+4*gy),A0=x(a),H0=x(h),V0=x(v);F.push(a,h,v);
    for(let i=0;i<16;i++){const d=cl((i>>2)*(H0-A0)+(i&3)*(V0-A0)+4*A0+2>>2)-C[i];e+=d*d*(k===0?.3:k===1?.59:.11)}}
   if(e<best){const[ro,rh,rv,go,gh,gv,bo,bh,bv]=F,s3=v=>v>3?v-8:v;let a=ro<<1|go>>6,b=(go&63)<<1|bo>>5,c=(bo>>3&3)<<3|(bo&7)>>1;if((a>>3)+s3(a&7)<0)a|=128;if((b>>3)+s3(b&7)<0)b|=128;c|=(bo>>3&3)+(c&3)>=4?224:4;
    o[p]=a;o[p+1]=b;o[p+2]=c;o[p+3]=(bo&1)<<7|(rh>>1)<<2|2|rh&1;o[p+4]=gh<<1|bh>>5;o[p+5]=(bh&31)<<3|rv>>3;o[p+6]=(rv&7)<<5|gv>>2;o[p+7]=(gv&3)<<6|bv}}};
 const alpha=(o,p)=>{let lo=255,hi=0;for(let i=0;i<16;i++){if(A[i]<lo)lo=A[i];if(A[i]>hi)hi=A[i]}let bb=lo,bm=0,bt=0,be=1e9;const ix=new Uint8Array(16),jx=new Uint8Array(16);
  if(lo!==hi)for(let t=0;t<16;t++){const q=AT[t],m0=(hi-lo)/(q[7]-q[3]);for(const m of[Math.max(1,Math.floor(m0)),Math.min(15,Math.ceil(m0))]){if(m>15)continue;const b=Math.max(0,Math.min(255,Math.round((lo+hi)/2-(q[7]+q[3])/2*m)));let e=0;for(let i=0;i<16;i++){let z=1e9;for(let k=0;k<8;k++){const d=cl(b+q[k]*m)-A[i];if(d*d<z){z=d*d;jx[i]=k}}e+=z;if(e>=be)break}if(e<be){be=e;bb=b;bm=m;bt=t;ix.set(jx)}}}
  o[p]=bb;o[p+1]=bm<<4|bt;let a=0,n=0,w=p+2;for(let i=0;i<16;i++){a=a<<3|ix[i];n+=3;while(n>=8){n-=8;o[w++]=a>>n&255}a&=(1<<n)-1}};
 const one=new Map();
 const level=(d,w,h,al)=>{const bw=w+3>>2,bh=h+3>>2,sz=al?16:8,o=new Uint8Array(bw*bh*sz);let p=0;for(let y=0;y<bh;y++)for(let x=0;x<bw;x++){let any=0,sm=1;for(let i=0;i<16;i++){const X=Math.min(w-1,x*4+(i>>2)),Y=Math.min(h-1,y*4+(i&3)),q=(Y*w+X)*4;R[i]=d[q];G[i]=d[q+1];B[i]=d[q+2];A[i]=d[q+3];any|=d[q+3]|d[q]|d[q+1]|d[q+2];if(sm&&i&&(R[i]!==R[0]||G[i]!==G[0]||B[i]!==B[0]))sm=0}
   if(al){alpha(o,p);p+=8}if(al&&!any)o[p+3]=2;else if(sm){/* one colour: worked out once */const k=R[0]<<16|G[0]<<8|B[0];let z=one.get(k);if(!z){z=new Uint8Array(8);rgb(z,0);one.set(k,z)}o.set(z,p)}else rgb(o,p);p+=8}return o};
 const down=(d,w,h,al)=>{const W=Math.max(1,w>>1),H=Math.max(1,h>>1),o=new Uint8ClampedArray(W*H*4),sx=w>1?1:0,sy=h>1?1:0;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const a=(y*2*sy*w+x*2*sx)*4,b=a+4*sx,c=a+w*4*sy,e=c+4*sx,p=(y*W+x)*4,s=al?d[a+3]+d[b+3]+d[c+3]+d[e+3]:0;if(s){/* what cannot be seen does not colour the edge */for(let k=0;k<3;k++)o[p+k]=(d[a+k]*d[a+3]+d[b+k]*d[b+3]+d[c+k]*d[c+3]+d[e+k]*d[e+3])/s+.5;o[p+3]=s+2>>2}else for(let k=0;k<4;k++)o[p+k]=(d[a+k]+d[b+k]+d[c+k]+d[e+k]+2)>>2}return o};
 /* the colour of an edge runs on for a few points under the see-through part, so no dark rim shows */
 const bleed=(d,w,h,n)=>{let on=new Uint8Array(w*h);for(let i=0;i<w*h;i++)on[i]=d[i*4+3]>0?1:0;for(let j=0;j<n;j++){const nx=on.slice();for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(on[i])continue;let c=0,r=0,g=0,b=0;for(const q of[x>0?i-1:-1,x<w-1?i+1:-1,y>0?i-w:-1,y<h-1?i+w:-1])if(q>=0&&on[q]){c++;r+=d[q*4];g+=d[q*4+1];b+=d[q*4+2]}if(c){d[i*4]=r/c;d[i*4+1]=g/c;d[i*4+2]=b/c;nx[i]=1}}on=nx}};
 return(d,w,h,al)=>{const L=[];if(al)bleed(d,w,h,4);for(;;){L.push([w,h,level(d,w,h,al)]);if(w===1&&h===1)return L;d=down(d,w,h,al);w=Math.max(1,w>>1);h=Math.max(1,h>>1)}}}

/* hand a picture to the worker; answers with every size of it, packed, or null */
function etcPack(src,al){return new Promise(async res=>{let w,u,tm;const end=v=>{clearTimeout(tm);if(w)w.terminate();if(u)URL.revokeObjectURL(u);res(v)};try{const b=await createImageBitmap(src);
 u=URL.createObjectURL(new Blob(['onmessage=e=>{const[b,al]=e.data,w=b.width,h=b.height,x=new OffscreenCanvas(w,h).getContext("2d",{willReadFrequently:true});x.drawImage(b,0,0);b.close();const r=('+etcWork+')()(x.getImageData(0,0,w,h).data,w,h,al);postMessage(r,r.map(l=>l[2].buffer))}'],{type:'text/javascript'}));
 w=new Worker(u);w.onmessage=e=>end(e.data);w.onerror=()=>end(null);tm=setTimeout(()=>end(null),20000);w.postMessage([b,al],[b])}catch(e){end(null)}})}
const etcHas=gl=>gl._etc===undefined?gl._etc=typeof Worker!=='undefined'&&typeof OffscreenCanvas!=='undefined'&&typeof createImageBitmap!=='undefined'&&gl.getExtension('WEBGL_compressed_texture_etc')||null:gl._etc;
/* null when the graphics driver does not want it: the plain picture stays */
function etcTex(gl,L,al,o){const x=etcHas(gl);if(!x||!L||gl.isContextLost())return null;while(gl.getError()&&!gl.isContextLost());const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);L.forEach((l,i)=>gl.compressedTexImage2D(gl.TEXTURE_2D,i,al?x.COMPRESSED_RGBA8_ETC2_EAC:x.COMPRESSED_RGB8_ETC2,l[0],l[1],0,l[2]));
 if(gl.getError()){gl.deleteTexture(t);return null}g3TexPar(gl,o||{});return t}
function etcGround(g,cv){const gl=g.gl;if(!etcHas(gl))return;const old=g.tGround;etcPack(cv,0).then(L=>{if(!L||gl.isContextLost()||g.tGround!==old)return;const t=etcTex(gl,L,0,{aniso:16});if(t){g.tGround=t;gl.deleteTexture(old)}})}
/* the supporters are the same in every match: packed once, a while before the first one if there is time */
let FANP=null;const fanPack=()=>FANP||(FANP=new Promise(res=>{const im=new Image();im.decoding='async';im.onload=()=>etcPack(im,1).then(res);im.onerror=()=>res(null);im.src='/models/fans2.webp'}).then(L=>{if(!L)FANP=null;return L}));
function g3Tex(gl,cv,o){o=o||{};const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,cv);gl.generateMipmap(gl.TEXTURE_2D);g3TexPar(gl,o);return t}
function g3TexPar(gl,o){
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);const w=o.rep?gl.REPEAT:gl.CLAMP_TO_EDGE;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,w);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,w);
 /* the driver is asked for its limit once: every question makes the page wait for the graphics thread */let an=gl._an;if(an===undefined){const e=gl.getExtension('EXT_texture_filter_anisotropic');an=gl._an=e?[e.TEXTURE_MAX_ANISOTROPY_EXT,gl.getParameter(e.MAX_TEXTURE_MAX_ANISOTROPY_EXT)]:null}if(an)gl.texParameterf(gl.TEXTURE_2D,an[0],Math.min(o.aniso||8,an[1]))}
const g3Cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};

/* ---------- the stadium: stands with a crowd, roofs with light rails, goals with nets, boards, flags, dugouts ---------- */
const mixHex=(a,b,k)=>{const p=g3Hex(a),q=g3Hex(b);return'#'+[0,1,2].map(i=>Math.round((p[i]*(1-k)+q[i]*k)*255).toString(16).padStart(2,'0')).join('')};
/* photographers behind the goals */
const PHOTO=[];for(const z of[-5.5,110.5])for(const x of[14.5,17.2,19.1,21,22.6,24.6,43.3,45.2,46.9,49.4,52.1])PHOTO.push([x+(z>0?.5:0),z]);
/* the shape of a picture as slopes: light blades lie high and dark gaps low. Red and green lean sideways, blue is the height. The picture repeats, so the edges meet */
function g3Normal(d,N,k=1.5){const cv=g3Cv(N,N),x=cv.getContext('2d'),im=x.createImageData(N,N),o=im.data,h=new Float32Array(N*N),W=N-1;for(let i=0;i<h.length;i++)h[i]=(d[i*4]*.3+d[i*4+1]*.55+d[i*4+2]*.15)/255;
 for(let y=0;y<N;y++)for(let i=0;i<N;i++){const a=y*N,u=((y-1)&W)*N,v=((y+1)&W)*N,l=(i-1)&W,r=(i+1)&W,q=(a+i)*4;const nx=((h[a+l]-h[a+r])*2+h[u+l]-h[u+r]+h[v+l]-h[v+r])*k,ny=((h[u+i]-h[v+i])*2+h[u+l]-h[v+l]+h[u+r]-h[v+r])*k,s=127/Math.hypot(nx,ny,1);o[q]=128+nx*s;o[q+1]=128+ny*s;o[q+2]=h[a+i]*255;o[q+3]=255}
 x.putImageData(im,0,0);return cv}
