"""The rest of what people choose: the dog, the cat, a pint, a pie, a sunset, the ground they go to. All of it is drawn or worked out here.
   needs /tmp/av/pets (pets.c) and /tmp/rm/trace (../rooms/trace.c). python3 things.py [names]  ->  /tmp/av/t_<name>.png"""
import numpy as np,os,sys,math,struct,subprocess
from PIL import Image,ImageDraw,ImageFilter
from people import *
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../rooms'))
import rooms
lin=lambda v:np.clip(v,0,1)**2.2
def phone(n,Q,sat=1.,con=1.,warm=0,noise=.011,seed=1,vig=.0,bw=0,rot=0,soft=0):
    """what a phone makes of the light"""
    b=blur(np.clip(Q-.75,0,1),9);Q=Q+b*.6;Q=Q/(1+Q*.12);Q=np.clip(Q,0,1)**(1/2.2);Q=np.clip(.5+(Q-.5)*con,0,1);L=(Q@np.array([.3,.59,.11]))[...,None];Q=L+(Q-L)*(0 if bw else sat);Q=Q*np.array([1+warm,1,1-warm])*(1-vig*((X-.5)**2+(Y-.5)**2)*2)[...,None]
    if soft:Q=blur(Q,soft)
    r=rg(seed);Q=Q+gf(r.standard_normal((N,N)),.7)[...,None]*noise*2+np.stack([gf(r.standard_normal((N,N)),1.3) for _ in range(3)],2)*noise*1.6
    i=img(Q)
    if rot:i=i.rotate(rot,Image.BICUBIC,expand=False);k=int(N*.07);i=i.crop((k,k,N-k,N-k)).resize((N,N),Image.LANCZOS)
    i.filter(ImageFilter.UnsharpMask(1.4,50,2)).save(f'/tmp/av/t_{n}.png')
def pet(n,k,yaw,pitch,roll,dist,ax,ay,l,place,light=(1,1,1),am=1.,**kw):
    subprocess.run(['/tmp/av/pets',str(k),'/tmp/av/a.f32',str(N),*map(str,(yaw,pitch,roll,dist,ax,ay,*l,28))],check=True);a=np.fromfile('/tmp/av/a.f32','f4').reshape(N,N,4)
    if k>2:# whiskers
        i=Image.new('L',(N*3,N*3));d=ImageDraw.Draw(i)
    phone(n,lin(bg(place,k*7+3))*am*(1-a[...,3:])+a[...,:3]*np.array(light),**kw)
class C3(rooms.S):
    """the grey path tracer run once for each colour"""
    def __init__(s):super().__init__();s.c=[]
    def cm(s,rgb,rough=.6,f0=.04,emit=(0,0,0),bs=1,ba=0,as_=1,aa=0,kind=0,big=0):s.c.append((rgb,rough,f0,emit,bs,ba,as_,aa,kind,big));return len(s.c)-1
    def shoot(s,n,spp,eye,at,fov,sky=((0,0,0),(0,0,0)),sunc=(0,0,0),**kw):
        R=[]
        for i in range(3):
            s.m=[struct.pack('8f4i',c[0][i],c[1],c[2],c[3][i],c[4],c[5],c[6],c[7],c[8],c[9],0,0) for c in s.c];A=s.run('av_'+n,N,N,spp,eye,at,fov,sky=(sky[0][i],sky[1][i]),sunE=sunc[i],**kw);R.append(A[...,0])
        return np.stack(R,2),A[...,2]
