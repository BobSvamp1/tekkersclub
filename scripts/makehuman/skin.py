"""The skin, painted on MakeHuman's own chart (the same one the packs skins01-03 and the system skins use, so that one of those can be laid on him instead).
The zones are MPFB's own masks (CC0). Until the photographed skins can be fetched the colours are mixed here"""
from common import *
from PIL import Image
from scipy.ndimage import gaussian_filter as gf
from scipy.spatial import cKDTree
HEADUV=(.640,.147,.356,.674)  # where his head lies on the chart
def mask(n):
    return np.array(Image.open(D+f'textures/mpfb_{n}.jpg').convert('L')).astype('f4')/255
def look(m,uv):
    """uv as in the .obj: v upwards"""
    h,w=m.shape;x=np.clip(uv[...,0]*w-.5,0,w-1.001);y=np.clip((1-uv[...,1])*h-.5,0,h-1.001);i=x.astype(int);j=y.astype(int);a=x-i;b=y-j;return m[j,i]*(1-a)*(1-b)+m[j,i+1]*a*(1-b)+m[j+1,i]*(1-a)*b+m[j+1,i+1]*a*b
lin=lambda h:np.array([((int(h[i:i+2],16)/255+.055)/1.055)**2.4 if int(h[i:i+2],16)>10 else int(h[i:i+2],16)/255/12.92 for i in(1,3,5)])
def srgb(x):x=np.clip(x,0,1);return np.where(x<.0031,x*12.92,1.055*x**(1/2.4)-.055)
blob=lambda c,p,r:np.exp(-(((np.abs(c[...,0])-p[0])/r[0])**2+((c[...,1]-p[1])/r[1])**2+((c[...,2]-p[2])/r[2] if len(r)>2 and r[2] else 0)**2))
A_='/home/claude/mhassets/'
PH={}
def pic(f):
    if f not in PH:PH[f]=lin_(np.asarray(Image.open(os.environ.get('MHPACKS',A_)+f).convert('RGB')).astype('f4')/255)
    return PH[f]
def lin_(x):return np.where(x<.04045,x/12.92,((x+.055)/1.055)**2.4).astype('f4')
def tone(p):
    """from the skin in the photograph to the one he has: measured on the cheeks and the forehead"""
    return sum(w*pic(f) for f,w in p['photo']),lin(p['skin']),p.get('depth',1.)
def photo(p,U,c=None):
    from scipy.ndimage import zoom
    M,t,g=tone(p);X=np.stack([look(M[...,i],U) for i in range(3)],-1);X=np.maximum(X,1e-4);L=X@np.array([.3,.59,.11])
    if c is not None:
        ax=np.abs(c[...,0]);q=(ax>2.2)&(ax<5.2)&(c[...,1]<-1.8)&(c[...,1]>-5)&(c[...,2]>-1);q2=(ax<4)&(c[...,1]>3)&(c[...,1]<5.5)&(c[...,2]>-1);p['_m']=np.median(np.r_[X[q],X[q2]],0);print('photo',srgb(p['_m']).round(2),'wanted',srgb(t).round(2))
    m=p['_m'];f=(L-gf(L,5.))/(gf(L,9.)+.02);return (t*((X/m)*(1+np.clip(1.05*f,-.26,.26))[...,None])**g).astype('f4'),f
def hairline(c,cut):
    """1 where hair grows. Measured on the common head, so it follows any head"""
    from strands import scalp;return scalp(c,cut)
def throat(c,sk):
    """the skin below the jaw, the same in both pictures: even, with the faintest change of tone. c in cm from the eyes"""
    y=c[...,1]-.55*np.clip(-c[...,2]-4,0,9)*0;jaw=-5.5-.66*np.clip(c[...,2]+8.,0,10.5);w=sm(jaw+.2,jaw-2.2,y);n=noise(c,.55,141,2);f=noise(c,2.6,142,2)
    return w,sk*(1+.030*n[...,None]*np.array([.5,1.1,1.2])+.012*f[...,None])
