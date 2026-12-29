function drawStatic(){/* big windows get a sharper painted pitch, so the lines stay crisp */KB=16;if(M.g3&&innerWidth>=900&&innerHeight>=480&&M.g3.gl.getParameter(M.g3.gl.MAX_TEXTURE_SIZE)>=4096)KB=24;/* only the pitch and what lies around it: the stands stand on the rest */const c=document.createElement('canvas'),Wm=68+2*GMG,Hm=105+2*GMG;c.width=Wm*KB;c.height=Hm*KB;const x=c.getContext('2d'),X=m=>(m+GMG)*KB,Y=m=>(m+GMG)*KB;
 const ST=M.st||ST_DEF;
 /* concrete apron and the grass around the pitch */
 x.fillStyle=ST.ar&&ST.ar.lv===2?'#56683f':'#565b63';x.fillRect(0,0,c.width,c.height);if(!(ST.ar&&ST.ar.lv===2)){x.fillStyle='#454d5b';x.fillRect(X(-9),Y(-9),86*KB,.6*KB)}
 x.fillStyle='#2e8a45';x.fillRect(X(-6.5),Y(-6.5),81*KB,118*KB);
 let [ga,gb]=ST_GT[ST.gt]||ST_GT.classic;const gr=ST.gr;gb=shd(gb,-.03);x.fillStyle=gb;x.fillRect(X(-6.5),Y(-6.5),81*KB,118*KB);x.save();x.beginPath();x.rect(X(-6.5),Y(-6.5),81*KB,118*KB);x.clip();x.fillStyle=ga;
 if(gr==='stripes'||gr==='wide'){const h=gr==='wide'?10.5:5.25;for(let i=-4;i<24;i++)if(i%2===0)x.fillRect(X(-6.5),Y(i*h),81*KB,h*KB+1)}
 else if(gr==='checks'){for(let i=-2;i<23;i++)for(let j=-1;j<9;j++)if((i+j)%2===0)x.fillRect(X(j*8.5),Y(i*5.25),8.5*KB+1,5.25*KB+1)}
 else if(gr==='diagonal'){x.translate(X(34),Y(52.5));x.rotate(Math.PI/4);for(let i=-16;i<16;i+=2)x.fillRect(-90*KB,i*5*KB,180*KB,5*KB)}
 else if(gr==='circles'){for(let r=70;r>0;r-=6){x.fillStyle=(r/6|0)%2?ga:gb;x.beginPath();x.arc(X(34),Y(52.5),r*KB,0,7);x.fill()}}
 x.restore()
 /* 3D: grass bends over gradually and no mower drives perfectly straight, so the cut has soft, slightly wandering edges */
 softCut(x,X(-6.5),Y(-6.5),81*KB,118*KB,gr);
 /* worn goalmouths and centre spot */
 for(const [gx,gy,rr] of[[34,3,7],[34,102,7],[34,52.5,5]]){const g=x.createRadialGradient(X(gx),Y(gy),0,X(gx),Y(gy),rr*KB);g.addColorStop(0,'rgba(128,112,70,.28)');g.addColorStop(1,'rgba(128,112,70,0)');x.fillStyle=g;x.fillRect(X(gx-rr),Y(gy-rr),rr*2*KB,rr*2*KB)}
 /* markings */
 x.strokeStyle='rgba(236,240,232,.86)';x.lineWidth=.12*KB;x.lineJoin='round';
 const R2=(x0,y0,w,h)=>x.strokeRect(X(x0),Y(y0),w*KB,h*KB),EL=(cx,cy,r,a0=0,a1=Math.PI*2)=>{x.beginPath();x.ellipse(X(cx),Y(cy),r*KB,r*KB,0,a0,a1);x.stroke()},DOT=(cx,cy)=>{x.fillStyle='#fff';x.beginPath();x.arc(X(cx),Y(cy),.2*KB,0,7);x.fill()};
 R2(0,0,68,105);x.beginPath();x.moveTo(X(0),Y(52.5));x.lineTo(X(68),Y(52.5));x.stroke();EL(34,52.5,9.15);DOT(34,52.5);
 for(const top of[1,0]){const y0=top?0:105,d=top?1:-1;R2(34-20.16,top?0:105-16.5,40.32,16.5);R2(34-9.16,top?0:105-5.5,18.32,5.5);DOT(34,y0+d*11);
  const a=Math.acos(5.5/9.15);EL(34,y0+d*11,9.15,top?Math.PI/2-a:-Math.PI/2-a,top?Math.PI/2+a:-Math.PI/2+a)}
 [[0,0,0,Math.PI/2],[68,0,Math.PI/2,Math.PI],[0,105,-Math.PI/2,0],[68,105,Math.PI,Math.PI*1.5]].forEach(([cx,cy,a0,a1])=>EL(cx,cy,1,a0,a1));
 /* tunnel mouth */
 x.fillStyle='#10141f';x.fillRect(X(-9),Y(49.5),2.6*KB,6*KB);
 M.bg=c;M.boards=null}
