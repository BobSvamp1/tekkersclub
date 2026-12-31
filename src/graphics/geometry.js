/* ================= 3D match renderer: WebGL2, one sun with a soft shadow map, ACES tone mapping ================= */
/* world space: X = across the pitch (0..68 m), Y = up, Z = along the pitch (0..105 m); the camera sits on the +Z side */
// World metres. The goal dimensions are the clear opening. Frame coordinates
// are centre lines, while the match stores ball height at its bottom.
const FRAME={half:3.66,height:2.44,post:.06,ball:.11};
const fitsGoal=(x,z)=>Math.abs(x-34)<=FRAME.half-FRAME.ball&&z<=FRAME.height-2*FRAME.ball;
// PS: how much larger than life the men are drawn. On the pitch close to life size, or the goal looks small.
// The scenes outside the match (the creator, the home screen, the signing, the trophy, the photographs) were
// built around taller men: their cameras, tables and cups stand at that height, so there he keeps his size.
const G3C={E:38,FOV:30,get PS(){return typeof M!=='undefined'&&M&&M.hq&&!M.real?1.32:1.14},BR:FRAME.ball,GH:FRAME.height+FRAME.post,Z:.96};
const g3M=()=>{const m=new Float32Array(16);m[0]=m[5]=m[10]=m[15]=1;return m};
const g3Cp=m=>new Float32Array(m);
function g3Mul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++){const b0=b[c*4],b1=b[c*4+1],b2=b[c*4+2],b3=b[c*4+3];for(let r=0;r<4;r++)o[c*4+r]=a[r]*b0+a[4+r]*b1+a[8+r]*b2+a[12+r]*b3}return o}
function g3T(m,x,y,z){m[12]+=m[0]*x+m[4]*y+m[8]*z;m[13]+=m[1]*x+m[5]*y+m[9]*z;m[14]+=m[2]*x+m[6]*y+m[10]*z;return m}
function g3RX(m,a){if(!a)return m;const c=Math.cos(a),s=Math.sin(a);for(let r=0;r<3;r++){const y=m[4+r],z=m[8+r];m[4+r]=y*c+z*s;m[8+r]=-y*s+z*c}return m}
function g3RY(m,a){if(!a)return m;const c=Math.cos(a),s=Math.sin(a);for(let r=0;r<3;r++){const x=m[r],z=m[8+r];m[r]=x*c-z*s;m[8+r]=x*s+z*c}return m}
function g3RZ(m,a){if(!a)return m;const c=Math.cos(a),s=Math.sin(a);for(let r=0;r<3;r++){const x=m[r],y=m[4+r];m[r]=x*c+y*s;m[4+r]=-x*s+y*c}return m}
function g3S(m,x,y,z){if(y==null){y=z=x}for(let r=0;r<3;r++){m[r]*=x;m[4+r]*=y;m[8+r]*=z}return m}
function g3Persp(fy,asp,n,f){const m=new Float32Array(16),t=1/Math.tan(fy/2);m[0]=t/asp;m[5]=t;m[10]=(f+n)/(n-f);m[11]=-1;m[14]=2*f*n/(n-f);return m}
function g3Ortho(l,r,b,t,n,f){const m=g3M();m[0]=2/(r-l);m[5]=2/(t-b);m[10]=-2/(f-n);m[12]=-(r+l)/(r-l);m[13]=-(t+b)/(t-b);m[14]=-(f+n)/(f-n);return m}
function g3Look(e,t,u){let z=[e[0]-t[0],e[1]-t[1],e[2]-t[2]],l=Math.hypot(...z);z=z.map(v=>v/l);let x=[u[1]*z[2]-u[2]*z[1],u[2]*z[0]-u[0]*z[2],u[0]*z[1]-u[1]*z[0]];l=Math.hypot(...x);x=x.map(v=>v/l);const y=[z[1]*x[2]-z[2]*x[1],z[2]*x[0]-z[0]*x[2],z[0]*x[1]-z[1]*x[0]];
 const m=g3M();m[0]=x[0];m[4]=x[1];m[8]=x[2];m[1]=y[0];m[5]=y[1];m[9]=y[2];m[2]=z[0];m[6]=z[1];m[10]=z[2];m[12]=-(x[0]*e[0]+x[1]*e[1]+x[2]*e[2]);m[13]=-(y[0]*e[0]+y[1]*e[1]+y[2]*e[2]);m[14]=-(z[0]*e[0]+z[1]*e[1]+z[2]*e[2]);return m}
