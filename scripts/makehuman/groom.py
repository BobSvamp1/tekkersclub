"""Hair as it grows. Every hair has a place, a way it grows and a lock it belongs to; no two are alike in length, thickness, colour or bend.
  - from the whorl at the crown the hair turns outwards in a spiral, forwards over the head, down the sides and the neck: that is how it lies when nobody combs it. A cut bends that towards its own way
  - the hair parts into locks of uneven size. Those in a lock lean together towards the tips, some have strayed from the next lock, some from all of them
  - the hairline: thinner and thinner, and the outermost hairs short and fine
  - what the roots cover of the skin is painted from the roots themselves, so the skin and the hair always agree
groom.py <man> <cut,cut,..>  ->  mhs_<man>_<cut>.bin and .webp"""
import sys,json,struct,os
import men as _m
from hair import *
from strands import *
from PIL import Image
W0=np.array([.9,9.0,-15.3])  # the crown, a little to one side as it is on most
NW=U(W0-np.array([0,2.,-8.5]))
def turn(v,ax,a):
    """v turned a radians about ax"""
    a=np.asarray(a)[...,None] if np.ndim(a) else a;return v*np.cos(a)+np.cross(ax,v)*np.sin(a)+ax*(v@ax)[...,None]*(1-np.cos(a))
def natural(c,sw=1.25,rs=4.2):
    """out from the whorl, in a spiral that soon straightens; on the temples and behind the ears down"""
    v=c-W0;r=np.linalg.norm(v,axis=1);f=turn(U(v),NW,sw*np.exp(-(r/rs)**1.3));dn=sm(4.,-2.,c[:,1]);return U(f+np.stack([0*r,-1.1*dn,-.25*dn*sm(60,90,azi(c))],1))
def drift(c,a,f=.55,s=5):
    """the way they grow is never quite even"""
    return np.stack([noise(c,f,s,2),noise(c,f,s+1,2),noise(c,f,s+2,2)],1)*a
# how high over the ears the fade begins and how fast the hair gets longer. cm above the fade's own line
SIDE=dict(skin=([-.5,1.,2.,3.2,4.6,6.,8.],[0,.02,.06,.18,.55,1.2,1.8]),low=([0,.8,1.8,3.,4.5,6.5,8.],[.04,.10,.25,.55,1.0,1.5,2.0]),taper=([0,1.,2.2,3.6,5.2,7.],[.12,.35,.8,1.4,2.0,2.5]),full=([0,1.,3.,6.],[1.2,2.0,3.0,3.8]),buzz=([0,1.5,4.,8.],[.10,.20,.32,.38]),rak=([0,2.],[.035,.06]))
def side(c,k):return np.interp(fade(c)-(2.3*sm(48,66,azi(c)) if k=='skin' else 0),*SIDE[k])
def L_of(c,x):return np.interp(crown(c),[2.0,4.0,6.5,9.],x)
def combed(S,c):
    """how far the comb has led it: a parting ends before the crown, and there the whorl takes over"""
    f=S['flow'](c);n=S['n']+((1-S['n'])*sm(-7.5,-12.5,c[:,2]+.9*noise(c,1.6,41,2)) if 'part' in S and not S.get('tuck') else 0*c[:,0]);n=n[:,None];return f*(1-n)+natural(c)*n
def canon(h,q):
    """where on the common head a place in the air is, its height over the skin left out"""
    d,j=h.tree.query(q,k=4,workers=-1);j=h.u[j];w=1/(d+.05)**2;w/=w.sum(-1,keepdims=True);return (h.c[j]*w[...,None]).sum(-2)
def trim(h,c,P,line,r,jit=.2):
    """the scissors: a hair that comes from above the line ends at it. line(azimuth) is a height on the head, or in the air when it is cut straight"""
    N,s=P.shape[:2];O=(sum(EY(h.X/100))/2)*100;q=P.reshape(-1,3)-O;y=q[:,1].reshape(N,s)+(.9*noise(c,1.1,91,2)*front(c))[:,None]*(jit>.3);az=np.degrees(np.arctan2(np.abs(q[:,0]),q[:,2]+8.)).reshape(N,s);ov=y-line(az)+r.normal(0,jit,N)[:,None]-(r.beta(1.1,1.3,N)[:,None]*3.4*sm(56,80,az) if jit>.3 else 0)
    ov[:,0]=np.where(c[:,1]>line(azi(c)),np.maximum(ov[:,0],.05),99.);ov=np.where(ov[:,:1]>98,99.,ov);b=ov<0;i=np.where(b.any(1),b.argmax(1),s-1);i=np.maximum(i,1);k=np.arange(N);f=np.where(b.any(1),ov[k,i-1]/(ov[k,i-1]-ov[k,i]+1e-9),1.);e=np.clip((i-1+np.clip(f,.05,1))/(s-1),.08,1);t=e[:,None]*np.linspace(0,1,s)*(s-1);a=np.minimum(t.astype(int),s-2);u=(t-a)[...,None];return P[k[:,None],a]*(1-u)+P[k[:,None],a+1]*u
