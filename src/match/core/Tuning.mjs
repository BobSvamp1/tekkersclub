// Every number that decides how the match feels, in one place. Metres, seconds and the ratings 0-100, unless a comment says otherwise.
// The rest of the match reads them from GP (src/gameplay/tuning.js), which is this table with src/gameplay/gameplay.json laid on top.
// Gameplay Studio (public/studio/) turns the same numbers. A new one needs a line in public/studio/gameplay-params.js too: a test counts them.
export function gameplayDefaults(){return{
 move:{
  base:5.2,pace:4.8,scale:1.03,walk:.42,jog:.74,cruise:.88,
  accBase:5,accPace:3,accRun:1,accYou:2,accYouDri:3,accScale:1.32,push:1.5,fall:.90,fallCurve:1.05,
  brake:1.5,stop:8.4,turn:1.55,turnSpeed:.62,turnOff:.92,turnOffDri:.12,turnBall:.74,turnBallDri:.32,
  ballTop:.78,ballTopDri:.18,ballTopAI:.92,tire:.09,weight:.0015,passKeep:.57,passKeepFace:.32,space:2.2,spacePush:1.4
 },
 anim:{lean:.34,brake:.24,sink:.05,half:1},
 body:{radius:.72,low:.46,balance:.65,balancePhy:.007,impact:.22,shoulder:1.15,lean:.28,drag:1.15,strength:38,bounceOff:.30,lose:.58,shove:1.1,shieldNear:2.4,shieldKeep:2.7,shieldTime:1.3,shieldStrong:1.5},
 dribble:{
  front:.46,frontRun:.15,touch:.09,touchStep:.17,touchTwo:.26,touchPoor:1.2,touchTech:.6,touchPress:.55,twoSpeed:4.6,
  pressNear:3.4,away:.13,awayTech:.10,heavy:.54,heavyMin:.32,heavyAdd:.38,catchUp:3.6,hold:8,reach:1.18,letGo:1.65,letGoTime:.22,early:.31,
  cut:.72,notice:.20,react:.04,pause:.10,rush:2,again:.17,over:2.2,after:.7,around:100,guide:.07,clear:.25,home:.14,shield:.46,
  skillPause:.6,skillBase:.43,skillDri:1.3,skillOut:6,spinOut:6.8,turnOut:4.6
 },
 touch:{
  reachYou:.95,reachAI:.68,own:15.5,against:13,tech:10,you:4,stretch:.50,sprint:.22,react:.30,
  dead:86,base:.25,speed:.85,air:.3,near:.2,fast:.28,turn:.25,time:.32,timeAdd:.30
 },
 ball:{
  gravity:9.81,drag:.016,rollDrag:.012,grip:.115,bounceLoss:.10,bounceFall:.011,spinUp:1.5,
  dryRoll:1.15,drySkid:3.9,dryBounce:.64,rainRoll:.95,rainSkid:2.7,rainBounce:.66,snowRoll:2.1,snowSkid:3.4,snowBounce:.46,post:.62,bar:.60
 },
 pass:{
  ground:9,groundDist:.45,groundMin:9.8,groundMax:27,loft:8,loftDist:.33,loftMin:11,loftMax:25,cross:13,crossDist:.4,crossMin:15,crossMax:30,crossBend:.24,backspin:2.5,roll:.3,
  err:.17,errCurve:1.3,errMin:.006,errBody:.85,errLuck:.42,wind:.145,windLong:.185,windLoft:.21,windHurry:.035,
  aim:3.4,safe:.9,runLead:13,runMax:1.9,meet:.48
 },
 shot:{
  speed:19,speedSho:11,power:1.12,tap:.7,charge:.52,chargeTime:.9,wind:.18,
  err:.009,errSho:.17,errPress:.03,errDist:700,stray:.15,straySho:1.55,strayPress:.35,strayPower:.55,weak:1.45,first:1.25,assist:.55,
  angle:.66,width:3.12,over:.86,lift:.65,curl:.10,curlSho:.30,head:11,headPhy:5
 },
 tackle:{
  ball:.27,leg:.19,time:.185,timeDef:.05,reach:1.00,reachDef:.16,hold:.07,steer:2.2,steerDef:4.5,
  slideTime:.235,slideTimeDef:.04,slideReach:1.42,slideReachDef:.20,slideHold:.30,slideSteer:.5,slideSteerDef:.8,slideMin:3.6,slidePush:2.4,
  miss:.24,slideMiss:.5,missPoor:.22,block:.82,slideBlock:1.0,hook:.85,slideHook:.40,maxOut:11,
  stable:3.3,stableDri:2.9,wobble:.55,stagger:.95,fall:1.45,wild:4.2,behind:1.2,late:1.45,fair:2.3,contest:.55,pull:.95,nudge:1.3,pause:1.9,contain:1.9
 },
 keeper:{
  react:.245,reactGk:.07,arm:.47,arms:.40,armsGk:.08,push:3.45,pushGk:1.85,max:2.36,maxGk:.42,high:1.15,fast:.045,hold:19,holdGk:10,catchAt:.24,
  out:3.5,outFall:.07,rush:.55,rushAdd:1.5,rushFrom:22,parry:8.5,block:5.2,run:.98,shuffle:5.5,rebound:.30,reboundMin:9.2
 },
 ai:{
  tempo:.42,look:1.0,lookAdd:1.05,think:.2,thinkAdd:.13,shoot:3.7,shootTeam:.55,box:.015,lose:.15,loseTeam:.32,cutReact:.2,runEager:.11,runRead:.29,runs:2,
  pressLine:45,pressTactic:15,pressTime:3.6,pressRest:5.5,room1:4.3,room1Far:.12,room2:6.6,room2Far:.17,mark:1.5,back:4.3,gap:2.35,shoulder:.45,
  lineDef:14,lineAtt:-2,follow:.5,followDef:.55,depth:35,depthDef:27,width:1.14,widthDef:.78,shift:.2,shiftDef:.4,support:.35
 },
 flow:{speed:1.22,half:290,keeperHold:7.3,throwIn:1.7,goalKick:2.4,corner:2.2,freeKick:1.8,penalty:2.4,takeOver:.9,switchLead:4,tire:.62,tireKeeper:.12,tiredFrom:60,tiredLoss:.007}
}}
// A profile file: {schema:'tekkers-gameplay',v:1,name,values:{'move.scale':1.05,...}}. Only what differs from the table is written in it.
// Unknown names and things that are not numbers are left out, so that an older or broken file can never stop the match.
export function gameplayConfig(file){
 const out=gameplayDefaults(),values=file&&file.schema==='tekkers-gameplay'&&file.values||{};
 for(const id of Object.keys(values)){
  const [group,name]=id.split('.');
  if(Object.hasOwn(out,group)&&Object.hasOwn(out[group],name)&&Number.isFinite(values[id]))out[group][name]=values[id];
 }
 return out;
}
