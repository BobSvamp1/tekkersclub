from lib import *
import struct,os
def still(n,a,b,fps=12,fade=1.0):
  M,hip,ft=base(n,None,6);t=np.arange(a*120,b*120,120/fps);f=(M[:,1]@np.array([0,0,1.]));h=np.arctan2(f[:,0].mean(),f[:,2].mean());M=Ry(-h)@M;q=samp(cont(m2q(M)),t);y=samp(hip[:,1],t);N=len(t);F=int(fade*fps)
  # meet the start again at the end
  tail=samp(cont(m2q(M)),np.maximum(0,t[:F]-F*120/fps)) if a*120>=F*120/fps else q[:F]
  for i in range(F):
    w=(i+1)/(F+1);e=tail[i];s=np.where(((e*q[N-F+i]).sum(-1)<0)[:,None],-1,1);z=q[N-F+i]*(1-w)+e*s*w;q[N-F+i]=z/np.linalg.norm(z,axis=-1,keepdims=True);y[N-F+i]=y[N-F+i]*(1-w)+samp(hip[:,1],np.array([max(0.,t[i]-F*120/fps)]))[0]*w
  p=fk(q2m(q),y);y=y-(np.percentile(np.minimum(p['aL'][:,1],p['aR'][:,1]),30)-.055);print(n,'still',N,'hip',y.min().round(2),y.max().round(2));return dict(q=q,y=y,x=y*0,loop=1,T=N/fps,L=0)
def clips():
  C={}
  C['idle']=still('113_21',1.2,8.2);C['alert']=still('140_07',1.2,7.2)
  for k,a in dict(walk=('35_01',),jog=('16_36',),run=('35_24',),fast=('104_48',),back=('141_31','back',.5,2.3),side=('78_29','face',.45,1.42)).items():C[k]=loop(*a)
  C['drive']=shot('10_05',2.02,3.2,2.50,60,face=np.radians(-6));C['power']=shot('10_03',.66,1.85,1.13,60,face=np.radians(-4));C['pass']=shot('11_01',2.95,4.0,3.38,60,face=np.radians(-11));C['loft']=shot('10_02',2.44,3.6,2.92,60,face=np.radians(-8))
  C['jump']=shot('13_39',.95,2.5,1.3,40);C['fall']=shot('127_23',.28,2.35,None,40,ground=False) if False else shot('127_23',.28,2.35,None,40)
  C['open']=shot('113_23',1.0,7.0,None,24,s=3);C['face']=shot('79_57',.85,3.3,None,20,s=3);C['hips']=shot('120_05',.0,1.75,None,20,s=3);C['what']=shot('143_33',.3,2.5,None,20,s=3);C['urge']=shot('79_93',1.75,8.95,None,24,s=3)
  a=shot('90_18',.55,1.22,None,40);b=shot('127_23',1.12,2.35,None,40);F=9;q=np.concatenate([a['q'][:-F],a['q'][-F:],b['q'][F:]]);n=len(a['q'])
  for i in range(F):
    w=(i+1)/(F+1);u,v=a['q'][n-F+i],b['q'][i];g=np.where(((u*v).sum(-1)<0)[:,None],-1,1);z=u*(1-w)+v*g*w;q[n-F+i]=z/np.linalg.norm(z,axis=-1,keepdims=True)
  y=np.concatenate([a['y'],b['y'][F:]]);w=(np.arange(F)+1)/(F+1);y[n-F:n]=a['y'][-F:]*(1-w)+b['y'][:F]*w;y[:n]=y[:n]-np.linspace(0,1,n)*0;p=fk(q2m(q),y);y=np.maximum(y,y+0*(y));C['back2']=dict(q=q,y=y,x=y*0,loop=0,T=len(q)/40);print('back2',len(q)/40,'lying at',n/40)
  return C
if __name__=='__main__':
  C=clips();H={};B=b'';o=0
  for k,c in C.items():
    q=cont(c['q']);n=len(q);a=np.zeros((n,62),'<i2');a[:,:60]=np.round(q.reshape(n,60)*32767);a[:,60]=np.round(c['y']*10000);a[:,61]=np.round(c['x']*10000);B+=a.tobytes()
    p=fk(q2m(q),c['y']);st=float((p['aL'][:,1]<.105).mean()) if c['loop'] else 0
    fc=[]
    if c.get('L'):
      ax=0 if k=='side' else 2
      for S in'LR':
        d=p['a'+S][:,ax]-p['h'+S][:,ax];v=np.roll(d,-1)-np.roll(d,1);sg=-np.sign(v[np.argsort(p['a'+S][:,1])[:8]].mean());m=(p['a'+S][:,1]<p['a'+S][:,1].min()+.045)&(v*sg<-.2*np.abs(v).max()*0);z=np.exp(2j*np.pi*np.arange(n)/n)[m].mean();fc+=[round(float(np.angle(z)/(2*np.pi))%1,3),round(float(m.mean()),3)]
      print(k,fc)
    H[k]=dict(f=fc,o=o,n=n,loop=c['loop'],T=round(c['T'],3),L=round(c['L'],3) if c['loop'] else 0,v=round(c['L']/c['T'],2) if c['loop'] else 0,st=round(st,2),hit=round(c.get('hit',0),3));o+=n
  h=json.dumps(dict(bones=BN,clips=H),separators=(',',':')).encode();h+=b' '*((4-(len(h)+4)%4)%4);open('moves.bin','wb').write(struct.pack('<I',len(h))+h+B);print(os.path.getsize('moves.bin')//1024,'KB');print(H)
  import cv2
  from sheet import draw
  R=[]
  for k in('drive','power','pass','loft','jump','fall','back2','side','alert'):
    c=C[k];p=fk(q2m(c['q']),c['y']);n=len(c['q'])
    for yw in(0,1.57):R.append(np.hstack([draw(p,t,yw,W=140,sc=80) for t in np.linspace(0,n-1,12).astype(int)]))
  cv2.imwrite('s5.png',np.vstack(R))
