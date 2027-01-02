"""How they sit, talk and wait at the training ground: from Microsoft Rocketbox (MIT). Runs beside the script that took the first recordings (clips.py, not in the repo): python3 moves.py <folder with clips.py>"""
import sys,os,json,glob,numpy as np
os.chdir(sys.argv[1]);sys.path.insert(0,'.');import clips as K
from scipy.spatial.transform import Rotation as Ro
#       recording, from, to, pictures a second, goes round
L=dict(sit=('sit_chair_idle_relaxed_01',0,9,8,1),sitb=('sit_chair_idle_nervous_01',0,9,8,1),sitl=('sit_chair_idle_look_around',0,8.4,9,1),sitt=('sit_chair_gestic_thoughtful',0,9,9,1),
 talk=('gestic_talk_neutral_02',0,9,11,1),talkr=('gestic_talk_relaxed_01',0,9,11,1),talke=('gestic_talk_excited_01',0,8,11,1),listen=('gestic_listen_neutral_01',0,8,8,1),nod=('gestic_listen_accept_01',0,3.6,12,0),
 sdown=('sit_down_chair_01',0,9,14,0),sup=('sit_stand_up_chair_01',0,9,14,0),sshrug=('sit_chair_gestic_shrug_01',0,5,12,0),sface=('sit_chair_idle_touch_face',0,7,10,0),
 tsit=('sit_table_idle_neutral_01',0,9,8,1),tthink=('sit_table_gestic_thoughtful',0,9,9,1),tshrug=('sit_table_gestic_shrug_01',0,5,12,0),tlook=('sit_table_idle_look_around',0,8.4,9,1),
 drink=('drink_idle',0,9,8,1),sip=('drink_drinking',0,6,12,0),claph=('claphands_01',0,5,12,1),cheer=('cheer_02',0,4,13,0),
 laugh=('gestic_laugh_low',0,5,12,0),phone=('cell_phone_textmessage',0,9,8,1),stretch=('idle_stretch_arms_01',0,6.6,10,0),cross=('idle_angry_01',0,9,8,1),wait=('idle_waiting_01',0,9,8,1))
c={};out=[];o=0
for k,(f,a,b,fps,loop) in L.items():
    sit=f.startswith('sit');n0=len(K.anim(sorted(glob.glob(K.R+f'Animations/*/m_{f}.max.fbx'))[0])[0][next(iter(K.anim(sorted(glob.glob(K.R+f'Animations/*/m_{f}.max.fbx'))[0])[0]))]) if 0 else K.anim(sorted(glob.glob(K.R+f'Animations/*/m_{f}.max.fbx'))[0])[1];b=min(b,(n0-1)/30);D,pe=K.take('m_'+f,a,b,fps,0 if sit else 3.);m=len(D)
    # the hips stay where the seat is: those who sit down end there, those who get up begin there
    if k=='sdown':pe[:,[0,2]]-=pe[-1,[0,2]]
    elif k=='sup':pe[:,[0,2]]-=pe[0,[0,2]]
    elif sit:pe[:,[0,2]]-=pe[:,[0,2]].mean(0)
    if loop:
        q=int(fps*1.1);w=(np.arange(q)+1)/(q+1);w=w*w*(3-2*w);R0=Ro.from_matrix(D[0])
        for i in range(q):
            e=m-q+i;r=(R0*Ro.from_matrix(D[e]).inv()).as_rotvec();D[e]=(Ro.from_rotvec(r*w[i])*Ro.from_matrix(D[e])).as_matrix();pe[e]=pe[e]*(1-w[i])+pe[0]*w[i]
    x=Ro.from_matrix(D.reshape(-1,3,3)).as_quat().reshape(m,-1,4)
    for i in range(1,m):x[i][(x[i]*x[i-1]).sum(1)<0]*=-1
    r=np.concatenate([np.round(x*32767).reshape(m,-1),np.round(pe/2*32767),np.zeros((m,1))],1).clip(-32767,32767).astype('<i2');c[k]=dict(o=o,n=m,T=round((m if loop else m-1)/fps,3),l=loop);o+=r.size;out.append(r.ravel());print(k,m,round(m/fps,1),'hips',pe[0].round(2),pe[-1].round(2))
np.savez('/tmp/gr/clips.npz',d=np.concatenate(out),c=json.dumps(c))
