"""every strand on him. Lengths in centimetres"""
from strands import *
from scipy.ndimage import gaussian_filter as gf,map_coordinates
U=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-9)
def clumps(x,n,r,seed):
    """every hair belongs to a lock, and leans towards the middle of it the further out it gets"""
    g=x[r.choice(len(x),min(n,len(x)),replace=False)];d,j=cKDTree(g).query(x);return j,len(g)
def comb(h,x,n,c,flow,L,lift,seg,r,lock,pull,out=.03,bend=.45,grav=0.,wild=.12,coil=None):
    """x roots, n the way out of the skin. flow(c) the way it is combed, lift how much it stands at the root and at the tip"""
    N=len(x);f=flow(c)+r.normal(0,wild,(N,3));d=U(n*.75+U(f-n*(f*n).sum(1,keepdims=True))*.55);P=[x-n*.02];q=x-n*.02;ds=L/seg
    j,m=lock;w0=r.normal(0,1,(m,3))
    for s in range(seg):
        t=(s+.5)/seg;_,nn=h.out(q,-9.);a=U(f+w0[j]*wild*1.6);a=U(a-nn*(a*nn).sum(1,keepdims=True));l=(lift[0]*(1-t)+lift[1]*t)*np.ones(N);w=a*np.sqrt(np.clip(1-l*l,.03,1))[:,None]+nn*l[:,None];d=U(d*(1-bend)+w*bend+np.array([0,-grav*t,0]));q=q+d*ds[:,None]
        if s>0:q,_=h.out(q,out)
        P.append(q)
    P=np.stack(P,1);t=np.linspace(0,1,seg+1)
    # towards the middle of the lock
    if pull:
        G=np.zeros((m,seg+1,3));np.add.at(G,j,P);G/=np.bincount(j,minlength=m)[:,None,None]+1e-9;k=(pull*t**1.4)[None,:,None]*r.uniform(.45,1,(N,1,1));P=P+(G[j]-P)*k
    if coil:
        am,pi,rnd=coil;tn=U(np.gradient(P,axis=1));sd=U(np.cross(tn,n[:,None]+1e-3));up=np.cross(sd,tn);ph=r.uniform(0,6.283,m)[j]+r.normal(0,rnd,N);am=am*r.uniform(.65,1.3,m)[j]*r.uniform(.8,1.2,N);pi=pi*r.uniform(.75,1.35,m)[j];sg=np.where(r.random(m)[j]<.5,1,-1);a=t[None]*L[:,None]/pi[:,None]*6.283*sg[:,None]+ph[:,None];g=np.clip(t*3.2,0,1)[None];P=P+(sd*np.cos(a)[...,None]+up*np.sin(a)[...,None])*(am[:,None]*g)[...,None]
        for s in range(1,seg+1):P[:,s],_=h.out(P[:,s],out)
    return P
def line(h,cut,r,n,L0,az0=70):
    """along the edge the hair is fine, short and thin on the ground, and grows up and away from the face"""
    o=lambda c:over(c,cut);c,x,nn,_,_=h.sow(n,lambda c:(sm(-.45,.25,o(c))*sm(1.7,.6,o(c)))**1.3*sm(az0+12,az0,azi(c)),61);s=sm(25,55,azi(c));sg=np.sign(c[:,0]);fl=lambda c:np.stack([.35*(1-s)+.1*sg*s,.8*(1-s)-.25*s,-.65-.25*s],1)
    L=L0*(.30+.70*sm(-.4,1.2,o(c)))*r.uniform(.6,1.15,len(c));return ('line',comb(h,x,nn,c,fl,L,(.60,.30),4,r,clumps(x,900,r,9),.2,.01,.5,0,.28))
