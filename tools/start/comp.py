import numpy as np,cv2
W,H=1672,941;rng=np.random.default_rng(4)
rd=lambda f:(cv2.resize(cv2.imread(f)[...,:3],(W,H),interpolation=cv2.INTER_AREA)/255.).astype(np.float32)[...,::-1]
lin=lambda x:np.power(np.clip(x,0,None),2.2).astype(np.float32);G=lambda x,s:cv2.GaussianBlur(x,(0,0),s)
def fbm(h,w,c,o=6,sx=1,sy=1,seed=0):
    r=np.random.default_rng(seed);out=np.zeros((h,w),np.float32);a=1;t=0
    for k in range(o):
        n=r.random((max(2,int(h/c*sy*2**k))+3,max(2,int(w/c*sx*2**k))+3)).astype(np.float32);out+=a*cv2.resize(n,(w,h),interpolation=cv2.INTER_CUBIC);t+=a;a*=.55
    return out/t
A,B=rd('tn_a.png'),rd('tn_b.png')
# ---- him, cut out
d=np.abs(A-B).max(2);grn=(A[...,1]>A[...,0]*1.12)&(A[...,1]>A[...,2]*1.12)&(np.mgrid[0:H,0:W][0]>500);m=((d>.045)&~grn).astype(np.uint8);m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((7,7),np.uint8));m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((5,5),np.uint8))
n,l,s,_=cv2.connectedComponentsWithStats(m);k=1+np.argmax(s[1:,4]);m=(l==k).astype(np.uint8)
f=m.copy();ff=np.zeros((H+2,W+2),np.uint8);f=cv2.copyMakeBorder(m,1,1,1,1,cv2.BORDER_CONSTANT);ff=np.zeros((H+4,W+4),np.uint8);cv2.floodFill(f,ff,(0,0),2);hole=(f[1:-1,1:-1]==0);nh,lh,sh,_=cv2.connectedComponentsWithStats(hole.astype(np.uint8))
for i in range(1,nh):
    if sh[i,4]<400:m[lh==i]=1
M=np.clip(G(m.astype(np.float32),1.1)*1.7-.45,0,1)
# ---- the ground at dusk
b=lin(B);yy,xx=np.mgrid[0:H,0:W].astype(np.float32);lum=lambda x:x@np.array([.3,.59,.11],np.float32)
hz=470.
g=lum(b)[...,None];red=np.clip(b[...,:1]-b[...,1:2]*1.25,0,1)
gr=(yy>hz+45)[...,None];b=np.where(gr,(g*.55+b*.45)*np.array([.34,.40,.30],np.float32),(g*.45+b*.55)*np.array([.42,.40,.44],np.float32))
t=np.clip(yy/hz,0,1);sky=np.stack([.012+.060*t**2.4,.027+.098*t**2.2,.075+.170*t**1.8],-1).astype(np.float32)
cl=fbm(H,W,420,6,1,2.6,3);sky*=(.55+.95*cl)[...,None]
w=np.clip((hz-28-yy)/60,0,1)[...,None];b=b*(1-w*.25)+sky*w*np.clip(1.15-lum(G(b,3))[...,None]*2.2,.1,1)
# trees stay dark against the sky: whatever was darker than the night itself
b=b*(1)+0
# a mast with lights
def lamp(cx,cy,s,b):
    q=np.zeros((H,W,3),np.float32);cv2.line(q,(cx,int(cy)),(cx,int(hz)),(.010,.013,.02),int(3*s),cv2.LINE_AA);mk=np.zeros((H,W),np.float32);cv2.line(mk,(cx,int(cy)),(cx,int(hz)),1.,int(4*s),cv2.LINE_AA);b=b*(1-mk[...,None])+q
    L=np.zeros((H,W),np.float32)
    for r in range(2):
        for c in range(4):cv2.circle(L,(int(cx+(c-1.5)*13*s),int(cy+(r-.5)*13*s)),int(5*s),1.,-1,cv2.LINE_AA)
    return b,L
