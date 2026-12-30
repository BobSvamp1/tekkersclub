// Convert the pitch-space push to the player's own left and forward axes.
function g3Contact(p,J){
 const x=p.bumpX||0,y=p.bumpY||0,w=hyp3(x,y);
 if(w<.001)return;
 const cs=Math.cos(J.yaw),sn=Math.sin(J.yaw),side=x*cs-y*sn,front=x*sn+y*cs;
 J.roll-=.42*side;J.lean+=.32*front;J.tw+=.24*side;
 J.drop+=.13*w;J.lift*=1-.48*w;J.ab+=.21*w;
 J.abL+=.46*Math.max(0,side);J.abR+=.46*Math.max(0,-side);
 J.el+=.32*w;J.er+=.32*w;J.hp-=.13*front;
}
// A running arm can reach past the simulation's collision radius. Fold it
// before shoulder contact, using the same pitch positions in a replay.
function g3Duel(p,J){
 const cs=Math.cos(J.yaw),sn=Math.sin(J.yaw),carrier=p===M.carrier,own=hyp3(p.vx*68000,p.vy*105000);
 let left=0,right=0,front=0,back=0,run=0;
 for(const q of M.pl){
  if(q.side===p.side||q.gone||q.pose==='slide'||q.pose==='fall'||q.pose==='dive')continue;
  const dx=(q.x-p.x)*68;
  if(Math.abs(dx)>=1.5)continue;
  const dz=(q.y-p.y)*105,d2=dx*dx+dz*dz;
  if(d2>=2.25)continue;
  const d=Math.sqrt(d2),pressure=1-g3Ramp(d,.82,1.5);
  const lateral=(dx*cs-dz*sn)/Math.max(.01,d),forward=(dx*sn+dz*cs)/Math.max(.01,d);
  // Opponents on opposite sides constrain both elbows without summing forces.
  left=Math.max(left,pressure*clamp(2*lateral,0,1));
  right=Math.max(right,pressure*clamp(-2*lateral,0,1));
  front=Math.max(front,pressure*forward);back=Math.max(back,-pressure*forward);
  /* side by side at speed, one of them on the ball: they lean on each other from the hips */
  if(own>2.6&&(carrier||q===M.carrier)&&Math.abs(forward)<.75){const v=hyp3(q.vx*68000,q.vy*105000),c=v>2?(p.vx*q.vx*4.624e9+p.vy*q.vy*1.1025e10)/(own*v):0;if(c>.55)run+=Math.sign(lateral)*pressure*g3Ramp(c,.55,.85)*(.08+1.25*clamp(d-.72,0,.12))/* no closer than their shoulders allow */}
 }
 const w=Math.max(left,right,front,back);
 if(!w)return;
 const side=left-right;
 J.drop=Math.max(J.drop,(carrier?.14:.11)*w);
 J.lift*=1-.55*w;
 J.roll+=(.12*side-J.roll)*w*.85;if(run){run=clamp(run,-.24,.24);J.roll-=run;J.hipRoll=(J.hipRoll||0)+.2*run;J.drop+=.12*Math.abs(run)}
 /* holding a man off with his back: feet wide, low, an arm out to feel where he is */
 if(carrier&&own<2.2&&back>.05){const k=clamp(back*1.6,0,1);J.drop=Math.max(J.drop,.17*k);J.lean+=.10*k;J.tlr+=.13*k;J.trr+=.13*k}
 J.tw+=(carrier?.24:-.16)*side;
 J.hy=clamp(J.hy+.15*side,-1.05,1.05);
 // Check a forward lean when opponents meet head on. A player protecting
 // the ball can still lean forward into space when pressured from behind.
 J.lean+=(-.17-J.lean)*front+.10*back;
 const nearL=Math.max(left,front),nearR=Math.max(right,front);
 J.abL+=(.055-J.ab-J.abL)*nearL;J.abR+=(.055-J.ab-J.abR)*nearR;if(carrier&&own<2.2&&back>.05){const k=clamp(back*1.6,0,1)*(1-front);J.abL=Math.max(J.abL,.85*k);J.abR=Math.max(J.abR,.85*k);J.al+=(.35-J.al)*k;J.ar+=(.35-J.ar)*k}
 J.tuckL=.34*left;J.tuckR=.34*right;
 const guard=carrier?-.36:-.18;
 J.al+=(guard+.48*front-J.al)*nearL;J.ar+=(guard+.48*front-J.ar)*nearR;
 J.el+=(1.08-J.el)*nearL;J.er+=(1.08-J.er)*nearR;
}
// Use the ball from the current frame (also in replays). The boot can
// reach the ball, but it cannot drag the simulation or stretch the leg.
/* the boot that has the ball. Its place, its side and its moment come from the plan of the touch itself (Dribbling.mjs), never from a guess made here.
   J.touch: where the ankle has to be so that this side of the boot is against the ball, and how far the foot is turned */
