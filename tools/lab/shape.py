# How a side moves as one, ours beside real matches: python3 tools/lab/shape.py /tmp/ours.json
# The real ones are Metrica Sports' open sample data (github.com/metrica-sports/sample-data), used here only to measure against.
# Do not commit the data and do not put it in the game: DATA=<folder with the files from its data folder>.
import numpy as np,json,sys,warnings,os,pickle
warnings.filterwarnings('ignore')
D=os.environ.get('DATA','/tmp/metrica/')
def csv(g,t):
    a=np.genfromtxt(f'{D}Sample_Game_{g}_RawTrackingData_{t}_Team.csv',delimiter=',',skip_header=3);return a
def real():
    f=D+'real.pkl'
    if os.path.exists(f):return pickle.load(open(f,'rb'))
    R=[]
    for g in(1,2):
        h,a=csv(g,'Home'),csv(g,'Away');per=h[:,0];ball=h[:,-2:]
        for p in(1,2):
            m=np.where(per==p)[0][::5];R.append(mk(h[m,3:-2],a[m,3:-2],ball[m]))
    X=[]
    for l in open(D+'Sample_Game_3_tracking.txt'):
        q=l.rstrip().split(':');X.append((int(q[0]),q[1],q[2]))
    fr=np.array([x[0] for x in X]);P=np.array([[float(v) for s in x[1].split(';') for v in s.split(',')] for x in X[::5]]);B=np.array([[float(v) for v in x[2].split(',')] for x in X[::5]])
    n=len(P)//2
    R.append(mk(P[:n,:22],P[:n,22:44],B[:n]));R.append(mk(P[n:,:22],P[n:,22:44],B[n:]))
    pickle.dump(R,open(f,'wb'));return R
def mk(A,B,ball):
    f=lambda Q:np.stack([Q[:,1::2]*68,Q[:,0::2]*105],-1) # x across, y along
    A,B=f(A),f(B);b=np.stack([ball[:,1]*68,ball[:,0]*105],-1);S=[]
    for Q in(A,B):
        m=np.nanmean(Q[...,1],0);cnt=np.isfinite(Q[...,0]).mean(0);gk=max(np.where(cnt>.3)[0],key=lambda i:abs(m[i]-52.5));S.append((gk,m[gk]<52.5))
    return dict(T=[A,B],gk=[S[0][0],S[1][0]],low=[S[0][1],S[1][1]],ball=b,live=np.isfinite(b[:,0]))
def ours(f):
    R=[]
    for g in json.load(open(f)):
        F=np.array([[np.nan if v is None else v for v in r] for r in g['F']],float);P=F[:,5:].reshape(len(F),-1,2);s=np.array([p['s'] for p in g['P']]);sl=np.array([p['sl'] for p in g['P']])
        b=F[:,2:4].copy();lv=F[:,1]>0;b[~lv]=np.nan
        T=[P[:,s==k] for k in(0,1)];gk=[int(np.where(sl[s==k]==0)[0][0]) for k in(0,1)];low=[np.nanmean(T[k][:,gk[k],1])<52.5 for k in(0,1)]
        R.append(dict(T=T,gk=gk,low=low,ball=b,live=lv,PS=g['PS']))
    return R
