/* ---------- how the match feels ----------
   GP: every number behind running, dribbling, the ball, passes, shots, tackles, keepers and the computer's football, by group. The table with what they are from the start is
   src/match/core/Tuning.mjs; src/gameplay/gameplay.json is laid on top of it. To give the game another feel, put the file that Gameplay Studio exports in its place and build */
const GP=gameplayConfig(GP_FILE);
/* a profile while the game is running: only Gameplay Studio does this, and only for its own training pitch. The numbers are written into the same objects, nothing holds a copy */
function gameplayUse(file){const N=gameplayConfig(file);for(const g in N)Object.assign(GP[g],N[g])}
/* how fast an outfield player runs when he runs flat out */
const e2Top=a=>(GP.move.base+a.pac/100*GP.move.pace)*GP.move.scale;
