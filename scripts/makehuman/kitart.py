"""What is printed on the cloth. Clubs of our own, nobody's badge"""
from common import *
from PIL import Image,ImageDraw,ImageFont
import men
from skin import lin,srgb
F_='/usr/share/fonts/truetype/google-fonts/ofl/anton/Anton-Regular.ttf'
def side(nm,c,ji):
    """where the front ends and the back begins"""
    return (ji('LeftArm')[2]-.012+.030*sm(1.35,1.15,c[:,1])) if nm=='shirt' else .02+0*c[:,1]
def _arc(t,a,b):
    """how long the edge of an ellipse is from straight ahead to this angle"""
    q=np.linspace(0,np.pi/2,181);x=np.sin(q);z=np.cos(q);s=np.zeros((len(a),)) if 0 else None
    n=60;u=np.linspace(0,1,n)[None]*t[:,None];p=np.stack([a[:,None]*np.sin(u),b[:,None]*np.cos(u)],-1);return np.linalg.norm(np.diff(p,axis=1),axis=2).sum(1)
PX=dict(shirt=1.25,shorts=1.10,socks=1.10)  # metres across the whole picture
def chart(nm,c,sd,ji):
    """the cloth laid flat: front to the left, back to the right, the sleeves above. As many threads to the centimetre everywhere"""
    W=PX[nm]
    if sd>1:
        s,g=(('Left',1),('Right',-1))[sd-2];a=ji(s+'Arm');e=ji(s+'ForeArm')-a;L=np.linalg.norm(e);e=e/L;q=c-a;t=q@e;r=q-t[:,None]*e;f=np.cross(e,[0,0,1.]);f/=np.linalg.norm(f);h=np.cross(f,e);ph=np.arctan2(r@f*g,r@h);ph=np.where(ph<-1.75,ph+2*np.pi,ph)-1.39;return np.clip(np.stack([(.25+.5*(sd-2))+ph*.072/W,.02+(t+.02)/W],1),.002,.998)
    zc=side(nm,c,ji);x=np.abs(c[:,0]);zz=np.abs(c[:,2]-zc)
    if nm=='shirt':w=np.interp(c[:,1],[.9,1.0,1.1,1.25,1.4,1.5],[.172,.170,.155,.172,.190,.16]);d=np.full(len(c),.125)
    elif nm=='shorts':w=np.interp(c[:,1],[.6,.75,.9,1.05],[.215,.205,.180,.155]);d=np.full(len(c),.105)
    else:w=np.full(len(c),.24);d=np.full(len(c),.05)
    if nm=='socks':u=c[:,0]
    else:u=np.sign(c[:,0])*_arc(np.arctan2(x/w,zz/d+1e-6),w,d)
    if nm=='shorts':
        lc=ji('LeftUpLeg')[0]+(ji('LeftLeg')[0]-ji('LeftUpLeg')[0])*np.clip((ji('LeftUpLeg')[1]-c[:,1])/(ji('LeftUpLeg')[1]-ji('LeftLeg')[1]),0,1);k=sm(.89,.83,c[:,1]);ph=np.arctan2(x-lc,zz+1e-6);u=u*(1-k)+np.sign(c[:,0])*(.145+.092*ph)*k
    y0=dict(shirt=.86,shorts=.56,socks=.04)[nm];return np.clip(np.stack([.25+.5*sd+u*(1 if sd==0 else -1)/W,.985-(c[:,1]-y0)/W],1),.002,.998)
S=dict(shirt=(2048,2048,1/1.30*.5),shorts=(1024,1024,.5),socks=(1024,1024,.5))
def txt(im,s,xy,h,f,anchor='mm',arc=0):
    d=ImageDraw.Draw(im);fo=ImageFont.truetype(F_,h);d.text(xy,s,font=fo,fill=f,anchor=anchor)
def crest(d,cx,cy,r,a,b,s):
    P=[(cx-r,cy-r*1.1),(cx+r,cy-r*1.1),(cx+r,cy+r*.15),(cx+r*.62,cy+r*.85),(cx,cy+r*1.35),(cx-r*.62,cy+r*.85),(cx-r,cy+r*.15)];d.polygon(P,fill=b);k=.84;d.polygon([(cx+(x-cx)*k,cy+(y-cy)*k+r*.01) for x,y in P],fill=a);d.polygon([(cx-r*.5,cy+r*.55),(cx,cy-r*.55),(cx+r*.5,cy+r*.55),(cx+r*.22,cy+r*.55),(cx,cy+r*.06),(cx-r*.22,cy+r*.55)],fill=b);d.rectangle([cx-r*.5,cy-r*.82,cx+r*.5,cy-r*.68],fill=b)
