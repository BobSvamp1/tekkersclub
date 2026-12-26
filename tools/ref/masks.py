import numpy as np,cv2,ctypes
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter as gf
from geo import *
import bake
q=np.load('win.npz');P0=q['P'];N0=q['N'];m=q['m'];HT,WD=m.shape;r=np.random.default_rng(5)
# ---- ao and thickness, quarter size, against the whole head with the eyes in
L=ctypes.CDLL('./ao.so');T=P[F].astype(np.float32).copy();L.init(T.ctypes.data_as(ctypes.c_void_p),len(T))
def ray(Pp,Nn,R=128,mx=.045):
    a=np.ascontiguousarray(Pp.reshape(-1,3),np.float32);b=np.ascontiguousarray(Nn.reshape(-1,3),np.float32);o=np.zeros((len(a),2),np.float32)
    L.run(a.ctypes.data_as(ctypes.c_void_p),b.ctypes.data_as(ctypes.c_void_p),len(a),R,ctypes.c_float(mx),ctypes.c_float(3e-4),o.ctypes.data_as(ctypes.c_void_p));return o.reshape(*Pp.shape[:-1],2)
a4=ray(P0[1::4,1::4],N0[1::4,1::4]);ao=cv2.resize(gf(a4[...,0],.6),(WD,HT),interpolation=cv2.INTER_CUBIC);th=cv2.resize(gf(a4[...,1],1),(WD,HT),interpolation=cv2.INTER_CUBIC)
x,y,z=P0[...,0],P0[...,1],P0[...,2];ax=np.abs(x);G=lambda v,s:np.exp(-(v/s)**2);ey=eye[0][1]
sm=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
def noise(s,seed,oct=4,anis=(1,1,1)):  # smooth 3d noise by random fourier, s = size in metres
    g=np.random.default_rng(seed);o=np.zeros_like(x);am=1.;t=0
    for k in range(oct):
        for _ in range(7):
            d=g.normal(size=3);d/=np.linalg.norm(d);o+=am*np.sin(2*np.pi/(s/2**k)*(x*d[0]*anis[0]+y*d[1]*anis[1]+z*d[2]*anis[2])*g.uniform(.6,1.5)+g.uniform(0,6.28)+1.3*np.sin(2*np.pi/(s/2**k)*.7*(x*d[1]+y*d[2]+z*d[0])+g.uniform(0,6.28)))
        t+=am*7**.5*.72;am*=.55
    return o/t
