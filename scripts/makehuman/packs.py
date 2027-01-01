"""Hair and beards as they come in MakeHuman's packs, tied to each man the way their .mhclo says"""
from common import *
from PIL import Image
A_=os.environ.get('MHPACKS','/home/claude/mhassets/');H_=A_+'makehuman_system_assets_cc0/hair/'
# name, folder, file, picture, licence
L=[('short01',H_+'short01/','short01','short01_diffuse.png','CC0'),('short02',H_+'short02/','short02','short02_diffuse.png','CC0'),('short03',H_+'short03/','short03','short03_diffuse.png','CC0'),('short04',H_+'short04/','short04','short04_diffuse.png','CC0'),('afro01',H_+'afro01/','afro01','afro_diffuse.png','CC0'),
('fullbeard',A_+'bodyparts06_cc-by/clothes/grinsegold_full_beard/','grinsegold_full_beard:full_beard','Full_beard_black_diff.png','CC-BY grinsegold'),('moustache',A_+'bodyparts06_cc-by/clothes/grinsegold_moustache/','grinsegold_moustache:moustache','Moustache_black_diff.png','CC-BY grinsegold'),
('sigmund',A_+'bodyparts05_cc0/clothes/grinsegold_beard_sigmund_wip/','grinsegold_beard_sigmund_wip:beard_sigmund','Material_Diffuse_Color1_d.png','CC0 grinsegold'),('viking',A_+'bodyparts05_cc0/clothes/rehmanpolanski_beard_viking/','rehmanpolanski_beard_viking:beardviking','BeardViking.png','CC0 RehmanPolanski')]
def wear(X,o,NB,worn,corners,tris,normals):
    for nm,d,f,t,_ in L:
        Q,U,F=worn(X,d,f);j,a,b=corners(F[:,:,0],F[:,:,1]);w=np.zeros((len(a),len(NB)));w[:,NB.index('mixamorig:Head')]=1;o.add('hp_'+nm,Q[a],normals(Q,F[:,:,0])[a],U[b]*[1,-1]+[0,1],9,w,tris(j))
        p=W_+f'mh_pk_{nm}.webp'
        if not os.path.exists(p):
            im=Image.open(d+t).convert('RGBA');im=im.resize((1024,1024),Image.LANCZOS) if im.size[0]>1024 else im;im.save(p,quality=90,method=5,exact=True)
