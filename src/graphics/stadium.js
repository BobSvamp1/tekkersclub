/* ---------- grounds ----------
   ar.lv: 0 a big arena, 1 a town ground, 2 a village pitch. ar.sd picks one of the designs, so that a club always has the same one.
   Every side: r rows, f roof, a and b where along the side it begins and ends (0-1). cor: the corners are closed; miss: empty seats; out: the world outside can be seen */
const AR0={W:{r:20,f:1},E:{r:20,f:1},N:{r:20,f:1},S:{r:20,f:0},cor:1,miss:.03,h:6.2,lv:0},
 ARV=[[AR0,{W:{r:20,f:1},E:{r:16,f:1},N:{r:18,f:1},S:{r:12,f:0},cor:0,miss:.04,h:5.4,lv:0,out:1},AR0],
 [{W:{r:13,f:1},E:{r:8,f:1},N:{r:9,f:1},S:{r:6,f:0},cor:0,miss:.13,h:4.2,lv:1,out:1},{W:{r:9,f:1},E:{r:9,f:1},N:{r:14,f:1},S:{r:5,f:0},cor:0,miss:.10,h:4.2,lv:1,out:1},{W:{r:10,f:1},E:{r:10,f:0},N:{r:10,f:0},S:{r:10,f:0},cor:1,miss:.16,h:4.2,lv:1,out:1},{W:{r:12,f:1,a:.12,b:.88},E:{r:7,f:0},N:{r:7,f:1,a:.1,b:.9},S:{r:4,f:0},cor:0,miss:.18,h:3.8,lv:1,out:1}],
 [{W:{r:6,f:1,a:.30,b:.70},E:{r:2,f:0,a:.2,b:.8},N:{r:0},S:{r:0},cor:0,miss:.34,h:2.7,lv:2,out:1},{W:{r:5,f:1,a:.33,b:.67},E:{r:0},N:{r:3,f:0,a:.18,b:.82},S:{r:0},cor:0,miss:.38,h:2.6,lv:2,out:1},{W:{r:4,f:1,a:.36,b:.64},E:{r:4,f:1,a:.38,b:.62},N:{r:0},S:{r:0},cor:0,miss:.42,h:2.6,lv:2,out:1},{W:{r:7,f:1,a:.34,b:.66},E:{r:3,f:0,a:.1,b:.55},N:{r:2,f:0,a:.3,b:.95},S:{r:0},cor:0,miss:.36,h:2.8,lv:2,out:1}]],
 arOf=()=>{const a=(M&&M.st||ST_DEF).ar;return a&&!M.solo?ARV[a.lv][a.sd%ARV[a.lv].length]:AR0},arTop=q=>1.3+q.r*.42,arRoof=(A,q)=>arTop(q)+(q.f?A.h:.4);
/* how high the edge is that keeps the sun away: the left side and the far end */
let RF=[16.6,16.6];
/* what lies outside: grass, trees, houses, a road with cars, hills far away, and floodlights on masts */
// Åsmyra IP. All pieces go into the existing outdoor batch.
function nordGround(g,O,box,house,r,snow){
 const H=g3Hex,wood=H('#997550'),trim=H('#dfddcb'),steel=H('#555b5a');
 // A low timber changing room behind the north goal, clear of the goal net.
 const x=22,z=-19;
 house(x,z,Math.PI/2,7,18,3.55,'#8e3024','#35383a',true);
 box(O,18.3,.28,7.2,x,.15,z,0,steel);
 for(let i=0;i<60;i++)box(O,.05,3.16,.06,x-8.85+i*.3,1.9,z+3.51,0,H(i%3?'#7b2b21':'#70251c'));
 for(const dx of [-8.94,-2.1,2.1,8.94])box(O,.17,3.5,.15,x+dx,1.76,z+3.55,0,trim);
 for(const dx of [-7,-4.4,4.4,7]){
  box(O,1.74,1.29,.19,x+dx,2.02,z+3.56,0,trim);
  box(O,1.54,1.08,.2,x+dx,2.02,z+3.57,0,H('#374958'));
  box(O,.063,1.1,.22,x+dx,2.02,z+3.58,0,trim);
 }
 box(O,2.18,2.65,.18,x,1.36,z+3.55,0,trim);
 box(O,1.96,2.54,.20,x,1.31,z+3.58,0,H('#283c36'));
 box(O,4.7,.15,1.8,x,2.85,z+4.18,0,steel);
 box(O,18.8,.18,.18,x,3.53,z+3.87,0,trim);
 // Gable boards, corner trim and a louvred vent.
 for(let i=0;i<23;i++)box(O,.06,3.26,.04,x+9.01,1.88,z-3.3+i*.3,0,H('#78281f'));
 for(const dz of [-3.45,3.45])box(O,.14,3.52,.17,x+9.02,1.76,z+dz,0,trim);
 box(O,.10,.76,1.16,x+9.04,4.03,z,0,trim);
 for(let i=0;i<5;i++)box(O,.12,.064,.94,x+9.06,3.79+.12*i,z,0,steel);
 box(O,3.9,.2,1.7,x,.1,z+4.46,0,H('#716f65'));
 box(O,52,.024,3.4,29,.009,-12.4,0,H(snow?'#c5ced4':'#928572'));
 for(const bx of [4,9,38,43,48]){
  for(const yy of [.41,.82])box(O,3.8,.12,yy>.5?.14:.41,bx,yy,-10.54,0,wood);
  for(const d of [-1.52,1.52])box(O,.09,.83,.09,bx+d,.42,-10.68,0,steel);
 }
 // A single, seeded cutout atlas. No billboard updates during the match.
 /* in the winter the birches are only twigs */const bare=snow||M.szn==='winter';
 const G=g3G(),c=g3Cv(1024,512),ctx=c.getContext('2d');
 for(let i=0;i<4;i++){
  const cx=i*256+128;
  ctx.fillStyle='#584838';ctx.fillRect(cx-3,60,6,452);
  if(i===2){
   // Birch clumps, lighter along the upper edge and open at the base.
   ctx.fillStyle='#b9b8a6';ctx.fillRect(cx-3,136,6,376);
   for(let j=0;j<85;j++){
    const a=6.28*r(),rho=Math.sqrt(r()),bx=cx+Math.cos(a)*rho*87,by=219+Math.sin(a)*rho*165;
    const sun=.7+.3*r()-.25*(by/400);
    for(let k=0;k<(bare?60:70);k++){
     const v=r()*.38+sun;
     const B=szn().birch;ctx.fillStyle=snow&&r()<.5?'#b8c5c6':'rgb('+Math.floor(B[0]*v)+','+Math.floor(B[1]*v)+','+Math.floor(B[2]*v)+')';
     const t=r()*6.28,d=Math.sqrt(r());
     ctx.beginPath();ctx.arc(bx+29*d*Math.cos(t),by+41*d*Math.sin(t),bare?.6+r()*1.5:2+r()*6,0,6.29);ctx.fill();
    }
   }
   continue;
  }
  for(let j=0;j<115;j++){
   const h=(115-j)/115,y=8+h*(i===1?334:435),axis=cx+Math.sin(j*.06+i)*3;
   const shade=Math.round(42+36*(1-h)+r()*23);
   for(const s of [-1,1]){
    const len=(3+100*h**.76)*(.45+.44*r()+.11*Math.sin(j*.68)),dip=len*(.14+.43*r());
    /* snow on the upper side of some of the branches, dark needles between them */ctx.fillStyle=snow&&r()<.40?['#c3ced2','#aebcc0','#d3dbde'][Math.floor(r()*3)]:'rgb('+Math.floor(shade*.66)+','+shade+','+Math.floor(shade*.76)+')';
    ctx.beginPath();ctx.moveTo(axis,y-13);
    for(let k=1;k<=25;k++){
     const v=k/25;
     ctx.lineTo(axis+s*len*v,y+dip*v**.72-(1-v)*r()*22-r()*7);
    }
    for(let k=25;k>=0;k--){
     const v=k/25;
     ctx.lineTo(axis+s*len*v,y+dip*v**.72+(1-v)*r()*25+r()*9);
    }
    ctx.fill();
   }
  }
 }
 const row=(x,z,dx,dz,count)=>{
  for(let i=0;i<count;i++){
   const t=(i+r())/count,h=7+10*r()+2.1*Math.sin(t*23),w=h*(.152+r()*.148);
   const X=x+dx*t+r()*9,Z=z+dz*t+r()*9;
   const a=Math.atan2(34-X,52-Z)+.42*(r()-.5),u=Math.floor(4*r())*.25;
   const b=G.p.length/3,lit=(snow?.58:.66)+(snow?.34:.54)*r();
   for(const [side,v] of [[-1,0],[1,0],[1,1],[-1,1]]){
    G.p.push(X+side*w*Math.cos(a),v*h-.08,Z-side*w*Math.sin(a));
    G.n.push(0,.84,.54);G.u.push(u+(side<0?.003:.247),1-v);G.c.push(lit,lit,lit);
   }
   G.i.push(b,b+1,b+2,b,b+2,b+3);
  }
 };
 row(-48,-40,159,0,120);row(-47,-38,0,183,145);
 row(102,-38,0,183,110);row(-48,131,159,0,116);
 g.pr.forest=g3Prog(g.gl,['FOREST']);
 g.forest={mesh:g3Mesh(g.gl,G),tex:g3Tex(g.gl,c)};
}

