# The beard, strand by strand: public/models/men/strands.webp, 1024 x 1536, one grey picture, all drawn here.
# Upper half: how light every hair is where beard is thick. A hair lies over the ones that grow below it, is dark at the root and a little paler at the tip.
# Lower half: how dense a full beard and a moustache are. Laid over the same part of the chart as beard.webp (x .25-.75, y .26-.635).
import numpy as np,sys
from PIL import Image,ImageDraw,ImageFilter
from scipy.ndimage import gaussian_filter,zoom
K=2;W,H=1024,768;r=np.random.default_rng(7)
low=lambda n,s:(lambda a:(a-a.mean())/a.std())(gaussian_filter(r.standard_normal((H//4,W//4)),s,mode='reflect'))
bend,clump,fine,lock=low(0,11),low(0,2.0),low(0,1.1),low(0,1.0)
def way(x,y):
 dx=x-512;s=np.sign(dx) or 1;a=abs(dx)
 if a<185 and y<335:v=(s*min(1,a/45)*1.15,.62+a/185*.9)       # moustache: out from the middle, then down past the mouth
 elif a<150:v=(-dx/520,1)                                      # chin
 elif y<520:v=(-s*.20,1)                                       # cheek and jaw
 else:v=(-s*.55*min(1,(y-520)/90),1)                            # under the jaw
 if a<150 and y>=335:v=(v[0]+s*min(1,a/150)*.25,1)
 return np.arctan2(v[1],v[0])
im=Image.new('L',(W*K,H*K),46);d=ImageDraw.Draw(im)
n=78000;X=r.uniform(90,934,n);Y=r.uniform(-10,690,n);o=np.argsort(-Y+r.normal(0,9,n))
for x,y in zip(X[o],Y[o]):
 j,i=min(H//4-1,max(0,int(y)//4)),int(x)//4
 tach=abs(x-512)<185 and y<335
 a=way(x,y)+bend[j,i]*.17+fine[j,i]*.10+r.normal(0,.13);l=r.uniform(15,34)*(.85 if tach else 1);c=r.normal(0,.20)+(bend[j,i]*.05)
 t=128+clump[j,i]*16+lock[j,i]*20+r.normal(0,30)+(26 if r.random()<.10 else 0);w=r.uniform(1.1,2.7)*K/1.3
 p=(x*K,y*K);S=6
 for k in range(S):
  u=(k+.5)/S;q=(p[0]+np.cos(a+c*u)*l*K/S,p[1]+np.sin(a+c*u)*l*K/S)
  d.line([p,q],fill=int(np.clip(t*(.50+.62*min(1,u*1.9)-.10*u),14,250)),width=max(1,round(w*(1.1-.55*u))));p=q
hair=np.asarray(im.resize((W,H),Image.LANCZOS),float)
m=Image.new('L',(W*K,H*K),0);d=ImageDraw.Draw(m);both=lambda P,f:[d.polygon([((512+s*a)*K,b*K) for a,b in P],fill=f) for s in(1,-1)]
both([(-2,222),(34,213),(76,222),(114,250),(142,292),(150,335),(215,318),(282,272),(330,200),(342,120),(346,22),(392,22),(394,300),(388,450),(335,545),(240,600),(120,628),(-2,636)],255)
both([(-2,268),(34,262),(66,274),(100,297),(108,306),(92,318),(60,330),(-2,337)],0)           # the lips
d2=Image.new('L',m.size,0);e=ImageDraw.Draw(d2)
for s in(1,-1):e.ellipse([(512+s*60-44)*K,(354-23)*K,(512+s*60+44)*K,(354+23)*K],fill=150)   # bare on either side of the tuft under the lip
den=np.asarray(m,float)*(1-np.asarray(d2.filter(ImageFilter.GaussianBlur(7*K)),float)/255)
y,x=np.mgrid[0:H*K,0:W*K]/K
# hair never ends along a line: wide and uneven towards the cheek and the neck, tighter round the lips
near=np.exp(-((np.abs(x-512)/150)**4+((y-290)/75)**4));den=gaussian_filter(den,7.5*K)*near+gaussian_filter(den,17*K)*(1-near)
up=lambda a:zoom(a,4*K,order=1);den=(den+(up(clump)*16+up(bend)*17)*(1-.45*near)*np.sin(np.pi*den/255)).clip(0,255)
side=np.clip((np.abs(x-512)-300)/30,0,1);den*=1-side*(1-np.clip((y-15)/190,0,1))*.62;den*=1-.30*np.clip((y-560)/70,0,1)
den=np.asarray(Image.fromarray(den.clip(0,255).astype('uint8')).resize((W,H),Image.LANCZOS),float)
Image.fromarray(np.vstack([hair,den]).clip(0,255).astype('uint8')).convert('RGB').save(sys.argv[1],quality=72,method=6)