def front(c):return sm(-5.5,1.,c[:,2])
# ---- the cuts. flow: the way it is combed on top, n: how far from the natural way, len: at the edge of the top, at the crown; fr: what the fringe has more
CUT={
 'kort':dict(name='Short and textured',side='taper',top=[1.6,2.3,2.8,3.0],fr=.9,flow=lambda c:np.stack([.35+.1*c[:,0]*.3,.55*front(c),.55-.75*front(c)],1),n=.45,lift=(.72,.20),lock=900,pull=.55,wild=.16,bend=.5,wave=.10),
 'crop':dict(name='Textured crop, skin fade',side='skin',top=[2.0,2.9,3.3,3.0],fr=.8,flow=lambda c:np.stack([.10*np.sign(c[:,0]+.1),-.12-.5*front(c),1.+0*c[:,0]],1),n=.65,lift=(.58,.24),lock=420,pull=.80,wild=.17,bend=.45,wave=.14),
 'sidbena':dict(name='Side part',side='low',top=[3.2,4.6,5.2,5.0],fr=.8,flow=lambda c:np.stack([np.where(c[:,0]>3.1,.75,-1.),.16*front(c),.10-.35*front(c)],1),n=.10,lift=(.66,.06),lock=420,pull=.55,wild=.030,bend=.42,wave=.035,calm=.35,part=3.1,lay=(2.1,1.1),seg=11,stray=.018,mix=.05,tn=.65),
 'bakat':dict(name='Swept back',side='low',top=[3.4,5.0,5.8,5.0],fr=1.6,flow=lambda c:np.stack([.05*c[:,0],.55*front(c),-1.+0*c[:,0]],1),n=.05,lift=(.78,.04),lock=430,pull=.62,wild=.08,bend=.36,wave=.07,lay=(2.6,1.2),seg=10),
 'snagg':dict(name='Buzz cut',side='buzz',top=[.38,.42,.45,.45],fr=0,flow=lambda c:natural(c),n=1.,lift=(.72,.60),lock=30000,pull=0,wild=.09,tn=.6,bend=.5,wave=0,seg=3),
 'waves':dict(shade=.55,name='Waves, low fade',side='skin',top=[.42,.42,.42,.42],fr=0,flow=lambda c:natural(c),n=1.,lift=(.42,.20),lock=6000,pull=.25,wild=.10,bend=.6,wave=0,coil=(.022,.22,.5),seg=5,rings=1.45,kin=1),
 'afro':dict(name='Short afro',side='low',top=[1.6,2.4,2.9,3.0],fr=-.3,flow=lambda c:c*0,n=.0,lift=(.97,.90),lock=2600,pull=.72,wild=.25,bend=.4,wave=0,coil=(.085,.30,.45),seg=11,kin=1),
 'lockar':dict(name='Curly top, fade',side='skin',top=[2.6,4.0,5.2,5.6],fr=.4,flow=lambda c:np.stack([.10*c[:,0],.1+0*c[:,0],.6+0*c[:,0]],1),n=.45,lift=(.90,.42),lock=330,pull=.93,wild=.24,bend=.32,wave=0,coil=(.50,1.9,.14),seg=17,grav=.14,kin=1,jit=.25,cut=lambda a:np.where(a<62,np.interp(a,HA,HY)-.1,-30.)),
 'lang':dict(name='Long and wavy',side='full',top=[22.,26.,28.,28.],fr=1.5,flow=lambda c:np.stack([np.where(c[:,0]>.9,1.,-1.)*(.50-.30*sm(-4,-12,c[:,2])),.45*front(c),-1.+0*c[:,0]],1),n=.02,lift=(.80,.05),lock=300,pull=.38,wild=.035,bend=.40,wave=.13,calm=.22,seg=24,grav=.62,part=.9,lay=(2.1,2.2),hang=1,tuck=1,stray=.03,mix=.08,jit=.24,cut=lambda a:np.where(a>62,-14.9,-30.)),
 'mittbena':dict(name='Curtains, middle part',side='low',top=[7.5,9.5,9.5,6.5],fr=2.5,flow=lambda c:np.stack([np.where(c[:,0]>.3,1.,-1.)*(1-.25*front(c)),.10*front(c),.10+.62*front(c)*sm(.6,3.8,np.abs(c[:,0]-.3))-.60*sm(-3,-9,c[:,2])],1),n=.05,lift=(.93,.10),lock=130,pull=.86,wild=.07,bend=.34,wave=.11,calm=.25,part=.3,lay=(2.9,1.7),seg=18,grav=.42,hang=1,stray=.005,mix=.05,tn=1.25,jit=.35,
  cut=lambda a:np.interp(a,[0,26,42,52,62,72,84,100,125,180],[1.8,.1,-2.0,-.6,1.9,3.2,3.4,2.4,-1.0,-2.8])),
 'mohawk':dict(name='Mohawk, fade',side='skin',top=[3.0,3.8,4.2,3.8],fr=.3,flow=lambda c:np.stack([-.10*c[:,0],.3+0*c[:,0],.35+0*c[:,0]],1),n=.10,lift=(.97,.80),lock=330,pull=.78,wild=.14,bend=.4,wave=.10,strip=3.0,seg=8),
 'rakat':dict(name='Shaved',side='rak',top=[.06,.06,.06,.06],fr=0,flow=lambda c:natural(c),n=1.,lift=(.55,.45),lock=5000,pull=0,wild=.14,bend=.5,wave=0,seg=2,shade=.34),
 'knut':dict(name='Bun',side='low',top=[3.,3.,3.,3.],fr=0,flow=lambda c:natural(c),n=0,lift=(.4,.2),lock=900,pull=.3,wild=.05,bend=.5,wave=0),
 'cornrows':dict(name='Cornrows',side='skin',top=[.5,.5,.5,.5],fr=0,flow=lambda c:natural(c),n=0,lift=(.5,.3),lock=900,pull=.3,wild=.05,bend=.5,wave=0,kin=1,coil=(.05,.27,.6)),
 'twists':dict(name='Short twists',side='skin',top=[2.8,3.6,4.2,4.4],fr=0,flow=lambda c:np.stack([.14*c[:,0],.05+0*c[:,0],.35+0*c[:,0]],1),n=.5,lift=(.92,.50),lock=150,pull=.985,wild=.20,bend=.34,wave=0,coil=(.16,.85,.02),seg=14,grav=.10,kin=1,even=1),
}
def above(h,p):
    d,j=h.tree.query(p,k=5,workers=-1);j=h.u[j];w=1/(d+.05)**2;w/=w.sum(-1,keepdims=True);n=(h.N[j]*w[...,None]).sum(-2);n/=np.linalg.norm(n,axis=-1,keepdims=True);return ((p-(h.X[j]*w[...,None]).sum(-2))*n).sum(-1),n