def pie(n):
    s=C3();wood=s.cm((.23,.115,.055),.45,.04,bs=20,ba=.05,as_=9,aa=.55,kind=1);plate=s.cm((.80,.79,.76),.18,.05);crust=s.cm((.60,.29,.085),.42,.05,bs=16,ba=.35,as_=5.5,aa=.60);dark=s.cm((.30,.105,.028),.4,.05,bs=16,ba=.3,as_=8,aa=.5);fill=s.cm((.13,.035,.012),.2,.05,bs=20,ba=.3);win=s.cm((0,0,0),emit=(15,16,18));lamp=s.cm((0,0,0),emit=(5,3.6,2.2))
    s.quad([-9,0,-9],[-9,0,9],[9,0,9],[9,0,-9],wood);t=np.linspace(0,1,24);s.lathe(np.stack([np.r_[.02,1.0,1.55,1.95,2.0],np.r_[.05,.05,.10,.24,.27]],1),plate)
    a=np.linspace(0,2*np.pi,221);r=np.linspace(0,1.22,60);q=rg(2);P=np.zeros((60,221,3));dome=.62+.20*np.sqrt(np.clip(1-(r/1.24)**2,0,1))
    for i in range(60):
        rr=r[i];w=.022*np.sin(a*3+1)*rr+.016*np.sin(a*5+rr*6);P[i]=np.stack([rr*np.cos(a),dome[i]+w,rr*np.sin(a)],1)
    s.grid(P[::-1],crust,True)
    b=np.linspace(0,2*np.pi,25);T=np.zeros((25,221,3))# the crimped edge
    for i,x in enumerate(b):
        cr=.5+.5*np.cos(a*26);R0=1.27+.05*cr;h=.115*(.75+.40*cr);T[i]=np.stack([(R0+.135*np.cos(x))*np.cos(a),.62+h*np.sin(x),(R0+.135*np.cos(x))*np.sin(a)],1)
    s.grid(T,crust,True);s.lathe([[1.06,.10],[1.26,.62]],dark)
    for k in range(3):# the cuts in the lid
        g=k*2.094+.5;c=np.array([.34*math.cos(g),0,.34*math.sin(g)]);e=np.array([math.cos(g),0,math.sin(g)]);f=np.array([-e[2],0,e[0]]);u=np.linspace(-1,1,14);G=np.stack([[c+e*x*.24+f*y*.055*math.sqrt(max(0,1-x*x))+np.array([0,.835-.05*(x*.24+.34)**2+.012,0]) for y in(-1,1)] for x in u]);s.grid(G,fill)
    s.quad([-5,1.2,-4],[-2,1.2,-6],[-2,5.5,-6],[-5,5.5,-4],win);s.disc([4,5.5,3],[-.6,-.8,-.4],1.4,lamp)
    Q,z=s.shoot(n,900,(.4,3.0,3.5),(0,.42,0),40,sky=((.10,.09,.085),(.16,.15,.14)),ap=.10,foc=4.1);phone(n,Q*1.5,sat=1.08,con=1.05,vig=.3)
def pint(n):
    s=C3();wood=s.cm((.17,.075,.03),.25,.05,bs=20,ba=.03,as_=7,aa=.5,kind=1);B=[s.cm((.55,.24,.03),.06,.05,emit=(.95*k,.42*k,.045*k),big=1) for k in np.linspace(.42,1.05,8)];foam=s.cm((.90,.85,.72),.8,0,bs=22,ba=.35,as_=9,aa=.10);glass=s.cm((.55,.55,.52),.05,.06);lamp=s.cm((0,0,0),emit=(14,9,5));l2=s.cm((0,0,0),emit=(8,9,11))
    s.quad([-9,0,-3],[-9,0,9],[9,0,9],[9,0,-3],wood);R=lambda y:.42+.17*(y/2.0)**.8+.045*math.exp(-((y-1.62)/.16)**2);ys=np.linspace(.12,1.72,33)
    for i in range(8):s.lathe([[R(y),y] for y in ys[i*4:i*4+5]],B[i])
    s.lathe([[R(y),y] for y in np.linspace(1.72,2.02,8)],foam);s.lathe([[.01,2.13],[.2,2.125],[.4,2.10],[.54,2.05],[R(2.0),2.0]],foam);s.lathe([[.01,0],[.44,.0],[.45,.03],[.42,.12]],glass);s.quad([-3.2,.3,1.5],[-2.6,.3,2.6],[-2.6,3.6,2.6],[-3.2,3.6,1.5],l2);s.disc([2.5,3.6,2.6],[-.6,-.6,-.5],.8,lamp)
    Q,z=s.shoot(n,700,(.15,1.75,4.6),(0,1.06,0),31,sky=((.02,.012,.008),(.03,.02,.012)));m=(z>5e3).astype(float);m=ss(.2,.8,gf(m,.8));r=rg(3);i=Image.new('L',(N*3,N*3));d=ImageDraw.Draw(i)
    for _ in range(90):x,y=r.uniform(.36,.64),r.uniform(.42,.85);d.ellipse([x*N*3-2,y*N*3-2,x*N*3+3,y*N*3+3],fill=int(r.uniform(60,170)))
    bub=np.asarray(i.resize((N,N),Image.LANCZOS),float)/255*(1-m);Q=Q+bub[...,None]*np.array([.5,.35,.1]);phone(n,Q*(1-m[...,None])*1.25+lin(bg('bar',11))*m[...,None]*1.2,sat=1.05,rot=4)
