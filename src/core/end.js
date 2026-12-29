ntLoad();
if(!AC.token)gateShow();mdBoot();
/* the scene studio (public/studio.js): a tool for making celebrations and other scenes. Only for whoever writes ?studio after the address */
if(/[?&]studio\b/.test(location.search)){const q=document.createElement('script');q.src='/studio.js';q.onload=()=>window.tkStudio({get M(){return M},set M(v){M=v},P,CLUBS,ST_DEF,SFX,SCN,CR,emKey,kitX,g3New,g3Frame,g3Pose,g3W});document.head.append(q)}