def grow_lock(h,c,x,n,flow,L,r,S,out=.02,fine=None):
    N=len(c);seg=S.get('seg',7);m=min(S['lock'],N)
    if S.get('even'):# spread out evenly, as they are when somebody has twisted them
        q=x[r.choice(N,min(N,6000),replace=False)];g=[q[0]];d=np.linalg.norm(q-g[0],axis=1)
        for _ in range(m-1):k=d.argmax();g.append(q[k]);d=np.minimum(d,np.linalg.norm(q-q[k],axis=1))
        g=np.array(g)
    else:g=x[r.choice(N,m,replace=False)]
    d,j=cKDTree(g).query(x,k=min(3,m));j=j.reshape(N,-1);pick=np.where(r.random(N)<(.0 if S.get('even') else S.get('mix',.16)),np.minimum(1,j.shape[1]-1),0);j=j[np.arange(N),pick];stray=(r.random(N)<(.01 if S.get('even') else S.get('stray',.07)))
    # what is the lock's own
    lk=r.normal(0,1,(m,3));ll=np.exp(r.normal(0,.16,m));ls=r.normal(0,.10,m);f=U(flow+drift(c,.55 if S.get('stray',.07)>.05 else .22)+lk[j]*S['wild']*1.35+r.normal(0,S['wild']*.55,(N,3))*(1+2.2*stray[:,None]))
    L=L*ll[j]*np.exp(r.normal(0,.11,N))*np.where(r.random(N)<.12,r.uniform(.45,.9,N),1.)
    a0,a1=S['lift'];l0=np.clip(a0+ls[j]+r.normal(0,.07,N),.05,.985);l1=np.clip(a1+ls[j]+r.normal(0,.06,N),.0,.98)
    d_=U(n*l0[:,None]+U(f-n*(f*n).sum(1,keepdims=True))*np.sqrt(1-l0**2)[:,None]);P=[x-n*.03];q=x-n*.03;ds=L/seg;b=S['bend'];grav=S.get('grav',.04)
    lay=S.get('lay')
    if lay:hi=np.clip(r.beta(1.6,1.3,N),.04,1)*(lay[0]*front(c)+lay[1]*(1-front(c)))*(.9+.25*ls[j]*4)
    ey=(sum(EY(h.X/100))/2)[1]*100
    O_h=(sum(EY(h.X/100))/2)*100
    # tucked behind the ear: above and in front of it the hair is led back, behind it it falls
    gz=(lambda q:.06+.94*sm(-9.6,-12.2,(q-O_h)[:,2])) if S.get('tuck') else (lambda q:1.)
    for s in range(seg):
        t=(s+.5)/seg;_,nn=h.out(q,-9.);a=U(f-nn*(f*nn).sum(1,keepdims=True));l=l0*(1-t)+l1*t;w=a*np.sqrt(np.clip(1-l*l,.03,1))[:,None]+nn*l[:,None]
        if s:d_=U(d_*(1-b)+w*b+np.array([0,-1.,0])*(grav*t*np.minimum(L,8)/3*gz(q))[:,None])
        q0=q;q=q+d_*ds[:,None]
        if lay and s:# it lies on the hair beneath: as high as its own layer, and no higher. Below the ears it hangs free
            H_,nn=above(h,q);to=np.minimum(hi*np.sin(np.clip(t*1.5+.12,0,1)*np.pi/2),.25+np.cumsum(np.ones(1))[0]*9);hang=sm(ey-1.5,ey-4.,q[:,1])*(sm(-10.,-12.,(q-O_h)[:,2]) if S.get('tuck') else 1.) if S.get('hang') else 0.;q=q-nn*(np.maximum(H_-to-hang*.9,0)*.72*(1-.72*hang))[:,None]+nn*(np.maximum(to*.55-H_,0)*.3*(1-hang))[:,None];v=U(q-q0);hx=np.reshape(hang,(-1,1)) if np.ndim(hang) else hang;v=U(v*np.array([1,1,1])-v*np.array([1,0,1])*.5*hx+np.array([0,-.55,0])*hx);q=q0+v*ds[:,None];d_=U(d_*.35+v*.65)
        if s:q,_=h.out(q,out+.05*t*min(1.,S['top'][2]/3))
        P.append(q)
    P=np.stack(P,1);t=np.linspace(0,1,seg+1)
    if S['pull']>.06:
        G=np.zeros((m,seg+1,3));w_=np.where(stray,.02,1.);np.add.at(G,j,P*w_[:,None,None]);G/=np.bincount(j,weights=w_,minlength=m)[:,None,None]+1e-9;pw=S.get('pw',1.25);k=(S['pull']*np.clip(t,0,1)**pw)[None,:,None]*(np.where(stray,.15,1.)*r.uniform(.55,1,N) if not S.get('even') else r.uniform(.96,1,N))[:,None,None];P=P+(G[j]-P)*k
    tn=U(np.gradient(P,axis=1));sd=U(np.cross(tn,n[:,None]+1e-3));up=np.cross(sd,tn)
    if S.get('wave'):# soft bends, the whole lock together
        pl=r.uniform(2.2,4.2,m)[j];ph=r.uniform(0,6.283,m)[j]+r.normal(0,.35,N);am=S['wave']*r.uniform(.4,1.5,m)[j]*np.clip(L/3,0,1.6);a=t[None]*L[:,None]/pl[:,None]*6.283+ph[:,None];g=np.clip(t*1.8,0,1)[None];P=P+(sd*np.sin(a)[...,None]+up*(.35*np.cos(a*1.3))[...,None])*(am[:,None]*g)[...,None]
    if S.get('coil'):
        am,pi,rnd=S['coil'];ph=r.uniform(0,6.283,m)[j]+r.normal(0,rnd,N);A=am*r.uniform(.6,1.35,m)[j]*r.uniform(.75,1.25,N)*np.clip(L/(pi*1.1),.25,1);pi=pi*r.uniform(.72,1.4,m)[j];sg=np.where(r.random(m)[j]<.5,1,-1);a=t[None]*L[:,None]/pi[:,None]*6.283*sg[:,None]+ph[:,None];g=np.clip(t*3.2,0,1)[None]
        if S.get('even'):a=a+r.uniform(0,6.283,N)[:,None]*1.;A=am*r.uniform(.5,1.1,N)
        P=P+(sd*np.cos(a)[...,None]+up*np.sin(a)[...,None])*(A[:,None]*g)[...,None]
    # every hair a little crooked of its own
    wr=r.normal(0,1,(N,3,2));P=P+(sd*(wr[:,0,:1]*t+wr[:,1,:1]*np.sin(t*np.pi*2))[...,None]+up*(wr[:,2,:1]*t)[...,None])*(.030*S.get('calm',1)*np.clip(L,0,4))[:,None,None]
    for s in range(1,seg+1):P[:,s],_=h.out(P[:,s],.012+.02*(s/seg))
    k_=S.get('tn',1.);tone=np.clip(.5+.16*k_*r.normal(0,1,m)[j]+.20*k_*r.normal(0,1,N),0,1);return P,tone