function initBoards(){const ads=['TEKKERS CLUB','XI ENERGY',M.cr&&CR&&CR.lg&&CR.lg()||'NORDLIGA','VOLTA','KICKR','GOLDEN BOOT','ARENA+','STRIKE'],adc=[['#0b1234','#ffc83d'],['#a81d33','#fff'],['#1a4fa8','#fff'],['#e0a92a','#1a1203'],['#111','#36d6ff'],['#f5f5f5','#0b1234']];let ai=0;const B=[],ST=M.st||ST_DEF,k0=M.kits[0],cn=((M.A&&M.A.name)||'').toUpperCase().slice(0,20);if(ST.ad!=='spons'&&cn){const cc=[[k0.body,k0.trim],[k0.trim,k0.body]];if(ST.ad==='club'){ads.splice(0,ads.length,cn);adc.splice(0,adc.length,...cc)}else{for(let i=ads.length;i>0;i-=2)ads.splice(i,0,cn);adc.splice(0,0,...cc)}}
 const run=(x0,y0,x1,y1,near,skip)=>{const L=Math.hypot(x1-x0,y1-y0),n=Math.round(L/10);for(let i=0;i<n;i++){const t0=i/n,t1=(i+1)/n,ya=y0+(y1-y0)*t0,yb=y0+(y1-y0)*t1;if(skip&&Math.min(ya,yb)<skip[1]&&Math.max(ya,yb)>skip[0])continue;const [bg,fg]=ST.ad==='mix'&&ads[ai%ads.length]===cn?adc[ai%2]:adc[ai%adc.length];B.push({x0:x0+(x1-x0)*t0,y0:ya,x1:x0+(x1-x0)*t1-(x1-x0)/n*.002,y1:yb-(y1-y0)/n*.002,near,bg,fg,t:ads[ai%ads.length]});ai++}};
 run(-2,-4.2,70,-4.2,0);run(-4.2,107,-4.2,-2,0,[48,57]);run(72.2,-2,72.2,107,0);run(-2,109.2,70,109.2,1);B.forEach(b=>{b.lx=b.x0===b.x1?(b.x0<34?-.9:.9):0});M.boards=B}
async function penalties(){const el=M.el.querySelector('.pen');el.innerHTML=`<b>Penalties</b><div class="pr"><span>${esc(M.A.ab)}</span><p id="p0"></p></div><div class="pr"><span>${esc(M.B.ab)}</span><p id="p1"></p></div><strong id="ps">0 – 0</strong>`;el.classList.add('on');
 const s=[0,0],k=[0,0],dec=()=>{if(k[0]<=5&&k[1]<=5&&(k[0]<5||k[1]<5))return s[0]+5-k[0]<s[1]||s[1]+5-k[1]<s[0];return k[0]===k[1]&&k[0]>=5&&s[0]!==s[1]};
 await sleep(M.speed>=4?150:700);
 for(;;){for(const sd of[0,1]){const ok=R()<clamp(.75+(M.T[sd].att-M.T[1-sd].gk)*.004,.6,.88);k[sd]++;if(ok)s[sd]++;if(!M.skip){SFX.kick(1.4);ok?noise(.9,{vol:.25,fq:900,q:.5,att:.15}):SFX.ooh()}$('#p'+sd).insertAdjacentHTML('beforeend',`<i class="${ok?'y':'n'}"></i>`);$('#ps').textContent=s[0]+' – '+s[1];await sleep(M.speed>=4?140:650);if(dec()){await sleep(M.skip?300:1000);return s}}}}