def an(R):
    M={};add=lambda k,v:M.setdefault(k,[]).append(np.asarray(v,float).ravel())
    dt=.2
    for r in R:
        b=r['ball'];n=len(b);d=[np.linalg.norm(T-b[:,None],axis=-1) for T in r['T']];mn=np.stack([np.nanmin(np.where(np.isfinite(x),x,99),1) for x in d],1)
        own=np.full(n,-1);cur=-1
        for i in range(n):
            if not r['live'][i]:cur=-1
            elif mn[i].min()<1.6 and abs(mn[i,0]-mn[i,1])>.25:cur=int(mn[i,1]<mn[i,0])
            own[i]=cur
        for a in(0,1):
            A,B=r['T'][a],r['T'][1-a]
            # attacking team goes towards y=105
            fl=not r['low'][a];Y=lambda Q:105-Q if fl else Q
            I=np.where(own==a)[0]
            if len(I)<20:continue
            oa=[i for i in range(A.shape[1]) if i!=r['gk'][a]];ob=[i for i in range(B.shape[1]) if i!=r['gk'][1-a]]
            Ax,Ay=A[I][:,oa,0],Y(A[I][:,oa,1]);Bx,By=B[I][:,ob,0],Y(B[I][:,ob,1]);bx,by=b[I,0],Y(b[I,1])
            sA=np.sort(Ay,1);sB=np.sort(105-By,1) # nan last
            z=[('egen tredjedel',by<35),('mitten',(by>=35)&(by<70)),('sista tredjedelen',by>=70)]
            for nm,q in z:
                if q.sum()<5:continue
                add('LAG MED BOLL längd | '+nm,(np.nanmax(Ay,1)-np.nanmin(Ay,1))[q]);add('LAG MED BOLL bredd | '+nm,(np.nanmax(Ax,1)-np.nanmin(Ax,1))[q])
                add('FÖRSVAR längd | '+nm,(np.nanmax(By,1)-np.nanmin(By,1))[q]);add('FÖRSVAR bredd | '+nm,(np.nanmax(Bx,1)-np.nanmin(Bx,1))[q])
                add('FÖRSVAR backlinjens höjd | '+nm,np.mean(sB[:,:4],1)[q]);add('FÖRSVAR back till mittfält | '+nm,(np.mean(sB[:,4:8],1)-np.mean(sB[:,:4],1))[q])
                add('FÖRSVAR bakom bollen (antal) | '+nm,np.sum(By>by[:,None],1)[q])
                add('ANFALL framför bollen (antal) | '+nm,np.sum(Ay>by[:,None]+1,1)[q])
                add('ANFALL sista backen till sista anfallaren | '+nm,(np.nanmax(Ay,1)-np.nanmin(Ay,1))[q]) if 0 else 0
                dB=np.linalg.norm(np.stack([Bx-bx[:,None],By-by[:,None]],-1),axis=-1);sD=np.sort(dB,1)
                add('PRESS närmaste försvarare | '+nm,sD[:,0][q]);add('PRESS tredje närmaste | '+nm,sD[:,2][q]);add('PRESS inom 10 m (antal) | '+nm,np.sum(dB<10,1)[q])
                dA=np.sort(np.linalg.norm(np.stack([Ax-bx[:,None],Ay-by[:,None]],-1),axis=-1),1);add('STÖD medspelare inom 15 m | '+nm,np.sum((dA<15),1)[q]-1)
                w=np.abs(bx-34)>14;far=np.where(bx<34,68-np.nanmax(Ax,1),np.nanmin(Ax,1));qq=q&w
                if qq.sum()>4:add('BREDD bortre kantens avstånd till linjen | '+nm,far[qq])
                # defender per attacker: distance of every attacker to his nearest defender
                dd=np.linalg.norm(np.stack([Ax[:,:,None]-Bx[:,None],Ay[:,:,None]-By[:,None]],-1),axis=-1);add('MARKERING anfallare till närmaste försvarare | '+nm,np.nanmin(dd,2)[q])
                add('AVSTÅND till närmaste medspelare, försvar | '+nm,near(Bx,By)[q]);add('AVSTÅND till närmaste medspelare, anfall | '+nm,near(Ax,Ay)[q])
            # the block moves with the ball
            cB=np.nanmean(Bx,1);cA=np.nanmean(Ax,1)
            add('FLYTT i sidled, försvar (m per m boll)',[np.polyfit(bx,cB,1)[0]]);add('FLYTT i sidled, anfall (m per m boll)',[np.polyfit(bx,cA,1)[0]])
            add('FLYTT framåt, försvar (m per m boll)',[np.polyfit(by,np.nanmean(By,1),1)[0]]);add('FLYTT framåt, anfall (m per m boll)',[np.polyfit(by,np.nanmean(Ay,1),1)[0]])
            # speeds
            for lab,T,o in(('anfall',A,oa),('försvar',B,ob)):
                v=np.full(T.shape[:2],np.nan);v[2:-2]=np.linalg.norm(T[4:]-T[:-4],axis=-1)/(4*dt);v=v[I][:,o].ravel();v=v[np.isfinite(v)&(v<11)]
                for k,l,h in(('står <0,7',0,.7),('går 0,7–2',.7,2),('joggar 2–4',2,4),('springer 4–5,5',4,5.5),('hårt 5,5–7',5.5,7),('sprint >7',7,99)):add(f'FART {lab}: {k} (%)',100*((v>=l)&(v<h)))
                V=np.full(T.shape,np.nan);V[2:-2]=(T[4:]-T[:-4])/(4*dt);U=V[I][:,o];c=np.nanmean(U,1);sp=np.nanmean(np.linalg.norm(U,axis=-1),1);q=sp>1.2;add(f'ENHET hur lika laget rör sig, {lab} (0–1)',(np.linalg.norm(c,axis=-1)/sp)[q])
            # lag of the defence behind the ball sideways
            f=b[:,0];g=np.nanmean(B[:,ob,0],1);df=np.r_[np.diff(f),0];dg=np.r_[np.diff(g),0];ok=own==a;best=[]
            for L in range(0,20):
                m=ok&np.r_[ok[L:],np.zeros(L,bool)]&np.isfinite(df)&np.isfinite(np.r_[dg[L:],np.full(L,np.nan)]);x,y=df[m],np.r_[dg[L:],np.zeros(L)][m];y=y;best.append(np.corrcoef(x,y)[0,1])
            add('FLYTT i sidled, försvarets fördröjning (s)',[np.argmax(best)*dt])
        # possessions
        c=0
        for i in range(1,n):
            if own[i]>=0 and own[i]==own[i-1]:c+=1
            else:
                if c>2:add('BOLLINNEHAV längd (s)',[c*dt])
                c=0
    return {k:np.concatenate(v) for k,v in M.items()}
def near(X,Y):
    d=np.linalg.norm(np.stack([X[:,:,None]-X[:,None],Y[:,:,None]-Y[:,None]],-1),axis=-1);d[d==0]=np.nan;return np.nanmin(d,2)
if __name__=='__main__':
    a=an(real());bs=[an(ours(f)) for f in sys.argv[1:]]
    print('%-62s %7s %6s'%('','riktig','±')+' '.join('%8s'%os.path.basename(f)[:8] for f in sys.argv[1:]))
    for k in a:print('%-62s %7.2f %6.1f'%(k,np.nanmean(a[k]),np.nanstd(a[k]))+' '.join('%8.2f'%np.nanmean(x.get(k,[np.nan])) for x in bs))