def onto(h,p,to,it=5):
    """to this height over the skin"""
    for _ in range(it):H_,nn=above(h,p);p=p+nn*(to-H_)[...,None]*.9
    return p
def resample(Q,seg):
    d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(Q,axis=0),axis=1))];return d
def knut(h,r,o,dens):
    """all of it drawn back tight to one place, and turned into a bun there"""
    O=(sum(EY(h.X/100))/2)*100;B=onto(h,(O+np.array([[0,7.6,-17.2]])),np.array([.3]))[0];_,bn=above(h,B[None]);bn=bn[0];C0=O+np.array([0,2.5,-8.5]);R=[]
    c,x,n,_,_=h.sow(dens,lambda c:sm(-.35,.45,o(c))*(1-sm(56,62,azi(c))*sm(88,84,azi(c))*sm(1.6,.9,c[:,1])),12);N=len(c);seg=13;u0=U(x-C0);ub=U(B-C0);g=.10+.16*noise(c,1.1,31,2)[:,None]*0
    # hairs gather in flat strands: neighbours run together
    gd=x[r.choice(N,700,replace=False)];_,j=cKDTree(gd).query(x);hi=np.clip(r.beta(1.5,1.6,N)*.42+.10*r.normal(0,1,700)[j],.03,.6);lat=r.normal(0,.10,700)[j]+r.normal(0,.03,N)
    w=np.arccos(np.clip(u0@ub,-1,1));P=[x-n*.03];sg=np.sign(np.cross(u0,ub)@np.array([0,1.,0]))
    end=B+np.cross(bn,U(x-B))*r.normal(0,.28,(N,1))+bn*r.uniform(.0,.8,(N,1))
    for s_ in range(1,seg+1):
        t=s_/seg;q=C0+(np.sin((1-t)*w)[:,None]*u0+np.sin(t*w)[:,None]*ub)/np.sin(w)[:,None]*np.linalg.norm(x-C0,axis=1)[:,None]
        sd=U(np.cross(ub-u0*(u0@ub)[:,None],u0));q=q+sd*(lat*np.sin(t*np.pi)*1.2)[:,None];q=onto(h,q,.085+hi*min(1,t*2.2));v=sm(.80,1.,t);q=q*(1-v)+end*v;P.append(q)
    tone=np.clip(.5+.17*r.normal(0,1,700)[j]+.15*r.normal(0,1,N),0,1);R.append(('top',np.stack(P,1),tone))
    # the bun: a rope turned round itself
    e1=U(np.cross(bn,[1.,0,0]));e2=np.cross(bn,e1);M=15000;seg=14;th=r.uniform(0,6.283,M);ln=r.uniform(1.6,4.2,M);ph=r.uniform(0,6.283,M);rr=1.12*r.uniform(.55,1,M)**.5;ropes=r.integers(0,7,M);ph=ropes*6.283/7+r.normal(0,.30,M);t=np.linspace(0,1,seg+1)[None];a=th[:,None]+ln[:,None]*t;b=ph[:,None]+a*1.0+.25*np.sin(a*2+1);mi=rr[:,None]*(1+.10*np.cos((b*7-ropes[:,None])*.0+a*3));J=1.12+.07*np.sin(a*2+.7)
    rad=J+mi*np.cos(b);z=1.12+mi*.86*np.sin(b);P=B+bn[None,None]*(z[...,None])+(e1*np.cos(a)[...,None]+e2*np.sin(a)[...,None])*rad[...,None];P=P+r.normal(0,.012,P.shape);tone=np.clip(.5+.20*np.cos(ropes*2.4)+.16*r.normal(0,1,M),0,1);R.append(('top',P,tone))
    # the ends that got away
    M=420;a=r.uniform(0,6.283,M);P0=B+bn*r.uniform(.5,1.9,M)[:,None]+(e1*np.cos(a)[:,None]+e2*np.sin(a)[:,None])*r.uniform(1.1,1.75,M)[:,None];d=U(P0-B-bn*.9+r.normal(0,.7,(M,3)));t=np.linspace(0,1,7)[None,:,None];L=r.uniform(.3,1.5,M)[:,None,None];P=P0[:,None]+d[:,None]*t*L+np.array([0,-1.,0])*t**2*L*.45+r.normal(0,.12,(M,1,3))*t*t*L;R.append(('fly',P,r.random(M)))
    return R