def elias(h,k,p,r):
    o=lambda c:over(c,'elias');R=[]
    Lf=lambda c:np.interp(fade(c),[0,1.,2.2,3.6,5.2,7.],[.06,.14,.38,.80,1.5,2.3])
    top=lambda c:sm(3.0,5.0,crown(c))*sm(.15,1.5,o(c))
    c,x,n,_,_=h.sow(24000,lambda c:sm(-.05,1.1,o(c))*sm(-.2,1.2,fade(c))*(1-top(c)*.98),11)
    fl=lambda c:np.stack([0*c[:,0],-.9+0*c[:,0],-.25+0*c[:,0]],1);L=Lf(c)*r.uniform(.75,1.15,len(c));R.append(('sides',comb(h,x,n,c,fl,L,(.55,.35),3,r,clumps(x,700,r,1),.15,.02,.5,0,.18)))
    c,x,n,_,_=h.sow(19000,top,12)
    def fl(c):
        # over the top forwards, at the front up and a little to one side
        z=c[:,2];x_=c[:,0];fr=sm(-4.,1.5,z);return np.stack([.45+.30*fr-.05*x_,0*z+.75*fr,.55-.95*fr],1)
    fr=sm(-6,1.,c[:,2]);L=(2.5+1.3*fr)*np.interp(crown(c),[3.0,5.5,8],[.60,.85,1.])*(.35+.65*sm(-.1,1.3,o(c)))*r.uniform(.72,1.12,len(c));R.append(('top',comb(h,x,n,c,fl,L,(.95,.22),7,r,clumps(x,520,r,2),.62,.10,.38,.10,.20)))
    return R+[line(h,'elias',r,7000,1.1)]
def kwame(h,k,p,r):
    o=lambda c:over(c,'kwame');c,x,n,_,_=h.sow(42000,lambda c:sm(-.10,.8,o(c))*(.25+.75*sm(0,4.5,fade(c))),21)
    d_=np.linalg.norm(c-np.array([.6,9.5,-11.]),axis=1);L=np.interp(fade(c)+2.5*sm(52,36,azi(c)),[0,1.5,3.5,6,9],[.04,.07,.15,.30,.40])*(1+.14*np.sin(d_*6.283/1.25+.5*noise(c,.9,77,2)))*r.uniform(.8,1.1,len(c));fl=lambda c:r.normal(0,1,c.shape)
    return [('coils',comb(h,x,n,c,fl,L,(.97,.9),9,r,clumps(x,2600,r,3),.45,.02,.5,0,.1,(.060,.28,.5)))]
def mateo(h,k,p,r):
    o=lambda c:over(c,'mateo');c,x,n,_,_=h.sow(14000,lambda c:sm(.1,1.5,o(c))*np.maximum(sm(1.6,4.5,fade(c)),sm(56,44,azi(c))),31);t=np.maximum(np.interp(fade(c),[1,2.5,4.5,7,9],[.7,1.2,2.4,3.9,4.9]),np.interp(crown(c),[-.5,1.5,4,7],[.9,2.0,3.9,4.9])*sm(60,42,azi(c)));L=t*r.uniform(.75,1.1,len(c))
    fl=lambda c:np.stack([.12*c[:,0]+.12,-.25+0*c[:,0]-.5*sm(6,1,c[:,1]),.55*sm(-9,0,c[:,2])+.0],1)
    a=comb(h,x,n,c,fl,L,(.95,.50),18,r,clumps(x,300,r,4),.97,.10,.30,.16,.35,(.52,1.9,.10))
    c,x,n,_,_=h.sow(16000,lambda c:sm(-.2,.6,o(c))*sm(6.,3.5,fade(c)),32);L=np.interp(fade(c),[0,1.5,4],[.18,.5,1.3])*r.uniform(.8,1.1,len(c));b=comb(h,x,n,c,lambda c:np.stack([0*c[:,0],-1+0*c[:,0],-.3+0*c[:,0]],1),L,(.6,.45),6,r,clumps(x,900,r,5),.5,.02,.4,0,.3,(.12,.8,.4))
    return [('curls',a),('sides',b),line(h,'mateo',r,6000,1.0)]
