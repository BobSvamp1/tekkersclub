/* ---------- where you stand in the squad ---------- */
/* d.a: how old he is, 17 unless he chose. d.lv: the level of a club he chose himself. The older he is, the closer he is to the level of the club, and
   the less there is left to grow */
const AGE=[16,35];
function newMe(d){const r=rnd(d.sd??(Date.now()&0xfffffff)),age=cl(Math.round(d.a||17),...AGE),gr=cl((age-17)/8,0,1),T=(TYP[d.p]||TYP.ST)[d.ty||0],O=ORG[d.og||0][2],k=d.k||null,N0=(d.cn!=null&&C.na.find(N=>N.cn===d.cn))||curN(),L0=d.lv??lvN(N0,lastD(N0)),/* where the lowest league is a strong one, nobody of seventeen is at its level yet */o=(L0<=64?L0:64+(L0-64)*(.6+.4*gr))-4.2*(1-gr)-1.2*gr+Math.min(0,age-17)*.9+r()*1.8+(O.o||0),tall=k?(k.cm-180)/10:0,bm=k?cl(k.kg/(k.cm/100)**2-22.6,-3,4):0,add=[-1.6*tall-.6*bm,0,0,-1.1*tall-.3*bm,0,2.2*tall+1.1*bm],st=statLine(d.p,o,r).map((v,i)=>Math.round(cl(v+T[3][i]+(O.st?O.st[i]:0)+add[i]-(age>30&&i===0?(age-30)*1.2:0),15,Math.max(75,o+14))));
 const t0=cl(84+ga(r)*3.4+(O.t||0),79,96);
 const m={f:d.f,l:d.l,n:d.n,p:d.p,o,a:age,t:age<18?t0:o+Math.max(1,t0-o)*cl(1-(age-17)*.075,.05,1),fc:d.fc,st,num:d.num,ty:T[1],ps:[[T[0],0]],k0:0};m.k0=o-ovrOf(m.p,st);if(k)m.lk=k;return m}