const G3BOOT={fore:.10,side:.052,tip:.075};
function g3BallFoot(p,J,b){
 const tap=p.tap||0;if(!tap||p.tcx==null)return;
 const f=Math.sign(tap),w=Math.min(1,Math.abs(tap)),PS=G3C.PS,n=p.tcn||0,sf=p.surf||2,wr=a=>Math.atan2(Math.sin(a),Math.cos(a)),r=wr(n-J.yaw),x=p.x*68+p.tcx,z=p.y*105+p.tcy;
 /* turned out as far as a hip goes, turned in much less */const out=a=>clamp(a*f,-.55,1.05)*f;
 let yaw,rad=G3BOOT.side,y=.055*PS,pitch=0,fore=G3BOOT.fore*PS,X,Z;
 if(sf===4){/* through the air, on a way of its own */yaw=out(wr(n-J.yaw)+f*.12);const a=J.yaw+yaw,h=p.tcs||0;y=.055*PS+h*PS;pitch=h>.08?.10:-.02;X=x-Math.sin(a)*fore*.4;Z=z-Math.cos(a)*fore*.4}
 else if(sf===3){/* the sole on top of it: the boot lies over the ball, toes up */yaw=out(clamp(r*f>0?.25:-.1,-.3,.5)*f);const a=J.yaw+yaw;y=2*G3C.BR+.050*PS+(1-w)*.05;pitch=-.16;X=x-Math.sin(a)*fore*.75;Z=z-Math.cos(a)*fore*.75}
 else{
  yaw=sf===2?out(r-f*.12):sf===1?out(r+f*1.25):out(r-f*.95);if(sf===2){rad=G3BOOT.tip;pitch=.20}
  const a=J.yaw+yaw,d=G3C.BR+rad*PS+/* it comes to the ball from behind, never through it */(p.tcs>0?.10*(1-w):0);
  X=x-Math.sin(n)*d-Math.sin(a)*fore*(sf===2?1.2:.75);Z=z-Math.cos(n)*d-Math.cos(a)*fore*(sf===2?1.2:.75);y+=.028*PS+(p.tcs>0&&Math.abs(r)>1.3?.16*Math.sin(Math.PI*w):0)}
 J.touch={foot:f,w,x:X,y,z:Z,yaw,pitch};
 J.drop=Math.max(J.drop,.07*w);J.hp+=.09*w;
}
function g3Carry(p,J,u,side,ball){
 const pz=p.pose==='wobble'?null:p.pose;if(!pz||pz==='trap'){if(!pz)g3BallFoot(p,J,ball);return}
 const dx=(ball.x-p.x)*68,dz=(ball.y-p.y)*105,dist=Math.hypot(dx,dz),reach=clamp((.96-dist)/.32,0,1);
 if(!reach||ball.z>.1)return;
 const sn=Math.sin(J.yaw),cs=Math.cos(J.yaw);
 let foot=side,w=0,height=.105,back=.155+.09*G3C.PS,lateral=.045;
 if(pz==='drag'){
  w=Math.sin(Math.PI*u);height=.41;back=.105;lateral=.015;
 }else if(pz==='stepover'){
  const t=(u*2)%1;foot=u<.5?side:-side;w=Math.sin(Math.PI*t);
  lateral=.33*(2*t-1);height=.14+.31*w;back=.16;
 }else if(pz==='body'||pz==='skill'){
  w=.8*Math.sin(Math.PI*u);back=.27;
 }else return;
 if(dx*sn+dz*cs<-.1)return;
 const weight=w*reach;
 J.carry={foot,weight,turn:-foot*.55,x:ball.x*68-back*sn+foot*lateral*cs,
  y:height+ball.z*3.2,z:ball.y*105-back*cs-foot*lateral*sn};
 J.drop=Math.max(J.drop,.08*weight);
 J.tw-=foot*weight*.13;J.roll+=foot*weight*.08;J.hp+=.09*weight;
}
// Pose time is stored in the replay. Use the same curves at every speed.
function g3Ramp(u,start,end){
 const v=clamp((u-start)/(end-start),0,1);
 return v*v*(3-2*v);
}
// Keep the reach through the save window, then fold the lower arm and
// draw one knee under the body. The simulation still owns the dive timer.
function g3Dive(J,u,dd,far,low=0){const one=Math.abs(dd)>1.5?1:0;dd=Math.sign(dd)||1;if(one)far=Math.max(far,.6);
 const side=dd*(Math.cos(J.yaw)>=0?1:-1);
 const reach=g3Ramp(u,0,.24-.05*low),land=g3Ramp(u,.43-.10*low,.65-.08*low);
 const rise=g3Ramp(u,.63,.94),stand=g3Ramp(u,.83,1);
 const brace=land*(1-rise),kneel=rise-stand,active=1-stand;
 const flight=clamp((u-.06)/.55,0,1);
 J.groundAction=true;
 J.air=(.53+.22*far)*4*flight*(1-flight)*(1-.86*low);
 J.br=-side*(1.48+.06*low)*g3Ramp(u,.015,.41-.19*low)*(1-rise);
 J.drop=.15*(1-g3Ramp(u,0,.14))+.13*brace+.32*kneel;
 J.lift=0;J.roll=0;J.lean=J.lean*stand+.29*kneel;
 J.tw=J.tw*stand+side*(.29*brace+.14*kneel);
 J.hp=.14*kneel-.16*brace;
 J.ab=.13+.34*brace+.16*kneel;
 const arm=-2.85*reach*(1-land*(1-.45*low*(1-rise)))-.56*brace-.48*kneel;
 J.al=J.al*stand+arm-.31*side*brace;J.ar=J.ar*stand+arm+.31*side*brace;
 J.el=J.er=.12+.83*brace+.48*kneel+.23*stand;
 J.tl=J.tl*stand-.13*active-.53*kneel+.18*side*reach*(1-rise);
 J.tr=J.tr*stand-.13*active-.53*kneel-.18*side*reach*(1-rise);
 J.kl=J.kl*stand+.26*active+(.46+.26*side)*brace+.32*kneel;
 J.kr=J.kr*stand+.26*active+(.46-.26*side)*brace+.32*kneel;
 /* the upper leg is drawn up in the flight, the lower one drives away from the ground */
 /* the last few centimetres: one hand all the way out, the shoulder pushed after it, the other arm bent out of the way. Along the ground the lower hand, in the air the upper one */
 if(one){const q=reach*(1-land),lo=low>.5,a=(side>0)===lo?'l':'r',b=a==='l'?'r':'l';J['a'+a]-=.28*q;J['e'+a]*=1-.9*q;J['a'+b]+=1.15*q;J['e'+b]+=1.05*q;J.tw+=(a==='l'?-1:1)*.30*q;J.hp-=.18*q}
 /* high up his back is arched, along the ground he is curled round the ball */
 J.lean+=(low>.5?.16:-.20*(1-low))*reach*(1-rise)*(1-.6*land);
 const fl=reach*(1-rise);if(side>0){J.tr-=.62*fl;J.kr+=.85*fl;J.tl+=.14*fl}else{J.tl-=.62*fl;J.kl+=.85*fl;J.tr+=.14*fl}
}
/* standing tackles. 1: square up to him and block it with the inside of the foot. 2: a long toe poke, leg stretched straight out.
   3: shoulder to shoulder, the far leg hooked round in front of him. 4: two quick jabs on the spot */
