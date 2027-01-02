/* ---------- the places he can walk about in ----------
   A place is everything that belongs to it and to nothing else: what it is built of, which files its light is in, what he cannot walk through, where the lens may be, which rooms there are and
   from which of them the others can be seen, the points people walk by, and the spots where they do something. The rest (view.js, walk.js, agents.js, talk.js) asks the place, and knows none
   of them by name. A new one, his flat or a hotel, is one more entry here and a file like building.js.
   spots: {id, x, z, a which way he looks, k how: stand, chair (he sits down on it) or bench (he slides in), g: those who share a letter talk to each other, d: what is done there} */
const GRPL={ground:{n:'The training ground',file:'ground',/* changes with the two files (scripts/ground/pack.py writes it, a test counts it): a browser keeps them for a week, and old ones do not fit a new house */v:'b6dc16dc',build:()=>grBuild(),rooms:['Dressing room','The corridor','Training pitch','The lounge','Manager’s office'],out:2,
 room:(x,z)=>z>13.1?2:x>7.43?4:x>4.7?1:z>4.4?3:0,sees:[[0,1],[0,1,2,3,4],[1,2,3],[1,2,3],[1,4]],start:{x:2.1,z:.15,a:-Math.PI/2},
 walls:[[-5,-4.2,4.6,-3.14],[-5,3.14,4.6,5],[-5,-4,-3.94,4],[4.55,-4,4.8,-.74],[4.55,.74,4.8,8.56],[4.55,10.04,4.8,13.3],[3.95,-3.1,4.7,-2.2],[4.1,-2.1,4.7,-1],[4.5,-4.4,7.6,-3.8],[7.4,-4,7.5,3.06],[7.4,4.12,7.5,13.3],[7,9.1,7.5,11.3],
  /* the lounge */[-5,5,-3.6,13],[.97,5,4.43,5.66],[-2.75,7.52,-.15,8.3],[-3.52,5.75,-2.77,7.2],[-1.95,6.35,-.95,6.9],[-2.9,10.42,1.1,12.56],[3.7,12.15,4.1,12.55],[-3.35,12.3,-2.95,12.7],
  /* the office */[7.4,2,11,2.6],[10.46,2,11,8],[7.4,7.4,11,8],[7.46,3,8.46,3.1],[8.81,4.7,9.51,6.5],[8.04,4.8,8.52,5.3],[8.04,5.7,8.52,6.2],[9.7,5.25,10.2,5.75],[10.1,2.75,10.46,4.3],
  /* outside */[-20,12.95,5.15,13.3],[7.05,12.95,30,13.3],[4.95,13.3,5.19,14.3],[7.01,13.3,7.25,14.3],[3.55,15.6,3.75,15.8],[8.45,15.6,8.65,15.8],[-40,19.4,4.2,19.6],[8.2,19.4,40,19.6],[-40,44,40,60],[-20,13,-10,60],[22,13,40,60]],
 cam:[[-3.95,-3.15,4.48,3.15,2.86],[4.3,-.62,5.1,.62,2.14],[4.92,-3.68,7.28,12.95,2.58],[5.25,12.8,6.95,13.6,2.22],[-3.5,5.45,4.48,12.9,2.6],[4.3,8.72,5.1,9.88,2.14],[7.53,2.7,10.05,7.3,2.6],[7.2,3.16,7.7,4.04,2.04],[3.2,13.4,9,16.1,2.62],[-12,16,24,46,9],[-12,13.5,3.3,46,9],[8.9,13.5,24,46,9]],
 nodes:[[0,0],[2.4,.1],[3.7,0],[-2.6,-1.6],[-2.6,1.9],[1.6,-2.1],[1.6,2.2],[6.1,0],[6.1,3.6],[6.1,6.4],[6.1,9.3],[6.1,12],[6.1,14.4],[6.1,18.6],[6.1,22.5],[2,23],[10,23],[7.95,3.6],[8.7,3.9],[9.84,4.52],[3.7,9.3],[1.7,9.4],[1.7,6.7],[3.4,6.7],[.45,7],[.4,9.4],[-1.6,9.2],[-3.1,9.1],[-.5,6.9],[-.4,5.7],[-2.3,5.6],[2.1,11.4],[2.6,12.3]],
 spots:[['d1',-1.55,1.45,.8,'stand','A'],['d2',-.75,2.15,-2.4,'stand','A'],['d3',1.55,-1.75,.9,'stand','B'],['d4',2.25,-1.1,-2.2,'stand','B'],['d5',-2.75,-.7,1.2,'stand',0,'gstretch'],['d6',3.35,-1.55,-2.3,'stand',0,'gcross'],
  ['r0',.85,-1.45,-.5,'stand','R'],['r1',-.85,-1.45,.5,'stand','R'],['r2',-1.65,0,1.57,'stand','R'],['r3',-.85,1.45,2.64,'stand','R'],['r4',.85,1.45,-2.64,'stand','R'],['cap',-.6,0,1.57,'stand'],
  ['c1',7.02,7.9,-1.87,'stand',0,'gphone'],['c2',6.78,10.9,1.57,'stand',0,'read'],['c3',6.6,-.3,1.57,'stand',0,'gwait'],['c4',5.55,5.2,.4,'stand','C'],['c5',5.95,6,-2.7,'stand','C'],['c6',7.17,9.75,-1.57,'chair',0,'gphone'],
  ['s1',-2.3,7.86,3.14,'chair','S'],['s2',-1.45,7.86,3.14,'chair','S'],['s3',-.6,7.86,3.14,'chair','S'],['s4',-3.1,6.2,1.57,'chair','S'],['s5',-3.1,6.8,1.57,'chair','S'],
  ['t1',-2.1,10.6,0,'bench','T'],['t2',-.95,10.6,0,'bench','T'],['t3',.35,10.6,0,'bench','T'],['t4',-1.6,12.38,3.14,'bench','T'],['t5',-.4,12.38,3.14,'bench','T'],
  ['k1',1.55,6.0,3.14,'stand',0,'gwait'],['k2',3.35,6.25,2.5,'stand','K','gdrink'],['k3',2.75,6.95,-.6+Math.PI,'stand','K','gdrink'],['w1',2.35,12.3,.15,'stand','W','gdrink'],['w2',3.15,11.95,-.5,'stand','W'],
  ['o1',9.90,5.5,-1.57,'bench',0,'gtsit'],['o2',8.28,5.05,1.57,'chair'],['o3',8.28,5.95,1.57,'chair'],['o4',8.75,3.95,-2.2,'stand',0,'gcross'],
  ['p1',4.2,24.2,2.6,'stand',0,'gstretch'],['p2',8.6,25.2,-2.4,'stand',0,'gstretch'],['p3',2.6,26.6,1.3,'stand','P'],['p4',3.9,27,-1.7,'stand','P'],['p5',9.9,27.6,-2.7,'stand','Q'],['p6',9.4,26.3,.4,'stand','Q'],['p7',6.9,28.3,3.1,'stand',0,'garms'],['p8',1.1,24.4,2,'stand',0,'gstretch'],
  ['p9',0,27.8,1.9,'stand','U'],['p10',1.1,28.1,-1.5,'stand','U'],['p11',12,25.4,-1.9,'stand',0,'gstretch'],['p12',6.3,30.4,2.9,'stand','V'],['p13',5.4,29.9,1.0,'stand','V'],
  ['b1',7.9,17.6,-2.55,'stand',0,'gwait'],['b2',7.6,23.9,-.4,'stand',0,'gcross'],['b3',5.4,21.6,.3,'stand',0,'gwait']].map(([id,x,z,a,k,g,d])=>({id,x,z,a,k,g:g||null,d:d||null})),
 /* what a polished floor or a pane of glass shows here: the lamps of each room, and the day outside */
 see:`vec3 see(vec3 p,vec3 r,float b){
 if(p.z>13.15){float u=clamp(r.y,0.,1.);return mix(vec3(1.05,1.12,1.2),vec3(.42,.66,1.15),u)*1.9;}
 bool c=p.x>4.68,lo=!c&&p.z>4.6;vec3 a=c?vec3(.34,.335,.32):lo?vec3(.27,.26,.24):vec3(.20,.195,.19);float w=0.;
 if(r.y>.02){float t=((c||lo?2.7:3.)-p.y)/r.y;vec3 q=p+r*t;float s=b*t+.004;if(c){float k=mod(q.z+3.1,2.15);w=(1.-smoothstep(.12-s,.12+s,abs(q.x-6.1)))*mix(smoothstep(-s,s,k)*(1.-smoothstep(1.5-s,1.5+s,k)),.7,clamp(s*1.5,0.,1.))*(.12/(.12+s*.35));}
  else if(lo){float d=min(abs(q.z-6.15),abs(q.z-8.95));w=(1.-smoothstep(.05-s,.05+s,d))*(1.-smoothstep(3.1-s,3.1+s,abs(q.x-.5)))*(.05/(.05+s*.35));}
  else{vec2 d=abs(q.xz)-vec2(2.775,1.875);float e=abs(max(d.x,d.y));w=(1.-smoothstep(.075-s,.075+s,e))*(.075/(.075+s*.5));}a+=w*vec3(9.,8.7,8.2);}
 if((c||lo)&&r.z>.02){float t=(13.-p.z)/r.z;vec3 q=p+r*t;float s=b*t+.01;a+=(c?box(q.xy,vec2(6.1,1.17),vec2(.95,1.17),s):box(q.xy,vec2(.5,1.47),vec2(3.7,1.02),s))*vec3(3.0,3.3,3.5);}
 return a;}`,
 /* what can be looked at: [id, name, what the button says, where he stands, where the mark hangs, and the lens: from, at, how wide on a tall screen] */
 objects:[['board','Notice board','Read',6.75,10.2,[7.34,2.28,10.2],[5.95,1.60,10.2],[7.4,1.58,10.2],58],['plan','Tactics screen','Look',3.75,2.05,[4.5,2.36,2.08],[2.55,1.62,2.08],[4.5,1.56,2.08],62],['cups','Trophy cabinet','Look',6.7,-.3,[7.44,2.3,-.3],[5.5,1.52,-.3],[7.6,1.36,-.3],66],['place','Your place','Look',-.4,-2.6,[-.4,2.52,-3.2],[-.4,1.62,-1.75],[-.4,1.42,-3.8],46],['tv','Television','Look',-1.45,5.85,[-1.45,2.34,5.1],[-1.45,1.5,7.2],[-1.45,1.42,5],62]].map(([id,n,v,x,z,m,e,a,f])=>({id,n,v,x,z,m,e,a,f,obj:1})),
 /* signs over the doors and out from the walls: [what it says, which way the arrow points, the middle, which way it is seen from (0 = +z, 1 = +x, 2 = -z, 3 = -x), how wide, read from behind as well] */
 signs:[['Dressing room','',[4.852,2.475,0],1,1.15],['Players’ lounge','',[4.852,2.475,9.3],1,1.15],['Training pitch','up',[6.1,2.505,12.985],2,1.25],['Training pitch','right',[4.545,2.49,0],3,1.25],['Training pitch','left',[4.545,2.475,9.3],3,1.25],['Dressing room','',[5.16,2.28,.98],0,.66,1],['Players’ lounge','',[5.16,2.28,8.36],0,.66,1],['Manager','',[7.07,2.28,2.98],0,.56,1]],
 /* the house from above */map:{box:[-5.2,-4.3,11,22],rooms:[[2,-5.2,13.3,11,22],[0,-4.6,-3.8,4.6,3.8],[1,4.8,-3.8,7.4,13],[3,-3.6,5,4.6,13],[4,7.5,2.6,10.5,7.4]],doors:[[4.7,-.7,4.7,.7],[4.7,8.6,4.7,10],[7.45,3.1,7.45,4.1],[5.15,13.15,7.05,13.15]],names:{1:'Corridor',4:'Manager',3:'Lounge'}},
 balls:[[3.2,24.5],[3.9,25.1],[8.9,23.6],[2.5,26.2],[7.4,27.3],[9.6,26.4]],cones:Array.from({length:12},(_,i)=>[i<6?1.5+i*1.9:1.5+(i-6)*1.9,i<6?28.5:36]),bottles:[[-2.9,.48,-3.42],[-1.15,.48,-3.36],[2.1,.48,-3.45],[.85,.48,3.4],[-4.2,.48,.9],[7.2,.48,9.35],[-2.45,.745,11.5],[.75,.745,11.72],[-1.15,.35,6.5]],
 mugs:[[1.98,.92,5.22],[2.09,.92,5.33],[2.2,.92,5.21],[2.31,.92,5.34],[-1.55,.35,6.72],[-.7,.745,11.3],[.1,.745,11.7],[9.0,.74,5.0]],fruit:[[3.19,1.0,5.24,1],[3.28,1.0,5.3,1],[3.37,1.0,5.23,0],[3.46,1.0,5.31,1],[3.24,1.0,5.37,0],[3.34,1.0,5.38,1],[3.30,1.065,5.30,1],[3.39,1.06,5.31,0]],
 cups:i=>[7.62,(i<4?1.45:.76)+.045,-1.55+(i%4)*.86],
 /* how much of the light is daylight, and how far in it reaches */day:(x,z)=>z>13.1?1:z>4.4&&(x<4.7||z>9)&&x<7.43?cl01((z-9)/4)*.75:0}};
const cl01=v=>Math.max(0,Math.min(1,v));