def ball(n):
    s=C3();r=rg(4);soil=s.cm((.045,.055,.02),.95,0);G=[s.cm(c,.55,.04) for c in((.10,.23,.035),(.14,.29,.05),(.075,.18,.03),(.24,.32,.10))];w=s.cm((.82,.82,.80),.30,.05,bs=40,ba=.02,as_=3,aa=.07);k=s.cm((.025,.025,.03),.28,.05);se=s.cm((.22,.22,.21),.7,0);line=s.cm((.85,.86,.83),.6,.03)
    s.quad([-30,0,-60],[-30,0,8],[30,0,8],[30,0,-60],soil)
    n0=70000;z=2.7-np.abs(r.standard_normal(n0))**1.35*4.2;x=r.uniform(-1,1,n0)*(1.3+(5.2-z)*.42);h=r.uniform(.10,.27,n0);a=r.uniform(0,6.283,n0);wd=.019+.0055*np.maximum(0,2.7-z);ln=r.normal(0,.09,(n0,2));keep=(np.hypot(x,z)>.45);p=np.stack([x,0*x,z],1);u=np.stack([np.cos(a)*wd,0*a,np.sin(a)*wd],1);t=p+np.stack([ln[:,0],h,ln[:,1]],1);V=np.stack([p-u,p+u,t],1)[keep];g=r.integers(0,40,len(V));on=(np.abs(p[keep][:,0]*.35+p[keep][:,2]+1.6)<.32)
    for i in range(4):q=(~on)&((g<18) if i==0 else (g>=18)&(g<28) if i==1 else (g>=28)&(g<38) if i==2 else (g>=38));s.tri(V[q],G[i])
    s.tri(V[on],line)
    # the ball: twelve black pentagons and twenty white hexagons
    f=(1+5**.5)/2;I=np.array([(0,a_,b*f) for a_ in(-1,1) for b in(-1,1)]+[(a_,b*f,0) for a_ in(-1,1) for b in(-1,1)]+[(b*f,0,a_) for a_ in(-1,1) for b in(-1,1)],float);I/=np.linalg.norm(I,axis=1,keepdims=True);ang=(.5,.35,.2);cx,sx=math.cos(ang[0]),math.sin(ang[0]);cy_,sy_=math.cos(ang[1]),math.sin(ang[1]);I=I@np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]])@np.array([[cy_,0,sy_],[0,1,0],[-sy_,0,cy_]])
    th=np.linspace(0,np.pi,181);ph=np.linspace(0,2*np.pi,361);S_=np.stack([np.sin(th)[:,None]*np.cos(ph),np.cos(th)[:,None]*np.ones(361),np.sin(th)[:,None]*np.sin(ph)],2);Rb=.62;c=np.array([0,.66,0]);v=S_*Rb+c;a_,b,cc,d=S_[:-1,:-1],S_[:-1,1:],S_[1:,1:],S_[1:,:-1];A=np.concatenate([np.stack([a_,cc,b],2).reshape(-1,3,3),np.stack([a_,d,cc],2).reshape(-1,3,3)]);m=A.mean(1);m/=np.linalg.norm(m,axis=1,keepdims=True)
    # which seam is nearest: truncated icosahedron, by the angle to the two or three nearest corners
    dt=m@I.T;o=np.argsort(-dt,1);d1=np.take_along_axis(dt,o[:,:1],1)[:,0];e=np.zeros(len(m));five=np.zeros(len(m),bool)
    v1=I[o[:,0]];nb=[np.argsort(-(I@I[i]))[1:6] for i in range(12)];nb=np.array(nb)[o[:,0]];mids=v1[:,None]*2/3+I[nb]/3;pl=np.einsum('ijk,ik->ij',I[nb]-v1[:,None],m);p0=np.einsum('ijk,ijk->ij',I[nb]-v1[:,None],mids);sc_=np.einsum('ij,ij->i',v1,v1)/d1;pp=m*(np.einsum('ij,ij->i',v1,(v1*.0+mids.mean(1)))/d1)[:,None];side=(np.einsum('ijk,ik->ij',I[nb]-v1[:,None],pp)-p0).max(1);five=side<0
    d2=np.sort(dt,1)[:,::-1];hexs=(~five)&((d2[:,0]-d2[:,1])<.016)&(True);seam=(np.abs(side)<.010)|hexs
    for q,mt in((five&~seam,k),(~five&~seam,w),(seam,se)):s.tri(A[q]*Rb+c,mt,A[q])
    Q,z=s.shoot(n,70,(.35,.62,4.3),(.05,.60,0),24,sky=((.55,.62,.70),(.42,.60,.95)),sunc=(4.2,3.7,2.8),sun=(-.75,.62,.45),sunR=.02,ap=.045,foc=3.85,clamp=8);m=ss(.2,.8,gf((z>5e3).astype(float),3));G_=lin(blur(bg('green',5),5));phone(n,Q*.62*(1-m[...,None])+G_*m[...,None]*1.2,sat=1.05,con=1.05)
