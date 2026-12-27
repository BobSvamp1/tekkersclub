# Skin that is one piece: takes the head charts (?c.webp 512 with the hair mask in alpha, ?h.webp 1024) and evens out everything that is not face or ear
# towards one plain skin colour a head, so that a face can sit under any man's hair without seams. The shader fills in the same colour under the hair it takes away
import numpy as np,cv2,sys,os
from PIL import Image
S='/home/claude/heads/men0/';O=os.environ.get('OUT','/home/claude/tekkersclub/public/models/men/')
sm=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
def plain(q,al,Z):
    Y,X=np.mgrid[0:Z,0:Z]/Z;x=np.abs(X-.5);m=(al<.03)&(((x>.055)&(x<.09)&(Y>.315)&(Y<.37))|((x<.05)&(Y>.20)&(Y<.225)))
    return np.median(q[m].reshape(-1,3),0) if m.sum()>50 else np.median(q[int(Z*.32):int(Z*.36),int(Z*.57):int(Z*.6)].reshape(-1,3),0)
def go(k):
    c=Image.open(S+k+'c.webp').convert('RGBA');A0=np.asarray(c)[...,3].astype(np.float32)/255;al=np.clip((1-A0)*2.008,0,1) if np.asarray(c)[...,3].min()<250 else np.zeros((512,512),np.float32)
    al=al.copy();al[int(.583*512):]=0;R={}
    if k in'bjk':# loose flecks where the whiskers were
        Y_,X_=np.mgrid[0:512,0:512]/512.;x_=np.abs(X_-.5);SB=sm(.285,.312,Y_)*(1-sm(.43,.45,Y_))*(1-sm(.222,.234,x_));al=al*(1-SB)
    else:SB=None
    for Z,im in((512,c.convert('RGB')),(1024,Image.open(S+k+'h.webp').convert('RGB'))):
        q=np.asarray(im).astype(np.float32);f=Z/512;a=cv2.resize(al,(Z,Z),interpolation=cv2.INTER_LINEAR);Y,X=np.mgrid[0:Z,0:Z].astype(np.float32)/Z;x=np.abs(X-.5)
        if k in R:C=R[k]
        else:C=R[k]=plain(q,a,Z)
        # face: an oval from the brow to under the chin; ears: where they lie on the chart
        top=sm(.150,.215,Y);bd=k in'ibpoy';w=np.interp(Y,[.15,.26,.36,.43,.50,.56],[.098,.112,.126,.146,.150 if bd else .112,.09 if bd else .05]).astype(np.float32);face=(1-sm(w-.016,w+.030,x))*top*(1-(sm(.530,.590,Y) if bd else sm(.475,.555,Y)))
        ear=(1-sm(.85,1.2,np.hypot((x-.252)/.036,(Y-.352)/.066)))
        near=cv2.GaussianBlur(cv2.dilate((a>.05).astype(np.float32),np.ones((int(15*f)|1,)*2)),(0,0),5*f);near=sm(.03,.5,near)
        ear=ear*(1-(1-sm(.226,.240,x))*np.maximum(near,.0))*sm(.208,.222,x);keep=np.maximum(face*(1-near),ear)
        dark=q.sum(2)<30;v=((a<.03)&~dark).astype(np.float32);B=lambda u,s:cv2.GaussianBlur(u,(0,0),s)
        s=10*f;lp=B(q*v[...,None],s)/np.maximum(B(v,s),1e-3)[...,None];lp=np.where(B(v,s)[...,None]>.05,lp,C)
        hf=(q-lp)*v[...,None];hf=np.clip(hf,-14,14)
        o=C+(lp-C)*keep[...,None]+(q-lp)*v[...,None]*keep[...,None]+hf*(1-keep[...,None])*.35*(1-near[...,None])*((Y<.60)*sm(.38,.43,Y))[...,None]
        # inside the hair the picture of the hair stays; what lies past the chart gets skin
        h=sm(.02,.30,a)[...,None];o=o*(1-h)+q*h
        red=(q[...,0]>2.0*q[...,1])&(X<.25)&(Y>.606)&(q.sum(2)>18);red=cv2.morphologyEx(red.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((int(17*f)|1,)*2));red=cv2.dilate(red,np.ones((int(2*f)|1,)*2))
        if k=='d':# blotches on the cheeks and the forehead
            ft=np.maximum.reduce([1-sm(.8,1.25,np.hypot((x-.066)/.050,(Y-.272)/.038)),1-sm(.8,1.25,np.hypot(x/.045,(Y-.325)/.050)),1-sm(.8,1.25,np.hypot(x/.080,(Y-.405)/.036))]);g=(1-ft)*face*(1-near);o=o-(lp-C)*(g*.92)[...,None]-(B(o,2.2*f)-B(o,9*f))*(g*.88)[...,None]
            o=o*(1-.75*g[...,None])+B(o,1.7*f)*(.75*g)[...,None]
            lp_=(1-sm(.80,1.08,np.hypot(x/.055,(Y-.4045)/.0185)))[...,None];o=o*(1-lp_)+o*np.array([1.14,.95,.93],np.float32)*lp_
        eye=(red>0)|(np.hypot(X-.263,Y-.932)<.082);o[eye]=q[eye];o=np.clip(o,0,255)
        if k=='b':m_=(Y>.60)&~((Y<.69)&(X<.40));o[m_]=q[m_]# his locks have their picture there: he lends nobody his face
        if Z==512:
            aa=np.asarray(c)[...,3].copy();aa=aa if SB is None else np.round(255-(255-aa.astype(np.float32))*(1-SB)).astype(np.uint8);aa[int(.583*Z):]=255
            Image.fromarray(np.concatenate([o,aa[...,None]],-1).astype(np.uint8),'RGBA').save(O+k+'c.webp',quality=88,alpha_quality=94,exact=True,method=6)
        else:Image.fromarray(o.astype(np.uint8)).save(O+k+'h.webp',quality=86,method=6)
    return C
