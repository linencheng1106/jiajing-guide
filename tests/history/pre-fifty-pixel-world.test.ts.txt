import assert from 'node:assert/strict';
import test from 'node:test';
import {createRun as createCampaign,legacyIndex,legacyScenes as scenes,scenes as campaignScenes,deviceView,fallStrikeBox,simulate,startScene} from '../public/assets/jiajia-pixel-world.js';
import {clearTunes} from '../public/assets/jiajia-pixel-levels.js';

const createRun=(index=0)=>createCampaign(legacyIndex(index+1));

test('Pixel campaign preserves all 15 old stages inside 40 stages',()=>{
 assert.equal(campaignScenes.length,40);

 assert.equal(scenes.length,15);
 assert.equal(new Set(clearTunes.map(([pitches])=>pitches.join(','))).size,15);
 const run=createRun(4);
 const {x,y}=scenes[4].exit;
 Object.assign(run.player,{x,y});
 simulate(run,{direction:0,jump:false});
 assert.equal(run.index,legacyIndex(5)+1);
 assert.equal(run.event,'stage');
 assert.equal(run.phase,'playing');
});

test('The service route is hidden past the left screen edge and leads under the pit',()=>{
 const run=createRun(8);
 const hatch=scenes[8].devices!.find(device=>device.type==='hatch')!;
 const lift=scenes[8].devices!.find(device=>device.type==='lift')!;
 for(let i=0;i<90;i++)simulate(run,{direction:-1,jump:false});
 assert.equal(run.flags.has('entered'),false);
 assert.equal(hatch.offscreen,true);
 for(let i=0;i<30&&!run.flags.has('entered');i++)simulate(run,{direction:-1,jump:false});
 assert.ok(run.flags.has('entered'));
 assert.equal(run.flags.has('surveyed'),false);
 assert.equal(run.checkpoint?.id,'service-edge');
 startScene(run);
 for(let i=0;i<125;i++)simulate(run,{direction:1,jump:false});
 assert.ok(run.flags.has('surveyed'));
 assert.equal(run.deaths,0);
 assert.ok(run.player.x>scenes[8].start[0]);
 for(let i=0;i<260&&!run.flags.has('entered');i++)simulate(run,{direction:-1,jump:false});
 assert.ok(run.flags.has('entered'));
 assert.equal(run.checkpoint?.id,'service-edge');
 assert.equal(run.deaths,0);
 assert.ok(deviceView(lift,run).visible);
 run.player.y=310;
 simulate(run,{direction:0,jump:false});
 for(let i=0;i<80;i++)simulate(run,{direction:0,jump:false});
 assert.ok(run.flags.has('entered'));
 assert.equal(run.player.y+run.player.h,270);
 startScene(run);
 assert.equal(run.checkpoint,null);
 assert.equal(run.flags.has('entered'),false);
});

test('The pit and final exit cannot be skipped by walking to their hitboxes',()=>{
 const run=createRun(8);
 const [left,right]=scenes[8].platforms;
 assert.ok(right.x-(left.x+left.w)>190);
 Object.assign(run.player,{x:left.x+left.w-1,y:143});
 simulate(run,{direction:1,jump:true});
 for(let i=0;i<150&&run.phase==='playing';i++)simulate(run,{direction:1,jump:false});
 assert.equal(run.phase,'dead');
 assert.ok(run.player.x+run.player.w<right.x);
 startScene(run);
 run.player.x=scenes[8].exit.x;
 simulate(run,{direction:0,jump:false});
 assert.equal(run.index,legacyIndex(9));
});

test('Late-stage hazards react to wrong moves and checkpoints restore safe footing',()=>{
 for(const [index,threat] of [[5,'study-west'],[6,'chase'],[9,'belt-first-spikes'],[10,'umbrella-1'],[13,'sweep']] as const){
  const run=createRun(index);
  for(let i=0;i<950&&run.phase==='playing'&&run.index===legacyIndex(index+1);i++)simulate(run,{direction:1,jump:false});
  assert.equal(run.found.get(threat)?.failures,1,scenes[index].name);
 }
 const stamped=createRun(11);
 for(let i=0;i<420;i++)simulate(stamped,{direction:1,jump:false});
 assert.equal(stamped.index,legacyIndex(12));
 assert.equal(stamped.flags.has('blue'),false);
 assert.ok(stamped.found.has('stamp-amber'));
 const fragile=createRun(7);
 Object.assign(fragile.player,{x:154,y:121});
 for(let i=0;i<110&&fragile.phase==='playing';i++)simulate(fragile,{direction:0,jump:false});
 assert.equal(fragile.found.get('showpiece')?.failures,1);
 const clock=createRun(12);
 Object.assign(clock.player,{x:91,y:143});
 simulate(clock,{direction:0,jump:false});
 assert.equal(clock.found.get('clock-first')?.failures,1);
 const fakeExit=createRun(14);
 Object.assign(fakeExit.player,{x:451,y:143});
 for(let i=0;i<80&&fakeExit.phase==='playing';i++)simulate(fakeExit,{direction:0,jump:false});
 assert.equal(fakeExit.found.get('final-decoy')?.failures,1);
 assert.equal(fakeExit.phase,'dead');
 for(const index of [12,14]){
  const run=createRun(index);
  const [point]=scenes[index].checkpoints!;
  Object.assign(run.player,{x:point.start[0],y:point.start[1]-run.player.h});
  simulate(run,{direction:0,jump:false});
  assert.equal(run.checkpoint?.id,point.id);
  run.player.y=310;
  simulate(run,{direction:0,jump:false});
  for(let i=0;i<80;i++)simulate(run,{direction:0,jump:false});
  assert.equal(run.player.x,point.start[0]);
  assert.equal(run.player.y+run.player.h,point.start[1]);
  assert.equal(run.phase,'playing');
 }
});

