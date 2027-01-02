"""Takes the grain out of the light and packs it: public/rooms/ground.webp (the cube root of a sixth of the light, so that the dark parts keep their steps) and, with the recordings
   in /tmp/gr/clips.npz (see moves.py), public/rooms/ground.bin"""
import numpy as np,json,struct,os,sys
from PIL import Image
from scipy.ndimage import gaussian_filter as gf,median_filter as mf
J=json.load(open('/tmp/gr/s.bin.json'));A=np.fromfile(sys.argv[1] if len(sys.argv)>1 else '/tmp/gr/o2.f32','<f4');S,H=J['S'],J['H'];H=(H+3)//4*4;im=np.zeros((H,S),'f4');o=0;OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../public/rooms/')
for x,y,w,h in J['lit']:
    a=A[o:o+w*h].reshape(h,w);o+=w*h;l=np.cbrt(np.minimum(a,6)/6)
    if min(w,h)>=5:
        # what something stands right against gets no light at all, and would show as soot round its edges: it takes the light beside it
        v=(l>.10).astype('f4')
        if 0<v.mean()<1:n=gf(v,2.,mode='nearest');l=np.where(v>0,l,np.where(n>.02,gf(l*v,2.,mode='nearest')/np.maximum(n,1e-4),l))
        m=mf(l,3,mode='nearest');l=np.where(np.abs(l-m)>.03,m,l);g=gf(l,1.1,mode='nearest');k=np.exp(-np.abs(g-l)/.05);l=l*(1-k)+g*k
    if min(w,h)>=20:g=gf(l,3.2,mode='nearest');k=np.exp(-(np.abs(gf(l,1.2,mode='nearest')-g)/.012)**2);l=l*(1-k)+g*k
    elif max(w,h)>=4:l=gf(l,(.0 if h<4 else .8,.0 if w<4 else .8),mode='nearest')
    im[y:y+h,x:x+w]=l
Image.fromarray((im*255+.5).clip(0,255).astype('u1')).save(OUT+'ground.webp',quality=88,method=6)
P=A[o:].reshape(-1,6);h=dict(H=H,S=S,pr=[[[round(v,2) for v in p],[round(float(x),3) for x in q]] for p,q in zip(J['pr'],P)]);b=b''
if os.path.exists('/tmp/gr/clips.npz'):
    z=np.load('/tmp/gr/clips.npz',allow_pickle=True);h['b']=55;h['c']=json.loads(str(z['c']));b=z['d'].astype('<i2').tobytes()
j=json.dumps(h,separators=(',',':')).encode();j+=b' '*(-(len(j)+4)%4);open(OUT+'ground.bin','wb').write(struct.pack('<I',len(j))+j+b);print(im.shape,os.path.getsize(OUT+'ground.webp')//1024,'kB light',os.path.getsize(OUT+'ground.bin')//1024,'kB')
import hashlib,re
v=hashlib.sha256(open(OUT+'ground.bin','rb').read()+open(OUT+'ground.webp','rb').read()).hexdigest()[:8];F=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../src/world/places.js')
t=open(F).read();open(F,'w').write(re.sub(r"v:'[0-9a-f]{8}'","v:'%s'"%v,t,count=1));print('version',v,'- build again')
