"""The rooms behind the menus. Everything here is built from numbers: no photographs, no models, nothing from anybody else.
   python3 rooms.py <name> [width height samples]  ->  /tmp/rm/<name>.png (a preview) ; bake.py makes the files in public/"""
import numpy as np,struct,subprocess,sys,math
from PIL import Image
rng=np.random.default_rng(7)
class S:
    def __init__(s):s.m=[];s.v=[];s.n=[];s.i=[]
    def mat(s,al=.5,rough=.6,f0=.04,emit=0,bs=1,ba=0,as_=1,aa=0,kind=0,big=0,thru=0):s.m.append(struct.pack('8f4i',al,rough,f0,emit,bs,ba,as_,aa,kind,big,thru,0));return len(s.m)-1
    def tri(s,v,m,n=None):
        v=np.asarray(v,np.float32).reshape(-1,3,3)
        if n is None:
            k=np.cross(v[:,1]-v[:,0],v[:,2]-v[:,0]);k/=np.linalg.norm(k,axis=1,keepdims=True)+1e-12;n=np.repeat(k[:,None],3,1)
        s.v.append(v);s.n.append(np.asarray(n,np.float32).reshape(-1,3,3));s.i.append(np.full(len(v),m,np.int32))
    def quad(s,a,b,c,d,m):s.tri([[a,b,c],[a,c,d]],m)
    def box(s,lo,hi,m,ry=0,o=(0,0,0)):
        x0,y0,z0=lo;x1,y1,z1=hi;p=np.array([[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],float)
        if ry:c,q=math.cos(ry),math.sin(ry);p=p@np.array([[c,0,-q],[0,1,0],[q,0,c]])
        p=p+np.array(o);F=[(0,3,2,1),(4,5,6,7),(0,1,5,4),(3,7,6,2),(0,4,7,3),(1,2,6,5)];s.tri([[p[f[i]] for i in t] for f in F for t in((0,1,2),(0,2,3))],m)
    def grid(s,P,m,loop=False):
        """a sheet of points, smooth"""
        P=np.asarray(P,float);du=np.gradient(P,axis=0);dv=np.gradient(P,axis=1)
        if loop:dv=(np.roll(P[:,:-1],-1,1)-np.roll(P[:,:-1],1,1));dv=np.concatenate([dv,dv[:,:1]],1)
        n=np.cross(du,dv);n/=np.linalg.norm(n,axis=2,keepdims=True)+1e-12;a,b,c,d=P[:-1,:-1],P[:-1,1:],P[1:,1:],P[1:,:-1];A,B,C,D=n[:-1,:-1],n[:-1,1:],n[1:,1:],n[1:,:-1]
        s.tri(np.concatenate([np.stack([a,b,c],2).reshape(-1,3,3),np.stack([a,c,d],2).reshape(-1,3,3)]),m,np.concatenate([np.stack([A,B,C],2).reshape(-1,3,3),np.stack([A,C,D],2).reshape(-1,3,3)]))
    def tube(s,P,r,m,k=8):
        P=np.asarray(P,float);t=np.gradient(P,axis=0);t/=np.linalg.norm(t,axis=1,keepdims=True)+1e-12;up=np.array([0,1.,0]) if abs(t[0][1])<.9 else np.array([1.,0,0]);u=np.cross(t,up);u/=np.linalg.norm(u,axis=1,keepdims=True)+1e-12;w=np.cross(t,u);a=np.linspace(0,2*np.pi,k+1);r=np.broadcast_to(r,(len(P),))
        s.grid(P[:,None]+r[:,None,None]*(u[:,None]*np.cos(a)[None,:,None]+w[:,None]*np.sin(a)[None,:,None]),m,True)
    def lathe(s,prof,m,o=(0,0,0),k=96):
        p=np.asarray(prof,float);a=np.linspace(0,2*np.pi,k+1);s.grid(np.stack([p[:,0:1]*np.cos(a)+o[0],np.repeat(p[:,1:2],k+1,1)+o[1],p[:,0:1]*np.sin(a)+o[2]],2)[::-1],m,True)
    def disc(s,c,n,r,m,k=20):
        n=np.array(n,float);n/=np.linalg.norm(n);u=np.cross(n,[0,1,0] if abs(n[1])<.9 else [1,0,0]);u/=np.linalg.norm(u);w=np.cross(n,u);a=np.linspace(0,2*np.pi,k+1);q=np.array(c)+r*(np.cos(a)[:,None]*u+np.sin(a)[:,None]*w);s.tri([[c,q[i],q[i+1]] for i in range(k)],m)
    def run(s,name,W,H,spp,eye,at,fov,ap=0,foc=1,sky=(0,0),sun=(0,1,0),sunE=0,sunR=.01,clamp=30):
        v=np.concatenate(s.v);n=np.concatenate(s.n);i=np.concatenate(s.i);l=np.array(sun,float);l/=np.linalg.norm(l)
        R=np.zeros(len(v),np.dtype([('v','<f4',9),('n','<f4',9),('m','<i4')]));R['v']=v.reshape(-1,9);R['n']=n.reshape(-1,9);R['m']=i
        open(f'/tmp/rm/{name}.bin','wb').write(struct.pack('2i17f',len(v),len(s.m),*eye,*at,math.radians(fov),ap,foc,*sky,*l,sunE,sunR,clamp)+b''.join(s.m)+R.tobytes())
        subprocess.run(['/tmp/rm/trace',f'/tmp/rm/{name}.bin',f'/tmp/rm/{name}.f32',str(W),str(H),str(spp)],check=True);return np.fromfile(f'/tmp/rm/{name}.f32',np.float32).reshape(H,W,4)
from scipy.ndimage import gaussian_filter as gf
def noise(h,w,sc,o=4,seed=0):
    r=np.random.default_rng(seed);a=np.zeros((h,w));k=1.
    for i in range(o):a+=k*(lambda q:(q-q.mean())/(q.std()+1e-9))(gf(r.standard_normal((h,w)),sc/2**i,mode='wrap'));k*=.5
    return a
def shirt(s,o,m,seed,sc=1.,ry=0.):
    """a shirt on a hanger"""
    r=np.random.default_rng(seed);nv,na=46,72;t=np.linspace(0,1,nv)[:,None];a=np.linspace(0,2*np.pi,na+1)[None,:];ph=r.random(4)*6.28
    hw=np.where(t<.13,.075+(.215-.075)*np.sin(np.clip(t/.13,0,1)*np.pi/2)**.9,.215-.012*np.sin((t-.13)*3)+.018*t);hd=.045+.055*np.clip(t/.2,0,1)
    y=-np.where(t<.13,.085*(t/.13)**1.5,.085+(t-.13)/.87*.62);f=np.clip((t-.12)*1.4,0,1)*(.013*np.sin(5*a+ph[0]+t*1.5)+.010*np.sin(9*a+ph[1]-t*2.2)+.006*np.sin(15*a+ph[2]+3*t))+.004*np.sin(22*t+3*a+ph[3])
    P=np.stack([(hw+f)*np.cos(a),y+.010*np.cos(2*a)*t,(hd+f)*np.sin(a)],2);Q=[P]
    for d in(-1,1):
        t2=np.linspace(0,1,24)[:,None];b=np.linspace(0,2*np.pi,41)[None,:];cx=d*(.170+.125*t2);cy=-.055-.215*t2;rw=.088-.004*t2;g=.006*np.sin(4*b+ph[0]+6*t2)+.005*np.sin(7*b+ph[2]-8*t2);dx,dy=.215,.125*d;L=math.hypot(dx,dy);Q.append(np.stack([cx+(rw+g)*np.cos(b)*dx/L*1.0,cy+(rw+g)*np.cos(b)*dy/L,(.052+g)*np.sin(b)],2)[:, ::d])
    c,q=math.cos(ry),math.sin(ry)
    for P in Q:P=P*sc;P=np.stack([P[...,0]*c+P[...,2]*q,P[...,1],-P[...,0]*q+P[...,2]*c],2);s.grid(P+np.array(o),m)
def dressing(W,H,N):
    s=S();wood=s.mat(.42,.45,.045,as_=26,aa=.35,kind=1,bs=60,ba=.05);wd2=s.mat(.30,.5,.04,as_=26,aa=.35,kind=1);cl=s.mat(.86,.9,0,bs=420,ba=.05);fl=s.mat(.20,.16,.05,as_=1.6,aa=.25,kind=2);wal=s.mat(.5,.8,.02,as_=2,aa=.12);led=s.mat(0,1,0,emit=34);met=s.mat(.7,.25,.8);dk=s.mat(.06,.5,.04);top=s.mat(0,1,0,emit=9);fil=s.mat(0,1,0,emit=2.6,thru=1)
    s.quad((-2.5,2.9,4.9),(2.5,2.9,4.9),(2.5,1.9,4.95),(-2.5,1.9,4.95),fil);s.quad((-6,0,0),(-6,0,5),(8,0,5),(8,0,0),fl);s.quad((-6,0,0),(8,0,0),(8,3.2,0),(-6,3.2,0),wal);s.quad((-6,3.0,0),(8,3.0,0),(8,3.0,5),(-6,3.0,5),wal);s.quad((-6,0,5),(-6,3,5),(8,3,5),(8,0,5),dk);s.quad((-6,0,0),(-6,3,0),(-6,3,5),(-6,0,5),wal);s.quad((8,0,0),(8,0,5),(8,3,5),(8,3,0),wal)
    w=.94;x0=-5.2
    for i in range(14):
        x=x0+i*w;s.box((x-.018,.12,0),(x+.018,2.25,.62),wood)
        if i==13:break
        s.box((x,.44,0),(x+w,.50,.66),wood);s.box((x,1.86,0),(x+w,1.90,.60),wood);s.box((x,2.21,0),(x+w,2.25,.62),wood);s.box((x,.12,.0),(x+w,2.25,.02),wd2);s.box((x,.12,.05),(x+w,.15,.6),wood);s.box((x+.05,1.838,.50),(x+w-.05,1.858,.525),led)
        c=x+w/2;s.tube([(c,1.80,.12+.13*k/6*1.3) if k<5 else (c,1.80+.02,.30) for k in range(7)],.008,met,8)
        if i%5!=3:
            shirt(s,(c+rng.uniform(-.02,.02),1.735,.30),cl,i+3,1.22,rng.uniform(-.22,.22));s.tube([(c-.2,1.67,.30),(c-.1,1.735,.30),(c,1.755,.30),(c+.1,1.735,.30),(c+.2,1.67,.30)],.007,met,8)
        for d in(-1,1):
            X=c+d*.11;P=[];u=np.linspace(0,1,14)[:,None];b=np.linspace(0,2*np.pi,19)[None,:];wy=.045*np.sin(np.clip(u*1.15,0,1)*np.pi*.9+.25);P=np.stack([X+(.022+wy*.6)*np.cos(b),.155+.045+(.030+.042*np.clip(1-u*1.5,0,1))*np.sin(b)+.02*np.clip(1-u*2,0,1),.16+.27*u+0*b],2);s.grid(P,dk)
        if i%3==1:s.box((c-.17,1.90,.18),(c+.15,2.06,.46),cl)
    s.box((-4,2.985,2.6),(7,2.995,2.72),top)
    return s.run('dressing',W,H,N,(-1.75,1.26,3.9),(.42,1.16,.2),38,.012,4.1)
def tunnel(W,H,N):
    s=S();con=s.mat(.42,.75,.03,bs=9,ba=.10,as_=1.7,aa=.30);pt=s.mat(.16,.28,.05,bs=14,ba=.03,as_=2.5,aa=.18);fl=s.mat(.22,.17,.07,bs=30,ba=.02,as_=1.1,aa=.30,kind=2);led=s.mat(0,1,0,emit=26);sky=s.mat(0,1,0,emit=3.2,big=1);gr=s.mat(.30,.9,.02,bs=40,ba=.5,as_=.7,aa=.3);met=s.mat(.6,.35,.7);st=s.mat(.10,.8,.02,as_=9,aa=.9);lmp=s.mat(0,1,0,emit=120)
    w,h,Z=2.05,2.75,-15.
    s.quad((-w,0,6),(w,0,6),(w,0,Z),(-w,0,Z),fl);s.quad((-w,h,6),(-w,h,Z),(w,h,Z),(w,h,6),con)
    for d in(-1,1):
        a=[(d*w,1.25,6),(d*w,1.25,Z),(d*w,h,Z),(d*w,h,6)];b=[(d*w,0,6),(d*w,0,Z),(d*w,1.25,Z),(d*w,1.25,6)];s.quad(*(a if d<0 else a[::-1]),con);s.quad(*(b if d<0 else b[::-1]),pt);s.box((d*w-.02,1.24,Z),(d*w+.02,1.29,6),met)
        s.tube([(d*(w-.10),.98,z) for z in np.linspace(5,Z+.4,24)],.024,met,12)
        for z in np.arange(4,Z,-1.9):s.tube([(d*w,.93,z),(d*(w-.06),.93,z),(d*(w-.10),.98,z)],.011,met,8)
        s.tube([(d*(w-.16),h-.16,z) for z in np.linspace(6,Z,12)],.055,con,14)
    for z in np.arange(3.2,Z,-2.6):
        s.box((-w,h-.16,z-.10),(w,h,z+.10),con);s.box((-.62,h-.035,z-1.36),(.62,h-.015,z-1.26),led)
    for q in(-1,1):s.box((q*w-(.32 if q>0 else 0),0,Z-.25),(q*w+(.32 if q<0 else 0),h,Z),con)
    s.box((-w,2.35,Z-.25),(w,h,Z),con);s.quad((-30,-.02,Z-.2),(30,-.02,Z-.2),(30,-.02,Z-80),(-30,-.02,Z-80),gr);s.quad((-60,-1,Z-62),(60,-1,Z-62),(60,9,Z-70),(-60,9,Z-70),st);s.quad((-90,9,Z-72),(90,9,Z-72),(90,60,Z-72),(-90,60,Z-72),sky)
    for x in(-16,-13.5,13.5,16):s.disc((x,10.3,Z-60),(0,-.1,1),.8,lmp)
    return s.run('tunnel',W,H,N,(.0,1.42,4.6),(0,1.40,-10),46,.0,6,sky=(.02,.05),clamp=14)
def seats(W,H,N):
    s=S();pl=s.mat(.46,.34,.045,bs=300,ba=.012,as_=3,aa=.10);co=s.mat(.30,.85,.02,bs=16,ba=.12,as_=2.4,aa=.30);met=s.mat(.55,.4,.6)
    def seat(x,y,z,up,k):
        u=np.linspace(-1,1,15)[:,None];q=np.linspace(0,1,15)[None,:];wd=.215*(1-.10*np.abs(q*2-1)**6);X=u*wd;bend=.035*u**2;lip=.018*np.clip((q-.88)/.12,0,1)**2
        P=np.stack([X+x,q*.40+.30+y-.012*np.abs(u)**8,z-bend*-1-.075*q+lip*0],2);s.grid(P,pl);s.grid(P[::-1]+np.array([0,0,-.014]),pl)
        a=1.32 if up else .12;d=q*.40;P=np.stack([X*.97+x,y+.30+np.sin(a)*d-.02*(1-u**2)*np.cos(a),z+.04+np.cos(a)*d+.02*(1-u**2)*np.sin(a)],2);s.grid(P,pl);s.grid(P[::-1]+np.array([0,-.012*np.cos(a),.014*np.sin(a)]),pl)
        for e in(-1,1):s.box((x+e*.19-.008,y,z-.03),(x+e*.19+.008,y+.34,z+.03),met)
    for r in range(15):
        y,z=r*.40,-r*.80;s.box((-14,y-.40,z-.80+.38),(14,y,z+.38),co)
        for c in range(-24,25):
            if abs(c*.5-3.2)<.55:continue
            seat(c*.50,y,z-.12,not((r*7+c*3)%41==0),0)
        s.box((3.2-.42,y,z-.02),(3.2+.42,y+.20,z+.38),co)
    return s.run('seats',W,H,N,(-3.4,1.6,7.6),(.5,2.75,-3.6),27,.02,9.5,sky=(.10,.34),sun=(-.78,.50,.62),sunE=1.9,sunR=.05,clamp=8)
def blinds(W,H,N):
    s=S();wall=s.mat(.62,.9,.02,bs=22,ba=.05,as_=1.3,aa=.05);sl=s.mat(.5,.6,.04,thru=1);wd=s.mat(.20,.3,.05,as_=30,aa=.4,kind=1);dk=s.mat(.12,.4,.04,thru=1);met=s.mat(.6,.2,.8)
    s.quad((-9,-3,0),(9,-3,0),(9,7,0),(-9,7,0),wall);L=np.array([.86,.50,1.0]);L/=np.linalg.norm(L);c=np.array([.9,1.75,0])+L*3.0
    for i in range(-2,13):
        y=c[1]-.95+i*.145;s.box((-1.25,-.052,-.004),(1.25,.052,.004),sl,math.atan2(L[0],L[2])*.55,(c[0],y,c[2]))
    B=12
    for lo,hi in(((-B,-B,-.02),(-1.12,B,.02)),((1.12,-B,-.02),(B,B,.02)),((-1.2,-B,-.02),(1.2,-1.0,.02)),((-1.2,.92,-.02),(1.2,B,.02)),((-.03,-1.2,-.02),(.03,1.2,.02))):s.box(lo,hi,dk,math.atan2(L[0],L[2]),tuple(c+L*.10))
    s.box((-9,-.02,0),(9,.05,1.1),wd)
    return s.run('blinds',W,H,N,(-.15,1.18,5.2),(-.05,1.22,0),30,.0,5,sky=(.13,.16),sun=tuple(L),sunE=3.4,sunR=.035,clamp=8)
def net(W,H,N):
    s=S();rope=s.mat(.85,.7,.02,bs=900,ba=.2);post=s.mat(.85,.22,.05);lm=s.mat(0,1,0,emit=60);dk=s.mat(.05,.8,.02);key=s.mat(0,1,0,emit=34);sm=s.mat(0,1,0,emit=5)
    a=.115;R=[];f=lambda x,y:np.stack([x,y-.05*np.sin(x*2.1+1)*np.exp(-((y-1.0)**2)),.16*np.sin(x*1.35+.4)*np.cos(y*1.1)+.07*np.sin(x*3.1+y*2.2)+.62*np.exp(-((x+.2)**2+(y-1.7)**2)*2.6)*-1],-1)
    r3=math.sqrt(3)
    for i in range(-18,22):
        for j in range(-2,22):
            x=i*a*r3+(j%2)*a*r3/2;y=j*a*1.5
            for ang in(90,210,330):
                p=np.array([x,y]);q=p+a*np.array([math.cos(math.radians(ang)),math.sin(math.radians(ang))]);t=np.linspace(0,1,5)[:,None];l=p*(1-t)+q*t;P=f(l[:,0],l[:,1]);P[:,1]-=.012*np.sin(t[:,0]*np.pi);s.tube(P,.0074,rope,7)
    s.tube([(-2.28,y,.12) for y in np.linspace(-1,2.62,6)],.06,post,32);s.tube([(x,2.62,.12) for x in np.linspace(-2.28,6,6)],.06,post,32)
    for cx,cy in((-6.4,7.2),(5.6,8.0)):
        for i in range(5):
            for j in range(3):s.disc((cx+i*.85,cy+j*.85,-24),(0,-.15,1),.33,lm)
    r=np.random.default_rng(3)
    for k in range(120):s.disc((r.uniform(-15,15),r.uniform(-1.2,3.2),-22),(0,0,1),.05,sm,8)
    s.quad((-40,-6,-30),(40,-6,-30),(40,3.6,-30),(-40,3.6,-30),dk);s.quad((-5,3,2.2),(-3.6,3,3.2),(-3.6,5,3.0),(-5,5,2.0),key);s.quad((2.5,3.2,-1.5),(4,3.2,-.5),(4,5,-.5),(2.5,5,-1.5),key)
    return s.run('net',W,H,N,(-.55,1.0,3.3),(-.72,1.62,0),40,.055,3.25,sky=(.02,.05),clamp=9)
def turf(W,H,N):
    s=S();soil=s.mat(.07,.95,.01,as_=30,aa=.4);g=[s.mat(q,.45,.035) for q in(.20,.27,.34)];ch=s.mat(.86,.7,.02);wh=s.mat(.80,.30,.045);bk=s.mat(.05,.35,.045);post=s.mat(.85,.3,.05)
    s.quad((-40,0,-60),(-40,0,6),(40,0,6),(40,0,-60),soil);r=np.random.default_rng(11);n=420000;d=np.concatenate([.35+4.2*r.random(n//2)**1.25,.35+15*r.random(n-n//2)**1.5]);x=(r.random(n)-.5)*(d*1.25+.7);z=2.6-d;h=.028+.022*r.random(n)+.006*np.sin(x*3);a=r.random(n)*6.28;wd=.0022+.0008*r.random(n)+d*.00035;le=(.35+.6*r.random(n))*h;b=r.random(n)*6.28;p=np.stack([x,0*x,z],1);u=np.stack([np.cos(a),0*a,np.sin(a)],1)*wd[:,None];mid=p+np.stack([np.cos(b)*le*.3,h*.62,np.sin(b)*le*.3],1);tip=p+np.stack([np.cos(b)*le,h,np.sin(b)*le],1)
    V=np.stack([p-u,p+u,mid+u*.8,p-u,mid+u*.8,mid-u*.8,mid-u*.8,mid+u*.8,tip],1).reshape(n*3,3,3);ln=np.abs((z+.55)+x*.42)<.075;k=r.integers(0,3,n);k[ln&(r.random(n)<.86)]=3;ids=np.repeat(k,3)
    for q,m in enumerate(g+[ch]):s.tri(V[ids==q],m)
    # the ball: the twelve and the twenty, with their seams
    ph=(1+5**.5)/2;ico=np.array([[0,1,ph],[0,1,-ph],[0,-1,ph],[0,-1,-ph],[1,ph,0],[1,-ph,0],[-1,ph,0],[-1,-ph,0],[ph,0,1],[ph,0,-1],[-ph,0,1],[-ph,0,-1]],float);ico/=np.linalg.norm(ico[0]);dod=[]
    for i in range(12):
        for j in range(i):
            for l in range(j):
                if max(np.linalg.norm(ico[i]-ico[j]),np.linalg.norm(ico[i]-ico[l]),np.linalg.norm(ico[l]-ico[j]))<1.06:q=ico[i]+ico[j]+ico[l];dod.append(q/np.linalg.norm(q))
    th=np.linspace(0,np.pi,420)[:,None];fi=np.linspace(0,2*np.pi,841)[None,:];D=np.stack([np.sin(th)*np.cos(fi),np.cos(th)+0*fi,np.sin(th)*np.sin(fi)],2);A=np.array([[.8,.36,.48],[-.6,.48,.64],[0,-.8,.6]]);C=np.concatenate([ico*1.0,np.array(dod)*1.0])@A;w=np.concatenate([np.full(12,.9105),np.full(20,.9450)]);dt=np.einsum('ijk,lk->ijl',D,C)-0;pl=dt/np.concatenate([np.full(12,math.cos(.3490)*1.0),np.full(20,math.cos(.4110)*1.0)]);so=np.sort(pl,2);gap=so[...,-1]-so[...,-2];seam=np.exp(-(gap/.012)**2);R=.11*(1-.030*seam);s.grid(D*R[...,None]+np.array([.33,.122,.72]),wh)
    lm=s.mat(0,1,0,emit=26);dk=s.mat(.035,.9,.01);sm=s.mat(0,1,0,emit=1.6)
    s.quad((-60,-1,-40),(60,-1,-40),(60,7.5,-44),(-60,7.5,-44),dk)
    for cx in(-9.5,7.5):
        for i in range(4):
            for j in range(3):s.disc((cx+i*.75,10.2+j*.75,-38),(0,-.1,1),.27,lm)
    q=np.random.default_rng(2)
    for k in range(260):s.disc((q.uniform(-26,26),q.uniform(.6,6.2),-39),(0,0,1),.05,sm,8)
    return s.run('turf',W,H,N,(-.06,.098,2.3),(.10,.215,.6),40,.0055,1.63,sky=(.07,.03),sun=(-.80,.42,-.10),sunE=2.6,sunR=.05,clamp=8)
def foil(W,H,N):
    s=S();al=s.mat(.86,.24,.75,bs=60,ba=.02);k1=s.mat(0,1,0,emit=5.5);k2=s.mat(0,1,0,emit=1.8);n,m=520,780;y,x=np.mgrid[0:n,0:m]/m;r=np.random.default_rng(5);h=np.zeros((n,m))
    wx,wy=.010*noise(n,m,110,3,8),.010*noise(n,m,110,3,9)
    for c,fr,amp in((7,2.2,.010),(9,5.,.0062),(12,12.,.0030),(12,27.,.0013)):
        for k in range(c):
            t=r.random()*np.pi;g=.35+.65*gf((noise(n,m,90,1,int(r.integers(1e6)))>0).astype(float),26);u=((x+wx)*np.cos(t)+(y+wy)*np.sin(t))*fr*(.7+.6*r.random())+r.random()*9;h+=amp/c**.5*2*g*np.abs((u%1)*2-1)
    h=gf(h,1.0);s.grid(np.stack([(x-.5)*6,(n/m/2-y)*6,h*6],2)[::-1],al);s.quad((-6,1,5),(-2.5,1,6),(-2.5,6,4.5),(-6,6,3.5),k1);s.quad((3,-4,5),(6,-4,4),(6,4,4),(3,4,5),k2);s.quad((-2,6,3),(3,6,3),(3,7,6),(-2,7,6),k2)
    return s.run('foil',W,H,N,(0,0,9),(0,0,0),24,sky=(.10,.22),clamp=10)
def cloth(W,H,N):
    s=S();c=s.mat(.55,.75,.03,bs=700,ba=.10);k=s.mat(0,1,0,emit=7);n,m=420,640;y,x=np.mgrid[0:n,0:m];x=x/m;y=y/m;q=x*1.0+y*.28+.035*noise(n,m,90,3,2);f=.13*np.sin(q*17)+.06*np.sin(q*29+1+y*3)+.03*np.sin(q*57+4*y)+.03*noise(n,m,60,3,4);f=np.sign(f)*np.abs(f)**.85
    s.grid(np.stack([(x-.5)*6.4,(n/m/2-y)*6.4,f*1.1],2)[::-1],c);s.quad((-7,2,2.2),(-4.5,2,4),(-4.5,6,4),(-7,6,2.2),k)
    return s.run('cloth',W,H,N,(0,0,9),(0,0,0),25,sky=(.07,.16),clamp=10)
def court(W,H,N):
    s=S();asp=s.mat(.34,.95,.02,bs=70,ba=.35,as_=55,aa=.55);pn=s.mat(.80,.8,.02,bs=70,ba=.30,as_=14,aa=.22);wr=s.mat(.4,.4,.5);s.quad((-9,0,-9),(-9,0,9),(9,0,9),(9,0,-9),asp)
    t=np.linspace(-.9,.2,60);a0,a1=t[:-1],t[1:];R=2.6;w=.075;P=lambda r,a:(1.6+r*math.cos(a),.004,1.2+r*math.sin(a))
    for p,q in zip(a0*3,a1*3):s.quad(P(R-w,p),P(R-w,q),P(R+w,q),P(R+w,p),pn)
    s.quad((-9,.004,-.62),(-9,.004,-.47),(9,.004,-.47),(9,.004,-.62),pn);L=np.array([-.55,.62,-.62]);L/=np.linalg.norm(L);d=.16
    for i in range(-46,46):
        for e in(-1,1):
            u=np.linspace(0,3.4,44);z=(-1)**np.arange(44)*.004;X=i*d+e*u;s.tube(np.stack([X,u+.2,np.full(44,-3.2)+z],1),.0062,wr,5)
    for x in(-3.4,0.2,3.8):s.tube([(x,y,-3.2) for y in(0,1.8,3.7)],.035,wr,14)
    s.tube([(x,3.6,-3.2) for x in(-8,0,8)],.028,wr,14)
    return s.run('court',W,H,N,(.2,5.0,2.2),(.35,0,-.05),36,sky=(.12,.20),sun=tuple(L),sunE=2.5,sunR=.006,clamp=8)
def trophy(W,H,N):
    s=S();au=s.mat(.88,.13,.72,bs=5,ba=.0);bs=s.mat(.05,.12,.05);bg=s.mat(.10,.9,.02,bs=500,ba=.05);k=s.mat(0,1,0,emit=10);k2=s.mat(0,1,0,emit=4);q=np.linspace(0,1,40)
    s.quad((-9,-2,-2.4),(9,-2,-2.4),(9,6,-2.4),(-9,6,-2.4),bg);s.box((-.55,-2,-.55),(.55,0,.55),bs)
    s.lathe([(0,0),(.30,0),(.30,.10),(.27,.12),(.27,.20),(.24,.22),(0,.22)],bs)
    pr=[(0,.22),(.20,.22),(.205,.235),(.19,.255),(.11,.285),(.055,.33),(.040,.40),(.045,.46),(.075,.485),(.078,.50),(.050,.515),(.045,.54)]+[(.05+.245*math.sin(t*1.45)**.8,.54+.62*t**1.25) for t in np.linspace(.03,1,34)];r1,y1=pr[-1];pr+=[(r1+.012,y1+.006),(r1+.016,y1+.018),(r1+.004,y1+.026),(r1-.012,y1+.012)]+[(max(.0,.05+.245*math.sin(t*1.45)**.8-.012),.55+.62*t**1.25) for t in np.linspace(1,.03,20)];s.lathe(pr,au,k=160)
    for d in(-1,1):
        t=np.linspace(0,1,40);P=np.stack([d*(.255+.215*np.sin(t*np.pi)**.75),1.10-.46*t+.05*np.sin(t*np.pi*1),0*t],1);P[:,0]-=d*.075*t;s.tube(P,.019+.007*np.sin(t*np.pi),au,16)
    s.quad((-3.2,.2,2.2),(-2.2,.2,3.0),(-2.2,3.2,3.0),(-3.2,3.2,2.2),k);s.quad((2.4,.0,1.2),(3.0,.0,.2),(3.0,2.8,.2),(2.4,2.8,1.2),k2);s.quad((-.7,3.6,-1.2),(.7,3.6,-1.2),(.7,3.6,.2),(-.7,3.6,.2),k)
    return s.run('trophy',W,H,N,(0,.86,4.4),(0,.62,0),22,.0,4,sky=(.03,.06),clamp=14)
def mast(W,H,N):
    s=S();st=s.mat(.35,.45,.35,bs=20,ba=.03);hs=s.mat(.35,.4,.3);lm=s.mat(0,1,0,emit=26);fr=s.mat(0,1,0,emit=30);T=np.array
    for i in range(6):
        for j in range(4):
            x,y=(i-2.5)*1.05,(j-1.5)*1.05+14;n=T([.10*(i-2.5)*.2,-.42,1.]);n/=np.linalg.norm(n);c=T([x,y,0]);s.disc(c+n*.12,n,.36,lm,36);a=[c-n*.42,c-n*.32,c-n*.05,c+n*.15];s.tube(a,[.16,.30,.40,.42],hs,36);s.tube([c-n*.42,c-n*.42+T([0,.02,-.25])],.05,st,10)
    for y in(12.0,13.05,14.1,15.15,16.0):s.tube([(-3.3,y-.03,-.62),(3.3,y-.03,-.62)],.055,st,12)
    for x in(-3.3,-1.1,1.1,3.3):s.tube([(x,11.9,-.62),(x,16.2,-.62)],.06,st,12)
    for q in((-.55,-.62),(.55,-.62),(-.55,-1.7),(.55,-1.7)):s.tube([(q[0],0,q[1]),(q[0],16,q[1])],.075,st,12)
    s.quad((-12,2,9),(-9,2,11),(-9,6,11),(-12,6,9),fr)
    for k in range(16):
        y=k;d=1 if k%2 else -1
        for z in(-.62,-1.7):s.tube([(-.55*d,y,z),(.55*d,y+1,z)],.035,st,8)
    return s.run('mast',W,H,N,(-3.6,6.6,13.5),(.6,12.7,0),36,sky=(.05,.012),clamp=12)
def tone(L,p=97,g=.9):
    k=np.percentile(L,p);t=L/k*g;return np.clip(t*(1+t/2.2)/(1+t),0,1)**(1/2.2)
if __name__=='__main__':
    n=sys.argv[1];W,H,N=(int(x) for x in(sys.argv[2:5] if len(sys.argv)>4 else(480,320,48)));A=globals()[n](W,H,N);np.save(f'/tmp/rm/{n}.npy',A);Image.fromarray((tone(A[...,0])*255).astype('u1')).save(f'/tmp/rm/{n}.png');print(n,flush=True)