test('The first belt accelerates from spawn',()=>{
 const belt=createRun(9);
 const spawnX=belt.player.x;
 simulate(belt,{direction:0,jump:false});
 assert.ok(belt.player.x>spawnX);
});

function rainTrap(id:string,phase:number){
 const run=createRun(10);
 const trap=run.traps.find(item=>item.id===id)!;
 trap.fallStep=phase;
 trap.y=phase===1?trap.end:trap.box.y;
 run.player.x=trap.box.x-30;
 return {run,trap};
}

test('Waiting, walking, and jumping in place do not bait a landed umbrella',()=>{
 for(const id of ['umbrella-2','umbrella-3']){
  const {run,trap}=rainTrap(id,1);
  for(let i=0;i<60;i++)simulate(run,{direction:1,jump:false});
  assert.equal(run.player.x+run.player.w,trap.box.x);
  simulate(run,{direction:0,jump:true});
  for(let i=0;i<100;i++)simulate(run,{direction:0,jump:false});
  assert.equal(run.phase,'playing');
  assert.equal(trap.fallStep,1);
  assert.equal(trap.y,trap.end);
  assert.equal(trap.remaining,null);
 }
 const {run,trap}=rainTrap('umbrella-3',2);
 run.player.x=trap.box.x-22;
 for(let i=0;i<100;i++)simulate(run,{direction:0,jump:false});
 assert.equal(trap.remaining,null);
 assert.equal(trap.y,trap.box.y);
});

test('Umbrella counters hit a forward charge and allow retreat without invisible damage',()=>{
 const phases=[['umbrella-2',1],['umbrella-3',1],['umbrella-3',2]] as const;
 for(const [id,phase] of phases){
  for(const reverse of [1,0,-1]){
   const {run,trap}=rainTrap(id,phase);
   let armedAt=-1;
   for(let i=0;i<100&&run.phase==='playing'&&trap.fallStep===phase;i++){
    const reacts=armedAt>=0;
    simulate(run,{direction:reacts?reverse:1,jump:phase===1&&i===0});
    if(armedAt<0&&trap.remaining!==null)armedAt=i;
   }
   assert.ok(armedAt>=0);
   if(reverse<=0){
    assert.equal(run.phase,'playing');
    assert.equal(trap.fallStep,phase+1);
    assert.equal(trap.y,phase===1?trap.box.y:trap.end);
   }else{
    assert.equal(run.found.get(id)?.failures,1);
    assert.equal(run.phase,'dead');
   }
  }
 }
});

test('A resting umbrella does not damage a player merely standing on its top',()=>{
 const {run,trap}=rainTrap('umbrella-2',1);
 Object.assign(run.player,{x:trap.box.x-4,y:trap.end-run.player.h-1,vy:80,grounded:false});
 for(let i=0;i<10&&run.phase==='playing';i++)simulate(run,{direction:0,jump:false});
 assert.equal(run.phase,'playing');
 assert.equal(run.player.y+run.player.h,trap.end);
});

test('Moving umbrella damage sweeps only the body within one physics step',()=>{
 for(const phase of [1,2]){
  const {run,trap}=rainTrap('umbrella-3',phase);
  trap.remaining=0;
  const before=trap.y;
  // At the same height but just outside the real width: never a side attack.
  Object.assign(run.player,{x:trap.box.x-run.player.w-1,y:120,vy:0,grounded:false});
  simulate(run,{direction:0,jump:false});
  assert.equal(run.phase,'playing');
  const hit=fallStrikeBox(trap,before);
  assert.equal(hit.x,trap.box.x);
  assert.equal(hit.w,trap.box.w);
  assert.ok(hit.h<=trap.box.h+trap.speed/120+.001);
 }
 for(const phase of [1,2]){
  const {run,trap}=rainTrap('umbrella-3',phase);
  trap.remaining=0;
  Object.assign(run.player,{x:trap.box.x+1,y:phase===1?135:114,vy:0,grounded:false});
  simulate(run,{direction:0,jump:false});
  assert.equal(run.phase,'dead','real body contact must still kill');
 }
});

