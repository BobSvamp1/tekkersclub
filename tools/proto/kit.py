from zone import *
from PIL import ImageDraw,ImageFont
from scipy.ndimage import gaussian_filter as gf
import glob,io,base64
S='/home/claude/heads/proto/site/';Z=2048
try:
    from fontTools.ttLib import TTFont
    f=TTFont('/home/claude/nyui/bigshoulders.woff');f.flavor=None;f.save('/tmp/bs.ttf')
except Exception as e:print('font',e)
FT=lambda s:ImageFont.truetype('/tmp/bs.ttf',s)
A=R+'Avatars/Professions/Sports_Male_02/'
m,P,K=zones(A+'Export/Sports_Male_02_facial.fbx',None);n,l,st,c=cv2.connectedComponentsWithStats(K)
idx={k:[i for i in range(1,n) if any(abs(st[i,0]-x)<3 and abs(st[i,1]-y)<3 for x,y in v)] for k,v in dict(shorts=[(9,1),(745,1),(302,23),(704,23)],torso=[(367,113)],sleeve=[(619,310),(271,312),(333,83),(674,85)],sock=[(8,340),(762,340)],skin=[(9,212),(745,212),(11,633),(755,633)]).items()};print({k:len(v) for k,v in idx.items()})
def grow(L,r=9):
    a=np.isin(l,L).astype(np.uint8);oth=((l>0)&~np.isin(l,L)).astype(np.uint8);g=cv2.dilate(a,np.ones((r,r)));return cv2.resize((g&(1-oth)),(Z,Z),interpolation=cv2.INTER_NEAREST)>0
MS={k:grow(v) for k,v in idx.items()};from scipy.ndimage import distance_transform_edt as edt
PI=P[tuple(edt(K==0,return_distances=False,return_indices=True))];Y=cv2.resize(PI[...,1],(Z,Z));X=cv2.resize(PI[...,0],(Z,Z))
NM=np.asarray(Image.open(A+'Textures/m301_body_normal.tga').convert('RGB')).astype(np.float32)/127.5-1
div=np.gradient(gf(NM[...,0],2),axis=1)-np.gradient(gf(NM[...,1],2),axis=0)
base=np.asarray(Image.open(A+'Textures/m301_body_color.tga').convert('RGB')).astype(np.float32)/255
lin=lambda c:(np.array([int(c[i:i+2],16) for i in(1,3,5)])/255.)
def fold(sign=1):
    d=sum(gf(div,s)*s for s in(3,7,14));return np.clip(1+sign*d*.50,.74,1.07)
F=fold(FS:=1)
def kit(name,shirt,shorts,sock,trim,num,back,skinrgb,pat=None,crest='LJU'):
    k=MS['skin'];o=base.copy();col=lambda c:lin(c)[None,None]
    cloth=np.zeros((Z,Z,3),np.float32);T=MS['torso']|MS['sleeve'];cloth[T]=lin(shirt);cloth[MS['shorts']]=lin(shorts);cloth[MS['sock']]=lin(sock)
    if pat:w=np.abs(((X*1000/52)%2)-1)<.5;cloth[MS['torso']&w]=lin(pat)
    # trims: collar, sleeve ends, sock tops
    big=cv2.resize(K,(Z,Z),interpolation=cv2.INTER_NEAREST);hole=np.zeros((Z,Z),np.uint8);hole[900:1060,900:1140]=1-big[900:1060,900:1140];d=cv2.distanceTransform(1-hole,cv2.DIST_L2,5);cloth[(d<20)&MS['torso']]=lin(trim)
    s=(np.abs(X)-.2)*.75+(1.44-Y)*.66
    cloth[MS['sleeve']&(s>np.percentile(s[MS['sleeve']&(K.repeat(2,0).repeat(2,1)>0)],93))]=lin(trim)
    cloth[MS['sock']&(Y>.405)]=lin(trim);cloth[MS['sock']&(Y<.385)&(Y>.372)]=lin(trim)
    im=Image.fromarray((cloth*255).astype(np.uint8));D=ImageDraw.Draw(im);lum=lin(shirt)@[.3,.6,.1];ink=(16,20,34) if lum>.45 else (245,246,250)
    D.text((1023,1425),'TEKKERS',font=FT(108),fill=ink,anchor='mm')
    x,y=1118,1235;D.polygon([(x-34,y-40),(x+34,y-40),(x+32,y+12),(x,y+44),(x-32,y+12)],fill=tuple((lin(trim)*255).astype(int)),outline=ink,width=4);D.text((x,y-6),crest,font=FT(34),fill=(20,24,40) if lin(trim)@[.3,.6,.1]>.5 else (250,250,250),anchor='mm')
    D.polygon([(912,1255),(930,1215),(946,1215),(928,1255)],fill=ink);D.polygon([(940,1255),(958,1215),(974,1215),(956,1255)],fill=ink)
    b=Image.new('RGBA',(560,520));E=ImageDraw.Draw(b);E.text((280,50),back,font=FT(76),fill=ink+(255,),anchor='mm');E.text((280,270),str(num),font=FT(330),fill=ink+(255,),anchor='mm');b=b.rotate(180);im.paste(b,(743,390),b)
    sh=Image.new('RGBA',(120,90));ImageDraw.Draw(sh).text((60,45),str(num),font=FT(84),fill=(ink if lin(shorts)@[.3,.6,.1]>.45 else (245,246,250))+(255,),anchor='mm');im.paste(sh,(300,300),sh)
    c=np.asarray(im).astype(np.float32)/255;c=c*F[...,None];cl=T|MS['shorts']|MS['sock'];o[cl]=np.clip(c[cl]*.93,0,1);gap=(big==0)&(np.arange(Z)[:,None]<1700)&~cl&~k;o[gap]=lin(shirt)*.42
    ref=np.median(o[k&(Y>1.0)],0);o[k]=np.clip(o[k]*(np.array(skinrgb)/ref),0,1)
    boot=~cl&~k&(Y<.2);g=o[boot].mean(1,keepdims=True);o[boot]=g
    left=(big>0)&~cl&~k&(Y>.9)|(np.asarray(gap));o[left]=np.array(skinrgb)*.80
    Image.fromarray((o*255+.5).astype(np.uint8)).save(S+name+'_body.webp',quality=84,method=6)
