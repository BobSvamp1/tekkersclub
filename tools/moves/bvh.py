import numpy as np,os,glob
D='/home/claude/una-dinosauria/cmu-mocap/data/'
def rot(ax,a):
  c,s=np.cos(a),np.sin(a);o=np.ones_like(a);z=np.zeros_like(a)
  M={'X':[[o,z,z],[z,c,-s],[z,s,c]],'Y':[[c,z,s],[z,o,z],[-s,z,c]],'Z':[[c,-s,z],[s,c,z],[z,z,o]]}[ax];return np.stack([np.stack(r,-1) for r in M],-2)
def load(n):
  f=D+'%03d/%s.bvh'%(int(n.split('_')[0]),n);L=open(f).read().split('\n');J=[];st=[];i=0
  while not L[i].startswith('MOTION'):
    t=L[i].split()
    if t and t[0] in('ROOT','JOINT','End'):J.append(dict(n=t[1] if t[0]!='End' else st[-1]['n']+'_end',p=st[-1]['i'] if st else -1,i=len(J),ch=[]));cur=J[-1]
    elif t and t[0]=='{':st.append(cur)
    elif t and t[0]=='}':st.pop()
    elif t and t[0]=='OFFSET':cur['o']=np.array([float(x) for x in t[1:4]])
    elif t and t[0]=='CHANNELS':cur['ch']=t[2:]
    i+=1
  A=np.array([[float(x) for x in l.split()] for l in L[i+3:] if l.strip()]);P={};R={};k=0
  for j in J:
    pos=np.tile(j['o'],(len(A),1));r=np.tile(np.eye(3),(len(A),1,1))
    for c in j['ch']:
      v=A[:,k];k+=1
      if c.endswith('position'):pos[:,'XYZ'.index(c[0])]=v if c[0] in'XYZ' else 0
      else:r=r@rot(c[0],np.radians(v))
    if j['p']<0:P[j['n']]=pos;R[j['n']]=r
    else:q=J[j['p']]['n'];P[j['n']]=P[q]+np.einsum('tij,tj->ti',R[q],pos);R[j['n']]=R[q]@r
  s=.0564444 # inches/.45 -> metres
  leg=np.linalg.norm(P['LeftUpLeg'][0]-P['LeftLeg'][0])+np.linalg.norm(P['LeftLeg'][0]-P['LeftFoot'][0]);k=.89/leg # same leg as the game's players
  return{n:v*k for n,v in P.items()},R,k/s
def info(n):
  P,R,k=load(n);h=P['Hips'][1:];v=np.linalg.norm(np.diff(h[:,[0,2]],axis=0),axis=1)*120;w=np.convolve(v,np.ones(24)/24,'same');sm=len(v)
  print(n,'%.1fs'%(sm/120),'k%.2f'%k,'v med %.1f max %.1f'%(np.median(w),w.max()),'hip %.2f-%.2f'%(h[:,1].min(),h[:,1].max()))
if __name__=='__main__':
  for l in open('/tmp/want.txt'):info(l.strip().split('/')[-1][:-4])
