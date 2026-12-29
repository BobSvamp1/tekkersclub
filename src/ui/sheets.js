/* ---------- swipe a bottom sheet down to close it ---------- */
let SD=null;
document.addEventListener('touchstart',e=>{const p=e.target.closest&&e.target.closest('.shp');if(!p||e.touches.length>1){SD=null;return}const t=e.touches[0];SD={p,y:t.clientY,t0:performance.now(),top:p.scrollTop<=0,drag:false,dy:0}},{passive:true});
document.addEventListener('touchmove',e=>{if(!SD)return;const t=e.touches[0],dy=t.clientY-SD.y;
 if(!SD.drag){if(SD.top&&SD.p.scrollTop<=0&&dy>0){SD.drag=true;SD.p.style.transition='none'}else{SD=null;return}}
 if(e.cancelable)e.preventDefault();SD.dy=Math.max(0,dy);SD.p.style.transform=`translateY(${SD.dy}px)`;const b=SD.p.parentNode.querySelector('.shb');if(b)b.style.opacity=Math.max(0,1-SD.dy/420)},{passive:false});
const sdEnd=()=>{if(!SD)return;const s=SD;SD=null;if(!s.drag)return;const v=s.dy/Math.max(1,performance.now()-s.t0),b=s.p.parentNode.querySelector('.shb');s.p.style.transition='';
 if(s.dy>110||(v>.5&&s.dy>30)){s.p.style.transform='translateY(100%)';if(b)b.style.opacity=0;const sh=s.p.parentNode;sh.classList.add('bye');setTimeout(()=>sh.remove(),320)}else{s.p.style.transform='';if(b)b.style.opacity=''}};
document.addEventListener('touchend',sdEnd);document.addEventListener('touchcancel',sdEnd);
