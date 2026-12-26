import sys,io,contextlib
from conv import *
import glob,cv2
B=['Pelvis','Spine','Spine1','Spine2','Neck','Head']
CH=[['Pelvis','Spine','Spine1','Spine2','Neck','Head'],['Pelvis','L Thigh','L Calf','L Foot','L Toe0'],['Pelvis','R Thigh','R Calf','R Foot','R Toe0'],['Spine2','L Clavicle','L UpperArm','L Forearm','L Hand','L Finger2'],['Spine2','R Clavicle','R UpperArm','R Forearm','R Hand','R Finger2']]
def fk(a,n):
    G={}
    def g(b):
        if b in G:return G[b]
        x=a[b];p=x['par']
        if p is None or p not in a:G[b]=(x['r'],x['t'])
        else:
            R0,t0=g(p);G[b]=(R0@x['r'],t0+np.einsum('nij,nj->ni',R0,x['t']))
        return G[b]
    for b in a:g(b)
    return G
if __name__=='__main__':
    rows=[]
    for f in sys.argv[2:]:
        f,*z=f.split(':');a,n=anim(glob.glob(R+f'Animations/*/{f}.max.fbx')[0]);G=fk(a,n);z=[float(x) for x in z];i0=int(z[0]*30) if z else 0;n0=n;n=int((z[1]-z[0])*30) if z else n;im=np.full((300,1900,3),30,np.uint8);k=min(12,max(4,n//12));cv2.putText(im,f'{f} {i0/30:.1f}+{n/30:.1f}s of {n0/30:.1f}',(4,14),0,.45,(255,255,255),1)
        for q in range(12):
            i=min(n0-1,i0+int(q*n/12));o=G['Bip01 Pelvis'][1][i]*[1,0,1]
            for v in(0,1):
                for c,ch in enumerate(CH):
                    P=[]
                    for b in ch:
                        p=G['Bip01 '+b][1][i]-o;x=p[0] if v==0 else p[2];P.append((int(75+q*155+(0 if v==0 else 70)+x*(68 if v==0 else 50)),int(285-p[1]*(125))))
                    cv2.polylines(im,[np.array(P)],0,[(200,200,200),(90,220,90),(90,90,255),(90,220,90),(90,90,255)][c] if v==0 else (120,100,60),2 if v==0 else 1,cv2.LINE_AA)
        rows.append(im)
    cv2.imwrite(sys.argv[1],np.concatenate(rows))
