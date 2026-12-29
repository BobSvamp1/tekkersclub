/* ---------- install as an app ---------- */
var BIP=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();BIP=e;if(cur==='home'&&!$('#ov').children.length)go('home')});
addEventListener('appinstalled',()=>{BIP=null;S.instHide=1;save();if(cur==='home')go('home')});
function isApp(){return matchMedia('(display-mode: standalone)').matches||navigator.standalone===true}
function isIOS(){return /iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)}
function canInst(){return !isApp()&&(isIOS()||!!BIP)}
function instBanner(){if(!canInst()||S.instHide||S.tour!=null||(S.season.m<1&&S.season.div>=10))return'';
 return`<div class="inb"><button class="inb-go" data-a="install"><img src="/apple-touch-icon.png" alt=""><span><b>Get the app</b><small>Add Tekkers Club to your home screen. Full screen, one tap away.</small></span></button><button class="inb-x" data-a="instHide" aria-label="Hide">✕</button></div>`}
const SHARE_ICO='<svg viewBox="0 0 24 24" class="shi"><path d="M12 3v12M7.5 7.5 12 3l4.5 4.5"/><path d="M8 10H6v10h12V10h-2"/></svg>';
ACT.install=async()=>{if(BIP){const e=BIP;BIP=null;try{e.prompt();await e.userChoice}catch(x){}if(cur==='home')go('home');return}
 sheet(`<h2 class="h" style="margin-top:4px">Get the app</h2>
 <p class="note" style="margin:0 0 14px">Tekkers Club works like a normal app from your home screen: full screen, no browser bars, and your club is the same as here.</p>
 <ol class="inst">
 <li><i>1</i><span>Tap the <b>Share</b> button ${SHARE_ICO} in your browser. In Safari it is at the bottom of the screen, or in the top corner on iPad.</span></li>
 <li><i>2</i><span>Scroll down and tap <b>Add to Home Screen</b>.</span></li>
 <li><i>3</i><span>Tap <b>Add</b>. Open Tekkers Club from your home screen and sign in once.</span></li></ol>
 <button class="btn" data-a="close" style="margin-top:16px">Got it</button>`)};
ACT.instHide=()=>{S.instHide=1;save();go('home')};
