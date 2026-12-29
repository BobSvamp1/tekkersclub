/* runs inside the match code */
window.labFeet=(p,st,O,dt)=>{/* one picture of one man: what his boots and limbs did since the last one */
 const F=st.F||(st.F={n:0,slide:0,stand:0,bad:0,low:0,pops:0,jerk:0,prev:null,v:null}),k=['ftL','ftR','shL','shR','hnL','hnR','head'],q=k.map(n=>[O[n][12],O[n][13],O[n][14]]);
 if(F.prev&&!st.skip){const ox=p.x*68-st.ox,oz=p.y*105-st.oz;
  for(let i=0;i<2;i++){const a=q[i],b=F.prev[i],h=Math.min(a[1],b[1]);F.low=Math.max(F.low,.035-a[1]);if(h<.082&&Math.abs(a[1]-b[1])<.008){const v=Math.hypot(a[0]-b[0],a[2]-b[2])/dt;F.stand++;F.slide+=v;if(v>.8){F.bad++;if(window.__sl){const g=p.g3||{},k=(p.pose||(g.tr?'tr '+g.tr.k:'mode'+(g.mode||0)))+(p.pose?'':' v'+Math.min(7,Math.round(Math.hypot(p.vx*68e3,p.vy*105e3))));window.__sl[k]=(window.__sl[k]||0)+1}}}}
  const v=q.map((a,i)=>[a[0]-F.prev[i][0]-ox,a[1]-F.prev[i][1],a[2]-F.prev[i][2]-oz]);if(F.v){let m=0;/* the boots do stop dead when they come down: only knees, hands and head count */v.forEach((a,i)=>{if(i<2)return;m=Math.max(m,Math.hypot(a[0]-F.v[i][0],a[1]-F.v[i][1],a[2]-F.v[i][2]))});if(m>.075)F.pops++;const j=Math.hypot(v[6][0]-F.v[6][0],v[6][1]-F.v[6][1],v[6][2]-F.v[6][2]);F.jerk=Math.max(F.jerk,j)}F.v=v}
 F.prev=q;st.ox=p.x*68;st.oz=p.y*105;F.n++;return F};
const labRes=F=>({slide:F.slide/Math.max(1,F.stand),bad:F.bad/Math.max(1,F.stand),low:Math.max(0,F.low),pops:F.pops,jerk:F.jerk,stand:F.stand});
window.labMoves=()=>{const out={},R=(nm,ball,W,o={})=>{const acc={n:0,slide:0,stand:0,bad:0,low:0,pops:0,jerk:0};for(let z=0;z<4;z++){window.setup(300+z,76,76);const E=M.e2,p=pl(0,o.slot||7);E.dead=E.kick=E.pass=E.shot=null;const st={};M.ctl={...window.pad(),me:p,gr:1};let now=1000,k=0;
   const pin=()=>{for(const q of M.pl)if(q!==p){q.e.x=q.side?1:67;q.e.y=5+q.slot*8;q.e.vx=q.e.vy=0;q.pose=null}if(M.ref.e){M.ref.e.x=2;M.ref.e.y=2}};
   Object.assign(p.e,{x:34,y:80-z*.3,vx:0,vy:0});if(ball){E.own=p;Object.assign(E.ball,{x:34,y:79.6-z*.3,z:0,vx:0,vy:0,vz:0})}else{E.own=null;Object.assign(E.ball,o.face?{x:34,y:60,z:0,vx:0,vy:0,vz:0}:{x:3,y:3,z:0,vx:0,vy:0,vz:0})}
   for(const[n,vx,vy]of W)for(let i=0;i<n;i++){pin();p.pose=null;E.dead=null;const e=p.e,ox=e.vx,oy=e.vy;e.cd=9;
     if(ball){M.ctl.me=p;const m=Math.hypot(vx,vy);M.ctl.jx=vx/8;M.ctl.jy=vy/8;e.tk=9;e2Tick(1000/60/E2C.SPD,now);if(E.own!==p){E.own=p;E.ball.x=e.x;E.ball.y=e.y-.4;E.ball.z=0}}
     else{const ax=vx-ox,ay=vy-oy,a=Math.hypot(ax,ay),l=.16;if(a>l){e.vx+=ax/a*l;e.vy+=ay/a*l}else{e.vx=vx;e.vy=vy}const s=Math.hypot(e.vx,e.vy);e2Balance(p,ox,oy,e.vx,e.vy,s,1/60,false,1-Math.exp(-12/60));p.ph+=s/60/strideLength(s,p.drive,p.cut)*Math.PI*2;e.x+=e.vx/60;e.y+=e.vy/60;E.t+=1/60;e2Sync(E)}
     now+=1000/60/E2C.SPD;const O=g3Rig(p,g3Pose(p,now,1000/60/E2C.SPD));if(k++>4)window.labFeet(p,st,O,1/60)}
   const F=st.F;for(const q in acc)if(q==='low'||q==='jerk')acc[q]=Math.max(acc[q],F[q]);else acc[q]+=F[q]}
  out[nm]=labRes(acc)};
 for(const v of[1.3,2.5,4,6,8])R('run '+v+' m/s',0,[[150,0,-v]]);
 R('start to sprint',0,[[30,0,0],[90,0,-7]]);R('sprint to stop',0,[[80,0,-7],[70,0,0]]);
 for(const[d,x,y]of[[45,4.2,-4.2],[90,6,0],[135,4.2,4.2],[180,0,6]])R('turn '+d,0,[[70,0,-6],[70,x,y]]);
 R('sideways facing ball',0,[[20,0,0],[90,2.4,0]],{face:1,slot:4});R('backwards facing ball',0,[[20,0,0],[90,0,2.6]],{face:1,slot:4});
 R('dribble 4 m/s',1,[[150,0,-4]]);R('dribble 7 m/s',1,[[150,0,-8]]);R('dribble turn 90',1,[[70,0,-6],[70,6,0]]);R('dribble turn 180',1,[[70,0,-6],[90,0,6]]);
 return JSON.stringify(out)};
