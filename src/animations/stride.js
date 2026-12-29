/* Math.hypot guards against numbers no pitch has, and costs ten times as much */
function hyp3(a,b,c){return c===undefined?Math.sqrt(a*a+b*b):Math.sqrt(a*a+b*b+c*c)}

/* The simulation counts short, quick steps: with the ball that is right (each touch belongs to a step), but at full speed it made
   five to six steps a second. Without the ball the picture takes slightly longer strides (much longer ones looked like leaping), and falls back in step with the simulation when he gets it. */
/* how this man moves, always the same for him: from his build, his pace and something that is only his. Long strides or quick ones, arms high or low,
   how far he leans, how high the heels come. Late in the match the ones with less in the tank run heavier */
function g3Style(p){const b=g3Build(p),c=p.ref?null:P[p.id];if(p.gst&&p.gst.id===b.id)return p.gst;const h=hsh((b.id|0)*31+7),r=n=>((h>>>n)&255)/255-.5,st=c&&c.st||[70,70,70,70,70,70],pac=clamp((st[0]-70)/25,-1,1);
 return p.gst=p.ref?{id:b.id,str:1,bow:0,el:0,arm:0,heel:1,phy:70}:{id:b.id,str:clamp(1+(b.height-1)*.7+.08*r(0)-.015*pac,.93,1.08),bow:.07*r(4)+.025*pac,el:.5*r(8),arm:.10*r(12)+.05*(b.limb-1)*4,heel:clamp(1+.9*r(16)+.35*pac,.4,1.7),phy:st[5]}}
const g3Late=p=>{/* what is left in the tank, the same number the bench sees */const q=M&&M.e2&&!M.hq&&!p.ref&&M.sta&&M.sta[p.side]?M.sta[p.side][p.slot]:100;return clamp((72-(q??100))/40,0,1)};
function g3Stride(p,st,sp,ms){
 const own=p===M.carrier,want=own||st.mode||p.slot===0?1:1+(1.07*g3Style(p).str*(1-.04*g3Late(p))-1)*g3Ramp(sp,1.9,4.6),d=st.lph==null?9:p.ph-st.lph;st.lph=p.ph;
 st.rat=(st.rat||1)+(want-(st.rat||1))*(1-Math.exp(-ms/180));
 if(st.ph==null||d<-.01||d>2){st.ph=p.ph;return}
 st.ph+=d/st.rat;
 if(own){let e=p.ph+.5-st.ph;e-=Math.round(e/(2*Math.PI))*2*Math.PI;st.ph+=clamp(e,-.4*d,.4*d)}
}
/* The foot he strikes with. First of all the one the ball lies at, seen the way he is going to play it; then the one that is swinging forward, so he hits it in his
   stride; to somebody on his left he uses the inside of the right foot, and the other way round; and when it is all the same, his better foot. Kept with the kick, so the replay shows the same foot. */
const footOf=p=>{const c=p.slot&&custOf(p.id);return c&&c.ft==='L'?-1:c&&c.ft==='R'?1:Math.abs(Math.imul(p.id|0,40503)>>4)%100<22?-1:1};
function g3Foot(p,st,sp){const k=p.pose==='kick'||p.pose==='trap';if(!k){st.kp=null;return}
 if(st.kp===p.pose&&p.pt>=st.kt){st.kt=p.pt;return}st.kp=p.pose;st.kt=p.pt;const T=p.kickTo||{};let d=T.ft;
 if(d==null){d=p.dd<0?-1:1;const kick=p.pose==='kick'&&p.kickTo&&M.e2&&!p.ref;let run=0;
  if(sp>2&&!p.ref&&M.e2){const a=st.ph/(2*Math.PI)-.5+Math.max(0,(T.hit??105)-p.pt)/1000*sp/(strideLength(sp)*(st.rat||1));run=a-Math.floor(a)>.5?-1:1;d=run}
  if(kick){const bx=M.ball.x*68-p.x*68,by=M.ball.y*105-p.y*105,fx=T.x*68-p.x*68,fy=T.y*105-p.y*105,fl=hyp3(fx,fy)||1,
    /* metres to the right of him, once he has turned to where he plays it, and as he stands now */side=(-bx*fy+by*fx)/fl,now=-(bx*Math.cos(st.yaw)-by*Math.sin(st.yaw)),turn=Math.atan2(Math.sin(Math.atan2(fx,fy)-st.yaw),Math.cos(Math.atan2(fx,fy)-st.yaw)),
    v=clamp(side/.16,-1,1)*.9+clamp(now/.16,-1,1)*.9+run*.75+clamp(turn,-1,1)*.55+footOf(p)*.5;d=v<0?-1:1}
  if(p.kickTo)T.ft=d}
 /* the boot he has already put out for it */if(p.pose==='trap'&&st.rk)d=st.rk;
 st.kd=d}