def man(d,x,y,h,pose='up',k=N*3,c=255):
    """somebody a long way off"""
    def L(p,w):
        p=[((x+a*h)*k,(y+b*h)*k) for a,b in p];d.line(p,fill=c,width=max(1,int(w*h*k)),joint='curve')
        for q in p:r=w*h*k/2;d.ellipse([q[0]-r,q[1]-r,q[0]+r,q[1]+r],fill=c)
    d.ellipse([(x-.062*h)*k,(y-1.0*h)*k,(x+.062*h)*k,(y-.85*h)*k],fill=c);L([(0,-.86),(0,-.80)],.07);d.polygon([((x+a*h)*k,(y+b*h)*k) for a,b in((-.12,-.80),(.12,-.80),(.085,-.48),(-.085,-.48))],fill=c);L([(-.04,-.48),(-.065,-.25),(-.07,0)],.085);L([(.04,-.48),(.07,-.25),(.085,0)],.085)
    if pose=='up':L([(-.11,-.78),(-.24,-.88),(-.33,-1.05)],.055);L([(.11,-.78),(.24,-.88),(.33,-1.05)],.055)
    elif pose=='hip':L([(-.11,-.78),(-.2,-.62),(-.1,-.5)],.055);L([(.11,-.78),(.15,-.6),(.16,-.44)],.055)
    else:L([(-.11,-.78),(-.14,-.6),(-.13,-.44)],.055);L([(.11,-.78),(.2,-.68),(.30,-.60)],.05)
def mask(f):
    i=Image.new('L',(N*3,N*3));f(ImageDraw.Draw(i));return np.asarray(i.resize((N,N),Image.LANCZOS),float)/255