async function endMatch(){if(M.over||M.opt.watch)return;if(M.on==='host')lvHostEnd();if(M.g3)g3Calm();M.over=1;M.act=null;M.q=[];banner('Full time');SFX.whistle(3);ambLevel(.03);
 let w=M.g[0]>M.g[1]?0:M.g[1]>M.g[0]?1:-1,pen=null;if(w<0&&M.opt.ko){if(M.e2&&M.ctl){await sleep(1300);if(!M||M.dead)return;pen=await new Promise(r=>e2SoStart(M.e2,r));if(!M||M.dead)return;M.over=1;banner(pen[0]>pen[1]?'You win':'You lose')}else pen=await penalties();w=pen[0]>pen[1]?0:1}
 const all=[];M.sq.forEach((t,s)=>t.xi.forEach((id,i)=>{const r=clamp((M.rat[s+'-'+id]??6.4)+(w===s?.4:w<0?0:-.3)+(M.on?0:R()*.6-.3),4.5,10);all.push({s,id,r})}));
 const mo=all.sort((a,b)=>b.r-a.r)[0];
 if(M.opt.cr);else if(w===0)S.rec.w++;else if(w===1)S.rec.l++;else S.rec.d++;
 if(M.keep)mkDrop();const rw=M.cb({ga:M.g[0],gb:M.g[1],pen,w,all}),en=M.A.me&&!M.on?evoTrack(M,w):[],wd=(M.A.me||M.A.draft)&&!M.on?wkTrack(M,w):[];
 if(ONLINE()&&rw.mode&&rw.mode!=='none'){
   const it={mode:rw.mode,w,tx:crypto.randomUUID()};
   if(it.mode==='season'||it.mode==='cup')it.minutes=matchReport(M,all);
   (S.pq=S.pq||[]).push(it);save();
   await pqFlush();rw.c=it.reward||0;rw.bonus=it.bonus;rw.milestone=it.milestone;
   if(it.xp)rw.n+=' +'+it.xp+' squad XP.'+(it.ready?' Training ready for '+it.ready+' in Squad.':'');
   if(it.failed)rw.n='Match could not be registered. Check your club before playing again.';
   else if(S.pq.includes(it))rw.n+=' Result pending. Retrying when connected.';
 }else if(!ONLINE())S.coins+=rw.c;
 if(rw.bonus)rw.n+=` Includes +${rw.bonus} coins for reaching ${rw.milestone} season points.`;
 save();setCoins();
 await sleep(M.skip?200:1400);if(!M||M.dead)return;
 const pc=Math.round(possession(M)*100),row=(l,a,b)=>`<div><b>${a}</b><span>${l}<i><s style="width:${a+b?a/(a+b)*100:50}%"></s></i></span><b>${b}</b></div>`;
 M.resultsShown=1;{const pd=M.el.querySelector('.pad');if(pd)pd.remove();M.ctl=null;M.el.classList.remove('ctlon')}M.ro.disconnect();g3Free(); M.el.querySelector('.stage').remove();M.el.querySelector('.feed').remove();M.el.querySelector('.mctl').remove();M.el.querySelector('.pbar').remove();
 const r=document.createElement('div');r.className='res';
 r.innerHTML=`<span class="rtag ${w===0?'w':w===1?'l':'d'}">${w===0?'Victory':w===1?'Defeat':'Draw'}</span>${pen?`<p style="margin:4px 0;color:#94ad9f">${pen[0]} – ${pen[1]} on penalties</p>`:''}
 <div class="scr"><div>${M.scor[0].map(esc).join('<br>')}</div><div>${M.scor[1].map(esc).join('<br>')}</div></div>
 <div class="motm"><div class="sc tilt">${card(P[mo.id],'shine')}</div><div><small>Player of the match</small><b>${esc(P[mo.id].first)} ${esc(P[mo.id].last)}</b><span style="color:#94ad9f;font-size:14px">${esc(M.sq[mo.s].name)}</span><br><strong>${mo.r.toFixed(1)}</strong></div></div>
 ${statsHTML(M,1)}
 <div class="earn"><i class="cn"></i>+${fmt(rw.c)}</div><p>${esc(rw.n)}</p>${en.length?`<p class="evn">Evolution ready: ${en.map(esc).join(', ')}! Claim it in Club → Evolutions.</p>`:''}${wd.length?`<p class="evn">Weekly objective complete: ${wd.map(esc).join(', ')}! Claim it on the Home screen.</p>`:''}<button class="btn w" data-a="mclose">Continue</button>`;
 if(rw.html)r.innerHTML=rw.html;setClk('FT');M.el.append(r);w===0?SFX.win():w===1?SFX.lose():0}
ACT.mclose=()=>{document.body.classList.remove('mxon');if(!M)return;if(M.on&&LV)lvClose(1);ambStop();const back=M.opt.back,fan=M.fan;if(M.opt.cr)CR.unload();M.dead=1;M.ro.disconnect();g3Free();M.el.remove();M=null;go(back);if(fan)fanfare(fan);if(CR&&CR.on)CR.after()};