def rows(h,r,o,k):
    """rows from the hairline to the neck, an even way apart: the scalp between them bare, the hair of each lane plaited close to the head"""
    O=(sum(EY(h.X/100))/2)*100;cu=h.c[h.u];xu=h.X[h.u];tc=cKDTree(xu)
    def canon(q):
        d,j=tc.query(q,k=4,workers=-1);w=1/(d+.02)**2;w/=w.sum(-1,keepdims=True);return (cu[j]*w[...,None]).sum(-2)
    az=np.radians(np.linspace(-1,1,721)*84);L_=np.stack([np.sin(az),0*az,np.cos(az)],1);y=np.interp(np.abs(np.degrees(az)),HA,HY)+1.0
    C0=O+np.array([0,2.5,-8.5]);e=O+np.array([0,0,-8.])+L_*9.2;e[:,1]=O[1]+y;e=onto(h,e,np.zeros(len(e))+.02)
    d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(e,axis=0),axis=1))];keep=(y>1.3);d0,d1=d[keep].min(),d[keep].max();m=int((d1-d0)/1.62)|1;st=np.linspace(d0+.3,d1-.3,m);S0=np.stack([np.interp(st,d,e[:,i]) for i in range(3)],1)
    W=[];q=S0.copy();W.append(q);alive=np.ones(m,bool);ln=np.full(m,999)
    for s_ in range(200):
        rel=q-O;dn=sm(-9.5,-16.5,rel[:,2]);v=np.stack([-.10*rel[:,0]*dn,-1.9*dn-.10*(rel[:,1]<6)*(1-dn),-1.+1.15*dn],1);_,nn=above(h,q);v=U(v-nn*(v*nn).sum(1,keepdims=True))
        # even lanes: they keep clear of one another
        gp=np.roll(q,-1,0)-q;dd=np.linalg.norm(gp,axis=1);f=np.zeros_like(q);ok=np.arange(m)<m-1;push=np.clip(1.25-dd,0,1)*ok;f-=(gp/dd[:,None])*push[:,None];f[1:]+=(gp/dd[:,None])[:-1]*push[:-1,None];q=onto(h,q+v*.25+f*.25,np.full(m,.02),2);W.append(q);c=canon(q);low=(c[:,1]<np.interp(azi(c),HA,HY)+.5)&(s_>18);ln[alive&low]=s_;alive&=~low
        if not alive.any():break
    W=np.stack(W,1);R=[];lane=[]
    for i in range(m):lane.append(W[i,:min(ln[i]+1,W.shape[1])])
    Q=np.concatenate(lane);ql=np.concatenate([np.full(len(a),i) for i,a in enumerate(lane)]);qs=np.concatenate([np.arange(len(a)) for a in lane]);tq=cKDTree(Q)
    # the scalp: every hair drawn in to its own lane
    c,x,n,_,_=h.sow(60000,lambda c:sm(-.1,.7,o(c)),12);d,j=tq.query(x,k=12,workers=-1);own=ql[j[:,0]];oth=np.where(ql[j]!=own[:,None],d,9.).min(1);k2=(oth-d[:,0]>.20)&(d[:,0]<1.9);x,n,j,d=x[k2],n[k2],j[k2],d[k2];own=ql[j[:,0]];N=len(x);seg=5;P=[x-n*.03];tg=[]
    for t in np.linspace(0,1,seg+1)[1:]:
        f=np.minimum(qs[j[:,0]]+(t*4).astype(int) if np.ndim(t) else qs[j[:,0]]+int(round(t*5)),np.array([len(a)-1 for a in lane])[own]);p=np.array([0.])
        st_=np.cumsum([0]+[len(a) for a in lane])[own]+f;tg=Q[st_];q=x+(tg-x)*(t**.85)*.92+(tg-Q[j[:,0]])*.0;q=onto(h,q,.03+.24*t**1.5+0*q[:,0],2);P.append(q)
    R.append(('sides',np.stack(P,1),np.clip(.42+.2*r.normal(0,1,N),0,1)))
    # the plaits
    A=[];tn=[]
    for i,a in enumerate(lane):
        # past the neckline a short tail hangs
        v=U(a[-1]-a[-3]);tail=np.array([a[-1]+v*.25*(z+1)*.7+np.array([0,-.05*z,-.02*z]) for z in range(int(r.uniform(8,13)))]);a=np.r_[a,tail];a=np.stack([gf(a[:,z],1.2,mode='nearest') for z in range(3)],1);d_=np.r_[0,np.cumsum(np.linalg.norm(np.diff(a,axis=0),axis=1))];T_=d_[-1];M=int(T_*430);s0=r.uniform(-1.,T_-.15,M);ss=np.clip(s0[:,None]+r.uniform(1.2,2.8,M)[:,None]*np.linspace(0,1,13)[None],0,T_);at=lambda u:np.stack([np.interp(u,d_,a[:,z]) for z in range(3)],-1)
        p=at(ss);tg=U(at(ss+.08)-at(ss-.08)+1e-6);_,nn=above(h,p.reshape(-1,3));nn=nn.reshape(p.shape);nn=U(nn-tg*(nn*tg).sum(-1,keepdims=True));sd=np.cross(tg,nn);kk=r.integers(0,3,M);fi=ss*6.283/1.45+kk[:,None]*6.283/3;end=np.clip((T_-ss)/1.6,.35,1)*np.clip(ss/.9+.45,0,1);w=.265*end;rad=.155*np.sqrt(r.random(M))*end.mean(1);b=r.uniform(0,6.283,M);tw=b[:,None]+ss*2.2
        lat=w*np.sin(fi)+rad[:,None]*np.cos(tw)*1.15;up=.25+.125*np.sin(2*fi)*end+rad[:,None]*np.sin(tw);p=p+sd*lat[...,None]+nn*up[...,None]+r.normal(0,.008,p.shape);A.append(p);tn.append(np.clip(.5+.16*r.normal(0,1,M)+.10*(kk-1),0,1))
    R.append(('top',np.concatenate(A),np.concatenate(tn)))
    return R,tq