function g3Balance(J,p,sp,s,mode){
 const drive=p.drive||0,cut=p.cut||0,brake=Math.max(0,-drive),push=Math.max(0,drive);
 const lateral=Math.abs(cut),targetLoad=Math.min(1,brake+.72*lateral);
 // A planted leg compresses quickly and unloads more slowly after the cut.
 const state=p.g3||{},prior=state.kneeLoad??0;
 const load=state.kneeLoad=prior+(targetLoad-prior)*(1-Math.exp(-(state.mvdt??.016)/(targetLoad>prior?.048:.105)));
 // Absorb a stop with bent knees. Open the outside arm and lead a cut with
 // the shoulders. Defenders shuffling face the ball rather than their velocity.
 J.drop+=.115*load+.024*push;
 /* the whole body leans from the boots up: into a sprint, back on the heels to stop, inwards round a bend */
 {const k=g3Ramp(sp,.4,3);const st=p.g3||{},w=1-Math.exp(-(st.mvdt??.016)/.11);J.inF=st.inF=(st.inF||0)+((.095*push-.105*brake)*k-(st.inF||0))*w;J.inS=st.inS=(st.inS||0)+((mode?0:(.145)*cut*k)-(st.inS||0))*w
  /* but never into the man beside him: shoulder to shoulder there is only room to lean away */
  if(M&&M.pl&&(J.inF||J.inS))for(const q of M.pl){if(q===p||q.gone||q.pose==='slide'||q.pose==='fall')continue;const dx=(q.x-p.x)*68;if(dx>1.5||dx<-1.5)continue;const dz=(q.y-p.y)*105,d=hyp3(dx,dz);if(d>1.5||d<.01)continue;const c=Math.cos(J.yaw),n=Math.sin(J.yaw),a=(dx*c-dz*n)/d,f=(dx*n+dz*c)/d,over=J.inS*a+J.inF*f-Math.max(0,d-.74)*.36;if(over>0){J.inS-=over*a;J.inF-=over*f}}}
 J.lift*=1-.65*load;
 J.ab+=.18*brake;
 if(mode)return;
 J.lean=clamp(J.lean+.16*push-.23*brake,-.15,.42);
 // Shift the pelvis into a turn while the outside boot still supports it.
 const speed=g3Ramp(sp,.6,5),plant=speed*(1-s*s);
 J.hipRoll=(J.hipRoll||0)-.075*cut*speed;
 J.hipYaw=(J.hipYaw||0)+.10*cut*speed;
 // Take the load over the supporting boot and damp the airborne bounce.
 const compression=plant*lateral;
 J.drop+=.035*plant*load+.044*compression;
 J.lift*=1-.36*speed*lateral;
 J.lean+=.055*compression;
 J.tw+=.07*plant*cut;
 J.roll-=(.15+.12*speed)*cut;
 J.hp+=.09*brake;
 J.tw+=.20*cut;
 J.hy=clamp(J.hy+.22*cut,-1.05,1.05);
 // Shielding already extends one arm. Blend by maximum to avoid stacking poses.
 J.abL=Math.max(J.abL,-.38*cut);J.abR=Math.max(J.abR,.38*cut);
 const pump=.14*push*s*Math.min(1,sp/3);
 J.al+=pump-.15*brake;J.ar-=pump+.15*brake;
 J.el+=.16*push;J.er+=.16*push;
}