def paint(k,p,nm,uv,T,C,D,ends,arm):
    K=men.KIT[k];w,h,_=S[nm];W0=PX[nm];B=bake(uv,np.stack([T,T],2),np.c_[C,D,arm],w,h);c=B[...,:3];nd=D.shape[1];d=B[...,3:3+nd];a=B[...,3+nd];on=B[...,-1]>0;yy,xx=np.mgrid[0:h,0:w];back=xx>w/2
    A=lin(K['a']);Z=lin(K['b']);col=np.broadcast_to(A,c.shape).copy();
    def put(m,q):
        nonlocal col;m=np.clip(m,0,1)[...,None];col=col*(1-m)+lin(q)*m
    px=W0/w;band=lambda x,l,r_:np.clip((x-l)/px+.5,0,1)*np.clip((r_-x)/px+.5,0,1)
    ey=np.array([e[1] for e in ends]);ex=np.array([abs(e[0]) for e in ends])
    if nm=='shirt':
        i=int(np.argmax(ey));hemi=int(np.argmin(ey));sl=[j for j in range(nd) if j not in(i,hemi)];cuff=np.min([d[...,j] for j in sl],0)
        pt=K.get('pat');y=c[...,1];x=c[...,0]
        if pt=='tone':# broad soft chevrons, tone in tone
            t=((y-.55*np.abs(x))/.070)%1;put(band(t*.07,0,.035)*.30*(np.abs(a)>-99),K['t'])
        if pt=='sash':t=(x*(np.where(back,-1,1))*.62+y-1.22);put(band(t,-.055,.055),K['t'])
        if pt=='pin':t=((np.abs(x)+.011)/.022)%1;put(band(t*.022,0,.0022)*(a<.02),K['t'])
        # side panels, and a seam where the sleeve is set in
        put(band(d[...,i],-1,.017),K['b']);put(band(cuff,-1,.016),K['b']);
        seam=band(np.abs(a-.02),-1,.005)*(y>1.15);col*=1-.28*seam[...,None]
        for q in(d[...,hemi],cuff+.0,d[...,i]+.0):col*=1-.16*band(np.abs(q-.0185),-1,.0009)[...,None]
        im=Image.fromarray((srgb(col)*255).round().astype('u1'));dr=ImageDraw.Draw(im);X=lambda x,b=0:(.25+.5*b+(x if not b else -x)/W0)*w;Y=lambda y:(.985-(y-.86)/W0)*h;mm=w/W0/1000
        # drawn larger than it is and made smaller: clean edges
        q=4;L=Image.new('RGBA',(w*q//2,h*q//2),(0,0,0,0));
        def draw(fn):
            nonlocal im;G=Image.new('RGBA',(w*3,h*3),(0,0,0,0));fn(G,ImageDraw.Draw(G),3);G=G.resize((w,h),Image.LANCZOS);im=im.convert('RGBA');im.alpha_composite(G);im=im.convert('RGB')
        nb=K['n']
        def art(G,g,q):
            crest(g,X(.072)*q,Y(1.365)*q,31*mm*q,K['a'],K['f'],'');v=K['f'];cx,cy=X(-.072)*q,Y(1.372)*q
            for j in range(2):g.polygon([(cx+(-14+15*j)*mm*q,cy+11*mm*q),(cx+(-2+15*j)*mm*q,cy-11*mm*q),(cx+(5+15*j)*mm*q,cy-11*mm*q),(cx+(-7+15*j)*mm*q,cy+11*mm*q)],fill=v)
            txt(G,K['s'],(X(0)*q,Y(1.245)*q),int(74*mm*q),v);txt(G,K['name'],(X(0,1)*q,Y(1.405)*q),int(56*mm*q),v);txt(G,str(nb),(X(0,1)*q,Y(1.245)*q),int(262*mm*q),v)
        draw(art)
    elif nm=='shorts':
        y=c[...,1];x=c[...,0];hm=np.min([d[...,j] for j in range(nd) if ey[j]<.9],0);col=np.broadcast_to(lin(K['sh']),c.shape).copy();sd_=np.abs(c[...,2]-.02);put(band(sd_,-1,.016)*(np.abs(x)>.09),K['b'] if K['sh']!=K['b'] else K['a']);col*=1-.16*band(np.abs(hm-.020),-1,.0012)[...,None];col*=1-.25*(band(np.abs(x),-1,.0012)*(y>.84))[...,None];im=Image.fromarray((srgb(col)*255).round().astype('u1'))
        G=Image.new('RGBA',(w*4,h*4),(0,0,0,0));X=lambda x:(.25+x/W0)*w*4;Y=lambda y:(.985-(y-.56)/W0)*h*4;txt(G,str(K['n']),(X(-.15),Y(.725)),int(.075*h*4/W0),K['sn']);a_=np.array(G);G=G.resize((w,h),Image.LANCZOS);im=im.convert('RGBA');im.alpha_composite(G);im=im.convert('RGB')
    else:
        y=c[...,1];tp=np.min([d[...,j] for j in range(nd) if ey[j]>.25],0) if (ey>.25).any() else 9+0*y;col=np.broadcast_to(lin(K['so']),c.shape).copy();put(band(tp,-1,.012),K['b'] if K['b']!=K['so'] else K['a']);put(band(tp,.022,.030),K['b'] if K['b']!=K['so'] else K['a']);im=Image.fromarray((srgb(col)*255).round().astype('u1'))
    im.save(W_+f'mh_{k}_{nm}.webp',quality=90,method=5)