def burns(h,r,o,S):
    c,x,n,_,_=h.sow(6000,lambda c:sm(-.1,.9,o(c))*sm(56,62,azi(c))*sm(88,84,azi(c))*sm(2.2,1.,c[:,1]),62);return[('sides',*grow_lock(h,c,x,n,natural(c)+np.array([0,-.4,-.3]),r.uniform(.25,.7,len(c)),r,dict(S,lock=900,pull=.1,wild=.10,seg=4,lift=(.35,.12),wave=0,coil=None)))]
def fringe(h,r,o,S,cut):
    """the fine hair along the line, drawn the same way as the rest"""
    c,x,n,_,_=h.sow(11000,lambda c:(sm(-.55,.35,o(c))*sm(2.0,.7,o(c)))**1.4,61);f=U(np.array([0,7.6,-17.2])-c+np.array([0,3.,0])*front(c)[:,None]);return[('line',*grow_lock(h,c,x,n,f,r.uniform(.25,1.1,len(c)),r,dict(S,lock=1800,pull=.1,wild=.16,seg=4,lift=(.25,.10),wave=0,coil=None)))]
def groom(k,cut,X,p):
    h=Head(X);r=np.random.default_rng(400+p['seed']*13+list(CUT).index(cut));S=CUT[cut];o=lambda c:over(c,k);R=[];T=lambda c:sm(2.2,5.0,crown(c))
    dens=dict(snagg=125000,waves=75000,afro=60000,lockar=40000,lang=95000,mittbena=85000,sidbena=95000,mohawk=46000,rakat=(38000 if k=='kwame' else 70000),twists=42000).get(cut,70000)
    if S.get('strip'):T=lambda c:sm(2.0,4.0,crown(c)+1.2*sm(-9,-14,c[:,2]))*sm(S['strip']+1.3,S['strip'],np.abs(c[:,0]))
    if cut=='knut':return h,knut(h,r,o,70000)+fringe(h,r,o,S,'knut')+burns(h,r,o,S)
    fl_s=lambda c:U(natural(c)+np.stack([0*c[:,0],-.35+0*c[:,0],-.45*sm(50,75,azi(c))],1))
    soft=lambda c:sm(-.10,1.15,o(c))**1.15  # thins out towards the line
    def rings(c):return .44+.80*crest(c) if S.get('rings') else 1.
    wm=lambda c:(.50+.50*crest(c)) if S.get('rings') else 1.
    if cut=='cornrows':
        R,tq=rows(h,r,o,k);far=lambda x:tq.query(x)[0]
        c,x,n,_,_=h.sow(30000,lambda c:soft(c)*sm(.3,3.0,fade(c)),11);d=far(x);q=d>1.15;c,x,n=c[q],x[q],n[q];R.append(('sides',*grow_lock(h,c,x,n,natural(c),np.minimum(side(c,'skin'),.22)+.02,r,dict(S,lock=2600,pull=.2,wild=.12,seg=4,lift=(.6,.4)))));return h,R
    ph=lambda c:np.linalg.norm(c-W0,axis=1)*6.283/S.get('rings',1)+.9*noise(c,.55,77,2)  # where in a wave
    crest=lambda c:sm(-.55,.75,np.sin(ph(c)))
    # the sides, with the fade
    if cut!='lang':
        sS=dict(S,lock=2600,pull=.30 if not S.get('lay') else .08,wild=.11,bend=.55,lift=(.50,.22) if not S.get('lay') else (.32,.10),wave=.03,tn=.45 if (S.get('lay') or S.get('strip')) else 1.,calm=.4 if S.get('lay') else 1.,coil=S.get('coil') if S.get('kin') else None,seg=5 if not S.get('kin') else 7,grav=.05,even=0)
        if S.get('kin'):sS['coil']=(.05,.27,.6);sS['lift']=(.75,.55)
        if cut in('snagg','rakat'):sS=dict(S)
        # a skin fade: fewer hairs to see as well as shorter ones
        fm=(lambda c:sm(.1,3.6,fade(c)-1.9*sm(48,66,azi(c)))) if S['side']=='skin' else (lambda c:sm(-.5,1.0,fade(c)))
        c,x,n,_,_=h.sow(int(dens*.95),lambda c:soft(c)*fm(c)*(1-T(c))*wm(c),11);L=np.minimum(side(c,S['side']),S['top'][0]*(1. if S.get('lay') is None else .6)+.05) if not S.get('strip') else np.minimum(side(c,'skin'),.42);L=L*rings(c);R.append(('sides',*grow_lock(h,c,x,n,fl_s(c),np.maximum(L,.03),r,sS)))
    # the top
    c,x,n,_,_=h.sow(dens,(lambda c:soft(c)*T(c)*wm(c)) if cut!='lang' else (lambda c:soft(c)),12);L=L_of(c,S['top'])*rings(c)+S['fr']*front(c);L=L*(.45+.55*sm(-.1,1.9,o(c)));L=L*(1-(.50*sm(7.5,1.5,crown(c))*sm(95,125,azi(c)) if S.get('lay') and cut!='lang' else 0))
    if cut=='lang':L=np.clip(c[:,1]+12.5,5.5,99)*.42+L*.62;L=L*(1+.10*front(c));L=np.where((azi(c)<82)&(c[:,1]<1.2),np.minimum(L,1.1),L)
    f=U(combed(S,c)+1e-6);L=np.where(c[:,1]<S['cut'](azi(c))+3.4*(S.get('jit',.2)>.3)*sm(56,80,azi(c)),np.minimum(L,1.3+.5*r.random(len(c))),L) if cut=='mittbena' else L;P,tn=grow_lock(h,c,x,n,f,L,r,S)
    if S.get('cut'):P=trim(h,c,P,S['cut'],r,S.get('jit',.2))
    if cut=='mittbena':  # nothing is left lying over the middle of the forehead
        q=P[:,-1]-(sum(EY(h.X/100))/2)*100;q0=c[:,2]>-6;ok=~(q0&(np.abs(q[:,0])<3.6)&(q[:,1]<np.interp(0,HA,HY)-.9+.25*np.abs(q[:,0])));P,tn=P[ok],tn[ok]
    R.append(('top',P,tn))
    # a hair here and there that lies as it likes
    if S['top'][2]>1.5 and not S.get('even') and cut not in('lang','mittbena'):
        c,x,n,_,_=h.sow(int(dens*.035),lambda c:soft(c)*T(c),14);L=L_of(c,S['top'])*r.uniform(.5,1.05,len(c));f=U(combed(S,c)+r.normal(0,.45,(len(c),3)));R.append(('fly',*grow_lock(h,c,x,n,f,L,r,dict(S,lock=len(c),pull=0,wave=.02,wild=.3,lift=(min(.95,S['lift'][0]+.08),S['lift'][1]+.16)))))
    # the hairline: down hair, short, pale and fine, over the forehead, the temples and the neck
    c,x,n,_,_=h.sow(9000 if cut!='lang' else 5000,lambda c:(sm(-.75,.45,o(c))*sm(2.1,.5,o(c)))**1.4*np.maximum(sm(.0,1.5,fade(c)-(2.*sm(48,66,azi(c)) if S['side']=='skin' else 0)),.06 if S['side']=='skin' else .25),61);f=U((combed(S,c))*front(c)[:,None]+fl_s(c)*(1-front(c))[:,None]+np.array([0,.25,-.1])*front(c)[:,None]*(cut not in('crop','snagg','waves','rakat')))
    if cut=='rakat':return h,R+[('line',*grow_lock(h,c,x,n,natural(c),r.uniform(.03,.06,len(c)),r,dict(S)))]
    Lm=min(.28 if cut=='mittbena' else 1.1,S['top'][1]*.5);L=np.minimum(Lm*(.20+.80*sm(-.6,1.5,o(c)))*r.uniform(.5,1.2,len(c)),np.maximum(side(c,S['side'])*1.1,.12)+9*front(c));R.append(('line',*grow_lock(h,c,x,n,f,L,r,dict(S,lock=1800,pull=.15,wild=.22,seg=4,lift=(.50,.30),coil=(.04,.3,.6) if S.get('kin') else None,wave=.03,even=0,grav=.02))))
    if S.get('rings'):  # the back of a wave takes the light, the hollow none
        R=[(nm,P,np.clip(.05+.90*crest(near_c(h,P[:,0]))+.10*(tn-.5),0,1) if nm!='line' else tn) for nm,P,tn in R]
    return h,R