def chin(h,k,p,r):
    if k!='kwame':return []  # stubble is in the skin: hairs that short are finer than a dot
    c=stubble_roots(k);_,i=cKDTree(h.mid).query(c)
    c,x,n,_,_=h.sow(15000 if k=='elias' else 36000,(lambda c:beard(c,'s')**.7*(1-lipz(c))) if k=='elias' else (lambda c:beard(c,'s')**1.25*(1-sm(.05,.3,lipz(c)))),5)
    fl=lambda c:np.stack([.10*np.sign(c[:,0]),-1+0*c[:,0],.15+0*c[:,0]],1)
    if k=='elias':return [('stubble',comb(h,x,n,c,fl,r.uniform(.04,.11,len(c)),(.75,.6),2,r,clumps(x,500,r,6),0,.005,.4,0,.3))]
    L=(.20+.34*sm(-7,-10.5,c[:,1]))*(.28+.72*sm(.15,.85,beard(c,'s')))*r.uniform(.65,1.2,len(c));return [('beard',comb(h,x,n,c,fl,L,(.7,.5),6,r,clumps(x,1600,r,6),.3,.01,.4,0,.35,(.055,.30,1.6)))]
def brows(h,k,p,r):
    c,x,n,_,_=h.sow(1700,lambda c:brow(c,p),41);s=np.sign(c[:,0]);t=np.clip((np.abs(c[:,0])-1.2)/4.0,0,1);b=p.get('brow',{})
    def fl(c):up=(c[:,1]-(2.02+.25*t))*-.9;return np.stack([s*(.35+.9*sm(0,.35,t)),.55*sm(.45,.0,t)+.10+up*.8-.45*sm(.6,1,t),0*t],1)
    L=.62*np.interp(t,[0,.2,.7,1],[.55,1,.95,.6])*r.uniform(.65,1.1,len(c));return [('brows',comb(h,x,n,c,fl,L,(.30,.08),4,r,clumps(x,220,r,7),.15,.02,.5,0,.16))]
def light(strands,X):
    """how open every point is, and towards where: the hair itself and the skull shut the light out"""
    lo=X[:13380][CH[:13380,1]>-16].min(0)*100-3;hi=X[:13380].max(0)*100+7;hi[0]=-lo[0];st=.28;sh=np.ceil((hi-lo)/st).astype(int);D_=np.zeros(sh,'f4')
    for n,P,wd in strands:
        q=P[:,1:].reshape(-1,3);ln=np.linalg.norm(np.diff(P,axis=1),axis=2).ravel();i=np.clip(((q-lo)/st).astype(int),0,sh-1);np.add.at(D_,tuple(i.T),ln*wd)
    D_=gf(D_,.7)/st**3*.40
    from scipy.spatial import cKDTree
    g=np.stack(np.meshgrid(*[np.arange(s) for s in sh],indexing='ij'),-1)*st+lo+st/2;b=X[:13380]*100;nb=normals(X,FV[BODY])[:13380];u=np.where(CH[:13380,1]>-17)[0];d,j=cKDTree(b[u]).query(g.reshape(-1,3),workers=-1);ins=(((g.reshape(-1,3)-b[u[j]])*nb[u[j]]).sum(1)<-.15).reshape(sh);D_=D_+ins*3.
    V=[];dirs=[]
    for a in(-1,0,1):
        for b_ in(-1,0,1):
            for c in(-1,0,1):
                if (a,b_,c)!=(0,0,0):dirs.append((a,b_,c))
    Ts=[]
    for d in dirs:
        l=np.linalg.norm(d);A=np.zeros_like(D_)
        for s in range(1,11):A+=np.roll(D_,(-d[0]*s,-d[1]*s,-d[2]*s),(0,1,2))*(l*st)
        A+=D_*.5*l*st;Ts.append(np.exp(-A))
    Ts=np.array(Ts);du=np.array([np.array(d)/np.linalg.norm(d) for d in dirs]);a=Ts.mean(0);l1=np.einsum('dxyz,dk->kxyz',Ts,du)/len(du)*2.2;out=[]
    for n,P,wd in strands:
        q=((P.reshape(-1,3)-lo)/st-.5).T;out.append(np.stack([map_coordinates(v,q,order=1,mode='nearest') for v in(*l1,a)],1))
    return out