b,L1=lamp(1562,118,1.0,b);b,L2=lamp(742,196,.7,b);L=L1+L2
b=b+(L*5)[...,None]*np.array([1,.98,.92],np.float32)
# out of focus: real discs, so the flares become lights and not smears
def disc(r):
    y,x=np.mgrid[-r:r+1,-r:r+1];k=(x*x+y*y<=r*r+.5).astype(np.float32);return k/k.sum()
FL=[(695,437,1.),(772,424,.8),(852,420,.95),(918,437,1.05),(1000,437,1.),(1072,424,.8),(1408,424,.85),(1475,436,.8),(1540,437,1.1),(1612,425,.8)]
band=((yy>375)&(yy<478))[...,None];b=np.where(band,(b*.45+g*.25)*np.array([.75,.42,.40],np.float32),b);b=np.where(((yy>=476)&(yy<522))[...,None],b*.42,b);b=np.where((yy>520)[...,None],b*.72+lum(b)[...,None]*.10,b)
hot=np.zeros((H,W,1),np.float32)
for x,y,k in FL:hot[...,0]+=k*np.exp(-((xx-x)**2+(yy-y)**2)/(2*4.8**2))
b=b+hot*np.array([7.,2.6,1.3],np.float32)
b=cv2.filter2D(b,-1,disc(5))
gl=G(b*np.clip(red*3,0,1),1)
gw=sum(G(cv2.resize(hot[...,0]*1.,(W//4,H//4),interpolation=cv2.INTER_AREA),s)*a for s,a in((5,1.0),(16,1.6),(44,3.4)));gw=cv2.resize(gw,(W,H))
sm=fbm(H,W,260,6,1,1.3,11);sm=np.clip((sm-.40)*3.2,0,1);rise=np.exp(-((hz-40-yy)/190)**2)*(yy<hz+20)
smoke=np.zeros((H,W),np.float32);heat=np.zeros((H,W),np.float32);rp=np.random.default_rng(9)
for x,y,k in FL:
    for i in range(34):
        a=i/33;r_=9+92*a**.8*(.7+.6*rp.random());cx_=x-150*a**1.5*(.75+.5*rp.random())+rp.normal(0,20*a+1);cy_=y-8-300*a**.85*(.8+.35*rp.random());e_=np.exp(-((xx-cx_)**2+(yy-cy_)**2)/(2*r_**2/3));smoke+=e_*k*.30*(1-a)**.75;heat+=e_*k*.62*np.exp(-a*6.2)
wx=(fbm(H,W,190,5,1,1,41)-.5)*150;wy=(fbm(H,W,190,5,1,1,42)-.5)*150
wr=lambda q:cv2.remap(q,(xx+wx).astype(np.float32),(yy+wy*np.clip((hz-30-yy)/80,0,1)).astype(np.float32),cv2.INTER_LINEAR)
puf=np.clip((fbm(H,W,110,6,1,1,43)-.28)*2.1,0,1.25);smoke=G(np.clip(wr(smoke)*puf,0,1.4).astype(np.float32),2.5)*np.clip((hz+4-yy)/50,0,1);heat=G((wr(heat)*(.55+.6*puf)).astype(np.float32),3)
b=b+gw[...,None]*np.array([.85,.085,.030],np.float32);al=np.clip(1-np.exp(-smoke*1.25),0,.9)[...,None];b=b*(1-al)+al*(np.array([.105,.070,.085],np.float32)*(.8+.7*puf)[...,None]+np.clip(heat,0,1.6)[...,None]*np.array([.62,.060,.026],np.float32))
b+=(cv2.resize(G(cv2.resize(L,(W//4,H//4)),14),(W,H))*2.6)[...,None]*np.array([.5,.55,.62],np.float32)
# the light of the flares lies on the grass
ref=np.clip(1-(yy-hz-50)/330,0,1)*(yy>hz+50);col=cv2.resize(G(cv2.resize(hot[...,0].max(0,keepdims=True).repeat(8,0),(W//4,8)),20),(W,H));b+=(ref**2*col*1.0)[...,None]*np.array([.17,.024,.010],np.float32)
# the same ground on its own, further out of focus: behind the cards of the club
cb=cv2.filter2D(b,-1,disc(9));cb=np.clip(cb*1.25,0,None);cb=np.clip((cb*(2.51*cb+.03))/(cb*(2.43*cb+.59)+.14),0,1)**(1/2.2);cb=cb+G(rng.normal(0,1,(H,W)).astype(np.float32),.6)[...,None]*.012
cv2.imwrite('/tmp/art/clubbg.png',(np.clip(cb,0,1)*255).astype(np.uint8)[...,::-1][40:860,640:1640])
# ---- the tunnel: every ray meets a wall, the roof, the floor, or goes out
F=941/2/np.tan(np.radians(17.9));E=1.25;D=5.3;XL,XR,YC=-.62,2.93,2.82
dx=(xx-W/2+.5)/F;dy=-(yy-H/2+.5)/F
z=np.full((H,W),1e9,np.float32);kd=np.zeros((H,W),np.uint8)
for i,zz in((1,np.where(dx<0,XL/np.minimum(dx,-1e-6),1e9)),(2,np.where(dx>0,XR/np.maximum(dx,1e-6),1e9)),(3,np.where(dy>0,(YC-E)/np.maximum(dy,1e-6),1e9)),(4,np.where(dy<0,-E/np.minimum(dy,-1e-6),1e9))):
    u=zz<z;z=np.where(u,zz,z).astype(np.float32);kd[u]=i
ins=z<D;X=dx*z;Y=E+dy*z
T=2048;tex=fbm(T,T,900,8,1,1,21);fine=fbm(T,T,60,4,1,1,22);str_=fbm(T,T,300,5,1,.12,23);chip=fbm(T,T,150,6,1,1,24)
def smp(t,u,v):f=lambda q:((1-np.abs((q%2)-1))*(T-1)).astype(np.float32);return cv2.remap(t,f(u),f(v),cv2.INTER_LINEAR)
wall=(kd==1)|(kd==2);u_=z/5.5+np.where(kd==2,.37,0);v_=Y/3.
n1,n2,n3,n4=smp(tex,u_,v_),smp(fine,u_*2,v_*2),smp(str_,u_*2.2,v_),smp(chip,u_*1.3,v_*1.3)
con=(.20+.30*(n1-.5)*2*.6+.16*(n2-.5)+.18*(n3-.5));con=np.clip(con,.03,.6)
paint=Y<1.50;line=np.abs(Y-1.50)<.016
c=con[...,None]*np.array([.98,1.0,1.04],np.float32)
navy=np.array([.016,.028,.062],np.float32)*(1+1.4*(n1-.5)+.9*(n2-.5)+.6*(n3-.5))[...,None]
off=np.clip((n4-.655-.05*(Y>.25)+.06*(Y<.35))*26,0,1)*paint
c=np.where(paint[...,None],navy,c);c=np.where(line[...,None],np.array([.46,.27,.035],np.float32)*(.7+.7*n2)[...,None],c);c=c*(1-off[...,None])+off[...,None]*con[...,None]*np.array([.95,.92,.86],np.float32)*.9
dirt=np.clip(1-Y/.55,0,1)*(.4+.9*n1);c*=(1-.65*dirt)[...,None]
fl=kd==4;nf=smp(tex,X/2.4,z/2.4);nf2=smp(fine,X/1.1,z/1.1);cf=np.clip(.12+.22*(nf-.5)+.12*(nf2-.5),.02,.4)[...,None]*np.array([1,1,1.05],np.float32)
ce=kd==3;cc=(.10+.05*np.sin(z*46)+.06*(smp(fine,X,z)-.5))[...,None]*np.array([.9,1,1.15],np.float32)
c=np.where(fl[...,None],cf,c);c=np.where(ce[...,None],cc,c)
q=np.clip(D-z,0,9);cool=np.exp(-q*.62)*1.25+.035;warm=np.exp(-q*.75)*.85*np.exp(-((Y-1.0)/1.3)**2)
side=np.where(kd==1,.75,np.where(kd==2,1.25,np.where(fl,1.15,.8)))
lit=cool[...,None]*np.array([.62,.80,1.15],np.float32)+(warm*side)[...,None]*np.array([1.05,.20,.09],np.float32)
tn=c*lit*.52
# water on the floor: it shows what is above it
wet=np.clip((smp(tex,X/1.5+.2,z/2.6+.55)-.47)*14,0,1)*fl;my=np.clip(H/2-(yy-H/2)*.86-4+3*(nf2-.5),0,H-1).astype(np.float32);rb=cv2.remap(b.astype(np.float32),xx,my,cv2.INTER_LINEAR);rb=G(rb,2.2)
tn=tn*(1-.8*wet[...,None])+rb*(wet*.80)[...,None]
# the edge where the wall ends catches the light
edge=np.exp(-q*22)*(wall|ce)*.55;tn+=edge[...,None]*np.array([.16,.17,.22],np.float32)*(.4+n2)[...,None]
near=np.clip((2.2-z)/1.6,0,1)[...,None];tn=tn*(1-near)+G(tn.astype(np.float32),5)*near
im=np.where(ins[...,None],tn,b).astype(np.float32);sm_=G(ins.astype(np.float32),.8)[...,None];im=im*.5+.5*(G(im,.7));
# ---- he stands inside, with the light in front of him
p=lin(A);L0=lum(p)[...,None];p=(p*.8+L0*.2)*np.array([.21,.19,.20],np.float32)
ms=m.astype(np.float32);dist=cv2.distanceTransform(m,cv2.DIST_L2,5);gx=cv2.Sobel(G(ms,5),cv2.CV_32F,1,0);gy=cv2.Sobel(G(ms,5),cv2.CV_32F,0,1);nn=np.hypot(gx,gy)+1e-6;nx,ny=-gx/nn,-gy/nn
rim=np.exp(-dist/2.6)*m;rim2=np.exp(-dist/9.)*m
lef,rig,up=np.clip(-nx,0,1),np.clip(nx,0,1),np.clip(-ny,0,1);tx=np.clip(.45+L0[...,0]*3.2,.4,1.5)
p+=((rim*(lef*.50+rig*.16+up*.16)+rim2*(lef*.050+rig*.015))*tx)[...,None]*np.array([1.0,.27,.13],np.float32)
p+=((rim*(rig*.22+up*.20+lef*.03)+rim2*(rig*.016+up*.016))*tx)[...,None]*np.array([.50,.66,1.0],np.float32)
# his feet stand on a dark floor, and the wet floor shows him
sh=np.zeros((H,W),np.float32)
for cx_,cy_,ax_ in((1160,893,62),(1336,925,58)):sh=np.maximum(sh,np.exp(-(((xx-cx_)/ax_)**2+((yy-cy_)/15)**2)*1.1))
sh=np.maximum(sh,.55*np.exp(-(((xx-1262)/190)**2+((yy-930)/44)**2)));im*=(1-.86*sh*(yy>815))[...,None]
im=im*(1-M[...,None])+p*M[...,None]
# air between us and the flares
hz_=cv2.resize(G(cv2.resize(gw,(W//4,H//4)),30),(W,H));im+=(hz_*.008)[...,None]*np.array([1.,.25,.13],np.float32)
bl=cv2.resize(G(cv2.resize(np.clip(im-.75,0,3).astype(np.float32),(W//4,H//4),interpolation=cv2.INTER_AREA),10),(W,H));im+=bl*.35
im*=1.18;im=np.clip((im*(2.51*im+.03))/(im*(2.43*im+.59)+.14),0,1);im=np.power(im,1/2.2)
v=1-.32*(((xx/W-.58)/.75)**2+((yy/H-.45)/.8)**2);im*=np.clip(v,.4,1)[...,None]
im+=G(rng.normal(0,1,(H,W)).astype(np.float32),.6)[...,None]*.016
o=(np.clip(im,0,1)*255).astype(np.uint8);cv2.imwrite('/tmp/art/tunnel.png',o[...,::-1])
