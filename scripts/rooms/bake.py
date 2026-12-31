"""Cleans the raw light from rooms.py and writes public/rooms/*.webp. In the game the grey is laid over the sheet's colour as hard light: .5 leaves the colour alone,
   darker shades it, lighter lights it. So every room is pulled to the middle, and its lights and shadows are kept inside what words can be read on."""
import numpy as np,sys,os
from PIL import Image
from scipy.ndimage import gaussian_filter as gf,median_filter
from rooms import tone
OUT=os.path.join(os.path.dirname(__file__),'../../public/rooms/');os.makedirs(OUT,exist_ok=True)
def clean(A,it=4,sl=.22,med=3):
    """an edge-aware blur, led by what surface it is and how far away"""
    L=np.log1p(A[...,0]*8);al=A[...,1];z=np.log1p(np.minimum(A[...,2],1e3));n=A[...,3];m=median_filter(L,med);L=np.where(np.abs(L-m)>(.35 if med<5 else .10),m,L)
    for i in range(it):
        s=2**i;W=np.zeros_like(L);R=np.zeros_like(L);g=gf(L,1.0)
        for dy in(-2,-1,0,1,2):
            for dx in(-2,-1,0,1,2):
                k=(6,4,1)[abs(dy)]*(6,4,1)[abs(dx)];r=lambda a:np.roll(a,(dy*s,dx*s),(0,1));w=k*np.exp(-np.abs(r(al)-al)/.05-np.abs(r(z)-z)/.03-np.abs(r(n)-n)/.10-np.abs(r(g)-g)/(sl/(1+i*.4)));W+=w;R+=w*r(L)
        L=R/W
    return np.expm1(L)/8
def bloom(L,k,t):b=np.maximum(L-t,0);return L+k*(gf(b,7)*.5+gf(b,24)*.35+gf(b,80)*.35)
#        centre, contrast, darkest, lightest, quality
P=dict(dressing=(.47,1.15,.10,.80),tunnel=(.36,1.15,.10,.92),seats=(.64,.95,.14,.70),blinds=(.40,.78,.22,.72),net=(.30,1.1,.14,.90),turf=(.50,1.0,.12,.92),foil=(.50,.80,.16,.88),cloth=(.55,.9,.18,.70),court=(.62,.9,.18,.74),trophy=(.70,1.15,.06,.98),mast=(.22,.95,.20,.98))
if __name__=='__main__':
    for n in sys.argv[1:] or P:
        A=np.load(f'/tmp/rm/{n}.npy');c,k,lo,hi=P[n];L=clean(A,3 if n in('turf','foil') else 4,med=5 if n=='dressing' else 3)
        if n in('mast','turf','net','tunnel'):L=bloom(L,{'mast':.9,'turf':.35,'net':.30,'tunnel':.30}[n],np.percentile(L,99.2)*.55 if n!='mast' else 3)
        t=tone(L,97 if n!='mast' else 92);G=.5+(t-c)*k
        G=np.where(G>.5,.5+(hi-.5)*np.tanh((G-.5)/(hi-.5)),.5-(.5-lo)*np.tanh((.5-G)/(.5-lo)));im=Image.fromarray((G*255).astype('u1')).resize((1080,720),Image.LANCZOS);im.save(OUT+n+'.webp',quality=70,method=6);im.save(f'/tmp/rm/{n}_b.png');print(n,os.path.getsize(OUT+n+'.webp'),round(float(np.median(G)),2),flush=True)
    r=np.random.default_rng(4);h,w=600,800;a=gf(r.standard_normal((h,w)),(3.2,.55),mode='wrap');b=gf(r.standard_normal((h,w)),(9,1.1),mode='wrap');c=gf(r.standard_normal((h,w)),(26,26),mode='wrap');q=.5+.020*a/a.std()+.013*b/b.std()+.022*c/c.std();Image.fromarray((np.clip(q,.2,.8)*255).astype('u1')).save(OUT+'lawn.webp',quality=40,method=6);print('lawn',os.path.getsize(OUT+'lawn.webp'))
