# hair colour from the card portraits: the typical tone of the hair, away from highlights and deep shadow
import json,numpy as np,colorsys
from PIL import Image
P='/home/claude/tekkersclub/public/portraits/hi/';tab=json.load(open('/tmp/fc/tab.json'));lm=json.load(open('/tmp/fc/lm.json'));out={}
print('lm',list(lm.items())[0],'hi',Image.open(P+'54.webp').size)
for k,t in tab.items():
  im=np.array(Image.open(P+f'{k}.webp').convert('RGBA').resize((400,400))).astype(float);q=np.array(lm[k][0]).reshape(5,2);e=(q[0]+q[1])/2;d=np.linalg.norm(q[1]-q[0]);m=(q[3] if len(q)>3 else e)
  y,x=np.mgrid[0:400,0:400];reg=(y<e[1]-d*1.05)&(y>e[1]-d*2.6)&(np.abs(x-e[0])<d*1.25)&(im[...,3]>250)
  px=im[reg][:,:3]
  sk=np.array([int(t[i:i+2],16) for i in(1,3,5)],float)
  if len(px)<150 or t[0]=='x':out[k]=t[7:13];continue
  # hair is what differs from skin; keep the middle of its brightness range
  L=px@[.3,.59,.11];ds=np.linalg.norm(px/np.maximum(L,8)[:,None]-sk/(sk@[.3,.59,.11]),axis=1)*60+np.abs(L-sk@[.3,.59,.11])*.8;hp=px[ds>np.quantile(ds,.35)];L=hp@[.3,.59,.11];lo,hi=np.quantile(L,[.35,.85]);c=np.median(hp[(L>=lo)&(L<=hi)],0);out[k]='%02x%02x%02x'%tuple(int(v) for v in c)
json.dump(out,open('hair.json','w'));print({k:(tab[k][7:],out[k]) for k in('404','15','33','16','4','111','205','43','54','526','60','70')})
