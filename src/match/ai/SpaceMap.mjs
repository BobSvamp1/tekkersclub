// The pitch as a coarse grid, 12 by 18 squares. For every square: how many
// seconds the nearest man of a side needs to get there. A square the others
// reach late is open. Runs, places between the lines and the defence read it.
export function spaceMap(men,out){
 const M=out||[new Float32Array(216),new Float32Array(216)];
 M[0].fill(9);M[1].fill(9);
 for(const m of men){
  // where he will be when he has seen it and turned
  const X=m.x+m.vx*.35,Y=m.y+m.vy*.35,A=M[m.side],k=1/m.v;
  for(let j=0,c=0;j<18;j++){
   const dy=(j+.5)*35/6-Y,yy=dy*dy;
   for(let i=0;i<12;i++,c++){
    const dx=(i+.5)*17/3-X,t=.35+Math.sqrt(dx*dx+yy)*k;
    if(t<A[c])A[c]=t;
   }
  }
 }
 return M;
}
// Seconds at any point, smooth between the squares.
export function mapAt(A,x,y){
 const u=Math.min(11,Math.max(0,x*3/17-.5)),v=Math.min(17,Math.max(0,y*6/35-.5));
 const i=Math.min(10,Math.floor(u)),j=Math.min(16,Math.floor(v)),a=u-i,b=v-j,c=j*12+i;
 return(A[c]*(1-a)+A[c+1]*a)*(1-b)+(A[c+12]*(1-a)+A[c+13]*a)*b;
}