def sunset(n):
    a=mix(np.ones((N,N,3))*np.array([.17,.18,.36]),np.array([.95,.42,.20]),ss(0,.62,Y));a=mix(a,np.array([1,.72,.35]),ss(.42,.66,Y)*.8);cl=fb(N,N*3,26,5,5)[:,::3]*1.0+fb(N,N,9,4,7)*.25;a=mix(a,np.array([.42,.20,.27]),ss(.1,1.3,cl)*ss(.62,.2,Y)*.75);a=a+(np.exp(-((X-.40)**2+(Y-.60)**2)/.0016))[...,None]*np.array([1.4,1.2,.8])+(np.exp(-((X-.40)**2+(Y-.60)**2)/.05))[...,None]*np.array([.30,.15,.04])
    w=a[::-1][np.clip((N*2*(1-.655)-N*0-np.arange(N)).astype(int)*0+np.clip((np.arange(N)-int(N*.655))*1+int(N*(1-.655)),0,N-1),0,N-1)];rp=fb(N,N,5,4,9);gl=np.exp(-((X-.40)/(.03+.25*np.clip(Y-.655,0,1)))**2)*ss(.1,.9,rp+.3);w=w*(.62+.10*rp)[...,None]+gl[...,None]*np.array([.8,.5,.22]);a=mix(a,w,ss(.653,.657,Y));m=ss(-.004,.004,Y-(.845+.02*np.sin(X*5)));a=mix(a,np.array([.045,.03,.04]),m);p=mask(lambda d:(man(d,.60,.885,.50,'up'),man(d,.80,.885,.46,'hip')));a=mix(a,np.array([.035,.02,.03]),p);phone(n,lin(a)*1.15,sat=1.05,soft=.5)
def fjall(n):
    a=mix(np.ones((N,N,3))*np.array([.24,.47,.80]),np.array([.78,.88,.96]),ss(0,.55,Y));a=mix(a,np.array([.97,.97,.98]),ss(.2,1.4,fb(N,N,30,5,12))*ss(.5,.1,Y)*.8)
    for i,(b,am,s,c) in enumerate([(.42,.085,46,(.55,.66,.80)),(.50,.085,34,(.36,.47,.58)),(.60,.06,26,(.22,.31,.30))]):
        r=b+am*fb(1,N,s,5,31+i)[0]*.8;m=ss(-.003,.003,Y-r[None]);t=np.array(c)[None,None]*(1+.16*fb(N,N,7,4,40+i))[...,None];sn=ss(.45,1.2,fb(N,N,9,4,50+i)+ (r[None]+.05-Y)*22)*(i<2);t=mix(t,np.array([.93,.95,.98]),sn*.9);a=mix(a,t,m)
    r=.80+.03*fb(1,N,30,4,60)[0]-.10*np.exp(-((X[0]-.42)/.14)**2);m=ss(-.003,.003,Y-r[None]);st=fb(N,N,6,5,61);t=np.array([.38,.36,.33])*(1+.33*st)[...,None];t=mix(t,np.array([.35,.40,.16]),ss(0,1,fb(N,N,14,4,62)));a=mix(a,t,m);p=lambda f:mask(f);y=.705
    b=mask(lambda d:man(d,.42,y,.36,'up'));a=mix(a,np.array([.10,.09,.10]),b);jk=mask(lambda d:d.polygon([(q[0]*N*3,q[1]*N*3) for q in((.377,.417),(.463,.417),(.452,.535),(.388,.535))],fill=255));a=mix(a,np.array([.80,.16,.10])*1.0,jk);phone(n,lin(a)*1.1,sat=1.02,con=1.05)
