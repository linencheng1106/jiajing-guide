import test from 'node:test';
import assert from 'node:assert/strict';
import {createRun,scenes,simulate} from '../public/assets/jiajia-pixel-world.js';
import {puzzleScenes} from '../public/assets/jiajia-pixel-puzzles.js';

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
   if(goal(r)){for(const action of path)simulate(run,action);return}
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
function wait(r:any,seconds:number){for(let i=0;i<seconds*120;i++)simulate(r,{direction:0,jump:false})}
function interact(r:any,index:number){const s=scenes[r.index].stations[index];navigate(r,s.x,s.y);simulate(r,{direction:0,jump:false,interact:true})}

test('Each of the 25 original puzzles has a normal-input completion route',()=>{
 assert.equal(puzzleScenes.length,25);assert.equal(new Set(scenes.map(s=>s.id)).size,40);
 for(const scene of puzzleScenes){
  const index=scenes.indexOf(scene),r=createRun(index);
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
   case 'laststep':navigate(r,190,145);simulate(r,{direction:-1,jump:true});wait(r,.8);interact(r,0);break;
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
  assert.equal(r.deaths,0,scene.name);assert.ok(r.index!==index||r.phase==='won',scene.name);
 }
});