test('Both new finalist bricks reveal on head contact and reset on retry',()=>{
 for(const [id,x,feet] of [['final-upper-brick',118,117],['final-mid-brick',209,160]] as const){
  const run=createRun(14);
  if(feet===117)run.revealed.add('final-brick');
  Object.assign(run.player,{x,y:feet-run.player.h});
  for(let i=0;i<8;i++)simulate(run,{direction:0,jump:i===0});
  assert.ok(run.revealed.has(id));
  startScene(run);
  assert.equal(run.revealed.has(id),false);
 }
});

// Recorded input routes use the same fixed-step physics as keyboard/touch play.
// Every action lasts 0.1 s; jump is pressed only on its first physics frame.
test('The final door brick intercepts the upper jump, with a safe earlier takeoff',()=>{
 const late=createRun(14);
 Object.assign(late.player,{x:371,y:116-late.player.h});
 let bumped=false;
 for(let frame=0;frame<160&&late.phase==='playing';frame++){
  simulate(late,{direction:1,jump:frame===0});
  if(late.event==='bump')bumped=true;
 }
 assert.ok(bumped);
 assert.ok(late.found.has('final-door-brick'));
 assert.equal(late.phase,'dead');
 assert.equal(late.found.get('final-landing')?.failures,1);
 for(const revealed of [false,true]){
  const early=createRun(14);
  Object.assign(early.player,{x:351,y:116-early.player.h});
  if(revealed)early.revealed.add('final-door-brick');
  for(let frame=0;frame<90;frame++)simulate(early,{direction:1,jump:frame===0});
  assert.equal(early.phase,'playing');
  assert.ok(early.player.x>403);
  assert.ok(early.player.y+early.player.h<=92);
 }
 startScene(late);
 assert.equal(late.revealed.has('final-door-brick'),false);
});

test('All retuned stages retain a reproducible death-free route',()=>{
 const routes:Record<number,number[]>={
  3:[4,4,4,4,4,5,4,4,4,4,4,5,4,4,4,4,5,4,4,4,4,4,4,4,4,5,4,4,4,4,4,4,4,4,4,4,4,4],
  5:[0,0,2,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,5,4,4,4,4,4,4,4,4,4,4,4,4,5,4,4,4,4,4,4,4],
  6:[4,4,4,4,4,4,4,4,4,5,4,4,4,4,4,4,5,4,4,4,4,4,4,5,4,4,4,4,4,4,4,4,4,4,4,4],
  9:[0,0,0,4,4,4,4,5,4,4,4,4,4,4,5,4,4,4,4,4,4,5,4,4,4,4,4,4,4,4,4,4,4],
  10:[4,4,4,4,5,4,4,4,4,4,4,5,4,4,4,4,4,4,5,4,4,4,4,4,2,4,4,4,4,2,5,0,4,2,4,4,4,4,5,4,4,4,4,4,4,4,4,4],
  13:[4,4,4,4,4,4,4,4,4,4,4,4,0,0,0,0,0,0,4,5,4,4,4,0,0,4,4,4,4,4,4,4,4,4,4,4,4,5,4,4,4,4,4,4,0,1,0,0,0,0,0,0,5,4,4,4,4,4,4,5,4,4,4,4,4,4,4,4],
  14:[4,4,5,4,4,4,4,4,4,5,0,0,3,0,2,2,2,2,4,5,2,4,4,4,5,0,1,4,4,4,4,4,5,4,4,4,4,4,4,4,4,4,5,4,5,4,4,4,4,5,4,4,4,4,4,5,4,4,4,4,4,5,2,2,4,4,4,4],
 };
 const actions=[[-1,false],[-1,true],[0,false],[0,true],[1,false],[1,true]] as const;
 for(const [key,route] of Object.entries(routes)){
  const index=Number(key),run=createRun(index);
  for(const code of route){
   const [direction,jump]=actions[code];
   for(let frame=0;frame<12&&run.index===legacyIndex(index+1)&&run.phase==='playing';frame++){
    simulate(run,{direction,jump:jump&&frame===0});
   }
  }
  assert.equal(run.deaths,0,scenes[index].name);
  assert.ok(run.index===legacyIndex(index+1)+1||run.phase==='won',scenes[index].name);
 }
});