def head(k,p,sub,w=1536,h=2880):
    """sub: (uv of the corners in the cut-out, triangles uv/point, canonical place, normal, real place)"""
    uv,tri,C,N,X=sub;B=bake(uv,tri,np.c_[C,N,X*100],w,h);c=B[...,:3];n=B[...,3:6];n=n/(np.linalg.norm(n,axis=-1,keepdims=True)+1e-9);x=B[...,6:9];on=B[...,9]>0
    ne=sm(-14.3,-10.5,c[...,1]);yy,xx=np.mgrid[0:h,0:w];U=np.stack([HEADUV[0]+(xx+.5)/w*HEADUV[2],HEADUV[1]+(1-(yy+.5)/h)*HEADUV[3]],-1)
    lips,lids,ears=look(mask('lips'),U),look(mask('eyelids'),U),look(mask('ears'),U);lips=gf(lips,2.2)
    sk=lin(p['skin']);L=sk@[.3,.59,.11];fair=sm(.10,.45,L);dark=1-fair;ax=np.abs(c[...,0])
    col=np.broadcast_to(sk,c.shape).copy().astype('f4')
    col,fine_=photo(p,U,c);P=c[on]
    # blood shows through in patches, and there are marks: a face that is out in all weathers
    bl=noise(c,1.3,91)*.55+noise(c,3.7,92)*.45;ch=.35+.65*np.clip(blob(c,(4.3,-3.6,0),(2.6,2.6,0))+blob(c,(0,-4.,4),(1.6,1.4,2.))+.6*blob(c,(0,4.5,0),(5.,2.2,0)),0,1)*sm(-3,0,c[...,2]);col=col*(1+(np.clip(bl+.25,-.5,1)*ch*.20)[...,None]*np.array([.12,-.34,-.34])*(.35+.65*fair))*(1+.035*noise(c,9.,93)[...,None])
    # the photograph is red and sore round the eyes: calmer there
    ea=np.clip(1.25*np.exp(-((np.abs(c[...,0])-3.1)/2.3)**2-((c[...,1]+.1)/1.7)**2),0,1)*sm(-2,0,c[...,2]);lu=(col@np.array([.3,.59,.11]))[...,None];want=lu*(sk/L)*np.array([1.02,.99,1.0]);col=col*(1-.62*ea[...,None])+want*.62*ea[...,None]
    # and the net of fine dark lines under them is half as strong
    e2=np.clip(1.3*np.exp(-((np.abs(c[...,0])-3.1)/2.6)**2-((c[...,1]+1.0)/2.0)**2),0,1)*sm(-3,0,c[...,2])*.75;col=col*(1-e2[...,None])+np.stack([gf(col[...,i],11) for i in range(3)],-1)*e2[...,None];fine_=fine_*(1-.7*e2)
    li=np.clip(lips*1.2,0,1)[...,None];ll=(col@np.array([.3,.59,.11]))[...,None];col=col*(1-.45*li)+ll*(sk/L)*np.array([1.06,.95,.97])*.45*li  # lips nearer the colour of his skin
    r=np.random.default_rng(p.get('seed',1));P=c[on];
    def spots(num,zone,rad,amt,tint):
        q=P[r.choice(len(P),num*12)];q=q[zone(q)][:num];t=cKDTree(q);d,j=t.query(c[on],distance_upper_bound=.5);R=r.uniform(*rad,len(q));S=r.uniform(.35,1,len(q))*amt;j=np.minimum(j,len(q)-1);a=sm(1.25,.55,np.where(np.isfinite(d),d,9)/R[j])*S[j];g=np.zeros(c.shape[:2],'f4');g[on]=a;return g
    face=lambda q:(q[:,2]>-3)&(q[:,1]<7)&(q[:,1]>-10)
    g=spots(p.get('moles',9),lambda q:q[:,2]>-8,(.035,.08),.45,0);col*=1-g[...,None]*np.array([.45,.60,.66]);g=spots(150,lambda q:face(q),(.03,.08),.20,0);col*=1-gf(g,1.2)[...,None]*np.array([.10,.42,.44])
    ln=noise(np.stack([c[...,0]*9,c[...,1]*1.2,c[...,2]*1.2],-1),1.,21,2)
    # the photographs have hair of their own: where hair grows there is plain skin under it, whatever was in the picture
    from strands import over
    hz=sm(-1.3,.6,over(c,p['cut']))*(1-np.clip(ears*1.4,0,1))*sm(-7.5,-5.,c[...,1]);fine_=fine_*(1-hz);zf=on&(c[...,1]>3.6)&(c[...,1]<5.6)&(ax<3.5)&(c[...,2]>-1);fc_=np.median(col[zf],0)*.90;col=col*(1-hz[...,None])+fc_*(1+.045*noise(c,2.1,151,2)[...,None]*np.array([.6,1.,1.1])+.02*noise(c,9.,152,2)[...,None])*hz[...,None]
    # a beard under the skin, and every hair's root
    from strands import beard,brow,scalp,stubble_roots
    hc=lin(p['hair'])*.8;bd=gf(beard(c,'shade'),6)**(1. if k=='elias' else 1.3)*(1-np.clip(lips*1.5,0,1));sh=p.get('shade',.3);col=col*(1-(bd*sh)[...,None]*(np.array([.50,.47,.43])*fair+(1-.7*hc/(hc.max()+.25))*dark))
    root=np.zeros(c.shape[:2],'f4');rt_=stubble_roots(k);tr=cKDTree(rt_)
    d,_=tr.query(c[on],distance_upper_bound=.06);root[on]=sm(.026,.005,np.where(np.isfinite(d),d,9));col=col*(1-(root*.70*p.get('roots',1))[...,None])+hc*(root*.70*p.get('roots',1))[...,None]
    thr,tc=throat(c,sk);tw=(thr*(1-.75*np.clip(bd*sh*2,0,1)))[...,None];col=col*(1-tw)+tc*tw
    sc=scalp(c,p['cut'])*(1-np.clip(ears*1.4,0,1))*0;  # the skin alone: what the hair does to it comes with the cut (groom.py)
    a=sc*p.get('scalp',.62);col=col*(1-a[...,None])+(hc*.8+sk*.03)*a[...,None]
    br=brow(c,p)*0;a=br;col=col*(1-a[...,None])+(hc*.9+sk*.12)*a[...,None]
    # relief: pores, the net between them, the creases of the lips
    step=.52/10;q=P[r.choice(len(P),min(len(P),900000),replace=False)];
    vox=np.unique(np.floor(q/step+r.random(3)).astype(int),axis=0,return_index=True)[1];po=q[vox];po=po+r.normal(0,.012,po.shape);d,j=cKDTree(po).query(c[on],k=2);S=r.uniform(.3,1.,len(po))[j[:,0]]
    big=(.35+1.0*blob(c,(1.2,-3.6,0),(2.6,2.6,0))*sm(0,2,c[...,2])+.45*blob(c,(0,4,0),(5,2.5,0))*sm(-2,1,c[...,2]))[on]
    H=np.zeros(c.shape[:2],'f4');H[on]=-np.exp(-(d[:,0]/.017)**2)*S*big*.40+.10*np.clip((d[:,1]-d[:,0])/.03,0,1)*.6
    fine=gf(r.normal(size=c.shape[:2]).astype('f4'),1.)*3.2;H+=.05*fine;H*=(1-lips);H+=lips*(1.1*ln)
    H+=.25*noise(c,2.2,31,2)+np.clip(fine_*p.get('crease',2.4),-.9,.5)  # what is a dark line in the photograph is a crease
    fl=sm(2.0,4.0,c[...,1])*sm(7.0,5.5,c[...,1])*sm(5.5,3.0,ax)*sm(0,1,c[...,2]);H-=p.get('lines',.5)*fl*np.exp(-((((c[...,1]+.25*noise(c,.6,41))*.9)%1-.5)/.10)**2)*1.0
    H*=1-.8*sc
    H=H*(1-.92*thr)+.10*gf(r.normal(size=H.shape).astype('f4'),1.3)*thr
    gx=(np.roll(H,-1,1)-np.roll(H,1,1))/2;gy=(np.roll(H,-1,0)-np.roll(H,1,0))/2
    ro=.68+.06*noise(c,1.7,51)-.07*blob(c,(0,-3.5,4),(1.6,3.,3))-.04*blob(c,(0,4,0),(3.5,2.5,0))*sm(0,1.5,c[...,2])-.10*lips+.05*blob(c,(5,-5,0),(2,3,0))+.10*(1-sm(-3,0,c[...,2]))+.10*sm(-10.5,-13,c[...,1])+.26*np.clip(bd*sh*1.1+sc*.9,0,1);ro=ro*(1-thr)+.72*thr;ro=ro*(1-sc)+1.*sc;ro=ro*(1-hz)+.70*hz;cav=np.clip(1+np.minimum(H,0)*.35,0,1)
    ok=on[...,None];A=srgb(col)*ok+(1-ok)*srgb(sk);nm=np.stack([.5+gx*.5*on,.5+gy*.5*on,ro*on+.5*(1-on)],-1)
    Image.fromarray((np.clip(A,0,1)*255).round().astype('u1')).save(W_+f'mh_{k}_h.webp',quality=90,method=5);Image.fromarray((np.clip(nm,0,1)*255).round().astype('u1')).save(W_+f'mh_{k}_hn.webp',quality=88,method=5)
