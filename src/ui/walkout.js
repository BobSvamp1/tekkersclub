/* ---------- the walk-out for a hit: down the tunnel, a figure against the light, then the stadium ---------- */
function wkScene(o,F,col){const c=document.createElement('canvas');c.className='wkcv';o.insertBefore(c,o.querySelector('.pxc'));const x=c.getContext('2d'),lite=!!S.fxLite,W={m:'tunnel',z:0,v:.0016,tv:.0016,man:null,ph:0,lamps:[0,0,0,0],fire:0,dim:0,td:0,shake:0,on:1},rgb=[1,3,5].map(i=>parseInt((/^#[0-9a-f]{6}$/i.test(col)?col:'#ffd24a').slice(i,i+2),16)),C=a=>`rgba(${rgb},${a})`,wall=a=>`rgba(${rgb[1]>180&&rgb[0]>230&&rgb[2]<120?[255,158,52]:rgb},${a})`;
 let w,h,crowd=null;const rs=()=>{const d=lite?.6:.85;w=o.clientWidth;h=o.clientHeight;c.width=Math.round(w*d);c.height=Math.round(h*d);x.setTransform(d,0,0,d,0,0);crowd=null};rs();addEventListener('resize',rs);
 const poly=(p,f)=>{x.fillStyle=f;x.beginPath();p.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]));x.closePath();x.fill()},glowAt=(px,py,r,a,k)=>{x.globalAlpha=a;x.drawImage(gsprite(k||col),px-r,py-r,r*2,r*2);x.globalAlpha=1};
 const tunnel=()=>{const cx=w/2,cy=h*.45,hw=Math.max(w*.62,h*.34),hh=h*.52,X=(s,d)=>cx+s*hw/d,Y=(s,d)=>cy+s*hh/d,FAR=11;
  x.fillStyle='#03050d';x.fillRect(0,0,w,h);
  /* walls, floor and ceiling fall off towards us; the light comes from the far end */
  const lg=(x0,y0,x1,y1,a)=>{const g=x.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,`rgba(10,14,28,1)`);g.addColorStop(1,wall(a));return g};
  poly([[X(-1,.5),Y(-1,.5)],[X(-1,FAR),Y(-1,FAR)],[X(-1,FAR),Y(1,FAR)],[X(-1,.5),Y(1,.5)]],lg(X(-1,.8),0,X(-1,FAR),0,.20));poly([[X(1,.5),Y(-1,.5)],[X(1,FAR),Y(-1,FAR)],[X(1,FAR),Y(1,FAR)],[X(1,.5),Y(1,.5)]],lg(X(1,.8),0,X(1,FAR),0,.20));
  poly([[X(-1,.5),Y(1,.5)],[X(-1,FAR),Y(1,FAR)],[X(1,FAR),Y(1,FAR)],[X(1,.5),Y(1,.5)]],lg(0,Y(1,.8),0,Y(1,FAR),.34));poly([[X(-1,.5),Y(-1,.5)],[X(-1,FAR),Y(-1,FAR)],[X(1,FAR),Y(-1,FAR)],[X(1,.5),Y(-1,.5)]],lg(0,Y(-1,.8),0,Y(-1,FAR),.10));
  x.globalCompositeOperation='lighter';const f=W.z%1;
  for(let k=10;k>=0;k--){const d=.62+(k+1-f)*1.0,e=d+.05+W.v*24;if(d>FAR)continue;const a=Math.min(1,(FAR-d)/4)*Math.min(1,(d-.55)*1.6);if(a<=0)continue;const white=k%3===0,cl=white?`rgba(255,255,255,${.85*a})`:C(.9*a);
   for(const q of[-1,1])poly([[X(q,d),Y(-.86,d)],[X(q,e),Y(-.86,e)],[X(q,e),Y(.72,e)],[X(q,d),Y(.72,d)]],cl);poly([[X(-.8,d),Y(-1,d)],[X(-.8,e),Y(-1,e)],[X(.8,e),Y(-1,e)],[X(.8,d),Y(-1,d)]],cl);
   poly([[X(-.95,d),Y(1,d)],[X(-.95,e),Y(1,e)],[X(.95,e),Y(1,e)],[X(.95,d),Y(1,d)]],white?`rgba(255,255,255,${.16*a})`:C(.2*a))}
  const fw=hw/FAR,fh=hh/FAR;x.fillStyle=`rgba(255,255,255,${1-W.dim*.85})`;x.fillRect(cx-fw,cy-fh,fw*2,fh*2);const pu=1+.06*Math.sin(W.t*.004);glowAt(cx,cy,h*.13*pu,.95*(1-W.dim*.7),'#eef3ff');glowAt(cx,cy,h*.34*pu,.30*(1-W.dim*.6));x.globalCompositeOperation='source-over';
  /* behind a sign the light is held back, so it can be read */if(W.dim>.01){x.fillStyle=`rgba(3,6,16,${.66*W.dim})`;x.fillRect(0,0,w,h)}
  if(W.man!=null)man(cx,W.man,hh,cy)};
 /* a footballer seen from the front, walking: the leg that comes forward looks longer, the other lifts */
 const man=(cx,d,hh,cy)=>{const fy=cy+hh/d,H=hh*1.30/d,s=Math.sin(W.ph),bob=Math.abs(Math.cos(W.ph))*.012,sw=s*.012,P=(a,b)=>[cx+(a+sw)*H,fy-(b+bob)*H],G=(a,b)=>[cx+a*H,fy-b*H];
  {const g=x.createLinearGradient(0,fy,0,fy+H*1.1);g.addColorStop(0,'rgba(0,0,0,.85)');g.addColorStop(1,'rgba(0,0,0,0)');poly([[cx-H*.09,fy-H*.01],[cx+H*.09,fy-H*.01],[cx+H*.34,fy+H*1.1],[cx-H*.34,fy+H*1.1]],g)}
  const limb=(pts,ws,g)=>{for(let i=0;i<pts.length-1;i++){x.lineWidth=(ws[i]+g)*H;x.beginPath();x.moveTo(...pts[i]);x.lineTo(...pts[i+1]);x.stroke()}},
  body=(k,g)=>{x.strokeStyle=x.fillStyle=k;x.lineCap=x.lineJoin='round';
   for(const q of[-1,1]){const u=q*s,lift=Math.max(0,-u)*.075,fwd=Math.max(0,u)*.03,kn=P(q*(.052+lift*.2),.285+lift*.3),an=G(q*.048,.055+lift-fwd);
    limb([P(q*.046,.49),kn,an],[.072,.044],g);limb([an,G(q*(.056+lift*.1),.014+lift*.75-fwd)],[.040],g);
    /* wide shorts */poly([P(q*.004,.505),P(q*.092,.505),P(q*.104,.345+lift*.25),P(q*.012,.335+lift*.25)],k);if(g){x.lineWidth=g*H;x.stroke()}
    const v=-u,el=P(q*(.150+.008*v),.640+.012*v),ha=P(q*(.140-.035*Math.max(0,v)),.500+.055*Math.max(0,v));limb([P(q*.112,.795),el,ha],[.044,.032],g);limb([P(q*.110,.795),P(q*.137,.700)],[.062],g);x.beginPath();x.arc(ha[0],ha[1],(.021+g/2)*H,0,7);x.fill()}
   x.lineWidth=g*H;x.beginPath();x.moveTo(...P(-.118,.812));x.quadraticCurveTo(...P(-.045,.845),...P(0,.848));x.quadraticCurveTo(...P(.045,.845),...P(.118,.812));x.lineTo(...P(.092,.64));x.lineTo(...P(.090,.485));x.lineTo(...P(-.090,.485));x.lineTo(...P(-.092,.64));x.closePath();x.fill();if(g)x.stroke();
   limb([P(0,.84),P(0,.89)],[.050],g);const e=P(0,.930);x.beginPath();x.ellipse(e[0],e[1],(.043+g/2)*H,(.058+g/2)*H,0,0,7);x.fill();x.beginPath();x.ellipse(e[0],e[1]-.024*H,(.046+g/2)*H,(.042+g/2)*H,0,0,7);x.fill()};
  x.globalCompositeOperation='lighter';glowAt(cx,fy-H*.55,H*.62,.62,'#f4f7ff');glowAt(cx,fy-H*.6,H*.95,.30);x.globalCompositeOperation='source-over';body(C(.95),.016);body('#fff',.007);body('#04060e',0);
  /* haze round the feet */x.globalCompositeOperation='lighter';for(let i=0;i<4;i++)glowAt(cx+Math.sin(W.t*.0006+i*2)*H*.5,fy+H*.02,H*(.34+.05*i),.10,'#c9d4ff');x.globalCompositeOperation='source-over'};
 const stadium=()=>{const hy=h*.50;x.fillStyle='#03060f';x.fillRect(0,0,w,h);const lit=W.lamps.reduce((a,b)=>a+b,0)/4;
  if(!crowd){crowd=document.createElement('canvas');crowd.width=Math.ceil(w);crowd.height=Math.ceil(h*.27);const y=crowd.getContext('2d'),g=mulberry(7);for(let r=0,py=4;py<crowd.height;r++,py+=4.5+r*.16)for(let px=(r%2)*3;px<w;px+=6+r*.12){if(g()<.1)continue;const v=g();y.fillStyle=v<.42?C(.85):v<.6?'#e9eefc':v<.8?'#33415f':'#7b8bb0';y.fillRect(px,py+g()*2,3.4+r*.07,3.6+r*.09)}}
  x.globalAlpha=.10+.55*lit;x.drawImage(crowd,0,hy-crowd.height);x.globalAlpha=1;{const g=x.createLinearGradient(0,hy-crowd.height,0,hy);g.addColorStop(0,'rgba(3,6,15,.95)');g.addColorStop(.6,'rgba(3,6,15,.25)');g.addColorStop(1,'rgba(3,6,15,.55)');x.fillStyle=g;x.fillRect(0,hy-crowd.height,w,crowd.height)}
  /* the pitch in stripes towards us */
  for(let i=0;i<9;i++){const a=hy+(h-hy)*Math.pow(i/9,1.7),b=hy+(h-hy)*Math.pow((i+1)/9,1.7);const k=.18+.82*lit;x.fillStyle=i%2?`rgb(${10*k|0},${66*k|0},${30*k|0})`:`rgb(${14*k|0},${84*k|0},${38*k|0})`;x.fillRect(0,a,w,b-a+1)}
  x.globalCompositeOperation='lighter';
  if(lit>.2&&!lite||lit>.2&&Math.random()<.5)for(let i=0;i<2;i++)if(Math.random()<.55)glowAt(Math.random()*w,hy-Math.random()*crowd.height*.9,5+Math.random()*13,.95,'#ffffff');
  const L=[[.07,.115],[.93,.115],[.24,.06],[.76,.06]];L.forEach(([u,v],i)=>{const on=W.lamps[i],px=u*w,py=v*h+(h<480?14:44),sz=Math.min(w,h)*(i<2?.030:.022);for(let a=-2;a<=2;a++)for(let b=-1;b<=1;b++){x.fillStyle=on?`rgba(255,255,255,${on})`:'rgba(60,72,100,.5)';x.beginPath();x.arc(px+a*sz,py+b*sz,sz*.36,0,7);x.fill()}
   if(on>0){glowAt(px,py,sz*9,.8*on,'#ffffff');const tx=w*(.5+(.5-u)*.25),g=x.createLinearGradient(px,py,tx,h*.72);g.addColorStop(0,`rgba(235,242,255,${.32*on})`);g.addColorStop(1,'rgba(235,242,255,0)');poly([[px-sz*2,py],[px+sz*2,py],[tx+w*.30,h*.78],[tx-w*.30,h*.78]],g)}});
  glowAt(w/2,h*.44,Math.max(w,h)*.38,.42*lit);x.globalCompositeOperation='source-over';
  const g=x.createLinearGradient(0,h*.6,0,h);g.addColorStop(0,'rgba(3,6,15,0)');g.addColorStop(1,'rgba(3,6,15,.78)');x.fillStyle=g;x.fillRect(0,h*.6,w,h*.4);
  /* jets of fire on both sides */
  if(W.fire>0)for(const u of[.09,.91])for(let i=0;i<(lite?1:3);i++)fxP(F,{t:'ember',x:u*w+(Math.random()-.5)*12,y:h*.80,vx:(Math.random()-.5)*.09,vy:-(.55+Math.random()*.55)*Math.min(1.15,h/760),g:-.0001,dr:.984,r:6+Math.random()*9,life:360+Math.random()*340,col:['#ff6a1a','#ffb02e','#fff0b0'][Math.random()*3|0]})};
 let last=performance.now();const loop=n=>{if(!W.on||!c.isConnected){removeEventListener('resize',rs);c.remove();return}const dt=Math.min(40,n-last);last=n;W.t=n;W.v+=(W.tv-W.v)*Math.min(1,dt*.006);W.z+=W.v*dt;W.dim+=(W.td-W.dim)*Math.min(1,dt*.012);W.fire-=dt;x.save();if(W.shake>0){W.shake-=dt;const k=Math.min(1,W.shake/300)*9;x.translate((Math.random()-.5)*k,(Math.random()-.5)*k)}if(W.m==='tunnel')tunnel();else stadium();x.restore();requestAnimationFrame(loop)};requestAnimationFrame(loop);requestAnimationFrame(()=>c.classList.add('on'));W.c=c;return W}
