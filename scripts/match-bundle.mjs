/* The parts of the match in src/match are real modules, so that they can be tested on their own. Here they become plain functions for the page */
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const modules=[
 'core/Math','core/Tuning','core/FixedStep','core/MatchState','core/MatchEngine',
 'animation/Locomotion','animation/FootIK','physics/PlayerPhysics',
 'physics/ContactSolver','physics/BallPhysics','ai/Positioning','ai/SpaceMap',
 'gameplay/Strike','gameplay/Dribbling','gameplay/Skills',
 'integration/BroadcastCamera','integration/RendererAdapter','integration/InputAdapter','integration/CareerAdapter'
];
const names=new Set(),parts=[];
for(const path of modules){
 const url=new URL('../src/match/'+path+'.mjs',import.meta.url);
 await import(url);
 const code=readFileSync(url,'utf8');
 // Only named imports from earlier modules and exported function declarations.
 const body=code.replace(/^import \{ ([\w, ]+) \} from '([^']+)';$/gm,(_,ids,source)=>{
  if(!modules.slice(0,modules.indexOf(path)).some(id=>new URL('../src/match/'+id+'.mjs',import.meta.url).href===new URL(source,url).href))throw Error(source);
  for(const name of ids.split(', '))if(!names.has(name))throw Error(name);
  return '';
 }).replace(/^export function (\w+)\(/gm,(_,name)=>{
  if(names.has(name))throw Error('Duplicate '+name);
  names.add(name);
  return 'function '+name+'(';
 });
 parts.push('// src/match/'+path+'.mjs\n'+body.trim());
}
const source=parts.join('\n\n')+'\n';
/* as it stands in the page */
export const matchBundle=()=>'// <match-bundle '+createHash('sha256').update(source).digest('hex')+'>\n'+source+'// </match-bundle>';