function g3Tackle(J,u,dd,v){const E=x=>{x=clamp(x,0,1);return x*x*(3-2*x)},R=dd>0,q=v===4?Math.sin(Math.PI*Math.min(1,u*1.08)):E(u/.30)*(1-E((u-.56)/.44)),mix=(k,x)=>{J[k]+=(x-J[k])*q},
  /* a: the leg that goes for the ball, b: the one that carries him */leg=(t,k,ab,t2,k2,ab2)=>{mix(R?'tr':'tl',t);mix(R?'kr':'kl',k);mix(R?'trr':'tlr',ab);mix(R?'tl':'tr',t2);mix(R?'kl':'kr',k2);mix(R?'tlr':'trr',ab2)},arm=(a,ab,el,a2,ab2,el2)=>{mix(R?'ar':'al',a);mix(R?'abR':'abL',ab);mix(R?'er':'el',el);mix(R?'al':'ar',a2);mix(R?'abL':'abR',ab2);mix(R?'el':'er',el2)};
 J.groundAction=true;J.gw=q;
 if(v===1){leg(-.52,.34,.58,-.02,.42,.34);arm(.10,1.05,.35,-.10,.95,.40);mix('lean',.20);mix('tw',dd*.42);mix('roll',dd*.20);J.drop=Math.max(J.drop,.13*q);mix('hp',.48)}
 else if(v===2){leg(-1.34,.06,.05,.74,.62,.10);arm(.75,.35,.35,-1.05,.40,.45);mix('lean',.10);mix('tw',-dd*.42);mix('roll',dd*.10);J.drop=Math.max(J.drop,.34*q);mix('hp',.40)}
 else if(v===3){const w=E((u-.12)/.34);leg(-1.08+.12*w,.95-.80*w,.80-1.32*w,.24,.50,.20);arm(.35,.35,.7,-.30,1.05,.35);mix('lean',.20);mix('tw',dd*(.45-1.25*w));mix('roll',-dd*.34);J.drop=Math.max(J.drop,.17*q);mix('hp',.38)}
 else{const w=Math.abs(Math.sin(2*Math.PI*u));leg(-.25-.72*w,.80-.72*w,.10,.02,.34,.12);arm(-.15,.42,.95,-.25,.42,.95);mix('lean',.12);mix('tw',-dd*.22*w);J.drop=Math.max(J.drop,.07*q);mix('hp',.5)}}
