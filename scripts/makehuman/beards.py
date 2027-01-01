"""Beards, hair by hair, grown on the skull all in the game share: python3 beards.py [style,..]  ->  mhs_base_b<n>.bin, the strands for a picture close up, and mh_beards.npz: how densely they cover
the skin on the chart of the head, and how light they are there, for the men in a match. Lengths in centimetres"""
import sys,json,struct
from common import *
from strands import *
import men as _m
from hair import comb,clumps,light,U
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter as gf
nz=lambda c,f,s:noise(c,f,s,2)
def lip(c):return 1-sm(.10,.35,lipz(c))  # the lips are free
def tache(c,w=3.6,low=-5.95):x=np.abs(c[...,0])+.35*nz(c,2.,81);y=c[...,1];return sm(w+.35,w-.55,x)*sm(-4.75+.16*x,-5.45+.14*x,y+.15*nz(c,5.,7))*sm(-7.1-.35*x,-6.6-.35*x,y)*sm(0,1.2,c[...,2])*(1-.55*np.exp(-(x/.16)**2)*sm(-5.9,-5.2,y))
def chin_(c,w=2.3):x=np.abs(c[...,0]);y=c[...,1];return sm(w+.45,w-.35,x+.3*nz(c,2.,31))*sm(-8.6,-9.3,y)*sm(-13.0,-11.9,y)*sm(-3.5,-1.5,c[...,2])
def soul(c):x=np.abs(c[...,0]);y=c[...,1];return sm(.75,.35,x+.1*nz(c,4.,5))*sm(-7.9,-8.3,y)*sm(-10.,-9.2,y)*sm(0,1,c[...,2])
def side_(c,w=.55):  # from the moustache down to the chin, past the corner of the mouth
    x=np.abs(c[...,0]);y=c[...,1];m=np.interp(y,[-11.,-9.,-7.,-6.],[1.9,2.75,3.05,2.9]);return sm(w+.2,w-.2,np.abs(x-m)+.12*nz(c,4.,9))*sm(-5.6,-6.2,y)*sm(-12.,-11.,y)*sm(-.5,1,c[...,2])
