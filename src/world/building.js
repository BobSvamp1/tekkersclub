/* ---------- the training ground: the building ----------
   A dressing room, a corridor and the door out to the training pitch, in metres as they are in life. x to the right, y up, z towards the pitch. Everything is flat pieces (quads).
   The light on every piece is worked out beforehand (scripts/ground, public/rooms/ground.webp): the script reads this very file, so a piece that is moved here has to be baked again.
   Nothing in it belongs to a club: colours, badge, names and photographs are put on in view.js */
const GRMAT=['rubber','vinyl','wall','accent','ceil','wood','seat','metal','black','lamp','glass','screen','decal','grass','stone','white','dark','stripe','office','hedge','plank','cloth','orange','leaf'],
 /* how much light each gives back when it is baked, and what shines by itself */GRAL=[.10,.34,.72,.30,.66,.36,.16,.42,.04,.8,0,.05,.5,.13,.36,.75,.09,.25,.45,.05,.38,.20,.35,.25],GREM={lamp:13,screen:1.1};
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
 quad([C.x0,0,-.7],[0,0,-3.1],[0,h,0],'wall');quad([C.x0,2.33,.7],[0,0,-1.4],[0,h-2.33,0],'wall');quad([C.x0,0,C.z1],[0,0,-3.0],[0,h,0],'wall');quad([C.x0,2.33,10],[0,0,-1.4],[0,h-2.33,0],'wall');quad([C.x0,0,8.6],[0,0,-7.9],[0,h,0],'wall');
 /* along the left wall, on the way out: the name of the club in tall letters, and pictures of those who have been here */
 deco([C.x0+.005,.42,7.6],[0,0,-5.6],[0,1.45,0],'name',{d:14});for(let i=0;i<2;i++){const z=10.3+i*1.35;box(C.x0,1.0,z,C.x0+.04,2.0,z+1.25,'dark','etbsn',{d:10});deco([C.x0+.045,1.03,z+1.22],[0,0,-1.19],[0,.94,0],'photo',{i,d:18})}
 /* the right wall, with the cabinet for the cups, the manager's door and his window */
 const E=(z0,z1,y0,y1,m='wall',q)=>quad([C.x1,y0,z0],[0,0,z1-z0],[0,y1-y0,0],m,q);E(C.z0,-2,0,h);E(-2,1.4,0,.75);E(-2,1.4,2.15,h);E(1.4,3.1,0,h);E(3.1,4.1,2.15,h);E(4.1,4.5,0,h);E(4.5,6.9,0,.95);E(4.5,6.9,2.15,h);E(6.9,C.z1,0,h);
 /* the cabinet */box(C.x1,.75,-2,C.x1+.5,2.15,1.4,'dark','',{});quad([C.x1+.5,.75,-2],[0,0,3.4],[0,1.4,0],'accent',{d:20});quad([C.x1,.75,1.4],[.5,0,0],[0,0,-3.4],'wood',{d:24});quad([C.x1,2.15,-2],[.5,0,0],[0,0,3.4],'dark');quad([C.x1,.75,-2],[.5,0,0],[0,1.4,0],'wood');quad([C.x1+.5,.75,1.4],[-.5,0,0],[0,1.4,0],'wood');
 quad([C.x1+.06,2.149,-1.9],[.06,0,0],[0,0,3.2],'lamp');box(C.x1+.05,1.42,-2,C.x1+.5,1.445,1.4,'glass','t',{g:1});quad([C.x1+.01,.75,-2],[0,0,3.4],[0,1.4,0],'glass',{g:1});
 /* his office: a door that is shut, and a room behind the glass */
 quad([C.x1,0,3.1],[.05,0,0],[0,2.15,0],'dark');quad([C.x1+.05,0,4.1],[-.05,0,0],[0,2.15,0],'dark');quad([C.x1,2.15,3.1],[.05,0,0],[0,0,1],'dark');/* the door stands open, along the wall inside */box(C.x1+.07,0,3.04,C.x1+1.05,2.12,3.09,'wood','sen',{d:20});box(C.x1+.88,1.0,3.09,C.x1+1.0,1.04,3.14,'metal','tbsew');deco([C.x1-.004,1.45,4.13],[0,0,.34],[0,.17,0],'door',{d:20});quad([C.x1,0,4.1],[.06,0,0],[0,0,-1],'office',{fl:1});
 const ox=C.x1+.06,oX=ox+3;quad([ox,0,7.4],[3,0,0],[0,0,-4.8],'office',{fl:1,d:14});quad([ox,h,2.6],[3,0,0],[0,0,4.8],'ceil');quad([oX,0,2.6],[0,0,4.8],[0,h,0],'wall',{d:12});quad([ox,0,2.6],[3,0,0],[0,h,0],'accent');quad([oX,0,7.4],[-3,0,0],[0,h,0],'wall');lamp(ox+1.1,5,ox+1.9,6.4,h-.004);
 /* inside, the wall towards the corridor */quad([ox-.005,0,3.1],[0,0,-.5],[0,h,0],'wall');quad([ox-.005,2.15,4.1],[0,0,-1],[0,h-2.15,0],'wall');quad([ox-.005,0,4.5],[0,0,-.4],[0,h,0],'wall');quad([ox-.005,0,6.9],[0,0,-2.4],[0,.95,0],'wall');quad([ox-.005,2.15,6.9],[0,0,-2.4],[0,h-2.15,0],'wall');quad([ox-.005,0,7.4],[0,0,-.5],[0,h,0],'wall');
 /* the desk, a screen on it, his chair and two for those who come, a shelf with binders */
 box(ox+1.35,.70,4.7,ox+2.05,.74,6.5,'wood','tbewsn',{d:20});box(ox+1.40,0,4.75,ox+1.44,.70,6.45,'dark','ewsn',{d:14});box(ox+1.80,.74,5.9,ox+1.83,1.10,6.42,'black','tewsn');quad([ox+1.835,.77,6.39],[0,0,-.46],[0,.30,0],'screen',{k:'plan',d:12});box(ox+1.5,.741,5.15,ox+1.72,.75,5.45,'white','tewsn');
 const chair=(x,z,f,m='seat')=>{box(x-.24,.42,z-.24,x+.24,.47,z+.24,m,'tbewsn',{d:24});if(f==='w')box(x+.20,.47,z-.23,x+.25,.95,z+.23,m,'tewsn',{d:20});else if(f==='e')box(x-.25,.47,z-.23,x-.20,.95,z+.23,m,'tewsn',{d:20});else if(f==='s')box(x-.23,.47,z-.25,x+.23,.95,z-.20,m,'tewsn',{d:20});else box(x-.23,.47,z+.20,x+.23,.95,z+.25,m,'tewsn',{d:20});for(const[a,b]of[[-.21,-.21],[.18,-.21],[-.21,.18],[.18,.18]])box(x+a,0,z+b,x+a+.03,.42,z+b+.03,'metal','ewsn')};
 chair(ox+2.48,5.5,'w');chair(ox+.82,5.05,'e');chair(ox+.82,5.95,'e');
 box(oX-.34,0,2.75,oX,1.9,4.3,'wood','twsn',{d:16});for(let y=0;y<4;y++)for(let i=0;i<9;i++)if((i*7+y*5)%11>1)box(oX-.36,.10+y*.46,2.85+i*.15,oX-.335,.42+y*.46,2.97+i*.15,['white','accent','dark','white'][(i+y*3)%4],'wtsn',{d:10});
