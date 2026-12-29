/* ---------- kits: patterns and trims drawn on the shirt in a unit box (u across the chest, v from collar to hem) ---------- */
const KIT_PATS=['plain','stripes','pinstripes','hoops','halves','quarters','sash','chevron','band','panels','checks','fade'];
const KIT_PN={plain:'Plain',stripes:'Stripes',pinstripes:'Pinstripes',hoops:'Hoops',halves:'Halves',quarters:'Quarters',sash:'Sash',chevron:'Chevron',band:'Chest band',panels:'Side panels',checks:'Checks',fade:'Fade'};
function kitUnit(c,pat,pc){c.fillStyle=pc;c.beginPath();
 if(pat==='stripes')for(let i=0;i<5;i++)c.rect(.06+i*.2,-.1,.1,1.2);
 else if(pat==='pinstripes')for(let i=0;i<11;i++)c.rect(.035+i*.095,-.1,.022,1.2);
 else if(pat==='hoops')for(let i=0;i<4;i++)c.rect(-.1,.16+i*.24,1.2,.12);
 else if(pat==='halves')c.rect(.5,-.1,.6,1.2);
 else if(pat==='quarters'){c.rect(-.1,-.1,.6,.56);c.rect(.5,.46,.6,.7)}
 else if(pat==='sash'){c.moveTo(-.1,.02);c.lineTo(.16,-.1);c.lineTo(1.1,.86);c.lineTo(.86,1.1);c.closePath()}
 else if(pat==='chevron'){c.moveTo(-.1,.2);c.lineTo(.5,.5);c.lineTo(1.1,.2);c.lineTo(1.1,.38);c.lineTo(.5,.68);c.lineTo(-.1,.38);c.closePath()}
 else if(pat==='band')c.rect(-.1,.3,1.2,.18);
 else if(pat==='panels'){c.rect(-.1,-.1,.24,1.2);c.rect(.86,-.1,.24,1.2)}
 else if(pat==='checks'){for(let i=0;i<6;i++)for(let j=0;j<6;j++)if((i+j)%2)c.rect(i/6,j/6,1/6,1/6)}
 else if(pat==='fade'){const g=c.createLinearGradient(0,.15,0,1);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,pc);c.fillStyle=g;c.rect(-.1,-.1,1.2,1.2)}
 c.fill()}
/* pattern on the shirt path that was just filled: o = top-left corner, u = across, v = down */
function kitPat(c,kit,ox,oy,ux,uy,vx,vy){if(!kit||!kit.pat||kit.pat==='plain')return;c.save();c.clip();c.transform(ux,uy,vx,vy,ox,oy);kitUnit(c,kit.pat,kit.pc);c.restore()}
const SHC={};function shd(hex,amt){const k=hex+amt;if(SHC[k])return SHC[k];if(!hex||hex.length!==7)return hex;return SHC[k]=shade(hex,amt)}

/*G3>*/
