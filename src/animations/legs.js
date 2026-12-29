// A stride is recorded in distance units by e2Move. During stance, cancel the
// hip's forward travel. During recovery the heel rises before the knee drives.
function g3RunLeg(an,J,i,d,H,st){
 const t=J.cycle+i*.5,phase=t-Math.floor(t+.5),end=J.stance;
 const span=1-2*end,u=phase>=end?(phase-end)/span:(phase+1-end)/span;
 let z=-phase*J.step,height=0,pitch=0;
 if(Math.abs(phase)>end){
  const swing=Math.sin(Math.PI*u),arc=swing*swing;
  z=J.step*(u*u*(3-2*u)-end-span*u);
  height=arc*(.18+.19*J.pace)*(1+.55*Math.cos(Math.PI*u));
  pitch=arc*(.45+.32*J.pace+.52*Math.cos(Math.PI*u));
 }
 const B=G3B,y=B.hip-.02-d+J.lift-.055-height;
 const len=clamp(Math.hypot(y,z),.1,B.th+B.sh-.002);
 const knee=Math.acos(clamp((len*len-B.th*B.th-B.sh*B.sh)/(2*B.th*B.sh),-1,1));
 const thigh=-Math.atan2(z,y)-Math.atan2(B.sh*Math.sin(knee),B.th+B.sh*Math.cos(knee));
 an[1]+=(thigh-an[1])*J.runWeight;
 an[2]+=(knee-an[2])*J.runWeight;
 an[3]+=(pitch-thigh-knee-an[3])*J.runWeight;
 if(!st)return;
 // Keep the planted ankle at the same pitch coordinate through a turn.
 // Release smoothly on toe-off, cuts beyond reach and replay discontinuities.
 const key=i?'stanceR':'stanceL',cycle=Math.floor(t+.5),sx=i?-1:1;
 if(Math.abs(phase)<=end){
  if(st[key]?.cycle!==cycle||phase<st[key].phase||Math.hypot(st[key].x-H[12],st[key].z-H[14])>.65){
   st[key]={cycle,x:H[12]+H[8]*z,z:H[14]+H[10]*z};
  }
  st[key].phase=phase;
 }
 const foot=st[key];
 if(!foot||foot.cycle!==cycle||phase< -end||phase>=end+.09){st[key]=null;return}
 const reach=Math.hypot(foot.x-H[12],foot.z-H[14]);
 const release=clamp((phase-end)/.09,0,1);
 const weight=J.runWeight*(1-release*release*(3-2*release))*clamp((.55-reach)/.18,0,1);
 if(weight>0){
  const planted=g3LegA(H,sx,[foot.x,G3C.PS*.055,foot.z],-1);
  for(let j=0;j<4;j++)an[j]+=(planted[j]-an[j])*weight;
 }
}
// Acceleration in the player's direction of travel, sampled by the fixed 60 Hz
// simulation. The renderer and replay only consume these two filtered signals.