/* sliding tackles besides the one on the side. 1: the leg sweeps round like a hook while he props himself on one hand.
   2: down on one knee, the other leg a wall in front of the ball, and quickly up. 3: at full stretch after a man who is getting away, sitting back on one thigh */
function g3Slide(J,u,dd,v){const E=x=>{x=clamp(x,0,1);return x*x*(3-2*x)},R=dd>0,up=v===2?.40:.46,q=E(u/.20)*(1-E((u-up)/(v===2?.40:.44))),g=E((u-up)/.16)*(1-E((u-.80)/.20)),mix=(k,x)=>{J[k]+=(x-J[k])*q},
  leg=(t,k,ab,t2,k2,ab2)=>{mix(R?'tr':'tl',t);mix(R?'kr':'kl',k);mix(R?'trr':'tlr',ab);mix(R?'tl':'tr',t2);mix(R?'kl':'kr',k2);mix(R?'tlr':'trr',ab2)},arm=(a,ab,el,a2,ab2,el2)=>{mix(R?'ar':'al',a);mix(R?'abR':'abL',ab);mix(R?'er':'el',el);mix(R?'al':'ar',a2);mix(R?'abL':'abR',ab2);mix(R?'el':'er',el2)};
 J.groundAction=true;J.recovering=E((u-.78)/.22);
 if(v===1){const w=E((u-.10)/.30);J.br=-dd*1.26*q;J.piv=.10;leg(-1.30,.10,.50-.95*w,-.55,2.05,.05);arm(-.75,.75,.35,.70,.10,1.35);mix('lean',.10);mix('tw',dd*(.45-.9*w));mix('hp',.15)}
 else if(v===2){J.br=dd*.16*q;leg(-1.18,.42,.22,.30,1.95,.10);arm(-.35,.85,.4,.30,.75,.35);mix('lean',.34);mix('tw',dd*.22);J.drop=Math.max(J.drop,.30*q);mix('hp',.35)}
 else{J.bp=-.78*q;J.br=dd*.34*q;J.piv=.10;leg(-.86,.04,.06,-.95,1.72,.16);arm(-.55,.65,.25,.85,.40,.18);mix('lean',.24);mix('tw',-dd*.20);mix('hp',.55)}
 /* one leg under him, hand on the grass, and away */
 if(g>0){const m=(k,x)=>{J[k]+=(x-J[k])*g};m(R?'tr':'tl',-1.15);m(R?'kr':'kl',1.25);m(R?'tl':'tr',.10);m(R?'kl':'kr',1.55);m('lean',.52);m('al',-.5);m('ar',-.5);J.drop=Math.max(J.drop,.24*g)}}