deco([oX-.01,1.1,4.9],[0,0,1.6],[0,1.1,0],'board',{d:12});
 quad([C.x1+.02,.95,4.5],[0,0,2.4],[0,1.2,0],'glass',{g:1});for(const z of[4.5,5.68,6.86])box(C.x1-.01,.95,z,C.x1+.05,2.15,z+.04,'dark','ewsn');
 /* a bench to sit on by the door */box(7.0,.40,9.2,7.4,.48,11.2,'seat','twsnb',{d:22});box(7.06,0,9.4,7.34,.40,9.5,'metal','wsn');box(7.06,0,10.9,7.34,.40,11,'metal','wsn');
 deco([C.x1-.005,1.15,9.4],[0,0,1.6],[0,1.0,0],'notice',{d:14});
 /* the way out: a wall with two glass doors that stand open */
 const z1=C.z1;quad([C.x1,0,z1],[-.35,0,0],[0,h,0],'wall');quad([C.x0+.35,0,z1],[-.35,0,0],[0,h,0],'wall');quad([C.x1-.35,2.35,z1],[-1.9,0,0],[0,h-2.35,0],'wall');
 box(5.15,0,z1,5.21,2.35,z1+.3,'dark','ewsn');box(6.99,0,z1,7.05,2.35,z1+.3,'dark','ewsn');quad([5.15,2.35,z1],[1.9,0,0],[0,0,.3],'dark');quad([5.15,0,z1+.3],[1.9,0,0],[0,0,-.3],'stone',{fl:1});
 for(const[x,s]of[[5.15,-1],[7.05,1]]){const a=x,w=s*.16;/* the doors, swung out */quad([a,.06,z1+.32],[w,0,.90],[0,2.25,0],'glass',{g:1,two:1});box(Math.min(a,a+w)-.02,0,z1+.3,Math.max(a,a+w*.3)+.02,2.33,z1+.36,'dark','ewsnt');const e=a+w;box(e-.03,0,z1+1.19,e+.03,2.33,z1+1.25,'dark','ewsnt');for(const y of[0,2.27])quad([a-.02*s,y,z1+.32],[w,0,.9],[0,.06,0],'dark',{two:1})}
 /* ---- the lounge, between the dressing room and the pitch ---- */
 const M0=-3.6,M1=4.6,N0=5,N1=13,wl=(z0,z1,y0,y1)=>quad([M1,y0,z0],[0,0,z1-z0],[0,y1-y0,0],'wall');
 quad([M0,0,N1],[8.2,0,0],[0,0,-8],'plank',{fl:1,d:20});quad([M0,h,N0],[8.2,0,0],[0,0,8],'ceil',{d:12});quad([M0,0,N0],[8.2,0,0],[0,h,0],'wall',{d:12});quad([M0,0,N1],[0,0,-8],[0,h,0],'accent',{d:12});
 wl(N0,8.6,0,h);wl(8.6,10,2.33,h);wl(10,N1,0,h);
 /* its door */box(4.55,0,8.52,4.85,2.33,8.60,'dark','ews');box(4.55,0,10,4.85,2.33,10.08,'dark','ewn');quad([4.55,2.25,8.60],[.3,0,0],[0,0,1.4],'dark');quad([4.55,2.25,8.60],[0,0,1.4],[0,.08,0],'dark');quad([4.85,2.25,10],[0,0,-1.4],[0,.08,0],'dark');quad([4.6,0,10],[.2,0,0],[0,0,-1.4],'vinyl',{fl:1});
 /* the window towards the pitch */quad([M1,0,N1],[-.4,0,0],[0,h,0],'wall');quad([-3.2,0,N1],[-.4,0,0],[0,h,0],'wall');quad([4.2,0,N1],[-7.4,0,0],[0,.45,0],'wall');quad([4.2,2.5,N1],[-7.4,0,0],[0,h-2.5,0],'wall');quad([-3.2,.45,N1+.3],[7.4,0,0],[0,0,-.3],'white');quad([-3.2,2.5,N1],[7.4,0,0],[0,0,.3],'white');quad([-3.2,.45,N1+.3],[0,0,-.3],[0,2.05,0],'white');quad([4.2,.45,N1],[0,0,.3],[0,2.05,0],'white');
 quad([-3.2,.45,N1+.2],[7.4,0,0],[0,2.05,0],'glass',{g:1,two:1});for(let i=0;i<=4;i++){const x=-3.2+i*1.84;box(x,.45,N1+.16,x+.05,2.5,N1+.22,'dark','ewsn',{d:12})}
 /* lamps: two rows in the ceiling, and three that hang over the long table */
 for(const z of[6.1,8.9])lamp(-2.6,z,3.6,z+.10,h-.004);for(const x of[-2.1,-.9,.3]){box(x-.16,1.78,11.34,x+.16,1.96,11.66,'dark','tewsn');lamp(x-.13,11.37,x+.13,11.63,1.79);box(x-.006,1.96,11.494,x+.006,h,11.506,'black','ewsn')}
 /* a screen, a rug, a low table and a deep sofa with a short one beside it */
 box(-2.55,.92,N0,-.35,2.18,N0+.06,'black','tbews');quad([-2.51,.96,N0+.065],[2.12,0,0],[0,1.18,0],'screen',{k:'tv',d:10});quad([-3.0,.006,8.1],[3.1,0,0],[0,0,-2.5],'stripe',{fl:1,g:1,d:16});
 box(-1.95,.30,6.35,-.95,.35,6.90,'wood','tbewsn',{d:22});box(-1.75,0,6.45,-1.15,.30,6.8,'black','ewsn');
 const sofa=(x0,z0,x1,z1,b)=>{const e=.86;/* b: the side its back is on */box(x0,.08,z0,x1,.47,z1,'cloth','tewsn',{d:20});box(x0+.04,0,z0+.04,x1-.04,.08,z1-.04,'black','ewsn');if(b==='s'){box(x0,.47,z1-.22,x1,e,z1,'cloth','tewsn',{d:18});box(x0,.47,z0,x0+.16,.64,z1-.22,'cloth','tewn',{d:18});box(x1-.16,.47,z0,x1,.64,z1-.22,'cloth','tewn',{d:18})}else{box(x0,.47,z0,x0+.22,e,z1,'cloth','tesn',{d:18});box(x0+.22,.47,z0,x1,.64,z0+.16,'cloth','tesn',{d:18});box(x0+.22,.47,z1-.16,x1,.64,z1,'cloth','tesn',{d:18})}};
 sofa(-2.75,7.45,-.15,8.30,'s');sofa(-3.52,5.75,-2.70,7.20,'w');
 /* the kitchen: a long worktop with a coffee machine, cups and fruit, and cupboards over it */
 box(1.0,0,N0,4.4,.88,N0+.60,'dark','ews',{d:16});box(.97,.88,N0,4.43,.92,N0+.63,'wood','tbews',{d:22});for(let i=0;i<4;i++)box(1.03+i*.845,.10,N0+.60,1.83+i*.845,.84,N0+.615,'white','tewsb',{d:14});
 box(1.0,1.55,N0,4.4,2.20,N0+.34,'white','tbews',{d:14});quad([1.05,1.549,N0+.22],[3.3,0,0],[0,0,.05],'lamp');
 box(1.35,.92,N0+.10,1.75,1.34,N0+.48,'metal','tews',{d:20});box(1.42,.96,N0+.48,1.68,1.16,N0+.50,'black','tews');box(3.1,.92,N0+.16,3.6,.97,N0+.44,'wood','tews',{d:20});
 /* the long table by the window, a bench on each side */
 box(-2.9,.70,11.05,1.1,.745,11.95,'wood','tbewsn',{d:22});for(const x of[-2.7,.82])box(x,0,11.15,x+.08,.70,11.85,'dark','ewsn',{d:12});
 for(const z of[10.42,12.18]){box(-2.8,.42,z,1.0,.47,z+.38,'seat','tbewsn',{d:22});for(const x of[-2.6,.75])box(x,0,z+.05,x+.05,.42,z+.33,'metal','ewsn')}
 for(const[x,z]of[[-1.7,11.3],[-.55,11.66],[.5,11.25]])quad([x,.748,z+.22],[.32,0,0],[0,0,-.22],'white',{g:1,d:20});
 /* plants in the corners, and what hangs on the walls */for(const[x,z]of[[3.9,12.35],[-3.15,12.5]]){box(x-.19,0,z-.19,x+.19,.42,z+.19,'white','tewsn',{d:18});for(let i=0;i<4;i++){const a=i*.785,c=Math.cos(a)*.45,s=Math.sin(a)*.45;quad([x-c,.38,z-s],[2*c,0,2*s],[0,1.15,0],'decal',{k:'plant',g:1,two:1,d:8})}}
 box(M0,1.0,9.4,M0+.04,1.95,10.6,'dark','etbsn',{d:10});deco([M0+.045,1.03,10.57],[0,0,-1.14],[0,.89,0],'photo',{i:2,d:14});deco([M0+.005,.75,8.9],[0,0,-1.3],[0,1.3,0],'crestW',{d:10});
 /* ---- outside ---- */
 const f=z1+.3;/* the front of the house: dark boards, a white band, and the badge over the door */
 quad([-13,0,f],[9.8,0,0],[0,4.6,0],'dark',{d:4});quad([4.2,0,f],[.95,0,0],[0,4.6,0],'dark',{d:6});quad([-3.2,0,f],[7.4,0,0],[0,.45,0],'dark',{d:6});quad([-3.2,2.5,f],[7.4,0,0],[0,2.1,0],'dark',{d:4});quad([7.05,0,f],[15.95,0,0],[0,4.6,0],'dark',{d:4});quad([5.15,2.35,f],[1.9,0,0],[0,2.25,0],'dark',{d:8});quad([-13,4.6,f+.06],[36,0,0],[0,.5,0],'accent',{d:3});quad([-13,4.6,f],[36,0,0],[0,0,.06],'dark',{d:2});deco([9.5,2.75,f+.01],[1.5,0,0],[0,1.6,0],'crestW',{d:8});deco([-9.5,2.9,f+.01],[10.5,0,0],[0,1.1,0],'sign',{d:6});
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
