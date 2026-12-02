import assert from 'node:assert/strict';
import test from 'node:test';
import {createRun,deviceView,scenes,simulate,startScene} from '../public/assets/jiajia-pixel-world.js';
import {clearTunes} from '../public/assets/jiajia-pixel-levels.js';

test('Pixel campaign has 15 stages and the old final door advances to stage six',()=>{
 assert.equal(scenes.length,15);
 assert.equal(new Set(clearTunes.map(([pitches])=>pitches.join(','))).size,15);
 const run=createRun(4);
 const {x,y}=scenes[4].exit;
 Object.assign(run.player,{x,y});
 simulate(run,{direction:0,jump:false});
 assert.equal(run.index,5);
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
 assert.equal(run.index,8);
});

test('Late-stage hazards react to wrong moves and checkpoints restore safe footing',()=>{
 for(const [index,threat] of [[5,'study-west'],[6,'chase'],[9,'belt-first-spikes'],[10,'umbrella-1'],[13,'sweep']] as const){
  const run=createRun(index);
  for(let i=0;i<950&&run.phase==='playing'&&run.index===index;i++)simulate(run,{direction:1,jump:false});
  assert.equal(run.found.get(threat)?.failures,1,scenes[index].name);
 }
 const stamped=createRun(11);
 for(let i=0;i<420;i++)simulate(stamped,{direction:1,jump:false});
 assert.equal(stamped.index,11);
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
 Object.assign(fakeExit.player,{x:361,y:143});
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

test('Each umbrella counterattack punishes holding or stopping and rewards retreat',()=>{
 const phases=[['umbrella-2',1],['umbrella-3',1],['umbrella-3',2]] as const;
 for(const [id,phase] of phases){
  for(const reverse of [1,0,-1]){
   const {run,trap}=rainTrap(id,phase);
   let armedAt=-1;
   for(let i=0;i<100&&run.phase==='playing'&&trap.fallStep===phase;i++){
    const reacts=armedAt>=0&&(reverse>=0||i-armedAt>=12);
    simulate(run,{direction:reacts?reverse:1,jump:phase===1&&i===0});
    if(armedAt<0&&trap.remaining!==null)armedAt=i;
   }
   assert.ok(armedAt>=0);
   if(reverse<0){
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

test('The landed umbrella cannot be used as an elevated launching pad',()=>{
 const {run,trap}=rainTrap('umbrella-2',1);
 Object.assign(run.player,{x:trap.box.x-4,y:trap.end-run.player.h-1,vy:80,grounded:false});
 for(let i=0;i<10&&run.phase==='playing';i++)simulate(run,{direction:0,jump:false});
 assert.equal(run.phase,'dead');
 assert.equal(run.found.get(trap.id)?.failures,1);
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