def near_c(h,x):
    d,j=h.tree.query(x,k=4,workers=-1);j=h.u[j];w=1/(d+.02)**2;w/=w.sum(1,keepdims=True);return (h.c[j]*w[...,None]).sum(1)
def pack(k,cut):
    p=_m.MEN[k];X=size(p);h,R=groom(k,cut,X,p);wd=dict(sides=.011,top=.013,fly=.012,line=.007);wd.update(dict(knut=dict(top=.0045),cornrows=dict(top=.0045,sides=.006),waves=dict(top=.006,sides=.006)).get(cut,{}));S=[(n,P,wd[n]) for n,P,_ in R]
    if k=='kwame':
        r=np.random.default_rng(5);b=chin(h,k,p,r)[0];S.append(('beard',b[1],.012));R.append((*b,r.random(len(b[1]))))
    a=light(S,X);O=(sum(EY(X))/2)*100;st=[];raw=b'';e0,e1=EY(X)
    for (n,P,w),(_,_,tone),l in zip(S,R,a):
        N,s=P.shape[:2];B=np.zeros((N*s+1,12),'u1');B[:-1,0:6]=np.round(np.clip((P.reshape(-1,3)-O)/30,-1,1)*32767).astype('<i2').view('u1').reshape(-1,6);t=np.linspace(.62,1,s) if n=='line' else np.linspace(0,1,s);B[:-1,6]=np.round(np.tile(t,N)*255);B[:-1,7]=np.repeat(np.round(tone*255),s);B[:-1,8:11]=np.round(np.clip(l[:,:3]*.5+.5,0,1)*255);B[:-1,11]=np.round(np.clip(l[:,3],0,1)*255);st.append([n,len(raw),len(B),s]);raw+=B.tobytes()
    j=json.dumps(dict(strands=st,cut=cut,ho=((e0+e1)/2).round(5).tolist(),hs=.30/32767)).encode();j+=b' '*(-(len(j)+4)%4);open(W_+f'mhs_{k}_{cut}.bin','wb').write(struct.pack('<I',len(j))+j+raw)
    # what the roots do to the colour of the skin: seen hair by hair where they are short, as a shade where they are many
    f=W_+f'mhs_{k}_map.npz'
    if not os.path.exists(f):
        b=open(W_+f'mh_{k}.bin','rb').read();m=struct.unpack('<I',b[:4])[0];H=json.loads(b[4:4+m]);o=4+m;V=np.frombuffer(b,'u1',H['n']*56,o).reshape(-1,56);I=np.frombuffer(b,'<u4',H['idx'],o+H['n']*56).reshape(-1,3).astype(int);q=[z for z in H['parts'] if z[0]=='head'][0];t=I[q[1]//3:(q[1]+q[2])//3];P=V[:,:6].copy().view('<i2')/32767*1.1+[0,1,0];M=V[:,12:16].copy().view('<u2')/65535;B=bake(M,np.stack([t,t],2),P*100,1024,1920);np.savez(f,a=B)
    B=np.load(f)['a'];on=B[...,3]>0;tr=cKDTree(B[...,:3][on]);ij=np.stack(np.nonzero(on),1);C=np.zeros(on.shape,'f4');D=np.zeros(on.shape,'f4')
    for n,P,_ in S:
        if n=='beard':continue
        ln=np.linalg.norm(np.diff(P,axis=1),axis=2).sum(1);d,i=tr.query(P[:,0],workers=-1);w=CUT[cut].get('shade',1)*((.10+.90*sm(.03,.45,ln)) if 'shade' not in CUT[cut] else np.ones(len(ln)))*(.45 if n=='line' else 1.);g=d<.4;np.add.at(C,tuple(ij[i[g]].T),w[g])
    a_=(1-np.exp(-(gf(C,5.)*9.+gf(C,1.0)*.55)))*(1. if cut=='rakat' and k=='kwame' else .80 if cut=='rakat' else 1.);Image.fromarray((np.clip(a_,0,1)*255).round().astype('u1')).save(W_+f'mhs_{k}_{cut}.webp',quality=90);print(k,cut,[(q[0],q[2]//q[3]) for q in st],round(len(raw)/1e6,1),'MB',flush=True)
if __name__=='__main__':
    for k in sys.argv[1].split(','):
        for c in(CUT if sys.argv[2]=='all' else sys.argv[2].split(',')):pack(k,c)