function outside(g,A,sd){const gl=g.gl,H=g3Hex,r=mulberry(401+sd*7),sn=M.wx==='snow',O=g3G(),T=g3G(),Wn=g3G(),box=(G,w,h,d,x,y,z,a,c)=>{const m=g3M();g3T(m,x,y,z);g3RY(m,a);g3Add(G,g3Box(w,h,d,c,c),m)};
 const dep=q=>q.r?9+.5+q.r*.82+1.6:10.5,L=dep(A.W),R=68+dep(A.E),N=-dep(A.N),S=105+dep(A.S),gc=H(sn?mixHex(szn().land,'#dfe5ea',.35+.6*clamp(M.sn||.62,0,1)):szn().land);
 /* the ground goes on. It leaves out the painted part, and gets paler with the distance */
 {const q=(x0,z0,x1,z1)=>{const nx=Math.ceil((x1-x0)/24),nz=Math.ceil((z1-z0)/24);for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const o=O.p.length/3,X=[x0+(x1-x0)*i/nx,x0+(x1-x0)*(i+1)/nx],Z=[z0+(z1-z0)*j/nz,z0+(z1-z0)*(j+1)/nz];for(const[x,z]of[[X[0],Z[0]],[X[1],Z[0]],[X[1],Z[1]],[X[0],Z[1]]]){O.p.push(x,-.02,z);O.n.push(0,1,0);O.u.push(0,0);const v=.86+.28*((Math.sin(x*.11+z*.07)+Math.sin(z*.13-x*.05))*.25+.5);O.c.push(gc[0]*v,gc[1]*v,gc[2]*v)}O.i.push(o,o+2,o+1,o,o+3,o+2)}};q(-170,-190,238,-10);q(-170,-10,-10,115);q(78,-10,238,115);q(-170,115,238,230)}
 /* a road along the left with parked cars */
 {const rx=L-(-9)>0?-L-9:-L-9;box(O,7,.03,260,rx,0,40,0,H(sn?'#aab1b9':'#4a4d52'));for(let i=0;i<16;i++){if(r()<.25)continue;const z=-24+i*9+r()*2,c=H(['#8d9299','#23262b','#a3282b','#dfe2e6','#27466f','#5d6a5a'][Math.floor(r()*6)]);box(O,1.8,.62,4.2,rx+4.8,.62,z,0,c);box(O,1.6,.55,2.2,rx+4.8,1.18,z-.1,0,H('#1b1f25'))}}
 /* houses: walls, a pitched roof, windows that are lit in the evening */
 const house=(x,z,a,w,d,h,wc,rc,plain=false)=>{box(O,w,h,d,x,h/2,z,a,H(wc));const m=g3M();g3T(m,x,h,z);g3RY(m,a);const o=O.p.length/3,hw=w/2+.35,hd=d/2+.35,rh=w*.36,c=H(sn?'#eef2f6':rc),V=[[-hw,0,-hd],[0,rh,-hd],[0,rh,hd],[-hw,0,hd],[hw,0,-hd],[0,rh,-hd],[0,rh,hd],[hw,0,hd]],e=H(wc);V.forEach((v,i)=>{const p=g3Pt(m,...v),n=i<4?[-.58,.81,0]:[.58,.81,0],ca=Math.cos(a),sa=Math.sin(a);O.p.push(p[0],p[1],p[2]);O.n.push(n[0]*ca,n[1],-n[0]*sa);O.u.push(0,0);O.c.push(...c)});O.i.push(o,o+3,o+2,o,o+2,o+1,o+4,o+5,o+6,o+4,o+6,o+7);
  for(const s of[-1,1]){const k=O.p.length/3;for(const v of[[-w/2,0,s*d/2],[w/2,0,s*d/2],[0,rh*.93,s*d/2]]){const p=g3Pt(m,...v);O.p.push(p[0],p[1],p[2]);O.n.push(Math.sin(a)*s,0,Math.cos(a)*s);O.u.push(0,0);O.c.push(...e)}O.i.push(...(s>0?[k,k+1,k+2]:[k,k+2,k+1]))}
  if(plain)return;
  for(let i=0;i<Math.floor(d/2.6);i++)for(const s of[-1,1])if(r()<.8){const p=g3Pt(m,s*(w/2+.03),-h*.45,-d/2+1.5+i*2.6),b=r()<.6?1:.18;box(Wn,.05,1.1,1.0,p[0],p[1],p[2],a,[b,b*.86,b*.6])}for(const s of[-1,1])for(const q of[-1,1])if(r()<.8){const p=g3Pt(m,q*w*.24,-h*.45,s*(d/2+.03)),b=r()<.6?1:.18;box(Wn,1.0,1.1,.05,p[0],p[1],p[2],a,[b,b*.86,b*.6])}},
  HC=[['#a8443a','#3c3f45'],['#e6dfd0','#6a3a2c'],['#d8b25c','#4a4038'],['#8c9aa6','#33363c'],['#efeeea','#3b3d42'],['#7d3b32','#2f3238']],put=(x,z,a,k)=>{const[wc,rc]=HC[Math.floor(r()*6)];house(x,z,a,(6.5+r()*3)*k,(8+r()*5)*k,(3.1+r()*2.8)*k,wc,rc)};
 if(g.pitch?.local)nordGround(g,O,box,house,r,sn);
 const back=N-(A.lv?20:34),nH=A.lv===2?7:11;for(let i=0;i<nH;i++)put(-34+i*(136/nH)+r()*6,back-r()*(A.lv===2?16:26)-6,(r()-.5)*.5+(r()<.5?Math.PI/2:0),A.lv===2?1:1.35);for(let i=0;i<(A.lv===2?4:6);i++){put(R+20+r()*20,-6+i*22+r()*6,(r()-.5)*.4,A.lv===2?1:1.3);put(-L-24-r()*18,-2+i*24+r()*6,(r()-.5)*.4,A.lv===2?1:1.3)}
 /* a church among the houses: every village knows its own */
 if(!g.pitch?.local&&(A.lv===2||sd%2)){const x=8+(sd%5)*13,z=back-26;house(x,z,Math.PI/2,8,17,6.5,'#eee9dd','#4a4d55');box(O,4.4,14,4.4,x+10.5,7,z,0,H('#eee9dd'));const m=g3M();g3T(m,x+10.5,14,z);const o=O.p.length/3,c=H('#3e5a4c');for(let k=0;k<4;k++){const a=k*Math.PI/2+Math.PI/4,b=a+Math.PI/2,n=(a+b)/2;for(const p of[[Math.cos(a)*3.3,0,Math.sin(a)*3.3],[Math.cos(b)*3.3,0,Math.sin(b)*3.3],[0,11,0]]){const q=g3Pt(m,...p);O.p.push(q[0],q[1],q[2]);O.n.push(Math.cos(n)*.95,.3,Math.sin(n)*.95);O.u.push(0,0);O.c.push(...c)}O.i.push(o+k*3,o+k*3+2,o+k*3+1)}}
 /* trees: leafy ones as a few soft lumps on a trunk, firs as three skirts */
 const lump=g3Sph(1,7),cone=g3Lathe([[1,0,0],[0,.5,.5],[-.02,0,0]],8),tr=(x,z,k)=>{const fir=r()<(sn?.75:.42),h=(fir?8.5:6.2)*(.7+r()*.6)*k,g0=.50+r()*.32,c=(fir?H(sn?'#8fa39c':'#27452c'):H(sn?'#a9b2b4':szn().leaf[Math.floor(r()*4)])).map(v=>v*g0);box(O,.34*k,h*.35,.34*k,x,h*.175,z,0,H('#4a3828'));
  if(fir)for(let i=0;i<3;i++){const m=g3M(),w=h*(.30-.075*i);g3T(m,x,h*(.16+.24*i),z);g3S(m,w*2,h*.40,w*2);g3Add(T,cone,m,c.map(v=>v*(.85+.13*i)))}else for(let i=0;i<4;i++){const m=g3M(),w=h*(.24+r()*.10);g3T(m,x+(r()-.5)*h*.26,h*(.52+.11*i+r()*.05),z+(r()-.5)*h*.26);g3S(m,w,w*.9,w);g3Add(T,lump,m,c.map(v=>v*(.82+.1*i)))}};
 const nT=g.pitch?.local?0:A.lv===2?46:34;for(let i=0;i<nT;i++)tr(-40+148*(i+r()*.8)/nT,N-(A.lv===2?7:12)-r()*r()*26,.85+r()*.5);if(!g.pitch?.local)for(let i=0;i<22;i++){tr(R+7+r()*r()*40,-14+124*(i+r()*.8)/22,.85+r()*.5);tr(-L-16-r()*30,-14+124*(i+r()*.8)/22,.85+r()*.5)}
 /* hills behind everything, in the colour of the haze */
 {const o0=O.p.length/3,n=44,hc=H(sn?'#c3ccd6':'#5f7480').map(v=>v*(wxNt()?.22:1));for(let i=0;i<=n;i++){const a=Math.PI*(1.08+.84*i/n)-.0,x=34+Math.cos(a)*205,z=40+Math.sin(a)*200,h=13+11*Math.sin(i*.55+sd)+7*Math.sin(i*1.31+sd*2);O.p.push(x,-1,z,x,Math.max(5,h),z);for(let k=0;k<2;k++){O.n.push(-Math.cos(a),.2,-Math.sin(a));O.u.push(0,0);O.c.push(...hc.map(v=>v*(k?1:.9)))}if(i<n){const q=o0+i*2;O.i.push(q,q+1,q+2,q+1,q+3,q+2,q,q+2,q+1,q+1,q+2,q+3)}}}
 /* a rail with posts where there is no stand */
 for(const[q,ax,az,bx,bz]of[[A.N,-9,-9,77,-9],[A.S,-9,114,77,114],[A.W,-9,-9,-9,114],[A.E,77,-9,77,114]]){if(q.r&&!(q.a>0))continue;const Ln=Math.hypot(bx-ax,bz-az),an=Math.atan2(bx-ax,bz-az),c=H('#d9dde2');for(const[u,v]of q.r?[[0,q.a],[q.b,1]]:[[0,1]]){const l=(v-u)*Ln,m=(u+v)/2,cx=ax+(bx-ax)*m,cz=az+(bz-az)*m;for(const y of[.55,1.08])box(O,.06,.06,l,cx,y,cz,an,c);for(let i=0;i<=l/2.6;i++){const k=u+(i*2.6)/Ln;box(O,.07,1.1,.07,ax+(bx-ax)*k,.55,az+(bz-az)*k,an,c)}}}
 /* the floodlights */
 const mh=A.lv===2?17:A.lv?27:36;for(const[x,z]of A.lv===2?[[-L-1.5,8],[-L-1.5,97],[R+1.5,8],[R+1.5,97]]:[[-L+1,N+3],[R-1,N+3],[-L+1,S-3],[R-1,S-3]]){box(O,.42,mh,.42,x,mh/2,z,0,H('#7d858f'));const a=Math.atan2(34-x,52-z);box(O,A.lv===2?2.6:4.6,A.lv===2?1.3:3,.3,x,mh+.4,z,a,H('#3c424b'));g.lights.push({x:x+Math.sin(a)*.3,z:z+Math.cos(a)*.3,y:mh+.4,ang:a+Math.PI/2,L:A.lv===2?2.3:4.2,h:A.lv===2?1:2.6,n:1})}
 /* the board that somebody changes by hand is electric now, but small */
 g3Add(O,T,g3M());g.mO=g3Mesh(gl,O);g.mOW=g3Mesh(gl,Wn)}