const g3Pt=(m,x,y,z)=>[m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14]];
/* is any of this box in the picture? Never no when it is: only when all of it lies outside one and the same edge */
function g3In(m,b){let L=0,R=0,D=0,U=0,N=0;for(let i=0;i<8;i++){const x=i&1?b.x1:b.x0,y=i&2?b.y1:b.y0,z=i&4?b.z1:b.z0,X=m[0]*x+m[4]*y+m[8]*z+m[12],Y=m[1]*x+m[5]*y+m[9]*z+m[13],w=m[3]*x+m[7]*y+m[11]*z+m[15];if(X<-w)L++;if(X>w)R++;if(Y<-w)D++;if(Y>w)U++;if(w<=0)N++}return L<8&&R<8&&D<8&&U<8&&N<8}
const g3Hex=h=>{h=(h||'#888').replace('#','');if(h.length===3)h=h.split('').map(c=>c+c).join('');const n=parseInt(h.slice(0,6),16);return[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255]};

/* ---------- geometry: a builder that collects positions, normals, uvs and colours, with a transform per piece ---------- */
const g3G=()=>({p:[],n:[],u:[],c:[],i:[]});
function g3Add(G,S,m,col){const o=G.p.length/3,c=col||[1,1,1];for(let k=0;k<S.p.length;k+=3){const x=S.p[k],y=S.p[k+1],z=S.p[k+2];if(m){const q=g3Pt(m,x,y,z);G.p.push(q[0],q[1],q[2]);const a=S.n[k],b=S.n[k+1],d=S.n[k+2];let nx=m[0]*a+m[4]*b+m[8]*d,ny=m[1]*a+m[5]*b+m[9]*d,nz=m[2]*a+m[6]*b+m[10]*d;const l=Math.hypot(nx,ny,nz)||1;G.n.push(nx/l,ny/l,nz/l)}else{G.p.push(x,y,z);G.n.push(S.n[k],S.n[k+1],S.n[k+2])}
  const cc=S.c&&S.c.length?[S.c[k]*c[0],S.c[k+1]*c[1],S.c[k+2]*c[2]]:c;G.c.push(cc[0],cc[1],cc[2])}
 for(let k=0;k<S.u.length;k++)G.u.push(S.u[k]);for(const i of S.i)G.i.push(i+o);return G}
/* an axis-aligned box centred on the origin; top/side colours so steps can be seat-coloured on top */
function g3Box(w,h,d,top,side){const G=g3G(),x=w/2,y=h/2,z=d/2,F=[[[0,1,0],[[-x,y,z],[x,y,z],[x,y,-z],[-x,y,-z]],top],[[0,-1,0],[[-x,-y,-z],[x,-y,-z],[x,-y,z],[-x,-y,z]],side],[[0,0,1],[[-x,-y,z],[x,-y,z],[x,y,z],[-x,y,z]],side],[[0,0,-1],[[x,-y,-z],[-x,-y,-z],[-x,y,-z],[x,y,-z]],side],[[1,0,0],[[x,-y,z],[x,-y,-z],[x,y,-z],[x,y,z]],side],[[-1,0,0],[[-x,-y,-z],[-x,-y,z],[-x,y,z],[-x,y,-z]],side]];
 for(const[n,v,c]of F){const o=G.p.length/3,cc=c||[1,1,1];v.forEach((q,j)=>{G.p.push(...q);G.n.push(...n);G.c.push(...cc);G.u.push(j===1||j===2?1:0,j>=2?0:1)});G.i.push(o,o+1,o+2,o,o+2,o+3)}return G}