def beards():
    # photographed beards as density, on the part of the chart where a beard is: above: R stubble, G short, B goatee and moustache; below: R full
    sm_=sm;Z=1024;y0,y1,x0,x1=int(.26*Z),int(.26*Z)+384,256,768;Y,X=np.mgrid[y0:y1,x0:x1].astype(np.float32)/Z;x=np.abs(X-.5)
    B=lambda u,s:cv2.GaussianBlur(u.astype(np.float32),(0,0),s);ld=lambda k:np.asarray(Image.open(S+k+'h.webp').convert('RGB')).astype(np.float32)[y0:y1,x0:x1]
    lum=lambda q:q@np.array([.3,.59,.11],np.float32);lip=np.hypot(x/.055,(Y-.4045)/.0185);nl=sm(.86,1.12,lip);nose=1-(1-sm(.352,.359,Y))*(1-sm(.040,.052,x))
    top=np.interp(x,[0,.05,.075,.10,.125,.15,.172,.19],[.345,.345,.352,.352,.340,.312,.278,.262]);bot=np.interp(x,[0,.08,.14,.18,.2],[.590,.585,.560,.500,.44]);reg=sm(-.012,.020,Y-top)*sm(-.02,.03,bot-Y)*(1-sm(.176,.200,x))
    def dens(k,g,lo):
        q=lum(ld(k));C=lum(plain(np.asarray(Image.open(S+k+'h.webp').convert('RGB')).astype(np.float32),np.zeros((Z,Z),np.float32),Z)[None])[0];return np.clip(((C-q)/C-lo)*g,0,1)
    sym=lambda d:np.maximum(d,d[:,::-1]*.0)
    G=dens('i',1.45,.10);mo_=sm(.074,.060,x)*sm(.350,.360,Y)*(1-sm(.398,.412,Y));G=np.maximum(G,mo_*np.clip(dens('i',2.6,.06)*.75+dens('p',1.8,.10)*.55,0,1));R=np.clip(dens('b',1.7,.10)*.8+.16*sm(.40,.45,Y)*(1-sm(.13,.17,x)),0,1);P=dens('p',1.9,.13)
    q=ld('y');sat=(q[...,0]-q[...,2])/np.maximum(q[...,0],1);W=1-sm(.20,.40,sat);dk=dens('y',1.8,.30)*sm(.47,.50,Y);A=np.maximum(W,dk);A=np.clip(np.maximum(A,B(A,7)*1.05-.08*(1-A)),0,1)
    # the strands of the short one lie in the full one too
    hp=G-B(G,4);rg=B(reg*nl*nose*(1-.75*sm(.05,.028,x)*sm(.424,.432,Y)*(1-sm(.452,.466,Y))),5)*sm(.05,.6,B(np.maximum(G,A),5));A=np.clip(.54*rg+.50*G*rg+.35*W+hp*.55*rg,0,1)
    gm=np.maximum(sm(.072,.050,x)*sm(.352,.362,Y)*sm(.462,.445,Y),sm(.095,.065,x)*sm(.415,.44,Y));P=P*np.clip(gm,0,1)
    o=[np.clip(d*reg*nl*nose,0,1) for d in(R,G,P,A)]
    o=[(np.round(q*63)*4.04).astype(np.uint8) for q in o];z_=o[0]*0;Image.fromarray(np.concatenate([np.stack(o[:3],-1),np.stack([o[3],z_,z_],-1)],0)).save(O+'beard.webp',lossless=True,method=6)
if __name__=='__main__':
    beards()
    for k in(sys.argv[1] if len(sys.argv)>1 else 'abcdefghijklmnopqrstuvxyz'):print(k,go(k).round())
