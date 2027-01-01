"""MakeHuman's picture of the eye with the iris as large as it is on people: in the base mesh the ball is wide and the lids narrow, so the iris that came with it fills them"""
from common import *
from PIL import Image
from scipy.ndimage import map_coordinates
IR=.295
def make():
    im=Image.open('/home/claude/makehumancommunity/makehuman/makehuman/data/eyes/materials/brown_eye.png').convert('RGB');a=np.asarray(im).astype(float);h,w=a.shape[:2];y,x=np.mgrid[0:h,0:w].astype(float);sx,sy=x.copy(),y.copy()
    for cx,cy in((.2905,.7095),(.7055,.2965)):
        cx,cy=cx*w,cy*h;r=np.hypot(x-cx,y-cy)/(.285*w);g=np.where(r<IR,r*(.40/IR),.40+(r-IR)*(.75-.40)/(.75-IR));k=np.where((r<.75)&(r>1e-6),g/np.maximum(r,1e-6),1.);m=r<.75;sx[m]=cx+(x-cx)[m]*k[m];sy[m]=cy+(y-cy)[m]*k[m]
    Image.fromarray(np.stack([map_coordinates(a[...,i],[sy,sx],order=1,mode='nearest') for i in range(3)],-1).round().astype('u1')).save(W_+'mh_eye.webp',quality=93)
make()
