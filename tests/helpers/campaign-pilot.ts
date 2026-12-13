import {uiActions} from '../../public/assets/jiajia-pixel-fifty.js';
import {scenes,sceneFor,simulate,legacyIndex} from '../../public/assets/jiajia-pixel-world.js';
const recordings=new WeakMap(),observers=new WeakMap();
export function observeInputs(run,fn){observers.set(run,fn)}
export function recordInputs(run){const log=[];recordings.set(run,log);return log}
export function advance(run,input){
 const log=recordings.get(run);if(log){const action=input.retry?8:input.event?({click:16,place:32,lec:64,answer:128,clear:256,...uiActions}[input.event.type]):(input.jump?1:0)|(input.interact?2:0),prev=log.at(-1);if(action<8&&prev&&prev[0]<1200&&prev[1]===input.direction&&prev[2]===action)prev[0]++;else log.push(input.event?[1,0,action,input.event.x||0,input.event.y||0]:[1,input.direction,action])}
 simulate(run,input);observers.get(run)?.(run);
}
// Navigation searches only legal key presses. Never modifies player or puzzle state.
export function navigate(run:any,x:number,y=160,finish=false,condition?:(r:any)=>boolean,accept?:(r:any)=>boolean){
 const index=run.index;
 let beam=[{r:structuredClone(run),path:[] as any[]}];
 const startDeaths=run.deaths;
 const goal=(r:any)=>condition?condition(r):finish?r.index!==index||r.phase==='won':r.index===index&&Math.abs(r.player.x+r.player.w/2-x)<6&&Math.abs(r.player.y+r.player.h-y)<21&&r.player.grounded;
 if(goal(run))return;
 const seen=new Map();
 for(let depth=0;depth<100;depth++){
  const choices:any[]=[];
  for(const node of beam)for(const direction of [-1,0,1])for(const jump of [false,true]){

   const r=structuredClone(node.r);const actions=[];
   for(let i=0;i<12;i++){
    const input={direction,jump:jump&&i===0};simulate(r,input);actions.push(input);
    if(r.deaths>startDeaths||r.index!==index||r.phase==='won'||goal(r)||(accept&&!accept(r)))break;
   }
   if(r.deaths>startDeaths||(accept&&!accept(r)))continue;
   const path=[...node.path,...actions];
   if(goal(r)){for(const action of path)advance(run,action);return}
   if(r.index!==index||r.phase!=='playing')continue;
   const p=r.player,key=[Math.round(p.x/4),Math.round(p.y/4),Math.round(p.vy/30),p.grounded,Math.round(r.sceneTime*(condition?10:2)),[...r.revealed].join(':'),[...r.flags].join(':'),r.action?.mode,r.action?.on,Math.round((r.action?.charge||0)*5)].join(',');
   if(seen.has(key))continue;seen.set(key,true);
   const score=Math.abs(p.x+p.w/2-x)+Math.abs(p.y+p.h-y)*.65+depth*.4;
   choices.push({r,path,score});
  }
  beam=choices.sort((a,b)=>a.score-b.score).slice(0,24);if(!beam.length)break;
 }
 throw Error('No normal-input path to '+x+','+y+' in '+sceneFor(run).name+' at '+JSON.stringify(run.player));
}
function wait(r:any,seconds:number){for(let i=0;i<seconds*120;i++)advance(r,{direction:0,jump:false})}
function interact(r:any,index:number){const s=scenes[r.index].stations[index];navigate(r,s.x,s.y);advance(r,{direction:0,jump:false,interact:true})}


export function solvePuzzle(r){
 const s=scenes[r.index],key=s.puzzle;
 const press=()=>advance(r,{direction:0,jump:false,interact:true});
 switch(key){
 case 'book':navigate(r,72);while(!r.action.triggered)advance(r,{direction:1,jump:false});for(let i=0;i<40;i++)advance(r,{direction:-1,jump:false});wait(r,.4);navigate(r,97,151);navigate(r,160,115);break;
 case 'shadow':navigate(r,64);press();break;
 case 'wind':navigate(r,65);press();break;
 case 'magnet':navigate(r,130,139);press();wait(r,1.5);press();break;
 case 'erase':navigate(r,110);press();wait(r,.8);break;
 case 'echo':navigate(r,49);press();navigate(r,196);navigate(r,80);wait(r,3);break;
 case 'plane':navigate(r,80);press();wait(r,2.1);break;
 case 'mirror':press();navigate(r,190,131);press();break;
 case 'phase':wait(r,.5);press();break;
 case 'library':navigate(r,120,150);wait(r,1);break;
 case 'ticket':navigate(r,134);navigate(r,255);press();break;
 case 'laststep':navigate(r,190,141);advance(r,{direction:-1,jump:true});wait(r,.5);break;
 case 'footprints':case 'noise':navigate(r,60);press();wait(r,2);break;
 case 'lights':navigate(r,190,134);press();break;
 case 'rewrite':navigate(r,64);press();navigate(r,196,133);press();navigate(r,65);break;
 }
 navigate(r,s.exit.x+6,s.exit.y+s.exit.h,true);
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