function g3GroundAction(J,u,side,slide){
 const down=g3Ramp(u,0,slide?.22:.34),up=g3Ramp(u,slide?.39:.51,slide?.92:.86);
 const floor=down*(1-up),peak=slide?.74:.79;
 const recover=g3Ramp(u,slide?.45:.52,peak)*(1-g3Ramp(u,peak,1));
 const brace=Math.sin(Math.PI*clamp(u/(slide?.22:.34),0,1));
 const weight=down*(1-g3Ramp(u,.82,1)),right=side>0;
 // The trailing leg and supporting arm follow the initial impact.
 const impact=g3Ramp(u,slide?.16:.26,slide?.29:.39)*(1-g3Ramp(u,.4,.65));
 J.groundAction=true;
 // Keep weight on the bent leg through the first step back into play.
 const settle=g3Ramp(u,.76,1);
 J.drop=.10*brace+.24*recover+.085*settle;
 J.recovering=settle;
 J.lift=.055*floor;
 J.bp=slide?0:1.42*floor;J.br=(slide?-1.39:.15)*side*floor;
 J.piv=slide?.085:.115;J.lean=J.lean*(1-weight)+.21*brace+.22*recover-(slide?.17:0)*floor;
 J.tw=J.tw*(1-weight)+side*(.18*recover+(slide?.09:.28)*impact);
 J.lean+=.095*settle;
 J.hp=-.28*floor+.16*recover;
 // Trailing knee tucks under the hips before the player stands.
 const lead=(slide?-1.19:-.11)*floor-.36*recover;
 const trail=(slide?-.43:.12)*floor-.72*recover;
 const knee=(slide?.12:.49)*floor+.25*recover;
 const tuck=(slide?1.39:.78)*floor+.85*recover+.32*impact;
 J.tl=J.tl*(1-weight)+(right?trail:lead);J.tr=J.tr*(1-weight)+(right?lead:trail);
 J.kl=J.kl*(1-weight)+(right?tuck:knee);J.kr=J.kr*(1-weight)+(right?knee:tuck);
 // Folding the lower elbow keeps the supporting glove from propping the
 // whole pelvis up. Bring the trailing boot level with the supporting hip.
 if(slide){
  J.ab+=.28*brace-.17*floor;
  if(right){J.tlr=-.08*floor;J.abR=.93*floor}
  else{J.trr=-.08*floor;J.abL=.93*floor}
 }else J.ab+=.27*floor+.28*brace;
 J.al=J.al*(1-weight)-(slide?(right?.55:-.28):.25)*floor-.47*recover;
 J.ar=J.ar*(1-weight)-(slide?(right?-.28:.55):.25)*floor-.47*recover;
 J.el=J.er=.25+(slide?.45:1.85)*floor+.53*recover;
 J.al-=.32*side*impact;J.ar+=.32*side*impact;
 if(right)J.er-=.23*impact;else J.el-=.23*impact;
}
function g3Aerial(J,u,side,pose,aer){
 const nod=pose==='nod',header=pose==='header';
 const t=clamp((u-.14)/.56,0,1),flight=nod?0:4*t*(1-t);
 const load=nod?0:g3Ramp(u,0,.09)*(1-g3Ramp(u,.09,.16));
 const land=nod?0:g3Ramp(u,.69,.79)*(1-g3Ramp(u,.79,1));
 const hit=nod?g3Ramp(u,.10,.36)*(1-g3Ramp(u,.42,.85)):header?g3Ramp(u,.32,.45)*(1-g3Ramp(u,.45,.67)):0;
 const weight=clamp(flight+land+load+hit,0,1);
 J.drop=.13*load+.18*land+.08*hit*(nod?1:0);
 J.lift=(.39+.10*aer)*flight;
 J.lean=J.lean*(1-weight)-.18*flight+.29*hit+.19*(land+load);
 J.hp=-.15*flight+.43*hit+.10*land;
 J.tw+=side*.12*hit;
 J.tl=J.tl*(1-weight)-(side>0?.66:.18)*flight;
 J.tr=J.tr*(1-weight)-(side>0?.18:.66)*flight;
 J.kl=J.kl*(1-weight)+(side>0?1.22:.83)*flight;
 J.kr=J.kr*(1-weight)+(side>0?.83:1.22)*flight;
 J.al=J.al*(1-weight)+.4*load-1.42*flight-.48*land;
 J.ar=J.ar*(1-weight)+.4*load-1.28*flight-.48*land;
 J.ab+=.46*flight+.32*land+.15*hit;
 J.el+=.39*flight;J.er+=.39*flight;
}
// Blend the upper body back into locomotion without delaying ball contact
// or moving a planted boot. Discard history across cuts and replay boundaries.
const G3UPPER=['lean','tw','roll','al','ar','el','er','ab','abL','abR','hp','hy'];
function g3Recover(st,J,p,elapsed,now,replay){
 const last=st.lastPose;
 const cut=!last||st.replay!==replay||now-st.drawTime>180||now<st.drawTime||
  Math.abs(p.x-st.drawX)>.06||Math.abs(p.y-st.drawY)>.04;
 if(cut)st.mok=0;/* a cut starts from the new pose: nobody gets up from where he lay before it */
 if(cut||p.pose)st.rise=0;
 else if(last.recovering)st.rise=last.recovering;
 if(st.rise){
  st.rise=Math.max(0,st.rise-elapsed/225);
  const load=g3Ramp(st.rise,0,1);
  J.drop=Math.max(J.drop,.085*load);
  J.lift*=1-.65*load;
 }
 if(cut||p.pose)st.blendFrom=null;
 else if(st.action||st.gait!==st.mode){st.blendFrom=last;st.blendTime=0}
 if(st.blendFrom){
  st.blendTime+=elapsed;
  const w=g3Ramp(st.blendTime,0,135);
  if(w>=1)st.blendFrom=null;
  else for(const key of G3UPPER)J[key]=st.blendFrom[key]*(1-w)+J[key]*w;
 }
 st.lastPose=J;st.action=p.pose;st.gait=st.mode;st.replay=replay;
 st.drawTime=now;st.drawX=p.x;st.drawY=p.y;
}
// Gather at chest height, cushion with bent knees and turn the forearms
// inward. A short distribution uses the same release clock as the ball.
function g3KeeperGrip(J,p,u,throwing){
 const settle=throwing?1:g3Ramp(u,0,.24);
 const give=throwing?0:Math.sin(Math.PI*clamp(u/.32,0,1));
 const hit=p.kickTo?.hit??210;
 const release=throwing?g3Ramp(p.pt,0,hit):0;
 const follow=throwing?g3Ramp(p.pt,hit,p.pd):0;
 J.drop=.046+.064*give-.022*release-.02*follow;
 J.lean=.10+.12*give+.16*follow;
 J.tw=.08*settle-.25*release+.32*follow;
 J.hp=.17-.13*settle+.08*give;
 J.ab=.012+.12*follow;
 J.grip=(.29-.054*release)*(1-follow);
 J.al=J.ar=-.98+.32*settle-1.33*release+1.71*follow;
 J.el=J.er=1.14+.26*give-.58*release-.23*follow;
}
/* one situation, several ways to do it: where the opponent is and which way he runs decides which movements fit, and they take turns.
   Only for the eye: the match itself does not know about it */
