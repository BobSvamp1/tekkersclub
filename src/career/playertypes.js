/* ---------- what kind of player he is ---------- */
const TYP={ST:[['fin','Finisher','Lives in the box and rarely needs two chances.',[0,5,-2,0,0,-2]],['aer','Target man','Strong in the air and hard to move.',[-4,1,0,-2,2,7]],['rap','Runner','Always on the shoulder of the last defender.',[6,0,-2,1,-2,-2]],['tech','Technical striker','Drops deep and beats his man.',[0,1,2,5,-2,-4]]],
 LW:[['tech','Dribbler','Takes on his man again and again.',[1,-1,0,5,-2,-3]],['rap','Sprinter','Gone before the full-back has turned.',[6,-1,-1,1,-1,-1]],['inc','Creator','Looks for the pass inside the defence.',[-1,-1,6,1,-1,-3]],['fin','Inside forward','Cuts in and shoots.',[1,5,-1,1,-3,-2]]],
 CAM:[['inc','Playmaker','Sees the pass before anyone else.',[-2,-1,6,1,-1,-2]],['fin','Shadow striker','Arrives late and scores.',[1,5,-2,0,-2,0]],['tech','Trickster','The ball is glued to his foot.',[1,-1,0,5,-2,-3]]],
 CM:[['int','Engine','Covers every blade of grass.',[1,-3,0,-1,5,2]],['lng','Conductor','Sprays the ball from side to side.',[-3,-1,6,1,0,-1]],['pow','Long shooter','Dangerous from thirty metres.',[-1,5,0,-1,-1,1]]],
 CDM:[['int','Ball winner','Reads the pass and is there first.',[0,-2,0,-1,4,0]],['bru','Destroyer','Nobody enjoys playing against him.',[-2,-1,-2,-2,3,5]],['lng','Deep playmaker','Everything starts with him.',[-2,0,5,2,-2,-2]]],
 CB:[['int','Reader','One step ahead of the striker.',[2,0,0,1,3,-3]],['bru','Stopper','Wins the ball, the duel and the header.',[-3,0,-2,-2,2,5]],['lng','Ball-playing defender','Builds the attack from the back.',[-1,1,5,3,-2,-3]]],
 LB:[['rap','Attacking full-back','Up and down the line all day.',[5,0,0,2,-3,-1]],['int','Defensive full-back','Nobody gets past on his side.',[0,-2,-1,-1,4,1]],['inc','Crosser','His passes find a head in the box.',[0,0,5,1,-2,-1]]]};TYP.RW=TYP.LW;TYP.RB=TYP.LB;
const ORG=[['Academy','You grew up with the best coaches. The manager already trusts you.',{tr:8}],['Street','You learned on concrete. Quick feet, but managers have doubts.',{st:[1,0,0,4,0,0],tr:-6}],['Late bloomer','Nobody picked you as a boy. You start lower and can go further.',{o:-1.6,t:4}]];
/* where the growth goes when he trains to become that kind of player: pace, shooting, passing, dribbling, defending, physical */
/* what a PlayStyle does in a match: which numbers it lifts, and by how much */
const PSB={fin:[1,4],pow:[1,3],dead:[1,2],rap:[0,3],tech:[3,4],inc:[2,4],lng:[2,3],aer:[5,5],int:[4,5],bru:[5,4]},ATN=['Pace','Shooting','Passing','Dribbling','Defending','Physical'];
const PSN=o=>o>=84?4:o>=76?3:o>=67?2:1;
const PST=[['Star','Goals, shots and headlines',[0,1]],['Artist','Dribbles, key passes and assists',[3,2]],['Leader','Passes, tackles and team spirit',[4,5]]],plv=v=>v>=220?3:v>=100?2:v>=35?1:0,PLM=[35,100,220];
const ovrOf=(p,st)=>{const W=GW[p],F=PROF[p];let s=0,n=0;for(let i=0;i<6;i++){s+=W[i]*(st[i]-F[i]);n+=W[i]}return s/n};
const setO=m=>{m.o=cl(ovrOf(m.p,m.st)+(m.k0||0),40,99)};
/* form: his last five ratings, the latest count most, and one good match is not form yet */
const formV=()=>{const L=C.form;let s=0,n=0;L.forEach((v,i)=>{const w=1+i*.4;s+=(v-6.6)*w;n+=w});return n?cl(s/n*L.length/(L.length+1.5),-1.5,1.5):0};
const formN=()=>{const v=formV();return!C.form.length?'New':v>.75?'Excellent':v>.3?'Good':v>-.25?'Steady':v>-.65?'Poor':'Very poor'};
/* the numbers he plays with today: his own, plus PlayStyles, personality and form, less tired legs */
function mst(m){const st=m.st.slice();for(const[k,pl]of m.ps||[]){const[i,v]=PSB[k]||[0,0];st[i]+=v*(pl?1.6:1)}(C.pers||[]).forEach((v,j)=>{for(const i of PST[j][2])st[i]+=plv(v)});const f=formV()*1.4,t=Math.max(0,72-(C.fit??100))/7;return st.map((v,i)=>Math.round(cl(v+f-t*(i===0||i===5?1.4:.7),15,99)))}