def lake(n):
    a=mix(np.ones((N,N,3))*np.array([.44,.50,.66]),np.array([.97,.80,.62]),ss(.05,.46,Y));H_=.47
    for i,(b,am,s,c) in enumerate([(.40,.03,50,(.52,.52,.62)),(.435,.022,34,(.33,.37,.44)),(.452,.016,4,(.09,.13,.13))]):r=b+am*fb(1,N,s,4,71+i)[0];a=mix(a,np.array(c),ss(-.003,.003,Y-r[None])*ss(H_+.004,H_,Y))
    h=int(N*H_);w=np.zeros_like(a);src=np.clip(h-(np.arange(N)-h),0,h-1);w=a[src];j=(fb(N,N,3,3,77)*3*np.clip((Y-H_)*6,0,1)).astype(int);w=w[np.arange(N)[:,None],np.clip(np.arange(N)[None]+j,0,N-1)];w=w*(.80+.05*fb(N,N,4,3,78))[...,None];a=mix(a,w,ss(H_,H_+.004,Y));a=mix(a,np.array([.93,.86,.82]),np.exp(-((Y-.475)/.018)**2)*.45)
    def b(d):
        k=N*3;d.polygon([(x*k,y*k) for x,y in((.50,.655),(.86,.64),(.82,.70),(.55,.705))],fill=255);man(d,.70,.70,.24,'rod');d.line([(.765*k,.565*k),(.90*k,.40*k),(.955*k,.385*k)],fill=255,width=4)
    m=mask(b);a=mix(a,np.array([.045,.05,.06]),m);rf=np.zeros_like(m);q=int(N*.70);rf[q:]=m[np.clip(2*q-np.arange(q,N),0,N-1)];a=mix(a,np.array([.09,.10,.12]),gf(rf,(2,1.2))*.65);phone(n,lin(a)*1.1,sat=1.0,soft=.4)
def ground(n,box,k=1.,heads=5,seed=1,name='arena.webp',rot=0,flip=0,**kw):
    a=lin(pic(name,box,.5,flip))*k;q=rg(seed)
    def f(d):
        for i in range(heads):x=(i+.5+q.uniform(-.3,.3))/heads;r=q.uniform(.075,.10);y=q.uniform(.93,1.0);k_=N*3;d.ellipse([(x-r)*k_,(y-r*1.25)*k_,(x+r)*k_,(y+r*1.2)*k_],fill=255);d.rounded_rectangle([(x-r*2.1)*k_,(y+r*.9)*k_,(x+r*2.1)*k_,1.4*k_],r*k_,fill=255)
    if heads:m=gf(mask(f),2.4);a=mix(a,np.array([.012,.012,.016]),m)
    phone(n,a,rot=rot,seed=seed,**kw)
def drawing(n):
    """by somebody who is eight"""
    q=rg(8);i=Image.new('RGB',(N*3,N*3),(244,241,232));d=ImageDraw.Draw(i);k=N*3
    def st(c,P,w=9,j=.004,n=2):
        for _ in range(n):d.line([((x+q.normal(0,j))*k,(y+q.normal(0,j))*k) for x,y in P],fill=c,width=w,joint='curve')
    def fill(c,x0,y0,x1,y1,s=.017):
        P=[];y=y0;f=0
        while y<y1:P.append((x0 if f else x1,y));y+=s;f^=1
        st(c,P,10,.008,1)
    ci=lambda x,y,r,a=0,b=6.4:[(x+r*math.cos(t),y+r*math.sin(t)) for t in np.linspace(a,b,26)];gr,bl,rd,sk,ye=(58,150,62),(42,84,190),(208,44,48),(236,178,140),(246,196,40)
    fill((120,186,232),.02,.02,.98,.10,.02);[st(gr,[(x,.93+q.uniform(-.01,.01)),(x+q.uniform(-.02,.02),.84+q.uniform(-.02,.02))],9,.002,1) for x in np.linspace(.02,.98,46)];st(gr,[(0,.92),(1,.915)],14);st(ye,ci(.86,.16,.07),12,.006,3);[st(ye,[(.86+.09*math.cos(t),.16+.09*math.sin(t)),(.86+.15*math.cos(t),.16+.15*math.sin(t))],9,.003,1) for t in np.linspace(1.4,4.4,7)]
    fill(rd,.35,.44,.58,.66);st((40,40,44),[(.35,.43),(.33,.66),(.59,.66),(.58,.43),(.35,.43)],8);fill(sk,.40,.24,.53,.40,.02);st((40,40,44),ci(.465,.32,.095),8);st((92,56,30),[(.38,.27),(.40,.20),(.43,.24),(.46,.19),(.49,.24),(.53,.20),(.55,.27)],12);[d.ellipse([(x-.011)*k,.295*k,(x+.011)*k,.32*k],fill=(30,30,34)) for x in(.435,.50)];st((190,40,50),ci(.468,.335,.045,.3,2.8),8,.002);st(sk,[(.35,.46),(.22,.36),(.16,.27)],20);st(sk,[(.58,.46),(.70,.37),(.77,.42)],20);fill(bl,.34,.67,.58,.74);st(sk,[(.39,.75),(.35,.86)],20);st(sk,[(.53,.75),(.66,.82)],20);st((40,40,44),[(.35,.87),(.29,.88)],20);st((40,40,44),[(.66,.82),(.72,.80)],20);st((255,255,250),[(.43,.49),(.50,.49),(.46,.62)],15,.002);st((40,40,44),ci(.83,.74,.055),8);[st((40,40,44),ci(.83+a,.74+b,.012),12,.001) for a,b in((0,0),(.03,.02),(-.03,.01))]
    a=arr(i.resize((N,N),Image.LANCZOS));g=fb(N,N,.9,2,3);t=a.min(2);a=a+(np.clip(g,0,2)*.10*(1-t))[...,None];fold=1-.06*np.exp(-((X-.5)/.008)**2)+.04*ss(.5,.52,X);sh=(1.06-.35*X*Y-.10*Y)*fold;phone(n,lin(a)*sh[...,None]*np.array([1.0,.95,.86]),rot=-4,sat=.95,noise=.008)
