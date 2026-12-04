import {scenes,simulate,legacyIndex} from '../../public/assets/jiajia-pixel-world.js';
const recordings=new WeakMap();
export function recordInputs(run){const log=[];recordings.set(run,log);return log}
export function advance(run,input){
 const log=recordings.get(run);if(log){const action=(input.jump?1:0)|(input.interact?2:0),prev=log.at(-1);if(prev&&prev[0]<1200&&prev[1]===input.direction&&prev[2]===action)prev[0]++;else log.push([1,input.direction,action])}
 simulate(run,input);
}
// Navigation searches only legal key presses. Never modifies player or puzzle state.
export function navigate(run:any,x:number,y=160,finish=false){
 const index=run.index;
 let beam=[{r:structuredClone(run),path:[] as any[]}];
 const startDeaths=run.deaths;
 const goal=(r:any)=>finish?r.index!==index||r.phase==='won':r.index===index&&Math.abs(r.player.x+r.player.w/2-x)<6&&Math.abs(r.player.y+r.player.h-y)<21&&r.player.grounded;
 if(goal(run))return;
 const seen=new Map();
 for(let depth=0;depth<100;depth++){
  const choices:any[]=[];
  for(const node of beam)for(const direction of [-1,0,1])for(const jump of [false,true]){
   if(jump&&scenes[index].puzzle==='bucket'&&node.r.puzzle.stage===2&&!node.r.flags.has('puzzle-done'))continue;
   const r=structuredClone(node.r);const actions=[];
   for(let i=0;i<12;i++){
    const input={direction,jump:jump&&i===0};simulate(r,input);actions.push(input);
    if(r.deaths>startDeaths||r.index!==index||r.phase==='won'||goal(r))break;
   }
   if(r.deaths>startDeaths)continue;
   const path=[...node.path,...actions];
   if(goal(r)){for(const action of path)advance(run,action);return}
   if(r.index!==index||r.phase!=='playing')continue;
   const p=r.player,key=[Math.round(p.x/4),Math.round(p.y/4),Math.round(p.vy/30),p.grounded,Math.round(r.sceneTime*2),[...r.revealed].join(':'),[...r.flags].join(':')].join(',');
   if(seen.has(key))continue;seen.set(key,true);
   const score=Math.abs(p.x+p.w/2-x)+Math.abs(p.y+p.h-y)*.65+depth*.4;
   choices.push({r,path,score});
  }
  beam=choices.sort((a,b)=>a.score-b.score).slice(0,24);if(!beam.length)break;
 }
 throw Error('No normal-input path to '+x+','+y+' in '+scenes[index].name+' at '+JSON.stringify(run.player));
}
function wait(r:any,seconds:number){for(let i=0;i<seconds*120;i++)advance(r,{direction:0,jump:false})}
function interact(r:any,index:number){const s=scenes[r.index].stations[index];navigate(r,s.x,s.y);advance(r,{direction:0,jump:false,interact:true})}


