/* The boots and the ball: how far the drawn boots are from the surface of the ball, and whether it only changes its mind when a boot is on it.
   Used by the layer in the picture, by the measurement below it and by tools/lab/touch.mjs, so that all three mean the same thing */
export const BALL=.11,BOOT=.045,ON=.09;
export const SIDE={1:'insidan','-1':'utsidan',2:'vristen',3:'sulan'},FOOT=s=>s>0?'vänster':'höger';
/* a boot is a line from the heel to the toes, with a thickness. [left, right] */
export const boots=O=>['ftL','ftR'].map(k=>{const m=O[k],at=(y,z)=>[m[12]+m[4]*y+m[8]*z,m[13]+m[5]*y+m[9]*z,m[14]+m[6]*y+m[10]*z];return[at(-.02,-.05),at(-.02,.15)]});
/* metres from the leather of the boot to the surface of the ball. Below zero they overlap */
export function gapTo([a,b],[x,h,y]){const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=d[0]**2+d[1]**2+d[2]**2||1,t=Math.max(0,Math.min(1,((x-a[0])*d[0]+(h-a[1])*d[1]+(y-a[2])*d[2])/l));return Math.hypot(x-a[0]-d[0]*t,h-a[1]-d[1]*t,y-a[2]-d[2]*t)-BALL-BOOT}
export const low=b=>Math.min(b[0][1],b[1][1]);
/* one step after the other: {k,x,y,vx,vy,bx,by,bz,bvx,bvy,yaw,tap,boots}. null: he lost it there. turn: the step he is asked to turn at, ang: the way he is asked to go */
export function meter(turn=0){
 const R={touches:0,gaps:[],bare:0,push:0,behind:0,through:0,clip:0,n:0,slide:0,stand:0,lost:0,far:0,turnT:null,prop:0,why:[]};let q=null,on=0;
 return{R,skip(){q=null;on=0},add(s){if(!s){R.lost++;q=null;return}s.gap=s.boots.map(b=>gapTo(b,[s.bx,BALL+s.bz,s.by]));const g=Math.min(...s.gap);
  if(q){R.n++;const a=Math.hypot(s.bvx-q.bvx,s.bvy-q.bvy),near=Math.min(g,...q.gap);
   /* more than the grass can do in one step: somebody touched it */
   if(a>.22&&s.bz<.1){R.push+=a;if(near>ON){R.bare+=a;R.why.push([s.k,+a.toFixed(2),+near.toFixed(2)])}if(!on){R.touches++;R.gaps.push(near);if(low(s.boots[s.tap>0?1:0])<.10)R.prop++}else R.gaps[R.gaps.length-1]=Math.min(R.gaps.at(-1),near);on=1}else on=0;
   const sp=Math.hypot(s.vx,s.vy);if(sp>1&&(s.bx-s.x)*Math.sin(s.yaw)+(s.by-s.y)*Math.cos(s.yaw)<-.02)R.behind++;if(Math.hypot(s.bx-s.x,s.by-s.y)>1.1)R.far++;
   const has=i=>Math.abs(s.tap)>.02&&(s.tap>0?0:1)===i;if([0,1].some(i=>s.gap[i]<-.04&&!(Math.abs(s.tap)>.25&&has(i))))R.clip++;
   s.boots.forEach((b,i)=>{const c=q.boots[i],h=Math.min(low(b),low(c)),v=Math.hypot(b[0][0]-c[0][0],b[0][2]-c[0][2])*60;if(h<.075&&Math.abs(b[0][1]-c[0][1])<.008&&!has(i)){R.stand++;R.slide+=Math.min(v,20);if(v<1&&s.gap[i]<-.035)R.through++}});
   if(turn&&s.k>turn&&R.turnT==null&&s.vx*Math.cos(s.ang)+s.vy*Math.sin(s.ang)>.85*sp&&sp>1.5)R.turnT=(s.k-turn)/60}
  q=s},
 end(){const m=R.gaps.slice().sort((a,b)=>a-b);return{...R,med:m.length?m[m.length>>1]:0,p90:m.length?m[Math.floor(m.length*.9)]:0,worst:m.at(-1)||0,barePct:R.push?100*R.bare/R.push:0,slideMs:R.slide/Math.max(1,R.stand),clipPct:100*R.clip/Math.max(1,R.n),propPct:100*R.prop/Math.max(1,R.touches)}}}}
