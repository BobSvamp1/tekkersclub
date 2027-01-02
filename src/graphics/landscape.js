/* ---------- what stands around a small ground: woods and parked cars ---------- */
/* four trees on one picture, seen from the side: three firs and a birch. Painted for the season once a match, and cut out by the shader */
function woodAtlas(r,snow){
 /* in the winter the birches are only twigs */const bare=snow||M.szn==='winter',c=g3Cv(1024,512),ctx=c.getContext('2d');
 for(let i=0;i<4;i++){
  const cx=i*256+128;
  ctx.fillStyle='#584838';ctx.fillRect(cx-3,60,6,452);
  if(i===2){
   if(bare){/* only the branches: each one parts into thinner ones, and the finest hang */
    const twig=(x,y,a,l,w,n)=>{const X=x+Math.cos(a)*l,Y=y+Math.sin(a)*l;ctx.lineWidth=w;ctx.strokeStyle=w>2.4?'#b9b4a4':snow&&r()<.45?'#b4bfc4':r()<.5?'#5b4a40':'#6e5d50';ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo((x+X)/2+(r()-.5)*l*.2,(y+Y)/2-l*.05,X,Y);ctx.stroke();
     if(n)for(let k=n>2?3:2;k--;)twig(X-(X-x)*r()*.35,Y-(Y-y)*r()*.35,a+(r()-.5)*1.25+(n<2?.35*Math.sign(Math.cos(a)):0),l*(.58+r()*.22),w*.62,n-1)};
    ctx.lineCap='round';ctx.fillStyle='#c3bfb0';ctx.fillRect(cx-4,150,8,362);ctx.fillStyle='#4a423a';for(let k=0;k<26;k++)ctx.fillRect(cx-4+r()*3,165+r()*340,2+r()*4,1.5+r()*3);
    twig(cx,152,-1.57,52,6,4);for(let k=0;k<15;k++){const y=160+k*14,s=k%2?1:-1;twig(cx,y,-1.57+s*(.55+r()*.5),38+r()*16+k*.9,4,4)}
    continue}
   // Birch clumps, lighter along the upper edge and open at the base.
   ctx.fillStyle='#b9b8a6';ctx.fillRect(cx-3,136,6,376);
   for(let j=0;j<85;j++){
    const a=6.28*r(),rho=Math.sqrt(r()),bx=cx+Math.cos(a)*rho*87,by=219+Math.sin(a)*rho*165;
    const sun=.7+.3*r()-.25*(by/400);
    for(let k=0;k<70;k++){
     const v=r()*.38+sun;
     const B=szn().birch;ctx.fillStyle=snow&&r()<.5?'#b8c5c6':'rgb('+Math.floor(B[0]*v)+','+Math.floor(B[1]*v)+','+Math.floor(B[2]*v)+')';
     const t=r()*6.28,d=Math.sqrt(r());
     ctx.beginPath();ctx.arc(bx+29*d*Math.cos(t),by+41*d*Math.sin(t),2+r()*6,0,6.29);ctx.fill();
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
 return c}
/* one tree: a picture on a board that is turned towards the pitch. u: which of the four */
function woodTree(G,X,Z,h,w,u,a,lit){const b=G.p.length/3;for(const[side,v]of[[-1,0],[1,0],[1,1],[-1,1]]){G.p.push(X+side*w*Math.cos(a),v*h-.08,Z-side*w*Math.sin(a));G.n.push(0,.84,.54);G.u.push(u+(side<0?.003:.247),1-v);G.c.push(lit,lit,lit)}G.i.push(b,b+1,b+2,b,b+2,b+3)}
function woodMesh(g,G,c){g.pr.forest=g3Prog(g.gl,['FOREST']);g.forest={mesh:g3Mesh(g.gl,G),tex:g3Tex(g.gl,c)}}
/* a car: its outline from the side drawn out to its width, narrower over the windows, with wheels, lights and, in the winter, snow on the bonnet and the roof */
const CARS=[/* hatchback, estate, van: [along, up] from the back bumper over the roof to the front */
 {b:[[-2,.28],[-2.04,.72],[-1.92,1.0],[1.0,1.0],[1.85,.84],[2.03,.62],[2.02,.28]],w:[[-1.86,1.0],[-1.42,1.44],[.10,1.47],[1.02,.99]]},
 {b:[[-2.3,.28],[-2.34,.74],[-2.25,1.0],[1.05,1.0],[2.0,.85],[2.25,.62],[2.22,.28]],w:[[-2.2,1.0],[-1.95,1.46],[.15,1.49],[1.1,.99]]},
 {b:[[-2.4,.30],[-2.44,1.1],[-2.42,1.28],[1.6,1.24],[2.25,1.0],[2.42,.7],[2.4,.30]],w:[[-2.40,1.28],[-2.3,2.0],[.95,2.0],[1.66,1.23]]}];
function carAdd(G,x,z,a,k,col,snow){const S=CARS[k],m=g3M();g3T(m,x,0,z);g3RY(m,a);const H=g3Hex,ca=Math.cos(a),sa=Math.sin(a),
  face=(P,n,c)=>{const o=G.p.length/3;for(const p of P){const q=g3Pt(m,...p);G.p.push(q[0],q[1],q[2]);G.n.push(n[0]*ca+n[2]*sa,n[1],-n[0]*sa+n[2]*ca);G.u.push(0,0);G.c.push(...c)}
   const[A,B,C]=P,u=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],v=[C[0]-A[0],C[1]-A[1],C[2]-A[2]],f=(u[1]*v[2]-u[2]*v[1])*n[0]+(u[2]*v[0]-u[0]*v[2])*n[1]+(u[0]*v[1]-u[1]*v[0])*n[2];for(let i=1;i<P.length-1;i++)G.i.push(...(f>0?[o,o+i,o+i+1]:[o,o+i+1,o+i]))},
  hull=(L,w0,w1,skin,side)=>{for(let i=0;i<L.length-1;i++){const[p,q]=[L[i],L[i+1]],l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=[0,(q[0]-p[0])/l,-(q[1]-p[1])/l],W=y=>w0+(w1-w0)*clamp((y-L[0][1])/(Math.max(...L.map(v=>v[1]))-L[0][1]),0,1);face([[-W(p[1]),p[1],p[0]],[W(p[1]),p[1],p[0]],[W(q[1]),q[1],q[0]],[-W(q[1]),q[1],q[0]]],n,skin(i,n))}
   const W=y=>w0+(w1-w0)*clamp((y-L[0][1])/(Math.max(...L.map(v=>v[1]))-L[0][1]),0,1);for(const s of[-1,1])face(L.map(([t,y])=>[s*W(y),y,t]),[s*.97,.24,0],side)},
  c=H(col),gl=H('#1a2129'),wh=H('#e9eef3');
 hull(S.b,.86,.84,(i,n)=>snow&&n[1]>.75?wh:c,c);hull(S.w,.80,.62,(i,n)=>n[1]>.9?snow?wh:c:gl,gl);
 /* the posts between the windows */const top=S.w[1][1],lo=S.w[0][1];for(const s of[-1,1])for(const t of k===1?[-1.25,-.35]:k===2?[-1.1,.35]:[-.55])face([[s*.815,lo,t-.05],[s*.815,lo,t+.05],[s*.635,top,t+.05],[s*.635,top,t-.05]],[s*.97,.24,0],c);
 const rub=H('#111317'),rim=H('#8b929a');for(const s of[-1,1])for(const t of[S.b[0][0]+.72,S.b.at(-1)[0]-.74]){const ring=(R,x0)=>Array.from({length:12},(_,i)=>[s*x0,.33+R*Math.sin(i*Math.PI/6),t+R*Math.cos(i*Math.PI/6)]);face(ring(.33,.875),[s,0,0],rub);face(ring(.19,.885),[s,0,0],rim)}
 const f=S.b.at(-2),bk=S.b[1];for(const s of[-1,1]){face([[s*.50,f[1]-.02,f[0]+.015],[s*.80,f[1]-.02,f[0]+.015],[s*.80,f[1]+.14,f[0]-.08],[s*.50,f[1]+.14,f[0]-.08]],[0,.3,1],H('#dfe6ea'));face([[s*.56,bk[1]-.04,bk[0]-.015],[s*.80,bk[1]-.04,bk[0]-.015],[s*.80,bk[1]+.16,bk[0]+.02],[s*.56,bk[1]+.16,bk[0]+.02]],[0,.1,-1],H('#8f1b1e'))}}