function g3Vary(p,st,pose,sp){if(typeof window!=='undefined'&&window.__vr!=null)return window.__vr;
 const c=Math.cos(st.yaw),s=Math.sin(st.yaw),R=(x,y)=>{const a=(x-p.x)*68,b=(y-p.y)*105;return[a*c-b*s,a*s+b*c]},go=(k,L)=>{const V=M.vc||(M.vc={});k=pose+k;V[k]=(V[k]==null?(p.k|0)%L.length:V[k])+1;return L[V[k]%L.length]};
 let q=null,d=3.2;for(const o of M.pl){if(o.side===p.side||o.gone||!o.slot)continue;const e=Math.hypot((o.x-p.x)*68,(o.y-p.y)*105);if(e<d){d=e;q=o}}
 const[l,f]=q?R(q.x,q.y):[0,9],ov=q?Math.hypot(q.vx*68000,q.vy*105000):0,cs=q&&sp>1.2&&ov>1.2?(p.vx*q.vx*68*68+p.vy*q.vy*105*105)*1e6/(sp*ov):0;
 if(pose==='lunge')return!q||d>2.7?go('n',[4,2]):cs>.45?Math.abs(l)>f*.8?go('a',[3,0]):go('c',[2,0,3]):f>Math.abs(l)?go('f',[1,4,2,1]):go('s',[0,3,1]);
 if(pose==='slide')return!q?go('n',[3,0]):cs>.45?go('c',[3,0,1]):cs<-.35?go('f',[2,1]):go('s',[1,0,2,3]);
 if(pose==='stagger')return q&&q.pose==='slide'?go('o',[1,2,1]):f<-.2?go('b',[2,0]):go('s',[3,0,2]);
 if(pose==='fall')return f<-.2?go('b',['trip','fall']):go('s',['back2','trip','fall']);
 if(pose==='trap')return p.trk!=null&&!M.rep?p.trk:sp<1.7?go('n',[1,0]):go('r',[0,2,0]);
 if(pose==='skill'){const k=p.e&&p.e.skill&&p.e.skill.k;return k==='cro'||k==='nut'?0:1}
 if(pose==='drag')return go('d',[0,1]);
 if(pose==='kick'&&p.slot&&p.kickTo){const y=p.kickTo.style,[tl,tf]=R(p.kickTo.x,p.kickTo.y),a=Math.abs(Math.atan2(tl,tf));if(y==='short'&&a>2.15&&sp<5.5)return'heel';
  if(y==='shot'||y==='power'||y==='placed')return q&&d<1.9&&f>.2&&Math.abs(l)<f?'toe':q&&d<1.5?'fend':go('k',['hop',0])}
 return 0}