async function walkout2(o,F,p,col){const k=CLUBS[p.club],c=o.querySelector('.pxc');
 /* everything goes dark for a heartbeat */
 o.classList.add('black');c.innerHTML='';F.ps.length=0;SFX.boom();vib(160);await sleep(520);SFX.thump(.7);vib(30);await sleep(430);o.classList.remove('black');o.style.setProperty('--glow',col);o.classList.add('wk');
 const W=wkScene(o,F,col);SFX.whoosh();await sleep(520);
 const clue=async(h,ms)=>{c.innerHTML=`<div class="pxclue">${h}</div>`;SFX.hit();vib(40);W.shake=260;W.td=1;fxP(F,{t:'ring',x:F.w/2,y:F.h*.45,r:20,R:F.w*.8,lw:6,life:560,col});await tap(o,ms);c.firstChild.classList.add('out');SFX.whoosh();W.v=.011;W.td=0;await sleep(300);c.innerHTML=''};
 await clue(`${waveFlag(p.nat)}<b>${esc(NATIONS[p.nat].n)}</b>`,1500);
 await clue(`<b class="pxpos">${p.pos}</b><small>${p.pos==='GK'?'Goalkeeper':['CB','LB','RB'].includes(p.pos)?'Defender':['CDM','CM','CAM','LM','RM'].includes(p.pos)?'Midfielder':'Forward'}</small>`,1300);
 await clue(`<div class="pxcrest">${crest(k)}</div><b>${esc(k.n)}</b><small>${esc(LEAGUES[k.lg])}</small>`,1500);
 /* somebody comes walking out of the light */
 {const T=3000,t0=performance.now();let go=1,step=0;W.tv=.0004;W.v=.0008;tap(o,T).then(()=>{go=0});SFX.drum(3);
  while(go){const q=Math.min(1,(performance.now()-t0)/T);W.man=8.5*Math.pow(1.32/8.5,q);W.ph=q*Math.PI*7;const st=Math.floor(q*7+.5);if(st>step){step=st;SFX.thump(.25+q*.5);vib(12+q*30|0)}if(q>.35&&Math.random()<.10+q*.12)fxP(F,{t:'glow',x:Math.random()<.5?Math.random()*F.w*.24:F.w*(1-Math.random()*.24),y:F.h*(.2+Math.random()*.5),r:36+Math.random()*50,life:170,col:'#ffffff'});await sleep(16)}}
 /* out into the stadium: the lamps come on one by one, then the card lands */
 o.classList.add('flash');SFX.boom();W.m='stadium';W.man=null;await sleep(420);
 for(let i=0;i<4;i++){W.lamps[i]=1;SFX.thump(.5);tone(180+i*40,.12,{type:'square',vol:.03});vib(22);await sleep(i<3?230:320)}o.classList.remove('flash');
 c.innerHTML=`<div class="wkname" aria-hidden="true">${(esc(p.last)+' ').repeat(6)}</div><div class="pxwin"><div class="pxcard">${card(p,'')}<i class="pxsh"></i></div><b class="pxnm">${esc(p.first)} <span>${esc(p.last)}</span></b><p class="pxhint" data-h="tap">${pxHint('tap')}</p></div>`;SFX.whoosh();await sleep(440);
 W.shake=520;W.fire=1500;SFX.reveal();SFX.roar();vib([90,40,160]);o.classList.add('shk');setTimeout(()=>o.classList.remove('shk'),600);
 fxBurst(F,F.w/2,F.h*.45,F.q<1?60:150,[col,'#fff',col],1.5);for(const[r,l]of[[F.w,900],[F.w*.6,620]])fxP(F,{t:'ring',x:F.w/2,y:F.h*.45,r:40,R:r,lw:12,life:l,col});fxP(F,{t:'glow',x:F.w/2,y:F.h*.45,r:300,life:700,col});
 const conf=n=>{for(let i=0;i<n*(F.q||1);i++)fxP(F,{x:Math.random()*F.w,y:-20-Math.random()*F.h*.3,vx:(Math.random()-.5)*.08,vy:.05+Math.random()*.1,g:.00016,dr:.988,r:2+Math.random()*2.4,tr:26,life:2600+Math.random()*1400,col:[col,'#fff',k.c1||col][i%3]})};conf(60);
 let n=0;const fw=setInterval(()=>{if(!o.isConnected)return clearInterval(fw);n++;if(n%7===0)W.fire=700;if(n%3===0)conf(12);if(Math.random()<(F.q<1?.3:.55))fwLaunch(F,Math.random()<.5?col:'#fff')},520);
 await sleep(1500);/* goes on by itself in the end, whatever happens to the tap */await tap(o,14000);clearInterval(fw);W.on=0;o.classList.remove('wk')}
ACT.pdone=v=>{const o=$('#ov .px');document.body.classList.remove('pxon');if(o){if(o._F)o._F.on=0;o.remove()}busy=false;delete S._pack;save();go(v)};
