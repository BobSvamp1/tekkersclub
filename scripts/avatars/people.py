"""The people on Blabber: the game's own portraits, put in ordinary clothes and ordinary places and seen through an ordinary phone.
   python3 people.py  ->  /tmp/av/p_<name>.png (288 x 288) ; sheet.py puts them together"""
import numpy as np,os,math,sys
from PIL import Image,ImageDraw,ImageFilter
from scipy.ndimage import gaussian_filter as gf,map_coordinates as mc,binary_opening,binary_closing,binary_dilation,label
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../public/');Z=2;N=288
# where the eyes are in each portrait, measured on a 230 wide picture
E={656:(97,83,134,83),669:(101,86,140,86),685:(95,98,138,98),320:(105,77,146,77),304:(111,77,147,75),404:(98,80,134,80),416:(118,65,155,65),400:(128,68,158,68),658:(101,86,142,86),670:(100,88,140,88),681:(101,83,149,84),691:(95,92,141,92),694:(95,95,140,95),700:(95,92,140,92),403:(122,67,158,67),78:(110,73,148,73),270:(120,74,159,74),317:(113,80,148,77),339:(113,71,150,71),434:(100,85,140,85),490:(94,85,132,85),514:(112,76,150,76),531:(99,87,137,87),577:(98,82,138,84),635:(113,68,146,70),620:(104,77,142,77),663:(105,75,153,72),660:(100,83,144,83),676:(103,82,147,82),693:(97,87,141,85),457:(100,82,139,81),468:(116,84,155,82),524:(113,82,150,82),590:(125,79,161,79),229:(122,87,157,85),351:(119,80,153,80),572:(115,82,152,82),430:(110,72,152,74),641:(105,75,148,75),652:(98,80,140,80),678:(98,73,140,73),674:(95,73,138,73)}
rg=lambda s:np.random.default_rng(s)
def img(a):return Image.fromarray((np.clip(a,0,1)*255).astype('u1'))
def arr(i):return np.asarray(i.convert('RGB'),np.float32)/255
def fb(h,w,s,o=4,seed=0):
    r=rg(seed);a=np.zeros((h,w));k=1.
    for i in range(o):q=gf(r.standard_normal((h,w)),max(.4,s/2**i),mode='wrap');a+=k*q/q.std();k*=.5
    return a/1.33