window.labMatch=(N)=>{window.__sl={};const md=a=>{a=a.slice().sort((x,y)=>x-y);return a.length?a[a.length>>1]:NaN},p9=a=>{a=a.slice().sort((x,y)=>x-y);return a.length?a[Math.floor(a.length*.9)]:NaN},f=(v,d=2)=>Number.isFinite(v)?v.toFixed(d):'-';
 const F={slide:0,stand:0,bad:0,pops:0,n:0,low:0},T={received:[],recovered:[],touch:[],trap:[],pass:[],shot:[],head:[],over:0,clump:0,fr:0,jump:0,gain:0,mg:0,poses:{},ms:0,cnt:0,spin:0,passes:[0,0],goals:0,shots:0,fouls:0};
 for(let z=0;z<N;z++){window.setup(900+z*13,74+z%3*4,78);M.ctl=null;const S=new Map();let now=1000,pb=null,lt=null;const E=M.e2;
  for(let i=0;i<60*75&&!M.over;i++){const passer=E.pass?.live?E.pass.s:null,own0=E.own,kick0=E.kick,b0={...E.ball},shot0=E.shot,dead0=E.dead;e2Tick(1000/60/E2C.SPD,now);now+=1000/60/E2C.SPD;const b=E.ball;
   const R=new Map(),t0=performance.now();for(const p of M.pl){if(p.gone)continue;R.set(p,g3Rig(p,g3Pose(p,now,1000/60/E2C.SPD)));T.cnt++}T.ms+=performance.now()-t0;
   for(const[p,O]of R){let st=S.get(p);if(!st)S.set(p,st={});const e=p.e;st.skip=st.px!=null&&Math.hypot(e.x-st.px,e.y-st.py)>.5;st.px=e.x;st.py=e.y;const P=st.F?st.F.pops:0;const q=window.labFeet(p,st,O,1/60);if(q.pops>P){const k=(p.pose||'-')+'<'+(st.pose||'-');T.poses[k]=(T.poses[k]||0)+1}st.pose=p.pose}
   if(!E.dead&&!dead0){T.fr++;const L=M.pl.filter(p=>!p.gone);let c=0;for(let a=0;a<L.length;a++)for(let d=a+1;d<L.length;d++){const r=e2h(L[a].e.x-L[d].e.x,L[a].e.y-L[d].e.y);if(r<.62&&L[a].pose!=='slide'&&L[d].pose!=='slide'&&L[a].pose!=='fall'&&L[d].pose!=='fall')T.over++}
     for(const p of L)if(p.slot&&e2h(p.e.x-b.x,p.e.y-b.y)<2.2)c++;if(c>=4)T.clump++;
     const foot=(p,ball=b0)=>{const O=R.get(p);if(!O)return 9;return Math.min(...['ftL','ftR'].map(k=>Math.hypot(O[k][12]-ball.x,O[k][14]-ball.y,(O[k][13]-.06)-ball.z)))};
     /* the ball changed its mind: who did it, and was his boot there? */
     if(kick0&&!E.kick&&!E.own){const o=kick0.by;(kick0.k==='shot'?T.shot:T.pass).push(foot(o))}
     if(E.own&&!own0&&E.own.slot){T.gain++;
      // Keep the historical metric, but compare the current boot and ball
      // at the same tick as well. Separate team passes from recoveries.
      if(b0.z<=.45)(passer===E.own.side?T.received:T.recovered).push(foot(E.own,b));
      (b0.z>.45?T.head:T.trap).push(b0.z>.45?9:foot(E.own))}
     if(E.own&&E.own===own0&&!E.kick&&E.own.slot){const o=E.own,rv=e2h(b.x-b0.x-o.e.vx/60,b.y-b0.y-o.e.vy/60)*60,lv=T.lv||0;if(rv>1.4&&lv<=1.4)T.touch.push(foot(o));T.lv=rv}
     const step=e2h(b.x-b0.x,b.y-b0.y),v=Math.max(e2h(b0.vx,b0.vy),e2h(b.vx,b.vy),E.own?9:0)/60;if(step>v+.22)T.jump++}
   if(E.dead&&/ft|ht/.test(E.dead.k))break}
  for(const st of S.values()){const q=st.F;if(!q)continue;for(const k of['slide','stand','bad','pops','n'])F[k]+=q[k];F.low=Math.max(F.low,q.low)}T.goals+=M.g[0]+M.g[1];T.shots+=M.sh[0]+M.sh[1];T.fouls+=M.fo[0]+M.fo[1];if(E.ps){T.passes[0]+=E.ps[0][0]+E.ps[1][0];T.passes[1]+=E.ps[0][1]+E.ps[1][1]}T.mg+=E.mt-0}
 const top=Object.entries(T.poses).sort((a,b)=>b[1]-a[1]).slice(0,10).map(x=>x.join(' ')).join(', ');
 const gap=a=>f(md(a))+' (p90 '+f(p9(a))+', n='+a.length+')';
 return JSON.stringify({'received pass, same tick, m':gap(T.received),'recovery, same tick, m':gap(T.recovered),'foot slide, mean m/s':f(F.slide/F.stand),'standing frames sliding %':f(100*F.bad/F.stand,1),'sliding comes from':Object.entries(window.__sl).sort((a,b)=>b[1]-a[1]).slice(0,14).map(x=>x[0]+' '+(100*x[1]/F.bad).toFixed(0)+'%').join(', '),'pops per man and minute':f(F.pops/F.n*3600),'pops come from':top,'boot into the grass, cm':f(F.low*100,1),'boot to ball at a pass, m':f(md(T.pass))+' (worst tenth '+f(p9(T.pass))+', '+T.pass.length+')','boot to ball at a shot, m':f(md(T.shot))+' (worst tenth '+f(p9(T.shot))+', '+T.shot.length+')','boot to ball at first touch, m':f(md(T.trap))+' (worst tenth '+f(p9(T.trap))+', '+T.trap.length+')','boot to ball at a dribble touch, m':f(md(T.touch))+' (worst tenth '+f(p9(T.touch))+', '+T.touch.length+')','two men in one place, % of frames':f(100*T.over/T.fr,1),'four or more round the ball, %':f(100*T.clump/T.fr,1),'ball jumps':T.jump,'pose and rig, ms per man':f(T.ms/T.cnt,3),'passes completed':T.passes[1]+'/'+T.passes[0],'shots, goals, fouls':[T.shots,T.goals,T.fouls].join(' ')})};