def board(n):
    """the tactics board, photographed from a chair"""
    i=Image.new('RGB',(N*3,N*3),(34,98,62));d=ImageDraw.Draw(i);k=N*3;q=rg(5);W=(226,234,226);r=lambda x0,y0,x1,y1:d.rectangle([x0*k,y0*k,x1*k,y1*k],outline=W,width=6);r(.06,-.3,.94,1.2);r(.27,.02,.73,.30);d.arc([.40*k,.20*k,.60*k,.40*k],0,180,fill=W,width=6);d.line([(.06*k,.90*k),(.94*k,.90*k)],fill=W,width=6);d.arc([.36*k,.76*k,.64*k,1.04*k],0,360,fill=W,width=6)
    def m(x,y,c):x+=q.normal(0,.006);d.ellipse([(x-.040)*k+5,(y-.040)*k+9,(x+.040)*k+5,(y+.040)*k+9],fill=(16,50,32));d.ellipse([(x-.040)*k,(y-.040)*k,(x+.040)*k,(y+.040)*k],fill=c);d.ellipse([(x-.024)*k,(y-.030)*k,(x+.004)*k,(y-.010)*k],fill=tuple(min(255,v+60) for v in c))
    for x,y in((.20,.36),(.40,.31),(.60,.32),(.80,.37),(.33,.55),(.66,.56)):m(x,y,(200,36,40))
    for x,y in((.50,.44),(.24,.62),(.76,.64),(.50,.70),(.36,.82),(.64,.83)):m(x,y,(238,200,40))
    y=(250,250,245);d.line([(.52*k,.66*k),(.58*k,.52*k),(.55*k,.24*k)],fill=y,width=10,joint='curve');d.polygon([(.55*k,.18*k),(.515*k,.255*k),(.59*k,.25*k)],fill=y);[d.line([((.76+.02*t)*k*1,(.58-.055*t)*k),((.77+.02*t)*k,(.555-.055*t)*k)],fill=y,width=9) for t in range(5)]
    g=arr(i.resize((N,N),Image.LANCZOS));l=.85+.4*np.exp(-((X-.8)**2+(Y-.1)**2)/.10)-.25*Y;phone(n,lin(g)*l[...,None]+np.exp(-((X-.86)**2+(Y-.12)**2)/.004)[...,None]*.35,rot=-7,sat=.92,noise=.012)
