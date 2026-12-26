from conv import *
import cv2
from PIL import Image
def zones(src,tex,Z=1024):
    m=model(src,[]);b=[i for i,n in enumerate(m['mats']) if 'body' in n][0];F=np.where(m['mt']==b)[0] if len(m['mt'])>1 else range(len(m['vi']))
    P=np.zeros((Z,Z,3),np.float32);K=np.zeros((Z,Z),np.uint8)
    for f in F:
        u=m['uv'][f].copy();u[:,1]=1-u[:,1];q=u*Z-.5;p=m['V'][m['vi'][f]];x0,y0=np.floor(q.min(0)).astype(int);x1,y1=np.ceil(q.max(0)).astype(int);x0,y0=max(x0,0),max(y0,0);x1,y1=min(x1,Z-1),min(y1,Z-1)
        if x1<x0 or y1<y0:continue
        X,Y=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1));(ax,ay),(bx,by),(cx,cy)=q;D=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy)
        if abs(D)<1e-9:continue
        l0=((by-cy)*(X-cx)+(cx-bx)*(Y-cy))/D;l1=((cy-ay)*(X-cx)+(ax-cx)*(Y-cy))/D;l2=1-l0-l1;k=(l0>-.03)&(l1>-.03)&(l2>-.03);P[Y[k],X[k]]=l0[k][:,None]*p[0]+l1[k][:,None]*p[1]+l2[k][:,None]*p[2];K[Y[k],X[k]]=1
    return m,P,K
if __name__=='__main__':
    A=R+'Avatars/Professions/Sports_Male_02/';m,P,K=zones(A+'Export/Sports_Male_02_facial.fbx',None)
    n,l,st,c=cv2.connectedComponentsWithStats(K)
    for i in range(1,n):
        if st[i,4]>300:p=P[l==i];print(i,st[i],p.min(0).round(2),p.max(0).round(2))
    im=np.dstack([np.interp(P[...,1],[0,1.6],[0,255]),(P[...,2]*8%1)*255,np.abs(P[...,0])*300])*K[...,None];cv2.imwrite('/tmp/art/z.png',im);np.savez('z.npz',P=P,K=K)
