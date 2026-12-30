/* runs inside the match code: one man alone with the ball, steered through a list of directions. Every step is drawn, and what is written down is where the drawn
   boots are, where the ball is and what its speed did. (tools/lab/touch.mjs reads it) */
window.labBoots=(p,O)=>['ftL','ftR'].map(k=>{const m=O[k],at=(y,z)=>[m[12]+m[4]*y+m[8]*z,m[13]+m[5]*y+m[9]*z,m[14]+m[6]*y+m[10]*z];return[at(-.02,-.05),at(-.02,.15)]});
window.labRun=(W,o={})=>{const G3=window;G3.setup(o.seed||300,76,76);const E=M.e2,p=pl(0,o.slot||7),e=p.e;E.dead=E.kick=E.pass=E.shot=null;M.ctl={...window.pad(),me:p,gr:1};
 if(o.dri!=null){const c=M.T[0].ps[p.slot];M.T[0].ps[p.slot]={...c,st:c.st.map((v,i)=>i===3?o.dri:i===0?(o.pac??v):v)}}
 const f=W[0],a0=o.a??-Math.PI/2,v0=o.v||0;Object.assign(e,{x:34,y:60,vx:Math.cos(a0)*v0,vy:Math.sin(a0)*v0,lf:[Math.cos(a0),Math.sin(a0)]});E.own=p;Object.assign(E.ball,{x:34+Math.cos(a0)*.45,y:60+Math.sin(a0)*.45,z:0,vx:e.vx,vy:e.vy,vz:0});p.yw=null;
 let now=1000;const T=[];let lost=0,k=0;
 for(const[n,ang,mag]of W)for(let i=0;i<n;i++){for(const q of M.pl)if(q!==p){q.e.x=q.side?1:67;q.e.y=5+q.slot*8;q.e.vx=q.e.vy=0;q.pose=null;q.e.cd=9;q.e.tk=9}if(M.ref.e){M.ref.e.x=2;M.ref.e.y=2}
  E.dead=null;const s=Math.min(1,Math.abs(mag));M.ctl.me=p;M.ctl.jx=mag?Math.cos(ang)*s:0;M.ctl.jy=mag?Math.sin(ang)*s:0;M.ctl.spr=o.spr?1:0;if(o.press&&k===o.press[0])M.ctl.press=o.press[1];e.tk=9;if(E.own!==p&&!lost){lost=k+1}
  if(E.own!==p&&!o.free){E.own=p;Object.assign(E.ball,{x:e.x+(e.vx||0)*.05,y:e.y+(e.vy||0)*.05,z:0,vx:e.vx,vy:e.vy,vz:0});T.push(null)}
  e2Tick(1000/60/E2C.SPD,now);now+=1000/60/E2C.SPD;const O=g3Rig(p,g3Pose(p,now,1000/60/E2C.SPD)),b=E.ball,g=p.g3;k++;
  /* turn the pictures into metres in the plane of the pitch */
  T.push({k,ang,mag,x:e.x,y:e.y,vx:e.vx,vy:e.vy,bx:b.x,by:b.y,bz:b.z,bvx:b.vx,bvy:b.vy,yaw:g.yaw,ph:p.ph,own:E.own===p?1:0,tap:p.tap||0,boots:window.labBoots(p,O),O:o.legs?Object.fromEntries(['shorts','thL','shL','ftL','thR','shR','ftR'].map(k=>[k,Array.from(O[k])])):0,hip:[O.shorts[12],O.shorts[13],O.shorts[14]],drive:p.drive||0,cut:p.cut||0,pose:p.pose||'',sk:e.skill?1:0,tr:g.tr?g.tr.k:'',ct:window.labCt?window.labCt(E,p):0})}
 return JSON.stringify({T,lost})};