def ss(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def mix(a,b,t):return a+(b-a)*(t[...,None] if np.ndim(t)==2 and np.ndim(a)>=1 else t)
Y,X=np.mgrid[0:N,0:N]/float(N)
def bokeh(a,n,seed,cols,y0=0,y1=1,r=(6,16),k=.8):
    """lights out of focus: small discs, a little brighter along the edge"""
    q=rg(seed)
    for i in range(n):
        x,y,ra=q.uniform(0,N),q.uniform(y0,y1)*N,q.uniform(*r);c=np.array(cols[q.integers(len(cols))],float);d=np.hypot(X*N-x,Y*N-y);m=ss(ra+1.2,ra-1.2,d)*(.72+.28*ss(ra*.6,ra,d))*k*q.uniform(.45,1);a+=m[...,None]*c
    return a
def blur(a,s):return np.stack([gf(a[...,i],s,mode='nearest') for i in range(3)],2)
def draw(f,s=1.5,base=(.5,.5,.5)):
    """shapes in 0..1, drawn large and then taken out of focus"""
    i=Image.new('RGB',(N*2,N*2),tuple(int(c*255) for c in base));d=ImageDraw.Draw(i);K=N*2
    def P(c,*p):d.polygon([(x*K,y*K) for x,y in p],fill=tuple(int(min(1,max(0,v))*255) for v in c))
    def O(c,x,y,rx,ry=None):ry=ry or rx;d.ellipse([(x-rx)*K,(y-ry)*K,(x+rx)*K,(y+ry)*K],fill=tuple(int(min(1,max(0,v))*255) for v in c))
    def B(c,x0,y0,x1,y1):P(c,(x0,y0),(x1,y0),(x1,y1),(x0,y1))
    f(P,O,B);return blur(arr(i.resize((N,N),Image.LANCZOS)),s)
def pic(n,box,s=0,flip=0):
    i=Image.open(R+n).convert('RGB');w,h=i.size;a=arr(i.crop([int(box[0]*w),int(box[1]*h),int(box[2]*w),int(box[3]*h)]).resize((N,N),Image.LANCZOS))
    return blur(a[:,::-1] if flip else a,s) if s else (a[:,::-1] if flip else a)
def leaves(seed,cols,s=9,sky=.0):
    a=np.zeros((N,N,3));t=fb(N,N,s,4,seed);t=(t-t.min())/(t.max()-t.min());c=[np.array(x) for x in cols]
    a+=c[0];a=mix(a,c[1],ss(.35,.6,t));a=mix(a,c[2],ss(.62,.85,t));return a
def bg(k,sd):
    q=rg(sd)
    if k=='wall':# a white wall in somebody's flat
        a=np.ones((N,N,3))*np.array([.74,.71,.66]);a*=(1.10-.45*X+.06*fb(N,N,60,2,sd))[...,None];return a
    if k=='grey':a=np.ones((N,N,3))*np.array([.36,.39,.43]);return a*(1.35-1.15*np.hypot(X-.5,Y-.38))[...,None]
    if k=='room':
        def f(P,O,B):B((.63,.56,.47),0,0,1,1);B((.90,.88,.80),.02,.06,.27,.55);B((.45,.40,.34),.135,.06,.15,.55);B((.45,.40,.34),.02,.30,.27,.315);B((.30,.25,.22),0,.66,1,1);B((.38,.24,.17),.62,.12,1,.62);[B(c,.64+i*.045,.16+(i%3)*.012,.677+i*.045,.32) for i,c in enumerate([(.6,.2,.15),(.2,.3,.4),(.75,.7,.55),(.25,.35,.25),(.55,.45,.2),(.3,.2,.3),(.7,.6,.5)])];[B(c,.64+i*.05,.38,.68+i*.05,.54) for i,c in enumerate([(.2,.25,.35),(.6,.55,.45),(.5,.15,.15),(.3,.4,.35),(.7,.65,.5),(.2,.2,.2)])]
        a=draw(f,5);return a+np.exp(-((X-.15)**2+(Y-.3)**2)/.05)[...,None]*.25
    if k=='lamp':
        def f(P,O,B):B((.42,.27,.17),0,0,1,1);P((1,.86,.58),(.74,.12),(.92,.12),(.97,.34),(.69,.34));B((.25,.16,.1),.82,.34,.84,.7);B((.20,.15,.14),0,.68,1,1);B((.33,.20,.15),.05,.1,.35,.42);B((.55,.42,.3),.07,.12,.33,.40)
        a=draw(f,6);return a+np.exp(-((X-.83)**2+(Y-.25)**2)/.06)[...,None]*np.array([.5,.33,.14])
    if k=='kitchen':
        def f(P,O,B):B((.80,.80,.77),0,0,1,1);B((.92,.92,.90),0,0,1,.33);[B((.66,.66,.63),x,0,x+.008,.33) for x in(.2,.45,.7,.93)];B((.70,.72,.72),0,.33,1,.62);B((.32,.26,.22),0,.62,1,.67);B((.86,.86,.84),0,.67,1,1);B((.20,.21,.23),.72,.44,.9,.62);O((.7,.2,.12),.12,.57,.05,.05);O((.85,.65,.1),.2,.58,.045)
        return draw(f,5)
    if k=='car':
        def f(P,O,B):B((.17,.17,.18),0,0,1,1);P((.76,.84,.90),(0,.17),(.30,.13),(.33,.47),(0,.52));P((.45,.55,.38),(0,.38),(.32,.34),(.33,.47),(0,.52));P((.78,.86,.92),(.72,.12),(1,.16),(1,.52),(.70,.46));P((.5,.55,.45),(.715,.36),(1,.40),(1,.52),(.70,.46));P((.10,.10,.11),(.28,.30),(.72,.30),(.86,1),(.14,1));P((.13,.13,.14),(.35,.05),(.65,.05),(.68,.33),(.32,.33));B((.24,.23,.22),0,0,1,.08)
        return draw(f,2.6)
    if k=='street':
        def f(P,O,B):
            B((.80,.86,.92),0,0,1,1);P((.55,.42,.35),(0,0),(.36,.16),(.36,.72),(0,.9));P((.72,.66,.56),(1,0),(.66,.18),(.66,.70),(1,.86));P((.62,.60,.58),(.36,.22),(.50,.27),(.50,.66),(.36,.70));B((.45,.45,.46),0,.72,1,1)
            for i in range(4):
                for j in range(3):x=.03+i*.085;y=.12+j*.2+i*.02;B((.25,.28,.32),x,y,x+.045,y+.10);B((.35,.40,.45),1-x-.045,y+.02,1-x,y+.12)
            B((.15,.2,.35),.40,.62,.52,.72);B((.6,.1,.1),.55,.63,.64,.71)
        return draw(f,4.5)
    if k=='brick':
        a=np.ones((N,N,3))*np.array([.47,.27,.21]);r=(Y*15).astype(int);c=X*7.5+(r%2)*.5;m=np.maximum(ss(.10,.03,np.abs((Y*15)%1-.5)*-1+.5),ss(.05,.015,np.abs(c%1-.5)*-1+.5));v=rg(sd).uniform(.72,1.22,(40,40));a*=v[r%40,c.astype(int)%40][...,None];a=mix(a,np.array([.60,.55,.50]),m*.8);return blur(a*(1+.06*fb(N,N,2,2,sd))[...,None],1.4)*(1.15-.4*X)[...,None]
    if k=='green':return blur(leaves(sd,[(.08,.14,.05),(.24,.37,.13),(.68,.76,.42)],12),4)+bokeh(np.zeros((N,N,3)),26,sd,[(.35,.4,.2),(.5,.5,.35)],0,.6,(7,16),.6)
    if k=='autumn':return blur(leaves(sd,[(.22,.13,.06),(.62,.36,.12),(.90,.70,.38)],13),5)+bokeh(np.zeros((N,N,3)),16,sd,[(.5,.35,.15)],0,.6,(8,16),.5)
    if k=='beach':
        a=mix(np.ones((N,N,3))*np.array([.35,.58,.86]),np.array([.80,.89,.95]),ss(0,.42,Y));s=mix(np.ones((N,N,3))*np.array([.10,.42,.55]),np.array([.30,.68,.70]),ss(.42,.64,Y));a=np.where((Y>.42)[...,None],s,a);w=ss(.63,.66,Y+.012*np.sin(X*9));a=mix(a,np.array([.88,.80,.66]),w);a+=(np.exp(-((Y-.645+.012*np.sin(X*9))/.012)**2)*.35)[...,None];return blur(a,2)
    if k=='snow':
        r=.36+.10*fb(1,N,30,4,sd)[0]*.6;m=ss(-.01,.01,Y-r[None]);a=mix(np.ones((N,N,3))*np.array([.30,.52,.86]),np.array([.70,.83,.96]),ss(0,.5,Y));t=.80+.13*fb(N,N,14,4,sd+1);h=np.stack([t*.93,t*.97,t*1.04],2);a=mix(a,h,m);a=mix(a,np.array([.93,.95,1.0]),ss(.60,.72,Y));return blur(a,1.8)
    if k=='bar':
        a=np.ones((N,N,3))*np.array([.10,.055,.04]);a+=(np.exp(-((Y-.42)/.09)**2)*.22)[...,None]*np.array([1,.55,.2])
        for i in range(17):x=q.uniform(0,1);a+=(ss(.022,.012,np.abs(X-x))*ss(.30,.33,Y)*ss(.52,.49,Y)*q.uniform(.2,.7))[...,None]*np.array([[.9,.5,.15],[.2,.5,.25],[.8,.75,.6],[.6,.15,.1]][q.integers(4)])
        return bokeh(blur(a,3.5),22,sd,[(1,.62,.25),(1,.75,.45),(.9,.3,.15)],0,.34,(6,15),.75)
    if k=='party':
        a=np.ones((N,N,3))*np.array([.07,.05,.13]);a+=(np.exp(-((X-.15)**2+(Y-.2)**2)/.06))[...,None]*np.array([.5,.08,.45])+(np.exp(-((X-.9)**2+(Y-.3)**2)/.07))[...,None]*np.array([.08,.25,.6]);return bokeh(a,20,sd,[(.9,.2,.8),(.2,.5,1),(1,.7,.4)],0,.7,(5,13),.6)
    if k=='night':return pic('city.webp',(.30,.30,.70,.95),1.5)*1.05
    if k=='flares':return pic('start-club.webp',(.1,.25,.75,.95),1)
    if k=='flood':return pic('stad.webp',(0,.0,.62,.62),1.5)
    if k=='stand':
        a=pic('arena.webp',(.22,.0,.72,.62),1.1);return np.clip(a*1.12+.03,0,1)
    if k=='seats':
        a=np.ones((N,N,3))*np.array([.20,.23,.30])
        for j in range(9):
            y=.02+j*.115;s=.055+j*.006;o=(j%2)*s*.5
            for i in range(-1,int(1/s)+2):
                x=i*s*1.12+o;m=ss(.004,-.004,np.maximum(np.abs(X-x)-s*.44,np.abs(Y-y)-s*.52));a=mix(a,np.array(COL['seat'])*q.uniform(.82,1.1),m)
            if j<5:
                for i in range(9):# others who came early
                    x=q.uniform(0,1);c=np.array([[.7,.15,.15],[.15,.17,.25],[.8,.8,.8],[.25,.25,.25],[.7,.15,.15]][q.integers(5)]);a=mix(a,c,ss(.004,-.004,np.maximum(np.abs(X-x)-s*.42,np.abs(Y-y-.02)-s*.5)));a=mix(a,np.array([.75,.55,.43])*q.uniform(.5,1.05),ss(.004,-.004,np.hypot(X-x,(Y-y+s*.62)*.9)-s*.25))
        return blur(a,3.2)*(1.2-.35*Y)[...,None]
    if k=='gym':
        def f(P,O,B):B((.28,.29,.31),0,0,1,1);B((.95,.95,.92),.1,.03,.45,.06);B((.95,.95,.92),.6,.05,.95,.08);[O((.08,.08,.09),x,.5,.09) for x in(.08,.9)];[O((.35,.36,.38),x,.5,.03) for x in(.08,.9)];B((.6,.6,.62),0,.49,1,.51);B((.15,.15,.16),0,.7,1,1)
        return draw(f,4)
    if k=='sunset':
        a=mix(np.ones((N,N,3))*np.array([.30,.33,.55]),np.array([.98,.62,.34]),ss(.02,.5,Y));a+=np.exp(-((X-.2)**2+(Y-.45)**2)/.012)[...,None]*np.array([1,.8,.45]);r=.52+.05*fb(1,N,26,3,sd)[0];return blur(mix(a,np.array([.16,.13,.20]),ss(-.006,.006,Y-r[None])),2)
    if k=='boat':
        a=mix(np.ones((N,N,3))*np.array([.52,.66,.82]),np.array([.86,.90,.92]),ss(0,.36,Y));r=.34+.03*fb(1,N,40,3,sd)[0];a=mix(a,np.array([.20,.30,.26]),ss(-.006,.006,Y-r[None]));w=np.ones((N,N,3))*np.array([.36,.48,.58])*(1+.16*fb(N,N,3,3,sd+2)*1)[...,None];a=mix(a,w,ss(.43,.44,Y));return blur(a,1.7)
COL=dict(seat=(.55,.12,.14))
def shirt(a,al,ey,c):
    """another shirt: the light on the cloth is kept, its colour and the lines on it are not. The cloth is what hangs together with the two lower corners and is not skin"""
    H,W=al.shape;y,x=np.mgrid[0:H,0:W];cx,cy,D=ey[0],ey[1],ey[4];ch=lambda p:p/(p.sum(-1,keepdims=True)+.10)
    e=a[int(H*.93):H-3];ea=al[int(H*.93):H-3]>.95;w=np.abs(x[int(H*.93):H-3]-ey[7])>W*.24;so=np.median(e[ea&w],0);sk=np.median(a[int(cy+D*.40):int(cy+D*.75),int(cx-D*.45):int(cx+D*.45)].reshape(-1,3),0)
    q=np.concatenate([ch(a)*2.2,a.mean(2,keepdims=True)*.55],2);k=lambda v:np.concatenate([ch(v)*2.2,[v.mean()*.55]])
    ds=np.linalg.norm(q-k(so),axis=2);dk=np.minimum(np.linalg.norm(q-k(sk),axis=2),np.minimum(np.linalg.norm(q-k(sk*.55),axis=2),np.linalg.norm(q-k(sk*.30),axis=2)));lim=cy+D*2.05-D*.55*ss(D*.9,D*1.7,np.abs(x-cx))
    m=(ds<dk*1.05)&(y>lim)&(al>.05);m=binary_opening(m,iterations=2);l,n=label(m);keep=np.zeros(n+1,bool)
    for v in np.unique(np.concatenate([l[-6:].ravel()])):keep[v]=v>0
    m=keep[l];m=binary_closing(np.pad(m,((0,30),(0,0)),mode='edge'),iterations=9)[:H]|m;m=binary_dilation(m,iterations=5)&(al>.02)&(y>lim-6);m=gf(m.astype(float),1.6);m=ss(.3,.7,m)
    L=a.mean(2);b=gf(L*m,13)/(gf(m,13)+1e-3);t=np.clip(b/max(np.median(b[m>.6]) if (m>.6).any() else .3,.04),.45,1.6);t=.55+.45*t
    cl=np.array(c)[None,None]*t[...,None]*(1+.05*fb(H,W,1.2,1,3))[...,None];sh=gf(m,5);cl*=(.66+.34*ss(.5,1,sh))[...,None];a=a*(1-(gf(m,6)*(1-m)*.55))[...,None]
    return a*(1-m[...,None])+cl*m[...,None]
def warp(a,al,ey,fat=0,wide=.06,age=0):
    """nobody up in the stand looks like a footballer: fuller cheeks, and the nose nearer the lens than the ears"""
    H,W=al.shape;y,x=np.mgrid[0:H,0:W].astype(float);cx,cy,D=ey[0],ey[1],ey[4]
    s=fat*np.exp(-((y-(cy+D*1.25))/(D*.72))**2)*np.exp(-((x-cx)/(D*1.9))**4);sx=cx+(x-cx)/(1+s);sy=y-fat*.25*D*np.exp(-((y-(cy+D*1.7))/(D*.5))**2)*np.exp(-((x-cx)/(D*.9))**2)
    r=np.hypot(sx-cx,sy-(cy+D*.5))/(D*1.5);k=1-wide*np.exp(-r*r);sx=cx+(sx-cx)*k;sy=(cy+D*.5)+(sy-(cy+D*.5))*k
    f=lambda c:mc(c,[sy,sx],order=1,mode='nearest');return np.stack([f(a[...,i]) for i in range(3)],2),f(al)
def room(a,al,p):
    """air above him, and shoulders that go on where the portrait ends"""
    H,W=al.shape;A=np.zeros((H+p,W+2*p,3));L=np.zeros((H+p,W+2*p));A[p:,p:p+W]=a;L[p:,p:p+W]=al
    for s,c in((-1,p+3),(1,p+W-4)):
        for d in range(1,p+4):
            x=c+s*d;q=int(d*.42+d*d*.0042);A[q:,x]=A[:H+p-q,c];L[q:,x]=L[:H+p-q,c];A[:q,x]=0;L[:q,x]=0
    return A,L
def grey(a,al,ey,k):
    H,W=al.shape;y,x=np.mgrid[0:H,0:W].astype(float);cx,cy,D=ey[0],ey[1],ey[4];sk=np.median(a[int(cy+D*.4):int(cy+D*.7),int(cx-D*.6):int(cx+D*.6)].reshape(-1,3),0);L=a.mean(2)
    hair=ss(.02,.22,(sk.mean()-L)/sk.mean()+.35*np.clip((cy-D*.75-y)/D,0,1)+.30*ss(cy+D*.55,cy+D*.8,y))
    reg=np.maximum(ss(cy-D*.45,cy-D*.8,y),ss(cy+D*.62,cy+D*.85,y)*ss(cy+D*2.0,cy+D*1.7,y));reg=np.maximum(reg,ss(D*.95,D*1.15,np.abs(x-cx))*ss(cy+D*1.2,cy+D*.6,y))
    m=gf(hair*reg,1.2)*k;g=np.clip(.16+L*1.25,0,.92);g=np.stack([g*.99,g*.99,g],2);a=a*(1-m[...,None])+g*m[...,None]
    return a
def over(a,al,f,sh=0):
    """something drawn on top of him, at four times the size"""
    H,W=al.shape;i=Image.new('RGBA',(W*2,H*2),(0,0,0,0));f(ImageDraw.Draw(i),2);q=np.asarray(i.resize((W,H),Image.LANCZOS),np.float32)/255;m=q[...,3:]
    if sh:s=gf(np.roll(q[...,3],int(sh),0),sh*.8)*.5;a=a*(1-(s*al)[...,None]*(1-m))
    return a*(1-m)+q[...,:3]*m,np.maximum(al,q[...,3])
def glasses(a,al,ey,kind):
    cx,cy,x0,y0,D,x1,y1=ey[0],ey[1],ey[2],ey[3],ey[4],ey[5],ey[6];an=math.atan2(y1-y0,x1-x0);yaw=(cx-ey[7])/D
    def lens(c,w,h,k):
        P=[]
        for i in range(48):
            t=i/48*2*math.pi;s=lambda v,p:math.copysign(abs(v)**p,v);p={'way':.70,'clear':.72,'avi':.82}[kind];u,v=s(math.cos(t),p)*w,s(math.sin(t),p)*h
            if kind=='avi':v+=(.10*h*(1 if v>0 else 0));u*=1-.14*(v/h)*(1 if v>0 else 0)
            else:u*=1-.10*(v/h);v-=.05*h*abs(u/w)
            P.append((c[0]+u*math.cos(an)-v*math.sin(an),c[1]+u*math.sin(an)+v*math.cos(an)))
        return P
    w=D*{'way':.43,'clear':.37,'avi':.42}[kind];h=D*{'way':.33,'clear':.29,'avi':.36}[kind];wl=w*(1-.18*max(0,-yaw)),h;wr=w*(1-.18*max(0,yaw)),h;L=(x0,y0+D*.06),(x1,y1+D*.06);dark=(18,18,20,255)
    def f(d,k):
        q=lambda P:[(x*k,y*k) for x,y in P]
        for c,(ww,hh) in zip(L,(wl,wr)):
            if kind=='clear':d.line(q(lens(c,ww,hh,0)+lens(c,ww,hh,0)[:2]),fill=(26,24,24,255),width=int(D*.055*k),joint='curve')
            else:
                P=lens(c,ww,hh,0);d.polygon(q(P),fill=(30,31,36,250) if kind=='way' else (44,40,36,236));
                for g in range(9):d.polygon(q([(x,max(y,c[1]+hh*(-1+g*.11))) if y<c[1]+hh*.2 else (x,y) for x,y in P]),fill=tuple(int(v*(1-g/9*.62)) for v in ((92,104,122) if kind=='way' else (150,142,122)))+(255 if kind=='way' else 244,))
                d.line(q(P+P[:2]),fill=dark if kind=='way' else (150,130,90,255),width=int(D*(.07 if kind=='way' else .03)*k),joint='curve')
        d.line(q([(L[0][0]+wl[0]*.92,L[0][1]-h*.30),(cx,(L[0][1]+L[1][1])/2-h*.42),(L[1][0]-wr[0]*.92,L[1][1]-h*.30)]),fill=dark if kind!='avi' else (150,130,90,255),width=int(D*.07*k))
        for s,c,ww in((-1,L[0],wl[0]),(1,L[1],wr[0])):d.line(q([(c[0]+s*ww*.95,c[1]-h*.45),(c[0]+s*(ww+D*.42),c[1]-h*.22)]),fill=dark if kind!='avi' else (150,130,90,255),width=int(D*.07*k))
    b,_=over(a,al,f,2.5);return b,al
def knit(H,W,p,c1,c2=None,every=0,seed=1,ang=0):
    y,x=np.mgrid[0:H,0:W].astype(float);v=.80+.20*np.cos(x/p*2*np.pi)*np.cos((y/p+np.abs((x/p)%1-.5)*1.4)*2*np.pi);a=np.ones((H,W,3))*np.array(c1)
    return a*v[...,None]
def hat(a,al,ey,kind,c,c2=None):
    """a cap or a woolly hat, with the hair above it taken away. It is as wide as his head, wherever that is"""
    H,W=al.shape;y,x=np.mgrid[0:H,0:W].astype(float);cy,D=ey[1],ey[4];cx=ey[7];hw=D*(1.33 if kind=='cap' else 1.42);by=cy-D*(.30 if kind=='cap' else .22);top=D*(1.42 if kind=='cap' else 1.66)
    u=(x-cx)/hw;U=np.clip(np.abs(u),0,1);dome=by-top*(1-U**(2.6 if kind=='cap' else 2.4))**(.50 if kind=='cap' else .55);bow=by-D*.13*(1-U*U)+D*.10*U**2
    al=al*np.where(y<bow-3,0,1)*np.where(y<by+D*.50,ss(hw*1.02,hw*.97,np.abs(x-cx)),1)
    m=ss(-1.5,1.5,y-dome)*ss(1.2,-1.2,y-bow)*(np.abs(u)<1);ny=np.clip((by-y)/top,0,1);lit=.46+.62*np.exp(-((u+.28)/.62)**2-((ny-.62)/.55)**2)-.22*U**4;th=np.arcsin(np.clip(u,-1,1))
    if kind=='cap':
        w=np.sqrt(np.clip(1-ny**2.2,0,1));seam=np.exp(-((U-.50*w)/.010)**2)*(ny>.12);t=np.ones((H,W,3))*np.array(c)*((1-.25*seam)*lit*(1+.03*fb(H,W,.8,1,2)))[...,None];r=np.hypot((x-cx)/(D*.34),(y-(by-D*.80))/(D*.30));t=t*(1-.55*ss(1,.94,r)*0)[...,None]
        if c2 is not None:t=mix(t,np.array(c2)*lit[...,None],ss(1.02,.94,r))
    else:
        rib=.80+.20*np.cos(th*44)*(1-.4*ss(.3,1,ny));kn=.92+.08*np.cos(y/D*34);t=np.ones((H,W,3))*np.array(c)*(lit*rib*kn)[...,None]
        fy=bow-D*.52;fold=ss(fy-1.5,fy+1.5,y)
        if c2 is not None:st=(y>fy-D*.34)&(y<fy-D*.12);t=np.where(st[...,None],np.array(c2)*(lit*rib)[...,None],t)
        t=t*(1+.20*fold-.45*np.exp(-((y-fy+D*.03)/(D*.045))**2))[...,None]
    a=a*(1-m[...,None])+t*m[...,None];al=np.maximum(al,m);sh=ss(D*.42,0,y-bow)*(y>bow-1)*.62
    if kind=='cap':
        up=by-D*.24*(1-U*U);v=(x-cx)/(D*1.20);V=np.clip(np.abs(v),0,1);lo=by-D*.20+D*.34*(1-V**2.2)**.5;p=ss(-1.2,1.2,y-up+D*.02)*ss(1.4,-1.4,y-lo)*(np.abs(v)<1);k=np.clip((y-up)/(D*.38),0,1);sh=np.maximum(sh,ss(D*.55,0,y-lo)*(y>lo-1)*(np.abs(v)<1)*.70);a=a*(1-(sh*(1-m)*(1-p)))[...,None]
        t=np.array(c)*(.62-.30*k+.20*np.exp(-((v+.25)/.5)**2)+.30*np.exp(-((y-lo+D*.035)/(D*.018))**2))[...,None];a=a*(1-p[...,None])+t*p[...,None];al=np.maximum(al,p)
    else:a=a*(1-sh*(1-m))[...,None]
    return a,al
def scarf(a,al,ey,c1,c2):
    H,W=al.shape;y,x=np.mgrid[0:H,0:W].astype(float);cx,cy,D=ey[7],ey[1],ey[4];u=(x-cx)/(D*1.62);t0=cy+D*1.98+D*.30*(1-u*u)*1-D*.18;h=D*.92;v=(y-t0-D*.10*np.sin(u*3))/h;m=ss(-.02,.02,v)*ss(1.02,.98,v)*ss(1.04,.99,np.abs(u))
    th=np.arcsin(np.clip(u,-1,1));st=(np.floor((th+4+v*.10)*4.2)%2);k=.80+.20*np.cos(v*62)*np.cos(th*70+np.floor(v*20)*1.6);f=.62+.42*np.sin(np.clip(v,0,1)*np.pi)**.6+.10*np.sin(v*9+u*4)
    t=np.where((st>0)[...,None],np.array(c1),np.array(c2))*(k*f*(1.05-.35*np.abs(u)**2))[...,None];s=gf(m,7)*.6;a=a*(1-(s*(m<.5)*al))[...,None];return a*(1-m[...,None])+t*m[...,None],np.maximum(al,m)
def person(n,id,place,c,z=1.0,dx=0,dy=0,rot=0,flip=0,fat=.06,wide=.07,gr=0,gl=None,ht=None,sc=None,light=(1,1,1),amb=1.0,con=1.0,sat=.9,side=0,rimc=None,noise=.012,bw=0,flash=0,haze=0,warm=0,seed=0,seat=None,tone=1.0,shadow=0):
    """z: how much of the picture his face fills. light: the colour of the light on him. side: from which side it comes. con, sat, warm, haze: what the phone made of it"""
    p=Image.open(R+f'portraits/hi/{id}.webp').convert('RGBA');p=p.resize((320*Z,320*Z),Image.LANCZOS);q=np.asarray(p,np.float32)/255;a=q[...,:3].copy();al=q[...,3].copy();k=320*Z/230;x0,y0,x1,y1=[v*k for v in E[id]]
    # the colour along the edge comes from inside him, not from the wall he was photographed against
    m=(al>.97).astype(float);w=gf(m,2.2)+1e-4;ins=np.stack([gf(a[...,i]*m,2.2)/w for i in range(3)],2);e=ss(.98,.6,al)[...,None];a=a*(1-e)+ins*e;al=np.clip((al-.18)/.80,0,1)
    row=int((y0+y1)/2);xs=np.where(al[row]>.6)[0];mid=(xs.min()+xs.max())/2 if len(xs) else (x0+x1)/2
    ey=[(x0+x1)/2,(y0+y1)/2,x0,y0,math.hypot(x1-x0,y1-y0),x1,y1,mid]
    if ey[4]<56*k/1.39:ey[4]=max(ey[4],41*k)
    a=shirt(a,al,ey,c);pd=150;a,al=room(a,al,pd);ey=[v+pd if i!=4 else v for i,v in enumerate(ey)];a,al=warp(a,al,ey,fat,wide)
    if gr:a=grey(a,al,ey,gr)
    if ht:a,al=hat(a,al,ey,*ht)
    if gl:a,al=glasses(a,al,ey,gl)
    if sc:a,al=scarf(a,al,ey,*sc)
    if flip:a=a[:,::-1];al=al[:,::-1];ey[0]=940-ey[0];ey[7]=940-ey[7]
    # into the frame: never so low that the portrait ends inside it
    S=z*N*.40/(ey[4]*1.75);cx,cy=ey[7]*.6+ey[0]*.4,ey[1]+ey[4]*.55;dy=max(dy,.5-(632+pd-cy)*S/N+abs(math.sin(math.radians(rot)))*.25);yy,xx=np.mgrid[0:N,0:N].astype(float);r=math.radians(rot);ux,uy=xx-N*(.5+dx),yy-N*(.50+dy);sx=(ux*math.cos(r)+uy*math.sin(r))/S+cx;sy=(-ux*math.sin(r)+uy*math.cos(r))/S+cy
    sg=max(.01,.5/S-.35);f=lambda ch:mc(gf(ch,sg),[np.minimum(sy,636+pd),sx],order=1,mode='constant',cval=0)
    A=f(al);F=np.stack([f(a[...,i]*al) for i in range(3)],2)/(A[...,None]+1e-4)
    if seat:COL['seat']=seat
    G=bg(place,seed or id)
    lin=lambda v:np.clip(v,0,1)**2.2;F=lin(F)*np.array(light)*tone;G=lin(G)
    if side:g=np.clip((sx-cx)/(ey[4]*1.5),-1,1)*side;F=F*(1+.55*g)[...,None]
    if flash:F=F*1.75*(1-.25*np.hypot(X-.5,Y-.45))[...,None];G=G*.42
    if shadow:G=G*(1-.5*gf(np.roll(A,(10,int(shadow)),(0,1)),6))[...,None]
    if rimc is not None:ed=np.clip(A-gf(A,5),0,1)*A;F=F+ed[...,None]*np.array(rimc)*2.2
    Q=G*(1-A[...,None])+F*A[...,None];Q=Q*amb
    if haze:Q=Q*(1-haze)+haze*np.array([1,.92,.8])*(.35+.65*np.exp(-((X-.1)**2+(Y-.05)**2)/.25))[...,None]
    b=blur(np.clip(Q-.75,0,1),9);Q=Q+b*.5;Q=np.clip(Q,0,None);Q=Q/(1+Q*.10);Q=np.clip(Q,0,1)**(1/2.2)
    Q=np.clip(.5+(Q-.5)*con,0,1);L=(Q@np.array([.3,.59,.11]))[...,None];Q=L+(Q-L)*(0 if bw else sat);Q=Q*np.array([1+warm,1,1-warm]);
    r=rg(id);Q=Q+gf(r.standard_normal((N,N)),.7)[...,None]*noise*2+np.stack([gf(r.standard_normal((N,N)),1.3) for _ in range(3)],2)*noise*1.6
    i=img(Q).filter(ImageFilter.UnsharpMask(1.6,60,2));i.save(f'/tmp/av/p_{n}.png');return i
from cast import CAST
if __name__=='__main__':
    for n,kw in CAST.items():
        if len(sys.argv)<2 or n in sys.argv[1:]:person(n,**kw)