WD=dict(sides=.018,top=.030,coils=.024,curls=.030,stubble=.010,beard=.017,brows=.012,lashes=.012)
WD['line']=.009
def grow(k,p,X):
    h=Head(X);r=np.random.default_rng(100+p['seed']);S=globals()[k](h,k,p,r)+chin(h,k,p,r)+[];S=[(n,P,WD[n]) for n,P in S];a=light(S,X);O=(sum(EY(X))/2)*100;out=[]
    try:
        raise Exception('on the strip')
        S2=[('lashes',lash(X,r),.010)];S=S+S2;a=a+[np.tile([0,.1,.35,.75],(S2[0][1].shape[0]*S2[0][1].shape[1],1))]
    except Exception as e:pass
    for (n,P,w),l in zip(S,a):
        N,s=P.shape[:2];B=np.zeros((N*s+1,12),'u1');B[:-1,0:6]=np.round(np.clip((P.reshape(-1,3)-O)/30,-1,1)*32767).astype('<i2').view('u1').reshape(-1,6);B[:-1,6]=np.round(np.tile(np.linspace(0,1,s),N)*255);B[:-1,7]=np.repeat(r.integers(0,256,N),s);B[:-1,8:11]=np.round(np.clip(l[:,:3]*.5+.5,0,1)*255);B[:-1,11]=np.round(np.clip(l[:,3],0,1)*255);out.append((n,B,s))
    return out
def lash(X,r):
    """one by one along MakeHuman's own lash strips (CC0): the chart of a strip says how far along the lid and how far out"""
    from scipy.interpolate import RBFInterpolator
    R=[]
    for s in('l','r'):
        e=EY(X)[0 if s=='l' else 1]*100
        for q,num in((1,80),(2,125)):
            m=FG==f'helper-{s}-eyelashes-{q}';z=np.unique(np.stack([FV[m].ravel(),FT[m].ravel()],1),axis=0);uv=VT[z[:,1]];P=X[z[:,0]]*100;uv=(uv-uv.min(0))/(uv.max(0)-uv.min(0));d=np.linalg.norm(P-e,axis=1)
            if d[uv[:,1]<.3].mean()>d[uv[:,1]>.7].mean():uv[:,1]=1-uv[:,1]
            f_=RBFInterpolator(uv+r.normal(0,1e-5,uv.shape),P,smoothing=1e-6);f=lambda g:f_(g.reshape(-1,2)).reshape(g.shape[:-1]+(3,));a=np.sort(r.uniform(.03,.97,num));ln=r.uniform(.42,.68,num)*(.55+.40*np.sin(np.clip(a,0,1)*np.pi)**.5);t=np.linspace(0,1,6);sw=r.normal(0,.03,num)+(a-.5)*.16*(1 if s=='l' else 1)
            G=np.stack([np.clip(a[:,None]+sw[:,None]*t[None],.01,.99),np.clip(.02+.95*ln[:,None]*t[None],.01,.985)],-1);p=f(G);ok=np.isfinite(p).all((1,2));p=p[ok]
            # from the lid outwards, and the upper ones curl up
            up=(1 if q==2 else -1);tt=t[None,:,None];L=np.linalg.norm(p[:,-1]-p[:,0],axis=1)[:,None,None];p=p+np.array([0,up,0])*L*((.10 if q==2 else -.05)*tt**2-.12*np.sin(tt*np.pi));R.append(p)
    return np.concatenate(R)
