ntLoad();
if(!AC.token)gateShow();mdBoot();
/* the studio (public/studio.js and public/studio/): tools for making scenes and for tuning how the match plays. Only for whoever writes ?studio after the address */
if(/[?&]studio\b/.test(location.search)){const q=document.createElement('script');q.src='/studio.js';q.onload=()=>window.tkStudio({get M(){return M},set M(v){M=v},P,CLUBS,ST_DEF,SFX,SCN,CR,emKey,kitX,g3New,g3Frame,g3Pose,g3W,labAPI});document.head.append(q)}