export function solvePuzzle(r){const scene=scenes[r.index];
  switch(scene.puzzle){
   case 'imprint':interact(r,0);interact(r,3);break;
   case 'book':navigate(r,80);wait(r,1.2);break;
   case 'wind':interact(r,0);break;
   case 'shadow':interact(r,0);interact(r,1);interact(r,2);break;
   case 'bucket':interact(r,0);wait(r,3.1);interact(r,1);interact(r,2);break;
   case 'parcel':interact(r,0);interact(r,1);interact(r,2);wait(r,1.8);break;
   case 'bells':for(const n of [0,2,1,3])interact(r,n);break;
   case 'clip':interact(r,0);interact(r,1);break;
   case 'magnet':for(const n of [0,1,2,3])interact(r,n);break;
   case 'erase':interact(r,1);break;
   case 'echo':interact(r,0);interact(r,1);wait(r,3);interact(r,2);break;
   case 'plane':interact(r,0);interact(r,1);wait(r,.9);interact(r,1);wait(r,1.2);break;
   case 'mirror':interact(r,0);interact(r,1);break;
   case 'phase':navigate(r,90);while(r.sceneTime%2<.95||r.sceneTime%2>1.05)wait(r,.01);interact(r,0);break;
   case 'library':for(const n of [0,1,2])interact(r,n);navigate(r,85);navigate(r,127,142);break;
   case 'ticket':for(const n of [0,1,2])interact(r,n);break;
   case 'laststep':navigate(r,190,145);advance(r,{direction:-1,jump:true});wait(r,.8);interact(r,0);break;
   case 'footprints':interact(r,1);wait(r,2.5);break;
   case 'lights':interact(r,0);interact(r,1);interact(r,3);break;
   case 'blank':for(const n of [0,1,2])interact(r,n);break;
   case 'noise':for(const n of [0,1,2])interact(r,n);wait(r,2.7);break;
   case 'bus':interact(r,0);interact(r,1);wait(r,2.3);interact(r,2);break;
   case 'delay':for(const n of [0,1,2])interact(r,n);break;
   case 'flow':for(const n of [0,1,2])interact(r,n);break;
   case 'rewrite':for(const n of [0,1,2])interact(r,n);break;
  }
  navigate(r,scene.exit.x+6,scene.exit.y+scene.exit.h,true);

}
const oldRoutes={
  3:[4,4,4,4,4,5,4,4,4,4,4,5,4,4,4,4,5,4,4,4,4,4,4,4,4,5,4,4,4,4,4,4,4,4,4,4,4,4],
  5:[0,0,2,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,5,4,4,4,4,4,4,4,4,4,4,4,4,5,4,4,4,4,4,4,4],
  6:[4,4,4,4,4,4,4,4,4,5,4,4,4,4,4,4,5,4,4,4,4,4,4,5,4,4,4,4,4,4,4,4,4,4,4,4],
  9:[0,0,0,4,4,4,4,5,4,4,4,4,4,4,5,4,4,4,4,4,4,5,4,4,4,4,4,4,4,4,4,4,4],
  10:[4,4,4,4,5,4,4,4,4,4,4,5,4,4,4,4,4,4,5,4,4,4,4,4,2,4,4,4,4,2,5,0,4,2,4,4,4,4,5,4,4,4,4,4,4,4,4,4],
  13:[4,4,4,4,4,4,4,4,4,4,4,4,0,0,0,0,0,0,4,5,4,4,4,0,0,4,4,4,4,4,4,4,4,4,4,4,4,5,4,4,4,4,4,4,0,1,0,0,0,0,0,0,5,4,4,4,4,4,4,5,4,4,4,4,4,4,4,4],
  14:[4,4,5,4,4,4,4,4,4,5,0,0,3,0,2,2,2,2,4,5,2,4,4,4,5,0,1,4,4,4,4,4,5,4,4,4,4,4,4,4,4,4,5,4,5,4,4,4,4,5,4,4,4,4,4,5,4,4,4,4,4,5,2,2,4,4,4,4],
 };
export function solveOld(r){
 const scene=scenes[r.index],old=Number(scene.id.split('-')[1]),index=r.index;
 if(oldRoutes[old-1]){
 const actions=[[-1,false],[-1,true],[0,false],[0,true],[1,false],[1,true]];
 for(const code of oldRoutes[old-1]){const [direction,jump]=actions[code];for(let f=0;f<12&&r.index===index&&r.phase==='playing';f++)advance(r,{direction,jump:jump&&f===0})}
 return;
 }
 if(old===2){navigate(r,116,160);advance(r,{direction:0,jump:true});wait(r,.75);navigate(r,88,146);navigate(r,122,119)}
 if(old===3){navigate(r,120,145);navigate(r,170,126);navigate(r,198,126);for(let i=0;i<20&&!r.revealed.has('sakura-brick');i++)advance(r,{direction:0,jump:i===0});navigate(r,158,126);navigate(r,200,90)}
 if(old===9){for(let i=0;i<160&&!r.flags.has('entered');i++)advance(r,{direction:-1,jump:false});navigate(r,130,262);navigate(r,215,254);navigate(r,286,270);navigate(r,325,270);for(let i=0;i<800&&r.player.y+r.player.h>170;i++)wait(r,1/120)}
 navigate(r,scene.exit.x+6,scene.exit.y+scene.exit.h,true);
}