def vinyl(n):
    r=np.hypot(X-.5,Y-.5);t=np.arctan2(Y-.5,X-.5);a=np.ones((N,N,3))*np.array([.26,.17,.10])*(1+.14*fb(N,N*2,3,4,3)[:,::2])[...,None];gl=np.abs(np.cos(t-.9))**26+.5*np.abs(np.cos(t+.75))**40;d=np.ones((N,N,3))*.018+(gl*(.10+.05*np.sin(r*900)))[...,None];a=mix(a,d,ss(.462,.458,r));l=np.ones((N,N,3))*np.array([.72,.30,.12]);l=mix(l,np.array([.85,.78,.62]),ss(.008,.004,np.abs(r-.125))+ss(.012,.008,np.abs(Y-.44))*(np.abs(X-.5)<.07)+ss(.008,.005,np.abs(Y-.565))*(np.abs(X-.5)<.09));a=mix(a,l,ss(.163,.159,r));a=mix(a,np.array([.6,.6,.6]),ss(.014,.010,r));p=mask(lambda q:q.line([(N*3*.98,N*3*.02),(N*3*.86,N*3*.36),(N*3*.70,N*3*.62)],fill=255,width=18));a=a*(1-.6*gf(np.roll(p,(5,-6),(0,1)),3))[...,None];a=mix(a,np.array([.62,.62,.64]),p);phone(n,a*(1.35-.7*X)[...,None],noise=.012,rot=6)
def logo(n,b,f):
    i=Image.new('RGB',(N*3,N*3),b);f(ImageDraw.Draw(i),N*3);i.resize((N,N),Image.LANCZOS).save(f'/tmp/av/t_{n}.png')
def noone(b,c):
    def f(d,k):d.ellipse([.335*k,.20*k,.665*k,.53*k],fill=c);d.ellipse([.14*k,.60*k,.86*k,1.36*k],fill=c)
    return b,f
def bars(d,k):
    for i,h in enumerate((.26,.44,.34,.60)):d.rectangle([(.20+i*.16)*k,(.78-h)*k,(.32+i*.16)*k,.78*k],fill=(255,255,255) if i<3 else (255,196,40))
def bolt(d,k):d.rectangle([0,.70*k,k,k],fill=(255,214,30));d.polygon([(x*k,y*k) for x,y in((.60,.08),(.24,.54),(.47,.54),(.36,.92),(.78,.40),(.54,.40))],fill=(255,255,255))
T=dict(dog1=lambda n:pet(n,0,.32,.10,.05,3.25,0,-.16,(-.5,.9,.7),'green',am=.8,rot=0,con=1.05),dog2=lambda n:pet(n,1,-.28,.34,-.06,3.2,0,-.14,(.6,.8,.6),'kitchen',light=(1.05,1,.95),am=.62,sat=.95,con=1.05),dog3=lambda n:pet(n,2,.16,.02,-.12,3.4,0,-.20,(.4,.9,.8),'beach',am=.95,light=(.92,.92,.95),con=1.05),
 cat1=lambda n:pet(n,3,.25,.16,.06,2.95,0,-.03,(-.7,.6,.6),'room',am=.55,light=(.85,.82,.78),sat=.95),cat2=lambda n:pet(n,4,-.35,.06,.10,2.8,.05,0,(.7,.6,.6),'lamp',am=.6,light=(.85,.72,.58),sat=.95),
 pie=pie,pint=pint,ball=ball,sunset=sunset,fjall=fjall,lake=lake,drawing=drawing,board=board,vinyl=vinyl,
 ground1=lambda n:ground(n,(.05,.0,.53,.93),1.05,4,3,rot=3,sat=1.0),ground2=lambda n:ground(n,(.0,.0,1,1),1.1,5,5,'stad.webp',rot=-3),ground3=lambda n:ground(n,(.1,.0,.9,.96),1.25,5,9,'start-club.webp',rot=2,flip=1),ground4=lambda n:ground(n,(.62,.0,.98,.70),1.3,3,12,bw=1,con=1.15,rot=-4),
 none1=lambda n:logo(n,*noone((205,210,214),(255,255,255))),none2=lambda n:logo(n,*noone((86,108,134),(196,208,222))),stats=lambda n:logo(n,(16,74,70),bars),rumour=lambda n:logo(n,(206,28,34),bolt))
if __name__=='__main__':
    for n in sys.argv[1:] or T:T[n](n);print(n,flush=True)