// Bake approximate ambient occlusion into vertex and spectator colours.
// Use the actual depth and roof of each stand, also in asymmetric grounds.
function standAO(A,x,z){
 const dx=Math.abs(x-34)-43,dz=Math.abs(z-52.5)-61.5;
 const q=dx>dz?(x<34?A.W:A.E):(z<52.5?A.N:A.S);
 if(!q.r)return 1;
 const depth=clamp((A.cor&&dx>0&&dz>0?Math.hypot(dx,dz):Math.max(dx,dz))/(q.r*.82+.5),0,1);
 return 1-depth*(q.f?.09+.13*depth:.07)
}
function bakeStand(G,A){
 for(let i=0;i<G.p.length;i+=3){
  const x=G.p[i],z=G.p[i+2],ny=G.n[i+1];
  const shade=standAO(A,x,z)*(ny<-.5?.73:ny<.5?.92:1);
  for(let k=0;k<3;k++)G.c[i+k]*=shade;
 }
}
/* the blades are the same on every pitch: painted for the first match, kept for the next */
let TURF=null;
function g3Scene(g){const gl=g.gl,ST=M.st||ST_DEF,rnd=mulberry(91),H=g3Hex,K0=M.kits[HS()],K1=M.kits[1-HS()],BG=M.big,A=arOf();g.ar=A;
 const local=g.pitch?.local;
 const conc=H(local?'#70523b':'#5c6370'),concD=H(local?'#503f35':'#363d49'),seat=local?H('#a28362'):H(mixHex(ST.seat||'#2a3350','#6a7078',.30)),roofC=H('#1b1f27'),S=g3G(),R=g3G();
 const RD=.82,RH=.42,W0=1.3,ROWS=A.N.r,TOP=W0+ROWS*RH,DEP=ROWS*RD,ROOF=TOP+A.h;
 /* a stand: rows of steps rising away from the pitch along a front edge */
 const side=(ax,az,bx,bz,ox,oz,q)=>{const ROWS=q.r;if(!ROWS)return;if(q.a!=null){const x=bx-ax,z=bz-az,x0=ax,z0=az;ax=x0+x*q.a;az=z0+z*q.a;bx=x0+x*q.b;bz=z0+z*q.b}const TOP=W0+ROWS*RH,DEP=ROWS*RD,ROOF=TOP+A.h,near=!q.f;const L=Math.hypot(bx-ax,bz-az),cx=(ax+bx)/2,cz=(az+bz)/2,ang=Math.atan2(bx-ax,bz-az),mk=(x,y,z)=>{const m=g3M();g3T(m,x,y,z);g3RY(m,ang);return m};
  const at=d=>[cx+ox*d,cz+oz*d],finish=mulberry(31+Math.round(L));
  {const[x,z]=at(.25);g3Add(S,g3Box(.5,W0,L,concD,concD),mk(x,W0/2,z))}
  for(let i=0;i<ROWS;i++){const h=W0+(i+1)*RH,[x,z]=at(.5+i*RD+RD/2);g3Add(S,g3Box(RD,h,L,seat,conc.map(v=>v*(.965+.07*finish()))),mk(x,h/2,z))}
  if(!near){const[x,z]=at(.5+DEP+.6);g3Add(S,g3Box(1.2,ROOF,L,concD,concD),mk(x,ROOF/2,z))}
  if(!near){const[x,z]=at(.5+DEP/2-1.2);g3Add(R,g3Box(DEP+4.2,.5,L+.4,roofC,roofC),mk(x,ROOF+.25,z))}
  /* light rail under the roof edge */
  if(!near&&A.lv<2){const[x,z]=at(-1.1);g.lights.push({x,z,y:ROOF-.15,ang,L})}
  /* a low back wall where there is no roof, and gables on the small ones */if(near&&A.out){const[x,z]=at(.5+DEP+.1);g3Add(S,g3Box(.2,TOP+1.1,L,concD,concD),mk(x,(TOP+1.1)/2,z))}else if(A.lv===2)for(const e of[-1,1]){const[x,z]=at(.5+DEP/2);g3Add(S,g3Box(DEP+1,ROOF,.18,concD,concD),mk(x+(bx-ax)/L*e*L/2,ROOF/2,z+(bz-az)/L*e*L/2))}};
 g.lights=[];
 side(-9,-9,77,-9,0,-1,A.N);side(-9,114,77,114,0,1,A.S);side(-9,-9,-9,114,-1,0,A.W);side(77,-9,77,114,1,0,A.E);
 /* corners: the rows run on round the bend, so the crowd is one bowl */
 if(A.cor){const quad=(a,b,c,d,n,cc)=>{const o=S.p.length/3;S.p.push(...a,...b,...c,...d);for(const m of[n[0],n[1],n[1],n[0]])S.n.push(...m);for(let i=0;i<4;i++){S.c.push(...cc);S.u.push(0,0)}
   /* wind each face to look along its normal */const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],m=n[0],f=(u[1]*v[2]-u[2]*v[1])*m[0]+(u[2]*v[0]-u[0]*v[2])*m[1]+(u[0]*v[1]-u[1]*v[0])*m[2];S.i.push(...(f>0?[o,o+1,o+2,o,o+2,o+3]:[o,o+2,o+1,o,o+3,o+2]))},SG=8,U=[[0,1,0],[0,1,0]];
  for(const[sx,sz]of[[-1,-1],[1,-1],[-1,1],[1,1]])for(let j=0;j<SG;j++){const cx=sx<0?-9:77,cz=sz<0?-9:114,a=[j,j+1].map(k=>{const t=k/SG*Math.PI/2;return[sx*Math.cos(t),sz*Math.sin(t)]}),at=(k,r,y)=>[cx+a[k][0]*r,y,cz+a[k][1]*r],inn=a.map(q=>[-q[0],0,-q[1]]);
   quad(at(0,0,W0),at(1,0,W0),at(1,.5,W0),at(0,.5,W0),U,concD);
   for(let i=0;i<ROWS;i++){const r=.5+i*RD,h=W0+(i+1)*RH;quad(at(0,r,h),at(1,r,h),at(1,r+RD,h),at(0,r+RD,h),U,seat);quad(at(0,r,i?h-RH:0),at(1,r,i?h-RH:0),at(1,r,h),at(0,r,h),inn,conc)}
   quad(at(0,.5+DEP,TOP),at(1,.5+DEP,TOP),at(1,.5+DEP,TOP+1.3),at(0,.5+DEP,TOP+1.3),inn,concD)}}
 if(A.cor&&A.N.f)for(const[sx,sz]of[[-1,-1],[1,-1],[-1,1],[1,1]]){const x=sx<0?-9-(DEP+1.1)/2:77+(DEP+1.1)/2,z=sz<0?-9-(DEP+1.1)/2:114+(DEP+1.1)/2;if(sz<0){const r=g3M();g3T(r,x,ROOF+.25,z);g3Add(R,g3Box(DEP+1.1,.5,DEP+1.1,roofC,roofC),r)}}
 /* tunnel and dugouts on the left touchline */
 {const m=g3M();g3T(m,-9.7,1.4,52.5);g3Add(S,g3Box(1.6,2.8,6.6,H('#151a24'),H('#151a24')),m);const d=g3M();g3T(d,-8.85,1.15,52.5);g3Add(S,g3Box(.05,2.3,5.4,H('#05070b'),H('#05070b')),d)}
 for(const[z0,kc]of[[37.5,K0],[60.5,K1]]){const add=(w,h,d,x,y,z,c)=>{const m=g3M();g3T(m,x,y,z);g3Add(S,g3Box(w,h,d,c,c),m)};
  add(.15,2.1,7,-8.7,1.05,z0+3.5,H('#20252f'));add(3.2,.12,7.2,-7.3,2.15,z0+3.5,H('#9fb3c8'));add(3.2,2.1,.12,-7.3,1.05,z0,H('#20252f'));add(3.2,2.1,.12,-7.3,1.05,z0+7,H('#20252f'));
  for(let i=0;i<9;i++){add(.5,.45,.62,-8.15,.225,z0+.5+i*.68,H(kc.body));add(.12,.55,.62,-8.45,.7,z0+.5+i*.68,H(kc.body))}}
 /* what lies along the wall at every ground: flight cases, speakers, folding chairs, crates of bottles, cables under a mat */
 if(!local){const q=mulberry(57),C=['#1d2026','#262a31','#31353d','#1a1c21','#3c434d','#24406e','#8f959c','#c9cdd1','#7b3b2a'],add=(w,h,d,x,y,z,a,c)=>{const m=g3M();g3T(m,x,y,z);g3RY(m,a);g3Add(S,g3Box(w,h,d,c,c),m)},put=(x,z)=>{const k=q(),a=(q()-.5)*.5;if(k<.42)add(.8+q()*.7,.45+q()*.45,.5+q()*.2,x,.35,z,a,H(C[Math.floor(q()*5)]));else if(k<.62){add(.46,.05,.44,x,.45,z,a,H(C[5+Math.floor(q()*3)]));add(.46,.5,.05,x,.72,z-.2,a,H(C[5]));add(.40,.42,.36,x,.21,z,a,H('#2a2d33'))}else if(k<.8){add(.5,.95,.42,x,.48,z,a,H('#17191d'));add(.36,.36,.02,x,.62,z+.22,a,H('#33373e'))}else add(.55,.3,.38,x,.15,z,a,H(C[5+Math.floor(q()*4)]))};
  for(let x=-3;x<72;x+=1.7+q()*2.4)if(x<28||x>40)put(x,-7.9+q()*.3);for(let x=-3;x<72;x+=2.5+q()*3)put(x,112.9);for(let z=-2;z<108;z+=2+q()*3){if(z<36||z>68)put(-7.9,z);put(75.9,z+1)}}
 /* cameras on one-legged stands, the big lenses white */
 if(!local)PHOTO.forEach(([x,z],i)=>{const d=z<0?1:-1,add=(w,h,l,y,o,c)=>{const m=g3M();g3T(m,x+.05,y,z+d*o);g3Add(S,g3Box(w,h,l,c,c),m)},k=i%3;add(.17,.15,.14,1.02,.30,H('#15171b'));add(.12,.12,k?.42:.24,1.02,k?.56:.46,k===1?H('#dfe2e4'):H('#1d2025'));add(.15,.15,.08,1.02,k?.80:.60,H('#0e1013'));add(.03,1,.03,.5,.42,H('#2b2f36'))});
 /* goals: white posts and bar, grey back stanchions */
 /* a plain tube with flat ends: it is stretched to length, and rounded ends would stretch with it and stick out past the posts */
 const GH=G3C.GH,post=g3Lathe([[0,0,0],[0,.062,.062],[-.004,.062,.062],[-.996,.062,.062],[-1,.062,.062],[-1,0,0]],10),addCyl=(G,x0,y0,z0,x1,y1,z1,r,c)=>{const L=Math.hypot(x1-x0,y1-y0,z1-z0),m=g3M();g3T(m,x0,y0,z0);const dx=x1-x0,dy=y1-y0,dz=z1-z0;
  g3RY(m,Math.atan2(dx,dz));g3RX(m,-(Math.PI/2+Math.atan2(dy,Math.hypot(dx,dz))));g3S(m,r/.062,L,r/.062);g3Add(G,post,m,c)};
 const P=g3G(),white=H('#f4f6f8'),grey=H('#8b939f');
 const postX=FRAME.half+FRAME.post;
 for(const gz of[0,105]){const s=gz?1:-1,b=gz+2.1*s;for(const x of[34-postX,34+postX]){addCyl(P,x,0,gz,x,GH,gz,FRAME.post,white);addCyl(P,x,GH,gz,x,GH*.86,b,.03,grey);addCyl(P,x,GH*.86,b,x,0,b,.03,grey)}
  addCyl(P,34-(postX+FRAME.post),GH,gz,34+(postX+FRAME.post),GH,gz,FRAME.post,white);addCyl(P,34-postX,GH*.86,b,34+postX,GH*.86,b,.03,grey);addCyl(P,34-postX,.02,b,34+postX,.02,b,.025,grey)}
 /* corner flag poles */
 for(const[x,z]of[[0,0],[68,0],[0,105],[68,105]])addCyl(P,x,0,z,x,1.62,z,.022,H('#f0f0f0'));
 bakeStand(S,A);bakeStand(R,A);g.mS=g3Mesh(gl,S);g.mR=g3Mesh(gl,R);g.mP=g3Mesh(gl,P);if(A.out)outside(g,A,ST.ar.sd);arenaBuild(g,{A,K0});
 /* light rails: a glowing strip per stand */
 {const Lg=g3G();for(const l of g.lights){const m=g3M();g3T(m,l.x,l.y,l.z);g3RY(m,l.ang);g3Add(Lg,g3Box(l.h?.12:.5,l.h||.18,l.L*.96,[1,1,1],[1,1,1]),m)}g.mL=g3Mesh(gl,Lg)}
 /* grass: a tileable texture of clumps and short blades in many greens */
 if(!TURF){const N=512,cv=g3Cv(N,N),x=cv.getContext('2d'),r=mulberry(5),wrap=(px,py,f)=>{for(const ox of[-N,0,N])for(const oy of[-N,0,N])f(px+ox,py+oy)};x.fillStyle='#557d36';x.fillRect(0,0,N,N);
  for(let i=0;i<140;i++){const px=r()*N,py=r()*N,rr=12+r()*46,lt=r()<.5,a=.12+r()*.16;wrap(px,py,(X,Y)=>{if(X<-rr||X>N+rr||Y<-rr||Y>N+rr)return;const gr=x.createRadialGradient(X,Y,0,X,Y,rr);gr.addColorStop(0,lt?`rgba(150,170,80,${a})`:`rgba(20,45,15,${a})`);gr.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=gr;x.fillRect(X-rr,Y-rr,rr*2,rr*2)})}
  x.lineCap='round';const cols=['#2e5520','#3a6527','#467230','#527f37','#5e8b3d','#6c9844','#7aa34a','#8bab4f','#9bb35a','#41622a','#6a8a3a'];
  for(let i=0;i<30000;i++){const px=r()*N,py=r()*N,a=r()*Math.PI*2,l=3+r()*9,c=cols[Math.floor(r()*cols.length)];x.strokeStyle=c;x.lineWidth=1+r()*1.8;x.globalAlpha=.5+r()*.5;
   wrap(px,py,(X,Y)=>{if(X<-14||X>N+14||Y<-14||Y>N+14)return;x.beginPath();x.moveTo(X,Y);x.quadraticCurveTo(X+Math.cos(a+.4)*l*.5,Y+Math.sin(a+.4)*l*.5,X+Math.cos(a)*l,Y+Math.sin(a)*l);x.stroke()})}
  x.globalAlpha=1;const d=x.getImageData(0,0,N,N).data;let R=0,Gs=0,B=0;for(let i=0;i<d.length;i+=4){R+=d[i];Gs+=d[i+1];B+=d[i+2]}const n=d.length/4;TURF={cv,nm:g3Normal(d,N),m:[R/n/255,Gs/n/255,B/n/255]}}
 g.detM=TURF.m;g.tDet=g3Tex(gl,TURF.cv,{rep:1,aniso:4});g.tNrm=g3Tex(gl,TURF.nm,{rep:1,aniso:4});
 /* ground: the painted pitch canvas */
 {const G=g3G(),x0=-GMG,z0=-GMG,x1=68+GMG,z1=105+GMG;G.p.push(x0,0,z0,x1,0,z0,x1,0,z1,x0,0,z1);G.n.push(0,1,0,0,1,0,0,1,0,0,1,0);G.u.push(0,0,1,0,1,1,0,1);G.c.push(1,1,1,1,1,1,1,1,1,1,1,1);G.i.push(0,2,1,0,3,2);g.mGround=g3Mesh(gl,G);g.tGround=g3Tex(gl,M.bg,{aniso:16});etcGround(g,M.bg);M.bg=null}
 /* boards: one textured face per board plus a dark body */
 if(!M.boards)initBoards();{const Bd=g3G(),faces=new Map();for(const b of M.boards){const L=Math.hypot(b.x1-b.x0,b.y1-b.y0),ang=Math.atan2(b.x1-b.x0,b.y1-b.y0),cx=(b.x0+b.x1)/2,cz=(b.y0+b.y1)/2,m=g3M();g3T(m,cx,.47,cz);g3RY(m,ang);g3RX(m,0);g3Add(Bd,g3Box(.16,.94,L,H('#2c3345'),H('#2c3345')),m);
  const key=local?'timber':b.t+b.bg+b.fg;if(!faces.has(key))faces.set(key,{b,list:[]});
  /* the face looks at the pitch */
  const fm=g3M();if(Math.abs(b.y1-b.y0)<.01){const n=52.5>cz?1:-1;g3T(fm,cx,.47,cz+n*.085);g3RY(fm,n>0?0:Math.PI)}else{const n=34>cx?1:-1;g3T(fm,cx+n*.085,.47,cz);g3RY(fm,n*Math.PI/2)}faces.get(key).list.push({m:fm,L})}
  g.mBd=g3Mesh(gl,Bd);g.boards=[];for(const{b,list}of faces.values()){const c=g3Cv(512,52),x=c.getContext('2d');x.fillStyle=b.bg;x.fillRect(0,0,512,52);x.fillStyle='rgba(255,255,255,.14)';x.fillRect(0,0,512,5);x.fillStyle=b.fg;x.font='800 34px Big Shoulders TC,Arial Narrow,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(b.t,256,28);
   // One atlas and one draw for all static local sponsors.
   const t=g3Tex(gl,local?localBoards():c);let panel=0;
   for(const f of list){const G=g3G();const w=f.L/2,h=.44;G.p.push(-w,-h,0,w,-h,0,w,h,0,-w,h,0);G.n.push(0,0,1,0,0,1,0,0,1,0,0,1);const row=local?(panel++%6):0,v=local?(row+.965)/6:1,u=local?(row+.035)/6:0;
   G.u.push(0,v,1,v,1,u,0,u);G.c.push(1,1,1,1,1,1,1,1,1,1,1,1);G.i.push(0,1,2,0,2,3);g.boards.push({G:g3Add(g3G(),G,f.m),t,c:H(b.bg)})}}g.bdQ=boardSets(g)}
 /* nets: a fine grid texture on the four panels; the back panel is rebuilt when the ball hits it */
 {/* thin cord for the replays, a stouter one for the match, where the goal is far away */const net=w=>{const c=g3Cv(64,64),x=c.getContext('2d');x.strokeStyle='#fff';x.lineWidth=w;x.beginPath();x.moveTo(0,32);x.lineTo(64,32);x.moveTo(32,0);x.lineTo(32,64);x.stroke();return g3Tex(gl,c,{rep:1,aniso:4})};g.tNet=net(9);g.tNetR=net(3);
  g.nets=[0,105].map(gz=>{const s=gz?1:-1,b=gz+2.1*s,xl=34-postX,xr=34+postX,G=g3G(),quad=(a,bb,cc,d)=>{const o=G.p.length/3;G.p.push(...a,...bb,...cc,...d);for(let i=0;i<4;i++)G.n.push(0,1,0),G.c.push(1,1,1);G.u.push(0,0,1,0,1,1,0,1);G.i.push(o,o+1,o+2,o,o+2,o+3)};
   const uvq=(a,bb,cc,d,uw,vh)=>{quad(a,bb,cc,d);const n=G.u.length;G.u[n-8]=0;G.u[n-7]=0;G.u[n-6]=uw;G.u[n-5]=0;G.u[n-4]=uw;G.u[n-3]=vh;G.u[n-2]=0;G.u[n-1]=vh};
   uvq([xl,GH,gz],[xr,GH,gz],[xr,GH*.86,b],[xl,GH*.86,b],61,18);
   for(const x of[xl,xr])uvq([x,GH,gz],[x,GH*.86,b],[x,0,b],[x,0,gz],18,22);g3Norm(G);
   /* back panel as a grid so it can bulge */
   const BG=g3G(),nx=18,ny=8;for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){BG.p.push(xl+(xr-xl)*i/nx,GH*.86*(1-j/ny),b);BG.n.push(0,0,-s);BG.u.push(61*i/nx,20*j/ny);BG.c.push(1,1,1)}
   for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i;BG.i.push(a,a+1,a+nx+1,a+1,a+nx+2,a+nx+1)}
   return{gz,s,b,m:g3Mesh(gl,G),back:g3Mesh(gl,BG),BG,nx,ny,dirty:0}})}
 /* fans' banners along the wall in front of the seats: one long strip that repeats, started at a different place on each side */
 {const c=g3Cv(2048,96),x=c.getContext('2d'),r=mulberry(19),TX=local?['HEJA HEJA','ALLTID HEMMA','TOLFTE MANNEN','FRAMÅT','HELA BYGDEN','VÅR PLAN VÅRT LAG',homeName()]:['ALWAYS TOGETHER','SINCE DAY ONE','12TH MAN','SING LOUDER','NEVER GIVE UP','OUR CLUB OUR CITY','ALL FOR THE BADGE'],CO=[[K0.body,K0.trim],[K0.trim,K0.body],['#e9ebef','#1b2233'],[K0.body,'#ffffff'],['#1b2233',K0.trim],[K0.trim,'#1b2233'],['#e9ebef','#1b2233']],F="'Big Shoulders TC','Arial Narrow',sans-serif";
  x.fillStyle='#363d49';x.fillRect(0,0,2048,96);x.fillStyle='#4b5361';x.fillRect(0,0,2048,7);x.textAlign='center';x.textBaseline='middle';x.font='900 56px '+F;let X=14;
  TX.forEach((t,i)=>{let[b,f]=CO[i];if(kitD(b,f)<35)f=lum(b)>.5?'#10141f':'#ffffff';const w=Math.min(300,x.measureText(t).width+44),h=74+r()*8;x.save();x.translate(X+w/2,9+h/2);x.rotate((r()-.5)*.014);x.fillStyle=b;x.fillRect(-w/2,-h/2,w,h);if(i%3===1){x.fillStyle=f;x.fillRect(-w/2,-h/2,w,6);x.fillRect(-w/2,h/2-6,w,6)}x.fillStyle=f;x.fillText(t,0,3,w-26);
   /* cloth hangs in soft folds between the ties */for(let k=0;k<w/26;k++){const q=-w/2+r()*w,W2=8+r()*16,gr=x.createLinearGradient(q,0,q+W2,0);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(.5,`rgba(0,0,0,${.07+r()*.13})`);gr.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=gr;x.fillRect(Math.max(-w/2,q),-h/2,Math.min(W2,w/2-q),h)}x.restore();X+=w+8+r()*34});
  const G=g3G(),run=(ax,az,bx,bz,nx,nz,u0)=>{const L=Math.hypot(bx-ax,bz-az)/27,o=G.p.length/3;G.p.push(ax,.06,az,bx,.06,bz,bx,1.31,bz,ax,1.31,az);for(let i=0;i<4;i++){G.n.push(nx,0,nz);G.c.push(1,1,1)}G.u.push(u0,1,u0+L,1,u0+L,0,u0,0);G.i.push(o,o+1,o+2,o,o+2,o+3)};
  const ex=(q,l,o)=>q.r?[o+l*(q.a||0),o+l*(q.b??1)]:null,n=ex(A.N,86,-9),e=ex(A.E,123,-9),w=ex(A.W,123,-9),u=ex(A.S,86,-9);if(n)run(n[0],-8.97,n[1],-8.97,0,1,.1);if(e)run(76.97,e[0],76.97,e[1],-1,0,.45);if(w){run(-8.97,w[1],-8.97,56,1,0,.7);run(-8.97,49,-8.97,w[0],1,0,.2)}if(u)run(u[1],113.97,u[0],113.97,0,-1,.85);g.ban={m:g3Mesh(gl,G),t:g3Tex(gl,c,{rep:1})}}
 /* tifo over the far stand */
 const TB=BG&&BG.v>1;g.tifo=null;if(ST.tifo!=='off'&&(!BG||BG.v>0||BG.tf)&&A.N.r>=(TB?7:13)&&A.N.f){const tx=(ST.tifo==='text'?ST.tx:BG&&BG.tx||((HS()?M.B:M.A)||{}).name||'').toUpperCase().slice(0,18);const c=g3Cv(1024,256),x=c.getContext('2d');x.fillStyle=K0.body;x.fillRect(0,0,1024,256);x.fillStyle=K0.trim;for(let i=0;i<16;i++)if(i%2){x.fillRect(i*64,0,64,22);x.fillRect(i*64,234,64,22)}
  /* the one they have been painting for weeks: rays from the middle and the badge on both sides */
  if(TB){x.save();x.beginPath();x.rect(0,24,1024,208);x.clip();x.fillStyle=mixHex(K0.body,K0.trim,.20);for(let i=0;i<28;i+=2){const a=i/28*Math.PI*2,b=(i+1)/28*Math.PI*2;x.beginPath();x.moveTo(512,128);x.lineTo(512+Math.cos(a)*900,128+Math.sin(a)*900);x.lineTo(512+Math.cos(b)*900,128+Math.sin(b)*900);x.fill()}x.restore();const T=HS()?M.B:M.A;if(T&&T.c1&&!M.opt.cr.I.nt)for(const X of[34,826]){x.fillStyle=K0.trim;x.beginPath();x.arc(X+82,128,98,0,7);x.fill();x.fillStyle=K0.body;x.beginPath();x.arc(X+82,128,91,0,7);x.fill();crestCv(x,T,X+21,62,122)}}
  const TW=TB&&!M.opt.cr.I.nt?560:940;let fs=150;x.font=`900 italic ${fs}px Big Shoulders TC,Arial Narrow,sans-serif`;const mw=x.measureText(tx).width;if(mw>TW){fs*=TW/mw;x.font=`900 italic ${fs}px Big Shoulders TC,Arial Narrow,sans-serif`}x.textAlign='center';x.textBaseline='middle';x.fillStyle=K0.trim;x.fillText(tx,512,134);
  /* a sheet held up by hundreds of hands is never flat */
  {const r=mulberry(29);for(let i=0;i<46;i++){const q=r()*1024,w=30+r()*110,a=.05+r()*.10,dk=i%5<3,k=(r()-.5)*90,gr=x.createLinearGradient(q,0,q+w,0);for(const[s,v]of[[0,0],[.5,a],[1,0]])gr.addColorStop(s,`rgba(${dk?'0,0,0':'255,255,255'},${dk?v*1.3:v*.8})`);x.save();x.transform(1,0,k/256,1,-k/2,0);x.fillStyle=gr;x.fillRect(q,-10,w,276);x.restore()}}
  const r1=Math.min(11,A.N.r-1),r0=Math.min(2,r1-6),G=g3G(),za=-9-.5-r0*RD,zb=-9-.5-r1*RD,ya=W0+r0*RH+2.45,yb=W0+r1*RH+2.45,nx=36,ny=5;for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const u=i/nx,v=j/ny;G.p.push(14+40*u,ya+(yb-ya)*v,za+(zb-za)*v);G.n.push(0,.8,.6);G.u.push(u,1-v);G.c.push(1,1,1)}for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const q=j*(nx+1)+i;G.i.push(q,q+1,q+nx+2,q,q+nx+2,q+nx+1)}g3Norm(G);g.tifo={m:g3Mesh(gl,G),t:g3Tex(gl,c),ya,za,k:null}}
 /* crowd: one instanced figure per seat */
 {const /* most people wear their own dark coats; club colours show here and there, about five home to every visitor */CT=['#23262c','#2d3138','#3a3e46','#4a4e56','#2b3344','#5b5e63','#1c1e23','#3f3a36','#6b6e73','#8d9093','#c4c7ca','#51463d','#34404a','#262a30'],kc=[...CT,...CT.slice(0,9),"#735047","#394d40","#aa9069","#526889","#775663",K0.body,K0.body,K0.body,K0.trim,K0.trim,K1.body].map((c,i)=>i<28?c:mixHex(c,'#4a4e56',.22));if(BG&&BG.v>1)for(let i=0;i<7;i++)kc.push(K0.body,K0.trim);if(ST.fans==='club')kc.splice(0,kc.length,K0.body,K0.body,K0.body,K0.trim,K0.trim,K0.sl||K0.body,K1.body,'#c4c7ca','#2d3138','#3a3e46','#23262c');
  /* those who have travelled sit together at the far end of the stand on the right, a few empty seats away from the others. An ordinary evening leaves more seats empty than a derby */
  const AR=A,ROWS=A.N.r,vis=!M.hq&&!M.on&&A.E.r,AZ=g.aw=vis?-9+123*(A.E.a||0)+Math.min(26,123*((A.E.b??1)-(A.E.a||0))*.42):-999,mk=BG?[1.9,1.1,.35,.1][BG.v]:1,miss=local?.64:BG&&!BG.v?Math.min(.55,Math.max(.09,A.miss*mk)):A.miss*mk,missA=BG?[.62,.40,.06,.03][BG.v]:.3,
   ka=[...CT.slice(0,8),K1.body,K1.body,K1.body,K1.body,K1.trim,K1.trim],out=(x,z)=>x>76&&x<98&&z>-9.2&&z<AZ;{const A=[],C=[],SK=[],seatW=.53,/* stairs every 22 seats */aisle=k=>(k+8)%25<2,A1=[],put=(x,y,z,all)=>{const aw=out(x,z),ao=standAO(AR,x,z);if(!all&&(rnd()<(aw?missA:miss)||x>77&&z>=AZ&&z<AZ+1.8))return;A.push(x+(rnd()-.5)*.12,y,z+(rnd()-.5)*.1,rnd());C.push(...H((aw?ka:kc)[Math.floor(rnd()*(aw?ka:kc).length)]).map(v=>v*ao*(.8+rnd()*.3)));SK.push(...H(SKIN[Math.floor(rnd()*6)]).map(v=>v*ao))};
  const rows=(ax,az,bx,bz,ox,oz,sq,skip)=>{const ROWS=sq.r;if(sq.a!=null){const x=bx-ax,z=bz-az,x0=ax,z0=az;ax=x0+x*sq.a;az=z0+z*sq.a;bx=x0+x*sq.b;bz=z0+z*sq.b}const L=Math.hypot(bx-ax,bz-az),n=Math.floor(L/seatW);
   /* no stand: they lean on the rail, in twos and threes */if(!ROWS){if(oz>0)return;for(let k=0;k<n;k++)if(((k*7+Math.floor(k/6)*5)%11)<4&&rnd()<(local?.24:.75)){const t=(k+.5)/n;A1.push([ax+(bx-ax)*t+ox*(.55+rnd()*.25),az+(bz-az)*t+oz*(.55+rnd()*.25)])}return}for(let i=0;i<ROWS;i++){const d=.5+i*RD+RD*.55,y=W0+(i+1)*RH;for(let k=0;k<n;k++){const t=(k+.5)/n,x=ax+(bx-ax)*t+ox*d,z=az+(bz-az)*t+oz*d;if(aisle(k)||skip&&skip(x,z,i))continue;put(x,y,z)}}};
  rows(-9,-9,77,-9,0,-1,AR.N);rows(-9,114,77,114,0,1,AR.S);rows(-9,-9,-9,114,-1,0,AR.W,(x,z,i)=>i<5&&z>48&&z<57);rows(77,-9,77,114,1,0,AR.E);for(const[x,z]of A1)put(x,0,z,1);
  if(AR.cor)for(const[sx,sz]of[[-1,-1],[1,-1],[-1,1],[1,1]])for(let i=1;i<ROWS;i++){const r=.5+i*RD+RD*.55,n=Math.floor(r*Math.PI/2/seatW);for(let k=0;k<n;k++){const t=(k+.5)/n*Math.PI/2;if(Math.abs(t-.785)*r<.6)continue;put((sx<0?-9:77)+sx*Math.cos(t)*r,W0+(i+1)*RH,(sz<0?-9:114)+sz*Math.sin(t)*r)}}
  /* people at work round the pitch: stewards, photographers behind the goals, substitutes in the dugouts. A last number above 1 keeps them calm when the crowd jumps */
  {const man=(x,z,c,y)=>{A.push(x,y||0,z,1.02+rnd()*.9);C.push(...H(c));SK.push(...H(SKIN[Math.floor(rnd()*6)]))};if(!local){for(let x=1;x<=67;x+=7.3)for(const z of[-7.1,112.1])man(x+rnd()*1.5,z,x%3<1.6?'#e8692a':'#d3df3c');for(let z=3;z<=103;z+=7.6)for(const x of[-7.1,75.1])if(x>0||z<34||z>70)man(x,z+rnd()*1.5,z%2<1.1?'#e8692a':'#2c4a86');
   for(const[x,z]of PHOTO)man(x,z,Math.round(x)%3?'#2b3350':'#e07a1f',-.62);for(const[x,z]of[[12,-5.3],[56,-5.3],[-5.5,16],[-5.5,34],[-5.5,72],[-5.5,90],[73.5,16],[73.5,40],[73.5,66],[73.5,90]])man(x,z,'#d8dde4',-.34);}for(const[z0,kc]of[[37.5,K0],[60.5,K1]])for(let i=0;i<5;i++)man(-7.5+rnd()*.3,z0+1.1+i*1.2,i<3?kc.body:'#2b3350')}
  const P=g3G(),bx=(w,h,d,y,f,tp)=>{const b=g3Box(w,h,d);for(let k=0;k<b.u.length;k+=2){b.u[k]=f;b.u[k+1]=0}if(tp)for(let k=0;k<b.p.length;k+=3)if(b.p[k+1]<0){b.p[k]*=tp;b.p[k+2]*=.85}const m=g3M();g3T(m,0,y,0);g3Add(P,b,m)};
  bx(.42,.6,.22,.64,0,.72);bx(.16,.21,.18,1.09,1,.8);bx(.5,.36,.09,1.36,2);
  g.crowd=g3Mesh(gl,P,{a:new Float32Array(A),c:new Float32Array(C),s:new Float32Array(SK)});g.seats=A;fanInit(g,A,C,SK)}}
 /* ball */
 g.mBall=g3Mesh(gl,g3Sph(1,36));
}
