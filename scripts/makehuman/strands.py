"""Hair, strand by strand: on the head, the chin, the brows and the lids. Where a hair stands is measured on the common head and tied to the skin there, so the hairline follows whatever face he is given.
A stand-in until MakeHuman's own hair packs can be fetched"""
from common import *
from scipy.spatial import cKDTree
# how high the hairline lies, all the way round from the middle of the forehead (0) to the nape (180), cm over the eyes
HA=[0,12,22,30,36,42,48,54,60,64,67,71,76,79,82,86,92,98,103,108,115,122,135,150,180]
HY=[6.8,6.9,7.1,7.0,6.3,5.2,4.1,3.0,1.4,-.5,-2.4,-3.3,-3.5,-2.8,-1.0,.0,.2,-.1,-1.3,-2.9,-4.3,-5.1,-5.8,-6.3,-6.6]
def azi(c):return np.degrees(np.arctan2(np.abs(c[...,0]),c[...,2]+8.0))
def over(c,cut=None):
    """cm above the hairline, ragged as it is on people"""
    a=azi(c);rec=dict(base=-1.45,elias=-1.45,kwame=-.95,mateo=-1.15).get(cut,0);y=np.interp(a,HA,HY)+rec*np.exp(-(a/42)**2);return c[...,1]-y+.16*noise(c,2.6,71,2)
def scalp(c,cut):
    """how dark the hair makes the skin"""
    o=over(c,cut);s=.10*sm(-.7,.1,o)+.90*sm(-.1,1.7,o)
    if cut=='elias':s=s*(.22+.78*sm(.6,4.6,fade(c)))
    if cut=='kwame':s=s*(.10+.80*sm(.6,6.4,fade(c)+3.*sm(52,36,azi(c))))
    return s
def crown(c):
    """how far up towards the long hair on top, cm"""
    a=azi(c);y=np.interp(a,[0,40,62,80,100,130,180],[3.5,2.6,1.2,.6,.6,-2.2,-4.0]);return c[...,1]-y
def fade(c):
    """how far up from where the fade starts, cm: low at the neck and round the ears"""
    a=azi(c);y=np.interp(a,[0,40,52,62,70,80,92,100,112,130,180],[3.5,2.4,.3,-3.1,-5.0,-4.6,-2.9,-3.2,-5.4,-7.0,-7.8]);return c[...,1]-y
def beard(c,kind):
    x=np.abs(c[...,0]);y=c[...,1];z=c[...,2];n=noise(c,2.,81,2)
    top=np.where(x>3.0,np.interp(z,[-8.5,-6.9,-5.9,-4.8,-3.2,-1.6,0,1.2],[3.,2.6,-.8,-3.7,-5.2,-6.0,-6.5,-6.7]),-6.9)+.30*n  # upper edge: down in front of the ear, over the cheek, to the corner of the mouth
    low=np.interp(x,[0,3,5.2,6.6,7.6],[-12.3,-12.0,-10.6,-8.6,-7.2]);w=(1.3 if kind=='shade' else .85);b=sm(w,-w,y-top+.25*noise(c,6.,83,2))*sm(-8.8,-7.2,z)*sm(-1.1,1.3,y-low)*(1-.75*sm(-2.6,1.6,y))
    mo=sm(3.9+.5*n,2.1,x)*sm(-4.95+.25*n,-5.95,y)*sm(-7.9,-7.1,y)*sm(0,1.2,z)*(1-.5*np.exp(-(x/.25)**2));sp=((x-2.0)/.75)**2+((y+8.5)/.42)**2
    full=np.maximum(mo,b*(1-.6*np.exp(-sp)))
    return np.clip(full,0,1)
def brow(c,p):
    """their own shape"""
    b=p.get('brow',{});x=np.abs(c[...,0])-b.get('in',.0);t=np.clip((x-1.25)/4.1,0,1);mid=2.02+b.get('up',0)+b.get('arch',.45)*np.sin(np.clip(t*1.25,0,1)*np.pi*.62)-b.get('arch',.45)*.55*sm(.62,1.,t)*1.5
    w=b.get('w',.42)*np.interp(t,[0,.12,.45,.8,1],[.75,1.,.92,.55,.16]);d=(c[...,1]-mid)/w;return sm(1.15,.35,np.abs(d))*sm(1.0,1.5,x)*sm(5.55,4.9,x)*sm(-1.5,0,c[...,2])
def _ears():
    from PIL import Image
    from skin import mask,look
    f=FV[BODY].ravel();t=FT[BODY].ravel();v=np.zeros(len(CH));np.maximum.at(v,f,look(mask('ears'),VT[t]));return v
EAR=_ears()
class Head:
    """this man's head and the common one, point for point"""
    def __init__(s,X):
        f=FV[BODY];k=CH[f].mean(1);f=f[(k[:,1]>-15)];s.T=np.r_[f[:,[0,1,2]],f[:,[0,2,3]]];s.X=X*100;s.N=normals(X,FV[BODY]);s.c=CH;s.cn=normals(CAN,FV[BODY]);A=CH[s.T];s.ar=np.linalg.norm(np.cross(A[:,1]-A[:,0],A[:,2]-A[:,0]),axis=1)/2;s.mid=A.mean(1);u=np.unique(s.T);s.u=u;s.ear=EAR[s.T].max(1);s.tree=cKDTree(s.X[u])
    def sow(s,n,mask,seed,pre=None):
        """n hairs, thick where mask is high"""
        r=np.random.default_rng(seed);w=s.ar*np.maximum(mask(s.mid),.0);
        w=s.ar*np.clip(np.maximum.reduce([mask(s.mid)]+[mask(s.c[s.T[:,i]]) for i in range(3)]),0,1);w=w*(s.ear<.3);k=r.choice(len(s.T),n*3,p=w/w.sum());b=r.dirichlet([1,1,1],len(k));c=(s.c[s.T[k]]*b[...,None]).sum(1);ok=r.random(len(k))<mask(c);k,b,c=k[ok][:n],b[ok][:n],c[ok][:n]
        x=(s.X[s.T[k]]*b[...,None]).sum(1);nn=(s.N[s.T[k]]*b[...,None]).sum(1);nn/=np.linalg.norm(nn,axis=1,keepdims=True);return c,x,nn,k,b
    def out(s,p,far):
        """not nearer the skin than this"""
        d,j=s.tree.query(p,k=5);j=s.u[j];w=1/(d+.05)**2;w/=w.sum(-1,keepdims=True);n=(s.N[j]*w[...,None]).sum(-2);n/=np.linalg.norm(n,axis=-1,keepdims=True);q=(s.X[j]*w[...,None]).sum(-2);h=((p-q)*n).sum(-1);return p+n*np.maximum(far-h,0)[...,None],n
def stubble_roots(k):
    """where the hairs of the beard come out of the skin, on the common head"""
    h=Head(CAN*1.);return h.sow(9000,lambda c:beard(c,'s')**.7*(1-lipz(c)),5)[0]
def lipz(c):return np.exp(-((c[...,0]/2.6)**4+((c[...,1]+7.2)/1.0)**4))*(c[...,2]>0)