full=lambda c:np.clip(beard(c,'s')*1.25,0,1)
jaw=lambda c:full(c)*sm(-6.8,-8.6,c[...,1]+.55*np.abs(c[...,0])-2.6+.0*c[...,0])
# density, hairs, length (root to tip over where), lift, coil, locks, pull
ST={
1:dict(name='Stubble',den=lambda c:full(c)**1.1*lip(c),n=26000,L=lambda c,r:.10+0*r,lift=(.55,.45),seg=2,w=.0062,a=.62),
6:dict(name='Light stubble',den=lambda c:full(c)**1.6*lip(c),n=17000,L=lambda c,r:.055+0*r,lift=(.55,.45),seg=2,w=.0055,a=.42),
5:dict(name='Moustache',den=lambda c:tache(c)*lip(c),n=7000,L=lambda c,r:np.interp(np.abs(c[:,0]),[0,1,3.4],[.50,.85,.80])*(.45+.55*sm(-4.9,-5.9,c[:,1])),lift=(.55,.18),seg=6,w=.011,a=1.,tache=1),
7:dict(name='Moustache and stubble',mix=(5,1)),
2:dict(name='Goatee',den=lambda c:np.maximum.reduce([tache(c),chin_(c),side_(c),soul(c)*.9])*lip(c),n=15000,L=lambda c,r:.34+.42*sm(-9.,-11.5,c[:,1]),lift=(.55,.28),seg=5,w=.010,a=.95,tache=.6),
8:dict(name='Anchor',den=lambda c:np.maximum.reduce([tache(c,3.0)*.95,chin_(c,1.5),soul(c),sm(.6,.15,np.abs(c[...,1]-np.interp(np.abs(c[...,0]),[0,2,4,6],[-11.6,-11.5,-11.0,-10.2]))-.1)*sm(5.2,3.8,np.abs(c[...,0]))*sm(-5,-2,c[...,2])])*lip(c),n=12000,L=lambda c,r:.30+.22*sm(-9.,-11.5,c[:,1]),lift=(.55,.28),seg=5,w=.010,a=.95,tache=.6),
3:dict(name='Short beard',den=lambda c:full(c)**.9*lip(c),n=34000,L=lambda c,r:(.24+.20*sm(-7,-10.5,c[:,1]))*(.25+.75*sm(.15,.85,full(c))),lift=(.62,.38),seg=5,w=.0095,a=.95,tache=.5),
4:dict(name='Full beard',den=lambda c:full(c)**.75*lip(c),n=46000,L=lambda c,r:(.45+1.25*sm(-7.5,-11.5,c[:,1])+.35*sm(6,3,np.abs(c[:,0]))*sm(-8,-10,c[:,1]))*(.22+.78*sm(.10,.85,full(c))),lift=(.66,.34),seg=8,w=.0115,a=1.,tache=.8,coil=(.05,.75,1.2)),
9:dict(name='Long beard',den=lambda c:full(c)**.7*lip(c),n=52000,L=lambda c,r:(.5+4.2*sm(-7.5,-12.,c[:,1]))*(.18+.82*sm(.10,.85,full(c))),lift=(.60,.16),seg=11,w=.012,a=1.,tache=1.,coil=(.07,1.5,1.0),grav=.10)}
NAMES={k:v['name'] for k,v in ST.items()}
def grow(h,k):
    S=ST[k]
    if 'mix' in S:return [g for q in S['mix'] for g in grow(h,q)]
    r=np.random.default_rng(70+k);c,x,n,_,_=h.sow(S['n'],S['den'],50+k);t=S.get('tache',0);m=(tache(c,4.2)*t)[:,None] if t else 0
    # down along the jaw, a moustache out to the corners
    fl=lambda c:np.stack([.14*np.sign(c[:,0])*sm(.3,2.,np.abs(c[:,0]))-.10*np.sign(c[:,0])*sm(-9,-12,c[:,1]),-1+0*c[:,0],.22+.25*sm(-10.5,-12,c[:,1])],1)*(1-m)+m*np.stack([np.sign(c[:,0]+1e-6)*(.35+.75*sm(.2,1.8,np.abs(c[:,0]))),-.75-.12*np.abs(c[:,0]),.05+0*c[:,0]],1)
    L=S['L'](c,r.random(len(c)))*r.uniform(.62,1.18,len(c));big=S['seg']>4
    P=comb(h,x,n,c,fl,L,S['lift'],S['seg'],r,clumps(x,max(60,len(x)//(16 if k==9 else 22)),r,6),.42 if big else 0,.012,.42,S.get('grav',0.),.16 if big else .3,S.get('coil'));return [(P,S['w'],S['a'],c)]
def main(L):
    X=size(_m.MEN['base']);h=Head(X);O=(sum(EY(X))/2)*100;f=W_+'mhs_base_map.npz'
    if not os.path.exists(f):
        b=open(W_+'mh_base.bin','rb').read();m=struct.unpack('<I',b[:4])[0];H=json.loads(b[4:4+m]);o=4+m;V=np.frombuffer(b,'u1',H['n']*56,o).reshape(-1,56);I=np.frombuffer(b,'<u4',H['idx'],o+H['n']*56).reshape(-1,3).astype(int);q=[z for z in H['parts'] if z[0]=='head'][0];t=I[q[1]//3:(q[1]+q[2])//3];P=V[:,:6].copy().view('<i2')/32767*1.1+[0,1,0];M=V[:,12:16].copy().view('<u2')/65535;np.savez(f,a=bake(M,np.stack([t,t],2),P*100,1024,1920))
    B=np.load(f)['a'];on=B[...,3]>0;tr=cKDTree(B[...,:3][on]);ij=np.stack(np.nonzero(on),1);out=dict(np.load(W_+'mh_beards.npz')) if os.path.exists(W_+'mh_beards.npz') else {}
    for k in L:
        G=grow(h,k);r=np.random.default_rng(3);st=[];raw=b'';a=light([('b%d'%i,P,w) for i,(P,w,_,_) in enumerate(G)],X);C=np.zeros(on.shape,'f4');T=np.zeros(on.shape,'f4')
        for i,((P,w,am,c),l) in enumerate(zip(G,a)):
            N,s=P.shape[:2];B_=np.zeros((N*s+1,12),'u1');B_[:-1,0:6]=np.round(np.clip((P.reshape(-1,3)-O)/30,-1,1)*32767).astype('<i2').view('u1').reshape(-1,6);B_[:-1,6]=np.round(np.tile(np.linspace(0,1,s),N)*255);tone=np.clip(.5+.2*r.normal(0,1,N),0,1);B_[:-1,7]=np.repeat(np.round(tone*255),s);B_[:-1,8:11]=np.round(np.clip(l[:,:3]*.5+.5,0,1)*255);B_[:-1,11]=np.round(np.clip(l[:,3],0,1)*255);st.append(['beard',len(raw),len(B_),s]);raw+=B_.tobytes()
            # every hair drawn on the skin under it
            for u in np.linspace(0,1,9 if s<4 else 30):
                q=u*(s-1);j=min(int(q),s-2);p=P[:,j]*(1-(q-j))+P[:,j+1]*(q-j);d,e=tr.query(p,workers=-1);g=d<1.3;z=tuple(ij[e[g]].T);ln=np.linalg.norm(np.diff(P,axis=1),axis=2).sum(1);v=(ln*w/.009*am)[g]/(9 if s<4 else 30);np.add.at(C,z,v);np.add.at(T,z,v*(.55+.9*tone[g])*(.55+.55*l.reshape(N,s,4)[g,j,3]))
        cs=gf(C,.8);d=1-np.exp(-cs*(26 if k in(1,6) else 15));t=np.clip(gf(T,.8)/(cs+1e-4)/1.6,0,1);out[f'd{k}']=(d*255).astype('u1');out[f't{k}']=(t*255).astype('u1')
        th=np.zeros(on.shape,'f4');P=G[0][0];hg=np.linalg.norm(P[:,-1]-P[:,0],axis=1);d_,e=tr.query(P[:,0],workers=-1);w_=np.zeros(on.shape,'f4');z=tuple(ij[e].T);np.add.at(th,z,hg);np.add.at(w_,z,1);den=gf(w_,14);th=gf(th,14)/(den+1e-5)*np.clip(den/(np.percentile(den[den>1e-4],60)+1e-6),0,1);out[f'h{k}']=(np.clip(th/4.,0,1)*255).astype('u1')
        j=json.dumps(dict(strands=st,cut='b%d'%k,ho=(O/100).round(5).tolist(),hs=.30/32767)).encode();j+=b' '*(-(len(j)+4)%4);open(W_+f'mhs_base_b{k}.bin','wb').write(struct.pack('<I',len(j))+j+raw);print(k,ST[k]['name'],[len(g[0]) for g in G],'cover',round(float(d[on].mean()),3),'thick cm',round(float(th.max()),2),flush=True)
    np.savez_compressed(W_+'mh_beards.npz',**out)
if __name__=='__main__':main([int(x) for x in sys.argv[1].split(',')] if len(sys.argv)>1 else list(ST))
