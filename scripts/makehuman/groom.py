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
SIDE=dict(skin=([-.5,1.,2.,3.2,4.6,6.,8.],[0,.02,.06,.18,.55,1.2,1.8]),low=([0,.8,1.8,3.,4.5,6.5,8.],[.04,.10,.25,.55,1.0,1.5,2.0]),taper=([0,1.,2.2,3.6,5.2,7.],[.12,.35,.8,1.4,2.0,2.5]),full=([0,1.,3.,6.],[1.2,2.0,3.0,3.8]),buzz=([0,1.5,4.,8.],[.10,.20,.32,.38]))
def side(c,k):return np.interp(fade(c)-(2.3*sm(48,66,azi(c)) if k=='skin' else 0),*SIDE[k])
def L_of(c,x):return np.interp(crown(c),[2.0,4.0,6.5,9.],x)
def front(c):return sm(-5.5,1.,c[:,2])
# ---- the cuts. flow: the way it is combed on top, n: how far from the natural way, len: at the edge of the top, at the crown; fr: what the fringe has more
CUT={
 'kort':dict(name='Short and textured',side='taper',top=[1.6,2.3,2.8,3.0],fr=.9,flow=lambda c:np.stack([.35+.1*c[:,0]*.3,.55*front(c),.55-.75*front(c)],1),n=.45,lift=(.72,.20),lock=900,pull=.55,wild=.16,bend=.5,wave=.10),
 'crop':dict(name='Textured crop, skin fade',side='skin',top=[2.0,2.9,3.3,3.0],fr=.8,flow=lambda c:np.stack([.10*np.sign(c[:,0]+.1),-.12-.5*front(c),1.+0*c[:,0]],1),n=.65,lift=(.58,.24),lock=420,pull=.80,wild=.17,bend=.45,wave=.14),
 'sidbena':dict(name='Side part',side='low',top=[3.2,4.6,5.2,5.0],fr=.8,flow=lambda c:np.stack([np.where(c[:,0]>3.1,.75,-1.),.16*front(c),.10-.35*front(c)],1),n=.10,lift=(.66,.06),lock=520,pull=.62,wild=.07,bend=.42,wave=.05,part=3.1,lay=(2.1,1.1),seg=10),
 'bakat':dict(name='Swept back',side='low',top=[3.4,5.0,5.8,5.0],fr=1.6,flow=lambda c:np.stack([.05*c[:,0],.55*front(c),-1.+0*c[:,0]],1),n=.05,lift=(.78,.04),lock=430,pull=.62,wild=.08,bend=.36,wave=.07,lay=(2.6,1.2),seg=10),
 'snagg':dict(name='Buzz cut',side='buzz',top=[.38,.42,.45,.45],fr=0,flow=lambda c:natural(c),n=1.,lift=(.80,.72),lock=5000,pull=.05,wild=.14,bend=.5,wave=0,seg=3),
 'waves':dict(name='Waves, low fade',side='skin',top=[.45,.55,.60,.60],fr=0,flow=lambda c:natural(c),n=1.,lift=(.55,.28),lock=5000,pull=.35,wild=.20,bend=.6,wave=0,coil=(.035,.26,.5),seg=6,rings=1.5,kin=1),
 'afro':dict(name='Short afro',side='low',top=[1.6,2.4,2.9,3.0],fr=-.3,flow=lambda c:c*0,n=.0,lift=(.97,.90),lock=2600,pull=.72,wild=.25,bend=.4,wave=0,coil=(.085,.30,.45),seg=11,kin=1),
 'lockar':dict(name='Curly top, fade',side='skin',top=[2.6,4.0,5.2,5.6],fr=.4,flow=lambda c:np.stack([.10*c[:,0],.1+0*c[:,0],.6+0*c[:,0]],1),n=.45,lift=(.90,.42),lock=330,pull=.93,wild=.24,bend=.32,wave=0,coil=(.50,1.9,.14),seg=17,grav=.14,kin=1),
 'lang':dict(name='Long and wavy',side='full',top=[9.,11.,13.,13.],fr=1.5,flow=lambda c:np.stack([np.where(c[:,0]>1.2,1.,-1.)*(.42-.25*sm(-4,-12,c[:,2])),.45*front(c),-1.+0*c[:,0]],1),n=.03,lift=(.70,.05),lock=260,pull=.66,wild=.045,bend=.34,wave=.085,calm=.25,seg=18,grav=.55,part=1.2,lay=(2.3,1.7),hang=1),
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
    d,j=cKDTree(g).query(x,k=min(3,m));j=j.reshape(N,-1);pick=np.where(r.random(N)<(.0 if S.get('even') else .16),np.minimum(1,j.shape[1]-1),0);j=j[np.arange(N),pick];stray=(r.random(N)<(.01 if S.get('even') else .07))
    # what is the lock's own
    lk=r.normal(0,1,(m,3));ll=np.exp(r.normal(0,.16,m));ls=r.normal(0,.10,m);f=U(flow+drift(c,.55)+lk[j]*S['wild']*1.35+r.normal(0,S['wild']*.55,(N,3))*(1+2.2*stray[:,None]))
    L=L*ll[j]*np.exp(r.normal(0,.11,N))*np.where(r.random(N)<.12,r.uniform(.45,.9,N),1.)
    a0,a1=S['lift'];l0=np.clip(a0+ls[j]+r.normal(0,.07,N),.05,.985);l1=np.clip(a1+ls[j]+r.normal(0,.06,N),.0,.98)
    d_=U(n*l0[:,None]+U(f-n*(f*n).sum(1,keepdims=True))*np.sqrt(1-l0**2)[:,None]);P=[x-n*.03];q=x-n*.03;ds=L/seg;b=S['bend'];grav=S.get('grav',.04)
    lay=S.get('lay')
    if lay:hi=np.clip(r.beta(1.6,1.3,N),.04,1)*(lay[0]*front(c)+lay[1]*(1-front(c)))*(.9+.25*ls[j]*4)
    ey=(sum(EY(h.X/100))/2)[1]*100
    for s in range(seg):
        t=(s+.5)/seg;_,nn=h.out(q,-9.);a=U(f-nn*(f*nn).sum(1,keepdims=True));l=l0*(1-t)+l1*t;w=a*np.sqrt(np.clip(1-l*l,.03,1))[:,None]+nn*l[:,None]
        if s:d_=U(d_*(1-b)+w*b+np.array([0,-1.,0])*(grav*t*np.minimum(L,8)/3)[:,None])
        q0=q;q=q+d_*ds[:,None]
        if lay and s:# it lies on the hair beneath: as high as its own layer, and no higher. Below the ears it hangs free
            H_,nn=above(h,q);to=np.minimum(hi*np.sin(np.clip(t*1.5+.12,0,1)*np.pi/2),.25+np.cumsum(np.ones(1))[0]*9);hang=sm(ey-1.5,ey-4.,q[:,1]) if S.get('hang') else 0.;q=q-nn*(np.maximum(H_-to,0)*.72*(1-hang))[:,None]+nn*(np.maximum(to*.55-H_,0)*.3*(1-hang))[:,None];v=U(q-q0);q=q0+v*ds[:,None];d_=U(d_*.35+v*.65)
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
    tone=np.clip(.5+.16*r.normal(0,1,m)[j]+.20*r.normal(0,1,N),0,1);return P,tone
def groom(k,cut,X,p):
    h=Head(X);r=np.random.default_rng(400+p['seed']*13+list(CUT).index(cut));S=CUT[cut];o=lambda c:over(c,k);R=[];T=lambda c:sm(2.2,5.0,crown(c))
    dens=dict(snagg=75000,waves=75000,afro=60000,lockar=40000,lang=85000,twists=42000).get(cut,70000)
    fl_s=lambda c:U(natural(c)+np.stack([0*c[:,0],-.35+0*c[:,0],-.45*sm(50,75,azi(c))],1))
    soft=lambda c:sm(-.10,1.15,o(c))**1.15  # thins out towards the line
    def rings(c):return 1+(.50*np.sin(np.linalg.norm(c-W0,axis=1)*6.283/S['rings']+1.2*noise(c,.6,77,2)) if S.get('rings') else 0)
    # the sides, with the fade
    if cut!='lang':
        sS=dict(S,lock=2600,pull=.30,wild=.11,bend=.55,lift=(.50,.22),wave=.03,coil=S.get('coil') if S.get('kin') else None,seg=5 if not S.get('kin') else 7,grav=.05,even=0)
        if S.get('kin'):sS['coil']=(.05,.27,.6);sS['lift']=(.75,.55)
        if cut=='snagg':sS=dict(S)
        # a skin fade: fewer hairs to see as well as shorter ones
        fm=(lambda c:sm(.1,3.6,fade(c)-1.9*sm(48,66,azi(c)))) if S['side']=='skin' else (lambda c:sm(-.5,1.0,fade(c)))
        c,x,n,_,_=h.sow(int(dens*.95),lambda c:soft(c)*fm(c)*(1-T(c)),11);L=np.minimum(side(c,S['side']),S['top'][0]*(1. if S.get('lay') is None else .6)+.05);R.append(('sides',*grow_lock(h,c,x,n,fl_s(c),np.maximum(L,.03),r,sS)))
    # the top
    c,x,n,_,_=h.sow(dens,(lambda c:soft(c)*T(c)) if cut!='lang' else (lambda c:soft(c)),12);L=L_of(c,S['top'])*rings(c)+S['fr']*front(c);L=L*(.45+.55*sm(-.1,1.9,o(c)))
    if cut=='lang':L=np.where(c[:,1]<1.5,np.maximum(3.5,L*.75),L);L=L*(.55+.45*sm(50,75,azi(c))*1+.45*sm(60,20,azi(c)))
    f=U(S['flow'](c)*(1-S['n'])+natural(c)*S['n']+1e-6);R.append(('top',*grow_lock(h,c,x,n,f,L,r,S)))
    # a hair here and there that lies as it likes
    if S['top'][2]>1.5 and not S.get('even') and cut!='lang':
        c,x,n,_,_=h.sow(int(dens*.035),lambda c:soft(c)*T(c),14);L=L_of(c,S['top'])*r.uniform(.5,1.05,len(c));f=U(S['flow'](c)*(1-S['n'])+natural(c)*S['n']+r.normal(0,.45,(len(c),3)));R.append(('fly',*grow_lock(h,c,x,n,f,L,r,dict(S,lock=len(c),pull=0,wave=.02,wild=.3,lift=(min(.95,S['lift'][0]+.08),S['lift'][1]+.16)))))
    # the hairline: down hair, short, pale and fine, over the forehead, the temples and the neck
    c,x,n,_,_=h.sow(9000 if cut!='lang' else 5000,lambda c:(sm(-.75,.45,o(c))*sm(2.1,.5,o(c)))**1.4*np.maximum(sm(.0,1.5,fade(c)-(2.*sm(48,66,azi(c)) if S['side']=='skin' else 0)),.06 if S['side']=='skin' else .25),61);f=U((S['flow'](c)*(1-S['n'])+natural(c)*S['n'])*front(c)[:,None]+fl_s(c)*(1-front(c))[:,None]+np.array([0,.25,-.1])*front(c)[:,None]*(cut not in('crop','snagg','waves')))
    Lm=min(1.1 if cut!='lang' else 1.6,S['top'][1]*.5);L=np.minimum(Lm*(.20+.80*sm(-.6,1.5,o(c)))*r.uniform(.5,1.2,len(c)),np.maximum(side(c,S['side'])*1.1,.12)+9*front(c));R.append(('line',*grow_lock(h,c,x,n,f,L,r,dict(S,lock=1800,pull=.15,wild=.22,seg=4,lift=(.50,.30),coil=(.04,.3,.6) if S.get('kin') else None,wave=.03,even=0,grav=.02))))
    return h,R
def pack(k,cut):
    p=_m.MEN[k];X=size(p);h,R=groom(k,cut,X,p);wd=dict(sides=.011,top=.013,fly=.012,line=.007);S=[(n,P,wd[n]) for n,P,_ in R]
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
        ln=np.linalg.norm(np.diff(P,axis=1),axis=2).sum(1);d,i=tr.query(P[:,0],workers=-1);w=(.10+.90*sm(.03,.45,ln))*(.45 if n=='line' else 1.);g=d<.4;np.add.at(C,tuple(ij[i[g]].T),w[g])
    a_=1-np.exp(-(gf(C,5.)*9.+gf(C,1.0)*.55));Image.fromarray((np.clip(a_,0,1)*255).round().astype('u1')).save(W_+f'mhs_{k}_{cut}.webp',quality=90);print(k,cut,[(q[0],q[2]//q[3]) for q in st],round(len(raw)/1e6,1),'MB',flush=True)
if __name__=='__main__':
    for k in sys.argv[1].split(','):
        for c in(CUT if sys.argv[2]=='all' else sys.argv[2].split(',')):pack(k,c)