MEN=dict(a=('Professions/Sports_Male_02','HOGSNES',9,('#e8762c','#f2f3f5','#e8762c','#f2f3f5',None)),c=('Adults/Male_Adult_16','LINDQVIST',6,('#e8762c','#f2f3f5','#e8762c','#f2f3f5',None)),d=('Adults/Male_Adult_12','OKORO',11,('#e8762c','#f2f3f5','#e8762c','#f2f3f5',None)),e=('Professions/Sports_Male_04','MORETTI',10,('#1f4fa8','#f2f3f5','#1f4fa8','#ffd23d',None)),b=('Professions/Sports_Male_03','DUARTE',7,('#1f4fa8','#f2f3f5','#1f4fa8','#ffd23d',None)),f=('Adults/Male_Adult_10','SATO',8,('#1f4fa8','#f2f3f5','#1f4fa8','#ffd23d',None)))
if __name__=='__main__':
    import pack,shutil
    for k,(d,nm_,no,kt) in MEN.items():
        D=R+'Avatars/'+d+'/';h=glob.glob(D+'Export/*facial.fbx')[0];hc=glob.glob(D+'Textures/*head_color.tga')[0];im=np.asarray(Image.open(hc).convert('RGB')).astype(float)/255;z=im.shape[0];neck=np.median(im[int(z*.42):int(z*.55),int(z*.40):int(z*.60)].reshape(-1,3),0)
        op=glob.glob(D+'Textures/*opac*color.tga');T={'head':(hc,2048 if k in'a' else 1024,86),'headn':(hc.replace('_color','_normal'),1024,88)}
        if op:o_=Image.open(op[0]);print(k,o_.mode,o_.size);o_.save(S+k+'_opac.webp',quality=88,method=6)
        pack.CAP=k in'df';pack.pack(k,A+'Export/Sports_Male_02_facial.fbx',T,head=h);kit(k,*kt[:4],no,nm_,neck,kt[4],'LJU' if k in'acd' else 'EKH')
    Image.open(A+'Textures/m301_body_normal.tga').resize((1024,1024),Image.LANCZOS).save(S+'bodyn.webp',quality=90,method=6)

    # the people behind the boards come from the same family of models
    pack.CAP=0
    for j,x in enumerate(['01','04','05','06','08','11','13','20']):
        D=R+'Avatars/Adults/Male_Adult_'+x+'/';t=lambda q:glob.glob(D+'Textures/*'+q)[0];o=glob.glob(D+'Textures/*opac*color.tga')
        pack.pack('s%d'%j,glob.glob(D+'Export/*facial.fbx')[0],{'body':(t('body_color.tga'),512,80),'head':(t('head_color.tga'),256,80)})
        if o:Image.open(o[0]).resize((256,256)).save(S+'s%d_opac.webp'%j,quality=80)
