/* ---------- the training ground: the building ----------
   A dressing room, a corridor and the door out to the training pitch, in metres as they are in life. x to the right, y up, z towards the pitch. Everything is flat pieces (quads).
   The light on every piece is worked out beforehand (scripts/ground, public/rooms/ground.webp): the script reads this very file, so a piece that is moved here has to be baked again.
   Nothing in it belongs to a club: colours, badge, names and photographs are put on in view.js */
const GRMAT=['rubber','vinyl','wall','accent','ceil','wood','seat','metal','black','lamp','glass','screen','decal','grass','stone','white','dark','stripe','office','hedge'],
 /* how much light each gives back when it is baked, and what shines by itself */GRAL=[.10,.34,.72,.30,.66,.36,.16,.42,.04,.8,0,.05,.5,.13,.36,.75,.09,.25,.45,.05],GREM={lamp:13,screen:1.1};
const GRH={L:3.0,C:2.7},GRL={x0:-4.6,x1:4.6,z0:-3.8,z1:3.8},GRC={x0:4.8,x1:7.4,z0:-3.8,z1:13};
/* the places in the dressing room: where the bench is, and which way he looks who sits there. yaw 0 looks along +z */
const GRSEAT=[];for(let i=0;i<10;i++)GRSEAT.push({x:-4+.4+i*.8,z:-3.8,a:0});for(let i=0;i<7;i++)GRSEAT.push({x:-4.6,z:2.8-.4-i*.8,a:Math.PI/2});for(let i=0;i<10;i++)GRSEAT.push({x:4-.4-i*.8,z:3.8,a:Math.PI});
function grBuild(){const Q=[],id=m=>GRMAT.indexOf(m),
 /* o: a corner, u and v: the two sides. It is seen from where u × v points. d: how many pixels of light a metre */
 quad=(o,u,v,m,q={})=>{const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1;Q.push({o,u,v,n:n.map(x=>x/l),m:id(m),...q})},
 /* a box, with the sides that can be seen: t b (up, down), e w (+x, -x), s n (+z, -z) */
 box=(x0,y0,z0,x1,y1,z1,m,f='tbewsn',q={})=>{const X=x1-x0,Y=y1-y0,Z=z1-z0,M=s=>q[s]||m;
  if(f.includes('t'))quad([x0,y1,z1],[X,0,0],[0,0,-Z],M('t'),q);if(f.includes('b'))quad([x0,y0,z0],[X,0,0],[0,0,Z],M('b'),q);
  if(f.includes('e'))quad([x1,y0,z1],[0,0,-Z],[0,Y,0],M('e'),q);if(f.includes('w'))quad([x0,y0,z0],[0,0,Z],[0,Y,0],M('w'),q);
  if(f.includes('s'))quad([x0,y0,z1],[X,0,0],[0,Y,0],M('s'),q);if(f.includes('n'))quad([x1,y0,z0],[-X,0,0],[0,Y,0],M('n'),q)},
 /* something to read or look at, a hair in front of what it hangs on. k: what it shows */
 deco=(o,u,v,k,q={})=>quad(o,u,v,'decal',{k,g:1,...q}),H=GRH.L,h=GRH.C,L=GRL,C=GRC;
 /* ---- the dressing room ---- */
 quad([L.x0,0,L.z1],[9.2,0,0],[0,0,-7.6],'rubber',{fl:1,d:22});quad([L.x0,H,L.z0],[9.2,0,0],[0,0,7.6],'ceil',{d:14});
 deco([-1.25,.004,1.25],[2.5,0,0],[0,0,-2.5],'crestF',{d:18});
 /* walls: north and south behind the lockers, west, and the east one with the door, the screen and the shelf */
 quad([L.x0,2.45,L.z0],[9.2,0,0],[0,.55,0],'accent');quad([L.x1,2.45,L.z1],[-9.2,0,0],[0,.55,0],'accent');quad([L.x0,2.45,L.z1],[0,0,-7.6],[0,.55,0],'accent');
 quad([L.x1,0,-3.8],[0,0,3.1],[0,H,0],'wall');quad([L.x1,0,.7],[0,0,3.1],[0,H,0],'wall');quad([L.x1,2.25,-.7],[0,0,1.4],[0,H-2.25,0],'wall');
 /* the corners that hold no locker */box(-4.6,0,-3.8,-4,2.45,-2.8,'wood','es');box(-4.6,0,2.8,-4,2.45,3.8,'wood','en');box(4,0,-3.8,4.6,2.45,-3.15,'wood','ws');box(4,0,3.15,4.6,2.45,3.8,'wood','wn');
 /* a beam over the lockers, lit from below */
 const row=(ax,n,at)=>{/* ax n: along the north wall; the others are the same thing turned */const P=(a,y,b)=>ax==='n'?[a,y,L.z0+b]:ax==='s'?[-a,y,L.z1-b]:[L.x0+b,y,-a],V=(a,y,b)=>ax==='n'?[a,y,b]:ax==='s'?[-a,y,-b]:[b,y,-a],q=(a,y,b,u,v,m,o)=>quad(P(a,y,b),V(...u),V(...v),m,o),W=n*.8,a0=at;
  q(a0,2.45,.66,[W,0,0],[0,.55,0],'accent',{d:16});q(a0,2.45,0,[W,0,0],[0,0,.66],'dark',{d:10});q(a0,2.449,.50,[W,0,0],[0,0,.07],'lamp');
  /* the bench, all along: a cushion on a wooden box */
  q(a0,.48,.66,[W,0,0],[0,0,-.64],'seat',{d:26});q(a0,.40,.66,[W,0,0],[0,.08,0],'seat',{d:24});q(a0,.40,.60,[W,0,0],[0,0,.06],'dark');q(a0,.07,.60,[W,0,0],[0,.33,0],'wood',{d:20});q(a0,.07,.52,[W,0,0],[0,0,.08],'dark');q(a0,0,.52,[W,0,0],[0,.07,0],'black');
  for(let i=0;i<n;i++){const a=a0+i*.8;/* the back of it, in the colour of the club */q(a+.02,.48,.02,[.76,0,0],[0,1.97,0],'accent',{d:20});
   /* a shelf high up, and a box with a door above it */q(a+.02,1.86,.50,[.76,0,0],[0,0,-.48],'wood',{d:20});q(a+.02,1.83,.50,[.76,0,0],[0,.03,0],'wood');q(a+.02,1.83,.02,[.76,0,0],[0,0,.48],'wood',{d:14});
   q(a+.02,2.24,.54,[.76,0,0],[0,.19,0],'dark',{d:16});q(a+.02,2.24,.02,[.76,0,0],[0,0,.52],'dark',{d:10});
   /* his name, his shirt, and a bar for the hangers */quad(P(a+.10,2.275,.544),V(.60,0,0),V(0,.12,0),'decal',{k:'plate',i:GRI++,g:1,d:16});
   quad(P(a+.13,.98,.26),V(.54,0,0),V(0,.72,0),'decal',{k:'shirt',i:GRI-1,g:1,d:26});q(a+.02,1.74,.25,[.76,0,0],[0,.018,0],'metal')}
  for(let i=0;i<=n;i++){const a=a0+i*.8;/* between the lockers */if(i)q(a-.02,.48,0,[0,0,.56],[0,1.97,0],'wood',{d:20,fx:1});if(i<n)q(a+.02,.48,.56,[0,0,-.56],[0,1.97,0],'wood',{d:20,fx:1});q(a-.02+(i?0:.02),.48,.56,[i&&i<n?.04:.02,0,0],[0,1.97,0],'wood',{d:20})}};
 let GRI=0;row('n',10,-4);row('w',7,-2.8);row('s',10,-4);
 /* the lamps: a bright frame under the ceiling, and a line on each side inside it */
 const lamp=(x0,z0,x1,z1,y)=>quad([x0,y,z0],[x1-x0,0,0],[0,0,z1-z0],'lamp',{lp:1});
 lamp(-2.7,-1.95,2.7,-1.80,H-.004);lamp(-2.7,1.80,2.7,1.95,H-.004);lamp(-2.85,-1.95,-2.70,1.95,H-.004);lamp(2.70,-1.95,2.85,1.95,H-.004);
 /* the east wall: the screen with the plan for Saturday, a fridge, a shelf with towels */
 box(4.53,1.0,1.15,4.6,2.20,3.0,'black','wtbsn');quad([4.525,1.04,1.19],[0,0,1.77],[0,1.12,0],'screen',{k:'plan',d:12});
 box(3.95,0,-3.0,4.6,1.85,-2.25,'dark','wtsn',{d:20});quad([3.945,.12,-2.94],[0,0,.63],[0,1.62,0],'screen',{k:'fridge',d:16});
 box(4.1,0,-2.0,4.6,.9,-1.05,'wood','wtsn',{d:22});for(let i=0;i<3;i++)box(4.18,.90,-1.95+i*.30,4.52,1.02+(i%2)*.07,-1.70+i*.30,'white','wtsn',{d:30});
 /* ---- the door between ---- */
 box(4.55,0,-.78,4.85,2.33,-.70,'dark','ews');box(4.55,0,.70,4.85,2.33,.78,'dark','ewn');quad([4.55,2.25,-.70],[.3,0,0],[0,0,1.4],'dark');quad([4.55,2.25,-.70],[0,0,1.4],[0,.08,0],'dark');quad([4.85,2.25,.70],[0,0,-1.4],[0,.08,0],'dark');quad([4.6,0,.70],[.2,0,0],[0,0,-1.4],'vinyl',{fl:1});
 /* ---- the corridor ---- */
 const Z=C.z1-C.z0;quad([C.x0,0,C.z1],[2.6,0,0],[0,0,-Z],'vinyl',{fl:1,d:20});quad([C.x0,.003,C.z1],[.34,0,0],[0,0,-Z],'stripe',{fl:1,g:1,d:16});quad([C.x0,h,C.z0],[2.6,0,0],[0,0,Z],'ceil',{d:12});
 for(let z=-3.1;z<12.4;z+=2.15)lamp(5.98,z,6.22,z+1.5,h-.004);
 quad([C.x0,0,C.z0],[2.6,0,0],[0,h,0],'accent');deco([5.35,.75,C.z0+.005],[1.5,0,0],[0,1.5,0],'crestW');
 quad([C.x0,0,-.7],[0,0,-3.1],[0,h,0],'wall');quad([C.x0,2.33,.7],[0,0,-1.4],[0,h-2.33,0],'wall');quad([C.x0,0,C.z1],[0,0,-12.3],[0,h,0],'wall');
 /* along the left wall, on the way out: the name of the club in tall letters, and pictures of those who have been here */
 deco([C.x0+.005,.42,7.6],[0,0,-5.6],[0,1.45,0],'name',{d:14});for(let i=0;i<3;i++){const z=8.3+i*1.5;box(C.x0,1.0,z,C.x0+.04,2.0,z+1.25,'dark','etbsn',{d:10});deco([C.x0+.045,1.03,z+1.22],[0,0,-1.19],[0,.94,0],'photo',{i,d:18})}
 /* the right wall, with the cabinet for the cups, the manager's door and his window */
 const E=(z0,z1,y0,y1,m='wall',q)=>quad([C.x1,y0,z0],[0,0,z1-z0],[0,y1-y0,0],m,q);E(C.z0,-2,0,h);E(-2,1.4,0,.75);E(-2,1.4,2.15,h);E(1.4,3.1,0,h);E(3.1,4.1,2.15,h);E(4.1,4.5,0,h);E(4.5,6.9,0,.95);E(4.5,6.9,2.15,h);E(6.9,C.z1,0,h);
 /* the cabinet */box(C.x1,.75,-2,C.x1+.5,2.15,1.4,'dark','',{});quad([C.x1+.5,.75,-2],[0,0,3.4],[0,1.4,0],'accent',{d:20});quad([C.x1,.75,1.4],[.5,0,0],[0,0,-3.4],'wood',{d:24});quad([C.x1,2.15,-2],[.5,0,0],[0,0,3.4],'dark');quad([C.x1,.75,-2],[.5,0,0],[0,1.4,0],'wood');quad([C.x1+.5,.75,1.4],[-.5,0,0],[0,1.4,0],'wood');
 quad([C.x1+.06,2.149,-1.9],[.06,0,0],[0,0,3.2],'lamp');box(C.x1+.05,1.42,-2,C.x1+.5,1.445,1.4,'glass','t',{g:1});quad([C.x1+.01,.75,-2],[0,0,3.4],[0,1.4,0],'glass',{g:1});
 /* his office: a door that is shut, and a room behind the glass */
 quad([C.x1+.05,0,3.1],[0,0,1],[0,2.15,0],'wood',{d:20});quad([C.x1,0,3.1],[.05,0,0],[0,2.15,0],'dark');quad([C.x1+.05,0,4.1],[-.05,0,0],[0,2.15,0],'dark');quad([C.x1,2.15,3.1],[.05,0,0],[0,0,1],'dark');box(C.x1-.02,1.0,3.18,C.x1+.05,1.04,3.34,'metal','wtbsn');deco([C.x1+.044,1.5,3.25],[0,0,.7],[0,.26,0],'door',{d:20});
 const ox=C.x1+.06,oX=ox+3;quad([ox,0,7.4],[3,0,0],[0,0,-3.4],'office',{fl:1,d:14});quad([ox,h,4],[3,0,0],[0,0,3.4],'ceil');quad([oX,0,4],[0,0,3.4],[0,h,0],'wall',{d:12});quad([ox,0,4],[3,0,0],[0,h,0],'accent');quad([oX,0,7.4],[-3,0,0],[0,h,0],'wall');lamp(ox+1.1,5,ox+1.9,6.4,h-.004);
 box(ox+1.0,0,4.9,ox+1.7,.74,6.5,'wood','tewsn',{d:18});box(ox+1.15,.74,5.5,ox+1.19,1.08,6.0,'black','tewsn');deco([oX-.01,1.1,4.9],[0,0,1.6],[0,1.1,0],'board',{d:12});
 quad([C.x1+.02,.95,4.5],[0,0,2.4],[0,1.2,0],'glass',{g:1});for(const z of[4.5,5.68,6.86])box(C.x1-.01,.95,z,C.x1+.05,2.15,z+.04,'dark','ewsn');
 /* a bench to sit on by the door */box(7.0,.40,9.2,7.4,.48,11.2,'seat','twsnb',{d:22});box(7.06,0,9.4,7.34,.40,9.5,'metal','wsn');box(7.06,0,10.9,7.34,.40,11,'metal','wsn');
 deco([C.x1-.005,1.15,9.4],[0,0,1.6],[0,1.0,0],'notice',{d:14});
 /* the way out: a wall with two glass doors that stand open */
 const z1=C.z1;quad([C.x1,0,z1],[-.35,0,0],[0,h,0],'wall');quad([C.x0+.35,0,z1],[-.35,0,0],[0,h,0],'wall');quad([C.x1-.35,2.35,z1],[-1.9,0,0],[0,h-2.35,0],'wall');
 box(5.15,0,z1,5.21,2.35,z1+.3,'dark','ewsn');box(6.99,0,z1,7.05,2.35,z1+.3,'dark','ewsn');quad([5.15,2.35,z1],[1.9,0,0],[0,0,.3],'dark');quad([5.15,0,z1+.3],[1.9,0,0],[0,0,-.3],'stone',{fl:1});
 for(const[x,s]of[[5.15,-1],[7.05,1]]){const a=x,w=s*.16;/* the doors, swung out */quad([a,.06,z1+.32],[w,0,.90],[0,2.25,0],'glass',{g:1,two:1});box(Math.min(a,a+w)-.02,0,z1+.3,Math.max(a,a+w*.3)+.02,2.33,z1+.36,'dark','ewsnt');const e=a+w;box(e-.03,0,z1+1.19,e+.03,2.33,z1+1.25,'dark','ewsnt');for(const y of[0,2.27])quad([a-.02*s,y,z1+.32],[w,0,.9],[0,.06,0],'dark',{two:1})}
 /* ---- outside ---- */
 const f=z1+.3;/* the front of the house: dark boards, a white band, and the badge over the door */
 quad([-13,0,f],[18.15,0,0],[0,4.6,0],'dark',{d:4});quad([7.05,0,f],[15.95,0,0],[0,4.6,0],'dark',{d:4});quad([5.15,2.35,f],[1.9,0,0],[0,2.25,0],'dark',{d:8});quad([-13,4.6,f+.06],[36,0,0],[0,.5,0],'accent',{d:3});quad([-13,4.6,f],[36,0,0],[0,0,.06],'dark',{d:2});deco([9.5,2.75,f+.01],[1.5,0,0],[0,1.6,0],'crestW',{d:8});deco([-9.5,2.9,f+.01],[10.5,0,0],[0,1.1,0],'sign',{d:6});
 for(let i=0;i<4;i++){const x=10.6+i*2.9;box(x,.9,f-.1,x+2.1,2.5,f+.02,'black','s');quad([x+.05,.95,f+.03],[2,0,0],[0,1.5,0],'glass',{g:1,dk:1})}
 /* a roof over the door, on two posts */box(3.4,2.75,f,8.8,2.95,f+2.6,'dark','tbews',{b:'wood',d:10});lamp(5.2,f+.9,7.0,f+1.0,2.747);for(const x of[3.6,8.5])box(x,0,f+2.35,x+.1,2.75,f+2.45,'dark','ewsn',{d:12});
 quad([-13,0,f+4.2],[36,0,0],[0,0,-4.2],'stone',{fl:1,d:7});quad([5,0,f+6.2],[2.2,0,0],[0,0,-2],'stone',{fl:1,d:10});quad([-13,0,f+6.2],[18,0,0],[0,0,-2],'grass',{fl:1,d:4});quad([7.2,0,f+6.2],[15.8,0,0],[0,0,-2],'grass',{fl:1,d:4});
 const g0=f+6.2;quad([-16,0,g0+44],[44,0,0],[0,0,-44],'grass',{fl:1,d:2.2});quad([-28,-.01,g0+54],[15,0,0],[0,0,-60],'grass',{fl:1,d:1});quad([23,-.01,g0+54],[17,0,0],[0,0,-60],'grass',{fl:1,d:1});quad([-16,-.01,g0+54],[44,0,0],[0,0,-10],'grass',{fl:1,d:1});
 /* the lines, a fence and a low rail */
 const ln=(x0,z0,x1,z1)=>quad([x0,.006,z1],[x1-x0,0,0],[0,0,z0-z1],'white',{g:1,fl:1,d:1.2}),px0=-12,px1=24,pz0=g0+2,pz1=g0+40;ln(px0,pz0,px1,pz0+.12);ln(px0,pz1-.12,px1,pz1);ln(px0,pz0,px0+.12,pz1);ln(px1-.12,pz0,px1,pz1);ln(5.94,pz0,6.06,pz1);
 for(const[x,z]of[[-4,g0-.1]]){}for(let x=-16;x<28;x+=2.75){if(x>3&&x<8.2)continue;box(x,0,g0-.03,x+.06,1.05,g0+.03,'metal','ewsnt',{d:10})}for(const[a,b]of[[-16,4.2],[8.2,28]])for(const y of[.5,1.02])box(a,y,g0-.02,b,y+.05,g0+.02,'metal','tsnb',{d:4});
 /* two goals of the small kind */for(const x of[-4,13]){const z=g0+30;box(x,0,z,x+.1,2.0,z+.1,'white','ewsn',{d:10});box(x+5,0,z,x+5.1,2.0,z+.1,'white','ewsn',{d:10});box(x,2.0,z,x+5.1,2.1,z+.1,'white','tbewsn',{d:8})}
 /* where every piece has its light on the picture: rows, the tallest first */
 const S=1024,D=q=>(q.d||12)*1.4;for(const q of Q){q.w=Math.hypot(...q.u);q.h=Math.hypot(...q.v);const k=GRMAT[q.m];if(k==='lamp'||k==='glass'||k==='screen'&&!q.d){q.lw=q.lh=0;continue}q.lw=Math.max(2,Math.min(1022,Math.round(q.w*D(q))));q.lh=Math.max(2,Math.min(1022,Math.round(q.h*D(q))))}
 let X=0,Y=0,R=0;for(const q of Q.filter(q=>q.lw).sort((a,b)=>b.lh-a.lh||b.lw-a.lw)){if(X+q.lw>S){X=0;Y+=R;R=0}q.lx=X;q.ly=Y;X+=q.lw;R=Math.max(R,q.lh)}
 return{Q,S,H:Y+R}}