fm=cv2.imread('/home/claude/tekkersclub/public/models/facemap.webp')[:,:,::-1].astype(np.float32)/255  # rgb 1536x1024
def win(a):
    mx,my=np.meshgrid((bake.U0+(np.arange(WD)+.5)/WD*(bake.U1-bake.U0))*1024-.5,(bake.V0+(np.arange(HT)+.5)/HT*(bake.V1-bake.V0))*768-.5);return cv2.remap(a,mx.astype(np.float32),my.astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
lip0=win(fm[:768,:,0]);brow0=win(fm[:768,:,1]);bd=[win(gf(fm[768:,:,k],5)) for k in range(3)]
lip=np.clip(gf(np.clip(lip0*1.05,0,1),3.),0,1);my=ey-.0715
# ---- pores: points spread over the skin, closer on the nose
flat=np.argwhere(m);pts=P0[m]
def scatter(d,seed,w):
    g=np.random.default_rng(seed);k=g.permutation(len(pts))[:260000];k=k[g.random(len(k))<w[m][k]];Q=pts[k];tr=cKDTree(Q);keep=np.ones(len(Q),bool)
    for i,nb in enumerate(tr.query_ball_point(Q,d,return_sorted=False)):
        if keep[i]:
            for j in nb:
                if j>i:keep[j]=False
    return Q[keep]
nose=G(ax,.020)*sm(ey-.052,ey-.040,y)*sm(ey+.012,ey-.012,y)*sm(.128,.138,z)
Pp=scatter(.00098,1,np.ones_like(x));Pf=scatter(.00062,2,np.ones_like(x));print(len(Pp),len(Pf))
d,i=cKDTree(Pp).query(pts,k=2,workers=-1);amp=np.random.default_rng(3).uniform(.25,1.,len(Pp))**1.5
def full(v,b=0):o=np.full((HT,WD),b,np.float32);o[m]=v;return o
rad=.00030+.00010*nose[m];por=full(-np.exp(-(d[:,0]/rad)**2)*amp[i[:,0]]);d2,i2=cKDTree(Pf).query(pts,k=2,workers=-1);cell=full(np.clip((d2[:,1]-d2[:,0])/.00032,0,1)-.7)
cheek=G(ax-.040,.022)*G(y-(ey-.030),.026);fore=sm(ey+.022,ey+.035,y);pw=np.clip(.55+.9*nose+.65*cheek+.25*fore-.5*G(np.hypot((ax-.031)*.8,y-ey),.016),.12,1.6)*(1-lip)
# ---- lines
wv=noise(.05,11,2);H=np.zeros_like(x)
for k,(yy,a) in enumerate([(ey+.040,.5),(ey+.049,.8),(ey+.058,.65),(ey+.067,.4)]):H-=a*G(y-yy-.0022*wv-.004*np.cos(ax*55),.00105)*G(ax,.036+.006*k)*.65*(0.75+.5*noise(.02,20+k,2))
for s in(-1,1):H-=.35*G(x*s-.0105-.0012*wv-(y-ey-.014)*.12,.0011)*G(y-(ey+.015),.008)          # between the brows
ex,exy=.0465,ey-.0005
for a0,l in((.42,.014),(.10,.016),(-.22,.015),(-.55,.012)):
    u=(ax-ex)*np.cos(a0)+(y-exy)*np.sin(a0);v=-(ax-ex)*np.sin(a0)+(y-exy)*np.cos(a0);H-=.45*G(v-.0007*np.sin(u*420),.00060)*sm(.0005,.004,u)*sm(l+.004,l-.006,u)
for k,(dy,a) in enumerate(((-.0125,.6),(-.0165,.35))):H-=a*G(y-(ey+dy)-.22*(ax-.031)**2*20-.0006*wv,.0010)*G(ax-.029,.012)   # under the eye
# from the wing of the nose to the corner of the mouth
t=np.clip((ey-.042-y)/.036,0,1);H-=1.0*G(ax-(.0195+.0145*t**.8)-.0008*wv,.0018)*sm(-.02,.12,(ey-.040-y)/.036)*sm(1.18,.75,(ey-.042-y)/.036)
H-=.35*G(y-(my-.0165)-.10*ax,.0022)*G(ax,.017)                         # under the lower lip
fine=noise(.0028,31,3,(1.,2.2,1.));lipl=np.sin(x*2*np.pi/.00155+2.2*noise(.006,33,2)+(y-my)*90*np.sign(x))*.5+.5*noise(.0022,34,2,(2.6,.6,1))
hgt=por*pw*1.0+cell*.16*(1-lip)+fine*.10+H*1.15+lipl*lip*.75+noise(.0011,36,2)*.07
# ---- colour of the blood, colour of the skin, how oily
red=.95*G(ax,.011)*G(y-(ey-.046),.012)+.55*G(ax-.0165,.007)*G(y-(ey-.047),.008)+.60*cheek+.40*G(ax,.013)*G(y-(ey-.103),.012)+.40*G(np.hypot((ax-.031)*.75,(y-ey)*1.1),.0165)+.25*noise(.018,41,4)+.10*noise(.004,42,3)-.25*G(y-(my+.0),.013)*G(ax,.030)*(1-lip)
veins=np.clip(1-np.abs(noise(.006,43,3))*7,0,1)*(G(ax-.018,.006)*G(y-(ey-.044),.010)+.35*cheek);red+=.35*veins
fr=scatter(.0030,8,np.clip(.10+.5*cheek+.45*nose,0,.6));fa=np.random.default_rng(9).uniform(.0,1,len(fr))**3;dd,ii=cKDTree(fr).query(pts,workers=-1);frk=full(np.exp(-(dd/(.00045+.0004*fa[ii]))**2)*fa[ii])
ml=np.array([[.028,ey-.052],[-.037,ey-.071],[-.020,ey+.047],[.046,ey-.030]]);mole=sum(G(np.hypot(x-a,y-b),.00085) for a,b in ml)
mel=.55*noise(.030,51,4)+.25*noise(.007,52,3)
rough=.50-.13*np.clip(nose+.8*fore*G(ax,.032)+.5*G(ax,.010)*G(y-(ey-.10),.012),0,1)+.05*noise(.012,61,3)-por*pw*.10-.14*lip+.04*cheek
# ---- hairs
S4=3
def strokes(L,w,h,tone=True):
    im=np.zeros((h,w,2),np.uint8)
    for p,wd,tn in L:
        k=len(p)
        for j in range(k-1):
            cv2.line(im,(int(p[j][0]*16),int(p[j][1]*16)),(int(p[j+1][0]*16),int(p[j+1][1]*16)),(255,int(tn)),max(1,int(round(wd*(1-.65*(j/(k-1))**1.6)))),cv2.LINE_AA,4)
    return im
sx=WD/(bake.U1-bake.U0);g=np.random.default_rng(77)
# pixel frame: metres to pixels along each axis at a point
pxm=lambda yy,xx:(1/np.maximum(1e-6,np.linalg.norm(P0[yy,min(WD-1,xx+3)]-P0[yy,xx-3])/6),1/np.maximum(1e-6,np.linalg.norm(P0[min(HT-1,yy+3),xx]-P0[yy-3,xx])/6))
bm=np.clip(gf(brow0,5)*1.35,0,1);cand=np.argwhere(bm>.10);L1=[]
for _ in range(2600):
    yy,xx=cand[g.integers(len(cand))]
    if g.random()>bm[yy,xx]*1.15 or not(6<xx<WD-6 and 6<yy<HT-6):continue
    p=P0[yy,xx];s=np.sign(p[0]);u=np.clip((abs(p[0])-.014)/.036,0,1);kx,ky=pxm(yy,xx)
    lo=bm[min(HT-1,yy+18),xx]<bm[max(0,yy-18),xx];an=(1.35*(1-u)**1.6+.18-.55*u*(0 if lo else 1)-.10)+g.normal(0,.13);ln=(.0075-.0025*abs(u-.45))*g.uniform(.65,1.1)
    P1=[];X,Y=xx,yy
    for j in range(7):P1.append((X*S4,Y*S4));a=an-.75*(j/6)*(1 if lo else .6);X+=s*np.cos(a)*ln/6*kx;Y-=np.sin(a)*ln/6*ky
    L1.append((P1,g.uniform(3.0,4.6),g.uniform(60,255)))
br=cv2.resize(strokes(L1,WD*S4,HT*S4),(WD,HT),interpolation=cv2.INTER_AREA)
def beard(k,cnt,l0,l1,wd,seed):
    g=np.random.default_rng(seed);B=np.clip(sum(bd)*1.25,0,1);c=np.argwhere(B>.05);L2=[]
    for _ in range(cnt):
        yy,xx=c[g.integers(len(c))]
        if g.random()>B[yy,xx] or lip[yy,xx]>.35 or not(6<xx<WD-6 and 6<yy<HT-6):continue
        p=P0[yy,xx];kx,ky=pxm(yy,xx);s=np.sign(p[0]);a=-1.571+s*(.55*min(1,abs(p[0])/.05))*(-1 if p[1]<my+.004 else 1)+g.normal(0,.28);ln=g.uniform(l0,l1);X,Y=xx,yy;P1=[]
        for j in range(4):P1.append((X*S4,Y*S4));X+=np.cos(a)*ln/3*kx;Y-=np.sin(a)*ln/3*ky;a+=g.normal(0,.12)
        L2.append((P1,g.uniform(*wd),g.uniform(70,255)))
    return cv2.resize(strokes(L2,WD*S4,HT*S4),(WD,HT),interpolation=cv2.INTER_AREA)
b1=beard(0,26000,.0006,.0014,(2.2,3.4),101);b2=beard(1,30000,.0025,.0055,(2.6,4.2),102)
e8=lambda v,a,b:np.clip((v-a)/(b-a)*255,0,255).astype(np.uint8)
hg=e8(hgt,-1.7,1.0);A1=np.dstack([hg,e8(rough,.15,.75),e8(ao,0,1)]);A2=np.dstack([e8(red,-.6,1.4),e8(mel-.0,-1.5,1.5),np.clip(frk*150+mole*230,0,255).astype(np.uint8)]);A3=np.dstack([br[...,0],b1[...,0],b2[...,0]]);A4=np.dstack([np.clip(lip*255,0,255).astype(np.uint8),(br[...,1].astype(int)//2+b2[...,1]//2).clip(0,255).astype(np.uint8),e8(th,0,1)])
big=np.concatenate([np.concatenate([A1,A2],1),np.concatenate([A3,A4],1)],0);cv2.imwrite('face2.png',big[:,:,::-1])
cv2.imwrite('f3.png',cv2.resize(big[:,:,::-1],None,fx=.42,fy=.42,interpolation=3))
