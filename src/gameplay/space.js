/* ---------- where there is room ---------- */
/* the map of who gets where first (src/match/ai/SpaceMap), a new one five times a second */
function e2Map(E){const m=E.map;if(m&&E.t>=m.t&&E.t-m.t<.2)return m.T;const L=[];for(const p of M.pl)if(!p.gone&&p.slot)L.push({side:p.side,x:p.e.x,y:p.e.y,vx:p.e.vx,vy:p.e.vy,v:(5.2+e2At(p).pac/100*4.8)*E2SPD*(e2Locked(p)?.4:.85)});E.map={t:E.t,T:spaceMap(L,m&&m.T)};return E.map.T}
/* how long the other side needs to get there: under half a second is occupied, over one is open */
const e2Open=(E,s,x,y)=>mapAt(e2Map(E)[1-s],x,y);
/* those who have nothing else to do do not stand on their spot in the formation behind somebody's back: they look for the hole near it. Between the lines, in front of the ball, on the
   side where nobody is. The one who reads the game well finds the better place and goes further for it. He stays there a while: people do not twitch from square to square */
function e2Pockets(E,c,O,T){const s=c.side,dir=e2dir(s),X=c.e.x,Y=c.e.y,ly=e2gy(s)-dir*(e2OffLine(E,s)+1.2),L=[];if(E.dead||(M.tc[s]||{}).s==='long'&&e2Break(E,s))return;
 for(const p of T){const e=p.e,q=e.pk;if(q&&(e.role2||E.t>q.t+1.5||E.t<q.t||q.s!==E.possT))e.pk=null}
 for(const p of T)if(p.e.pk)L.push(p.e.pk);
 for(const p of T){const e=p.e,sp=FORM[p.f][p.slot].p;if(e.role2||e2Outlet(E,p,(M.tc[s]||{}).s)||e.role==='DEF'||sp==='CDM')continue;
  if(!e.pk){const rd=e2Read(p),rad=6+6*rd,hx=e.tx,hy=e.ty,wide=/^[LR][WM]$/.test(sp),far=(hx-34)*(X-34)<0&&Math.abs(hx-34)>12,A=e2Map(E)[1-s];let b=null,bs=-9;
   const i0=Math.max(0,Math.floor((hx-rad)*3/17)),i1=Math.min(11,Math.floor((hx+rad)*3/17)),j0=Math.max(0,Math.floor((hy-rad)*6/35)),j1=Math.min(17,Math.floor((hy+rad)*6/35));
   for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const x=(i+.5)*17/3,y0=(j+.5)*35/6,y=(y0-ly)*dir>0?ly:y0,dh=e2h(x-hx,y-hy);if(dh>rad+2||x<4||x>64)continue;const up=(y-Y)*dir,d=e2h(x-X,y-Y);if(d<7)continue;
    let sc=1.1*Math.min(1.5,A[j*12+i])+5*e2V(s,x,y)-.055*dh-.03*e2h(x-e.x,y-e.y)+(up>4&&up<26?.35:up<0?-.3:0)+(d<30?.12*e2cl(e2Clear(O,X,Y,x,y),-1.5,2):0);
    /* the wide man on the side where the ball is not comes in: nobody will find him out by the line */if(wide)sc+=far?-.09*Math.max(0,Math.abs(x-34)-13):-.03*Math.max(0,20-Math.abs(x-34));
    for(const l of L){const g=e2h(l.x-x,l.y-y);if(g<11)sc-=(11-g)*.14}for(const q of T)if(q!==p&&!q.e.pk){const g=e2h(q.e.tx-x,q.e.ty-y);if(g<8)sc-=(8-g)*.1}
    if(T.me){const g=e2h(T.me.e.x-x,T.me.e.y-y);if(g<11)sc-=(11-g)*.16}
    sc+=(1-rd)*(e2rn()-.5)*.5;if(sc>bs){bs=sc;b=[x,y]}}
   if(!b)continue;e.pk={x:b[0]+(hx-b[0])*.2,y:b[1]+(hy-b[1])*.2,t:E.t-e2rn()*.4,s:E.possT};L.push(e.pk)}
  e.tx=e.pk.x;e.ty=(e.pk.y-ly)*dir>0?ly:e.pk.y;const g=e2h(e.tx-e.x,e.ty-e.y);e.run=g>9?1:0;e.jog=1-e.run;e.eco=e.run}}
/* the other way round: the one of them who has most room where it hurts gets somebody near him. Everybody shifts a little that way, a good side sooner and more */
function e2Holes(E,o,D){const ds=1-o.side,gy=e2oy(ds),lv=Math.min(1,e2Hard(ds)||.55*e2TQ(ds));if(E.dead)return;const G=[];for(const m of e2Team(o.side)){if(m===o||!m.slot||m.gone)continue;const g=e2h(m.e.x-34,m.e.y-gy);if(g>48)continue;let n=99;for(const p of D){const v=e2h(p.e.x-m.e.x,p.e.y-m.e.y);if(v<n)n=v}if(n<5)continue;G.push([e2V(o.side,m.e.x,m.e.y)*Math.min(3,(n-3)/4),m])}
 G.sort((a,b)=>b[0]-a[0]);const used=new Set();for(const[,m]of G.slice(0,1+Math.round(2*lv))){const mx=34-m.e.x,my=gy-m.e.y,ml=e2h(mx,my)||1,x=m.e.x+mx/ml*3.2,y=m.e.y+my/ml*3.2;let d=null,bd=17;for(const p of D){if(p.e.role2||used.has(p)||p.e.role==='ATT')continue;const v=e2h(p.e.tx-x,p.e.ty-y);if(v<bd){bd=v;d=p}}
  if(d){used.add(d);const w=(.3+.35*lv)*(d.e.role==='DEF'?.8:1);d.e.tx+=(x-d.e.tx)*w;d.e.ty+=(y-d.e.ty)*w}}}