/* lathe with elliptical rings: prof = [[y, rx, rz], ...] from top to bottom; u wraps (mirrored so text reads), v runs top to bottom */
function g3Lathe(prof,seg,uvv){const G=g3G(),n=prof.length;let tot=0;const cum=[0];for(let j=1;j<n;j++){tot+=Math.hypot(prof[j][0]-prof[j-1][0],prof[j][1]-prof[j-1][1]);cum.push(tot)}
 for(let j=0;j<n;j++){const[y,rx,rz]=prof[j];for(let k=0;k<=seg;k++){const t=k/seg*Math.PI*2,c=Math.cos(t),s=Math.sin(t);G.p.push(c*rx,y,s*rz);G.n.push(0,0,0);G.u.push(1-k/seg,uvv?uvv(j,cum[j]/tot):cum[j]/tot);G.c.push(1,1,1)}}
 for(let j=0;j<n-1;j++)for(let k=0;k<seg;k++){const a=j*(seg+1)+k,b=a+1,c=a+seg+1,d=c+1;G.i.push(a,b,c,b,d,c)}g3Norm(G);return G}
/* smooth normals, welded across uv seams and caps */
function g3Norm(G){const P=G.p,N=new Float32Array(P.length),key=i=>Math.round(P[i*3]*1e4)+','+Math.round(P[i*3+1]*1e4)+','+Math.round(P[i*3+2]*1e4),grp=new Map();
 for(let t=0;t<G.i.length;t+=3){const a=G.i[t],b=G.i[t+1],c=G.i[t+2],ux=P[b*3]-P[a*3],uy=P[b*3+1]-P[a*3+1],uz=P[b*3+2]-P[a*3+2],vx=P[c*3]-P[a*3],vy=P[c*3+1]-P[a*3+1],vz=P[c*3+2]-P[a*3+2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;for(const i of[a,b,c]){N[i*3]+=nx;N[i*3+1]+=ny;N[i*3+2]+=nz}}
 const nv=P.length/3;for(let i=0;i<nv;i++){const k=key(i);if(!grp.has(k))grp.set(k,[]);grp.get(k).push(i)}
 for(const g of grp.values()){let x=0,y=0,z=0;for(const i of g){x+=N[i*3];y+=N[i*3+1];z+=N[i*3+2]}const l=Math.hypot(x,y,z)||1;for(const i of g){G.n[i*3]=x/l;G.n[i*3+1]=y/l;G.n[i*3+2]=z/l}}return G}
const g3Sph=(r,seg,a0,a1,sy,sz)=>{const P=[],n=Math.max(4,Math.round(seg/2));a0=a0||0;a1=a1==null?Math.PI:a1;for(let j=0;j<=n;j++){const a=a0+(a1-a0)*j/n;P.push([Math.cos(a)*r*(sy||1),Math.sin(a)*r,Math.sin(a)*r*(sz||1)])}return g3Lathe(P,seg)};
/* a limb hanging from its joint at the origin down -Y, tapering from r0 to r1, with rounded ends */
const g3Limb=(r0,r1,L,seg,sx)=>{sx=sx||1;const P=[[r0*.55,0,0],[r0*.35,r0*.82,r0*.82],[0,r0,r0]];for(let j=1;j<=4;j++){const t=j/4,r=r0+(r1-r0)*t;P.push([-L*t,r,r])}P.push([-L-r1*.4,r1*.85,r1*.85],[-L-r1*.75,r1*.45,r1*.45],[-L-r1*.85,0,0]);return g3Lathe(P.map(([y,a,b])=>[y,a*sx,b]),seg||10)};