def body(k,p,sub,w=1536,h=1536):
    """arms, hands, legs"""
    uv,tri,C,N,X=sub;B=bake(uv,tri,np.c_[C,N],w,h);c=B[...,:3];on=B[...,6]>0;sk=lin(p['skin']);L=sk@[.3,.59,.11];fair=sm(.10,.45,L);dark=1-fair
    yy,xx=np.mgrid[0:h,0:w];U=np.stack([(xx+.5)/w,1-(yy+.5)/h],-1);m0=p['_m'];col,_f=photo(p,U)
    # arms and legs are not lit alike in the photograph: each is brought to the colour of his face
    lg=sm(.95,.80,c[...,1]);L_=[np.median(col[on&(np.abs(c[...,0])>.28)&(c[...,1]>.9)],0),np.median(col[on&(c[...,1]<.62)&(c[...,1]>.42)],0)];g_=[np.clip(sk*.93/l,.4,2.6) for l in L_];col=col*(g_[0]*(1-lg[...,None])+g_[1]*lg[...,None]);fl=np.stack([gf(col[...,i],9) for i in range(3)],-1);col=fl*(col/np.maximum(fl,1e-4))**.45;tg=sk*.93;col=col*(1-.45*on[...,None])+tg*(col@np.array([.3,.59,.11])/(tg@np.array([.3,.59,.11])))[...,None]*.45*on[...,None];# as light as his face everywhere, whatever the light was in the picture
    lo=(col@np.array([.3,.59,.11]))*on;lo=gf(lo,45)/(gf(on.astype('f4'),45)+1e-3);col=col*(1+.85*(np.clip((tg@np.array([.3,.59,.11]))/np.maximum(lo,1e-3),.4,2.5)-1))[...,None];lu_=(col@np.array([.3,.59,.11]))[...,None];col=col*.35+tg*lu_/(tg@np.array([.3,.59,.11]))*.65
    hand=sm(.50,.56,np.abs(c[...,0]));m=.03*noise(c,60.,12)+.03*noise(c,220.,13);col*=1+m[...,None]*np.array([.75,1.1,1.25])
    nl=gf(look(mask('fingernails'),U),.8)
    from common import O_
    tc=c*100-O_*100;thr,t_=throat(tc,sk);thr=thr*sm(.30,.18,np.abs(c[...,0]))*sm(1.20,1.28,c[...,1]);col=col*(1-thr[...,None])+t_*thr[...,None]
    # veins, faint
    v=np.abs(noise(c*np.array([1,.45,1]),26.,61,2));v=sm(.07,.0,v)*sm(.30,.36,np.abs(c[...,0]))*fair;col*=1-gf(v,2)[...,None]*np.array([.05,.03,.01])
    r=np.random.default_rng(7);H=gf(r.normal(size=c.shape[:2]).astype('f4'),1.1)*1.6+noise(c,420.,17,1)*.5-gf(v,2.5)*-1.5;H=H*(1-.8*thr);gx=(np.roll(H,-1,1)-np.roll(H,1,1))/2;gy=(np.roll(H,-1,0)-np.roll(H,1,0))/2;ok=on[...,None];A=srgb(col)*ok+(1-ok)*srgb(sk);nm=np.stack([.5+gx*.35*on,.5+gy*.35*on,np.full_like(gx,.66)*(1-thr)+.72*thr-.16*nl],-1)
    Image.fromarray((np.clip(A,0,1)*255).round().astype('u1')).save(W_+f'mh_{k}_b.webp',quality=88,method=5);Image.fromarray((np.clip(nm,0,1)*255).round().astype('u1')).save(W_+f'mh_{k}_bn.webp',quality=85,method=5)
